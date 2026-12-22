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
const sel=p=>p.evaluate(()=>{const s=CBVoyage.snapshot();return s.passages.find(p=>p.id===s.selected);});
const act=(p,id)=>p.locator('[data-v-act="'+id+'"]').click();
const fill=async(p,id,values)=>{for(const [k,v] of Object.entries(values))await p.locator('#'+id+' [name="'+k+'"]').fill(String(v));};
const submit=(p,id)=>p.locator('#'+id+' [type=submit]').click();
const old={id:'legacy',name:'Traversée historique',from:'Départ',to:'Arrivée',start:'2026-12-17',days:30,minutes:20,level:'debutant',goals:['bases'],status:'active',closed:null,boat:null,done:{},entries:[{id:'e-old',at:'2026-12-17T10:00',zone:'UTC',lat:28,lon:-15,pressure:1018,course:250,wind:12,weather:'Ciel clair',sea:'',sails:'',manoeuvre:'',notes:'Ancienne observation',photo:null}],watches:[]};
const errs=[];
try{
 const ctx=await b.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 let p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.goto(base+'/#/aboard/traversee');await ready(p);
 await check('Import V1.1 : carnet inchangé et affiché dans Ocean Explorer',async()=>{
  await p.locator('#cbTripImport').setInputFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'choque-borde-passage',schema:1,passage:old}))});
  await p.waitForFunction(()=>CBVoyage.snapshot().selected==='legacy');assert.deepEqual(await sel(p),old);
  assert(await p.locator('.cb-ocean-panel').isVisible());assert(await p.locator('#cbOceanEntries').getByText('Ancienne observation',{exact:false}).isVisible());
 });
 await check('Saisie rapide faune, souvenir, météo ; distances, moments forts',async()=>{
  await act(p,'new-entry:faune');assert.equal(await p.locator('#cbEntryForm [name=kind]').inputValue(),'faune');
  await fill(p,'cbEntryForm',{at:'2026-12-18T08:30',zone:'UTC',notes:'Dauphins observés à distance',distance:33.5});await p.locator('#cbEntryForm [name=highlight]').check();await submit(p,'cbEntryForm');
  await act(p,'new-entry:meteo');assert.equal(await p.locator('#cbEntryForm [name=kind]').inputValue(),'meteo');
  await fill(p,'cbEntryForm',{at:'2026-12-18T12:00',zone:'UTC+1',wind:15,pressure:1012,notes:'Nuages',distance:0});await submit(p,'cbEntryForm');
  await act(p,'new-entry:souvenir');await fill(p,'cbEntryForm',{at:'2026-12-19T13:00',zone:'UTC+1',notes:'=Référence',distance:12.25});await submit(p,'cbEntryForm');
  const trip=await sel(p);assert.equal(trip.entries.length,4);assert.equal(trip.entries[1].kind,'faune');assert.equal(trip.entries[1].distance,33.5);assert.equal(trip.entries[1].highlight,true);assert.equal(trip.entries[2].distance,0);
 });
 await check('Synthèse exacte : 3 jours, 4 observations, 45,75 NM, 1 moment fort',async()=>{
  const x=await p.evaluate(()=>{const s=CBVoyage.snapshot();return CBVoyageData.explore(s.passages[0]);});
  assert.equal(x.days.length,3);assert.equal(x.entries,4);assert.equal(x.distance,45.75);assert.equal(x.distanceCount,3);assert.equal(x.highlights,1);assert.equal(x.readings.length,2);
  assert.equal(x.days.find(d=>d.date==='2026-12-18').zones.length,2);assert((await p.locator('.cb-ocean-panel').textContent()).includes('45,75 NM'));
 });
 await check('Filtres du carnet : mot accentué, catégorie, date et moments forts ; pas de fuite dans recherche globale',async()=>{
  await p.fill('#cbOceanSearch','dauphins observes');assert.equal(await p.locator('#cbOceanEntries article').count(),1);
  await p.fill('#cbOceanSearch','');await p.selectOption('#cbOceanKind','meteo');assert.equal(await p.locator('#cbOceanEntries article').count(),1);
  await act(p,'reset-filters');await p.locator('#cbOceanHighlights').check();assert.equal(await p.locator('#cbOceanEntries article').count(),1);
  await act(p,'reset-filters');await p.locator('.cb-ocean-panel summary').first().click();await act(p,'filter-day:2026-12-18');assert.equal(await p.locator('#cbOceanDate').inputValue(),'2026-12-18');assert.equal(await p.locator('#cbOceanEntries article').count(),2);
  await act(p,'reset-filters');assert.equal(await p.locator('#cbOceanEntries article').count(),4);
  await p.evaluate(()=>location.hash='#/search');await p.waitForFunction(()=>CBShell.route()==='search');await p.fill('#cb-query','Dauphins observés');assert.equal(await p.locator('#cb-results [href="#/aboard/traversee"]').count(),0);
  await p.evaluate(()=>location.hash='#/aboard/traversee');await p.locator('#cbOceanSearch').waitFor();
 });
 await check('Édition et validation stricte des métadonnées, anciennes valeurs intactes',async()=>{
  const trip=await sel(p),id=trip.entries[1].id;await act(p,'edit-entry:'+id);await fill(p,'cbEntryForm',{distance:34});await submit(p,'cbEntryForm');assert.equal((await sel(p)).entries[1].distance,34);
  assert(await p.evaluate(()=>{const d=CBVoyageData,s=CBVoyage.snapshot();for(const [k,v] of [['distance',-1],['kind','inconnu'],['highlight','oui']]){const x=structuredClone(s);x.passages[0].entries[1][k]=v;try{d.validate(x);return false;}catch{}}return true;}));
 });
 let backup,exported;
 await check('Exports complets JSON/CSV et journal texte, copie compatible V1.1',async()=>{
  const get=async id=>{const [d]=await Promise.all([p.waitForEvent('download'),act(p,id)]);return readFileSync(await d.path(),'utf8');};
  exported=JSON.parse(await get('export-json'));assert.equal(exported.passage.entries[1].distance,34);assert.equal(exported.passage.entries[1].highlight,true);
  const csv=await get('export-csv');assert(csv.includes('Faune marine'));assert(csv.includes("'=Référence"));assert(csv.includes('"34"'));
  const journal=await get('export-journal');assert(journal.includes('Dauphins observés'));assert(journal.includes('46,25 NM'));assert(journal.includes('2026-12-19'));
  const legacy=JSON.parse(await get('export-legacy'));assert.equal(legacy.passage.entries[1].notes,exported.passage.entries[1].notes);assert(!('kind' in legacy.passage.entries[1]));assert(!('distance' in legacy.passage.entries[1]));assert(!('highlight' in legacy.passage.entries[1]));assert.equal((await sel(p)).entries[1].distance,34);
  backup=await p.evaluate(async()=>{await CBStorage.flush();const x=CBStorage.exportData();CBStorage.validate(x);return x;});
  assert.equal(await p.evaluate(async()=>(await CBStorage.saved()).records['voile-voyages']),backup.records['voile-voyages']);
 });
 await check('Relance froide et écriture hors ligne, restauration globale',async()=>{
  await ctx.setOffline(true);await p.close();p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.goto(base+'/#/aboard/traversee');await ready(p);
  assert.equal((await sel(p)).entries[1].distance,34);await act(p,'new-entry:souvenir');await fill(p,'cbEntryForm',{notes:'Hors ligne'});await submit(p,'cbEntryForm');assert.equal((await sel(p)).entries.length,5);
  await p.evaluate(x=>CBStorage.restore(x),backup);await p.reload();await ready(p);assert.equal((await sel(p)).entries.length,4);assert.equal(paid,0);
 });
 await check('Archive lecture seule : synthèses et exports disponibles',async()=>{
  await act(p,'close-trip');assert.equal((await sel(p)).status,'closed');assert.equal(await p.locator('[data-v-act="new-entry:faune"]').count(),0);assert(await p.locator('[data-v-act=export-journal]').isVisible());await act(p,'reopen-trip');assert.equal((await sel(p)).status,'active');
 });
 await ctx.setOffline(false);await ctx.close();
 for(const w of [320,390,768,1440]){
  const c=await b.newContext({viewport:{width:w,height:820}}),q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));q.on('dialog',d=>d.accept());await q.goto(base+'/#/aboard/traversee');await ready(q);
  await q.locator('#cbTripImport').setInputFiles({name:'passage.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(exported))});await q.waitForFunction(()=>CBVoyage.snapshot().selected==='legacy');
  await check('Responsive Ocean Explorer '+w+'px',async()=>{await q.locator('.cb-ocean-panel summary').first().click();assert(await q.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));await act(q,'new-entry:faune');assert(await q.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));});await c.close();
 }
 assert.deepEqual(errs,[]);assert.equal(paid,0);console.log('✓ aucune erreur JavaScript, aucun POST réseau');
}finally{await b.close();await new Promise(r=>server.close(r));}
