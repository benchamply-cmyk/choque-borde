import {avecCompte} from './compte.mjs';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../app/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain'};
let paid=0;
const server=createServer((req,res)=>{
 let path=new URL(req.url,'http://localhost').pathname;
 if(req.method==='POST')paid++;
 if(path.endsWith('/'))path+='index.html';
 const file=resolve(root,'.'+path);
 if(!file.startsWith(resolve(root)+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(file));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,b=avecCompte(await chromium.launch());
const check=async(name,fn)=>{await fn();console.log('✓ '+name);};
const ready=p=>p.waitForFunction(()=>window.CBShell&&window.CBOffline?.status()?.ready===true,null,{timeout:30000});
const go=async(p,route)=>{await p.evaluate(r=>location.hash='#/'+r,route);await p.waitForFunction(r=>CBShell.route()===r,route);if(route==='learn/academy')await p.locator('#cb-ac-filter').waitFor();};
const errs=[];
try{
 const ctx=await b.newContext({viewport:{width:390,height:844}});
 await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 let p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(base+'/');await ready(p);
 await check('Mes révisions depuis Accueil et Cours, une seule fois, 30 modules et cinq onglets conservés',async()=>{
  for(const route of ['practice/dossier-reviser']){await go(p,route);assert(await p.locator('a[href="#/learn/academy"]').isVisible());}
  await p.locator('a[href="#/learn/academy"]').click();await p.locator('#cb-ac-filter').waitFor();
  assert.equal(await p.evaluate(()=>CBShell.catalog.length),30);assert.equal(await p.locator('.cb-tabs a').count(),5);
  assert.equal(await p.locator('.cb-ac-track').count(),5);
  assert.equal(await p.locator('[data-skill]').count(),15);assert.equal(await p.evaluate(()=>CBAcademyData.cards.length),36);
  assert(await p.evaluate(()=>CBAcademyData.cards.every(c=>CBShell.catalog.some(m=>m.id===c.module))));
  assert(await p.evaluate(()=>CBAcademyData.tracks.every(t=>t.modules.every(id=>CBShell.catalog.some(m=>m.id===id)))));
 });
 await check('Auto-évaluation explicite et séparée des XP',async()=>{
  const xp=await p.evaluate(()=>CB.stats().xp);await p.locator('.cb-ac-track summary').first().click();await p.locator('[data-skill="amures"]').selectOption('2');
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('voile-academy')).skills.amures),2);
  assert.equal(await p.evaluate(()=>CB.stats().xp),xp);
  assert.equal(await p.locator('[data-skill="amures"]').inputValue(),'2');
 });
 await check('Cartes filtrées : réponse cachée, révélation et évaluation',async()=>{
  await p.selectOption('#cb-ac-filter','fondamentaux');await p.click('[data-ac=start]');await p.locator('[data-ac=reveal]').waitFor();
  assert.equal(await p.locator('.cb-ac-answer').count(),0);
  assert.equal(await p.locator('[data-ac=good]').count(),0);await p.click('[data-ac=reveal]');assert(await p.locator('.cb-ac-answer').isVisible());
  await p.click('[data-ac=good]');await p.click('[data-ac=reveal]');await p.click('[data-ac=hard]');await p.click('[data-ac=reveal]');await p.click('[data-ac=again]');
  const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('voile-academy')));
  assert.equal(state.reviews.amure.stage,1);assert.equal(state.reviews.lofer.stage,1);assert.equal(state.reviews.abattre.stage,0);
  assert.equal(state.reviews.abattre.last,state.reviews.abattre.due);assert.equal(state.reviews.amure.due-state.reviews.amure.last,86400000);
  await p.click('[data-ac=finish]');
 });
 await check('Algorithme espacé : 1, 3, 7, 14, 30 jours et priorité aux cartes dues',async()=>{
  assert(await p.evaluate(()=>{const D=CBAcademyData,t=1000;let r;for(const interval of [1,3,7,14,30,30]){r=D.grade(r,'good',t);if(r.due-t!==interval*86400000)return false;}r=D.grade(r,'again',t);return r.due===t&&r.stage===0;}));
  assert.equal(await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('voile-academy'));return CBAcademyData.due(s,Date.now(),'fondamentaux')[0].id;}),'abattre');
 });
 await check('Série libre et bilan complet',async()=>{
  await p.selectOption('#cb-ac-filter','securite');await p.click('[data-ac=free]');
  let n=0;while(await p.locator('[data-ac=reveal]').count()){await p.click('[data-ac=reveal]');await p.click('[data-ac=good]');n++;}
  assert.equal(n,5);assert(await p.getByText('Série terminée').isVisible());await p.click('[data-ac=finish]');
 });
 let snapshot;
 await check('Export global et validation stricte Academy',async()=>{
  snapshot=await p.evaluate(async()=>{await CBStorage.flush();const b=CBStorage.exportData();CBStorage.validate(b);return b;});
  assert(snapshot.records['voile-academy']);
  assert(await p.evaluate(s=>{const b=structuredClone(s),state=JSON.parse(b.records['voile-academy']);state.skills.mystere=3;b.records['voile-academy']=JSON.stringify(state);try{CBStorage.validate(b);return false;}catch{return true;}},snapshot));
  assert(await p.evaluate(s=>{const b=structuredClone(s),state=JSON.parse(b.records['voile-academy']);state.reviews.amure.due=-1;b.records['voile-academy']=JSON.stringify(state);try{CBStorage.validate(b);return false;}catch{return true;}},snapshot));
  const saved=await p.evaluate(async()=>{await CBStorage.flush();return (await CBStorage.saved()).records['voile-academy'];});
  assert.equal(saved,snapshot.records['voile-academy']);
 });
 await check('Relance froide hors ligne et progression conservée',async()=>{
  await ctx.setOffline(true);await p.close();p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(base+'/#/learn/academy');await ready(p);await p.locator('#cb-ac-filter').waitFor();
  assert.equal(await p.evaluate(()=>localStorage.getItem('voile-academy')),snapshot.records['voile-academy']);
  await p.selectOption('#cb-ac-filter','fondamentaux');await p.click('[data-ac=start]');await p.click('[data-ac=reveal]');await p.click('[data-ac=good]');await p.click('[data-ac=finish]');assert.equal(paid,0);
 });
 await check('Restauration globale : compétences et révisions restaurées',async()=>{
  await p.evaluate(s=>CBStorage.restore(s),snapshot);
  await p.reload();await ready(p);await p.locator('#cb-ac-filter').waitFor();
  assert.equal(await p.evaluate(()=>localStorage.getItem('voile-academy')),snapshot.records['voile-academy']);
  await ctx.setOffline(false);
 });
 await check('Perte locale partielle : Academy bloquée, copie IndexedDB intacte',async()=>{
  await p.evaluate(async()=>{await CBStorage.flush();localStorage.removeItem('voile-academy');});
  await p.reload();await ready(p);await p.locator('#cb-ac-filter').waitFor();
  assert(await p.evaluate(()=>CBStorage.held()));assert(await p.locator('[data-ac=start]').isDisabled());assert(await p.locator('[data-skill="amures"]').isDisabled());
  assert.equal(await p.evaluate(async()=>(await CBStorage.saved()).records['voile-academy']),snapshot.records['voile-academy']);
  await p.evaluate(s=>CBStorage.restore(s),snapshot);await p.reload();await ready(p);await p.locator('#cb-ac-filter').waitFor();assert(!await p.evaluate(()=>CBStorage.held()));
 });
 await ctx.close();
 for(const w of [320,390,768,1440]){
  const c=await b.newContext({viewport:{width:w,height:820}}),q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(base+'/#/learn/academy');await q.locator('#cb-ac-filter').waitFor();
  await check('Responsive Academy '+w+'px',async()=>{
   await q.locator('.cb-ac-track summary').first().click();
   assert(await q.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
   await q.click('[data-ac=start]');await q.click('[data-ac=reveal]');
   assert(await q.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
  });await c.close();
 }
 assert.deepEqual(errs,[]);assert.equal(paid,0);console.log('✓ aucune erreur JavaScript, aucun POST réseau');
}finally{await b.close();await new Promise(r=>server.close(r));}
