import type {Difficulty} from './market.ts';
import {apply,available,buyingPower,bias,change,closeDay,companies,count,DAYS,emptyPlayer,last,ORDERS,start,START,TARGET,value,
  type Card,type Game,type Market,type Order,type Player} from './engine.ts';

export const rivals=[
  {name:'Nox',style:'Le prudent',color:'#67e6ff',arena:'Quai néon',
    bio:'Il garde la moitié de son argent en réserve. Profite des hausses pour creuser l’écart.'},
  {name:'Iris',style:'La stratège',color:'#ff87c6',arena:'Tour Mirage',
    bio:'Elle combine les deux nouvelles et répartit ses achats. Surveille les titres qui passent sous le radar de Mia.'},
  {name:'Kyo',style:'Le téméraire',color:'#ffbf62',arena:'Sommet solaire',
    bio:'Il mise presque tout sur le meilleur signal et joue ses cartes tôt. Une mauvaise séance peut le faire chuter.'},
];
export type Rival={id:number;player:Player};
// Older solo games have no opponent. They can still finish with the 110 $ objective.
export type Solo=Game & {rival?:Rival};
export const soloTarget=(opening:number)=>Math.ceil(opening*TARGET/START);
export function soloGame(id=0,cycle=0,difficulty:Difficulty='beginner',capital=START):Solo{
  const game=start(false,false,0,difficulty,cycle),rival=emptyPlayer();
  for(const player of [game.players[0],rival]){
    player.cash=capital;
    player.values=[capital];
  }
  return {...game,rival:{id,player:rival}};
}

export function victory(game:Solo){
  const score=value(game.players[0],game.market);
  return game.market.day>DAYS && score>=soloTarget(game.players[0].values[0]||START) && (!game.rival || score>value(game.rival.player,game.market));
}
export function unlocked(id:number,medals:number[]){
  return !!rivals[id] && (id===0 || medals.includes(id-1));
}

// Only the public opening quotes and headlines are visible here. Rivals submit
// the same validated orders as players, without seeing the closing quotes.
function plan({id,player:p}:Rival,m:Market){
  apply(p,m,{kind:'guess',direction:m.news.up?'up':'down'});
  const ranked=companies.map((_,i)=>i).sort((a,b)=>{
    const signal=(i:number)=>bias(m,i)*100+Math.max(-3,Math.min(3,change(m.charts[i])*.18));
    return signal(b)-signal(a);
  });
  const invested=value(p,m);
  const weights=[[.48,0],[.53,.32],[.98,0]][id];
  const targets=companies.map((_,i)=>{
    const weight=weights[ranked.indexOf(i)]??0;
    const budget=invested*weight*(bias(m,i)>0?1:id===2 ? .55 : .4);
    return Math.floor(budget/last(m.charts[i]));
  });
  function order(asset:number,qty:number,side:Order['side']){
    if(qty>0 && count(p,m.day)<ORDERS)apply(p,m,{kind:'trade',order:{asset,qty:Math.min(qty,10000),side}});
  }
  for(const i of ranked.slice().reverse())order(i,p.holdings[i]-targets[i],'sell');
  for(const i of ranked)order(i,Math.min(targets[i]-p.holdings[i],buyingPower(m,p.cash,last(m.charts[i]))),'buy');

  if(m.difficulty==='advanced'){
    const asset=ranked.at(-1)!;
    const qty=Math.floor(buyingPower(m,p.cash,last(m.charts[asset]))*.5);
    if(id>0&&qty&&bias(m,asset)<-.03)apply(p,m,{kind:'plan',plan:{kind:'short',asset,qty}});
    else if(p.holdings[ranked[0]])apply(p,m,{kind:'plan',plan:{kind:'stop',asset:ranked[0],qty:p.holdings[ranked[0]]}});
  }
  const card:Card|undefined=id>0 && m.day===(id===2?1:2)?'boost':
    m.day===(id===0?4:5)?'guard':undefined;
  if(card && available(p,card))apply(p,m,{kind:'card',card});
  apply(p,m,{kind:'end'});
}
export function closeSolo(game:Solo){
  if(game.market.day>DAYS)return;
  if(game.rival)plan(game.rival,game.market);
  const players=game.rival?[...game.players,game.rival.player]:game.players;
  closeDay({players,market:game.market});
}
