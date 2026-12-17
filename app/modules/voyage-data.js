// Shared local schema and deterministic training planner. No external services.
(() => {
'use strict';
const DAY=86400000, MAX=2000000;
const levels=['debutant','intermediaire','avance'];
const goals={bases:'Fondamentaux',manoeuvres:'Manœuvres',meteo:'Météo marine',securite:'Sécurité',navigation:'Navigation'};
const topics={
 bases:[['allures','Revoir les allures'],['bases','Identifier l’accastillage'],['reglages','Observer les penons'],['quiz','Réviser les connaissances']],
 manoeuvres:[['manoeuvres','Relire les manœuvres'],['noeuds','Réviser les nœuds'],['voilure','Reconnaître les voiles'],['port','Revoir les repères au port']],
 meteo:[['meteo','Étudier un chapitre météo'],['vent','Revoir le vent apparent'],['meteo','Lire un bulletin fictif'],['meteo','Vérifier ses connaissances météo']],
 securite:[['securite','Relire les consignes pédagogiques'],['fiche','Revoir les fiches à bord'],['scenarios','S’exercer sur un scénario']],
 navigation:[['cap','Réviser le cap'],['permis','Réviser une fiche de permis'],['regate','S’entraîner en simulation'],['culture','Réviser le vocabulaire marin']]
};
const kinds=Object.freeze({journal:'Journal',navigation:'Navigation',meteo:'Météo',manoeuvre:'Manœuvre',faune:'Faune marine',escale:'Escale',vie:'Vie à bord',souvenir:'Souvenir'});
const routes={quiz:'practice',scenarios:'practice',regate:'practice',securite:'aboard',fiche:'aboard'};
const boatFields={name:['Nom du bateau',100],model:['Modèle / constructeur',100],year:['Année',4],length:['Longueur (m)',20],beam:['Largeur (m)',20],draft:['Tirant d’eau (m)',20],displacement:['Déplacement (t)',20],rig:['Gréement',120],sails:['Voiles et prises de ris',500],engine:['Moteur(s)',300],anchor:['Ancre et chaîne',300],equipment:['Équipements navigation / sécurité',700],manual:['Référence du manuel constructeur',300]};
const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str=(v,n)=>typeof v==='string'&&v.length<=n;
const id=v=>str(v,80)&&/^[a-zA-Z0-9_-]+$/.test(v);
function date(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const t=Date.parse(v+'T00:00:00Z');return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===v;}
function dateTime(v){return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(v)&&date(v.slice(0,10));}
const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
const empty=()=>({schema:1,profile:null,passages:[],selected:null});
function fail(s){throw Error(s);}
const exact=(v,keys)=>Object.keys(v).every(k=>keys.includes(k));
function validateProfile(v,withType=false){
 if(!object(v)||!exact(v,[...Object.keys(boatFields),...(withType?['type']:[])]))fail('Profil invalide');
 for(const [k,[label,max]] of Object.entries(boatFields)){if(!str(v[k],max))fail(label+' : champ invalide');if(['length','beam','draft','displacement'].includes(k)&&v[k]!==''&&(!/^\d+(\.\d+)?$/.test(v[k])||!finite(+v[k],0.01,100000)))fail(label+' : valeur positive attendue');}
 if(v.year!==''&&!/^\d{4}$/.test(v.year))fail('Année : quatre chiffres attendus');
 if(withType&&!['mono','cata'].includes(v.type))fail('Type de bateau invalide');
 return v;
}
function validatePassage(p){
 if(!object(p)||!exact(p,['id','name','from','to','start','days','minutes','level','goals','status','closed','boat','done','entries','watches'])||!id(p.id)||!str(p.name,100)||!p.name.trim()||!str(p.from,100)||!str(p.to,100)||!date(p.start)||!Number.isInteger(p.days)||!finite(p.days,1,365)||!Number.isInteger(p.minutes)||!finite(p.minutes,5,120)||!levels.includes(p.level)||!Array.isArray(p.goals)||!p.goals.length||p.goals.length>5||new Set(p.goals).size!==p.goals.length||p.goals.some(g=>!Object.hasOwn(goals,g))||!['active','closed'].includes(p.status)||!(p.closed===null||date(p.closed))||(p.status==='closed')!==(p.closed!==null)||!object(p.done)||!Array.isArray(p.entries)||!Array.isArray(p.watches))fail('Traversée invalide');
 if(p.boat!==null)validateProfile(p.boat,true);
 if(Object.keys(p.done).length>3650||Object.entries(p.done).some(([k,v])=>!/^d(?:[1-9]\d{0,2}):[a-z]+:[0-3]$/.test(k)||v!==true))fail('Programme invalide');
 if(p.entries.length>400||p.watches.length>400)fail('Limite d’enregistrements atteinte');
 const ids=new Set();
 for(const e of p.entries){if(!object(e)||!exact(e,['id','at','zone','lat','lon','pressure','course','wind','weather','sea','sails','manoeuvre','notes','photo','kind','distance','highlight'])||!id(e.id)||ids.has(e.id)||!dateTime(e.at)||!str(e.zone,60)||!e.zone.trim()||!(e.lat===null||finite(e.lat,-90,90))||!(e.lon===null||finite(e.lon,-180,180))||(e.lat===null)!==(e.lon===null)||!str(e.weather,300)||!str(e.sea,200)||!str(e.sails,200)||!str(e.manoeuvre,300)||!str(e.notes,2000)||!(e.pressure===null||finite(e.pressure,800,1100))||!(e.course===null||finite(e.course,0,359.999))||!(e.wind===null||finite(e.wind,0,250))||!(e.kind===undefined||typeof e.kind==='string'&&Object.hasOwn(kinds,e.kind))||!(e.distance===undefined||e.distance===null||finite(e.distance,0,10000))||!(e.highlight===undefined||typeof e.highlight==='boolean')||!(e.photo===null||str(e.photo,160000)&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(e.photo)))fail('Entrée de carnet invalide');ids.add(e.id);}
 ids.clear();
 for(const w of p.watches){if(!object(w)||!exact(w,['id','from','to','zone','person','notes'])||!id(w.id)||ids.has(w.id)||!dateTime(w.from)||!dateTime(w.to)||w.from>=w.to||!str(w.zone,60)||!w.zone.trim()||!str(w.person,100)||!w.person.trim()||!str(w.notes,300))fail('Quart indicatif invalide');ids.add(w.id);}
 return p;
}
function validate(v){
 if(!object(v)||!exact(v,['schema','profile','passages','selected'])||v.schema!==1||!Array.isArray(v.passages)||v.passages.length>40||!(v.selected===null||id(v.selected))||JSON.stringify(v).length>MAX)fail('Données de voyage invalides ou trop volumineuses (2 Mo maximum)');
 if(v.profile!==null)validateProfile(v.profile);
 const ids=new Set();for(const p of v.passages){validatePassage(p);if(ids.has(p.id))fail('Traversée en double');ids.add(p.id);}
 if(v.selected!==null&&!ids.has(v.selected))fail('Traversée sélectionnée inconnue');
 return v;
}
const calendarDay=(start,now)=>Math.floor((Date.parse(now+'T00:00:00Z')-Date.parse(start+'T00:00:00Z'))/DAY)+1;
function plan(p,day){
 if(!Number.isInteger(day)||day<1||day>p.days)return [];
 const offset=levels.indexOf(p.level);
 return p.goals.map((g,i)=>{const a=topics[g],index=(day-1+offset)%a.length,item=a[index];return {id:'d'+day+':'+g+':'+index,goal:g,module:item[0],label:item[1],href:'#/'+(routes[item[0]]||'learn')+'/'+item[0],minutes:Math.floor(p.minutes/p.goals.length)+(i<p.minutes%p.goals.length?1:0)};});
}
function tally(p){let total=0,done=0;for(let day=1;day<=p.days;day++)for(const t of plan(p,day)){total++;if(p.done[t.id])done++;}return {total,done};}
function csvCell(v){let s=String(v??'');if(typeof v==='string'&&(/^[\s\u0000-\u001f]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s)))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
// Observed values only: do not infer position, speed, ETA or safe weather windows.
const normal=v=>String(v??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const kind=e=>Object.hasOwn(kinds,e.kind)?e.kind:'journal';
function filterEntries(entries,{q='',category='all',date='',highlights=false}={}){
 const words=normal(q).split(/\s+/).filter(Boolean);
 return entries.filter(e=>(category==='all'||kind(e)===category)&&(!date||e.at.slice(0,10)===date)&&(!highlights||e.highlight===true)&&words.every(w=>normal([e.at,e.zone,kinds[kind(e)],e.weather,e.sea,e.sails,e.manoeuvre,e.notes].join(' ')).includes(w))).slice().sort((a,b)=>b.at.localeCompare(a.at));
}
function explore(p){
 const entries=filterEntries(p.entries),byDay=new Map();
 for(const e of entries){const d=e.at.slice(0,10);if(!byDay.has(d))byDay.set(d,[]);byDay.get(d).push(e);}
 const sum=es=>es.reduce((n,e)=>n+(e.distance??0),0);
 const days=[...byDay].map(([date,es])=>({date,count:es.length,highlights:es.filter(e=>e.highlight).length,distance:sum(es),distanceCount:es.filter(e=>e.distance!=null).length,zones:[...new Set(es.map(e=>e.zone))]}));
 return {entries:entries.length,days,distance:sum(entries),distanceCount:entries.filter(e=>e.distance!=null).length,highlights:entries.filter(e=>e.highlight).length,photos:entries.filter(e=>e.photo).length,readings:entries.filter(e=>e.pressure!==null||e.wind!==null).slice(0,12)};
}
function csv(p){const rows=[['date locale','fuseau déclaré','latitude','longitude','pression hPa','cap °','vent nd','météo observée','état de mer','voiles','manœuvre','notes','photo présente','catégorie','distance déclarée depuis relevé précédent (NM)','moment fort']];for(const e of p.entries)rows.push([e.at,e.zone,e.lat,e.lon,e.pressure,e.course,e.wind,e.weather,e.sea,e.sails,e.manoeuvre,e.notes,e.photo?'oui':'non',kinds[kind(e)],e.distance??'',e.highlight?'oui':'non']);return '\uFEFF'+rows.map(r=>r.map(csvCell).join(';')).join('\r\n');}
function journal(p){
 const total=explore(p),fmt=v=>Number(v.toFixed(2)).toLocaleString('fr-FR');
 const lines=[p.name,[p.from,p.to].filter(Boolean).join(' → '),total.entries+' observations · '+total.days.length+' jours renseignés · '+total.highlights+' moments forts',total.distanceCount?'Distance déclarée cumulée : '+fmt(total.distance)+' NM (somme des relevés saisis, pas une mesure de navigation)':'Aucune distance déclarée','Dates et fuseaux saisis ; ordre local, non converti en UTC. Photos non incluses dans cet export.'];
 for(const day of total.days.slice().reverse()){
  lines.push('',day.date);
  for(const e of filterEntries(p.entries,{date:day.date}).reverse()){lines.push(e.at.slice(11)+' '+e.zone+' · '+kinds[kind(e)]+(e.highlight?' · Moment fort':''));for(const [label,v] of [['Position déclarée',e.lat===null?'':e.lat+'°, '+e.lon+'°'],['Distance déclarée',e.distance==null?'':fmt(e.distance)+' NM'],['Pression',e.pressure===null?'':e.pressure+' hPa'],['Vent',e.wind===null?'':e.wind+' nd'],['Météo',e.weather],['Mer',e.sea],['Voiles',e.sails],['Manœuvre',e.manoeuvre],['Notes',e.notes]])if(v!=='')lines.push(label+' : '+v);if(e.photo)lines.push('Photo conservée dans le carnet JSON.');}
 }
 return lines.join('\n');
}
function legacyPassage(p){const copy=JSON.parse(JSON.stringify(p));for(const e of copy.entries){delete e.kind;delete e.distance;delete e.highlight;}return copy;}
window.CBVoyageData={empty,validate,validatePassage,validateProfile,boatFields,levels,goals,calendarDay,plan,tally,csv,kinds,kind,filterEntries,explore,journal,legacyPassage,MAX};
})();
