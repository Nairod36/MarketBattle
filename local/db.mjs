import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {accounts} from './accounts.mjs';
import {sql} from '../game/rooms.ts';

export function createStore(path=':memory:',betaRelease=false){
  const db=new DatabaseSync(path);
  db.exec('PRAGMA busy_timeout=4000');
  if(!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='rooms'").get())
    db.exec(readFileSync(new URL('../drizzle/0000_rooms.sql',import.meta.url),'utf8'));
  const read=db.prepare(sql.read),insert=db.prepare(sql.insert),update=db.prepare(sql.update),prune=db.prepare(sql.prune);
  return {
    account:accounts(db),
    rollout:betaRelease?provision(db):undefined,
    async read(code){return read.get(code)??null;},
    async write(code,v,state,expires){
      return (v?update.run(state,expires,code,v):insert.run(state,expires,code)).changes===1;
    },
    async prune(now){prune.run(now);},
    close(){db.close();}
  };
}

import {createHash} from 'node:crypto';
import {themes,milestones,shop,objective} from '../game/career.ts';
import {DAYS} from '../game/engine.ts';
import {circuitWear} from '../game/outfit.ts';
import {validProgress} from '../game/progress.ts';

const capital=1_000_000;
const migration='beta-progression-20261216';
const target='0c52fec8c310e115eeefa00d7865fef66de1c9e90da4bd65e00330b801eb31d2';

// Translate all historical valuations by the same amount. A deposit must
// neither count as a trading profit nor disappear at the next settlement.
function fund(player,opening){
  const delta=opening-player.values[0];
  if(!Number.isSafeInteger(delta)||delta<0||!player.values.length)throw Error('Invalid opening capital');
  player.cash+=delta;
  player.values=player.values.map(n=>n+delta);
  if(!player.values.every(Number.isSafeInteger))throw Error('Invalid valuation');
}

function advance({save}){
  save.lifetime=Math.max(save.lifetime,99*200);
  save.medals=circuitWear.map((_,index)=>index);
  const solo=save.solo;
  if(solo.market.day<=DAYS){
    fund(solo.players[0],capital);
    if(solo.rival)fund(solo.rival.player,capital);
  }
  for(const theme of themes){
    const c=save.campaigns[theme];
    c.rep=Math.max(c.rep,milestones.at(-1));
    c.floor=milestones.length;
    c.owner=true;
    c.owned=Object.keys(shop);
    c.points=Math.max(c.points,10_000);
    c.bank=Math.max(c.bank,capital);
    c.peak=Math.max(c.peak??0,c.bank);
    if(c.trip){
      fund(c.trip.players[0],c.bank);
      c.trip.target=objective(c,c.trip.contract);
      if(!Number.isSafeInteger(c.trip.target))throw Error('Invalid objective');
    }
  }
}

// One-time data migration, only at startup of the beta deployment.
// The backup contains game progress alone, never credentials or sessions.
export function provision(db,recipient=target){
  db.exec('BEGIN IMMEDIATE');
  try{
    db.exec(`CREATE TABLE IF NOT EXISTS mb_progress_backups(
      migration TEXT PRIMARY KEY, owner TEXT REFERENCES mb_users(id) ON DELETE CASCADE,
      progress TEXT, version INTEGER, updated INTEGER)`);
    const previous=db.prepare('SELECT owner FROM mb_progress_backups WHERE migration=?').get(migration);
    if(previous){
      db.exec('COMMIT');
      return previous.owner?'complete':'skipped';
    }
    let id;
    for(const user of db.prepare('SELECT id,name FROM mb_users').iterate()){
      const tag=createHash('sha256').update('mb-beta-20261216:'+user.name.toLowerCase()).digest('hex');
      if(tag===recipient){id=user.id;break;}
    }
    if(!id){
      // A future registration must not qualify on a restart.
      db.prepare('INSERT INTO mb_progress_backups(migration) VALUES(?)').run(migration);
      db.exec('COMMIT');
      return 'skipped';
    }
    const row=db.prepare('SELECT progress,version,updated FROM mb_users WHERE id=?').get(id);
    const progress=JSON.parse(row.progress);
    if(!validProgress(progress))throw Error('Invalid input');
    advance(progress);
    const json=JSON.stringify(progress);
    if(!validProgress(progress)||Buffer.byteLength(json)>255*1024)throw Error('Invalid result');
    db.prepare('INSERT INTO mb_progress_backups(migration,owner,progress,version,updated) VALUES(?,?,?,?,?)')
      .run(migration,id,row.progress,row.version,row.updated);
    db.prepare('INSERT INTO mb_solo_capital(owner,cents) VALUES(?,?)').run(id,capital);
    const changed=db.prepare('UPDATE mb_users SET progress=?,version=version+1,updated=? WHERE id=? AND version=?')
      .run(json,Date.now(),id,row.version);
    const verified=db.prepare(`SELECT u.progress,u.version,s.cents,b.progress AS original FROM mb_users u
      JOIN mb_solo_capital s ON s.owner=u.id JOIN mb_progress_backups b ON b.owner=u.id
      WHERE u.id=? AND b.migration=?`).get(id,migration);
    if(changed.changes!==1||verified.progress!==json||verified.version!==row.version+1||
       verified.cents!==capital||verified.original!==row.progress)throw Error('Migration readback failed');
    db.exec('COMMIT');
    return 'complete';
  }catch(e){
    db.exec('ROLLBACK');
    throw e;
  }
}
