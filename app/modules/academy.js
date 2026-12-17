// Offline Academy hub: progression and spaced recall are independent of historical XP.
(function(){
'use strict';
const D=window.CBAcademyData, key='voile-academy';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ratings=['À découvrir','En apprentissage','À l’aise en théorie','Pratiqué (auto-évaluation)'];
let container=null,session=null,track='all',notice='';
function read(){const raw=localStorage.getItem(key);return raw?D.validate(JSON.parse(raw)):D.empty();}
function save(state){if(CBStorage.held())throw Error('Récupération des données en attente');D.validate(state);CBStorage.writeRaw(key,JSON.stringify(state));}
function link(id){
 const m=CBShell.catalog.find(m=>m.id===id);
 return m?'<a class="cb-ac-link" href="#/'+m.group+'/'+m.id+'">'+esc(m.title)+'</a>':'';
}
function summary(){
 try{const state=read();return {due:D.due(state).length,reviewed:Object.keys(state.reviews).length};}catch{return {due:null,reviewed:null};}
}
function tile(){const s=summary();return '<article class="cb-card cb-ac-entry"><a class="cb-card-link" href="#/learn/academy"><small>Cursus & révisions</small><h3>Academy</h3><p>'+(s.due===null?'Progression à récupérer':s.due+' cartes à réviser · '+D.tracks.length+' parcours')+'</p></a></article>';}
function show(){
 if(!container||!container.isConnected||CBShell.route()!=='learn/academy')return;
 let state;
 try{state=read();}catch(e){container.innerHTML='<h1>Academy</h1><p role="alert">Progression illisible. Aucun remplacement automatique.</p><a class="cb-secondary" href="#/profile/offline">Sauvegardes et récupération</a>';return;}
 const due=D.due(state,Date.now(),track),reviewed=Object.keys(state.reviews).length;
 const stats='<div class="cb-ac-stats"><div><strong>'+due.length+'</strong><span>À réviser</span></div><div><strong>'+reviewed+'/'+D.cards.length+'</strong><span>Cartes travaillées</span></div><div><strong>'+Object.values(state.skills).filter(n=>n>=2).length+'/'+D.tracks.flatMap(t=>t.skills).length+'</strong><span>Compétences déclarées</span></div></div>';
 let hero='<div class="cb-eyebrow">Mon parcours</div><h1>Academy</h1><p class="mut">Apprends, révise et auto-évalue tes compétences. Les résultats restent sur cet appareil.</p>'+stats;
 if(CBStorage.held())hero+='<p role="alert">Récupération en attente : les nouvelles évaluations sont bloquées. <a href="#/profile/offline">Ouvrir les sauvegardes</a>.</p>';
 if(notice)hero+='<p role="status">'+esc(notice)+'</p>';
 const disabled=CBStorage.held()?' disabled':'';
 if(session){
  const card=session.cards[session.index];
  if(!card){
   hero+='<div class="cb-card cb-ac-flash"><div><h2>Série terminée</h2><p>'+session.index+' cartes évaluées · '+session.good+' réponses « Je sais »</p><p>Les cartes difficiles reviendront selon tes évaluations.</p><button class="cb-primary" data-ac="finish">Retour aux parcours</button></div></div>';
  }else{
   hero+='<article class="cb-card cb-ac-flash"><div><small>Carte '+(session.index+1)+' / '+session.cards.length+' · '+esc(D.tracks.find(t=>t.id===card.track).title)+'</small><h2>'+esc(card.q)+'</h2>'+
    (session.revealed?'<div class="cb-ac-answer"><p>'+esc(card.a)+'</p><p>Revoir : '+link(card.module)+'</p></div><div class="cb-ac-actions"><button class="cb-secondary" data-ac="again"'+disabled+'>À revoir</button><button class="cb-secondary" data-ac="hard"'+disabled+'>Difficile</button><button class="cb-primary" data-ac="good"'+disabled+'>Je sais</button></div>':'<button class="cb-primary" data-ac="reveal">Afficher la réponse</button>')+
    '</div></article><button class="cb-secondary" data-ac="finish">Quitter la série</button>';
  }
  container.innerHTML=hero;return;
 }
 const list=D.tracks.map(t=>{
  const cards=D.cards.filter(c=>c.track===t.id),count=cards.filter(c=>state.reviews[c.id]).length;
  return '<details class="cb-card cb-ac-track"><summary><span><small>'+esc(t.level)+'</small><strong>'+esc(t.title)+'</strong><small>'+count+'/'+cards.length+' cartes travaillées · '+t.skills.filter(([id])=>(state.skills[id]||0)>=2).length+'/'+t.skills.length+' compétences à l’aise ou pratiquées</small></span></summary><h3>Cours & activités</h3><div class="cb-ac-links">'+t.modules.map(link).join('')+'</div><h3>Auto-évaluation</h3>'+t.skills.map(([id,label])=>'<label class="cb-ac-skill">'+esc(label)+'<select data-skill="'+id+'"'+disabled+'>'+ratings.map((r,i)=>'<option value="'+i+'"'+((state.skills[id]||0)===i?' selected':'')+'>'+r+'</option>').join('')+'</select></label>').join('')+'<button class="cb-secondary" data-ac="track" data-track="'+t.id+'"'+disabled+'>Réviser ce parcours</button></details>';
 }).join('');
 container.innerHTML=hero+'<div class="cb-hero"><h2>Révision du jour</h2><p>Les cartes dues passent en premier ; une série contient jusqu’à 10 cartes.</p><label for="cb-ac-filter">Parcours</label><select id="cb-ac-filter"><option value="all">Tous les parcours</option>'+D.tracks.map(t=>'<option value="'+t.id+'"'+(track===t.id?' selected':'')+'>'+esc(t.title)+'</option>').join('')+'</select><div class="cb-ac-actions"><button class="cb-primary" data-ac="start"'+(disabled||(!due.length?' disabled':''))+'>Réviser '+Math.min(due.length,10)+' cartes</button><button class="cb-secondary" data-ac="free"'+disabled+'>Entraînement libre</button></div></div><h2>Mes cursus</h2><p class="mut">Auto-évaluation personnelle, sans certification. La consultation, les flashcards et les XP ne valident pas une capacité opérationnelle.</p><div class="cb-ac-tracks">'+list+'</div>';
}
async function mount(el){container=el;session=null;notice='';container.innerHTML='<h1>Academy</h1><p>Chargement de la progression…</p>';await CBStorage.ready;show();}
function start(state,which,free=false){
 const cards=free?D.cards.filter(c=>which==='all'||c.track===which).sort((a,b)=>(state.reviews[a.id]?.last||0)-(state.reviews[b.id]?.last||0)):D.due(state,Date.now(),which);
 if(!cards.length){notice='Aucune carte due dans ce parcours. Tu peux choisir un entraînement libre.';show();return;}
 session={cards:cards.slice(0,10),index:0,good:0,revealed:false};notice='';show();
}
document.addEventListener('change',e=>{
 if(!container?.contains(e.target)||CBShell.route()!=='learn/academy')return;
 if(e.target.id==='cb-ac-filter'){track=e.target.value;show();return;}
 if(!e.target.dataset.skill)return;
 const opened=[...container.querySelectorAll('details')].map(d=>d.open);
 try{const state=read();state.skills[e.target.dataset.skill]=Number(e.target.value);save(state);notice='Auto-évaluation enregistrée.';}catch(err){notice=err.message;}
 show();container.querySelectorAll('details').forEach((d,i)=>d.open=!!opened[i]);
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-ac]');if(!b||!container?.contains(b)||CBShell.route()!=='learn/academy'||b.disabled)return;
 const type=b.dataset.ac;
 try{
  if(type==='finish'){session=null;notice='';show();return;}
  if(type==='reveal'&&session){session.revealed=true;show();return;}
  const state=read();
  if(['start','free','track'].includes(type)){if(CBStorage.held())throw Error('Récupération en attente');start(state,type==='track'?b.dataset.track:track,type==='free');return;}
  if(['again','hard','good'].includes(type)&&session?.revealed&&session.cards[session.index]){
   const card=session.cards[session.index];state.reviews[card.id]=D.grade(state.reviews[card.id],type);save(state);
   if(type==='good')session.good++;session.index++;session.revealed=false;notice='';show();
  }
 }catch(err){notice=err.message;show();}
});
window.addEventListener('cb-storage-state',()=>{if(CBStorage.held()&&container?.querySelector('button:not([disabled])[data-ac="good"],button:not([disabled])[data-ac="start"],select[data-skill]:not([disabled])'))show();});
window.CBAcademy={mount,tile,summary};
})();
