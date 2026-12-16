// Nett først, så tallene er ferske. Uten nett brukes det som sist ble hentet.
const LAGER="matbudsjett-1",FILER=["./","app.js","data.bin","manifest.webmanifest","ikon-192.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(LAGER).then(c=>c.addAll(FILER)))});
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);
 if(e.request.method!="GET"||u.origin!=location.origin)return;
 e.respondWith((async()=>{
  const c=await caches.open(LAGER);
  try{const s=await fetch(e.request,{signal:AbortSignal.timeout(8000)});if(s.ok)await c.put(e.request,s.clone());return s}
  catch(feil){const s=await c.match(e.request,{ignoreSearch:true});if(s)return s;throw feil}
 })());
});
