import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {accounts} from './accounts.mjs';
import {sql} from '../game/rooms.ts';

export function createStore(path=':memory:'){
  const db=new DatabaseSync(path);
  db.exec('PRAGMA busy_timeout=4000');
  if(!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='rooms'").get())
    db.exec(readFileSync(new URL('../drizzle/0000_rooms.sql',import.meta.url),'utf8'));
  const read=db.prepare(sql.read),insert=db.prepare(sql.insert),update=db.prepare(sql.update),prune=db.prepare(sql.prune);
  return {
    account:accounts(db),
    async read(code){return read.get(code)??null;},
    async write(code,v,state,expires){
      return (v?update.run(state,expires,code,v):insert.run(state,expires,code)).changes===1;
    },
    async prune(now){prune.run(now);},
    close(){db.close();}
  };
}
