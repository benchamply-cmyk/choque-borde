# Recette physique finale — CHOQUE&BORDE V1.0 RC1
Statut : À EXÉCUTER sur l'iPhone réel. Aucun test physique, J+7, J+30 ou appel IA réel n'a été exécuté par la suite Chromium. Utiliser uniquement la preview consolidée privée du commit validé, pas main ni NEW-APP. Le lien et le SHA sont dans la PR.

| Information | À renseigner |
|---|---|
| Testeur / date / fuseau | |
| Modèle iPhone / version iOS / espace libre | |
| URL preview / commit / identifiant cache | |
| Safari puis PWA installée | |
| Export JSON initial et lieu sûr | |
| Résultat / anomalies / captures sans données privées | |

1. Safari HTTPS : connecter compte Netlify, ouvrir la preview et vérifier dans Profil > Hors ligne et sauvegardes la release et le nombre de ressources. Exporter les données de cette origine si présentes. Utiliser des données fictives de recette.
2. Partager > Sur l'écran d'accueil. Démarrer depuis icône. Vérifier données/cache dans l'espace PWA séparé (si nécessaire, préparer le cache et importer un export de test séparément).
3. Couper réseau mobile et Wi-Fi, quitter complètement Safari et PWA puis relancer l'icône. Répéter en mono et cata. Ne jamais supprimer les données ou caches de la V0.9 réelle.
4. Noter PASS / FAIL / BLOQUÉ ; erreur critique = arrêter, exporter si possible et documenter. Ne pas envoyer de vraie question ou photo IA ; la recherche locale est autorisée. Un test live fournisseur nécessite un accord distinct.

| ID | Action / attendu | Safari | PWA | Preuve / anomalie |
|---|---|---|---|---|
| OFF-01 | Icône lance l'AppShell 5 onglets V1 RC1; Réglages affiche RC1 | À faire | À faire | |
| OFF-02 | Cache réel vérifié ; noter release/total ; réparation connectée | À faire | À faire | |
| OFF-03 | Mode avion Wi-Fi OFF ; cache disponible; IA/externes signalés indisponibles | À faire | À faire | |
| OFF-04 | Relance froide, accueil et reprise ; aucun écran blanc | À faire | À faire | |
| OFF-05 | Ouvrir les 30 modules, thèmes clair/sombre/cockpit et mono/cata ; navigation et anciens liens | À faire | À faire | |
| OFF-06 | Quiz, météo, permis, nœuds, badges : progression réelle après relance | À faire | À faire | |
| OFF-07 | Régate, VR, jeux, situations, Armateur, Tempête, escape, Où est le vent ; parties locales | À faire | À faire | |
| OFF-08 | Recherche nœud/noeud, favoris, retour navigateur ; persistance | À faire | À faire | |
| OFF-09 | Profil bateau, traversée, journée, entrée carnet (photo non sensible), quart, clôture/réouverture, JSON/CSV | À faire | À faire | |
| OFF-10 | Compas, voix et réveil écran : permissions et indisponibilité clairement signalées ; pas d'usage navigation primaire | À faire | À faire | |
| OFF-11 | Redémarrage physique iPhone hors ligne ; progression, carnet et cache | À faire | À faire | |
| OFF-12 | J+7 réel : répéter OFF-03 à 06 et vérifier carnet | À faire | À faire | |
| OFF-13 | J+30 réel : répéter OFF-03 à 06 et vérifier carnet | À faire | À faire | |
| OFF-14 | Reconnexion, future mise à jour même origine après fermeture onglets ; progression intacte, aucun renvoi automatique ; Coach recherche locale et brouillon | À faire | À faire | |
| OFF-15 | Export depuis Fichiers, import invalide refusé, export valide restauré dans profil test, rollback préalable exportable | À faire | À faire | |

Contrôles supplémentaires : 320/390 px et orientation paysage, taille texte et VoiceOver, focus, menu tactile, retour depuis sécurité, photo JPEG/PNG/WebP (HEIC non garanti), confidentialité visible, validation des données saisies. Perte de stockage iOS possible même après PASS ; conserver des exports réguliers. Les références et décisions de navigation nécessitent un référent nautique. Ne pas confondre l'essai sur une preview (origine séparée) avec une migration réelle de données de production.

## Page « Installer l'app » (/installer/)

À vérifier en production, sur un iPhone où l'app n'est pas installée :

1. Scanner le QR code avec l'appareil photo : la page s'ouvre.
2. Comparer les étapes 2 à 4 avec les boutons réellement affichés par Safari.
3. Installer depuis cette page, puis ouvrir l'icône : l'accueil de l'app s'affiche, pas la page d'installation.
4. Profil > Partager l'app : le QR code est en premier, « Envoyer le lien » ouvre la feuille de partage, « Retour au profil » ramène dans l'app.
5. Icônes Mobile et Ordinateur de la barre du haut : le bon guide s'ouvre, « Retour à l'app » ramène à l'écran d'origine.
6. Sur Mac, comparer les étapes Safari et Chrome avec les menus réellement affichés, puis ouvrir l'app installée.
