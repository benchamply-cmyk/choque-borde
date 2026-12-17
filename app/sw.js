// Choque&Borde — service worker v0.9
const V='choque-borde-v0.9-v2-preview1';
const CORE=['./','index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','permis-data.js','permis.js','regate.js','vr.js','culture-data.js','culture.js','ouvent.js','escape.js','bord.js','armateur.js','tempete.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  // Polices Google : cache d'abord, mises en cache au premier passage
  if(u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com'){
    e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}))));return}
  if(u.origin!==location.origin)return;
  // Le prototype V1 est isolé : ne jamais remplacer index.html historique par sa navigation.
  if(u.pathname==='/v1'||u.pathname.startsWith('/v1/'))return;
  // API (suivi conso IA, etc.) : toujours le réseau, jamais le cache
  if(u.pathname.startsWith('/api/'))return;
  // Page : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>{const cl=res.clone();caches.open(V).then(c=>c.put('index.html',cl));return res}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r)));
});
