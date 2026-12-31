# Décisions de Ben

Registre des décisions **en vigueur**, relevé le 30/12/2026 dans les documents, les PR et le code. Une décision = un numéro, jamais réutilisé. Une décision remplacée reste ici avec « remplacée par NNN ». État et reste à faire : `docs/ETAT.md`.

Prochain numéro libre : 026.

| N° | Décision | Source |
|---|---|---|
| 001 | Application web en HTML, CSS et JavaScript, hors ligne d'abord. Seuls l'IA et le compte demandent le réseau | 17/12, backlog |
| 002 | Contenu pédagogique : ne remplace ni formation encadrée, ni chef de bord, ni documents officiels | README |
| 003 | Ne rien inventer en sécurité : citer la source ou demander à Ben | `CLAUDE.md` |
| 004 | Pas de routage, d'heure d'arrivée, de prévision ni de décision de navigation | 17/12, backlog |
| 005 | Cinq onglets : Accueil, Cours, Pratique, À bord, Profil. À partir de 760 px, ils passent dans la barre du haut | PR 44, 30/12 |
| 006 | Les 27 modules de la V0.9 sont gardés, plus météo, traversée et bateau | README |
| 007 | Noms français des ateliers : Mes révisions, Labo de vitesse, Technique du bateau, Vie en mer, Préparer ma question | PR 42, 30/12 |
| 008 | Pas de bouton Sécurité dans l'en-tête ; accès par À bord ou la recherche | PR 37, 22/12 |
| 009 | Raccourcis au choix, les six premiers sur l'accueil | PR 43, 30/12 |
| 010 | Logo Rope Horizon, polices Barlow locales, thèmes clair, sombre et cockpit | PR 32 |
| 011 | Compte facultatif. Sans compte, rien n'est gardé après la fermeture (hors Hadock, voir « À trancher ») | PR 35 et 38, 22/12 |
| 012 | Se déconnecter ou supprimer le compte efface les données de l'appareil (hors Hadock) | `V2.2-comptes.md` |
| 013 | Les photos du carnet restent sur l'appareil ; le reste du carnet est synchronisé. Les conversations du Coach ne le sont jamais | PR 35, 22/12 |
| 014 | Ne jamais renommer ni effacer les clés `voile-*` | `CLAUDE.md` |
| 015 | Dépôt et site publics : aucune donnée d'un vrai bateau, aucun secret | `CLAUDE.md` |
| 016 | Modèle Claude Sonnet 5.5 par défaut | 15/12, `claude.mjs` |
| 017 | Coach : 8 questions et 2 photos par personne et par jour, 0,50 $ par jour, 4,50 $ par mois. Pas de hausse sans accord | `quota.mjs` |
| 018 | Accord explicite à chaque envoi à l'IA, aucun renvoi automatique | `CB-11` |
| 019 | Hadock : entrée du Profil et IA réservées aux comptes autorisés | PR 46, 30/12 |
| 020 | Fiches de savoir communes au Coach et à Hadock. « Vérifié » seulement si la source a été lue | PR 40, 30/12 |
| 021 | Une branche et une PR par évolution, « GO MERGE » obligatoire, commit de fusion, retour arrière par revert | README |
| 022 | Page de bienvenue au chargement : présentation complète à la première visite seulement, logo seul ensuite | PR 50, 31/12 |
| 023 | Contenus rangés en dossiers dans les cinq onglets (objet `layout` de `shell.js`) ; accueil réduit à la reprise, trois portes, les raccourcis et le défi du jour. Ranger un contenu ailleurs ne change jamais son adresse | 31/12, réorganisation |
| 024 | Regrouper les pages en double en gardant les anciennes adresses et la progression | 31/12, réorganisation |
| 025 | Réglages : plus de lien vers l'interface historique, le prototype ni l'atelier graphique. Leurs adresses restent, l'interface historique servant de secours | 31/12, réorganisation |

## Remplacées

| Avant | Maintenant |
|---|---|
| Site de développement `choquebordev2` et branche NEW-APP | Supprimés ; production = `main` |
| Site protégé par Netlify | Public |
| Sécurité toujours dans l'en-tête | 008 |
| Colonne à gauche sur ordinateur | 005 |
| Pas de compte ni de synchronisation | 011 et 013 |
| IA de Hadock sur les aperçus seulement | Ouverte aussi en production, aux comptes autorisés |

## À trancher par Ben

1. Hadock propose de conserver ses fiches sur l'appareil sans compte, et la déconnexion ne les efface pas. L'accepter et l'écrire dans l'app, ou l'aligner sur 011 et 012 ?
2. La dépense de Hadock n'est pas comptée dans le budget de la 017. L'y ajouter ?
3. Le bateau se saisit à trois endroits : Profil bateau, Technique du bateau et Hadock. Une seule fiche ?
4. Le site est public sans relecture nautique ni recette iPhone consignées. Les faire, ou accepter le risque par écrit ?
5. L'appareil retient, même sans compte, que la page de bienvenue a été vue (clé `cb-bienvenue`, PR 50). Accepter cette exception à la 011 ?
