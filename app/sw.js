// Choque&Borde CB-01. Cache immutable, vérifié, distinct par release.
// Une nouvelle version attend CB_UPDATE (ou la fermeture des onglets) ; chaque vue ouverte se recharge alors.
importScripts('offline-manifest.js');
const M=globalThis.CB_OFFLINE;
const V='cb-offline-'+M.release;
const ROOT=new URL(self.registration.scope);
const url=p=>new URL(p,ROOT).href;
const ASSETS=new Map(M.assets.map(a=>[url(a.path),a]));
const manifestURL=url('offline-manifest.js');
const manifestBody='globalThis.CB_OFFLINE='+JSON.stringify(M)+';\n';
async function valid(response,a){
  if(!response||!response.ok||response.redirected)return false;
  const bytes=await response.clone().arrayBuffer();
  if(bytes.byteLength!==a.bytes)return false;
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')===a.sha256;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
  // Même cache déjà présent : ne jamais détruire une version active identique.
  if((await caches.keys()).includes(V)){
    const state=await verify();
    if(state.ready)return;
  }
  const c=await caches.open(V);
  try{
    for(const a of M.assets){
      const r=await fetch(url(a.path),{cache:'no-store',credentials:'same-origin',redirect:'error'});
      if(!await valid(r,a))throw Error('Asset invalide : '+a.path);
      await c.put(url(a.path),r);
    }
    await c.put(manifestURL,new Response(manifestBody,{headers:{'Content-Type':'text/javascript; charset=utf-8'}}));
  }catch(e){await caches.delete(V);throw e;}
  // Pas de skipWaiting ici : seule une page prête à se recharger le demande (CB_UPDATE).
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k!==V&&(/^(cb-offline-|choque-borde-v)/).test(k)).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
async function verify(){
  const missing=[],corrupt=[];
  if(!(await caches.keys()).includes(V))return {release:M.release,ready:false,missing:M.assets.map(a=>a.path),corrupt};
  const c=await caches.open(V);
  for(const a of M.assets){
    const r=await c.match(url(a.path));
    if(!r)missing.push(a.path);
    else if(!await valid(r,a))corrupt.push(a.path);
  }
  const m=await c.match(manifestURL);
  if(!m)missing.push('offline-manifest.js');
  else if(await m.text()!==manifestBody)corrupt.push('offline-manifest.js');
  return {release:M.release,ready:!missing.length&&!corrupt.length,missing,corrupt,total:M.assets.length+1};
}
async function repair(){
  const c=await caches.open(V);
  for(const a of M.assets){
    if(await valid(await c.match(url(a.path)),a))continue;
    const r=await fetch(url(a.path),{cache:'no-store',credentials:'same-origin',redirect:'error'});
    if(!await valid(r,a))throw Error('Ressource invalide : '+a.path);
    await c.put(url(a.path),r);
  }
  await c.put(manifestURL,new Response(manifestBody,{headers:{'Content-Type':'text/javascript; charset=utf-8'}}));
  return verify();
}
self.addEventListener('message',e=>{
  if(e.data?.type==='CB_UPDATE')e.waitUntil((async()=>{
    // « alone » : au lancement, seulement si aucune autre vue n'est ouverte.
    const go=!e.data.alone||(await self.clients.matchAll({type:'window',includeUncontrolled:true})).length<=1;
    e.ports[0]?.postMessage(go);
    if(go)await self.skipWaiting();
  })());
  if(e.data?.type==='CB_REPAIR'&&e.ports[0])e.waitUntil(repair().then(r=>e.ports[0].postMessage(r)).catch(err=>e.ports[0].postMessage({ready:false,error:String(err)})));
  if(e.data?.type==='CB_CHECK'&&e.ports[0])e.waitUntil(verify().then(r=>e.ports[0].postMessage(r)).catch(err=>e.ports[0].postMessage({ready:false,error:String(err)})));
});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
  const relative=u.pathname.slice(ROOT.pathname.length);
  if(relative.startsWith('api/')||relative.startsWith('.netlify/'))return;
  // Canonical routes. Query/hash do not create divergent caches.
  const path=relative===''?'index.html':relative==='v1'||relative==='v1/'?'v1/index.html':relative;
  const key=url(path);
  if(!ASSETS.has(key)&&key!==manifestURL)return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    const cached=await c.match(key);
    if(cached){
      if(key===manifestURL){if(await cached.clone().text()===manifestBody)return cached;}
      else if(await valid(cached,ASSETS.get(key)))return cached;
      // Do not execute corrupted assets; recover from network only if identical.
      await c.delete(key);
    }
    // Recover only an identical asset, never cache a newer release or HTTP error.
    if(key===manifestURL)return new Response(manifestBody,{headers:{'Content-Type':'text/javascript; charset=utf-8'}});
    try{
      const res=await fetch(key,{cache:'no-store',credentials:'same-origin',redirect:'error'});
      if(await valid(res,ASSETS.get(key))){await c.put(key,res.clone());return res;}
    }catch{}
    return new Response('Ressource hors ligne indisponible. Reconnectez-vous et préparez à nouveau cette version.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  })());
});
