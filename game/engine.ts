import {calendar,openingCharts,quote,regimeOf,type SessionPrint,type Difficulty,type Quote} from './market.ts';
// Cents throughout. Every seat sees the same opening quotes and auction path.
export const DAYS = 5, START = 10_000, TARGET = 11_000, ORDERS = 3, ROUND = 90_000;
export const companies = [
  { name: 'NovaTech', ticker: 'NOVA', sector: 'Technologie', price: 2450, change: 4.2, color: '#9575ff' },
  { name: 'Volt Energy', ticker: 'VOLT', sector: 'Énergie', price: 1830, change: -2.6, color: '#ffbc42' },
  { name: 'PixelPlay', ticker: 'PIXL', sector: 'Jeux vidéo', price: 1280, change: 6.8, color: '#ff78c6' },
  { name: 'AquaCorp', ticker: 'AQUA', sector: 'Eau', price: 3215, change: -1.4, color: '#50bafc' },
  { name: 'GreenLeaf', ticker: 'LEAF', sector: 'Agriculture', price: 865, change: 3.1, color: '#58df92' },
];
export const briefs = [
  ['NovaTech dévoile sa puce IA. Les précommandes explosent !', 'Puce en retard, des clients lâchent NovaTech.'],
  ['Volt Energy décroche un contrat pour équiper la ville en batteries.', 'Surchauffe des batteries ! Volt Energy ralentit ses usines.'],
  ['Un million de ventes pour PixelPlay en une nuit !', 'Panne chez PixelPlay ! Les joueurs veulent être remboursés.'],
  ['AquaCorp va gérer le réseau d’eau de trois nouvelles villes !', 'AquaCorp doit remplacer son réseau. La facture explose.'],
  ['Récolte record chez GreenLeaf. Les commandes affluent !', 'La sécheresse menace les récoltes de GreenLeaf.'],
];
export type News = {asset:number; up:boolean};
// The second headline always concerns a different stock from Mia's flash.
export const events=[
  {asset:0,up:true,headline:'La ville équipe ses écoles en ordinateurs NovaTech.'},
  {asset:0,up:false,headline:'Un concurrent de NovaTech casse les prix.'},
  {asset:1,up:true,headline:'Les bus électriques passent aux batteries Volt Energy.'},
  {asset:1,up:false,headline:'Le lithium coûte plus cher à Volt Energy.'},
  {asset:2,up:true,headline:'Un tournoi mondial met PixelPlay à l’honneur.'},
  {asset:2,up:false,headline:'PixelPlay reporte son tournoi de fin de saison.'},
  {asset:3,up:true,headline:'Une canicule fait bondir la demande chez AquaCorp.'},
  {asset:3,up:false,headline:'Une inondation paralyse une usine AquaCorp.'},
  {asset:4,up:true,headline:'Les cantines de la ville choisissent GreenLeaf.'},
  {asset:4,up:false,headline:'La grêle endommage les serres de GreenLeaf.'},
];
export type Market = {cycle?:number;difficulty?:Difficulty;rank?:number;tape?:SessionPrint[];event?:number;day:number; charts:number[][]; news:News; deadline:number};
export type Order = {asset:number; side:'buy'|'sell'; qty:number};
export type Direction='up'|'down';
export const cards={
  guard:{name:'Bouclier',text:'Récupère jusqu’à 5 $ si ton portefeuille baisse aujourd’hui.'},
  boost:{name:'Turbo',text:'Ton pronostic est juste ? Double le gain du jour, jusqu’à 5 $ de bonus.'},
  trio:{name:'Trio',text:'Gagne 4 $ si tu détiens au moins trois titres différents et que deux montent.'},
};
export type Card=keyof typeof cards;
export const deck=Object.keys(cards) as Card[];
export const plans=['dip','stop','take','short'] as const;
export type Plan={kind:typeof plans[number];asset:number;qty:number};
export type Execution=Plan & {filled:boolean;price:number;gain:number;fee:number};
export type Recap = {
  execution?:Execution;fees?:number;
  card?:Card; cardGain?:number;
  day:number; asset:number; change:number; difference:number; moves:number[];
  guess?:Direction; streak:number; bonus:number; earned:number;
};
export type Player = {
  plan?:Plan;
  card?:Card;
  guess?:Direction; history?:Recap[];
  cash:number; holdings:number[]; costs:number[];
  trades:(Order & {price:number; day:number;fee?:number;intraday?:boolean})[];
  quests:number[]; rush:number[]; values:number[]; ready:boolean;
};
export type Game = {market:Market; players:Player[]};
export type Action = {kind:'plan';plan:Plan|null} | {kind:'card';card:Card} | {kind:'trade'; order:Order} | {kind:'end'} | {kind:'guess';direction:Direction};
export const emptyPlayer = ():Player => ({
  cash:START, holdings:companies.map(()=>0), costs:companies.map(()=>0),
  trades:[], quests:[], rush:[], values:[START], ready:false,
});
export function last(a:number[]) { return a[a.length-1]; }
export function value(p:Player, m:Market) {
  return p.holdings.reduce((n,q,i)=> n + q*last(m.charts[i]),p.cash);
}
export function change(series:number[]) {
  return (last(series)/series[series.length-2]-1)*100;
}
export function count(p:Player, day:number) {
  return p.trades.filter(t=>t.day===day&&!t.intraday).length;
}
export function payout(mine:number, theirs:number){
  return mine===theirs ? START : mine>theirs ? 2*START : 0;
}
export function bonusFor(streak:number) {return 15*Math.min(3,streak);}
export function xp(p:Player) {
  return 50*p.quests.length + 30*p.rush.length + (p.history??[]).reduce((n,d)=>n+d.bonus,0);
}

export function available(p:Player,id:Card){
  return p.card!==id && !p.history?.some(r=>r.card===id);
}
export function bias(m:Market,i:number){
  const q=quote(m,i);
  return (q.headline+q.sector+q.trend)/10000;
}
export function start(duel=false,online=false,now=Date.now(),difficulty:Difficulty='beginner',cycle=0,rank?:number):Game {
  const {news,event}=calendar(cycle,1);
  return {
    market:{day:1,news,event,cycle,difficulty,...(rank?{rank}:{}),tape:[],deadline:online?now+ROUND:0,
      charts:openingCharts(companies.map(c=>c.price),cycle,difficulty,rank)},
    players:duel?[emptyPlayer(),emptyPlayer()]:[emptyPlayer()]
  };
}
export const fee=(m:Market,gross:number)=>m.difficulty==='advanced'?Math.ceil(gross/200):0;
export const buyingPower=(m:Market,cash:number,price:number)=>
  Math.min(10000,Math.floor(cash*200/(price*(m.difficulty==='advanced'?201:200))));
export const planLevel=(kind:Plan['kind'])=>kind==='short'?6:kind==='take'?5:4;
export function supports(m:Market,kind:Plan['kind']){
  return m.difficulty==='advanced'||(m.rank??0)>=planLevel(kind);
}
export function threshold(open:number,kind:Plan['kind']){
  return kind==='short'?open:kind==='take'?Math.ceil(open*105/100):Math.floor(open*97/100);
}
export function planLimit(m:Market,p:Player,i:number,kind:Plan['kind']){
  if(!supports(m,kind)||!companies[i])return 0;
  if(kind==='take'||kind==='stop')return Math.min(10000,p.holdings[i]);
  return buyingPower(m,p.cash,Math.max(1,threshold(last(m.charts[i]),kind)));
}
function exchange(p:Player,m:Market,order:Order,price:number,intraday=false){
  const {asset,qty,side}=order,buy=side==='buy',owned=p.holdings[asset],total=qty*price;
  const commission=fee(m,total);
  if(buy && total+commission>p.cash)throw Error('Solde insuffisant.');
  if(!buy && qty>owned)throw Error('Quantité indisponible.');
  const profit=!buy && (total-commission)*owned>p.costs[asset]*qty;
  p.cash+=(buy?-total:total)-commission;
  p.holdings[asset]+=buy?qty:-qty;
  p.costs[asset]=buy?p.costs[asset]+total+commission:Math.round(p.costs[asset]*(owned-qty)/owned);
  p.trades.push({asset,side,qty,price,day:m.day,...(commission?{fee:commission}:{}),...(intraday?{intraday:true}:{})});
  const ok=[buy,p.holdings.filter(Boolean).length>=2,profit,count(p,m.day)>=2,!buy];
  if(ok[m.day-1]&&!p.quests.includes(m.day))p.quests.push(m.day);
}
// One private instruction, evaluated against the same open → reaction → close
// path for both seats. Recheck funds after manual trades, with no partial fills.
function execute(p:Player,m:Market,quotes:Quote[]):Execution|undefined{
  const plan=p.plan;
  if(!plan)return;
  delete p.plan;
  const {kind,asset,qty}=plan,q=quotes[asset];
  const price=threshold(q.open,kind);
  const crossed=kind==='short'||(kind==='take'?Math.max(q.reaction,q.close)>=price:Math.min(q.reaction,q.close)<=price);
  if(!crossed||qty>planLimit(m,p,asset,kind))return {...plan,price,filled:false,gain:0,fee:0};
  const commission=fee(m,price*qty);
  const gain=(kind==='dip'?1:-1)*(q.close-price)*qty;
  if(kind==='short')p.cash+=gain-commission;
  else exchange(p,m,{asset,qty,side:kind==='dip'?'buy':'sell'},price,true);
  return {...plan,price,filled:true,gain,fee:commission};
}
export const goals = [
  ['Premier trade', 'Achète ta première action.'],
  ['Diversification', 'Détiens deux actions différentes.'],
  ['Prise de bénéfices', 'Vends une action avec un bénéfice.'],
  ['Coup double', 'Passe deux ordres aujourd’hui.'],
  ['Dernière ligne droite', 'Vends au moins une action.'],
];
export function urgency(m:Market){
  return m.day===2 || m.day===4;
}
export function questProgress(p:Player,day:number) {
  const target = day===2 || day===4 ? 2 : 1;
  let n=0;
  if (p.quests.includes(day)) n=target;
  else if(day===2) n=Math.min(2,p.holdings.filter(Boolean).length);
  else if(day===4) n=count(p,day);
  return {n,target};
}
export function apply(p:Player,m:Market,a:Action,now=Date.now(),maxOrders=ORDERS) {
  if(p.ready || m.day>DAYS) throw Error('Séance terminée.');
  if(a?.kind==='plan'){
    const plan=a.plan;
    if(plan===null){delete p.plan;return;}
    if(!plan||!plans.includes(plan.kind)||!Number.isInteger(plan.asset)||!Number.isSafeInteger(plan.qty)||
      plan.qty<1||plan.qty>planLimit(m,p,plan.asset,plan.kind))throw Error('Stratégie indisponible.');
    p.plan={kind:plan.kind,asset:plan.asset,qty:plan.qty};
    return;
  }
  if(a?.kind==='card'){
    if(!deck.includes(a.card))throw Error('Carte inconnue.');
    if(p.card)throw Error('Une seule carte par jour.');
    if(!available(p,a.card))throw Error('Carte déjà jouée.');
    p.card=a.card;
    return;
  }
  if(a?.kind==='guess') {
    if(a.direction!=='up' && a.direction!=='down') throw Error('Choisis une direction.');
    if(p.guess) throw Error('Pronostic déjà validé.');
    p.guess=a.direction;
    return;
  }
  if(a?.kind==='end') {p.ready=true;return;}
  if(a?.kind!=='trade' || !a.order) throw Error('Ordre inconnu.');
  const {asset,side,qty}=a.order;
  if(!Number.isInteger(asset) || !companies[asset] || !Number.isSafeInteger(qty) || qty<1 || qty>10000 ||
    (side!=='buy' && side!=='sell')) throw Error('Ordre invalide.');
  if(count(p,m.day)>=maxOrders) throw Error('Plus d’ordres disponibles pour cette journée.');
  exchange(p,m,a.order,last(m.charts[asset]));
  const buy=side==='buy';
  if(urgency(m) && m.deadline && now<m.deadline-ROUND+30000 && buy &&
    asset===m.news.asset && !p.rush.includes(m.day)) p.rush.push(m.day);
}

export function closeDay(g:Game,online=false,now=Date.now()) {
  const {market:m,players}=g;
  if(m.day>DAYS)return;
  const quotes=m.charts.map((_,i)=>quote(m,i));
  (m.tape??=[]).push({day:m.day,news:{...m.news},event:m.event,regime:regimeOf(m),quotes});
  const orders=players.map(p=>execute(p,m,quotes));
  m.charts.forEach((series,i)=>series.push(quotes[i].close));
  for(const [seat,p] of players.entries()) {
    const execution=orders[seat];
    const fees=p.trades.reduce((n,t)=>n+(t.day===m.day?(t.fee??0):0),0)+(execution?.kind==='short'?execution.fee:0);
    const marketGain=value(p,m)-last(p.values),asset=m.news.asset;
    const movement=change(m.charts[asset]);
    const hit=movement!==0 && p.guess===(movement>0?'up':'down');
    const streak=hit ? (p.history?.at(-1)?.streak??0)+1 : 0;
    const bonus=bonusFor(streak);
    const earned=bonus + (p.quests.includes(m.day)?50:0) + (p.rush.includes(m.day)?30:0);
    const moves=p.holdings.map((qty,i)=>{
      const c=m.charts[i];
      const delta=last(c)-c[c.length-2];
      if(!execution?.filled||execution.asset!==i)return qty*delta;
      const added=execution.kind==='short'?0:execution.kind==='dip'?execution.qty:-execution.qty;
      return (qty-added)*delta+execution.gain;
    });
    // Apply once, after the common auction. Cards never move a market price.
    const cardGain=p.card==='guard'?Math.min(500,Math.max(0,-marketGain)):
      p.card==='boost' && hit?Math.min(500,Math.max(0,marketGain)):
      p.card==='trio' && p.holdings.filter(Boolean).length>=3 && moves.filter(n=>n>0).length>=2?400:0;
    p.cash+=cardGain;
    const current=value(p,m);
    p.history??=[];
    p.history.push({day:m.day,execution,fees,asset,change:movement,card:p.card,cardGain,difference:current-last(p.values),
      moves,guess:p.guess,streak,bonus,earned});
    delete p.card;
    delete p.guess;
    p.values.push(current); p.ready=false;
  }
  m.day++;
  if(m.day>DAYS) {m.deadline=0;return;}
  const {news,event}=calendar(m.cycle??0,m.day);
  m.news=news;m.event=event;
  m.deadline=(online || urgency(m)) ? now+ROUND : 0;
  for(const p of players) {
    if(m.day===2 && p.holdings.filter(Boolean).length>=2) p.quests.push(2);
  }
}
