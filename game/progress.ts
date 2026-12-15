import {themes,shop,supplies,rank,type Career,type Theme} from './career.ts';
import {plans,type Game} from './engine.ts';
import type {Solo} from './circuit.ts';
import {circuitWear,type SoloWear} from './outfit.ts';

export type Save={
  campaigns:Record<Theme,Career>;current:Theme;solo:Solo;soloWear?:SoloWear;medals?:number[];local:Game|null;seat:number;cover:boolean;
  lifetime:number;played:number;best:number;wins:number;earned:number;
  audio:boolean;scored:string[];review?:boolean;motionOff?:boolean;hapticsOff?:boolean;
};
export type Progress={save:Save;mode:'solo'|'career'|'local'};
const amount=(n:unknown)=>Number.isSafeInteger(n)&&Number(n)>=0;
function game(g:Game,seats:number){
  const m=g?.market;
  const prints=m?.tape;
  return m&&(m.difficulty===undefined||m.difficulty==='beginner'||m.difficulty==='advanced')&&
    (m.cycle===undefined||amount(m.cycle))&&
    (m.event===undefined||amount(m.event)&&m.event<10)&&
    (prints===undefined||Array.isArray(prints)&&prints.length<m.day&&prints.every((row,j)=>
      row?.day===m.day-prints.length+j&&amount(row.regime)&&row.regime<7&&amount(row.news?.asset)&&row.news.asset<5&&
      Array.isArray(row.quotes)&&row.quotes.length===5&&row.quotes.every(q=>q&&[q.open,q.reaction,q.close].every(v=>amount(v)&&v>0)&&
      (!q.earnings||[q.earnings.actual,q.earnings.expected,q.earnings.impact].every(Number.isSafeInteger))&&
      [q.headline,q.sector,q.follow,q.valuation,q.trend].every(Number.isSafeInteger))))&&
    amount(m.day)&&m.day>=1&&m.day<=6&&amount(m.news?.asset)&&m.news.asset<5&&
    Array.isArray(m.charts)&&m.charts.length===5&&m.charts.every(a=>Array.isArray(a)&&a.length>=(prints?.length??0)+2&&a.every(n=>amount(n)&&n>0))&&
    Array.isArray(g.players)&&g.players.length===seats&&g.players.every(p=>p&&amount(p.cash)&&
      (p.plan===undefined||p.plan&&plans.includes(p.plan.kind)&&amount(p.plan.asset)&&p.plan.asset<5&&
        amount(p.plan.qty)&&p.plan.qty>0&&p.plan.qty<=10000)&&
      [p.holdings,p.costs,p.values,p.trades,p.quests,p.rush].every(Array.isArray)&&p.holdings.length===5&&p.costs.length===5);
}
function campaign(c:Career,key:Theme){
  return c?.theme===key&&amount(c.floor)&&c.floor>=1&&c.floor<=6&&[c.bank,c.rep,c.points].every(amount)&&
    (c.pc===undefined||amount(c.pc)&&c.pc>=1&&c.pc<=rank(c.rep))&&
    (c.stock===undefined||!!c.stock&&typeof c.stock==='object'&&!Array.isArray(c.stock)&&
      Object.entries(c.stock).every(([k,v])=>supplies.some(id=>id===k)&&amount(v)&&v<=9))&&
    (!c.trip?.supply||supplies.includes(c.trip.supply))&&
    Array.isArray(c.log)&&c.log.length<=30&&Array.isArray(c.owned)&&c.owned.every(id=>Object.hasOwn(shop,id)&&shop[id].slot!=='supply')&&
    (['wear','cat','prop'] as const).every(k=>c.owned.includes(c.look?.[k])&&shop[c.look[k]]?.slot===k)&&
    (c.trip===null||c.trip?.theme===key&&game(c.trip,1)&&[c.trip.effects,c.trip.offers,c.trip.picks].every(Array.isArray));
}
// Offline games remain client-authored. Account data never includes a live
// duel token or substitutes a saved player for the server's duel snapshot.
export function validProgress(input:unknown):input is Progress{
  const data=input as Progress,s=data?.save;
  return !!(s&&['solo','career','local'].includes(data.mode)&&themes.includes(s.current)&&
    [s.lifetime,s.played,s.best,s.wins,s.earned].every(amount)&&Array.isArray(s.scored)&&
    (s.medals===undefined||Array.isArray(s.medals)&&s.medals.every(n=>amount(n)&&n<3))&&
    (s.soloWear===undefined||s.soloWear==='basic'||circuitWear.some((id,i)=>id===s.soloWear&&s.medals?.includes(i)))&&
    game(s.solo,1)&&(s.local===null||game(s.local,2))&&(data.mode!=='local'||s.local)&&
    themes.every(theme=>campaign(s.campaigns?.[theme],theme)));
}
