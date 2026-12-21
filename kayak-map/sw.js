/* Kayak map: opens without a signal, and keeps map pictures you have already looked at. */
const SHELL='kayak-shell-v1',TILES='kayak-tiles-v1',MAX=900;
const CORE=['./','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(SHELL).then(c=>c.addAll(CORE)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('kayak-')&&k!==SHELL&&k!==TILES).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const isTile=u=>u.hostname==='server.arcgisonline.com'||u.hostname==='tile.openstreetmap.org';
const isLib=u=>u.hostname==='cdnjs.cloudflare.com'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
async function trim(c){const k=await c.keys();if(k.length>MAX)await Promise.all(k.slice(0,k.length-MAX+100).map(r=>c.delete(r)))}
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;const u=new URL(e.request.url);
  if(isTile(u)||isLib(u))e.respondWith((async()=>{const c=await caches.open(isTile(u)?TILES:SHELL),hit=await c.match(e.request);if(hit)return hit;
    const r=await fetch(e.request);if(r.ok||r.type==='opaque'){e.waitUntil(c.put(e.request,r.clone()).then(()=>isTile(u)&&Math.random()<.05?trim(c):0).catch(()=>{}))}return r})());
  else if(e.request.mode==='navigate')e.respondWith((async()=>{const c=await caches.open(SHELL);
    try{const r=await Promise.race([fetch(e.request),new Promise((_,j)=>setTimeout(()=>j(new Error('slow')),5000))]);if(r.ok)e.waitUntil(c.put('./',r.clone()));return r}
    catch(_){return (await c.match('./'))||fetch(e.request)}})());
});
