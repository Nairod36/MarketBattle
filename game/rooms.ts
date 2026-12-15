import type {Difficulty} from './market.ts';
import {start,closeDay,apply,DAYS, type Market,type Player,type Game,type Action} from './engine.ts';

export type Session = {code:string; token:string};
export type Snapshot = {
  code:string; seat:number; waiting:boolean; self:Player; market:Market;
  opponent:number; otherReady:boolean; clock:number; version:number;
};
type Room = Game & {keys:string[]};
type Row = {version:number; state:string; expires:number};
export type Store = {
  read:(code:string)=>Promise<Row|null>;
  write:(code:string,before:number,state:string,expires:number)=>Promise<boolean>;
  prune:(now:number)=>Promise<void>;
};
export type Message =
  {op:'create';difficulty?:Difficulty} | {op:'join';code:string} | ({op:'read'} & Session) |
  ({op:'move';day:number;index:number;action:Action} & Session);
export class GameError extends Error {}
function publicState(code:string,seat:number,r:Room,version:number,now:number):Snapshot {
  const other=r.players[1-seat];
  return {
    code,seat,waiting:r.keys.length===1,self:r.players[seat],market:r.market,
    opponent:other.values[other.values.length-1],
    otherReady:other.ready,clock:now,version
  };
}
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function roomCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>alphabet[n%32]).join('');
}
const TTL=30*60*1000;
export async function dispatch(db:Store,msg:Message,now=Date.now) {
  if(!msg || typeof msg!=='object') throw new GameError('Requête invalide.');
  const time=now();
  if(msg.op==='create') {
    if(msg.difficulty!==undefined&&msg.difficulty!=='beginner'&&msg.difficulty!=='advanced')throw new GameError('Requête invalide.');
    await db.prune(time);
    const token=crypto.randomUUID();
    const r:Room={...start(true,false,time,msg.difficulty,Math.floor(time/1800000)%70),keys:[token]};
    for(let i=0;i<5;i++) {
      const code=roomCode();
      if(await db.write(code,0,JSON.stringify(r),time+TTL))
        return {token,view:publicState(code,0,r,1,time)};
    }
    throw new GameError('Réessaie de créer un salon.');
  }
  const code=msg.code;
  if(typeof code!=='string' || !/^[A-Z2-9]{6}$/.test(code)) throw new GameError('Code à 6 caractères requis.');
  // A simultaneous join, order or poll can change the room. Replay against the latest row.
  for(let i=0;i<5;i++){
    const row=await db.read(code);
    const t=now();
    if(!row || row.expires<=t) throw new GameError('Salon introuvable ou expiré.');
    const r:Room=JSON.parse(row.state);
    let token:string|undefined;
    let seat:number;
    let dirty=false;
    if(msg.op==='join') {
      if(r.keys.length!==1) throw new GameError('Ce salon est déjà complet.');
      token=crypto.randomUUID();
      r.keys.push(token);
      r.market=start(true,true,t,r.market.difficulty,r.market.cycle).market;
      dirty=true;seat=1;
    } else {
      seat=r.keys.indexOf(msg.token);
      if(seat<0) throw new GameError('Session invalide.');
      while(r.keys.length===2 && r.market.day<=DAYS && t>=r.market.deadline) {
        closeDay(r,true,r.market.deadline);
        dirty=true;
      }
      if(msg.op==='move') {
        if(r.keys.length!==2) throw new GameError('En attente du deuxième joueur.');
        const p=r.players[seat];
        if(msg.day!==r.market.day || msg.index!==p.trades.length) throw new GameError('La séance a changé. Vérifie tes positions.');
        try {apply(p,r.market,msg.action,t);}
        catch(e){throw new GameError((e as Error).message);}
        if(r.players.every(player=>player.ready)) closeDay(r,true,t);
        dirty=true;
      } else if(msg.op!=='read') throw new GameError('Requête invalide.');
    }
    const version=row.version+(dirty?1:0);
    if(!dirty || await db.write(code,row.version,JSON.stringify(r),t+TTL)) {
      return {token,view:publicState(code,seat,r,version,t)};
    }
  }
  throw new GameError('Ordres simultanés, réessaie.');
}
export async function respond(db:Store,request:Request) {
  const send=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
  if(request.method!=='POST' || !request.headers.get('Content-Type')?.startsWith('application/json'))
    return send({error:'Requête non prise en charge.'},400);
  try {
    if(Number(request.headers.get('content-length'))>2048) throw new GameError('Requête trop longue.');
    const raw=await request.text();
    if(raw.length>2048) throw new GameError('Requête trop longue.');
    return send(await dispatch(db,JSON.parse(raw)));
  } catch(e) {
    if(e instanceof SyntaxError || e instanceof GameError) return send({error:e instanceof SyntaxError?'Requête invalide.':e.message},400);
    console.error('Erreur de stockage du duel',e);
    return send({error:'Salon temporairement indisponible.'},503);
  }
}

export const sql={
  read:'SELECT version, state, expires FROM rooms WHERE code=?',
  insert:'INSERT OR IGNORE INTO rooms(state,expires,code,version) VALUES(?,?,?,1)',
  update:'UPDATE rooms SET state=?,expires=?,version=version+1 WHERE code=? AND version=?',
  prune:'DELETE FROM rooms WHERE expires<=?',
};
