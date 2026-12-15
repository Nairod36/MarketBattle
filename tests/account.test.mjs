import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {Readable} from 'node:stream';
import {createStore} from '../local/db.mjs';
import {soloGame} from '../game/circuit.ts';
import {newCampaigns,upgradeComputer,acquire,launch,careerMove} from '../game/career.ts';
import {validProgress} from '../game/progress.ts';

function play(){
  return {mode:'career',save:{campaigns:newCampaigns(),current:'sakura',solo:soloGame(),local:null,seat:0,cover:false,
    lifetime:0,played:0,best:0,wins:0,earned:0,audio:false,scored:[]}};
}
function api(db){
  return async(body,cookie='',origin='https://example.org')=>{
    const req=Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{
      method:'POST',socket:{remoteAddress:'127.0.0.1'},headers:{origin,host:'example.org','x-forwarded-proto':'https',
        'content-type':'application/json','x-marketbattle':'1',cookie}});
    const result={};
    await db.account(req,{writeHead(status,headers){Object.assign(result,{status,headers,cookie:headers['Set-Cookie']?.split(';')[0]})},
      end(data){result.data=JSON.parse(data)}});
    return result;
  }
}
test('Compte · reprise sur un second appareil, conflits, session et séparation de la progression',async t=>{
  const db=createStore();t.after(()=>db.close());
  const request=api(db),progress=play(),credentials={name:'test_A',password:randomBytes(16).toString('hex')};
  assert.equal(validProgress(progress),true);
  const register={op:'register',progress,...credentials};
  assert.equal((await request(register,'','https://other.example.org')).status,403);
  const first=await request(register);
  assert.equal(first.status,200);
  assert.match(first.headers['Set-Cookie'],/HttpOnly; SameSite=Strict; Path=.*Secure/);
  assert.equal(first.headers['Cache-Control'],'no-store');
  const {id,version}=first.data;
  assert.equal(version,1);assert.equal(first.data.secret,undefined);
  assert.equal((await request({...register,name:'TEST_a'})).status,409);
  const signIn={...credentials,op:'login'};
  assert.equal((await request({...signIn,password:credentials.password+'x'})).status,401);
  progress.save.campaigns.cyber=upgradeComputer({...progress.save.campaigns.cyber,rep:150},2);
  progress.save.campaigns.sakura=careerMove(launch(acquire(progress.save.campaigns.sakura,'coffee'),'blend'),{kind:'end'});
  const save={op:'save',id,version,progress};
  assert.equal((await request(save)).status,401);
  const result=await request(save,first.cookie);
  assert.equal(result.data.version,2);
  assert.equal((await request(save,first.cookie)).data.version,2);
  const second=await request(signIn);
  assert.equal(second.data.progress.save.campaigns.cyber.pc,2);
  assert.equal(second.data.progress.save.campaigns.sakura.pc,1);
  assert.equal(second.data.progress.save.campaigns.sakura.look.prop,'coffee');
  const wire=JSON.parse(JSON.stringify(progress));
  assert.deepEqual(second.data.progress,wire);
  assert.notEqual(second.cookie,first.cookie);
  const stale=await request({...save,progress:play()},second.cookie);
  assert.equal(stale.status,409);assert.deepEqual(stale.data.latest.progress,wire);
  const other=await request({...register,name:'test_B'});
  assert.equal((await request({...save,version:2},other.cookie)).status,401);
  assert.equal((await request({op:'session',id},other.cookie)).status,401);
  assert.equal((await request({op:'logout',id},first.cookie)).status,200);
  assert.equal((await request({op:'session',id},first.cookie)).status,401);
  assert.equal((await request({op:'session',id},second.cookie)).status,200);
});
test('Compte · refus des inventaires incohérents et des sauvegardes incomplètes',()=>{
  const p=play();
  const london=p.save.campaigns.london;
  for(const invalid of [0,-1,2,7,1.5,'1',null]){
    london.pc=invalid;assert.equal(validProgress(p),false);
  }
  delete london.pc;assert.equal(validProgress(p),true);
  p.save.soloWear='ember';assert.equal(validProgress(p),false);
  p.save.soloWear='basic';p.save.campaigns.london.look.prop='coffee';assert.equal(validProgress(p),false);
  p.save.campaigns.london.look.prop='bare';p.save.campaigns.london.theme='sakura';assert.equal(validProgress(p),false);
  assert.equal(validProgress({save:{}}),false);
});

test('Compte · la progression survit au redémarrage et les salons restent indépendants',async t=>{
  const {mkdtempSync,rmSync}=await import('node:fs');
  const dir=mkdtempSync('./mb-account-'),path=dir+'/test.db';
  t.after(()=>rmSync(dir,{force:true,recursive:true}));
  let db=createStore(path);
  const credentials={name:'test_restore',password:randomBytes(16).toString('hex')};
  const registration=await api(db)({op:'register',progress:play(),...credentials});
  assert.equal(registration.status,200);
  db.close();db=createStore(path);t.after(()=>db.close());
  await db.prune(Date.now()+86400000);
  const again=await api(db)({op:'session',id:registration.data.id},registration.cookie);
  assert.deepEqual(again.data,registration.data);
  assert.equal((await api(db)({op:'login',...credentials})).data.id,registration.data.id);
});

test('Le capital des prochaines parties solo est attribué au compte par le serveur',async t=>{
  const {DatabaseSync}=await import('node:sqlite');
  const {accounts}=await import('../local/accounts.mjs');
  const db=new DatabaseSync(':memory:');t.after(()=>db.close());
  const request=api({account:accounts(db)});
  const register={op:'register',progress:play(),soloCapital:1_000_000,password:randomBytes(18).toString('hex')};
  const a=await request({...register,name:'First'}),b=await request({...register,name:'Second'});
  assert.equal(a.data.soloCapital,undefined);
  const id=a.data.id;
  db.prepare('INSERT INTO mb_solo_capital(owner,cents) VALUES(?,?)').run(id,1_000_000);
  const update=await request({op:'save',id,version:1,progress:play(),soloCapital:10000},a.cookie);
  assert.equal(update.status,200);
  assert.equal((await request({op:'session',id},a.cookie)).data.soloCapital,1_000_000);
  assert.equal((await request({op:'session',id:b.data.id},b.cookie)).data.soloCapital,undefined);
  assert.equal((await request({op:'save',id,version:1,progress:{...play(),mode:'solo'}},a.cookie)).data.latest.soloCapital,1_000_000);
});
