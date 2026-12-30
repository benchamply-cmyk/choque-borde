# Fiches de savoir voile

`app/modules/savoir-data.js` : 75 fiches originales en 8 thèmes, partagées par Hadock et le Coach.

## Usage
- **Hors ligne** : bibliothèque et recherche de Hadock, recherche documentaire du Coach.
- **IA** : le serveur choisit les fiches proches de la question (4 au plus pour Hadock, 3 pour le Coach) et n'envoie que celles-là, soit environ 1 500 tokens en entrée au maximum. Rien n'est ajouté si aucune fiche ne correspond.

## Niveaux de preuve
- `verifie` : point lu dans une source citée, à la date `VERIFIED`. Certaines sources sont secondaires (presse, assureur, cabinet d'avocats).
- `general` : usage marin courant, sans source dédiée. À faire relire par un professionnel.

Ne jamais déplacer un point vers `verifie` sans l'avoir lu dans la source citée.

## À revérifier
- Division 240 : texte officiel non consulté (Légifrance inaccessible depuis l'outil le 30/12/2026). Résumé fondé sur une synthèse de novembre 2026.
- Chaque année, avant la saison : orques, Division 240, numéros du CCMM et des CROSS.

## Modifier
1. Éditer les fiches, puis `npm run test:savoir`.
2. `npm run test:hadock` donne le nom de cache attendu pour `app/hadock/sw.js`.
3. `npm run offline:manifest`.
