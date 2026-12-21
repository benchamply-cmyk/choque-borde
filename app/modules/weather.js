// Original educational content, not an operational weather service.
// References checked 2026-12-17; specialist review required before production.
(() => {
'use strict';
const $=id=>document.getElementById(id);
if(!$('meteo'))return;
const sources={
 basics:['Met Office — Understanding weather','https://weather.metoffice.gov.uk/learn-about/met-office-for-schools/other-content/other-resources/understanding-weather'],
 beaufort:['Met Office — Beaufort wind force scale','https://weather.metoffice.gov.uk/guides/coast-and-sea/beaufort-scale'],
 fronts:['Met Office — How to read synoptic weather charts','https://weather.metoffice.gov.uk/learn-about/weather/how-weather-works/synoptic-weather-chart'],
 clouds:['Met Office — Clouds','https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/clouds'],
 waves:['NOAA Ocean Prediction Center — terminology','https://ocean.weather.gov/product_description/keyterm.php'],
 safety:['NOAA NWS — changes in weather','https://www.weather.gov/safety/safeboating-during'],
 marine:['Météo-France — Météo-France et la mer','https://meteofrance.com/meteo-a-z/meteo-france-et-la-mer'],
 confidence:['Met Office — prévisions à dix jours et incertitude','https://weather.metoffice.gov.uk/guides/10-day-forecast'],
 observations:['Météo-France — observer la mer et les océans','https://meteofrance.com/meteo-a-z/observer-la-mer-et-les-oceans']
};
const lessons=[
{id:'fondamentaux',title:'1 · Observer et comprendre',level:'Débutant',objective:'Distinguer observation, analyse et prévision.',src:['basics','observations'],text:[
'Une observation décrit une mesure au lieu et à l’heure où elle a été faite. Une analyse rassemble des observations pour décrire une situation atmosphérique. Une prévision décrit une évolution estimée : elle ne garantit pas les conditions futures.',
'Noter heure UTC, position, pression en hPa, tendance, vent et visibilité permet de comparer les observations au bulletin. Une seule mesure de pression n’identifie pas la nature du système météo.',
'Exercice fictif : à 09 h UTC, 1018 hPa ; à 12 h, 1013 hPa. La baisse de 5 hPa sur trois heures mérite d’être rapprochée du bulletin, du vent et des nuages. Elle n’établit pas à elle seule une prévision.'
],questions:[['Une pression de 1013 hPa permet-elle à elle seule de prévoir le vent ?',['Oui','Non'],1,'Il faut notamment le champ de pression, la tendance et le contexte.'],['Quelle heure accompagne utilement une observation ?',['Heure UTC et date','Aucune heure'],0,'Une mesure datée peut être comparée à une carte ou à un bulletin.']]},
{id:'vent',title:'2 · Vent, rafales et Beaufort',level:'Débutant',objective:'Lire force, direction et vent apparent.',src:['beaufort','basics'],text:[
'Le vent météorologique est nommé d’après sa provenance : un vent de nord arrive du nord. La vitesse en nœuds correspond à des milles marins par heure. Le vent moyen et les rafales ne décrivent pas la même grandeur.',
'Beaufort 4 correspond à 11–16 nd, force 5 à 17–21 nd, force 6 à 22–27 nd, force 7 à 28–33 nd, force 8 à 34–40 nd. Ces catégories ne constituent pas les limites d’un bateau particulier.',
'Le vent ressenti à bord est la différence vectorielle entre vitesse de l’air et vitesse du bateau dans un même référentiel. Le simulateur suppose une vitesse sur l’eau et un vent réel relatif à l’eau, sans courant ni dérive.'
],sim:'wind',questions:[['Un vent d’ouest souffle vers…',['L’ouest','L’est'],1,'La direction annoncée est la provenance.'],['Force 6 : quelle plage de vent moyen ?',['11–16 nd','22–27 nd','34–40 nd'],1,'La force 6 correspond à 22–27 nœuds.']]},
{id:'pression',title:'3 · Pression, isobares et fronts',level:'Intermédiaire',objective:'Déchiffrer une carte synoptique.',src:['fronts'],text:[
'Les isobares relient des points de même pression. À écart de pression égal, un espacement plus faible représente un gradient plus fort. La vitesse du vent dépend aussi de la latitude, du frottement et de la situation : on ne la déduit pas d’un seul dessin.',
'Un front froid marque l’avancée d’air plus froid ; on le symbolise par des triangles. Un front chaud porte des demi-cercles. Les symboles sont du côté vers lequel le front progresse. Les fronts peuvent modifier le vent et les précipitations.',
'Les zones de haute et de basse pression sont des éléments d’analyse. Il faut lire l’échelle de la carte, l’heure de validité et les cartes suivantes, puis consulter le bulletin de la zone.'
],sim:'pressure',questions:[['Deux isobares de même intervalle se rapprochent. Que change-t-il ?',['Gradient plus marqué','Gradient plus faible'],0,'La différence de pression s’étale sur moins de distance.'],['Quel symbole représente un front froid ?',['Demi-cercles rouges','Triangles bleus'],1,'Les triangles signalent le front froid et son sens de déplacement.']]},
{id:'nuages',title:'4 · Nuages et visibilité',level:'Débutant',objective:'Reconnaître quatre familles de nuages.',src:['clouds','safety'],text:[
'Le cirrus apparaît souvent en filaments en altitude ; le cumulus a des formes bourgeonnantes ; le stratus forme une nappe basse. Le cumulonimbus présente un fort développement vertical et peut être associé aux orages.',
'Un nuage isolé ne constitue pas un pronostic. Observer son évolution, les changements de visibilité et les précipitations ; comparer avec les avertissements officiels. Les schémas sont stylisés, pas des photographies d’identification.'
],sim:'clouds',questions:[['Quel nuage est typiquement associé à l’orage ?',['Cirrus','Cumulonimbus'],1,'Un cumulonimbus peut produire des phénomènes convectifs violents.'],['Un stratus ressemble plutôt à…',['Une couche basse','Un filament isolé de haute altitude'],0,'Une couche basse uniforme est typique d’un stratus.']]},
{id:'mer',title:'5 · État de mer et houle',level:'Intermédiaire',objective:'Interpréter hauteur, période et provenance.',src:['waves'],text:[
'La mer du vent est générée par le vent local ; une houle peut provenir d’un système distant. Plusieurs trains de vagues peuvent se superposer, dans des directions différentes.',
'La hauteur significative Hs est une statistique : moyenne du tiers des vagues les plus hautes sur une période d’observation. Des vagues individuelles peuvent être plus hautes. La période en secondes sépare deux crêtes successives en un point fixe.',
'Le confort et les contraintes dépendent aussi de l’orientation du bateau, du courant, des fonds, de la période et des capacités de l’équipage. Le dessin interactif ne représente pas une prévision de Hs.'
],sim:'waves',questions:[['Hs est-elle la hauteur maximale possible ?',['Oui','Non'],1,'Des vagues isolées peuvent dépasser Hs.'],['Une période de 10 s désigne…',['Une hauteur de 10 m','Un intervalle entre crêtes'],1,'La période est une durée, pas une hauteur.']]},
{id:'danger',title:'6 · Situations météo dangereuses',level:'Intermédiaire',objective:'Repérer les signes à signaler au chef de bord.',src:['safety','marine'],text:[
'Les grains, orages, basculements rapides du vent et brouillards peuvent dégrader les conditions de navigation. Un bulletin régional ne permet pas de localiser précisément chaque rafale ou zone de visibilité réduite.',
'Signaler les observations au chef de bord, consulter les avertissements adaptés à la zone et suivre les procédures de bord. Aucun seuil de décision universel n’est fourni par ce cours. Le module Sécurité reste une référence pédagogique distincte.'
],questions:[['Une application peut-elle garantir l’absence de grain local ?',['Oui','Non'],1,'Un phénomène local peut échapper à la résolution de la prévision.'],['Une dégradation soudaine est observée. Quel réflexe pédagogique ?',['La signaler et confronter aux avertissements','L’ignorer si la carte était favorable'],0,'L’observation doit être intégrée à la décision du chef de bord.']]},
{id:'bulletin',title:'7 · Lire un bulletin marin',level:'Tous niveaux',objective:'Identifier zone, validité, vent, mer et visibilité.',src:['marine','confidence'],text:[
'Un bulletin indique la zone concernée, sa validité et les phénomènes attendus. Vérifier les avis spéciaux en vigueur avant d’interpréter les paramètres. Les bulletins français sont disponibles notamment auprès de Météo-France et diffusés en mer par les services compétents.',
'Bulletin FICTIF — zone école A, édité le 17/12/2026 à 06 UTC, valable 06–18 UTC : vent secteur ouest force 4 puis 5 ; rafales possibles ; mer agitée ; visibilité réduite sous averses. Aucun avis réel n’est associé à cet exemple. Ce bulletin ne doit jamais servir à un départ.',
'Dans cet exemple, noter la période et la zone avant de commenter les changements annoncés ; un bulletin non valide ou destiné à une autre zone n’est pas exploitable.'
],questions:[['Avant de lire la force du vent, que vérifier ?',['Zone, validité et avertissements','Seulement la couleur de la carte'],0,'Un bulletin d’une autre zone ou expiré ne convient pas.'],['Le bulletin fictif de cette fiche peut-il servir à décider un départ ?',['Oui','Non'],1,'Il est construit uniquement pour l’apprentissage.']]},
{id:'hauturier',title:'8 · Météo hauturière et incertitude',level:'Avancé',objective:'Organiser une veille météo et reconnaître les limites.',src:['confidence','marine','observations'],text:[
'Sur plusieurs jours, les scénarios peuvent diverger. La dispersion des prévisions d’ensemble aide à représenter les incertitudes ; un tracé unique n’est pas une garantie. La confiance dépend notamment de l’échéance et de la situation.',
'Avant une traversée, prévoir avec le chef de bord les moyens de réception des bulletins et avertissements, les plages de validité et le journal d’observations. Une carte déjà téléchargée reste une donnée datée, pas une mise à jour.',
'Exercice fictif : deux scénarios à J+3 divergent sur la position d’une dépression. Identifier ce qui diffère, noter les échéances et attendre les actualisations officielles. Aucun calcul de route ni recommandation de départ n’est proposé.'
],questions:[['Deux scénarios divergent à J+3. Cela indique…',['Une incertitude à considérer','Une erreur à effacer'],0,'Les divergences sont une information utile sur l’incertitude.'],['Une prévision téléchargée hors ligne est-elle automatiquement actualisée ?',['Oui','Non'],1,'Vérifier l’heure de validité et obtenir une nouvelle diffusion.']]}
];
const blank=()=>({read:{},answers:{}});
let state;try{state=Object.assign(blank(),JSON.parse(localStorage.getItem('voile-meteo'))||{});}catch{state=blank();}
if(!state.read||typeof state.read!=='object')state.read={};if(!state.answers||typeof state.answers!=='object')state.answers={};
const save=()=>{try{CBStorage.writeRaw('voile-meteo',JSON.stringify(state));}catch(e){$('wxStatus').textContent='Sauvegarde impossible : '+e.message;}};
const simName={wind:'Vent apparent',pressure:'Carte synoptique fictive',clouds:'Reconnaissance stylisée des nuages',waves:'Période des vagues'};
const svg=(title,body)=>'<svg viewBox="0 0 320 210" role="img" aria-label="'+title+'" xmlns="http://www.w3.org/2000/svg"><title>'+title+'</title>'+body+'</svg>';
const label=(x,y,s,extra='')=>'<text x="'+x+'" y="'+y+'" font-size="12" fill="var(--ink)" '+extra+'>'+s+'</text>';
const arrow=(x,y,x2,y2,c)=>{const a=Math.atan2(y2-y,x2-x);return '<path d="M'+x+' '+y+' L'+x2+' '+y2+' m'+(-9*Math.cos(a-.45))+' '+(-9*Math.sin(a-.45))+' L'+x2+' '+y2+' l'+(-9*Math.cos(a+.45))+' '+(-9*Math.sin(a+.45))+'" fill="none" stroke="'+c+'" stroke-width="2.8" stroke-linecap="round"/>';};
const controls={
 wind:'<label for="wxTws">Vent réel (nd)</label><input id="wxTws" type="range" min="0" max="35" value="15"><label for="wxBoat">Vitesse bateau (nd)</label><input id="wxBoat" type="range" min="0" max="15" value="5"><label for="wxTwa">Angle du vent réel depuis l’avant (°)</label><input id="wxTwa" type="range" min="0" max="180" value="60">',
 pressure:'<label for="wxSpacing">Distance entre isobares (km, schéma)</label><input id="wxSpacing" type="range" min="100" max="500" step="50" value="250"><label for="wxFront">Type de front</label><select id="wxFront"><option value="cold">Front froid</option><option value="warm">Front chaud</option></select>',
 clouds:'<p>Quatre silhouettes typiques. L’échelle des altitudes n’est pas représentée.</p>',
 waves:'<label for="wxPeriod">Période (s)</label><input id="wxPeriod" type="range" min="4" max="16" value="8"><label for="wxHeight">Hauteur de l’onde idéale (m)</label><input id="wxHeight" type="range" min="1" max="6" step=".5" value="2">'
};
function windVector(tws,boat,twa){const a=twa*Math.PI/180,x=tws*Math.sin(a),y=tws*Math.cos(a)+boat,v=Math.hypot(x,y);return {speed:v,angle:v<1e-8?null:Math.atan2(x,y)*180/Math.PI,x,y};}
function wind(){
 const tws=+$('wxTws').value,b=+$('wxBoat').value,a=+$('wxTwa').value,v=windVector(tws,b,a),rad=a*Math.PI/180,scale=1.65,cx=145,cy=114;
 const target=(x,y)=>[cx+x*scale,cy-y*scale],tw=target(tws*Math.sin(rad),tws*Math.cos(rad)),aw=target(v.x,v.y);
 $('wxDraw-wind').innerHTML=svg('Vecteurs de provenance, avant du bateau vers le haut', '<path d="M145 73 Q164 98 157 137 L133 137 Q126 98 145 73Z" fill="var(--sea2)" stroke="var(--ink)" stroke-width="2"/>'+arrow(cx,cy,...tw,'#38a5bd')+arrow(cx,cy,...aw,'var(--cb-accent, #0b5f8f)')+arrow(cx,cy,cx,cy-b*scale,'#e9a23b')+label(10,18,'Avant ↑ · vecteurs vers la provenance')+label(10,175,'Cyan : réel · accent : apparent')+label(10,192,'Ambre : contribution du mouvement'));
 $('wxOut-wind').textContent='Réel '+tws+' nd à '+a+'° ; bateau '+b+' nd ; apparent '+v.speed.toFixed(1)+' nd'+(v.angle===null?' (direction indéfinie)':' à '+Math.round(v.angle)+'°')+'.';
}
function pressure(){
 const distance=+$('wxSpacing').value,cold=$('wxFront').value==='cold',gap=14+distance*.075,col=cold?'#368bd0':'#d7263d';
 let body=label(12,18,'Carte fictive · 4 hPa entre isobares');
 for(let i=0;i<4;i++){const x=18+i*gap;body+='<path d="M'+x+' 33 Q'+(x+17)+' 106 '+x+' 180" stroke="var(--mut)" stroke-width="1.2" fill="none"/>'+label(x+3,196,992+i*4);}
 body+='<path d="M211 30 Q243 82 227 113 T264 183" stroke="'+col+'" fill="none" stroke-width="3"/>';
 for(const [x,y] of [[225,57],[235,92],[233,128],[250,164]])body+='<g transform="translate('+x+' '+y+')" fill="'+col+'">'+(cold?'<path d="M0 -7L12 0 0 7Z"/>':'<path d="M0 -7A7 7 0 0 1 0 7Z"/>')+'</g>';
 $('wxDraw-pressure').innerHTML=svg('Carte schématique avec isobares et front',body);
 $('wxOut-pressure').textContent=(4*100/distance).toFixed(2)+' hPa / 100 km · gradient schématique ; aucune estimation de vitesse du vent.';
}
function clouds(){
 $('wxDraw-clouds').innerHTML=svg('Silhouettes de cirrus, cumulus, stratus et cumulonimbus','<g stroke="var(--ink)" stroke-width="2" fill="var(--sea2)"><path d="M20 45Q45 21 93 38M31 51Q68 25 110 44M22 56Q64 45 100 48" fill="none"/><path d="M175 69Q152 62 165 49Q163 30 183 32Q199 11 219 35Q248 28 251 54Q272 64 253 72Z"/><path d="M20 133Q51 124 90 132T138 132L138 151H20Z"/><path d="M192 153Q169 141 183 126Q166 111 192 99Q182 75 207 68Q201 52 230 52L269 68 247 80Q269 94 253 112Q281 132 259 153Z"/><path d="M197 158l-5 12m21-12-5 12m20-12-5 12m20-12-5 12" stroke="#38a5bd"/></g>'+label(35,82,'Cirrus')+label(185,88,'Cumulus')+label(36,172,'Stratus')+label(176,189,'Cumulonimbus'));
 $('wxOut-clouds').textContent='Ne pas déduire une prévision de ces silhouettes seules.';
}
function waves(){
 const period=+$('wxPeriod').value,h=+$('wxHeight').value;
 const points=Array.from({length:301},(_,i)=>[10+i,105-h*7*Math.cos(2*Math.PI*i/10/period)].map(n=>n.toFixed(1)).join(',')).join(' ');
 $('wxDraw-waves').innerHTML=svg('Onde sinusoïdale idéale, temps horizontal','<path d="M10 105H310M10 20V180" stroke="var(--mut)" fill="none"/><polyline points="'+points+'" stroke="var(--cb-accent,#0b5f8f)" stroke-width="3" fill="none"/>'+label(15,18,'Hauteur idéale : '+h+' m')+label(10,197,'0 s')+label(278,197,'30 s')+'<path d="M10 165H'+(10+period*10)+'" stroke="#e9a23b" stroke-width="3"/>'+label(15,159,'T = '+period+' s'));
 $('wxOut-waves').textContent='Période '+period+' s ; hauteur crête-creux '+h+' m. Onde idéale, pas Hs ni prévision.';
}
function stats(){const n=lessons.filter(l=>state.read[l.id]).length,answers=lessons.flatMap(l=>l.questions.map((q,i)=>state.answers[l.id+':'+i])).filter(x=>x!=null),ok=answers.filter(x=>x===true).length;$('wxProgress').textContent=n+' / 8 chapitres consultés · '+ok+' / 16 réponses correctes (dernière tentative)';}
$('wxLessons').innerHTML=lessons.map(l=>'<details class="card wx-lesson" id="wx-'+l.id+'"><summary><b>'+l.title+'</b> · '+l.level+'</summary><p class="mut">'+l.objective+'</p>'+l.text.map(t=>'<p>'+t+'</p>').join('')+(l.sim?'<div class="card wx-sim"><h3>'+simName[l.sim]+'</h3>'+controls[l.sim]+'<div id="wxDraw-'+l.sim+'"></div><p id="wxOut-'+l.sim+'" role="status"></p></div>':'')+'<button type="button" class="p" data-read="'+l.id+'">'+(state.read[l.id]?'✓ Chapitre consulté':'Marquer comme consulté')+'</button><h3>Vérifier mes connaissances</h3>'+l.questions.map((q,i)=>'<div class="card wx-question"><b>'+q[0]+'</b><div class="row">'+q[1].map((o,j)=>'<button data-wx-q="'+l.id+':'+i+'" data-wx-answer="'+j+'">'+o+'</button>').join('')+'</div><p id="wxA-'+l.id+'-'+i+'" role="status">'+(state.answers[l.id+':'+i]==null?'':(state.answers[l.id+':'+i]?'Dernière réponse correcte. ':'Dernière réponse incorrecte. ')+q[3])+'</p></div>').join('')+'<p class="small">Sources consultées le 17/12/2026 : '+l.src.map(k=>'<a href="'+sources[k][1]+'" target="_blank" rel="noopener noreferrer">'+sources[k][0]+'</a>').join(' · ')+' (liens en ligne).</p></details>').join('');
$('wxLessons').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.read){state.read[b.dataset.read]=true;b.textContent='✓ Chapitre consulté';save();stats();}if(b.dataset.wxQ){const [id,i]=b.dataset.wxQ.split(':'),q=lessons.find(l=>l.id===id).questions[+i],ok=+b.dataset.wxAnswer===q[2];state.answers[b.dataset.wxQ]=ok;save();$('wxA-'+id+'-'+i).textContent=(ok?'Correct. ':'À revoir. ')+q[3];stats();}});
for(const [id,fn] of [['wxTws',wind],['wxBoat',wind],['wxTwa',wind],['wxSpacing',pressure],['wxFront',pressure],['wxPeriod',waves],['wxHeight',waves]])$(id).addEventListener('input',fn);
wind();pressure();clouds();waves();stats();
window.CBWeather={lessons,sources,windVector,stats:()=>({read:Object.keys(state.read).filter(k=>state.read[k]).length,correct:Object.values(state.answers).filter(v=>v===true).length})};
})();
