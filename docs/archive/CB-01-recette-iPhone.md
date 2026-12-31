# CB-01 — Recette physique iPhone (15 cas)
**Statut : À EXÉCUTER.** Utiliser exclusivement l'URL de Deploy Preview associée à la PR de CB-01, jamais le site stable pour modifier ses données. Le site V2 reste privé ; se connecter si Netlify demande l'authentification. En cas d'absence de preview, ne pas substituer la production.
## Fiche de recette
| Information | Valeur à renseigner |
|---|---|
| Modèle iPhone / iOS | |
| Date, heure / fuseau | |
| URL preview et commit | |
| Release cache affichée | |
| Safari / PWA écran d'accueil | |
| Espace libre / mode économie d'énergie | |
| Testeur | |
| Export JSON initial (nom du fichier, conservé en lieu sûr) | |
| Résultat global / anomalies | |
## Instructions
1. Ouvrir la preview dans Safari (HTTPS) ; exporter les éventuelles données. Créer une progression d'essai et préparer le cache.
2. Safari > Partager > Sur l'écran d'accueil. L'icône actuelle ouvre la V0.9 ; utiliser le lien Prototype V1.0 pour les démonstrations. Dans la PWA, préparer le cache et l'export séparément si le stockage Safari n'est pas partagé. Ne pas effacer de données personnelles pour tester.
3. Couper réseau mobile et Wi-Fi (mode avion puis vérifier Wi-Fi désactivé). Fermer complètement Safari et PWA ; relancer l'icône. Ne pas confondre absence de réseau avec cache incomplet.
4. Consigner chaque résultat PASS / FAIL / BLOQUÉ, capture ou description, version et conditions. Aucun test de rétention n'est validé avant la date réelle.
| ID | Action | Critère / preuve attendue | Résultat |
|---|---|---|---|
| OFF-01 | Installer depuis Safari, démarrer via icône | Icône et lancement autonome V0.9 ; lien prototype accessible | À FAIRE |
| OFF-02 | Préparer, vérifier, noter release/total ; tester réparation en ligne | Statut Cache vérifié ; aucune ressource manquante/corrompue | À FAIRE |
| OFF-03 | Couper mobile + Wi-Fi | Réseau hors ligne, cache prêt, IA et liens externes indisponibles | À FAIRE |
| OFF-04 | Fermer complètement et relancer | Accueil historique et lien /v1/ accessibles | À FAIRE |
| OFF-05 | Parcourir les 27 modules, mono/cata et météo prototype | Tous les contenus historiques accessibles ; météo reste démonstration et chapitres à rédiger | À FAIRE |
| OFF-06 | Quiz, permis, badge, fermer/relancer | Progression réelle historique conservée ; vérification export | À FAIRE |
| OFF-07 | Tester régate, VR, Armateur, Tempête, escape, autres jeux | Moteurs historiques accessibles sans réseau ; résultats repris | À FAIRE |
| OFF-08 | Prototype : rechercher nœud/noeud, ajouter favori | Résultat index démo et favori conservés après relance | À FAIRE |
| OFF-09 | Prototype : créer traversée, tâche, entrée de carnet | Données locales relues ; pas de routage ni de cursus complet | À FAIRE |
| OFF-10 | À bord : compas, chrono, écran éveillé et voix | Permission/absence capteur et voix locale correctement gérées ; pas d'usage navigation primaire | À FAIRE |
| OFF-11 | Redémarrer physiquement le téléphone hors ligne | Cache, progression et carnet disponibles, ou perte documentée | À FAIRE |
| OFF-12 | J+7 après préparation, sans réinstallation | Répéter OFF-03 à 06 ; noter éventuelle purge iOS | À FAIRE |
| OFF-13 | J+30 après préparation | Répéter OFF-03 à 06 ; aucune garantie de conservation permanente | À FAIRE |
| OFF-14 | Reconnexion + future mise à jour sur même origin, relancer l’app ou toucher « Mettre à jour » | Nouveau cache vérifié, progression préservée, IA uniquement en ligne ; photo en attente exige clic | À FAIRE |
| OFF-15 | Exporter JSON puis importer dans environnement de test, invalide puis valide | Aperçu/confirmation, rejet invalide, rollback exportable, données tierces intactes | À FAIRE |
## Critère de sortie
Aucune perte de données ou régression critique ; toute indisponibilité documentée et corrigée. Les 15 cas, dont J+7/J+30, restent des tests physiques et non des résultats Chromium. Les évolutions de contenu V1.0 seront réceptionnées dans leurs lots dédiés. Ne pas fusionner automatiquement.
