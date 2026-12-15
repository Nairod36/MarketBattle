#!/usr/bin/env bash
# Fresh installs only. Never change proxy, firewall, Docker or another site.
set -euo pipefail
umask 022
export PATH=/usr/sbin:/usr/bin:/sbin:/bin
fail(){ printf 'Arrêt. %s\n' "$*" >&2; exit 1; }

check=false
if [[ ${1:-} == --check ]]; then check=true; shift; fi
[[ $# -eq 1 || $# -eq 2 ]] || fail "Usage : bash deploy/install.sh [--check] IPV4 [PORT]"
host=$1
port=${2:-80}
[[ $host =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ && $host != 0.* ]] || fail 'Indiquer une IPv4 précise.'
[[ $port =~ ^[1-9][0-9]{0,4}$ ]] && ((port<=65535)) || fail 'Port invalide.'
base=/opt/marketbattle
unit=/etc/systemd/system/marketbattle.service
cd "$(dirname "$0")/.."
for f in server.mjs game/{engine,market,rooms,career,outfit,progress}.ts local/{db,accounts}.mjs drizzle/0000_rooms.sql web/{index.html,game.js,game.css} deploy/marketbattle.service; do
  [[ -f $f ]] || fail "Fichier manquant : $f"
done
for tool in ip ss systemctl getent curl sha256sum tar xz awk cmp; do
  command -v "$tool" >/dev/null || fail "Commande absente : $tool"
done
addresses=$(ip -o -4 address show) || fail 'Adresses locales non vérifiables.'
awk -v target="$host" 'split($4,a,"/") && a[1]==target {found=1} END{exit !found}' <<< "$addresses" || fail 'IPv4 non attribuée localement. Aucun changement.'
listeners=$(ss -H -ltn "sport = :$port") || fail 'Ports non vérifiables.'
if awk -v ip="$host" -v endpoint="$host:$port" -v port="$port" '
  $4==endpoint || $4=="*:"port || $4=="0.0.0.0:"port || $4=="[::]:"port || $4=="[::ffff:"ip"]:"port {busy=1}
  END{exit !busy}' <<< "$listeners"; then
  fail "Port $port occupé sur cette IP ou en écoute globale. Aucun changement."
fi
[[ -d /run/systemd/system ]] || fail 'Un hôte Linux avec systemd est requis.'
for path in "$base" "$unit" /var/lib/{,private/}marketbattle /etc/systemd/system/marketbattle.service.d; do
  [[ ! -e $path && ! -L $path ]] || fail "$path existe déjà."
done
if getent passwd marketbattle >/dev/null || getent group marketbattle >/dev/null; then
  fail 'Le compte ou groupe marketbattle est déjà réservé.'
fi
state=$(systemctl show -p LoadState --value marketbattle.service) || [[ $state == not-found ]] || fail 'Impossible de vérifier systemd.'
[[ $state == not-found ]] || fail 'Le service marketbattle existe déjà.'
echo "Contrôles réussis sur $host, port $port."
if $check; then exit 0; fi
((EUID==0)) || fail "L’installation du service nécessite root."
tmp=$(mktemp -d)
own_dir=false
own_unit=false
cleanup(){
  code=$?
  trap - EXIT
  if ((code!=0)); then
    if $own_unit; then
      systemctl disable --now marketbattle.service >/dev/null 2>&1 || true
      rm -f -- "$unit"
      systemctl daemon-reload || true
    fi
    if $own_dir; then rm -rf -- "$base"; fi
    echo 'Installation interrompue. Les éventuelles données de jeu sont conservées.' >&2
  fi
  rm -rf -- "$tmp"
  exit "$code"
}
trap cleanup EXIT
trap 'exit 1' INT TERM
# Use a private copy, never replace the system runtime or run npm as root.
if [[ -x /usr/bin/node ]] && /usr/bin/node --input-type=module -e 'import "node:sqlite";process.exit(Number(process.versions.node.split(".")[0])>=24?0:1)' >/dev/null 2>&1; then
  ln -s /usr/bin/node "$tmp/node"
else
  case $(uname -m) in
    x86_64) arch=x64 ;;
    aarch64) arch=arm64 ;;
    *) fail 'Architecture non prise en charge.' ;;
  esac
  origin=https://nodejs.org/dist/latest-v24.x
  download(){ curl -q --proto '=https' --proto-redir '=https' --max-time 180 -fsSL "$1" -o "$2"; }
  download "$origin/SHASUMS256.txt" "$tmp/sums"
  file=$(awk -v suffix="-linux-$arch.tar.xz" 'index($2,suffix){print $2}' "$tmp/sums")
  [[ $file =~ ^node-v24\.[0-9]+\.[0-9]+-linux-(arm64|x64)\.tar\.xz$ ]] || fail 'Version Node non reconnue.'
  download "$origin/$file" "$tmp/$file"
  (cd "$tmp" && awk -v f="$file" '$2==f' sums | sha256sum -c -)
  tar -xJOf "$tmp/$file" "${file%.tar.xz}/bin/node" > "$tmp/node"
  tar -xJOf "$tmp/$file" "${file%.tar.xz}/LICENSE" > "$tmp/LICENSE-node"
fi
[[ -d /opt ]] || fail 'Le dossier /opt est requis.'
mkdir -- "$base"
own_dir=true
chmod 755 "$base"
if [[ -L $tmp/node ]]; then
  ln -s /usr/bin/node "$base/node"
else
  install -m 755 "$tmp/node" "$base/node"
  install -m 644 "$tmp/LICENSE-node" "$base/"
fi
install -d "$base/game" "$base/local" "$base/drizzle"
install -m 644 server.mjs package.json "$base/"
install -m 644 game/{engine,market,rooms,career,outfit,progress}.ts "$base/game/"
install -m 644 local/{db,accounts}.mjs "$base/local/"
install -m 644 drizzle/0000_rooms.sql "$base/drizzle/"
cp -R web licenses "$base/"
chmod -R a+rX "$base/web" "$base/licenses"
printf 'HOST=%s\nPORT=%s\n' "$host" "$port" > "$base/listen.env"
# Atomic creation, even if a different installation has started in parallel.
(set -C; cat deploy/marketbattle.service > "$unit")
own_unit=true
systemctl daemon-reload
systemctl start marketbattle.service
url="http://$host:$port"
healthy=false
for attempt in {1..12}; do
  if systemctl is-active --quiet marketbattle.service &&
     curl -q --noproxy '*' -fsS --max-time 2 "$url/game.js" -o "$tmp/served.js" 2>/dev/null &&
     cmp -s web/game.js "$tmp/served.js" &&
     curl -q --noproxy '*' -fsS --max-time 2 -H 'Content-Type: application/json' -d '{"op":"create"}' "$url/api/duel" | grep -q '"waiting":true'; then
    healthy=true
    break
  fi
  sleep 1
done
$healthy || fail 'Le contrôle local du jeu ou des salons a échoué.'
systemctl enable marketbattle.service
echo "Jeu et salon vérifiés sur le serveur à $url/. L’accès extérieur dépend du pare-feu."
