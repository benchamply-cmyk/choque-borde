// Shared preparation controls, no false ready state from navigator.onLine alone.
(function(){
'use strict';
const source=document.currentScript;
const root=new URL('../',source.src||location.href);
const supported=()=>location.protocol!=='file:'&&'serviceWorker' in navigator&&!!window.isSecureContext;
let registration,cacheState=null,checking=false,sequence=0;
function text(el,s){el.textContent=s;}
function show(){
  for(const el of document.querySelectorAll('[data-cb-network]'))text(el,navigator.onLine?'Réseau : en ligne (serveur non testé)':'Réseau : hors ligne — IA et liens externes indisponibles');
  for(const el of document.querySelectorAll('[data-cb-cache]')){
    const state=cacheState;
    text(el,checking?'Vérification des ressources locales…':!supported()?'Cache non disponible dans cette vue. Ouvrir la version HTTPS.':registration?.waiting?'Mise à jour prête : toucher « Mettre à jour » ou relancer l’application.':!state?'Cache pas encore vérifié.':state.ready?'Cache vérifié : '+state.total+' ressources · version '+state.release:'Cache non prêt : '+[...(state.missing||[]),...(state.corrupt||[])].join(', ')+(state.error?' '+state.error:''));
  }
  for(const el of document.querySelectorAll('[data-cb-storage]'))text(el,'Données : '+(window.CBStorage?.status()||'indisponibles'));
  const alert=document.getElementById('cb-recovery-alert');if(alert)alert.hidden=!window.CBStorage?.held();
}
async function check(repair=false){
  repair=repair===true;
  const id=++sequence;checking=true;cacheState=null;show();
  try{
    if(!supported())throw Error('Service worker indisponible');
    registration=await navigator.serviceWorker.getRegistration(root.href)||registration;
    const c=navigator.serviceWorker.controller;
    if(!c)throw Error('En attente d’activation du cache ; relancer l’application');
    const result=await new Promise((resolve,reject)=>{
      const ch=new MessageChannel(),timer=setTimeout(()=>{ch.port1.close();reject(Error('Le cache ne répond pas'));},30000);
      ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();resolve(e.data);};
      c.postMessage({type:repair?'CB_REPAIR':'CB_CHECK'},[ch.port2]);
    });
    if(id===sequence)cacheState=registration?.waiting?{ready:false,error:'Mise à jour prête ; toucher « Mettre à jour » ou relancer l’application.'}:result.error?{ready:false,error:result.error}:result.release===window.CB_OFFLINE?.release?result:{ready:false,error:'Version active différente ; fermer les onglets et relancer.'};
  }catch(e){if(id===sequence)cacheState={ready:false,error:e.message};}
  finally{if(id===sequence){checking=false;show();window.dispatchEvent(new Event("cb-offline-state"));}}
  return cacheState;
}
function download(data){
  if(!data)throw Error('Aucune sauvegarde disponible');
  const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='choque-borde-sauvegarde-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function report(panel,s){text(panel.querySelector('[data-cb-message]'),s);}
async function replace(data,panel){
  // Compatibility with the original V1 prototype export; preserve all historical records.
  if(data?.schema===1&&!data.app&&data.data){data={...CBStorage.exportData(),records:{...CBStorage.snapshot(),'cb-prototype-v1':JSON.stringify(data.data)}};}
  const records=CBStorage.validate(data);
  const names=Object.keys(records);
  if(!confirm('Remplacer les données Choque&Borde locales par '+names.length+' enregistrements ? '+(CBStorage.mode()==='guest'?'Sans compte, elles s’effaceront à la fermeture.':'Les données actuelles seront sauvegardées dans IndexedDB.')+' Une photo en attente ou un historique IA peut être inclus. '+(window.CBAccount?.status().connected?'Ton compte en ligne sera mis à jour ensuite.':'Aucun envoi réseau.')))return;
  await CBStorage.restore(data);report(panel,'Restauration terminée ; relance de l’application.');location.reload();
}
function mount(panel){
  if(!panel||panel.dataset.cbMounted)return;
  panel.dataset.cbMounted='1';
  panel.innerHTML='<p data-cb-network role="status"></p><p data-cb-cache role="status"></p><p data-cb-storage role="status"></p><button type="button" data-cb-check>Vérifier le hors ligne</button> <button type="button" data-cb-repair>Réparer le cache (connexion requise)</button> <button type="button" data-cb-export>Exporter mes données</button> <button type="button" data-cb-saved>Exporter la sauvegarde IndexedDB</button> <button type="button" data-cb-initial>Exporter la sauvegarde initiale</button> <button type="button" data-cb-rollback>Exporter avant dernière restauration</button> <button type="button" data-cb-recover>Restaurer la sauvegarde IndexedDB</button><p><label>Importer une sauvegarde JSON <input type="file" accept=".json,application/json" data-cb-import></label></p><p class="small">Les sauvegardes peuvent contenir des photos en attente et des conversations. Conservez-les en lieu sûr. Si une récupération est disponible, exportez puis restaurez la sauvegarde IndexedDB avant de continuer. Fermez les autres onglets avant restauration. iOS peut purger les données : exporter avant un départ.</p><p data-cb-message role="status"></p>';
  if(window.CBStorage?.mode()==='guest'){
    // Sans compte, il n'existe aucune copie IndexedDB à exporter ou à restaurer.
    for(const s of ['saved','initial','rollback','recover'])panel.querySelector('[data-cb-'+s+']').hidden=true;
    panel.querySelector('.small').textContent='Sans compte, tes données s’effacent à la fermeture de l’application : exporte-les ou crée un compte pour les garder. Une sauvegarde peut contenir des photos en attente et des conversations. Conserve-la en lieu sûr.';
  }
  const run=(selector,fn)=>panel.querySelector(selector).onclick=async()=>{try{await fn();}catch(e){report(panel,e.message);}};
  run('[data-cb-check]',async()=>{await check();});
  run('[data-cb-repair]',async()=>{await check(true);});
  run('[data-cb-export]',async()=>download(CBStorage.exportData()));
  run('[data-cb-saved]',async()=>download(await CBStorage.saved()));
  run('[data-cb-initial]',async()=>download(await CBStorage.saved('legacy-initial')));
  run('[data-cb-rollback]',async()=>download(await CBStorage.saved('pre-restore')));
  run('[data-cb-recover]',async()=>replace(await CBStorage.saved(),panel));
  panel.querySelector('[data-cb-import]').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>16*1024*1024)throw Error('Fichier trop volumineux');await replace(JSON.parse(await file.text()),panel);}catch(err){report(panel,err.message);}finally{e.target.value='';}};
  show();
}
// Nouvelle version : appliquée seule au lancement si rien d'autre n'est ouvert, sinon proposée.
let controlled=!!navigator.serviceWorker?.controller;
let touched=false,reloading=false,lastUpdate=Date.now();
for(const t of ['pointerdown','keydown'])window.addEventListener(t,()=>{touched=true;},{once:true,capture:true});
function offer(){
  if(!registration?.waiting||!controlled||!document.querySelector('.cb-tabs')||document.getElementById('cb-update-banner'))return;
  const el=document.createElement('aside');el.id='cb-update-banner';el.className='cb-account-banner';el.setAttribute('role','status');
  el.innerHTML='<span>Nouvelle version disponible.</span> <button type="button" class="p">Mettre à jour</button>';
  el.querySelector('button').onclick=()=>{if(registration.waiting)activate(false);else location.reload();};
  document.body.append(el);
}
// Le navigateur peut laisser l'activation en suspens tant que l'ancien worker travaille : on redemande, puis on propose.
function activate(alone,tries=5){
  const w=registration.waiting;if(!w||reloading)return;
  if(!tries){offer();check();return;}
  const ch=new MessageChannel();ch.port1.onmessage=e=>{ch.port1.close();if(!e.data){offer();check();}};
  w.postMessage({type:'CB_UPDATE',alone},[ch.port2]);
  setTimeout(()=>{if(!document.getElementById('cb-update-banner')||!alone)activate(alone,tries-1);},1000);
}
async function changed(){
  // Premier cache de l'appareil : la page vient déjà du réseau, rien à recharger.
  if(!controlled){controlled=true;check();return;}
  if(reloading)return;reloading=true;
  try{await Promise.race([window.CBStorage?.flush(),new Promise(r=>setTimeout(r,2000))]);}catch{}
  location.reload();
}
async function init(){
  document.querySelectorAll('[data-cb-panel]').forEach(mount);
  const alert=document.createElement('div');alert.id='cb-recovery-alert';alert.hidden=true;alert.setAttribute('role','alert');alert.style.cssText='max-width:760px;margin:12px auto;padding:12px;border:2px solid currentColor;border-radius:8px';alert.innerHTML='<strong>Récupération de données disponible.</strong> Évite de poursuivre les exercices avant d’avoir exporté puis restauré la sauvegarde. <a href="'+(window.CB_USE_LEGACY?'#offl':'#/profile/offline')+'">Ouvrir les sauvegardes</a>';if(document.getElementById('accueil'))document.body.prepend(alert);show();
  if(supported()){
    try{
      registration=await navigator.serviceWorker.register(new URL('sw.js',root).href,{scope:root.pathname,updateViaCache:'none'});
      registration.addEventListener('updatefound',()=>{registration.installing?.addEventListener('statechange',()=>{if(registration.installing?.state==='installed'||registration.waiting){show();offer();}});});
      // Pas de contrôle du cache avant l'activation : il occuperait l'ancien worker.
      if(registration.waiting&&controlled&&!touched){activate(true);return;}
      offer();
      await check();
    }catch(e){cacheState={ready:false,error:e.message};show();}
  }else show();
}
navigator.serviceWorker?.addEventListener('controllerchange',changed);
// Une app installée peut rester ouverte plusieurs jours : nouvelle recherche au retour, une fois par heure au plus.
document.addEventListener('visibilitychange',()=>{if(document.hidden||!navigator.onLine||!registration||Date.now()-lastUpdate<3600000)return;lastUpdate=Date.now();registration.update().catch(()=>{});});
window.addEventListener('online',check);window.addEventListener('offline',check);
window.addEventListener('cb-storage-state',show);
window.CBOffline={mount,check,status:()=>cacheState};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
