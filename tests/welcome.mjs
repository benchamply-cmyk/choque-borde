// Page de chargement et présentation de première visite.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=resolve(fileURLToPath(new URL('../app/',import.meta.url)));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf'};
const server=createServer((req,res)=>{let p=new URL(req.url,'http://localhost').pathname;if(p.endsWith('/'))p+='index.html';const f=resolve(root,'.'+p);
 if(!f.startsWith(root+sep)||!existsSync(f)||!statSync(f).isFile()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':types[extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(f));});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,b=await chromium.launch(),errs=[];
const check=async(n,f)=>{await f();console.log('✓ '+n);};
const visit=async(url='/',o={})=>{const c=await b.newContext({viewport:{width:390,height:844},...o}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(base+url);await p.waitForFunction(()=>window.CBShell);return p;};
const ouvert=p=>p.evaluate(()=>document.getElementById('cb-welcome').open),vu=p=>p.evaluate(()=>localStorage.getItem('cb-bienvenue'));
try{
 await check('Première visite : présentation complète, textes tirés du menu, sans Hadock',async()=>{
  const p=await visit();assert(await ouvert(p));
  const t=await p.innerText('#cb-welcome');
  for(const x of await p.evaluate(()=>['learn','practice','aboard'].flatMap(g=>CBShell.layout[g].map(x=>x[0]))))assert(t.includes(x),x);
  assert(!/hadock/i.test(t));assert.equal(await p.locator('.cb-w-door').count(),3);assert.match(t,/en bas de l’écran/);
  await p.click('.cb-w-go button');assert(!await ouvert(p));assert.equal(await vu(p),'1');
  await p.reload();await p.waitForFunction(()=>window.CBShell);assert(!await ouvert(p));
  await p.click('.cb-tabs [data-cb-tab=learn]');await p.waitForFunction(()=>CBShell.route()==='learn');
 });
 await check('Une porte ouvre son onglet ; Échap ferme aussi',async()=>{
  let p=await visit();await p.click('.cb-w-door[href="#/practice"]');await p.waitForFunction(()=>CBShell.route()==='practice');assert(!await ouvert(p));assert.equal(await vu(p),'1');
  p=await visit();await p.keyboard.press('Escape');assert(!await ouvert(p));assert.equal(await vu(p),'1');
 });
 await check('Lien direct ou paramètre : la page demandée, et la présentation reste à voir',async()=>{
  for(const url of ['/#/learn/noeuds','/#regate','/?pv=Mona','/#/profile/account']){const p=await visit(url);assert(!await ouvert(p),url);assert.equal(await vu(p),null);}
  const p=await visit('/?ui=legacy#quiz').catch(()=>null);assert.equal(p,null,'l’interface historique ne charge pas CBShell');
 });
 await check('Réouverture depuis le Profil et la recherche',async()=>{
  const p=await visit('/#/profile');await p.click('.cb-dossier[href="#/profile/settings"]');await p.click('.cb-onglets a[href="#/profile/decouvrir"]');await p.waitForSelector('#cb-page .cb-w-body');assert.equal(await p.locator('#cb-page .cb-w-door').count(),3);
  await p.evaluate(()=>location.hash='#/search');await p.fill('#cb-query','guide');assert(await p.locator('#cb-results a[href="#/profile/decouvrir"]').count());
 });
 await check('Écran visible avant les scripts ; jamais bloquant si l’app ne démarre pas',async()=>{
  const c=await b.newContext(),p=await c.newPage();let go;const retenu=new Promise(r=>go=r);
  await p.route('**/core/shell.js',async r=>{await retenu;await r.abort();});
  const nav=p.goto(base+'/');await p.waitForSelector('#cb-welcome[open]');assert(await p.locator('.cb-w-go button').isDisabled());
  go();await nav;await p.waitForFunction(()=>!document.getElementById('cb-welcome').open);
 });
 await check('Hors ligne : version courte puis app, sans réseau',async()=>{
  const p=await visit();await p.click('.cb-w-go button');await p.waitForFunction(()=>window.CBOffline.status()?.ready===true,{},{timeout:30000});
  await p.context().setOffline(true);await p.reload();await p.waitForFunction(()=>window.CBShell);assert(!await ouvert(p));
 });
 await check('Pas de débordement, bouton toujours visible (320 à 1440 px)',async()=>{
  for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){const p=await visit('/',{viewport:{width,height}});
   assert(await p.evaluate(()=>{const d=document.getElementById('cb-welcome'),r=d.querySelector('.cb-w-go button').getBoundingClientRect();return d.scrollWidth<=d.clientWidth&&r.bottom<=innerHeight&&r.top>=0;}),width+'px');}
 });
 assert.deepEqual(errs,[]);
}finally{await b.close();server.close();}
