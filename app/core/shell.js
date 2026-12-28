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
 {id:'learn',label:'Cours',desc:'Comprendre les fondamentaux, les manœuvres, le permis et la culture marine.',ids:['allures','bases','reglages','vent','cap','manoeuvres','voilure','mouillage','port','noeuds','permis','culture','meteo']},
 {id:'practice',label:'Pratique',desc:'Évaluer ses connaissances et s’entraîner avec les moteurs historiques.',ids:['quiz','scenarios','regate','vr','jeux','ouvent','escape','tempete','armateur']},
 {id:'aboard',label:'À bord',desc:'Outils, sécurité et assistance. Les fonctions IA nécessitent Internet.',ids:['abord','securite','fiche','photo','assistant','traversee']},
 {id:'profile',label:'Livret',desc:'Progression, favoris, préférences et sauvegardes locales.',ids:['livret','bateau']}
];
const meta={
 allures:['Fondamentaux','Débutant','Identifier les allures et l’amure.','vent angle lofer abattre travers largue près','quiz'],
 bases:['Fondamentaux','Débutant','Reconnaître le bateau et son accastillage.','vocabulaire pièce gréement winch','jeux'],
 reglages:['Fondamentaux','Débutant','Lire les penons et ajuster les voiles.','écoute border choquer penon','jeux'],
 vent:['Fondamentaux','Débutant','Distinguer vent réel et apparent.','vitesse vent apparent force','ouvent'],
 cap:['Navigation','Intermédiaire','Lire un cap et les corrections du compas.','route azimut magnétique vrai relèvement','permis'],
 manoeuvres:['Manœuvres','Débutant','Comprendre virement, empannage et prise de ris.','virer empanner ris étapes','scenarios'],
 voilure:['Manœuvres','Intermédiaire','Choisir une voilure adaptée au vent.','foc génois spi grand voile ris','tempete'],
 mouillage:['Manœuvres','Débutant','Préparer le mouillage et la longueur de chaîne.','ancre chaîne fond mouiller','scenarios'],
 port:['Manœuvres','Débutant','Comprendre l’accostage et l’amarrage.','amarre garde défense ponton','jeux'],
 noeuds:['Manœuvres','Débutant','Apprendre les sept nœuds essentiels.','noeud nœud cordage chaise cabestan','quiz'],
 permis:['Permis','Intermédiaire','Réviser le côtier et le hauturier.','examen ripam balisage carte calcul','quiz'],
 meteo:['Météo marine','Tous niveaux','Lire les bulletins, comprendre les systèmes et observer les conditions.','météo pression isobare front houle nuages beaufort rafales bulletin','vent'],
 culture:['Culture','Tous niveaux','Apprendre vocabulaire, légendes et pavillons.','dico pavillon code international','escape'],
 quiz:['Évaluation','Tous niveaux','Réviser les questions et mesurer leur maîtrise.','question score test révision','allures'],
 scenarios:['Situations','Intermédiaire','Choisir des réactions adaptées à des situations nautiques.','que fais tu urgence décision','securite'],
 regate:['Simulateurs','Intermédiaire','Tester le cap, la VMG et les choix de voile.','course chrono polaire vmg défi','reglages'],
 vr:['Simulateurs','Intermédiaire','Lire les polaires et pratiquer les exercices de routage pédagogique.','virtual regatta polaire exercice','vent'],
 jeux:['Mini-jeux','Débutant','Réviser les pièces, procédures, amarres et penons.','nomme pièce barre penons ordre','bases'],
 ouvent:['Mini-jeux','Débutant','Identifier la provenance du vent.','où vent direction amure','allures'],
 escape:['Mini-jeux','Intermédiaire','Résoudre des énigmes de navigation et de signalisation.','nuit brume escape game','culture'],
 tempete:['Situations','Avancé','S’exercer aux décisions en scénario de gros temps.','tempête survie voilure sécurité','voilure'],
 armateur:['Gestion / jeu','Tous niveaux','Gérer un bateau virtuel et des livraisons. Jeu, pas une validation de compétence.','archipel argent gestion livraison','regate'],
 traversee:['Traversée','Tous niveaux','Organiser un programme de formation et un carnet personnel.','voyage journal bord quart météo observation traversée passage','meteo'],
 bateau:['Profil bateau','Tous niveaux','Déclarer les caractéristiques du bateau et le type mono/cata.','profil gréement moteur équipement voiles ancre longueur','bases'],
 abord:['Instruments','Tous niveaux','Accéder au chrono, au compas indicatif et aux check-lists.','cockpit compas chrono voix','fiche'],
 securite:['Sécurité','Tous niveaux','Réviser les procédures et les vérifications.','homme à la mer mob gilet secours','scenarios'],
 fiche:['Sécurité','Tous niveaux','Retrouver les fiches pratiques existantes.','vhf détresse fiche rappel','securite'],
 photo:['IA · en ligne','Tous niveaux','Identifier un équipement avec l’analyse photo existante.','image photo analyse internet','bases'],
 assistant:['Coach · local / IA','Tous niveaux','Chercher dans les cours ou poser une question à l’IA.','chef de bord coach ia question','allures'],
 livret:['Progression','Tous niveaux','Retrouver les XP et badges historiques.','badge niveau score livret','quiz']
};
const sections=[...document.querySelectorAll('section[id]')];
const originalSections=sections.filter(s=>s.id!=='accueil');
const catalog=groups.flatMap(g=>g.ids.map(id=>{
 const section=$(id),m=meta[id],title=section.querySelector('h2')?.textContent.trim()||id;
 return {id,title,group:g.id,category:m[0],level:m[1],objective:m[2],keywords:m[3],related:m[4],text:normalize(title+' '+m.join(' ')+' '+(['traversee','bateau','assistant','photo'].includes(id)?'':section.textContent))};
}));
if(catalog.length!==30||new Set(catalog.map(x=>x.id)).size!==30||originalSections.some(s=>!catalog.some(m=>m.id===s.id)))throw Error('Catalogue V1 incomplet');
const byId=new Map(catalog.map(m=>[m.id,m]));
const path=id=>{const m=byId.get(id);return m?'#/'+m.group+'/'+m.id:'#/home';};
const navs=[['home','Accueil','<path d="M3 11 12 3l9 8v10H5V11m4 10v-7h6v7"/>'],['learn','Cours','<path d="M3 5h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 7v15"/>'],['practice','Pratique','<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 6-7"/>'],['aboard','À bord','<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/>'],['profile','Livret','<path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h4"/>']];
let prefs=read('ui',{theme:'auto',last:null,favorites:[]});
if(!prefs||typeof prefs!=='object'||Array.isArray(prefs))prefs={};
prefs={theme:['auto','light','dark','cockpit'].includes(prefs.theme)?prefs.theme:'auto',last:byId.has(prefs.last)?prefs.last:null,favorites:Array.isArray(prefs.favorites)?[...new Set(prefs.favorites.filter(id=>byId.has(id)))]:[]};
let active=null,route='home',lastMain='home',query='',filter='all',onlyFavorites=false;
let activity=read('activity',[]);if(!Array.isArray(activity))activity=[];
const root=document.documentElement;
const head=document.createElement('header');head.className='cb-head';head.innerHTML='<a class="cb-brand" href="#/home"><img src="brand/rope-horizon.png" alt=""><strong>CHOQUE&amp;BORDE</strong></a><span class="cb-spacer"></span><a class="cb-action" href="#/search" aria-label="Recherche globale"><svg class="cb-search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span class="cb-search-label">Recherche</span></a>';
const nav=document.createElement('nav');nav.className='cb-tabs';nav.setAttribute('aria-label','Navigation principale');nav.innerHTML=navs.map(([id,n,svg])=>'<a href="#/'+id+'" data-cb-tab="'+id+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+svg+'</svg>'+n+'</a>').join('');
const page=document.createElement('main');page.className='cb-page';page.id='cb-page';
const context=document.createElement('div');context.className='cb-page cb-context';context.id='cb-context';context.hidden=true;
const foot=document.querySelector('footer');
const debrief=document.createElement('aside');debrief.className='cb-page';debrief.id='cb-debrief';debrief.hidden=true;foot.before(debrief);
document.body.prepend(head,nav,page,context);
const save=()=>write('ui',prefs);
function theme(t){prefs.theme=t;if(t==='auto')delete root.dataset.theme;else root.dataset.theme=t;save();}
if(prefs.theme!=='auto')root.dataset.theme=prefs.theme;else delete root.dataset.theme;
const tile=(m)=>'<article class="cb-card"><a class="cb-card-link" href="'+path(m.id)+'"><small>'+esc(m.category)+' · '+esc(m.level)+'</small><h3>'+esc(m.title)+'</h3><p>'+esc(m.objective)+'</p><small>'+((read('vus',{})||{})[m.id]?'Consulté':'À découvrir')+'</small></a><button type="button" class="cb-star" data-fav="'+m.id+'" aria-pressed="'+prefs.favorites.includes(m.id)+'" aria-label="'+(prefs.favorites.includes(m.id)?'Retirer des favoris : ':'Ajouter aux favoris : ')+esc(m.title)+'">'+(prefs.favorites.includes(m.id)?'★':'☆')+'</button></article>';
const universeIcon=(name)=>{
 const shapes={
 academy:'<path d="M3 5h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 7v15"/>',
 performance:'<path d="M3 7h12a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 17h8"/>',
 boat:'<path d="M12 2v17M8 5h8M3 12v4c0 3 4 5 9 5s9-2 9-5v-4M3 12l-2 2m20-2 2 2"/><circle cx="12" cy="3" r="2"/>',
 coach:'<path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H10l-6 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM7 8h10M7 12h7"/>',
 explorer:'<circle cx="12" cy="12" r="10"/><path d="m16 8-2 6-6 2 2-6z"/>',
 ocean:'<path d="M2 7q5-4 10 0t10 0M2 12q5-4 10 0t10 0M2 17q5-4 10 0t10 0"/>'
 };
 return '<span class="cb-universe-icon" aria-hidden="true"><svg viewBox="0 0 24 24">'+shapes[name]+'</svg></span>';
};
const universeTile=(html,key)=>html.replace('<article class="cb-card','<article data-universe="'+key+'" class="cb-card').replace('<small>',universeIcon(key)+'<small>');
const explorerTile=()=>universeTile('<article class="cb-card"><a class="cb-card-link" href="#/aboard/traversee"><small>Traversée & journal</small><h3>Ocean Explorer</h3><p>Préparer ton parcours et ton carnet de bord</p></a></article>','explorer');
const grid=ms=>'<div class="cb-grid">'+ms.map(tile).join('')+'</div>';
function drawDebrief(){
 const m=byId.get(active);
 if(!m||m.group!=='practice'){debrief.hidden=true;return;}
 const last=activity.find(a=>a&&a.module===m.id);debrief.hidden=false;
 let html='<div class="cb-card"><div><h3>Bilan et prochaine activité</h3>';
 if(last){html+='<p>'+esc(last.label||'Activité enregistrée')+'</p>';
   if(Number.isFinite(last.score)&&Number.isFinite(last.total))html+='<p>Score : '+last.score+' / '+last.total+' · '+last.errors+' erreurs</p>';
   else if(Number.isFinite(last.xp))html+='<p>+'+last.xp+' XP (jeu / activité, pas une compétence certifiée)</p>';
   if(last.explanation)html+='<p>'+esc(last.explanation)+'</p>';
 }else html+='<p>Le résultat apparaîtra après une activité terminée. Les explications détaillées restent dans le moteur historique.</p>';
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
 return '<div class="cb-eyebrow">Mon espace de formation</div><h1>À ton rythme, à bord.</h1>'+CBAccount.reminder()+'<div class="cb-hero cb-home-hero"><div class="cb-hero-content"><div class="cb-eyebrow">'+(prefs.last?'Reprendre ma formation':'Commencer ma formation')+'</div><h2>'+esc(next.title)+'</h2><p>'+esc(next.objective)+'</p><div class="cb-progress" role="progressbar" aria-label="Modules consultés" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+s.pct+'"><i style="width:'+s.pct+'%"></i></div><p>'+s.count+' / '+s.total+' modules consultés · '+s.pct+' %</p><p><small>La consultation ne constitue pas une compétence acquise.</small></p><a class="cb-primary" href="'+path(next.id)+'">'+(prefs.last?'Reprendre':'Commencer')+'</a></div><div class="cb-hero-art" aria-hidden="true"></div></div><h2 class="cb-home-heading">Mes univers</h2><div class="cb-grid cb-universes">'+universeTile(CBAcademy.tile(),'academy')+universeTile(CBPerformance.tile(),'performance')+universeTile(CBExpedition.tile('boat'),'boat')+universeTile(CBExpedition.tile('coach'),'coach')+explorerTile()+universeTile(CBExpedition.tile('ocean'),'ocean')+'</div><h2 class="cb-home-heading">Accès rapides</h2><div class="cb-grid cb-quick-grid"><article class="cb-card"><a class="cb-card-link" href="#/practice"><small>Entraînement</small><h3>Pratiquer</h3><p>'+s.mastered+(s.questions?'/'+s.questions:'')+' questions maîtrisées</p></a></article><article class="cb-card"><a class="cb-card-link" href="#/aboard"><small>Outils</small><h3>À bord</h3><p>Compas, chrono, fiches et sécurité</p></a></article><article class="cb-card"><a class="cb-card-link" href="#/profile/livret"><small>Livret</small><h3>'+s.badges+' badges · '+s.xp+' XP</h3><p>Résultats historiques, distincts de la maîtrise.</p></a></article><article class="cb-card"><a class="cb-card-link" href="#/profile/offline"><small>Préparation</small><h3>Hors ligne</h3><p id="cb-cache-summary">État du cache à vérifier</p></a></article></div>'+voyageCard()+(prefs.favorites.length?'<h2>Mes favoris</h2>'+grid(prefs.favorites.map(id=>byId.get(id))):'');
}
function groupPage(id){
 const g=groups.find(g=>g.id===id);
 let result='<div class="cb-eyebrow">Bibliothèque</div><h1>'+g.label+'</h1><p class="mut">'+g.desc+'</p>';
 if(id==='learn'||id==='profile')result+='<div class="cb-grid">'+universeTile(CBAcademy.tile(),'academy')+'</div>';
 if(id==='aboard')result+='<div class="cb-grid">'+CBSecurite.tile()+universeTile(CBExpedition.tile('boat'),'boat')+universeTile(CBExpedition.tile('coach'),'coach')+explorerTile()+'</div>';
 if(id==='learn')result+='<div class="cb-grid">'+universeTile(CBExpedition.tile('ocean'),'ocean')+'</div>';
 if(id==='practice')result+='<div class="cb-grid">'+universeTile(CBPerformance.tile(),'performance')+'</div>';
 if(id==='profile')result+=CBAccount.reminder()+'<div class="cb-grid">'+CBAccount.tile()+'<article class="cb-card"><a class="cb-card-link" href="/installer/index.html?partage"><h3>Partager l’app</h3><p>QR code et étapes d’installation sur iPhone</p></a></article><article class="cb-card"><a class="cb-card-link" href="#/profile/favorites"><h3>Mes favoris</h3><p>'+prefs.favorites.length+' modules enregistrés</p></a></article><article class="cb-card"><a class="cb-card-link" href="#/profile/settings"><h3>Réglages</h3><p>Thème, type de bateau</p></a></article><article class="cb-card"><a class="cb-card-link" href="#/profile/offline"><h3>Hors ligne et sauvegardes</h3><p>Préparer le cache, exporter ou restaurer</p></a></article></div>';
 const items=catalog.filter(m=>m.group===id);
 for(const cat of [...new Set(items.map(m=>m.category))])result+='<h2>'+esc(cat)+'</h2>'+grid(items.filter(m=>m.category===cat));
 return result;
}
function searchPage(){
 return '<div class="cb-search"><h1>Recherche globale</h1><p class="mut">Recherche locale dans les titres, textes visibles et mots-clés des modules pédagogiques et outils locaux (hors notes et données personnelles). Pas d’appel réseau.</p><label for="cb-query">Rechercher un cours, un terme ou un outil</label><input id="cb-query" type="search" value="'+esc(query)+'" placeholder="nœud, vent apparent, mouillage…"><label for="cb-filter">Catégorie</label><select id="cb-filter"><option value="all">Toutes</option>'+groups.map(g=>'<option value="'+g.id+'"'+(filter===g.id?' selected':'')+'>'+g.label+'</option>').join('')+'</select><label class="row"><input type="checkbox" id="cb-only-fav" '+(onlyFavorites?'checked':'')+'> Favoris uniquement</label><p id="cb-results-count" role="status"></p><div id="cb-results"></div></div>';
}
function results(){
 const words=normalize(query).split(' ').filter(Boolean);
 const matches=catalog.filter(m=>(filter==='all'||filter===m.group)&&(!onlyFavorites||prefs.favorites.includes(m.id))&&words.every(w=>m.text.includes(w))).map(m=>({m,score:words.reduce((n,w)=>n+(normalize(m.title).includes(w)?8:0)+(normalize(m.keywords).includes(w)?4:0)+1,0)})).sort((a,b)=>b.score-a.score).map(x=>x.m);
 $('cb-results-count').textContent=matches.length+' résultat'+(matches.length===1?'':'s');
 $('cb-results').innerHTML=matches.length?grid(matches):'<p>Aucun résultat. Essaie un terme plus court ou modifie les filtres.</p>';
}
function settings(){
 return '<div class="cb-settings"><h1>Réglages</h1><label for="cb-theme">Apparence</label><select id="cb-theme">'+[['auto','Système'],['light','Clair'],['dark','Sombre'],['cockpit','Cockpit contrasté']].map(([id,t])=>'<option value="'+id+'"'+(prefs.theme===id?' selected':'')+'>'+t+'</option>').join('')+'</select><h2 style="margin-top:24px">Type de bateau</h2><div id="cb-boat-slot"></div><p class="mut">Le type de bateau est partagé avec les modules historiques. Le cockpit instrumental reste accessible depuis À bord.</p><p><a class="cb-secondary" href="#/profile/bateau">Ouvrir le profil bateau</a></p><h2>Version 2.1.0 · recette visuelle</h2><p class="mut">Support pédagogique, non validé pour la navigation réelle.</p><p><a class="cb-secondary" href="?ui=legacy">Ouvrir l’interface historique</a></p><p><a href="/v1/">Consulter le prototype initial (illustratif)</a> · <a href="/v1/identity.html">Atelier graphique</a></p></div>';
}
const originalSeg=$('nav').querySelector('.seg');
function cacheSummary(){
 const el=$('cb-cache-summary');if(!el)return;
 const s=window.CBOffline?.status();el.textContent=s?.ready?'Cache vérifié · '+s.total+' ressources':'Cache à préparer ou vérifier';
}
function parse(){
 const h=location.hash.slice(1).replace(/^\/+/,'');
 if(!h||h==='accueil'||h==='home')return 'home';
 if(byId.has(h))return byId.get(h).group+'/'+h;
 if(['learn','practice','aboard','profile','search','profile/favorites','profile/settings','profile/offline','profile/account','learn/academy','practice/performance','aboard/boat-master','aboard/coach-studio','aboard/securite-bord','learn/ocean-life'].includes(h))return h;
 const [g,id]=h.split('/');
 if(h.split('/').length===2&&byId.get(id)?.group===g)return h;
 return 'not-found';
}
function stop(id){if(!id)return;document.dispatchEvent(new CustomEvent('cb-view-leave',{detail:{id}}));}
function render({focus=true}={}){
 const next=parse(),id=next.split('/')[1],m=byId.get(id);
 if(active&&active!==m?.id)stop(active);
 if(originalSeg.parentElement!==$('nav'))$('nav').append(originalSeg);
 active=m?.id||null;route=next;page.dataset.route=next;
 const tab=next.split('/')[0];
 if(navs.some(n=>n[0]===tab))lastMain=tab;
 for(const a of nav.querySelectorAll('a')){if(a.dataset.cbTab===(tab==='search'?lastMain:tab))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 for(const s of sections)s.hidden=!(s.id==='accueil'&&next==='home'||s.id===m?.id);
 foot.hidden=next!=='profile/offline';context.hidden=!m;page.hidden=!!m;
 if(m){
   if(m.group==='learn'||m.group==='practice'){prefs.last=m.id;save();}
   window.CB?.visit?.(m.id);
   context.innerHTML='<div class="cb-strip"><a class="cb-secondary" href="#/'+m.group+'">← '+esc(groups.find(g=>g.id===m.group).label)+'</a><button type="button" class="cb-star" data-fav="'+m.id+'" aria-label="Favori" aria-pressed="'+prefs.favorites.includes(m.id)+'">'+(prefs.favorites.includes(m.id)?'★':'☆')+'</button><span class="cb-status">'+esc(m.category)+' · '+esc(m.level)+'</span></div><p class="mut">'+esc(m.objective)+'</p>'+(m.related?'<p><a class="cb-secondary" href="'+path(m.related)+'">Activité liée : '+esc(byId.get(m.related).title)+'</a></p>':'');
   if(m.id==='livret')context.insertAdjacentHTML('beforeend',CBAccount.reminder());
   if(m.id!=='assistant'&&window.CBCoach&&Object.hasOwn(window.CBCoachData.byId,m.id)){const a=document.createElement('a');a.className='cb-secondary';a.href='#/aboard/assistant';a.textContent='Question au Coach';a.addEventListener('click',()=>CBCoach.setModule(m.id));context.append(a);}
   document.dispatchEvent(new CustomEvent('cb-view-enter',{detail:{id:m.id}}));
 }else if(next==='home')page.innerHTML=home();
 else if(next==='learn/academy')CBAcademy.mount(page);
 else if(next==='practice/performance')CBPerformance.mount(page);
 else if(next==='aboard/boat-master')CBExpedition.mount(page,'boat');
 else if(next==='aboard/coach-studio')CBExpedition.mount(page,'coach');
 else if(next==='learn/ocean-life')CBExpedition.mount(page,'ocean');
 else if(next==='aboard/securite-bord')CBSecurite.mount(page);
 else if(next==='search'){page.innerHTML=searchPage();results();}
 else if(groups.some(g=>g.id===next))page.innerHTML=groupPage(next);
 else if(next==='profile/favorites')page.innerHTML='<h1>Mes favoris</h1>'+(prefs.favorites.length?grid(prefs.favorites.map(id=>byId.get(id))):'<p>Aucun favori. Utilise l’étoile d’un module pour le retrouver ici.</p>');
 else if(next==='profile/settings'){page.innerHTML=settings();$('cb-boat-slot').append(originalSeg);$('cb-theme').onchange=e=>theme(e.target.value);}
 else if(next==='profile/account')CBAccount.mount(page);
 else if(next==='profile/offline'){page.innerHTML='<h1>Préparation hors ligne</h1><p>Contrôler le cache et sauvegarder les données avant un départ.</p>';}
 else page.innerHTML='<h1>Page introuvable</h1><p>Ce lien ne correspond à aucun module.</p><a class="cb-primary" href="#/home">Retour à l’accueil</a>';
 document.title=(m?.title||(next==='learn/academy'?'Academy':next==='practice/performance'?'Sailing Performance':next==='aboard/boat-master'?'Boat Master':next==='aboard/coach-studio'?'AI Coach':next==='learn/ocean-life'?'Ocean Life':next==='aboard/securite-bord'?'Fiche sécurité du bateau':next==='profile/account'?'Mon compte':null)||navs.find(n=>n[0]===next)?.[1]||'Choque&Borde')+' — Choque&Borde';
 cacheSummary();drawDebrief();
 if(focus){window.scrollTo(0,0);const h=(m?$(m.id):page).querySelector('h1,h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
}
function favorite(id){
 if(!byId.has(id))return;
 prefs.favorites=prefs.favorites.includes(id)?prefs.favorites.filter(x=>x!==id):[...prefs.favorites,id];save();
 const selector='[data-fav="'+id+'"]';
 if(route==='search')results();
 else if(route==='home'||route==='profile/favorites')render({focus:false});
 for(const b of document.querySelectorAll(selector)){b.setAttribute('aria-pressed',String(prefs.favorites.includes(id)));b.textContent=prefs.favorites.includes(id)?'★':'☆';b.setAttribute('aria-label',(prefs.favorites.includes(id)?'Retirer des favoris : ':'Ajouter aux favoris : ')+byId.get(id).title);}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(b){favorite(b.dataset.fav);return;}const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const id=a.hash.slice(1);if(byId.has(id)||id==='accueil'){e.preventDefault();location.hash=id==='accueil'?'#/home':path(id);}});
page.addEventListener('input',e=>{if(e.target.id==='cb-query'){query=e.target.value;results();}});
page.addEventListener('change',e=>{if(e.target.id==='cb-filter'){filter=e.target.value;results();}if(e.target.id==='cb-only-fav'){onlyFavorites=e.target.checked;results();}});
window.addEventListener('hashchange',()=>render());
window.addEventListener('cb-storage-state',cacheSummary);
window.addEventListener('cb-offline-state',cacheSummary);
window.addEventListener('online',cacheSummary);window.addEventListener('offline',cacheSummary);
window.addEventListener('load',cacheSummary);
root.classList.add('cb-app');
render({focus:false});
window.CBShell={catalog,normalize,snapshot,route:()=>route,active:()=>active,render};
})();
