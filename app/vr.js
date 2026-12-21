// Choque&Borde — module « Apprendre avec Virtual Regatta » : fiches, polaire interactive, exercices, quiz, liens.
// Contenu pédagogique original. Aucune connexion au jeu. Virtual Regatta est une marque de son éditeur, citée à titre informatif.
(() => {
const $ = id => document.getElementById(id);
if (!$('vr') || !window.Polaire) return;
const P = window.Polaire, R = Math.PI / 180, KEY = 'voile-vr';
const blank = () => ({ f: {}, lt: {}, ex: { ok: 0, n: 0 } });
const S = (() => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return blank(); } })();
const save = () => { try { window.CBStorage.writeRaw(KEY, JSON.stringify(S)); } catch (e) {} };
const CB = () => window.CB || { gain() {}, check() {} };
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b, st = 1) => a + st * Math.floor(Math.random() * ((b - a) / st + 1));
const f1 = x => x.toFixed(1).replace('.', ',');

/* ---------- Fiches ---------- */
const FICHES = [
 { id: 'jeu', t: 'Le jeu en bref', h: `<p>Virtual Regatta est un jeu de voile en ligne. Deux familles : les <b>courses au large</b> (Offshore), calquées sur les grandes courses réelles et jouées sur plusieurs jours avec la <b>météo réelle</b> prévue, et les <b>régates courtes</b> (Inshore), en temps réel autour de bouées.</p>
<p>Au large, on ne barre pas à la seconde : on choisit un <b>cap</b> ou un <b>angle au vent</b>, une <b>voile</b>, et on revient régulièrement ajuster sa route quand la météo évolue. C’est un excellent entraînement à la <b>stratégie</b> et à la <b>lecture de la météo</b>.</p>
<div class="note"><b>Ce que le jeu apprend bien :</b> polaires, VMG, choix de voiles, lecture des cartes de vent, routage, anticipation des bascules. <b>Ce qu’il n’apprend pas :</b> la mer formée, la fatigue, la sécurité, le matelotage, la vie à bord. Pour ça, il y a le reste de l’app et le bateau !</div>` },
 { id: 'pol', t: 'Lire une polaire', h: `<p>La <b>polaire</b> donne la vitesse du bateau (en nœuds) selon deux paramètres : la <b>force du vent réel</b> (TWS) et l’<b>angle entre le cap et le vent réel</b> (TWA).</p>
<ul><li>On la dessine en demi-cercle : le vent vient du haut, la distance au centre est la vitesse.</li><li><b>Zone morte</b> : sous 30 à 35° du vent, le bateau n’avance pas (vent debout).</li><li>Le bateau est en général le plus rapide au <b>travers</b> ou au <b>largue</b>, pas au vent arrière.</li><li>Plus de vent = plus vite, mais pas proportionnellement : la vitesse plafonne.</li></ul>
<div class="note"><b>Dans le jeu</b>, chaque bateau a sa polaire. Le pourcentage affiché par rapport à la polaire te dit si tu exploites bien ton bateau (bonne voile, pas de pénalité en cours).</div>
<p>Essaie l’onglet <b>Polaire interactive</b> pour la manipuler.</p>` },
 { id: 'vmg', t: 'La VMG', h: `<p>La <b>VMG</b> (Velocity Made Good) est la vitesse à laquelle tu te rapproches du vent (au près) ou t’en éloignes (au portant).</p>
<p class="big" style="font-size:28px">VMG = vitesse × cos(angle au vent)</p>
<ul><li>À 45° du vent à 5,7 nds : VMG = 5,7 × cos 45° ≈ <b>4,0 nds</b>.</li><li>À 60° à 6,6 nds : VMG = 6,6 × 0,5 = <b>3,3 nds</b>. Plus rapide sur l’eau, mais plus lent vers la bouée !</li></ul>
<p>Au près, il existe un <b>angle optimal</b> (souvent 40 à 45° sur un voilier de croisière) ; au portant, il est souvent entre 140 et 160° : on <b>tire des bords de largue</b> plutôt que de descendre plein vent arrière.</p>
<p>La <b>VMC</b> (Velocity Made on Course) est la même idée vers un point quelconque (une bouée, un port) : vitesse × cos(écart entre le cap et la route directe).</p>` },
 { id: 'voiles', t: 'Choisir sa voile', h: `<p>Chaque voile a sa <b>plage d’utilisation</b> : un angle au vent et une force de vent.</p>
<table class="stack"><tr><th>Voile</th><th>Allure</th><th>Remarque</th></tr>
<tr><td>Foc / génois</td><td>Près, travers</td><td>La voile polyvalente.</td></tr><tr><td>Code 0 / voile de reaching</td><td>Petit largue, travers dans le petit temps</td><td>Grande voile plate.</td></tr>
<tr><td>Gennaker / spi asymétrique</td><td>Largue</td><td>Envoyé sur un bout-dehors.</td></tr><tr><td>Spi symétrique</td><td>Grand largue, vent arrière</td><td>Tangon, plus de manœuvres.</td></tr>
<tr><td>Trinquette, voiles de brise</td><td>Vent fort</td><td>Plus petites, on réduit la toile.</td></tr></table>
<div class="note"><b>Dans le jeu comme en vrai</b>, changer de voile, virer ou empanner coûte de la vitesse pendant un moment. On évite donc les changements inutiles quand on est près de la limite entre deux voiles : on regarde la tendance du vent à venir.</div>
<p>Dans le simulateur de l’app : Foc ou Spi. Le spi devient intéressant au-delà d’environ 100° du vent.</p>` },
 { id: 'grib', t: 'Météo et fichiers GRIB', h: `<p>Un <b>fichier GRIB</b> est une prévision météo numérique : sur une grille de points, la direction et la force du vent (et d’autres paramètres) toutes les heures ou toutes les 3 heures.</p>
<ul><li>Les <b>modèles</b> globaux (par exemple GFS américain, ECMWF européen) couvrent le monde ; les modèles régionaux (comme AROME de Météo-France) sont plus fins près des côtes.</li><li>Les prévisions sont <b>recalculées plusieurs fois par jour</b> : la route idéale d’hier n’est plus forcément celle d’aujourd’hui.</li><li>Une <b>barbule</b> indique d’où vient le vent ; chaque grand trait vaut 10 nœuds, un petit 5.</li><li>Dans l’hémisphère Nord, le vent tourne dans le sens inverse des aiguilles d’une montre autour d’une dépression et dans le sens des aiguilles autour d’un anticyclone. Dos au vent, la dépression est à gauche (loi de Buys-Ballot).</li><li>Au centre d’un anticyclone, il y a peu de vent : c’est la zone à éviter.</li></ul>
<div class="note"><b>Réflexe :</b> regarde la <b>mise à jour</b> de la prévision avant de valider ta route, et ne fais pas une confiance aveugle à une prévision à plus de 3 jours.</div>` },
 { id: 'routage', t: 'Le routage', h: `<p>Le <b>routage</b> calcule la route la plus rapide en combinant la polaire et la prévision météo.</p>
<ol><li>On part du bateau et on calcule où il peut être dans 1 heure, dans tous les caps possibles : c’est une <b>isochrone</b>.</li><li>On recommence depuis chaque point de cette courbe, heure après heure.</li><li>La première isochrone qui touche l’arrivée donne le temps de course ; on remonte la route qui y mène.</li></ol>
<p>Ce que montre souvent un routage : la route la plus courte n’est pas la plus rapide. On fait un <b>détour</b> pour aller chercher plus de vent ou un meilleur angle, et on contourne les zones sans vent.</p>
<div class="note"><b>Programmer sa route</b> (points de passage, changements de cap à heure fixe) permet de ne pas rater une bascule la nuit. Vérifie toujours la route proposée avec ton bon sens : côtes, zones interdites, pénalités de manœuvre.</div>` },
 { id: 'tact', t: 'Tactique : bascules et laylines', h: `<p>Le vent n’est jamais stable : il <b>bascule</b> de quelques degrés à gauche puis à droite.</p>
<ul><li><b>Adonnante</b> : le vent tourne vers l’arrière du bateau, tu peux lofer et monter plus près de la bouée. On reste sur ce bord.</li><li><b>Refusante</b> : le vent tourne vers l’avant, tu dois abattre. C’est souvent le moment de <b>virer</b> : sur l’autre bord, la même bascule est adonnante.</li><li><b>Tribord amure</b> (vent venant de tribord), une rotation du vent vers la droite est adonnante. <b>Bâbord amure</b>, c’est l’inverse.</li></ul>
<p>Les <b>laylines</b> sont les deux routes qui mènent pile à la bouée au meilleur angle. Les atteindre trop tôt fait perdre le bénéfice des bascules ; les dépasser fait naviguer pour rien.</p>
<p>Les <b>risées</b> (zones plus foncées sur l’eau) apportent plus de vent : aller les chercher vaut souvent un petit détour.</p>` },
 { id: 'reel', t: 'Du jeu au vrai bateau', h: `<ul><li><b>Même logique</b> : polaire, VMG, bascules, choix de voile, lecture de la météo. Tout ce que tu comprends dans le jeu sert à bord.</li><li><b>Différences</b> : en vrai, les vagues ralentissent, l’équipage fatigue, une manœuvre ratée peut casser du matériel ou blesser. Le chef de bord prend des marges.</li><li><b>Sécurité d’abord</b> : en vrai, on ne choisit jamais une route « rapide » qui passe près d’une côte sous le vent ou dans une mer trop dure pour le bateau et l’équipage.</li><li>Un bon exercice : avant une sortie, regarde la prévision, devine les bords et l’allure, puis compare avec ce qui s’est passé.</li></ul>` }];

/* ---------- Quiz (q, options, bonne, explication) ---------- */
const QZ = [
 ['Une polaire donne la vitesse du bateau en fonction…', ['de la force du vent réel et de l’angle au vent réel', 'du cap compas et de la marée', 'de la houle et du courant'], 0, 'Polaire = vitesse selon TWS (force) et TWA (angle).'],
 ['Que vaut la VMG d’un bateau à 6 nds, 60° du vent ?', ['3 nds', '5,2 nds', '6 nds'], 0, '6 × cos 60° = 6 × 0,5 = 3 nds.'],
 ['Au près, pourquoi ne pas serrer le vent à 30° ?', ['Le bateau va trop lentement : la VMG chute', 'C’est interdit en course', 'Le spi se déchire'], 0, 'Trop près du vent, la vitesse s’effondre plus vite que l’angle ne fait gagner.'],
 ['Au vent arrière, que font souvent les bateaux rapides ?', ['Ils tirent des bords de largue et empannent', 'Ils descendent pile à 180°', 'Ils affalent tout'], 0, 'Vers 140 à 160° la vitesse est bien plus élevée qu’à 180° : la VMG est meilleure.'],
 ['Tu es tribord amure au près, le vent tourne vers la droite. C’est…', ['une adonnante', 'une refusante', 'sans effet'], 0, 'Tribord amure, le vent vient de la droite : s’il tourne vers la droite, il passe vers l’arrière du bateau, tu peux lofer.'],
 ['Tu es bâbord amure au près, le vent tourne vers la droite. Bon réflexe ?', ['Virer, la bascule est refusante pour toi', 'Rester, c’est une adonnante', 'Envoyer le spi'], 0, 'Bâbord amure, une rotation à droite est refusante ; sur l’autre bord elle devient adonnante.'],
 ['Un fichier GRIB, c’est…', ['une prévision météo numérique sur une grille', 'une carte marine', 'un réglage de voile'], 0, 'GRIB : format de données météo (vent, pression…) par point de grille et par échéance.'],
 ['Pourquoi revérifier sa route après une mise à jour météo ?', ['La prévision a pu changer et la route idéale avec', 'Pour gagner des points', 'Le bateau change de polaire'], 0, 'Les modèles sont recalculés plusieurs fois par jour.'],
 ['Sur une barbule, un grand trait vaut…', ['10 nœuds', '5 nœuds', '50 nœuds'], 0, 'Grand trait 10 nds, petit trait 5 nds, fanion 50 nds.'],
 ['Hémisphère Nord, dos au vent : où est la dépression ?', ['À gauche', 'À droite', 'Devant'], 0, 'Loi de Buys-Ballot : dos au vent, basses pressions à gauche dans l’hémisphère Nord.'],
 ['Au centre d’un anticyclone, on trouve…', ['peu de vent', 'les vents les plus forts', 'toujours du vent d’ouest'], 0, 'Les isobares sont espacées au centre d’un anticyclone : vent faible, zone à éviter en course.'],
 ['Une isochrone, c’est…', ['l’ensemble des points atteignables en un temps donné', 'une ligne d’égale pression', 'la ligne de départ'], 0, 'Le routage enchaîne les isochrones heure par heure.'],
 ['Pourquoi la route la plus courte n’est-elle pas toujours la plus rapide ?', ['Un détour peut offrir plus de vent ou un meilleur angle', 'À cause des règles du jeu', 'Parce que le GPS se trompe'], 0, 'Vitesse = polaire × vent : aller chercher la pression paie souvent.'],
 ['Changer de voile trop souvent…', ['fait perdre de la vitesse à chaque changement', 'n’a aucun effet', 'fait gagner du temps'], 0, 'Comme une manœuvre en vrai, un changement de voile ralentit le bateau un moment.'],
 ['Les laylines sont…', ['les routes qui mènent pile à la bouée au meilleur angle', 'les lignes de départ', 'les limites du plan d’eau'], 0, 'Atteinte trop tôt, la layline fait perdre le bénéfice des bascules.'],
 ['Une risée, sur l’eau, se repère…', ['à une zone plus sombre et ridée', 'à une zone plus claire et lisse', 'aux mouettes'], 0, 'Plus de vent = plus de rides = eau plus foncée.'],
 ['Régulateur sur l’angle au vent : si le vent tourne de 10°, le bateau…', ['tourne de 10° avec lui', 'garde son cap compas', 's’arrête'], 0, 'En mode angle au vent, le cap suit le vent ; en mode cap, c’est l’angle qui change.'],
 ['Dans la plage de 100 à 160° du vent, quelle voile est souvent la plus rapide ?', ['Le spi ou le gennaker', 'Le foc seul', 'La trinquette'], 0, 'Les voiles de portant sont faites pour ces angles.'],
 ['VMC : bateau à 7 nds, cap à 30° de la route directe vers le port. Vitesse de rapprochement ?', ['Environ 6,1 nds', '3,5 nds', '7 nds'], 0, '7 × cos 30° ≈ 7 × 0,87 ≈ 6,1 nds.'],
 ['Ce que le jeu n’apprend pas…', ['la mer formée, la fatigue et la sécurité à bord', 'la polaire', 'la VMG'], 0, 'Le jeu est un excellent entraînement à la stratégie, pas au matelotage ni à la sécurité.'],
 ['Pourquoi les prévisions à plus de 3 jours sont-elles à prendre avec recul ?', ['L’incertitude augmente avec l’échéance', 'Elles sont toujours fausses', 'Elles ne sont pas publiées'], 0, 'Plus l’échéance est lointaine, plus les modèles divergent.'],
 ['Tu dépasses la layline de 200 m avant de virer. Conséquence ?', ['Tu as fait du chemin pour rien', 'Tu gagnes de la vitesse', 'Aucune'], 0, 'Au-delà de la layline, tu reviens vers la bouée en abattant : distance perdue.']];

/* ---------- Exercices générés ---------- */
const EX = {
 vmg() { const a = rnd(38, 70), v = rnd(45, 75) / 10, r = v * Math.cos(a * R);
  return { q: `Le bateau avance à <b>${f1(v)} nds</b> à <b>${a}°</b> du vent réel. Quelle est sa VMG au près ?`, f: [['VMG (nds)', r]], tol: 0.15, e: `${f1(v)} × cos ${a}° = ${f1(v)} × ${Math.cos(a * R).toFixed(2).replace('.', ',')} ≈ ${f1(r)} nds.` }; },
 vmc() { const a = rnd(10, 60, 5), v = rnd(50, 90) / 10, r = v * Math.cos(a * R);
  return { q: `Tu fais route à <b>${f1(v)} nds</b>, ton cap est à <b>${a}°</b> de la route directe vers le waypoint. Quelle est ta VMC ?`, f: [['VMC (nds)', r]], tol: 0.15, e: `${f1(v)} × cos ${a}° ≈ ${f1(r)} nds.` }; },
 angle() { const tws = rnd(8, 18), up = Math.random() < 0.6, as = up ? mix([38, 42, 46, 52, 60]).slice(0, 4) : mix([120, 135, 145, 155, 170, 180]).slice(0, 4), sail = up ? 'foc' : 'spi';
  const rows = as.sort((a, b) => a - b).map(a => [a, Math.round(P.bsp(a, tws, sail) * 10) / 10]), g = rows.map(([a, v]) => Math.abs(v * Math.cos(a * R))), k = g.indexOf(Math.max(...g));
  return { q: `Extrait de polaire, vent de <b>${tws} nds</b>, ${up ? 'au près' : 'au portant (spi)'}. Quel angle donne la meilleure VMG ?<table style="max-width:320px;margin-top:6px"><tr><th>Angle</th><th>Vitesse</th></tr>${rows.map(([a, v]) => `<tr><td>${a}°</td><td>${f1(v)} nds</td></tr>`).join('')}</table>`,
   c: rows.map(r => r[0] + '°'), a: k, e: rows.map(([a, v], i) => `${a}° : ${f1(v)} × cos ${a}° = ${f1(g[i])}`).join(' ; ') + '.' }; },
 bascule() { const tr = Math.random() < 0.5, d = rnd(5, 15), right = Math.random() < 0.5, adon = tr === right;
  return { q: `Tu es au près <b>${tr ? 'tribord' : 'bâbord'} amure</b>. Le vent tourne de <b>${d}° vers la ${right ? 'droite' : 'gauche'}</b>. Que fais-tu ?`,
   c: ['C’est une adonnante : je lofe et je reste sur ce bord', 'C’est une refusante : j’abats, puis je vire'], a: adon ? 0 : 1,
   e: `${tr ? 'Tribord' : 'Bâbord'} amure, le vent vient de ${tr ? 'droite' : 'gauche'}. ${right === tr ? 'Il tourne vers l’arrière du bateau : adonnante.' : 'Il tourne vers l’avant du bateau : refusante, l’autre bord devient favorable.'}` }; },
 voile() { const a = rnd(50, 175, 5), tws = rnd(8, 18), bf = P.bsp(a, tws, 'foc'), bs = P.bsp(a, tws, 'spi'), k = bs > bf ? 1 : 0;
  return { q: `Vent <b>${tws} nds</b>, tu navigues à <b>${a}°</b> du vent. D’après la polaire du simulateur, quelle voile est la plus rapide ?`, c: ['Foc', 'Spi'], a: k,
   e: `Foc : ${f1(bf)} nds ; spi : ${f1(bs)} nds.${Math.abs(bs - bf) < 0.3 ? ' Écart faible : on évite de changer si le vent va bouger.' : ''}` }; } };
const EXN = { vmg: 'Calculer une VMG', vmc: 'Calculer une VMC', angle: 'Meilleur angle sur la polaire', bascule: 'Adonnante ou refusante ?', voile: 'Choisir la voile' };

/* ---------- Rendu ---------- */
let fc = 'jeu', cur = null, done = false, qz = [], qi = 0, qok = 0, qAns = false;
function tabs(p) { for (const b of $('vrTabs').children) b.setAttribute('aria-selected', b.dataset.p === p); for (const el of document.querySelectorAll('.vr-p')) el.hidden = el.id !== 'vrP-' + p;
  if (p === 'pol') polar(); if (p === 'ex' && !cur) newEx(); if (p === 'qz' && !qz.length) newQz(); }
$('vrTabs').onclick = e => { const p = e.target.closest('button')?.dataset.p; if (p) tabs(p); };
function fiches() { $('vrThs').innerHTML = FICHES.map(f => `<button data-f="${f.id}" aria-pressed="${f.id === fc}">${f.t}${S.f[f.id] ? ' ✓' : ''}</button>`).join('');
  const f = FICHES.find(x => x.id === fc); $('vrF').innerHTML = `<h3 class="pf-ft">${f.t}</h3>${f.h}`; }
$('vrThs').onclick = e => { const b = e.target.closest('button'); if (!b) return; fc = b.dataset.f; if (!S.f[fc]) { S.f[fc] = 1; save(); CB().gain(5); } fiches(); };

function polar() {
  const tws = +$('vrTws').value, twa = +$('vrTwa').value, sail = $('vrSail').value, c = 150, cx = 20, cy = 150, k = 12;
  const pt = (a, v) => [cx + Math.sin(a * R) * v * k, cy - Math.cos(a * R) * v * k];
  const path = s => { let d = ''; for (let a = 0; a <= 180; a += 2) { const [x, y] = pt(a, P.bsp(a, tws, s)); d += (a ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d; };
  let rings = ''; for (let v = 2; v <= 10; v += 2) rings += `<path d="M${cx} ${cy - v * k} A${v * k} ${v * k} 0 0 1 ${cx} ${cy + v * k}" fill="none" stroke="var(--line)"/><text x="${cx + 2}" y="${cy - v * k - 2}" font-size="9" fill="currentColor" opacity=".6">${v}</text>`;
  for (const a of [30, 45, 60, 90, 120, 150]) { const [x, y] = pt(a, 10.5); rings += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--line)"/><text x="${x + 2}" y="${y + 4}" font-size="9" fill="currentColor" opacity=".7">${a}°</text>`; }
  const v = P.bsp(twa, tws, sail), [px, py] = pt(twa, v), up = P.best(tws, true), dn = P.best(tws, false), g = v * Math.cos(twa * R);
  const [ux, uy] = pt(up.twa, up.v), [dx, dy] = pt(dn.twa, dn.v);
  $('vrSvg').innerHTML = `<svg viewBox="0 0 ${c + 20} 300" role="img" aria-label="Polaire de vitesse du bateau du simulateur">${rings}
<path d="${path('foc')}" fill="none" stroke="var(--sea)" stroke-width="${sail === 'foc' ? 3 : 1.5}" opacity="${sail === 'foc' ? 1 : .5}"/><path d="${path('spi')}" fill="none" stroke="#ff7a00" stroke-width="${sail === 'spi' ? 3 : 1.5}" opacity="${sail === 'spi' ? 1 : .5}"/>
<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" stroke="var(--acc)" stroke-width="2"/><circle cx="${px}" cy="${py}" r="5" fill="var(--acc)"/>
<circle cx="${ux}" cy="${uy}" r="4" fill="none" stroke="var(--tri)" stroke-width="2"/><circle cx="${dx}" cy="${dy}" r="4" fill="none" stroke="var(--tri)" stroke-width="2"/>
<text x="${cx + 4}" y="12" font-size="10" fill="currentColor">↓ vent</text></svg>`;
  $('vrTwsV').textContent = tws + ' nds'; $('vrTwaV').textContent = twa + '°';
  $('vrPR').innerHTML = `<div class="rg-hud"><div class="rg-c"><span>Vitesse</span><b>${f1(v)} nds</b></div><div class="rg-c"><span>VMG</span><b>${f1(Math.abs(g))} nds ${g >= 0 ? 'au vent' : 'sous le vent'}</b></div></div>
<p class="small" style="margin-top:8px">Meilleur angle au près : <b>${up.twa}°</b> (VMG ${f1(up.vmg)} nds, ${P.SNAME[up.sail].toLowerCase()}). Au portant : <b>${dn.twa}°</b> (VMG ${f1(dn.vmg)} nds, ${P.SNAME[dn.sail].toLowerCase()}). Cercles verts sur la courbe.</p>
<p class="small mut">Bleu : foc, orange : spi. C’est la polaire du bateau du simulateur de régate.</p>`;
}
for (const id of ['vrTws', 'vrTwa', 'vrSail']) $(id).oninput = polar;

$('vrExT').innerHTML = '<option value="">Au hasard</option>' + Object.entries(EXN).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
function newEx() { const t = $('vrExT').value || mix(Object.keys(EX))[0]; cur = EX[t](); done = false;
  $('vrExQ').innerHTML = `<p class="small mut">${EXN[t]}</p><p>${cur.q}</p>`; $('vrExE').innerHTML = '';
  $('vrExF').innerHTML = cur.f ? cur.f.map((f, i) => `<label>${f[0]}<input type="text" inputmode="decimal" data-k="${i}"></label>`).join('') + '<div class="row" style="margin-top:10px"><button class="p" id="vrExOk">Vérifier</button></div>'
    : cur.c.map((c, i) => `<button class="opt" data-i="${i}">${c}</button>`).join('');
  const ok = $('vrExOk'); if (ok) ok.onclick = check;
  $('vrExS').textContent = S.ex.n ? `${S.ex.ok} exercices justes du premier coup sur ${S.ex.n}.` : ''; }
function score(good) { if (done) return; done = true; S.ex.n++; if (good) { S.ex.ok++; CB().gain(5, 'exercice juste'); } save(); CB().check(); $('vrExS').textContent = `${S.ex.ok} exercices justes du premier coup sur ${S.ex.n}.`; }
function check() { const vals = [...$('vrExF').querySelectorAll('input')].map(i => parseFloat(i.value.replace(',', '.')));
  const good = cur.f.every((f, i) => Math.abs(vals[i] - f[1]) <= cur.tol); score(good);
  $('vrExE').innerHTML = `<p class="note"><b>${good ? 'Juste !' : 'Pas tout à fait.'}</b> ${cur.e}</p>`; }
$('vrExF').onclick = e => { const b = e.target.closest('button.opt'); if (!b || done) return; const i = +b.dataset.i, good = i === cur.a;
  [...$('vrExF').children].forEach((x, j) => { x.classList.toggle('right', j === cur.a); x.classList.toggle('wrong', j === i && !good); }); score(good);
  $('vrExE').innerHTML = `<p class="note"><b>${good ? 'Juste !' : 'Pas tout à fait.'}</b> ${cur.e}</p>`; };
$('vrExN').onclick = newEx;

const hid = s => { let h = 0; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h.toString(36); };
function newQz() { qz = mix(QZ).sort((a, b) => (S.lt[hid(a[0])] || 0) - (S.lt[hid(b[0])] || 0)).slice(0, 10); qi = 0; qok = 0; showQ(); }
function showQ() { qAns = false; $('vrQN').hidden = true;
  if (qi >= qz.length) { $('vrQ').textContent = `Score : ${qok} / ${qz.length}`; $('vrQO').innerHTML = ''; $('vrQE').innerHTML = qok === qz.length ? 'Sans faute, bravo !' : 'Les questions ratées reviendront en priorité.'; $('vrQC').textContent = ''; if (qok === qz.length) CB().gain(10, 'quiz sans faute'); return; }
  const q = qz[qi], o = mix(q[1].map((t, i) => [t, i])); $('vrQC').textContent = `Question ${qi + 1} / ${qz.length}`; $('vrQ').textContent = q[0];
  $('vrQO').innerHTML = o.map(([t, i]) => `<button class="opt" data-i="${i}">${t}</button>`).join(''); $('vrQE').innerHTML = ''; }
$('vrQO').onclick = e => { const b = e.target.closest('button'); if (!b || qAns) return; qAns = true; const q = qz[qi], i = +b.dataset.i, good = i === q[2], id = hid(q[0]);
  for (const x of $('vrQO').children) { if (+x.dataset.i === q[2]) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); }
  if (good) { qok++; S.lt[id] = Math.min(3, (S.lt[id] || 0) + 1); CB().gain(3); } else S.lt[id] = 0; save();
  $('vrQE').innerHTML = `<b>${good ? 'Juste.' : 'Non.'}</b> ${q[3]}`; $('vrQN').hidden = false; };
$('vrQN').onclick = () => { qi++; showQ(); };
$('vrQR').onclick = newQz;
fiches();
window.VR = { QZ, FICHES, EX, S, get cur() { return cur; } };
})();
