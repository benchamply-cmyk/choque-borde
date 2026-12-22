import {avecCompte} from './compte.mjs';
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { resolve, extname, sep } from 'node:path';
import { existsSync, statSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../app/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain'};
const server=createServer((req,res)=>{let p=new URL(req.url,'http://localhost').pathname;if(p.endsWith('/'))p+='index.html';const f=resolve(root,'.'+p);if(!f.startsWith(resolve(root)+sep)||!existsSync(f)||!statSync(f).isFile()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':types[extname(f)]||'application/octet-stream'});res.end(readFileSync(f));});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=avecCompte(await chromium.launch());
const errors=[];
const ready=page=>page.waitForFunction(()=>window.CBShell&&window.CBOffline?.status()?.ready===true,{},{timeout:30000});
const route=async(page,r)=>{await page.evaluate(x=>location.hash='#/'+x,r);await page.waitForFunction(x=>CBShell.route()===x,r);};
const noOverflow=async(page,label)=>{const s=await page.evaluate(()=>({w:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert(s.scroll<=s.w+1,label+' '+JSON.stringify(s));};
try{
 for(const width of [320,390,768,1440]){
   const ctx=await browser.newContext({viewport:{width,height:844},acceptDownloads:true});const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base+'/');await ready(p);assert.equal(await p.locator('.cb-universes [data-universe]').count(),6);
   assert.equal(await p.locator('.cb-universes [href="#/aboard/traversee"]').count(),1);assert.equal(await p.locator('[data-voyage-active]').count(),0);assert.equal(await p.locator('.cb-tabs a').count(),5);
   for(const theme of ['light','dark','cockpit']){
     await route(p,'profile/settings');await p.selectOption('#cb-theme',theme);await route(p,'home');await noOverflow(p,width+' '+theme);
     assert.equal(await p.locator('html').getAttribute('data-theme'),theme);
     assert(await p.locator('.cb-home-hero .cb-primary').isVisible());
     if(process.env.CB_SCREENSHOTS&&(width===390||width===1440))await p.screenshot({path:process.env.CB_SCREENSHOTS+'/home-'+width+'-'+theme+'.png',fullPage:true});
     for(const r of ['learn/academy','practice/performance','aboard/boat-master','aboard/coach-studio','aboard/traversee','learn/ocean-life']){
       await route(p,r);await noOverflow(p,width+' '+theme+' '+r);
     }
   }
   await p.goto(base+'/v1/identity.html');await noOverflow(p,width+' brand lab');
   assert.equal(await p.locator('[data-mark]').count(),8);assert.equal(await p.locator('[data-pal]').count(),4);
   assert.equal(await p.locator('[data-mark="5"]').getAttribute('aria-pressed'),'true');assert(await p.locator('#sampleMark img').isVisible());
   const rgba=await p.locator('#sampleMark img').evaluate(async img=>{await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);return {corner:ctx.getImageData(0,0,1,1).data[3],center:ctx.getImageData(268,268,1,1).data[3]};});assert.deepEqual(rgba,{corner:0,center:255});
   const [original]=await Promise.all([p.waitForEvent('download'),p.locator('[data-download="5"]').click()]);assert.equal(original.suggestedFilename(),'rope-horizon-transparent.png');
   for(let i=0;i<8;i++){await p.locator('[data-mark="'+i+'"]').click();assert.equal(await p.locator('[data-mark="'+i+'"]').getAttribute('aria-pressed'),'true');}
   for(let i=0;i<4;i++){await p.locator('[data-pal="'+i+'"]').click();assert.equal(await p.locator('[data-pal="'+i+'"]').getAttribute('aria-pressed'),'true');}
   const [download]=await Promise.all([p.waitForEvent('download'),p.locator('[data-download="7"]').click()]);assert.equal(download.suggestedFilename(),'choque-borde-logo-8.svg');
   assert.equal(await p.locator('#sizes .size').count(),3);
   if(process.env.CB_SCREENSHOTS&&width===390){await p.locator('[data-pal="0"]').click();await p.screenshot({path:process.env.CB_SCREENSHOTS+'/brand-390.png',fullPage:true});}
   await ctx.setOffline(true);await p.goto(base+'/');await ready(p);assert.equal(await p.locator('.cb-universes [data-universe]').count(),6);
   await ctx.close();console.log('✓ V2.1 : '+width+'px, trois thèmes, six univers, 8 logos, export SVG, hors ligne');
 }
 assert.deepEqual(errors,[]);console.log('✓ Aucune erreur JavaScript');
} finally { await browser.close(); await new Promise(r=>server.close(r)); }
