// Cache only the public, versioned VL80K model. Never cache accounts, chat, uploads, or API responses.
const CACHE="ep-public-vl80k-v1";
const ASSET=new URL("vl80k.glb?asset=1",self.registration.scope).href;
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith("ep-public-vl80k-")&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||e.request.url!==ASSET||e.request.headers.has("Range")||e.request.headers.has("Authorization"))return;
e.respondWith((async()=>{let cache;try{cache=await caches.open(CACHE);const hit=await cache.match(e.request);if(hit)return hit}catch{}const response=await fetch(e.request);if(cache&&response.ok&&response.status===200&&!response.headers.get("content-type")?.includes("text/html")){const copy=response.clone();e.waitUntil(cache.put(e.request,copy).catch(()=>{}))}return response})());
});
