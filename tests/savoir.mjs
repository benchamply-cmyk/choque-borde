// Fiches de savoir voile : structure, preuves, recherche et taille des extraits remis à l'IA.
import assert from 'node:assert/strict';
import K from '../app/modules/savoir-data.js';
import {service} from '../netlify/lib/hadock-service.mjs';
assert.equal(K.cards.length,75);assert.equal(new Set(K.cards.map(c=>c.id)).size,75);
for(const c of K.cards){
 assert(Object.hasOwn(K.themes,c.theme),c.id);assert(c.title&&c.keywords&&c.verifie.length+c.general.length>1,c.id);
 // Un point « vérifié » sans source, ou une source qui ne prouve rien, serait trompeur.
 assert.equal(c.verifie.length>0,c.sources.length>0,c.id+' : sources et points vérifiés vont ensemble');
 for(const s of c.sources)assert(s.label&&/^https:\/\//.test(s.url),c.id);
 assert(K.excerpt(c).length<2200,c.id+' : extrait trop long');
}
for(const t of Object.keys(K.themes))assert(K.cards.some(c=>c.theme===t),t);
for(const [q,id] of [
 ['mon moteur chauffe et il n’y a plus d’eau à l’échappement','surchauffe'],['quand prendre un ris sur un catamaran ?','ris'],['quand prendre un ris sur un catamaran ?','catamaran'],
 ['combien de chaîne pour mouiller par 8 mètres ?','mouillage'],['quel gilet pour naviguer à 10 milles','materiel-240'],['des orques tapent dans le safran','orques'],
 ['batterie à 12,1 V au repos','batteries-plomb'],['qui est prioritaire entre deux voiliers ?','priorite-voile'],['je croise un cargo dans le rail','chenal-dst'],
 ['odeur de gaz dans la cale','gaz'],['mal de tête le matin avec le chauffage','monoxyde'],['fumée noire à l’échappement','fumees'],['bms force 7','bulletin'],
 ['règle des douzièmes','maree'],['le moteur ne démarre pas','diesel-demarre'],['ancre qui chasse la nuit','derape'],['toilettes en mer','rejets'],['équipier malade, joindre un médecin','medical'],['MOB','homme-mer'],['NŒUD de chaise','noeuds']
])assert(K.find(q,{limit:3}).some(c=>c.id===id),q+' → '+K.find(q).map(c=>c.id));
for(const q of ['','recette de pizza','qui a gagné le match hier','zzzz','__proto__'])assert.equal(K.find(q).length,0,q);
// Une relance courte retrouve le sujet grâce à la question précédente, sans jamais passer devant la question.
assert.equal(K.find('et sur un catamaran ?',{support:'quand prendre un ris'})[0].id,'catamaran');
const refs=service.reference('quand prendre un ris','');assert.equal(refs[0].id,'ris');assert.match(refs[0].extrait,/^# Prendre un ris[\s\S]*\[usage général\]/);assert(refs.length<=4);
console.log('Savoir voile : 75 fiches, sources, recherche et extraits OK.');
