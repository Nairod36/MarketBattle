import {apply,bias,closeDay,DAYS,last,ORDERS,ROUND,start,urgency,value,xp,
  type Action,type Game,type Market,type Order} from './engine.ts';

// Only this client-side mode owns a bank and equipment. Duel snapshots stay unchanged.
export const themes=['london','cyber','sakura'] as const;
export type Theme=typeof themes[number];
export const seedMoney=4000, reserve=2000;
export const milestones=[0,150,800,1500,2300,3300];
export function rank(rep:number){return milestones.filter(n=>rep>=n).length;}
export const floors=[0,2,5,9,16,25];
export const areas=[12,21,35,65,110,220];
export const towerPrice=18000,rent=600;
export const contracts={
  calm:{rate:4,fee:400,bonus:30},
  blend:{rate:7,fee:900,bonus:55},
  dash:{rate:12,fee:1600,bonus:90},
};
export type Contract=keyof typeof contracts;
export const powers=['dividend','cushion','signal','speed','maker','extra'] as const;
export type Power=typeof powers[number];
export const extras=['coupon','rally','conviction'] as const;
export type Extra=typeof extras[number];
export const supplies=['ticket','policy','wire'] as const;
export type Supply=typeof supplies[number];
export const shop={
  basic:     {slot:'wear',level:1,cash:0,points:0,color:'#9683ef'},
  ember:     {slot:'wear',level:1,cash:300,points:0,color:'#ff855c'},
  lagoon:    {slot:'wear',level:2,cash:500,points:0,color:'#35edca'},
  sakura:    {slot:'wear',level:3,cash:750,points:5,color:'#ff86cd'},
  solar:     {slot:'wear',level:5,cash:1500,points:12,color:'#ffda74'},
  alpine:    {slot:'wear',level:2,cash:550,points:3,color:'#99edc1'},
  comet:     {slot:'wear',level:6,cash:1800,points:14,color:'#acbdfd'},
  calico:    {slot:'cat',level:2,cash:400,points:3,color:'#f6a053'},
  mist:      {slot:'cat',level:4,cash:650,points:6,color:'#9799b4'},
  bonsai:    {slot:'prop',level:2,cash:550,points:4,color:'#7ec891'},
  hourglass: {slot:'prop',level:5,cash:950,points:9,color:'#ffd87e'},
  ticket:    {slot:'supply',level:1,cash:100,points:0,color:'#80e2d5'},
  policy:    {slot:'supply',level:2,cash:120,points:1,color:'#84bfff'},
  wire:      {slot:'supply',level:3,cash:0,points:3,color:'#eebbff'},
  tuxedo:    {slot:'cat',level:1,cash:0,points:0,color:'#b8a6ff'},
  ginger:    {slot:'cat',level:1,cash:0,points:4,color:'#ffac5d'},
  cloud:     {slot:'cat',level:3,cash:500,points:4,color:'#a3e0ff'},
  bare:      {slot:'prop',level:1,cash:0,points:0,color:'#a5a6bb'},
  coffee:    {slot:'prop',level:1,cash:200,points:0,color:'#ffbc79'},
  droid:     {slot:'prop',level:2,cash:600,points:8,color:'#71eeff'},
  globe:     {slot:'prop',level:4,cash:1100,points:10,color:'#c996ff'},
  coupon:    {slot:'card',level:1,cash:0,points:5,color:'#87eecc'},
  rally:     {slot:'card',level:2,cash:0,points:12,color:'#fbc56b'},
  conviction:{slot:'card',level:4,cash:0,points:18,color:'#b59bff'},
  grant:     {slot:'boost',level:2,cash:0,points:12,color:'#57e5bd'},
  autopilot: {slot:'boost',level:3,cash:800,points:6,color:'#7cd2ff'},
} as const;
export type Item=keyof typeof shop;
export type Look={wear:Item;cat:Item;prop:Item};
export type Trigger=Order & {percent:number};
export type Effect={supply?:Supply;refund?:number;special:number;skill:boolean;extra?:Extra;cardGain:number;perks:number;auto?:Trigger;filled?:boolean};
export type Trip=Game & {
  theme:Theme;supply?:Supply;skillDay?:number;streaks:number[];progress:number;contract:Contract;target:number;review:boolean;picks:Power[];offers:Power[];effects:Effect[];
  card?:Extra;auto?:Trigger;
};
export type RecordLine={
  id:number;contract:Contract;opening:number;closing:number;bank:number;win:boolean;fee:number;rent:number;
  xp:number;points:number;level:number;before:number;target:number;streak:number;effect:Effect;
};
export type Career={
  theme:Theme;owner:boolean;floor:number;bank:number;peak:number;rep:number;points:number;played:number;won:number;streak:number;
  pc?:number;stock?:Partial<Record<Supply,number>>;owned:Item[];look:Look;log:RecordLine[];trip:Trip|null;
};
export function newCareer(theme:Theme='london'):Career{
  return {theme,pc:1,owner:false,floor:1,bank:seedMoney,peak:seedMoney,rep:0,points:0,played:0,won:0,streak:0,
    owned:['basic','tuxedo','bare'],look:{wear:'basic',cat:'tuxedo',prop:'bare'},log:[],trip:null};
}
export function newCampaigns(){
  return {london:newCareer('london'),cyber:newCareer('cyber'),sakura:newCareer('sakura')};
}
// A rank unlocks the next machine for purchase. Moving to another floor
// never changes the hardware, and saves from before this shop start at 1.
export const computers=[
  {cash:0,points:0}, {cash:500,points:0}, {cash:900,points:3},
  {cash:1500,points:6}, {cash:2400,points:10}, {cash:3600,points:15},
] as const;
export const pcTier=(c:Career)=>c.pc&&Number.isInteger(c.pc)&&computers[c.pc-1]?c.pc:1;
export function canUpgrade(c:Career,tier:number){
  const item=computers[tier-1];
  return !!item && tier===pcTier(c)+1 && !c.trip && rank(c.rep)>=tier &&
    c.bank-item.cash>=reserve && c.points>=item.points;
}
export function upgradeComputer(c:Career,tier:number):Career{
  if(!canUpgrade(c,tier))return c;
  const {cash,points}=computers[tier-1];
  return {...c,pc:tier,bank:c.bank-cash,points:c.points-points};
}
// Only complete five-price windows, aligned to the last quote in each one.
export function movingAverage(series:number[]){
  return series.slice(4).map((_,i)=>series.slice(i,i+5).reduce((sum,v)=>sum+v,0)/5);
}
export const triggerSteps=(c:Career)=>pcTier(c)>=2?[1,2,3,6,9]:[3,6,9];
export function skillCharges(c:Career){
  const r=c.trip,capacity=pcTier(c)>=6?2:1;
  if(!r)return capacity;
  // Each closed day already records activation. The current day is still open.
  return capacity-r.effects.filter(e=>e.skill).length-Number(r.skillDay===r.market.day);
}
export function canActivate(c:Career){
  const r=c.trip;
  return !!r&&!r.review&&r.skillDay!==r.market.day&&skillCharges(c)>0;
}
export function visitFloor(c:Career,level:number):Career{
  if(!Number.isInteger(level)||level<1||level>rank(c.rep))return c;
  return {...c,floor:level};
}
export function buyTower(c:Career):Career{
  if(c.owner||c.trip||rank(c.rep)<milestones.length||c.bank<towerPrice+reserve)return c;
  return {...c,bank:c.bank-towerPrice,owner:true,floor:milestones.length};
}
export function canUse(c:Career,id:Item){
  const item=shop[id];
  if(!item)return false;
  if(item.slot==='supply'&&(c.stock?.[id as Supply]??0)>=9)return false;
  if(c.owned.includes(id))return item.slot in c.look;
  return !c.trip && rank(c.rep)>=item.level && c.points>=item.points && c.bank-item.cash>=reserve;
}
export function acquire(c:Career,id:Item){
  if(!canUse(c,id))return c;
  const {slot,cash,points}=shop[id],owned=c.owned.includes(id);
  if(slot==='supply')return {...c,bank:c.bank-cash,points:c.points-points,
    stock:{...c.stock,[id]:(c.stock?.[id as Supply]??0)+1}};
  const look=slot in c.look?{...c.look,[slot]:id}:c.look;
  return owned?{...c,look}:{...c,bank:c.bank-cash,points:c.points-points,owned:[...c.owned,id],look};
}
export function useSupply(c:Career,id:Supply):Career{
  const r=c.trip,n=c.stock?.[id]??0;
  if(!r||!supplies.includes(id)||r.supply||r.review||r.market.day>DAYS||n<1||
    (id==='wire'&&r.market.day===DAYS)||rank(c.rep)<shop[id].level)return c;
  return {...c,stock:{...c.stock,[id]:n-1},trip:{...r,supply:id}};
}
export const objective=(c:Career,contract:Contract)=>Math.ceil(c.bank*(100+contracts[contract].rate+rank(c.rep)-1)/100);
export function launch(c:Career,contract:Contract):Career{
  if(c.trip||!Object.hasOwn(contracts,contract))return c;
  const cycle=c.played+themes.indexOf(c.theme)*5+(['blend','calm','dash'] as const).indexOf(contract)*2;
  const game=start(false,false,0,'beginner',cycle,rank(c.rep));
  const p=game.players[0];
  p.cash=c.bank;p.values=[p.cash];
  return {...c,trip:{...game,theme:c.theme,streaks:p.holdings.slice(),progress:0,contract,target:objective(c,contract),review:false,picks:[],offers:[],effects:[]}};
}
export function condition(trip:Trip){
  const p=trip.players[0];
  return trip.contract==='blend'?trip.progress>=3:
    trip.contract==='dash'?p.rush.length>0:true;
}
export function activate(c:Career):Career{
  const r=c.trip;
  if(!r || !canActivate(c))return c;
  return {...c,trip:{...r,skillDay:r.market.day}};
}
export const orderLimit=(c:Career)=>ORDERS+Number(c.trip?.supply==='ticket')+(c.theme==='cyber'&&c.trip?.skillDay===c.trip?.market.day&&c.trip?3:0)+Number(c.trip?.picks.includes('extra')??false)+Number(rank(c.rep)>=5)+Number(pcTier(c)>=5);
export const bonusHand=(c:Career)=>extras.filter(id=>c.owned.includes(id)&&!c.trip?.effects.some(r=>r.extra===id));
export function playBonus(c:Career,id:Extra):Career{
  const r=c.trip;
  if(!r || r.review || r.card || r.players[0].card || !bonusHand(c).includes(id))return c;
  return {...c,trip:{...r,card:id}};
}
export function setTrigger(c:Career,order?:Trigger):Career{
  const r=c.trip;
  if(!r||r.review||r.market.day>=DAYS||rank(c.rep)<2)return c;
  if(order){
    const {side,asset,qty,percent}=order,p=r.players[0];
    if(!Number.isInteger(asset)||!r.market.charts[asset]||!Number.isInteger(qty)||qty<1||qty>10000||
        !triggerSteps(c).includes(Math.abs(percent))||!['buy','sell'].includes(side))return c;
    if(side==='buy' && (percent>0 || qty*triggerPrice(r.market,order)>p.cash))return c;
    if(side==='sell' && qty>p.holdings[asset])return c;
  }
  return {...c,trip:{...r,auto:order}};
}
export function triggerPrice(m:Market,o:Trigger){
  const threshold=last(m.charts[o.asset])*(100+o.percent)/100;
  return o.percent<0?Math.floor(threshold):Math.ceil(threshold);
}
// A directional score from the opening signals, not a probability.
export const strength=(m:Market,asset:number)=>Math.round(bias(m,asset)*1000)/10;
export function openDay(c:Career,choice?:Power,now=Date.now()):Career{
  const r=c.trip;
  if(!r?.review || (r.offers.length?(!choice||!r.offers.includes(choice)):choice!==undefined))return c;
  return {...c,trip:{...r,review:false,offers:[],picks:choice?[...r.picks,choice]:r.picks,
    market:{...r.market,deadline:urgency(r.market)?now+ROUND:0}}};
}
function draw(exclude:Power[],rng:()=>number,count:number){
  const pool=powers.filter(id=>!exclude.includes(id));
  return Array.from({length:count},()=>pool.splice(Math.floor(rng()*pool.length),1)[0]);
}
function settle(c:Career,r:Trip):Career{
  const p=r.players[0],closing=value(p,r.market);
  const win=closing>=r.target && condition(r);
  const streak=win?c.streak+1:0;
  const fee=win?contracts[r.contract].fee+Math.min(streak-1,5)*100:0;
  const income=c.owner&&p.trades.length?rent:0;
  const bank=Math.max(reserve,closing+fee+income);
  const earned=xp(p)+(win?contracts[r.contract].bonus:0)+(p.trades.length?30:0);
  const points=Math.floor(earned/25)+(win?2:0);
  const line:RecordLine={id:c.played+1,opening:c.bank,contract:r.contract,target:r.target,
    before:rank(c.rep),level:rank(c.rep+earned),win,fee,rent:income,closing,bank,xp:earned,points,streak,effect:lastEffect(r)};
  return {...c,floor:line.level>line.before?line.level:c.floor,bank,peak:Math.max(c.peak,bank),rep:c.rep+earned,points:c.points+points,played:line.id,
    won:c.won+Number(win),streak,trip:null,log:[line,...c.log].slice(0,30)};
}
function lastEffect(r:Trip){return r.effects[r.effects.length-1];}
export function careerMove(c:Career,a:Action,now=Date.now(),rng=Math.random):Career{
  if(!c.trip||c.trip.review||c.trip.market.day>DAYS)return c;
  const r=structuredClone(c.trip),p=r.players[0],m=r.market;
  if(a.kind==='card' && r.card)return c;
  m.rank=rank(c.rep);
  apply(p,m,a,now,orderLimit(c));
  if(a.kind!=='end')return {...c,trip:r};

  const day=m.day,auto=r.auto,limit=auto?triggerPrice(m,auto):0;
  const held=p.holdings.filter(Boolean).length,liquid=p.cash;
  const skill=r.skillDay===day;
  const liquidReserve=liquid>=last(p.values)/4;
  // A position sold down to zero breaks the streak, even if bought back today.
  r.streaks=r.streaks.map((n,i)=>{
    if(!p.holdings[i])return 0;
    let shares=p.holdings[i];
    for(const o of p.trades.slice().reverse()){
      if(o.day!==day||o.asset!==i)continue;
      shares+=o.side==='sell'?o.qty:-o.qty;
      if(shares===0)return 1;
    }
    return n+1;
  });
  const sold=p.trades.some(o=>o.day===day&&o.side==='sell');
  closeDay(r,false,now);
  const report=p.history!.at(-1)!;
  const execution=report.execution;
  if(execution?.filled&&execution.kind!=='short'){
    const i=execution.asset;
    if(!p.holdings[i])r.streaks[i]=0;
    else if(execution.kind==='dip'&&p.holdings[i]===execution.qty)r.streaks[i]=1;
  }
  const up=report.moves.filter(n=>n>0).length;
  const longest=Math.max(0,...r.streaks);
  if(c.theme==='london'&&liquidReserve&&held)r.progress++;
  if(c.theme==='cyber'&&report.streak)r.progress++;
  if(c.theme==='sakura')r.progress=Math.max(r.progress,longest);
  const damage=Math.max(0,-report.difference);
  const special=c.theme==='london'?(skill?Math.min(500,damage):liquidReserve?Math.min(200,Math.round(damage/2)):0):
    c.theme==='cyber'?((report.streak&&p.trades.some(o=>o.day===day&&o.asset===report.asset)?150:0)+(p.rush.includes(day)?200:0)):
    Math.min(2,r.streaks.filter(n=>n>=2).length)*75+(skill?Math.min(600,longest*150):0);
  const cardGain=r.card==='coupon' && liquid>=p.values.at(-2)!/4 ? 250 :
    r.card==='rally'?Math.min(up,3)*180:
    r.card==='conviction'&&report.streak&&p.holdings[report.asset]?500:0;
  const gains:Record<Power,number>={
    dividend:Math.min(held,3)*40,cushion:Math.min(300,Math.round(Math.max(0,damage-(c.theme==='london'?special:0))/2)),
    signal:report.streak?150:0,speed:p.rush.includes(day)?300:0,maker:sold?125:0,extra:0,
  };
  const perks=r.picks.reduce((sum,key)=>sum+gains[key],0)
    +(c.owned.includes('grant')&&p.quests.includes(day)?50:0);
  const refund=r.supply==='policy'?Math.min(Math.round(c.bank*.05),Math.max(0,damage-special-perks-cardGain)):0;
  const effect:Effect={perks,cardGain,extra:r.card,auto,skill,special,supply:r.supply,refund};
  p.cash+=refund;
  p.cash+=perks+cardGain+special;

  // Conditional trades execute once at the closing price, after all price movements.
  if(auto){
    const price=last(m.charts[auto.asset]);
    const hit=auto.percent<0?price<=limit:price>=limit;
    effect.filled=hit && (auto.side==='buy'?price*auto.qty<=p.cash:auto.qty<=p.holdings[auto.asset]);
    if(effect.filled){
      if(c.owned.includes('autopilot')){effect.perks+=200;p.cash+=200;}
      const {asset,qty,side}=auto,before=xp(p);
      apply(p,{...m,day,deadline:0},{kind:'trade',order:{asset,qty,side}},now,orderLimit(c)+1);
      report.earned+=xp(p)-before;
    }
    if(day===1){
      p.quests=p.quests.filter(n=>n!==2);
      if(p.holdings.filter(Boolean).length>=2)p.quests.push(2);
    }
  }
  report.difference+=effect.perks+cardGain+special+refund;
  p.values[p.values.length-1]=value(p,m);
  r.effects.push(effect);
  delete r.card; delete r.auto; delete r.supply;
  if(day===DAYS)return settle(c,r);
  r.review=true;
  m.deadline=0;
  r.offers=day===1||day===3?draw(r.picks,rng,pcTier(c)>=4?4:3):[];
  return {...c,trip:r};
}
