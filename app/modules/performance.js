// Offline performance workshop. The model is fictional, not navigation software.
(function(){
'use strict';
const D=window.CBPerformanceData,key='voile-performance',fmt=n=>n.toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:2});
const names={foc:'Foc',spi:'Spi'},targetLabel=t=>t==='up'?'Vers le vent':'Sous le vent';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let root=null,view='lab',review=null,notice='',lab={wind:12,target:'up',a:45,as:'foc',b:60,bs:'foc'},heading=45,sail='foc';
function read(){const raw=localStorage.getItem(key);return raw?D.validate(JSON.parse(raw)):D.empty();}
function save(s){if(CBStorage.held())throw Error('Récupération des données en attente');D.validate(s);CBStorage.writeRaw(key,JSON.stringify(s));}
function tile(){let detail='Polaires, VMG et défi tactique';try{const s=read();if(s.quiz.attempts)detail='Défi : '+s.quiz.best+'/'+D.cases.length+' · Sprint : '+fmt(s.sprint.best)+' pts';}catch{detail='Progression à récupérer';}return '<article class="cb-card"><a class="cb-card-link" href="#/practice/performance"><small>Simulateurs & défis</small><h3>Sailing Performance</h3><p>'+esc(detail)+'</p></a></article>';}
const button=(act,label,disabled=false,extra='')=>'<button type="button" class="cb-secondary" data-perf="'+act+'" '+extra+(disabled?' disabled':'')+'>'+label+'</button>';
const select=(id,items,value)=>'<select id="'+id+'">'+items.map(([v,t])=>'<option value="'+v+'"'+(String(v)===String(value)?' selected':'')+'>'+t+'</option>').join('')+'</select>';
const range=(id,min,max,step,value)=>'<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'">';
const active=()=>root?.isConnected&&window.CBShell?.route()==='practice/performance';
const stat=(caption,value)=>'<div class="cb-perf-stat"><strong>'+value+'</strong><span>'+caption+'</span></div>';
function laboratory(){
 return '<h2>Laboratoire VMG</h2><p>Compare deux réglages du bateau fictif. La VMG est la projection de la vitesse vers le sens de progression choisi.</p><div class="cb-perf-fields"><label>Vent fictif <span id="cbPerfWindValue">'+lab.wind+' nd</span>'+range('cbPerfWind',6,18,1,lab.wind)+'</label><label>Objectif'+select('cbPerfTarget',[['up','Vers le vent'],['down','Sous le vent']],lab.target)+'</label></div><div class="cb-perf-compare">'+['a','b'].map((k,i)=>'<div class="cb-card cb-perf-setting"><h3>Réglage '+(i?'B':'A')+'</h3><label>Angle au vent <span id="cbPerfAngle'+k+'">'+lab[k]+'°</span>'+range('cbPerfAngle'+k+'Input',0,180,1,lab[k])+'</label><label>Voile'+select('cbPerfSail'+k,[['foc','Foc'],['spi','Spi']],lab[k+'s'])+'</label></div>').join('')+'</div><div id="cbPerfLabResult" aria-live="polite"></div><p class="small mut">Polaire fictive issue du simulateur historique. Aucun seuil de sécurité, choix de voile ou réglage réel n’en est déduit.</p>';
}
function labResults(){
 const out=document.getElementById('cbPerfLabResult');if(!out)return;
 document.getElementById('cbPerfWindValue').textContent=lab.wind+' nd';for(const k of ['a','b'])document.getElementById('cbPerfAngle'+k).textContent=lab[k]+'°';
 const a=D.calc(lab.a,lab.wind,lab.as,lab.target),b=D.calc(lab.b,lab.wind,lab.bs,lab.target),best=D.best(lab.wind,lab.target),limit=Math.max(.1,best.vmg);
 const row=(name,r)=>'<div class="cb-perf-bar"><div><strong>'+name+'</strong><span>'+fmt(r.speed)+' nd vitesse · '+fmt(r.vmg)+' nd VMG</span></div><meter min="0" max="'+limit+'" value="'+Math.max(0,r.vmg)+'" aria-label="VMG positive '+name+'"></meter></div>';
 out.innerHTML='<div class="cb-hero"><h3>'+ (Math.abs(a.vmg-b.vmg)<.01?'Même VMG (à 0,01 nd près)':(a.vmg>b.vmg?'A':'B')+' progresse davantage vers l’objectif')+'</h3>'+row('A',a)+row('B',b)+'<p>Référence maximale du modèle à ce vent : '+fmt(best.vmg)+' nd · '+best.angle+'° · '+names[best.sail]+'.</p></div>';
}
function challenge(s){
 const q=s.quiz,idx=review===null?q.answers.length:review,finished=idx>=D.cases.length;
 if(finished)return '<h2>Défi polaire terminé</h2><div class="cb-perf-stats">'+stat('Score',D.quizScore(q.answers)+' / '+D.cases.length)+stat('Record',q.best+' / '+D.cases.length)+stat('Séries',q.attempts)+'</div><p>Les résultats sont ceux de la simulation, distincts des XP historiques.</p>'+button('quiz-reset','Rejouer le défi',CBStorage.held());
 const c=D.cases[idx],answered=review!==null,options=D.answers(idx),answer=D.correct(idx),choice=q.answers[idx],disabled=CBStorage.held();
 return '<h2>Défi polaire</h2><div class="cb-card cb-perf-question"><small>Situation '+(idx+1)+' / '+D.cases.length+' · score '+D.quizScore(q.answers)+'</small><h3>Vent fictif '+c.wind+' nd · '+targetLabel(c.target)+'</h3><p>Quel réglage donne la meilleure progression dans le modèle ?</p><div class="cb-perf-options">'+options.map((r,i)=>'<button type="button" data-perf="quiz-answer" data-option="'+i+'"'+(answered||disabled?' disabled':'')+' class="cb-secondary '+(answered&&i===answer?'perf-correct':answered&&i===choice?'perf-wrong':'')+'"><strong>'+r.angle+'° · '+names[r.sail]+'</strong>'+(answered?'<span>Vitesse '+fmt(r.speed)+' · VMG '+fmt(r.vmg)+' nd'+(i===answer?' · Maximum':'')+'</span>':'')+'</button>').join('')+'</div>'+(answered?'<p role="status">'+(answer===choice?'Exact.':'À revoir.')+' Le meilleur score est la VMG, pas nécessairement la vitesse brute.</p>'+button('quiz-next',idx===D.cases.length-1?'Voir le bilan':'Situation suivante'):'')+'</div><p class="mut">Série conservée à chaque réponse. Record : '+q.best+' / '+D.cases.length+'.</p>';
}
function sprint(s){
 const moves=s.sprint.moves,t=D.trajectory(moves),i=moves.length,ended=i===D.stages.length;
 return '<h2>Sprint tactique</h2><p>8 tours, chacun de 5 minutes fictives : avance vers le haut du plan de jeu et limite l’écart latéral. Changer de voile applique une perte ludique de 15 % sur le tour.</p><div class="cb-perf-stats">'+stat('Progression simulée',fmt(t.y)+' NM')+stat('Écart latéral',fmt(Math.abs(t.x))+' NM')+stat('Record',fmt(s.sprint.best)+' pts')+'</div><canvas id="cbPerfTrack" width="460" height="320" aria-label="Trace du jeu : '+fmt(t.y)+' NM vers le haut, écart latéral '+fmt(t.x)+' NM." role="img"></canvas><p class="small mut">Plan fictif sans coordonnées géographiques. Score de jeu = progression moins 0,35 × écart latéral absolu, minimum 0.</p>'+
 (ended?'<div class="cb-hero"><h3>Sprint terminé</h3><p>'+fmt(t.score)+' points · '+s.sprint.attempts+' sprint(s) terminé(s).</p>'+button('sprint-reset','Rejouer le sprint',CBStorage.held())+'</div>':
 '<div class="cb-card cb-perf-setting"><h3>Tour '+(i+1)+' / '+D.stages.length+'</h3><p>Vent fictif venant de '+D.stages[i].from+'° (axe du jeu 0° vers le haut), '+D.stages[i].wind+' nd.</p><label>Direction sur le plan de jeu <span id="cbPerfHeadingValue">'+heading+'°</span>'+range('cbPerfHeading',-90,90,5,heading)+'</label><label>Voile'+select('cbPerfSprintSail',[['foc','Foc'],['spi','Spi']],sail)+'</label><div id="cbPerfMovePreview" aria-live="polite"></div>'+button('sprint-move','Jouer le tour',CBStorage.held())+'</div>');
}
function drawTrack(s){
 const c=document.getElementById('cbPerfTrack');if(!c)return;
 const g=c.getContext('2d'),t=D.trajectory(s.sprint.moves),w=c.width,h=c.height,scale=36, px=x=>w/2+x*scale,py=y=>h-32-y*scale;
 g.fillStyle='#102f44';g.fillRect(0,0,w,h);g.strokeStyle='#426578';g.lineWidth=1;
 for(let a=-5;a<=5;a++){g.beginPath();g.moveTo(px(a),12);g.lineTo(px(a),h-24);g.stroke();}
 for(let a=0;a<=7;a++){g.beginPath();g.moveTo(20,py(a));g.lineTo(w-20,py(a));g.stroke();}
 g.setLineDash([6,5]);g.strokeStyle='#b8e4ed';g.beginPath();g.moveTo(px(0),py(0));g.lineTo(px(0),12);g.stroke();g.setLineDash([]);
 g.fillStyle='#d9f1f5';g.font='14px sans-serif';g.textAlign='center';g.fillText('Objectif ↑',w/2,18);g.fillText('Départ',w/2,h-8);
 g.strokeStyle='#6be2c0';g.lineWidth=3;g.beginPath();t.points.forEach((p,i)=>i?g.lineTo(px(p.x),py(p.y)):g.moveTo(px(p.x),py(p.y)));g.stroke();g.fillStyle='#fff';
 t.points.forEach((p,i)=>{g.beginPath();g.arc(px(p.x),py(p.y),i===t.points.length-1?6:3,0,Math.PI*2);g.fill();});
}
function sprintPreview(s){
 const el=document.getElementById('cbPerfMovePreview');if(!el)return;
 const i=s.sprint.moves.length;if(i>=D.stages.length)return;
 const r=D.move(i,heading,sail,s.sprint.moves[i-1]?.sail);
 document.getElementById('cbPerfHeadingValue').textContent=heading+'°';
 el.innerHTML='<p>Angle au vent : '+r.angle+'° · progression simulée : '+fmt(r.north)+' NM · déplacement latéral : '+fmt(r.east)+' NM'+(r.factor<1?' · pénalité de changement de voile':'')+'.</p>';
}
function render(){
 if(!active())return;
 let state;try{state=read();}catch(e){root.innerHTML='<h1>Sailing Performance</h1><p role="alert">Données de jeu illisibles, aucun remplacement automatique.</p><a href="#/profile/offline">Sauvegardes</a>';return;}
 root.innerHTML='<div class="cb-eyebrow">Pratique hors ligne</div><h1>Sailing Performance</h1><p class="mut">Atelier de Simulation · bateau et conditions fictifs, sans prescription pour la navigation réelle.</p><div class="cb-perf-tabs" role="group" aria-label="Ateliers">'+[['lab','Laboratoire VMG'],['quiz','Défi polaire'],['sprint','Sprint tactique']].map(([id,t])=>'<button type="button" data-perf="view" data-view="'+id+'" aria-pressed="'+(view===id)+'">'+t+'</button>').join('')+'</div>'+(notice?'<p role="status">'+esc(notice)+'</p>':'')+(CBStorage.held()?'<p role="alert">Récupération en attente : sauvegarde des jeux bloquée. <a href="#/profile/offline">Ouvrir les sauvegardes</a>.</p>':'')+(view==='lab'?laboratory():view==='quiz'?challenge(state):sprint(state));
 if(view==='lab')labResults();if(view==='sprint'){drawTrack(state);sprintPreview(state);}
}
async function mount(el){root=el;notice='';review=null;root.innerHTML='<h1>Sailing Performance</h1><p>Chargement…</p>';await CBStorage.ready;render();}
document.addEventListener('input',e=>{
 if(!active()||!root.contains(e.target))return;
 const id=e.target.id,v=e.target.value;
 if(id==='cbPerfWind')lab.wind=Number(v);
 else if(id==='cbPerfTarget')lab.target=v;
 else if(id==='cbPerfAngleaInput')lab.a=Number(v);
 else if(id==='cbPerfAnglebInput')lab.b=Number(v);
 else if(id==='cbPerfSaila')lab.as=v;
 else if(id==='cbPerfSailb')lab.bs=v;
 else if(id==='cbPerfHeading')heading=Number(v);
 else if(id==='cbPerfSprintSail')sail=v;
 else return;
 if(view==='lab')labResults();else if(view==='sprint')try{sprintPreview(read());}catch{}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-perf]');if(!active()||!b||!root.contains(b)||b.disabled)return;
 try{
  const action=b.dataset.perf;notice='';
  if(action==='view'){view=b.dataset.view;review=null;render();return;}
  if(action==='quiz-next'){review=null;render();return;}
  const s=read();
  if(action==='quiz-answer'&&review===null&&s.quiz.answers.length<D.cases.length){
   const i=s.quiz.answers.length,v=Number(b.dataset.option);if(!Number.isInteger(v)||v<0||v>=D.cases[i].options.length)throw Error('Option invalide');s.quiz.answers.push(v);
   if(s.quiz.answers.length===D.cases.length){s.quiz.attempts=Math.min(1000000,s.quiz.attempts+1);s.quiz.best=Math.max(s.quiz.best,D.quizScore(s.quiz.answers));}save(s);review=i;
  }else if(action==='quiz-reset'){s.quiz.answers=[];save(s);review=null;}
  else if(action==='sprint-move'&&s.sprint.moves.length<D.stages.length){
   D.move(s.sprint.moves.length,heading,sail,s.sprint.moves.at(-1)?.sail);s.sprint.moves.push({heading,sail});
   if(s.sprint.moves.length===D.stages.length){s.sprint.attempts=Math.min(1000000,s.sprint.attempts+1);s.sprint.best=Math.max(s.sprint.best,D.trajectory(s.sprint.moves).score);}save(s);
  }else if(action==='sprint-reset'){s.sprint.moves=[];save(s);heading=45;sail='foc';}
  render();
 }catch(err){notice=err.message;render();}
});
window.addEventListener('cb-storage-state',()=>{if(CBStorage.held()&&active()&&root.querySelector('[data-perf=quiz-answer]:not([disabled]),[data-perf=sprint-move]:not([disabled]),[data-perf=quiz-reset]:not([disabled]),[data-perf=sprint-reset]:not([disabled])'))render();});
window.CBPerformance={tile,mount};
})();
