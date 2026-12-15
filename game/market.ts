import type {Market,News} from './engine.ts';

export type Difficulty='beginner'|'advanced';
export type SessionPrint={day:number;news:News;event?:number;regime:number;quotes:Quote[]};
export type Quote={
  open:number;reaction:number;close:number;
  earnings?:{actual:number;expected:number;impact:number};
  headline:number;sector:number;trend:number;valuation:number;follow:number;
};
// Each row is a public macro event. Sector exposure is in basis points,
// in the same order as the five tickers (tech, energy, games, water, food).
const sectors=[
  [330,85,240,-160,-95],    // cheaper credit
  [-190,440,-110,-155,-260], // energy shock
  [-140,-80,-310,360,245],  // defensive rotation
  [95,-260,350,-70,235],    // consumption
  [-360,120,-245,180,85],   // higher rates
  [170,285,-140,330,-160],  // infrastructure
  [-95,-260,70,180,410],    // agricultural subsidies
];
const roster=[0,3,1,4,2,1,0,4,3,2,4,1,3,0,2];
const regimes=[0,1,2,3,4,5,6,4,2,0,5,3,1,6];
const mod=(a:number,b:number)=>((a%b)+b)%b;
const clamp=(v:number,limit:number)=>Math.max(-limit,Math.min(limit,Math.round(v)));
export function calendar(cycle:number,day:number){
  const slot=cycle*3+day-1,asset=roster[mod(slot,roster.length)];
  const up=day===2||day===4||mod(slot+cycle,5)<3;
  const second=(asset+1+mod(cycle+day,4))%5;
  const event=second*2+Number(mod(slot+day,4)<2);
  const regime=regimes[mod(cycle*2+day-1,regimes.length)];
  return {news:{asset,up},event,regime};
}
// Older saves have daily closing prices but no persisted bulletins.
// Never infer old news from the direction of a stock.
export function priceHistory(m:Market,asset:number){
  const series=m.charts[asset];
  const sessions=Math.min(m.day-1,series.length-1);
  const start=series.length-sessions-1,opening=series[start];
  const archived=Array.from({length:Math.max(0,sessions-(m.tape?.length??0))},(_,i)=>({
    day:m.day-sessions+i,open:series[start+i],close:series[start+i+1]
  })).reverse();
  return {opening,archived};
}
export const complex=(m:Market)=>m.difficulty==='advanced'||(m.rank??0)>=3;
export const regimeOf=(m:Market)=>calendar(m.cycle??0,m.day).regime;
export const priceAt=(open:number,bp:number)=>Math.max(1,Math.round(open*(10000+bp)/10000));

// At the opening, all players have the same evidence. A headline moves
// the first print. Momentum and repricing against the rolling average
// influence the close. Yesterday's report can be confirmed or corrected.
export function quote(m:Market,i:number):Quote{
  const series=m.charts[i],open=series.at(-1)!,prior=series.at(-2)!;
  const advanced=complex(m),regime=regimeOf(m),previous=m.tape?.at(-1);
  const major=m.news.asset===i;
  const echo=m.event!==undefined&&Math.floor(m.event/2)===i;
  const headline=major?(m.news.up?820:-820):echo?(m.event!%2?-620:620):0;
  const sector=Math.round(sectors[regime][i]*(advanced?1.3:.85));
  const trend=clamp((open/prior-1)*(advanced?3000:2000),260);
  const window=series.slice(-5),mean=window.reduce((s,p)=>s+p,0)/window.length;
  const valuation=clamp((mean/open-1)*(advanced?6200:3400),advanced?620:360);
  let follow=0;
  if(previous?.news.asset===i){
    const sign=previous.news.up?1:-1;
    const stretched=sign*(open/prior-1)>.085;
    const correction=stretched||sector*sign< -180;
    follow=sign*(correction?(advanced?-900:-650):350);
  }
  // Sales updates are compared with expectations already priced into the
  // stock. A positive release below consensus can reverse an opening rally.
  let earnings:Quote['earnings'];
  if(major&&m.day>1&&(advanced||m.day===3||m.day===5)){
    const guidance=m.news.up?8:-8;
    const actual=guidance+Math.round(sector/120);
    const expected=guidance+clamp((open/mean-1)*100,10);
    earnings={actual,expected,impact:clamp((actual-expected)*(advanced?110:58),1150)};
  }
  const reaction=priceAt(open,clamp(headline+sector+trend,1500));
  const close=priceAt(open,clamp(headline+sector+trend+valuation+follow+(earnings?.impact??0),advanced?1900:1500));
  return {open,reaction,close,headline,sector,trend,valuation,follow,...(earnings?{earnings}:{})};
}

// Generate the chart leading into the first session from earlier business
// cycles, rescaled so each new round opens at the familiar reference price.
export function openingCharts(prices:number[],cycle:number,difficulty:Difficulty,rank?:number){
  const charts=prices.map(n=>[n,n]);
  const m:Market={day:-17,news:{asset:0,up:true},cycle,difficulty,rank,charts,deadline:0,tape:[]};
  for(;m.day<=0;m.day++){
    const {news,event,regime}=calendar(cycle,m.day);
    m.news=news;m.event=event;
    const quotes=charts.map((_,i)=>quote(m,i));
    m.tape=[{news,event,regime,day:m.day,quotes}];
    charts.forEach((series,i)=>series.push(quotes[i].close));
  }
  return charts.map((series,i)=>series.slice(1).map(n=>Math.max(1,Math.round(n*prices[i]/series.at(-1)!))));
}
