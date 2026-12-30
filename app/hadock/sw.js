// Narrow, separate offline shell: no API, account or user data ever cached.
const CACHE='hadock-shell-faa08a2106da';
const files=['./index.html','./style.css','./main.js','./state.js','./manifest.webmanifest','../modules/coach-data.js','../modules/savoir-data.js'];
const urls=files.map(p=>new URL(p,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{for(const u of urls){const res=await fetch(u,{cache:'reload'});if(!res.ok||res.redirected)throw Error('Ressource indisponible');await c.put(u,res);}})));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('hadock-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;const exact=urls.includes(u.href),nav=e.request.mode==='navigate'&&u.pathname.startsWith(new URL(self.registration.scope).pathname);if(!exact&&!nav)return; e.respondWith((async()=>{const c=await caches.open(CACHE),key=nav?urls[0]:u.href;return await c.match(key)||fetch(e.request);})());});
