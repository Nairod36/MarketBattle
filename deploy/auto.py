#!/usr/bin/env python3
"""Pinned host-side deployer for an existing MarketBattle IPvlan HTTPS beta.
No credentials, Docker socket or host scripts are given to project code.
"""
import fcntl
import ipaddress
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time

REPO = "Nairod36/MarketBattle"
BASE = Path("/opt/marketbattle-auto")
STATE = BASE / "active.json"
ROUTES = BASE / "routes"
UNIT = "marketbattle-update"
OWNER = "marketbattle-beta"
ORIGINAL = "marketbattle-https"
ROUTER = "marketbattle-router"
CERTS = "marketbattle-caddy-data"
ROOMS = "marketbattle-rooms"
LABEL = "marketbattle.auto.owner"
PORTS = {"blue": 3101, "green": 3102}
SOCKET = "unix//tmp/mb-admin.sock"
CONFIG = "/etc/mb/Caddyfile"
LIMITS = ["--read-only", "--cap-drop", "ALL", "--security-opt", "no-new-privileges",
          "--cpus", "0.5", "--pids-limit", "64", "--restart=no"]

# This Dockerfile stays pinned on the server. A push cannot change deployment
# commands. The committed web/ is deliberately excluded from automatic builds.
DOCKERFILE = """FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-fund --no-audit
COPY --chown=node:node . .
RUN npm run build && npm test
ARG REVISION
RUN printf '%s' "$REVISION" > web/version.txt

FROM node:24-alpine
WORKDIR /srv
RUN mkdir /data && chown node:node /data
COPY --from=build --chown=node:node /app/package.json /app/server.mjs ./
COPY --from=build --chown=node:node /app/game/*.ts ./game/
COPY --from=build --chown=node:node /app/local/ ./local/
COPY --from=build --chown=node:node /app/drizzle/ ./drizzle/
COPY --from=build --chown=node:node /app/web/ ./web/
COPY --from=build --chown=node:node /app/licenses/ ./licenses/
ENV NODE_ENV=production DB_PATH=/data/rooms.db
USER node
ENTRYPOINT ["node","server.mjs"]
"""

# Executed in the unchanged IPvlan holder. TLS uses the actual public address
# and certificate name, even though the host cannot access its IPvlan child.
PROBE = r"""
const [ip,name,port,sha] = process.argv.slice(1);
const tls = port === "443";
const http = require(tls ? "node:https" : "node:http");
const request = (path,body) => new Promise((resolve,reject) => {
  const req = http.request({host:ip,port,servername:name,path,agent:false,
    method:body?"POST":"GET",headers:{Host:name,"Content-Type":"application/json"}}, res => {
    let text="";
    res.setEncoding("utf8");
    res.on("data", chunk=>{text+=chunk;});
    res.on("error",reject);
    res.on("end",()=>res.statusCode===200?resolve(text):reject(Error("HTTP "+res.statusCode)));
  });
  req.on("error",reject);
  req.setTimeout(3000,()=>req.destroy(Error("timeout")));
  req.end(body);
});
(async()=>{
  if(sha && await request("/version.txt")!==sha)throw Error("révision inattendue");
  if(!(await request("/game.js")).length)throw Error("jeu vide");
  if(!tls && !JSON.parse(await request("/api/duel",'{"op":"create"}')).view.waiting)
    throw Error("salon indisponible");
})().catch(err=>{console.error(err.message);process.exitCode=1});
"""


def require(valid, message):
    if not valid:
        raise RuntimeError(message)


def run(*cmd, data=None, timeout=60, binary=False, stream=False):
    out = subprocess.run(cmd, input=data, stdout=None if stream else subprocess.PIPE,
                         check=True, timeout=timeout).stdout
    if stream:
        return
    return out if binary else out.decode().strip()


def docker(*args, **kw):
    return run("docker", "--host", "unix:///var/run/docker.sock", *args, **kw)


def inspect(name):
    return json.loads(docker("container", "inspect", name))[0]


def exists(name):
    return name in docker("container", "ls", "-a", "--format", "{{.Names}}").splitlines()


def atomic(path, data):
    temp = path.with_suffix(".new")
    temp.write_text(data)
    temp.replace(path)


def revision():
    if shutil.which("git"):
        line = run("git", "ls-remote", "--exit-code", "--refs",
                   "https://github.com/" + REPO + ".git", "refs/heads/main", timeout=25)
        sha, ref = line.split()
        require(ref == "refs/heads/main", "Branche inattendue")
    else:
        sha = run("curl", "-qfsS", "--max-time", "25", "-H", "Accept: application/vnd.github.sha",
                  "https://api.github.com/repos/" + REPO + "/commits/main")
    require(re.fullmatch("[0-9a-f]{40}", sha), "Révision GitHub invalide")
    return sha


def extract(archive, dest):
    """Only unpack regular project files. No links, paths outside dest or build overrides."""
    total = 0
    with tarfile.open(archive, "r:gz") as source:
        for entry in source:
            if entry.isdir():
                continue
            path = entry.name.partition("/")[2]
            parts = path.split("/")
            require(entry.isreg() and not any(p in ("", ".", "..") for p in parts),
                    "Entrée d’archive non autorisée")
            if parts[0] not in ("game", "public", "tests", "drizzle", "deploy", "local", "licenses",
                                "package.json", "package-lock.json", "server.mjs", "build.mjs",
                                "standalone.mjs", "main.tsx", "index.html", "wifi.mjs"):
                continue
            total += entry.size
            require(total <= 96*1024*1024, "Sources trop volumineuses")
            target = dest / path
            target.parent.mkdir(parents=True, exist_ok=True)
            with source.extractfile(entry) as src, target.open("xb") as out:
                shutil.copyfileobj(src, out)


def build(sha):
    print("Construction et tests de " + sha, flush=True)
    with tempfile.TemporaryDirectory(dir=BASE) as tmp:
        root = Path(tmp)
        context = root / "src"
        context.mkdir()
        archive = root / "code.tar.gz"
        run("curl", "-qfsSL", "--proto", "=https", "--proto-redir", "=https",
            "--max-time", "120", "--retry", "2", "--max-filesize", "67108864",
            "https://codeload.github.com/" + REPO + "/tar.gz/" + sha,
            "-o", str(archive), timeout=390)
        extract(archive, context)
        docker("build", "--iidfile", str(root / "image"), "--build-arg", "REVISION="+sha,
               "-f", "-", str(context), data=DOCKERFILE.encode(), stream=True, timeout=900)
        image = (root / "image").read_text().strip()
        require(re.fullmatch("sha256:[a-f0-9]{64}", image), "Image invalide")
        smoke_test(image, sha)
        return image


def smoke_test(image, sha):
    # Verify the actual release image with isolated, throwaway rooms before
    # making ANY change to the live proxy, including on the initial migration.
    docker("run", "--rm", "--network", "none", *LIMITS, "--memory", "256m",
           "--tmpfs", "/data:rw,nosuid,nodev,noexec,size=16m,uid=1000,gid=1000,mode=0700",
           "--entrypoint", "node", image, "--input-type=commonjs", "-e",
           """const child = require("node:child_process").spawn(process.execPath,["server.mjs"],{stdio:"inherit"});
           const {setTimeout:wait}=require("node:timers/promises");
           (async()=>{
             try{
               for(let i=0;i<50;i++){
                 try {
                   const res=await fetch("http://127.0.0.1:3000/version.txt",{signal:AbortSignal.timeout(1000)});
                   if(await res.text()===process.argv[1]){
                     const r=await fetch("http://127.0.0.1:3000/api/duel",{method:"POST",
                       headers:{"Content-Type":"application/json"},body:'{"op":"create"}',signal:AbortSignal.timeout(2000)});
                     if((await r.json()).view?.waiting)return;
                   }
                 }catch{}
                 await wait(100);
               }
               throw Error("Test du serveur de jeu en échec");
             }finally{child.kill();}
           })().catch(e=>{console.error(e);process.exitCode=1;});
           """,sha,timeout=60)


def environment():
    holder, proxy = inspect(OWNER), inspect(ORIGINAL)
    cid = holder["Id"]
    iface = holder["NetworkSettings"]["Networks"]["marketbattle-edge"]
    require(holder["State"]["Running"] and iface["IPAddress"], "Bêta IPvlan inactive")
    addr = str(ipaddress.IPv4Address(iface["IPAddress"]))
    require(not any(line.split()[3].split("/")[0] == addr for line in
                    run("ip", "-o", "-4", "address", "show").splitlines()),
            "L’IP dédiée est aussi active sur l’hôte. Arrêt par précaution.")
    network = "container:"+cid
    require(proxy["HostConfig"]["NetworkMode"] == network, "Proxy sur un autre réseau")
    require(any(m.get("Name")==CERTS and m["Destination"]=="/data" for m in proxy["Mounts"]),
            "Volume de certificats inattendu")
    cmd = proxy["Config"]["Cmd"]
    domain = cmd[cmd.index("--from")+1]
    require(re.fullmatch(r"[a-z0-9-]+\.duckdns\.org", domain), "Domaine inattendu")
    return {"owner":cid, "addr":addr, "domain":domain, "proxy":proxy["Image"]}


def owned(name, env):
    obj = inspect(name)
    require((obj["Config"]["Labels"] or {}).get(LABEL) == env["owner"] and
            obj["HostConfig"]["NetworkMode"]=="container:"+env["owner"],
            "Ressource étrangère, arrêt sans modification de "+name)
    return obj


def probe(env, sha="", slot=None):
    host, port = ("127.0.0.1", PORTS[slot]) if slot else (env["addr"], 443)
    for i in range(8):
        try:
            docker("exec", env["owner"], "node", "-e", PROBE, host,
                   env["domain"], str(port), sha, timeout=13)
            return
        except (subprocess.CalledProcessError, subprocess.TimeoutExpired):
            if i == 7:
                raise
            time.sleep(1)


def caddyfile(domain, slot):
    return ("{\n  admin "+SOCKET+"\n}\n"+domain+" {\n"
            "  reverse_proxy 127.0.0.1:"+str(PORTS[slot])+"\n}\n")


def configure(env, slot):
    atomic(ROUTES / "Caddyfile", caddyfile(env["domain"], slot))
    if exists(ROUTER):
        router = owned(ROUTER, env)
        if router["State"]["Running"]:
            docker("exec", router["Id"], "caddy", "reload", "--config", CONFIG,
                   "--adapter", "caddyfile", "--address", SOCKET)
            return
        docker("start", router["Id"])
        return
    docker("run", "-d", "--name", ROUTER, "--label", LABEL+"="+env["owner"],
           "--network", "container:"+env["owner"], *LIMITS, "--cap-add", "NET_BIND_SERVICE",
           "--memory", "128m", "--tmpfs", "/tmp", "--tmpfs", "/config",
           "--mount", "type=volume,source="+CERTS+",target=/data",
           "--mount", "type=bind,source="+str(ROUTES)+",target=/etc/mb,readonly",
           "--entrypoint", "caddy", env["proxy"], "run", "--config", CONFIG, "--adapter", "caddyfile")


def volume(env):
    if ROOMS not in docker("volume", "ls", "--format", "{{.Name}}").splitlines():
        docker("volume", "create", "--label", LABEL+"="+env["owner"], ROOMS)
    info = json.loads(docker("volume", "inspect", ROOMS))[0]
    require((info["Labels"] or {}).get(LABEL)==env["owner"] and info["Driver"]=="local",
            "Volume SQLite déjà réservé")


def migrate(env):
    # Only on the first cutover, after draining the old proxy. Read the original
    # database without modifying it. Keep the data out of logs and host files.
    snapshot = docker("exec", env["owner"], "node", "-e", """
      const fs=require('node:fs'),db=process.env.DB_PATH;
      if(db!=='/data/rooms.db'||fs.existsSync(db+'-wal')||fs.existsSync(db+'-journal'))process.exit(1);
      process.stdout.write(fs.readFileSync(db));
    """, binary=True)
    require(snapshot.startswith(b"SQLite format 3\0"), "Sauvegarde SQLite invalide")
    # Original beta image is trusted, not the candidate being deployed.
    img = inspect(env["owner"])["Image"]
    docker("run", "--rm", "-i", "--network", "none", *LIMITS, "--memory", "192m",
           "--user", "0:0", "--cap-add", "CHOWN", "--cap-add", "DAC_OVERRIDE",
           "--mount", "type=volume,source="+ROOMS+",target=/data",
           "--entrypoint", "node", img, "-e", """
      const fs=require('node:fs'), {DatabaseSync}=require('node:sqlite');
      const tmp='/data/import.db';
      fs.writeFileSync(tmp,fs.readFileSync(0));
      const db=new DatabaseSync(tmp,{readOnly:true});
      if(db.prepare('pragma quick_check').get().quick_check!=='ok')process.exit(1);
      db.close();
      fs.renameSync(tmp,'/data/rooms.db');
      fs.chownSync('/data/rooms.db',1000,1000);
      fs.chownSync('/data',1000,1000);
    """, data=snapshot)


def launch(env, slot, image, sha):
    name = "marketbattle-"+slot
    if exists(name):
        old = owned(name, env)
        docker("rm", "-f", old["Id"])
        # Only an unused, untagged image of this retired slot is eligible.
        if image != old["Image"]:
            try:
                obj = json.loads(docker("image", "inspect", old["Image"]))[0]
                if not obj.get("RepoTags"):
                    docker("image", "rm", old["Image"])
            except subprocess.CalledProcessError:
                pass
    docker("run", "-d", "--name", name, "--network", "container:"+env["owner"],
           "--label", LABEL+"="+env["owner"], "--label", "marketbattle.revision="+sha,
           *LIMITS, "--memory", "256m", "--mount", "type=volume,source="+ROOMS+",target=/data",
           "-e", "HOST=127.0.0.1", "-e", "PORT="+str(PORTS[slot]), image)


def restore(env, old):
    if old:
        configure(env, old["slot"])
        probe(env, old["sha"])
    else:
        if exists(ROUTER):
            r = owned(ROUTER, env)
            if r["State"]["Running"]:
                docker("stop", "-t", "5", r["Id"])
        if not inspect(ORIGINAL)["State"]["Running"]:
            docker("start", ORIGINAL)
        probe(env)


def update():
    env = environment()
    require(env == json.loads((BASE / "environment.json").read_text()), "La configuration IPvlan a changé.")
    old = json.loads(STATE.read_text()) if STATE.exists() else None
    if (BASE/"switching").exists():
        # Repair an interrupted switch before removing any inactive container.
        restore(env, old)
        (BASE/"switching").unlink()
    sha = revision()
    if old and old["sha"] == sha:
        return
    slot = "green" if old and old["slot"]=="blue" else "blue"
    retry = BASE/"retry.json"
    if retry.exists():
        failed = json.loads(retry.read_text())
        if failed["sha"] == sha and time.time() < failed["until"]:
            return
    # A broken push must not saturate a VPS shared with other applications.
    atomic(retry, json.dumps({"sha":sha, "until":time.time()+600}))
    image = build(sha)
    if revision()!=sha:
        print("Un push plus récent est arrivé. Bascule annulée.")
        return
    volume(env)
    if old:
        previous = owned("marketbattle-"+old["slot"], env)
        require(previous["State"]["Running"], "Version active arrêtée")
        require(owned(ROUTER, env)["State"]["Running"], "Proxy arrêté")
    else:
        require(inspect(ORIGINAL)["State"]["Running"], "Le proxy initial est arrêté.")
        if exists(ROUTER):
            owned(ROUTER, env)
        probe(env)
    require(environment()==env, "Réseau modifié pendant la construction")
    atomic(BASE/"switching", sha)
    try:
        if not old:
            docker("stop", "-t", "10", ORIGINAL)
            migrate(env)
        launch(env, slot, image, sha)
        probe(env, sha, slot)
        configure(env, slot)
        probe(env, sha)
        atomic(STATE, json.dumps({"sha":sha,"slot":slot}))
    except BaseException:
        print("Échec de la bascule. Restauration de la version précédente.", flush=True)
        restore(env, old)
        (BASE/"switching").unlink()
        raise
    (BASE/"switching").unlink()
    retry.unlink()
    print("En ligne : https://"+env["domain"]+"/version.txt · "+sha, flush=True)


def install():
    require(os.geteuid()==0, "Exécuter depuis le compte administrateur du VPS")
    for tool in ("ip","docker","curl","systemctl"):
        require(shutil.which(tool), "Commande manquante : "+tool)
    units = Path("/etc/systemd/system")
    service = units / (UNIT+".service")
    timer = units / (UNIT+".timer")
    env = environment()
    require(inspect(ORIGINAL)["State"]["Running"], "Le proxy de la bêta doit être actif.")
    for name in (ROUTER,"marketbattle-blue","marketbattle-green"):
        require(not exists(name), "Conteneur existant : "+name)
    for path in (service,timer,BASE):
        require(not os.path.lexists(path), "Installation déjà présente : "+str(path))
    probe(env)
    require(Path("/usr/bin/python3").exists(), "Python 3 système requis")
    print("Branche main joignable : "+revision(), flush=True)
    BASE.mkdir(mode=0o700,parents=True)
    ROUTES.mkdir(mode=0o755)
    atomic(BASE/"environment.json",json.dumps(env))
    atomic(BASE/"auto.py", Path(__file__).read_text())
    service.write_text("""[Unit]
Description=MarketBattle - déployer main
After=docker.service network-online.target
[Service]
Type=oneshot
Environment=GIT_TERMINAL_PROMPT=0
ExecStart=/usr/bin/python3 -I /opt/marketbattle-auto/auto.py update
TimeoutStartSec=35min
Nice=10
UMask=0077
""")
    interval = 30 if shutil.which("git") else 120
    timer.write_text("""[Unit]
Description=MarketBattle - suivre main
[Timer]
OnBootSec=90s
OnUnitInactiveSec=%ds
AccuracySec=2s
[Install]
WantedBy=timers.target
""" % interval)
    run("systemctl","daemon-reload")
    run("systemctl","enable","--now",UNIT+".timer")
    print("Mises à jour activées. Vérification toutes les %d secondes." % interval,flush=True)
    try:
        run("systemctl","start",UNIT+".service",timeout=2200)
    finally:
        run("journalctl","-u",UNIT+".service","-n","16","--no-pager",stream=True)


if __name__=="__main__":
    try:
        if sys.argv[1:]==["install"]:
            install()
        elif sys.argv[1:]==["update"]:
            with (BASE/"lock").open("a") as lock:
                fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
                update()
        else:
            sys.exit("Usage : auto.py install | update")
    except Exception as err:
        print("MarketBattle : "+str(err),file=sys.stderr)
        sys.exit(1)
