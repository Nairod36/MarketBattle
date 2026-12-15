// Do not store requests or replies from the account or duel server.
const cacheName='marketbattle-v10';
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    await cache.addAll(['/','/game.js','/game.css','/neon.webp','/skyline.webp','/sakura.webp','/fuji.webp','/homes.webp','/heights.webp','/desk.webp','/mia.webp','/room.webp','/trader.webp','/manifest.webmanifest','/icon-192.png','/icon-512.png',
      '/fonts/DMSans_400Regular.woff','/fonts/DMSans_700Bold.woff',
      '/fonts/SpaceGrotesk_700Bold.woff','/fonts/Montserrat_700Bold_Italic.woff']);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()) if(name.startsWith('marketbattle-') && name!==cacheName) await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const r=event.request, url=new URL(r.url);
  if(url.origin!==self.location.origin || r.method!=='GET' || url.pathname.startsWith('/api/') ||
     r.headers.has('RSC') || url.search || r.headers.has('Range'))return;
  const asset=['style','script','image','font','manifest'].includes(r.destination);
  if(!asset && !(r.mode==='navigate' && url.pathname==='/'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    try{
      const response=await fetch(r);
      if(response.ok && !response.redirected && response.type==='basic' &&
        !/private|no-store/i.test(response.headers.get('Cache-Control')||'')){
        try{await cache.put(r,response.clone());}catch{/* storage may be full */}
      }
      return response;
    }catch{return (await cache.match(r)) || Response.error();}
  })());
});
