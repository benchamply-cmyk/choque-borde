// Choque&Borde — jeu « Où est le vent ? » : un voilier vu du dessus, voiles réglées ; deviner d'où vient le vent et l'allure.
(() => {
const $ = id => document.getElementById(id);
if (!$('ouvent')) return;
const KEY = 'voile-ouvent', R = Math.PI / 180, N = 10;
const S = (() => { try { return Object.assign({ best: 0, n: 0 }, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return { best: 0, n: 0 }; } })();
const save = () => { try { window.CBStorage.writeRaw(KEY, JSON.stringify(S)); } catch (e) {} };
const CB = () => window.CB || { gain() {}, check() {} };
const AL = [[45, 'Près serré'], [65, 'Bon plein'], [90, 'Travers'], [115, 'Largue'], [150, 'Grand largue'], [175, 'Vent arrière']];
const DIRS = [['↑', 0, 'en haut'], ['↗', 45, 'en haut à droite'], ['→', 90, 'à droite'], ['↘', 135, 'en bas à droite'], ['↓', 180, 'en bas'], ['↙', 225, 'en bas à gauche'], ['←', 270, 'à gauche'], ['↖', 315, 'en haut à gauche']];
const norm = a => ((a % 360) + 360) % 360, diff = (a, b) => { const d = Math.abs(norm(a) - norm(b)); return Math.min(d, 360 - d); };
let G = null;

function newQ() { const [twa, name] = AL[Math.floor(Math.random() * AL.length)], side = Math.random() < .5 ? 1 : -1, h = 15 * Math.floor(Math.random() * 24);
  return { twa, name, side, h, w: norm(h + side * twa), pick: null, ok1: null, ok2: null }; }
function start() { G = { q: [], i: 0, sc: 0, done: false }; for (let i = 0; i < N; i++) G.q.push(newQ()); ask(); }

function boat(q) { // bateau dessiné cap vers le haut puis tourné de q.h ; voiles sous le vent, creusées par le vent
  const lee = -q.side, a = q.side * q.twa * R, blow = [-Math.sin(a), Math.cos(a)];
  const curve = (x0, y0, x1, y1, k) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, l = Math.hypot(x1 - x0, y1 - y0) || 1; let px = -(y1 - y0) / l, py = (x1 - x0) / l;
    if (px * blow[0] + py * blow[1] < 0) { px = -px; py = -py; } return [(mx + px * k).toFixed(1), (my + py * k).toFixed(1)]; };
  const d = Math.min(85, Math.max(8, (q.twa - 30) * .6)), L = 62, bx = lee * L * Math.sin(d * R), by = -6 + L * Math.cos(d * R), mid = curve(0, -6, bx, by, 12);
  const ciseaux = q.twa >= 165, js = ciseaux ? -lee : lee, dj = ciseaux ? 70 : Math.min(60, d * .8 + 6), JL = 46;
  const jx = js * JL * Math.sin(dj * R), jy = -64 + JL * Math.cos(dj * R), jm = curve(0, -64, jx, jy, 9);
  return `<g transform="rotate(${q.h})">
<path d="M0 -88C22 -60 26 -10 22 50L16 70H-16L-22 50C-26 -10 -22 -60 0 -88Z" fill="var(--sail)" stroke="var(--ink)" stroke-width="2.5"/>
<path d="M-12 30H12V62H-12Z" fill="none" stroke="var(--line)" stroke-width="2"/>
<path d="M0 -64Q${jm[0]} ${jm[1]} ${jx.toFixed(1)} ${jy.toFixed(1)}" fill="none" stroke="#2a7fc0" stroke-width="5" stroke-linecap="round"/>
<path d="M0 -6Q${mid[0]} ${mid[1]} ${bx.toFixed(1)} ${by.toFixed(1)}" fill="none" stroke="var(--acc)" stroke-width="6" stroke-linecap="round"/>
<line x1="0" y1="-6" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="var(--ink)" stroke-width="2"/>
<circle cx="0" cy="-6" r="4.5" fill="var(--ink)"/>
<path d="M-8 74L0 96L8 74" fill="none" stroke="var(--mut)" stroke-width="1.5" opacity=".6"/></g>`; }
const arrow = (a, col, w = 4) => { const x1 = 138 * Math.sin(a * R), y1 = -138 * Math.cos(a * R), x2 = 104 * Math.sin(a * R), y2 = -104 * Math.cos(a * R);
  const hx = x2, hy = y2, ux = Math.sin(a * R), uy = -Math.cos(a * R), px = -uy, py = ux;
  return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${(x2 + ux * 8).toFixed(1)}" y2="${(y2 + uy * 8).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${hx.toFixed(1)} ${hy.toFixed(1)}L${(hx + ux * 16 + px * 9).toFixed(1)} ${(hy + uy * 16 + py * 9).toFixed(1)}L${(hx + ux * 16 - px * 9).toFixed(1)} ${(hy + uy * 16 - py * 9).toFixed(1)}Z" fill="${col}"/>`; };
function draw() { const q = G.q[G.i];
  $('ovSvg').innerHTML = `<svg viewBox="-150 -150 300 300" role="img" aria-label="Voilier vu du dessus, voiles réglées. Touchez le cercle à l'endroit d'où vient le vent.">
<circle r="138" fill="var(--sea2)" stroke="var(--line)" stroke-width="2"/><circle r="120" fill="none" stroke="var(--line)" stroke-dasharray="4 6"/>
${boat(q)}${q.pick != null ? arrow(q.pick, 'var(--mut)', 3) : ''}${q.ok1 != null ? arrow(q.w, 'var(--tri)') : ''}</svg>`; }
function ask() { $('ovE').innerHTML = ''; $('ovN').hidden = true;
  if (G.i >= N) { $('ovC').textContent = ''; $('ovQ').textContent = `Score : ${G.sc} / ${2 * N}`; $('ovA').innerHTML = ''; $('ovD').hidden = true;
    if (!G.done) { G.done = true; S.n++; S.best = Math.max(S.best, G.sc); save(); CB().gain(G.sc, 'Où est le vent ?'); CB().check(); }
    $('ovE').innerHTML = G.sc >= 18 ? '<b style="color:var(--tri)">Œil de girouette !</b>' : 'Astuce : la bôme part toujours du côté opposé au vent, et plus le vent vient de l’arrière, plus elle est ouverte.'; return; }
  $('ovC').textContent = `Bateau ${G.i + 1} / ${N} · ${G.sc} pts`; $('ovQ').textContent = '1. D’où vient le vent ? Touche le cercle ou choisis une flèche.';
  $('ovD').hidden = false; $('ovA').innerHTML = ''; draw(); }
function pickDir(a) { const q = G.q[G.i]; if (q.ok1 != null) return; q.pick = norm(a); q.ok1 = diff(q.pick, q.w) <= 25; if (q.ok1) G.sc++;
  $('ovD').hidden = true; draw(); $('ovQ').textContent = `${q.ok1 ? '✓ Bien vu.' : '✗ Le vent vient de la flèche verte.'} 2. Quelle est l’allure ?`;
  $('ovA').innerHTML = AL.map((x, i) => `<button class="opt" data-i="${i}">${x[1]}</button>`).join(''); }
$('ovSvg').onclick = e => { const sv = $('ovSvg').querySelector('svg'); if (!sv || !G || G.i >= N) return; const b = sv.getBoundingClientRect();
  const x = e.clientX - (b.left + b.width / 2), y = e.clientY - (b.top + b.height / 2); if (Math.hypot(x, y) < b.width * .2) return; pickDir(Math.atan2(x, -y) / R); };
$('ovD').innerHTML = DIRS.map(d => `<button data-a="${d[1]}" aria-label="Vent venant ${d[2]}">${d[0]}</button>`).join('');
$('ovD').onclick = e => { const b = e.target.closest('button'); if (b) pickDir(+b.dataset.a); };
$('ovA').onclick = e => { const b = e.target.closest('button'); const q = G && G.q[G.i]; if (!b || !q || q.ok2 != null) return; const i = +b.dataset.i, good = AL[i][1] === q.name; q.ok2 = good; if (good) G.sc++;
  [...$('ovA').children].forEach((x, j) => { x.disabled = true; if (AL[j][1] === q.name) x.classList.add('right'); else if (j === i) x.classList.add('wrong'); });
  $('ovE').innerHTML = `${good ? '<b style="color:var(--tri)">Exact.</b>' : '<b style="color:var(--acc)">Non.</b>'} Vent à ${q.twa}° sur ${q.side > 0 ? 'tribord' : 'bâbord'} : <b>${q.name.toLowerCase()}</b>, ${q.side > 0 ? 'tribord' : 'bâbord'} amure. Les voiles sont ${q.twa >= 165 ? 'en ciseaux (foc du côté du vent)' : 'du côté ' + (q.side > 0 ? 'bâbord' : 'tribord') + ', sous le vent'}.`;
  $('ovN').hidden = false; };
$('ovN').onclick = () => { G.i++; ask(); };
$('ovR').onclick = start;
start();
window.OuVent = { get q() { return G.q[G.i]; }, AL };
})();
