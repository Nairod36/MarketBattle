import {test} from 'node:test';
import assert from 'node:assert/strict';
import {start,apply,count,DAYS,START,closeDay,value,last,fee,buyingPower,planLimit} from '../game/engine.ts';
import {calendar,priceHistory,quote} from '../game/market.ts';
import {acquire,launch,careerMove,newCampaigns,newCareer,orderLimit,useSupply,openDay} from '../game/career.ts';
import {closeSolo,soloGame} from '../game/circuit.ts';
import {validProgress} from '../game/progress.ts';
import {dispatch} from '../game/rooms.ts';
import {createStore} from '../local/db.mjs';

const advanced=(cycle=0)=>start(false,false,0,'advanced',cycle);
const trade=(asset,qty=1,side='buy')=>({kind:'trade',order:{asset,qty,side}});
const plan=(kind,asset=0,qty=1)=>({kind:'plan',plan:{kind,asset,qty}});
const end={kind:'end'};
const progress=()=>({mode:'career',save:{solo:soloGame(),local:null,current:'london',campaigns:newCampaigns(),
  lifetime:0,played:0,best:0,wins:0,earned:0,scored:[]}});

test('Annonce, écho, revalorisation et retournement sans tirage de cours',()=>{
  const g=start(),m=g.market,i=m.news.asset;
  const positive=quote(m,i);
  assert.ok(positive.close>positive.open);
  assert.ok(quote({...m,news:{asset:i,up:false}},i).close<positive.open);
  assert.equal(quote(m,2).headline,-620);
  assert.equal(quote({...m,event:4},2).headline,620);
  const before=structuredClone(g);
  closeDay(g);assert.equal(m.tape[0].quotes[i].close,positive.close);
  assert.ok(quote(m,i).follow<0);
  closeDay(g);assert.ok(last(m.charts[i])<positive.close);
  const restored=JSON.parse(JSON.stringify(g));
  for(let n=0;n<DAYS;n++){
    closeDay(before,false,1);closeDay(restored,false,200);
  }
  assert.deepEqual(restored.market,before.market);
  assert.notDeepEqual(advanced(3).market.charts,advanced(2).market.charts);
});

test('Ordres de séance, limites de liquidités, commissions et ventilation des gains',()=>{
  const basic=start();
  for(const kind of ['stop','take','dip','short'])assert.throws(()=>apply(basic.players[0],basic.market,plan(kind)));
  const seen=new Set();
  for(let cycle=0;cycle<18;cycle++)for(const kind of ['stop','take','dip','short']){
    const g=advanced(cycle),m=g.market,p=g.players[0];
    if(['stop','take'].includes(kind))apply(p,m,trade(0));
    apply(p,m,plan(kind));
    apply(p,m,{kind:'plan',plan:null});assert.equal(p.plan,undefined);
    apply(p,m,plan(kind));closeDay(g);
    const r=p.history[0],e=r.execution;
    assert.equal(r.difference,r.moves.reduce((a,v)=>a+v,0)-r.fees);
    assert.equal(value(p,m),last(p.values));
    assert.equal(p.plan,undefined);
    assert.equal(count(p,1),Number(kind==='stop'||kind==='take'));
    assert.ok(p.cash>=0&&p.holdings.every(q=>q>=0));
    if(!e.filled){assert.equal(e.fee,0);continue;}
    seen.add(kind);
    assert.equal(e.fee,fee(m,e.price));
    if(kind==='short')assert.equal(p.cash,START+2450-last(m.charts[0])-e.fee);
    if(kind==='stop'||kind==='take'){
      assert.equal(p.cash,START+e.price-2450-r.fees);
      assert.equal(p.holdings[0],0);
    }
  }
  assert.equal(seen.size,4);
  const g=advanced(),m=g.market,p=g.players[0];
  for(const bad of [plan('malformed'),plan('short',-1),plan('dip',2,1.5),plan('stop'),plan('short',0,5)])
    assert.throws(()=>apply(p,m,bad));
  assert.equal(buyingPower(m,2450,2450),0);
  apply(p,m,plan('short',0,4));apply(p,m,trade(0,4));closeDay(g);
  assert.equal(p.history[0].execution.filled,false);
  assert.equal(p.history[0].fees,49);
});

test('Campagne · outils par rang, consommables séparés, débit unique et échéance',()=>{
  for(let rank=1;rank<=6;rank++){
    const g=start(false,false,0,'beginner',0,rank),p=g.players[0];apply(p,g.market,trade(0));
    for(const [kind,min] of [['dip',4],['stop',4],['take',5],['short',6]]){
      assert.equal(planLimit(g.market,p,0,kind)>0,rank>=min);
    }
  }
  const data=progress(),s=data.save,c=s.campaigns.london;
  assert.equal(acquire(c,'wire'),c);
  let owned={...c,rep:3300,points:100,bank:50000};
  for(const id of ['ticket','ticket','policy','wire'])owned=acquire(owned,id);
  assert.deepEqual(owned.stock,{ticket:2,policy:1,wire:1});
  assert.equal(owned.owned.includes('ticket'),false);assert.equal(c.stock,undefined);
  let playing=launch(owned,'calm');
  assert.equal(acquire(playing,'ticket'),playing);
  const plus=useSupply(playing,'ticket');
  assert.equal(orderLimit(plus),orderLimit(playing)+1);
  assert.equal(useSupply(plus,'ticket'),plus);
  assert.equal(useSupply(plus,'wire'),plus);
  assert.equal(plus.stock.ticket,1);
  const closed=careerMove(plus,end);
  assert.equal(orderLimit(closed),orderLimit(playing));
  assert.equal(useSupply(closed,'wire'),closed);
  const next=useSupply(openDay(closed,closed.trip.offers[0]),'wire');
  const headline=calendar(next.trip.market.cycle,3).news;
  const third=careerMove(next,end);
  assert.deepEqual(third.trip.market.news,headline);assert.equal(third.stock.wire,0);
  s.campaigns.london=third;
  assert.ok(validProgress(JSON.parse(JSON.stringify(data))));
  assert.equal(s.campaigns.cyber.stock,undefined);
  assert.equal(s.solo.players[0].cash,START);
  s.campaigns.london.stock.ticket=-1;assert.equal(validProgress(data),false);
  const insured=careerMove(careerMove(useSupply(playing,'policy'),trade(0,16)),end);
  const report=insured.trip.effects[0];
  assert.ok(report.refund>0&&report.refund<=Math.round(playing.bank*.05));
  assert.equal(insured.stock.policy,0);
  assert.equal(insured.trip.players[0].history[0].difference,insured.trip.players[0].values[1]-playing.bank);
});

test('Duel en ligne · difficulté de l’hôte, ordres privés, même journal et clôture automatique',async t=>{
  const db=createStore();t.after(()=>db.close());
  let now=1234;
  const send=message=>dispatch(db,message,()=>now);
  await assert.rejects(send({op:'create',difficulty:'x'}),/invalide/);
  const a=await send({op:'create',difficulty:'advanced'}),code=a.view.code;
  const b=await send({op:'join',code,difficulty:'beginner'});
  assert.equal(b.view.market.difficulty,'advanced');
  const read=async token=>(await send({op:'read',code,token})).view;
  await send({op:'move',token:a.token,code,day:1,index:0,action:plan('short')});
  assert.equal((await read(a.token)).self.plan.kind,'short');
  assert.ok(!JSON.stringify(await read(b.token)).includes('short'));
  now+=90001;
  const first=await read(a.token),second=await read(b.token);
  assert.deepEqual(first.market,second.market);
  assert.equal(first.market.tape.length,1);
  assert.equal(first.self.history[0].execution.kind,'short');
  assert.equal(first.self.history[0].fees,13);
  assert.equal(second.self.cash,START);
  assert.equal(second.opponent,first.self.cash);
});

test('Ancienne sauvegarde en cours et nouveaux circuits, du débutant au profil à 10 000 $',()=>{
  const old=progress(),m=old.save.solo.market;
  for(const k of ['cycle','difficulty','tape','rank','event'])delete m[k];
  assert.ok(validProgress(old));closeSolo(old.save.solo);assert.ok(validProgress(old));
  for(let i=0;i<35;i++)for(const capital of [10000,1000000])for(const id of [0,1,2]){
    const game=soloGame(id,i,'advanced',capital);
    for(let d=0;d<DAYS;d++){
      closeSolo(game);
      const p=game.rival.player;
      assert.ok(p.cash>=0&&p.holdings.every(q=>Number.isSafeInteger(q)&&q>=0));
      assert.equal(value(p,game.market),last(p.values));
    }
  }
});

test('Le journal conserve les anciens cours sans inventer d’annonces',()=>{
  const g=start(),m=g.market;
  closeDay(g);closeDay(g);
  const [opening,day1,day2]=m.charts[0].slice(-3);
  delete m.tape;
  const expected={opening,archived:[{day:2,open:day1,close:day2},{day:1,open:opening,close:day1}]};
  assert.deepEqual(priceHistory(m,0),expected);
  closeDay(g);
  assert.deepEqual(priceHistory(m,0),expected);
  assert.deepEqual(m.tape.map(d=>d.day),[3]);
  assert.notEqual(opening,day2);
});

test('Une hausse de ventes inférieure au consensus renverse la réaction du marché avancé',()=>{
  const g=advanced();
  closeDay(g);closeDay(g);
  const m=g.market,q=quote(m,m.news.asset);
  assert.ok(m.news.up);
  assert.ok(q.earnings.actual>0&&q.earnings.actual<q.earnings.expected);
  assert.ok(q.earnings.impact<0&&q.reaction>q.open&&q.close<q.open);
  closeDay(g);
  assert.deepEqual(m.tape[2].quotes[m.tape[2].news.asset],q);
});
