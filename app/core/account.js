// Compte facultatif (Netlify Identity) et synchronisation de la progression.
// Avec un compte, l'appareil reste la référence, même hors ligne ou session expirée. Sans compte, rien n'est gardé
// après la fermeture (voir les modes dans storage.js).
(function(){
'use strict';
if(window.CB_USE_LEGACY)return;
const M=window.CBMerge,SESSION='cb-account',OWNER='cb-account-owner',EPOCH='cb-account-epoch',NOTICE='cb-account-notice',ROUTE='#/profile/account';
const DELAY=30000,MIN_PASSWORD=10;
// Préférences : récupérées au prochain chargement, sans déranger l'utilisateur.
const QUIET=['voile-ui','voile-bord','voile-coach-plan','voile-type'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>crypto.randomUUID();
const get=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const session=()=>get(SESSION);
const patch=o=>{const s=session();if(s)put(SESSION,{...s,...o});};
class Failure extends Error{constructor(message,kind){super(message);this.kind=kind;}}

/* ---------- Jetons reçus par e-mail ---------- */
// Retirés de l'adresse avant tout affichage. Le lien ne connecte jamais tout seul :
// un lien piégé rattacherait sinon la progression de l'appareil au compte d'un autre.
let callback=null;
{
  const h=new URLSearchParams(location.hash.slice(1));
  for(const k of ['confirmation_token','recovery_token'])if(h.get(k))callback={type:k.split('_')[0],token:h.get(k)};
  if(callback)history.replaceState(null,'',location.pathname+location.search+ROUTE);
}

/* ---------- Identity ---------- */
async function request(url,options={}){
  try{return await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(20000),...options});}
  catch{throw new Failure('Connexion impossible. Ta progression reste sur l’appareil.','offline');}
}
const messages=[
  [/not confirmed/i,'Adresse e-mail pas encore confirmée. Ouvre le lien reçu par e-mail, puis connecte-toi.'],
  [/no user found|invalid.*password|invalid_grant/i,'E-mail ou mot de passe incorrect.'],
  [/already (been )?registered|already exists/i,'Un compte existe déjà avec cette adresse. Connecte-toi ou demande un nouveau mot de passe.'],
  [/signups? not allowed|disabled/i,'Les inscriptions sont fermées pour le moment.'],
  [/rate limit/i,'Trop de demandes. Réessaie dans 15 minutes.'],
  [/validate email|invalid.*email/i,'Adresse e-mail invalide.'],
  [/expired|token.*(invalid|not found)|not found/i,'Ce lien a expiré ou a déjà servi. Demande un nouveau lien.']
];
async function identity(path,{body,token,form,keepalive,method='POST'}={}){
  const headers={};
  if(token)headers.Authorization='Bearer '+token;
  if(form)headers['Content-Type']='application/x-www-form-urlencoded';else if(body)headers['Content-Type']='application/json';
  const r=await request('/.netlify/identity'+path,{method,headers,keepalive,body:form?new URLSearchParams(form).toString():body&&JSON.stringify(body)});
  const isJson=(r.headers.get('content-type')||'').includes('json'),data=isJson?await r.json().catch(()=>({})):{};
  if(r.ok&&(isJson||r.status===204))return data;
  if(!isJson&&(r.ok||r.status===404))throw new Failure('Les comptes ne sont pas encore ouverts sur ce site.','closed');
  if(r.status>=500)throw new Failure('Service de comptes indisponible. Réessaie plus tard.','offline');
  const text=[data.error,data.error_description,data.msg].filter(Boolean).join(' ');
  throw new Failure(messages.find(([re])=>re.test(text))?.[1]||'Demande refusée. Réessaie.','refused');
}
const tokens=t=>({access:t.access_token,refresh:t.refresh_token,exp:Date.now()+(t.expires_in||3600)*1000});
async function accessToken(){
  const s=session();
  if(!s?.refresh)throw new Failure('Session expirée. Reconnecte-toi pour synchroniser.','expired');
  if(s.exp-60000>Date.now())return s.access;
  try{
    const t=tokens(await identity('/token',{form:{grant_type:'refresh_token',refresh_token:s.refresh}}));
    patch(t);return t.access;
  }catch(e){if(e.kind==='refused'){patch({access:null,refresh:null});throw new Failure('Session expirée. Reconnecte-toi pour synchroniser.','expired');}throw e;}
}
async function api(method,body){
  const token=await accessToken();
  const r=await request('/api/progression',{method,headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},body:body&&JSON.stringify(body)});
  if(r.status===409)return null;
  const data=await r.json().catch(()=>null);
  if(r.status===401){patch({exp:0});throw new Failure(data?.error||'Reconnecte-toi pour synchroniser.','offline');}
  if(!r.ok||!data)throw new Failure(data?.error||'Sauvegarde en ligne indisponible. Ta progression reste sur l’appareil.','offline');
  return data;
}

/* ---------- Base commune (IndexedDB) ---------- */
// Dernier état local synchronisé. Rattachée à la session (link) : si iOS purge localStorage, la session part avec
// et la base est ignorée ; une progression perdue localement n'est donc jamais prise pour une suppression.
const idb=action=>new Promise((resolve,reject)=>{
  const open=indexedDB.open('cb-account',1);
  open.onupgradeneeded=()=>open.result.createObjectStore('state');
  open.onerror=()=>reject(open.error);
  open.onsuccess=()=>{
    const db=open.result,tx=db.transaction('state','readwrite'),r=action(tx.objectStore('state'));
    tx.oncomplete=()=>{db.close();resolve(r.result);};
    tx.onabort=()=>{db.close();reject(tx.error);};
  };
});
const readBase=async link=>{try{const v=await idb(s=>s.get('base'));return v?.link===link?v:null;}catch{return null;}};
const writeBase=async v=>{try{await idb(s=>s.put(v,'base'));}catch{/* sans base, la fusion garde les plus hauts */}};

/* ---------- Synchronisation ---------- */
let state={text:'',error:'',busy:false},incoming=false,timer,touched=false,running=null,view=null;
const notify=o=>{state={...state,...o};paintStatus();};
const lock=fn=>navigator.locks?navigator.locks.request('cb-account',fn):fn();
const local=()=>M.pick(CBStorage.snapshot());
const checkRecord=(k,raw)=>CBStorage.validate({...CBStorage.exportData(),records:{[k]:raw}});

async function cycle(apply){
  await CBStorage.ready;await CBStorage.flush();
  if(CBStorage.held())throw new Failure('Récupération de données en attente : restaure d’abord la sauvegarde locale (Hors ligne et sauvegardes).','held');
  const {link,uid}=session();
  for(let attempt=0;attempt<4;attempt++){
    const remote=await api('GET');
    let base=await readBase(link);
    // Envoi précédent bien reçu mais réponse perdue (réseau faible) : ne pas recompter les mêmes gains.
    if(base?.pending&&remote.ops.includes(base.pending.op))base={link,records:base.pending.records};
    const mine=local(),merged=M.records(base?.records,mine,remote.records,checkRecord);
    // Un enregistrement écarté garde son ancienne base, pour être refusionné correctement plus tard.
    const synced=Object.fromEntries(Object.entries(mine).filter(([k])=>!merged.skipped.includes(k)));
    for(const k of merged.skipped)if(base?.records?.[k]!==undefined)synced[k]=base.records[k];
    if(M.changed(remote.records,merged.toRemote).length){
      const op=id();
      await writeBase({link,records:base?.records,pending:{op,records:synced}});
      if(!await api('PUT',{etag:remote.etag,op,records:merged.toRemote}))continue;
    }
    await writeBase({link,records:synced});
    const news=M.changed(mine,merged.toLocal);
    if(news.length&&apply){
      if(M.changed(local(),mine).length)continue;
      const now=CBStorage.snapshot(),next={...now,...merged.toLocal};
      if(next[M.LOGBOOK]!==undefined)next[M.LOGBOOK]=M.keepPhotos(next[M.LOGBOOK],now[M.LOGBOOK]);
      await replaceLocal(next);
      await writeBase({link,records:{...synced,...Object.fromEntries(news.map(k=>[k,merged.toLocal[k]]))}});
      reload();return;
    }
    if(session()?.uid!==uid)return;
    patch({last:Date.now()});incoming=news.some(k=>!QUIET.includes(k));
    notify({error:merged.skipped.length?'Certaines données n’ont pas pu être fusionnées ; elles sont conservées sur l’appareil.':''});
    return;
  }
  throw new Failure('Un autre appareil synchronise en même temps. Réessaie dans un instant.','offline');
}
async function replaceLocal(records){
  CBStorage.freeze(true);
  try{await CBStorage.restore({...CBStorage.exportData(),records});}
  catch(e){CBStorage.freeze(false);throw new Failure('Progression non appliquée : '+e.message,'local');}
}
function reload(){put(EPOCH,Date.now());location.reload();}
function sync({apply=false}={}){
  if(!session()||session().choice)return Promise.resolve();
  // Une demande avec application ne doit pas être absorbée par un passage silencieux déjà en cours.
  if(running)return apply?running.then(()=>sync({apply})):running;
  clearTimeout(timer);timer=null;notify({busy:true,error:''});
  running=lock(()=>session()?cycle(apply):undefined).catch(e=>notify({error:e instanceof Failure?e.message:'Synchronisation interrompue. Ta progression reste sur l’appareil.'}))
    .finally(()=>{running=null;notify({busy:false});banner();lock(hadockAccess);});
  return running;
}
// Hadock dans le Profil : le serveur seul sait quel compte y a droit. La réponse reste dans la session, pour le hors ligne.
async function hadockAccess(){
  const s=session();if(!s?.refresh||s.choice||state.error||!navigator.onLine||Date.now()-(s.hadockAt||0)<3600000)return;
  try{
    const r=await request('/api/hadock',{headers:{Authorization:'Bearer '+await accessToken()},signal:AbortSignal.timeout(8000)});
    if(!r.ok)return;
    const hadock=(await r.json()).autorise===true;
    if(session()?.uid!==s.uid)return;
    patch({hadock,hadockAt:Date.now()});
    if(hadock!==!!s.hadock)window.dispatchEvent(new Event('cb-account-access'));
  }catch{/* sans réponse, l'accès connu reste affiché */}
}
function schedule(){if(!timer&&session()&&!session().choice)timer=setTimeout(()=>{timer=null;if(navigator.onLine)sync();},DELAY);}

function banner(){
  let el=document.getElementById('cb-account-banner');
  if(!incoming){el?.remove();return;}
  if(el)return;
  el=document.createElement('aside');el.id='cb-account-banner';el.className='cb-account-banner';el.setAttribute('role','status');
  el.innerHTML='<span>Progression d’un autre appareil disponible.</span> <button type="button" class="p">Récupérer</button>';
  el.querySelector('button').onclick=()=>sync({apply:true});
  document.body.append(el);
}

/* ---------- Connexion ---------- */
const hasProgress=()=>{const r=local();try{return Object.keys(JSON.parse(r['voile-vus']||'{}')).length>1||JSON.parse(r['voile-prog']||'{}').xp>0||Object.hasOwn(r,'voile-voyages');}catch{return true;}};
async function open(token){
  const user=await identity('/user',{method:'GET',token:token.access_token}),old=session();
  // Même compte après expiration : la base commune reste valable, les gains faits entre-temps s'additionnent.
  const link=old?.uid===user.id?old.link:id(),owner=get(OWNER);
  // Les données d'une visite sans compte sont toujours celles de la personne présente.
  const choice=CBStorage.mode()!=='guest'&&!!owner&&owner!==user.id&&hasProgress();
  device(()=>CBStorage.keep());
  put(SESSION,{link,uid:user.id,email:user.email,...tokens(token),last:null,choice});
  // Rechargement : le mode de stockage est fixé au démarrage. La progression du compte est appliquée juste après.
  if(!choice){put(OWNER,user.id);leave();}
}
const device=fn=>{try{return fn();}catch{throw new Failure('Espace insuffisant sur cet appareil pour garder ta progression.','local');}};
function leave(){CBStorage.freeze(true);location.reload();}
const login=async(email,password)=>open(await identity('/token',{form:{grant_type:'password',username:email,password}}));
async function signup(email,password){
  const user=await identity('/signup',{body:{email,password}});
  if(user.confirmed_at){await login(email,password);return '';}
  // L'app peut être fermée le temps d'ouvrir l'e-mail : la progression de la visite est mise à l'abri dès maintenant.
  const text='Compte créé. Ouvre le lien reçu à '+email+' (expéditeur Netlify, regarde aussi les indésirables), puis reviens te connecter ici.';
  if(CBStorage.mode()==='guest'){device(()=>CBStorage.keep());CBStorage.startGrace();sessionStorage.setItem(NOTICE,text);leave();}
  return text;
}
async function chooseLocal(keep){
  const uid=session().uid;
  if(keep){patch({choice:false});put(OWNER,uid);leave();return;}
  await lock(async()=>{
    const remote=await api('GET'),records=M.pick(remote.records);
    await replaceLocal(records);
    await writeBase({link:session().link,records});
    patch({choice:false,last:Date.now()});put(OWNER,uid);reload();
  });
}
let leaving=false;
async function logout(){
  // Changement de compte annulé : la progression présente n'appartient pas à cette session, on la laisse.
  if(session()?.choice){localStorage.removeItem(SESSION);CBStorage.startGrace();leave();return;}
  await sync();
  if((state.error||!session()?.refresh)&&!leaving){
    leaving=true;throw new Failure('Synchronisation impossible : les progrès pas encore envoyés seraient perdus. Réessaie avec du réseau, ou déconnecte-toi encore une fois pour les effacer quand même.','local');
  }
  const token=session()?.access;
  if(token)identity('/logout',{token,keepalive:true}).catch(()=>{});
  await erase();
}
async function erase(){await lock(()=>CBStorage.wipe());forget();location.reload();}
function forget(){localStorage.removeItem(SESSION);clearTimeout(timer);timer=null;incoming=false;state={text:'',error:'',busy:false};banner();}
async function remove(){
  await lock(()=>api('DELETE'));
  await erase();
}

/* ---------- Vue ---------- */
const privacy='<details><summary>Ce qui est enregistré en ligne</summary><p class="small">Ton adresse e-mail et ton mot de passe (chiffré) chez Netlify, l’hébergeur américain de l’application. Ta progression, tes scores, tes préférences, ton profil bateau et ton carnet de traversée (dont les positions et les noms d’équipiers que tu y as saisis), hébergés à Francfort. Les photos du carnet, tes conversations avec le Coach et ta photo en attente d’analyse restent sur cet appareil : pour les conserver ailleurs, exporte tes données.</p><p class="small">Sans compte, rien n’est envoyé et tout s’efface à la fermeture. Ces données servent uniquement à retrouver ta progression sur tes appareils. Tu peux les exporter depuis « Hors ligne et sauvegardes » et supprimer ton compte ici à tout moment.</p><p class="small">Responsable des données : l’éditeur de Choque&amp;Borde. Question ou demande : <a href="mailto:ben.champly+choque-borde@gmail.com">ben.champly+choque-borde@gmail.com</a>. Tu peux aussi saisir la CNIL.</p></details>';
const field=(name,label,type,complete,extra='')=>'<label class="cb-v-field">'+label+'<input name="'+name+'" type="'+type+'" autocomplete="'+complete+'" required '+extra+'></label>';
const email=()=>field('email','Adresse e-mail','email','username','inputmode="email" autocapitalize="none"');
const forms={
  login:()=>'<h2>Se connecter</h2><form data-form="login">'+email()+field('password','Mot de passe','password','current-password')+'<button class="p">Se connecter</button></form><p><button type="button" data-go="signup">Créer un compte</button> <button type="button" data-go="recover">Mot de passe oublié</button></p>',
  signup:()=>'<h2>Créer un compte</h2><form data-form="signup">'+email()+field('password','Mot de passe ('+MIN_PASSWORD+' caractères minimum)','password','new-password','minlength="'+MIN_PASSWORD+'"')+'<button class="p">Créer mon compte</button></form><p><button type="button" data-go="login">J’ai déjà un compte</button></p>',
  recover:()=>'<h2>Mot de passe oublié</h2><form data-form="recover">'+email()+'<button class="p">Recevoir un lien</button></form><p><button type="button" data-go="login">Retour à la connexion</button></p>',
  password:()=>'<h2>Nouveau mot de passe</h2><form data-form="password">'+field('password','Nouveau mot de passe ('+MIN_PASSWORD+' caractères minimum)','password','new-password','minlength="'+MIN_PASSWORD+'"')+'<button class="p">Enregistrer</button></form>'
};
let mode=CBStorage.mode()==='account'||get(OWNER)?'login':'signup',notice='',recovery=null;
function statusText(){
  const s=session();if(!s)return '';
  if(state.busy)return 'Synchronisation en cours…';
  if(state.error)return state.error;
  if(!s.refresh)return 'Session expirée. Reconnecte-toi pour synchroniser.';
  return s.last?'Synchronisé le '+new Date(s.last).toLocaleString('fr-FR',{dateStyle:'long',timeStyle:'short'})+'.':'Pas encore synchronisé.';
}
function paintStatus(){const el=view?.isConnected&&view.querySelector('[data-status]');if(el)el.textContent=statusText();}
function draw(){
  if(!view?.isConnected)return;
  const s=session();let html;
  if(s?.choice)html='<h2>Cet appareil contient la progression d’un autre compte</h2><p>Tu es connecté avec '+esc(s.email)+'. Que faire de la progression déjà présente ici ?</p><p><button type="button" class="p" data-do="replace">Utiliser celle de mon compte</button> <button type="button" data-do="keep">Ajouter celle de l’appareil à mon compte</button> <button type="button" data-do="logout">Annuler</button></p>';
  else if(s?.refresh)html='<p>Connecté avec <b>'+esc(s.email)+'</b>.</p><p data-status role="status">'+esc(statusText())+'</p><p><button type="button" class="p" data-do="sync">Synchroniser maintenant</button> <button type="button" data-do="logout">Se déconnecter</button></p><p class="small mut">La synchronisation est automatique dès qu’il y a du réseau. En mer, tout reste enregistré sur l’appareil et part au retour de la connexion. Se déconnecter efface la progression de cet appareil ; elle reste dans ton compte. Les photos du carnet et la conversation avec l’assistant n’existent que sur cet appareil : exporte-les avant si tu veux les garder (Hors ligne et sauvegardes).</p>'+privacy+'<h2>Supprimer mon compte</h2><p>Efface définitivement le compte, sa sauvegarde en ligne et la progression de cet appareil. Pour en garder une copie, exporte d’abord tes données (Hors ligne et sauvegardes).</p><p><button type="button" data-do="remove">Supprimer mon compte</button></p>';
  else html=(s?'<p role="status">'+esc(statusText())+' Ta progression est conservée sur cet appareil.</p>':reminder(false)+'<p>Un compte garde ta progression et te la rend sur tous tes appareils, même hors ligne. Tu peux utiliser l’application sans compte.</p>')+forms[mode]()+(mode==='login'||mode==='signup'?'<p class="small mut">À la connexion, la progression de cet appareil est ajoutée à celle du compte.</p>'+privacy:'')+(s?'<p><button type="button" data-do="logout">Se déconnecter et effacer cet appareil</button></p>':'');
  view.innerHTML='<h1>Mon compte</h1><p data-notice role="alert">'+esc(notice)+'</p><div class="cb-account">'+html+'</div>';
}
const run=async(button,fn)=>{
  notice='';if(button)button.disabled=true;
  try{await fn();}catch(e){notice=e instanceof Failure?e.message:'Action impossible. Réessaie.';}
  draw();
};
const submit={
  login:d=>login(d.email,d.password),
  signup:async d=>{notice=await signup(d.email,d.password);mode='login';},
  recover:async d=>{
    // Adresse inconnue : même réponse, pour ne pas révéler qui a un compte.
    try{await identity('/recover',{body:{email:d.email}});}catch(e){if(e.kind!=='refused'||/15 minutes/.test(e.message))throw e;}
    notice='Si un compte existe avec cette adresse, un lien vient de partir. Il peut mettre quelques minutes.';mode='login';},
  password:async d=>{await identity('/user',{method:'PUT',token:recovery,body:{password:d.password}});identity('/logout',{token:recovery}).catch(()=>{});recovery=null;mode='login';notice='Mot de passe modifié. Connecte-toi avec le nouveau.';}
};
const actions={sync:()=>{leaving=false;return sync({apply:true});},logout,keep:()=>chooseLocal(true),replace:()=>chooseLocal(false),remove};
document.addEventListener('submit',e=>{
  const kind=e.target.dataset?.form;if(!kind||!view?.contains(e.target))return;
  e.preventDefault();const d=Object.fromEntries(new FormData(e.target));if(d.email)d.email=d.email.trim();
  run(e.submitter||e.target.querySelector('button'),()=>submit[kind](d));
});
document.addEventListener('click',e=>{
  const b=e.target.closest?.('button');if(!b||!view?.contains(b))return;
  if(b.dataset.go){mode=b.dataset.go;notice='';draw();return;}
  const name=b.dataset.do;if(!name)return;
  const confirm=name==='remove'?'Confirmer la suppression définitive':name==='logout'&&!session()?.choice?'Confirmer : effacer cet appareil':'';
  if(confirm&&!b.dataset.arm){b.dataset.arm='1';b.textContent=confirm;return;}
  run(b,actions[name]);
});
async function handleCallback(){
  const c=callback;callback=null;if(!c)return;
  try{
    const t=await identity('/verify',{body:{token:c.token,type:c.type==='recovery'?'recovery':'signup'}});
    if(c.type==='recovery'){recovery=t.access_token;mode='password';}
    else{identity('/logout',{token:t.access_token}).catch(()=>{});mode='login';notice='Adresse confirmée. Connecte-toi. Si l’application est installée sur ton écran d’accueil, fais-le depuis l’application.';}
  }catch(e){notice=e.message;mode=c.type==='recovery'?'recover':'login';}
  draw();
}
// Affiché tant qu'il n'y a pas de compte : personne ne doit perdre sa progression par surprise.
function reminder(link=true){
  const kind=session()?'account':CBStorage.mode();if(kind==='account')return '';
  const ends=CBStorage.graceEnds();
  return '<aside class="cb-reminder" role="note"><p>'+(kind==='grace'
    ?'<b>Ta progression sera effacée de cet appareil le '+esc(new Date(ends).toLocaleDateString('fr-FR',{dateStyle:'long'}))+'.</b> Connecte-toi à un compte pour la garder, ou exporte-la depuis <a href="#/profile/offline">Hors ligne et sauvegardes</a>.'
    :'<b>Sans compte, rien n’est gardé.</b> Ta progression et tes réglages s’effacent quand tu fermes l’application.')
    +'</p>'+(link?'<a class="cb-primary" href="'+ROUTE+'">Me connecter ou créer un compte</a>':'')+'</aside>';
}
function mount(page){
  page.innerHTML='<div data-account></div>';view=page.firstElementChild;notice=sessionStorage.getItem(NOTICE)||'';sessionStorage.removeItem(NOTICE);if(notice)mode='login';draw();handleCallback();
}
function detail(){
  const s=session();
  return s?s.refresh?'Connecté : '+s.email:'Session expirée, reconnecte-toi':'Garder ma progression sur tous mes appareils';
}

/* ---------- Déclencheurs ---------- */
for(const t of ['pointerdown','keydown'])window.addEventListener(t,()=>{touched=true;},{once:true,capture:true});
window.addEventListener('cb-storage-state',schedule);
window.addEventListener('online',()=>sync());
document.addEventListener('visibilitychange',()=>{if(document.hidden?timer:Date.now()-(session()?.last||0)>60000)sync();});
window.addEventListener('storage',e=>{
  // Un autre onglet a remplacé la progression : la mémoire de celui-ci est périmée.
  if(e.key===EPOCH){CBStorage.freeze(true);location.reload();}
  // Connexion ou déconnexion dans un autre onglet : le mode de stockage de celui-ci n'est plus le bon.
  if(e.key===SESSION&&!!e.newValue!==(CBStorage.mode()==='account')){leave();}
});
window.addEventListener('load',async()=>{
  if(!session()||session().choice||!navigator.onLine)return;
  await sync({apply:!session().last});
  // Ouverture sur l'accueil, sans action de l'utilisateur : on peut appliquer et recharger sans rien interrompre.
  if(incoming&&!touched&&!location.search&&window.CBShell?.route()==='home'&&Date.now()-(get(EPOCH)||0)>60000)sync({apply:true});
});
window.CBAccount={mount,detail,reminder,sync,status:()=>({account:!!session()||CBStorage.mode()==='account',connected:!!session()?.refresh,hadock:!!session()?.hadock&&!session().choice,incoming,...state})};
})();
