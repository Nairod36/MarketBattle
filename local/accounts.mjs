import {randomBytes,randomUUID,createHash,timingSafeEqual,scrypt} from 'node:crypto';
import {promisify} from 'node:util';
import {validProgress} from '../game/progress.ts';

const derive=promisify(scrypt);
const seconds=30*86400;
const digest=token=>createHash('sha256').update(token).digest('hex');
const hash=(password,salt)=>derive(password,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024});

export function accounts(db){
  // Additive migration. Rolling deployments share this database with active rooms.
  db.exec(`CREATE TABLE IF NOT EXISTS mb_users(
    id TEXT PRIMARY KEY, name TEXT NOT NULL COLLATE NOCASE UNIQUE,
    salt BLOB NOT NULL, secret BLOB NOT NULL, progress TEXT NOT NULL,
    version INTEGER NOT NULL DEFAULT 1, updated INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS mb_solo_capital(
    owner TEXT PRIMARY KEY REFERENCES mb_users(id) ON DELETE CASCADE,
    cents INTEGER NOT NULL CHECK(cents BETWEEN 10000 AND 1000000));
    CREATE TABLE IF NOT EXISTS mb_sessions(
    hash TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES mb_users(id), expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS mb_session_expiry ON mb_sessions(expires);`);
  const sessions=db.prepare(`SELECT id,name,version,progress,updated FROM mb_sessions
    JOIN mb_users ON owner=id WHERE hash=? AND expires>?`);
  // Only server provisioned accounts have a custom opening stake. It isn't
  // writable through a progress upload and is never included in duel state.
  const stake=db.prepare('SELECT cents AS soloCapital FROM mb_solo_capital WHERE owner=?');
  const snapshot=row=>({...stake.get(row.id),id:row.id,name:row.name,version:row.version,updated:row.updated,progress:JSON.parse(row.progress)});
  let working=0;
  const attempts=new Map();
  function throttle(key,limit){
    const now=Date.now();
    if(attempts.size>3000)for(const [k,r] of attempts)if(r.until<now)attempts.delete(k);
    const row=attempts.get(key);
    if(row&&row.until>now)return ++row.n>limit;
    if(attempts.size>6000)return true;
    attempts.set(key,{n:1,until:now+60000});return false;
  }
  return async function account(req,res){
    function send(status,data,headers={}){
      res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});
      res.end(JSON.stringify(data));
    }
    const h=req.headers,host=h.host;
    const proxied=['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
    const tls=req.socket.encrypted||(proxied&&h['x-forwarded-proto']==='https');
    const dev=/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
    if(req.method!=='POST'||(!tls&&!dev)||h.origin!==(tls?'https://':'http://')+host||
      h['x-marketbattle']!=='1'||h['content-type']?.split(';')[0]!=='application/json')return send(403,{error:'origin'});
    const name=tls?'__Host-mb':'mb-local';
    const cookie=(token,age)=>({'Set-Cookie':name+'='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+age+(tls?'; Secure':'')});
    const token=(h.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='))?.slice(name.length+1);
    const key=digest(token||'');
    const ip=proxied&&tls?h['x-forwarded-for']?.split(',').at(-1).trim()||req.socket.remoteAddress:req.socket.remoteAddress;
    if(throttle('all:'+ip,360))return send(429,{error:'limit'});
    let body,size=0;
    try{
      const chunks=[];
      for await(const chunk of req){
        size+=chunk.length;
        if(size>256*1024)return send(413,{error:'invalid'});
        chunks.push(chunk);
      }
      body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
    }catch{return send(400,{error:'invalid'})}
    const {op,progress}=body??{};
    if(op==='register'||op==='login'){
      const user=typeof body.name==='string'?body.name.trim():'',pass=body.password;
      if(!/^[a-zA-Z0-9_-]{3,24}$/.test(user)||typeof pass!=='string'||Array.from(pass).length<12||pass.length>128)
        return send(400,{error:'format'});
      if(working>=2||throttle('ip:'+ip,18)||throttle('user:'+user.toLowerCase(),8))return send(429,{error:'limit'});
      if(op==='register'&&!validProgress(progress))return send(400,{error:'invalid'});
      working++;
      try{
        const row=db.prepare('SELECT id,secret,salt FROM mb_users WHERE name=?').get(user);
        const salt=row?.salt??randomBytes(16);
        const out=await hash(pass,salt);
        let id=row?.id;
        if(op==='register'){
          id=randomUUID();
          const created=db.prepare('INSERT OR IGNORE INTO mb_users(id,name,salt,secret,progress,updated) VALUES(?,?,?,?,?,?)')
            .run(id,user,salt,out,JSON.stringify(progress),Date.now());
          if(!created.changes)return send(409,{error:'taken'});
        }else if(!row||!timingSafeEqual(row.secret,out))return send(401,{error:'credentials'});
        const fresh=randomBytes(32).toString('base64url'),now=Date.now();
        db.prepare('DELETE FROM mb_sessions WHERE expires<=? OR hash=?').run(now,key);
        db.prepare('INSERT INTO mb_sessions(hash,owner,expires) VALUES(?,?,?)').run(digest(fresh),id,now+seconds*1000);
        return send(200,snapshot(sessions.get(digest(fresh),now)),cookie(fresh,seconds));
      }finally{working--}
    }
    const current=sessions.get(key,Date.now());
    if(!current||current.id!==body.id)return send(401,{error:'expired'});
    if(op==='logout'){
      db.prepare('DELETE FROM mb_sessions WHERE hash=?').run(key);
      return send(200,{},cookie('',0));
    }
    if(op==='session')return send(200,snapshot(current));
    if(op!=='save'||!Number.isSafeInteger(body.version)||!validProgress(progress))return send(400,{error:'invalid'});
    const updated=Date.now(),json=JSON.stringify(progress);
    const changed=db.prepare('UPDATE mb_users SET progress=?, updated=?, version=version+1 WHERE id=? AND version=?')
      .run(json,updated,current.id,body.version);
    if(!changed.changes){
      const latest=sessions.get(key,Date.now());
      if(!latest)return send(401,{error:'expired'});
      if(latest.progress===json)return send(200,{updated:latest.updated,version:latest.version});
      return send(409,{error:'conflict',latest:snapshot(latest)});
    }
    return send(200,{version:body.version+1,updated});
  };
}
