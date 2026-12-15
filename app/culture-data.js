// Choque&Borde — données « Culture marine » : dico des marins, légendes et records, pavillons du code international.
// Textes originaux. Faits des légendes vérifiés le 2026-12-15 (sources citées sur chaque fiche).
window.CULTURE = {
/* Dico des marins : [expression, sens courant, origine marine, exemple] */
DICO: [
 ['Larguer les amarres', 'Partir, se libérer de ses attaches.', 'Larguer, c’est relâcher un cordage. Les amarres retiennent le bateau au quai : les larguer, c’est appareiller.', 'Lundi, je largue les amarres : trois semaines sans téléphone.'],
 ['Tenir la barre', 'Diriger, garder le contrôle d’une situation.', 'La barre commande le safran, donc la direction du bateau. Celui qui la tient décide de la route.', 'Pendant la crise, c’est elle qui a tenu la barre.'],
 ['Mettre les voiles', 'S’en aller, partir (souvent discrètement).', 'Établir les voiles, c’est le moment où le voilier se met en route.', 'Quand la discussion a tourné court, il a mis les voiles.'],
 ['Avoir le vent en poupe', 'Être favorisé, réussir.', 'La poupe est l’arrière du navire. Un vent qui la pousse fait avancer sans effort, sans tirer de bords.', 'Avec son nouveau projet, elle a le vent en poupe.'],
 ['Garder le cap', 'Rester fidèle à son objectif malgré les difficultés.', 'Le cap est la direction suivie par le bateau, lue au compas. Le barreur doit le tenir malgré la houle et les risées.', 'Malgré les critiques, l’équipe garde le cap.'],
 ['Virer de bord', 'Changer d’avis ou de camp.', 'Virer de bord, c’est faire passer l’avant du bateau dans le vent pour changer d’amure.', 'Il défendait l’idée hier, il a viré de bord ce matin.'],
 ['Faire le point', 'Faire un bilan de la situation.', 'Faire le point, c’est déterminer la position du navire sur la carte (relèvements, sextant, aujourd’hui GPS).', 'Faisons le point avant de décider.'],
 ['Naviguer à vue', 'Avancer sans plan, au jour le jour.', 'Naviguer à vue, c’est se repérer seulement sur ce que l’on voit (côte, amers, bouées), sans calcul de route.', 'Sans budget validé, on navigue à vue.'],
 ['Prendre le large', 'S’éloigner, s’échapper.', 'Le large, c’est la haute mer, loin des côtes et de leurs dangers.', 'Après les examens, j’ai besoin de prendre le large.'],
 ['Lever l’ancre', 'Partir.', 'On remonte l’ancre à bord avant de faire route.', 'Il est tard, on lève l’ancre.'],
 ['Jeter l’ancre', 'S’installer quelque part, se fixer.', 'Mouiller l’ancre immobilise le bateau dans un abri.', 'Après des années de voyage, ils ont jeté l’ancre en Bretagne.'],
 ['Être en rade', 'Être bloqué, en panne, laissé de côté.', 'La rade est un plan d’eau abrité où les navires attendent avant d’entrer au port ou de repartir.', 'Ma voiture est en rade, je viendrai à vélo.'],
 ['Laisser en rade', 'Abandonner quelqu’un, le laisser sans aide.', 'Le navire qui part laisse en rade celui qui n’est pas prêt.', 'Ils sont partis sans moi, ils m’ont laissé en rade.'],
 ['Arriver à bon port', 'Arriver sans encombre à destination.', 'Le bon port, c’est le port visé, atteint sans avarie.', 'Le colis est arrivé à bon port.'],
 ['Être dans le même bateau', 'Partager la même situation, les mêmes risques.', 'À bord, la tempête menace tout l’équipage, sans exception.', 'Ne te plains pas, on est tous dans le même bateau.'],
 ['Mener sa barque', 'Conduire ses affaires comme on l’entend.', 'Celui qui mène la barque en choisit la route et le rythme.', 'Elle a toujours mené sa barque seule.'],
 ['Quelle galère !', 'Quelle situation pénible !', 'Les galères étaient des navires à rames où les forçats, enchaînés, ramaient dans des conditions terribles. Molière fait dire à Géronte : « Que diable allait-il faire dans cette galère ? » (Les Fourberies de Scapin, 1671).', 'Trois correspondances et deux retards : quelle galère !'],
 ['Ramer', 'Peiner, faire beaucoup d’efforts pour peu de résultat.', 'Sans vent, il ne reste que les avirons : on avance lentement, à la force des bras.', 'Je rame sur ce dossier depuis une semaine.'],
 ['Vogue la galère', 'Advienne que pourra, on verra bien.', 'Voguer, c’est avancer sur l’eau à la rame. On laisse aller le navire, quoi qu’il arrive.', 'On n’a pas tout prévu, mais vogue la galère !'],
 ['Branle-bas de combat', 'Grande agitation pour se préparer à quelque chose.', 'Le branle était le hamac des marins. Avant le combat, on les décrochait pour dégager les batteries de canons.', 'Visite surprise du directeur : branle-bas de combat dans le service.'],
 ['Mettre en quarantaine', 'Isoler quelqu’un ou quelque chose.', 'À Venise et à Raguse (Dubrovnik), aux XIVe et XVe siècles, les navires venant de régions touchées par la peste devaient attendre à l’écart, jusqu’à quarante jours.', 'Ce fichier suspect est mis en quarantaine.'],
 ['Baisser pavillon', 'S’avouer vaincu, renoncer.', 'Un navire qui se rendait amenait ses couleurs, son pavillon.', 'Face à ses arguments, j’ai dû baisser pavillon.'],
 ['Les rats quittent le navire', 'Les premiers à fuir quand une affaire tourne mal.', 'On disait que les rats sentaient le naufrage venir et quittaient le bord avant.', 'Trois cadres sont partis : les rats quittent le navire.'],
 ['Tirer des bords', 'Avancer en zigzag (souvent après avoir trop bu).', 'Un voilier ne remonte pas face au vent : il louvoie en tirant des bords, d’une amure à l’autre.', 'En sortant du bar, il tirait des bords dans la rue.'],
 ['Être dans le creux de la vague', 'Traverser une mauvaise période.', 'Entre deux crêtes, le bateau est au plus bas, avant de remonter.', 'Les ventes sont dans le creux de la vague.'],
 ['Faire des vagues', 'Provoquer des remous, créer des problèmes.', 'Un bateau qui passe trop vite fait des vagues qui secouent les autres au mouillage.', 'Ne fais pas de vagues pendant la réunion.'],
 ['Renflouer', 'Apporter de l’argent pour sauver une affaire.', 'Renflouer un navire échoué ou coulé, c’est le remettre à flot.', 'Les actionnaires ont renfloué l’entreprise.'],
 ['Être à flot', 'Avoir assez d’argent, ne plus être en difficulté.', 'Un bateau à flot flotte librement, sans toucher le fond.', 'Avec cette prime, je suis de nouveau à flot.'],
 ['Échouer', 'Ne pas réussir.', 'À l’origine, un navire échoue quand il touche le fond et reste immobilisé.', 'Le projet a échoué faute de moyens.'],
 ['Partir à la dérive', 'Se laisser aller, perdre le contrôle.', 'Un bateau à la dérive n’est plus dirigé : il est poussé par le vent et le courant.', 'Sans encadrement, le chantier part à la dérive.'],
 ['Faire naufrage', 'Échouer complètement.', 'Le naufrage est la perte du navire en mer.', 'Leur association a fait naufrage.'],
 ['Être paré', 'Être prêt.', 'À bord, « paré ? » demande si chacun est prêt pour la manœuvre ; on répond « paré ! ».', 'Paré pour l’examen ? Paré !'],
 ['Avoir le pied marin', 'Garder son équilibre, ou son calme, dans les situations agitées.', 'Le marin expérimenté reste debout sans tomber malgré le roulis.', 'Dans ce métier, il faut avoir le pied marin.'],
 ['Accoster quelqu’un', 'Aborder quelqu’un pour lui parler.', 'Accoster, c’est amener le bateau le long d’un quai ou d’un autre navire.', 'Un inconnu m’a accosté dans la rue.'],
 ['Aborder un sujet', 'Commencer à parler d’un sujet.', 'Aborder, c’est arriver à bord : toucher la côte, ou un autre navire (l’abordage).', 'Abordons maintenant la question du budget.'],
 ['Débarquer', 'Arriver à l’improviste, ou ne pas être au courant.', 'Débarquer, c’est descendre à terre après la traversée, souvent sans savoir ce qui s’y est passé.', 'Tu débarques ? Tout le monde le sait !'],
 ['Tout le monde sur le pont', 'Mobilisation générale.', 'Pour une manœuvre ou un danger, tout l’équipage monte sur le pont.', 'Inventaire demain : tout le monde sur le pont !'],
 ['Avoir du vent dans les voiles', 'Être ivre, tituber.', 'Un voilier poussé par le vent gîte et roule, comme quelqu’un qui a trop bu.', 'Après la fête, il avait du vent dans les voiles.'],
 ['Mettre les bouts', 'Partir, s’en aller.', 'Selon l’explication la plus courante, les « bouts » (prononcé « boutes ») sont les cordages du bord : les larguer, c’est partir.', 'Il est minuit, je mets les bouts.'],
 ['Changer de cap', 'Changer d’orientation, de projet.', 'Changer de cap, c’est modifier la direction suivie par le navire.', 'Après dix ans de banque, elle a changé de cap.'],
 ['Sombrer', 'S’effondrer, tomber dans un état grave.', 'Un navire qui sombre coule, englouti par la mer.', 'Il a sombré dans le découragement.'],
 ['Le capitaine quitte le navire en dernier', 'Le responsable assume jusqu’au bout.', 'Tradition maritime : le commandant s’assure que tous sont évacués avant de quitter le bord.', 'Elle a fermé le bureau la dernière : le capitaine quitte le navire en dernier.']
],
/* Légendes et records : fiches courtes, faits vérifiés et sourcés */
LEG: [
 { id: 'tabarly', t: 'Éric Tabarly', st: '1931 – 1998', h: `<p>Officier de marine, il devient en <b>1964</b> le héros de toute la France en gagnant la <b>Transat anglaise</b> en solitaire (Plymouth – Newport) sur <b>Pen Duick II</b>, en 27 jours et 3 heures. Il reçoit la Légion d’honneur à son retour.</p>
<ul><li>Il gagne de nouveau la Transat anglaise en <b>1976</b> sur <b>Pen Duick VI</b>, un bateau prévu pour un équipage.</li><li>Tous ses bateaux s’appellent Pen Duick (« petite tête noire » en breton, le nom de la mésange charbonnière). Le premier, un cotre de 1898 dessiné par William Fife, avait été restauré par son père puis par lui.</li><li>Il disparaît en mer d’Irlande dans la nuit du 12 au 13 juin 1998, heurté par la corne de Pen Duick et tombé à l’eau.</li></ul>
<div class="note"><b>Pourquoi il compte :</b> il a fait naître la course au large en France et inspiré toute une génération de skippers.</div>`, src: [['Wikipédia : Éric Tabarly', 'https://fr.wikipedia.org/wiki/%C3%89ric_Tabarly']] },
 { id: 'moitessier', t: 'Bernard Moitessier', st: '1925 – 1994', h: `<p>Navigateur et écrivain né à Hanoï, il est célèbre pour avoir <b>renoncé à une victoire probable</b>.</p>
<ul><li>En <b>1968</b>, il prend le départ du <b>Golden Globe</b>, première course autour du monde en solitaire et sans escale, sur <b>Joshua</b>, un ketch en acier.</li><li>Après le cap Horn (février 1969), au lieu de remonter vers l’Angleterre, il continue vers l’océan Indien et le Pacifique. Il fait passer un message : il continue « parce que je suis heureux en mer et peut-être pour sauver mon âme ».</li><li>Il arrive à <b>Tahiti</b> en juin 1969, après environ <b>37 000 milles</b> sans escale, plus d’un tour et demi du monde.</li><li>Il raconte ce voyage dans <i>La Longue Route</i>.</li></ul>`, src: [['Wikipédia : Bernard Moitessier', 'https://fr.wikipedia.org/wiki/Bernard_Moitessier']] },
 { id: 'knox', t: 'Robin Knox-Johnston', st: 'Golden Globe 1968-1969', h: `<p>Ce marin britannique est le <b>seul à terminer le Golden Globe</b>. Il devient le <b>premier homme à faire le tour du monde en solitaire et sans escale</b>, sur <b>Suhaili</b>, un ketch en bois de 32 pieds.</p>
<ul><li>Parti de Falmouth en juin 1968, il revient le 22 avril 1969, après environ 312 jours de mer.</li><li>Il reverse son prix à la famille de Donald Crowhurst, concurrent disparu pendant la course.</li></ul>`, src: [['Wikipédia : Golden Globe Challenge', 'https://fr.wikipedia.org/wiki/Golden_Globe_Challenge']] },
 { id: 'slocum', t: 'Joshua Slocum', st: '1844 – 1909 (disparu en mer)', h: `<p>Capitaine canadien-américain, il réussit le <b>premier tour du monde en solitaire</b> sur <b>Spray</b>, un sloop de 11 m qu’il avait reconstruit lui-même.</p>
<ul><li>Départ de Boston le 24 avril 1895, retour le 27 juin 1898 : plus de trois ans, avec escales.</li><li>Son récit, <i>Seul autour du monde sur un voilier de onze mètres</i>, reste un classique.</li><li>Moitessier a donné son prénom à son bateau, Joshua, en hommage.</li></ul>`, src: [['Wikipédia : Joshua Slocum', 'https://fr.wikipedia.org/wiki/Joshua_Slocum']] },
 { id: 'arthaud', t: 'Florence Arthaud', st: '1957 – 2015', h: `<p>Surnommée « la petite fiancée de l’Atlantique », elle est la <b>première femme à gagner la Route du Rhum</b>, en <b>1990</b>, sur le trimaran <b>Pierre 1er</b>, en 14 jours et 10 heures.</p>
<ul><li>La même année, elle bat le record de la traversée de l’Atlantique Nord en solitaire (9 jours et 21 heures).</li><li>Elle meurt en 2015 en Argentine, dans un accident d’hélicoptère pendant un tournage.</li></ul>`, src: [['Wikipédia : Florence Arthaud', 'https://fr.wikipedia.org/wiki/Florence_Arthaud']] },
 { id: 'autissier', t: 'Isabelle Autissier', st: 'née en 1956', h: `<p>Ingénieure agronome, elle est la <b>première femme à boucler un tour du monde en solitaire en course</b> : le <b>BOC Challenge 1990-1991</b> (avec escales), malgré un démâtage réparé avec un gréement de fortune.</p>
<ul><li>Elle participe en 1991 à la création de la classe IMOCA, celle des bateaux du Vendée Globe.</li><li>Elle a présidé le WWF France de 2009 à 2021 et écrit plusieurs romans.</li></ul>`, src: [['Figaro Nautisme : Isabelle Autissier', 'https://figaronautisme.meteoconsult.fr/actus-nautisme-lifestyle/2026-09-16/92348-isabelle-autissier-la-premiere-femme-a-boucler-un-tour-du-monde-en-solitaire-en-course']] },
 { id: 'macarthur', t: 'Ellen MacArthur', st: 'née en 1976', h: `<p>Cette Britannique termine <b>2e du Vendée Globe 2000-2001</b> à 24 ans, puis bat en <b>2005</b> le record du <b>tour du monde en solitaire</b> sur le trimaran <b>B&amp;Q / Castorama</b> : <b>71 jours 14 h 18 min 33 s</b>.</p>
<ul><li>Ce record a depuis été battu plusieurs fois (voir le tableau des records).</li><li>Elle se consacre aujourd’hui à l’économie circulaire avec sa fondation.</li></ul>`, src: [['Wikipédia : Ellen MacArthur', 'https://fr.wikipedia.org/wiki/Ellen_MacArthur'], ['Wikipédia (en) : records du tour du monde', 'https://en.wikipedia.org/wiki/Around_the_world_sailing_record']] },
 { id: 'vendee', t: 'Le Vendée Globe', st: 'tour du monde, solitaire, sans escale ni assistance', h: `<p>Surnommé « l’Everest des mers », il part des Sables-d’Olonne <b>tous les quatre ans</b>, sur des monocoques IMOCA de 60 pieds. On laisse l’Antarctique à tribord et les trois grands caps (Bonne-Espérance, Leeuwin, Horn) à bâbord.</p>
<ul><li><b>1989-1990</b> : première édition, gagnée par <b>Titouan Lamazou</b> en 109 jours 8 h 48 min.</li><li><b>2024-2025</b> : record de <b>Charlie Dalin</b> en <b>64 jours 19 h 22 min 49 s</b>, 9 jours de mieux que le précédent (Armel Le Cléac’h, 74 j 3 h 35 min, 2017).</li><li>Record féminin : <b>Justine Mettraux</b>, 76 jours 1 h 36 min (2024-2025).</li><li>En 2024, 40 partants et 32 classés : le plus faible taux d’abandon de l’histoire de la course.</li></ul>`, src: [['Vendée Globe : chiffres clés', 'https://www.vendeeglobe.org/en/key-figures']] },
 { id: 'rhum', t: 'La Route du Rhum', st: 'Saint-Malo – Pointe-à-Pitre, en solitaire', h: `<p>Transatlantique en solitaire courue <b>tous les quatre ans en novembre</b>, ouverte à des bateaux de tailles très différentes.</p>
<ul><li><b>1978</b> : première édition, gagnée par le Canadien <b>Mike Birch</b> sur un petit trimaran, avec <b>98 secondes</b> d’avance sur Michel Malinovsky.</li><li><b>1990</b> : victoire de Florence Arthaud.</li><li><b>2026</b> : <b>Tom Laperche</b> (Ultim SVR-Lazartigue) gagne en <b>6 jours 13 h 27 min 40 s</b> et bat le record de Charles Caudrelier (6 j 19 h 47 min, 2022).</li></ul>`, src: [['Wikipédia : Route du Rhum', 'https://fr.wikipedia.org/wiki/Route_du_Rhum'], ['Cap Nautique : bilan 2026', 'https://cap-nautique.fr/evenements/route-du-rhum-2026-bilan-arrivees/']] },
 { id: 'jv', t: 'Le Trophée Jules Verne', st: 'tour du monde en équipage, sans escale', h: `<p>Créé en clin d’œil au <i>Tour du monde en 80 jours</i>, il récompense le tour du monde à la voile le plus rapide, en équipage et sans escale, au départ et à l’arrivée d’une ligne entre Ouessant et le cap Lizard.</p>
<ul><li><b>1993</b> : premier détenteur, Bruno Peyron (catamaran Commodore Explorer), en un peu moins de 80 jours.</li><li><b>2017</b> : Francis Joyon et IDEC Sport, 40 j 23 h 30 min.</li><li><b>Janvier 2026</b> : <b>Thomas Coville</b> et l’équipage de <b>Sodebo Ultim 3</b> établissent le record en <b>40 jours 10 h 45 min 50 s</b>.</li></ul>`, src: [['Yacht.de : Sodebo bat le record', 'https://www.yacht.de/fr/regate/courses/trophee-jules-verne-un-triomphe-historique-sodebo-bat-le-record/'], ['Wikipédia : Trophée Jules-Verne', 'https://fr.wikipedia.org/wiki/Troph%C3%A9e_Jules-Verne']] }
],
/* Tableau des records (vérifiés le 2026-12-15) */
REC: [
 ['Tour du monde en équipage (Jules Verne)', 'Sodebo Ultim 3, Thomas Coville', '40 j 10 h 45 min 50 s', '2026'],
 ['Tour du monde en solitaire (multicoque)', 'François Gabart, Macif', '42 j 16 h 40 min 35 s', '2017'],
 ['Vendée Globe (monocoque, solitaire)', 'Charlie Dalin', '64 j 19 h 22 min 49 s', '2025'],
 ['Route du Rhum', 'Tom Laperche, SVR-Lazartigue', '6 j 13 h 27 min 40 s', '2026']
],
/* Quiz légendes : [question, options, bonne, explication, id fiche] */
LEGQ: [
 ['Sur quel bateau Éric Tabarly gagne-t-il la Transat anglaise de 1964 ?', ['Pen Duick II', 'Joshua', 'Spray', 'Suhaili'], 0, 'Pen Duick II, en 27 jours et 3 heures.', 'tabarly'],
 ['Pourquoi Bernard Moitessier est-il resté célèbre en 1969 ?', ['Il a abandonné une victoire probable pour continuer vers Tahiti', 'Il a gagné le premier Vendée Globe', 'Il a battu le record de l’Atlantique', 'Il a sauvé Tabarly'], 0, 'Il a quitté la course après le cap Horn « parce que je suis heureux en mer ».', 'moitessier'],
 ['Comment s’appelait le bateau de Moitessier ?', ['Joshua', 'Pen Duick', 'Pierre 1er', 'Spray'], 0, 'Joshua, en hommage à Joshua Slocum.', 'moitessier'],
 ['Qui est le premier à faire le tour du monde en solitaire sans escale ?', ['Robin Knox-Johnston', 'Éric Tabarly', 'Joshua Slocum', 'Bernard Moitessier'], 0, 'Knox-Johnston, sur Suhaili, retour le 22 avril 1969.', 'knox'],
 ['Qui réussit le premier tour du monde en solitaire (avec escales) ?', ['Joshua Slocum', 'Robin Knox-Johnston', 'Ellen MacArthur', 'Titouan Lamazou'], 0, 'Joshua Slocum sur Spray, de 1895 à 1898.', 'slocum'],
 ['Quelle est la première femme à gagner la Route du Rhum ?', ['Florence Arthaud', 'Isabelle Autissier', 'Ellen MacArthur', 'Justine Mettraux'], 0, 'Florence Arthaud en 1990, sur Pierre 1er.', 'arthaud'],
 ['Qu’a réussi Isabelle Autissier en 1991 ?', ['Premier tour du monde en solitaire en course bouclé par une femme', 'Victoire au Vendée Globe', 'Record du Trophée Jules Verne', 'Victoire à la Route du Rhum'], 0, 'Le BOC Challenge 1990-1991, avec escales.', 'autissier'],
 ['En combien de temps Ellen MacArthur fait-elle le tour du monde en solitaire en 2005 ?', ['Environ 71 jours', 'Environ 40 jours', 'Environ 109 jours', 'Environ 312 jours'], 0, '71 jours 14 h 18 min 33 s, record à l’époque.', 'macarthur'],
 ['Tous les combien part le Vendée Globe ?', ['Tous les 4 ans', 'Tous les ans', 'Tous les 2 ans', 'Tous les 5 ans'], 0, 'Tous les quatre ans, des Sables-d’Olonne.', 'vendee'],
 ['Qui détient le record du Vendée Globe ?', ['Charlie Dalin', 'Armel Le Cléac’h', 'Titouan Lamazou', 'François Gabart'], 0, 'Charlie Dalin, 64 jours 19 h 22 min 49 s (2024-2025).', 'vendee'],
 ['Qui a gagné le premier Vendée Globe (1989-1990) ?', ['Titouan Lamazou', 'Éric Tabarly', 'Michel Desjoyeaux', 'Philippe Poupon'], 0, 'Titouan Lamazou, en 109 jours.', 'vendee'],
 ['Quels sont les ports de départ et d’arrivée de la Route du Rhum ?', ['Saint-Malo et Pointe-à-Pitre', 'Les Sables-d’Olonne et Saint-Malo', 'Plymouth et Newport', 'Brest et Fort-de-France'], 0, 'De Saint-Malo à Pointe-à-Pitre, en Guadeloupe.', 'rhum'],
 ['Quel écart a séparé les deux premiers de la Route du Rhum 1978 ?', ['98 secondes', '98 minutes', '9 heures', '2 jours'], 0, 'Mike Birch devance Michel Malinovsky de 98 secondes.', 'rhum'],
 ['Qui gagne la Route du Rhum 2026 en battant le record ?', ['Tom Laperche', 'Charles Caudrelier', 'François Gabart', 'Thomas Coville'], 0, 'Tom Laperche, en 6 jours 13 h 27 min.', 'rhum'],
 ['Que récompense le Trophée Jules Verne ?', ['Le tour du monde en équipage le plus rapide', 'Le vainqueur du Vendée Globe', 'La plus longue course en solitaire', 'Le meilleur navigateur de l’année'], 0, 'Le tour du monde à la voile le plus rapide, en équipage et sans escale.', 'jv'],
 ['Quel équipage détient le Trophée Jules Verne depuis janvier 2026 ?', ['Sodebo Ultim 3 (Thomas Coville)', 'IDEC Sport (Francis Joyon)', 'Commodore Explorer (Bruno Peyron)', 'Banque Populaire V'], 0, '40 jours 10 h 45 min 50 s.', 'jv']
],
/* Pavillons du code international : [lettre, nom radio, signification, usage en régate (règles de course)] */
PAV: [
 ['A', 'Alfa', 'J’ai un plongeur en immersion : tenez-vous à distance et passez lentement.', ''],
 ['B', 'Bravo', 'Je charge, décharge ou transporte des marchandises dangereuses.', ''],
 ['C', 'Charlie', 'Oui (affirmatif).', 'Changement de la position de la marque suivante.'],
 ['D', 'Delta', 'Écartez-vous de moi : je manœuvre avec difficulté.', ''],
 ['E', 'Echo', 'Je viens sur tribord.', ''],
 ['F', 'Foxtrot', 'Je suis désemparé : communiquez avec moi.', ''],
 ['G', 'Golf', 'J’ai besoin d’un pilote. (Pêcheur : je relève mes filets.)', ''],
 ['H', 'Hotel', 'J’ai un pilote à bord.', ''],
 ['I', 'India', 'Je viens sur bâbord.', 'Signal préparatoire : règle « une minute » (contourner une extrémité de la ligne).'],
 ['J', 'Juliett', 'J’ai un incendie et des marchandises dangereuses à bord : tenez-vous à distance.', ''],
 ['K', 'Kilo', 'Je désire communiquer avec vous.', ''],
 ['L', 'Lima', 'Stoppez votre navire immédiatement.', 'Avis aux concurrents affiché, ou « venez à portée de voix ».'],
 ['M', 'Mike', 'Mon navire est stoppé et n’a plus d’erre.', 'Objet remplaçant une marque manquante.'],
 ['N', 'November', 'Non (négatif).', 'Toutes les courses ayant pris le départ sont annulées.'],
 ['O', 'Oscar', 'Un homme à la mer !', ''],
 ['P', 'Papa', 'Au port : tout le monde à bord, le navire va appareiller.', 'Signal préparatoire, envoyé 4 minutes avant le départ.'],
 ['Q', 'Quebec', 'Mon navire est indemne de maladie, je demande la libre pratique.', ''],
 ['R', 'Romeo', '« Reçu » : ne s’emploie pas seul en pavillon.', ''],
 ['S', 'Sierra', 'Je bats en arrière (machine en marche arrière).', 'Parcours réduit.'],
 ['T', 'Tango', 'Écartez-vous de moi : je chalute en bœuf (à deux bateaux).', ''],
 ['U', 'Uniform', 'Vous courez vers un danger.', 'Signal préparatoire : disqualification si dans le triangle de départ pendant la dernière minute.'],
 ['V', 'Victor', 'J’ai besoin d’assistance.', ''],
 ['W', 'Whiskey', 'J’ai besoin d’assistance médicale.', ''],
 ['X', 'X-ray', 'Arrêtez ce que vous faites et observez mes signaux.', 'Rappel individuel : un ou plusieurs bateaux sont partis trop tôt.'],
 ['Y', 'Yankee', 'Je chasse sur mon ancre.', 'Port du gilet obligatoire.'],
 ['Z', 'Zulu', 'J’ai besoin d’un remorqueur. (Pêcheur : je mets mes filets à l’eau.)', 'Signal préparatoire : pénalité de 20 % si dans le triangle pendant la dernière minute.']
],
PAVSRC: [['Wikipédia : Code international des signaux maritimes', 'https://fr.wikipedia.org/wiki/Code_international_des_signaux_maritimes'], ['World Sailing : règles de course à la voile', 'https://sailing.org/inside-world-sailing/rules-regulations/racingrules/']]
};
