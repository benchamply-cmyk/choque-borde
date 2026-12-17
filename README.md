# Choque&Borde — V1.0 RC1

Application PWA de formation d'équipier voile (mono/cata). **Release candidate privée : à réceptionner, non validée pour la navigation réelle.** Le prototype graphique /v1/ n'est pas l'application réelle.

- V0.9 stable : https://choque-borde.netlify.app/ ; branche main, commit 16488fd74aae7111c996b08daafe4791feb995b5.
- Prototype intégré LOTS 01–02 : https://choquebordev2.netlify.app/ ; NEW-APP, commit 2cbd7794ada545839f15b9900a6be33f59f00cf9.
- RC : feat/v1-release-candidate, PR draft empilée depuis feat/v1-contextual-coach (#17). Ne pas fusionner avant décision et recette.
- 30 modules réels : 27 historiques + météo, traversée, profil bateau. 5 onglets, recherche locale, favoris, préférences, Coach documentaire et IA facultative.
- Code : app/ (HTML/CSS/JS), netlify/functions/ (analyse photo, Coach et compteurs IA). Le secours visuel historique ?ui=legacy ne constitue pas un rollback de code.
- Atelier graphique : /v1/identity.html ; prototype illustratif : /v1/. Voir docs/visuel.md (historique) et docs/REL-01-02-release-candidate.md (état réel).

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
