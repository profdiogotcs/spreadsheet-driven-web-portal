'use strict';
const PREFIX='spreadsheet-portal-'+self.registration.scope+'-';
const CACHE=PREFIX+'v0.2.0';
const FILES=['./','./index.html','./styles.css','./config.js','./transport.js','./app.js','./install.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
const ALLOWED=new Set(FILES.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(FILES.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'})));})());});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!ALLOWED.has(request.url))return; // nunca armazenar API, imagens ou links externos
 event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{const response=await fetch(request);if(response.ok&&response.type==='basic'){await cache.put(request,response.clone());return response;}throw Error('Rede indisponível');}
   catch(e){return await cache.match(request)||Response.error();}
 })());
});
