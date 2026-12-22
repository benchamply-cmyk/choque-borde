// Page « Installer l'app » : lien direct, partage depuis le Livret, application installée, hors ligne (Chromium).
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../app/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain'};
const server=createServer((req,res)=>{
  let p=new URL(req.url,'http://localhost').pathname;if(p.endsWith('/'))p+='index.html';
  const file=resolve(root,'.'+p);
  if(!file.startsWith(resolve(root)+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(file));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,b=await chromium.launch();
const check=async(name,fn)=>{await fn();console.log('✓ '+name);};
const safari='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
const errors=[];
const open=async(path,{init,...o}={})=>{
  const c=await b.newContext({viewport:{width:390,height:844},userAgent:safari,...o});if(init)await c.addInitScript(init);
  const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/\/(api|\.netlify)\//.test(r.url()))errors.push(r.status()+' '+r.url());});
  await p.goto(base+path);return p;
};
const installed=()=>Object.defineProperty(navigator,'standalone',{value:true});
try{
  await check('Lien direct : cinq étapes, QR code, aucun débordement (320 à 1280 px)',async()=>{
    for(const width of [320,390,768,1280]){
      const p=await open('/installer/',{viewport:{width,height:844}});
      assert.equal(await p.locator('.step').count(),5);assert(await p.locator('.qr svg').isVisible());
      assert(await p.locator('[data-inapp]').isHidden());assert(await p.locator('[data-back]').isHidden());
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'débordement '+width);
      await p.context().close();
    }
  });
  await check('Manifeste lié : l’application installée depuis cette page démarre sur l’accueil',async()=>{
    const p=await open('/installer/');
    assert.equal(await p.evaluate(async()=>{const u=document.querySelector('link[rel=manifest]').href;return new URL((await (await fetch(u)).json()).start_url,u).pathname;}),'/index.html');
    await p.context().close();
  });
  await check('Navigateur intégré (Instagram, vue web iOS) : avertissement affiché',async()=>{
    for(const userAgent of [safari+' Instagram 400.0',safari.replace(/ Version.*? Mobile/,' Mobile').replace(/ Safari.*/,'')]){
      const p=await open('/installer/',{userAgent});assert(await p.locator('[data-inapp]').isVisible(),userAgent);await p.context().close();
    }
  });
  await check('Application installée : adresse d’installation renvoyée vers l’accueil',async()=>{
    const p=await open('/installer/',{init:installed});await p.waitForURL(base+'/index.html*');await p.waitForFunction(()=>window.CBShell);await p.context().close();
  });
  await check('Livret > Partager l’app : QR code en premier, retour au Livret, y compris hors ligne',async()=>{
    const p=await open('/#/profile',{init:installed});
    await p.waitForFunction(()=>window.CBOffline?.status()?.ready===true,null,{timeout:30000});
    await p.context().setOffline(true);
    await p.click('a[href="/installer/index.html?partage"]');await p.waitForURL('**/installer/index.html?partage');
    assert(await p.evaluate(()=>!!(document.querySelector('.share').compareDocumentPosition(document.querySelector('.guide'))&4)));
    assert(await p.locator('.qr svg').isVisible());
    await p.click('[data-back]');await p.waitForFunction(()=>window.CBShell?.route()==='profile');
    await p.context().close();
  });
  await check('Copie du lien de production',async()=>{
    const p=await open('/installer/',{permissions:['clipboard-read','clipboard-write']});
    await p.click('.share [data-copy]');assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),'https://choque-borde.netlify.app/installer/');
    await p.context().close();
  });
  await check('Aucune erreur JavaScript ni ressource manquante',()=>assert.deepEqual(errors,[]));
}finally{await b.close();await new Promise(r=>server.close(r));}
