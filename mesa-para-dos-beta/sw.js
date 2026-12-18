const scope=self.registration.scope;
const prefix='mesa-dos-'+scope;
const version=prefix+'-f461e1310b32075e';
const shell=['./index.html','./icon.svg','./manifest.webmanifest'];

self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(shell.map(path=>new Request(new URL(path,scope),{cache:'reload'})));
 await self.skipWaiting();
})()));

self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()){
  if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 }
 await self.clients.claim();
})()));

self.addEventListener('message',event=>{
 if(event.data==='activate')event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch',event=>{
 const {request}=event;
 if(request.method!=='GET'||!request.url.startsWith(scope))return;
 const path=new URL(request.url).pathname;
 const appPath=new URL(scope).pathname;
 const localPath=path.slice(appPath.length);
 if(!['','index.html','manifest.webmanifest','icon.svg'].includes(localPath))return;
 event.respondWith((async()=>{
  try{
   const response=await fetch(request,{cache:'no-store'});
   if(response.ok||response.status<500)return response;
   const fallback=await caches.match(new URL(localPath||'index.html',scope),{cacheName:version});
   return fallback||response;
  }catch{
   return await caches.match(new URL(localPath||'index.html',scope),{cacheName:version})||Response.error();
  }
 })());
});
