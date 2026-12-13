import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Readable} from 'node:stream';
import {Server} from 'node:http';

// Exercise the packaged server and a real in-memory database without opening a port.
test('Distribution VPS · page du jeu, ressources, création et duel à deux clients',async t=>{
  process.env.DB_PATH=':memory:';
  process.env.HOST='192.0.2.1';
  process.env.PORT='8088';
  let service;
  const listener=t.mock.method(Server.prototype,'listen',function(port,host){
    assert.equal(host,'192.0.2.1');assert.equal(port,8088);
    service=this;return this;
  });
  await import('../server.mjs');
  listener.mock.restore();
  assert.ok(service);
  const request=(url,body)=>new Promise((resolve,reject)=>{
    const source=Readable.from(body?[Buffer.from(JSON.stringify(body))]:[]);
    const req=Object.assign(source,{url,method:body?'POST':'GET',headers:{'content-type':'application/json'}});
    let status,headers;
    const res={
      writeHead(s,h){status=s;headers=h;},
      end(data){resolve({status,headers,data});},
    };
    service.listeners('request')[0](req,res).catch(reject);
  });
  for(const url of ['/','/game.js','/game.css','/trader.webp','/room.webp','/mia.webp','/icon-192.png','/manifest.webmanifest','/fonts/DMSans_400Regular.woff']){
    const r=await request(url);
    assert.equal(r.status,200,url);
    assert.ok(r.data.length);
  }
  for(const url of ['/marketbattle.db','/deploy/install.sh','/game/engine.ts','/server.mjs','/listen.env']){
    assert.equal((await request(url)).status,404);
  }
  const api=async body=>{
    const r=await request('/api/duel',body);
    assert.equal(r.status,200);return JSON.parse(r.data);
  };
  const a=await api({op:'create'}),code=a.view.code,b=await api({op:'join',code});
  assert.ok(a.view.waiting && !b.view.waiting);
  const move=(token,action)=>api({op:'move',day:1,index:0,token,code,action});
  await move(a.token,{kind:'card',card:'guard'});
  await move(a.token,{kind:'end'});
  await move(b.token,{kind:'end'});
  const [one,two]=await Promise.all([a,b].map(s=>api({op:'read',code,token:s.token})));
  assert.equal(one.view.market.day,2);
  assert.deepEqual(one.view.market,two.view.market);
  assert.equal(one.view.self.history[0].card,'guard');
  assert.equal(two.view.self.history[0].card,undefined);
});
