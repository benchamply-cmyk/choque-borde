// Fiche sécurité du bateau : où se trouve le matériel, et l'identité à donner à la VHF.
// Tout est saisi par l'équipage. Aucune donnée d'un vrai bateau dans ce fichier : le site et le dépôt sont publics.
(function(root){
'use strict';
const KEY='voile-securite';
const boat=[['name','Nom du bateau',60],['callsign','Indicatif radio',10],['mmsi','MMSI (9 chiffres)',9],['people','Personnes à bord',3]];
const groups=[
 ['Alerter',[['vhf','VHF fixe et touche de détresse ASN'],['portable','VHF portable'],['balise','Balise de détresse'],['fusees','Fusées et feux à main'],['telephone','Téléphone satellite ou Starlink']]],
 ['Homme à la mer',[['bouee','Bouée et feu à retournement'],['mob','Touche MOB du traceur'],['remontee','Moyen de remontée à bord'],['gilets','Gilets et longes']]],
 ['Feu et énergie',[['extincteurs','Extincteurs'],['couverture','Couverture antifeu'],['gaz','Coupure du gaz'],['batteries','Coupe-batteries'],['moteur','Arrêt moteur et vanne carburant']]],
 ['Voie d’eau',[['vannes','Vannes et passe-coques'],['pinoches','Pinoches et colmatage'],['pompes','Pompes de cale et commandes']]],
 ['Abandon et avarie',[['radeau','Radeau de survie'],['grabbag','Sac d’évacuation'],['secours','Barre franche de secours'],['coupe','Coupe-boulons ou coupe-haubans'],['pharmacie','Pharmacie de bord']]]
];
const ids=groups.flatMap(g=>g[1].map(i=>i[0])),PLACE=200;
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v),str=(v,n)=>typeof v==='string'&&v.length<=n;
const isDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const empty=()=>({schema:1,boat:{name:'',callsign:'',mmsi:'',people:''},places:{},checked:''});
function validate(v){
 const no=m=>{throw Error(m);};
 if(!plain(v)||v.schema!==1||Object.keys(v).some(k=>!['schema','boat','places','checked'].includes(k))||!plain(v.boat)||!plain(v.places))no('Fiche sécurité invalide');
 if(Object.keys(v.boat).length!==boat.length||boat.some(([k,,n])=>!str(v.boat[k],n)))no('Fiche sécurité : identité invalide');
 if(v.boat.mmsi&&!/^\d{9}$/.test(v.boat.mmsi))no('MMSI : exactement 9 chiffres');
 if(v.boat.callsign&&!/^[A-Z0-9]{3,10}$/.test(v.boat.callsign))no('Indicatif : lettres et chiffres seulement');
 if(v.boat.people&&!/^[1-9]\d{0,2}$/.test(v.boat.people))no('Personnes à bord : un nombre');
 // Un repère ajouté par une version plus récente est accepté : l'ancienne le garde sans l'afficher.
 if(Object.keys(v.places).length>60||Object.entries(v.places).some(([k,p])=>!/^[a-z]{2,20}$/.test(k)||!str(p,PLACE)))no('Fiche sécurité : emplacement invalide');
 if(v.checked!==''&&!isDate(v.checked))no('Fiche sécurité : date invalide');
 return v;
}
const ALPHA='Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');
const spell=s=>[...s].map(c=>/[A-Z]/.test(c)?ALPHA[c.charCodeAt(0)-65]:c).join(' ');
const known=s=>ids.filter(i=>s.places[i]).length;
function mayday({name,callsign,people}){
 const n=name||'[nom du bateau]';
 return ['Mayday, Mayday, Mayday.','Ici '+[n,n,n].join(', ')+(callsign?', indicatif '+spell(callsign):'')+'.','Mayday '+n+'. Ma position est : [latitude et longitude].','[Nature de la détresse et aide demandée.] '+(people?people+' personne'+(+people>1?'s':'')+' à bord':'[Nombre de personnes à bord]')+'. À vous.'];
}
function text(s){
 const b=s.boat,l=['FICHE SÉCURITÉ'+(b.name?' · '+b.name:'')];
 for(const [k,t] of boat.slice(1))if(b[k])l.push(t.replace(' (9 chiffres)','')+' : '+b[k]);
 for(const [t,items] of groups)l.push('',t.toUpperCase(),...items.map(([i,n])=>'- '+n+' : '+(s.places[i]||'À REPÉRER')));
 l.push('',s.checked?'Vérifiée à bord le '+s.checked.split('-').reverse().join('/')+'.':'Pas encore vérifiée à bord.','Ne remplace pas le briefing du chef de bord.');
 return l.join('\n');
}
root.CBSecuriteData=Object.freeze({KEY,boat,groups,ids,empty,validate,spell,mayday,text,known});
if(typeof document==='undefined')return;

const D=root.CBSecuriteData,ROUTE='aboard/securite-bord';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let el,editing=false,notice='';
const read=()=>{const raw=CBStorage.read(KEY);return raw===null?empty():validate(JSON.parse(raw));};
const active=()=>el?.isConnected&&root.CBShell?.route()===ROUTE;
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const btn=(a,t,c='cb-secondary')=>'<button type="button" class="'+c+'" data-secu="'+a+'">'+t+'</button>';
function tile(){
 let d='Où est le matériel, quoi dire à la VHF';
 try{const s=read(),n=known(s);if(n)d=(s.boat.name?s.boat.name+' · ':'')+n+' / '+ids.length+' emplacements notés';}catch{d='Données à récupérer';}
 return '<article class="cb-card"><a class="cb-card-link" href="#/'+ROUTE+'"><small>Hors ligne</small><h3>Fiche sécurité du bateau</h3><p>'+esc(d)+'</p></a></article>';
}
function view(s){
 const b=s.boat,n=known(s);
 return '<div class="cb-card cb-exp-panel cb-secu-id"><h2>'+esc(b.name||'Bateau à renseigner')+'</h2><dl>'+boat.slice(1).map(([k,t])=>'<div><dt>'+t.replace(' (9 chiffres)','')+'</dt><dd>'+(b[k]?esc(b[k])+(k==='callsign'?'<small>'+esc(spell(b[k]))+'</small>':''):'—')+'</dd></div>').join('')+'</dl></div>'
 +'<div class="cb-card cb-exp-panel"><h2>Appel de détresse, canal 16</h2><ol class="cb-secu-mayday">'+mayday(b).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><p class="mut">Déclenche d’abord l’alerte ASN si la VHF en est équipée. Étapes complètes : <a href="#/aboard/securite">Sécurité et homme à la mer</a>.</p></div>'
 +'<p role="status"><strong>'+n+' / '+ids.length+'</strong> emplacements notés · '+(s.checked?'vérifiés à bord le '+s.checked.split('-').reverse().join('/'):'pas encore vérifiés à bord')+'</p>'
 +groups.map(([t,items])=>'<div class="cb-card cb-exp-panel"><h2>'+t+'</h2><dl class="cb-secu-list">'+items.map(([i,name])=>'<div><dt>'+name+'</dt><dd'+(s.places[i]?'':' class="cb-secu-todo"')+'>'+esc(s.places[i]||'À repérer')+'</dd></div>').join('')+'</dl></div>').join('')
 +'<div class="cb-exp-actions">'+btn('edit','Modifier la fiche','cb-primary')+btn('check','J’ai tout vérifié à bord aujourd’hui')+btn('share','Partager à l’équipage')+'</div>';
}
function form(s){
 return '<form id="cb-secu-form"><div class="cb-card cb-exp-panel"><h2>Identité du bateau</h2>'+boat.map(([k,t,n])=>'<label>'+t+'<input name="b-'+k+'" maxlength="'+(k==='mmsi'?15:n)+'" value="'+esc(s.boat[k])+'"'+(k==='mmsi'||k==='people'?' inputmode="numeric"':'')+(k==='callsign'?' autocapitalize="characters"':'')+' autocomplete="off"></label>').join('')+'</div>'
 +groups.map(([t,items])=>'<div class="cb-card cb-exp-panel"><h2>'+t+'</h2>'+items.map(([i,name])=>'<label>'+name+'<input name="p-'+i+'" maxlength="'+PLACE+'" value="'+esc(s.places[i]||'')+'" placeholder="Où exactement ?" autocomplete="off"></label>').join('')+'</div>').join('')
 +'<div class="cb-exp-actions cb-secu-save"><button class="cb-primary" type="submit">Enregistrer</button>'+btn('cancel','Annuler')+'</div></form>';
}
function render(){
 if(!active())return;let s;
 try{s=read();}catch{el.innerHTML='<h1>Fiche sécurité du bateau</h1><p role="alert">Données illisibles. Aucun remplacement automatique.</p><a href="#/profile/offline">Sauvegardes</a>';return;}
 el.innerHTML='<div class="cb-expedition cb-secu"><a href="#/aboard">← Retour</a><h1>Fiche sécurité du bateau</h1><p class="mut">À remplir en faisant le tour du bateau avec le chef de bord. Elle ne remplace ni son briefing, ni les documents du bord.</p>'+CBAccount.reminder()+(notice?'<p role="status">'+esc(notice)+'</p>':'')+(editing?form(s):view(s))+'</div>';
}
function save(s){if(CBStorage.held())throw Error('Récupération des données en attente');validate(s);CBStorage.writeRaw(KEY,JSON.stringify(s));}
async function mount(node){el=node;editing=false;notice='';el.innerHTML='<h1>Fiche sécurité du bateau</h1><p>Chargement…</p>';await CBStorage.ready;render();}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-secu]');if(!b||!active()||!el.contains(b))return;
 const a=b.dataset.secu;notice='';
 try{
  if(a==='edit'||a==='cancel'){editing=a==='edit';render();scrollTo(0,0);return;}
  const s=read();
  if(a==='check'){
   const left=ids.length-known(s);
   if(left&&!confirm(left+' emplacement(s) restent à repérer. Dater la vérification quand même ?'))return;
   s.checked=today();save(s);notice='Vérification datée du jour.';
  }else if(a==='share'){
   const t=text(s);
   if(navigator.share){try{await navigator.share({title:'Fiche sécurité',text:t});}catch(err){if(err.name!=='AbortError')throw err;}return;}
   await navigator.clipboard.writeText(t);notice='Fiche copiée : colle-la dans un message.';
  }
 }catch(err){notice=err.message||'Action impossible';}
 render();
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='cb-secu-form'||!active())return;e.preventDefault();
 const f=new FormData(e.target),get=k=>String(f.get(k)??'').trim();
 try{
  const s=read(),before=JSON.stringify([s.boat,s.places]);
  for(const [k] of boat)s.boat[k]=get('b-'+k);
  s.boat.mmsi=s.boat.mmsi.replace(/\s/g,'');s.boat.callsign=s.boat.callsign.replace(/[\s-]/g,'').toUpperCase();
  for(const i of ids){const p=get('p-'+i);if(p)s.places[i]=p;else delete s.places[i];}
  if(JSON.stringify([s.boat,s.places])!==before)s.checked=''; // une fiche modifiée est à revérifier
  save(s);editing=false;notice='Enregistré.';render();scrollTo(0,0);
 }catch(err){
  e.target.querySelector('[role=alert]')?.remove();
  const p=document.createElement('p');p.setAttribute('role','alert');p.textContent=err.message;e.target.querySelector('.cb-secu-save').before(p);
 }
});
root.CBSecurite={tile,mount};
})(globalThis);
