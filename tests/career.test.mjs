import test from 'node:test';
import assert from 'node:assert/strict';
import {canActivate,skillCharges,triggerSteps,movingAverage,computers,pcTier,upgradeComputer,newCareer,newCampaigns,launch,careerMove,activate,orderLimit,openDay,rank,visitFloor,acquire,
  buyTower,playBonus,setTrigger,strength,condition,milestones,shop,rent,towerPrice,reserve,themes} from '../game/career.ts';
import {value,last,xp} from '../game/engine.ts';
import {DeskLife,pose} from '../game/ambience.ts';

const end={kind:'end'},clock=123456789;
const begin=(theme='london')=>launch(newCareer(theme),'blend',()=>0);
const trade=(asset=0,qty=1,side='buy')=>({kind:'trade',order:{asset,qty,side}});
const move=(c,a=end,random=.6)=>careerMove(c,a,clock,()=>random);
const advance=c=>openDay(c,c.trip.offers[0],clock);
const run=c=>{
  for(let d=1;d<=5;d++){
    if(c.trip.review)c=advance(c);
    c=move(c,{kind:'guess',direction:c.trip.market.news.up?'up':'down'});
    c=move(c);
  }
  return c;
};

test('PC · achat séquentiel par campagne, réserve, reprise et étage indépendant',()=>{
  const saves=newCampaigns(),old={...saves.london,rep:3400,bank:30000,points:50,owner:true,floor:6};
  delete old.pc;
  assert.equal(pcTier(old),1);
  assert.equal(upgradeComputer(saves.london,2),saves.london);
  const poor={...old,bank:reserve+computers[1].cash-1};
  assert.equal(upgradeComputer(poor,2),poor);
  const playing=launch(old,'calm');
  assert.equal(upgradeComputer(playing,2),playing);
  let c=old;
  for(let n=2;n<=6;n++){
    assert.equal(upgradeComputer(c,n+1),c);
    const before=c;
    if(n>2){
      const noPoints={...c,points:0};
      assert.equal(upgradeComputer(noPoints,n),noPoints);
    }
    c=upgradeComputer(c,n);
    assert.equal(c.bank,before.bank-computers[n-1].cash);
    assert.equal(c.points,before.points-computers[n-1].points);
    assert.equal(pcTier(c),n);
    assert.equal(upgradeComputer(c,n),c);
    assert.equal(pcTier(visitFloor(c,1)),n);
    assert.equal(c.rep,old.rep);
    assert.equal(c.owner,true);
  }
  assert.equal(pcTier(run(launch(c,'calm'))),6);
  assert.equal(pcTier(saves.cyber),1);
  assert.equal(pcTier(saves.sakura),1);
});

test('PC · seuils fins, moyenne mobile, tirages et limite des ordres',()=>{
  const base={...newCareer(),rep:3300,bank:30000,points:30};
  const trigger={asset:0,qty:1,side:'buy',percent:-1};
  const before=launch(base,'calm');
  assert.equal(setTrigger(before,trigger),before);
  let c=launch(upgradeComputer(base,2),'calm');
  assert.deepEqual(triggerSteps(c),[1,2,3,6,9]);
  assert.deepEqual(setTrigger(c,trigger).trip.auto,trigger);
  assert.equal(setTrigger(c,{...trigger,percent:1}),c);
  assert.equal(setTrigger(c,{...trigger,percent:-4}),c);
  assert.deepEqual(movingAverage([10,20,30,40]),[]);
  assert.deepEqual(movingAverage([10,20,30,40,50,60,70]),[30,40,50]);
  assert.equal(move(c).trip.offers.length,3);
  c=launch({...base,pc:4},'calm');
  assert.equal(orderLimit(c),4);
  const first=move(c),third=move(advance(move(advance(first))));
  for(const r of [first,third]){
    assert.equal(new Set(r.trip.offers).size,4);
    assert.ok(r.trip.offers.every(id=>!r.trip.picks.includes(id)));
  }
  c=launch({...base,pc:5},'calm');
  assert.equal(orderLimit(c),5);
  for(let i=0;i<5;i++)c=move(c,trade());
  assert.throws(()=>move(c,trade()),/ordres/);
});

test('PC · la deuxième activation demande un autre jour et se renouvelle au contrat suivant',()=>{
  for(const theme of themes){
    const base={...newCareer(theme),rep:3300,pc:6};
    const once=advance(move(activate(launch({...base,pc:5},'calm'))));
    assert.equal(activate(once),once);
    let c=launch(base,'calm');
    assert.equal(skillCharges(c),2);
    c=activate(c);
    assert.equal(activate(c),c);
    c=move(c);
    assert.equal(canActivate(c),false);
    c=advance(JSON.parse(JSON.stringify(c)));
    assert.equal(skillCharges(c),1);
    assert.equal(canActivate(c),true);
    c=activate(c);
    if(theme==='cyber')assert.equal(orderLimit(c),8);
    c=advance(move(c));
    assert.deepEqual(c.trip.effects.map(e=>e.skill),[true,true]);
    assert.equal(skillCharges(c),0);
    assert.equal(activate(c),c);
    for(let i=0;i<3;i++)c=move(c.trip.review?advance(c):c);
    assert.equal(skillCharges(launch(c,'calm')),2);
  }
});

test('Trois campagnes indépendantes, achats, ordres et tirages enregistrés séparément',()=>{
  const games=newCampaigns();
  games.cyber=acquire(games.cyber,'ember');
  games.london=move(move(begin(),trade()));
  games.sakura=move(begin('sakura'),trade(4));
  const stored=JSON.parse(JSON.stringify(games));
  assert.equal(stored.cyber.bank,3700);
  assert.equal(stored.sakura.bank,4000);
  assert.equal(stored.london.look.wear,'basic');
  assert.equal(stored.london.trip.review,true);
  assert.equal(stored.sakura.trip.market.day,1);
  assert.equal(stored.sakura.trip.players[0].holdings[4],1);
  const a=stored.london;
  assert.equal(launch(a,'calm'),a);
  assert.equal(move(a),a);
  assert.equal(new Set(a.trip.offers).size,3);
  assert.equal(openDay(a),a);
  assert.equal(a.trip.market.deadline,0);
  const next=advance(a);
  assert.equal(next.trip.market.deadline,clock+90000);
  assert.equal(next.trip.picks.length,1);
  const again=move(advance(move(next)));
  assert.equal(again.trip.offers.length,3);
  assert.ok(!again.trip.offers.includes(next.trip.picks[0]));
});

test('Londres protège les réserves, Cyberpunk double les ordres et Sakura récompense la durée',()=>{
  const london=move(begin(),trade(3));
  const loss=move(london,end,0).trip;
  assert.equal(loss.effects[0].special,0);
  const covered=move(activate(london),end,0).trip;
  assert.equal(covered.effects[0].special,88);
  assert.equal(last(covered.players[0].values),4000);
  const half=move(move(begin(),trade(2)),end,0).trip;
  assert.equal(half.effects[0].special,22);
  let cyber=activate(begin('cyber'));
  assert.equal(activate(cyber),cyber);
  assert.equal(orderLimit(cyber),6);
  for(let i=0;i<6;i++)cyber=move(cyber,trade(0,1,i%2?'sell':'buy'));
  assert.throws(()=>move(cyber,trade()),/ordres/);
  cyber=move(move(cyber,{kind:'guess',direction:'up'}));
  assert.equal(cyber.trip.effects[0].special,150);
  assert.equal(orderLimit(cyber),3);
  let sakura=move(move(begin('sakura'),trade(2)));
  assert.equal(sakura.trip.effects[0].special,0);
  sakura=move(activate(advance(sakura)));
  assert.equal(sakura.trip.effects[1].special,375);
  const sold=move(move(advance(sakura),trade(2,1,'sell')),trade(2));
  assert.equal(move(sold).trip.streaks[2],1);
  assert.equal(move(sold).trip.effects[2].special,0);
  assert.ok(condition(move(advance(sakura)).trip));
});

test('Contrats signature, capital reporté, talents temporaires et progression persistante',()=>{
  for(const theme of themes){
    let c=move(begin(theme),trade(4));
    for(let i=0;i<5;i++){
      if(i)c=advance(c);
      c=move(c,{kind:'guess',direction:c.trip.market.news.up?'up':'down'});
      c=move(c,end,.82);
      if(i===2)assert.ok(condition(c.trip),theme);
      if(i<4)assert.equal(value(c.trip.players[0],c.trip.market),last(c.trip.players[0].values));
    }
    assert.equal(c.trip,null);
    assert.equal(c.played,1);
    assert.equal(c.log[0].bank,c.bank);
    assert.equal(c.rep,c.log[0].xp);
    assert.equal(c.floor,2);
    assert.equal(move(c),c);
    const newRun=launch(c,'calm');
    assert.equal(newRun.trip.players[0].cash,c.bank);
    assert.deepEqual(newRun.trip.picks,[]);
    assert.equal(newRun.trip.skillDay,undefined);
    assert.deepEqual(newRun.trip.effects,[]);
  }
});

test('Les six paliers sont distincts. Seul un propriétaire reçoit les loyers',()=>{
  for(const theme of themes){
    for(let i=0;i<6;i++){
      const c={...newCareer(theme),bank:30000,rep:milestones[i]};
      assert.equal(rank(c.rep),i+1);
      assert.equal(visitFloor(c,i+2),c);
      assert.equal(visitFloor(c,i+1).floor,i+1);
      if(i<5)assert.equal(buyTower(c),c);
    }
    const top={...newCareer(theme),rep:3300,bank:towerPrice+reserve};
    const pending=launch(top,'calm');
    assert.equal(buyTower(pending),pending);
    const owner=buyTower(top);
    assert.equal(owner.bank,reserve);
    assert.equal(buyTower(owner),owner);
    assert.equal(run(launch(owner,'calm')).log[0].rent,0);
    assert.equal(run(move(launch(owner,'calm'),trade(4))).log[0].rent,rent);
  }
});

test('Boutique, équipement et nouvelles cartes respectent les coûts et le plafond journalier',()=>{
  const base=newCareer();
  assert.equal(acquire(base,'solar'),base);
  assert.equal(acquire(base,'coupon'),base);
  let c={...base,rep:3400,bank:30000,points:250};
  for(const id of Object.keys(shop)){
    const prev=c;
    c=acquire(c,id);
    assert.equal(c.bank,prev.bank-shop[id].cash);
    assert.equal(c.points,prev.points-shop[id].points);
    assert.equal(c.rep,prev.rep);
    if(shop[id].slot==='supply')assert.equal(acquire(c,id).stock[id],2);
    else assert.deepEqual(acquire(c,id),c);
  }
  let r=launch(c,'calm',()=>0);
  assert.equal(orderLimit(r),4);
  r=playBonus(r,'coupon');
  assert.equal(move(r,{kind:'card',card:'guard'}),r);
  assert.equal(playBonus(r,'rally'),r);
  r=move(r);
  assert.equal(r.trip.effects[0].cardGain,250);
  r=advance(r);
  assert.equal(playBonus(r,'coupon'),r);
  r=move(r,{kind:'card',card:'guard'});
  assert.equal(playBonus(r,'rally'),r);
  const poor={...base,bank:reserve};
  assert.equal(acquire(poor,'coffee'),poor);
});

test('Déclenchement au cours de clôture, fonds insuffisants, annulation et expiration',()=>{
  const o={asset:0,side:'buy',qty:1,percent:-6};
  const locked=begin();
  assert.equal(setTrigger(locked,o),locked);
  const init=launch({...newCareer(),rep:800},'calm',()=>0);
  assert.ok(strength(init.trip.market,0)<strength(init.trip.market,1));
  const set=setTrigger(init,o);
  assert.equal(setTrigger(set).trip.auto,undefined);
  const filled=move(set,end,0).trip;
  assert.ok(filled.effects[0].filled);
  assert.equal(filled.auto,undefined);
  assert.equal(filled.players[0].holdings[0],1);
  assert.equal(xp(filled.players[0]),50);
  assert.equal(value(filled.players[0],filled.market),4000);
  const positive=launch({...newCareer(),rep:800},'blend');
  assert.equal(move(setTrigger(positive,o)).trip.effects[0].filled,false);
  const spent=move(set,trade(3));
  assert.equal(move(spent,end,0).trip.effects[0].filled,false);
});

test('Réactions physiques de l’avatar aux résultats et à Mia',()=>{
  for(const name of ['slump','cheer','listen']){
    const d=new DeskLife(()=>.25);
    d.cue(name);d.tick(.83);
    const p=pose(d);
    if(name==='slump')assert.ok(p.nod>20);
    if(name==='cheer')assert.ok(p.nod<0);
    if(name==='listen')assert.equal(p.head,3);
    d.tick(3);
    assert.notEqual(d.action,name);
  }
});
