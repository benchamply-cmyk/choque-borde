import {avecCompte} from './compte.mjs';
// Release-gate integration: actual V0.9 files on the same origin, then RC1.
// All requests are local or intercepted; no model, no real data.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,existsSync,statSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createHandler} from '../netlify/functions/assistant.mjs';
import analyse from '../netlify/functions/analyse.mjs';
const RC=fileURLToPath(new URL('../app/',import.meta.url));
const sha='16488fd74aae7111c996b08daafe4791feb995b5';
const tmp=mkdtempSync(resolve(tmpdir(),'cb-release-'));
const check=async(name,fn)=>{await fn();console.log('✓ '+name);};
const historical='allures bases reglages vent cap manoeuvres voilure mouillage port noeuds permis culture jeux scenarios quiz regate vr armateur tempete ouvent escape securite abord photo assistant fiche livret'.split(' ');
const version=JSON.parse(readFileSync(new URL('../package.json',import.meta.url)));
const lock=JSON.parse(readFileSync(new URL('../package-lock.json',import.meta.url)));
const inventory=JSON.parse(readFileSync(RC+'offline-manifest.js','utf8').replace(/^globalThis.CB_OFFLINE=/,'').trim().replace(/;$/,''));
await check('Version RC cohérente (package, lock, affichage, manifeste)',()=>{
 assert.equal(version.version,'2.1.0');assert.equal(lock.version,version.version);assert.equal(lock.packages[''].version,version.version);
 assert.match(readFileSync(RC+'index.html','utf8'),/V2\.1\.0/);assert.match(readFileSync(RC+'core/shell.js','utf8'),/Version 2\.1\.0/);
 assert.equal(JSON.parse(readFileSync(RC+'manifest.webmanifest','utf8')).start_url,'./index.html');
});
const env=process.env.CB_PREVIEW_AI_ENABLED;delete process.env.CB_PREVIEW_AI_ENABLED;
const input={consent:true,history:false,context:{module:null,level:null,bateau:null,revision:false},messages:[{role:'user',content:'Que signifie lofer ?'}]};
const post=(path,body)=>new Request('https://x.test'+path,{method:'POST',body:JSON.stringify(body),headers:{'content-type':'application/json'}});
const preview={deploy:{context:'deploy-preview',published:false}};
try{
 await check('Recette Netlify : requêtes payantes bloquées avant quota/modèle',async()=>{
  let model=0,quota=0;const handler=createHandler({askModel:async()=>{model++;throw Error('interdit');},checkQuota:async()=>{quota++;throw Error('interdit');}});
  assert.equal((await handler(post('/api/assistant',input),preview)).status,503);
  assert.equal((await analyse(post('/api/analyse',{consent:true,bateau:'mono',image:'abcd'}),preview)).status,503);
  const urgent=await handler(post('/api/assistant',{...input,messages:[{role:'user',content:'Un homme à la mer maintenant'}]}),preview);
  assert.equal((await urgent.json()).mode,'orientation');assert.equal(model,0);assert.equal(quota,0);
 });
 await check('Photo : limite de taille du corps brut avant parsing, sans modèle',async()=>{
  const r=await analyse(post('/api/analyse',{padding:'x'.repeat(3_005_000)}),preview);assert.equal(r.status,413);
 });
}finally{if(env!==undefined)process.env.CB_PREVIEW_AI_ENABLED=env;}
let root,server,b;
try{
 const tar=execFileSync('git',['archive',sha,'app'],{maxBuffer:20*1024*1024});
 execFileSync('tar',['-xf','-','-C',tmp],{input:tar});
 const old=resolve(tmp,'app');root=old;
 const oldHtml=readFileSync(resolve(old,'index.html'),'utf8');
 await check('Inventaire de la V0.9 réelle : 27 modules exacts',()=>{
  const ids=[...oldHtml.matchAll(/<section\b[^>]*id="([^"]+)"/g)].map(m=>m[1]).filter(x=>x!=='accueil');
  assert.deepEqual(ids.sort(),[...historical].sort());
 });
 const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain'};
 let paid=0;
 server=createServer((req,res)=>{
  let p=new URL(req.url,'http://localhost').pathname;
  if(p.startsWith('/api/')){if(req.method==='POST')paid++;res.writeHead(503,{'Content-Type':'application/json'});res.end('{"error":"recette locale"}');return;}
  if(p.endsWith('/'))p+='index.html';
  const file=resolve(root,'.'+p);
  if(!file.startsWith(resolve(root)+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(file));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 b=avecCompte(await chromium.launch());
 const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 let p=await ctx.newPage();const errors=[];const track=p=>p.on('pageerror',e=>errors.push(e.message));track(p);
 await p.goto(base+'/index.html');await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await check('V0.9 originale exécutée : données générées par les vraies interactions',async()=>{
  await p.click('.seg button[data-t=cata]');await p.locator('#kDone').check();await p.locator('#qO button').first().click();
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('voile-type'))),'cata');
  assert(await p.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('voile-noeuds'))).some(Boolean)));
  assert(await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('voile-lt'))).length>0));
  assert(await p.evaluate(async()=>(await caches.keys()).includes('choque-borde-v0.9')));
 });
 // Add artificial pending data in the historical schema, never an actual user's records.
 const before=await p.evaluate(async()=>{
  localStorage.setItem('voile-chat',JSON.stringify([{role:'user',content:'Question historique test'},{role:'assistant',content:'Réponse historique test'}]));
  localStorage.setItem('voile-phPend',JSON.stringify('data:image/jpeg;base64,AAAA'));
  localStorage.setItem('unrelated','conservé');
  const c=await caches.open('foreign-release-test');await c.put('/foreign',new Response('keep'));
  return Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('voile-')).map(k=>[k,localStorage.getItem(k)]));
 });
 await check('Mise à jour worker réelle V0.9 → RC : attente et cache historique intact',async()=>{
  root=RC;
  await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});
  await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting,null,{timeout:30000});
  assert(await p.evaluate(async()=>(await caches.keys()).includes('choque-borde-v0.9')));
  await p.close();await new Promise(r=>setTimeout(r,2000));p=await ctx.newPage();track(p);
  await p.goto(base+'/index.html');
  try{await p.waitForFunction(()=>window.CBShell&&window.CBOffline?.status()?.ready===true,null,{timeout:15000});}catch(e){console.error('Diagnostic activation',await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return {shell:!!window.CBShell, cache:window.CBOffline?.status(),active:r?.active?.state,waiting:r?.waiting?.state,controller:navigator.serviceWorker.controller?.state,keys:await caches.keys()};}),errors);throw e;}
  const cache=await p.evaluate(()=>CBOffline.status());assert.equal(cache.release,inventory.release);
  assert(await p.evaluate(async()=>!(await caches.keys()).includes('choque-borde-v0.9')&&(await caches.keys()).includes('foreign-release-test')));
 });
 await check('Migration réelle : sauvegarde initiale et clés historiques conservées',async()=>{
  const initial=await p.evaluate(async()=>{await CBStorage.ready;return CBStorage.saved('legacy-initial');});
  for(const [k,v] of Object.entries(before))assert.equal(initial.records[k],v,k);
  assert.equal(await p.evaluate(()=>localStorage.getItem('unrelated')),'conservé');
  assert.equal(await p.evaluate(()=>document.documentElement.dataset.boat),'cata');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('voile-noeuds'))[0]),true);
  assert.equal(paid,0);
 });
 await check('V1 : les 27 modules historiques + 3 nouveaux sont uniques et actifs',async()=>{
  const catalog=await p.evaluate(()=>CBShell.catalog.map(({id,group})=>({id,group})));
  assert.deepEqual(catalog.map(x=>x.id).sort(),[...historical,'meteo','traversee','bateau'].sort());
  for(const {id,group} of catalog){
   await p.evaluate(x=>location.hash='#/'+x.group+'/'+x.id,{id,group});
   await p.waitForFunction(id=>CBShell.active()===id,id);
   assert(await p.locator('#'+id).isVisible(),id);assert.equal(await p.locator('section[id]:visible').count(),1,id);
  }
  assert.equal(paid,0);
 });
 await check('Export / restauration globale de l’état réellement migré, sans perte',async()=>{
  const snapshot=await p.evaluate(async()=>{await CBStorage.ready;await CBStorage.flush();const b=CBStorage.exportData();CBStorage.validate(b);return b;});
  await p.evaluate(async x=>CBStorage.restore(x),snapshot);
  const after=await p.evaluate(()=>CBStorage.exportData());
  assert.deepEqual(after.records,snapshot.records);assert.equal(await p.evaluate(()=>localStorage.getItem('unrelated')),'conservé');
 });
 await check('Relance froide et navigation cumulée hors ligne : 30 modules, aucun envoi IA',async()=>{
  await ctx.setOffline(true);await p.close();p=await ctx.newPage();track(p);
  await p.goto(base+'/');await p.waitForFunction(()=>window.CBOffline?.status()?.ready===true,null,{timeout:30000});
  const catalog=await p.evaluate(()=>CBShell.catalog.map(({id,group})=>({id,group})));
  for(const item of catalog){await p.evaluate(x=>location.hash='#/'+x.group+'/'+x.id,item);await p.waitForFunction(x=>CBShell.active()===x,item.id);assert(await p.locator('#'+item.id).isVisible(),item.id);}
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('voile-type'))),'cata');
  await ctx.setOffline(false);await p.waitForTimeout(300);assert.equal(paid,0);
 });
 await check('Aucune erreur JavaScript sur le parcours V0.9 → RC',()=>assert.deepEqual(errors,[]));
 await ctx.close();
 await check('Mise à jour V1.2 → V2.0 : progression et cache conservés',async()=>{
  const deployed='391ee9ad0fe20e42c28cea5d258299bdee39d060';
  const dir=resolve(tmp,'v1');execFileSync('mkdir',['-p',dir]);execFileSync('tar',['-xf','-','-C',dir],{input:execFileSync('git',['archive',deployed,'app'],{maxBuffer:20*1024*1024})});
  root=resolve(dir,'app');const c=await b.newContext({viewport:{width:390,height:844}});let page=await c.newPage();
  try{
   await page.goto(base+'/');await page.waitForFunction(()=>window.CBOffline?.status()?.ready===true,null,{timeout:30000});
   const previous=await page.evaluate(async()=>{await CBStorage.ready;CBStorage.writeRaw('voile-best','73');CBStorage.writeRaw('voile-type','"cata"');const academy=CBAcademyData.empty();academy.skills.amures=2;CBStorage.writeRaw('voile-academy',JSON.stringify(academy));const v=CBVoyageData.empty();v.passages.push({id:'migration',name:'Carnet V1.2',from:'',to:'',start:'2026-12-17',days:10,minutes:20,level:'debutant',goals:['bases'],status:'active',closed:null,boat:null,done:{},entries:[{id:'a',at:'2026-12-17T10:00',zone:'UTC',lat:null,lon:null,pressure:null,course:null,wind:null,weather:'',sea:'',sails:'',manoeuvre:'',notes:'Historique',photo:null,kind:'faune',distance:12.5,highlight:true}],watches:[]});v.selected='migration';CBVoyageData.validate(v);CBStorage.writeRaw('voile-voyages',JSON.stringify(v));await CBStorage.flush();return CBOffline.status().release;});
   assert.notEqual(previous,inventory.release);
   root=RC;
   await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});
   await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting,null,{timeout:30000});
   await page.close();await new Promise(r=>setTimeout(r,2000));page=await c.newPage();
   await page.goto(base+'/');await page.waitForFunction(()=>window.CBOffline?.status()?.ready===true,null,{timeout:30000});
   const result=await page.evaluate(async()=>{await CBStorage.ready;await CBStorage.flush();return {cache:CBOffline.status().release,held:CBStorage.held(),local:CBStorage.snapshot(),saved:(await CBStorage.saved()).records};});
   assert.equal(result.cache,inventory.release);assert.equal(result.held,false);assert.equal(result.local['voile-best'],'73');assert.equal(result.saved['voile-best'],'73');assert.equal(result.local['voile-type'],'"cata"');assert.equal(JSON.parse(result.local['voile-academy']).skills.amures,2);assert.equal(JSON.parse(result.local['voile-voyages']).passages[0].entries[0].notes,'Historique');assert.equal(result.saved['voile-voyages'],result.local['voile-voyages']);assert.equal(JSON.parse(result.local['voile-voyages']).passages[0].entries[0].distance,12.5);
   await c.setOffline(true);await page.close();page=await c.newPage();await page.goto(base+'/#/learn/meteo');await page.waitForFunction(()=>window.CBShell?.active()==='meteo');assert(await page.locator('#meteo').isVisible());assert.equal(paid,0);
  }finally{await c.close();}
 });
}finally{if(b)await b.close();if(server)await new Promise(r=>server.close(r));rmSync(tmp,{recursive:true,force:true});}

