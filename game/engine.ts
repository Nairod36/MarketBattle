// Amounts are in cents. Only the closing auction moves prices.
export const DAYS = 5, START = 10_000, TARGET = 11_000, ORDERS = 3, ROUND = 90_000;
export const companies = [
  { name: 'NovaTech', ticker: 'NOVA', sector: 'Technologie', price: 2450, change: 4.2, color: '#9575ff' },
  { name: 'Volt Energy', ticker: 'VOLT', sector: 'Énergie', price: 1830, change: -2.6, color: '#ffbc42' },
  { name: 'PixelPlay', ticker: 'PIXL', sector: 'Jeux vidéo', price: 1280, change: 6.8, color: '#ff78c6' },
  { name: 'AquaCorp', ticker: 'AQUA', sector: 'Eau', price: 3215, change: -1.4, color: '#50bafc' },
  { name: 'GreenLeaf', ticker: 'LEAF', sector: 'Agriculture', price: 865, change: 3.1, color: '#58df92' },
];
export const briefs = [
  ['NovaTech dévoile une nouvelle puce IA. Les investisseurs s’emballent déjà !', 'Une faille retarde la sortie de la puce NovaTech. Des clients annulent leurs commandes.'],
  ['Volt Energy décroche un contrat pour équiper la ville en batteries.', 'Des batteries de Volt Energy surchauffent. Les usines tournent au ralenti.'],
  ['Le nouveau jeu de PixelPlay dépasse le million de ventes en une nuit !', 'Les serveurs de PixelPlay sont en panne. Les joueurs demandent un remboursement.'],
  ['AquaCorp va gérer le réseau d’eau de trois nouvelles villes !', 'AquaCorp doit remplacer des kilomètres de tuyaux. La facture s’annonce salée.'],
  ['Récolte record chez GreenLeaf ! Les supermarchés passent commande.', 'La sécheresse frappe les fermes de GreenLeaf. Les récoltes sont menacées.'],
];
export type News = {asset:number; up:boolean};
export type Market = {day:number; charts:number[][]; news:News; deadline:number};
export type Order = {asset:number; side:'buy'|'sell'; qty:number};
export type Direction='up'|'down';
export type Recap = {
  day:number; asset:number; change:number; difference:number; moves:number[];
  guess?:Direction; streak:number; bonus:number; earned:number;
};
export type Player = {
  guess?:Direction; history?:Recap[];
  cash:number; holdings:number[]; costs:number[];
  trades:(Order & {price:number; day:number})[];
  quests:number[]; rush:number[]; values:number[]; ready:boolean;
};
export type Game = {market:Market; players:Player[]};
export type Action = {kind:'trade'; order:Order} | {kind:'end'} | {kind:'guess';direction:Direction};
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
  return p.trades.filter(t=>t.day===day).length;
}
export function payout(mine:number, theirs:number){
  return mine===theirs ? START : mine>theirs ? 2*START : 0;
}
export function bonusFor(streak:number) {return 15*Math.min(3,streak);}
export function xp(p:Player) {
  return 50*p.quests.length + 30*p.rush.length + (p.history??[]).reduce((n,d)=>n+d.bonus,0);
}

const stories = [
  [0, 2, 1, 0, 4, 5, 2, 6, 9, 6, 7, 4, 6, 5, 9, 11, 10, 14, 11, 13, 12, 16],
  [17, 13, 16, 14, 15, 10, 8, 9, 7, 11, 9, 12, 8, 5, 6, 2, 5, 4, 7, 4, 3, 0],
  [0, 4, 3, 6, 5, 2, 4, 6, 3, 5, 4, 8, 11, 9, 12, 10, 14, 11, 12, 10, 14, 18],
  [14, 11, 12, 15, 13, 8, 11, 9, 10, 7, 8, 4, 2, 5, 4, 8, 6, 9, 6, 4, 5, 2],
  [0, 2, 0, 4, 6, 3, 7, 5, 10, 8, 10, 6, 4, 6, 9, 8, 11, 14, 11, 12, 10, 15],
];
export function start(duel=false, online=false, now=Date.now()):Game {
  return {
    market: {day:1, news:{asset:0,up:true}, deadline:online ? now+ROUND : 0,
      charts:companies.map(({price,change},i)=>{
        const series=stories[i].map(n=>Math.round(price*(1+(n-last(stories[i]))*0.007)));
        series[series.length-2]=Math.round(price/(1+change/100));
        return series;
      })},
    players:duel ? [emptyPlayer(),emptyPlayer()] : [emptyPlayer()]
  };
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
export function apply(p:Player,m:Market,a:Action,now=Date.now()) {
  if(p.ready || m.day>DAYS) throw Error('Séance terminée.');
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
  if(count(p,m.day)>=ORDERS) throw Error('Plus d’ordres disponibles pour cette journée.');
  const price=last(m.charts[asset]), total=price*qty;
  const buy=side==='buy', owned=p.holdings[asset];
  if(buy && total>p.cash) throw Error('Solde insuffisant.');
  if(!buy && qty>owned) throw Error('Quantité indisponible.');
  const profit=!buy && price*owned>p.costs[asset];
  p.cash+=buy ? -total : total;
  p.holdings[asset]+=buy ? qty : -qty;
  p.costs[asset]=buy ? p.costs[asset]+total : Math.round(p.costs[asset]*(owned-qty)/owned);
  p.trades.push({asset,side,qty,price,day:m.day});
  const ok=[buy, p.holdings.filter(Boolean).length>=2, profit, count(p,m.day)>=2, !buy];
  if(ok[m.day-1] && !p.quests.includes(m.day)) p.quests.push(m.day);
  if(urgency(m) && m.deadline && now<m.deadline-ROUND+30000 && buy &&
    asset===m.news.asset && !p.rush.includes(m.day)) p.rush.push(m.day);
}

export function closeDay(g:Game, online=false, now=Date.now(), rng=Math.random) {
  const {market:m,players}=g;
  if(m.day>DAYS) return;
  m.charts.forEach((series,i)=>{
    const shock=(rng()-.5)*.24;
    const drift=i===m.news.asset ? (m.news.up ? .09 : -.09) : 0;
    series.push(Math.max(1,Math.round(last(series)*(1+drift+shock))));
  });
  for(const p of players) {
    const current=value(p,m),asset=m.news.asset;
    const movement=change(m.charts[asset]);
    const hit=movement!==0 && p.guess===(movement>0?'up':'down');
    const streak=hit ? (p.history?.at(-1)?.streak??0)+1 : 0;
    const bonus=bonusFor(streak);
    const earned=bonus + (p.quests.includes(m.day)?50:0) + (p.rush.includes(m.day)?30:0);
    const moves=p.holdings.map((qty,i)=>{
      const c=m.charts[i];
      return qty*(last(c)-c[c.length-2]);
    });
    p.history??=[];
    p.history.push({day:m.day,asset,change:movement,difference:current-last(p.values),
      moves,guess:p.guess,streak,bonus,earned});
    delete p.guess;
    p.values.push(current); p.ready=false;
  }
  m.day++;
  if(m.day>DAYS) {m.deadline=0;return;}
  const asset=(m.news.asset+1+Math.floor(rng()*(companies.length-1)))%companies.length;
  m.news={asset,up:urgency(m)||rng()>.45};
  m.deadline=(online || urgency(m)) ? now+ROUND : 0;
  for(const p of players) {
    if(m.day===2 && p.holdings.filter(Boolean).length>=2) p.quests.push(2);
  }
}

