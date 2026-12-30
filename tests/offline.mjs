import {avecCompte} from './compte.mjs';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../app/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain'};
const inventory=JSON.parse(readFileSync(root+'offline-manifest.js','utf8').replace(/^globalThis.CB_OFFLINE=/,'').trim().replace(/;$/,''));
let corruptInstall=false,failedAssets=0,apiRequests=0,networkRequests=[];
// Version suivante simulée : seul un fichier et son empreinte changent.
let suivante=false;
const accueil2=Buffer.from(readFileSync(root+'index.html','utf8').replace('<html','<html data-version="2"'));
const manifeste2='globalThis.CB_OFFLINE='+JSON.stringify({...inventory,release:'b'.repeat(24),assets:inventory.assets.map(a=>a.path==='index.html'?{...a,bytes:accueil2.length,sha256:createHash('sha256').update(accueil2).digest('hex')}:a)})+';\n';
const server=createServer((req,res)=>{
  let path=new URL(req.url,'http://localhost').pathname;
  networkRequests.push(path);
  if(path.startsWith('/api/')){apiRequests++;res.writeHead(503,{'Content-Type':'application/json'});res.end('{"error":"offline test"}');return;}
  if(path.endsWith('/'))path+='index.html';
  if(suivante&&(path==='/index.html'||path==='/offline-manifest.js')){res.writeHead(200,{'Content-Type':types[extname(path)],'Cache-Control':'no-store'});res.end(path==='/index.html'?accueil2:manifeste2);return;}
  const file=resolve(root,'.'+path);
  if(!file.startsWith(resolve(root)+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return;}
  if(corruptInstall&&path==='/fonts/Barlow-Regular.ttf'){if(req.headers['sec-fetch-dest']==='empty')failedAssets++;res.writeHead(500);res.end('bad');return;}
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  res.end(readFileSync(file));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const b=avecCompte(await chromium.launch());
const check=(name,fn)=>Promise.resolve().then(fn).then(()=>console.log('✓ '+name));
const fixture={'voile-type':JSON.stringify('cata'),'voile-prog':JSON.stringify({xp:123,b:{assidu:true},st:{}}),'voile-permis':JSON.stringify({lt:{},th:{},ex:[{n:40,ok:37}],ca:{ok:1,n:1},f:{}}),'voile-regate':JSON.stringify({nom:'Test',best:{},hist:[],riv:{},vit:5})};
const waitReady=p=>p.waitForFunction(()=>window.CBOffline?.status()?.ready===true,{},{timeout:30000});
const status=p=>p.evaluate(()=>CBOffline.check());
const get=p=>p.evaluate(async()=>{await CBStorage.ready;await CBStorage.flush();return CBStorage.saved();});
try{
  await check('Inventaire complet : fichiers, tailles, SHA-256, 27 modules historiques',()=>{
    for(const a of inventory.assets){const buf=readFileSync(resolve(root,a.path));assert.equal(buf.length,a.bytes);assert.equal(createHash('sha256').update(buf).digest('hex'),a.sha256);}
    const html=readFileSync(root+'index.html','utf8');
    assert.equal([...html.matchAll(/<section\b[^>]*id="([^"]+)"/g)].length,31);
    assert(!html.includes('fonts.googleapis.com'));
    for(const a of ['index.html','v1/index.html','v1/identity.html','fonts/fonts.css','core/storage.js','core/offline.js'])assert(inventory.assets.some(x=>x.path===a));
  });
  const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});
  const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
  // Seed legacy before the application starts, not on every reload.
  await p.goto(base+'/manifest.webmanifest');
  await p.evaluate(async()=>{const c=await caches.open('foreign-test');await c.put('/foreign',new Response('keep'));});
  await p.evaluate(f=>{for(const [k,v] of Object.entries(f))localStorage.setItem(k,v);localStorage.setItem('unrelated','untouched');},fixture);
  await p.goto(base+'/index.html');await waitReady(p);
  await check('Précache vérifiée et contrôleur actif',async()=>{const s=await status(p);assert.equal(s.ready,true);assert.equal(s.total,inventory.assets.length+1);assert.equal(s.release,inventory.release);});
  await check('Migration V0.9 : sauvegarde initiale et miroir IndexedDB',async()=>{
    const initial=await p.evaluate(()=>CBStorage.saved('legacy-initial'));
    for(const [k,v] of Object.entries(fixture))assert.equal(initial.records[k],v);
    const current=await get(p);assert.equal(JSON.parse(current.records['voile-prog']).xp,123);
    assert.equal(await p.evaluate(()=>localStorage.getItem('unrelated')),'untouched');
    assert.equal(await p.evaluate(()=>localStorage.getItem('voile-type')),fixture['voile-type']);
  });
  await check('Écriture historique synchronisée vers IndexedDB',async()=>{
    await p.evaluate(()=>{CBStorage.writeRaw('voile-best','17');});
    assert.equal((await get(p)).records['voile-best'],'17');
  });
  await check('Export / restauration / rollback préalable / import invalide',async()=>{
    const before=await p.evaluate(()=>CBStorage.exportData());
    const next=structuredClone(before);next.records['voile-best']='24';
    await p.evaluate(async x=>CBStorage.restore(x),next);
    assert.equal(await p.evaluate(()=>localStorage.getItem('voile-best')),'24');
    assert.equal((await p.evaluate(()=>CBStorage.saved('pre-restore'))).records['voile-best'],'17');
    assert.deepEqual((await get(p)).records,next.records);
    await assert.rejects(p.evaluate(async x=>CBStorage.restore(x),{...next,schema:99}));
    await assert.rejects(p.evaluate(async x=>CBStorage.restore(x),{...next,records:{...next.records,'unrelated':'1'}}));
    await assert.rejects(p.evaluate(async x=>CBStorage.restore(x),{...next,records:{...next.records,'voile-prog':'[]'}}));
    assert.equal(await p.evaluate(()=>localStorage.getItem('voile-best')),'24');
    assert.equal(await p.evaluate(()=>localStorage.getItem('unrelated')),'untouched');
    await p.evaluate(async x=>CBStorage.restore(x),before);
    assert.equal(await p.evaluate(()=>localStorage.getItem('voile-best')),'17');
  });
  await check('Rollback réel après erreur d’écriture locale simulée',async()=>{
    const result=await p.evaluate(async()=>{
      await CBStorage.ready;await CBStorage.flush();
      const before=CBStorage.exportData(),next=structuredClone(before);next.records['voile-best']='111';
      const original=Storage.prototype.setItem;let triggered=false,failed=false;
      Storage.prototype.setItem=function(k,v){
        if(!triggered&&k==='voile-best'&&v==='111'){triggered=true;throw new DOMException('Quota simulé','QuotaExceededError');}
        return original.call(this,k,v);
      };
      try{await CBStorage.restore(next);}catch{failed=true;}finally{Storage.prototype.setItem=original;}
      return {triggered,failed,before:before.records,after:CBStorage.snapshot(),saved:(await CBStorage.saved('pre-restore')).records,foreign:localStorage.getItem('unrelated')};
    });
    assert(result.triggered&&result.failed);assert.deepEqual(result.after,result.before);assert.deepEqual(result.saved,result.before);assert.equal(result.foreign,'untouched');
  });
  await check('Migration idempotente après rechargement',async()=>{
    await p.reload();await waitReady(p);const initial=await p.evaluate(()=>CBStorage.saved('legacy-initial'));
    for(const [k,v] of Object.entries(fixture))assert.equal(initial.records[k],v);
  });
  await check('Cache étranger intact',async()=>{assert(await p.evaluate(async()=>(await caches.keys()).includes('foreign-test')));});
  await check('Corruption et manque signalés',async()=>{
    await p.evaluate(async release=>{const c=await caches.open('cb-offline-'+release);await c.delete('/fonts/Barlow-Regular.ttf');await c.put('/fonts/Barlow-Medium.ttf',new Response('bad'));},inventory.release);
    const s=await status(p);assert.equal(s.ready,false);assert(s.missing.includes('fonts/Barlow-Regular.ttf'));assert(s.corrupt.includes('fonts/Barlow-Medium.ttf'));
    const repaired=await p.evaluate(()=>CBOffline.check(true));assert.equal(repaired.ready,true);
    assert.equal((await status(p)).ready,true);
  });
  await check('API non mise en cache',async()=>{
    const n=apiRequests;const result=await p.evaluate(async()=>{const r=await fetch('/api/conso');return r.status;});assert.equal(result,503);assert(apiRequests>n);
    assert.equal(await p.evaluate(async()=>!!await caches.match('/api/conso')),false);
  });
  await check('Relance froide hors ligne : 27 modules et polices locales',async()=>{
    await ctx.setOffline(true);await p.close();const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(base+'/');await waitReady(q);
    assert.equal(await q.locator('section[id]').count(),31);
    await q.evaluate(()=>document.fonts.ready);
    assert(await q.evaluate(()=>document.fonts.check('400 16px Barlow')));
    assert.equal(await q.evaluate(()=>localStorage.getItem('voile-best')),'17');
    for(const id of ['permis','regate','vr','armateur','tempete','abord','culture','escape','ouvent']){await q.evaluate(id=>{location.hash=id;},id);assert.equal(await q.locator('#'+id).count(),1);}
    await q.goto(base+'/v1/');await waitReady(q);assert.match(await q.title(),/Prototype/);
    await q.goto(base+'/v1/identity.html');assert.match(await q.title(),/Identité/);
    await q.goto(base+'/index.html');await waitReady(q);
    assert.equal(await q.evaluate(async()=>{try{await fetch('/api/conso');return true}catch{return false}}),false);
    await q.close();assert.deepEqual(errs,[]);
  });
  await ctx.close();
  await check('Récupération non destructive après perte localStorage',async()=>{
    const recovery=await b.newContext(),q=await recovery.newPage();
    await q.goto(base+'/index.html');await waitReady(q);
    await q.evaluate(async()=>{await CBStorage.ready;CBStorage.writeRaw('voile-best','31');await CBStorage.flush();});
    // Seed a genuine persisted IndexedDB snapshot, then simulate loss of the local keys only.
    await q.evaluate(()=>{for(const k of Object.keys(CBStorage.snapshot()))localStorage.removeItem(k);});
    await q.reload();await q.evaluate(()=>CBStorage.ready);
    assert(await q.evaluate(()=>CBStorage.held()));
    // New default writes after recovery must not overwrite the old snapshot, even after another launch.
    await q.evaluate(async()=>{CBStorage.writeRaw('voile-best','1');await CBStorage.flush();});
    await q.reload();await q.evaluate(()=>CBStorage.ready);
    assert(await q.evaluate(()=>CBStorage.held()));
    const saved=await q.evaluate(()=>CBStorage.saved());
    assert.equal(saved.records['voile-best'],'31');
    await q.evaluate(x=>CBStorage.restore(x),saved);
    assert.equal(await q.evaluate(()=>localStorage.getItem('voile-best')),'31');
    await q.reload();await q.evaluate(()=>CBStorage.ready);assert.equal(await q.evaluate(()=>CBStorage.held()),false);
    await recovery.close();
  });
  await check('Perte partielle : ancien miroir préservé sur deux relances',async()=>{
    const recovery=await b.newContext(),q=await recovery.newPage();
    await q.goto(base+'/index.html');await waitReady(q);
    await q.evaluate(async()=>{await CBStorage.ready;CBStorage.writeRaw('voile-best','31');CBStorage.writeRaw('voile-type','"cata"');await CBStorage.flush();localStorage.removeItem('voile-best');});
    await q.reload();await q.evaluate(()=>CBStorage.ready);
    assert(await q.evaluate(()=>CBStorage.held()));assert(await q.locator('#cb-recovery-alert').isVisible());
    await q.evaluate(async()=>{CBStorage.writeRaw('voile-best','1');await CBStorage.flush();});
    await q.reload();await q.evaluate(()=>CBStorage.ready);
    const saved=await q.evaluate(()=>CBStorage.saved());
    assert.equal(saved.records['voile-best'],'31');assert.equal(saved.records['voile-type'],'"cata"');
    await q.evaluate(x=>CBStorage.restore(x),saved);
    await q.reload();await q.evaluate(()=>CBStorage.ready);assert.equal(await q.evaluate(()=>CBStorage.held()),false);
    assert.equal(await q.evaluate(()=>localStorage.getItem('voile-best')),'31');
    await recovery.close();
  });
  await check('Restauration interrompue : marqueur durable et miroir préservé',async()=>{
    const recovery=await b.newContext(),q=await recovery.newPage();
    await q.goto(base+'/index.html');await waitReady(q);
    await q.evaluate(async()=>{await CBStorage.ready;CBStorage.writeRaw('voile-best','42');await CBStorage.flush();
      await new Promise((ok,ko)=>{const r=indexedDB.open('choque-borde-storage',1);r.onsuccess=()=>{const db=r.result,tx=db.transaction('snapshots','readwrite');tx.objectStore('snapshots').put(true,'restore-pending');tx.oncomplete=()=>{db.close();ok();};tx.onerror=ko;};r.onerror=ko;});
      localStorage.setItem('voile-best','2');
    });
    await q.reload();await q.evaluate(()=>CBStorage.ready);assert(await q.evaluate(()=>CBStorage.held()));
    const saved=await q.evaluate(()=>CBStorage.saved());assert.equal(saved.records['voile-best'],'42');
    await q.evaluate(x=>CBStorage.restore(x),saved);await q.reload();await q.evaluate(()=>CBStorage.ready);assert.equal(await q.evaluate(()=>CBStorage.held()),false);
    await recovery.close();
  });
  await check('Asset corrompu : ne sert pas le contenu altéré, répare en ligne',async()=>{
    const fresh=await b.newContext(),q=await fresh.newPage();await q.goto(base+'/index.html');await waitReady(q);
    await q.evaluate(async release=>{const c=await caches.open('cb-offline-'+release);await c.put('/fonts/Barlow-Regular.ttf',new Response('bad'));},inventory.release);
    const result=await q.evaluate(async()=>{const r=await fetch('/fonts/Barlow-Regular.ttf');return {status:r.status,size:(await r.arrayBuffer()).byteLength};});
    assert.equal(result.status,200);assert.equal(result.size,inventory.assets.find(a=>a.path==='fonts/Barlow-Regular.ttf').bytes);
    assert.equal((await status(q)).ready,true);await fresh.close();
  });
  await check('Installation échouée : asset HTTP 500, jamais prêt',async()=>{
    corruptInstall=true;const bad=await b.newContext(),q=await bad.newPage();
    await q.goto(base+'/manifest.webmanifest');
    await q.evaluate(async()=>{const c=await caches.open('choque-borde-v0.9-test');await c.put('/legacy',new Response('legacy preserved'));});
    const n=failedAssets;await q.goto(base+'/index.html');
    for(let i=0;i<100&&failedAssets===n;i++)await new Promise(r=>setTimeout(r,100));
    assert(failedAssets>n,'Le worker doit avoir tenté de charger la police en erreur');
    let cleaned=false;
    for(let i=0;i<100&&!cleaned;i++){
      cleaned=await q.evaluate(async release=>{const r=await navigator.serviceWorker.getRegistration();return (!r||(!r.active&&!r.installing&&!r.waiting))&&!(await caches.keys()).includes('cb-offline-'+release);},inventory.release);
      if(!cleaned)await new Promise(r=>setTimeout(r,100));
    }
    assert(cleaned,'Installation échouée : cache partiel supprimé');
    assert.equal(await q.evaluate(()=>!!navigator.serviceWorker.controller),false);
    assert.equal(await q.evaluate(async release=>(await caches.keys()).includes('cb-offline-'+release),inventory.release),false);
    assert(await q.evaluate(async()=>!!await (await caches.open('choque-borde-v0.9-test')).match('/legacy')));
    await bad.close();corruptInstall=false;
  });
  await check('Mise à jour : proposée, appliquée à tous les onglets, automatique au lancement, données gardées',async()=>{
    const v2=p=>p.waitForFunction(()=>document.documentElement.dataset.version==='2'&&window.CBOffline?.status()?.ready===true,{},{timeout:30000});
    for(const cas of ['bouton','lancement']){
      suivante=false;const c=await b.newContext({viewport:{width:390,height:844}}),q=await c.newPage();
      await q.goto(base+'/index.html#/home');await waitReady(q);await q.evaluate(()=>{window.premier=1;CBStorage.writeRaw('voile-type','"cata"');});
      assert.equal(await q.evaluate(()=>document.documentElement.dataset.version),undefined,'premier cache : pas de rechargement');
      const r=cas==='bouton'?await c.newPage():null;if(r){await r.goto(base+'/index.html#/learn');await waitReady(r);}
      suivante=true;await q.evaluate(async()=>{await (await navigator.serviceWorker.getRegistration()).update();});
      await q.waitForSelector('#cb-update-banner');assert.equal(await q.evaluate(()=>document.documentElement.dataset.version),undefined);
      if(r){await q.reload();await q.waitForSelector('#cb-update-banner');await q.click('#cb-update-banner button');await v2(r);assert.equal(await r.evaluate(()=>CBShell.route()),'learn');}
      else await q.reload();
      await v2(q);assert.equal(await q.locator('#cb-update-banner').count(),0);assert.equal(await q.evaluate(()=>localStorage.getItem('voile-type')),'"cata"');
      await c.close();
    }
    suivante=false;
  });
  console.log('CB-01 : tests Chromium terminés');
}finally{await b.close();await new Promise(r=>server.close(r));}
