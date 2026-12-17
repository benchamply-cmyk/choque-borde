// Fixed educational references shared by browser and server. No user data.
// These summaries are not certified safety procedures; expert review pending.
(function(root){
'use strict';
const cards=[
 ['allures','learn','Allures','lofer abattre amure près travers largue portant vent','Lofer signifie rapprocher l’étrave de la direction d’où vient le vent ; abattre signifie l’en éloigner. Les angles réellement navigables dépendent du bateau et des conditions.','Que signifie lofer ?'],
 ['bases','learn','Bateau et accastillage','winch taquet bloqueur mât poulie gréement','Le winch démultiplie un effort sur un cordage. Identifier le matériel réel avec le chef de bord avant manipulation.','À quoi sert un winch ?'],
 ['reglages','learn','Réglages et penons','border choquer penon écoute hale-bas','Border reprend de l’écoute ; choquer en laisse filer. Les penons donnent des indices sur l’écoulement, à interpréter selon la voile et les conditions.','Quelle différence entre border et choquer ?'],
 ['vent','learn','Vent réel et apparent','vent réel apparent vitesse vecteur','Le vent apparent dépend du vent réel et du mouvement du bateau dans un même référentiel. Le simulateur illustre cette relation, sans mesurer le vent réel.','Pourquoi le vent apparent change-t-il ?'],
 ['cap','learn','Cap et compas','cap compas vrai magnétique déclinaison déviation','Cap vrai, magnétique et compas ne sont pas interchangeables. Les corrections doivent être connues et vérifiées avant utilisation réelle.','Quelle différence entre cap vrai et magnétique ?'],
 ['manoeuvres','learn','Manœuvres','virement empannage ris manœuvre','Un virement et un empannage changent d’amure par des passages différents par rapport au vent. La séquence réelle dépend du bateau et des consignes du chef de bord.','Quelle différence entre virement et empannage ?'],
 ['voilure','learn','Voilure','voiles génois foc grand voile spi ris reef','La réduction de voilure dépend notamment du gréement, des conditions et des limites du constructeur. Aucun seuil universel ne peut être donné.','À quoi sert une prise de ris ?'],
 ['mouillage','learn','Mouillage','ancre chaîne fond marée mouillage','Le choix du mouillage dépend du fond, de la profondeur, de la marée, des conditions et de l’équipement ; un seul ratio de chaîne ne garantit pas la tenue.','Quels paramètres influencent un mouillage ?'],
 ['port','learn','Port et amarrage','ponton défense pointe garde amarre','Les amarres ont des rôles différents selon leur orientation. L’exercice sert à les reconnaître, pas à prescrire une manœuvre de port.','Quelle différence entre une garde et une pointe ?'],
 ['noeuds','learn','Nœuds','noeud cordage chaise cabestan dormant courant','Courant et dormant désignent des parties du cordage. L’identification d’un nœud ne prouve pas sa résistance ni son adéquation à un usage réel.','Que sont le courant et le dormant ?'],
 ['meteo','learn','Météo marine','météo pression beaufort isobare front houle nuage bulletin rafale','Vérifier zone, date de validité et avertissements d’un bulletin. Une carte téléchargée n’est pas actualisée hors ligne. Les exemples de cours sont fictifs.','Que faut-il vérifier dans un bulletin marin ?'],
 ['permis','learn','Permis','ripam balisage permis règles carte priorité','Les règles et le balisage sont des sujets de formation. Vérifier les textes officiels applicables et le contexte réel ; une fiche ne remplace pas leur lecture.','Comment distinguer une marque latérale ?'],
 ['culture','learn','Culture marine','pavillon vocabulaire culture maritime','Le vocabulaire et les pavillons sont étudiés dans le module culture ; le sens réel dépend du système de signalisation applicable.','Où réviser le vocabulaire marin ?'],
 ['quiz','practice','Quiz','quiz erreur question révision','Les corrections du quiz permettent de repérer des notions à revoir ; le score n’est pas une certification.','Comment réviser après une erreur ?'],
 ['scenarios','practice','Situations','scénario situation exercice décision','Les scénarios sont des exercices fictifs ; les décisions réelles dépendent du chef de bord et des procédures applicables.','Comment exploiter un scénario pour réviser ?'],
 ['regate','practice','Régate','régate vmg polaire course simulateur','Les polaires du simulateur sont pédagogiques et ne représentent pas nécessairement les performances d’un bateau réel.','Que signifie VMG ?'],
 ['vr','practice','Virtual Regatta','virtual regatta routage simulation','Le jeu illustre des notions de performance et de routage, sans fournir de route réelle.','Que représente une polaire dans le jeu ?'],
 ['jeux','practice','Mini-jeux','jeu barre penon entraînement','Les mini-jeux aident à mémoriser des notions ; leurs résultats ne valident pas une capacité opérationnelle.','Quel jeu permet de réviser les penons ?'],
 ['ouvent','practice','Où est le vent ?','direction provenance vent amure','Un vent est nommé d’après sa provenance. L’exercice permet de reconnaître cette direction.','D’où vient un vent de nord ?'],
 ['escape','practice','Escape game','escape énigme jeu navigation','Les énigmes sont fictives et servent à réviser, pas à simuler une urgence réelle.','Quelles notions réviser dans les énigmes ?'],
 ['tempete','practice','Tempête','tempête gros temps simulation','Les choix du jeu n’établissent pas de seuil de sécurité ou de stratégie réelle de gros temps.','Quelles sont les limites du simulateur ?'],
 ['armateur','practice','Armateur','armateur gestion livraison jeu','Armateur est un jeu de gestion et de navigation virtuelle ; il ne valide pas les compétences professionnelles.','Quelle est la différence entre jeu et compétence ?'],
 ['abord','aboard','Instruments à bord','compas téléphone chrono checklist','Les capteurs du téléphone sont indicatifs et peuvent être perturbés. Ne pas les utiliser comme source primaire de navigation.','Quelles sont les limites du compas du téléphone ?'],
 ['securite','aboard','Sécurité','sécurité urgence détresse homme à la mer mayday incendie','En situation réelle, alerter immédiatement le chef de bord et les secours maritimes compétents si nécessaire. Le Coach ne coordonne pas les secours et ne remplace pas les procédures de bord.','Où réviser les consignes de sécurité ?'],
 ['fiche','aboard','Fiches à bord','fiche vhf secours consignes annonces','Les fiches sont des repères pédagogiques accessibles localement. Les consignes réelles sont celles du chef de bord et des autorités compétentes.','Où retrouver les annonces à bord ?'],
 ['photo','aboard','Analyse photo','photo image accastillage identification','Une identification par image peut être erronée. Ne pas en déduire qu’un équipement est sûr ou en bon état. L’envoi nécessite un consentement distinct.','Quelles sont les limites de l’analyse photo ?'],
 ['traversee','aboard','Mode Traversée','traversée carnet journal quart formation','Le carnet contient des observations déclarées et le programme est pédagogique. Ni ETA, ni routage, ni validation des quarts.','Comment organiser ma formation pendant une traversée ?'],
 ['bateau','profile','Profil bateau','profil modèle constructeur équipement','Le profil est déclaratif. Seul le type de bateau peut être partagé avec le Coach si l’utilisateur le choisit ; aucune limite constructeur n’est déduite.','Pourquoi renseigner mon type de bateau ?'],
 ['livret','profile','Livret','livret progression badge xp compétence','La consultation des cours, les XP et les activités cochées ne constituent pas une certification de maîtrise.','Comment interpréter ma progression ?']
].map(([id,group,title,keywords,text,suggestion])=>Object.freeze({id,group,title,keywords,text,suggestion,href:'#/'+group+'/'+id}));
const byId=Object.freeze(Object.fromEntries(cards.map(c=>[c.id,c])));
const levels=Object.freeze(['debutant','intermediaire','avance']);
const normalize=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const stop=new Set('que quel quelle quels quelles quoi comment pourquoi dans pour avec les des une est sont mon mes ton sur par pas ces aux suis peut dois faire cette ceci cela'.split(' '));
function find(q,module=null){
 const words=normalize(q).split(' ').filter(w=>w.length>=3&&!stop.has(w));
 const matches=cards.map(c=>({c,score:words.reduce((n,w)=>n+(normalize(c.title+' '+c.keywords).split(' ').some(x=>x===w||x.startsWith(w)||(x.length>=4&&w===x+'s'))?3:0)+(normalize(c.text).includes(w)?1:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3).map(x=>x.c);
 if(Object.hasOwn(byId,module)&&!matches.some(c=>c.id===module))matches.push(byId[module]);
 return matches;
}
const emergency=q=>/(?:homme a la mer|personne a la mer|tombe a la mer|tomb[eé]e? a l eau|mayday|incendie|voie d eau|coule|naufrage|detresse|urgence|inconscient|blessure grave)/.test(normalize(q))&&/(?:maintenant|en ce moment|a l aide|urgent|urgence|secours|nous|notre|mon bateau|je suis|vient de|que faire|quoi faire)/.test(normalize(q));
const urgentText='Si la situation est réelle ou immédiate, alertez le chef de bord et contactez les secours maritimes compétents sans attendre une réponse du Coach. En mer, la VHF canal 16 est un moyen de contact de détresse lorsque disponible. Suivez les procédures de bord et les instructions des secours. Le Coach ne peut ni évaluer la situation ni coordonner une intervention.';
const data=Object.freeze({cards:Object.freeze(cards),byId,levels,find,emergency,urgentText});
if(typeof module==='object'&&module.exports)module.exports=data;else root.CBCoachData=data;
})(globalThis);
