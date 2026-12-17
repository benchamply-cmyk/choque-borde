# LOT 02 — AppShell V1 / CB-02 à CB-06
Base : feat/v1-offline-reliability / 79ea3b41. PR dépendante de #13, sans fusion.
## Architecture
La racine app/index.html affiche maintenant l'AppShell (core/shell.js + shell.css) avec cinq onglets. Les 27 sections historiques demeurent dans le DOM : les vues sont masquées sans recréer les instances des moteurs, la navigation utilise les mêmes IDs et la même progression. Pas de troisième prototype, pas de nouveau framework. Le fichier /v1/ demeure un prototype illustratif distinct.
Routes : #/home ; #/learn ; #/practice ; #/aboard ; #/profile ; #/search ; #/profile/favorites ; #/profile/settings ; #/profile/offline ; #/<groupe>/<id>. Les 27 anciens #id fonctionnent ; les paramètres historiques de défi sont traités par les moteurs existants. Retour/avance navigateur, route inconnue et focus au changement de vue. ?ui=legacy offre une présentation historique de secours. Les tests E2E historiques s'exécutent volontairement dans cette présentation ; tests/shell.mjs contrôle l'interface par défaut.
## État par story
| Story | Livraison et limites |
|---|---|
| CB-02.01–03 | Barre basse mobile, sidebar bureau, header, routes et anciens liens ; 27 vues réelles, 4 largeurs testées. |
| CB-02.04 | Instances conservées ; pause de régate/Armateur, Tempête et barre aux penons lors de la sortie ; animation/horloge escape arrêtées (chrono historique en temps réel, reprend l'affichage à l'entrée). Pas de réécriture complète du cycle de vie de tous les moteurs. |
| CB-02.05 | Recherche et sécurité accessibles globalement ; instruments à bord conservés. |
| CB-03.01–02 | Accueil avec progression réelle, reprise, défi du jour, favoris et raccourcis ; consultation distincte de maîtrise/XP. Dernier module et favoris stockés dans voile-ui. |
| CB-03.03 | Indicateur réel de cache ; bloc traversée à intégrer au LOT 04. |
| CB-04.01–02 | Tokens, cartes, boutons, barre de progression, en-têtes, focus visible ; styles des moteurs historiques maintenus. |
| CB-04.03 | Réutilisation des diagrammes et instruments historiques ; composants spécialisés partagés restent à factoriser. |
| CB-04.04 | Préférence système/clair/sombre/cockpit persistante, mouvement réduit. Audit WCAG exhaustif et recette iPhone à faire. |
| CB-05.01–03 | Index des titres, texte des sections initialisées et synonymes ; classement local, filtre catégorie/favoris ; favoris persistants. Les banques de questions non affichées ne sont pas intégralement indexées. |
| CB-06.01–02 | Catalogue pratique en catégories, objectif/niveau/activité liée sur les 27 modules ; Armateur séparé comme jeu de gestion. |
| CB-06.03 | Débriefing partagé : résultat détaillé quiz (score/erreurs/explication), journal des gains d'XP associés aux autres jeux et renvoi au cours. Débriefing structuré exhaustif par moteur à compléter ; les corrections originales restent présentes. |
## Stockage
voile-ui : thème, dernier module, favoris. voile-activity : maximum 80 résultats/événements ; intégrés à l'export et au miroir CB-01. Aucun transfert automatique entre origines Netlify. Les données existantes restent intactes.
## Tests
npm run offline:manifest
npm test
npm run test:offline
npm run test:shell
npm run test:e2e
npm run test:apercu
Test physique iPhone requis ; pas de validation de la sécurité nautique ni des capteurs via Chromium. La recette CB-01 et la fusion de #13 restent des prérequis. Les branches et PR suivantes doivent dépendre de ce lot et non être fusionnées avant autorisation.
