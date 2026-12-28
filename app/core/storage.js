// Versioned local-first storage. Legacy synchronous readers remain compatible.
// IndexedDB mirrors complete raw JSON records, preserving V0.9 keys and values.
(function(){
'use strict';
const DB='choque-borde-storage', SCHEMA=1, TABLE='snapshots', MAX=16*1024*1024;
const owned=k=>typeof k==='string'&&(/^(voile-[a-zA-Z0-9_-]{1,80}|cb-prototype-v1)$/).test(k);
const objects=new Set(['voile-vus','voile-noeuds','voile-prog','voile-defi','voile-permis','voile-regate','voile-vr','voile-ouvent','voile-escape','voile-culture','voile-bord','voile-armateur','voile-tempete','voile-lt','voile-ck','voile-ui','voile-meteo','voile-voyages','voile-academy','voile-performance','voile-coach-draft','voile-boat-master','voile-ocean-life','voile-coach-plan','voile-securite','cb-prototype-v1']);
let status='initialisation', db, hold=false, frozen=false, failed=false, queue=Promise.resolve(), initial;
// Choix de Ben (22/12/2026) : sans compte, rien n'est gardé.
//   account : connecté (même session expirée, même hors ligne), données conservées sur l'appareil ;
//   grace   : données antérieures à cette règle, ou inscription en attente de confirmation, conservées GRACE_DAYS jours ;
//   guest   : visite sans compte, données en sessionStorage, que le navigateur efface à la fermeture.
const SESSION='cb-account',OWNER='cb-account-owner',GRACE='cb-grace',GRACE_DAYS=30,DAY=86400000;
const ownedKeys=area=>Object.keys(area).filter(owned);
const clear=area=>{for(const k of ownedKeys(area))area.removeItem(k);};
let mode='guest',expired=false,area=null;
try{
  // Un ancien délai ne doit pas effacer la progression d'un compte si sa session est perdue plus tard.
  if(localStorage.getItem(SESSION)){mode='account';localStorage.removeItem(GRACE);}
  else{
    let since=Number(localStorage.getItem(GRACE));
    if(!since&&ownedKeys(localStorage).length){since=Date.now();localStorage.setItem(GRACE,since);}
    if(since&&Date.now()-since<GRACE_DAYS*DAY)mode='grace';
    else if(since){expired=true;clear(localStorage);localStorage.removeItem(OWNER);localStorage.removeItem(GRACE);}
  }
  area=mode==='guest'?sessionStorage:localStorage;
  if(mode!=='guest')clear(sessionStorage); // reste d'une visite dans un autre onglet
}catch{/* stockage refusé par le navigateur : signalé plus bas */}
const emit=()=>window.dispatchEvent(new Event('cb-storage-state'));
const setStatus=s=>{status=s;emit();};
function snapshot(){
  const o=Object.create(null);
  if(!area)throw Error('Stockage inaccessible');
  for(const k of ownedKeys(area))o[k]=area.getItem(k);
  return o;
}
const isObject=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function safe(v,depth=0){
  if(depth>60)throw Error('Structure trop profonde');
  if(v&&typeof v==='object')for(const [k,a] of Object.entries(v)){
    if(['__proto__','prototype','constructor'].includes(k))throw Error('Clé interdite : '+k);
    safe(a,depth+1);
  }
}
function validate(bundle){
  if(!isObject(bundle)||bundle.app!=='choque-borde'||bundle.schema!==SCHEMA||!isObject(bundle.records))throw Error('Format ou version non pris en charge');
  const o=Object.create(null);
  if(new TextEncoder().encode(JSON.stringify(bundle)).byteLength>MAX||Object.keys(bundle.records).length>150)throw Error('Sauvegarde trop volumineuse');
  for(const [k,raw] of Object.entries(bundle.records)){
    if(!owned(k)||typeof raw!=='string')throw Error('Enregistrement invalide : '+k);
    let v;try{v=JSON.parse(raw)}catch{throw Error('JSON invalide : '+k);}
    safe(v);
    if(objects.has(k)&&!isObject(v))throw Error('Objet attendu : '+k);
    if(k==='voile-type'&&!['mono','cata'].includes(v))throw Error('Type de bateau invalide');
    if(k==='voile-best'&&(!Number.isFinite(v)||v<0))throw Error('Score invalide');
    if(k==='voile-coach-draft'&&v.mode!==undefined&&!Object.hasOwn(window.CBCoachData.modes,v.mode))throw Error('Spécialité Coach invalide');
    if(k==='voile-coach-draft'&&(typeof v.question!=='string'||v.question.length>500||!(v.module===null||typeof v.module==='string')||!(v.level===null||['debutant','intermediaire','avance'].includes(v.level))))throw Error('Brouillon Coach invalide');
    if(['voile-boat-master','voile-ocean-life','voile-coach-plan'].includes(k)){const D=window.CBExpeditionData;if(!D)throw Error('Validateur atelier indisponible');({'voile-boat-master':D.validateBoat,'voile-ocean-life':D.validateOcean,'voile-coach-plan':D.validateCoach})[k](v);}
    if(k==='voile-securite'){if(!window.CBSecuriteData)throw Error('Validateur Fiche sécurité indisponible');window.CBSecuriteData.validate(v);}
    if(k==='voile-performance'){if(!window.CBPerformanceData)throw Error('Validateur Performance indisponible');window.CBPerformanceData.validate(v);}
    if(k==='voile-academy'){if(!window.CBAcademyData)throw Error('Validateur Academy indisponible');window.CBAcademyData.validate(v);}
    if(k==='voile-voyages'){if(!window.CBVoyageData)throw Error('Validateur traversée indisponible');window.CBVoyageData.validate(v);}
    if(k==='voile-meteo'&&(!isObject(v.read)||!isObject(v.answers)))throw Error('Météo invalide');
    if(k==='voile-activity'&&!Array.isArray(v))throw Error('Activités invalides');
    if(k==='voile-ui'&&(!['auto','light','dark','cockpit'].includes(v.theme)||!Array.isArray(v.favorites)))throw Error('Préférences invalides');
    if(k==='voile-chat'&&!Array.isArray(v))throw Error('Historique invalide');
    if(k==='voile-phPend'&&v!==null&&(typeof v!=='string'||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)))throw Error('Photo en attente invalide');
    if(k==='voile-prog'&&(!Number.isFinite(v.xp)||!isObject(v.b)||!isObject(v.st)))throw Error('Progression invalide');
    if(k==='cb-prototype-v1'&&(!['dark','light','cockpit'].includes(v.theme)||!['done','favorites','entries','daily','checks'].every(x=>Array.isArray(v[x]))||!isObject(v.boat)||!Array.isArray(v.boat.sails)||!['mono','cata'].includes(v.boat.type)))throw Error('Données prototype invalides');
    o[k]=raw;
  }
  return o;
}
const bundle=records=>({app:'choque-borde',schema:SCHEMA,exportedAt:new Date().toISOString(),records});
const open=()=>new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB,SCHEMA);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(TABLE))req.result.createObjectStore(TABLE);};
  req.onsuccess=()=>{req.result.onversionchange=()=>req.result.close();resolve(req.result);};
  req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('IndexedDB bloquée par un autre onglet'));
});
function transaction(mode,action){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(TABLE,mode),s=tx.objectStore(TABLE);let result;
    tx.oncomplete=()=>resolve(result);tx.onabort=tx.onerror=()=>reject(tx.error||Error('Transaction interrompue'));
    try{action(s,v=>{result=v;});}catch(e){tx.abort();reject(e);}
  });
}
const read=k=>transaction('readonly',(s,done)=>{const r=s.get(k);r.onsuccess=()=>done(r.result);});
const put=(key,value)=>transaction('readwrite',s=>s.put(value,key));
try{initial=snapshot();}catch{initial=null;failed=true;}
const ready=(async()=>{
  try{
    if(!initial)throw Error('localStorage inaccessible');
    db=await open();
    if(mode==='guest'){
      const left=expired?null:await read('current');
      // Copie survivante alors que localStorage a été purgé (iOS) : proposer la récupération, ne rien effacer.
      if(Object.keys(left?.records||{}).length){localStorage.setItem(GRACE,Date.now());location.reload();return;}
      await transaction('readwrite',s=>s.clear());
      indexedDB.deleteDatabase('cb-account'); // base de synchronisation d'un ancien compte
      db.close();db=undefined;setStatus('sans compte, effacées à la fermeture');return;
    }
    const previous=await read('current'), original=await read('legacy-initial'), pendingRecovery=await read('recovery-pending'), interruptedRestore=await read('restore-pending');
    if(!original)await put('legacy-initial',bundle(initial));
    // Never silently overwrite a surviving IndexedDB snapshot after localStorage loss.
    if(pendingRecovery||interruptedRestore||Object.keys(previous?.records||{}).some(k=>!Object.hasOwn(initial,k))){
      hold=true;await put('recovery-pending',true);setStatus('récupération disponible — exporter/restaurer la sauvegarde avant de poursuivre');return;
    }
    if(previous&&JSON.stringify(previous.records)!==JSON.stringify(initial))await put('pre-migration',previous);
    await put('current',bundle(initial));setStatus('sauvegarde IndexedDB active');
  }catch(e){setStatus('IndexedDB indisponible : stockage historique uniquement');}
})();
function enqueue(){
  queue=queue.catch(()=>{}).then(async()=>{
    await ready;if(!db||hold)return;
    try{if(await read('recovery-pending')||await read('restore-pending')){hold=true;setStatus('récupération disponible — exporter/restaurer la sauvegarde avant de poursuivre');return;}await put('current',bundle(snapshot()));setStatus(failed?'écriture locale échouée : exporter les données':'sauvegarde IndexedDB active');}
    catch(e){setStatus('sauvegarde IndexedDB échouée : exporter les données');}
  });
  return queue;
}
function writeRaw(k,v){
  if(!owned(k))throw Error('Clé hors périmètre');
  // Avant un rechargement, les modules gardent en mémoire un état périmé : il ne doit plus être écrit.
  if(frozen)return;
  try{area.setItem(k,v);}catch(e){failed=true;setStatus('écriture locale échouée : espace ou permission');throw e;}
  enqueue();
}
function apply(records){
  // Clear only application keys to support a full, explicitly confirmed restore.
  clear(area);
  for(const [k,v] of Object.entries(records))area.setItem(k,v);
}
async function restore(value){
  const next=validate(value);await ready;await queue;
  if(mode==='guest'){const before=snapshot();try{apply(next);}catch(e){apply(before);throw e;}return;}
  if(!db)throw Error('Restauration refusée : sauvegarde préalable IndexedDB indisponible');
  const before=snapshot(),oldHold=hold;
  // Save the previous version before mutating localStorage. No unrelated keys touched.
  await transaction('readwrite',s=>{s.put(bundle(before),'pre-restore');s.put(true,'restore-pending');});
  hold=true;
  try{
    apply(next);
    await transaction('readwrite',s=>{s.put(bundle(next),'current');s.delete('recovery-pending');s.delete('restore-pending');});
    hold=false;failed=false;setStatus('restauration terminée — recharger');
  }catch(e){
    try{apply(before);await transaction('readwrite',s=>s.delete('restore-pending'));hold=oldHold;}catch{hold=true;setStatus('restauration interrompue — sauvegarde préalable conservée');throw Error('Rollback local incomplet ; sauvegarde IndexedDB conservée');}
    throw e;
  }
}
// Une visite devient durable (inscription ou connexion). Des données déjà présentes ne sont jamais écrasées.
function keep(){
  if(mode!=='guest')return;
  if(!ownedKeys(localStorage).length){
    try{for(const k of ownedKeys(sessionStorage))localStorage.setItem(k,sessionStorage.getItem(k));}
    catch(e){clear(localStorage);throw e;}
  }
  frozen=true;clear(sessionStorage);
}
// Efface la progression de l'appareil, copies IndexedDB comprises. L'appelant recharge ensuite la page.
async function wipe(){
  frozen=true;await ready;await queue.catch(()=>{});
  try{if(db)await transaction('readwrite',s=>s.clear());}catch(e){frozen=false;throw e;}
  clear(localStorage);clear(sessionStorage);localStorage.removeItem(GRACE);localStorage.removeItem(OWNER);
}
const graceEnds=()=>mode==='grace'?Number(localStorage.getItem(GRACE)||Date.now())+GRACE_DAYS*DAY:null;
async function saved(which='current'){await ready;await queue;if(!db)throw Error('IndexedDB indisponible');return read(which);}
window.addEventListener('storage',e=>{if(e.key===null||owned(e.key))enqueue();});
window.CBStorage={mode:()=>mode,graceEnds,startGrace:()=>localStorage.setItem(GRACE,Date.now()),keep,wipe,read:k=>area?area.getItem(k):null,writeRaw,ready,flush:()=>queue,snapshot,exportData:()=>bundle(snapshot()),validate,restore,saved,freeze:v=>{frozen=v;},status:()=>status,held:()=>hold};
})();
