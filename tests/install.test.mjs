import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

// Only run the read-only checks, using fictitious interfaces and sockets.
// Stop before the first filesystem change even if the installer's flags change.
const script=readFileSync(new URL('../deploy/install.sh',import.meta.url),'utf8');
const preflight=script.slice(0,script.indexOf('((EUID==0))'))
  .replace('[[ -d /run/systemd/system ]]','true')
  .replace('[[ ! -e $path && ! -L $path ]]','true');
const fixtures=[
  'ip(){ echo "2: eth0 inet 192.0.2.1/24 scope global eth0"; }',
  'ss(){ if [[ -n "$SOCKET" ]]; then echo "LISTEN 0 511 $SOCKET 0.0.0.0:*"; fi; }',
  'getent(){ return 2; }',
  'systemctl(){ echo not-found; }',
  'curl(){ return 1; }','tar(){ return 1; }','xz(){ return 1; }'
].join('\n');
function check(host,socket){
  assert.ok(preflight.endsWith('if $check; then exit 0; fi\n'));
  return spawnSync('bash',['-c',fixtures+'\n'+preflight,'deploy/install.sh','--check',host,'80'],{
    cwd:fileURLToPath(new URL('../',import.meta.url)),encoding:'utf8',env:{SOCKET:socket},
  });
}
test('VPS · refuse une adresse globale ou absente du serveur',{skip:process.platform!=='linux'},()=>{
  for(const address of ['0.0.0.0','192.0.2.2','192.0.2.1;true']){
    assert.equal(check(address,'').status,1);
  }
});
test('VPS · refuse un port occupé, y compris en écoute globale',{skip:process.platform!=='linux'},()=>{
  for(const local of ['192.0.2.1:80','0.0.0.0:80','*:80','[::]:80','[::ffff:192.0.2.1]:80']){
    const run=check('192.0.2.1',local);
    assert.equal(run.status,1);
    assert.match(run.stderr,/occupé/);
  }
});
test('VPS · accepte le même port sur une autre IPv4 sans changer le service',{skip:process.platform!=='linux'},()=>{
  for(const local of ['','192.0.2.2:80']){
    const run=check('192.0.2.1',local);
    assert.equal(run.status,0,run.stderr);
    assert.match(run.stdout,/réussis/);
  }
});
