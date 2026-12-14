import {themes,shop,type Career,type Theme} from './career.ts';
import type {Game} from './engine.ts';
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
  return m&&amount(m.day)&&m.day>=1&&m.day<=6&&amount(m.news?.asset)&&m.news.asset<5&&
    Array.isArray(m.charts)&&m.charts.length===5&&m.charts.every(a=>Array.isArray(a)&&a.length>=2&&a.every(amount))&&
    Array.isArray(g.players)&&g.players.length===seats&&g.players.every(p=>p&&amount(p.cash)&&
      [p.holdings,p.costs,p.values,p.trades,p.quests,p.rush].every(Array.isArray)&&p.holdings.length===5&&p.costs.length===5);
}
function campaign(c:Career,key:Theme){
  return c?.theme===key&&amount(c.floor)&&c.floor>=1&&c.floor<=6&&[c.bank,c.rep,c.points].every(amount)&&
    Array.isArray(c.log)&&c.log.length<=30&&Array.isArray(c.owned)&&c.owned.every(id=>Object.hasOwn(shop,id))&&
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
