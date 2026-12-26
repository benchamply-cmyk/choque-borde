# Hadock — prototype v0.1 (branche isolée)
Point d'entrée : /hadock/index.html. Aucun lien ajouté à l'accueil Choque&Borde. Aucun changement de comportement des API existantes.
## Fonctions
- Assistant à six modes, historique optionnel, contexte explicite, brouillon et recherche locale. Réutilise les repères pédagogiques, le fournisseur Anthropic existant, la validation Netlify Identity et le stockage Blobs ; aucun accès aux carnets ou à la progression Choque&Borde.
- Diagnostics (symptômes, mesures déclarées, état), journal, tâches avec modèles, équipements, profil bateau, préparation volontaire d'une question depuis les fiches.
- Données Hadock isolées : session par défaut, conservation persistante explicite, export/import JSON, effacement local. Pas de synchronisation multi-appareils, pas d'accès aux capteurs ni aux données météo/navigation temps réel.
- Service worker dédié sous /hadock/ ; préparer puis tester en mode avion. Les réponses génératives nécessitent du réseau.
- Analyse photo dédiée : préparation JPEG en mémoire, consentement séparé, transmission via le backend Hadock, conservation optionnelle du texte uniquement dans le journal. Même quota Hadock, aucune photo persistante.
## Activation — désactivée par défaut, aucune configuration réelle ni appel fournisseur lors des tests
- HADOCK_AI_ENABLED=true : autorise l'API uniquement si l'utilisateur Identity a un identifiant explicitement présent dans HADOCK_OWNER_IDS (liste séparée par virgules). Ne jamais mettre ces identifiants dans le dépôt. HADOCK_PREVIEW_AI_ENABLED=true est également requis pour les aperçus. Ne pas activer les variables avant validation.
- Réutilise ANTHROPIC_API_KEY et CLAUDE_MODEL configurés côté serveur. Les dépenses partagent le plafond fournisseur existant ; pas de garantie de montant exact. Le quota Hadock est séparé et réserve un appel avant chaque génération, même en cas d'erreur, par écriture CAS atomique. HADOCK_DAILY_QUESTIONS=8, HADOCK_MONTHLY_QUESTIONS=40, HADOCK_GLOBAL_DAILY_QUESTIONS=12 par défaut. Ce sont des plafonds d'appels et non un budget monétaire.
- AUTH : connexion ponctuelle sur l'Identity existante, token uniquement en mémoire de l'onglet. Contrôle strict d'origine + token validé serveur + propriétaire autorisé. Les clés locales ne constituent pas une barrière contre une personne ayant accès au navigateur.
- Prévoir un environnement Netlify isolé ou un aperçu protégé avant activation ; ne pas déployer sur la production Choque&Borde.
## Recette
node tests/hadock.mjs et node tests/hadock-ui.mjs (nécessite Chromium) : tests sans fournisseur. node --check app/hadock/main.js ; npm run offline:manifest puis npm run test:offline avec le dépôt complet. Tester sur iPhone : création de fiches, brouillons, export/import, redémarrage, mode avion, connexion Identity, quota, erreurs réseau et confidentialité. Test modèle réel uniquement après autorisation.
## Limites / suite
Pas d'analyse d'image ad hoc pour ce lot : le module existant est spécifique au coach et utilise ses propres quotas. Ajouter un endpoint Hadock dédié ultérieurement après validation du besoin et de la confidentialité. Pas de commande d'équipement, aucune décision de navigation opérationnelle. Revue du périmètre et de l'identité visuelle à réaliser.
