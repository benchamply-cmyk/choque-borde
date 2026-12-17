# LOT 04 — Mode Traversée et profil bateau
Base : feat/v1-nautical-weather / a4a0636fc0babc47efbbd690de23976807580fcd (PR #15). Branche feat/v1-passage-boat ; PR dépendante, sans fusion.
## Livraison
Deux modules réels supplémentaires : #/aboard/traversee et #/profile/bateau, intégrés à la racine, recherche/favoris et anciens liens #traversee/#bateau. 30 modules au total dont les 27 historiques. Aucun moteur historique supprimé.
### CB-08 — Mode Traversée
- Créer, éditer, sélectionner plusieurs traversées (40 maximum), clôturer en lecture seule et rouvrir explicitement. Nom, départ/destination facultatifs, date prévue, durée 1–365 jours, 5–120 minutes de formation par jour, niveau et objectifs. Aucun GPS, ETA, routage ou suivi de distance.
- Programme pédagogique déterministe : une activité par objectif et jour, rotation selon niveau, minutes réparties entre objectifs, liens vers vrais modules y compris météo. Identifiant jour/objectif/index de leçon stable ; les cases précédemment cochées restent stockées si la durée est raccourcie ou si le programme change. Le bilan ne compte que les activités du programme courant. Consultation et auto-déclaration ne certifient pas de compétence.
- Carnet CRUD : date/heure et fuseau déclarés, coordonnées décimales manuelles facultatives (paire valide), pression, cap, vent, mer, météo, voiles, manœuvre et notes. Une photo facultative par entrée : JPEG/PNG/WebP ≤12 Mo en entrée, réduction locale JPEG à 640 px maximum, ≤160 000 caractères data URL (environ 120 ko décodés). Les métadonnées de l'image ne sont pas conservées volontairement par la réencodage canvas. Les photos ne sont ni envoyées ni analysées. Maximum 400 entrées et 400 quarts par traversée, budget global 2 000 000 caractères JSON, volontairement prudent pour localStorage. La capacité effective dépend du navigateur et des autres données ; erreur explicite sans effacer l'ancien carnet.
- Quarts : mémo manuel d'équipier, début/fin, même fuseau déclaré et notes ; validation de l'ordre des heures. Aucun calcul de repos, de chevauchement, de sécurité ou de conformité. Le chef de bord décide de l'organisation réelle. Carnet personnel non réglementaire.
- Bilan : activités cochées par objectif, observations et quarts, distinct du temps de navigation.
- Export JSON individuel versionné (format choque-borde-passage, schema 1) réimportable en ajout uniquement avec confirmation et rejet d'un ID déjà présent. Export CSV des observations en UTF-8 BOM, séparateur point-virgule, guillemets échappés, champs texte neutralisés contre l'interprétation de formules ; coordonnées numériques conservées. Les images restent dans JSON, CSV indique leur présence. Les quarts/programmes figurent dans JSON, pas dans le CSV carnet.
- Widget accueil (CB-03.03) : uniquement pour la traversée sélectionnée active, jour calendaire prévu et progression pédagogique, aucun ETA. Sélectionner la traversée voulue dans À bord.
### CB-09 — Profil bateau
Profil local unique : nom, modèle, année, longueur, largeur, tirant d'eau, déplacement, gréement, voiles et ris, moteurs, mouillage, équipements, manuel. Tous les champs facultatifs ; valeurs déclarées, pas de limites constructeur inventées. Le type mono/cata reste dans voile-type (source historique commune), réutilise setT et les redraw existants. Un changement par les Réglages est lu au retour dans le profil. Associer une copie explicite du profil à une traversée, conservée avec son historique. Le futur Coach ne reçoit par défaut que le type via CBVoyage.context() ; pas d'envoi automatique du profil ou des notes, aucune modification API dans ce lot.
## Données et compatibilité
app/modules/voyage-data.js : validation stricte du schéma 1, calcul calendrier sans DST, programme, export CSV. app/modules/voyage.js : contrôleurs UI, écritures CBStorage, validation et rendu échappé. Clé voile-voyages = {schema, profile, passages, selected}. Le miroir IndexedDB et la sauvegarde globale CB-01 incluent cette clé ; validateur chargé également sur /v1/ pour la restauration globale. Le prototype historique conserve sa propre clé cb-prototype-v1 ; pas de conversion automatique des données fictives/anciennes vers le nouveau carnet. Exporter et conserver les sauvegardes. Une erreur de stockage ne remplace pas l'état en mémoire ; un conflit avec un autre onglet exige rechargement. Pas de synchronisation multi-appareils, pas de garantie de rétention iOS. L'édition d'un formulaire non enregistré n'est pas persistée.
## Recette
npm run offline:manifest
npm test
npm run test:offline
npm run test:shell
npm run test:weather
npm run test:passage
npm run test:apercu
npm run test:e2e
17 contrôles propres au lot : profil/type historique, création et programme, édition de durée, carnet et photo, quarts, exports, validation sauvegarde, erreur quota, clôture, relance offline et CRUD, réimport/doublon, responsive 320/390/768/1440, absence d'erreur JS.
Recette physique à ajouter en fin de développement : tester dans Safari/PWA sur iPhone, notamment sélection de photo native (formats HEIC non pris en charge dans ce lot), export/import Fichiers, mode avion, relance, rétention J+7/J+30, validation des données après changement de type et durée. Tester les exports avant toute suppression de données. Validation nautique toujours requise ; programme pédagogique, pas de consigne opérationnelle.
