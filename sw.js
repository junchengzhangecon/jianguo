const CACHE='jianguo-pixel-v1.5.0';
const FILES=['./','index.html','styles.css','core.js','emoji-data.js','emoji.js','display.js','christmas.js','wake.js','app.js','assets/pixel.woff2','assets/naiwa.webp','assets/wake.webm','assets/wake.mp4','assets/icon.svg','assets/icon-192.png','assets/icon-512.png','manifest.webmanifest','坚果像素屏-离线版.html'];
const UPDATE_PATH=new URL('update.html',self.registration.scope).pathname;
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('jianguo-pixel-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();for(const client of await self.clients.matchAll())client.postMessage({offlineReady:true});})()));
self.addEventListener('message',event=>{
  const source=event.source&&event.source.url;if(!source)return;
  const url=new URL(source);if(url.origin!==self.location.origin||url.pathname!==UPDATE_PATH)return;
  if(event.data==='JIANGUO_ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());
  if(event.data==='JIANGUO_UPDATE_STATUS'&&event.ports[0])event.ports[0].postMessage(CACHE);
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);if(url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  if(url.pathname===UPDATE_PATH)return;
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(event.request,{ignoreSearch:true});if(hit)return hit;try{return await fetch(event.request);}catch(error){if(event.request.mode==='navigate')return cache.match(new URL('index.html',self.registration.scope).href);throw error;}})());
});
