import {avecCompte} from './compte.mjs';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../app/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain'};
const server=createServer((req,res)=>{
 let path=new URL(req.url,'http://localhost').pathname;if(path.endsWith('/'))path+='index.html';
 const file=resolve(root,'.'+path);
 if(!file.startsWith(resolve(root)+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(file));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const b=avecCompte(await chromium.launch());
const check=async(name,fn)=>{await fn();console.log('✓ '+name);};
const go=async(p,route)=>{await p.evaluate(r=>{location.hash='#/'+r;},route);await p.waitForFunction(r=>window.CBShell?.route()===r,route);};
const ready=p=>p.waitForFunction(()=>window.CBShell&&window.CBOffline?.status()?.ready===true,{},{timeout:30000});
const errs=[];
try{
 const ctx=await b.newContext({viewport:{width:390,height:844}});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(base+'/');await ready(p);await go(p,'learn/meteo');
 await check('30 modules (27 historiques + météo, traversée, bateau), 8 chapitres, 16 questions et sources',async()=>{
   assert.equal(await p.evaluate(()=>CBShell.catalog.length),30);
   assert.equal(await p.locator('.wx-lesson').count(),8);
   assert.equal(await p.locator('.wx-question').count(),16);
   assert.equal(await p.evaluate(()=>CBWeather.lessons.every(l=>l.src.length&&l.src.every(k=>CBWeather.sources[k]))),true);
 });
 await check('Vent apparent : cas analytiques, angle indéfini au calme',async()=>{
   const cases=await p.evaluate(()=>[CBWeather.windVector(10,5,0),CBWeather.windVector(10,5,180),CBWeather.windVector(10,0,90),CBWeather.windVector(0,0,0),CBWeather.windVector(10,10,180),CBWeather.windVector(10,5,90)]);
   assert.equal(cases[0].speed,15);assert.equal(cases[0].angle,0);assert(Math.abs(cases[1].speed-5)<1e-8);assert(Math.abs(cases[1].angle-180)<1e-8);assert.equal(cases[2].angle,90);assert.equal(cases[3].angle,null);assert.equal(cases[4].angle,null);assert(Math.abs(cases[5].speed-Math.sqrt(125))<1e-8);
   await p.locator('#wx-vent summary').click();await p.locator('#wxTws').fill('20');assert((await p.locator('#wxOut-wind').textContent()).includes('Réel 20 nd'));
 });
 await check('Fronts et isobares : commandes, gradient et absence de prévision',async()=>{
   await p.locator('#wx-pression summary').click();await p.locator('#wxSpacing').fill('100');assert((await p.locator('#wxOut-pressure').textContent()).includes('4.00 hPa'));
   await p.locator('#wxSpacing').fill('400');assert((await p.locator('#wxOut-pressure').textContent()).includes('1.00 hPa'));
   const before=await p.locator('#wxDraw-pressure').innerHTML();await p.selectOption('#wxFront','warm');assert.notEqual(await p.locator('#wxDraw-pressure').innerHTML(),before);
 });
 await check('Houle : période, hauteur idéale et distinction Hs',async()=>{
   await p.locator('#wx-mer summary').click();await p.locator('#wxPeriod').fill('12');await p.locator('#wxHeight').fill('4');assert((await p.locator('#wxOut-waves').textContent()).includes('Période 12 s'));assert((await p.locator('#wxOut-waves').textContent()).includes('pas Hs'));
 });
 await check('Quiz complet : correction des erreurs et persistance des 16 réponses',async()=>{
   const lessons=await p.evaluate(()=>CBWeather.lessons.map(l=>({id:l.id,correct:l.questions.map(q=>q[2])})));
   for(const l of lessons){await p.locator('#wx-'+l.id).evaluate(el=>el.open=true);await p.locator('[data-read="'+l.id+'"]').click();for(let i=0;i<l.correct.length;i++){const sel='[data-wx-q="'+l.id+':'+i+'"]';await p.locator(sel+'[data-wx-answer="'+(l.correct[i]===0?1:0)+'"]').click();assert((await p.locator('#wxA-'+l.id+'-'+i).textContent()).startsWith('À revoir.'));await p.locator(sel+'[data-wx-answer="'+l.correct[i]+'"]').click();}}
   assert.deepEqual(await p.evaluate(()=>CBWeather.stats()),{read:8,correct:16});await p.reload();await ready(p);assert.deepEqual(await p.evaluate(()=>CBWeather.stats()),{read:8,correct:16});
 });
 await check('Recherche et favoris météo, export et miroir de progression',async()=>{
   await go(p,'search');await p.fill('#cb-query','isobares');assert(await p.locator('#cb-results [href="#/learn/meteo"]').count());await p.locator('#cb-results [data-fav="meteo"]').click();await go(p,'profile/favorites');assert(await p.locator('[href="#/learn/meteo"]').isVisible());
   const records=await p.evaluate(async()=>{await CBStorage.ready;await CBStorage.flush();const b=CBStorage.exportData();CBStorage.validate(b);return (await CBStorage.saved()).records;});assert(records['voile-meteo']);assert.equal(Object.keys(JSON.parse(records['voile-meteo']).answers).length,16);
 });
 await check('9 familles SVG intégrées, accessible et mono/cata',async()=>{
   assert.equal(await p.evaluate(()=>Object.keys(CBIllustrations.assets).length),9);
   await go(p,'learn/bases');await p.locator('#bases .cb-illustration summary').click();assert((await p.locator('#cb-illus-bases svg').getAttribute('aria-label')).includes('Monocoque'));
   await go(p,'profile/settings');await p.click('#cb-boat-slot button[data-t=cata]');await go(p,'learn/bases');assert((await p.locator('#cb-illus-bases svg').getAttribute('aria-label')).includes('Catamaran'));
   for(const id of await p.evaluate(()=>Object.keys(CBIllustrations.assets))){assert(await p.locator('#cb-illus-'+id+' svg[role=img][aria-label]').count());}
 });
 await check('Météo et illustrations accessibles après relance froide hors ligne',async()=>{
   await ctx.setOffline(true);await p.close();const q=await ctx.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(base+'/#/learn/meteo');await ready(q);assert.deepEqual(await q.evaluate(()=>CBWeather.stats()),{read:8,correct:16});await q.locator('#wx-vent summary').click();await q.locator('#wxBoat').fill('8');assert((await q.locator('#wxOut-wind').textContent()).includes('bateau 8 nd'));await go(q,'learn/bases');assert(await q.locator('#cb-illus-bases svg').count());
 });
 await ctx.close();
 for(const w of [320,390,768,1440]){
   const c=await b.newContext({viewport:{width:w,height:844},reducedMotion:'reduce'}),q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(base+'/#/learn/meteo');await q.waitForFunction(()=>!!window.CBShell);
   await check('Météo et SVG responsive '+w+'px',async()=>{
     await q.locator('.wx-lesson').evaluateAll(es=>es.forEach(e=>e.open=true));
     let size=await q.evaluate(()=>({w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert(size.scroll<=size.w+1,JSON.stringify(size));
     await go(q,'learn/bases');await q.locator('#bases .cb-illustration').evaluate(e=>e.open=true);size=await q.evaluate(()=>({w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert(size.scroll<=size.w+1,JSON.stringify(size));
   });
   await c.close();
 }
 assert.deepEqual(errs,[]);console.log('✓ aucune erreur JavaScript');
}finally{await b.close();await new Promise(r=>server.close(r));}
