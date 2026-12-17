// Fixed local educational content. The references point to existing course modules.
(function(root){
'use strict';
const tracks=[
 {id:'fondamentaux',title:'Fondamentaux',level:'Débutant',modules:['allures','bases','vent','reglages'],skills:[['amures','Identifier allures et amures'],['accastillage','Reconnaître le vocabulaire du bateau'],['vent','Expliquer vent réel et apparent']]},
 {id:'manoeuvres',title:'Manœuvres & cordages',level:'Débutant',modules:['manoeuvres','voilure','noeuds','port','mouillage'],skills:[['manoeuvres','Expliquer virement et empannage'],['cordages','Identifier les nœuds et le rôle des cordages'],['amarrage','Reconnaître les équipements d’amarrage']]},
 {id:'navigation',title:'Navigation & météo',level:'Intermédiaire',modules:['cap','permis','meteo','culture'],skills:[['cap','Distinguer cap vrai et cap compas'],['bulletin','Lire les informations d’un bulletin'],['culture','Reconnaître le vocabulaire et les signaux']]},
 {id:'securite',title:'Sécurité & vie à bord',level:'Tous niveaux',modules:['securite','fiche','abord','bateau','traversee'],skills:[['consignes','Retrouver les consignes et les fiches de bord'],['instruments','Identifier les limites des instruments'],['preparation','Organiser une préparation personnelle']]},
 {id:'performance',title:'Pratique & performance',level:'Avancé',modules:['quiz','jeux','scenarios','ouvent','regate','vr','tempete','escape','armateur'],skills:[['polaires','Interpréter une polaire pédagogique'],['reflexes','Expliquer les corrections des exercices'],['limites','Distinguer simulation et navigation réelle']]}
];
const cards=[
 ['amure','fondamentaux','allures','Que signifie bâbord amure ?','Le vent arrive du côté bâbord (gauche en regardant vers l’avant).'],
 ['lofer','fondamentaux','allures','Que signifie lofer ?','Rapprocher l’avant du bateau de la direction d’où vient le vent.'],
 ['abattre','fondamentaux','allures','Que signifie abattre ?','Éloigner l’avant du bateau de la direction d’où vient le vent.'],
 ['travers','fondamentaux','allures','Quel est le nom de l’allure quand le vent arrive par le côté ?','Le travers.'],
 ['winch','fondamentaux','bases','À quoi sert un winch ?','À démultiplier un effort sur un cordage.'],
 ['border','fondamentaux','reglages','Que signifie border une écoute ?','Reprendre de l’écoute.'],
 ['choquer','fondamentaux','reglages','Que signifie choquer une écoute ?','Laisser filer de l’écoute.'],
 ['apparent','fondamentaux','vent','De quoi dépend le vent apparent ?','Du vent réel et du mouvement du bateau dans le même référentiel.'],
 ['penons','fondamentaux','reglages','Que nous indiquent les penons ?','Des indices sur l’écoulement de l’air, à interpréter selon la voile et les conditions.'],
 ['virer','manoeuvres','manoeuvres','De quel côté du vent passe l’étrave pendant un virement ?','Elle passe face au vent et change d’amure.'],
 ['empanner','manoeuvres','manoeuvres','Par quel côté du vent change-t-on d’amure lors d’un empannage ?','Par le vent arrière.'],
 ['ris','manoeuvres','voilure','À quoi sert une prise de ris ?','À réduire la surface de grand-voile. Les seuils dépendent du bateau et des conditions.'],
 ['chaise','manoeuvres','noeuds','Quel nœud forme une boucle fixe ?','Le nœud de chaise (son adéquation dépend de l’usage).'],
 ['courant','manoeuvres','noeuds','Comment nomme-t-on l’extrémité manipulée d’un cordage ?','Le courant.'],
 ['dormant','manoeuvres','noeuds','Comment nomme-t-on la partie du cordage qui n’est pas manipulée ?','Le dormant.'],
 ['defense','manoeuvres','port','Quel équipement protège la coque des contacts avec le ponton ?','Un pare-battage, également appelé défense.'],
 ['mouillage','manoeuvres','mouillage','Pourquoi une longueur de chaîne unique ne garantit-elle pas un mouillage ?','La tenue dépend notamment du fond, de la profondeur, de la marée, des conditions et de l’équipement.'],
 ['capv','navigation','cap','Cap vrai et cap compas sont-ils interchangeables ?','Non : les corrections du compas et du magnétisme doivent être connues.'],
 ['direction','navigation','vent','Un vent du nord vient-il du nord ou va-t-il vers le nord ?','Il vient du nord.'],
 ['bulletin','navigation','meteo','Que vérifier avant de lire un bulletin marin ?','La zone, la date de validité et les avertissements.'],
 ['cache','navigation','meteo','Une carte météo téléchargée est-elle actualisée en mode avion ?','Non : elle représente les données disponibles au moment du téléchargement.'],
 ['permis','navigation','permis','Une fiche de formation suffit-elle à connaître les règles applicables ?','Non : vérifier les textes officiels et le contexte réel.'],
 ['pavillon','navigation','culture','Où réviser les pavillons et le vocabulaire marin ?','Dans le module Culture marine. Le sens dépend du système de signalisation applicable.'],
 ['consignes','securite','securite','Une application pédagogique remplace-t-elle les consignes du chef de bord ?','Non, ni la formation encadrée ni les procédures applicables.'],
 ['compas','securite','abord','Pourquoi le compas du téléphone reste-t-il indicatif ?','Les capteurs peuvent notamment être perturbés par l’environnement métallique et électronique.'],
 ['fiche','securite','fiche','Où retrouver les fiches pratiques de l’application sans réseau ?','Dans Fiches à bord, si le cache hors ligne est prêt.'],
 ['profil','securite','bateau','Le profil bateau détermine-t-il des seuils de sécurité constructeur ?','Non : il consigne des caractéristiques déclarées, sans calculer ces limites.'],
 ['traversee','securite','traversee','Le carnet de traversée indique-t-il une ETA ou une route à suivre ?','Non : il organise le programme pédagogique et les observations personnelles.'],
 ['echelle','performance','regate','Une polaire de simulateur décrit-elle nécessairement le bateau réel ?','Non : elle illustre des performances pédagogiques selon le vent et l’allure.'],
 ['routeur','performance','vr','Le routage de l’exercice Virtual Regatta est-il une route réelle ?','Non, c’est un exercice de compréhension des performances et du routage.'],
 ['quiz','performance','quiz','Que faire d’une question ratée ?','Relire sa correction, revoir le cours lié et refaire l’exercice plus tard.'],
 ['jeux','performance','jeux','Les scores des jeux prouvent-ils une compétence pratique en mer ?','Non, ils mesurent l’activité ou la réussite dans un exercice.'],
 ['scenarios','performance','scenarios','Un scénario fictif suffit-il à décider dans une situation réelle ?','Non : les conditions, les consignes et les procédures du bord restent déterminantes.'],
 ['tempete','performance','tempete','Une réussite dans le jeu Tempête valide-t-elle une stratégie réelle ?','Non : le jeu est pédagogique, pas une prescription de sécurité.'],
 ['armateur','performance','armateur','L’argent virtuel gagné dans Armateur valide-t-il une compétence professionnelle ?','Non : c’est un jeu de gestion et de navigation virtuelle.'],
 ['livret','performance','quiz','Quelle différence entre XP et maîtrise ?','Les XP reflètent l’activité. La compréhension et la pratique doivent être évaluées séparément.']
].map(([id,track,module,q,a])=>({id,track,module,q,a}));
const ids=new Set(cards.map(c=>c.id)),skills=new Set(tracks.flatMap(t=>t.skills.map(s=>s[0])));
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const keys=(obj,allowed)=>Object.keys(obj).every(k=>allowed.includes(k));
function empty(){return {schema:1,skills:{},reviews:{}};}
function validate(v){
 if(!plain(v)||v.schema!==1||!keys(v,['schema','skills','reviews'])||!plain(v.skills)||!plain(v.reviews))throw Error('État Academy invalide');
 for(const [id,n] of Object.entries(v.skills))if(!skills.has(id)||!Number.isInteger(n)||n<0||n>3)throw Error('Compétence Academy invalide');
 for(const [id,r] of Object.entries(v.reviews)){
  if(!ids.has(id)||!plain(r)||!keys(r,['stage','due','last','attempts'])||!Number.isInteger(r.stage)||r.stage<0||r.stage>5||!Number.isSafeInteger(r.attempts)||r.attempts<1||!Number.isSafeInteger(r.due)||!Number.isSafeInteger(r.last)||r.last<0||r.due<r.last||r.due-r.last>30*86400000)throw Error('Révision Academy invalide');
 }
 return v;
}
const day=86400000,intervals=[0,1,3,7,14,30];
function grade(previous,rating,now=Date.now()){
 if(!['again','hard','good'].includes(rating))throw Error('Évaluation inconnue');
 const stage=rating==='again'?0:rating==='hard'?1:Math.min(5,(previous?.stage||0)+1);
 return {stage,due:now+intervals[stage]*day,last:now,attempts:Math.min(Number.MAX_SAFE_INTEGER,(previous?.attempts||0)+1)};
}
function due(state,now=Date.now(),track='all'){
 return cards.filter(c=>(track==='all'||c.track===track)&&(!state.reviews[c.id]||state.reviews[c.id].due<=now))
  .sort((a,b)=>(state.reviews[a.id]?.due??Infinity)-(state.reviews[b.id]?.due??Infinity));
}
const api={tracks,cards,empty,validate,grade,due};
root.CBAcademyData=api;
})(globalThis);
