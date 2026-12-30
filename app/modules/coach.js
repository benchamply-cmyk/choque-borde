// Loaded after the original inline helpers. Local search is deterministic.
(()=>{
'use strict';
const D=window.CBCoachData,K=window.CBSavoir,$=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(CBStorage.read('voile-'+k))??f;}catch{return f;}};
const write=(k,v)=>CBStorage.writeRaw('voile-'+k,JSON.stringify(v));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let chat=read('chat',[]);if(!Array.isArray(chat))chat=[];
chat=chat.filter(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string');
let busy=false,photoBusy=false,preparing=false,pending=read('phPend',null);
const draft=read('coach-draft',{})||{};
$('chI').value=typeof draft.question==='string'?draft.question.slice(0,500):'';
$('chModule').innerHTML+=D.cards.map(c=>'<option value="'+c.id+'">'+esc(c.title)+'</option>').join('');
if(Object.hasOwn(D.byId,draft.module))$('chModule').value=draft.module;
if(Object.hasOwn(D.modes,draft.mode))$('chMode').value=draft.mode;
if(D.levels.includes(draft.level))$('chLevel').value=draft.level;
const type=()=>document.documentElement.dataset.boat==='cata'?'cata':'mono';
const context=()=>({...($('chMode').value==='general'?{}:{mode:$('chMode').value}),module:$('chModule').value||null,level:$('chLevel').value||null,bateau:$('chType').checked?type():null,revision:$('chRevision').checked});
function status(s){$('chS').textContent=s;}
function saveDraft(q){try{write('coach-draft',{question:q.slice(0,500),mode:$('chMode').value,module:$('chModule').value||null,level:$('chLevel').value||null});return true;}catch(e){status('Brouillon non sauvegardé : '+e.message);return false;}}
const link=c=>window.CB_USE_LEGACY?(c.id==='boat-master'||c.id==='ocean-life'||c.id==='performance'?'index.html'+c.href:'#'+c.id):c.href;
function refs(ids){return (Array.isArray(ids)?ids:[]).filter(id=>Object.hasOwn(D.byId,id)).map(id=>'<a href="'+link(D.byId[id])+'">'+esc(D.byId[id].title)+'</a>').join(' · ');}
// Fiches de savoir partagées avec Hadock : même contenu hors ligne que les extraits remis à l'IA.
const sheet=c=>'<details class="cb-savoir"><summary><b>'+esc(c.title)+'</b></summary>'+(c.verifie.length?'<p class="small mut">Points vérifiés le '+K.VERIFIED.split('-').reverse().join('/')+'</p><ul>'+c.verifie.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+(c.general.length?'<p class="small mut">Usage général, sans source dédiée</p><ul>'+c.general.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'')+(c.sources.length?'<p class="small">Sources : '+c.sources.map(s=>'<a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.label)+'</a>').join(' · ')+'</p>':'')+'</details>';
const sheets=ids=>(Array.isArray(ids)?ids:[]).filter(id=>Object.hasOwn(K.byId,id)).map(id=>sheet(K.byId[id])).join('');
function netState(){
 const off=!navigator.onLine;
 $('chI').disabled=busy;$('chB').disabled=off||busy||!$('chConsent').checked;
 for(const id of ['chClr','chMode','chModule','chLevel','chType','chRevision','chHistory','chConsent','chSave','chLocal'])$(id).disabled=busy;
 if(off&&!busy)status('Hors ligne : recherche documentaire disponible ; aucun envoi automatique.');
 photoState();
}
function draw(){
 const c=context();
 $('chContextSummary').textContent='Envoi prévu : question, spécialité '+$('chMode').selectedOptions[0].text+', '+(c.module?D.byId[c.module].title:'aucun module')+', '+(c.level||'niveau non renseigné')+', '+(c.bateau||'type non partagé')+(c.revision?', demande de révision':'')+'. Aucun carnet, profil complet, position ou score transmis automatiquement.';
 $('chL').innerHTML=chat.length?chat.map(m=>'<div class="msg '+(m.role==='user'?'me':'cb')+'">'+(m.role==='assistant'?'<small>'+esc(m.mode==='orientation'?'Orientation de sécurité (texte fixe)':m.mode==='ia'?'Réponse IA — à vérifier':'Ancienne réponse IA')+'</small><br>':'')+esc(m.content)+(m.role==='assistant'&&refs(m.references)?'<p class="small">Repères pédagogiques fournis : '+refs(m.references)+'</p>':'')+(m.role==='assistant'?sheets(m.fiches):'')+'</div>').join(''):'<p class="small mut">Pas encore de question. Choisis une suggestion ou écris une question.</p>';
 $('chSug').innerHTML=[D.byId[c.module]?.suggestion,window.CBExpeditionData.modes[c.mode]?.question,'Quelle différence entre border et choquer ?','Comment lire un bulletin marin ?','Quelles sont les limites du compas du téléphone ?'].filter(Boolean).map(s=>'<button type="button" class="small" data-s="'+esc(s)+'">'+esc(s)+'</button>').join('');
 $('chL').scrollTop=$('chL').scrollHeight;netState();
}
function docs(){
 const q=$('chI').value.trim(),matches=D.find(q,context().module),fiches=K.find(q,{limit:4});
 $('chDocs').innerHTML='<div class="card"><h3>Recherche documentaire locale — aucune génération IA</h3>'+(D.emergency(q)?'<p class="note">'+esc(D.urgentText)+'</p>':'')+fiches.map(sheet).join('')+(matches.length?matches.map(r=>'<p><b><a href="'+link(r)+'">'+esc(r.title)+'</a></b><br>'+esc(r.text)+'</p>').join(''):fiches.length?'':'<p>Aucun repère correspondant. Reformule ou ouvre la bibliothèque des cours.</p>')+'<p class="small mut">Résumés pédagogiques fixes, relecture experte à faire.</p></div>';
}
function history(q){
 let h=chat.filter(m=>m.mode!=='orientation').slice(-10).map(m=>({role:m.role,content:m.content.slice(0,1500)}));
 while(h.length&&h[0].role!=='user')h.shift();
 if(h.length%2||h.some((m,i)=>m.role!==(i%2?'assistant':'user')))h=[];
 return [...h,{role:'user',content:q}];
}
async function request(path,payload){
 let r;try{r=await fetch(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});}catch{throw Error('Service indisponible ou connexion interrompue.');}
 if(r.status===404||r.status===405)throw Error('Fonction disponible uniquement sur la version en ligne.');
 let d;try{d=await r.json();}catch{throw Error('Réponse illisible du service.');}
 if(!r.ok)throw Error(d.error||'Erreur '+r.status);return d;
}
async function ask(){
 const q=$('chI').value.trim();if(!q||busy||q.length>500)return;
 if(!navigator.onLine){saveDraft(q);docs();status('Hors ligne : aucun envoi automatique.');return;}
 if(!$('chConsent').checked){status('Accord explicite requis.');return;}
 const share=$('chHistory').checked,c=context(),messages=share?history(q):[{role:'user',content:q}];
 busy=true;$('chConsent').checked=false;status('Envoi volontaire en cours…');netState();
 try{
  const d=await request('/api/assistant',{consent:true,messages,history:share,context:c});
  if(typeof d.reponse!=='string'||!d.reponse.trim())throw Error('Réponse IA illisible');
  const next=[...chat,{role:'user',content:q},{role:'assistant',content:d.reponse,mode:d.mode==='orientation'?'orientation':'ia',references:Array.isArray(d.references)?d.references.filter(id=>Object.hasOwn(D.byId,id)):[],fiches:Array.isArray(d.fiches)?d.fiches.filter(id=>Object.hasOwn(K.byId,id)):[]}].slice(-20);
  chat=next;try{write('chat',chat);}catch(e){$('chI').value='';status('Réponse reçue mais sauvegarde locale échouée : '+e.message);return;}
  $('chI').value='';saveDraft('');status(d.mode==='orientation'?'Orientation de sécurité, sans appel au modèle.':d.restant!=null?'Questions restantes aujourd’hui : '+d.restant:'Réponse reçue.');
  if(d.mode!=='orientation')window.CBCoachLegacy?.rewardQuestion();
 }catch(e){$('chI').value=q;saveDraft(q);status(e.message+' · Question conservée, aucun renvoi automatique.');}
 finally{busy=false;draw();}
}
function photoState(){
 $('phRetry').hidden=!pending;$('phDiscard').hidden=!pending;
 $('phRetry').disabled=photoBusy||preparing||!navigator.onLine||!$('phConsent').checked;
 $('phDiscard').disabled=photoBusy||preparing;$('phF').disabled=photoBusy||preparing;$('phConsent').disabled=photoBusy||preparing;
 if(pending){$('phI').src=pending;$('phI').hidden=false;}else if(!$('phR').textContent.trim()){$('phI').removeAttribute('src');$('phI').hidden=true;}
}
$('phF').onchange=async e=>{
 const f=e.target.files[0];if(!f||photoBusy||preparing)return;
 preparing=true;$('phConsent').checked=false;photoState();$('phS').textContent='Préparation locale…';
 try{if(f.size>12*1024*1024)throw Error('Photo de 12 Mo maximum');const img=await window.CBCoachLegacy.shrink(f);if(img.length>3000000)throw Error('Photo trop lourde après compression');pending=img;write('phPend',img);$('phR').innerHTML='';$('phS').textContent='Photo préparée. Accord et clic requis avant envoi.';}catch(err){$('phS').textContent=err.message||'Impossible de lire cette image.';}finally{preparing=false;e.target.value='';photoState();}
};
$('phRetry').onclick=async()=>{
 if(!pending||photoBusy||!navigator.onLine||!$('phConsent').checked)return;
 photoBusy=true;$('phConsent').checked=false;photoState();$('phS').textContent='Analyse en cours…';$('phR').innerHTML='';
 try{const d=await request('/api/analyse',{image:pending,bateau:type(),consent:true});write('phPend',null);pending=null;window.CBCoachLegacy.showPhoto(d);$('phS').textContent='Analyse terminée.'+(d.restant!=null?' Analyses restantes : '+d.restant:'');window.CBCoachLegacy.rewardPhoto();}
 catch(e){$('phS').textContent=e.message+' · Aucun renvoi automatique.';}finally{photoBusy=false;photoState();}
};
$('phDiscard').onclick=()=>{try{write('phPend',null);pending=null;$('phConsent').checked=false;$('phR').innerHTML='';$('phS').textContent='Photo retirée de la file locale (exports antérieurs inchangés).';}catch(e){$('phS').textContent=e.message;}photoState();};
$('phConsent').onchange=photoState;
$('chF').onsubmit=e=>{e.preventDefault();ask();};
$('chSug').onclick=e=>{const s=e.target.dataset.s;if(s&&!busy){$('chI').value=s;$('chConsent').checked=false;netState();}};
$('chClr').onclick=()=>{if(busy||!confirm('Effacer la conversation locale ? Les sauvegardes antérieures ne sont pas supprimées.'))return;try{write('chat',[]);chat=[];status('Conversation locale effacée.');draw();}catch(e){status(e.message);}};
$('chLocal').onclick=docs;$('chSave').onclick=()=>{if(saveDraft($('chI').value))status('Question conservée sur cet appareil, sans envoi.');};
for(const id of ['chMode','chModule','chLevel','chType','chRevision','chHistory'])$(id).onchange=()=>{$('chConsent').checked=false;draw();};
$('chConsent').onchange=netState;$('chI').oninput=()=>{$('chConsent').checked=false;netState();};
const networkChanged=()=>{$('chConsent').checked=false;$('phConsent').checked=false;netState();};window.addEventListener('online',networkChanged);window.addEventListener('offline',networkChanged);
new MutationObserver(()=>{$('chConsent').checked=false;$('phConsent').checked=false;draw();}).observe(document.documentElement,{attributes:true,attributeFilter:['data-boat']});
window.CBCoach={prepare(mode,level,question){if(busy)return false;if(!Object.hasOwn(D.modes,mode)||!D.levels.includes(level))return false;$('chMode').value=mode;$('chLevel').value=level;$('chModule').value='';$('chI').value=question.slice(0,500);$('chConsent').checked=false;draw();saveDraft($('chI').value);docs();return true;},setModule(id){if(!busy&&Object.hasOwn(D.byId,id)){$('chModule').value=id;$('chConsent').checked=false;draw();}},context};
draw();
})();
