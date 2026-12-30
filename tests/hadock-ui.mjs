import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('app'),mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{try{
 const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!path.startsWith(root+sep))throw Error();const data=await readFile(path);res.writeHead(200,{'content-type':mime[extname(path)]||'application/octet-stream'});res.end(data);
}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({headless:true,...(process.env.HADOCK_CHROMIUM?{executablePath:process.env.HADOCK_CHROMIUM}:{})});
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/hadock/index.html');
 await page.getByRole('button',{name:'Diagnostics',exact:true}).click();await page.getByRole('button',{name:'Nouveau diagnostic'}).click();await page.getByLabel('Titre',{exact:true}).fill('Alternateur test');await page.getByLabel('Observations / symptômes').fill('Pas de charge mesurée');await page.getByRole('button',{name:'Enregistrer',exact:true}).click();await page.getByRole('heading',{name:'Alternateur test'}).waitFor();
 await page.getByRole('button',{name:'Préparer pour Hadock'}).click();assert.match(await page.getByLabel('Note contextuelle facultative (envoyée)').inputValue(),/Pas de charge/);
 await page.getByLabel('Question',{exact:true}).fill('batterie puissance électrique');await page.getByRole('button',{name:'Chercher hors ligne'}).click();await page.getByText('Bilan énergétique à bord').waitFor();
 await page.getByLabel('Question',{exact:true}).fill('Notre bateau a une voie d’eau, que faire ?');await page.getByRole('button',{name:'Envoyer à Hadock'}).click();await page.getByText(/Fiches réflexes dans la Bibliothèque : Voie d’eau/).waitFor();
 await page.getByRole('button',{name:'Tâches',exact:true}).click();await page.getByRole('button',{name:'Préparer un départ'}).click();await page.getByRole('heading',{name:'Préparer les notes, contacts et sauvegardes hors ligne'}).waitFor();await page.getByRole('button',{name:'Terminer',exact:true}).first().click();await page.getByRole('button',{name:'Rouvrir',exact:true}).first().waitFor();
 await page.getByRole('button',{name:'Profil bateau',exact:true}).click();await page.getByLabel('Nom du bateau').fill('Bateau test');await page.getByRole('button',{name:'Enregistrer le profil'}).click();
 await page.getByRole('button',{name:'Sauvegardes',exact:true}).click();await page.getByLabel('Conserver sur cet appareil après fermeture').check();
 const dl=page.waitForEvent('download');await page.getByRole('button',{name:'Exporter JSON'}).click();const download=await dl;assert.match(download.suggestedFilename(),/^hadock-/);
 await page.getByRole('button',{name:'Préparer le mode hors ligne'}).click();await page.getByText(/Cache Hadock actif/).waitFor({timeout:15000});
 await context.setOffline(true);await page.reload();await page.getByRole('button',{name:'Bibliothèque',exact:true}).click();await page.getByLabel('Rechercher dans les fiches').fill('moteur qui chauffe');await page.getByText('Ordre de recherche : vanne ouverte',{exact:false}).waitFor();await page.getByLabel('Rechercher dans les fiches').fill('');assert.equal(await page.locator('details.savoir').count(),75);await page.getByLabel('Thème').selectOption('regles');await page.getByText('Priorités entre voiliers').click();assert.equal(await page.getByRole('link',{name:'RIPAM, texte du SHOM (FFVoile)'}).first().getAttribute('rel'),'noopener noreferrer');
 await page.getByRole('button',{name:'Diagnostics',exact:true}).click();await page.getByRole('heading',{name:'Alternateur test'}).waitFor();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
 // Cohabitation : deux service workers sur le même site, chacun garde son cache et ses données.
 await context.setOffline(false);const app=await context.newPage();app.on('pageerror',e=>errors.push(e.message));const base='http://127.0.0.1:'+server.address().port;
 await app.goto(base+'/index.html');await app.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration('/');return !!r?.active&&(await caches.keys()).some(k=>k.startsWith('cb-offline-'));},null,{timeout:30000});
 await app.reload();await app.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/sw.js')&&!navigator.serviceWorker.controller.scriptURL.includes('hadock'));
 const seen=await app.evaluate(async()=>({caches:(await caches.keys()).map(k=>k.replace(/-[^-]+$/,'')).sort(),scopes:(await navigator.serviceWorker.getRegistrations()).map(r=>new URL(r.scope).pathname).sort(),data:!!localStorage.getItem('hadock-v1')}));
 assert.deepEqual(seen,{caches:['cb-offline','hadock-shell'],scopes:['/','/hadock/'],data:true});
 await context.setOffline(true);await app.reload();assert.match(await app.title(),/Choque&Borde/);
 await page.reload();await page.getByRole('button',{name:'Diagnostics',exact:true}).click();await page.getByRole('heading',{name:'Alternateur test'}).waitFor();
 assert.match(await page.evaluate(()=>navigator.serviceWorker.controller.scriptURL),/\/hadock\/sw\.js$/);
 assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#view input,#view select,#view textarea')].every(n=>parseFloat(getComputedStyle(n).fontSize)>=16)),'champs : 16 px au moins, sinon iOS zoome');assert.deepEqual(errors,[]);
 console.log('Hadock et Choque&Borde : caches, portées et données distincts, les deux ouvrent hors ligne.');
 console.log('Hadock UI: mobile, diagnostic, préparation, recherche locale, tâches, profil, export, persistance, mode avion, aucune erreur JS OK.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
