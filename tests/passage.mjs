import {avecCompte} from './compte.mjs';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../app/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain'};
let hits=[];
const server=createServer((req,res)=>{
 let path=new URL(req.url,'http://localhost').pathname;hits.push(path);if(path.endsWith('/'))path+='index.html';
 const file=resolve(root,'.'+path);
 if(!file.startsWith(resolve(root)+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(file));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,b=avecCompte(await chromium.launch());
const check=async(name,fn)=>{await fn();console.log('✓ '+name);};
const go=async(p,r)=>{await p.evaluate(r=>{location.hash='#/'+r;},r);await p.waitForFunction(r=>window.CBShell?.route()===r,r);};
const ready=p=>p.waitForFunction(()=>window.CBShell&&window.CBOffline?.status()?.ready===true,{},{timeout:30000});
const sel=p=>p.evaluate(()=>{const s=CBVoyage.snapshot();return s.passages.find(x=>x.id===s.selected);});
const fill=async(p,form,values)=>{for(const [k,v] of Object.entries(values))await p.locator('#'+form+' [name="'+k+'"]').fill(String(v));};
const act=(p,a)=>p.locator('[data-v-act="'+a+'"]').click();
const submit=(p,f)=>p.locator('#'+f+' [type=submit]').click();
const errs=[];
try{
 const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
 await p.goto(base+'/manifest.webmanifest');await p.evaluate(()=>{localStorage.setItem('voile-type','"cata"');localStorage.setItem('voile-best','7');localStorage.setItem('unrelated','keep');});
 await p.goto(base+'/');await ready(p);
 await check('30 modules et absence du widget sans traversée',async()=>{
   assert.equal(await p.evaluate(()=>CBShell.catalog.length),30);assert.equal(await p.locator('#cb-page [data-voyage-active] a[href="#/aboard/traversee"]').count(),0);
 });
 await check('Profil : reprise mono/cata historique, champs déclaratifs et cohérence modules',async()=>{
   await go(p,'profile/bateau');assert.equal(await p.locator('#cbBoatForm [name=type]').inputValue(),'cata');
   await fill(p,'cbBoatForm',{name:'Étoile test',model:'Modèle fictif',length:'12.5',beam:'6.5',draft:'1.2',rig:'Sloop',engine:'2 moteurs',sails:'GV et génois',anchor:'Ancre déclarée',equipment:'VHF'});
   await submit(p,'cbBoatForm');assert((await p.locator('#cbBoatStatus').textContent()).includes('enregistré'));
   await p.locator('#cbBoatForm [name=type]').selectOption('mono');await submit(p,'cbBoatForm');assert.equal(await p.locator('html').getAttribute('data-boat'),'mono');
   await go(p,'profile/settings');await p.click('#cb-boat-slot button[data-t=cata]');await go(p,'profile/bateau');
   assert.equal(await p.locator('#cbBoatForm [name=type]').inputValue(),'cata');assert.equal(await p.locator('#cbBoatForm [name=name]').inputValue(),'Étoile test');
   assert.deepEqual(await p.evaluate(()=>CBVoyage.context()),{type:'cata'});assert.equal(await p.evaluate(()=>localStorage.getItem('voile-best')),'7');
 });
 await check('Créer traversée, programme déterministe et profil associé',async()=>{
   await go(p,'aboard/traversee');await act(p,'new-trip');
   await fill(p,'cbTripForm',{name:'Traversée école',from:'Las Palmas',to:'Le Marin',start:'2026-12-17',days:21,minutes:25});
   await submit(p,'cbTripForm');await p.waitForFunction(()=>!!CBVoyage.summary());const trip=await sel(p);assert.equal(trip.boat.name,'Étoile test');assert.equal(trip.boat.type,'cata');
   const result=await p.evaluate(x=>({plan:CBVoyageData.plan(x,1),same:JSON.stringify(CBVoyageData.plan(x,1))===JSON.stringify(CBVoyageData.plan(x,1)),day:CBVoyageData.calendarDay('2026-12-17','2026-12-19')}),trip);
   assert(result.same);assert.equal(result.day,3);assert.equal(result.plan.reduce((n,a)=>n+a.minutes,0),25);assert(result.plan.some(x=>x.href==='#/learn/meteo'));
   await go(p,'home');assert(await p.locator('#cb-page [data-voyage-active] a[href="#/aboard/traversee"]').isVisible());assert((await p.locator('#cb-page [data-voyage-active] a[href="#/aboard/traversee"]').textContent()).includes('aucune ETA'));await go(p,'aboard/traversee');
 });
 await check('Cocher tâche et modifier durée sans perdre les réalisations',async()=>{
   await p.locator('#cbPlanDay').fill('1');await p.locator('#cbPlanDay').dispatchEvent('change');
   const task=await p.locator('[data-v-task]').first().getAttribute('data-v-task');await p.locator('[data-v-task="'+task+'"]').check();
   await act(p,'edit-trip');await fill(p,'cbTripForm',{days:10});await submit(p,'cbTripForm');assert.equal((await sel(p)).done[task],true);
   await act(p,'edit-trip');await fill(p,'cbTripForm',{days:21});await submit(p,'cbTripForm');assert.equal((await sel(p)).done[task],true);
 });
 await check('Carnet : coordonnées manuelles, validation, photo locale et édition',async()=>{
   await act(p,'new-entry');await fill(p,'cbEntryForm',{at:'2026-12-17T10:30',zone:'UTC',lat:28,notes:'<script>test</script>'});
   await submit(p,'cbEntryForm');assert((await p.locator('#cbTripStatus').textContent()).includes('invalide'));assert.equal((await sel(p)).entries.length,0);
   await fill(p,'cbEntryForm',{lon:-15,pressure:1018,course:250,wind:18,weather:'Vent NE',sea:'Houle',sails:'GV',manoeuvre:'Exercice',notes:'=1+1'});
   const png=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=800;c.height=400;const g=c.getContext('2d');g.fillStyle='red';g.fillRect(0,0,800,400);return c.toDataURL('image/png').split(',')[1]});
   await p.locator('#cbEntryForm [name=photo]').setInputFiles({name:'test.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await submit(p,'cbEntryForm');await p.waitForFunction(()=>CBVoyage.snapshot().passages[0].entries.length===1);
   const e=(await sel(p)).entries[0];assert(e.photo.startsWith('data:image/jpeg;base64,'));assert(e.photo.length<=160000);assert.equal(e.lon,-15);
   await act(p,'edit-entry:'+e.id);await fill(p,'cbEntryForm',{weather:'Météo observée révisée'});await submit(p,'cbEntryForm');assert.equal((await sel(p)).entries[0].weather,'Météo observée révisée');assert.equal((await sel(p)).entries[0].photo,e.photo);
 });
 await check('Quarts : validation horaires, création et modification',async()=>{
   await act(p,'new-watch');await fill(p,'cbWatchForm',{person:'Équipier A',from:'2026-12-17T12:00',to:'2026-12-17T11:00',zone:'UTC'});await submit(p,'cbWatchForm');assert((await p.locator('#cbTripStatus').textContent()).includes('invalide'));assert.equal((await sel(p)).watches.length,0);
   await fill(p,'cbWatchForm',{to:'2026-12-17T14:00'});await submit(p,'cbWatchForm');const w=(await sel(p)).watches[0];await act(p,'edit-watch:'+w.id);await fill(p,'cbWatchForm',{notes:'Mémo uniquement'});await submit(p,'cbWatchForm');assert.equal((await sel(p)).watches[0].notes,'Mémo uniquement');
 });
 let exported;
 await check('Exports JSON et CSV réels, protection des formules',async()=>{
   const [j]=await Promise.all([p.waitForEvent('download'),act(p,'export-json')]);exported=JSON.parse(readFileSync(await j.path(),'utf8'));assert.equal(exported.app,'choque-borde-passage');assert.equal(exported.passage.entries[0].notes,'=1+1');
   const [c]=await Promise.all([p.waitForEvent('download'),act(p,'export-csv')]);const csv=readFileSync(await c.path(),'utf8');assert(csv.includes("'=1+1"));assert(csv.includes('Météo observée révisée'));assert(csv.includes('"-15"'));
 });
 await check('Validation restauration globale et miroir IndexedDB',async()=>{
   const b=await p.evaluate(async()=>{await CBStorage.ready;await CBStorage.flush();const x=CBStorage.exportData();CBStorage.validate(x);return {x,saved:await CBStorage.saved()};});
   assert.equal(b.x.records['voile-voyages'],b.saved.records['voile-voyages']);assert.equal(b.x.records['voile-best'],'7');assert(!('unrelated' in b.x.records));
   await assert.rejects(p.evaluate(async x=>{const v=JSON.parse(x.records['voile-voyages']);v.passages[0].days=0;x.records['voile-voyages']=JSON.stringify(v);await CBStorage.restore(x);},b.x));
   assert.equal((await sel(p)).days,21);
 });
 await check('Quota simulé : le carnet précédent reste intact et l’erreur est affichée',async()=>{
   const before=await sel(p);
   await p.evaluate(()=>{window.originalCBSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='voile-voyages')throw new DOMException('Quota test','QuotaExceededError');return window.originalCBSet.call(this,k,v);};});
   try{await act(p,'new-entry');await fill(p,'cbEntryForm',{notes:'Ne doit pas être enregistré'});await submit(p,'cbEntryForm');assert((await p.locator('#cbTripStatus').textContent()).includes('Quota test'));assert.deepEqual(await sel(p),before);}
   finally{await p.evaluate(()=>{Storage.prototype.setItem=window.originalCBSet;});}
   await act(p,'cancel-entry');
 });
 await check('Clôturer et rouvrir sans suppression, widget conditionnel',async()=>{
   await act(p,'close-trip');assert.equal((await sel(p)).status,'closed');assert.equal(await p.locator('[data-v-act=new-entry]').count(),0);
   await go(p,'home');assert.equal(await p.locator('#cb-page [data-voyage-active] a[href="#/aboard/traversee"]').count(),0);await go(p,'aboard/traversee');await act(p,'reopen-trip');assert.equal((await sel(p)).status,'active');assert.equal((await sel(p)).entries.length,1);
 });
 await check('Relance froide hors ligne, création et recherche',async()=>{
   await ctx.setOffline(true);await p.close();const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message));q.on('dialog',d=>d.accept());await q.goto(base+'/#/aboard/traversee');await ready(q);assert.equal((await sel(q)).entries.length,1);
   await act(q,'new-entry');await fill(q,'cbEntryForm',{notes:'Observation hors ligne'});await submit(q,'cbEntryForm');assert.equal((await sel(q)).entries.length,2);
   await go(q,'search');await q.fill('#cb-query','traversée');assert(await q.locator('#cb-results [href="#/aboard/traversee"]').count());await q.fill('#cb-query','Observation hors ligne');assert.equal(await q.locator('#cb-results [href="#/aboard/traversee"]').count(),0);await go(q,'aboard/traversee');const original=await sel(q);
   const id=original.entries.find(e=>e.notes==='Observation hors ligne').id;
   await act(q,'delete-entry:'+id);assert.equal((await sel(q)).entries.length,1);
   await act(q,'delete-watch:'+original.watches[0].id);assert.equal((await sel(q)).watches.length,0);
   await act(q,'new-trip');await fill(q,'cbTripForm',{name:'Deuxième traversée',days:4});await submit(q,'cbTripForm');assert.equal(await q.evaluate(()=>CBVoyage.snapshot().passages.length),2);
   await q.selectOption('#cbTripSelect',original.id);assert.equal((await sel(q)).entries.length,1);
   await q.goto(base+'/v1/');await q.waitForFunction(()=>!!window.CBVoyageData);assert(await q.evaluate(()=>!!CBStorage.validate(CBStorage.exportData())['voile-voyages']));
   await q.close();
 });
 await ctx.close();
 await check('Réimport dans une autre origine de stockage (contexte vierge), doublon refusé',async()=>{
   const c=await b.newContext(),q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));q.on('dialog',d=>d.accept());await q.goto(base+'/#/aboard/traversee');await ready(q);
   const f={name:'passage.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(exported))};
   await q.locator('#cbTripImport').setInputFiles(f);await q.waitForFunction(()=>CBVoyage.snapshot().passages.length===1);assert.deepEqual(await sel(q),exported.passage);
   await q.locator('#cbTripImport').setInputFiles(f);await q.waitForFunction(()=>document.getElementById('cbTripStatus').textContent.includes('déjà présente'));assert.equal((await sel(q)).id,exported.passage.id);await c.close();
 });
 for(const w of [320,390,768,1440]){
   const c=await b.newContext({viewport:{width:w,height:844}}),q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(base+'/#/profile/bateau');await q.waitForFunction(()=>!!window.CBShell);
   await check('Profil et traversée responsive '+w+'px',async()=>{for(const r of ['profile/bateau','aboard/traversee']){await go(q,r);if(r==='aboard/traversee')await act(q,'new-trip');const s=await q.evaluate(()=>({w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert(s.scroll<=s.w+1,JSON.stringify(s));}});
   await c.close();
 }
 assert.deepEqual(errs,[]);console.log('✓ aucune erreur JavaScript');
}finally{await b.close();await new Promise(r=>server.close(r));}
