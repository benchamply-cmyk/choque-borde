# REL-01 / REL-02 — V1.0 RC1, audit et dossier de sortie
Date : 17/12/2026. Base du LOT 06 : feat/v1-contextual-coach / b135e6fc8e6190f3092de5f4c38760d9702654a3 (PR #17). Branche feat/v1-release-candidate. Aucun merge ; main et NEW-APP restent protégées par la consigne de non-modification.

## Référentiel
Backlog validé : docs/CHOQUE-BORDE-V1-backlog.md (version Library du 17/12/2026 consultée). Les docs CB-01 à CB-11 détaillent les lots historiques. Les nouvelles vues Traversée et Bateau sont les IDs traversee et bateau ; /v1/ reste une démonstration distincte.

## Audit / décisions RC
| Priorité | Constat | Traitement / contrôle |
|---|---|---|
| P0 données | La V0.9 réelle est l'ancienne app, non uniquement des fixtures | Extraction du commit 16488fd dans un dossier de test ; parcours, changement de worker sur même origine, sauvegarde initiale et round-trip, 30 routes et relance hors ligne dans test:release |
| P0 données | Après perte des clés localStorage, une relance avec écritures par défaut pouvait effacer le miroir conservé par le hold volatile | Marqueur recovery-pending durable, effacé dans la transaction de restauration, test de relance répétée |
| P0 recette | Les tests historiques E2E dépendaient de npx/http-server et d'un délai fixe | Serveur Node intégré, port éphémère, attente effective d'écoute ; aucun téléchargement serveur de test |
| P0 recette | Preview et endpoints IA ne doivent pas déclencher des appels payants | Blocage des fonctions generatives avant quota/modèle sur contexte non publié, sauf activation explicite de CB_PREVIEW_AI_ENABLED ; urgence fixe sans modèle ; tests injectés |
| P1 confidentialité | Un objet erreur fournisseur pourrait contenir des données de demande ; analyse photo parsait le corps entier | Journal réduit au type d'erreur ; lecture bornée ; comptabilisation du résultat reçu avant décodage JSON |
| P1 cohérence | Footer 0.9, package 0.9.0, lock 0.7.0 ; README obsolète | Unification 1.0.0-rc.1, date, navigation Réglages, documentation et manifeste déterministe |
| P1 UX | Modules historiques et shell coexistent | 30 sections réelles, anciennes routes et secours ?ui=legacy, 4 largeurs/3 thèmes testés par suites antérieures et relancées |
| P1 stockage | IndexedDB demeure un miroir, pas la source canonique ; restauration simultanée multi-onglets non atomique | Limite conservée, fermeture des autres onglets ; export systématique ; pas de refonte destructrice en RC |
| P1 sécurité/coût | Quotas historiques non atomiques, prix et limites configurés non validés en production ; règles/origine pas une authentification | Conserver protection Netlify privée, aucun appel payant, revue des plafonds/conditions fournisseur et durcissement avant public ; pas de garantie de plafond applicatif absolu |
| P1 sécurité nautique | Cours, instruments, météo et IA sont pédagogiques ; contenu nautique spécialisé non revu par expert indépendant | Revue humaine qualifiée à faire avant validation ; pas de routage, prévision, ETA ou autorité opérationnelle |
| P2 produit | Composants CB-04.03 spécialisés, debrief CB-06.03 exhaustif, bibliothèque CB-07 détaillée et accessibilité WCAG complète non achevés ; logo/palette de l'atelier non arbitrés | Dette identifiée, périmètre stable ; ne pas faire passer le prototype pour la RC, ne pas introduire de refonte en recette |

## Inventaire de non-régression
| Groupe | Modules V0.9 à conserver | Nouveaux |
|---|---|---|
| Cours | allures, bases, reglages, vent, cap, manoeuvres, voilure, mouillage, port, noeuds, permis, culture | meteo |
| Pratique | jeux, scenarios, quiz, regate, vr, armateur, tempete, ouvent, escape | — |
| À bord | securite, abord, photo, assistant, fiche | traversee |
| Livret | livret | bateau |

## Release gate — recette
Les résultats d'exécution sont consignés dans la PR (ne pas assimiler PASS Chromium à PASS iPhone). Ne pas fusionner si perte de données, cache bloqué, régression moteur, interface inutilisable, envoi non consenti ou anomalie nautique critique. Les tests de migration sont synthétiques sur le vrai code historique, sans données personnelles. Le vrai passage depuis une autre origine nécessite un export/import explicitement réalisé ; la V0.9 d'origine n'a pas d'interface export intégrée. Ne jamais effacer son stockage pour effectuer cette recette.

### Critères avant GO MERGE
- Automatique : toutes les suites, inventaire et manifeste ; preview du commit exact, privée.
- Physique : docs/REL-recette-iPhone.md ; noter chacun des 15 résultats, y compris J+7/J+30, sans simuler ces délais.
- Métier : relecteur nautique, tests mono/cata et sécurité, vérification des supports météo et illustrations.
- IA : le corpus C01–C14 est prêt mais non réalisé sur modèle réel ; autorisation distincte, contrôle quotas/config effectifs et résultats avant ouverture ; pas d'activation automatique.
- Arbitrages : logo/palette finale et écarts CB-04/06/07 explicitement acceptés ou planifiés ; contrôle accessibilité complet.
- Validation utilisateur puis, si autorisée dans une autre action, fusion séquentielle des PR dans l'ordre des dépendances. Une éventuelle PR de preview vers NEW-APP est exclusivement pour la recette, jamais à fusionner en parallèle.

## Références de retour Git
| Référence | SHA |
|---|---|
| V0.9 stable main | 16488fd74aae7111c996b08daafe4791feb995b5 |
| Prototype initial | 13dcfa4275c69143ac6115235453c6d68bb854b2 |
| Après LOT 01 | b044fef194f9a9b6e93a7c8e98de5c718ac5e063 |
| Après LOT 02 / NEW-APP | 2cbd7794ada545839f15b9900a6be33f59f00cf9 |
| LOT 03 / #15 | a4a0636fc0babc47efbbd690de23976807580fcd |
| LOT 04 / #16 | bf42444ab0ffdaf2bd24f31825de4afb76b3cd32 |
| LOT 05 / #17 | b135e6fc8e6190f3092de5f4c38760d9702654a3 |

Rollback avant fusion : isoler la RC, retourner à l'URL stable ou au prototype intégré existant selon le besoin. Après future fusion autorisée : créer une branche de revert depuis le nouveau HEAD, identifier précisément les commits (pour un merge, vérifier le parent principal), tester, soumettre en PR. Ne pas reset/force-push, ni publier main. L'ancien service worker V0.9 cache certains assets réseau et supprime les autres caches à l'activation : ne pas tester un retour arrière sur un profil contenant des données personnelles. Ne pas promettre la compatibilité des nouvelles données avec l'ancien code. Conserver les exports JSON de la RC (données sensibles) et la référence exacte du cache vérifié.

## Exécution automatisée — 17/12/2026
Mac / Node 22.23.3 / Chromium Playwright. Manifeste 840804df516153bf33867554 : 35 assets + manifeste généré (36 ressources), 1 191 061 octets d'assets. Toutes les neuf suites terminées exit 0 : statique 99, E2E 152, aperçu 13, offline 13, shell 16, météo 13, traversée 17, coach 18, release 11 ; total 352 contrôles. Premier E2E échoué au démarrage (serveur npx indisponible avant délai fixe) ; remplacé par serveur Node et port dynamique, relance réussie. Premier test release a ouvert le nouvel onglet avant activation du worker ; fermeture complète et délai de 2 s en test, relance réussie. Aucun appel Anthropic réel. Aucune recette physique ou expertise humaine revendiquée.
