// Local passage log + boat profile. User-entered information only; no routing.
(() => {
'use strict';
const D=window.CBVoyageData,$=id=>document.getElementById(id),KEY='voile-voyages';
if(!$('traversee')||!$('bateau'))return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
const now=()=>today()+'T'+new Date().toTimeString().slice(0,5);
const uid=()=>globalThis.crypto?.randomUUID?.()||'v'+Date.now().toString(36)+Math.random().toString(36).slice(2);
let raw=null,state=D.empty(),loadError='',day=null,editTrip=false,editEntry=null,editWatch=null,busy=false,entryKind='journal',filters={q:'',category:'all',date:'',highlights:false};
function load(){try{const next=localStorage.getItem(KEY);state=next===null?D.empty():D.validate(JSON.parse(next));raw=next;loadError='';}catch(e){loadError='Données existantes non modifiées : '+e.message;}}
load();
const resetFilters=()=>{filters={q:'',category:'all',date:'',highlights:false};};
const selected=()=>state.passages.find(p=>p.id===state.selected)||null;
const type=()=>document.documentElement.dataset.boat==='cata'?'cata':'mono';
const boat=()=>state.profile?{...state.profile,type:type()}:null;
function persist(next){
 if(loadError)throw Error(loadError+' ; exporter avant toute restauration.');
 if(CBStorage.held())throw Error('Récupération des données en attente : ouvrir les sauvegardes avant modification.');
 if(localStorage.getItem(KEY)!==raw)throw Error('Données modifiées dans un autre onglet. Recharger avant de continuer.');
 D.validate(next);const serialized=JSON.stringify(next);
 CBStorage.writeRaw(KEY,serialized);state=next;raw=serialized;
 window.dispatchEvent(new Event('cb-voyage-state'));
}
const mutate=fn=>{const next=JSON.parse(JSON.stringify(state));fn(next);persist(next);};
const patch=fn=>mutate(s=>{const p=s.passages.find(p=>p.id===state.selected);if(!p)throw Error('Traversée introuvable');fn(p);});
const active=p=>{if(!p||p.status!=='active')throw Error('Traversée clôturée : rouvrir avant modification');};
const field=(key,label,value='',attrs='')=>'<label class="cb-v-field">'+esc(label)+'<input name="'+key+'" value="'+esc(value)+'" '+attrs+'></label>';
const area=(key,label,value='',max=300)=>'<label class="cb-v-field">'+esc(label)+'<textarea name="'+key+'" maxlength="'+max+'" rows="3">'+esc(value)+'</textarea></label>';
const choice=(key,label,options,value)=>'<label class="cb-v-field">'+esc(label)+'<select name="'+key+'">'+options.map(([k,t])=>'<option value="'+esc(k)+'"'+(k===value?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';
const button=(act,txt,cls='')=>'<button type="button" class="'+cls+'" data-v-act="'+act+'">'+txt+'</button>';
const msg=(root,text)=>{const el=$(root==='boat'?'cbBoatStatus':'cbTripStatus');if(el)el.textContent=text;};
const formData=f=>Object.fromEntries(new FormData(f).entries());
function renderBoat(){
 const root=$('cbBoatBody');if(!root)return;
 const b=boat()||Object.fromEntries(Object.keys(D.boatFields).map(k=>[k,'']));
 root.innerHTML='<form id="cbBoatForm" class="card cb-v-form">'+choice('type','Type de bateau',[['mono','Monocoque'],['cata','Catamaran']],type())+'<div class="cb-v-fields">'+Object.entries(D.boatFields).map(([k,[label,max]])=>max>120?area(k,label,b[k],max):field(k,label,b[k],['length','beam','draft','displacement'].includes(k)?'type="number" step="any" min="0.01" max="100000"':'maxlength="'+max+'"')).join('')+'</div><p class="small mut">Informations déclaratives. Aucun seuil de vent, réglage ou limite de sécurité n’est déduit du modèle. Consulter le manuel et le chef de bord.</p><button class="p" type="submit">Enregistrer le profil</button></form>';
 if(loadError)msg('boat',loadError);
}
function tripForm(p){
 const x=p||{name:'',from:'',to:'',start:today(),days:21,minutes:20,level:'debutant',goals:['bases','meteo'],boat:null};
 return '<form id="cbTripForm" class="card cb-v-form"><h3>'+(p?'Modifier la traversée':'Nouvelle traversée')+'</h3><div class="cb-v-fields">'+field('name','Nom de la traversée',x.name,'required maxlength="100"')+field('from','Départ (facultatif)',x.from,'maxlength="100"')+field('to','Destination (facultatif)',x.to,'maxlength="100"')+field('start','Date de départ prévue',x.start,'type="date" required')+field('days','Durée prévue (jours)',x.days,'type="number" min="1" max="365" required')+field('minutes','Formation quotidienne (minutes)',x.minutes,'type="number" min="5" max="120" required')+choice('level','Niveau',[['debutant','Débutant'],['intermediaire','Intermédiaire'],['avance','Avancé']],x.level)+'</div><fieldset><legend>Objectifs de formation</legend>'+Object.entries(D.goals).map(([k,v])=>'<label class="cb-v-check"><input type="checkbox" name="goals" value="'+k+'" '+(x.goals.includes(k)?'checked':'')+'>'+esc(v)+'</label>').join('')+'</fieldset><label class="cb-v-check"><input type="checkbox" name="linkBoat" '+(!p&&boat()||p?.boat?'checked':'')+' '+(!boat()?'disabled':'')+'> Associer une copie du profil bateau actuel</label><p class="small mut">Dates et durée de formation prévues uniquement. Aucune ETA ni position calculée. Les changements de programme ne suppriment pas les tâches cochées.</p><button class="p" type="submit">Enregistrer</button> '+button('cancel-trip','Annuler')+'</form>';
}
function entryForm(e){
 const x=e||{at:now(),zone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',lat:null,lon:null,pressure:null,course:null,wind:null,weather:'',sea:'',sails:'',manoeuvre:'',notes:'',photo:null,kind:entryKind,distance:null,highlight:false};
 return '<form id="cbEntryForm" class="card cb-v-form"><h3>'+(e?'Modifier l’entrée':'Nouvelle observation / manœuvre')+'</h3><div class="cb-v-fields">'+choice('kind','Type d’observation',Object.entries(D.kinds),D.kind(x))+field('at','Date et heure déclarées',x.at,'type="datetime-local" required')+field('zone','Fuseau / heure de référence',x.zone,'required maxlength="60"')+field('lat','Latitude décimale (−90 à 90)',x.lat,'type="number" step="any" min="-90" max="90"')+field('lon','Longitude décimale (−180 à 180)',x.lon,'type="number" step="any" min="-180" max="180"')+field('pressure','Pression observée (hPa)',x.pressure,'type="number" step="any" min="800" max="1100"')+field('course','Cap relevé (°)',x.course,'type="number" step="any" min="0" max="359.999"')+field('wind','Vent observé (nd)',x.wind,'type="number" step="any" min="0" max="250"')+field('distance','Distance depuis le relevé précédent (NM, facultatif)',x.distance,'type="number" step="any" min="0" max="10000"')+area('weather','Météo / visibilité observées',x.weather,300)+area('sea','État de mer',x.sea,200)+area('sails','Voiles',x.sails,200)+area('manoeuvre','Manœuvre / exercice',x.manoeuvre,300)+'</div>'+area('notes','Notes et retour d’expérience',x.notes,2000)+'<label class="cb-v-check"><input type="checkbox" name="highlight" '+(x.highlight?'checked':'')+'> Marquer comme moment fort</label>'+ '<label class="cb-v-field">Photo facultative (locale, compressée)<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>'+(x.photo?'<label class="cb-v-check"><input type="checkbox" name="removePhoto">Retirer la photo actuelle</label>':'')+'<p class="small mut">Saisie manuelle, pas de GPS ni de transmission. Ne saisir la distance que pour un seul intervalle, sans double comptage. Photos réduites à 640 px, maximum 120 ko environ par image. Budget total du carnet et du profil : 2 Mo.</p><button class="p" type="submit">Enregistrer l’entrée</button> '+button('cancel-entry','Annuler')+'</form>';
}
function watchForm(w){
 const x=w||{from:now(),to:'',zone:Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',person:'',notes:''};
 return '<form id="cbWatchForm" class="card cb-v-form"><h3>Quart indicatif</h3><div class="cb-v-fields">'+field('person','Équipier / initiales',x.person,'required maxlength="100"')+field('from','Début déclaré',x.from,'type="datetime-local" required')+field('to','Fin déclarée',x.to,'type="datetime-local" required')+field('zone','Fuseau déclaré (commun aux deux horaires)',x.zone,'required maxlength="60"')+'</div>'+area('notes','Notes',x.notes,300)+'<p class="small mut">Mémo uniquement. Aucun calcul de repos, de sécurité, de chevauchement ni de conformité. Le chef de bord valide l’organisation réelle.</p><button class="p" type="submit">Enregistrer le quart</button> '+button('cancel-watch','Annuler')+'</form>';
}
function summary(){
 const p=state.passages.find(x=>x.id===state.selected&&x.status==='active');if(!p)return null;
 return {name:p.name,from:p.from,to:p.to,day:D.calendarDay(p.start,today()),days:p.days,...D.tally(p)};
}
const nm=n=>Number(n.toFixed(2)).toLocaleString('fr-FR');
function explorer(p){
 const x=D.explore(p),showDistance=x.distanceCount?nm(x.distance)+' NM':'—';
 return '<div class="card cb-ocean-panel"><h3>Ocean Explorer</h3><p class="small mut">Ton journal de traversée, à partir de tes observations.</p><div class="cb-ocean-stats"><div><strong>'+x.days.length+'</strong><span>Jours renseignés</span></div><div><strong>'+x.entries+'</strong><span>Observations</span></div><div><strong>'+showDistance+'</strong><span>Distance déclarée</span></div><div><strong>'+x.highlights+'</strong><span>Moments forts</span></div></div><p class="small mut">Somme des distances déclarées, pas un calcul de route ni une mesure de navigation. Dates et fuseaux saisis, non convertis en UTC.</p><div class="cb-strip">'+(p.status==='active'?button('new-entry:faune','+ Faune marine')+button('new-entry:meteo','+ Météo')+button('new-entry:souvenir','+ Souvenir'):'')+button('export-journal','Exporter le journal texte')+'</div>'+
 (x.days.length?'<details><summary>Journal par jour</summary><div class="cb-ocean-days">'+x.days.map(d=>'<button type="button" class="cb-ocean-day" data-v-act="filter-day:'+d.date+'"><strong>'+esc(d.date)+'</strong><span>'+d.count+' obs. · '+d.highlights+' moments forts'+(d.distanceCount?' · '+nm(d.distance)+' NM':'')+'</span><small>'+esc(d.zones.join(' / '))+'</small></button>').join('')+'</div></details>':'')+
 (x.readings.length?'<details><summary>Derniers relevés météo ('+x.readings.length+')</summary><div class="cb-ocean-readings">'+x.readings.map(e=>'<div class="cb-ocean-reading"><small>'+esc(e.at.replace('T',' ')+' · '+e.zone)+'</small><span><b>'+ (e.pressure===null?'—':e.pressure+' hPa')+'</b><b>'+(e.wind===null?'—':e.wind+' nd')+'</b></span>'+(e.wind===null?'':'<meter min="0" max="'+Math.max(1,...x.readings.map(r=>r.wind||0))+'" value="'+e.wind+'" aria-label="Vent observé"></meter>')+'</div>').join('')+'</div><p class="small mut">Relevés historiques saisis ; échelle relative au maximum affiché, pas un indicateur de sécurité ni une prévision.</p></details>':'')+'</div>';
}
function filtersHtml(){
 return '<div class="cb-v-fields cb-ocean-filters"><label class="cb-v-field">Rechercher dans ce carnet<input id="cbOceanSearch" type="search" maxlength="200" value="'+esc(filters.q)+'" placeholder="Note, météo, faune…"></label><label class="cb-v-field">Catégorie<select id="cbOceanKind"><option value="all">Toutes</option>'+Object.entries(D.kinds).map(([id,t])=>'<option value="'+id+'"'+(id===filters.category?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label><label class="cb-v-field">Date déclarée<input type="date" id="cbOceanDate" value="'+esc(filters.date)+'"></label><label class="cb-v-check"><input type="checkbox" id="cbOceanHighlights" '+(filters.highlights?'checked':'')+'> Moments forts uniquement</label></div><button type="button" data-v-act="reset-filters">Effacer les filtres</button><p id="cbOceanCount" role="status"></p>';
}
function entriesHtml(p){
 const entries=D.filterEntries(p.entries,filters),open=p.status==='active';
 return entries.length?entries.map(e=>'<article class="card cb-v-log"><div class="cb-ocean-tags"><span>'+esc(D.kinds[D.kind(e)])+'</span>'+(e.highlight?'<span>★ Moment fort</span>':'')+'</div><h3>'+esc(e.at.replace('T',' '))+' · '+esc(e.zone)+'</h3><p>'+esc(e.lat===null?'Position non renseignée':e.lat+'°, '+e.lon+'°')+'</p><p>'+esc([e.pressure===null?'':e.pressure+' hPa',e.course===null?'':e.course+'° cap',e.wind===null?'':e.wind+' nd',e.distance==null?'':nm(e.distance)+' NM déclarés'].filter(Boolean).join(' · '))+'</p>'+[['Météo',e.weather],['Mer',e.sea],['Voiles',e.sails],['Manœuvre',e.manoeuvre],['Notes',e.notes]].filter(x=>x[1]).map(([k,v])=>'<p><b>'+k+' :</b> '+esc(v)+'</p>').join('')+(e.photo?'<img loading="lazy" class="cb-v-photo" src="'+esc(e.photo)+'" alt="Photo locale du carnet">':'')+(open?'<div class="cb-strip">'+button('edit-entry:'+e.id,'Modifier')+button('delete-entry:'+e.id,'Supprimer')+'</div>':'')+'</article>').join(''):'<p class="mut">Aucune observation ne correspond.</p>';
}
function renderEntries(){
 const p=selected(),root=$('cbOceanEntries'),count=$('cbOceanCount');if(!p||!root||!count)return;
 root.innerHTML=entriesHtml(p);count.textContent=D.filterEntries(p.entries,filters).length+' / '+p.entries.length+' observations';
}
function renderTrip(){
 const root=$('cbTripBody');const p=selected();if(!root)return;
 let html='<div class="cb-strip">'+button('new-trip','Nouvelle traversée','cb-primary')+'<label class="cb-v-field">Traversées<select id="cbTripSelect"><option value="">Choisir…</option>'+state.passages.map(v=>'<option value="'+v.id+'"'+(v.id===p?.id?' selected':'')+'>'+esc(v.name)+(v.status==='closed'?' (clôturée)':'')+'</option>').join('')+'</select></label></div><label class="cb-v-field">Importer une traversée JSON (ajout sans écrasement)<input id="cbTripImport" type="file" accept=".json,application/json"></label>';
 if(editTrip)html+=tripForm(editTrip==='new'?null:p);
 if(!p){root.innerHTML=html+'<p>Aucune traversée sélectionnée. Créer un programme local pour commencer.</p>';if(loadError)msg('trip',loadError);return;}
 const open=p.status==='active',elapsed=D.calendarDay(p.start,today()),t=D.tally(p);day=Math.max(1,Math.min(p.days,day??elapsed));
 html+='<div class="card cb-v-summary"><h3>'+esc(p.name)+'</h3><p>'+esc(p.from||'Départ non renseigné')+' → '+esc(p.to||'Destination non renseignée')+'</p><p>'+esc(p.start)+' · '+p.days+' jours prévus · '+p.minutes+' min/jour</p><p>'+(!open?'Clôturée le '+esc(p.closed):elapsed<1?'Avant le départ prévu':elapsed>p.days?'Durée prévue dépassée':'Jour '+elapsed+' / '+p.days+' (calendrier prévu)')+'</p><p>'+t.done+' / '+t.total+' activités cochées · auto-déclaration, pas de compétence certifiée</p><p>'+ (p.boat?'Bateau associé : '+esc(p.boat.name||p.boat.model||p.boat.type):'Aucun profil associé')+'</p><div class="cb-strip">'+(open?button('edit-trip','Modifier')+button('close-trip','Clôturer et archiver'):button('reopen-trip','Rouvrir'))+button('export-json','Exporter JSON') +button('export-csv','Exporter carnet CSV')+button('export-legacy','Exporter JSON V1.1')+'</div></div>';
 html+=explorer(p);
 html+='<div class="card"><h3>Programme de formation</h3><label class="cb-v-field">Jour du programme<input id="cbPlanDay" type="number" min="1" max="'+p.days+'" value="'+day+'"></label><p class="small mut">Activités pédagogiques uniquement, à adapter aux conditions et aux consignes du bord.</p>'+D.plan(p,day).map(t=>'<div class="cb-v-task"><label class="cb-v-check"><input type="checkbox" data-v-task="'+t.id+'" '+(p.done[t.id]?'checked':'')+' '+(!open?'disabled':'')+'>'+esc(t.label)+' · '+t.minutes+' min</label><a href="'+t.href+'">Ouvrir le module</a></div>').join('')+'</div>';
 html+='<div class="card"><h3>Carnet de bord personnel</h3><p class="small mut">Observations déclarées. Ce carnet ne remplace pas un journal réglementaire.</p>'+(open?button('new-entry','Ajouter une entrée','cb-primary'):'')+filtersHtml()+'</div>';
 if(editEntry!==null&&open)html+=entryForm(p.entries.find(e=>e.id===editEntry));
 html+='<div id="cbOceanEntries"></div>';
 html+='<div class="card"><h3>Quarts indicatifs</h3><p class="small mut">Planning manuel, sans évaluation de la sécurité ni calcul de temps de repos.</p>'+(open?button('new-watch','Ajouter un quart','cb-primary'):'')+'</div>';
 if(editWatch!==null&&open)html+=watchForm(p.watches.find(w=>w.id===editWatch));
 html+=p.watches.slice().sort((a,b)=>a.from.localeCompare(b.from)).map(w=>'<article class="card"><h3>'+esc(w.person)+'</h3><p>'+esc(w.from.replace('T',' '))+' → '+esc(w.to.replace('T',' '))+' · '+esc(w.zone)+'</p><p>'+esc(w.notes)+'</p>'+(open?'<div class="cb-strip">'+button('edit-watch:'+w.id,'Modifier')+button('delete-watch:'+w.id,'Supprimer')+'</div>':'')+'</article>').join('');
 html+='<div class="card"><h3>Bilan pédagogique</h3><p>'+t.done+' activités cochées sur '+t.total+' prévues · '+p.entries.length+' observations · '+p.watches.length+' quarts saisis.</p>'+p.goals.map(g=>{const tasks=Array.from({length:p.days},(_,i)=>D.plan(p,i+1).find(x=>x.goal===g));return '<p>'+esc(D.goals[g])+' : '+tasks.filter(x=>p.done[x.id]).length+' / '+tasks.length+'</p>';}).join('')+'<p class="small mut">Aucune certification de compétence ou mesure du temps de navigation.</p></div>';
 root.innerHTML=html;renderEntries();if(loadError)msg('trip',loadError);
}
function download(data,name,type){const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
async function photo(file){
 if(!file?.size)return null;if(file.size>12*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Photo JPEG, PNG ou WebP de 12 Mo maximum');
 const url=URL.createObjectURL(file);try{
 const im=new Image();im.src=url;await im.decode();if(im.naturalWidth*im.naturalHeight>50000000)throw Error('Image trop grande');
 const c=document.createElement('canvas'),s=Math.min(1,640/Math.max(im.naturalWidth,im.naturalHeight));c.width=Math.max(1,Math.round(im.naturalWidth*s));c.height=Math.max(1,Math.round(im.naturalHeight*s));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);
 for(const q of [.72,.5,.3]){const data=c.toDataURL('image/jpeg',q);if(data.length<=160000)return data;}throw Error('Photo trop lourde après compression');
 }finally{URL.revokeObjectURL(url);}
}
const number=v=>v===''?null:Number(v);
$('cbBoatBody').addEventListener('submit',e=>{e.preventDefault();try{const f=formData(e.target),p=Object.fromEntries(Object.keys(D.boatFields).map(k=>[k,String(f[k]||'').trim()]));D.validateProfile({...p,type:f.type},true);mutate(s=>{s.profile=p;});window.setT(f.type);if(type()!==f.type||JSON.parse(localStorage.getItem('voile-type'))!==f.type)throw Error('Profil sauvegardé, type historique non enregistré');renderBoat();msg('boat','Profil enregistré localement.');}catch(err){msg('boat',err.message);}});
$('cbTripBody').addEventListener('submit',async e=>{e.preventDefault();if(busy)return;busy=true;const f=e.target;const submit=f.querySelector('[type=submit]');if(submit)submit.disabled=true;
 try{
 const x=formData(f),p=selected();
 if(f.id==='cbTripForm'){
  const goals=new FormData(f).getAll('goals'),isNew=editTrip==='new';
  if(!isNew)active(p);
  const v={id:isNew?uid():p.id,name:x.name.trim(),from:x.from.trim(),to:x.to.trim(),start:x.start,days:Number(x.days),minutes:Number(x.minutes),level:x.level,goals,status:'active',closed:null,boat:x.linkBoat?(boat()||p?.boat||null):null,done:isNew?{}:p.done,entries:isNew?[]:p.entries,watches:isNew?[]:p.watches};
  D.validatePassage(v);mutate(s=>{if(isNew)s.passages.push(v);else s.passages=s.passages.map(y=>y.id===v.id?v:y);s.selected=v.id;});editTrip=false;day=null;resetFilters();
 }else if(f.id==='cbEntryForm'){
  active(p);const old=p.entries.find(y=>y.id===editEntry),v={id:old?.id||uid(),at:x.at,zone:x.zone.trim(),lat:number(x.lat),lon:number(x.lon),pressure:number(x.pressure),course:number(x.course),wind:number(x.wind),weather:x.weather,sea:x.sea,sails:x.sails,manoeuvre:x.manoeuvre,notes:x.notes,photo:x.removePhoto?null:old?.photo||null,kind:x.kind,distance:number(x.distance),highlight:!!x.highlight};
  if(v.kind==='journal')delete v.kind;if(v.distance===null)delete v.distance;if(!v.highlight)delete v.highlight;
  if(x.photo?.size)v.photo=await photo(x.photo);
  if(selected()?.id!==p.id)throw Error('Traversée modifiée pendant la préparation de la photo');
  patch(y=>{active(y);y.entries=old?y.entries.map(z=>z.id===v.id?v:z):[...y.entries,v];});editEntry=null;resetFilters();
 }else if(f.id==='cbWatchForm'){
  active(p);const old=p.watches.find(y=>y.id===editWatch),v={id:old?.id||uid(),person:x.person.trim(),from:x.from,to:x.to,zone:x.zone.trim(),notes:x.notes};
  patch(y=>{y.watches=old?y.watches.map(z=>z.id===v.id?v:z):[...y.watches,v];});editWatch=null;
 }else return;
 renderTrip();msg('trip','Enregistré localement.');
 }catch(err){msg('trip',err.message);}finally{busy=false;if(submit)submit.disabled=false;}
});
$('cbTripBody').addEventListener('click',e=>{const b=e.target.closest('[data-v-act]');if(!b||busy)return;try{const [act,id]=b.dataset.vAct.split(':'),p=selected();
 if(act==='new-trip'){editTrip='new';editEntry=editWatch=null;}
 else if(act==='edit-trip'){active(p);editTrip=true;}
 else if(act==='cancel-trip')editTrip=false;
 else if(act==='close-trip'){active(p);if(!confirm('Clôturer cette traversée ? Le carnet et le programme seront conservés en lecture seule.'))return;patch(x=>{x.status='closed';x.closed=today();});editTrip=false;editEntry=editWatch=null;}
 else if(act==='reopen-trip'){if(!confirm('Rouvrir cette traversée archivée ?'))return;patch(x=>{x.status='active';x.closed=null;});}
 else if(act==='export-json'){download(JSON.stringify({app:'choque-borde-passage',schema:1,passage:p},null,2),'choque-borde-'+p.id+'.json','application/json');return;}
 else if(act==='export-journal'){download(D.journal(p),'journal-'+p.id+'.txt','text/plain;charset=utf-8');return;}
 else if(act==='export-legacy'){if(!confirm('Exporter une copie compatible V1.1 sans catégories, distances et moments forts ? Le carnet actuel reste intégral.'))return;download(JSON.stringify({app:'choque-borde-passage',schema:1,passage:D.legacyPassage(p)},null,2),'choque-borde-v11-'+p.id+'.json','application/json');return;}
 else if(act==='filter-day'){filters.date=id;filters.q='';filters.category='all';filters.highlights=false;}
 else if(act==='reset-filters'){resetFilters();}
 else if(act==='export-csv'){download(D.csv(p),'carnet-'+p.id+'.csv','text/csv;charset=utf-8');return;}
 else if(act==='new-entry'||act==='edit-entry'){active(p);entryKind=act==='new-entry'&&Object.hasOwn(D.kinds,id)?id:'journal';editEntry=act==='new-entry'?'new':id;editWatch=null;}
 else if(act==='cancel-entry')editEntry=null;
 else if(act==='delete-entry'){active(p);if(!confirm('Supprimer cette entrée du carnet ?'))return;patch(x=>{x.entries=x.entries.filter(z=>z.id!==id);});editEntry=null;}
 else if(act==='new-watch'||act==='edit-watch'){active(p);editWatch=id||'new';editEntry=null;}
 else if(act==='cancel-watch')editWatch=null;
 else if(act==='delete-watch'){active(p);if(!confirm('Supprimer ce quart indicatif ?'))return;patch(x=>{x.watches=x.watches.filter(z=>z.id!==id);});editWatch=null;}
 renderTrip();msg('trip','');
 if(act==='new-entry'||act==='edit-entry')$('cbEntryForm')?.scrollIntoView({block:'start'});
 if(act==='filter-day')$('cbOceanSearch')?.scrollIntoView({block:'center'});
 }catch(err){msg('trip',err.message);}});
$('cbTripBody').addEventListener('change',async e=>{const el=e.target;if(busy)return;try{
 if(['cbOceanKind','cbOceanDate','cbOceanHighlights'].includes(el.id)){if(el.id==='cbOceanKind')filters.category=el.value;else if(el.id==='cbOceanDate')filters.date=el.value;else filters.highlights=el.checked;renderEntries();return;}
 if(el.id==='cbTripSelect'){resetFilters();mutate(s=>{s.selected=el.value||null;});day=null;editTrip=false;editEntry=editWatch=null;}
 else if(el.id==='cbPlanDay'){day=Math.min(selected().days,Math.max(1,Math.round(+el.value)||1));}
 else if(el.dataset.vTask){const p=selected();active(p);if(!D.plan(p,day).some(x=>x.id===el.dataset.vTask))throw Error('Activité inconnue');patch(x=>{if(el.checked)x.done[el.dataset.vTask]=true;else delete x.done[el.dataset.vTask];});}
 else if(el.id==='cbTripImport'){const file=el.files[0];if(!file)return;busy=true;if(file.size>D.MAX)throw Error('Fichier trop volumineux');const data=JSON.parse(await file.text());if(data.app!=='choque-borde-passage'||data.schema!==1)throw Error('Format de traversée invalide');D.validatePassage(data.passage);if(state.passages.some(x=>x.id===data.passage.id))throw Error('Traversée déjà présente : aucun écrasement');if(!confirm('Ajouter cette traversée : '+data.passage.name+' ? Aucun autre carnet ne sera modifié.'))return;mutate(s=>{s.passages.push(data.passage);s.selected=data.passage.id;});resetFilters();day=null;editTrip=false;editEntry=editWatch=null;}
 else return;renderTrip();msg('trip','');
 }catch(err){msg('trip',err.message);if(el.dataset.vTask)el.checked=!el.checked;}finally{busy=false;if(el.id==='cbTripImport')el.value='';}});
$('cbTripBody').addEventListener('input',e=>{if(e.target.id==='cbOceanSearch'){filters.q=e.target.value;renderEntries();}});
document.addEventListener('cb-view-enter',e=>{if(e.detail.id==='bateau')renderBoat();if(e.detail.id==='traversee')renderTrip();});
window.addEventListener('storage',e=>{if(e.key===KEY){msg('boat','Données modifiées dans un autre onglet. Recharger avant modification.');msg('trip','Données modifiées dans un autre onglet. Recharger avant modification.');}});
renderBoat();renderTrip();
window.CBVoyage={summary,boat,context:()=>({type:type()}),snapshot:()=>JSON.parse(JSON.stringify(state))};
})();
