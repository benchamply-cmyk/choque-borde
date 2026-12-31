import {avecCompte} from './compte.mjs';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../app/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain'};
const requests=[];
const server=createServer((req,res)=>{
 let path=new URL(req.url,'http://localhost').pathname;requests.push(path);
 if(path.endsWith('/'))path+='index.html';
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
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(base+'/');await ready(p);
 await check('Nouvelle interface par défaut, cinq onglets, progression initiale à zéro',async()=>{
   assert.equal(await p.locator('.cb-tabs a').count(),5);assert.equal(await p.evaluate(()=>CBShell.catalog.length),30);
   assert.equal(await p.evaluate(()=>CBShell.snapshot().pct),0);
   assert.equal(await p.locator('section[id]:visible').count(),1);assert.equal(await p.locator('section[id]:visible').getAttribute('id'),'accueil');
   assert.equal(await p.locator('#cb-page [role=progressbar]').getAttribute('aria-valuenow'),'0');
 });
 const catalog=await p.evaluate(()=>CBShell.catalog.map(({id,group})=>({id,group})));
 await check('27 liens historiques + 3 nouveaux modules et vues indépendantes',async()=>{
   for(const {id,group} of catalog){await p.evaluate(id=>{location.hash='#'+id;},id);await p.waitForFunction(id=>CBShell.active()===id,id);
      assert.equal(await p.locator('section[id]:visible').count(),1,id);assert(await p.locator('#'+id).isVisible(),id);
      assert.equal(await p.locator('[data-cb-tab="'+group+'"]').getAttribute('aria-current'),'page',id);
   }
 });
 await check('Sécurité : hors de la barre du haut, accessible depuis À bord',async()=>{
   await go(p,'home');assert.equal(await p.locator('.cb-head [href*="securite"]').count(),0);
   await p.click('[data-cb-tab="aboard"]');await p.click('#cb-page .cb-dossier[href="#/aboard/securite"]');
   await p.waitForFunction(()=>CBShell.active()==='securite');assert(await p.locator('#securite').isVisible());
 });
 await check('Rangement : cinq onglets en dossiers, chaque contenu une seule fois',async()=>{
   const liens=sel=>p.locator('#cb-page '+sel).evaluateAll(a=>a.map(x=>x.getAttribute('href'))),vus=[],nombre={};
   for(const g of ['learn','practice','aboard','profile']){await go(p,g);const cartes=await liens('.cb-dossier');nombre[g]=cartes.length;
     for(const h of cartes){if(!h.includes('/dossier-')){vus.push(h);continue;}await go(p,h.slice(2));vus.push(...await liens('.cb-list .cb-card-link'));assert.equal(await p.locator('.cb-back').getAttribute('href'),'#/'+g);assert.equal(await p.locator('[data-cb-tab='+g+']').getAttribute('aria-current'),'page');}}
   assert.deepEqual(nombre,{learn:5,practice:3,aboard:3,profile:5});assert.equal(new Set(vus).size,vus.length,'doublon');
   for(const h of vus.filter(x=>x.startsWith('#/'))){await go(p,h.slice(2));vus.push(...[...new Set(await p.locator('.cb-onglets a').evaluateAll(a=>a.map(x=>x.getAttribute('href'))))].filter(x=>x!==h));}
   assert.equal(new Set(vus).size,vus.length,'doublon entre onglets');
   const attendus=await p.evaluate(()=>[...CBShell.catalog.map(m=>'#/'+m.group+'/'+m.id),...CBShell.pages.map(x=>x.href)]);
   assert.deepEqual(attendus.filter(h=>!vus.includes(h)),['#/aboard/abord'],'accessible par les outils');
   await go(p,'aboard');assert.equal(await p.locator('#cb-page .cb-tool').count(),6);
 });
 await check('Pages regroupées : onglets, anciennes adresses, un seul onglet courant, retour vers le menu',async()=>{
   const groupes=await p.evaluate(()=>CBShell.fusions.map(f=>[f.nom,f.onglets]));assert.equal(groupes.length,6);
   for(const [nom,onglets] of groupes)for(const [id] of onglets){const h=await p.evaluate(id=>{const m=CBShell.catalog.find(x=>x.id===id);return m?m.group+'/'+m.id:id;},id);
     await go(p,h);const n=p.locator('.cb-onglets');assert.equal(await n.getAttribute('aria-label'),nom);assert.equal(await n.locator('a').count(),onglets.length,h);assert.equal(await n.locator('[aria-current=page]').count(),1,h);assert.equal(await n.locator('[aria-current=page]').getAttribute('href'),'#/'+h);assert.equal(await p.locator('.cb-back').count(),1);}
   await go(p,'practice/ouvent');await p.click('.cb-onglets [data-jeu=ordre]');await p.waitForFunction(()=>CBShell.active()==='jeux');assert.equal(await p.locator('.cb-onglets [aria-current]').textContent(),'Ordre');
   await p.click('.cb-onglets [data-jeu=barre]');assert.equal(await p.locator('.cb-onglets [aria-current]').textContent(),'Penons');assert(await p.locator('#gGo').isVisible());
 });
 await check('Avant de larguer : la check-list garde ses coches, la page Urgence commence par l’homme à la mer',async()=>{
   await go(p,'aboard/avant-de-larguer');const c=p.locator('#ckL input').first(),avant=await c.isChecked();await c.click();await p.reload();await p.waitForFunction(()=>window.CBShell?.route()==='aboard/avant-de-larguer');
   assert.equal(await p.locator('#ckL input').first().isChecked(),!avant);await p.locator('#ckL input').first().click();
   await go(p,'aboard/securite');assert.equal(await p.locator('#ckL').isVisible(),false);assert(await p.locator('#hSteps').isVisible());assert(await p.locator('#urgNum').isVisible());
 });
 await check('Réglages : le type de bateau non choisi reste lisible',async()=>{
   await go(p,'profile/settings');const [t,f]=await p.locator('#cb-boat-slot .seg button[aria-pressed=false]').evaluate(e=>[getComputedStyle(e).color,getComputedStyle(document.body).backgroundColor]);assert.notEqual(t,'rgb(255, 255, 255)',f);
 });
 await check('Écran large : les contenus des dossiers sont visibles sans geste de plus',async()=>{
   await p.setViewportSize({width:1280,height:844});await go(p,'learn');assert.equal(await p.locator('#cb-page .cb-dossier-ouvert').count(),5);assert.equal(await p.locator('#cb-page .cb-row').count(),15);
   await p.click('#cb-page [href="#/aboard/boat-master"]');await p.waitForFunction(()=>CBShell.route()==='aboard/boat-master');assert.equal(await p.locator('[data-cb-tab=learn]').getAttribute('aria-current'),'page');assert.equal(await p.locator('.cb-back').getAttribute('href'),'#/learn');
   await go(p,'learn');await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>document.querySelectorAll('#cb-page .cb-dossier').length===5);
 });
 await check('Accueil : trois portes et réglages sans anciennes versions',async()=>{
   await go(p,'home');assert.deepEqual(await p.locator('#cb-page .cb-portes a').evaluateAll(a=>a.map(x=>x.getAttribute('href'))),['#/learn','#/practice','#/aboard']);
   await go(p,'profile/settings');assert.equal(await p.locator('#cb-page a[href*="legacy"],#cb-page a[href^="/v1"]').count(),0);await go(p,'aboard');
 });
 await check('Outils À bord ouverts en un geste, focus rendu à la fermeture',async()=>{
   for(const [t,pane] of [['chrono','chrono'],['cap','cap'],['ck','ck']]){await p.click('#cb-page [data-tool="'+t+'"]');assert(await p.locator('#bdP-'+pane).isVisible(),t);await p.click('#bdX');assert.equal(await p.evaluate(()=>document.activeElement.dataset.tool),t);assert.equal(await p.evaluate(()=>CBShell.route()),'aboard');}
   await p.click('#cb-page [data-target="urgNum"]');await p.waitForFunction(()=>CBShell.active()==='securite');
   const y=await p.locator('#urgNum').evaluate(e=>e.getBoundingClientRect().top);assert(y>=60&&y<400,'numéros à l’écran : '+y);
 });
 await check('Retour à la position exacte, onglet actif remonte en haut',async()=>{
   await p.setViewportSize({width:390,height:420});
   await go(p,'learn');await p.evaluate(()=>scrollTo(0,250));await p.click('#cb-page [href="#/learn/dossier-manoeuvres"]');await p.waitForFunction(()=>CBShell.route()==='learn/dossier-manoeuvres');assert.equal(await p.evaluate(()=>scrollY),0);
   const y=()=>p.evaluate(()=>scrollY);await p.click('#cb-page [href="#/learn/port"]');await p.waitForFunction(()=>CBShell.active()==='port');await p.evaluate(()=>scrollTo(0,300));
   const avant=await p.evaluate(()=>CBShell.scrollOf('learn'));assert(avant>100);
   await p.goBack();await p.waitForFunction(()=>CBShell.route()==='learn/dossier-manoeuvres');
   await p.goForward();await p.waitForFunction(()=>CBShell.active()==='port');assert.equal(await y(),300,'avance');
   await p.click('.cb-back');await p.waitForFunction(()=>CBShell.route()==='learn/dossier-manoeuvres');
   await p.click('.cb-back');await p.waitForFunction(()=>CBShell.route()==='learn');assert.equal(await y(),avant,'bouton Cours');
   await p.click('[data-cb-tab=learn]');await p.waitForFunction(()=>scrollY===0);await p.setViewportSize({width:390,height:844});
 });
 await check('Retour présent dans tous les ateliers et pages du Profil',async()=>{
   for(const x of await p.evaluate(()=>CBShell.pages.filter(x=>x.route).map(x=>{const d=CBShell.dossiers.find(d=>d.ids.includes(x.route));const n=new Set(d.ids.map(i=>CBShell.fusions.find(f=>f.onglets.some(o=>o[0]===i))||i)).size;return [x.route,n>1?d.route:d.tab];}))){await go(p,x[0]);assert.equal(await p.locator('#cb-context .cb-back:visible').getAttribute('href'),'#/'+x[1],x[0]);}
 });
 await check('Recherche : champ prêt, ateliers, outils et réglages trouvés',async()=>{
   await go(p,'home');await p.click('.cb-head [href="#/search"]');assert.equal(await p.evaluate(()=>document.activeElement.id),'cb-query');assert((await p.locator('#cb-query').boundingBox()).height>=44);
   for(const [q,h] of [['academy','learn/academy'],['mmsi','aboard/securite-bord'],['ocean explorer','aboard/traversee'],['fiche à bord','aboard/fiche'],['export','profile/offline'],['theme','profile/settings'],['compte','profile/account'],['reglages','profile/settings'],['boat master','aboard/boat-master'],['checklist','aboard/avant-de-larguer'],['checklist voix','aboard/abord'],['chrono','aboard/abord']]){
     await p.fill('#cb-query',q);assert.equal(await p.locator('#cb-results .cb-card-link').first().getAttribute('href'),'#/'+h,q);}
   await p.fill('#cb-query','');await p.goBack();await p.waitForFunction(()=>CBShell.route()==='home');
 });
 await check('Historique navigateur et route inconnue',async()=>{
   await go(p,'learn/allures');await go(p,'practice/quiz');await p.goBack();await p.waitForFunction(()=>CBShell.active()==='allures');await p.goForward();await p.waitForFunction(()=>CBShell.active()==='quiz');
   await p.evaluate(()=>{location.hash='#/wrong/path'});await p.waitForFunction(()=>CBShell.route()==='not-found');assert(await p.getByText('Page introuvable').isVisible());await go(p,'home');
 });
 await check('Vrais moteurs : allures, réglage, quiz et données historiques',async()=>{
   await go(p,'learn/allures');const initial=await p.locator('#th').inputValue();await p.click('#abat');assert.notEqual(await p.locator('#th').inputValue(),initial);
   await go(p,'practice/quiz');await p.locator('#qO button').first().click();assert((await p.locator('#qE').textContent()).length>0);
   const answer=await p.locator('#qE').textContent();await go(p,'home');await go(p,'practice/quiz');assert.equal(await p.locator('#qE').textContent(),answer);
   await go(p,'home');assert((await p.evaluate(()=>CBShell.snapshot().count))>=2);
 });
 await check('Recherche sans réseau, accents et synonymes, classement et filtres',async()=>{
   await go(p,'search');const n=requests.length;const start=performance.now();await p.fill('#cb-query','noeud');await p.waitForFunction(()=>document.querySelector('#cb-results [href="#/learn/noeuds"]'));
   const latency=performance.now()-start;console.log('  Recherche locale : '+latency.toFixed(1)+' ms (Chromium, inclut Playwright)');
   const a=await p.locator('#cb-results .cb-card-link').count();await p.fill('#cb-query','nœud');assert.equal(await p.locator('#cb-results .cb-card-link').count(),a);
   await p.selectOption('#cb-filter','learn');assert(await p.locator('#cb-results [href="#/learn/noeuds"]').count());
   await p.fill('#cb-query','zzzintrouvablexxx');assert(await p.getByText('Aucun résultat.',{exact:false}).isVisible());
   await p.fill('#cb-query','noeud');assert.equal(requests.length,n);
 });
 await check('Favoris persistants et index de recherche',async()=>{
   await p.locator('#cb-results [data-fav="noeuds"]').click();await p.check('#cb-only-fav');assert.equal(await p.locator('#cb-results .cb-card-link').count(),1);
   await go(p,'profile/favorites');assert(await p.locator('[href="#/learn/noeuds"]').isVisible());
   await p.reload();await ready(p);assert(await p.locator('[href="#/learn/noeuds"]').isVisible());
 });
 await check('Raccourcis : ateliers et outils, accueil, ordre, conservation',async()=>{
   const noms=()=>p.locator('.cb-quick .cb-tool').allTextContents(),stock=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('voile-ui')).favorites);
   await p.locator('.cb-ordre [data-fav="noeuds"]').click();assert.deepEqual(await stock(),[]);
   await go(p,'home');assert.deepEqual(await noms(),['Chrono de départ','Homme à la mer','Testez-vous','Permis côtier et hauturier'],'proposés par défaut');
   await go(p,'learn/dossier-bateau');await p.click('#cb-page [data-fav="aboard/boat-master"]');
   await go(p,'practice/performance');await p.click('#cb-context [data-fav="practice/performance"]');
   await go(p,'profile/favorites');await p.click('#cb-page [data-fav="outil:compas"]');
   assert.deepEqual(await stock(),['aboard/boat-master','practice/performance','outil:compas']);
   await p.click('[data-move="outil:compas"][data-dir="-1"]');await p.click('[data-move="outil:compas"][data-dir="-1"]');
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.move),'outil:compas','focus gardé en haut de liste');
   assert(await p.locator('[data-move="outil:compas"][data-dir="-1"]').isDisabled());
   await go(p,'home');await p.reload();await ready(p);assert.deepEqual(await noms(),['Compas','Technique du bateau','Labo de vitesse']);
   await p.click('.cb-quick [data-tool="cap"]');assert(await p.locator('#bdP-cap').isVisible());await p.click('#bdX');
   await go(p,'search');await p.check('#cb-only-fav');assert.equal(await p.locator('#cb-results .cb-row').count(),3);await p.uncheck('#cb-only-fav');
   for(const id of ['allures','bases','vent','noeuds']){await go(p,'learn/'+id);await p.click('#cb-context [data-fav="'+id+'"]');}
   await go(p,'home');assert.equal((await noms()).length,6);assert.equal(await p.locator('.cb-heading-row a').textContent(),'Tous (7)');
   for(const w of [320,390]){await p.setViewportSize({width:w,height:844});for(const r of ['home','profile/favorites']){await go(p,r);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),r+' '+w);}}
 });
 await check('Thèmes et type bateau conservés',async()=>{
   await go(p,'profile/settings');await p.selectOption('#cb-theme','cockpit');assert.equal(await p.locator('html').getAttribute('data-theme'),'cockpit');await p.click('#cb-boat-slot button[data-t=cata]');assert.equal(await p.locator('html').getAttribute('data-boat'),'cata');
   await p.reload();await ready(p);assert.equal(await p.locator('html').getAttribute('data-theme'),'cockpit');assert.equal(await p.locator('html').getAttribute('data-boat'),'cata');await p.selectOption('#cb-theme','light');
 });
 await check('Régate : pause en quittant, reprise sans reset',async()=>{
   await go(p,'practice/regate');await p.click('#rgGo');await p.waitForTimeout(100);await go(p,'home');
   const time=await p.evaluate(()=>Regate.debug.B.t);await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>Regate.debug.B.t),time);await go(p,'practice/regate');assert.equal(await p.locator('#rgP').textContent(),'Reprendre');await p.click('#rgStop');
 });
 await check('Tempête et barre aux penons : les chronos ne tournent pas dans une autre vue',async()=>{
   await go(p,'practice/tempete');await p.locator('#tpBox button[data-sc="0"]').click();await p.evaluate(()=>{Tempete.debug.fast=60;});
   await go(p,'home');const n=await p.evaluate(()=>Tempete.G.n);await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>Tempete.G.n),n);
   await go(p,'practice/jeux');await p.click('.cb-onglets [data-jeu=barre]');await p.click('#gGo');await p.waitForTimeout(400);await go(p,'home');const t=await p.locator('#gT').textContent();await p.waitForTimeout(1200);assert.equal(await p.locator('#gT').textContent(),t);await go(p,'practice/jeux');assert.equal(await p.locator('#gGo').textContent(),'Reprendre');await p.click('#gGo');await p.waitForTimeout(1100);assert.notEqual(await p.locator('#gT').textContent(),t);await go(p,'home');
 });
 await check('Débriefing réel quiz, score et erreurs sauvegardés',async()=>{
   await go(p,'practice/quiz');
   for(let i=0;i<12&&await p.locator('#qO button').count();i++){if(!await p.locator('#qO button.right').count())await p.locator('#qO button').first().click();await p.click('#qNext');}
   assert((await p.locator('#cb-debrief').textContent()).includes('Score : '));
   const record=await p.evaluate(()=>JSON.parse(localStorage.getItem('voile-activity')).find(a=>a.module==='quiz'&&Number.isFinite(a.score)));
   assert.equal(record.score+record.errors,record.total);
 });
 await check('Hors ligne : recherche, catalogue, favoris et moteur historique',async()=>{
   await ctx.setOffline(true);await p.reload();await ready(p);await go(p,'learn/noeuds');assert(await p.locator('#noeuds').isVisible());await go(p,'profile/favorites');assert(await p.locator('[href="#/learn/noeuds"]').isVisible());await go(p,'search');await p.fill('#cb-query','noeud');assert(await p.locator('#cb-results [href="#/learn/noeuds"]').count());await go(p,'profile/offline');assert(await p.locator('#offl').isVisible());await ctx.setOffline(false);
 });
 await ctx.close();
 for(const w of [320,390,760,768,1000,1440]){
   const c=await b.newContext({viewport:{width:w,height:844}}),q=await c.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(base+'/');await q.waitForFunction(()=>!!window.CBShell);
   await check('Responsive shell '+w+'px : accueil, catalogues, recherche, réglages',async()=>{
     const g=await q.evaluate(()=>{const n=document.querySelector('.cb-tabs').getBoundingClientRect(),h=document.querySelector('.cb-head').getBoundingClientRect(),f=[...document.querySelectorAll('.cb-tabs a')].map(a=>a.getBoundingClientRect());return {haut:n.top>=h.top&&n.bottom<=h.bottom,bas:Math.abs(n.bottom-innerHeight)<1,ligne:f.every(x=>x.top===f[0].top),marque:document.querySelector('.cb-brand').getBoundingClientRect().right<=f[0].left,loupe:f[4].right<=document.querySelector('.cb-action').getBoundingClientRect().left,gauche:getComputedStyle(document.body).paddingLeft,actions:[...document.querySelectorAll('.cb-head .cb-action')].map(a=>{const r=a.getBoundingClientRect(),x=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return r.width>=44&&r.height>=44&&r.right<=innerWidth&&a.contains(x);}),libre:document.querySelector('.cb-brand').getBoundingClientRect().right<=document.querySelector('.cb-action').getBoundingClientRect().left};});assert.deepEqual([g.actions,g.libre],[[true,true,true],true],'mobile, ordinateur et recherche accessibles');
     assert.equal(g.ligne,true);if(w>=760)assert.deepEqual([g.haut,g.marque,g.loupe,g.gauche],[true,true,true,'0px'],'menu dans la barre du haut');else assert(g.bas,'menu en bas sur téléphone');
     for(const r of ['home','learn','practice','aboard','profile','learn/dossier-vent','aboard/avant-de-larguer','aboard/photo','practice/ouvent','search','profile/favorites','profile/settings','profile/offline','learn/allures','practice/regate','aboard/securite']){await go(q,r);const size=await q.evaluate(()=>({w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert(size.scroll<=size.w+1,r+' '+JSON.stringify(size));}
   });
   await c.close();
 }
 await check('Onglet « Profil » avec un compte, « Connecter » sans compte, tous les contenus présents',async()=>{
   const onglet=q=>q.locator('[data-cb-tab=profile]').textContent(),liens=q=>q.locator('#cb-page .cb-dossiers a').evaluateAll(a=>a.map(x=>x.getAttribute('href')));
   const c=await b.newContext({viewport:{width:320,height:844}}),q=await c.newPage();await q.goto(base+'/#/profile');await q.waitForFunction(()=>!!window.CBShell);
   assert.equal(await onglet(q),'Profil');const avec={};for(const w of [320,760]){await q.setViewportSize({width:w,height:844});await q.waitForFunction(n=>document.querySelectorAll('#cb-page .cb-dossier-ouvert').length===n,w<760?0:5);avec[w]=await liens(q);}await c.close();
   const nu=await chromium.launch();
   try{for(const w of [320,760]){
     const v=await nu.newPage({viewport:{width:w,height:844}});v.on('pageerror',e=>errs.push(e.message));await v.goto(base+'/');await v.waitForFunction(()=>!!window.CBShell);
     await v.click('.cb-w-go button'); // présentation de première visite
     assert.equal(await onglet(v),'Connecter');await v.click('[data-cb-tab=profile]');await v.waitForFunction(()=>CBShell.route()==='profile');
     const sans=await liens(v);assert.equal(sans[0],'#/profile/account');assert.deepEqual([...sans].sort(),[...avec[w]].sort());assert.equal(await v.locator('#cb-page h1').textContent(),'Profil');
     assert(await v.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.cb-tabs a')].every(a=>a.scrollWidth<=a.clientWidth)));
     if(w===760)assert(await v.evaluate(()=>[...document.querySelectorAll('.cb-tabs a')].pop().getBoundingClientRect().right<=document.querySelector('.cb-action').getBoundingClientRect().left),'loupe');
     await v.click('#cb-page .cb-reminder a.cb-primary');await v.waitForSelector('[data-form]');await v.close();
   }}finally{await nu.close();}
 });
 assert.deepEqual(errs,[]);console.log('✓ aucune erreur JavaScript');
}finally{await b.close();await new Promise(r=>server.close(r));}
