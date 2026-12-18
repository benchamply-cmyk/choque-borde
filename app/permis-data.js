// Choque&Borde — module Permis (côtier + extension hauturière) : fiches, questions, ressources.
// Contenu original rédigé pour l'app. Repères à vérifier dans les textes en vigueur (voir Ressources).
window.PERMIS = {
FICHES: [
{id:'reg', t:'Réglementation et permis', niv:'c', h:`
<h3>Le permis plaisance</h3>
<ul>
<li>Obligatoire pour piloter un bateau dont le moteur dépasse <b>4,5 kW (6 ch)</b>. Un voilier sans moteur ou avec un petit moteur n’en a pas besoin, mais le chef de bord reste responsable.</li>
<li><b>Option côtière</b> : navigation jusqu’à <b>6 milles d’un abri</b>. Formation théorique (5 h) et pratique (3 h 30 dont 2 h à la barre) en bateau-école agréé, puis <b>QCM de 40 questions, 5 erreurs admises</b>, sur tablette dans un centre agréé.</li>
<li><b>Extension hauturière</b> : plus de limite de distance. Il faut déjà l’option côtière. Épreuve écrite d’environ <b>1 h 30</b>, sur une carte marine d’exercice : tracé de route, conversion de caps, courant, point, calcul de marée, plus des questions de cours.</li>
<li>Le permis permet aussi d’utiliser une VHF dans les eaux territoriales françaises.</li>
<li>Conduite accompagnée possible dès 16 ans avec un accompagnateur titulaire depuis plus de 3 ans.</li>
</ul>
<h3>Zones de navigation (Division 240)</h3>
<table><tr><th>Zone</th><th>Limite</th></tr>
<tr><td>Basique</td><td>Jusqu’à 2 milles d’un abri</td></tr>
<tr><td>Côtière</td><td>Jusqu’à 6 milles d’un abri</td></tr>
<tr><td>Semi-hauturière</td><td>Jusqu’à 60 milles d’un abri</td></tr>
<tr><td>Hauturière</td><td>Au-delà de 60 milles</td></tr></table>
<p>Un <b>abri</b> est un lieu où le bateau et l’équipage peuvent se mettre en sécurité et débarquer, quelle que soit la météo prévue.</p>
<h3>Règles de conduite près des côtes</h3>
<ul>
<li><b>Bande des 300 m</b> : vitesse limitée à <b>5 nœuds</b>, sauf dans les chenaux balisés prévus pour la traversée. Les baigneurs y sont prioritaires.</li>
<li>Zones de baignade balisées par des bouées jaunes : interdites aux bateaux.</li>
<li><b>Plongeurs</b> : pavillon <b>Alpha</b> (blanc et bleu, à queue d’aronde). On reste à distance (100 m conseillés) et on ralentit.</li>
<li>Le chef de bord est responsable de son bateau, de son équipage, du matériel et de la décision de partir.</li>
<li>Alcool : les mêmes seuils que sur la route s’appliquent à la personne qui conduit (0,5 g/l de sang).</li>
<li>Obligation de porter assistance à toute personne en danger en mer, si on peut le faire sans danger grave pour son bateau.</li>
<li>Les eaux territoriales s’étendent à <b>12 milles</b> des lignes de base.</li>
</ul>
<p class="note"><b>Piège d’examen :</b> la limite des 6 milles se compte depuis un <b>abri</b>, pas depuis la côte ni depuis le port de départ.</p>`},

{id:'bal', t:'Balisage (système AISM, région A)', niv:'c', h:`
<p>En Europe, on applique la <b>région A</b> : le rouge est à bâbord quand on rentre au port. Le « sens conventionnel » du balisage est celui du navire qui vient du large vers le port, ou qui remonte un fleuve.</p>
<h3>Marques latérales</h3>
<div class="pf-mk">{{m:BA}}{{m:TR}}</div>
<ul>
<li><b>Bâbord</b> : rouge, voyant cylindrique, feu rouge, numéros <b>pairs</b>. On la laisse à gauche en entrant au port.</li>
<li><b>Tribord</b> : verte, voyant conique pointe en haut, feu vert, numéros <b>impairs</b>. On la laisse à droite en entrant.</li>
<li>Bifurcation : une marque rouge avec une bande verte indique que le chenal principal (préféré) passe à <b>tribord</b> de la marque ; verte avec bande rouge, il passe à bâbord.</li>
</ul>
<h3>Marques cardinales</h3>
<div class="pf-mk">{{m:CN}}{{m:CE}}{{m:CS}}{{m:CW}}</div>
<p>Elles indiquent où se trouvent les eaux saines par rapport au danger : on passe <b>du côté qui porte leur nom</b> (au nord d’une cardinale Nord).</p>
<table><tr><th>Marque</th><th>Voyant</th><th>Couleurs</th><th>Feu blanc</th></tr>
<tr><td>Nord</td><td>2 cônes pointes en haut</td><td>Noir sur jaune</td><td>Scintillant continu</td></tr>
<tr><td>Est</td><td>2 cônes base contre base</td><td>Noir, jaune, noir</td><td>3 scintillements</td></tr>
<tr><td>Sud</td><td>2 cônes pointes en bas</td><td>Jaune sur noir</td><td>6 scintillements + 1 éclat long</td></tr>
<tr><td>Ouest</td><td>2 cônes pointe contre pointe</td><td>Jaune, noir, jaune</td><td>9 scintillements</td></tr></table>
<p class="note"><b>Moyens mnémotechniques :</b> les pointes des cônes montrent où est le noir. Les feux suivent un cadran d’horloge : 3 h à l’Est, 6 h au Sud, 9 h à l’Ouest. Le long éclat du Sud évite de confondre 6 et 9.</p>
<h3>Autres marques</h3>
<div class="pf-mk">{{m:DI}}{{m:ES}}{{m:SP}}{{m:DN}}</div>
<ul>
<li><b>Danger isolé</b> : noire avec bande(s) rouge(s), 2 sphères noires, feu blanc à 2 éclats groupés. Danger de faible étendue, eaux saines tout autour.</li>
<li><b>Eaux saines</b> : bandes verticales rouges et blanches, une sphère rouge, feu blanc isophase, à occultations, à un éclat long toutes les 10 s ou Morse A. Milieu de chenal ou atterrissage.</li>
<li><b>Marque spéciale</b> : jaune, voyant en X jaune, feu jaune. Zone particulière : baignade, câble, mouillage militaire, zone de ski…</li>
<li><b>Nouveau danger</b> (épave récente non portée sur les cartes) : bandes verticales bleues et jaunes, croix jaune droite, feu alternant bleu et jaune. Signalé jusqu’à publication officielle.</li>
</ul>
<h3>Rythmes des feux</h3>
<table><tr><th>Abréviation</th><th>Rythme</th></tr>
<tr><td>F</td><td>Fixe, allumé en continu</td></tr>
<tr><td>Fl (éclats)</td><td>Durée de lumière plus courte que l’obscurité</td></tr>
<tr><td>Oc (occultations)</td><td>Durée de lumière plus longue que l’obscurité</td></tr>
<tr><td>Iso (isophase)</td><td>Lumière et obscurité de même durée</td></tr>
<tr><td>Q / VQ</td><td>Scintillant (50 à 60 par minute) / scintillant rapide (100 à 120)</td></tr>
<tr><td>LFl</td><td>Éclat long (2 s ou plus)</td></tr>
<tr><td>Fl(3) 12s</td><td>Groupe de 3 éclats, le cycle complet dure 12 secondes</td></tr></table>`},

{id:'feu', t:'Feux et marques des navires', niv:'c', h:`
<p>De nuit (du coucher au lever du soleil) et par visibilité réduite, chaque navire montre des feux qui disent <b>ce qu’il est</b>, <b>ce qu’il fait</b> et <b>dans quel sens il va</b>. De jour, des marques (boules, cônes…) donnent les mêmes informations.</p>
<h3>Les feux de base</h3>
<table><tr><th>Feu</th><th>Couleur et secteur</th></tr>
<tr><td>Tête de mât</td><td>Blanc, vers l’avant, 225°</td></tr>
<tr><td>Côté bâbord</td><td>Rouge, de l’avant à 22,5° sur l’arrière du travers (112,5°)</td></tr>
<tr><td>Côté tribord</td><td>Vert, même secteur côté droit (112,5°)</td></tr>
<tr><td>Poupe</td><td>Blanc, vers l’arrière, 135°</td></tr>
<tr><td>Tout horizon</td><td>Visible sur 360°</td></tr></table>
<div class="pf-mk">{{l:w/g.r}}{{l:r}}{{l:w}}</div>
<p class="small mut">Ce que vous voyez : navire à moteur qui vient vers vous (blanc + vert à gauche + rouge à droite), navire qui vous montre son flanc bâbord (rouge seul), navire vu de l’arrière (blanc de poupe).</p>
<h3>Qui montre quoi ?</h3>
<table><tr><th>Navire</th><th>Feux spécifiques</th><th>Marque de jour</th></tr>
<tr><td>À moteur en route</td><td>Tête de mât (2 si 50 m ou plus) + côtés + poupe</td><td>Aucune</td></tr>
<tr><td>Voilier en route</td><td>Côtés + poupe, éventuellement en feu tricolore en tête de mât (moins de 20 m)</td><td>Aucune</td></tr>
<tr><td>Voilier qui fait aussi du moteur</td><td>Feux d’un navire à moteur</td><td>Cône pointe en bas</td></tr>
<tr><td>Chalutier</td><td><b>Vert sur blanc</b> tout horizon</td><td>2 cônes pointes réunies</td></tr>
<tr><td>Autre pêche</td><td><b>Rouge sur blanc</b> tout horizon</td><td>2 cônes pointes réunies</td></tr>
<tr><td>Non maître de sa manœuvre</td><td><b>2 rouges</b> superposés</td><td>2 boules</td></tr>
<tr><td>Capacité de manœuvre restreinte</td><td><b>Rouge, blanc, rouge</b></td><td>Boule, losange, boule</td></tr>
<tr><td>Handicapé par son tirant d’eau</td><td><b>3 rouges</b> superposés</td><td>Cylindre</td></tr>
<tr><td>Pilote en service</td><td><b>Blanc sur rouge</b></td><td>Pavillon H</td></tr>
<tr><td>Au mouillage</td><td>Blanc tout horizon à l’avant (+ un à l’arrière si 50 m ou plus)</td><td>1 boule</td></tr>
<tr><td>Échoué</td><td>Feux de mouillage + 2 rouges superposés</td><td>3 boules</td></tr>
<tr><td>Remorqueur</td><td>2 têtes de mât superposées (3 si remorque de plus de 200 m) + feu jaune de remorquage au-dessus du feu de poupe</td><td>Losange si remorque de plus de 200 m</td></tr></table>
<div class="pf-mk">{{l:g/w}}{{l:r/w}}{{l:r/r}}{{l:r/w/r}}{{l:r/r/r}}{{l:w/r}}</div>
<p class="small mut">Chalutier, autre pêche, non maître de sa manœuvre, capacité restreinte, tirant d’eau, pilote.</p>
<p class="note"><b>Moyens mnémotechniques :</b> « vert sur blanc, chalut traînant ; rouge sur blanc, pêcheur dormant » ; « blanc sur rouge, pilote à bord ». Deux rouges : il ne peut pas manœuvrer, il faut s’écarter.</p>
<p>Moins de 7 m et moins de 7 nœuds : un feu blanc visible tout autour suffit. Un voilier de moins de 7 m peut se contenter d’une lampe blanche montrée à temps.</p>`},

{id:'bar', t:'Règles de barre (RIPAM)', niv:'c', h:`
<p>Le <b>RIPAM</b> (règlement international pour prévenir les abordages en mer) s’applique à tous les navires, du dériveur au pétrolier.</p>
<h3>Les principes</h3>
<ul>
<li><b>Veille</b> permanente, à la vue, à l’ouïe et par tous les moyens disponibles (règle 5).</li>
<li><b>Vitesse de sécurité</b> adaptée à la visibilité, au trafic, à la manœuvrabilité (règle 6).</li>
<li><b>Risque d’abordage</b> : il existe si le <b>relèvement</b> d’un navire qui se rapproche <b>ne change pas sensiblement</b> (règle 7). Relever au compas plusieurs fois.</li>
<li>Manœuvrer <b>franchement et tôt</b> : un changement de cap net, visible de l’autre (règle 8).</li>
<li><b>Chenal étroit</b> : serrer la limite du chenal sur tribord. Un voilier ou un navire de moins de 20 m ne doit pas gêner un navire qui ne peut naviguer que dans le chenal (règle 9).</li>
<li><b>Dispositif de séparation du trafic (DST)</b> : on suit la voie dans le sens du trafic ; on le traverse en faisant un <b>cap perpendiculaire</b> à la direction générale du trafic. On évite d’y entrer si possible (règle 10).</li>
</ul>
<h3>Qui s’écarte ?</h3>
<table><tr><th>Situation</th><th>Règle</th></tr>
<tr><td>Deux voiliers, amures différentes</td><td>Celui qui est <b>bâbord amure</b> s’écarte</td></tr>
<tr><td>Deux voiliers, même amure</td><td>Celui qui est <b>au vent</b> s’écarte</td></tr>
<tr><td>Voilier bâbord amure qui ne sait pas l’amure de l’autre, au vent</td><td>Il s’écarte</td></tr>
<tr><td>Navire qui en rattrape un autre</td><td>Le <b>rattrapant</b> s’écarte, même si c’est un voilier qui rattrape un navire à moteur</td></tr>
<tr><td>Deux navires à moteur face à face</td><td>Chacun vient <b>sur tribord</b></td></tr>
<tr><td>Deux navires à moteur qui se croisent</td><td>Celui qui voit l’autre <b>sur son tribord</b> s’écarte, de préférence en passant derrière</td></tr></table>
<p>Un navire « rattrape » quand il arrive à plus de 22,5° sur l’arrière du travers de l’autre : de nuit, il ne voit que son feu de poupe.</p>
<h3>La hiérarchie (règle 18)</h3>
<p>Du plus « prioritaire » au moins prioritaire, hors rattrapage, chenal et DST :</p>
<ol>
<li>Non maître de sa manœuvre</li>
<li>Capacité de manœuvre restreinte</li>
<li>Handicapé par son tirant d’eau (à ne pas gêner)</li>
<li>Navire en train de pêcher</li>
<li>Voilier</li>
<li>Navire à moteur</li>
</ol>
<p>Le navire privilégié <b>garde son cap et sa vitesse</b>, mais doit manœuvrer si l’autre ne le fait pas et que l’abordage devient inévitable (règle 17).</p>
<p class="note"><b>Piège d’examen :</b> un voilier qui avance au moteur, même voiles hissées, est un <b>navire à moteur</b>. Et par visibilité réduite, il n’y a plus de priorité : chacun manœuvre pour éviter (règle 19).</p>`},

{id:'son', t:'Signaux sonores et de détresse', niv:'c', h:`
<p>Un son <b>bref</b> dure environ 1 seconde, un son <b>long</b> 4 à 6 secondes.</p>
<h3>Navires en vue l’un de l’autre</h3>
<table><tr><th>Signal</th><th>Signification</th></tr>
<tr><td>1 bref</td><td>Je viens sur tribord</td></tr>
<tr><td>2 brefs</td><td>Je viens sur bâbord</td></tr>
<tr><td>3 brefs</td><td>Je bats en arrière</td></tr>
<tr><td>5 brefs ou plus</td><td>Je ne comprends pas vos intentions, doute</td></tr>
<tr><td>1 long</td><td>J’approche d’un coude ou d’un endroit masqué</td></tr>
<tr><td>2 longs + 1 bref</td><td>En chenal : je compte vous rattraper par tribord</td></tr>
<tr><td>2 longs + 2 brefs</td><td>En chenal : je compte vous rattraper par bâbord</td></tr>
<tr><td>Long, bref, long, bref</td><td>D’accord pour être rattrapé</td></tr></table>
<h3>Visibilité réduite (au moins toutes les 2 minutes)</h3>
<table><tr><th>Signal</th><th>Navire</th></tr>
<tr><td>1 long</td><td>Moteur, faisant route</td></tr>
<tr><td>2 longs</td><td>Moteur, stoppé (n’avance pas)</td></tr>
<tr><td>1 long + 2 brefs</td><td>Voilier, pêche, non maître, capacité restreinte, tirant d’eau, remorqueur</td></tr>
<tr><td>1 long + 3 brefs</td><td>Navire remorqué (s’il a un équipage)</td></tr>
<tr><td>Cloche rapide 5 s par minute</td><td>Navire au mouillage</td></tr>
<tr><td>3 coups + cloche + 3 coups</td><td>Navire échoué</td></tr></table>
<h3>Signaux de détresse</h3>
<ul>
<li>Feu rouge à main, fusée à parachute rouge, fumigène orange.</li>
<li>Mouvements lents et répétés des bras tendus, de haut en bas.</li>
<li>Son continu d’un appareil de signalisation, SOS en Morse (· · · — — — · · ·).</li>
<li>Pavillons <b>N au-dessus de C</b>, ou un pavillon carré avec une boule au-dessus ou en dessous.</li>
<li>Appel <b>MAYDAY</b> en radiotéléphonie, alerte ASN (bouton rouge de la VHF), balise de détresse.</li>
</ul>
<p class="note"><b>Piège d’examen :</b> 1 long + 2 brefs ne dit pas « voilier » : il regroupe tous les navires « privilégiés » et le remorqueur. Un voilier au moteur sonne 1 long.</p>`},

{id:'met', t:'Météo marine', niv:'c', h:`
<h3>Échelle de Beaufort (vent moyen)</h3>
<table><tr><th>Force</th><th>Nœuds</th><th>Nom</th></tr>
<tr><td>3</td><td>7 à 10</td><td>Petite brise</td></tr>
<tr><td>4</td><td>11 à 16</td><td>Jolie brise</td></tr>
<tr><td>5</td><td>17 à 21</td><td>Bonne brise</td></tr>
<tr><td>6</td><td>22 à 27</td><td>Vent frais</td></tr>
<tr><td>7</td><td>28 à 33</td><td>Grand frais</td></tr>
<tr><td>8</td><td>34 à 40</td><td>Coup de vent</td></tr>
<tr><td>9</td><td>41 à 47</td><td>Fort coup de vent</td></tr>
<tr><td>10 à 12</td><td>48 et plus</td><td>Tempête, violente tempête, ouragan</td></tr></table>
<p>Les <b>rafales</b> sont données à part et peuvent dépasser nettement le vent moyen.</p>
<h3>Les bulletins</h3>
<ul>
<li><b>Bulletin côte</b> : jusqu’à 20 milles de la côte. <b>Bulletin large</b> : au-delà. <b>Bulletin grand large</b> pour l’océan.</li>
<li><b>BMS</b> (bulletin météorologique spécial) : émis dès <b>force 7</b> prévue sur la zone côte, force 8 au large. Il est numéroté et reste valable jusqu’à son annulation.</li>
<li>Diffusion par les <b>CROSS en VHF</b> : annonce sur le canal 16, puis lecture sur un canal de travail. Aussi par affichage en capitainerie, sites Météo-France, répondeurs.</li>
<li>Avant de partir : bulletin du jour, tendance des jours suivants, et retour possible avant la dégradation.</li>
</ul>
<h3>Comprendre le temps</h3>
<ul>
<li>Autour d’une <b>dépression</b>, dans l’hémisphère Nord, le vent tourne dans le <b>sens inverse des aiguilles d’une montre</b> ; autour d’un anticyclone, dans le sens des aiguilles.</li>
<li>Isobares serrées sur la carte = vent fort.</li>
<li>Baromètre qui <b>baisse vite</b> (plusieurs hectopascals en 3 heures) : dégradation proche.</li>
<li><b>Brise de mer</b> l’après-midi par beau temps (de la mer vers la terre) ; brise de terre la nuit.</li>
<li>Vent contre courant : la mer se creuse et devient courte et dangereuse.</li>
<li>Passage d’un front froid : grains, averses, vent qui forcit puis tourne à droite (dans le sens des aiguilles).</li>
</ul>
<p class="note"><b>Piège d’examen :</b> « vent de Nord-Ouest » = le vent <b>vient</b> du Nord-Ouest. Un courant « portant à l’Est » <b>va</b> vers l’Est.</p>`},

{id:'sec', t:'Sécurité, matériel et VHF', niv:'c', h:`
<h3>Matériel d’armement (repères Division 240)</h3>
<p><b>Basique (2 milles)</b> : un gilet (équipement individuel de flottabilité) par personne, un moyen lumineux (lampe étanche), un moyen d’assèchement, un moyen de remonter à bord une personne tombée à l’eau, un dispositif de remorquage, une ligne de mouillage, un extincteur si moteur ou appareil à flamme, connaître les heures de marée du jour.</p>
<p><b>Côtier (6 milles)</b>, en plus : <b>3 feux rouges automatiques à main</b>, un dispositif de repérage et d’assistance pour personne tombée à l’eau (bouée), un <b>compas magnétique</b>, la ou les <b>cartes marines</b> officielles de la zone (papier ou électroniques), le <b>RIPAM</b> et un document décrivant le <b>balisage</b>.</p>
<p><b>Semi-hauturier et hauturier</b> : VHF fixe, radeau de survie, harnais et longes, trousse de secours, livre des feux, annuaire des marées, journal de bord, moyen de recevoir la météo, balise de détresse au-delà de 60 milles…</p>
<p class="small mut">La Division 240 est régulièrement modifiée : vérifier la liste à jour sur le site du ministère de la Mer (voir Ressources).</p>
<h3>Gilets</h3>
<ul>
<li>50 N : aide à la flottabilité, zone basique.</li>
<li>100 N au moins jusqu’à 6 milles ; 150 N au moins au-delà. Les enfants de 30 kg ou moins portent un gilet de 100 N au moins.</li>
<li>Bien ajusté, sous-cutale passée. On le porte, on ne le range pas.</li>
</ul>
<h3>VHF et secours</h3>
<table><tr><th>Élément</th><th>À retenir</th></tr>
<tr><td>Canal 16</td><td>Veille, détresse, urgence, appel</td></tr>
<tr><td>Canal 70</td><td>Réservé aux alertes numériques ASN, jamais en phonie</td></tr>
<tr><td>CROSS</td><td>Centres régionaux opérationnels de surveillance et de sauvetage. Depuis un téléphone en France (si réseau disponible) : <b>196</b></td></tr>
<tr><td>MAYDAY</td><td><b>Détresse</b> : danger grave et imminent pour le bateau ou une personne</td></tr>
<tr><td>PAN PAN</td><td><b>Urgence</b> : problème sérieux sans danger immédiat (avarie, blessé)</td></tr>
<tr><td>SÉCURITÉ</td><td>Message concernant la sécurité de la navigation ou la météo</td></tr></table>
<h3>Le message de détresse</h3>
<ol>
<li>MAYDAY, MAYDAY, MAYDAY</li>
<li>Ici (nom du bateau, 3 fois)</li>
<li>MAYDAY, nom du bateau</li>
<li>Position (latitude, longitude ou relèvement et distance d’un point connu)</li>
<li>Nature de la détresse et aide demandée</li>
<li>Nombre de personnes à bord, autres informations utiles</li>
<li>« Terminé » ; puis écouter</li>
</ol>
<p class="note"><b>Piège d’examen :</b> un homme à la mer est une <b>détresse</b> (MAYDAY), pas une urgence. Une panne moteur loin de tout danger est une <b>urgence</b> (PAN PAN).</p>`},

{id:'nav', t:'Carte et navigation côtière', niv:'c', h:`
<h3>Se repérer sur la carte</h3>
<ul>
<li><b>Latitude</b> : de 0° à 90° Nord ou Sud de l’équateur. Se lit sur les <b>bords verticaux</b> de la carte.</li>
<li><b>Longitude</b> : de 0° à 180° Est ou Ouest du méridien de Greenwich. Se lit sur les <b>bords horizontaux</b>.</li>
<li>Le <b>mille marin</b> (1 852 m) = <b>1 minute de latitude</b>. Les distances se mesurent donc sur l’échelle des latitudes, à hauteur de la zone de travail. Jamais sur l’échelle des longitudes.</li>
<li>Le <b>nœud</b> = 1 mille par heure.</li>
</ul>
<h3>Lire les fonds</h3>
<ul>
<li>Les <b>sondes</b> sont données par rapport au <b>zéro hydrographique</b>, proche des plus basses mers : à marée basse, on a presque toujours au moins la sonde.</li>
<li>Une sonde <b>soulignée</b> est un <b>découvrant</b> : la hauteur au-dessus du zéro, qui découvre à marée basse.</li>
<li>Les <b>isobathes</b> relient les points de même profondeur. L’estran (zone qui découvre) est souvent coloré en vert.</li>
<li>Les hauteurs des phares et amers sont comptées au-dessus du niveau des pleines mers.</li>
</ul>
<h3>Caps et relèvements</h3>
<ul>
<li><b>Nord vrai</b> (géographique), <b>nord magnétique</b> (là où pointe une boussole sans perturbation), <b>nord compas</b> (influencé par le bateau).</li>
<li><b>Déclinaison</b> (D) : écart entre vrai et magnétique, indiquée sur la rose de la carte avec son évolution annuelle. <b>Déviation</b> (d) : écart dû au bateau, donnée par la courbe de déviation.</li>
<li>Un <b>relèvement</b> est l’angle, compté depuis le nord dans le sens des aiguilles d’une montre, entre le nord et la direction d’un amer.</li>
<li>Un <b>alignement</b> de deux amers donne une ligne de position très sûre, sans calcul ni compas.</li>
<li>Point par <b>2 ou 3 relèvements</b> d’amers bien répartis (idéalement à 60° à 90° les uns des autres). Le petit triangle obtenu s’appelle le <b>chapeau</b>.</li>
</ul>
<h3>Instruments et électronique</h3>
<ul>
<li>Règle Cras (ou rapporteur) pour tracer et lire les directions, compas à pointes sèches pour les distances.</li>
<li>Le GPS donne une position en WGS 84 : vérifier que la carte utilise le même système.</li>
<li>Le GPS peut tomber en panne : garder une position estimée sur la carte, et l’heure de chaque point dans le journal.</li>
</ul>`},

{id:'mar', t:'Marées et courants', niv:'c', h:`
<h3>Le vocabulaire</h3>
<ul>
<li><b>Pleine mer (PM)</b> et <b>basse mer (BM)</b>. Sur l’Atlantique et la Manche, environ 6 h 12 entre PM et BM, et deux marées par jour.</li>
<li><b>Marnage</b> = hauteur de PM − hauteur de BM.</li>
<li><b>Coefficient</b> : de 20 à 120. Vers 45 : <b>mortes-eaux</b> (faible marnage) ; vers 95 : <b>vives-eaux</b> (fort marnage). 70 = marée moyenne.</li>
<li>Les vives-eaux suivent de peu la pleine et la nouvelle lune ; les mortes-eaux, les quartiers de lune.</li>
<li><b>Flot</b> : courant de marée montante ; <b>jusant</b> : marée descendante ; <b>étale</b> : moment sans courant.</li>
<li>Les heures et hauteurs sont dans l’<b>annuaire des marées</b> (SHOM) pour un port de référence, avec des corrections pour les ports rattachés.</li>
</ul>
<h3>Hauteur d’eau</h3>
<p><b>Hauteur d’eau = sonde + hauteur de la marée</b>. Pour un découvrant (sonde soulignée) : hauteur d’eau = hauteur de la marée − découvrement.</p>
<p>Pour passer : hauteur d’eau ≥ <b>tirant d’eau + pied de pilote</b> (marge de sécurité sous la quille, souvent 0,5 à 1 m selon la houle et le fond).</p>
<h3>La règle des douzièmes</h3>
<p>Entre BM et PM, la mer ne monte pas à vitesse constante. On découpe la durée de la marée en 6 « heures-marée » (durée ÷ 6) :</p>
<table><tr><th>Heure-marée</th><th>1re</th><th>2e</th><th>3e</th><th>4e</th><th>5e</th><th>6e</th></tr>
<tr><td>Variation</td><td>1/12</td><td>2/12</td><td>3/12</td><td>3/12</td><td>2/12</td><td>1/12</td></tr>
<tr><td>Cumul</td><td>1/12</td><td>3/12</td><td>6/12</td><td>9/12</td><td>11/12</td><td>12/12</td></tr></table>
<p><b>Exemple</b> : BM 1,2 m, PM 5,0 m, marnage 3,8 m, donc 1/12 ≈ 0,32 m. Deux heures-marée après la BM : 1,2 + 3 × 0,32 = 2,15 m.</p>
<h3>Courants</h3>
<ul>
<li>Un courant est donné par la direction <b>vers laquelle il porte</b> et sa vitesse en nœuds.</li>
<li>Ils sont plus forts en vives-eaux, autour des caps et dans les passages resserrés. L’atlas des courants les donne heure par heure autour de la PM d’un port.</li>
<li>Courant contre le vent = mer courte et creuse : choisir l’heure de passage d’un raz.</li>
</ul>`},

{id:'hau', t:'Navigation hauturière : calculs', niv:'h', h:`
<h3>Conversion des caps</h3>
<p>On additionne algébriquement, avec <b>Est positif, Ouest négatif</b> :</p>
<ul>
<li><b>Variation W = D + d</b> (déclinaison + déviation)</li>
<li><b>Cv = Cc + W</b> (cap vrai = cap compas + variation)</li>
<li>Dans l’autre sens : <b>Cc = Cv − W</b></li>
<li>Même règle pour un relèvement : <b>Zv = Zc + W</b></li>
</ul>
<p><b>Exemple</b> : Cc 245°, D = 2° W, d = 4° E. W = −2 + 4 = +2°. Cv = 247°.</p>
<p class="note"><b>Astuce :</b> du compas vers la carte (vrai), on <b>ajoute</b> l’Est. De la carte vers le compas, on le retire.</p>
<h3>La dérive due au vent</h3>
<p>Le vent pousse le bateau sous le vent : la <b>route surface</b> (Rs) s’écarte du cap vrai.</p>
<ul>
<li>Vent venant de <b>bâbord</b> (bâbord amure) : le bateau dérive vers tribord, <b>Rs = Cv + dérive</b>.</li>
<li>Vent venant de <b>tribord</b> (tribord amure) : <b>Rs = Cv − dérive</b>.</li>
</ul>
<h3>Le courant</h3>
<p>La <b>route fond</b> (Rf) et la <b>vitesse fond</b> (Vf) s’obtiennent en ajoutant deux vecteurs : le vecteur surface (Rs, vitesse surface) et le vecteur courant (direction vers laquelle il porte, vitesse).</p>
<ul>
<li><b>Problème direct</b> (point estimé) : on trace le vecteur surface pour 1 h, puis au bout le vecteur courant pour 1 h. Le segment de départ à l’arrivée donne Rf et Vf.</li>
<li><b>Problème inverse</b> (cap à suivre) : on trace la route fond voulue, le vecteur courant depuis le départ, puis on cherche avec le compas à pointes sèches où un arc de rayon « vitesse surface » coupe la route fond. La direction trouvée donne Rs, d’où on remonte au cap compas.</li>
</ul>
<h3>Distance, vitesse, temps</h3>
<p><b>Distance (milles) = vitesse (nœuds) × temps (heures)</b>. Astuce : à 6 nœuds, 1 mille toutes les 10 minutes.</p>
<h3>Identifier un phare</h3>
<p>Une mention comme <b>Fl(3) WR 12s 18m 15/12M</b> se lit : 3 éclats groupés, secteurs blanc et rouge, cycle de 12 secondes, feu à 18 m au-dessus des pleines mers, portée 15 milles pour le blanc et 12 pour le rouge.</p>
<p>La <b>portée lumineuse</b> dépend de l’intensité du feu et de la visibilité ; la <b>portée géographique</b> de la hauteur du feu et de celle de l’œil de l’observateur (rotondité de la Terre).</p>
<h3>L’épreuve</h3>
<p>Matériel courant : règle Cras, compas à pointes sèches, crayon, gomme. S’entraîner sur une <b>carte d’exercice du SHOM</b> (le travail porte sur la carte, la marée et des questions de cours : météo, sécurité au large, réglementation, balisage et feux). Barème et documents fournis : à confirmer auprès du service instructeur.</p>`},

{id:'lar', t:'Au large : météo, sécurité, électronique', niv:'h', h:`
<h3>Météo au large</h3>
<ul>
<li><b>Loi de Buys-Ballot</b> : dans l’hémisphère Nord, dos au vent, la dépression est sur votre <b>gauche</b> (un peu en avant).</li>
<li>Une dépression arrive : nuages élevés (cirrus) qui envahissent le ciel, baromètre qui baisse, vent qui s’oriente au Sud. Front chaud : pluie continue, visibilité médiocre. Front froid : grains violents, rotation du vent à droite (vers le Nord-Ouest), éclaircies.</li>
<li><b>Houle</b> : vagues formées ailleurs, longues et régulières. <b>Mer du vent</b> : vagues levées par le vent local.</li>
<li>Sources au large : bulletins large et grand large, <b>NAVTEX</b> (518 kHz, réception écrite automatique), fichiers de prévision (GRIB) par satellite ou radio, VHF des CROSS près des côtes.</li>
</ul>
<h3>Sécurité au-delà de 60 milles</h3>
<ul>
<li>Radeau de survie adapté au nombre de personnes, révisé.</li>
<li>Balise de détresse <b>406 MHz</b> enregistrée, VHF fixe avec ASN reliée au GPS.</li>
<li>Harnais et longes, lignes de vie, moyens de faire le point sans GPS (carte, compas, journal).</li>
<li>Avant de partir : prévenir un proche de l’itinéraire et de l’heure d’arrivée estimée.</li>
</ul>
<h3>Aides électroniques</h3>
<ul>
<li><b>AIS</b> : chaque navire équipé diffuse identité, position, cap et vitesse. Les plaisanciers utilisent souvent la classe B. Tous les navires ne sont pas équipés.</li>
<li><b>Radar</b> : un écho dont le relèvement reste constant et dont la distance diminue signale un risque d’abordage.</li>
<li><b>Carte électronique</b> : vérifier l’échelle et la mise à jour ; le zoom ne crée pas de détails absents de la carte.</li>
</ul>
<p class="note"><b>Règle d’or :</b> l’électronique aide, mais la veille visuelle reste obligatoire.</p>`}
],

// Questions : [thème, question, options (la bonne est à l’indice donné), indice, explication, illustration facultative]
QS: [
// Réglementation
['reg','Au-delà de quelle puissance moteur faut-il un permis plaisance ?',['4,5 kW (6 ch)','10 kW (13,5 ch)','2 kW (3 ch)'],0,'Le permis est exigé au-delà de 4,5 kW, soit 6 chevaux.'],
['reg','L’option côtière permet de naviguer…',['Jusqu’à 6 milles d’un abri','Jusqu’à 6 milles du port de départ','Jusqu’à 12 milles de la côte'],0,'La limite est de 6 milles d’un abri, quel qu’il soit.'],
['reg','Combien d’erreurs sont admises au QCM de l’option côtière (40 questions) ?',['3','5','8'],1,'40 questions, 5 erreurs maximum.'],
['reg','L’extension hauturière…',['Exige d’avoir déjà l’option côtière','Remplace l’option côtière','Comporte une épreuve pratique en mer'],0,'C’est une extension : il faut l’option côtière. L’épreuve est théorique, sur carte.'],
['reg','Dans la bande des 300 m, la vitesse est limitée à…',['3 nœuds','5 nœuds','8 nœuds'],1,'5 nœuds, sauf dans les chenaux balisés prévus pour traverser cette bande.'],
['reg','Un bateau arbore le pavillon Alpha (blanc et bleu). Cela signifie…',['Des plongeurs sont en immersion','Le bateau demande un pilote','Le bateau est en quarantaine'],0,'Alpha : plongeurs en immersion. On s’éloigne et on ralentit.'],
['reg','La navigation semi-hauturière s’étend jusqu’à…',['20 milles d’un abri','60 milles d’un abri','200 milles de la côte'],1,'Basique 2 milles, côtière 6, semi-hauturière 60, hauturière au-delà.'],
['reg','Qui est responsable de la sécurité du bateau et de l’équipage ?',['Le propriétaire, toujours','Le chef de bord','Le plus expérimenté à bord'],1,'Le chef de bord, désigné avant le départ, est responsable du bateau, de l’équipage et du respect des règles.'],
['reg','Un abri est…',['Tout endroit de la côte','Un lieu où l’on peut se mettre en sécurité et débarquer quelle que soit la météo prévue','Uniquement un port de plaisance'],1,'Ce peut être un port, un mouillage protégé… s’il permet d’accéder à terre et de se mettre en sécurité.'],
['reg','Une zone de baignade balisée par des bouées jaunes est…',['Ouverte aux bateaux à moins de 3 nœuds','Interdite aux bateaux','Réservée aux voiliers'],1,'Les zones réservées à la baignade sont interdites à tout engin à moteur ou à voile.'],
['reg','Les eaux territoriales s’étendent jusqu’à…',['6 milles','12 milles','24 milles'],1,'12 milles des lignes de base.'],
['reg','Vous voyez une personne en difficulté dans l’eau. Vous devez…',['Prévenir les secours et lui porter assistance si possible sans danger grave pour votre bord','Continuer, ce n’est pas votre rôle','Attendre l’arrivée du CROSS sans intervenir'],0,'L’assistance aux personnes en danger en mer est une obligation.'],

// Balisage
['bal','Vous rentrez au port. La marque rouge doit être laissée…',['À bâbord','À tribord','Indifféremment'],0,'Région A : rouge à bâbord en entrant au port.','m:BA'],
['bal','Cette marque est une…',['Cardinale Nord','Cardinale Sud','Marque de danger isolé'],0,'Deux cônes pointes en haut, noir en haut : cardinale Nord. On passe au nord.','m:CN'],
['bal','Cette marque est une…',['Cardinale Est','Cardinale Ouest','Cardinale Sud'],1,'Cônes pointe contre pointe, jaune-noir-jaune : cardinale Ouest. On passe à l’ouest.','m:CW'],
['bal','Cette marque est une…',['Cardinale Nord','Cardinale Est','Cardinale Sud'],2,'Pointes en bas, jaune sur noir : cardinale Sud.','m:CS'],
['bal','Cette marque est une…',['Cardinale Est','Cardinale Ouest','Danger isolé'],0,'Cônes base contre base, noir-jaune-noir : cardinale Est.','m:CE'],
['bal','Vous apercevez une cardinale Est. Où passez-vous ?',['À l’est de la marque','À l’ouest de la marque','Au plus près de la marque'],0,'On passe du côté qui porte le nom de la cardinale : à l’est.'],
['bal','Un feu blanc fait 9 scintillements puis s’arrête. C’est une cardinale…',['Est','Sud','Ouest'],2,'9 comme 9 h sur un cadran : l’Ouest.'],
['bal','Feu blanc : 6 scintillements suivis d’un éclat long. C’est une cardinale…',['Sud','Est','Nord'],0,'6 h au cadran, et l’éclat long distingue le Sud de l’Ouest.'],
['bal','Feu blanc scintillant continu : c’est une cardinale…',['Nord','Est','Ouest'],0,'La Nord scintille en continu.'],
['bal','Cette marque signale…',['Un danger isolé, eaux saines tout autour','Le milieu d’un chenal','Une zone de baignade'],0,'Noire et rouge, deux sphères noires : danger isolé de faible étendue.','m:DI'],
['bal','Cette marque signale…',['Des eaux saines (milieu de chenal, atterrissage)','Un danger isolé','Une épave récente'],0,'Bandes verticales rouges et blanches, une sphère rouge : eaux saines.','m:ES'],
['bal','Cette marque jaune avec un X indique…',['Une zone ou un usage particulier (baignade, câble, mouillage…)','Un nouveau danger','La limite d’un chenal'],0,'Marque spéciale : jaune, voyant en X, feu jaune.','m:SP'],
['bal','Cette marque bleue et jaune signale…',['Un nouveau danger non porté sur les cartes','Une zone de plongée','Une marque spéciale'],0,'Bandes verticales bleues et jaunes, croix jaune, feu alternant bleu et jaune.','m:DN'],
['bal','Les marques latérales de tribord portent des numéros…',['Pairs','Impairs','Lettres'],1,'Tribord (vert) impairs, bâbord (rouge) pairs.'],
['bal','Quel voyant porte une marque latérale tribord ?',['Un cylindre','Un cône pointe en haut','Deux sphères'],1,'Tribord : cône vert pointe en haut. Bâbord : cylindre rouge.','m:TR'],
['bal','Le feu d’une marque de danger isolé est…',['Blanc, 2 éclats groupés','Rouge, 1 éclat','Jaune fixe'],0,'Fl(2) blanc : « 2 » comme les 2 sphères.'],
['bal','Un feu « Oc » (à occultations) a…',['Plus de lumière que d’obscurité','Plus d’obscurité que de lumière','Autant de lumière que d’obscurité'],0,'Occultations : la lumière domine, coupée par de brèves éclipses.'],
['bal','Un feu « Iso 4s » est…',['Un feu à 4 éclats','Un feu où lumière et obscurité durent chacune 2 s','Un feu fixe visible à 4 milles'],1,'Isophase : durées égales ; le cycle complet dure 4 secondes.'],
['bal','Vous sortez du port. La marque verte se laisse…',['À tribord','À bâbord','Indifféremment'],1,'En sortant, tout s’inverse : on laisse la verte à bâbord (à gauche).'],
['bal','Une marque rouge avec une large bande verte indique que le chenal préféré…',['Passe à tribord de la marque','Passe à bâbord de la marque','Est fermé'],0,'Marque de bifurcation : la couleur principale (rouge, « bâbord ») dit comment la traiter pour le chenal principal ; on la laisse à bâbord, le chenal préféré est à tribord.'],

// Feux
['feu','Vous voyez ces feux droit devant. C’est…',['Un navire à moteur qui vient vers vous','Un voilier qui s’éloigne','Un navire au mouillage'],0,'Feu de tête de mât blanc et les deux feux de côté : un navire à moteur, de face.','l:w/g.r'],
['feu','Vous voyez ces feux. C’est…',['Un chalutier','Un pilote','Un navire au mouillage'],0,'Vert sur blanc : chalutier en pêche.','l:g/w'],
['feu','Vous voyez ces feux. C’est…',['Un navire non maître de sa manœuvre','Un navire échoué','Un navire de pêche'],0,'Deux rouges superposés, sans feu de côté : non maître de sa manœuvre, qui n’avance pas.','l:r/r'],
['feu','Vous voyez ces feux. C’est…',['Un navire à capacité de manœuvre restreinte','Un navire handicapé par son tirant d’eau','Un pilote'],0,'Rouge, blanc, rouge : capacité de manœuvre restreinte (dragage, travaux, câblier…).','l:r/w/r'],
['feu','Vous voyez ces feux. C’est…',['Un navire handicapé par son tirant d’eau','Un navire non maître de sa manœuvre','Un navire échoué'],0,'Trois rouges superposés : tirant d’eau. Ne pas le gêner.','l:r/r/r'],
['feu','Vous voyez ces feux. C’est…',['Un bateau pilote en service','Un navire de pêche','Un remorqueur'],0,'Blanc sur rouge : pilote à bord.','l:w/r'],
['feu','Vous voyez ces feux. C’est…',['Un navire de pêche autre qu’un chalutier','Un chalutier','Un pilote'],0,'Rouge sur blanc : pêche autre que le chalut (filets, palangres…).','l:r/w'],
['feu','Vous voyez un seul feu vert. Que savez-vous ?',['Vous voyez le flanc tribord d’un navire','Vous voyez le flanc bâbord d’un navire','C’est une marque latérale bâbord'],0,'Vert = feu de côté tribord. Attention : ce peut aussi être une marque latérale tribord, d’où la veille attentive.','l:g'],
['feu','Le secteur d’un feu de côté est de…',['112,5°','135°','225°'],0,'Chaque feu de côté couvre 112,5°, de l’avant à 22,5° sur l’arrière du travers.'],
['feu','Le feu de poupe est blanc et couvre…',['112,5°','135°','360°'],1,'135° vers l’arrière.'],
['feu','Un voilier de 12 m sous voiles peut regrouper ses feux…',['Dans un feu tricolore en tête de mât','Dans un feu blanc tout horizon','Il n’en a pas besoin'],0,'Moins de 20 m : feu tricolore autorisé, mais jamais avec le moteur en route.'],
['feu','De jour, un voilier qui avance au moteur voiles hissées montre…',['Un cône pointe en bas','Une boule','Rien de particulier'],0,'Cône pointe en bas : il est considéré comme un navire à moteur.'],
['feu','Une boule noire dans la mâture d’un navire signifie…',['Il est au mouillage','Il est échoué','Il est en pêche'],0,'Une boule : mouillage. Trois boules : échoué.'],
['feu','Deux cônes réunis par la pointe signalent…',['Un navire en pêche','Un remorquage','Un navire au moteur'],0,'Marque de jour des navires en train de pêcher.'],
['feu','Un cylindre noir dans la mâture d’un navire signale…',['Un navire handicapé par son tirant d’eau','Un navire au mouillage','Un plongeur'],0,'Cylindre = tirant d’eau (de nuit, 3 feux rouges).'],
['feu','Boule, losange, boule de jour signalent…',['Un navire à capacité de manœuvre restreinte','Un navire échoué','Un remorquage court'],0,'Équivalent de jour du rouge-blanc-rouge.'],
['feu','Vous voyez un feu jaune au-dessus d’un feu blanc de poupe. C’est…',['Un remorqueur vu de l’arrière','Un pilote','Une marque spéciale'],0,'Le feu jaune de remorquage est placé au-dessus du feu de poupe.','l:y/w'],
['feu','Vous voyez ces feux. C’est…',['Un navire au mouillage de moins de 50 m','Un navire échoué','Un pilote en service'],0,'Un seul feu blanc tout horizon, immobile : mouillage. Attention, un navire vu de l’arrière montre aussi un blanc (poupe) : observer s’il bouge.','l:w'],

// Barre
['bar','Deux voiliers se rapprochent, l’un bâbord amure, l’autre tribord amure. Qui s’écarte ?',['Celui qui est bâbord amure','Celui qui est tribord amure','Le plus petit'],0,'Amures différentes : bâbord amure laisse passer tribord amure.'],
['bar','Deux voiliers tribord amure se rapprochent. Qui s’écarte ?',['Celui qui est au vent','Celui qui est sous le vent','Le plus rapide'],0,'Même amure : celui au vent s’écarte.'],
['bar','Un voilier rattrape un navire à moteur. Qui s’écarte ?',['Le navire à moteur','Le voilier','Celui qui est sur la droite'],1,'Le rattrapant s’écarte toujours, quel que soit son type.'],
['bar','Deux navires à moteur arrivent face à face. Que font-ils ?',['Chacun vient sur tribord','Chacun vient sur bâbord','Le plus petit s’arrête'],0,'Règle 14 : chacun vient sur tribord et se croise bâbord contre bâbord.'],
['bar','Deux navires à moteur se croisent. Qui s’écarte ?',['Celui qui voit l’autre sur son tribord','Celui qui voit l’autre sur son bâbord','Le plus rapide'],0,'Règle 15 : celui qui a l’autre sur tribord s’écarte, en évitant de passer devant lui.'],
['bar','Comment savoir s’il existe un risque d’abordage ?',['Le relèvement de l’autre navire reste constant alors qu’il se rapproche','L’autre navire est plus gros','L’autre navire va plus vite'],0,'Relèvement constant et distance qui diminue : risque d’abordage.'],
['bar','Votre voilier navigue sous voiles. Il doit s’écarter…',['D’un navire en train de pêcher','D’un navire à moteur de plaisance','D’un jet-ski'],0,'Un voilier s’écarte des navires en pêche, non maîtres de leur manœuvre et à capacité restreinte.'],
['bar','Dans un chenal étroit, un voilier de 9 m doit…',['Serrer sur tribord et ne pas gêner les navires tenus au chenal','Rester au milieu du chenal','Avoir la priorité sur les cargos'],0,'Règle 9 : un voilier ou un navire de moins de 20 m ne doit pas gêner un navire qui ne peut naviguer que dans le chenal.'],
['bar','Vous devez traverser un dispositif de séparation du trafic. Comment ?',['Avec un cap perpendiculaire à la direction générale du trafic','En suivant la voie dans le sens du trafic','En diagonale pour gagner du temps'],0,'On traverse aussi vite que possible, cap perpendiculaire au trafic.'],
['bar','Le navire privilégié doit…',['Garder son cap et sa vitesse','S’arrêter','Faire des signaux lumineux'],0,'Il maintient cap et vitesse, mais il manœuvre si l’autre ne réagit pas.'],
['bar','Votre voilier avance au moteur, voiles hissées. Face à un voilier sous voiles…',['Vous êtes un navire à moteur et vous vous écartez','Vous êtes un voilier, la règle des amures s’applique','Vous êtes privilégié'],0,'Moteur en route = navire à moteur, même voiles hissées.'],
['bar','Par visibilité réduite, sans se voir, deux navires…',['N’ont plus de priorité : chacun manœuvre pour éviter','Appliquent la règle des amures','Le plus gros est privilégié'],0,'Règle 19 : pas de privilégié, chacun manœuvre tôt, en évitant de venir sur bâbord pour un navire sur l’avant du travers.'],
['bar','Un navire vous rattrape quand il arrive…',['À plus de 22,5° sur l’arrière de votre travers','Droit devant','Par votre travers exact'],0,'Dans ce secteur, de nuit, il ne voit que votre feu de poupe.'],
['bar','Un navire à moteur doit s’écarter…',['D’un voilier sous voiles','D’un autre navire à moteur venant de sa gauche','D’aucun navire'],0,'Hiérarchie : le navire à moteur s’écarte des voiliers, pêcheurs, non maîtres et capacité restreinte.'],
['bar','La veille doit être assurée…',['En permanence, par la vue, l’ouïe et tous les moyens disponibles','Seulement de nuit','Seulement près des côtes'],0,'Règle 5.'],
['bar','Vous êtes privilégié mais l’autre navire ne manœuvre pas et l’abordage devient imminent. Vous…',['Manœuvrez pour éviter l’abordage','Gardez votre cap, c’est votre droit','Klaxonnez et attendez'],0,'Règle 17 : le privilégié doit manœuvrer si l’abordage ne peut être évité par l’autre seul.'],

// Sons
['son','Un navire émet 1 son bref. Il vous indique…',['Je viens sur tribord','Je viens sur bâbord','Je bats en arrière'],0,'1 bref : tribord. 2 brefs : bâbord. 3 brefs : marche arrière.'],
['son','2 sons brefs signifient…',['Je viens sur bâbord','Je viens sur tribord','Je vous rattrape'],0,'2 brefs : je viens sur bâbord.'],
['son','3 sons brefs signifient…',['Je bats en arrière','Je suis au mouillage','Danger'],0,'3 brefs : je bats en arrière (machine arrière).'],
['son','5 sons brefs au moins signifient…',['Je doute de vos intentions','Homme à la mer','Je suis échoué'],0,'Signal de doute : au moins 5 brefs rapides.'],
['son','Dans la brume, vous entendez 1 son long toutes les 2 minutes. C’est…',['Un navire à moteur faisant route','Un voilier','Un navire au mouillage'],0,'1 long : moteur qui avance. 2 longs : moteur stoppé.'],
['son','Dans la brume, 1 son long suivi de 2 brefs signale…',['Un voilier, un pêcheur ou un navire à manœuvre limitée','Un navire à moteur stoppé','Un navire remorqué'],0,'Signal commun à tous les « privilégiés » et au remorqueur.'],
['son','Dans la brume, vous entendez une cloche sonnée rapidement pendant 5 secondes chaque minute. C’est…',['Un navire au mouillage','Un navire échoué','Une bouée à cloche'],0,'Cloche rapide 5 s par minute : navire au mouillage. Échoué : 3 coups distincts avant et après.'],
['son','Dans la brume, votre voilier sous voiles émet…',['1 long + 2 brefs','1 long','2 longs'],0,'Voilier : 1 long + 2 brefs au moins toutes les 2 minutes.'],
['son','Quel signal est un signal de détresse ?',['Un feu rouge à main','Un feu blanc à éclats','3 sons brefs'],0,'Feu rouge à main, fusée rouge, fumigène orange, bras levés et abaissés lentement…'],
['son','Les pavillons N au-dessus de C signifient…',['Détresse','Plongeurs en immersion','Pilote à bord'],0,'N sur C : je suis en détresse.'],
['son','Une personne lève et abaisse lentement ses bras tendus de chaque côté. Elle signale…',['Une détresse','Qu’elle va virer','Que tout va bien'],0,'Signal de détresse visuel reconnu.'],
['son','Dans un chenal, 2 sons longs suivis d’1 bref signifient…',['Je compte vous rattraper par tribord','Je compte vous rattraper par bâbord','Je viens sur bâbord'],0,'2 longs + 1 bref : rattrapage par tribord. 2 longs + 2 brefs : par bâbord.'],
['son','Un son bref dure environ…',['1 seconde','3 secondes','5 secondes'],0,'Bref : environ 1 s. Long : 4 à 6 s.'],

// Météo
['met','Force 6 Beaufort correspond à…',['22 à 27 nœuds','11 à 16 nœuds','34 à 40 nœuds'],0,'Force 6 : vent frais, 22 à 27 nœuds.'],
['met','Force 8 Beaufort correspond à…',['17 à 21 nœuds','34 à 40 nœuds','48 à 55 nœuds'],1,'Force 8 : coup de vent, 34 à 40 nœuds.'],
['met','Un BMS côte est émis à partir de…',['Force 5','Force 7','Force 9'],1,'BMS côte dès force 7 prévue ; au large, dès force 8.'],
['met','Le bulletin « côte » couvre la zone jusqu’à…',['6 milles','20 milles','60 milles'],1,'20 milles de la côte ; au-delà, bulletin large.'],
['met','Un vent « de Sud-Ouest »…',['Vient du Sud-Ouest','Va vers le Sud-Ouest','Tourne au Sud-Ouest'],0,'Le vent est nommé d’après la direction d’où il vient.'],
['met','Le baromètre baisse de 6 hPa en 3 heures. Cela annonce…',['Une dégradation proche','Un temps stable','Une brise thermique'],0,'Une baisse rapide annonce l’arrivée d’une dépression ou d’un front.'],
['met','Dans l’hémisphère Nord, autour d’une dépression, le vent tourne…',['Dans le sens inverse des aiguilles d’une montre','Dans le sens des aiguilles d’une montre','Il ne tourne pas'],0,'Sens inverse autour d’une dépression ; sens des aiguilles autour d’un anticyclone.'],
['met','La brise de mer souffle…',['De la mer vers la terre, l’après-midi par beau temps','De la terre vers la mer, la nuit','Seulement en hiver'],0,'La terre chauffe plus vite que la mer : l’air monte et la brise de mer s’établit l’après-midi.'],
['met','Sur une carte météo, des isobares très serrées indiquent…',['Un vent fort','Un temps calme','Du brouillard'],0,'Plus les isobares sont serrées, plus le vent est fort.'],
['met','Où entendre les bulletins des CROSS en mer ?',['En VHF, après une annonce sur le canal 16','Sur le canal 70','Uniquement à la radio FM'],0,'Le CROSS annonce sur le 16 puis diffuse sur un canal de travail.'],
['met','Un courant de marée oppose sa direction à celle du vent. La mer devient…',['Plus courte et plus creuse','Plus plate','Plus longue'],0,'Vent contre courant : mer hachée et dangereuse.'],
['met','Après le passage d’un front froid, le vent…',['Tourne à droite (vers le Nord-Ouest) avec des grains','Tombe définitivement','Tourne à gauche'],0,'Le vent tourne vers le Nord-Ouest, avec averses et grains, puis éclaircies.'],

// Sécurité
['sec','Sur quel canal VHF assurer la veille et lancer un appel de détresse ?',['Canal 16','Canal 9','Canal 72'],0,'Canal 16 : veille, détresse, urgence et appel.'],
['sec','Un équipier est tombé à l’eau. Quel message radio ?',['MAYDAY','PAN PAN','SÉCURITÉ'],0,'Homme à la mer : danger grave et imminent, c’est une détresse.'],
['sec','Moteur en panne, au large, sans danger immédiat. Quel message radio ?',['MAYDAY','PAN PAN','SÉCURITÉ'],1,'Problème sérieux sans danger immédiat : urgence, PAN PAN.'],
['sec','Le message « SÉCURITÉ » concerne…',['La sécurité de la navigation ou la météo','Un blessé à bord','Une voie d’eau'],0,'Ex. : un conteneur à la dérive, un avis de coup de vent.'],
['sec','Quel numéro de téléphone appelle directement le CROSS ?',['112','196','18'],1,'En France, le 196 joint le CROSS si le réseau téléphonique est disponible ; en mer privilégier la VHF.'],
['sec','À quoi sert le canal 70 ?',['Aux alertes numériques ASN','Aux conversations entre plaisanciers','Aux bulletins météo'],0,'Canal 70 : appel sélectif numérique, jamais en phonie.'],
['sec','En zone côtière, il faut en plus du matériel basique…',['3 feux rouges automatiques à main','Un radeau de survie','Une balise de détresse'],0,'Côtier : feux rouges à main, bouée de sauvetage, compas, cartes, RIPAM et balisage.'],
['sec','Jusqu’à 6 milles d’un abri, le gilet doit offrir au moins…',['50 N','100 N','150 N'],1,'100 N au moins jusqu’à 6 milles ; 150 N au-delà.'],
['sec','Le compas magnétique est obligatoire…',['Dès la zone côtière','Seulement en hauturier','Jamais'],0,'Il fait partie de l’armement côtier.'],
['sec','Dans un message MAYDAY, juste après l’identification, on donne…',['La position','Le nom du chef de bord','Le port d’attache'],0,'La position est l’information la plus urgente pour les secours.'],
['sec','Un enfant de 25 kg doit porter un gilet d’au moins…',['50 N','100 N','150 N'],1,'Enfants de 30 kg ou moins : 100 N au moins, porté en permanence.'],
['sec','Un départ de feu au moteur. Quel est le premier réflexe ?',['Couper le moteur et l’arrivée de carburant, puis utiliser l’extincteur','Ouvrir grand le compartiment','Jeter de l’eau sur le moteur'],0,'On prive le feu de carburant ; on évite d’ouvrir en grand (apport d’air).'],
['sec','La bouée de sauvetage sert à…',['Repérer et aider la personne tombée à l’eau','Amarrer le bateau','Mesurer la vitesse'],0,'Dispositif de repérage et d’assistance, obligatoire dès la zone côtière.'],
['sec','La Division 240 est…',['La réglementation du matériel de sécurité des bateaux de plaisance','Un service de la gendarmerie maritime','Une zone de navigation'],0,'C’est le texte qui fixe l’armement obligatoire selon la zone.'],

// Navigation
['nav','Un mille marin vaut…',['1 852 m','1 609 m','1 000 m'],0,'1 852 m, soit une minute de latitude.'],
['nav','Où mesure-t-on les distances sur une carte marine ?',['Sur l’échelle des latitudes, à hauteur du trajet','Sur l’échelle des longitudes','N’importe où'],0,'1 minute de latitude = 1 mille ; l’échelle des longitudes varie avec la latitude.'],
['nav','1 nœud, c’est…',['1 mille par heure','1 km par heure','1 mille par minute'],0,'Unité de vitesse : 1 mille par heure.'],
['nav','Les sondes d’une carte marine sont données par rapport…',['Au zéro hydrographique','Au niveau des pleines mers','Au niveau moyen de la mer'],0,'Zéro hydrographique, proche des plus basses mers.'],
['nav','Une sonde soulignée (ex. 2₇ soulignée) indique…',['Un découvrant de 2,7 m au-dessus du zéro','Une profondeur de 2,7 m','Une épave'],0,'Sonde soulignée = hauteur qui découvre à marée basse.'],
['nav','La latitude se lit…',['Sur les bords verticaux de la carte','Sur les bords horizontaux','Sur la rose des vents'],0,'Latitude : bords gauche et droit. Longitude : haut et bas.'],
['nav','Deux amers alignés donnent…',['Une ligne de position sûre','Un point exact','La déclinaison'],0,'Un alignement est une ligne de position sans erreur de compas.'],
['nav','Un relèvement se compte…',['Depuis le nord, dans le sens des aiguilles d’une montre','Depuis l’axe du bateau','Depuis l’est'],0,'De 000° à 359°, depuis le nord.'],
['nav','L’écart entre nord vrai et nord magnétique s’appelle…',['La déclinaison','La déviation','La dérive'],0,'Déclinaison : donnée par la carte. Déviation : due au bateau.'],
['nav','La déviation est due…',['Aux masses métalliques et à l’électricité du bord','Au vent','Au courant'],0,'Elle change avec le cap ; on la lit sur la courbe de déviation.'],
['nav','Pour faire un point par relèvements, il vaut mieux des amers…',['Bien écartés les uns des autres (60° à 90°)','Presque alignés','Très lointains'],0,'Des relèvements trop proches se coupent mal.'],
['nav','À 5 nœuds, combien de temps pour parcourir 10 milles ?',['1 h','2 h','2 h 30'],1,'Temps = distance ÷ vitesse = 10 ÷ 5 = 2 h.'],
['nav','À 6 nœuds, quelle distance parcourez-vous en 40 minutes ?',['4 milles','2,4 milles','6 milles'],0,'6 nœuds = 1 mille toutes les 10 minutes : 4 milles.'],
['nav','Un GPS donne des positions dans le système…',['WGS 84','Lambert 93','Mercator'],0,'Vérifier que la carte est en WGS 84, sinon corriger.'],

// Marées
['mar','Hauteur d’eau = …',['Sonde + hauteur de la marée','Sonde − hauteur de la marée','Marnage + sonde'],0,'La marée s’ajoute à la sonde, mesurée depuis le zéro.'],
['mar','Le marnage est…',['La différence de hauteur entre PM et BM','La durée entre PM et BM','La vitesse du courant'],0,'Marnage = hauteur PM − hauteur BM.'],
['mar','Selon la règle des douzièmes, pendant la 3e heure de montée, la mer monte de…',['1/12 du marnage','2/12','3/12'],2,'1, 2, 3, 3, 2, 1 : la 3e heure fait 3/12.'],
['mar','Au bout de 3 heures-marée après la BM, la mer est montée de…',['3/12 du marnage','6/12 (la moitié)','9/12'],1,'1 + 2 + 3 = 6/12, la moitié.'],
['mar','Coefficient 95 : on est en…',['Vives-eaux','Mortes-eaux','Marée moyenne'],0,'Vers 95 : vives-eaux, forts marnages et courants.'],
['mar','Les marées de vives-eaux se produisent…',['Peu après la pleine et la nouvelle lune','Aux quartiers de lune','Uniquement aux équinoxes'],0,'Soleil et Lune alignés : effets additionnés.'],
['mar','Le flot est…',['Le courant de marée montante','Le courant de marée descendante','L’absence de courant'],0,'Flot : montant. Jusant : descendant. Étale : pas de courant.'],
['mar','Sur l’Atlantique, la durée moyenne entre BM et PM est d’environ…',['3 h','6 h','12 h'],1,'Environ 6 h 12.'],
['mar','Sonde 1,5 m, hauteur de marée 2,3 m. Hauteur d’eau ?',['3,8 m','0,8 m','2,3 m'],0,'1,5 + 2,3 = 3,8 m.'],
['mar','Découvrant de 1,0 m, hauteur de marée 3,2 m. Hauteur d’eau ?',['2,2 m','4,2 m','1,0 m'],0,'Pour un découvrant, on retranche : 3,2 − 1,0 = 2,2 m.'],
['mar','Tirant d’eau 1,6 m, pied de pilote 0,5 m. Hauteur d’eau minimale pour passer ?',['1,1 m','2,1 m','1,6 m'],1,'1,6 + 0,5 = 2,1 m.'],
['mar','Où trouver les heures et hauteurs de marée officielles ?',['Dans l’annuaire des marées du SHOM','Dans le RIPAM','Sur la carte marine seule'],0,'Annuaire du SHOM (ou ses données en ligne), avec corrections des ports rattachés.'],

// Hauturier
['hau','Cc 120°, W = +3°. Cap vrai ?',['123°','117°','120°'],0,'Cv = Cc + W = 120 + 3 = 123°.'],
['hau','Cv 200°, D = 4° W, d = 1° E. Cap compas à afficher ?',['203°','197°','205°'],0,'W = −4 + 1 = −3°. Cc = Cv − W = 200 + 3 = 203°.'],
['hau','La variation W est égale à…',['D + d','D − d','Cv + Cc'],0,'Somme algébrique de la déclinaison et de la déviation (Est +, Ouest −).'],
['hau','Cv 090°, vent venant de bâbord, dérive 5°. Route surface ?',['095°','085°','090°'],0,'Vent de bâbord : le bateau glisse vers tribord, Rs = Cv + dérive.'],
['hau','Cv 300°, vent venant de tribord, dérive 4°. Route surface ?',['304°','296°','300°'],1,'Vent de tribord : Rs = Cv − dérive = 296°.'],
['hau','Un courant de 2 nœuds porte au 180°. Il vient…',['Du Nord','Du Sud','De l’Est'],0,'Un courant porte VERS la direction donnée : il vient du Nord.'],
['hau','Rs 000° à 6 nœuds, courant portant au 000° à 2 nœuds. Vitesse fond ?',['8 nœuds','4 nœuds','6 nœuds'],0,'Courant dans le même sens : 6 + 2 = 8 nœuds.'],
['hau','Rs 090° à 5 nœuds, courant portant au 270° à 1 nœud. Vitesse fond ?',['4 nœuds','6 nœuds','5 nœuds'],0,'Courant de face : 5 − 1 = 4 nœuds, route fond 090°.'],
['hau','Pour corriger un courant et suivre une route fond voulue, on…',['Résout le triangle des vitesses (problème inverse)','Ajoute la vitesse du courant au cap','Ignore le courant s’il est faible'],0,'On trace le courant depuis le départ, puis un arc de rayon « vitesse surface » qui coupe la route fond voulue.'],
['hau','« Fl(4) 15s » signifie…',['4 éclats groupés, cycle de 15 s','1 éclat toutes les 4 s, portée 15 milles','4 occultations en 15 min'],0,'Groupe de 4 éclats, le cycle complet dure 15 secondes.'],
['hau','Dans « 20m 18M », les 18M sont…',['La portée en milles','La hauteur du feu','La période'],0,'m minuscule : hauteur en mètres. M majuscule : portée en milles.'],
['hau','La portée géographique d’un feu dépend…',['De sa hauteur et de celle de l’observateur','De son intensité seule','De sa couleur'],0,'C’est la rotondité de la Terre qui la limite.'],
['hau','Zc 045° sur un phare, W = −5°. Relèvement vrai à tracer ?',['040°','050°','045°'],0,'Zv = Zc + W = 45 − 5 = 040°.'],
['lar','Loi de Buys-Ballot (hémisphère Nord) : dos au vent, la dépression est…',['Sur votre gauche','Sur votre droite','Devant vous'],0,'Dos au vent, basses pressions à gauche.'],
['lar','Le NAVTEX est…',['Un système de réception écrite des avis météo et de sécurité (518 kHz)','Une balise de détresse','Un radar'],0,'Réception automatique de messages texte près des côtes.'],
['lar','Au radar, un écho se rapproche avec un relèvement constant. Vous…',['Avez un risque d’abordage et devez agir selon le RIPAM','Êtes en sécurité','Devez attendre'],0,'Même règle qu’à vue : relèvement constant = risque d’abordage.'],
['lar','La balise de détresse hauturière émet sur…',['406 MHz','156,8 MHz (canal 16)','518 kHz'],0,'Les balises de détresse satellitaires émettent sur 406 MHz.'],
['lar','L’AIS permet de…',['Voir l’identité, la position, le cap et la vitesse des navires équipés','Voir tous les navires sans exception','Recevoir la météo'],0,'Les petites unités non équipées n’apparaissent pas : veille visuelle obligatoire.'],
['hau','Vous partez à 08 h 30 pour 21 milles à 6 nœuds. Heure d’arrivée ?',['12 h 00','11 h 30','12 h 30'],0,'21 ÷ 6 = 3,5 h, soit 3 h 30 : arrivée 12 h 00.'],
['lar','La houle est…',['Une onde formée par un vent lointain','La mer levée par le vent local','Le courant de marée'],0,'La mer du vent est locale ; la houle vient d’ailleurs.']
],

RES: [
['Officiel : le permis',[
 ['Le permis plaisance (ministère de la Mer)','https://mer.gouv.fr/le-permis-plaisance-permis-de-conduire-les-bateaux-de-plaisance-moteur','Conditions, options, formation, examen (40 questions, 5 erreurs), extension hauturière.'],
 ['L’examen théorique du permis plaisance évolue','https://www.mer.gouv.fr/lexamen-theorique-du-permis-plaisance-evolue','Organisation du QCM en centres agréés.'],
 ['Arrêté du 28 septembre 2007 relatif au permis (Légifrance)','https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000651868/','Programme et modalités des épreuves, dont l’extension hauturière.'],
 ['Inscription à l’extension hauturière (cerfa 14680)','https://www.formulaires.service-public.fr/gf/cerfa_14680.do','Formulaire à envoyer à la délégation à la mer et au littoral.']]],
['Officiel : sécurité et règles',[
 ['Matériel d’armement et de sécurité (Division 240)','https://www.mer.gouv.fr/le-materiel-darmement-et-de-securite-et-les-limites-dutilisation','Liste à jour du matériel obligatoire selon la zone.'],
 ['Guide du matériel de sécurité (FF Voile, 2024)','https://cfcl.ffvoile.fr/media/onlfrgcq/equipement-se-curité-plaisance-en-mer_4p-2024_0.pdf','Synthèse en 4 pages, gilets, VHF, harnais.'],
 ['Texte du RIPAM (FF Voile)','https://competition.ffvoile.fr/media/qdrppcgy/ripam_2a.pdf','Le règlement complet : feux, marques, règles de barre, signaux.']]],
['Marées, cartes, météo',[
 ['Marées du SHOM','https://maree.shom.fr/','Heures et hauteurs de marée officielles par port.'],
 ['Cartes du SHOM (data.shom.fr)','https://data.shom.fr/','Consulter les cartes marines en ligne.'],
 ['Boutique du SHOM','https://diffusion.shom.fr/','Cartes papier, annuaires, carte d’exercice pour l’hauturier.'],
 ['Guide marine Météo-France (PDF)','https://meteofrance.fr/sites/meteofrance.fr/files/files/editorial/Guide_marine_octobre2022.pdf','Bulletins côte, large, BMS, zones et moyens de diffusion.'],
 ['Météo-France','https://meteofrance.com/','Prévisions marines, rubrique Mer.']]]
]
};
