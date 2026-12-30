# Choque&Borde

App web de formation d'équipier voile, utilisable hors ligne. Présentation, versions et retour arrière : `README.md`. Détail par sujet : `docs/`.

## Avant d'envoyer

- `npm ci`, puis `npm test`.
- Après tout changement dans `app/` : `npm run offline:manifest`, et joindre le fichier généré au commit. Sinon la mise en ligne échoue.
- Lancer aussi le test du domaine touché : `npm run test:weather`, `test:passage`, `test:coach`, `test:account`, `test:hadock`… La liste est dans `package.json`. Pour un changement d'écran ou de navigation : `npm run test:e2e`.
- Aucun contrôle GitHub ne lance les tests sur une PR : écrire dans la PR lesquels ont été lancés, et leur résultat.

## Git

- Une branche et une PR par évolution. Pas de fusion sans « GO MERGE » de Ben : `main` part directement en production.
- Fusion en commit de fusion, pas de squash. Pour revenir en arrière : une PR de revert, jamais de reset ni de force-push.

## Règles à ne pas casser

- **Hors ligne d'abord** : tout nouvel écran marche sans réseau. Seuls l'IA et le compte en ont besoin.
- **Données de l'appareil** : ne pas renommer ni effacer les clés `voile-*` déjà enregistrées chez les utilisateurs.
- **Dépôt et site publics** : jamais les données d'un vrai bateau (identité radio, position du matériel), aucun secret.
- **Sécurité en mer** : ne pas inventer une procédure, une valeur ou une règle. Citer la source, ou demander à Ben. Garder la mention « ne remplace ni une formation encadrée, ni le chef de bord, ni les documents officiels ».
- **Coût de l'IA** : ne pas augmenter les quotas ni le budget de `netlify/lib/quota.mjs` sans accord de Ben.
