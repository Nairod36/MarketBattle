"""Run the actual SQLite transfer and Caddy switch on a disposable CI runner."""
import os
import secrets
import tempfile
from pathlib import Path
from deploy import auto as a


def check(image):
    assert os.getenv("GITHUB_ACTIONS") == "true" and os.getenv("RUNNER_ENVIRONMENT") == "github-hosted"
    token = secrets.token_hex(6)
    a.ROOMS = "mb-sqlite-"+token
    a.CERTS = "mb-certs-"+token
    a.ROUTER = "mb-router-"+token
    sha = os.environ["GITHUB_SHA"]
    # The test network has loopback only. Certificates are checked separately
    # with caddy validate, so the router test never contacts an ACME server.
    owner = a.docker("run","-d","--network","none",*a.LIMITS,
                     "--tmpfs","/data:rw,size=16m,uid=1000,gid=1000,mode=0700",image)
    env = {"owner":owner,"proxy":"caddy:2-alpine","addr":"127.0.0.1","domain":"localhost"}
    a.PORTS.update(initial=3000,front=8080)
    with tempfile.TemporaryDirectory() as tmp:
        a.ROUTES = Path(tmp)
        a.ROUTES.chmod(0o755)
        a.probe(env,sha,"initial")
        a.volume(env)
        a.migrate(env)
        a.launch(env,"blue",image,sha)
        a.probe(env,sha,"blue")
        router = dict(env,domain="http://localhost:8080")
        a.configure(router,"blue")
        a.probe(env,sha,"front")
        a.launch(env,"green",image,sha)
        a.probe(env,sha,"green")
        a.configure(router,"green")
        a.docker("stop","marketbattle-blue")
        a.probe(env,sha,"front")
        count = a.docker("exec","marketbattle-green","node","-e",
                         "const {DatabaseSync}=require('node:sqlite');"
                         "const db=new DatabaseSync(process.env.DB_PATH);"
                         "console.log(db.prepare('select count(*) n from rooms').get().n)")
        assert count == "5", "Salons absents après migration : "+count
        print("SQLite migration and blue/green proxy reload OK")
