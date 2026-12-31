# Choque&Borde — V2.1

Application PWA de formation d'équipier voile (mono/cata), installable et utilisable hors ligne. **Contenu pédagogique : ne remplace ni une formation encadrée, ni le chef de bord, ni les documents officiels.** Le prototype graphique /v1/ n'est pas l'application réelle.

## Où trouver quoi

- Production : https://choque-borde.netlify.app/ (projet Netlify choque-borde, déploiement automatique depuis main, site public). V2.1 publiée le 22/12/2026 (PR #33, commit de fusion 982ce98).
- V0.9 conservée sur la branche `archive/v0.9` (commit 16488fd74aae7111c996b08daafe4791feb995b5).
- Ancien site de développement V2 : https://choquebordev2.netlify.app/ (projet Netlify choquebordev2, branche NEW-APP). Ne plus y saisir de données : son stockage est séparé de la production.
- Code : app/ (HTML/CSS/JS, app/core pour le shell, le stockage et le hors ligne, app/modules pour les nouveaux espaces), netlify/functions/ (analyse photo, Coach, compteurs IA). Le secours visuel ?ui=legacy n'est pas un retour arrière de code.
- Installation (iPhone, iPad, Android, Mac, Windows) : https://choque-borde.netlify.app/installer/ (app/installer/index.html), page à partager avec QR code et un guide par appareil et navigateur ; accès dans l’app par les icônes Mobile et Ordinateur de la barre du haut (?format=mobile ou ?format=ordinateur) et par Profil > Partager l’app. Le QR code pointe toujours vers la production.
- Atelier graphique : /v1/identity.html ; prototype illustratif : /v1/.

## Contenu de la V2.1

- 30 modules : les 27 de la V0.9 + météo, traversée, profil bateau. 6 univers, 5 onglets, recherche locale, favoris, préférences, thèmes (dont cockpit).
- Ateliers : Mes révisions (V1.1), Mode Traversée (V1.2), Labo de vitesse (V1.3), Technique du bateau (V1.4), Préparer ma question (V1.5), Vie en mer (V1.6).
- Navigation : cinq onglets, listes compactes, outils d’À bord ouverts en un geste, recherche étendue aux ateliers, outils et réglages.
- Raccourcis : étoile sur les cours, ateliers et outils ; les six premiers sur l’accueil, ordre au choix, synchronisés avec le compte.
- Fiche sécurité du bateau (À bord) : emplacement du matériel, identité radio et appel de détresse prêt à lire. Saisie par l'équipage, hors ligne, synchronisée avec le compte. Dépôt et site publics : ne jamais y écrire les données d'un vrai bateau.
- Hadock (/hadock/index.html, prototype, entrée dans Profil pour les comptes autorisés) : diagnostics, journal, tâches et équipements du bord, hors ligne ; IA réservée aux mêmes comptes. Voir docs/HADOCK-V0.1.md.
- Refonte visuelle Ocean Academy × Performance, logo Rope Horizon, polices Barlow locales.
- Historique des versions et recettes : docs/ (V1.0.1 à V2.1, REL-01-02, CB-01 à CB-11).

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
npm run test:account
npm run test:installer
npm run test:securite
npm run test:surveiller
npm run test:hadock
npm run test:hadock:ui
```

Le test release extrait la V0.9 originale depuis Git : conserver son commit accessible (clone avec historique). Les tests navigateur sont Chromium, pas Safari iPhone. Les API IA sont simulées ou refusées sans appel fournisseur. En cas de changement app/, exécuter npm run offline:manifest puis node tools/offline-manifest.mjs --check. Netlify publie app/ et vérifie le manifeste au build. Aucun changement de nom de cache manuel : empreinte calculée à partir des assets et du worker. Les origines de preview, prototype et production ont des stockages distincts.

## Données, sécurité et IA

Stockage localStorage historique avec miroir IndexedDB versionné ; pas de stockage permanent garanti. Sans compte, rien n'est gardé après la fermeture (sessionStorage). Compte avec synchronisation en ligne (Netlify Identity et Blobs, voir docs/V2.2-comptes.md) ; sans compte, aucune donnée de progression ne quitte l'appareil. Sauvegarder/exporter JSON avant départ, mise à jour ou changement de site. Si récupération disponible : exporter la sauvegarde IndexedDB, fermer les autres onglets puis restaurer explicitement. Les exports peuvent contenir des photos et conversations sensibles.

Coach local disponible hors ligne ; les appels réseau avec consentement sont destinés à la formation, sans décision de navigation réelle. Les previews bloquent les appels payants par défaut via le contexte runtime Netlify ; ne pas activer CB_PREVIEW_AI_ENABLED sans autorisation explicite. L'orientation de sécurité fixe et la recherche locale restent utilisables. Clés et quotas exclusivement côté serveur, modèle configuré inchangé ; limites, prix, confidentialité fournisseur et compteurs effectifs restent à vérifier avant ouverture. Aucun secret à committer. Aucun appel fournisseur pendant les tests.

## Recette et retour arrière

- Plan de recette : docs/REL-01-02-release-candidate.md ; recette physique iPhone : docs/REL-recette-iPhone.md (historique CB-01-recette-iPhone.md).
- Tests qualitatifs du modèle : docs/CB-11-contextual-coach.md, uniquement après accord.
- Retour arrière immédiat : dans Netlify (projet choque-borde, Deploys), republier le déploiement V0.9 6b24f970038deb1da14e092c, puis réactiver la publication automatique une fois main corrigée.
- Retour arrière Git : PR de revert du commit de fusion (`git revert -m 1 982ce98`), testée, jamais de reset ni de force-push. Une restauration Git ne restaure pas les données du navigateur : exporter avant toute opération.
- La V0.9 relit les clés historiques (voile-*) conservées par la V2.1 ; les données des nouveaux espaces seraient ignorées.

## IA et coûts

- Modèle : variable CLAUDE_MODEL, Claude Sonnet 5.5 par défaut. Clé ANTHROPIC_API_KEY dans les variables Netlify du projet choque-borde seulement.
- Quotas serveur (netlify/lib/quota.mjs) : 8 questions et 2 photos par personne et par jour, budget 0,50 $/jour et 4,50 $/mois ; limite de 5 $/mois dans la console Anthropic.

## Surveillance

- Workflow « Surveiller le site » : toutes les 6 heures, il contrôle le site, les empreintes du mode hors ligne, la clé et le modèle IA (`/api/etat`, sans coût), les compteurs et le budget IA, les comptes et la sauvegarde de la progression. Une panne ouvre une issue assignée au propriétaire du dépôt ; le retour à la normale la ferme.
- À la main : `node tools/surveiller.mjs` (une ligne par problème, rien si tout va bien).
- Ne voit pas un crédit Anthropic épuisé. GitHub l'arrête après 60 jours sans activité dans le dépôt.

## Règles du dépôt

- Une branche et une pull request par évolution, tests lancés avant le push.
- Pas de merge sans validation explicite (« GO MERGE »).
- Fusion en commit de fusion (pas de squash) pour garder l'historique et permettre un revert propre.

Contenu pédagogique : ne remplace ni formation encadrée, ni skipper, ni documents officiels, ni instruments dédiés.
