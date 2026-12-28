import {avecCompte} from './compte.mjs';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../app/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf'};
const check=async(n,f)=>{await f();console.log('✓ '+n);};
createRequire(import.meta.url)('../app/modules/securite-bord.js');
const D=globalThis.CBSecuriteData,M=createRequire(import.meta.url)('../app/core/merge.js'),J=JSON.stringify;
const fiche=(places={},boat={},checked='')=>({...D.empty(),boat:{...D.empty().boat,...boat},places,checked});

await check('Validation : identité, emplacements, repère inconnu d’une version plus récente gardé',()=>{
 D.validate(D.empty());D.validate(fiche({vhf:'Table à cartes',futur:'x'},{name:'Essai',callsign:'FAB1234',mmsi:'123456789',people:'5'},'2027-01-02'));
 for(const bad of [fiche({},{mmsi:'12'}),fiche({},{callsign:'FAB 12'}),fiche({},{people:'0'}),fiche({vhf:'x'.repeat(201)}),fiche({'<b>':'x'}),fiche({},{},'2027-02-30'),{...D.empty(),autre:1},null])assert.throws(()=>D.validate(bad));
});
await check('Appel de détresse : nom trois fois, indicatif épelé, trous visibles si la fiche est vide',()=>{
 const t=D.mayday({name:'Essai',callsign:'FAB1234',people:'5'}).join('\n');
 assert.match(t,/Ici Essai, Essai, Essai, indicatif Foxtrot Alfa Bravo 1 2 3 4\./);assert.match(t,/5 personnes à bord/);
 assert.match(D.mayday(D.empty().boat).join('\n'),/\[nom du bateau\].*\n.*latitude.*\n.*Nombre de personnes/s);
 assert.match(D.text(fiche({vhf:'Table à cartes'})),/VHF fixe et touche de détresse ASN : Table à cartes[\s\S]*Radeau de survie : À REPÉRER/);
});
await check('Compte : la fiche se synchronise, chaque appareil peut remplir une partie',()=>{
 assert(M.KEYS.includes(D.KEY));
 const base=J(fiche({vhf:'Table'})),a=J(fiche({vhf:'Table',radeau:'Jupe bâbord'})),b=J(fiche({vhf:'Table',gaz:'Coffre avant'},{name:'Essai'}));
 const r=M.records({[D.KEY]:base},{[D.KEY]:a},{[D.KEY]:b},(k,raw)=>D.validate(JSON.parse(raw)));
 assert.deepEqual(r.skipped,[]);assert.deepEqual(JSON.parse(r.toLocal[D.KEY]),fiche({vhf:'Table',radeau:'Jupe bâbord',gaz:'Coffre avant'},{name:'Essai'}));
});
await check('Aucun vrai bateau dans le code publié',()=>{const s=readFileSync(resolve(root,'modules/securite-bord.js'),'utf8');assert(!/\b\d{9}\b/.test(s));assert(!/anchi/i.test(s));});

let posts=0;
const server=createServer((req,res)=>{if(req.method==='POST')posts++;let path=new URL(req.url,'http://localhost').pathname;if(path.endsWith('/'))path+='index.html';const file=resolve(root,'.'+path);if(!file.startsWith(resolve(root)+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(file));});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
let b;try{
 b=avecCompte(await chromium.launch());const ctx=await b.newContext({viewport:{width:390,height:844}});await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 let p=await ctx.newPage();const errors=[];const suivre=()=>{p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());};suivre();
 const ready=()=>p.waitForFunction(()=>window.CBShell&&window.CBOffline?.status()?.ready===true,null,{timeout:30000});
 const act=a=>p.locator('[data-secu='+a+']').click();
 await p.goto(base+'/#/aboard');await ready();
 await check('Accès depuis À bord et depuis la page Sécurité, 30 modules inchangés',async()=>{
  assert.equal(await p.evaluate(()=>CBShell.catalog.length),30);
  await p.locator('#cb-page a[href="#/aboard/securite-bord"]').click();await p.locator('.cb-secu').waitFor();
  assert.match(await p.title(),/Fiche sécurité/);assert.equal(await p.locator('.cb-secu-todo').count(),D.ids.length);
  await p.evaluate(()=>location.hash='#/aboard/securite');await p.locator('#securite a[href="#/aboard/securite-bord"]').click();await p.locator('.cb-secu').waitFor();
 });
 await check('Saisie : MMSI faux refusé sans rien perdre, puis fiche enregistrée et texte neutralisé',async()=>{
  await act('edit');await p.fill('[name=b-name]','Essai');await p.fill('[name=b-callsign]','fab 1234');await p.fill('[name=b-mmsi]','123');await p.fill('[name=p-radeau]','<b>Jupe</b> bâbord');
  await p.getByRole('button',{name:'Enregistrer'}).click();assert.match(await p.locator('.cb-secu [role=alert]').textContent(),/9 chiffres/);assert.equal(await p.inputValue('[name=p-radeau]'),'<b>Jupe</b> bâbord');
  await p.fill('[name=b-mmsi]','123 456 789');await p.getByRole('button',{name:'Enregistrer'}).click();await p.locator('.cb-secu-id').waitFor();
  const t=await p.locator('.cb-secu').textContent();assert.match(t,/FAB1234/);assert.match(t,/123456789/);assert.match(t,/<b>Jupe<\/b> bâbord/);assert.match(t,/pas encore vérifiés/);
 });
 await check('Vérification datée, effacée dès que la fiche change',async()=>{
  await act('check');assert.match(await p.locator('.cb-secu').textContent(),/vérifiés à bord le/);
  await act('edit');await p.getByRole('button',{name:'Enregistrer'}).click();assert.match(await p.locator('.cb-secu').textContent(),/vérifiés à bord le/,'rien de changé : la date reste');
  await act('edit');await p.fill('[name=p-gaz]','Coffre avant');await p.getByRole('button',{name:'Enregistrer'}).click();assert.match(await p.locator('.cb-secu').textContent(),/pas encore vérifiés/);
 });
 await check('Export JSON : fiche comprise, fiche abîmée refusée',async()=>{
  assert(await p.evaluate(async()=>{await CBStorage.flush();const x=CBStorage.exportData();CBStorage.validate(x);if(!x.records['voile-securite'])return false;const bad=structuredClone(x);bad.records['voile-securite']='{"schema":2}';try{CBStorage.validate(bad);return false;}catch{return true;}}));
 });
 await check('Relance hors ligne : la fiche est là, aucun envoi',async()=>{
  await ctx.setOffline(true);await p.close();p=await ctx.newPage();suivre();await p.goto(base+'/#/aboard/securite-bord');await p.locator('.cb-secu-id').waitFor();
  assert.match(await p.locator('.cb-secu').textContent(),/Essai[\s\S]*Coffre avant/);assert.equal(posts,0);
 });
 await check('Aucun débordement de 320 à 1280 px, lecture et saisie',async()=>{
  for(const w of [320,390,768,1280]){await p.setViewportSize({width:w,height:844});for(const mode of ['view','form']){if(mode==='form')await act('edit');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+' '+mode);if(process.env.CAPTURES&&w===390)await p.screenshot({path:process.env.CAPTURES+'/'+mode+'.png',fullPage:true});if(mode==='form')await act('cancel');}}
 });
 await check('Aucune erreur JavaScript',()=>assert.deepEqual(errors,[]));
}finally{await b?.close();server.close();}
