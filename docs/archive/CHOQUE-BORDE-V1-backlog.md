# CHOQUE&BORDE — Backlog technique V1.0

Date : 17 décembre 2026 · Référence : main V0.9 (audit précédent) · Cadrage VALIDÉ, implémentation NON AUTORISÉE.

## Contraintes
PWA HTML/CSS/JS conservée ; Ocean Academy × Sailing Performance (70/30) ; cinq onglets ; 27 modules conservés ; local-first ; météo pédagogique sans routage ; coach contextuel ; branches/PR indépendantes ; aucun changement externe. Profil bateau inclus dans les onze évolutions validées par confirmation complémentaire. Les détails d'implémentation, estimations et noms de branches ci-dessous restent proposés. Le prototype n'est pas le code de production.

## Backlog exécutable
Priorités P0 bloquant, P1 cœur, P2 extension. Chaque ligne est une story testable. Dépendances indiquées par identifiant. Les estimations sont celles du cadrage et non des mesures.

| ID | Priorité | Story / réalisation technique | Critères d'acceptation / test | Dépendances |
|---|---|---|---|---|
| CB-01.01 | P0 | Inventorier assets, scripts, données, polices et requêtes réseau ; générer manifeste local versionné | Tout asset essentiel référencé ; test statique échoue si fichier absent | — |
| CB-01.02 | P0 | Héberger localement Barlow et Barlow Condensed sous licence vérifiée ; supprimer dépendances réseau essentielles | Chargement des polices en mode avion ; licences documentées | CB-01.01 |
| CB-01.03 | P0 | Service worker : précache complet, caches versionnés, activation cohérente, ne supprimer que caches propres à CB ; exclusion API | Installation atomique ; échec téléchargement conserve ancienne version ; offline relance ; HTTP erreur non mise en cache | CB-01.01 |
| CB-01.04 | P0 | Créer couche stockage versionnée ; inventorier clés V0.9 ; migrer vers IndexedDB sans écraser historique | Fixture V0.9 migrée ; migration idempotente ; sauvegarde préalable ; rollback testé | — |
| CB-01.05 | P0 | Écran préparation hors ligne : vérifier présence et intégrité des assets, distinguer connecté et prêt offline | Asset manquant affiché ; aucune fausse confirmation ; API signalées indisponibles | CB-01.03 |
| CB-01.06 | P0 | Export/import JSON versionné avec validation du schéma, aperçu et confirmation de remplacement | Round-trip sans perte ; fichier invalide rejeté ; données existantes conservées si échec | CB-01.04 |
| CB-01.07 | P0 | Recette iPhone Safari et PWA installée ; permissions compas, voix locale, réveil écran ; J+7/J+30 | Rapport appareil/iOS/date ; 15 cas OFF exécutés ou échec documenté ; aucune promesse de stockage permanent | CB-01.02–06 |
| CB-02.01 | P1 | Créer AppShell avec header, barre basse et sidebar desktop ; safe areas | 5 onglets, focus visible, pas de débordement à 320/390/768/1440 px | CB-04.01 |
| CB-02.02 | P1 | Routeur hash, vue active unique, historique, lien retour, focus et titre de page | Navigation sans rechargement ; retour navigateur ; route inconnue gérée | CB-02.01 |
| CB-02.03 | P1 | Adapter anciens #id vers nouvelles routes ; conserver liens partagés de régate | 27 routes historiques testées ; paramètres de défi préservés | CB-02.02 |
| CB-02.04 | P1 | Cycle de vie des modules : init/mount/unmount ; préserver état ; arrêter timers et listeners | Pas d'écouteurs dupliqués ; reprise d'exercice ; tests par module | CB-02.02 |
| CB-02.05 | P1 | Raccourcis globaux recherche et sécurité ; accès cockpit | Accès depuis toutes vues principales, hors ligne ; retour à l'écran précédent | CB-02.02 |
| CB-03.01 | P1 | Calcul progression à partir des activités réelles ; dernier cours ; état nouvel utilisateur | Aucune donnée fictive ; 0 % initial ; reprise persistante ; distinguer vu/réussi | CB-01.04 |
| CB-03.02 | P1 | Accueil reprise prioritaire, défi du jour, raccourcis et favoris | CTA unique principal ; défi existant conservé ; état vide testé | CB-03.01, CB-04.02 |
| CB-03.03 | P1 | Bloc traversée conditionnel et indicateur disponibilité locale | Masqué sans voyage ; affichage durée prévue sans ETA ; statut cache réel | CB-01.05, CB-08.01 |
| CB-04.01 | P1 | Extraire tokens sémantiques couleur, typo, espacement, radius et thèmes | Valeurs du cadrage ; contrastes AA contrôlés ; pas de rouge/vert seul | — |
| CB-04.02 | P1 | Composants boutons, cards, badges, barres de progression, en-têtes, formulaires, notices | États normal/hover/focus/disabled/loading/error ; cibles 44 px | CB-04.01 |
| CB-04.03 | P1 | Composants diagrammes, instruments, quiz, étapes, panneaux coach | Interface documentée ; réutilisation dans au moins deux modules pertinents | CB-04.02 |
| CB-04.04 | P1 | Thèmes clair/sombre/cockpit ; mouvement réduit ; préférences persistées | Contrastes mesurés ; mode cockpit 56 px ; pas de clignotement au lancement | CB-04.01, CB-01.04 |
| CB-05.01 | P1 | Index local des titres, textes, synonymes, catégories et identifiants stables | Recherche noeud/nœud, accents, plusieurs mots, état vide | CB-02.03 |
| CB-05.02 | P1 | Interface recherche globale, classement et filtres | Résultats <300 ms sur appareil de référence à mesurer ; aucune requête réseau | CB-05.01 |
| CB-05.03 | P1 | Favoris et accès accueil/livret ; migration de routes | Ajout/retrait persistant, résultat ouvre bonne fiche après mise à jour | CB-01.04, CB-05.01 |
| CB-06.01 | P1 | Catalogue pratique par simulateurs, situations, mini-jeux, gestion, quiz | Tous jeux existants accessibles ; catégories cohérentes | CB-02.03 |
| CB-06.02 | P1 | Métadonnées pédagogiques et liens cours ↔ exercices | Chaque jeu pédagogique a objectif et niveau ; armateur distingué des compétences nautiques | CB-06.01 |
| CB-06.03 | P1 | Débriefing commun : score, erreurs, explication, prochaine activité | Résultat conservé ; XP distinct de maîtrise réelle | CB-04.03, CB-06.02 |
| CB-07.01 | P2 | Créer charte SVG : vues, conventions vent/angles, couleurs, accessibilité | Validation visuelle mono/cata et thèmes ; textes alternatifs | CB-04.01 |
| CB-07.02 | P2 | Produire bateaux, accastillage, voiles, allures et penons modulaires | SVG originaux ; éléments animables ; précision validée par référent nautique | CB-07.01 |
| CB-07.03 | P2 | Produire manœuvres, port, mouillage, nœuds, navigation, sécurité | Séquences vérifiées ; aucun dessin dangereux ou ambigu ; offline | CB-07.01 |
| CB-07.04 | P2 | Intégrer assets dans modules ; tests de rendu et mouvement réduit | Aucun ancien contenu perdu ; pas de débordement ; cache à jour | CB-07.02–03 |
| CB-08.01 | P2 | Entité Passage, création/édition/clôture, dates et objectifs ; liaison bateau facultative | Validation champs ; historique conservé ; aucune ETA implicite | CB-01.04 |
| CB-08.02 | P2 | Programme journalier local déterministe selon niveau, durée et objectifs | Reprise après interruption ; tâches cochées persistantes ; changement durée géré | CB-08.01 |
| CB-08.03 | P2 | Carnet : entrées datées, position manuelle, météo, manœuvres, notes, photos locales facultatives | CRUD local ; validation date ; quota et erreur stockage gérés | CB-08.01 |
| CB-08.04 | P2 | Quarts indicatifs, observations et bilan de compétences | Aucun calcul opérationnel de sécurité ; temps/activité distincts | CB-08.02–03 |
| CB-08.05 | P2 | Export JSON/CSV et archivage de traversée | Accents préservés ; cellules CSV neutralisées contre injection de formule ; export réimportable pour JSON | CB-08.03, CB-01.06 |
| CB-09.01 | P2 | Profil bateau local : type, modèle, dimensions, gréement, voiles, moteur, mouillage, équipement | Mono/cata ; champs facultatifs explicites ; aucun seuil constructeur inventé | CB-01.04 |
| CB-09.02 | P2 | Migrer sélecteur mono/cata et adapter modules via contexte commun | Valeur historique conservée ; modifications reflétées sans perte de progression | CB-09.01 |
| CB-09.03 | P2 | Lier profil à traversée et coach ; minimisation des données | Aucun envoi automatique de profil complet ; paramètres déclaratifs identifiés | CB-09.01, CB-08.01 |
| CB-10.01 | P2 | Rédiger 8 chapitres météo avec références, dates et revue experte | Programme complet, sources et exemples datés, quiz corrigés | — |
| CB-10.02 | P2 | Illustrations météo : nuages, fronts, isobares, houle | SVG et supports locaux autorisés ; conventions scientifiques contrôlées | CB-07.01, CB-10.01 |
| CB-10.03 | P2 | Simulateurs pression/fronts, vent apparent, houle ; exemples fictifs clairement signalés | Contrôles accessibles ; explications cohérentes ; aucune prévision temps réel | CB-10.02, CB-04.03 |
| CB-10.04 | P2 | Intégration catalogue, recherche, favoris, parcours traversée | Tous chapitres offline ; activités enregistrées et retrouvables | CB-10.01–03, CB-05.01 |
| CB-11.01 | P2 | Renommer assistant en Coach nautique IA et créer panneau contextuel | Contexte visible ; accès depuis cours ; distinction assistant/skipper | CB-04.03 |
| CB-11.02 | P2 | Adapter /api/assistant avec identifiant module, niveau, extraits pédagogiques approuvés et type bateau | Validation serveur et limites de taille ; clés côté serveur ; aucune donnée superflue | CB-11.01 |
| CB-11.03 | P2 | Recherche documentaire locale et suggestions de questions ; mode déconnecté | Sans réseau aucune génération ; liens locaux utilisables ; réponses identifiées | CB-05.01, CB-11.01 |
| CB-11.04 | P2 | Gestion consentement photo et contexte, file locale sans envoi automatique, quotas et erreurs | Pas d'envoi différé sans action ; quotas testés ; messages lisibles | CB-11.02 |
| CB-11.05 | P2 | Évaluation qualité et sécurité du coach : corpus de questions, incertitude, références, refus d'autorité opérationnelle | Cas d'urgence et erreurs techniques revus ; aucun conseil présenté comme certitude sans source | CB-11.02–04 |
| REL-01 | P0 | Recette globale, migration réelle simulée, inventaire de non-régression des 27 modules | npm test, test:e2e, test:apercu et recette iPhone réussis ou blocages documentés | Tous lots |
| REL-02 | P0 | README, documentation visuelle, notes de version, cache, procédure rollback | Version cohérente ; PR draft, preview et validation avant merge | REL-01 |

## Lots et estimations (jours-personne)
| Version proposée | Branche indicative | Périmètre | Charge |
|---|---|---|---|
| V0.9.1 | feat/v0.9.1-offline-reliability | CB-01 | 2–4 j |
| V0.10 | feat/v0.10-app-shell-design (à subdiviser par CB-02 à CB-06) | CB-02–06, hors intégration traversée | 10–17 j |
| V0.11 | feat/v0.11-nautical-weather | CB-07, CB-10 | 8–15 j |
| V0.12 | feat/v0.12-passage-boat | CB-08, CB-09, CB-03.03 | 6–10 j |
| V0.13 | feat/v0.13-contextual-coach | CB-11 | 2–4 j |
| V1.0 | release/v1.0 | REL-01–02 | 3–5 j |
| Total | | | 31–55 j |

Estimations reprises du cadrage ; excluent expertise nautique externe, hébergement, consommation IA et délai calendaire J+30. Découper chaque lot en PR indépendantes. Les dépendances circulaires apparentes sont évitées en intégrant les widgets Traversée de l'accueil à V0.12.

## Contrat de non-régression : 27 modules V0.9
- Cours : allures, bases, reglages, vent, cap, manoeuvres, voilure, mouillage, port, noeuds, permis, culture.
- Pratique : jeux, scenarios, quiz, regate, vr, armateur, tempete, ouvent, escape.
- À bord : securite, abord, photo, assistant, fiche.
- Livret : livret.
- Nouveau module : meteo ; nouvelles vues : trip, boat, search, favorites, offline.

## Recette physique OFF (non exécutée)
| ID | Test | Attendu |
|---|---|---|
| OFF-01 | Installer via Safari | Icône et lancement autonome |
| OFF-02 | Préparer assets | Manifest complet et statut exact |
| OFF-03 | Mode avion, Wi-Fi coupé | Absence de dépendance essentielle réseau |
| OFF-04 | Fermer / relancer | Accueil disponible |
| OFF-05 | Ouvrir 27 modules et météo | Contenus locaux disponibles |
| OFF-06 | Quiz, progression | Sauvegarde et reprise |
| OFF-07 | Jeux | Simulations locales utilisables |
| OFF-08 | Recherche, favoris | Recherche et persistance |
| OFF-09 | Traversée | Entrées créées et relues |
| OFF-10 | Compas et voix | Disponibilité signalée et permissions gérées |
| OFF-11 | Redémarrage iPhone | Données relues ou incident documenté |
| OFF-12 | J+7 | Contrôle conservation |
| OFF-13 | J+30 | Contrôle conservation |
| OFF-14 | Reconnexion / mise à jour | Migration et cache cohérents |
| OFF-15 | Export / restauration | Round-trip complet sans perte |

## Definition of Done
Spécification validée ; branche dédiée ; tests statiques et E2E ; aperçu mobile ; recette offline ; accessibilité ; migrations et rollback ; revue des contenus nautiques ; documentation ; PR draft et preview Netlify ; validation explicite avant fusion. Les tests physiques restent à faire et ne peuvent être remplacés par une émulation Chromium.

## Sources de référence
- https://github.com/benchamply-cmyk/choque-borde (audit précédent, main V0.9)
- https://github.com/benchamply-cmyk/choque-borde/blob/main/docs/visuel.md
- https://github.com/benchamply-cmyk/choque-borde/blob/main/app/index.html
- https://github.com/benchamply-cmyk/choque-borde/blob/main/app/sw.js
- Cadrage fonctionnel et visuel V1.0 validé dans la conversation du 17 décembre 2026.

Aucune ressource externe modifiée. Aucune branche, PR ou tâche distante créée.

## Mise à disposition sur NEW-APP
Le 17 décembre 2026, le push du prototype sur NEW-APP est autorisé. Le cadrage reste distinct de l’implémentation des lots. Ne pas fusionner main sans validation.
