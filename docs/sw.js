// Guarda la app en el teléfono para que abra sin internet. Al cambiar cualquier archivo, sube el número.
const CACHE='inverosimil-v2',FUENTES='inverosimil-fuentes';
const ARCHIVOS=['./','./css/app.css','./js/app.js','./js/store.js','./js/audio.js','./data/vocab.js','./data/frases.js','./data/metodo.js','./manifest.webmanifest','./icono-180.png','./icono-192.png','./icono-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARCHIVOS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('inverosimil-')&&k!==CACHE&&k!==FUENTES).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.host)){
    e.respondWith(caches.open(FUENTES).then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r})));return;
  }
  if(u.origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(c=>c.match(e.request.mode==='navigate'?'./':e.request)).then(r=>r||fetch(e.request)));
});
