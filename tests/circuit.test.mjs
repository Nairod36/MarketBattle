import {test} from 'node:test';
import assert from 'node:assert/strict';
import {apply,available,closeDay,count,DAYS,deck,events,last,ORDERS,start,START,value} from '../game/engine.ts';
import {closeSolo,rivals,soloGame,soloTarget,unlocked,victory} from '../game/circuit.ts';
import {dispatch} from '../game/rooms.ts';
import {createStore} from '../local/db.mjs';

const card=id=>({kind:'card',card:id});
const buy=(asset,qty=1)=>({kind:'trade',order:{asset,qty,side:'buy'}});
function play(cardId,cycle,orders,guess){
  const g=start(false,false,0,'beginner',cycle),p=g.players[0],m=g.market;
  if(guess)apply(p,m,{kind:'guess',direction:guess});
  for(const order of orders)apply(p,m,order);
  apply(p,m,card(cardId));
  closeDay(g,false,100);
  const r=p.history[0];
  assert.equal(r.card,cardId);
  assert.equal(p.card,undefined);
  assert.equal(value(p,m),START+r.difference);
  assert.equal(r.difference,r.moves.reduce((a,v)=>a+v,0)+r.cardGain);
  return r;
}
test('Bouclier ne couvre que la perte nette, au maximum 5 $',()=>{
  assert.equal(play('guard',1,[buy(2,7)]).cardGain,500);
  assert.equal(play('guard',2,[buy(0)]).difference,0);
  assert.equal(play('guard',0,[buy(0)]).cardGain,0);
});
test('Turbo exige à la fois un gain et un pronostic juste',()=>{
  assert.equal(play('boost',0,[buy(0,4)],'up').cardGain,500);
  assert.equal(play('boost',0,[buy(0,1)],'up').cardGain,322);
  assert.equal(play('boost',0,[buy(0,4)],'down').cardGain,0);
  assert.equal(play('boost',0,[buy(2,3)],'down').cardGain,0);
  assert.equal(play('boost',0,[buy(0)]).cardGain,0);
});
test('Trio exige trois titres en portefeuille et deux hausses',()=>{
  assert.equal(play('trio',0,[buy(0),buy(2),buy(4)]).cardGain,400);
  assert.equal(play('trio',1,[buy(0),buy(2),buy(4)]).cardGain,0);
  assert.equal(play('trio',0,[buy(0,2),buy(4)]).cardGain,0);
});
test('Les cartes sont validées, limitées et sauvegardées sans consommer d’ordre',()=>{
  const g=start(),p=g.players[0],m=g.market;
  for(const bad of ['__proto__','none',false,0,null])assert.throws(()=>apply(p,m,card(bad)),/inconnue/);
  apply(p,m,card('boost'));
  assert.equal(count(p,1),0);
  assert.throws(()=>apply(p,m,card('guard')),/seule/);
  closeDay(g);
  const saved=JSON.parse(JSON.stringify(g));
  assert.throws(()=>apply(saved.players[0],saved.market,card('boost')),/déjà/);
  assert.equal(available(saved.players[0],'boost'),false);
  apply(p,m,{kind:'end'});
  assert.throws(()=>apply(p,m,card('trio')),/terminée/);
});
test('Les deux signaux touchent des entreprises différentes, sur le même marché',()=>{
  for(const cycle of [0,1,2,17,52]){
    const g=start(true,false,0,'beginner',cycle),m=g.market;
    for(let d=1;d<=DAYS;d++){
      const e=events[m.event],before=m.charts.map(last);
      assert.notEqual(e.asset,m.news.asset);
      const copy=structuredClone(g);
      closeDay(g,false,100);closeDay(copy,false,1200);
      assert.deepEqual(copy.market.charts,m.charts);
      const print=m.tape.at(-1);
      assert.equal(print.quotes[e.asset].headline,e.up?620:-620);
      for(const [i,q] of print.quotes.entries()){
        const bp=Math.min(1500,Math.max(-1500,q.headline+q.sector+q.trend+q.valuation+q.follow+(q.earnings?.impact??0)));
        assert.equal(last(m.charts[i]),Math.round(before[i]*(10000+bp)/10000));
      }
    }
  }
});
test('Trois rivaux respectent le même budget, les mêmes cours et la limite d’ordres',()=>{
  for(const id of rivals.keys())for(const cycle of [0,1,3,7,11]){
    const g=soloGame(id,cycle),bot=g.rival.player;
    const reference=start(false,false,0,'beginner',cycle);
    for(let d=1;d<=DAYS;d++){
      const p=g.players[0];
      if(d<=3)apply(p,g.market,card(deck[d-1]));
      apply(p,g.market,{kind:'end'});
      closeSolo(g);
      closeDay(reference,false,0);
      assert.deepEqual(g.market.charts,reference.market.charts);
      assert.equal(bot.values.length,d+1);
      assert.ok(count(bot,d)<=ORDERS && bot.cash>=0 && bot.holdings.every(n=>n>=0));
      assert.equal(last(bot.values),value(bot,g.market));
      assert.equal(victory(g),false);
    }
    closeSolo(g);assert.equal(bot.values.length,DAYS+1);
  }
});
test('La victoire exige le capital cible et une avance stricte à la dernière clôture',()=>{
  const game=soloGame();
  const p=game.players[0],r=game.rival.player;
  p.cash=11000;
  assert.equal(victory(game),false);
  game.market.day=DAYS+1;
  assert.equal(victory(game),true);
  r.cash=11000;assert.equal(victory(game),false);
  r.cash=10000;p.cash=10999;assert.equal(victory(game),false);
  assert.ok(unlocked(0,[]));assert.ok(!unlocked(1,[]));assert.ok(unlocked(1,[0]));
  assert.ok(!unlocked(2,[0]));assert.ok(unlocked(2,[0,1]));assert.ok(!unlocked(3,[0,1,2]));
});
test('Ancienne sauvegarde solo sans rival ni historique',()=>{
  const g=start();
  for(let i=0;i<DAYS;i++)closeSolo(g,()=>.5);
  assert.equal(g.market.day,DAYS+1);assert.equal(victory(g),false);
});
test('Cartes secrètes en duel, y compris à la clôture par expiration',async t=>{
  const store=createStore();t.after(()=>store.close());
  let now=1000;
  const send=msg=>dispatch(store,msg,()=>now);
  const a=await send({op:'create'}),code=a.view.code,b=await send({op:'join',code});
  const move=(token,action)=>send({op:'move',code,token,action,day:1,index:0});
  const read=async token=>(await send({op:'read',code,token})).view;
  await Promise.all([move(a.token,card('guard')),move(b.token,card('trio'))]);
  await assert.rejects(move(a.token,card('guard')),/seule/);
  assert.equal((await read(a.token)).self.card,'guard');
  assert.ok(!JSON.stringify(await read(b.token)).includes('guard'));
  now+=90000;
  const first=await read(a.token),second=await read(b.token);
  assert.deepEqual(first.market,second.market);
  assert.equal(first.self.history[0].card,'guard');
  assert.equal(second.self.history[0].card,'trio');
  assert.ok(!JSON.stringify(first).includes('trio'));
});

test('Mise personnalisée en Solo · même capital pour le rival, objectif +10 %, aucun effet sur les duels',()=>{
  const capital=1_000_000;
  for(const id of rivals.keys()){
    const match=soloGame(id,0,'beginner',capital),p=match.players[0],r=match.rival.player;
    assert.deepEqual([p.cash,r.cash,p.values[0],r.values[0]],Array(4).fill(capital));
    assert.equal(soloTarget(capital),1_100_000);
    for(let d=1;d<=DAYS;d++){
      apply(p,match.market,{kind:'end'});
      closeSolo(match,()=>.42);
      assert.ok(r.cash>=0&&count(r,d)<=ORDERS);
    }
    r.holdings.fill(0);r.cash=capital;
    p.cash=1_099_999;assert.equal(victory(match),false);
    p.cash++;assert.equal(victory(match),true);
  }
  assert.equal(soloGame().players[0].cash,START);
  assert.deepEqual(start(true).players.map(p=>p.cash),[START,START]);
  assert.equal(soloTarget(START),11000);
});
