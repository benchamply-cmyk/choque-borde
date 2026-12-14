# Choque&Borde

Application de formation pour **équipier de voilier** (monocoque et catamaran) : allures, vocabulaire, réglages aux penons, vent apparent, cap, manœuvres, voilure, mouillage, port et amarrage, nœuds, quiz. Web app installable (PWA) qui fonctionne hors ligne.

- En ligne : https://choque-borde.netlify.app (accès réservé à l'équipe Netlify)
- Code de l'app : `app/` (HTML/CSS/JS sans dépendance, un seul `index.html`, `sw.js` pour le hors ligne)
- Fonctions serveur : `netlify/functions/` (`/api/analyse` pour l'analyse photo, `/api/assistant` pour le chef de bord), qui appellent Claude (`claude-opus-5-5`) via le SDK Anthropic
- Anciennes versions : `archive/`

## Développer

```bash
npm install          # Playwright pour les tests de bout en bout
npm run serve        # http://localhost:8765
npm test             # vérifications statiques (syntaxe, fichiers PWA, ids)
npm run test:e2e     # parcours complet en navigateur + test hors ligne
```

Pas d'étape de build : le dossier `app/` est publié tel quel (voir `netlify.toml`).

À chaque version, changer le nom du cache dans `app/sw.js` (`const V=...`), sinon les appareils gardent l'ancienne version.

## Configuration de l'IA (photo et assistant)

1. Créer une clé API sur https://platform.claude.com (compte Anthropic Console).
2. Dans Netlify : *Project configuration › Environment variables*, ajouter `ANTHROPIC_API_KEY` (marquée secrète), puis redéployer.
3. Sans clé, l'app fonctionne normalement ; seules ces deux fonctions affichent « La clé API n'est pas configurée ».

Le reste de l'app reste hors ligne ; la photo et l'assistant ont besoin du réseau. Coût estimé : ~0,03 $ par photo et ~0,015 $ par question (HT).

## Règles du dépôt

- Une branche et une pull request par évolution, tests lancés avant le push.
- Pas de merge sans validation explicite (« GO MERGE »).

## Historique

- v0.4 (14/12/2026) : analyse photo, assistant chef de bord, défi du jour.
- v0.3 (13/12/2026) : nom Choque&Borde, module Sécurité / homme à la mer, quiz adaptatif, niveaux et badges, 4 mini-jeux, 10 situations, fiche à bord.
- v0.2 (13/12/2026) : public équipier, bascule monocoque/catamaran, modules Mouillage et Port, quiz 24 questions, PWA hors ligne.
- v0.1 (11/12/2026) : premier prototype.

Contenu pédagogique : ne remplace pas une formation encadrée, les consignes du chef de bord ni le règlement (RIPAM, Division 240).
