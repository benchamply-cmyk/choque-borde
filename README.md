# Choque&Borde — V2.1 — Recette visuelle

Application PWA de formation d'équipier voile (mono/cata). **Version privée de formation : V2.1 en recette, non validée pour la navigation réelle.** Le prototype graphique /v1/ n'est pas l'application réelle.

- V0.9 stable : https://choque-borde.netlify.app/ ; branche main, commit 16488fd74aae7111c996b08daafe4791feb995b5.
- V1.0 consolidée : https://choquebordev2.netlify.app/ ; NEW-APP, commit 6af36eadb436d1fb5af20adc0bdecd483a5fbd66.
- V1.0.1 : feat/v1.0.1-reliability, PR draft vers NEW-APP. Voir [audit et recette](docs/V1.0.1-reliability.md).
- V1.1 : feat/v1.1-academy, dépend de la PR #20 (V1.0.1). [Academy : fonctionnement et recette](docs/V1.1-academy.md).
- V1.2 : feat/v1.2-ocean-explorer, cumul des PR #20 et #21. [Ocean Explorer : fonctionnement et recette](docs/V1.2-ocean-explorer.md).
- V1.3 : feat/v1.3-sailing-performance, cumul des PR #20 à #22. [Sailing Performance : fonctionnement et recette](docs/V1.3-sailing-performance.md).
- V2.0 : Boat Master, AI Coach et Ocean Life, voir [recette et périmètre](docs/V2.0-consolidation.md).
- 30 modules réels + espaces Academy et Performance : 27 historiques + météo, traversée, profil bateau. 5 onglets, recherche locale, favoris, préférences, Coach documentaire et IA facultative.
- Code : app/ (HTML/CSS/JS), netlify/functions/ (analyse photo, Coach et compteurs IA). Le secours visuel historique ?ui=legacy ne constitue pas un rollback de code.
- Atelier graphique : /v1/identity.html ; prototype illustratif : /v1/. Voir docs/visuel.md (historique) et docs/REL-01-02-release-candidate.md (état réel).

## V2.1 (branche de recette uniquement)

- Direction Ocean Academy × Performance, six univers, navigation historique à cinq onglets.
- Atelier graphique : quatre pistes historiques et quatre études voilier + cordage noué, comparaison en plusieurs tailles et export SVG. Logo Rope Horizon (variante 2) retenu ; extraction de la planche originale avec coins extérieurs transparents, sans changement des pixels opaques ; favicon transparent et icônes PWA/iPhone opaques bleu océan, sans coins noirs. L’ancien SVG reste dans le dépôt à titre historique.
- Aucune modification des moteurs, des clés de stockage, des fonctions IA ou des réglages Netlify.
- Recette à terminer et aperçu à valider avant fusion dans NEW-APP. Voir [détails de la recette](docs/V2.1-visual-redesign.md).

## Développer et vérifier

```bash
npm ci
npx playwright install chromium
npm run serve
npm test
npm run test:offline
npm run test:shell
npm run test:weather
npm run test:passage
npm run test:coach
npm run test:apercu
npm run test:e2e
npm run test:release
npm run test:academy
npm run test:explorer
npm run test:performance
npm run test:expedition
npm run test:visual
```

Le test release extrait la V0.9 originale depuis Git : conserver son commit accessible (clone avec historique). Les tests navigateur sont Chromium, pas Safari iPhone. Les API IA sont simulées ou refusées sans appel fournisseur. En cas de changement app/, exécuter npm run offline:manifest puis node tools/offline-manifest.mjs --check. Netlify publie app/ et vérifie le manifeste au build. Aucun changement de nom de cache manuel : empreinte calculée à partir des assets et du worker. Les origines de preview, prototype et production ont des stockages distincts.

## Données, sécurité et IA

Stockage localStorage historique avec miroir IndexedDB versionné ; pas de stockage permanent garanti ni de synchronisation automatique. Sauvegarder/exporter JSON avant départ, mise à jour ou changement de site. Si récupération disponible : exporter la sauvegarde IndexedDB, fermer les autres onglets puis restaurer explicitement. Les exports peuvent contenir des photos et conversations sensibles.

Coach local disponible hors ligne ; les appels réseau avec consentement sont destinés à la formation, sans décision de navigation réelle. Les previews bloquent les appels payants par défaut via le contexte runtime Netlify ; ne pas activer CB_PREVIEW_AI_ENABLED sans autorisation explicite. L'orientation de sécurité fixe et la recherche locale restent utilisables. Clés et quotas exclusivement côté serveur, modèle configuré inchangé ; limites, prix, confidentialité fournisseur et compteurs effectifs restent à vérifier avant ouverture. Aucun secret à committer. Aucun appel fournisseur pendant les tests.

## Recette et rollback

- Plan final : docs/REL-01-02-release-candidate.md.
- Recette physique : docs/REL-recette-iPhone.md ; historique CB-01-recette-iPhone.md.
- Tests qualitatifs du modèle : docs/CB-11-contextual-coach.md, uniquement après accord.
- Ne pas fusionner les PR en cascade avant validation. Préserver main et NEW-APP. En cas de problème avant fusion, cesser la recette sur la RC ; utiliser les versions stables sans altérer leur code. Après une future fusion autorisée, privilégier un revert Git revu et testé, jamais un reset forcé. Une restauration Git ne transporte ni ne restaure les données de navigateur. Exporter sur chaque origine avant toute opération.

Contenu pédagogique : ne remplace ni formation encadrée, ni skipper, ni documents officiels, ni instruments dédiés.
