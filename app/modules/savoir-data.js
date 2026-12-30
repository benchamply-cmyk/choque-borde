// Savoir voile : fiches originales, partagées par le navigateur (bibliothèque hors ligne) et le serveur (extraits donnés à l'IA).
// Deux niveaux à ne jamais mélanger : « verifie » = point lu dans une source citée ; « general » = usage marin courant, sans source dédiée.
// Aucune donnée personnelle, aucun texte recopié. Relecture par un professionnel non faite.
(function(root){
'use strict';
const VERIFIED='2026-12-30';
const sources=Object.freeze({
 ripam:['RIPAM, texte du SHOM (FFVoile)','https://competition.ffvoile.fr/media/qdrppcgy/ripam_2a.pdf'],
 meteofrance:['Météo-France, Guide marine (octobre 2022)','https://meteofrance.fr/sites/meteofrance.fr/files/files/editorial/Guide_marine_octobre2022.pdf'],
 d240:['Division 240, synthèse d’un cabinet d’avocats (novembre 2026)','https://kohenavocats.com/division-240-materiel-obligatoire-2026-verifier-avant-depart-controle/'],
 gilets:['Équipement de sécurité plaisance 2024 (FFVoile)','https://cfcl.ffvoile.fr/media/onlfrgcq/equipement-se-curité-plaisance-en-mer_4p-2024_0.pdf'],
 sp196:['Service-public, le 196 (juin 2025)','https://www.service-public.gouv.fr/particuliers/actualites/A18361?lang=en'],
 alerte:['Figaro Nautisme, appels d’urgence en mer (mai 2026)','https://figaronautisme.meteoconsult.fr/actus-nautisme-lifestyle/2026-05-02/79546-appels-durgence-en-mer-ce-que-tout-plaisancier-doit-savoir-avant-de-larguer-les-amarres'],
 vhfnc:['Affaires maritimes de Nouvelle-Calédonie, fiche VHF','https://dam.gouv.nc/sites/default/files/atoms/files/web_-_flyer_3_volets_-_fiche_vhf.pdf'],
 ccmm:['CCMM de Toulouse, modalités d’appel','https://www.rif.mer.gouv.fr/IMG/pdf/modalites_d_appel_du_ccmm_francais_de_purpan.pdf'],
 anfr:['ANFR, balises de détresse','https://Anfr.fr/fileadmin/user_upload/Balise_de_detresse_DEF_Web_Page_a_page.pdf'],
 snsm:['Conseils de la SNSM, homme à la mer (Figaro Nautisme)','https://figaronautisme.meteoconsult.fr/actus-nautisme-lifestyle/2024-09-18/63974-les-conseils-de-la-snsm-eviter-de-tomber-a-l-eau-recuperer-un-homme-a-la-mer'],
 maifmob:['MAIF, homme à la mer','https://www.maif.fr/vehicule-mobilite/guide-navigation-bateau/homme-mer'],
 msd:['Manuel MSD, hypothermie','https://www.msdmanuals.com/fr/accueil/lésions-et-intoxications/lésions-provoquées-par-le-froid/hypothermie'],
 froid:['Bateaux.com, hypothermie en mer','https://www.bateaux.com/article/50936/hypothermie-en-mer-reconnaitre-les-signes-et-eviter-l-erreur-qui-met-l-equipage-en-danger'],
 ryagaz:['RYA, gaz à bord','https://www.rya.org.uk/water-safety/gas-safety-on-boats'],
 ryaco:['RYA, monoxyde de carbone','https://www.rya.org.uk/water-safety/carbon-monoxide-safety/carbon-monoxide-safety-tips/'],
 ryaradeau:['RYA, radeau de survie','https://www.rya.org.uk/water-safety/safety-equipment/liferaft/'],
 feuuk:['Gouvernement britannique, feu à bord','https://www.gov.uk/government/publications/fire-safety-on-boats/fire-safety-on-boats-accessible-version'],
 nws:['NOAA, orages et bateaux','https://www.weather.gov/safety/safeboating-thunderstorms'],
 nhc:['NOAA, climatologie des cyclones','https://www.nhc.noaa.gov/climo/'],
 miteco:['Ministère espagnol MITECO, orques (avril 2026)','https://www.miteco.gob.es/es/prensa/ultimas-noticias/2026/marzo/-disminuyen-en-espana-las-interacciones-con-orcas--excepto-en-el.html'],
 orques:['Figaro Nautisme, orques (juillet 2026)','https://figaronautisme.meteoconsult.fr/actus-nautisme-lifestyle/2026-07-22/90642-orques-en-atlantique-faut-il-fuir-sarreter-ou-battre-en-marche-arriere'],
 eaux:['Figaro Nautisme, eaux noires et grises (août 2026)','https://figaronautisme.meteoconsult.fr/actus-nautisme-bateaux/2026-08-19/91425-eaux-noires-eaux-grises-ce-que-les-plaisanciers-doivent-vraiment-respecter'],
 quarts:['Figaro Nautisme, quarts en grande croisière (avril 2026)','https://figaronautisme.meteoconsult.fr/actus-nautisme-lifestyle/2026-04-08/87426-naviguer-sans-sepuiser-la-verite-sur-les-quarts-en-grande-croisiere'],
 maree:['MAIF, calcul de marée','https://www.maif.fr/vehicule-mobilite/guide-navigation-bateau/calcul-marees'],
 ancre:['Yachting Monthly, mouillage','https://www.yachtingmonthly.com/sailing-skills/anchoring-skills-expert-advice-to-improve-your-knowledge-87880'],
 north:['North Sails, barrer au près','https://northsails.com/sailing/en/2016/09/steering-upwind'],
 sail:['Sail Magazine, réglage de grand-voile','https://sailmagazine.com/diy/mainsail-trim-101/'],
 lagoon:['Lagoon, gros temps en multicoque','https://www.catamarans-lagoon.com/life-on-board/article/heavy-weather-right-course-action-multihulls'],
 yanmar:['Yanmar, manuel série JH-CR','https://www.yanmar.com/media/global/com/product/marinepleasure/sailBoatPropulsion/operationmanual/JH-CR_OPM_0AJHC-M00011.pdf'],
 victron:['Victron, manuel Lithium Battery Smart','https://www.victronenergy.com/media/pg/Lithium_Battery_Smart/en/operation.html']
});
const themes=Object.freeze({securite:'Sécurité et avaries',regles:'Règles et feux',meteo:'Météo et mer',navigation:'Navigation et marées',voiles:'Voiles et réglages',manoeuvres:'Manœuvres et mouillage',technique:'Moteur, énergie, technique',vie:'Vie à bord et traversée'});
// [id, thème, titre, mots-clés, points vérifiés, repères généraux, sources]
const raw=[
// --- Sécurité
['alerte','securite','Donner l’alerte : VHF, 196, Mayday, Pan Pan','vhf canal 16 70 asn mayday panpan securite detresse urgence cross 196 112 secours appel radio message',[
 'En mer, la VHF canal 16 est le moyen à privilégier : elle met en contact direct avec le CROSS. Le 196 est gratuit, 24 h/24, utile depuis la côte ou près d’elle. Le 18 ou le 112 servent pour une urgence à terre, sur le littoral.',
 'Mayday : danger immédiat pour la vie (homme à la mer, incendie, voie d’eau non maîtrisée, problème médical critique). Pan Pan : situation sérieuse sans danger vital immédiat (démâtage, gouverne, panne moteur). Sécurité : information sur un danger pour la navigation.',
 'Ordre du message : mot-clé répété 3 fois, nom du bateau, indicatif ou MMSI, position, nature du problème, nombre de personnes, éléments utiles. Rester ensuite à l’écoute.',
 'La touche ASN envoie l’identité et la position si la VHF est reliée au GPS et porte un MMSI.'],[
 'Le canal 70 est réservé à l’appel numérique : on n’y parle jamais. Après l’alerte ASN, passer le message vocal sur le 16.'],['sp196','alerte','vhfnc']],
['homme-mer','securite','Homme à la mer : réflexes et récupération','mob homme mer tombe chute personne eau bouee perche recuperation remonter palan drisse gilet longe',[
 'Dans l’ordre : crier « homme à la mer », lancer une bouée ou un objet flottant, arrêter le bateau, désigner une personne qui pointe la victime du doigt sans la quitter des yeux, presser la touche MOB et noter l’heure.',
 'Alerter sur le canal 16 en procédure Mayday, sans attendre d’avoir échoué à la récupérer.',
 'Remonter la personne la plus à plat possible, puis la garder allongée, surtout si elle a froid. Moyens : drisse, palan dédié ou palan de grand-voile, voile glissée sous la personne.',
 'Prévention : gilet, longe capelée la nuit et par mauvais temps, une main pour soi, une main pour le bateau.'],[
 'Moteur débrayé puis arrêté dès que la personne est à portée : l’hélice est un danger majeur.',
 'Se présenter au vent ou sous le vent de la victime dépend du bateau et de la mer : au vent, le bateau l’abrite mais dérive sur elle ; sous le vent, le risque de choc baisse mais elle peut s’éloigner. À décider et à essayer avant, avec le chef de bord.',
 'L’étape la plus sous-estimée est la remontée : le palan et son point d’accrochage doivent avoir été testés avec l’équipage le plus léger.'],['snsm','maifmob']],
['voie-eau','securite','Voie d’eau : trouver, réduire, pomper','voie eau fuite inondation cale pompe pinoche vanne passe coque presse etoupe colmatage coule',[],[
 'Donner l’alerte tôt, puis chercher l’origine : goûter l’eau (salée ou douce), fermer toutes les vannes, contrôler passe-coques, durites, ligne d’arbre, puits de quille ou de safran, puis les réservoirs d’eau douce.',
 'Le débit surprend : un trou de 5 cm de diamètre à 50 cm sous la flottaison laisse entrer environ 200 litres par minute (calcul théorique), bien plus qu’une pompe électrique de cale courante en conditions réelles.',
 'Réduire vaut mieux que pomper : pinoche, coussin ou voile plaqués et étayés, changement d’amure ou de gîte pour sortir la brèche de l’eau.',
 'Une pinoche attachée à chaque vanne et un plan des passe-coques affiché font gagner les premières minutes.'],[]],
['feu','securite','Feu à bord : moteur, cuisine, électricité','feu incendie fumee extincteur couverture brule flamme cuisine moteur electrique',[
 'Compartiment moteur : garder capots et portes fermés pour priver le feu d’air. Ne combattre un feu que si c’est sans danger et avec un extincteur que l’on sait utiliser ; sinon évacuer.',
 'La poudre forme un nuage qui gêne la respiration et la vue dans un espace fermé.',
 'Placer les extincteurs près des sorties, de la cuisine et du moteur ; contrôler pression, goupille et date.'],[
 'Couper ce qui alimente le feu : gaz à la bouteille, carburant, coupe-batteries. Utiliser l’orifice d’extinction du capot moteur s’il existe.',
 'Huile de cuisson : couverture antifeu posée doucement et source coupée, jamais d’eau.',
 'Alerter et préparer l’abandon en même temps que la lutte : un feu de composite peut devenir incontrôlable en quelques minutes.'],['feuuk']],
['gaz','securite','Gaz de bord : odeur, fuite, prévention','gaz butane propane gpl bouteille fuite odeur detendeur cuisiniere explosion',[
 'Le butane et le propane sont plus lourds que l’air : une fuite descend et s’accumule dans les fonds.',
 'Odeur de gaz : fermer la bouteille, éteindre toute flamme, ne toucher à aucun interrupteur électrique, aérer en créant un courant d’air et évacuer si possible. Ne pas réutiliser l’installation avant contrôle par une personne compétente.',
 'Ne jamais chercher une fuite avec une flamme : utiliser un liquide détecteur.',
 'Fermer la bouteille quand le gaz ne sert pas ; vérifier que l’évacuation du coffre à gaz n’est pas bouchée.'],[
 'La pompe de cale et son contacteur automatique sont des interrupteurs électriques : ne pas les actionner pour « vider » du gaz.'],['ryagaz','feuuk']],
['monoxyde','securite','Monoxyde de carbone : le gaz qu’on ne sent pas','co monoxyde carbone chauffage intoxication mal tete detecteur ventilation groupe',[
 'Incolore et sans odeur. Premiers signes : mal de tête, vertiges, fatigue, nausées, faciles à confondre avec le mal de mer.',
 'Signes d’un appareil défectueux : flamme jaune ou orange, traces noires, condensation excessive.',
 'Ne pas chauffer la cabine avec la cuisinière, garder les aérations libres et installer un détecteur sonore adapté à la marine. Le cockpit ouvert n’est pas une garantie, surtout à l’arrière d’un bateau à moteur lent.'],[
 'Plusieurs personnes malades en même temps et au même endroit : penser au CO, sortir tout le monde à l’air, couper la source et demander un avis médical.'],['ryaco','feuuk']],
['hypothermie','securite','Hypothermie : reconnaître et réchauffer','froid hypothermie frisson rechauffer noyade eau froide couverture victime',[
 'Il y a hypothermie sous 35 °C de température centrale. Frissons et maladresse d’abord, puis confusion et parole difficile. Des frissons qui cessent sont un signe grave, pas une amélioration.',
 'Manipuler doucement et garder à l’horizontale : un geste brusque peut dérégler le cœur. Sécher, remplacer les vêtements mouillés, isoler aussi la tête et le cou.',
 'Boisson chaude seulement si la personne est pleinement consciente. Pas de douche ni de bain chaud : un réchauffement brutal est dangereux.',
 'Demander un avis médical par le CROSS dès que la personne est confuse, somnolente ou ne frissonne plus.'],[
 'Ni alcool, ni friction des membres.'],['msd','froid','ccmm']],
['medical','securite','Avis médical en mer : joindre le CCMM','medecin medical blessure maladie ccmm toulouse pharmacie douleur fievre telephone satellite consultation',[
 'Le Centre de consultation médicale maritime (Toulouse) répond 24 h/24 en urgence. Passer par le CROSS : VHF canal 16, « Pan Pan, médical », ou 196 près des côtes. Par satellite : +33 5 34 39 33 33.',
 'Hors zone de couverture française, le CROSS Gris-Nez est joignable au +33 3 21 87 21 87.',
 'Préparer nom du bateau, indicatif, MMSI, position et nature de la demande.'],[
 'Noter aussi avant d’appeler : âge, antécédents, allergies, traitements, heure de début, évolution, température, pouls, conscience, et le contenu exact de la pharmacie. Les médicaments et les doses relèvent du médecin, pas de Hadock.',
 'Numéros à afficher à la table à cartes et à revérifier avant chaque traversée.'],['ccmm']],
['abandon','securite','Abandon et radeau de survie','radeau survie abandon evacuer sac grab bag percuter bosse naufrage couler balise',[
 'La bosse du radeau doit être amarrée à un point solide avant la mise à l’eau : c’est elle qui déclenche le gonflage. Mettre l’ancre flottante du radeau à l’eau dès que possible.',
 'Monter depuis l’eau avec un gilet gonflé et des vêtements mouillés est très difficile. Le radeau est lourd : prévoir qui peut le déplacer, y compris l’équipier le moins fort.',
 'Faire réviser le radeau par un agent agréé, selon le constructeur. Une annexe est un très mauvais substitut par mer formée.'],[
 'On quitte un bateau quand il coule ou brûle, pas parce qu’il est inconfortable : un voilier à flot est plus visible et plus protecteur qu’un radeau.',
 'Embarquer à sec si possible, gilets et vêtements chauds sur soi. À emporter : balise, VHF portable, eau, fusées, couvertures, traitements personnels.'],['ryaradeau']],
['balises','securite','Balises EPIRB, PLB et AIS','balise epirb plb rls 406 cospas sarsat ais mmsi enregistrement detresse satellite anfr',[
 'EPIRB (balise du bateau) : déclenchement automatique ou manuel, au moins 48 h d’émission. PLB (balise portée) : manuelle, au moins 24 h. Les deux alertent par satellite sur 406 MHz et guident les secours sur 121,5 MHz.',
 'Enregistrement : auprès de l’ANFR si la balise est codée avec le MMSI du bateau, sinon sur registre406.cnes.fr. Tenir les informations à jour.',
 'Même une brève activation alerte les secours. Retirer ou neutraliser la balise d’un bateau mis au rebut.'],[
 'Une balise AIS personnelle prévient les bateaux proches équipés d’AIS ; elle ne remplace pas une balise satellite.',
 'Déclenchement par erreur : prévenir aussitôt le CROSS.'],['anfr']],
['materiel-240','securite','Matériel obligatoire en France (Division 240)','division 240 materiel obligatoire securite armement zone cotier hauturier semi basique gilet reglementation controle abri milles',[
 'La zone se compte en milles d’un abri. Moins de 2 milles : gilet de performance 50 par personne, dispositif lumineux, extincteurs selon le manuel du bateau, assèchement, remorquage, ligne de mouillage (avec dispenses).',
 '2 à 6 milles : en plus, gilets de performance 100, repérage d’une personne tombée à l’eau, trois feux rouges à main, compas magnétique.',
 '6 à 60 milles : en plus, gilets de performance 150, VHF fixe, radeau pour tous, matériel de navigation, livre des feux, journal de bord, réception météo, trousse de secours, projecteur ; harnais et longe pour les voiliers.',
 'Au-delà de 60 milles : en plus, balise EPIRB et VHF portative étanche, exigences renforcées pour le radeau.',
 'Enfants de 30 kg au plus : gilet de performance 100 au minimum, porté en permanence. Les fusées parachute et les fumigènes ne sont plus obligatoires.',
 'Texte modifié par l’arrêté du 21 mai 2026, en vigueur depuis le 7 juin 2026 : une liste plus ancienne peut être périmée.'],[
 'Résumé, pas la liste complète : contrôler le texte consolidé sur Légifrance. Un bateau sous pavillon étranger, en location ou en course peut relever d’autres règles.'],['d240','gilets']],
['orques','securite','Orques : côtes ibériques et golfe de Gascogne','orque orca interaction safran gibraltar portugal espagne galice cadix gascogne',[
 'Consigne du ministère espagnol (avril 2026) : ne pas arrêter le bateau, à la voile comme au moteur, et se diriger vers la côte ou des eaux moins profondes si c’est sans danger. L’ancienne consigne « tout arrêter » est abandonnée.',
 'Rester loin des bordés, dans une zone sûre. Prévenir le centre de secours sur le canal 16. Les moyens de dissuasion qui blessent ou dérangent les animaux sont interdits.',
 'Vigilance accrue d’avril à octobre. Consulter les cartes de risque et suivre la côte au plus près que la sécurité permet.',
 'L’efficacité de la marche arrière, du sable et des répulsifs sonores n’est pas démontrée.'],[
 'Avant la zone : barre de secours essayée, cloisons et trappes de safran vérifiées, moyen de colmatage prêt. Les consignes évoluent chaque année : revérifier avant le départ.'],['miteco','orques']],
['gouverne','securite','Perte de barre ou de safran','safran barre secours franche gouverne drosse avarie rupture direction',[],[
 'Distinguer deux pannes : la transmission (drosses, vérin, secteur) laisse le safran utilisable avec la barre franche de secours ; la perte du safran impose de gouverner autrement.',
 'Si la mèche a bougé, contrôler tout de suite une éventuelle voie d’eau.',
 'Réduire la toile et ralentir. Gouverner par l’équilibre des voiles, en remorquant une traîne ou des bouts réglés d’un bord à l’autre, ou avec les deux moteurs sur un catamaran.',
 'Essayer la barre de secours au port, en charge : beaucoup butent sur un équipement de cockpit.'],[]],
['dematage','securite','Démâtage','mat demate hauban greement tombe coupe cable espar',[
 'Sans danger vital immédiat, un démâtage relève d’un message Pan Pan sur le canal 16.'],[
 'Compter et soigner l’équipage d’abord. Le bateau roule plus vite et plus fort sans mât.',
 'Un mât à l’eau peut percer la coque : le ramener et le saisir si c’est possible sans risque, sinon le libérer en retirant les axes ou en coupant les haubans.',
 'Ne pas démarrer le moteur avant d’avoir vérifié qu’aucun bout ni câble ne traîne près de l’hélice.',
 'L’antenne VHF part avec le mât : prévoir une antenne de secours et une VHF portable.'],['alerte']],
['echouement','securite','Échouement','echoue talonne toucher fond rocher quille sable haut maree',[],[
 'Vérifier l’équipage, puis les fonds et les boulons ou le puits de quille avant toute manœuvre : se dégager d’un rocher avec une coque percée peut faire couler le bateau.',
 'Noter l’heure et l’état de la marée. À marée montante, porter une ancre vers le large et attendre. À marée descendante, il reste très peu de temps ; sinon préparer la coque à se poser.',
 'Voilier monocoque sur fond mou : la gîte réduit le tirant d’eau. Voiles affalées si elles poussent vers le danger.',
 'Moteur : surveiller la température, la prise d’eau aspire facilement sable et vase. Faire contrôler la structure ensuite, même sans dégât visible.'],[]],
['longe','securite','Gilet, harnais et ligne de vie','gilet harnais longe ligne vie capeler nuit pont securite equipier gonflable',[
 'Vérifier l’état des lignes de vie, de la longe et des points de fixation ; s’attacher la nuit et par mauvais temps.',
 'Performances usuelles : 100 jusqu’à 6 milles d’un abri, 150 pour toutes les zones.'],[
 'Se longer court et au centre : l’objectif est de ne pas passer par-dessus bord, pas d’être remorqué. S’attacher avant de sortir de la descente.',
 'Contrôler régulièrement cartouche, percuteur, date et sangle sous-cutale : sans elle, le gilet remonte au-dessus de la tête.'],['snsm','gilets']],
// --- Règles
['veille','regles','Veille et risque d’abordage','veille abordage cargo relevement collision risque constant ais vitesse ripam',[
 'Règle 5 : veille visuelle et auditive permanente, par tous les moyens disponibles.',
 'Règle 7 : un relèvement qui ne change pas alors que la distance diminue signale un risque d’abordage. En cas de doute, le risque existe.',
 'Règle 8 : manœuvrer tôt, franchement et de façon visible ; éviter une suite de petites corrections.'],[
 'Un cargo à 20 nœuds parcourt 3 milles en 9 minutes. L’AIS aide, mais beaucoup de bateaux n’en ont pas et la position transmise peut être fausse.'],['ripam']],
['priorite-voile','regles','Priorités entre voiliers','priorite voilier babord tribord amure au vent sous le vent croisement ripam regle 12',[
 'Règle 12, amures différentes : le voilier bâbord amure (vent reçu par bâbord) s’écarte.',
 'Même amure : le voilier au vent s’écarte de celui sous le vent.',
 'Bâbord amure et doute sur l’amure d’un voilier au vent : s’écarter.',
 'Le rattrapant s’écarte toujours, même à la voile (règle 13).'],[
 'Moteur embrayé, même voiles hautes, le bateau est un navire à propulsion mécanique. Le navire privilégié doit lui aussi manœuvrer si l’autre ne fait rien. En régate, d’autres règles s’ajoutent.'],['ripam']],
['priorite-moteur','regles','Priorités au moteur et ordre des navires','priorite moteur croisement tribord face rattrapage peche cargo hierarchie regle 15 18 ripam',[
 'Routes directement opposées au moteur : chacun vient sur tribord (règle 14).',
 'Routes qui se croisent au moteur : celui qui voit l’autre sur son tribord s’écarte et évite de passer devant (règle 15).',
 'Rattrapage : on est rattrapant quand on arrive de plus de 22,5° sur l’arrière du travers de l’autre ; on s’écarte jusqu’à être clair (règle 13).',
 'Règle 18 : le navire à moteur s’écarte du voilier ; tous deux s’écartent du navire en pêche, de celui à capacité de manœuvre restreinte et de celui qui n’est pas maître de sa manœuvre. Un bateau qui pêche à la traîne n’est pas « en pêche » au sens du règlement (règle 3).'],[
 'Face à un grand navire en chenal, la priorité théorique du voilier ne s’applique pas (règle 9).'],['ripam']],
['chenal-dst','regles','Chenaux et dispositifs de séparation du trafic','chenal dst separation trafic rail traverser cargo couper regle 9 10 zone cotiere',[
 'Chenal étroit : tenir la droite. Un bateau de moins de 20 m ou un voilier ne doit pas gêner un navire qui ne peut naviguer que dans le chenal (règle 9).',
 'Dispositif de séparation : suivre la voie dans son sens, ou la couper cap perpendiculaire au trafic (règle 10).'],[
 'C’est le cap qui doit être perpendiculaire, pas la route sur le fond : on ne compense pas le courant, pour rester le moins longtemps possible dans la voie.',
 'Des règles locales s’ajoutent (services de trafic, écoute VHF) : consulter la carte et les instructions nautiques.'],['ripam']],
['feux-voilier','regles','Feux et marques de son voilier','feu tricolore mat poupe cote mouillage nuit cone marque boule moteur feux navigation',[
 'À la voile : feux de côté et de poupe. Sous 20 m, ils peuvent être réunis en un feu tricolore en tête de mât.',
 'Au moteur, même voiles hautes : feu blanc de tête de mât vers l’avant, feux de côté et feu de poupe. De jour, à la voile et au moteur : cône pointe en bas.',
 'Au mouillage, sous 50 m : un feu blanc visible sur tout l’horizon ; de jour, une boule noire à l’avant.',
 'Secteurs : côté 112,5° chacun, poupe 135°, tête de mât 225°.'],[
 'Erreur courante : laisser le tricolore allumé au moteur avec les feux de pont. Un seul jeu à la fois.'],['ripam']],
['feux-autres','regles','Reconnaître les autres navires la nuit','feu nuit identifier rouge blanc vert peche chalut remorqueur restreint non maitre cargo',[
 'Deux feux rouges superposés : non maître de sa manœuvre. Rouge, blanc, rouge : capacité de manœuvre restreinte.',
 'Navire de 50 m et plus au moteur : deux feux blancs de mât, celui de l’arrière plus haut ; leur alignement indique son cap.',
 'Mouillage : feu blanc à l’avant et un second plus bas à l’arrière sur les grands navires.',
 'Vert sur blanc : chalutier. Rouge sur blanc : autre pêche.'],[
 'Voir à la fois le rouge et le vert d’un navire signifie qu’il vient droit sur soi.',
 'Deux ou trois feux blancs verticaux à l’avant : remorquage, ne jamais passer entre remorqueur et remorqué.'],['ripam']],
['brume','regles','Brume : conduite et signaux sonores','brouillard brume visibilite reduite corne son signal sonore radar regle 19 35',[
 'Vitesse de sécurité et moteur prêt. Entre navires qui ne se voient pas, les priorités habituelles ne jouent pas : chacun applique la règle 19.',
 'Signal entendu sur l’avant du travers : réduire au minimum gouvernable, au besoin s’arrêter.',
 'À la voile : un son long et deux brefs, au moins toutes les 2 minutes. Au moteur avec erre : un son long ; arrêté sans erre : deux sons longs.',
 'Météo-France parle de brume quand la visibilité passe sous 0,5 mille.'],[
 'Allumer les feux, hisser le réflecteur radar, mettre les gilets, écouter moteur coupé par moments, sortir des routes de cargos vers des petits fonds sûrs.'],['ripam','meteofrance']],
['signaux','regles','Signaux de manœuvre au sifflet','son bref corne sifflet signal manoeuvre tribord babord arriere doute regle 34',[
 'Un son bref : je viens sur tribord. Deux : je viens sur bâbord. Trois : je bats en arrière.',
 'Au moins cinq sons brefs et rapides : je ne comprends pas vos intentions ou je doute que vous manœuvriez assez.'],[],['ripam']],
['balisage','regles','Balisage : latérales et cardinales (région A)','balise bouee cardinale laterale aism danger isole eaux saines chenal rouge vert region a b',[],[
 'Région A (Europe, Afrique, majeure partie de l’Asie) : en venant du large, rouge cylindrique à bâbord, vert conique à tribord. Région B (Amériques, dont les Antilles, Japon, Corée, Philippines) : couleurs inversées, formes identiques.',
 'Cardinales : passer du côté qui donne son nom à la marque. Feux blancs scintillants : Nord continu, Est 3, Sud 6 plus un long, Ouest 9, comme un cadran d’horloge.',
 'Danger isolé : noir et rouge, deux sphères, deux éclats. Eaux saines : bandes verticales rouges et blanches. Marque spéciale : jaune.',
 'Arrivée aux Antilles : revoir la région B avant l’atterrissage, l’erreur est classique après une transat.'],[]],
// --- Météo
['beaufort','meteo','Échelle de Beaufort et état de la mer','beaufort force vent noeuds echelle mer agitee forte douglas houle vitesse',[
 'Vent moyen en nœuds : force 4 de 11 à 16 ; 5 de 17 à 21 ; 6 de 22 à 27 ; 7 (grand frais) de 28 à 33 ; 8 (coup de vent) de 34 à 40 ; 9 de 41 à 47 ; 10 (tempête) de 48 à 55 ; 11 de 56 à 63 ; 12 au-delà.',
 'Mer : peu agitée de 0,5 à 1,25 m ; agitée de 1,25 à 2,5 m ; forte de 2,5 à 4 m ; très forte de 4 à 6 m ; grosse de 6 à 9 m.',
 'En mer, les rafales peuvent dépasser le vent moyen de 40 à 50 %.'],[
 'L’effort du vent varie comme le carré de sa vitesse : de 20 à 28 nœuds, il double.'],['meteofrance']],
['bulletin','meteo','Lire un bulletin marine et un BMS','bulletin bms meteo france avis grand frais coup vent rafales hauteur significative prevision vagues',[
 'BMS côte : à partir de force 7. BMS large et grand large : à partir de force 8. Le vent annoncé est une moyenne sur 10 minutes à 10 m de hauteur.',
 'Rafales : 10 à 15 nœuds au-dessus du moyen ; fortes rafales : 15 à 25 ; violentes rafales : plus de 25.',
 'La hauteur annoncée est la hauteur significative, moyenne du tiers des vagues les plus hautes. La mer totale additionne houle et mer du vent.',
 'Bulletin côte trois fois par jour, large deux fois par jour.'],[
 'Des vagues isolées proches du double de la hauteur significative sont normales sur une longue période.',
 'Lire dans l’ordre : BMS, situation générale et évolution, zone, tendance. Vérifier la date, l’heure (UTC ou locale) et comparer avec le baromètre du bord.'],['meteofrance']],
['fronts','meteo','Dépression et passage de fronts','depression front chaud froid cirrus pluie bascule rotation pression traine ciel nuage',[],[
 'Hémisphère nord, dépression passant au nord du bateau. À l’approche du front chaud : cirrus puis voile, baromètre en baisse, vent de sud qui fraîchit, pluie continue.',
 'Secteur chaud : air doux, plafond bas, vent de sud-ouest assez régulier. Front froid : grains, rafales, bascule franche à l’ouest ou au nord-ouest, puis pression en hausse et ciel de traîne.',
 'La mer devient croisée et désordonnée après la bascule : la phase la plus dure est souvent juste derrière le front froid.',
 'Dos au vent dans l’hémisphère nord, les basses pressions sont à gauche (loi de Buys-Ballot) ; c’est l’inverse dans le sud.'],[]],
['barometre','meteo','Suivre le baromètre','barometre pression hpa baisse hausse chute tendance',[],[
 'La tendance compte plus que la valeur. Noter la pression à chaque quart, à heures fixes.',
 'Aux latitudes moyennes, une baisse d’environ 1 hPa par heure pendant trois heures annonce un renforcement sérieux ; davantage, un coup de vent proche.',
 'Une remontée brutale derrière un front amène aussi du vent fort.',
 'Sous les tropiques, la pression oscille naturellement de 2 à 3 hPa deux fois par jour. Une baisse qui sort de ce rythme est un signal d’alerte cyclonique.'],[]],
['brises','meteo','Brises thermiques et effets de côte','brise thermique terre mer cote pointe effet venturi catabatique ile devent',[],[
 'Brise de mer : naît en fin de matinée par beau temps, culmine l’après-midi, tourne à droite dans l’hémisphère nord. Brise de terre : plus faible, la nuit et au petit matin.',
 'Caps, détroits et couloirs entre îles accélèrent le vent, parfois d’une force ou deux. Sous le vent d’un relief, alternance de calmes et de rafales violentes.',
 'Un mouillage tenable le jour peut devenir exposé quand la brise de terre ou un vent catabatique se lève.'],[]],
['orage','meteo','Orage et foudre','orage foudre eclair tonnerre cumulonimbus electronique impact',[
 'Orages prévus : rester à terre. Déjà en mer : gagner tôt un abri.',
 'Dans une cabine, rester à l’intérieur sans toucher métal ni appareils électriques. Sans cabine, se tenir le plus bas possible.'],[
 'Avant l’arrivée : réduire la toile, rentrer les lignes, mettre une VHF portable et un GPS dans une boîte métallique fermée (le four sert souvent, à condition qu’il soit éteint et que tout le monde le sache).',
 'Après un impact : compter l’équipage, contrôler les passe-coques et les fonds, puis se méfier du compas et de l’électronique.'],['nws']],
['grains','meteo','Grains sous les alizés','grain squall alize nuit nuage rafale pluie radar tropical',[
 'Un grain est un coup de vent violent, limité à quelques minutes.'],[
 'Reconnaître la base sombre et le rideau de pluie ; la nuit, le radar et la disparition des étoiles à l’horizon.',
 'La rafale arrive souvent avant la pluie, avec une bascule. Réduire avant, pas pendant. Beaucoup d’équipages prennent un ris systématique pour la nuit.',
 'Au portant, préparer de quoi abattre et enrouler vite. Après le grain, un calme mou est fréquent : attendre avant de renvoyer.'],['meteofrance']],
['cyclones','meteo','Saison cyclonique et transat des alizés','cyclone ouragan saison transat alizes antilles atlantique canaries depart novembre traversee cap vert route',[
 'Atlantique nord : saison du 1er juin au 30 novembre, pic vers le 10 septembre, l’essentiel entre mi-août et mi-octobre. Moyenne 1991-2020 : 14 tempêtes nommées, 7 ouragans, 3 majeurs.'],[
 'Usage courant vers les Antilles : descendre aux Canaries ou au Cap-Vert à l’automne, puis partir de fin novembre à janvier, quand les alizés sont établis. Retour vers l’Europe par les Açores plutôt en mai-juin.',
 'Un cyclone hors saison reste possible : bulletins quotidiens pendant toute la traversée. Vérifier aussi les clauses de zone et de dates de l’assurance.'],['nhc']],
['mer-formee','meteo','Vagues, vent contre courant et hauts-fonds','vague deferlante courant contre barre haut fond clapot mer houle periode',[],[
 'Vent contre courant : la mer se raidit et se creuse, sans que le vent forcisse. Dans un raz ou un estuaire, l’heure de passage compte plus que la force du vent.',
 'La houle se cabre et déferle quand le fond remonte : éviter hauts-fonds et entrées de port exposées, même par vent modéré.',
 'Une vague dangereuse est raide et déferlante, pas seulement haute. La période annoncée est donc aussi importante que la hauteur.'],[]],
// --- Navigation
['maree','navigation','Calculer une hauteur d’eau : règle des douzièmes','maree douzieme hauteur eau marnage pleine basse mer pied pilote sonde zero coefficient shom',[
 'Diviser la durée entre basse et pleine mer en six parts, et le marnage en douze : l’eau varie de 1, 2, 3, 3, 2 puis 1 douzième.',
 'Pied de pilote usuel : 0,30 à 0,50 m, à augmenter selon la houle et le fond.',
 'Vérifier le fuseau horaire de l’annuaire avant tout calcul.'],[
 'Exemple : basse mer 1,0 m, pleine mer 7,0 m, marnage 6 m, douzième 0,5 m. À la fin de la 3e part, l’eau a monté de 6 douzièmes : hauteur 4,0 m.',
 'Hauteur d’eau réelle = sonde de la carte + hauteur de marée (une sonde soulignée se retranche). Nécessaire = tirant d’eau + pied de pilote.',
 'La règle est fausse là où la marée est déformée (Solent, Manche orientale, certains estuaires). Une haute pression de 10 hPa de plus que la normale abaisse le niveau d’environ 10 cm.'],['maree']],
['caps','navigation','Convertir un cap : compas, magnétique, vrai','cap compas vrai magnetique declinaison deviation variation derive conversion route',[],[
 'Variation W = déclinaison D (carte, à actualiser) + déviation d (courbe du compas). Est compté positif, ouest négatif.',
 'Cap vrai = cap compas + W. Du cap vrai au cap compas, on retranche W.',
 'Exemple : cap compas 090°, D = 3° ouest, d = 1° est : W = −2°, cap vrai 088°.',
 'Ajouter ensuite la dérive due au vent pour la route surface, puis le courant pour la route fond. Téléphone, enceinte ou outil posé près du compas faussent la déviation.'],[]],
['estime','navigation','Estime, distance, vitesse, temps','estime distance vitesse temps eta calcul noeud mille duree arrivee formule',[],[
 'Temps en minutes = distance en milles × 60 / vitesse en nœuds. Exemple : 18 milles à 5,5 nœuds = 196 minutes, soit 3 h 16.',
 'Un mille = 1 852 m = une minute de latitude (échelle verticale de la carte, à la hauteur du bateau).',
 'Vitesse fond = vitesse surface plus ou moins le courant. Au près, la distance parcourue dépasse la route directe d’environ 40 % avec des virements à 90°.',
 'Noter heure, position, cap et loch dans le journal toutes les heures au large : c’est ce qui reste quand l’électronique s’arrête.'],[]],
['point','navigation','Faire le point sans GPS','point relevement amer alignement compas gps panne position triangulation sonde',[],[
 'Trois amers identifiés, écartés d’environ 60° : relever en dernier celui qui défile le plus vite (le plus au travers). Corriger la déclinaison avant de tracer.',
 'Un grand triangle trahit une erreur d’amer ou de correction. Se placer du côté le plus dangereux.',
 'Un alignement est la ligne de position la plus fiable : sans calcul ni compas. La sonde corrigée de la marée confirme.',
 'Panne ou position GPS incohérente : comparer avec l’estime, un second récepteur et un relèvement avant de modifier la route.'],[]],
['atterrissage','navigation','Préparer un atterrissage de nuit','atterrissage nuit phare arrivee entree port feu portee inconnu approche',[],[
 'Port inconnu, de nuit, avec du vent portant à la côte : attendre au large le jour est une vraie option, pas un échec.',
 'Préparer une fiche : feux dans l’ordre d’apparition avec couleur, rythme et période, alignements, dangers, route de dégagement, canal VHF.',
 'Portée géographique d’un feu en milles, environ : 2,1 × (racine de la hauteur du feu + racine de la hauteur de l’œil), en mètres. Feu de 36 m vu de 4 m : environ 17 milles, si sa puissance et la visibilité le permettent.',
 'Chronométrer les rythmes. Les lumières de la ville masquent les feux de port.'],[]],
['cartographie','navigation','Limites du traceur et des cartes','traceur carte electronique zoom gps decalage erreur mise jour ais navionics papier',[],[
 'Zoomer sur toute la route : un haut-fond peut disparaître à petite échelle. Lire la date et la qualité des levés.',
 'Dans certaines zones, la carte est décalée de plusieurs centaines de mètres par rapport au GPS : naviguer à vue, au radar et au sondeur près des côtes mal levées.',
 'Garder un moyen indépendant du bord : tablette chargée avec cartes téléchargées ou papier, compas de relèvement.'],[]],
// --- Voiles
['allures','voiles','Allures, amures, lofer et abattre','allure pres travers largue grand portant vent arriere amure lofer abattre angle debutant',[],[
 'Angles usuels par rapport au vent réel : près environ 45°, travers 90°, largue autour de 120°, grand largue autour de 150°, vent arrière 180°. Un croiseur chargé remonte moins bien.',
 'Lofer rapproche l’étrave du vent, abattre l’en éloigne. L’amure est le bord d’où vient le vent.',
 'En lofant, on borde ; en abattant, on choque. Principe de départ : choquer jusqu’à la limite du faseyement, puis reprendre juste assez.'],[]],
['vent-apparent','voiles','Vent réel, vent apparent','vent apparent reel vitesse anemometre portant piege girouette',[],[
 'Le vent apparent, celui que sentent les voiles, combine le vent réel et le vent créé par la vitesse. Il est plus fort au près et plus faible au portant.',
 'Piège : 22 nœuds réels à 7 nœuds plein vent arrière donnent 15 nœuds apparents. En lofant au travers, on en ressent aussitôt environ 23. Décider de la voilure sur le vent réel.',
 'Une risée fait adonner l’apparent ; une accélération du bateau le fait refuser.'],[]],
['penons','voiles','Penons et réglage de la voile d’avant','penon genois foc chariot ecoute reglage pres faseye deventer interieur exterieur',[
 'Au près, les deux penons horizontaux : bien réglé. Penon au vent (intérieur) qui décolle : trop près du vent, abattre un peu. Penon sous le vent (extérieur) qui décroche : trop abattu ou trop bordé.',
 'Dans le clapot, abattre de quelques degrés et choquer légèrement pour garder de la vitesse.',
 'Reculer le chariot ouvre le haut de la voile et réduit la puissance.'],[
 'Régler le chariot avec les penons du haut et du bas : si le haut décroche au vent en premier, avancer le chariot ; si c’est le bas, le reculer.'],['north']],
['grand-voile','voiles','Régler la grand-voile : vrillage et creux','grand voile gv chariot hale bas ecoute creux vrillage chute bordure drisse pataras latte',[
 'Départ au près : latte du haut à peu près parallèle à la bôme. Si le penon de chute du haut disparaît sous le vent, la chute est trop fermée : redonner du vrillage.',
 'Vent fort : voile plate (drisse ou cunningham, bordure, pataras). Vent faible : plus de creux et moins de tension.',
 'Creux usuel en croisière autour de 15 %, placé entre 40 et 50 % en arrière du guindant.'],[
 'Au près, l’écoute ferme la chute et le chariot place la bôme en changeant peu le vrillage. Au portant, le hale-bas prend le relais.'],['sail']],
['surpuissance','voiles','Trop de puissance : gîte et barre ardente','gite barre ardente dure puissance surtoile lof depart choquer aplatir auloffee',[
 'Remèdes rapides au près : lofer légèrement, descendre le chariot de grand-voile. Remèdes durables : aplatir les voiles, reculer le chariot de génois, augmenter le vrillage.',
 'Si l’on lutte avec la barre ou que le livet est dans l’eau, il faut aplatir puis réduire.'],[
 'Barre ardente : le bateau veut lofer. Un peu est utile ; au-delà de 5 à 10° d’angle de barre en permanence, le safran freine. Réduire d’abord la grand-voile. Barre molle : trop de toile devant.',
 'La vitesse baisse rarement après un ris pris à temps : le bateau se redresse et dérive moins.'],['north','sail']],
['ris','voiles','Prendre un ris : quand et comment','ris reduire voilure reduction toile bosse drisse arisage nuit quand force',[
 'Vent qui monte : aplatir d’abord, puis réduire si le bateau reste surpuissant.'],[
 'Le bon moment est quand on y pense. Le seuil vient du manuel du bateau ou du voilier, pas d’une règle universelle ; le noter au poste de barre. Anticiper avant la nuit, un cap ou un front.',
 'Séquence type : lofer au près serré, choquer écoute et hale-bas, soutenir la bôme, mollir la drisse, crocher ou border l’amure, étarquer la drisse, border la bosse de chute, reprendre hale-bas et écoute.',
 'Contrôler que la bosse tire vers l’arrière autant que vers le bas, et que les garcettes ne portent pas l’effort.',
 'Au portant, la voile plaque sur les haubans : mieux vaut réduire plus tôt.'],['sail']],
['catamaran','voiles','Catamaran : les différences qui comptent','catamaran multicoque cata coques gite toile chavirage moteurs etraves enfourner lagoon',[
 'Le danger vient souvent de la mer plus que du vent. Ralentir pour que les étraves ne plongent pas ; au portant, traîner une aussière peut aider.',
 'Réduire la grand-voile en premier : cela abaisse le centre de poussée et limite le tangage. Garder une petite voile au portant pour rester manœuvrant.',
 'Au travers, garder l’écoute de grand-voile en main pour choquer vite.',
 'La cape est difficile à tenir sur un multicoque, à cause du fardage.'],[
 'Pas de gîte, donc pas d’alarme naturelle : on réduit aux chiffres du tableau constructeur, en se fondant sur les rafales et le vent réel, pas sur le ressenti.',
 'Au port, deux moteurs écartés font pivoter sur place, mais le fardage est important. Au mouillage, une patte d’oie est indispensable.',
 'Rester léger : la surcharge augmente les chocs sous la nacelle et les efforts.'],['lagoon']],
['portant','voiles','Portant : empannage involontaire et roulis','portant vent arriere empannage retenue frein bome tangon roulis ciseaux genaker spi abattre',[],[
 'Le plein vent arrière est instable. Descendre à 150-160° du vent, quitte à tirer des bords, est souvent plus sûr, plus confortable et presque aussi rapide.',
 'Retenue de bôme : frappée au bout de la bôme, renvoyée à l’avant puis ramenée au cockpit pour être larguée sans aller sur le pont. Un point au milieu de la bôme peut la casser.',
 'Personne sur la trajectoire de la bôme ni du palan d’écoute, surtout la nuit.',
 'Voiles en ciseaux : génois tangonné. Prévoir comment tout affaler avant d’envoyer, en particulier un spi ou un gennaker.'],[]],
// --- Manœuvres
['virement','manoeuvres','Virement et empannage maîtrisés','virer virement empanner empannage changer amure ecoute equipage bord manque',[],[
 'Virement : vitesse d’abord, équipage prêt, lofer progressivement, larguer l’ancienne écoute quand la voile d’avant déverse, border en finissant d’abattre. Manqué ? Reculer en inversant la barre, ou reprendre de la vitesse.',
 'Empannage : border la grand-voile dans l’axe avant le passage, abattre lentement, choquer aussitôt après sans laisser filer l’écoute dans les mains.',
 'Trop de vent pour empanner : lofer et virer de bord à la place (« virement de sécurité »), ou affaler la grand-voile.',
 'Annoncer, attendre la réponse de chacun, puis seulement manœuvrer.'],[]],
['cape','manoeuvres','Mise à la cape','cape capeyer attendre repos gros temps foc contre stabiliser pause',[
 'Technique difficile à tenir sur un multicoque.'],[
 'Monocoque : virer sans toucher à l’écoute de la voile d’avant, qui se retrouve à contre, puis amener la barre de façon à vouloir lofer et la bloquer. Ajuster la grand-voile jusqu’à dériver lentement.',
 'Utile pour prendre un ris, soigner quelqu’un, manger ou attendre le jour. Garder de l’eau libre sous le vent.',
 'Une quille courte capeye moins bien : essayer par vent modéré pour trouver l’équilibre de son bateau. La veille continue.'],['lagoon']],
['mouillage','manoeuvres','Choisir son mouillage et la longueur de chaîne','mouillage ancre chaine longueur profondeur fond sable vase herbe evitage cablot touee tenue',[
 'Base courante : 4 fois la profondeur maximale avec de la chaîne seule, environ 6 fois avec du câblot. Compter la profondeur à marée haute.',
 'Rayon d’évitage : à peu près la longueur mouillée plus celle du bateau.',
 'Profondeur minimale à l’arrivée : tirant d’eau + marge + baisse d’eau à venir.',
 'Bateau arrêté, laisser filer environ deux tiers, puis reculer doucement et augmenter progressivement les tours pour enfoncer l’ancre.'],[
 'Ajouter la hauteur du davier au-dessus de l’eau. Vent annoncé : allonger, les 4 fois sont un minimum de beau temps.',
 'Sable et vase ferme tiennent bien ; herbiers, roche et vase molle tiennent mal ou abîment l’ancre et le fond.',
 'Vérifier l’abri pour la bascule prévue de la nuit, pas seulement pour le vent de l’arrivée.'],['ancre']],
['derape','manoeuvres','Ancre qui dérape : détecter et réagir','derape chasse ancre alarme nuit mouillage tient alignement amortisseur',[
 'Signes au moteur : chaîne qui mollit, étrave qui tombe. Rallonger d’une dizaine de mètres peut suffire ; si cela continue, relever et recommencer.',
 'Régler une alarme de mouillage en tenant compte du rayon d’évitage.'],[
 'Prendre deux alignements à terre au travers. Chaîne tenue sous la main : des vibrations ou des à-coups trahissent un dérapage.',
 'De nuit ou avec un danger sous le vent : moteur en route avant de relever, quelqu’un à l’étrave, projecteur prêt.',
 'Amortisseur textile sur la chaîne : il soulage guindeau et étrave. Le guindeau ne doit pas porter l’effort. Bout de chaîne attaché par un cordage que l’on peut couper.'],['ancre']],
['posidonie','manoeuvres','Mouiller sans abîmer l’herbier de posidonie','posidonie herbier mediterranee mouillage interdit donia protection bouee ecologique',[],[
 'La posidonie est protégée en France. Les préfets maritimes interdisent le mouillage des grands bateaux sur certains secteurs, et des règles locales visent aussi les plus petits : lire l’arrêté en vigueur pour la zone.',
 'Chercher les taches claires de sable, contrôler à vue ou au masque, prévoir l’évitage de la chaîne. Une bouée réglementée est préférable quand elle existe.',
 'L’application DONIA affiche la nature des fonds ; elle ne remplace pas le texte officiel.'],[]],
['amarrage','manoeuvres','Amarres, gardes et appareillage','amarre garde pointe traversier ponton port quai defense appareiller accoster vent decoller',[],[
 'Pointes : tiennent avant et arrière. Gardes : empêchent d’avancer ou de reculer. Traversiers : gardent le long du quai. Avec de la marée, donner du mou aux pointes et surveiller.',
 'Seul ou à court d’équipage : une garde courte frappée vers le milieu du bateau, moteur en avant lente, plaque le bateau au ponton le temps de placer le reste.',
 'Vent qui colle au quai : partir sur une garde avant pour écarter l’arrière, défense à l’étrave, puis reculer.',
 'Approcher à la vitesse à laquelle on accepte de toucher. Jamais une main ni un pied entre le bateau et le quai.'],[]],
['moteur-port','manoeuvres','Manœuvrer au moteur : inertie et pas d’hélice','pas helice marche arriere port erre inertie vent place moteur propulseur saildrive',[],[
 'Le safran n’agit qu’avec un flux d’eau : court coup de moteur en avant barre braquée pour pivoter sans prendre de vitesse.',
 'En marche arrière, l’hélice tire l’arrière d’un côté tant que le bateau manque de vitesse. Essayer à quai amarré pour savoir lequel, puis s’en servir. L’effet est plus faible avec un saildrive.',
 'L’étrave prend le vent en premier à basse vitesse. Étudier vent et courant avant d’entrer, décider à l’avance du plan de sortie.'],[]],
['winch','manoeuvres','Winch, taquet et cordages sous tension','winch manivelle surpatte coincement ecoute taquet bloqueur doigt cordage tension tour',[],[
 'Le winch démultiplie l’effort sur un cordage. Enrouler dans le sens horaire vu de dessus : deux tours pour avaler le mou, trois ou quatre sous charge.',
 'Doigts à distance : pousser le cordage avec la paume, jamais refermer la main près de la poupée. Manivelle retirée quand elle ne sert pas.',
 'Pour choquer, freiner les tours avec la paume et laisser glisser. Reprendre la charge au winch avant d’ouvrir un bloqueur.',
 'Surpatte (tours coincés) : soulager l’écoute avec un autre bout et un nœud de bosse, sur un second winch.'],[]],
['noeuds','manoeuvres','Six nœuds et leur usage','noeud chaise cabestan taquet huit ecoute bosse cordage tour mort',[],[
 'Chaise : boucle qui ne glisse pas ; difficile à défaire sous charge. Cabestan : pare-battages, rapide mais peut glisser. Tour mort et deux demi-clés : amarrer sous tension.',
 'Nœud d’écoute : relier deux bouts de diamètres différents. Huit : arrêt en bout d’écoute (pas sur une écoute de spi). Nœud de bosse : reprendre la tension d’un cordage ou d’une chaîne.',
 'Taquet : un tour complet, des huit, une seule demi-clé pour finir. Un nœud réduit nettement la résistance du cordage, souvent d’un tiers à la moitié.'],[]],
// --- Technique
['diesel-demarre','technique','Diesel qui ne démarre pas','moteur diesel demarre pas demarreur batterie gasoil prechauffage panne lance silence',[
 'Exemple Yanmar JH-CR : pas plus de 15 secondes de démarreur, puis 15 secondes de repos. Si le moteur ne part pas, chercher de l’air dans le gasoil et purger selon le manuel.'],[
 'Trier d’abord. Le démarreur ne tourne pas ou claque : tension batterie, coupe-circuit, cosses, point mort, fusible. Il tourne normalement sans départ : carburant (vanne, niveau, filtre, air), arrêt moteur resté tiré, préchauffage.',
 'Il tourne lentement : batterie faible ou mauvaise connexion ; comparer la tension aux bornes et au démarreur pendant l’essai.',
 'Échappement humide : après plusieurs essais sans départ, l’eau de mer s’accumule et peut noyer le moteur. Fermer la vanne d’eau de mer pendant les essais, et la rouvrir dès le démarrage.'],['yanmar']],
['surchauffe','technique','Moteur qui chauffe ou n’expulse plus d’eau','surchauffe chauffe temperature eau mer turbine rouet impeller filtre echangeur alarme refroidissement courroie',[
 'Peu ou pas d’eau à l’échappement : arrêter le moteur, la turbine de pompe s’abîme en tournant à sec.',
 'Ne jamais ouvrir le bouchon de liquide de refroidissement à chaud : projections brûlantes.',
 'Exemple Yanmar JH-CR : normal entre 76 et 90 °C, alarme à partir de 95 °C. Voyant allumé en marche : arrêter et trouver la cause avant de repartir.'],[
 'Ordre de recherche : vanne ouverte, prise d’eau bouchée (sac, algues), filtre à eau de mer, joint du couvercle qui aspire de l’air, turbine, courroie, puis à froid niveau du liquide, échangeur et coude d’échappement.',
 'Turbine cassée : récupérer les pales manquantes, elles bouchent l’échangeur. Garder à bord turbine, joint et courroie de rechange.',
 'Avant d’arrêter, assurer la sécurité du bateau : voiles ou ancre prêtes.'],['yanmar']],
['fumees','technique','Lire la fumée d’échappement','fumee noire blanche bleue echappement moteur huile diesel',[
 'Fumée noire continue : moteur en surcharge.'],[
 'Noire : aussi manque d’air (filtre encrassé), hélice sale ou engagée, injecteurs. Blanche : vapeur, gasoil mal brûlé à froid, ou eau de refroidissement si elle persiste à chaud. Bleue : huile brûlée.',
 'Contrôles non invasifs : niveaux d’huile et de liquide, aspect de l’huile (laiteuse = eau), filtre à air, régime maximal atteint. Une couleur oriente la recherche, elle ne prouve pas une panne.'],['yanmar']],
['gasoil','technique','Gasoil : air, eau et bactéries','gasoil carburant filtre purge air eau bacterie cale moteur regime decanteur jerrican',[],[
 'Moteur qui perd du régime ou s’arrête par mer formée : souvent le filtre, bouché par des dépôts remis en suspension.',
 'Regarder le bol décanteur : eau au fond, matière sombre et visqueuse (contamination microbienne).',
 'Après changement de filtre, réamorcer dans l’ordre du réservoir vers le moteur, selon le manuel. Sur un moteur à rampe commune, ne jamais desserrer un raccord haute pression.',
 'Prévention : réservoir plein à l’hivernage, joint de nable en état, plusieurs filtres de rechange avant une traversée.'],[]],
['helice','technique','Bout dans l’hélice','helice bout filet casier engage cordage plonger moteur cale',[],[
 'Point mort et arrêt immédiat : insister peut arracher la chaise d’arbre ou le presse-étoupe. Contrôler ensuite l’étanchéité de la ligne d’arbre.',
 'Mettre le bateau en sécurité d’abord, à la voile ou au mouillage.',
 'Si le bout est accessible depuis le bord, tirer dans le sens inverse de rotation, moteur coupé et clé retirée, peut le dérouler.',
 'Plonger sous une coque qui bouge est dangereux : seulement par mer calme, équipier au contact, personne attachée, clé retirée. Sinon attendre un abri ou demander de l’aide.'],[]],
['batteries-plomb','technique','Batteries au plomb : lire la tension','batterie plomb agm gel tension volt decharge charge 12v repos etat sulfatation',[],[
 'Tension au repos, sans charge ni consommation depuis plusieurs heures, pour du 12 V : environ 12,7 V pleine, 12,2 V à moitié, sous 11,9 V presque vide. Variable selon la technologie : suivre la fiche du fabricant.',
 'Éviter de descendre sous 50 % : la durée de vie chute. Une batterie laissée déchargée se sulfate.',
 'La fin de charge est lente : passer de 80 à 100 % demande des heures, donc le solaire ou le quai plutôt que le moteur.',
 'Une batterie qui chauffe, gonfle ou sent l’œuf pourri : couper la charge, aérer, pas d’étincelle.'],[]],
['batteries-lithium','technique','Batteries lithium LiFePO4','lithium lifepo4 bms batterie froid charge alternateur victron tension coupure',[
 'Exemple Victron Smart 12,8 V : absorption 14,2 V, entretien 13,5 V. Charge entre +5 et +50 °C seulement ; décharge possible de -20 à +50 °C.',
 'Une décharge totale détruit la batterie : après une coupure pour tension basse, recharger tout de suite. Une petite consommation résiduelle suffit à l’abîmer en quelques jours.',
 'Bateau laissé sans surveillance : batterie chargée et circuits déconnectés.'],[
 'La tension reste presque plate : elle renseigne mal sur la charge restante. Utiliser un contrôleur à shunt.',
 'Une coupure brutale par le BMS peut endommager l’alternateur, et une batterie lithium peut le faire surchauffer : l’installation doit être conçue pour cela. Ne jamais contourner le BMS.'],['victron']],
['energie','technique','Bilan énergétique à bord','energie consommation ah wh watt ampere solaire panneau bilan frigo pilote autonomie calcul puissance electrique',[],[
 'P (W) = U (V) × I (A). Énergie : Wh = W × heures ; Ah = Wh / tension. Un frigo de 45 W qui tourne 12 h par jour : 540 Wh, soit 45 Ah en 12 V.',
 'Lister chaque appareil : puissance × heures réelles. En traversée, frigo, pilote, électronique et communications dominent.',
 'Solaire, ordre de grandeur : 3 à 5 heures équivalentes de plein soleil par jour selon latitude et saison, moins les ombres du gréement. 400 W donnent donc 1,2 à 2 kWh avant pertes.',
 'Prévoir la panne d’une source : que garde-t-on allumé avec moitié moins d’énergie ?'],[]],
['charge-absente','technique','Les batteries ne se chargent plus','alternateur charge pas regulateur courroie repartiteur chargeur panne voyant tension electricite cosse',[],[
 'Mesurer aux bornes des batteries moteur arrêté, puis en marche. En 12 V, une charge saine dépasse nettement 13 V ; si rien ne bouge, l’énergie n’arrive pas.',
 'Du simple au complexe : courroie, coupe-batteries, cosses serrées et propres, fusible, voyant de charge, répartiteur ou coupleur, puis alternateur ou régulateur.',
 'Ne jamais ouvrir le coupe-batteries moteur en marche : l’alternateur peut être détruit.',
 'Comparer la tension à l’alternateur et à la batterie : un écart important désigne la liaison. Au-delà de la mesure, faire intervenir un électricien ; le 230 V ne se dépanne pas en mer.'],[]],
['greement','technique','Contrôler le gréement avant une traversée','greement inspection hauban ridoir cadene sertissage fissure rouille axe goupille ragage mat controle',[],[
 'Tour complet avant départ, puis chaque jour en traversée : goupille ou axe trouvé sur le pont = alerte, chercher d’où il vient.',
 'Câbles : un seul toron cassé (« gendarme ») suffit à condamner le câble. Sertissages : fissure, rouille persistante, déformation.',
 'Ridoirs goupillés, cadènes sans coulure de rouille ni entrée d’eau, barres de flèche fixées, drisses sans ragage aux réas. Décaler une drisse de quelques centimètres répartit l’usure.',
 'Un gréement dormant de croisière est souvent remplacé vers 10 à 15 ans : suivre l’assureur et le gréeur. Monter au mât uniquement avec assurage indépendant.'],[]],
['pilote','technique','Pilote automatique : pannes et bon usage','pilote automatique regulateur allure cap deconnecte verin compas consommation',[],[
 'Un pilote qui force ou décroche signale d’abord un mauvais équilibre : réduire la toile et régler les voiles avant d’incriminer l’électronique.',
 'Décrochages répétés : tension trop basse au calculateur, compas perturbé par un objet métallique, connexion oxydée, vérin fatigué.',
 'En mode vent, il suit les bascules : la route change sans alarme. En mode cap, une bascule au portant peut faire empanner.',
 'Tout le monde doit savoir le débrayer d’un geste. À équipage réduit, un second moyen de barrer est presque une condition de départ au large.'],[]],
['eau-douce','technique','Eau douce et dessalinisateur','eau douce reservoir dessalinisateur litre consommation boire reserve potable membrane',[],[
 'Boisson : compter au moins 2 à 3 litres par personne et par jour, davantage sous les tropiques. Tout compris, 5 à 10 litres avec un usage économe.',
 'Répartir l’eau en plusieurs réservoirs isolables et garder une réserve en bidons, utilisable sans électricité et sans dépendre du dessalinisateur.',
 'Dessalinisateur : pas dans un port ni dans une eau chargée de gasoil, qui détruit la membrane. Rincer à l’eau douce sans chlore. Goûter ou mesurer la salinité avant de remplir le réservoir.',
 'Exemple : 4 personnes, 20 jours, 3 litres : 240 litres de boisson, avant toute marge.'],[]],
// --- Vie à bord
['quarts','vie','Organiser les quarts','quart nuit sommeil fatigue organisation equipage deux rythme veille dormir traversee',[
 'Le 3 h / 3 h à deux est simple, mais trois heures de repos ne donnent pas trois heures de sommeil : le déficit s’accumule. Raccourcir les quarts de nuit pour un équipage novice, protéger de longues plages de sommeil quand la mer le permet.',
 'Les micro-siestes dépannent, elles ne font pas un système. Pilote, AIS et radar ne remplacent pas la veille humaine.'],[
 'Consignes écrites pour réveiller le chef de bord : bascule ou renforcement du vent, bateau qui se rapproche, doute, tout bruit nouveau. Personne ne doit hésiter à réveiller.',
 'Relève : dix minutes à deux, avec cap, voilure, trafic, météo, moteur, consignes. Ne pas quitter le cockpit seul sans prévenir.',
 'Des erreurs simples, l’irritabilité ou des hallucinations signalent une dette de sommeil sérieuse.'],['quarts']],
['mal-de-mer','vie','Mal de mer','mal mer nausee vomir amarinage deshydratation patch cinetose',[],[
 'Agir aux premiers signes (bâillements, sueurs froides, silence) : prendre la barre, regarder l’horizon, air frais, rester au chaud.',
 'Prévenir : repos, repas légers, pas d’alcool la veille, éviter lecture et travail la tête en bas à l’intérieur. L’adaptation demande en général deux à trois jours.',
 'Boire par petites gorgées. La déshydratation et l’épuisement sont le vrai danger ; attacher la personne et ne pas la laisser seule au pont.',
 'Médicaments : avis d’un médecin ou d’un pharmacien et essai à terre, beaucoup provoquent de la somnolence. Vomissements persistants ou confusion : avis médical par le CROSS.'],[]],
['preparer-traversee','vie','Préparer une traversée','preparer traversee depart liste hauturier checklist transat large assurance avitaillement croisiere',[],[
 'Travailler par défaillance : si je perds la barre, l’électricité, le moteur, l’eau, un équipier ou le mât, qu’est-ce que j’ai et qui sait s’en servir ?',
 'Sortie d’essai de 24 à 48 h avec tout l’équipage, une nuit et les manœuvres difficiles : ris de nuit, homme à la mer, barre de secours.',
 'À terre : une personne avec le plan de navigation, la composition de l’équipage, les numéros du CROSS et l’heure à partir de laquelle s’inquiéter.',
 'Vérifier assurance (zone, équipage), papiers, validité des pièces de sécurité, pharmacie avec un médecin, rechanges moteur et outillage.',
 'Vivres : durée prévue plus 50 %, repas faciles pour les trois premiers jours. Une date de retour fixe est un facteur de risque : prévoir de la marge.'],[]],
['briefing','vie','Briefing de l’équipage avant le départ','briefing equipage equipier consigne accueil securite invite debutant depart tour',[],[
 'Dix minutes avec démonstration : gilet réglé et enfilé, longe, où se tenir, bôme, winchs, marcher à bord.',
 'Montrer : VHF et touche de détresse, extincteurs, coupure du gaz, vannes, pompe, radeau, trousse, démarrage et arrêt du moteur.',
 'Au moins une deuxième personne doit savoir arrêter le bateau, lancer l’alerte et donner la position.',
 'Demander en privé : santé, traitements, allergies, savoir nager, appréhension.'],[]],
['rejets','vie','Eaux noires, eaux grises et déchets','toilettes wc eaux noires grises cuve rejet dechet plastique pollution poubelle environnement',[
 'Les seuils de 3 et 12 milles viennent de MARPOL (annexe IV), qui vise les navires de 400 de jauge ou de plus de 15 personnes : ils ne s’appliquent pas automatiquement à un petit voilier.',
 'En France, un bateau avec toilettes construit après le 1er janvier 2008 doit pouvoir stocker ou traiter ses eaux de toilettes pour accéder aux ports et zones de mouillage.',
 'Port, baignade, aire protégée ou mouillage dense : le règlement local prime, vanne fermée. Des produits biodégradables n’autorisent rien de plus.'],[
 'Aucun plastique à la mer, jamais, y compris filtres et bouts coupés. En traversée : retirer les emballages avant le départ, rincer, compacter et rapporter.'],['eaux']],
['cetaces','vie','Baleines et dauphins : observer sans gêner','baleine dauphin cetace cachalot collision observation approche distance faune',[],[
 'Laisser venir les animaux. Vitesse lente et constante, cap régulier, pas d’approche par l’avant ou par l’arrière, jamais entre une mère et son petit.',
 'Garder au moins 100 m et quitter la zone si les animaux changent de comportement. Des règles locales plus strictes existent, notamment dans les sanctuaires.',
 'Choc avec un cétacé : contrôler safran, quille et fonds, puis signaler au CROSS.'],[]]
];
const cards=Object.freeze(raw.map(([id,theme,title,keywords,verifie,general,src])=>Object.freeze({id,theme,title,keywords,verifie:Object.freeze(verifie),general:Object.freeze(general),sources:Object.freeze(src.map(k=>Object.freeze({label:sources[k][0],url:sources[k][1]})))})));
const byId=Object.freeze(Object.fromEntries(cards.map(c=>[c.id,c])));

// Recherche : mots rares mieux notés que les mots courants, titre et mots-clés mieux notés que le texte.
const normalize=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const stop=new Set(('que quel quelle quels quelles quoi comment pourquoi dans pour avec les des une est sont mon mes ton sur par pas ces aux suis peut dois faut faire fait cette ceci cela quand combien notre nous vous elle ils mais plus moins tres bien tout tous toute sans sous entre comme donc aussi encore apres avant '
 +'aide aider moi etablir structurer structure organiser organise diagnostic symptomes mesures suivantes suivants partir liste elements declares analyser notes prochaines actions synthese observations hypotheses invasives bateau bord voilier probleme question conseil expliquer explique savoir veux voudrais merci bonjour hadock ete etre avoir ont ait lors chez vers cas deux trois qui mer temps marche marcher passe puis dont car chaque petit').split(' '));
// Un pluriel ou un accord ne doit pas faire rater une fiche.
const stem=w=>w.length>4?w.replace(/(?:es|s|e)$/,''):w;
const synonyms={cata:'catamaran',multicoque:'catamaran',mob:'homme',impeller:'turbin',rouet:'turbin',thermostat:'surchauff',brouillard:'brum',ouragan:'cyclon',accu:'batteri',accumulateur:'batteri',lfp:'lithium',watermaker:'dessalinisateur',osmoseur:'dessalinisateur',toilett:'wc',orca:'orqu',epaulard:'orqu',nausee:'mal',ancrer:'mouillag',mouiller:'mouillag',ancrag:'mouillag',chauff:'surchauff',gv:'grand',autopilot:'pilot',seasick:'nause'};
const tokens=s=>[...new Set(normalize(s).split(' ').filter(w=>(w.length>=3||w==='co'||w==='wc'||w==='gv')&&!stop.has(w)).map(stem))].map(w=>synonyms[w]||w);
const index=cards.map(c=>({c,title:new Set(tokens(c.title)),keys:new Set(tokens(c.keywords)),text:new Set(tokens([...c.verifie,...c.general].join(' ')))}));
const near=(set,w)=>{if(set.has(w))return 1;if(w.length>=4)for(const x of set)if(x.length>=4&&(x.startsWith(w)||w.startsWith(x))&&Math.abs(x.length-w.length)<=2)return .6;return 0;};
const has=(e,w)=>Math.max(4*near(e.title,w),3*near(e.keys,w),near(e.text,w));
function find(q,{limit=4,support=''}={}){
 const score=new Map(),strong=new Set();
 for(const [words,weight] of [[tokens(q),1],[tokens(support).slice(0,40),.25]])for(const w of new Set(words)){
  const hits=index.map(e=>[e.c,has(e,w)]).filter(h=>h[1]>0);if(!hits.length)continue;
  const rare=Math.log(1+cards.length/hits.length);
  for(const [c,s] of hits){if(weight===1&&s>=1.8)strong.add(c);score.set(c,(score.get(c)||0)+s*rare*weight);}
 }
 const ranked=[...score].sort((a,b)=>b[1]-a[1]);if(!ranked.length)return [];
 // Écarter les fiches trop loin derrière la meilleure, ou qui ne partagent aucun mot de titre ni mot-clé avec la question.
 const floor=ranked[0][1]*.4;
 return ranked.filter(r=>r[1]>=floor&&strong.has(r[0])).slice(0,limit).map(r=>r[0]);
}
// Extrait remis à l'IA : le niveau de preuve voyage avec chaque point.
const excerpt=c=>['# '+c.title,...c.verifie.map(p=>'- [vérifié] '+p),...c.general.map(p=>'- [usage général] '+p),...(c.sources.length?['Sources lues le '+VERIFIED+' : '+c.sources.map(s=>s.label).join(' ; ')]:[])].join('\n');
const data=Object.freeze({VERIFIED,themes,cards,byId,find,excerpt,normalize});
if(typeof module==='object'&&module.exports)module.exports=data;else root.CBSavoir=data;
})(globalThis);
