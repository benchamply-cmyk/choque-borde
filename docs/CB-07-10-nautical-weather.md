# LOT 03 — Illustrations nautiques et météo marine
Base : NEW-APP / 2cbd7794ada545839f15b9900a6be33f59f00cf9.
## Livraison
Le module météo est un 28e module réel dans la racine app/index.html, en plus des 27 historiques. Route #/learn/meteo, accès Cours, lien historique #meteo, catalogue, recherche, favoris. Les 27 moteurs existants et la présentation de secours ?ui=legacy sont conservés.
- app/modules/weather.js : 8 chapitres, 16 questions corrigées, trois simulateurs (vent apparent, isobares/fronts, période/hauteur des vagues), planche de nuages. Contenu français original, exemples construits et datés explicitement fictifs, aucun appel météo ou routage.
- app/modules/illustrations.js : 9 familles de schémas SVG originaux ajoutés dans les modules Bases, Voilure, Réglages, Manœuvres, Mouillage, Port, Nœuds, Cap, Sécurité. Le dessin Bases réagit au sélecteur mono/cata. Les illustrations historiques restent en place.
- Progression : voile-meteo (chapitres consultés et dernière réponse vraie/fausse par question) via CBStorage ; stockage local et miroir IndexedDB, intégré à l'export JSON. Les favoris utilisent voile-ui. La consultation n'est pas une validation professionnelle.
- Le manifeste SHA-256 est régénéré. Tous les contenus et dessins sont locaux ; seules les références externes nécessitent une connexion.
## Conventions SVG
ViewBox stable, redimensionnement avec la largeur, role=img, aria-label et title ; texte descriptif adjacent ; contrastes basés sur les tokens historiques de thème, schémas statiques, pas de dépendance à une animation. Orientation avant en haut pour les vues de dessus ; bâbord et tribord identifiés par des mots et non seulement des couleurs. Symboles fronts froid/chaud : triangle/demi-cercle et couleur ; explicitement schématiques. Les vecteurs de vent sont des vecteurs de provenance, non des flèches d'écoulement.
Aucune illustration n'est à l'échelle ni destinée à constituer une procédure de sécurité. Les schémas de manœuvre et de nœuds sont des repères, pas des séquences complètes ; la bibliothèque et la revue nautique des illustrations restent à poursuivre.
## Références de rédaction (consultées le 17/12/2026)
- Météo-France : https://meteofrance.com/meteo-a-z/meteo-france-et-la-mer ; https://meteofrance.com/meteo-a-z/observer-la-mer-et-les-oceans
- Met Office : https://weather.metoffice.gov.uk/learn-about/met-office-for-schools/other-content/other-resources/understanding-weather ; https://weather.metoffice.gov.uk/guides/coast-and-sea/beaufort-scale ; https://weather.metoffice.gov.uk/learn-about/weather/how-weather-works/synoptic-weather-chart ; https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/clouds ; https://weather.metoffice.gov.uk/guides/10-day-forecast
- NOAA/NWS : https://ocean.weather.gov/product_description/keyterm.php ; https://www.weather.gov/safety/safeboating-during
## Modèles pédagogiques
- Vent : composantes de provenance (TWS sin(TWA), TWS cos(TWA) + vitesse bateau) ; norme et atan2 ; hypothèses sans courant ni dérive. Angle indéfini au calme. Ne remplace pas un capteur.
- Pression : écart fixe de 4 hPa et distance réglable ; gradient en hPa/100 km. Aucune conversion en vitesse de vent ou prévision.
- Vagues : onde sinusoïdale idéale, temps horizontal, période réglable et hauteur crête-creux ; ni Hs ni état de mer réel.
## État des critères
CB-07.01 : conventions et SVG accessibles implémentés ; validation visuelle humaine à faire.
CB-07.02 : premières vues mono/cata, voilure et penons intégrées ; bibliothèque détaillée d'accastillage/voiles/allures à compléter.
CB-07.03 : schémas de repères intégrés ; séquences complètes de manœuvres, port et nœuds et relecture par référent restent à réaliser.
CB-07.04 : insertion additive, tests de rendu responsive, mouvement réduit, manifeste à jour ; aucune suppression des illustrations historiques.
CB-10.01 : 8 chapitres rédigés avec sources et quiz ; relecture par spécialiste non réalisée.
CB-10.02–03 : illustrations météo, 3 simulateurs, exemples fictifs, tests de calcul et interactions.
CB-10.04 : navigation, recherche, favoris, stockage et cache testés ; parcours Traversée dépend du LOT 04.
## Tests reproductibles
npm run offline:manifest
npm test
npm run test:offline
npm run test:shell
npm run test:weather
npm run test:e2e
npm run test:apercu
Les 13 contrôles dédiés météo couvrent les calculs, le quiz, la persistance, la recherche, le miroir et l'export, le changement de bateau, la relance hors ligne et 4 largeurs. Les contrôles Chromium ne remplacent ni la recette Safari/iPhone ni une validation scientifique ou nautique par une personne qualifiée. Pas de conseil de départ ou de navigation primaire.
