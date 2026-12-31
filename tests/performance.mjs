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
const server=createServer((req,res)=>{let path=new URL(req.url,'http://localhost').pathname;if(req.method==='POST')paid++;if(path.endsWith('/'))path+='index.html';const file=resolve(root,'.'+path);if(!file.startsWith(resolve(root)+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(file));});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,b=avecCompte(await chromium.launch());
const check=async(name,fn)=>{await fn();console.log('✓ '+name);};
const ready=p=>p.waitForFunction(()=>window.CBShell&&window.CBOffline?.status()?.ready===true,null,{timeout:30000});
const go=async(p,r)=>{await p.evaluate(r=>location.hash='#/'+r,r);await p.waitForFunction(r=>CBShell.route()===r,r);if(r==='practice/performance')await p.locator('.cb-perf-tabs').waitFor();};
const tab=(p,v)=>p.locator('[data-perf=view][data-view="'+v+'"]').click();
const click=(p,v)=>p.locator('[data-perf="'+v+'"]').click();
const slider=(p,id,v)=>p.locator('#'+id).evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}));},String(v));
const read=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('voile-performance')));
const errs=[];
try{
 const ctx=await b.newContext({viewport:{width:390,height:844}});
 await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 let p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(base+'/');await ready(p);
 await check('Accès Accueil/Pratique, 30 modules et 5 onglets préservés',async()=>{
  for(const r of ['practice/dossier-simuler']){await go(p,r);assert(await p.locator('a[href="#/practice/performance"]').isVisible());}
  await p.locator('a[href="#/practice/performance"]').click();await p.locator('.cb-perf-tabs').waitFor();assert.equal(await p.locator('.cb-perf-tabs button').count(),3);assert.equal(await p.evaluate(()=>CBShell.catalog.length),30);assert.equal(await p.locator('.cb-tabs a').count(),5);
 });
 await check('Laboratoire : VMG signée, projection et optimum vérifiés',async()=>{
  assert(await p.evaluate(()=>{const D=CBPerformanceData,a=D.calc(45,12,'foc','up'),b=D.calc(45,12,'foc','down'),c=D.calc(90,12,'foc','up'),m=D.best(12,'up');return Math.abs(a.vmg-a.speed*Math.cos(Math.PI/4))<1e-8&&Math.abs(a.vmg+b.vmg)<1e-8&&Math.abs(c.vmg)<1e-8&&m.vmg>=a.vmg;}));
  const before=await p.locator('#cbPerfLabResult').textContent();await slider(p,'cbPerfWind',16);await slider(p,'cbPerfAngleaInput',150);await p.selectOption('#cbPerfSaila','spi');await p.selectOption('#cbPerfTarget','down');
  const after=await p.locator('#cbPerfLabResult').textContent();assert.notEqual(before,after);assert.equal(await p.locator('#cbPerfAnglea').textContent(),'150°');assert.equal(await p.locator('#cbPerfWindValue').textContent(),'16 nd');
  assert(await p.evaluate(()=>CBPerformanceData.cases.every((_,i)=>{const a=CBPerformanceData.answers(i).map(x=>x.vmg).sort((a,b)=>b-a);return a[0]-a[1]>.0001;})));
 });
 await check('Défi : réponse et correction, progression enregistrée et XP inchangés',async()=>{
  const xp=await p.evaluate(()=>CB.stats().xp);await tab(p,'quiz');const correct=await p.evaluate(()=>CBPerformanceData.correct(0));await p.locator('[data-perf=quiz-answer][data-option="'+correct+'"]').click();
  assert(await p.locator('.perf-correct').isVisible());assert.equal((await read(p)).quiz.answers.length,1);assert.equal(await p.evaluate(()=>CB.stats().xp),xp);
  await click(p,'quiz-next');const v=await p.evaluate(()=>CBPerformanceData.correct(1));await p.locator('[data-perf=quiz-answer][data-option="'+((v+1)%4)+'"]').click();assert(await p.locator('.perf-wrong').isVisible());assert(await p.getByText('À revoir.',{exact:false}).isVisible());
 });
 await check('Relance froide hors ligne : défi repris à la troisième situation',async()=>{
  await ctx.setOffline(true);await p.close();p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(base+'/#/practice/performance');await ready(p);await p.locator('.cb-perf-tabs').waitFor();await tab(p,'quiz');
  assert(await p.getByText('Situation 3 / 8',{exact:false}).isVisible());
  for(let i=2;i<8;i++){const k=await p.evaluate(i=>CBPerformanceData.correct(i),i);await p.locator('[data-perf=quiz-answer][data-option="'+k+'"]').click();await click(p,'quiz-next');}
  const q=(await read(p)).quiz;assert.equal(q.attempts,1);assert.equal(q.best,7);assert(await p.getByText('Défi polaire terminé').isVisible());
 });
 await check('Rejeu sans perte de record ni double comptage',async()=>{
  await click(p,'quiz-reset');const q=(await read(p)).quiz;assert.equal(q.answers.length,0);assert.equal(q.attempts,1);assert.equal(q.best,7);
 });
 await check('Sprint : vecteurs cohérents, coût ludique de changement de voile',async()=>{
  assert(await p.evaluate(()=>{const D=CBPerformanceData,a=D.move(0,45,'foc'),b=D.move(0,45,'foc','spi'),c=D.move(0,-45,'foc');return Math.abs(a.north-c.north)<1e-9&&Math.abs(a.east+c.east)<1e-9&&Math.abs(b.north-.85*a.north)<1e-9&&D.trajectory([{heading:45,sail:'foc'}]).points.length===2;}));
  await tab(p,'sprint');await slider(p,'cbPerfHeading',-45);await p.selectOption('#cbPerfSprintSail','foc');await click(p,'sprint-move');
  assert.equal((await read(p)).sprint.moves[0].heading,-45);assert(await p.locator('#cbPerfTrack').isVisible());
  await slider(p,'cbPerfHeading',35);await p.selectOption('#cbPerfSprintSail','spi');assert((await p.locator('#cbPerfMovePreview').textContent()).includes('pénalité'));await click(p,'sprint-move');
 });
 await check('Sprint relancé hors ligne, huit tours et score cohérent',async()=>{
  await p.close();p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(base+'/#/practice/performance');await ready(p);await p.locator('.cb-perf-tabs').waitFor();await tab(p,'sprint');assert(await p.getByText('Tour 3 / 8').isVisible());
  for(let i=2;i<8;i++){await slider(p,'cbPerfHeading',i%2?40:-40);await p.selectOption('#cbPerfSprintSail',i%2?'foc':'spi');await click(p,'sprint-move');}
  const s=(await read(p)).sprint;assert.equal(s.moves.length,8);assert.equal(s.attempts,1);assert.equal(s.best,await p.evaluate(()=>CBPerformanceData.trajectory(JSON.parse(localStorage.getItem('voile-performance')).sprint.moves).score));assert(await p.getByText('Sprint terminé').isVisible());assert.equal(paid,0);
 });
 let backup;
 await check('Export global, validation stricte et miroir IndexedDB',async()=>{
  backup=await p.evaluate(async()=>{await CBStorage.flush();const x=CBStorage.exportData();CBStorage.validate(x);return x;});
  assert.equal(await p.evaluate(async()=>(await CBStorage.saved()).records['voile-performance']),backup.records['voile-performance']);
  assert(await p.evaluate(x=>{for(const modify of [v=>v.sprint.moves[0].heading=999,v=>v.quiz.answers=[99],v=>v.sprint.best=-1]){const b=structuredClone(x),r=JSON.parse(b.records['voile-performance']);modify(r);b.records['voile-performance']=JSON.stringify(r);try{CBStorage.validate(b);return false;}catch{}}return true;},backup));
  await click(p,'sprint-reset');assert.equal((await read(p)).sprint.moves.length,0);await p.evaluate(b=>CBStorage.restore(b),backup);await p.reload();await ready(p);await p.locator('.cb-perf-tabs').waitFor();await tab(p,'sprint');assert(await p.getByText('Sprint terminé').isVisible());
 });
 await check('Perte locale partielle : blocage des écritures et récupération',async()=>{
  await p.evaluate(async()=>{await CBStorage.flush();localStorage.removeItem('voile-performance');});await p.reload();await ready(p);await p.locator('.cb-perf-tabs').waitFor();await tab(p,'quiz');
  assert(await p.evaluate(()=>CBStorage.held()));assert(await p.locator('[data-perf=quiz-answer]').first().isDisabled());assert.equal(await p.evaluate(async()=>(await CBStorage.saved()).records['voile-performance']),backup.records['voile-performance']);
  await p.evaluate(b=>CBStorage.restore(b),backup);await p.reload();await ready(p);await p.locator('.cb-perf-tabs').waitFor();assert(!(await p.evaluate(()=>CBStorage.held())));
 });
 await ctx.setOffline(false);
 await check('Le prototype historique peut encore valider la sauvegarde Performance',async()=>{
  await p.goto(base+'/v1/');await p.waitForFunction(()=>!!window.CBPerformanceData);assert(await p.evaluate(()=>!!CBStorage.validate(CBStorage.exportData())['voile-performance']));
 });
 await ctx.close();
 for(const w of [320,390,768,1440]){
  const c=await b.newContext({viewport:{width:w,height:820}}),q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(base+'/#/practice/performance');await q.locator('.cb-perf-tabs').waitFor();
  await check('Responsive Performance '+w+'px',async()=>{for(const v of ['lab','quiz','sprint']){await tab(q,v);assert(await q.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),v);}});await c.close();
 }
 assert.deepEqual(errs,[]);assert.equal(paid,0);console.log('✓ aucune erreur JavaScript, aucun POST réseau');
}finally{await b.close();await new Promise(r=>server.close(r));}
