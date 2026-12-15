#!/usr/bin/env bash
# Reversible beta on a provider-assigned secondary IPv4 in the uplink's /24.
# Never add an address, route or published port to the host.
set -euo pipefail
fail(){ printf 'Arrêt. %s\n' "$*" >&2; exit 1; }
check=no
if [[ ${1:-} == --check ]]; then check=yes; shift; fi
[[ $# -ge 1 && $# -le 2 ]] || fail "Usage : bash deploy/ipvlan.sh [--check] IP_SECONDAIRE [nom.duckdns.org]"
addr=$1
domain=${2:-}
if [[ -n $domain ]]; then
  domain=${domain,,}
  [[ $domain =~ ^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.duckdns\.org$ ]] || fail "Nom DuckDNS invalide."
fi
[[ $addr =~ ^([1-9][0-9]{0,2})\.([0-9]{1,3})\.([0-9]{1,3})\.([1-9][0-9]{0,2})$ ]] || fail "IPv4 secondaire requise."
IFS=. read -r a b c d <<< "$addr"
((a<224 && a!=127 && 10#$b<=255 && 10#$c<=255 && d<255)) || fail "IPv4 invalide."
prefix=${addr%.*}
parent=eth0
name=marketbattle-beta
net=marketbattle-edge
proxy=marketbattle-https
storage=marketbattle-caddy-data
cd "$(dirname "$0")/.."
for file in deploy/Dockerfile server.mjs package.json game/{engine,market,rooms,career,outfit,progress}.ts local/{db,accounts}.mjs drizzle/0000_rooms.sql web/{index.html,game.js,game.css}; do
  [[ -f $file ]] || fail "Fichier manquant : $file"
done
for cmd in ip docker awk sha256sum grep getent sort mktemp; do
  command -v "$cmd" >/dev/null || fail "Commande absente : $cmd"
done
# Always work against the local daemon, irrespective of the active context.
engine(){ docker --host unix:///var/run/docker.sock "$@"; }
check_host(){
  local ips gw
  ips=$(ip -o -4 address show) || fail "Impossible de lire les IPv4."
  if awk -v ip="$addr" 'split($4,x,"/") && x[1]==ip {seen=1} END{exit !seen}' <<< "$ips"; then
    fail "Cette adresse est déjà active sur le VPS. Ne pas l’attribuer deux fois."
  fi
  awk -v dev="$parent" -v p="$prefix." '$2==dev && $3=="inet" && index($4,p)==1 && $4~/\/24$/ {ok=1} END{exit !ok}' <<< "$ips" ||
    fail "Adresse hors du /24 de $parent. Vérifier le routage de l’hébergeur."
  gw=$(ip -4 route show default dev "$parent" | awk '$1=="default" && $2=="via"{print $3}')
  [[ $gw == "$prefix.1" && $addr != "$gw" ]] || fail "Passerelle incompatible. Aucun changement réseau."
}
check_host
if [[ -n $domain ]]; then
  records=$(getent ahostsv4 "$domain" | awk '{print $1}' | sort -u) || fail "Résolution impossible pour $domain."
  [[ $records == "$addr" ]] || fail "$domain doit pointer uniquement sur $addr. IPv4 trouvée(s) : $records"
  if command -v dig >/dev/null; then
    ipv6=$(dig +short +time=3 +tries=1 "$domain" AAAA) || fail "Vérification DNS impossible."
    [[ -z $ipv6 ]] || fail "IPv6 détectée pour $domain, alors que ce déploiement est en IPv4 uniquement."
  fi
fi
drivers=$(engine info --format '{{range .Plugins.Network}}{{println .}}{{end}}')
grep -Fxq ipvlan <<< "$drivers" || fail "Pilote IPvlan indisponible."
names=$(engine container ls -a --format '{{.Names}}')
for item in "$name" "$proxy"; do
  if grep -Fxq "$item" <<< "$names"; then fail "Le conteneur $item existe déjà."; fi
done
if [[ -n $domain ]]; then
  volumes=$(engine volume ls --format '{{.Name}}')
  if grep -Fxq "$storage" <<< "$volumes"; then
    owner=$(engine volume inspect --format '{{with .Labels}}{{index . "marketbattle.tls"}}{{end}}' "$storage")
    [[ $owner == "$domain" ]] || fail "Volume TLS réservé à un autre service."
  fi
fi
networks=$(engine network ls --format '{{.Name}}')
while IFS= read -r existing; do
  [[ $existing != "$net" ]] || fail "Le réseau $net existe déjà."
  config=$(engine network inspect --format '{{.Driver}} {{with .Options}}{{index . "parent"}}{{end}} {{range .Containers}}{{.IPv4Address}} {{end}}' "$existing")
  [[ " $config" != *" $addr/"* ]] || fail "Adresse déjà attribuée par Docker."
  case "$config" in
    "ipvlan $parent "*|"macvlan $parent "*) fail "Un réseau Docker utilise déjà $parent comme parent." ;;
  esac
done <<< "$networks"
echo "Contrôles réussis pour $addr. Vérifie que cette IP supplémentaire est réservée à ce VPS."
if [[ $check == yes ]]; then exit 0; fi

tmp=$(mktemp -d)
network_id=
proxy_id=
container_id=
cleanup(){
  code=$?
  trap - EXIT
  if ((code!=0)); then
    # Only resource IDs returned by our own successful create calls are eligible.
    if [[ $proxy_id =~ ^[a-f0-9]{64}$ ]]; then engine container rm -f "$proxy_id" >/dev/null || true; fi
    if [[ $container_id =~ ^[a-f0-9]{64}$ ]]; then engine container rm -f "$container_id" >/dev/null || true; fi
    if [[ $network_id =~ ^[a-f0-9]{64}$ ]]; then engine network rm "$network_id" >/dev/null || true; fi
  fi
  rm -f -- "$tmp/image"
  rmdir "$tmp" || true
  exit "$code"
}
trap cleanup EXIT
trap 'exit 1' INT TERM
engine build --network none --iidfile "$tmp/image" -f deploy/Dockerfile .
image=$(cat "$tmp/image")
[[ $image =~ ^sha256:[a-f0-9]{64}$ ]] || fail "Image Docker invalide."
listen=$addr
port=80
if [[ -n $domain ]]; then
  listen=127.0.0.1
  port=3000
  engine image inspect caddy:2-alpine >/dev/null 2>&1 || engine pull caddy:2-alpine
fi
check_host
network_id=$(engine network create --driver ipvlan --subnet "$prefix.0/24" --gateway "$prefix.1" \
  --ip-range "$addr/32" --opt parent="$parent" --opt ipvlan_mode=l2 "$net")
[[ $network_id =~ ^[a-f0-9]{64}$ ]] || fail "Identifiant de réseau invalide."
# No host port publishing. No autostart that might race an ifupdown alias on boot.
container_id=$(engine container create --name "$name" --network "$network_id" --ip "$addr" \
  --restart=no --read-only --cap-drop ALL --security-opt no-new-privileges \
  --sysctl net.ipv4.ip_unprivileged_port_start=0 --memory 256m --cpus 0.5 --pids-limit 64 \
  --tmpfs /data:rw,nosuid,nodev,noexec,size=32m,uid=1000,gid=1000,mode=0700 \
  -e HOST="$listen" -e PORT="$port" "$image")
[[ $container_id =~ ^[a-f0-9]{64}$ ]] || fail "Identifiant de conteneur invalide."
engine container start "$container_id" >/dev/null
hash=$(sha256sum web/game.js)
# IPvlan isolates the host, so test inside the container against the exact IP.
if ! engine exec "$container_id" node --input-type=module -e '
  import {createHash} from "node:crypto";
  const url="http://"+process.env.HOST+":"+process.env.PORT;
  const get=async (path,opts)=>{
    const res=await fetch(url+path,{...opts,signal:AbortSignal.timeout(4000)});
    if(!res.ok)throw Error(path+" HTTP "+res.status);
    return res;
  };
  let response;
  for(let i=0;i<15;i++){
    try{response=await get("/game.js");break;}
    catch(error){if(i===14)throw error;await new Promise(done=>setTimeout(done,300));}
  }
  const game=await response.arrayBuffer();
  if(createHash("sha256").update(new Uint8Array(game)).digest("hex")!==process.argv[1])throw Error("Version du jeu incorrecte.");
  const room=await (await get("/api/duel",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({op:"create"})})).json();
  if(!room.view?.waiting)throw Error("Création du salon impossible.");
' "${hash%% *}"; then
  engine logs --tail 15 "$container_id" >&2 || true
  fail "Le contrôle interne a échoué."
fi
echo "Jeu et salon vérifiés dans le conteneur."
if [[ -n $domain ]]; then
  # The proxy joins the app network namespace, never the host or a shared bridge.
  engine volume create --label "marketbattle.tls=$domain" "$storage" >/dev/null
  proxy_id=$(engine container create --name "$proxy" --network "container:$container_id" \
    --read-only --cap-drop ALL --cap-add NET_BIND_SERVICE --security-opt no-new-privileges \
    --restart=no --cpus 0.5 --memory 128m --pids-limit 64 \
    --mount "type=volume,source=$storage,target=/data" --tmpfs /tmp --tmpfs /config \
    --entrypoint caddy caddy:2-alpine reverse-proxy --from "$domain" --to "http://127.0.0.1:3000")
  [[ $proxy_id =~ ^[a-f0-9]{64}$ ]] || fail "Identifiant de proxy invalide."
  engine container start "$proxy_id" >/dev/null
  echo "Vérification du certificat HTTPS, jusqu’à 90 secondes…"
  if engine exec "$container_id" node --input-type=module -e '
    import {get} from "node:https";
    import {createHash} from "node:crypto";
    const [host,servername,expected]=process.argv.slice(1);
    const deadline=Date.now()+90000;
    do {
      const ok=await new Promise(resolve=>{
        const req=get({host,servername,headers:{Host:servername},path:"/game.js",agent:false},res=>{
          const hash=createHash("sha256");
          res.on("data",data=>hash.update(data));
          res.on("end",()=>resolve(res.statusCode===200 && hash.digest("hex")===expected));
          res.on("error",()=>resolve(false));
        });
        req.setTimeout(2500,()=>req.destroy());
        req.on("error",()=>resolve(false));
      });
      if(ok)process.exit(0);
      await new Promise(done=>setTimeout(done,2000));
    }while(Date.now()<deadline);
    process.exit(1);
  ' "$addr" "$domain" "${hash%% *}"; then
    echo "Certificat et jeu vérifiés. Teste https://$domain/ depuis ton téléphone."
  else
    engine container inspect -f '{{.State.Running}}' "$proxy_id" | grep -qx true || fail "Le proxy HTTPS s’est arrêté."
    echo "HTTPS non confirmé. Les conteneurs restent actifs pour le diagnostic."
    echo "Vérifie le DNS et le filtrage des ports 80 et 443 de $addr. Journaux : docker logs --tail 25 $proxy"
  fi
else
  echo "Tester depuis un autre appareil sur http://$addr/"
fi
echo "Bêta temporaire. Pas de démarrage automatique. Ne pas activer cette IP sur l’hôte en même temps."
