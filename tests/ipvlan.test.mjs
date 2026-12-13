import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const address='192.0.2.22',dns='example.duckdns.org';
const linux={skip:process.platform!=='linux'};
// No access to a Docker daemon or host networking. The only available docker
// command is a transcript recorder. The real Bash validation runs unchanged.
function simulate(t,args,env={}){
  const dir=mkdtempSync(join(root,'tests','.mb-ops-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const stub=(name,body)=>writeFileSync(join(dir,name),'#!/bin/bash\nset -eu\n'+body+'\n',{mode:0o700});
  const logfile=join(dir,'calls');
  writeFileSync(logfile,'');
  stub('ip',`
    case "$*" in
      "-o -4 address show") echo '1: lo inet 127.0.0.1/8 scope host lo'
        echo '3: eth0 inet 192.0.2.8/24 brd 192.0.2.255 scope global eth0'
        if [[ -n "$EXTRA" ]]; then echo "3: eth0 inet $EXTRA/24 scope global secondary eth0:0"; fi ;;
      "-4 route show default dev eth0") echo "default via $GW dev eth0 onlink" ;;
      *) exit 9;;
    esac`);
  stub('getent','echo "$DNS STREAM example.duckdns.org"');
  stub('dig','echo "$IPV6"');
  stub('docker',`
    [[ $1 == --host && $2 == unix:///var/run/docker.sock ]]
    shift 2
    printf '%s\\n' "$*" >> "$LOG"
    case "$1 $2" in
      "info --format") echo ipvlan;;
      "container ls") echo other-site; echo "$CONFLICT";;
      "network ls") echo bridge;echo host;;
      "volume ls") ;;
      "network inspect") echo "$NET";;
      "build --network") [[ $4 == --iidfile ]]; printf "sha256:%064d" 1 > "$5";;
      "image inspect") ;;
      "network create") printf '%064d' 2;;
      "container create")
        if [[ $4 == marketbattle-beta ]]; then printf '%064d' 3; else printf '%064d' 4; fi;;
      "container start"|"volume create"|"network rm"|"container rm"|"logs --tail") ;;
      "exec "*)
        if [[ "$FAIL" == 1 ]]; then exit 9; fi
        printf '%s' "$6" | node --input-type=module --check ;;
      *) echo "$*" >&2;exit 21;;
    esac`);
  const proc=spawnSync('bash',['deploy/ipvlan.sh',...args],{cwd:root,encoding:'utf8',
    env:{PATH:dir+':'+process.env.PATH,TMPDIR:dir,LOG:logfile,EXTRA:'',NET:'bridge  172.18.0.5/16',GW:'192.0.2.1',DNS:address,IPV6:'',CONFLICT:'',FAIL:'',...env}});
  return {...proc,log:readFileSync(logfile,'utf8')};
}
test('IPvlan · le contrôle seul accepte une IPv4 réservée sans publier de port',linux,t=>{
  const r=simulate(t,['--check',address,dns]);
  assert.equal(r.status,0,r.stderr);
  assert.match(r.stdout,/réussis/);
  assert.doesNotMatch(r.log,/build |pull |create |start |rm /);
});
test('IPvlan · refus avant création en cas de conflit, passerelle différente ou DNS incorrect',linux,t=>{
  for(const [addr,host,env] of [
    ['192.0.2.8',dns,{}],['192.0.2.1',dns,{}],['198.51.100.9',dns,{}],['0.0.0.0',dns,{}],
    [address,dns,{EXTRA:address}],[address,dns,{GW:'192.0.2.254'}],[address,dns,{DNS:'192.0.2.8'}],
    [address,dns,{IPV6:'2001:db8::2'}],[address,dns,{CONFLICT:'marketbattle-beta'}],
    [address,dns,{NET:'macvlan eth0 192.0.2.10/24'}],[address,dns,{NET:'bridge  192.0.2.22/24'}],
    [address,'example.duckdns.org/evil',{}]
  ]){
    const r=simulate(t,[addr,host],env);
    assert.equal(r.status,1,r.stdout+r.stderr);
    assert.doesNotMatch(r.log,/build |pull |create |start |rm /);
  }
});
test('IPvlan · seule la seconde IP est attribuée et HTTPS partage le réseau du jeu',linux,t=>{
  const r=simulate(t,[address,dns]);
  assert.equal(r.status,0,r.stderr);
  assert.match(r.log,/network create --driver ipvlan .*--ip-range 192\.0\.2\.22\/32 .*parent=eth0/);
  assert.match(r.log,/container create --name marketbattle-beta .*--ip 192\.0\.2\.22 .*HOST=127\.0\.0\.1 -e PORT=3000/);
  assert.match(r.log,/--network container:0+3 .*--from example\.duckdns\.org --to http:\/\/127.0.0.1:3000/);
  assert.doesNotMatch(r.log,/--publish| -p |--network host| rm |192\.0\.2\.8|other-site|restart=always/);
});
test('IPvlan · en cas d’échec interne, nettoyage limité aux identifiants créés',linux,t=>{
  const r=simulate(t,[address,dns],{FAIL:'1'});
  assert.equal(r.status,1);
  assert.match(r.log,/container rm -f 0+3\nnetwork rm 0+2/);
  assert.doesNotMatch(r.log,/rm .*other-site|restart |prune/);
});
