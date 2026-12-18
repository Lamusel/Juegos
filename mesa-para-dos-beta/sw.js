const prefix='mesa-dos-'+self.registration.scope;
const version=prefix+'-2c514f09d5d48aae';
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(['./','./index.html','./icon.svg','./manifest.webmanifest']))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{if(e.data==='activate')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope)){
  e.respondWith(caches.open(version).then(async cache=>await cache.match(e.request)||fetch(e.request)));
 }
});
