// MAM BLE Offline v2.4. Incrementar CACHE al publicar una nueva version.
const PREFIX='mam-ble-web-offline-';
const CACHE=PREFIX+'v2.4';
const BASE=self.registration.scope;
const ASSETS=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(x=>new URL(x,BASE).href);
const INDEX=ASSETS[0];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting();})());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());
});
self.addEventListener('fetch',event=>{
  const r=event.request;
  if(r.method!=='GET')return;
  const url=new URL(r.url); const root=new URL(BASE); const index=new URL(INDEX);
  const navigation=r.mode==='navigate'&&url.origin===root.origin&&(url.pathname===root.pathname||url.pathname===index.pathname);
  if(!navigation&&!ASSETS.includes(r.url))return;
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(navigation?INDEX:r.url))||fetch(r);})());
});
