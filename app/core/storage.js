// Versioned local-first storage. Legacy synchronous readers remain compatible.
// IndexedDB mirrors complete raw JSON records, preserving V0.9 keys and values.
(function(){
'use strict';
const DB='choque-borde-storage', SCHEMA=1, TABLE='snapshots', MAX=16*1024*1024;
const owned=k=>typeof k==='string'&&(/^(voile-[a-zA-Z0-9_-]{1,80}|cb-prototype-v1)$/).test(k);
const objects=new Set(['voile-vus','voile-noeuds','voile-prog','voile-defi','voile-permis','voile-regate','voile-vr','voile-ouvent','voile-escape','voile-culture','voile-bord','voile-armateur','voile-tempete','voile-lt','voile-ck','voile-ui','voile-meteo','voile-voyages','voile-academy','voile-performance','voile-coach-draft','voile-boat-master','voile-ocean-life','voile-coach-plan','cb-prototype-v1']);
let status='initialisation', db, hold=false, frozen=false, failed=false, queue=Promise.resolve(), initial;
const emit=()=>window.dispatchEvent(new Event('cb-storage-state'));
const setStatus=s=>{status=s;emit();};
function snapshot(){
  const o=Object.create(null);
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(owned(k))o[k]=localStorage.getItem(k);}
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
  try{localStorage.setItem(k,v);}catch(e){failed=true;setStatus('écriture locale échouée : espace ou permission');throw e;}
  enqueue();
}
function apply(records){
  // Clear only application keys to support a full, explicitly confirmed restore.
  for(const k of Object.keys(snapshot()))localStorage.removeItem(k);
  for(const [k,v] of Object.entries(records))localStorage.setItem(k,v);
}
async function restore(value){
  const next=validate(value);await ready;await queue;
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
async function saved(which='current'){await ready;await queue;if(!db)throw Error('IndexedDB indisponible');return read(which);}
window.addEventListener('storage',e=>{if(e.key===null||owned(e.key))enqueue();});
window.CBStorage={writeRaw,ready,flush:()=>queue,snapshot,exportData:()=>bundle(snapshot()),validate,restore,saved,freeze:v=>{frozen=v;},status:()=>status,held:()=>hold};
})();
