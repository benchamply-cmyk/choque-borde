// Comptes : fusion (calcul pur), API serveur (magasin simulé) et parcours réels à deux appareils (Chromium).
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import M from '../app/core/merge.js';
import {createHandler} from '../netlify/functions/progression.mjs';
const root=fileURLToPath(new URL('../app/',import.meta.url));
const check=async(name,fn)=>{await fn();console.log('✓ '+name);};
const J=JSON.stringify;
const merge=(k,b,l,r)=>{const w=v=>v===undefined?{}:{[k]:J(v)};const o=M.records(b===undefined?undefined:w(b),w(l),w(r));assert.deepEqual(o.skipped,[]);assert.deepEqual(JSON.parse(o.toLocal[k]),JSON.parse(o.toRemote[k]));return JSON.parse(o.toLocal[k]);};

/* ---------- Fusion ---------- */
const prog=(xp,b={},st={})=>({xp,b,st});
await check('XP : gains des deux appareils additionnés, sans double compte au premier rattachement',()=>{
  assert.equal(merge('voile-prog',prog(100),prog(130),prog(150)).xp,180);
  assert.equal(merge('voile-prog',undefined,prog(130),prog(150)).xp,150);
  assert.equal(merge('voile-prog',prog(100),prog(100),prog(150)).xp,150);
});
await check('Badges unis (date la plus ancienne), bons choix recalculés',()=>{
  const o=merge('voile-prog',undefined,prog(1,{a:5,b:9},{sc:{x:1,y:0},scGood:1}),prog(1,{a:3,c:7},{sc:{z:1},scGood:1}));
  assert.deepEqual(o.b,{a:3,b:9,c:7});assert.equal(o.st.scGood,2);
});
await check('Remise à zéro volontaire conservée, gains ultérieurs de l’autre appareil aussi',()=>{
  assert.deepEqual(merge('voile-prog',prog(100,{a:1}),prog(0),prog(100,{a:1})),prog(0));
  assert.equal(merge('voile-prog',prog(100,{a:1}),prog(0),prog(120,{a:1})).xp,20);
});
await check('Enregistrement absent = purge, jamais une suppression',()=>{
  const o=M.records({'voile-best':'9'},{},{'voile-best':'9'});assert.equal(o.toLocal['voile-best'],'9');assert.equal(o.toRemote['voile-best'],'9');
});
await check('Records : meilleur temps, meilleur score ; partie Armateur indivisible',()=>{
  assert.equal(merge('voile-regate',undefined,{best:{s:{t:80,g:'a'}},hist:[]},{best:{s:{t:70,g:'b'}},hist:[]}).best.s.t,70);
  assert.equal(merge('voile-escape',undefined,{best:0,done:0},{best:300,done:1}).best,300);
  const a=merge('voile-armateur',{liv:1,or:60,best:{}},{liv:3,or:10,best:{x:{t:9}}},{liv:2,or:500,best:{x:{t:5}}});
  assert.deepEqual([a.liv,a.or,a.best.x.t],[3,10,5]);
});
await check('Favoris : ajout et retrait croisés ; historiques bornés',()=>{
  const ui=f=>({theme:'auto',last:null,favorites:f});
  assert.deepEqual(merge('voile-ui',ui(['a','b']),ui(['b','c']),ui(['a','b','d'])).favorites.sort(),['b','c','d']);
  const ex=n=>Array.from({length:15},(_,i)=>({d:n+i*2,ok:1,n:2}));
  assert.equal(merge('voile-permis',undefined,{ex:ex(0)},{ex:ex(1)}).ex.length,20);
});
const entry=(id,notes)=>({id,notes});
await check('Carnet : entrées des deux appareils, suppression respectée, clôture cohérente',()=>{
  const p=(entries,o={})=>({schema:1,profile:null,selected:'p',passages:[{id:'p',status:'active',closed:null,done:{},entries,watches:[],...o}]});
  const o=merge('voile-voyages',p([entry('1','x'),entry('2','y')]),p([entry('1','x'),entry('3','z')],{status:'closed',closed:'2026-12-30'}),p([entry('1','x2'),entry('2','y'),entry('4','w')]));
  const q=o.passages[0];assert.deepEqual(q.entries.map(e=>e.id).sort(),['1','3','4']);assert.equal(q.entries.find(e=>e.id==='1').notes,'x2');
  assert.deepEqual([q.status,q.closed],['closed','2026-12-30']);
});
await check('Résultat invalide : enregistrement laissé intact des deux côtés',()=>{
  const o=M.records(undefined,{'voile-best':'1'},{'voile-best':'2'},()=>{throw Error('non');});
  assert.deepEqual([o.toLocal['voile-best'],o.toRemote['voile-best'],o.skipped],['1','2',['voile-best']]);
});
await check('Conversations, brouillon et photo jamais synchronisés',()=>{for(const k of ['voile-chat','voile-phPend','voile-coach-draft','cb-prototype-v1'])assert(!M.KEYS.includes(k));});

const trip=(list,o={})=>({schema:1,profile:null,selected:'p',passages:[{id:'p',name:'Essai',from:'',to:'',start:'2026-12-27',days:3,minutes:30,level:'debutant',goals:['bases'],status:'active',closed:null,boat:null,done:{},watches:[],entries:list,...o}]});
const note=(id,notes,photo=null)=>({id,at:'2026-12-27T10:00',zone:'Europe/Paris',lat:null,lon:null,pressure:null,course:null,wind:null,weather:'',sea:'',sails:'',manoeuvre:'',notes,photo});
const PHOTO='data:image/jpeg;base64,AAAA';
await check('Photos du carnet : retirées avant envoi, rendues à leur entrée au retour',()=>{
  const mine=J(trip([note('1','x',PHOTO),note('2','y')])),sent=M.pick({'voile-voyages':mine})['voile-voyages'];
  assert(!sent.includes('data:image'));assert.equal(JSON.parse(sent).passages[0].entries.length,2);
  const back=JSON.parse(M.keepPhotos(J(trip([note('3','z'),note('1','modifiée')])),mine)).passages[0].entries;
  assert.deepEqual(back.map(e=>[e.id,e.notes,e.photo]),[['3','z',null],['1','modifiée',PHOTO]]);
});

/* ---------- Serveur ---------- */
const stores=new Map();
const memory=name=>{
  if(!stores.has(name))stores.set(name,new Map());const m=stores.get(name);
  return {
    async getWithMetadata(k){const v=m.get(k);return v?{data:JSON.parse(v.raw),etag:v.etag,metadata:{}}:null;},
    async setJSON(k,v,o){const cur=m.get(k);if(o.onlyIfNew?cur:cur?.etag!==o.onlyIfMatch)return {modified:false};const etag='"'+randomUUID()+'"';m.set(k,{raw:J(v),etag});return {modified:true,etag};},
    async delete(k){m.delete(k);}
  };
};
const users=new Map(),access=new Map(),refresh=new Map(),mails=[];
const bearer=h=>access.get((h||'').replace('Bearer ',''));
const handler=createHandler({user:async req=>{const u=bearer(req.headers.get('authorization'));return u&&users.has(u.email)?{id:u.id}:null;},store:memory,removeUser:async id=>{for(const [k,u] of users)if(u.id===id)users.delete(k);}});
const prod={deploy:{context:'production'}};
await check('API : origine, jeton, version, clés et taille contrôlés ; aperçus isolés',async()=>{
  const u={id:randomUUID(),email:'api@test'};users.set(u.email,u);access.set('tok',u);
  const call=(method,body,h={},ctx=prod)=>handler(new Request('https://x.test/api/progression',{method,headers:{authorization:'Bearer tok',...h},body:body&&(typeof body==='string'?body:J(body))}),ctx);
  assert.equal((await call('GET',null,{authorization:''})).status,401);
  assert.equal((await call('GET',null,{origin:'https://evil.test'})).status,403);
  assert.equal((await call('POST','{}')).status,405);
  const op=randomUUID(),ok={etag:null,op,records:{'voile-best':'3'}};
  assert.equal((await call('PUT',{...ok,records:{'voile-chat':'[]'}})).status,400);
  assert.equal((await call('PUT',{...ok,records:{'voile-best':'{'}})).status,400);
  assert.equal((await call('PUT','{')).status,400);
  assert.equal((await call('PUT',J(ok)+' '.repeat(3*1024*1024))).status,413);
  const first=await (await call('PUT',ok)).json();assert(first.etag);
  assert.equal((await call('PUT',ok)).status,409);
  assert.equal((await call('PUT',{...ok,etag:'"vieux"'})).status,409);
  assert.equal((await call('PUT',{...ok,etag:first.etag})).status,200);
  assert.deepEqual((await (await call('GET')).json()).ops,[op,op]);
  assert.deepEqual((await (await call('GET',null,{},{deploy:{context:'deploy-preview'}})).json()).records,{});
  const seen=await (await call('GET')).json();
  assert.equal((await call('PUT',{etag:seen.etag,op,records:{'voile-voyages':J(trip([note('1','x',PHOTO)]))}})).status,200);
  assert(!stores.get('progression').get('compte/'+u.id).raw.includes('data:image'));
  assert.equal((await call('DELETE')).status,200);assert(!users.has(u.email));assert.equal(stores.get('progression').size,0);
});

/* ---------- Navigateur ---------- */
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf'};
let enabled=true,dropPut=false,calls=0;
function identity(path,method,body,headers){
  if(!enabled)return [404,'<h1>Not found</h1>'];
  const form=new URLSearchParams(body),json=(()=>{try{return JSON.parse(body);}catch{return {};}})();
  const issue=u=>{const a=randomUUID(),r=randomUUID();access.set(a,u);refresh.set(r,u);return [200,{access_token:a,refresh_token:r,expires_in:3600,token_type:'bearer'}];};
  if(path==='/signup'){if(users.has(json.email))return [400,{code:400,msg:'A user with this email address has already been registered'}];const u={id:randomUUID(),email:json.email,password:json.password,confirmed:false};users.set(u.email,u);mails.push({token:randomUUID(),u});return [200,{id:u.id,email:u.email}];}
  if(path==='/verify'){const m=mails.find(m=>m.token===json.token);if(!m)return [404,{code:404,msg:'Confirmation Token not found'}];mails.splice(mails.indexOf(m),1);m.u.confirmed=true;return issue(m.u);}
  if(path==='/recover'){const u=users.get(json.email);if(u)mails.push({token:randomUUID(),u});return u?[200,{}]:[404,{code:404,msg:'User not found'}];}
  if(path==='/token'){
    if(form.get('grant_type')==='refresh_token'){const u=refresh.get(form.get('refresh_token'));refresh.delete(form.get('refresh_token'));return u&&users.has(u.email)?issue(u):[400,{error:'invalid_grant',error_description:'Invalid Refresh Token'}];}
    const u=users.get(form.get('username'));if(!u||u.password!==form.get('password'))return [400,{error:'invalid_grant',error_description:'No user found with that email, or password invalid.'}];
    return u.confirmed?issue(u):[400,{error:'invalid_grant',error_description:'Email not confirmed'}];
  }
  const u=bearer(headers.authorization);if(!u)return [401,{code:401,msg:'Invalid token'}];
  if(path==='/logout')return [204,''];
  if(path==='/user'){if(method==='PUT')u.password=json.password;return [200,{id:u.id,email:u.email}];}
  return [404,{code:404,msg:'?'}];
}
const server=createServer(async(req,res)=>{
  let path=new URL(req.url,'http://localhost').pathname,body='';for await(const c of req)body+=c;
  if(path.startsWith('/.netlify/identity')||path.startsWith('/api/'))calls++;
  if(path.startsWith('/.netlify/identity')){const [s,d]=identity(path.slice(18),req.method,body,req.headers);res.writeHead(s,{'Content-Type':typeof d==='string'?'text/html':'application/json'});res.end(typeof d==='string'?d:J(d));return;}
  if(path==='/api/hadock'&&req.method==='GET'){const u=bearer(req.headers.authorization);res.writeHead(u?200:401,{'Content-Type':'application/json'});res.end(J(u?{autorise:u===users.get(captain)}:{error:'?'}));return;}
  if(path==='/api/progression'){
    const r=await handler(new Request('http://'+req.headers.host+req.url,{method:req.method,headers:req.headers,body:body||undefined}),prod);
    if(dropPut&&req.method==='PUT'){dropPut=false;req.socket.destroy();return;}
    res.writeHead(r.status,{'Content-Type':'application/json'});res.end(await r.text());return;
  }
  if(path.endsWith('/'))path+='index.html';const file=resolve(root,'.'+path);
  if(!file.startsWith(resolve(root)+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(file));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,b=await chromium.launch(),errs=[];
const device=async(seed={})=>{
  const ctx=await b.newContext({viewport:{width:390,height:844}}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto(base+'/manifest.webmanifest');await p.evaluate(s=>{for(const [k,v] of Object.entries(s))localStorage.setItem(k,JSON.stringify(v));},seed);
  await p.goto(base+'/#/profile/account');await p.waitForSelector('[data-form]');
  if(!await p.$('[data-form=login]'))await p.click('[data-go=login]');return p;
};
const login=async(p,mail,password='motdepasse-1')=>{await p.fill('[name=email]',mail);await p.fill('[name=password]',password);await p.click('[data-form=login] button.p');};
const synced=p=>p.waitForFunction(()=>/^Synchronisé/.test(document.querySelector('[data-status]')?.textContent||''));
const sync=async p=>{await p.evaluate(()=>CBAccount.sync());};
const raw=(p,k)=>p.evaluate(k=>JSON.parse(CBStorage.read(k)),k);
const left=p=>p.evaluate(()=>[...Object.keys(localStorage),...Object.keys(sessionStorage)].filter(k=>/^(voile-|cb-)/.test(k)&&!['voile-ui','cb-account-epoch'].includes(k)));
const logout=async p=>{await p.click('[data-do=logout]');await Promise.all([p.waitForEvent('load'),p.click('[data-do=logout]')]);await p.waitForSelector('[data-form]');};
const gain=(p,n)=>p.evaluate(n=>CB.gain(n),n);
const cloud=mail=>{const v=stores.get('progression').get('compte/'+users.get(mail).id);return v&&JSON.parse(v.raw).records;};
const xp=async p=>(await raw(p,'voile-prog')).xp;
const ben='ben@test.fr',captain='capitaine@test.fr';
try{
  await check('Comptes non activés sur Netlify : message clair, aucun appel sans action',async()=>{
    enabled=false;const p=await device();assert.equal(calls,0);
    await login(p,ben);await p.waitForFunction(()=>/pas encore ouverts/.test(document.querySelector('[data-notice]').textContent));enabled=true;await p.context().close();
  });
  await check('Hadock dans le Profil : compte autorisé seulement, gardé hors ligne, retiré à la déconnexion',async()=>{
    for(const mail of [captain,'equipier@test.fr'])users.set(mail,{id:randomUUID(),email:mail,password:'motdepasse-1',confirmed:true});
    const link='#cb-page a[href="/hadock/index.html"]',known=p=>p.waitForFunction(()=>JSON.parse(localStorage.getItem('cb-account'))?.hadockAt);
    const show=async p=>{await p.evaluate(()=>{location.hash='#/profile';});await p.waitForFunction(()=>CBShell.route()==='profile');};
    const p=await device();await show(p);assert.equal(await p.locator(link).count(),0);
    await p.evaluate(()=>{location.hash='#/profile/account';});await p.waitForSelector('[data-form]');
    await login(p,captain);await known(p);await show(p);await p.waitForSelector(link);
    await p.click(link);await p.waitForURL(/hadock/);await p.click('a.back');await p.waitForSelector(link);
    await p.context().setOffline(true);await p.evaluate(()=>CBAccount.sync());await show(p);assert.equal(await p.locator(link).count(),1);
    await p.context().setOffline(false);await p.evaluate(()=>{location.hash='#/profile/account';});await p.waitForSelector('[data-do=logout]');await logout(p);
    await show(p);assert.equal(await p.locator(link).count(),0);await p.context().close();
    const q=await device();await login(q,'equipier@test.fr');await known(q);await show(q);assert.equal(await q.locator(link).count(),0);await q.context().close();
    stores.get('progression').clear(); // comptes propres à ce contrôle
  });
  const phone=await device({'voile-prog':prog(200,{assidu:5}),'voile-vus':{allures:1,vent:1},'voile-chat':[{role:'user',content:'secret'}]});
  await check('Inscription, confirmation par e-mail sans connexion automatique, reprise de la progression locale',async()=>{
    await phone.click('[data-go=signup]');await phone.fill('[name=email]',ben);await phone.fill('[name=password]','motdepasse-1');await phone.click('[data-form=signup] button.p');
    await phone.waitForFunction(()=>/Compte créé/.test(document.querySelector('[data-notice]').textContent));
    await login(phone,ben);await phone.waitForFunction(()=>/pas encore confirmée/.test(document.querySelector('[data-notice]').textContent));
    const token=mails[0].token;await phone.goto(base+'/?mail=1#confirmation_token='+token);
    await phone.waitForFunction(()=>/Adresse confirmée/.test(document.querySelector('[data-notice]')?.textContent||''));
    assert(!phone.url().includes(token));assert.equal(await phone.evaluate(()=>localStorage.getItem('cb-account')),null);
    await login(phone,ben);await synced(phone);
    assert.equal(JSON.parse(cloud(ben)['voile-prog']).xp,200);assert(!('voile-chat' in cloud(ben)));assert.equal(await xp(phone),200);
  });
  let mac=await device({'voile-type':'cata'});
  await check('Deuxième appareil : progression retrouvée après connexion',async()=>{
    await Promise.all([mac.waitForEvent('load'),login(mac,ben)]);await synced(mac);
    assert.equal(await xp(mac),200);assert.equal((await raw(mac,'voile-vus')).allures,1);assert((await mac.evaluate(()=>CB.stats().xp))>=200);
  });
  await check('Gains simultanés, dont un hors ligne : additionnés ; bandeau puis récupération',async()=>{
    await phone.context().setOffline(true);await gain(phone,30);await sync(phone);assert.match(await phone.textContent('[data-status]'),/reste sur l’appareil/);
    await gain(mac,50);await sync(mac);assert.equal(JSON.parse(cloud(ben)['voile-prog']).xp,250);
    await phone.context().setOffline(false);await phone.waitForSelector('#cb-account-banner');
    assert.equal(await xp(phone),230);await gain(phone,5);
    await Promise.all([phone.waitForEvent('load'),phone.click('#cb-account-banner button')]);await synced(phone);
    assert.equal(await xp(phone),285);assert.equal(JSON.parse(cloud(ben)['voile-prog']).xp,285);
  });
  await check('Carnet entre appareils : notes échangées, photo gardée sur son appareil, noms d’équipiers transmis',async()=>{
    const watch={id:'w',from:'2026-12-27T20:00',to:'2026-12-27T22:00',zone:'Europe/Paris',person:'Camille',notes:''};
    await phone.evaluate(v=>CBStorage.writeRaw('voile-voyages',v),J(trip([note('1','x',PHOTO)],{watches:[watch]})));await sync(phone);
    assert(!cloud(ben)['voile-voyages'].includes('data:image'));assert(cloud(ben)['voile-voyages'].includes('Camille'));
    await Promise.all([mac.waitForEvent('load'),mac.evaluate(()=>{CBAccount.sync({apply:true});})]);await synced(mac);
    const got=await raw(mac,'voile-voyages');assert.equal(got.passages[0].entries[0].photo,null);
    got.passages[0].entries[0].notes='corrigée';got.passages[0].entries.push(note('2','du Mac'));
    await mac.evaluate(v=>CBStorage.writeRaw('voile-voyages',v),J(got));await sync(mac);
    await Promise.all([phone.waitForEvent('load'),phone.evaluate(()=>{CBAccount.sync({apply:true});})]);await synced(phone);
    const e=(await raw(phone,'voile-voyages')).passages[0].entries;assert.deepEqual(e.map(x=>[x.id,x.notes,x.photo]),[['1','corrigée',PHOTO],['2','du Mac',null]]);
    await sync(phone);assert(!cloud(ben)['voile-voyages'].includes('data:image'));
  });
  await check('Réponse perdue après envoi : aucun gain compté deux fois',async()=>{
    await gain(phone,10);dropPut=true;await sync(phone);assert.equal(dropPut,false);await sync(phone);await sync(phone);
    assert.equal(JSON.parse(cloud(ben)['voile-prog']).xp,295);assert.equal(await xp(phone),295);
  });
  await check('Ouverture de l’accueil : progression de l’autre appareil appliquée seule',async()=>{
    await mac.evaluate(()=>localStorage.setItem('cb-account-epoch','0'));
    await mac.goto(base+'/manifest.webmanifest');await mac.goto(base+'/');
    await mac.waitForFunction(()=>{try{return JSON.parse(localStorage.getItem('voile-prog')).xp===295&&CB.stats().xp>=295;}catch{return false;}});
  });
  await check('Purge complète de l’appareil : reconnexion sans perte pour le compte',async()=>{
    await mac.context().close();mac=await device();await gain(mac,2);
    await Promise.all([mac.waitForEvent('load'),login(mac,ben)]);await synced(mac);assert.equal(await xp(mac),295);assert.equal(JSON.parse(cloud(ben)['voile-prog']).xp,295);
  });
  await check('Purge partielle : synchronisation bloquée tant que la récupération est en attente',async()=>{
    await mac.evaluate(()=>localStorage.removeItem('voile-prog'));await mac.reload();await mac.evaluate(()=>CBStorage.ready);
    assert(await mac.evaluate(()=>CBStorage.held()));await gain(mac,1);await sync(mac);
    assert.match(await mac.evaluate(()=>CBAccount.status().error),/Récupération/);assert.equal(JSON.parse(cloud(ben)['voile-prog']).xp,295);
    await mac.context().close();
  });
  await check('Autre compte sur le même appareil : choix explicite, puis remplacement complet',async()=>{
    // Session de Ben perdue alors que sa progression est encore là : seul cas où un autre compte trouve des données.
    await phone.evaluate(()=>localStorage.removeItem('cb-account'));await phone.reload();assert.equal(await phone.evaluate(()=>CBStorage.mode()),'grace');assert.equal(await xp(phone),295);
    if(!await phone.$('[data-form=login]'))await phone.click('[data-go=login]');
    users.set('ami@test.fr',{id:randomUUID(),email:'ami@test.fr',password:'motdepasse-1',confirmed:true});
    await login(phone,'ami@test.fr');await phone.waitForSelector('[data-do=replace]');await sync(phone);assert.equal(cloud('ami@test.fr'),undefined);
    await Promise.all([phone.waitForEvent('load'),phone.click('[data-do=replace]')]);await synced(phone);
    assert((await raw(phone,'voile-prog'))===null||(await xp(phone))<295);assert.equal(await phone.evaluate(()=>localStorage.getItem('voile-chat')),null);
    assert.equal(JSON.parse(cloud(ben)['voile-prog']).xp,295);
  });
  await check('Session expirée puis suppression du compte',async()=>{
    refresh.clear();await phone.evaluate(()=>{const s=JSON.parse(localStorage.getItem('cb-account'));localStorage.setItem('cb-account',JSON.stringify({...s,exp:0}));});
    await sync(phone);assert.match(await phone.evaluate(()=>CBAccount.status().error),/Reconnecte-toi/);
    await phone.reload();await login(phone,'ami@test.fr');await synced(phone);
    await phone.click('[data-do=remove]');assert(users.has('ami@test.fr'));await Promise.all([phone.waitForEvent('load'),phone.click('[data-do=remove]')]);await phone.waitForSelector('[data-form=signup]');
    assert.deepEqual((await left(phone)).filter(k=>k==='cb-account'||k==='cb-grace'),[]);assert.equal(await phone.evaluate(()=>CBStorage.mode()),'guest');
    assert(!users.has('ami@test.fr'));assert.equal(stores.get('progression').size,1);
  });
  await check('Sans compte : utilisable et gardé au rechargement, rien après fermeture',async()=>{
    const ctx=await b.newContext({viewport:{width:390,height:844}});let p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
    await p.goto(base+'/');await p.waitForSelector('.cb-reminder');assert.match(await p.textContent('.cb-reminder'),/rien n’est gardé/);
    await gain(p,40);const before=await xp(p);await p.reload();await p.evaluate(()=>CBStorage.ready);assert.equal(await xp(p),before);
    assert.deepEqual(await p.evaluate(()=>Object.keys(localStorage).filter(k=>/^(voile-|cb-)/.test(k))),[]);
    assert.equal(await p.evaluate(()=>new Promise(r=>{const o=indexedDB.open('choque-borde-storage');o.onsuccess=()=>{const q=o.result.transaction('snapshots').objectStore('snapshots').count();q.onsuccess=()=>{o.result.close();r(q.result);};};})),0);
    const copy=await p.evaluate(()=>CBStorage.exportData());await p.evaluate(()=>CB.gain(5));await p.evaluate(c=>CBStorage.restore(c),copy);assert.equal(await xp(p),before);
    await p.close();p=await ctx.newPage();await p.goto(base+'/');await p.evaluate(()=>CBStorage.ready);assert(((await raw(p,'voile-prog'))?.xp||0)<before);await ctx.close();
  });
  await check('Progression antérieure sans compte : gardée 30 jours avec date affichée, puis effacée partout',async()=>{
    const p=await device({'voile-prog':prog(120)});assert.equal(await p.evaluate(()=>CBStorage.mode()),'grace');
    assert.match(await p.textContent('.cb-reminder'),/sera effacée de cet appareil le \d/);assert.equal(await xp(p),120);
    const age=d=>p.evaluate(d=>localStorage.setItem('cb-grace',Date.now()-d*86400000),d);
    await age(29);await p.reload();assert.equal(await xp(p),120);
    await age(31);await p.reload();await p.evaluate(()=>CBStorage.ready);assert.equal(await p.evaluate(()=>CBStorage.mode()),'guest');
    assert.equal(await p.evaluate(()=>localStorage.getItem('voile-prog')),null);await p.reload();await p.evaluate(()=>CBStorage.ready);assert.equal(await p.evaluate(()=>CBStorage.mode()),'guest');await p.context().close();
  });
  await check('Visite sans compte puis inscription, fermeture et connexion : progression ajoutée au compte',async()=>{
    const p=await device();await gain(p,60);const had=await xp(p);await p.click('[data-go=signup]');
    await p.fill('[name=email]','neuf@test.fr');await p.fill('[name=password]','motdepasse-1');
    await Promise.all([p.waitForEvent('load'),p.click('[data-form=signup] button.p')]);await p.waitForFunction(()=>/Compte créé/.test(document.querySelector('[data-notice]')?.textContent||''));
    assert.equal(await xp(p),had);users.get('neuf@test.fr').confirmed=true;
    const q=await p.context().newPage();await p.close();await q.goto(base+'/#/profile/account');await q.waitForSelector('[data-form]');if(!await q.$('[data-form=login]'))await q.click('[data-go=login]');
    await login(q,'neuf@test.fr');await synced(q);assert.equal(JSON.parse(cloud('neuf@test.fr')['voile-prog']).xp,had);assert.equal(await q.evaluate(()=>localStorage.getItem('cb-grace')),null);
    // Hors ligne puis session expirée : tout reste sur l'appareil, déconnexion refusée tant que rien n'est envoyé.
    await gain(q,7);await q.context().setOffline(true);await q.click('[data-do=logout]');await q.click('[data-do=logout]');
    await q.waitForFunction(()=>/Synchronisation impossible/.test(document.querySelector('[data-notice]').textContent));assert.equal(await xp(q),had+7);await q.context().setOffline(false);
    await q.evaluate(()=>{const s=JSON.parse(localStorage.getItem('cb-account'));localStorage.setItem('cb-account',JSON.stringify({...s,access:null,refresh:null}));});
    await q.reload();assert.equal(await q.evaluate(()=>CBStorage.mode()),'account');assert.equal(await xp(q),had+7);assert.equal(await q.$('.cb-reminder'),null);
    await login(q,'neuf@test.fr');await synced(q);
    const other=await q.context().newPage();await other.goto(base+'/#/profile/account');await other.waitForSelector('[data-status]');
    await Promise.all([other.waitForEvent('load'),logout(q)]);assert.equal(JSON.parse(cloud('neuf@test.fr')['voile-prog']).xp,had+7);
    for(const x of [q,other]){await x.evaluate(()=>CBStorage.ready);assert.equal(await x.evaluate(()=>CBStorage.mode()),'guest');assert(((await raw(x,'voile-prog'))?.xp||0)<had);}
    await q.context().close();
  });
  await check('Mot de passe oublié',async()=>{
    await phone.click('[data-go=login]');
    await phone.click('[data-go=recover]');await phone.fill('[name=email]','inconnu@test.fr');await phone.click('[data-form=recover] button.p');await phone.waitForFunction(()=>/Si un compte existe/.test(document.querySelector('[data-notice]').textContent));
    await phone.click('[data-go=recover]');await phone.fill('[name=email]',ben);await phone.click('[data-form=recover] button.p');await phone.waitForFunction(()=>/lien vient de partir/.test(document.querySelector('[data-notice]').textContent));
    await phone.goto(base+'/?mail=2#recovery_token='+mails.at(-1).token);await phone.waitForSelector('[data-form=password]');
    await phone.fill('[name=password]','nouveau-mot-2');await phone.click('[data-form=password] button.p');await phone.waitForSelector('[data-form=login]');
    await login(phone,ben,'motdepasse-1');await phone.waitForFunction(()=>/incorrect/.test(document.querySelector('[data-notice]').textContent));
  });
  assert.deepEqual(errs,[]);console.log('Comptes : OK');
}finally{await b.close();server.close();}
