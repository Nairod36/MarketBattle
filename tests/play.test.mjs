import {test} from 'node:test';
import assert from 'node:assert/strict';
import {start,apply,value,closeDay,ROUND,START,DAYS,payout,xp} from '../game/engine.ts';
import {dispatch,respond} from '../game/rooms.ts';
import {createStore} from '../local/db.mjs';

const trade=(asset=0,qty=1,side='buy')=>({kind:'trade',order:{asset,qty,side}});
const end={kind:'end'};
test('Le premier ordre respecte le capital et débloque la quête une seule fois',()=>{
  const {players:[p],market:m}=start();
  apply(p,m,trade(0,4));
  assert.equal(p.cash,200);assert.equal(value(p,m),START);assert.equal(xp(p),50);
  apply(p,m,trade(0,2,'sell'));apply(p,m,trade());
  assert.equal(p.costs[0],7350);assert.equal(value(p,m),START);assert.equal(xp(p),50);
  assert.throws(()=>apply(p,m,trade()),/ordres/);
});
test('Les ordres impossibles ne modifient rien',()=>{
  const {players:[p],market:m}=start(),before=structuredClone(p);
  for(const a of [trade(0,6),trade(1,1,'sell'),trade(-1),trade(1,.5),trade(0,-4),trade(3,NaN),trade(2,0),trade('0'),trade(0,1,'borrow')])
    assert.throws(()=>apply(p,m,a));
  assert.deepEqual(p,before);
  apply(p,m,end);assert.throws(()=>apply(p,m,trade()),/terminée/);
});
test('La nouvelle influence le cours à la clôture et le patrimoine inclut les titres',()=>{
  const g=start(),p=g.players[0];apply(p,g.market,trade(0,4));closeDay(g,false,0,()=>.6);
  assert.equal(p.values.length,2);assert.ok(value(p,g.market)>11000);
  for(let i=1;i<DAYS;i++)closeDay(g,false,0,()=>.5);
  assert.equal(g.market.day,6);assert.equal(p.values.length,6);
  assert.throws(()=>apply(p,g.market,trade()));closeDay(g);assert.equal(p.values.length,6);
});
test('Les urgences expirent à 30 s et ne sont créditées qu’une fois',()=>{
  const g=start(true);closeDay(g,false,1000,()=>0);
  const a=trade(g.market.news.asset);
  apply(g.players[0],g.market,a,1001);apply(g.players[0],g.market,a,1100);
  apply(g.players[1],g.market,a,31000);
  assert.equal(xp(g.players[0]),30);assert.equal(xp(g.players[1]),0);
});
test('Le pot est intégralement distribué, y compris à égalité',()=>{
  for(const [a,b] of [[1,2],[5,4],[2,2]]) assert.equal(payout(a,b)+payout(b,a),2*START);
  assert.equal(payout(3,2),20000);assert.equal(payout(1,2),0);
});

async function room(t){
  const db=createStore();t.after(()=>db.close());
  let time=100000;
  const send=msg=>dispatch(db,msg,()=>time);
  const host=await send({op:'create'});
  assert.equal(host.view.waiting,true);
  const code=host.view.code;
  const guest=await send({op:'join',code});
  const peers=[host,guest].map(({token})=>({
    read:()=>send({op:'read',code,token}).then(r=>r.view),
    move:(action,day=1,index=0)=>send({op:'move',code,token,day,index,action}).then(r=>r.view)
  }));
  return {db,peers,send,code,advance:ms=>{time+=ms;}};
}
test('Deux clients, deux secrets, aucun troisième joueur et des positions privées',async t=>{
  const {peers:[a,b],send,code}=await room(t);
  await assert.rejects(send({op:'join',code}),/complet/);
  await assert.rejects(send({op:'read',code,token:'fake'}),/invalide/);
  const one=await a.move(trade()),two=await b.read();
  assert.deepEqual(one.market,two.market);assert.equal(one.self.trades.length,1);
  assert.equal(two.self.trades.length,0);
  assert.ok(!('keys' in one || 'players' in one));assert.equal(two.opponent,START);
  await assert.rejects(a.move(trade()),/changé/);
});
test('Les validations simultanées donnent un seul cours par séance et le même classement',async t=>{
  const {peers:[a,b]}=await room(t);
  await Promise.all([a.move(trade(0,3)),b.move(trade(1,2))]);
  for(let d=1;d<=DAYS;d++){
    await Promise.all([a.move(end,d,1),b.move(end,d,1)]);
    const x=await a.read(),y=await b.read();
    assert.deepEqual(x.market,y.market);assert.equal(x.market.day,d+1);
    assert.equal(x.opponent,value(y.self,y.market));assert.equal(y.opponent,value(x.self,x.market));
  }
  await assert.rejects(a.move(trade(),6,1),/terminée/);
});
test('Échéance, ordre en retard, déconnexion et expiration du salon',async t=>{
  const {peers:[a,b],advance}=await room(t);
  await a.move(end);
  await assert.rejects(a.move(trade()),/terminée/);
  advance(ROUND);
  await assert.rejects(b.move(trade()),/changé/);
  assert.equal((await b.read()).market.day,2);
  advance(ROUND*4);
  const final=await a.read();assert.equal(final.market.day,6);
  assert.equal(final.opponent,10000);
  advance(31*60000);
  await assert.rejects(b.read(),/expiré/);
});
test('Le serveur HTTP traite la création, le code et les requêtes invalides',async t=>{
  const db=createStore();t.after(()=>db.close());
  const call=body=>respond(db,new Request('https://localhost/api/duel',{method:'POST',headers:{'content-type':'application/json'},body}));
  assert.equal((await call('confus')).status,400);
  assert.equal((await call('x'.repeat(3000))).status,400);
  const first=await call('{"op":"create"}');
  assert.equal(first.status,200);assert.equal(first.headers.get('Cache-Control'),'no-store');
  const {view}=await first.json();
  assert.equal((await call(JSON.stringify({op:'join',code:view.code}))).status,200);
});


test('Les pronostics gratuits récompensent les séries et ne changent pas le capital',()=>{
  const g=start(),p=g.players[0];
  for(const bonus of [15,30,45,45]){
    apply(p,g.market,{kind:'guess',direction:'up'});
    assert.throws(()=>apply(p,g.market,{kind:'guess',direction:'down'}),/déjà/);
    closeDay(g,false,10,()=>.75);
    assert.equal(p.history.at(-1).bonus,bonus);
    assert.equal(p.trades.length,0);
    assert.equal(p.cash,START);
    assert.equal(p.guess,undefined);
  }
  assert.throws(()=>apply(p,g.market,{kind:'guess',direction:'none'}));
  apply(p,g.market,{kind:'guess',direction:'down'});
  closeDay(g,false,20,()=>.75);
  assert.equal(p.history.at(-1).streak,0);
  assert.equal(xp(p),135);
});
test('Les contributions des titres expliquent la variation affichée à la clôture',()=>{
  const g=start(),p=g.players[0];
  apply(p,g.market,trade(0,2));apply(p,g.market,trade(2,2));
  closeDay(g,false,0,()=>.65);
  const r=p.history[0];
  assert.equal(r.moves.reduce((a,b)=>a+b),r.difference);
  assert.equal(r.difference,p.values[1]-START);
  assert.equal(r.earned,50);
});
test('Les prédictions restent secrètes en duel et sont évaluées au même cours',async t=>{
  const {peers:[a,b]}=await room(t);
  await a.move({kind:'guess',direction:'up'});
  assert.equal((await b.read()).self.guess,undefined);
  await b.move({kind:'guess',direction:'down'});
  await Promise.all([a.move(end),b.move(end)]);
  const x=(await a.read()).self.history[0],y=(await b.read()).self.history[0];
  assert.equal(x.change,y.change);
  assert.equal(x.bonus+y.bonus,x.change===0?0:15);
});
