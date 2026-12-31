// V1 shell: the original 27 sections and engines are the actual views.
// The historical long-page UI remains available explicitly for fallback and regression tests.
(() => {
'use strict';
if(window.CB_USE_LEGACY)return;
const $=id=>document.getElementById(id);
const read=(key,fallback)=>{try{return JSON.parse(CBStorage.read('voile-'+key))??fallback;}catch{return fallback;}};
const write=(key,v)=>{try{CBStorage.writeRaw('voile-'+key,JSON.stringify(v));}catch(e){window.alert('Préférences non sauvegardées : '+e.message);}};
const normalize=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[’']/g,' ').replace(/\s+/g,' ').trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const groups=[
 {id:'learn',label:'Cours',ids:['allures','bases','reglages','vent','cap','manoeuvres','voilure','mouillage','port','noeuds','permis','culture','meteo']},
 {id:'practice',label:'Pratique',ids:['quiz','scenarios','regate','vr','jeux','ouvent','escape','tempete','armateur']},
 {id:'aboard',label:'À bord',ids:['abord','securite','fiche','photo','assistant','traversee']},
 {id:'profile',label:'Profil',ids:['livret','bateau']}
];
const meta={
 allures:['Fondamentaux','Débutant','Identifier les allures et l’amure.','vent angle lofer abattre travers largue près','quiz'],
 bases:['Fondamentaux','Débutant','Reconnaître le bateau et son accastillage.','vocabulaire pièce gréement winch','jeux'],
 reglages:['Fondamentaux','Débutant','Lire les penons et ajuster les voiles.','écoute border choquer penon','jeux'],
 vent:['Fondamentaux','Débutant','Distinguer vent réel et apparent.','vitesse vent apparent force','ouvent'],
 cap:['Navigation','Intermédiaire','Lire un cap et les corrections du compas.','route azimut magnétique vrai relèvement','permis'],
 manoeuvres:['Manœuvres','Débutant','Virer, empanner, prendre un ris.','virer empanner ris étapes','scenarios'],
 voilure:['Manœuvres','Intermédiaire','Choisir une voilure adaptée au vent.','foc génois spi grand voile ris','tempete'],
 mouillage:['Manœuvres','Débutant','Ancre et longueur de chaîne.','ancre chaîne fond mouiller','scenarios'],
 port:['Manœuvres','Débutant','Accostage et amarrage.','amarre garde défense ponton','jeux'],
 noeuds:['Manœuvres','Débutant','Apprendre les sept nœuds essentiels.','noeud nœud cordage chaise cabestan','quiz'],
 permis:['Permis','Intermédiaire','Réviser le côtier et le hauturier.','examen ripam balisage carte calcul','quiz'],
 meteo:['Météo marine','Tous niveaux','Bulletins, systèmes et observation.','météo pression isobare front houle nuages beaufort rafales bulletin','vent'],
 culture:['Culture','Tous niveaux','Vocabulaire, légendes et pavillons.','dico pavillon code international','escape'],
 quiz:['Évaluation','Tous niveaux','Réviser les questions et mesurer leur maîtrise.','question score test révision','allures'],
 scenarios:['Situations','Intermédiaire','Réagir à une situation en mer.','que fais tu urgence décision','securite'],
 regate:['Simulateurs','Intermédiaire','Tester le cap, la VMG et les choix de voile.','course chrono polaire vmg défi','reglages'],
 vr:['Simulateurs','Intermédiaire','Polaires et exercices de routage.','virtual regatta polaire exercice','vent'],
 jeux:['Mini-jeux','Débutant','Pièces, procédures, amarres et penons.','nomme pièce barre penons ordre','bases'],
 ouvent:['Mini-jeux','Débutant','Identifier la provenance du vent.','où vent direction amure','allures'],
 escape:['Mini-jeux','Intermédiaire','Énigmes de navigation et de feux.','nuit brume escape game','culture'],
 tempete:['Situations','Avancé','Décider par gros temps.','tempête survie voilure sécurité','voilure'],
 armateur:['Gestion / jeu','Tous niveaux','Gérer un bateau virtuel et ses livraisons.','archipel argent gestion livraison','regate'],
 traversee:['Traversée','Tous niveaux','Programme de formation et carnet.','ocean explorer voyage journal bord quart météo observation traversée passage','meteo'],
 bateau:['Profil bateau','Tous niveaux','Mono ou cata, équipement.','profil gréement moteur équipement voiles ancre longueur','bases'],
 abord:['Instruments','Tous niveaux','Chrono, compas et check-lists.','cockpit compas chrono voix','fiche'],
 securite:['Sécurité','Tous niveaux','Réviser les procédures et les vérifications.','homme à la mer mob gilet secours','scenarios'],
 fiche:['Sécurité','Tous niveaux','Annonces, priorités, amarres, signes.','fiche à bord vhf détresse rappel','securite'],
 photo:['IA · en ligne','Tous niveaux','Identifier un équipement, en ligne.','image photo analyse internet','bases'],
 assistant:['Coach · local / IA','Tous niveaux','Chercher dans les cours, interroger l’IA.','chef de bord coach ia question','allures'],
 livret:['Progression','Tous niveaux','XP et badges.','badge niveau score livret','quiz']
};
const sections=[...document.querySelectorAll('section[id]')];
const originalSections=sections.filter(s=>s.id!=='accueil');
const catalog=groups.flatMap(g=>g.ids.map(id=>{
 const section=$(id),m=meta[id],title=section.querySelector('h2')?.textContent.trim()||id;
 return {id,title,group:g.id,category:m[0],level:m[1],objective:m[2],keywords:m[3],related:m[4],text:normalize(title+' '+m.join(' ')+' '+(['traversee','bateau','assistant','photo'].includes(id)?'':section.textContent))};
}));
if(catalog.length!==30||new Set(catalog.map(x=>x.id)).size!==30||originalSections.some(s=>!catalog.some(m=>m.id===s.id)))throw Error('Catalogue V1 incomplet');
const byId=new Map(catalog.map(m=>[m.id,m]));
// Pages hors catalogue : ateliers et pages du Profil. Même recherche et mêmes listes que les modules.
const pages=[
 {route:'learn/academy',title:'Mes révisions',objective:'Cartes à revoir et parcours.',keywords:'academy cursus flashcards cartes revision',detail:()=>CBAcademy.detail(),mount:el=>CBAcademy.mount(el)},
 {route:'practice/performance',title:'Labo de vitesse',objective:'Polaires, VMG et défi tactique.',keywords:'sailing performance simulateur sprint polaire vmg',detail:()=>CBPerformance.detail(),mount:el=>CBPerformance.mount(el)},
 {route:'aboard/boat-master',title:'Technique du bateau',objective:'Moteur, électricité, entretien, documents.',keywords:'boat master mécanique maintenance batterie énergie inventaire',detail:()=>CBExpedition.detail('boat'),mount:el=>CBExpedition.mount(el,'boat')},
 {route:'aboard/coach-studio',title:'Préparer ma question',objective:'Spécialité, niveau et durée avant le coach.',keywords:'ai coach studio parcours ia',detail:()=>CBExpedition.detail('coach'),mount:el=>CBExpedition.mount(el,'coach')},
 {route:'learn/ocean-life',title:'Vie en mer',objective:'Océans, découvertes et loisirs.',keywords:'ocean life cétacés plancton marée courants loisirs',detail:()=>CBExpedition.detail('ocean'),mount:el=>CBExpedition.mount(el,'ocean')},
 {route:'aboard/securite-bord',title:'Fiche sécurité du bateau',objective:'Où est le matériel, quoi dire à la VHF.',keywords:'mmsi indicatif mayday détresse '+CBSecuriteData.groups.map(g=>g[0]+' '+g[1].map(i=>i[1]).join(' ')).join(' '),detail:()=>CBSecurite.detail(),mount:el=>CBSecurite.mount(el)},
 {route:'aboard/avant-de-larguer',title:'Avant de larguer',objective:'Ma check-list de sécurité, à cocher.',keywords:'checklist check-list départ gilet longe vérifications',mount:el=>{el.innerHTML='<h1>Avant de larguer</h1>';el.append(avantDepart);}},
 {route:'profile/account',title:'Mon compte',objective:'Connexion et synchronisation.',keywords:'compte connexion mot de passe email synchro',detail:()=>CBAccount.detail(),mount:el=>CBAccount.mount(el)},
 {route:'profile/favorites',title:'Mes raccourcis',objective:'Choisir et ordonner.',keywords:'étoile favoris accueil',detail:()=>prefs.favorites.length?prefs.favorites.length+' choisi'+(prefs.favorites.length>1?'s':''):''},
 {route:'profile/settings',title:'Réglages',objective:'Thème et type de bateau.',keywords:'thème sombre clair cockpit apparence mono cata préférences'},
 {route:'profile/offline',title:'Hors ligne et sauvegardes',objective:'Préparer, exporter ou restaurer.',keywords:'cache sauvegarde export exporter import restaurer données avion'},
 {route:'profile/decouvrir',title:'Découvrir l’app',objective:'Contenu et guide de navigation.',keywords:'aide guide présentation bienvenue mode emploi menu',mount:el=>CBWelcome.mount(el,layout)},
 {href:'/installer/index.html?partage',group:'profile',title:'Partager l’app',objective:'QR code et guides d’installation.',keywords:'installer installation qr code écran accueil iphone ipad android mac windows ordinateur téléphone dock'}
].map(x=>({...x,group:x.group||x.route.split('/')[0],href:x.href||'#/'+x.route}));
const pageBy=new Map(pages.filter(x=>x.route).map(x=>[x.route,x]));
// Outils ouverts en un geste depuis À bord, l'accueil et la recherche.
const tools=[
 {id:'chrono',title:'Chrono de départ',bord:'chrono',keywords:'chronomètre régate compte à rebours',svg:'<circle cx="12" cy="14" r="8"/><path d="M12 14V9M9 2h6"/>'},
 {id:'compas',title:'Compas',bord:'cap',keywords:'cap boussole',svg:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/>'},
 {id:'checklists',title:'Check-lists vocales',bord:'ck',keywords:'checklist check-list liste vérifications appareillage voix',svg:'<path d="m3 6 2 2 3-4M3 16l2 2 3-4M12 6h9M12 17h9"/>'},
 {id:'mob',title:'Homme à la mer',href:'#/aboard/securite',target:'hTabs',keywords:'mob chute urgence',svg:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6m5.6 5.6 3.6 3.6m0-12.8-3.6 3.6m-5.6 5.6-3.6 3.6"/>'},
 {id:'urgence',title:'Numéros d’urgence',href:'#/aboard/securite',target:'urgNum',keywords:'vhf canal 16 196 cross secours téléphone appel',svg:'<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>'},
 {id:'fiche-secu',title:'Fiche sécurité',href:'#/aboard/securite-bord',keywords:'',svg:'<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/>'}
];
// Rangement des onglets en dossiers : [nom, contenus, adresse, icône]. Chaque contenu n'apparaît qu'une fois.
// L'adresse d'un contenu ne dépend pas de son dossier : le déplacer ici ne casse ni lien, ni raccourci, ni progression.
const layout={
 learn:[
  ['Le bateau',['bases','noeuds','aboard/boat-master'],'bateau','<path d="M12 3v13M12 4l7 10h-7M10 7l-5 7h5M3 17h18l-2 4H5z"/>'],
  ['Vent et voiles',['allures','vent','reglages','voilure'],'vent','<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>'],
  ['Manœuvres',['manoeuvres','mouillage','port'],'manoeuvres','<path d="M12 5v15M5 13a7 7 0 0 0 14 0M9 9h6"/><circle cx="12" cy="3.5" r="1.5"/>'],
  ['Navigation et permis',['cap','permis'],'navigation','<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/>'],
  ['Météo et vie en mer',['meteo','learn/ocean-life','culture'],'mer','<path d="M3 7c3-3 6 3 9 0s6 3 9 0M3 12c3-3 6 3 9 0s6 3 9 0M3 17c3-3 6 3 9 0s6 3 9 0"/>']
 ],
 practice:[
  ['Réviser',['quiz','learn/academy','scenarios'],'reviser','<path d="m3 6 2 2 3-4M3 16l2 2 3-4M12 6h9M12 17h9"/>'],
  ['Simuler',['regate','practice/performance','vr','tempete'],'simuler','<path d="M4 18a9 9 0 1 1 16 0M12 15l4-6"/><circle cx="12" cy="15" r="1.5"/>'],
  ['Jouer',['jeux','ouvent','escape','armateur'],'jouer','<rect x="3" y="7" width="18" height="11" rx="5"/><path d="M8 10v5M5.5 12.5h5M16 11.5v.1M18 14v.1"/>']
 ],
 aboard:[
  ['Sécurité',['securite','aboard/avant-de-larguer','aboard/securite-bord','fiche'],'securite','<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z"/><path d="m9 12 2 2 4-4"/>'],
  ['Traversée',['traversee'],'traversee','<path d="M4 19c3 0 3-6 8-6s4-7 8-7"/><circle cx="4" cy="19" r="1.5"/><circle cx="20" cy="6" r="1.5"/>'],
  ['Coach',['assistant','aboard/coach-studio','photo'],'coach','<path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5"/>']
 ],
 profile:[
  ['Ma progression',['livret'],'progression','<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>'],
  ['Mon bateau',['bateau'],'mon-bateau','<path d="M12 3v13M12 4l7 10h-7M10 7l-5 7h5M3 17h18l-2 4H5z"/>'],
  ['Mon compte',['profile/account','profile/offline'],'compte','<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>'],
  ['Réglages et aide',['profile/settings','profile/favorites','profile/decouvrir'],'reglages','<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'],
  ['Partager l’app',['partager'],'partager','<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>']
 ]
};
// Pages regroupées : une seule entrée dans le menu, un onglet par page. Chaque page garde son adresse, son étoile et ses données.
const fusions=[
 {nom:'Sécurité',onglets:[['securite','Urgence'],['aboard/avant-de-larguer','Avant de larguer'],['aboard/securite-bord','Mon bateau'],['fiche','Mémo équipage']]},
 {nom:'Coach',onglets:[['assistant','Poser une question'],['aboard/coach-studio','Préparer'],['photo','Analyser une photo']]},
 {nom:'Vitesse et routage',onglets:[['practice/performance','Labo de vitesse'],['vr','Virtual Regatta']]},
 {nom:'Mini-jeux',onglets:[['jeux','Pièces','piece'],['jeux','Ordre','ordre'],['jeux','Amarres','amarre'],['jeux','Penons','barre'],['ouvent','Où est le vent ?']]},
 {nom:'Mon compte',onglets:[['profile/account','Connexion'],['profile/offline','Sauvegardes et hors ligne']]},
 {nom:'Réglages et aide',onglets:[['profile/settings','Réglages'],['profile/favorites','Mes raccourcis'],['profile/decouvrir','Découvrir l’app']]}
];
const fusionDe=id=>fusions.find(f=>f.onglets.some(o=>o[0]===id));
// Entrées visibles d'un dossier : un contenu seul, ou un groupe de pages.
const entrees=ids=>[...new Set(ids.map(id=>fusionDe(id)||id))];
const dossiers=Object.entries(layout).flatMap(([tab,a])=>a.map(([nom,ids,slug,svg])=>({tab,nom,ids,svg,route:tab+'/dossier-'+slug})));
const dossierBy=new Map(dossiers.map(d=>[d.route,d]));
// Onglet et dossier d'un module ou d'une page. Sans dossier (outils), l'onglet est celui de l'adresse.
const placeOf=x=>{const d=dossiers.find(d=>d.ids.includes(x.id||x.route||'partager'));return {tab:d?.tab||x.group,dossier:d};};
// Tout ce qui peut recevoir une étoile : modules, ateliers et outils. L'identifiant est celui enregistré dans voile-ui.
const starred=x=>x.route&&x.group!=='profile';
const pins=new Map([
 ...catalog.map(m=>[m.id,{title:m.title,group:placeOf(m).tab,attrs:()=>'href="'+path(m.id)+'"',text:()=>m.objective}]),
 ...pages.filter(starred).map(x=>[x.route,{title:x.title,group:placeOf(x).tab,attrs:()=>'href="'+x.href+'"',text:()=>x.detail?.()||x.objective}]),
 ...tools.filter(t=>t.keywords).map(t=>['outil:'+t.id,{title:t.title,group:'aboard',svg:t.svg,attrs:()=>toolAttrs(t),text:()=>'Outil À bord'}])
]);
const DEFAUT=['outil:chrono','outil:mob','quiz','permis'],SUR_ACCUEIL=6;
const path=id=>{const m=byId.get(id);return m?'#/'+m.group+'/'+m.id:'#/home';};
const navs=[['home','Accueil','<path d="M3 11 12 3l9 8v10H5V11m4 10v-7h6v7"/>'],['learn','Cours','<path d="M3 5h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 7v15"/>'],['practice','Pratique','<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 6-7"/>'],['aboard','À bord','<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/>'],['profile','Profil','<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>']];
let prefs=read('ui',{theme:'auto',last:null,favorites:[]});
if(!prefs||typeof prefs!=='object'||Array.isArray(prefs))prefs={};
prefs={theme:['auto','light','dark','cockpit'].includes(prefs.theme)?prefs.theme:'auto',last:byId.has(prefs.last)?prefs.last:null,favorites:Array.isArray(prefs.favorites)?[...new Set(prefs.favorites.filter(id=>pins.has(id)))]:[]};
let active=null,route='',lastMain='home',query='',filter='all',onlyFavorites=false,target=null,entry=null;
// Positions de défilement : par entrée d'historique (retour) et par page (listes).
const scrolls=new Map();
let activity=read('activity',[]);if(!Array.isArray(activity))activity=[];
const root=document.documentElement;
// Les deux formats de l'app et leur guide d'installation : une page statique, hors du catalogue.
const formats=[['mobile','Installer sur mobile','<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'],['ordinateur','Installer sur ordinateur','<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>']];
const head=document.createElement('header');head.className='cb-head';head.innerHTML='<a class="cb-brand" href="#/home"><img src="brand/rope-horizon.png" alt=""><strong>CHOQUE&amp;BORDE</strong></a><span class="cb-spacer"></span>'+formats.map(([id,n,svg])=>'<a class="cb-action cb-format" href="/installer/index.html?format='+id+'" aria-label="'+n+'" title="'+n+'"><svg class="cb-search-icon" viewBox="0 0 24 24" aria-hidden="true">'+svg+'</svg></a>').join('')+'<a class="cb-action" href="#/search" aria-label="Recherche globale"><svg class="cb-search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span class="cb-search-label">Recherche</span></a>';
const nav=document.createElement('nav');nav.className='cb-tabs';nav.setAttribute('aria-label','Navigation principale');nav.innerHTML=navs.map(([id,n,svg])=>'<a href="#/'+id+'" data-cb-tab="'+id+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+svg+'</svg>'+n+'</a>').join('');
const page=document.createElement('main');page.className='cb-page';page.id='cb-page';
const context=document.createElement('div');context.className='cb-page cb-context';context.id='cb-context';context.hidden=true;
const foot=document.querySelector('footer');
const debrief=document.createElement('aside');debrief.className='cb-page';debrief.id='cb-debrief';debrief.hidden=true;foot.before(debrief);
const after=document.createElement('aside');after.className='cb-page cb-after';after.id='cb-after';after.setAttribute('aria-label','Pour continuer');after.hidden=true;foot.before(after);
document.body.prepend(head,nav,context,page);
// Sans compte, l'onglet invite à se connecter ; la page garde le nom « Profil » et tous ses contenus.
const invite=()=>!CBAccount.status().account;
function profileTab(){const t=nav.querySelector('[data-cb-tab=profile]').lastChild,n=invite()?'Connecter':'Profil';if(t.data!==n)t.data=n;}
const save=()=>write('ui',prefs);
function theme(t){prefs.theme=t;if(t==='auto')delete root.dataset.theme;else root.dataset.theme=t;save();}
if(prefs.theme!=='auto')root.dataset.theme=prefs.theme;else delete root.dataset.theme;
const starLabel=id=>(prefs.favorites.includes(id)?'Retirer des raccourcis : ':'Ajouter aux raccourcis : ')+pins.get(id).title;
const starButton=id=>'<button type="button" class="cb-star" data-fav="'+id+'" aria-pressed="'+prefs.favorites.includes(id)+'" aria-label="'+esc(starLabel(id))+'">'+(prefs.favorites.includes(id)?'★':'☆')+'</button>';
const icon=svg=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+svg+'</svg>';
const line=(attrs,title,text,extra='',seen=false)=>'<div class="cb-row"><a class="cb-card-link" '+attrs+'><b>'+esc(title)+(seen?' <span class="cb-seen" role="img" aria-label="Consulté">✓</span>':'')+'</b><small'+(attrs.includes('profile/offline')?' id="cb-cache-summary"':'')+'>'+esc(text)+'</small></a>'+extra+'</div>';
const row=m=>line('href="'+path(m.id)+'"',m.title,m.objective,starButton(m.id),!!(read('vus',{})||{})[m.id]);
const pageRow=x=>line('href="'+x.href+'"',x.title,x.detail?.()||x.objective,starred(x)?starButton(x.route):'');
const toolAttrs=t=>t.bord?'href="#/aboard/abord" data-tool="'+t.bord+'"':'href="'+t.href+'"'+(t.target?' data-target="'+t.target+'"':'');
const toolRow=t=>line(toolAttrs(t),t.title,'Outil À bord',starButton('outil:'+t.id));
const pinTile=id=>{const x=pins.get(id);return '<a class="cb-tool" '+x.attrs()+'>'+icon(x.svg||navs.find(n=>n[0]===x.group)[2])+'<span>'+esc(x.title)+'</span></a>';};
const toolTile=t=>'<a class="cb-tool" '+toolAttrs(t)+'>'+icon(t.svg)+'<span>'+esc(t.title)+'</span></a>';
const item=id=>byId.has(id)?row(byId.get(id)):pageRow(pageBy.get(id)||pages.find(x=>!x.route));
const list=rows=>'<div class="cb-list">'+rows.join('')+'</div>';
function drawDebrief(){
 const m=byId.get(active);
 if(!m||m.group!=='practice'){debrief.hidden=true;return;}
 const last=activity.find(a=>a&&a.module===m.id);debrief.hidden=false;
 let html='<div class="cb-card"><div><h3>Bilan et prochaine activité</h3>';
 if(last){html+='<p>'+esc(last.label||'Activité enregistrée')+'</p>';
   if(Number.isFinite(last.score)&&Number.isFinite(last.total))html+='<p>Score : '+last.score+' / '+last.total+' · '+last.errors+' erreurs</p>';
   else if(Number.isFinite(last.xp))html+='<p>+'+last.xp+' XP (jeu / activité, pas une compétence certifiée)</p>';
   if(last.explanation)html+='<p>'+esc(last.explanation)+'</p>';
 }else html+='<p>Le résultat apparaîtra après une activité terminée. Les explications détaillées restent dans l’activité.</p>';
 html+='<a class="cb-secondary" href="'+path(m.related)+'">Revoir : '+esc(byId.get(m.related).title)+'</a></div></div>';debrief.innerHTML=html;
}
document.addEventListener('cb-activity',e=>{
 const detail=e.detail||{},id=detail.module||active;
 if(!byId.has(id)||byId.get(id).group!=='practice')return;
 activity=[{...detail,module:id,at:new Date().toISOString()},...activity].slice(0,80);write('activity',activity);drawDebrief();
});
function snapshot(){
 const viewed=read('vus',{}),prog=read('prog',{}),q=read('lt',{});
 const count=catalog.filter(m=>viewed?.[m.id]).length;
 const stats=window.CB?.stats?.()||{};
 return {count,total:catalog.length,pct:Math.round(count/catalog.length*100),xp:stats.xp??Number(prog?.xp||0),badges:Object.values(prog?.b||{}).filter(Boolean).length,mastered:stats.mastered??Object.values(q||{}).filter(v=>v>=3).length,questions:stats.questions??null};
}
function voyageCard(){
 const v=window.CBVoyage?.summary();if(!v)return '';
 const timing=v.day<1?'Avant le départ prévu':v.day>v.days?'Durée prévue dépassée':'Jour '+v.day+' / '+v.days+' prévu';
 return '<article class="cb-card" data-voyage-active><a class="cb-card-link" href="#/aboard/traversee"><small>Traversée active · '+esc(timing)+'</small><h3>'+esc(v.name)+'</h3><p>'+v.done+' / '+v.total+' activités cochées · aucune ETA</p></a></article>';
}
function home(){
 const s=snapshot(),next=byId.get(prefs.last)||catalog.find(m=>m.group==='learn'&&!read('vus',{})[m.id])||catalog[0];
 const choisis=prefs.favorites.length?prefs.favorites:DEFAUT;
 return '<h1>À ton rythme, à bord.</h1>'+CBAccount.reminder()+'<div class="cb-hero cb-home-hero"><div class="cb-hero-content"><div class="cb-eyebrow">'+(prefs.last?'Reprendre ma formation':'Commencer ma formation')+'</div><h2>'+esc(next.title)+'</h2><div class="cb-progress" role="progressbar" aria-label="Modules consultés" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+s.pct+'"><i style="width:'+s.pct+'%"></i></div><p>'+s.count+' / '+s.total+' modules consultés</p></div><a class="cb-primary" href="'+path(next.id)+'">'+(prefs.last?'Reprendre':'Commencer')+'</a></div>'+voyageCard()+'<h2 class="cb-home-heading">Que veux-tu faire ?</h2><div class="cb-dossiers cb-portes">'+Object.keys(portes).map(g=>carte('#/'+g,navs.find(n=>n[0]===g)[2],navs.find(n=>n[0]===g)[1],portes[g])).join('')+'</div><div class="cb-heading-row"><h2 class="cb-home-heading">Mes raccourcis</h2><a class="cb-secondary" href="#/profile/favorites" aria-label="'+(prefs.favorites.length?'Modifier':'Choisir')+' mes raccourcis">'+(prefs.favorites.length>SUR_ACCUEIL?'Tous ('+prefs.favorites.length+')':prefs.favorites.length?'Modifier':'Choisir')+'</a></div><div class="cb-tools cb-quick">'+choisis.slice(0,SUR_ACCUEIL).map(pinTile).join('')+'</div>';
}
function pinsPage(){
 const ids=prefs.favorites,visuel=x=>x.svg||navs.find(n=>n[0]===x.group)[2];
 const move=(id,d,off)=>'<button type="button" data-move="'+id+'" data-dir="'+d+'"'+(off?' disabled':'')+' aria-label="'+(d<0?'Avancer : ':'Reculer : ')+esc(pins.get(id).title)+'">'+icon(d<0?'<path d="m14 6-6 6 6 6"/>':'<path d="m10 6 6 6-6 6"/>')+'</button>';
 const card=(id,bar)=>{const x=pins.get(id);return '<div class="cb-pin"><a '+x.attrs()+'>'+icon(visuel(x)).replace('<svg','<svg class="cb-pin-icon"')+'<b>'+esc(x.title)+'</b><small>'+esc(groups.find(g=>g.id===x.group).label)+'</small></a><div class="cb-pin-bar">'+bar+'</div></div>';};
 const choisi=id=>{const i=ids.indexOf(id);return card(id,move(id,-1,!i)+starButton(id)+move(id,1,i===ids.length-1));};
 const bloc=(t,cartes)=>cartes.length?'<h2>'+t+'</h2><div class="cb-pins">'+cartes.join('')+'</div>':'';
 const reste=tools.filter(t=>t.keywords&&!ids.includes('outil:'+t.id)).map(t=>'outil:'+t.id);
 return '<h1>Mes raccourcis</h1><p class="mut">Touche l’étoile d’un cours, d’un atelier ou d’un outil pour l’ajouter ici. Les flèches changent l’ordre.</p>'+CBAccount.reminder()
  +(ids.length?'<div class="cb-ordre">'+bloc('Sur l’accueil',ids.slice(0,SUR_ACCUEIL).map(choisi))+bloc('Les suivants',ids.slice(SUR_ACCUEIL).map(choisi))+'</div>':'<p>Aucun raccourci choisi : l’accueil en propose quatre.</p>')
  +bloc('Ajouter un outil',reste.map(id=>card(id,'<button type="button" class="cb-add" data-fav="'+id+'" aria-pressed="false" aria-label="'+esc(starLabel(id))+'">☆ Ajouter</button>')));
}
const large=matchMedia('(min-width:760px)');
const portes={learn:'Le savoir, du bateau à la météo',practice:'Questions, simulateurs et jeux',aboard:'Les outils à ouvrir en navigation'};
const carte=(href,svg,nom,texte)=>'<a class="cb-dossier" href="'+href+'">'+icon(svg)+'<span><b>'+esc(nom)+'</b><small>'+esc(texte)+'</small></span></a>';
const contenu=id=>byId.get(id)||pageBy.get(id)||pages.find(x=>!x.route);
const lien=id=>contenu(id).href||path(id);
const libelles=f=>f.onglets.map(o=>o[1]).join(' · ');
const entree=e=>e.nom?line('href="'+lien(e.onglets[0][0])+'"',e.nom,libelles(e)):item(e);
// Téléphone : une carte par dossier, ou l'accès direct s'il n'a qu'une entrée. Écran large : tout est visible sans geste de plus.
function dossier(d){
 const e=entrees(d.ids),seul=e.length===1?e[0]:null;
 if(large.matches)return '<section class="cb-dossier-ouvert"><h2>'+icon(d.svg)+esc(d.nom)+'</h2>'+list(seul?d.ids.map(item):e.map(entree))+'</section>';
 if(!seul)return carte('#/'+d.route,d.svg,d.nom,e.map(x=>x.nom||contenu(x).title).join(' · '));
 return seul.nom?carte(lien(d.ids[0]),d.svg,d.nom,libelles(seul)):carte(lien(seul),d.svg,d.nom,contenu(seul).objective);
}
const jeu=()=>$('gTabs').querySelector('[aria-selected=true]')?.dataset.game;
const onglets=id=>{const f=fusionDe(id);return f?'<nav class="cb-onglets" aria-label="'+esc(f.nom)+'">'+f.onglets.map(([o,n,g])=>'<a href="'+lien(o)+'"'+(g?' data-jeu="'+g+'"':'')+(o===id&&(!g||g===jeu())?' aria-current="page"':'')+'>'+esc(n)+'</a>').join('')+'</nav>':'';};
function groupPage(id){
 let d=dossiers.filter(d=>d.tab===id);if(id==='profile'&&invite())d=[d[2],...d.filter((x,i)=>i!==2)];
 return '<h1>'+groups.find(g=>g.id===id).label+'</h1>'+(id==='profile'?CBAccount.reminder():'')
  +(id==='aboard'?'<div class="cb-tools">'+tools.map(toolTile).join('')+'</div>'+(large.matches?'':'<h2>Préparer et demander</h2>'):'')
  +'<div class="cb-dossiers">'+d.map(dossier).join('')+'</div>'
  +(id==='profile'&&CBAccount.status().hadock?'<h2>Réservé à ton compte</h2>'+list([line('href="/hadock/index.html"','Hadock','Diagnostics, journal, tâches et équipements du bord.')]):'');
}
function searchPage(){
 return '<div class="cb-search"><h1>Recherche</h1><label for="cb-query">Un cours, un terme, un outil ou un réglage</label><input id="cb-query" type="search" enterkeyhint="search" autocomplete="off" value="'+esc(query)+'" placeholder="nœud, chrono, MMSI…"><div class="cb-filters"><label for="cb-filter" class="cb-hide">Onglet</label><select id="cb-filter"><option value="all">Tous les onglets</option>'+groups.map(g=>'<option value="'+g.id+'"'+(filter===g.id?' selected':'')+'>'+g.label+'</option>').join('')+'</select><label class="row"><input type="checkbox" id="cb-only-fav" '+(onlyFavorites?'checked':'')+'> Raccourcis</label></div><p id="cb-results-count" role="status"></p><div id="cb-results"></div></div>';
}
const searchable=[
 ...catalog.map(m=>({title:m.title,keywords:m.keywords,text:m.text,group:placeOf(m).tab,fav:m.id,html:()=>row(m)})),
 ...pages.map(x=>({title:x.title,keywords:x.keywords,text:normalize(x.title+' '+x.objective+' '+x.keywords),group:placeOf(x).tab,fav:starred(x)&&x.route,html:()=>pageRow(x)})),
 ...tools.filter(t=>t.keywords).map(t=>({title:t.title,keywords:t.keywords,text:normalize(t.title+' '+t.keywords),group:'aboard',fav:'outil:'+t.id,html:()=>toolRow(t)}))
];
function results(){
 const words=normalize(query).split(' ').filter(Boolean);
 if(!words.length&&filter==='all'&&!onlyFavorites){
  $('cb-results-count').textContent='Souvent utile';
  $('cb-results').innerHTML=list(['aboard/securite-bord','permis','noeuds','meteo','quiz'].map(item));return;
 }
 const matches=searchable.filter(m=>(filter==='all'||filter===m.group)&&(!onlyFavorites||m.fav&&prefs.favorites.includes(m.fav))&&words.every(w=>m.text.includes(w))).map(m=>({m,score:words.reduce((n,w)=>n+(normalize(m.title).includes(w)?8:0)+(normalize(m.keywords).includes(w)?4:0)+1,words.length>1&&normalize(m.title+' | '+m.keywords).includes(words.join(' '))?20:0)})).sort((a,b)=>b.score-a.score).map(x=>x.m);
 $('cb-results-count').textContent=matches.length+' résultat'+(matches.length===1?'':'s');
 $('cb-results').innerHTML=matches.length?list(matches.map(m=>m.html())):'<p>Aucun résultat. Essaie un terme plus court ou modifie les filtres.</p>';
}
function settings(){
 return '<div class="cb-settings"><h1>Réglages</h1><label for="cb-theme">Apparence</label><select id="cb-theme">'+[['auto','Système'],['light','Clair'],['dark','Sombre'],['cockpit','Cockpit contrasté']].map(([id,t])=>'<option value="'+id+'"'+(prefs.theme===id?' selected':'')+'>'+t+'</option>').join('')+'</select><h2 style="margin-top:24px">Type de bateau</h2><div id="cb-boat-slot"></div><p class="mut">Le type de bateau est partagé avec les modules historiques. Le cockpit instrumental reste accessible depuis À bord.</p><p><a class="cb-secondary" href="#/profile/bateau">Ouvrir le profil bateau</a></p><h2>Version 2.1.0</h2><p class="mut">Support pédagogique, non validé pour la navigation réelle.</p></div>';
}
const originalSeg=$('nav').querySelector('.seg');
// La check-list a son onglet : sa carte quitte la page Urgence, où l'homme à la mer passe en premier.
const avantDepart=$('ckL').closest('.card'),reserve=document.createElement('div');reserve.hidden=true;document.body.append(reserve);reserve.append(avantDepart);
function cacheSummary(){
 const el=$('cb-cache-summary');if(!el)return;
 const s=window.CBOffline?.status();el.textContent=s?.ready?'Cache vérifié · '+s.total+' ressources':'Cache à préparer ou vérifier';
}
function parse(){
 const h=location.hash.slice(1).replace(/^\/+/,'');
 if(!h||h==='accueil'||h==='home')return 'home';
 if(byId.has(h))return byId.get(h).group+'/'+h;
 if(h==='search'||layout[h]||pageBy.has(h)||dossierBy.has(h))return h;
 const [g,id]=h.split('/');
 if(h.split('/').length===2&&byId.get(id)?.group===g)return h;
 return 'not-found';
}
function stop(id){if(!id)return;document.dispatchEvent(new CustomEvent('cb-view-leave',{detail:{id}}));}
const isList=r=>r==='home'||r==='search'||r==='profile/favorites'||!!layout[r]||dossierBy.has(r);
// Chaque entrée d'historique reçoit une clé : si elle en a déjà une, on y revient et on rend sa position.
function remember(next){
 if(route){scrolls.set(route,scrollY);if(entry)scrolls.set(entry,scrollY);}
 const known=history.state?.cb;
 if(known){entry=known;return scrolls.get(known)??0;}
 entry='e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 history.replaceState({...history.state,cb:entry},'');
 return isList(next)?scrolls.get(next)??0:0;
}
function render({focus=true}={}){
 const next=parse(),id=next.split('/')[1],m=byId.get(id),x=pageBy.get(next),top=focus||!route?remember(next):null,goal=target;target=null;
 if(active&&active!==m?.id)stop(active);
 if(avantDepart.parentElement!==reserve)reserve.append(avantDepart);
 if(originalSeg.parentElement!==$('nav'))$('nav').append(originalSeg);
 active=m?.id||null;route=next;page.dataset.route=next;
 const ici=m||x?placeOf(m||x):{tab:next.split('/')[0]},tab=ici.tab;profileTab();
 if(navs.some(n=>n[0]===tab))lastMain=tab;
 for(const a of nav.querySelectorAll('a')){if(a.dataset.cbTab===(tab==='search'?lastMain:tab))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 for(const s of sections)s.hidden=!(s.id==='accueil'&&next==='home'||s.id===m?.id);
 foot.hidden=next!=='profile/offline';const d=dossierBy.get(next);context.hidden=!m&&!x&&!d;page.hidden=!!m;after.hidden=true;after.innerHTML='';
 if(m||x||d){const up=!large.matches&&ici.dossier&&entrees(ici.dossier.ids).length>1?ici.dossier:null;context.innerHTML='<div class="cb-strip"><a class="cb-secondary cb-back" href="#/'+(up?.route||tab)+'">← '+esc(up?.nom||groups.find(g=>g.id===tab).label)+'</a>'+(m?'<span class="cb-status">'+esc(m.level)+'</span>'+starButton(m.id):x&&starred(x)?'<span class="cb-status"></span>'+starButton(x.route):'')+'</div>'+(m||x?onglets((m||x).id||x.route):'');}
 if(m){
   if(m.group==='learn'||m.group==='practice'){prefs.last=m.id;save();}
   window.CB?.visit?.(m.id);
   const links=(m.related&&m.group!=='practice'?line('href="'+path(m.related)+'"',byId.get(m.related).title,'Activité liée'):'')+(m.id!=='assistant'&&window.CBCoach&&Object.hasOwn(window.CBCoachData.byId,m.id)?line('href="#/aboard/assistant" data-coach="'+m.id+'"','Question au Coach','À propos de ce module'):'');
   if(links){after.innerHTML='<h2>Pour continuer</h2><div class="cb-list">'+links+'</div>';after.hidden=false;}
   if(m.id==='livret')context.insertAdjacentHTML('beforeend',CBAccount.reminder());
   document.dispatchEvent(new CustomEvent('cb-view-enter',{detail:{id:m.id}}));
 }else if(next==='home')page.innerHTML=home();
 else if(x?.mount)x.mount(page);
 else if(next==='search'){page.innerHTML=searchPage();results();}
 else if(d)page.innerHTML='<h1>'+esc(d.nom)+'</h1>'+list(entrees(d.ids).length>1?entrees(d.ids).map(entree):d.ids.map(item));
 else if(groups.some(g=>g.id===next))page.innerHTML=groupPage(next);
 else if(next==='profile/favorites')page.innerHTML=pinsPage();
 else if(next==='profile/settings'){page.innerHTML=settings();$('cb-boat-slot').append(originalSeg);$('cb-theme').onchange=e=>theme(e.target.value);}
 else if(next==='profile/offline'){page.innerHTML='<h1>Hors ligne et sauvegardes</h1><p>Contrôler le cache et sauvegarder les données avant un départ.</p>';}
 else page.innerHTML='<h1>Page introuvable</h1><p>Ce lien ne correspond à aucun module.</p><a class="cb-primary" href="#/home">Retour à l’accueil</a>';
 document.title=(m?.title||x?.title||d?.nom||(next==='search'?'Recherche':navs.find(n=>n[0]===next)?.[1])||'Choque&Borde')+' — Choque&Borde';
 cacheSummary();drawDebrief();
 const to=goal&&$(goal);
 if(to){to.scrollIntoView({block:'start'});const h=to.querySelector('h3')||to;h.tabIndex=-1;h.focus({preventScroll:true});}
 else if(focus){window.scrollTo(0,top);const h=(m?$(m.id):page).querySelector('h1,h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
}
function favorite(id){
 if(!pins.has(id))return;
 prefs.favorites=prefs.favorites.includes(id)?prefs.favorites.filter(x=>x!==id):[...prefs.favorites,id];save();
 if(route==='search')results();
 else if(route==='home'||route==='profile/favorites')render({focus:false});
 for(const b of document.querySelectorAll('[data-fav="'+id+'"]')){b.setAttribute('aria-pressed',String(prefs.favorites.includes(id)));b.textContent=prefs.favorites.includes(id)?'★':'☆';b.setAttribute('aria-label',starLabel(id));}
 // La liste vient d'être redessinée : le focus reste sur l'étoile, ou va au titre si la ligne a disparu.
 if(document.activeElement===document.body){const h=page.querySelector('[data-fav="'+id+'"]')||page.querySelector('h1');if(h){if(h.tagName==='H1')h.tabIndex=-1;h.focus({preventScroll:true});}}
}
function reorder(id,d){
 const a=prefs.favorites,i=a.indexOf(id),j=i+d;if(i<0||j<0||j>=a.length)return;
 [a[i],a[j]]=[a[j],a[i]];save();render({focus:false});
 const b=[...page.querySelectorAll('[data-move="'+id+'"]')];(b.find(x=>+x.dataset.dir===d&&!x.disabled)||b.find(x=>!x.disabled))?.focus({preventScroll:true});
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(b){favorite(b.dataset.fav);return;}const v=e.target.closest('[data-move]');if(v){reorder(v.dataset.move,+v.dataset.dir);return;}const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 if(a.dataset.tool&&window.CBBord){e.preventDefault();window.CB?.visit?.('abord');CBBord.open(a.dataset.tool);return;}
 if(a.dataset.jeu){$('gTabs').querySelector('[data-game="'+a.dataset.jeu+'"]').click();if(active==='jeux'){e.preventDefault();a.closest('nav').outerHTML=onglets('jeux');context.querySelector('[aria-current]').focus({preventScroll:true});return;}}
 if(a.dataset.coach)CBCoach.setModule(a.dataset.coach);
 target=a.dataset.target||null;
 // Toucher l'onglet déjà ouvert remonte en haut de sa liste.
 if(nav.contains(a)&&a.hash===location.hash){e.preventDefault();window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return;}
 // Rendu dans le geste même : sinon l'iPhone n'ouvre pas le clavier.
 if(a.hash==='#/search'){e.preventDefault();if(route!=='search'){history.pushState(null,'','#/search');render();}const q=$('cb-query');q.focus({preventScroll:true});q.select();return;}
const id=a.hash.slice(1);if(byId.has(id)||id==='accueil'){e.preventDefault();location.hash=id==='accueil'?'#/home':path(id);}});
page.addEventListener('input',e=>{if(e.target.id==='cb-query'){query=e.target.value;results();}});
page.addEventListener('change',e=>{if(e.target.id==='cb-filter'){filter=e.target.value;results();}if(e.target.id==='cb-only-fav'){onlyFavorites=e.target.checked;results();}});
window.addEventListener('hashchange',()=>render());
large.addEventListener('change',()=>{if(layout[route])render({focus:false});});
window.addEventListener('cb-storage-state',()=>{cacheSummary();profileTab();});
window.addEventListener('cb-account-access',()=>{if(route==='profile')render({focus:false});});
window.addEventListener('cb-offline-state',cacheSummary);
window.addEventListener('online',cacheSummary);window.addEventListener('offline',cacheSummary);
window.addEventListener('load',cacheSummary);
root.classList.add('cb-app');
history.scrollRestoration='manual';
render({focus:false});
window.CBShell={scrollOf:r=>scrolls.get(r),catalog,pages,tools,layout,dossiers,fusions,pins,normalize,snapshot,route:()=>route,active:()=>active,render};
CBWelcome.ready(layout);
})();
