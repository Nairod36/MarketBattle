import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {networkInterfaces} from 'node:os';
import {fileURLToPath} from 'node:url';
import {createStore} from './local/db.mjs';
import {respond} from './game/rooms.ts';

const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.woff':'font/woff','.txt':'text/plain'};
const port=Number(process.env.PORT || 3000);
const host=process.env.HOST || '127.0.0.1';
const betaRelease=process.env.NODE_ENV==='production'&&process.env.DB_PATH==='/data/rooms.db'&&
  host==='127.0.0.1'&&[3101,3102].includes(port);
const db=createStore(process.env.DB_PATH || fileURLToPath(new URL('marketbattle.db',import.meta.url)),betaRelease);
const server=createServer(async (req,res)=>{
  const fail=(status)=>{res.writeHead(status);res.end();};
  try {
    const url=new URL(req.url,'http://localhost');
    // Read-only deploy check. The migration runs only at process startup.
    if(req.method==='GET'&&url.pathname==='/rollout.txt'&&db.rollout){
      res.writeHead(200,{'Content-Type':'text/plain','Cache-Control':'no-store'});
      return res.end(db.rollout);
    }
    if(url.pathname==='/api/account')return await db.account(req,res);
    if(url.pathname==='/api/duel'){
      if(req.method!=='POST')return fail(405);
      const chunks=[];let bytes=0;
      for await(const chunk of req){
        bytes+=chunk.length;
        if(bytes>2048)return fail(413);
        chunks.push(chunk);
      }
      const request=new Request(url,{method:'POST',headers:{'Content-Type':req.headers['content-type']||''},body:Buffer.concat(chunks)});
      const out=await respond(db,request);
      res.writeHead(out.status,Object.fromEntries(out.headers.entries()));res.end(await out.text());return;
    }
    const path=url.pathname==='/'?'/index.html':url.pathname;
    if(!['GET','HEAD'].includes(req.method))return fail(405);
    const type=types[extname(path)];
    if(!type || !/^\/(fonts\/)?[a-zA-Z0-9_-]+\.[a-z]+$/.test(path))return fail(404);
    const data=await readFile(new URL('./web'+path,import.meta.url));
    res.writeHead(200,{'Content-Type':type,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});
    res.end(req.method==='HEAD'?undefined:data);
  }catch(e){fail(e.code==='ENOENT'?404:500);}
});
server.listen(port,host,()=>{
  console.log('MarketBattle · http://localhost:'+port);
  if(host==='0.0.0.0') for(const list of Object.values(networkInterfaces())) for(const ip of list||[])
    if(!ip.internal&&ip.family==='IPv4')console.log('Wi-Fi · http://'+ip.address+':'+port);
});
