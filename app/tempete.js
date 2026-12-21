// Choque&Borde — « Tempête » (jeu original de survie) : la météo se dégrade heure par heure.
// Décisions rapides (12 s) sur la voilure, la route, l'équipage et la sécurité ; score de survie.
// Notions de sécurité : réduire la toile tôt, harnais et lignes de vie, quarts, cape au large plutôt qu'une côte sous le vent,
// mal de mer, homme à la mer, voie d'eau, PAN PAN ou MAYDAY (CROSS, canal 16).
(() => {
const $ = id => document.getElementById(id);
if (!$('tempete')) return;
const KEY = 'voile-tempete', TQ = 12;
const S = (() => { try { return Object.assign({ best: {}, fini: 0, n: 0 }, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return { best: {}, fini: 0, n: 0 }; } })();
const save = () => { try { window.CBStorage.writeRaw(KEY, JSON.stringify(S)); } catch (e) {} };
const CB = () => window.CB || { gain() {}, check() {} };
const KT = [0, 2, 5, 9, 13, 19, 24, 30, 37, 44, 52]; // nœuds moyens par force Beaufort
const VOILES = ['toute la toile', 'un ris', 'deux ris', 'trois ris et foc réduit', 'tourmentin seul'];
const ideal = bf => (bf <= 4 ? 0 : bf === 5 ? 1 : bf === 6 ? 2 : bf === 7 ? 3 : 4);
const SCEN = [
  { id: 'cdv', n: 'Coup de vent au large', d: 'Fin d’après-midi, 40 milles de l’abri. Le baromètre a perdu 6 hPa en 3 heures.', h0: 16, dist: 40, w: [4, 5, 5, 6, 6, 7, 7, 8, 8, 7, 6, 5] },
  { id: 'terre', n: 'Vent de terre qui se renforce', d: 'Matin clair, mais un vent de terre violent est annoncé. Abri à 34 milles, au fond d’une baie.', h0: 9, dist: 34, w: [3, 4, 5, 6, 6, 7, 8, 8, 7, 6, 5] },
  { id: 'nuit', n: 'Nuit de grains', d: 'Retour de nuit, 36 milles. Des grains orageux traversent la zone : le vent saute brutalement.', h0: 21, dist: 36, w: [4, 4, 6, 6, 8, 5, 5, 7, 8, 6, 5, 4], orage: 1 }];

/* Cartes de décision : q(st) question, o(st) options [texte, effet, explication, note 2 bon / 1 moyen / 0 mauvais] */
const C = {
  voile: { rep: 1, q: s => `Le vent passe à force ${s.bf} (${KT[s.bf]} nœuds), rafales plus fortes. Tu portes ${VOILES[s.voile]}. Voilure ?`,
    o: s => { const i = ideal(s.bf), set = [...new Set([s.voile, i, Math.max(0, i - 1), Math.min(4, i + 1)])].slice(0, 3);
      if (!set.includes(i)) set[2] = i;
      return set.sort((a, b) => a - b).map(v => [v === s.voile ? `Garder ${VOILES[v]}` : v > s.voile ? `Réduire : ${VOILES[v]}` : `Renvoyer de la toile : ${VOILES[v]}`, st => { st.voile = v; if (v !== s.voile) st.fat += 3; },
        v === i ? `Bonne voilure pour force ${s.bf}. On réduit tôt : « quand on se pose la question, c’est qu’il est temps de prendre un ris ».` : v < i ? `Trop de toile pour force ${s.bf} : le bateau gîte, la barre devient dure, le gréement souffre. Il fallait ${VOILES[i]}.` : `Prudent, mais trop peu de toile : le bateau n’avance plus et tape dans la mer. ${VOILES[i]} suffisait.`,
        v === i ? 2 : v > i ? 1 : 0]); } },
  bms: { q: () => 'Bulletin météo spécial (BMS) à la VHF : coup de vent force 8 attendu dans 4 à 6 heures. Que fais-tu ?',
    o: () => [['Faire route vers l’abri tout de suite et préparer le bateau : ris, harnais, repas chaud, objets saisis', st => { st.prep = 1; }, 'Exact : on anticipe tant que la mer est maniable. Tout ce qui est fait avant le coup de vent n’est plus à faire pendant.', 2],
      ['Continuer la balade, on avisera quand le vent sera là', st => { st.fat += 8; }, 'Risqué : préparer le bateau dans 3 m de creux est long, fatigant et dangereux.', 0],
      ['Couper au plus court vers une crique non abritée toute proche', st => { st.dist -= 3; st.piege = 1; }, 'Une crique ouverte au vent annoncé devient un piège : mouillage intenable et côte sous le vent.', 0]] },
  harnais: { when: s => s.bf >= 6 && !s.harn, q: () => 'Mer formée. Un équipier doit aller à l’avant pour changer le foc.',
    o: () => [['Gilet capelé, il s’attache à la ligne de vie avec sa longe avant de quitter le cockpit', st => { st.harn = 1; }, 'C’est la règle : on s’attache avant de sortir, on reste attaché tout le temps, on se déplace accroupi, une main pour soi, une pour le bateau.', 2],
      ['Il y va vite, sans s’attacher, ça ira plus vite', st => { st.mob = 0.7; }, 'Dangereux : par mer forte, une chute à l’eau est très difficile à rattraper. Longe et ligne de vie d’abord.', 0],
      ['Personne ne bouge : on laisse le foc battre', st => { st.coque -= 8; }, 'Un foc qui bat se déchire et peut blesser. Mieux vaut y aller, attaché, ou l’enrouler depuis le cockpit.', 1]] },
  quarts: { when: s => s.fat >= 35 && !s.quarts, q: s => `L’équipage fatigue (forme ${Math.max(0, 100 - Math.round(s.fat))} %). Le coup de vent va durer.`,
    o: () => [['Organiser des quarts : la moitié se repose en bas, au chaud, pendant que l’autre veille', st => { st.quarts = 1; st.fat -= 15; }, 'Oui : un équipage reposé fait moins d’erreurs. Dormir, même 30 minutes, se planifie avant d’être épuisé.', 2],
      ['Tout le monde reste sur le pont pour être prêt', st => { st.fat += 10; }, 'Tout le monde s’épuise en même temps : c’est là que surviennent les erreurs et les accidents.', 0],
      ['Café et barres chocolatées, on tient', st => { st.fat -= 4; }, 'Ça aide un peu, mais rien ne remplace le repos organisé en quarts.', 1]] },
  repas: { when: s => s.h >= 2 && !s.mange, q: () => 'Il faut manger. La mer se creuse.',
    o: () => [['Un plat chaud simple et des thermos préparés maintenant, avant le plus fort', st => { st.mange = 1; st.fat -= 10; }, 'Bien vu : manger chaud et boire maintient l’énergie et limite le mal de mer. Après, cuisiner deviendra dangereux.', 2],
      ['On mangera après, quand ça se calmera', st => { st.mange = 1; st.fat += 8; }, 'Le ventre vide, on se refroidit, on fatigue et le mal de mer arrive plus vite.', 0],
      ['Un grand repas gras avec du vin pour se réchauffer', st => { st.mange = 1; st.fat += 4; }, 'Repas gras et alcool favorisent le mal de mer et diminuent la vigilance.', 0]] },
  malmer: { when: s => s.bf >= 5, q: () => 'Un équipier a le mal de mer, il est pâle et ne dit plus rien.',
    o: () => [['Le garder dehors, attaché, au milieu du bateau, à regarder l’horizon, et le faire boire par petites gorgées', st => { st.fat -= 3; }, 'C’est le bon réflexe : air frais, horizon, hydratation, et toujours attaché (il est moins vigilant).', 2],
      ['L’envoyer s’allonger dans la cabine avant', st => { st.fat += 8; }, 'La pointe avant est l’endroit qui bouge le plus et l’air y est confiné : c’est le pire endroit.', 0],
      ['Le laisser seul à l’arrière pour vomir, sans le déranger', st => { st.mob = Math.max(st.mob || 0, 0.5); }, 'Seul, sans longe, au bord du bateau : c’est la situation type de l’homme à la mer.', 0]] },
  barre: { when: s => s.bf >= 7 && s.d === 'cdv' || s.bf >= 8, q: () => 'Mer très forte. Le port le plus proche est à 4 milles sous le vent, mais son entrée passe sur une barre où la mer brise.',
    o: () => [['Rester au large : prendre la cape et attendre que ça mollisse', st => { st.cape = 2; }, 'Oui : au large, le danger est surtout la fatigue. À la côte sous le vent et sur une barre qui brise, une erreur ne pardonne pas.', 2],
      ['Foncer vers ce port pour être à l’abri plus vite', st => { st.coque -= 35; st.dist = Math.max(1, st.dist - 4); }, 'Très dangereux : une entrée qui brise par gros temps peut faire chavirer un bateau. Mieux vaut rester au large.', 0],
      ['Continuer vers l’abri prévu, au près serré, toute la nuit', st => { st.fat += 12; }, 'Possible si l’équipage tient, mais c’est épuisant au près dans la grosse mer. La cape permet de souffler.', 1]] },
  deferl: { when: s => s.bf >= 8, q: () => 'Une grosse vague déferlante arrive par le travers.',
    o: () => [['Présenter l’arrière (ou la hanche) à la vague, à vitesse contrôlée', st => {}, 'Oui : un bateau par le travers d’une déferlante peut chavirer. On la reçoit par l’arrière, sans aller trop vite.', 2],
      ['Rester par le travers, cap inchangé', st => { st.coque -= 25; st.fat += 6; }, 'Le bateau est couché par la vague : matériel arraché, risque de blessure et de chute à l’eau.', 0],
      ['Accélérer pour monter dessus face à elle', st => { st.coque -= 10; }, 'Face à une déferlante on peut tomber dans le creux : choc violent. Mieux vaut l’arrière ou l’épaule, à vitesse modérée.', 1]] },
  feux: { when: s => s.nuit, q: () => 'Il fait nuit noire. Un cargo approche.',
    o: () => [['Allumer les feux de navigation (rouge à bâbord, vert à tribord, blanc à l’arrière) et surveiller son relèvement', st => {}, 'Exact : on se rend visible, et si le relèvement du cargo ne change pas, il y a risque de collision : on manœuvre tôt et franchement.', 2],
      ['Pas de feux pour économiser la batterie', st => { st.coque -= 15; }, 'Invisible de nuit, un voilier n’est pas vu d’un cargo. Les feux sont obligatoires.', 0],
      ['Éclairer les voiles à la lampe seulement s’il s’approche très près', st => { st.fat += 4; }, 'Utile en complément, mais les feux réglementaires doivent être allumés en permanence la nuit.', 1]] },
  mob: { ev: 1, q: () => 'Homme à la mer ! Une vague a fait passer un équipier par-dessus bord.',
    o: () => [['Crier « Un homme à la mer ! », lancer la bouée, désigner quelqu’un qui le montre du doigt sans le quitter des yeux, appuyer sur MOB du GPS', st => { st.fat += 12; }, 'Parfait : ces gestes dans les premières secondes sauvent la vie. Ensuite on revient sur lui, on le récupère, puis on prévient le CROSS.', 2],
      ['Virer de bord immédiatement, sans rien lancer', st => { st.fat += 25; st.coque -= 10; st.grave = 1; }, 'On le perd de vue en quelques secondes dans la grosse mer : bouée, observateur et MOB d’abord. Il est récupéré de justesse, en hypothermie.', 0],
      ['Appeler le CROSS à la VHF en premier', st => { st.fat += 18; }, 'L’alerte est utile, mais d’abord la bouée et un observateur : chaque seconde éloigne la victime.', 1]] },
  voie: { ev: 1, q: () => 'De l’eau monte dans la cabine : voie d’eau.',
    o: () => [['Pomper, chercher l’origine (passe-coques, presse-étoupe, hublot) et préparer le radeau au cas où', st => { st.coque += 10; st.fat += 8; }, 'Bonne méthode : une voie d’eau se trouve souvent sur un passe-coque ou un tuyau. On prépare l’évacuation sans y aller trop tôt.', 2],
      ['Lancer un MAYDAY et monter tout de suite dans le radeau', st => { st.fat += 20; st.coque -= 10; }, 'Dans ce scénario, l’abandon immédiat n’est pas justifié. En situation réelle, la décision dépend du danger (incendie, stabilité, voie d’eau…), des procédures de bord et des secours ; ne jamais retarder une alerte de détresse.', 0],
      ['Attendre que ça se calme pour regarder', st => { st.coque -= 25; }, 'L’eau monte vite : les batteries et le moteur noyés, on perd la radio. On agit tout de suite.', 0]] },
  vhf: { ev: 1, q: () => 'Le safran est endommagé : le bateau gouverne mal. Pas de danger immédiat pour l’équipage.',
    o: () => [['Appeler le CROSS sur le canal 16 en « PAN PAN » et décrire la situation', st => { st.alerte = 1; }, 'Exact : PAN PAN signale une urgence sans danger grave et imminent. Le CROSS peut suivre la situation et envoyer de l’aide si besoin.', 2],
      ['Lancer un MAYDAY', st => { st.alerte = 1; }, 'MAYDAY est réservé au danger grave et imminent (naufrage, incendie, blessé grave). Ici, c’est un PAN PAN.', 1],
      ['Ne rien dire à personne, on se débrouille', st => { st.fat += 10; }, 'Prévenir tôt le CROSS ne coûte rien et fait gagner un temps précieux si la situation s’aggrave.', 0]] },
  port: { when: s => s.dist <= 3, q: () => 'L’entrée de l’abri est en vue. Vent fort, mer agitée dans la passe.',
    o: () => [['Affaler dans la zone abritée, entrer au moteur, défenses et amarres préparées à l’avance', st => {}, 'Bien : on prépare tout avant d’entrer et on garde un moteur fiable. Les voiles prêtes à renvoyer en secours.', 2],
      ['Entrer toute toile dehors pour aller plus vite', st => { st.coque -= 20; }, 'Dans un port, sous trop de toile on ne contrôle plus la vitesse : choc au ponton.', 0],
      ['Préparer amarres et défenses une fois à quai', st => { st.coque -= 8; st.fat += 5; }, 'Trop tard : à quai, avec du vent, il faut être prêt avant d’arriver.', 1]] } };
const ORDRE = ['harnais', 'barre', 'deferl', 'quarts', 'malmer', 'repas', 'feux'];

let G = null, timer = 0, tEnd = 0, fast = 1, remaining = null;
function nouvelle(sc) {
  const s = SCEN[sc];
  G = { sc, d: s.id, h: 0, bf: s.w[0], voile: 0, fat: 10, coque: 100, dist: s.dist, harn: 0, quarts: 0, mange: 0, prep: 0, cape: 0, mob: 0, used: {}, ok: 0, n: 0, pend: null, nuit: false, log: [], fin: '' };
  tour();
}
function heure(g) { return (SCEN[g.sc].h0 + g.h) % 24; }
function carte() {
  const g = G;
  if (g.pend) { const k = g.pend; g.pend = null; return k; }
  if (g.h === 0) return 'bms';
  const el0 = ORDRE.filter(k => !g.used[k] && (!C[k].when || C[k].when(g)));
  if (g.voile !== ideal(g.bf) && (g.k !== 'voile' || !el0.length || g.voile < ideal(g.bf) - 1)) return 'voile';
  if (g.dist <= 3 && !g.used.port) return 'port';
  const el = ORDRE.filter(k => !g.used[k] && (!C[k].when || C[k].when(g)));
  return el.length ? el[0] : 'voile';
}
function tour() {
  const g = G, s = SCEN[g.sc];
  g.bf = s.w[Math.min(g.h, s.w.length - 1)]; g.nuit = heure(g) >= 20 || heure(g) < 7;
  const k = carte(), c = C[k]; g.k = k; g.used[k] = g.h; g.opts = c.o(g);
  // mélange l'ordre des réponses (sauf la voilure, triée du plus au moins toilé)
  if (k !== 'voile') g.opts.sort(() => Math.random() - 0.5);
  const h = heure(g);
  $('tpBox').innerHTML = `<div class="small mut">${s.n} · ${String(h).padStart(2, '0')} h · heure ${g.h + 1}/${s.w.length}</div><h3 style="margin-top:6px">${c.q(g)}</h3>
<div class="tp-t" aria-hidden="true"><span id="tpT"></span></div>${g.opts.map((o, i) => `<button class="opt" data-i="${i}">${o[0]}</button>`).join('')}`;
  armTimer(TQ * 1000 / fast);
  jauges();
}
function armTimer(ms) {
  clearInterval(timer); remaining=null; tEnd=performance.now()+ms;
  timer=setInterval(()=>{const r=(tEnd-performance.now())/(TQ*1000/fast);const el=$('tpT');if(el)el.style.transform='scaleX('+Math.max(0,r)+')';if(r<=0)choisir(-1);},100);
}
function choisir(i) {
  clearInterval(timer); timer=0;remaining=null; const g = G; if (!g || g.rep) return;
  g.rep = 1; g.n++;
  let fb, note;
  if (i < 0) { fb = 'Trop tard : pendant que tu hésitais, la situation s’est aggravée. Par gros temps, une décision moyenne prise à temps vaut mieux qu’une bonne prise trop tard.'; note = 0; g.fat += 6; g.coque -= 6; }
  else { const o = g.opts[i]; o[1](g); fb = o[2]; note = o[3]; }
  g.ok += note === 2 ? 1 : note === 1 ? 0.5 : 0; g.log.push([g.k, note]);
  const btns = [...$('tpBox').querySelectorAll('.opt')]; const best = g.opts.findIndex(o => o[3] === 2);
  btns.forEach((b, j) => { b.disabled = true; if (j === best) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
  heureSuivante();
  const fini = !!g.fin;
  $('tpBox').insertAdjacentHTML('beforeend', `<p class="note"><b>${note === 2 ? 'Bon choix.' : note === 1 ? 'Acceptable.' : 'Mauvais choix.'}</b> ${fb}</p>${g.msg ? `<p class="small">${g.msg}</p>` : ''}<div class="row"><button class="p" id="tpN">${fini ? 'Voir le bilan' : 'Heure suivante'}</button></div>`);
  $('tpN').onclick = () => { g.rep = 0; fini ? bilan() : tour(); };
  $('tpN').focus({ preventScroll: true });
  jauges();
}
/* Une heure passe : la mer use le bateau et l'équipage selon la voilure, la route et les précautions prises */
function heureSuivante() {
  const g = G, s = SCEN[g.sc], i = ideal(g.bf), over = Math.max(0, i - g.voile), under = Math.max(0, g.voile - i - 1);
  const m = [];
  g.overH = over ? (g.overH || 0) + 1 : 0;
  g.coque -= (g.overH > 1 || over > 1 ? over * over * 7 : 0) + (g.bf >= 8 && !g.prep ? 4 : 0) + (g.piege && g.bf >= 6 ? 8 : 0);
  if (over >= 2) m.push('Le bateau est couché par les rafales : trop de toile.');
  g.fat += 2 + Math.max(0, g.bf - 5) * 2 + over * 4 - (g.quarts ? 6 : 0) - (g.cape ? 6 : 0);
  let v = [6, 5.6, 5, 4.2, 3][g.voile] * (over ? 0.85 : 1) * (under ? 0.7 : 1) * (g.bf >= 7 ? 0.85 : 1);
  if (g.cape) { v = 0.6; g.cape--; m.push('À la cape, le bateau dérive doucement : l’équipage souffle.'); }
  g.dist = Math.max(0, g.dist - v);
  if (g.mob && g.bf >= 6 && !g.harn && Math.random() < g.mob + g.fat / 250) { g.pend = 'mob'; g.mob = 0; }
  else if (g.coque < 60 && !g.used.voie && !g.pend && Math.random() < 0.5) g.pend = 'voie';
  else if (g.coque < 45 && !g.used.vhf && !g.pend) g.pend = 'vhf';
  g.fat = Math.max(0, Math.min(100, g.fat)); g.coque = Math.max(0, Math.min(100, g.coque));
  g.h++;
  if (g.coque <= 0) g.fin = 'naufrage';
  else if (g.fat >= 100) g.fin = 'epuise';
  else if (g.dist <= 0 && g.used.port != null) g.fin = 'port';
  else if (g.h >= s.w.length) g.fin = 'passe';
  g.msg = m.join(' ');
}
function score(g) { const base = 0.4 * g.coque + 0.25 * (100 - g.fat) + 35 * g.ok / Math.max(1, g.n); return Math.round(Math.max(0, Math.min(100, (g.fin === 'naufrage' || g.fin === 'epuise' ? 0.5 : 1) * base))); }
function bilan() {
  const g = G, s = SCEN[g.sc], sc = score(g), ok = g.fin === 'port' || g.fin === 'passe', prev = S.best[s.id] || 0;
  if (sc > prev) S.best[s.id] = sc; S.n++; if (ok) S.fini++; save();
  const T = { port: 'À l’abri !', passe: 'La tempête est passée', naufrage: 'Le bateau est perdu', epuise: 'Équipage à bout' }[g.fin];
  const D = { port: `Tu as ramené le bateau et tout l’équipage au port.`, passe: `Le vent mollit, la mer se calme : bateau et équipage ont tenu.`,
    naufrage: 'Trop de dégâts : le bateau ne flotte plus. Dans la réalité : alerter les secours sur VHF canal 16, activer les équipements de détresse appropriés ; suivre les procédures de bord et les instructions des secours pour l’évacuation.',
    epuise: 'L’équipage, épuisé, n’est plus capable de manœuvrer. Dans la réalité : on prend la cape, on se repose par quarts et on prévient le CROSS.' }[g.fin];
  const bons = g.log.filter(l => l[1] === 2).length;
  $('tpBox').innerHTML = `<h3>${T}</h3><p>${D}</p><div class="big">${sc}<span class="small"> / 100</span></div>
<p class="small">${bons} bonne${bons > 1 ? 's' : ''} décision${bons > 1 ? 's' : ''} sur ${g.n} · bateau ${Math.round(g.coque)} % · forme de l’équipage ${Math.round(100 - g.fat)} %${sc > prev ? ' · nouveau record' : ` · record ${prev}`}.</p>
<div class="row"><button class="p" id="tpAg">Rejouer</button><button id="tpMn">Autre scénario</button></div>`;
  $('tpAg').onclick = () => nouvelle(g.sc); $('tpMn').onclick = menu;
  CB().gain(Math.round(sc / 10) + (ok ? 10 : 0), 'tempête'); CB().check(); jauges();
}
function menu() {
  G = null; clearInterval(timer);timer=0;remaining=null;
  $('tpBox').innerHTML = `<h3>Choisis ta tempête</h3>${SCEN.map((s, i) => `<button class="opt" data-sc="${i}"><b>${s.n}</b><br><span class="small">${s.d}${S.best[s.id] != null ? ` Record : ${S.best[s.id]}/100.` : ''}</span></button>`).join('')}
<p class="small mut">${TQ} secondes par décision. Jeu pédagogique : il ne remplace ni une formation, ni les consignes du chef de bord.</p>`;
  jauges();
}
$('tpBox').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.sc != null) nouvelle(+b.dataset.sc); else if (b.dataset.i != null) choisir(+b.dataset.i); };
function jauges() {
  const g = G || { bf: 4, coque: 100, fat: 0, dist: 0 }, bar = (v, inv) => { const c = v > 60 ? '' : v > 30 ? 'w' : 'd'; return `<i><span class="${c}" style="width:${Math.max(0, Math.min(100, v))}%"></span></i>`; };
  $('tpG').innerHTML = `<div>Vent<b>F${g.bf} · ${KT[g.bf]} nds</b></div><div>Bateau<b>${Math.round(g.coque)} %</b>${bar(g.coque)}</div><div>Équipage<b>${Math.round(100 - g.fat)} %</b>${bar(100 - g.fat)}</div><div>Abri<b>${G ? g.dist.toFixed(1).replace('.', ',') + ' M' : '—'}</b></div>`;
}

/* ---------- Scène réaliste : ciel, nuages, houle en couches, écume, pluie, voilier qui gîte et tangue ---------- */
const cv = $('tpC'), ctx = cv.getContext('2d');
let W = 300, H = 200, nuage = null, vis = false, raf = 0, eclair = 0;
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function nuages() { // texture de nuages tuilable (bruit fractal)
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), r = rng(5), out = new Float32Array(N * N); let amp = 1, tot = 0;
  for (let o = 0; o < 5; o++) { const k = 3 << o, gr = Array.from({ length: k * k }, r);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x * k / N, fy = y * k / N, x0 = fx | 0, y0 = fy | 0, tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), x1 = (x0 + 1) % k, y1 = (y0 + 1) % k;
      out[y * N + x] += amp * ((gr[y0 * k + x0] * (1 - sx) + gr[y0 * k + x1] * sx) * (1 - sy) + (gr[y1 * k + x0] * (1 - sx) + gr[y1 * k + x1] * sx) * sy); }
    tot += amp; amp *= 0.55; }
  for (let i = 0; i < N * N; i++) { const v = Math.max(0, Math.min(1, (out[i] / tot - 0.35) * 2.6)); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = v * 255; }
  g.putImageData(im, 0, 0); return c; }
function fit() { const w = cv.parentElement.clientWidth, h = Math.round(Math.min(w * 0.85, 440)), d = Math.min(2, window.devicePixelRatio || 1);
  cv.style.height = h + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); W = w; H = h; scene(performance.now() / 1000); }
const lerp = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
function houle(x, t, A, L, ph) { return A * (Math.sin(x / L + t * 0.9 + ph) * 0.55 + Math.sin(x / (L * 0.53) - t * 1.25 + ph * 2.3) * 0.28 + Math.sin(x / (L * 0.21) + t * 2.3 + ph) * 0.17); }
function scene(t) {
  if (!W) return; nuage = nuage || nuages();
  const g = G || { bf: 4, voile: 0, h: 0, sc: 0, nuit: false }, bf = g.bf, st = Math.max(0, Math.min(1, (bf - 3) / 5)), nuit = g.nuit ? 1 : 0;
  const hz = H * 0.36;
  // ciel : du gris lumineux au plomb ; la nuit, bleu-noir
  const top = lerp(lerp([92, 124, 152], [40, 47, 56], st), [5, 8, 16], nuit * 0.92), bot = lerp(lerp([186, 200, 210], [104, 110, 116], st), [20, 26, 38], nuit * 0.9);
  const sky = ctx.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, rgb(top)); sky.addColorStop(1, rgb(bot)); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, hz + 1);
  // nuages fractals qui défilent avec le vent ; plus denses et plus bas quand ça forcit
  const ns = W * 1.4, sp = t * (5 + bf * 4);
  for (let k = 0; k < 3; k++) { const ox = -((sp * (0.6 + k * 0.4)) % ns), y = -hz * 0.3 + k * hz * 0.28, hh = hz * (0.9 - k * 0.15);
    ctx.globalAlpha = (0.25 + st * 0.5) * (1 - k * 0.15); for (let x = ox; x < W; x += ns) ctx.drawImage(nuage, x, y, ns + 1, hh); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = rgb(lerp(lerp([226, 230, 234], [92, 98, 106], st), [24, 28, 40], nuit)); ctx.fillRect(0, 0, W, hz + 1); ctx.globalCompositeOperation = 'source-over';
  if (SCEN[g.sc]?.orage && bf >= 7 && Math.random() < 0.006) eclair = t;
  // mer : rangées de houle en perspective, du large (petites, claires, brumeuses) au premier plan (grandes, sombres)
  const far = lerp(lerp([70, 112, 132], [70, 82, 90], st), [16, 22, 32], nuit * 0.9), nearC = lerp(lerp([18, 64, 84], [20, 34, 42], st), [4, 8, 14], nuit * 0.9), lit = lerp(lerp([150, 186, 200], [120, 132, 140], st), [40, 48, 60], nuit * 0.9);
  const sea = ctx.createLinearGradient(0, hz, 0, H); sea.addColorStop(0, rgb(far)); sea.addColorStop(1, rgb(nearC)); ctx.fillStyle = sea; ctx.fillRect(0, hz, W, H - hz);
  const A0 = (1.5 + bf * bf * 0.5) * (H / 300), NL = 15, boatRow = 10;
  for (let l = 0; l < NL; l++) {
    const f = (l + 1) / NL, yb = hz + (H - hz) * Math.pow(f, 1.7), A = A0 * Math.pow(f, 1.15), L = 6 + 80 * f * f, ph = l * 2.1, col = lerp(far, nearC, Math.pow(f, 0.8)), step = Math.max(3, 8 * f);
    const gr = ctx.createLinearGradient(0, yb - A, 0, yb + A + (H - hz) * 0.12 * f);
    gr.addColorStop(0, rgb(lerp(col, lit, 0.45 - st * 0.15))); gr.addColorStop(0.3, rgb(col)); gr.addColorStop(1, rgb(lerp(col, [0, 0, 0], 0.3)));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W + step; x += step) ctx.lineTo(x, yb - houle(x, t, A, L, ph)); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    // reflet du ciel sur la face au vent de la vague
    ctx.strokeStyle = rgb(lit, 0.18 + 0.1 * f); ctx.lineWidth = 0.8 + f; ctx.beginPath();
    for (let x = 0; x <= W + step; x += step) { const y = yb - houle(x, t, A, L, ph); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    if (bf >= 5) { // moutons puis déferlantes : écume sur les crêtes les plus hautes, traînées au-delà de force 7
      const fa = Math.min(0.9, (bf - 4) * 0.17);
      for (let x = step; x <= W; x += step) { const y = yb - houle(x, t, A, L, ph), yl = yb - houle(x - step, t, A, L, ph), yr = yb - houle(x + step, t, A, L, ph);
        if (y > yb - A * 0.5 || y > yl || y > yr) continue; // sommet local seulement
        const w = (4 + 16 * f) * (0.6 + (bf - 4) * 0.12), fg = ctx.createLinearGradient(x - w, 0, x + w, 0);
        fg.addColorStop(0, 'rgba(240,246,248,0)'); fg.addColorStop(0.5, `rgba(240,246,248,${fa * (0.55 + 0.45 * f)})`); fg.addColorStop(1, 'rgba(240,246,248,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(x - w, y + 2); ctx.quadraticCurveTo(x, y - 2.5 - f * 2, x + w, y + 2); ctx.quadraticCurveTo(x + w * 0.3, y + 1 + f * 4 * (bf - 4) / 4, x - w * 0.6, y + 3); ctx.fill(); }
      if (bf >= 7) { ctx.strokeStyle = `rgba(230,238,242,${0.06 * (bf - 6)})`; ctx.lineWidth = 0.8 + f;
        for (let x = (l * 23) % 40; x < W; x += 40 - f * 16) { const y = yb - houle(x, t, A, L, ph) + 4 + f * 12; ctx.beginPath(); ctx.moveTo(x - 14 * f - 6, y + 2); ctx.quadraticCurveTo(x, y - 1, x + 18 * f + 8, y + 3); ctx.stroke(); } } }
    if (l === boatRow) bateau(t, yb, A, L, ph, g, nuit);
  }
  // brume d'horizon
  const hzg = ctx.createLinearGradient(0, hz - 14, 0, hz + 22); hzg.addColorStop(0, rgb(bot, 0)); hzg.addColorStop(0.45, rgb(bot, 0.75)); hzg.addColorStop(1, rgb(bot, 0)); ctx.fillStyle = hzg; ctx.fillRect(0, hz - 14, W, 36);
  if (t - eclair < 0.18) { ctx.fillStyle = `rgba(230,235,255,${0.6 * (1 - (t - eclair) / 0.18)})`; ctx.fillRect(0, 0, W, H); }
  // pluie oblique et embruns
  const nR = Math.max(0, (bf - 5) * 45 + (SCEN[g.sc]?.orage && bf >= 6 ? 70 : 0)), sl = 0.25 + bf * 0.05; ctx.strokeStyle = `rgba(215,225,235,${nuit ? 0.22 : 0.3})`; ctx.lineWidth = 0.8;
  ctx.beginPath(); for (let i = 0; i < nR; i++) { const s = (i * 9301 + 49297) % 233280 / 233280, x = (s * W * 1.4 + t * 260 * sl) % (W * 1.4) - W * 0.2, y = ((i * 7919) % 997 / 997 * H + t * 560) % H, l = 8 + (i % 5) * 3; ctx.moveTo(x, y); ctx.lineTo(x - l * sl, y - l); } ctx.stroke();
  const v = ctx.createRadialGradient(W / 2, H * 0.55, H * 0.25, W / 2, H * 0.55, W * 0.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,8,${0.25 + nuit * 0.35})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}
function bateau(t, yb, A, L, ph, g, nuit) {
  const x0 = W * 0.5, y0 = yb - houle(x0, t, A, L, ph), sl = (houle(x0 + 10, t, A, L, ph) - houle(x0 - 10, t, A, L, ph)) / 20;
  const i = ideal(g.bf), over = Math.max(0, i - g.voile), heel = Math.min(32, 5 + g.bf * 1.8 + over * 8) * (1 + 0.18 * Math.sin(t * 1.6)), s = Math.min(1, H / 360), Lh = 128 * s;
  const dk = nuit ? 0.45 : 1, c = (r, gg, b) => `rgb(${Math.round(r * dk)},${Math.round(gg * dk)},${Math.round(b * dk)})`;
  ctx.save(); ctx.translate(x0, y0 + 6 * s); ctx.rotate(-Math.atan(sl) * 0.7);
  // reflet sombre et coque : franc-bord blanc ombré, liston bleu, tonture de l'arrière vers l'étrave
  ctx.fillStyle = 'rgba(0,8,16,.35)'; ctx.beginPath(); ctx.ellipse(0, 6 * s, Lh * 0.52, 6 * s, 0, 0, 7); ctx.fill();
  const hull = () => { ctx.beginPath(); ctx.moveTo(-Lh * 0.48, -13 * s); ctx.quadraticCurveTo(0, -11 * s, Lh * 0.5, -19 * s); ctx.quadraticCurveTo(Lh * 0.44, 2 * s, Lh * 0.3, 8 * s); ctx.lineTo(-Lh * 0.4, 7 * s); ctx.quadraticCurveTo(-Lh * 0.5, 0, -Lh * 0.48, -13 * s); ctx.closePath(); };
  hull(); const hg = ctx.createLinearGradient(0, -18 * s, 0, 8 * s); hg.addColorStop(0, c(248, 250, 251)); hg.addColorStop(0.55, c(214, 222, 228)); hg.addColorStop(1, c(150, 162, 172)); ctx.fillStyle = hg; ctx.fill();
  ctx.strokeStyle = c(24, 52, 80); ctx.lineWidth = 2.2 * s; ctx.beginPath(); ctx.moveTo(-Lh * 0.47, -9 * s); ctx.quadraticCurveTo(0, -7 * s, Lh * 0.48, -15 * s); ctx.stroke();
  // pont vu de trois quarts, rouf et hublots
  ctx.fillStyle = c(196, 202, 206); ctx.beginPath(); ctx.moveTo(-Lh * 0.48, -13 * s); ctx.quadraticCurveTo(0, -11 * s, Lh * 0.5, -19 * s); ctx.quadraticCurveTo(0, -17 * s, -Lh * 0.46, -17 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c(232, 236, 238); ctx.beginPath(); ctx.moveTo(-Lh * 0.12, -15 * s); ctx.lineTo(Lh * 0.2, -17 * s); ctx.lineTo(Lh * 0.16, -24 * s); ctx.lineTo(-Lh * 0.08, -23 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c(30, 40, 50); for (const k of [-0.04, 0.04, 0.12]) ctx.fillRect(Lh * k, -21 * s, Lh * 0.05, 2.6 * s);
  // équipiers en ciré jaune dans le cockpit, attachés
  for (const [cx, h] of [[-0.3, 1], [-0.2, 0.9]]) { ctx.fillStyle = nuit ? '#6e6420' : '#f2c21b'; ctx.beginPath(); ctx.ellipse(Lh * cx, -19 * s * h, 3.4 * s, 5.5 * s, 0, 0, 7); ctx.fill(); ctx.fillStyle = nuit ? '#4a4416' : '#d9a90f'; ctx.beginPath(); ctx.arc(Lh * cx, -26 * s * h, 2.6 * s, 0, 7); ctx.fill(); }
  // gréement : gîte sous les rafales ; la voilure suit les ris pris
  ctx.translate(Lh * 0.02, -17 * s); ctx.rotate(heel * Math.PI / 180 * 0.55);
  const mh = 120 * s, hr = [1, 0.8, 0.63, 0.47, 0.25][g.voile], mx = 0, flap = over ? Math.sin(t * 11) * 4 * s : Math.sin(t * 3) * s;
  ctx.strokeStyle = 'rgba(190,200,210,.55)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(Lh * 0.48, -2 * s); ctx.lineTo(mx, -mh); ctx.lineTo(-Lh * 0.47, 4 * s); ctx.stroke(); // étai et pataras
  const sg = ctx.createLinearGradient(mx, 0, mx - 60 * s, 0); sg.addColorStop(0, c(255, 255, 255)); sg.addColorStop(1, c(196, 205, 212));
  if (g.voile < 4) { const top = -mh * hr, bot = -9 * s, bx = -Lh * 0.42;
    ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(mx, top); ctx.quadraticCurveTo(mx - 24 * s + flap, (top + bot) * 0.55, bx, bot); ctx.lineTo(mx, bot); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,100,110,.45)'; ctx.lineWidth = 0.8; for (let r = 1; r <= 3; r++) { const y = bot - (bot - top) * r / 4; ctx.beginPath(); ctx.moveTo(mx, y); ctx.lineTo(mx - (bx - mx) * -1 * (1 - r / 4) * 0.95, y + 2 * s); ctx.stroke(); }
    if (g.voile) { ctx.strokeStyle = 'rgba(70,80,90,.6)'; ctx.beginPath(); ctx.moveTo(mx, bot - 3 * s); ctx.lineTo(bx + 4 * s, bot - 1); ctx.stroke(); } // bande de ris
    ctx.strokeStyle = c(110, 116, 122); ctx.lineWidth = 2.2 * s; ctx.beginPath(); ctx.moveTo(mx, bot); ctx.lineTo(bx, bot); ctx.stroke(); }
  const jh = [0.92, 0.9, 0.82, 0.58, 0.42][g.voile]; ctx.fillStyle = g.voile === 4 ? (nuit ? '#7a2e16' : '#e5562a') : sg;
  ctx.beginPath(); ctx.moveTo(Lh * 0.48 - (Lh * 0.48) * jh, -mh * jh); ctx.quadraticCurveTo(Lh * 0.1 + flap, -mh * jh * 0.35, Lh * 0.46, -3 * s); ctx.lineTo(Lh * 0.06, -4 * s); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = c(200, 206, 212); ctx.lineWidth = 2.6 * s; ctx.beginPath(); ctx.moveTo(mx, 0); ctx.lineTo(mx, -mh); ctx.stroke();
  if (nuit) { const lum = (x, y, col) => { const r = ctx.createRadialGradient(x, y, 0, x, y, 12 * s); r.addColorStop(0, col); r.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = r; ctx.beginPath(); ctx.arc(x, y, 12 * s, 0, 7); ctx.fill(); };
    lum(mx, -mh * 0.55, 'rgba(255,255,235,.95)'); lum(Lh * 0.47, 0, 'rgba(70,255,120,.95)'); lum(-Lh * 0.46, 2 * s, 'rgba(255,255,235,.85)'); }
  ctx.restore();
  if (g.bf >= 6 && sl < -0.2) { ctx.fillStyle = 'rgba(236,242,246,.6)'; for (let k = 0; k < 18; k++) { const a = Math.random(), r = Math.random() * 46 * s; ctx.beginPath(); ctx.arc(x0 + Lh * 0.48 + r * Math.cos(a * 2.6), y0 - 10 * s - r * Math.sin(a * 2), 1 + Math.random() * 2.2, 0, 7); ctx.fill(); } }
}
function anim(ts) { raf = 0; if (!vis || document.hidden) return; scene(ts / 1000); raf = requestAnimationFrame(anim); }
new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(anim); }).observe(cv);
new ResizeObserver(fit).observe(cv.parentElement);
document.addEventListener('visibilitychange', () => { if (!document.hidden && vis && !raf) raf = requestAnimationFrame(anim); });
menu(); fit();
window.Tempete = { SCEN, C, ideal, score, get G() { return G; }, debug: { set fast(v) { fast = v; }, scene, nouvelle } };
document.addEventListener('cb-view-leave',e=>{if(e.detail.id==='tempete'&&timer){remaining=Math.max(0,tEnd-performance.now());clearInterval(timer);timer=0;}});
document.addEventListener('cb-view-enter',e=>{if(e.detail.id==='tempete'&&remaining!==null&&G&&!G.rep)armTimer(remaining);});
})();
