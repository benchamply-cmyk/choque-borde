# Revue visuelle — Choque&Borde

Suivi des retouches visuelles issues des commentaires sur les aperçus commentables (artifacts claude.ai).

| Aperçu | Lien | Format |
|---|---|---|
| v0.3 | https://claude.ai/artifact/TuW2qYe2PGXmNCYcjVYAVp | Bureau et mobile |
| v0.4 → v0.5 | https://claude.ai/artifact/6AMsj748RCckkkaWycdskB | Mobile seulement (390 px), même lien, une version par release |

L'aperçu est généré par `python3 tools/apercu-mobile.py` (dossier `apercu/`, non versionné). Dans l'aperçu, la photo et le chef de bord répondent « disponible uniquement sur la version en ligne » : c'est normal.

## Process à chaque nouvelle version (v0.6 et suivantes)

Le script est générique : aucune modification n'est nécessaire quand une section ou un module est ajouté.

- **Sections** : toute `<section id="…">` de `app/index.html` est reprise (liste dans `apercu/sections.txt`).
- **Modules** : tout `<script src="…">` ou `<link rel="stylesheet">` local (ex. `permis.js`, futur simulateur de régate) est inliné : l'aperçu reste un fichier unique publiable en artifact.
- **Mise en page** : toute media query `max-width` ≥ 390 px est forcée, les `vw` sont convertis pour 390 px.

Étapes, dans la PR de la nouvelle version :

1. `npm test && npm run test:e2e && npm run test:apercu` (le dernier échoue si une section manque, si un script local n'est pas inliné, en cas de débordement ou d'erreur JS).
2. Publier `apercu/index.html` comme **nouvelle version** de l'artifact mobile (même lien, l'historique des versions reste consultable ; ne pas créer un nouvel artifact).
3. Ajouter une table « Commentaires reçus — vX.Y » ci-dessous et une ligne dans l'historique.
4. Un module qui charge ses données autrement (fetch, import dynamique, API) doit être inliné à la main ou signalé ici comme « en ligne uniquement ».

## État actuel (v0.5)

| Élément | Valeur |
|---|---|
| Couleur principale | Bleu océan `#0b5f8f` |
| Bâbord / tribord | Rouge `#d7263d` / vert `#13955a` |
| Polices | Barlow Condensed (titres), Barlow (texte) |
| Thèmes | Clair et sombre automatiques |
| Icône | Voiles blanches sur fond bleu, coque rouge |

## Accueil — v0.8

Ben a choisi la maquette 1 « Tableau de bord » (https://claude.ai/artifact/ASz6xx7t1GbXTxKTpaDd7Y) le 15/12/2026. Section `#accueil` en tête : titre, niveau, défi du jour (déplacé du quiz), tuiles Permis (progression), Jeux, Régate du jour, puis 6 thèmes qui ouvrent la liste de leurs modules. La nav passe de 25 liens à Accueil + 6 thèmes. Les thèmes sont définis dans `AC_TH` (index.html) : une nouvelle section doit y être ajoutée (le test e2e échoue sinon).

## Contrôle qualité iPhone — v0.8

Audit automatique à 390 px (Playwright, `isMobile`, `hasTouch`) : aucune police sous 13 px, aucun débordement horizontal, champs en 16 px (pas de zoom iOS).

| Point | Avant | Correction v0.8 |
|---|---|---|
| Boutons Mono/Cata, liens de culture, suggestions du chef de bord | 40 px de haut | 44 px |
| Résumés `<details>` (Commandes, Historique) | 22–25 px | 44 px |
| Cases à cocher (sécurité, nœuds, aides régate) | case 22 px | la ligne entière (label) fait 44 px |
| Pastille de niveau | 26 px | zone tactile étendue (pseudo-élément) |
| Repères du jeu « Nomme la pièce » | 18 px | 26 px (limité par l'écart entre repères) |
| Encoche, barre d'accueil | non gérées | `viewport-fit=cover`, barre d'état translucide, marges `env(safe-area-inset-*)` sur la nav, les sections, le mode à bord et le toast |

À vérifier par Ben sur iPhone : compas, voix (check-lists vocales), chef de bord, rendu de la barre d'état en mode app (écran d'accueil).

## Commentaires reçus — v0.8 (mobile)

| # | Section | Commentaire | Décision | Fait |
|---|---|---|---|---|
| | | | | |

## Commentaires reçus — v0.6 (mobile)

Nouvelles sections à relire : Simulateur de régate (`#regate`) et Apprendre avec Virtual Regatta (`#vr`). Dans l'artifact, le partage de défi par lien ne fonctionne pas (adresse sans paramètres, partage natif bloqué) : à tester sur l'aperçu Netlify de la PR.

| # | Section | Commentaire | Décision | Fait |
|---|---|---|---|---|
| | | | | |

## Commentaires reçus — v0.5 (mobile)

| # | Section | Commentaire | Décision | Fait |
|---|---|---|---|---|
| | | | | |

## Commentaires reçus — v0.4 (mobile)

| # | Section | Commentaire | Décision | Fait |
|---|---|---|---|---|
| | | | | |

## Commentaires reçus — v0.3

| # | Section | Commentaire | Décision | Fait |
|---|---|---|---|---|
| | | | | |

## Historique

- 13/12/2026 : ouverture de la branche, aucun changement visuel encore.
- 14/12/2026 : PR #2 fusionnée, aucun commentaire reçu sur l'aperçu v0.3.
- 15/12/2026 : aperçu commentable v0.4, mobile seulement.
- 15/12/2026 : branche alignée sur main v0.5 (module Permis) ; script d'aperçu rendu générique (inlining des modules, toutes sections), test `npm run test:apercu` ; aperçu mobile republié en v0.5. Aucun commentaire reçu sur la v0.4.
- 15/12/2026 : v0.8, contrôle qualité iPhone (zones tactiles, safe areas) ; maquettes d'accueil https://claude.ai/artifact/ASz6xx7t1GbXTxKTpaDd7Y.
- 15/12/2026 : PR #7 (v0.6, régate et Virtual Regatta) alignée sur main ; `test:apercu` vérifie aussi le simulateur et le module VR ; aperçu mobile republié en v0.6 (même artifact).
