// Choque&Borde — « Armateur » (jeu original) : aventure + arcade dans un archipel imaginaire.
// On démarre avec un dériveur, on livre des cargaisons et on gagne des régates d'île en île pour gagner de l'or,
// améliorer voiles, coque et équipage jusqu'au grand voilier. Chaque traversée se joue en arcade, vue de dessus,
// temps accéléré ×10, avec les polaires du simulateur (window.Polaire), risées, cailloux et fantôme.
(() => {
const R = Math.PI / 180, KN = 0.5144, SIMX = 10, DTS = 0.25, LIMR = 240; // ×10, pas de 0,25 s simulées, 4 min réelles maximum
const norm = a => ((a % 360) + 540) % 360 - 180;
const P = window.Polaire || null;

/* ---------- Données du jeu ---------- */
const ILES = [
  { n: 'Port-Abri', x: 18, y: 80, r: 7, lv: 0 }, { n: 'Île aux Mouettes', x: 47, y: 69, r: 5, lv: 0 },
  { n: 'Anse-Claire', x: 21, y: 47, r: 6, lv: 0 }, { n: 'Roche-Grise', x: 63, y: 46, r: 5, lv: 1 },
  { n: 'Les Brisants', x: 39, y: 25, r: 4.5, lv: 1 }, { n: 'Île Longue', x: 81, y: 27, r: 6.5, lv: 2 },
  { n: 'Cap Lointain', x: 66, y: 7, r: 5.5, lv: 3 }];
const ROUTES = [[0, 1, 1500], [0, 2, 1500], [1, 2, 1800], [1, 3, 1900], [2, 4, 1900], [3, 4, 2100], [3, 5, 2200], [4, 5, 2500], [5, 6, 2600]];
const BATEAUX = [ // k : facteur sur la polaire du 9 m ; tr : virage en °/s réelle ; in : inertie (s simulées) ; hp : chocs supportés
  { n: 'Dériveur', l: '4,5 m', k: 0.74, tr: 120, in: 5, hp: 2, prix: 0, sz: 40, d: 'Léger et vif, il vire sur place mais craint la mer.' },
  { n: 'Quillard de sport', l: '6,5 m', k: 0.87, tr: 100, in: 8, hp: 3, prix: 300, sz: 48, d: 'Une quille lestée : plus stable, plus rapide au près.' },
  { n: 'Croiseur côtier', l: '9 m', k: 1, tr: 82, in: 11, hp: 4, prix: 900, sz: 56, d: 'Le bateau des polaires : franchit les bras de mer.' },
  { n: 'Grand voilier', l: '15 m', k: 1.2, tr: 64, in: 16, hp: 5, prix: 2000, sz: 66, d: 'Long à lancer et à virer, imbattable une fois lancé.' }];
const UPG = {
  voiles: { n: 'Voiles', p: [120, 300, 650], d: ['Voiles neuves : +5 % de vitesse et un spi pour le portant', 'Voiles en laminé : +10 %', 'Jeu de régate : +15 %'] },
  coque: { n: 'Coque', p: [100, 250, 550], d: ['Renfort d’étrave : +1 choc', 'Carène poncée : +1 choc, moins de vitesse perdue au choc', 'Coque blindée : +1 choc'] },
  equip: { n: 'Équipage', p: [80, 220, 480], d: ['Un équipier formé : virements plus rapides', 'Équipage entraîné : moins de vitesse perdue en virant', 'Équipage de course : manœuvres parfaites'] } };
const CARGO = [['Courrier', 0, 1], ['Poisson frais', 1, 1.2], ['Sel', 2, 1.35], ['Bois de charpente', 3, 1.6], ['Épices', 1, 1.5], ['Vin', 2, 1.4], ['Filets de pêche', 1, 1.1], ['Pièces de moteur', 2, 1.45]];
const POIDS = ['légère', 'moyenne', 'lourde', 'très lourde'];
const RIVAUX = ['La Mouette', 'Vent d’Ouest', 'Korrigan', 'Sirocco', 'L’Albatros', 'Ondine'];
const ALL = [[30, 'Bout au vent'], [50, 'Près'], [70, 'Bon plein'], [110, 'Travers'], [150, 'Largue'], [170, 'Grand largue'], [181, 'Vent arrière']];
const allure = t => ALL.find(a => Math.abs(t) < a[0])[1];

/* ---------- Hasard reproductible ---------- */
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rkey = (a, b) => `${a}>${b}`;
const route = (a, b) => ROUTES.find(r => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a));
const voisins = a => ROUTES.filter(r => r[0] === a || r[1] === a).map(r => (r[0] === a ? r[1] : r[0]));
const niveauRoute = (a, b) => Math.max(ILES[a].lv, ILES[b].lv);

/* ---------- Polaire : celle du simulateur, ou une copie de secours ---------- */
const FOC = [[0, 0], [25, 0], [35, 3], [42, 5.4], [50, 6.2], [60, 6.6], [75, 7], [90, 7.2], [105, 7.1], [120, 6.7], [135, 6], [150, 5.2], [165, 4.6], [180, 4.3]];
const SPI = [[0, 0], [60, 0], [80, 4], [95, 6.4], [110, 7.8], [125, 8.3], [140, 8.1], [155, 7.4], [170, 6.6], [180, 6.2]];
function bsp0(twa, tws, sail) { const a = Math.min(180, Math.abs(twa)), T = sail === 'spi' ? SPI : FOC; let i = 1; while (i < T.length - 1 && T[i][0] < a) i++;
  const [a0, v0] = T[i - 1], [a1, v1] = T[i]; return Math.max(0, v0 + (v1 - v0) * (a - a0) / (a1 - a0 || 1)) * Math.min(1.3, Math.pow(Math.max(tws, 0) / 12, 0.55)); }
const bsp = (twa, tws, sail) => (P ? P.bsp(twa, tws, sail) : bsp0(twa, tws, sail));
const voile = (twa, tws, spi) => (spi && bsp(twa, tws, 'spi') > bsp(twa, tws, 'foc') ? 'spi' : 'foc');
function optimum(tws, up, spi) { let b = { twa: up ? 45 : 150, vmg: 0 };
  for (let a = up ? 30 : 90; a <= (up ? 90 : 180); a += 1) { const v = Math.max(bsp(a, tws, 'foc'), spi ? bsp(a, tws, 'spi') : 0), g = Math.abs(v * Math.cos(a * R)); if (g > b.vmg) b = { twa: a, vmg: g }; }
  return b.twa; }

/* ---------- Parcours d'une traversée : même route = même plan d'eau (fantôme comparable) ---------- */
function forme(r, n, R0) { const h = []; for (let k = 2; k <= 5; k++) h.push([k, (r() - 0.5) * 0.5 / k * 2, r() * 6.3]);
  return { R: R0, h, rad(a) { let f = 1; for (const [k, m, p] of h) f += m * Math.sin(k * a + p); return R0 * f; } }; }
function parcours(a, b) {
  const r = rng(a * 97 + b * 13 + 7), A = ILES[a], B = ILES[b];
  const brg = Math.atan2(B.x - A.x, A.y - B.y) / R;
  // Vent : direction tirée au hasard autour de l'axe pour avoir du près, du travers ou du portant selon la route
  const typ = r(), d0 = brg + (typ < 0.45 ? (r() - 0.5) * 40 : typ < 0.75 ? (r() < 0.5 ? -1 : 1) * (70 + r() * 40) : 180 + (r() - 0.5) * 50);
  const rel0 = Math.abs(norm(d0 - brg)), L = Math.round(route(a, b)[2] * (rel0 < 50 ? 0.68 : rel0 > 130 ? 0.9 : 1)); // on tire des bords au près : parcours raccourci
  const ux = Math.sin(brg * R), uy = Math.cos(brg * R), px = uy, py = -ux;
  const at = (s, l) => ({ x: ux * s + px * l, y: uy * s + py * l });
  const n = 2 + Math.floor(L / 700), gates = [];
  let side = r() < 0.5 ? -1 : 1;
  for (let i = 1; i <= n; i++) { side = -side; gates.push(Object.assign(at(L * i / (n + 1), side * (110 + r() * 170)), { n: `Bouée ${i}` })); }
  gates.push(Object.assign(at(L, 0), { n: 'Entrée du port', fin: 1 }));
  const seg = (q) => { let d = 1e9; const pts = [{ x: 0, y: 0 }, ...gates]; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i], p1 = pts[i + 1], vx = p1.x - p0.x, vy = p1.y - p0.y, l2 = vx * vx + vy * vy;
      const t = Math.max(0, Math.min(1, ((q.x - p0.x) * vx + (q.y - p0.y) * vy) / l2)); d = Math.min(d, Math.hypot(q.x - p0.x - vx * t, q.y - p0.y - vy * t)); } return d; };
  const obs = [];
  const iA = Object.assign(at(-(230 + A.r * 22), (r() - 0.5) * 120), forme(r, 0, 150 + A.r * 16), { ile: A.n, sable: 1 });
  const iB = Object.assign(at(L + 170 + B.r * 22, (r() - 0.5) * 120), forme(r, 0, 150 + B.r * 16), { ile: B.n, sable: 1 });
  iA.port = Math.atan2(-iA.x, -iA.y); iB.port = Math.atan2(at(L, 0).x - iB.x, at(L, 0).y - iB.y); iB.phare = 1;
  obs.push(iA, iB);
  const nI = Math.floor(L / 1100);
  for (let i = 0, k = 0; i < nI && k < 60; k++) { const q = at(L * (0.25 + 0.5 * r()), (r() < 0.5 ? -1 : 1) * (330 + r() * 160)), f = forme(r, 0, 60 + r() * 70);
    if (seg(q) > f.R + 140) { obs.push(Object.assign(q, f, { ilot: 1 })); i++; } }
  const nR = 5 + Math.floor(L / 260);
  for (let i = 0, k = 0; i < nR && k < 400; k++) { const q = at(L * (0.08 + 0.86 * r()), (r() - 0.5) * 900), f = forme(r, 0, 9 + r() * 20), d = seg(q);
    if (d < f.R + 35 || d > 420) continue;
    if (obs.some(o => Math.hypot(o.x - q.x, o.y - q.y) < o.R + f.R + 30)) continue;
    obs.push(Object.assign(q, f, { roc: 1 })); i++; }
  const big = obs.filter(o => o.roc).sort((m, o) => o.R - m.R)[0]; if (big) big.balise = 1;
  const W = { tws: 10 + r() * 6, d0, a1: 5 + r() * 7, p1: 240 + r() * 300, f1: r() * 6.3, puffs: [] };
  for (let i = 0; i < 4 + Math.floor(L / 400); i++) W.puffs.push({ s: L * r(), l: (r() - 0.5) * 900, r: 90 + r() * 110, a: 2.5 + r() * 4, ux, uy, px, py });
  return { a, b, L, brg, gates, obs, W, key: rkey(a, b) };
}
function vent(C, t, x, y) {
  const W = C.W; let d = W.d0 + W.a1 * Math.sin(2 * Math.PI * t / W.p1 + W.f1), s = W.tws;
  const wx = -Math.sin(d * R), wy = -Math.cos(d * R); // sens vers lequel le vent souffle
  for (const p of W.puffs) { const c = puff(C, p, t), dx = x - c.x, dy = y - c.y, e = Math.exp(-(dx * dx + dy * dy) / (p.r * p.r)); s += p.a * e; d += p.a * 1.2 * e; }
  return { d, s: Math.max(4, s), wx, wy };
}
function puff(C, p, t) { // les risées descendent le vent puis reviennent (boucle sur 1 800 m)
  const W = C.W, wx = -Math.sin(W.d0 * R), wy = -Math.cos(W.d0 * R), cx = p.ux * p.s + p.px * p.l, cy = p.uy * p.s + p.py * p.l;
  const m = ((t * W.tws * 0.25) % 1800 + 1800) % 1800 - 900; return { x: cx + wx * m, y: cy + wy * m };
}

/* ---------- Bateau et simulation ---------- */
function navire(C, lv, up, cargo, rival) {
  const B = BATEAUX[lv], u = up || { voiles: 0, coque: 0, equip: 0 }, w = vent(C, 0, 0, 0);
  const rel = norm(C.brg - w.d), h0 = Math.abs(rel) < 50 ? w.d + (Math.sign(rel) || 1) * 50 : C.brg; // jamais de départ bout au vent
  return { C, t: 0, x: 0, y: 0, h: h0, v: 2, turn: 0, tack: null, gate: 0, done: false, fail: '', hits: 0, chocT: -99,
    k: B.k * (1 + 0.05 * u.voiles) * (1 - 0.035 * (cargo || 0)), spi: u.voiles >= 1 || (rival && lv >= 2), tr: B.tr * (1 + 0.12 * u.equip), inr: B.in,
    keep: Math.min(0.94, 0.72 + 0.07 * u.equip), hp: B.hp + u.coque, soft: u.coque >= 2, sz: B.sz, lv, sail: 'foc', tw: w, trk: [], wake: [], tacks: 0, ptwa: norm(h0 - w.d), rival };
}
function choc(b, o) { const dx = b.x - o.x, dy = b.y - o.y, a = Math.atan2(dx, dy); return Math.hypot(dx, dy) < o.rad(a) + b.sz * 0.1 ? a : null; }
function step(b) {
  if (b.done) return;
  const C = b.C, w = vent(C, b.t, b.x, b.y); b.tw = w;
  const rate = b.tr / SIMX * DTS; // degrés par pas simulé
  if (b.tack) { b.h += b.tack.dir * rate; const twa = norm(b.h - w.d); if (Math.abs(norm(twa - b.tack.to)) <= rate) { b.h = w.d + b.tack.to; b.tack = null; } }
  else if (b.turn) b.h += b.turn * rate;
  b.h = (b.h + 360) % 360;
  const twa = norm(b.h - w.d);
  if (Math.sign(twa) !== Math.sign(b.ptwa) && twa && b.ptwa) { b.tacks++; b.v *= Math.abs(b.ptwa) < 90 ? b.keep : Math.min(0.97, b.keep + 0.1); }
  b.ptwa = twa;
  b.sail = voile(twa, w.s, b.spi);
  const tgt = bsp(twa, w.s, b.sail) * b.k;
  b.v += (tgt - b.v) * (1 - Math.exp(-DTS / (tgt > b.v ? b.inr : b.inr * 0.6)));
  const m = b.v * KN * DTS; b.x += m * Math.sin(b.h * R); b.y += m * Math.cos(b.h * R); b.t += DTS;
  for (const o of C.obs) { const a = choc(b, o); if (a == null) continue;
    const rr = o.rad(a) + b.sz * 0.1 + 2; b.x = o.x + Math.sin(a) * rr; b.y = o.y + Math.cos(a) * rr;
    if (b.t - b.chocT > 3) { b.chocT = b.t; b.v *= b.soft ? 0.35 : 0.15; if (!b.rival) { b.hits++; b.onHit && b.onHit(o); if (b.hits >= b.hp) { b.done = true; b.fail = 'avarie'; } } }
    else b.v = Math.min(b.v, 1); }
  if (Math.round(b.t / DTS) % 8 === 0) { b.trk.push([Math.round(b.x), Math.round(b.y)]); b.wake.unshift([b.x, b.y, b.h]); b.wake.length = Math.min(b.wake.length, 16); }
  const g = C.gates[b.gate]; if (g && Math.hypot(b.x - g.x, b.y - g.y) < 40) { b.gate++; b.onGate && b.onGate(b.gate); if (b.gate >= C.gates.length) { b.done = true; b.trk.push([Math.round(b.x), Math.round(b.y)]); } }
  if (b.t / SIMX > LIMR) { b.done = true; b.fail = 'temps'; }
}
function virer(b) { if (b.tack) return; const twa = norm(b.h - b.tw.d); if (Math.abs(twa) < 2) return; b.turn = 0;
  b.tack = { to: -twa, dir: (Math.abs(twa) < 90 ? -1 : 1) * Math.sign(twa) }; }
/* Pilote : vise la bouée suivante en respectant les angles optimaux (laylines) et évite les cailloux */
function pilote(b) {
  const C = b.C, g = C.gates[b.gate]; if (!g || b.tack) return;
  const w = b.tw, brg = Math.atan2(g.x - b.x, g.y - b.y) / R, rel = norm(brg - w.d), twa = norm(b.h - w.d), s = Math.sign(twa) || 1;
  const up = optimum(w.s, true, b.spi) + 1, dn = optimum(w.s, false, b.spi) - 1;
  let want = rel;
  if (Math.abs(rel) < up) want = (Math.sign(rel) === -s && Math.abs(rel) > up - 6) ? -s * up : s * up;
  else if (Math.abs(rel) > dn) want = (Math.sign(rel) === -s && Math.abs(rel) < dn + 6) ? -s * dn : s * dn;
  if (Math.abs(twa) < 30) { b.turn = Math.sign(want) || 1; return; } // bout au vent : on abat franchement
  let hd = w.d + want;
  for (const dist of [35, 70, 110]) { const qx = b.x + Math.sin(hd * R) * dist, qy = b.y + Math.cos(hd * R) * dist;
    const o = C.obs.find(o => Math.hypot(qx - o.x, qy - o.y) < o.R * 1.25 + 22);
    if (o) { const side = Math.sign(norm(Math.atan2(o.x - b.x, o.y - b.y) / R - hd)) || 1; hd -= side * 40; break; } }
  const err = norm(hd - b.h), nt = norm(hd - w.d);
  if (Math.sign(nt) !== Math.sign(twa) && Math.abs(err) > 25 && Math.abs(twa) > 5) { b.tack = { to: nt, dir: (Math.abs(twa) < 90 ? -1 : 1) * Math.sign(twa) }; b.turn = 0; return; }
  b.turn = Math.abs(err) < 2 ? 0 : Math.sign(err) * Math.min(1, Math.abs(err) / 8);
}
function rivalRun(C, lv) { const b = navire(C, lv, { voiles: Math.min(3, lv), coque: 0, equip: Math.min(3, lv) }, 0, true); b.k *= 0.93; while (!b.done) { pilote(b); step(b); } return b; }
const tCache = {};
function tempsRef(a, b, lv) { const k = `${a}>${b}:${lv}`; if (!tCache[k]) { const r = rivalRun(parcours(a, b), lv); tCache[k] = r.fail ? LIMR * 0.8 : r.t / SIMX; } return tCache[k]; }

/* ---------- Interface ---------- */
const $ = id => document.getElementById(id);
if (!$('armateur')) { window.Armateur = { parcours, navire, step, pilote, virer, rivalRun, tempsRef, vent, ILES, ROUTES, BATEAUX, SIMX }; return; }
const KEY = 'voile-armateur';
const blank = () => ({ or: 60, bat: 0, up: { voiles: 0, coque: 0, equip: 0 }, at: 0, vu: [0], off: null, liv: 0, bon: 0, reg: 0, best: {}, ach: [0] });
const S = (() => { try { const s = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); s.up = Object.assign(blank().up, s.up); return s; } catch (e) { return blank(); } })();
const save = () => { try { window.CBStorage.writeRaw(KEY, JSON.stringify(S)); } catch (e) {} };
const CB = () => window.CB || { gain() {}, check() {} };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const or = n => `${n} pièce${n > 1 ? 's' : ''} d’or`;
const cv = $('arC'), ctx = cv.getContext('2d'), mv = $('arM'), mtx = mv.getContext('2d');
let B = null, RV = null, ghost = null, offre = null, run = false, last = 0, acc = 0, raf = 0, fast = 1, auto = false, msg = '', msgT = 0, hit = 0;

/* Textures réalistes générées une fois : eau (houle fine et reflets), terre (végétation), sable, roche */
function bruit(size, cells, oct, seed) { const r = rng(seed), out = new Float32Array(size * size); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) { const c = cells << o, g = new Float32Array(c * c); for (let i = 0; i < g.length; i++) g[i] = r();
    for (let y = 0; y < size; y++) { const fy = y * c / size, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), y1 = (y0 + 1) % c;
      for (let x = 0; x < size; x++) { const fx = x * c / size, x0 = fx | 0, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % c;
        const p = g[y0 * c + x0], q = g[y0 * c + x1], u = g[y1 * c + x0], v = g[y1 * c + x1]; out[y * size + x] += amp * ((p + (q - p) * sx) * (1 - sy) + (u + (v - u) * sx) * sy); } }
    tot += amp; amp *= 0.5; }
  for (let i = 0; i < out.length; i++) out[i] /= tot; return out; }
function texture(size, f) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), im = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) { const [r, gg, b, a] = f(i); im.data[i * 4] = r; im.data[i * 4 + 1] = gg; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = a ?? 255; }
  g.putImageData(im, 0, 0); return c; }
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const cl = v => Math.max(0, Math.min(1, v));
let TX = null;
function textures() {
  if (TX) return TX;
  const S0 = 256, n1 = bruit(S0, 4, 5, 11), n2 = bruit(S0, 16, 3, 23), n3 = bruit(S0, 6, 4, 37);
  TX = {
    eau: texture(S0, i => { const x = i % S0, y = (i / S0) | 0, v = cl((n1[i] - 0.3) / 0.4), w = n2[((y * 3) % S0) * S0 + x], c = mix([10, 54, 84], [22, 86, 118], v);
      return w > 0.6 ? mix(c, [120, 175, 200], (w - 0.6) * 1.6) : w < 0.4 ? mix(c, [4, 30, 50], (0.4 - w) * 1.4) : c; }),
    terre: texture(S0, i => { const v = cl((n3[i] - 0.3) / 0.4), d = n2[i]; const c = mix([46, 74, 38], [92, 118, 58], v); return d > 0.62 ? mix(c, [128, 112, 74], (d - 0.62) * 2.2) : c; }),
    roche: texture(64, i => { const v = cl((n1[(i * 4) % (S0 * S0)] - 0.25) / 0.5); return mix([70, 68, 64], [150, 146, 138], v); }),
    sable: texture(64, i => mix([206, 186, 140], [232, 216, 176], cl(n2[(i * 7) % (S0 * S0)]))) };
  for (const k of ['terre', 'roche', 'sable']) TX['p' + k] = ctx.createPattern(TX[k], 'repeat');
  return TX;
}

/* ---------- Rendu de la traversée ---------- */
let V = { k: 1, b: 1, z: 1, w: 300, h: 400, cx: 0, cy: 0 };
function zoom(z) { V.z = Math.max(0.5, Math.min(2.6, z)); V.k = V.b * V.z; S.zoom = Math.round(V.z * 100) / 100; save(); draw(); }
const X = x => V.w / 2 + (x - V.cx) * V.k, Y = y => V.h / 2 - (y - V.cy) * V.k;
function fit() { const w = cv.parentElement.clientWidth, h = Math.round(Math.min(w * 1.45, Math.max(360, innerHeight * 0.7))), d = Math.min(2, window.devicePixelRatio || 1);
  cv.style.height = h + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); V.w = w; V.h = h; V.b = Math.max(0.8, w / 330); V.k = V.b * V.z;
  const mw = mv.parentElement.clientWidth, mh = Math.round(mw * 0.95); mv.style.height = mh + 'px'; mv.width = Math.round(mw * d); mv.height = Math.round(mh * d); mtx.setTransform(d, 0, 0, d, 0, 0);
  carte(); if (B) draw(); }
function chemin(g, o, Xf, Yf, k, grow) { g.beginPath(); for (let i = 0; i <= 96; i++) { const a = i / 96 * 2 * Math.PI, r = o.rad(a) + grow; const x = Xf(o.x + Math.sin(a) * r), y = Yf(o.y + Math.cos(a) * r); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); }
function eau(g, w, h, ox, oy, sc, t) { const T = textures().eau, s = 256 * sc, x0 = ((-ox % s) + s) % s - s, y0 = ((-oy % s) + s) % s - s;
  for (let x = x0; x < w; x += s) for (let y = y0; y < h; y += s) g.drawImage(T, x, y, s + 0.5, s + 0.5);
  if (t != null) { g.globalAlpha = 0.35; const s2 = s * 0.62, o2 = (t * 9) % s2, x1 = ((-ox * 0.9 - o2) % s2 + s2) % s2 - s2, y1 = ((-oy * 0.9 + o2 * 0.6) % s2 + s2) % s2 - s2;
    for (let x = x1; x < w; x += s2) for (let y = y1; y < h; y += s2) g.drawImage(T, x, y, s2 + 0.5, s2 + 0.5); g.globalAlpha = 1; } }
function ile(g, o, Xf, Yf, k, t, ombre = true) {
  const T = textures(); g.lineJoin = 'round';
  // hauts-fonds : halo turquoise dégradé autour de la terre
  const sh = o.roc ? [[26, 'rgba(70,150,150,.18)'], [14, 'rgba(90,170,160,.25)']] : [[70, 'rgba(40,150,160,.16)'], [42, 'rgba(60,175,170,.2)'], [20, 'rgba(110,200,185,.28)']];
  for (const [d, c] of sh) { chemin(g, o, Xf, Yf, k, d); g.fillStyle = c; g.fill(); }
  // écume qui ourle le rivage
  chemin(g, o, Xf, Yf, k, o.roc ? 4 : 7); g.strokeStyle = `rgba(255,255,255,${0.35 + 0.25 * Math.sin(t * 1.7 + o.x)})`; g.lineWidth = Math.max(1, 2.2 * k); g.stroke();
  if (o.roc) { // caillou : varech brun, éclats de roche autour, roche texturée éclairée du nord-ouest
    chemin(g, o, Xf, Yf, k, 6); g.fillStyle = 'rgba(92,74,40,.35)'; g.fill();
    const r = rng(Math.round(o.x * 7 + o.y)); for (let i = 0; i < 3; i++) { const a = r() * 6.3, d = o.R * (1.1 + r() * 0.5), rr = o.R * (0.18 + r() * 0.18), cx = Xf(o.x + Math.sin(a) * d), cy = Yf(o.y + Math.cos(a) * d);
      g.fillStyle = 'rgba(225,240,245,.16)'; g.beginPath(); g.arc(cx, cy, (rr + 2) * k, 0, 7); g.fill(); g.fillStyle = T.proche; g.beginPath(); g.arc(cx, cy, rr * k, 0, 7); g.fill(); }
    chemin(g, o, Xf, Yf, k, 0); g.fillStyle = T.proche; g.fill(); const gr = g.createLinearGradient(Xf(o.x - o.R), Yf(o.y + o.R), Xf(o.x + o.R), Yf(o.y - o.R));
    gr.addColorStop(0, 'rgba(255,255,255,.3)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.4)'); g.fillStyle = gr; g.fill();
    chemin(g, o, Xf, Yf, k, -o.R * 0.45); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); return; }
  chemin(g, o, Xf, Yf, k, 0); g.fillStyle = T.psable; g.fill();
  chemin(g, o, Xf, Yf, k, -Math.min(o.R * 0.18, 26)); g.fillStyle = T.pterre; g.fill();
  if (ombre) { const gr = g.createRadialGradient(Xf(o.x - o.R * 0.35), Yf(o.y + o.R * 0.35), 0, Xf(o.x), Yf(o.y), o.R * k * 1.15);
    gr.addColorStop(0, 'rgba(255,250,220,.22)'); gr.addColorStop(0.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,20,10,.35)'); g.fillStyle = gr; g.fill(); }
  decor(g, o, Xf, Yf, k);
}
function decor(g, o, Xf, Yf, k) { // arbres, village, jetée et phare
  if (!o.deco) { const r = rng(Math.round(o.x * 3 + o.y * 5)), A = [], M = [];
    for (let i = 0; i < Math.round(o.R / 5); i++) { const a = r() * 6.3, d = o.rad(a) * Math.sqrt(r()) * 0.72; if (o.port != null && Math.abs(norm((a - o.port) / R)) < 40 && d > o.R * 0.35) continue; A.push([o.x + Math.sin(a) * d, o.y + Math.cos(a) * d, 5 + r() * 7]); }
    if (o.port != null) for (let i = 0; i < 7; i++) { const a = o.port + (r() - 0.5) * 0.7, d = o.rad(o.port) - 34 - r() * 50; M.push([o.x + Math.sin(a) * d, o.y + Math.cos(a) * d, 8 + r() * 6, 6 + r() * 4, r() * 3.14, r() < 0.7 ? '#b4532e' : '#5d6670']); }
    o.deco = { A, M }; }
  const { A, M } = o.deco;
  for (const [x, y, rr] of A) { g.fillStyle = 'rgba(0,20,0,.35)'; g.beginPath(); g.arc(Xf(x) + 3 * k, Yf(y) + 3 * k, rr * k, 0, 7); g.fill(); }
  for (const [x, y, rr] of A) { const cx = Xf(x), cy = Yf(y), gr = g.createRadialGradient(cx - rr * k * 0.4, cy - rr * k * 0.4, 0, cx, cy, rr * k); gr.addColorStop(0, '#6f9450'); gr.addColorStop(1, '#22401f'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rr * k, 0, 7); g.fill(); }
  if (o.port == null) return;
  const pa = o.port, er = o.rad(pa), jx = o.x + Math.sin(pa) * (er - 6), jy = o.y + Math.cos(pa) * (er - 6), ex = o.x + Math.sin(pa) * (er + 60), ey = o.y + Math.cos(pa) * (er + 60);
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 9 * k; g.beginPath(); g.moveTo(Xf(jx) + 2, Yf(jy) + 2); g.lineTo(Xf(ex) + 2, Yf(ey) + 2); g.stroke();
  g.strokeStyle = '#9a9184'; g.lineWidth = 7 * k; g.beginPath(); g.moveTo(Xf(jx), Yf(jy)); g.lineTo(Xf(ex), Yf(ey)); g.stroke();
  for (const [x, y, lw, lh, a, c] of M) { g.save(); g.translate(Xf(x), Yf(y)); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-lw * k / 2 + 2, -lh * k / 2 + 2, lw * k, lh * k);
    const rg = g.createLinearGradient(0, -lh * k / 2, 0, lh * k / 2); rg.addColorStop(0, c); rg.addColorStop(0.5, c); rg.addColorStop(0.5, 'rgba(0,0,0,.25)'); g.fillStyle = c; g.fillRect(-lw * k / 2, -lh * k / 2, lw * k, lh * k); g.fillStyle = rg; g.fillRect(-lw * k / 2, -lh * k / 2, lw * k, lh * k); g.restore(); }
  if (o.phare) { const px = Xf(ex), py = Yf(ey); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(px + 3, py + 3, 5 * k, 0, 7); g.fill(); g.fillStyle = '#f4f4f0'; g.beginPath(); g.arc(px, py, 5 * k, 0, 7); g.fill(); g.fillStyle = '#c4161c'; g.beginPath(); g.arc(px, py, 2.6 * k, 0, 7); g.fill(); }
}
function balise(x, y, s) { // danger isolé : noir-rouge-noir, deux boules noires
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 3, 4 * s, 3 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#111'; ctx.fillRect(x - 3 * s, y - 14 * s, 6 * s, 14 * s); ctx.fillStyle = '#c4161c'; ctx.fillRect(x - 3 * s, y - 9 * s, 6 * s, 4 * s);
  ctx.fillStyle = '#111'; for (const dy of [17, 22]) { ctx.beginPath(); ctx.arc(x, y - dy * s, 2.2 * s, 0, 7); ctx.fill(); } }
function bouee(g, i, cur, t) { const x = X(g.x), y = Y(g.y);
  if (i === cur) { ctx.strokeStyle = `rgba(255,214,90,${0.55 + 0.35 * Math.sin(t * 4)})`; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(x, y, 40 * V.k, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y + 1, 9, 6, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + 4, y + 4, 7, 5, 0, 0, 7); ctx.fill();
  const done = i < cur, gr = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, 7.5); gr.addColorStop(0, done ? '#d9f5e6' : g.fin ? '#ffe3e3' : '#ffd2a8'); gr.addColorStop(1, done ? '#3c9d6c' : g.fin ? '#c4161c' : '#e8590c');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '600 12px Barlow,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(g.fin ? 'Port' : String(i + 1), x, y - 12); ctx.textAlign = 'left'; }
function coque(b, x, y, h, twa, al, col) {
  const L = b.sz * V.k, Wd = L * 0.36; ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(h * R);
  ctx.fillStyle = 'rgba(0,10,20,.28)'; ctx.beginPath(); ctx.ellipse(3, 4, Wd * 0.55, L * 0.55, 0, 0, 7); ctx.fill();
  const hull = () => { ctx.beginPath(); ctx.moveTo(0, -L / 2); ctx.bezierCurveTo(Wd * 0.62, -L * 0.25, Wd * 0.55, L * 0.3, Wd * 0.4, L / 2); ctx.lineTo(-Wd * 0.4, L / 2); ctx.bezierCurveTo(-Wd * 0.55, L * 0.3, -Wd * 0.62, -L * 0.25, 0, -L / 2); ctx.closePath(); };
  hull(); const gr = ctx.createLinearGradient(-Wd / 2, 0, Wd / 2, 0); gr.addColorStop(0, col[0]); gr.addColorStop(0.5, col[1]); gr.addColorStop(1, col[0]); ctx.fillStyle = gr; ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.8; ctx.stroke();
  if (b.lv >= 1) { ctx.save(); hull(); ctx.clip(); ctx.fillStyle = '#a77b4f'; ctx.beginPath(); ctx.ellipse(0, 0, Wd * 0.38, L * 0.42, 0, 0, 7); ctx.fill(); // pont en teck
    ctx.strokeStyle = 'rgba(70,45,20,.35)'; ctx.lineWidth = 0.5; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * Wd * 0.1, -L * 0.4); ctx.lineTo(i * Wd * 0.1, L * 0.4); ctx.stroke(); }
    ctx.fillStyle = '#e9edf0'; ctx.fillRect(-Wd * 0.22, -L * 0.18, Wd * 0.44, L * 0.2); ctx.restore(); }
  ctx.fillStyle = 'rgba(30,40,50,.55)'; ctx.fillRect(-Wd * 0.24, L * 0.16, Wd * 0.48, L * 0.24); // cockpit
  if (L > 22) { ctx.save(); ctx.scale(0.86, 0.9); hull(); ctx.restore(); ctx.strokeStyle = 'rgba(200,210,215,.75)'; ctx.lineWidth = 0.6; ctx.stroke(); // filières et balcon
    ctx.fillStyle = '#2b3036'; for (const sx of [-1, 1]) for (const yy of [0.18, 0.34]) { ctx.beginPath(); ctx.arc(sx * Wd * 0.3, L * yy, Math.max(1, L * 0.025), 0, 7); ctx.fill(); } } // winchs
  const s = Math.sign(twa) || 1, flap = Math.abs(twa) < 30, mast = -L * 0.12;
  if (b.sail === 'spi' && !flap) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(-s * Wd * 0.6 + 2, -L * 0.62 + 3, Wd * 0.75, L * 0.3, 0, 0, 7); ctx.fill();
    const sg = ctx.createRadialGradient(-s * Wd * 0.5, -L * 0.66, 1, -s * Wd * 0.6, -L * 0.6, L * 0.4); sg.addColorStop(0, '#ff9b6b'); sg.addColorStop(1, '#c62f2f');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(-s * Wd * 0.6, -L * 0.6, Wd * 0.75, L * 0.3, -s * 0.3, 0, 7); ctx.fill(); }
  // grand-voile : bôme ouverte selon l'angle au vent, voile creusée sous le vent ; elle faseye bout au vent
  const op = flap ? Math.sin(performance.now() / 60) * 6 * R : -s * Math.min(80, Math.max(6, (Math.abs(twa) - 20) * 0.62)) * R, bl = L * 0.62;
  ctx.save(); ctx.translate(0, mast); ctx.rotate(op);
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.moveTo(3, 3); ctx.quadraticCurveTo(-s * bl * 0.2 + 3, bl * 0.5 + 3, 3, bl + 3); ctx.lineTo(3, 3); ctx.fill();
  const vg = ctx.createLinearGradient(0, 0, -s * bl * 0.2, bl * 0.5); vg.addColorStop(0, '#ffffff'); vg.addColorStop(1, '#cfd8de');
  ctx.fillStyle = vg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-s * bl * (flap ? 0.05 : 0.3), bl * 0.5, 0, bl); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(90,100,110,.6)'; ctx.lineWidth = 0.8; ctx.stroke();
  if (!flap) { ctx.strokeStyle = 'rgba(120,130,140,.7)'; ctx.lineWidth = 0.7; for (const f of [0.3, 0.5, 0.7]) { ctx.beginPath(); ctx.moveTo(0, bl * f); ctx.lineTo(-s * bl * 0.13 * Math.sin(f * Math.PI) * 1.5, bl * f); ctx.stroke(); } } // lattes
  ctx.strokeStyle = '#6b5a45'; ctx.lineWidth = Math.max(1.4, L * 0.04); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, bl); ctx.stroke(); ctx.restore();
  { const ex = -Math.sin(op) * bl, ey = mast + Math.cos(op) * bl; ctx.strokeStyle = 'rgba(240,240,230,.8)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(0, L * 0.4); ctx.stroke(); } // écoute
  if (b.lv >= 1 && b.sail !== 'spi') { const jo = flap ? op : -s * Math.min(70, Math.max(5, (Math.abs(twa) - 22) * 0.5)) * R; ctx.save(); ctx.translate(0, -L * 0.46); ctx.rotate(jo);
    ctx.fillStyle = '#f4f6f7'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-s * L * 0.08, L * 0.17, 0, L * 0.33); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(0, mast, 1.6, 0, 7); ctx.fill();
  ctx.restore(); }
function sillage(b, al) { // sillage : deux vagues d'étrave qui s'écartent et une traînée d'écume au centre
  const W = b.wake, va = Math.min(1, b.v / 3) * al; if (W.length < 2) return; ctx.lineCap = 'round';
  const pt = (i, s) => { const [x, y, h] = W[i], a = h * R, sp = (b.sz * 0.12 + i * 2.6) * s; return [X(x + Math.cos(a) * sp), Y(y - Math.sin(a) * sp)]; };
  for (let i = 0; i < W.length - 1; i++) { const f = 1 - i / W.length;
    for (const s of [-1, 1]) { const [x0, y0] = pt(i, s), [x1, y1] = pt(i + 1, s); ctx.strokeStyle = `rgba(235,245,250,${0.45 * f * va})`; ctx.lineWidth = (1 + i * 0.25) * V.k; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    const [c0, d0] = pt(i, 0), [c1, d1] = pt(i + 1, 0); ctx.strokeStyle = `rgba(220,238,245,${0.3 * f * va})`; ctx.lineWidth = (b.sz * 0.12 + i * 0.6) * V.k; ctx.beginPath(); ctx.moveTo(c0, d0); ctx.lineTo(c1, d1); ctx.stroke(); }
  ctx.lineCap = 'butt'; }
function fleche(x, y, d, len, col, lw) { const a = (d + 180) * R; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
  const ex = x + Math.sin(a) * len / 2, ey = y - Math.cos(a) * len / 2, sx = x - Math.sin(a) * len / 2, sy = y + Math.cos(a) * len / 2;
  ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(ex - Math.sin(a - 0.5) * 6, ey + Math.cos(a - 0.5) * 6); ctx.moveTo(ex, ey); ctx.lineTo(ex - Math.sin(a + 0.5) * 6, ey + Math.cos(a + 0.5) * 6); ctx.stroke(); }
function draw() {
  if (!B || !cv.clientWidth) return;
  const C = B.C, t = B.t, tr = performance.now() / 1000;
  const ld = V.h * 0.12 / V.k; V.cx = B.x + Math.sin(B.h * R) * ld; V.cy = B.y + Math.cos(B.h * R) * ld;
  eau(ctx, V.w, V.h, V.cx * V.k, -V.cy * V.k, 1.1, tr);
  // risées : zones de vent plus fort, l'eau y est plus sombre et ridée
  for (const p of C.W.puffs) { const c = puff(C, p, t), x = X(c.x), y = Y(c.y), r = p.r * 1.5 * V.k; if (x < -r || x > V.w + r || y < -r || y > V.h + r) continue;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(2,20,38,${Math.min(0.55, p.a * 0.1)})`); g.addColorStop(1, 'rgba(2,22,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  // stries de vent qui défilent dans le sens du vent
  const w = B.tw, sp = 70, off = (t * w.s * 0.6) % sp; ctx.strokeStyle = 'rgba(220,235,245,.16)'; ctx.lineWidth = 1;
  for (let gx = Math.floor((V.cx - 400) / sp) * sp; gx < V.cx + 400; gx += sp) for (let gy = Math.floor((V.cy - 500) / sp) * sp; gy < V.cy + 500; gy += sp) {
    const hsh = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453, j = hsh - Math.floor(hsh), x = gx + j * 50 + w.wx * off, y = gy + (1 - j) * 50 + w.wy * off, l = 6 + j * 10;
    ctx.beginPath(); ctx.moveTo(X(x), Y(y)); ctx.lineTo(X(x + w.wx * l), Y(y + w.wy * l)); ctx.stroke(); }
  // moutons (crêtes blanches) qui naissent et s'effacent, plus nombreux quand le vent forcit, et reflets du soleil
  const sp2 = 46, nW = Math.max(0, Math.min(1, (w.s - 9) / 9)), half = V.w / 2 / V.k + 60, halfh = V.h / 2 / V.k + 60;
  for (let gx = Math.floor((V.cx - half) / sp2) * sp2; gx < V.cx + half; gx += sp2) for (let gy = Math.floor((V.cy - halfh) / sp2) * sp2; gy < V.cy + halfh; gy += sp2) {
    const hsh = Math.sin(gx * 39.3468 + gy * 11.135) * 24634.6345, j = hsh - Math.floor(hsh), ph = (tr * 0.35 + j * 7) % 1;
    if (j < nW * 0.55 && ph < 0.4) { const a = Math.sin(ph / 0.4 * Math.PI), x = X(gx + j * 40), y = Y(gy + (1 - j) * 40), ang = Math.atan2(w.wx, w.wy);
      ctx.save(); ctx.translate(x, y); ctx.rotate(-ang + Math.PI / 2); ctx.fillStyle = `rgba(240,248,250,${0.55 * a})`; ctx.beginPath(); ctx.ellipse(0, 0, (4 + j * 5) * V.k, 1.4 * V.k, 0, 0, 7); ctx.fill(); ctx.restore(); }
    else if (j > 0.93 && ph > 0.85) { ctx.fillStyle = `rgba(255,252,235,${(ph - 0.85) * 5})`; ctx.fillRect(X(gx + j * 30), Y(gy + j * 20), 1.6, 1.6); } }
  for (const o of C.obs) { const m = (o.R + 80) * V.k; if (X(o.x) < -m || X(o.x) > V.w + m || Y(o.y) < -m || Y(o.y) > V.h + m) continue; ile(ctx, o, X, Y, V.k, tr); }
  for (const o of C.obs) if (o.balise) balise(X(o.x), Y(o.y), Math.max(0.8, V.k));
  C.gates.forEach((g, i) => bouee(g, i, B.gate, tr));
  if (ghost) { const i = Math.min(ghost.length - 1, Math.floor(t / (8 * DTS))), p = ghost[i], q = ghost[Math.min(ghost.length - 1, i + 1)];
    if (p && q) { const f = Math.min(1, t / (8 * DTS) - i), gx = p[0] + (q[0] - p[0]) * f, gy = p[1] + (q[1] - p[1]) * f, gh = Math.atan2(q[0] - p[0], q[1] - p[1]) / R;
      coque({ sz: B.sz, lv: B.lv, sail: 'foc' }, X(gx), Y(gy), gh, 60, 0.45, ['#dfe7ec', '#ffffff']); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = '12px Barlow,sans-serif'; ctx.fillText('Mon record', X(gx) + 12, Y(gy) - 10); } }
  if (RV) { sillage(RV, 0.8); coque(RV, X(RV.x), Y(RV.y), RV.h, norm(RV.h - RV.tw.d), 1, ['#13304a', '#2c5778']); ctx.fillStyle = '#fff'; ctx.font = '600 12px Barlow,sans-serif'; ctx.fillText(RV.nom, X(RV.x) + 14, Y(RV.y) - 12); }
  sillage(B, 1);
  const twa = norm(B.h - w.d); coque(B, X(B.x), Y(B.y), B.h, twa, B.t - B.chocT < 1.5 && Math.floor(tr * 10) % 2 ? 0.5 : 1, ['#e5e9ec', '#ffffff']);
  // bouée suivante hors écran : flèche au bord
  const g = C.gates[B.gate]; if (g) { const gx = X(g.x), gy = Y(g.y); if (gx < 0 || gx > V.w || gy < 0 || gy > V.h) { const a = Math.atan2(gy - V.h / 2, gx - V.w / 2), ex = V.w / 2 + Math.cos(a) * (V.w / 2 - 22), ey = V.h / 2 + Math.sin(a) * (V.h / 2 - 22);
    ctx.save(); ctx.translate(Math.max(18, Math.min(V.w - 18, ex)), Math.max(18, Math.min(V.h - 18, ey))); ctx.rotate(a); ctx.fillStyle = 'rgba(255,214,90,.95)'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-6, -8); ctx.lineTo(-6, 8); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#fff'; ctx.font = '600 12px Barlow,sans-serif'; ctx.fillText(`${Math.round(Math.hypot(g.x - B.x, g.y - B.y))} m`, Math.max(6, Math.min(V.w - 50, ex - 20)), Math.max(14, Math.min(V.h - 26, ey + 22))); } }
  // instruments
  ctx.fillStyle = 'rgba(4,20,32,.55)'; ctx.fillRect(8, 8, 92, 58); ctx.fillRect(V.w - 108, 8, 100, 58);
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(34, 37, 20, 0, 7); ctx.stroke(); fleche(34, 37, w.d, 30, '#fff', 2.2);
  ctx.fillStyle = '#fff'; ctx.font = '700 15px "Barlow Condensed",Barlow,sans-serif'; ctx.fillText(`${Math.round(w.s)} nds`, 60, 32); ctx.font = '12px Barlow,sans-serif'; ctx.fillText('vent', 60, 48);
  ctx.font = '700 20px "Barlow Condensed",Barlow,sans-serif'; ctx.fillText(fmt(t / SIMX), V.w - 100, 32); ctx.font = '12px Barlow,sans-serif'; ctx.fillText(`×10 · ${Math.round(t / 60)} min en mer`, V.w - 100, 50);
  if (Math.abs(twa) < 30) { ctx.fillStyle = 'rgba(196,22,28,.85)'; ctx.fillRect(V.w / 2 - 110, V.h - 46, 220, 32); ctx.fillStyle = '#fff'; ctx.font = '600 15px Barlow,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('Bout au vent : abats !', V.w / 2, V.h - 25); ctx.textAlign = 'left'; }
  else if (msg && tr - msgT < 2.5) { ctx.fillStyle = 'rgba(4,20,32,.75)'; ctx.fillRect(V.w / 2 - 130, V.h - 46, 260, 32); ctx.fillStyle = '#fff'; ctx.font = '600 15px Barlow,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(msg, V.w / 2, V.h - 25); ctx.textAlign = 'left'; }
  if (hit && tr - hit < 0.25) { ctx.fillStyle = 'rgba(196,22,28,.25)'; ctx.fillRect(0, 0, V.w, V.h); }
}
const say = m => { msg = m; msgT = performance.now() / 1000; };
function hud() { if (!B) return; const twa = norm(B.h - B.tw.d), c = (l, v, x = '') => `<div class="rg-c ${x}"><span>${l}</span><b>${v}</b></div>`;
  $('arH').innerHTML = c('Vitesse', B.v.toFixed(1) + ' nds') + c('Allure', `${allure(twa)} ${Math.abs(Math.round(twa))}°`, Math.abs(twa) < 30 ? 'warn' : '') + c('Voile', B.sail === 'spi' ? 'Spi' : 'Grand-voile + foc') +
    c('Cap suivant', B.gate < B.C.gates.length ? B.C.gates[B.gate].n : 'Arrivé') + c('Coque', '■'.repeat(Math.max(0, B.hp - B.hits)) + '□'.repeat(Math.min(B.hp, B.hits)), B.hits ? 'warn' : '') + (RV ? c('Rival', RV.done ? 'arrivé' : `bouée ${Math.min(RV.gate + 1, RV.C.gates.length)}`) : ''); }

/* ---------- Carte de l'archipel ---------- */
let MV = { k: 1, ox: 0, oy: 0 };
const mX = x => MV.ox + x * MV.k, mY = y => MV.oy + y * MV.k;
const ileCarte = i => Object.assign({ x: ILES[i].x, y: -ILES[i].y }, forme(rng(i * 31 + 5), 0, ILES[i].r));
function carte() {
  const w = mv.clientWidth, h = mv.clientHeight; if (!w) return; MV.k = Math.min(w, h) / 100; MV.ox = (w - 100 * MV.k) / 2; MV.oy = (h - 100 * MV.k) / 2;
  const t = performance.now() / 1000; eau(mtx, w, h, 0, 0, 0.7, null); mtx.fillStyle = 'rgba(0,25,45,.18)'; mtx.fillRect(0, 0, w, h);
  // routes
  for (const [a, b] of ROUTES) { const ok = S.vu.includes(a) || S.vu.includes(b), lv = niveauRoute(a, b), acc = lv <= S.bat;
    mtx.strokeStyle = ok ? (acc ? 'rgba(255,240,200,.85)' : 'rgba(255,255,255,.35)') : 'rgba(255,255,255,.15)'; mtx.lineWidth = (a === S.at || b === S.at) && acc ? 2.4 : 1.4; mtx.setLineDash([5, 5]);
    mtx.beginPath(); mtx.moveTo(mX(ILES[a].x), mY(ILES[a].y)); mtx.lineTo(mX(ILES[b].x), mY(ILES[b].y)); mtx.stroke(); mtx.setLineDash([]); }
  ILES.forEach((I, i) => { const o = ileCarte(i), Xf = x => mX(x), Yf = y => mY(-y), shown = S.vu.includes(i) || voisins(S.at).includes(i);
    mtx.save(); if (!shown) mtx.globalAlpha = 0.35;
    ileOn(mtx, o, Xf, Yf, MV.k, t); mtx.restore();
    const lock = I.lv > S.bat;
    mtx.fillStyle = '#fff'; mtx.font = `600 ${Math.max(12, MV.k * 3.2)}px Barlow,sans-serif`; mtx.textAlign = 'center'; mtx.shadowColor = 'rgba(0,0,0,.8)'; mtx.shadowBlur = 4;
    mtx.fillText(shown || S.vu.includes(i) ? I.n : '?', mX(I.x), mY(I.y) + I.r * MV.k + 14); if (lock) { mtx.font = `${Math.max(11, MV.k * 2.6)}px Barlow,sans-serif`; mtx.fillText(`🔒 ${BATEAUX[I.lv].n}`, mX(I.x), mY(I.y) + I.r * MV.k + 28); }
    mtx.shadowBlur = 0; mtx.textAlign = 'left';
    if (i === S.at) { mtx.strokeStyle = '#ffd65a'; mtx.lineWidth = 2.5; mtx.beginPath(); mtx.arc(mX(I.x), mY(I.y), I.r * MV.k + 8, 0, 7); mtx.stroke();
      mtx.fillStyle = '#ffd65a'; mtx.font = '700 13px Barlow,sans-serif'; mtx.textAlign = 'center'; mtx.fillText('⚓', mX(I.x), mY(I.y) - I.r * MV.k - 12); mtx.textAlign = 'left'; } });
  // rose des vents
  mtx.strokeStyle = 'rgba(255,255,255,.6)'; mtx.fillStyle = 'rgba(255,255,255,.8)'; mtx.lineWidth = 1; const rx = w - 30, ry = 34; mtx.beginPath(); mtx.arc(rx, ry, 16, 0, 7); mtx.stroke();
  mtx.beginPath(); mtx.moveTo(rx, ry - 20); mtx.lineTo(rx + 4, ry); mtx.lineTo(rx - 4, ry); mtx.fill(); mtx.font = '600 11px Barlow,sans-serif'; mtx.textAlign = 'center'; mtx.fillText('N', rx, ry - 23); mtx.textAlign = 'left';
}
function ileOn(g, o, Xf, Yf, k) { // rendu d'île simplifié pour la carte
  const T = textures(); g.lineJoin = 'round';
  for (const [d, c] of [[3.5, 'rgba(40,150,160,.18)'], [2.2, 'rgba(60,175,170,.22)'], [1, 'rgba(110,200,185,.3)']]) { chemin(g, o, Xf, Yf, k, d); g.fillStyle = c; g.fill(); }
  chemin(g, o, Xf, Yf, k, 0.35); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.2; g.stroke();
  chemin(g, o, Xf, Yf, k, 0); g.fillStyle = g.createPattern(T.sable, 'repeat'); g.fill();
  chemin(g, o, Xf, Yf, k, -o.R * 0.2); g.fillStyle = g.createPattern(T.terre, 'repeat'); g.fill();
  const gr = g.createRadialGradient(Xf(o.x - o.R * 0.35), Yf(o.y + o.R * 0.35), 0, Xf(o.x), Yf(o.y), o.R * k * 1.15);
  gr.addColorStop(0, 'rgba(255,250,220,.25)'); gr.addColorStop(0.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,20,10,.35)'); g.fillStyle = gr; g.fill(); }

/* ---------- Port : offres de fret et régates ---------- */
function genOffres() {
  const v = voisins(S.at), o = [];
  for (const d of v) { const c = Math.floor(Math.random() * CARGO.length); o.push({ ty: 'liv', to: d, c }); }
  const d = v[Math.floor(Math.random() * v.length)]; o.push({ ty: 'reg', to: d, nom: RIVAUX[Math.floor(Math.random() * RIVAUX.length)] });
  S.off = o; save();
}
const paie = (o, lv, from = S.at) => { const L = route(from, o.to)[2], f = 1 + 0.65 * lv; return o.ty === 'reg' ? Math.round(L / 1000 * 55 * f / 5) * 5 : Math.round(L / 1000 * 32 * CARGO[o.c][2] * f / 5) * 5; };
function port() {
  if (!S.off) genOffres();
  const I = ILES[S.at], bt = BATEAUX[S.bat];
  $('arSt').innerHTML = `<span>⚓ <b>${esc(I.n)}</b></span><span>⛵ ${bt.n}</span><span>🪙 <b>${S.or}</b> or</span><span>📦 ${S.liv} livraison${S.liv > 1 ? 's' : ''}</span><span>🏆 ${S.reg} régate${S.reg > 1 ? 's' : ''}</span>`;
  $('arOf').innerHTML = S.off.map((o, i) => { const lv = niveauRoute(S.at, o.to), ok = lv <= S.bat, D = ILES[o.to], L = route(S.at, o.to)[2], tr = tempsRef(S.at, o.to, Math.max(lv, S.bat));
    const rec = S.best[rkey(S.at, o.to)], p = paie(o, S.bat);
    const t = o.ty === 'liv' ? `<b>Livraison : ${CARGO[o.c][0]}</b> (${POIDS[CARGO[o.c][1]]}) vers ${esc(D.n)}` : `<b>Régate contre « ${esc(o.nom)} »</b> jusqu’à ${esc(D.n)}`;
    const d = o.ty === 'liv' ? `${or(p)}, +50 % si livré en moins de ${fmt(tr * 1.15)}.${CARGO[o.c][1] ? ` Cargaison ${POIDS[CARGO[o.c][1]]} : bateau ralenti de ${String(CARGO[o.c][1] * 3.5).replace('.', ',')} %.` : ''}` : `${or(p)} si tu arrives avant ton rival.`;
    return `<div class="ar-o"><div>${t}<div class="small">${(L / 1000).toFixed(1).replace('.', ',')} km · ${d}${rec ? ` Record : ${fmt(rec.t)}.` : ''}${S.vu.includes(o.to) ? '' : ' <b>Île inconnue.</b>'}</div></div>
<button class="p" data-o="${i}" ${ok ? '' : 'disabled'}>${ok ? 'Appareiller' : `Il faut un ${BATEAUX[lv].n.toLowerCase()}`}</button></div>`; }).join('');
  chantier(); carte();
}
function chantier() {
  const dmg = S.dmg || 0, rep = dmg * 15 * (S.bat + 1);
  let h = dmg ? `<div class="ar-o"><div><b>Réparer la coque</b><div class="small">${dmg} choc${dmg > 1 ? 's' : ''} à réparer.</div></div><button data-rep="1" ${S.or >= rep ? '' : 'disabled'}>${or(rep)}</button></div>` : '';
  h += BATEAUX.map((b, i) => i === 0 ? '' : `<div class="ar-o"><div><b>${b.n}</b> (${b.l})<div class="small">${b.d}</div></div>${i <= S.bat ? '<span class="small"><b>Acquis</b></span>' : `<button data-b="${i}" ${i === S.bat + 1 && S.or >= b.prix ? '' : 'disabled'}>${or(b.prix)}</button>`}</div>`).join('');
  h += Object.entries(UPG).map(([k, u]) => { const n = S.up[k]; return `<div class="ar-o"><div><b>${u.n}</b> ${'●'.repeat(n)}${'○'.repeat(3 - n)}<div class="small">${n < 3 ? u.d[n] : 'Au maximum.'}</div></div>${n < 3 ? `<button data-u="${k}" ${S.or >= u.p[n] ? '' : 'disabled'}>${or(u.p[n])}</button>` : ''}</div>`; }).join('');
  $('arYd').innerHTML = h;
}
$('arOf').onclick = e => { const b = e.target.closest('button[data-o]'); if (b && !b.disabled) partir(S.off[+b.dataset.o]); };
$('arYd').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.rep) { S.or -= (S.dmg || 0) * 15 * (S.bat + 1); S.dmg = 0; }
  else if (b.dataset.b) { const i = +b.dataset.b; S.or -= BATEAUX[i].prix; S.bat = i; S.dmg = 0; if (!S.ach.includes(i)) { S.ach.push(i); CB().gain(20, `${BATEAUX[i].n} acheté`); } }
  else if (b.dataset.u) { const k = b.dataset.u; S.or -= UPG[k].p[S.up[k]]; S.up[k]++; CB().gain(5, `${UPG[k].n} améliorées`); }
  save(); CB().check(); port(); };
mv.onclick = e => { const r = mv.getBoundingClientRect(), x = (e.clientX - r.left - MV.ox) / MV.k, y = (e.clientY - r.top - MV.oy) / MV.k;
  const i = ILES.findIndex(I => Math.hypot(I.x - x, I.y - y) < I.r + 4); if (i < 0) return;
  if (i === S.at) { $('arMs').textContent = `Tu es à ${ILES[i].n}.`; return; }
  const o = (S.off || []).findIndex(o => o.to === i);
  $('arMs').textContent = !route(S.at, i) ? `${ILES[i].n} : pas de route directe depuis ${ILES[S.at].n}.` : o >= 0 ? `${ILES[i].n} : voir les offres ci-dessous.` : '';
  const btn = $('arOf').querySelector(`button[data-o="${o}"]`); if (btn) btn.focus(); };

/* ---------- Traversée ---------- */
function partir(o) {
  offre = o; const C = parcours(S.at, o.to), cg = o.ty === 'liv' ? CARGO[o.c][1] : 0;
  B = navire(C, S.bat, S.up, cg, false); B.hits = Math.min(S.dmg || 0, B.hp - 1);
  B.onGate = n => { say(n >= C.gates.length ? 'Arrivée !' : `${C.gates[n - 1].n} passée`); };
  B.onHit = ob => { hit = performance.now() / 1000; say(ob.roc ? 'Choc sur un caillou !' : 'Échouage !'); if (navigator.vibrate) navigator.vibrate(120); };
  RV = null; if (o.ty === 'reg') { RV = navire(C, Math.max(S.bat, niveauRoute(S.at, o.to)), { voiles: S.bat, coque: 0, equip: S.bat }, 0, true); RV.k *= 0.93; RV.nom = o.nom; RV.x = Math.cos(C.brg * R) * 45; RV.y = -Math.sin(C.brg * R) * 45; }
  const rec = S.best[C.key]; ghost = rec && rec.g ? rec.g : null;
  run = true; last = 0; acc = 0; $('arHub').hidden = true; $('arEnd').hidden = true; $('arRace').hidden = false;
  $('arS').textContent = `${ILES[S.at].n} → ${ILES[o.to].n} : passe les bouées dans l’ordre (cercle jaune), évite les cailloux et cherche les risées (eau plus sombre).`;
  fit(); $('arRace').scrollIntoView({ block: 'start' }); if (!raf) raf = requestAnimationFrame(loop);
}
function loop(ts) {
  raf = 0; if (!run) return;
  acc += Math.min(0.1, (ts - (last || ts)) / 1000) * SIMX * fast; last = ts;
  while (acc >= DTS && !B.done) { if (auto) pilote(B); step(B); if (RV && !RV.done) { pilote(RV); step(RV); if (RV.done) RV.tFin = RV.t; } acc -= DTS; }
  draw(); hud();
  if (B.done) return fin();
  raf = requestAnimationFrame(loop);
}
function fin() {
  run = false; $('arRace').hidden = true; $('arEnd').hidden = false;
  const o = offre, C = B.C, tR = B.t / SIMX, from = S.at; let h = '', gain = 0, xp = 0;
  S.dmg = B.hits;
  if (B.fail) {
    h = B.fail === 'avarie' ? `<h3>Avarie : remorqué au port</h3><p>Trop de chocs : la coque prend l’eau. Le canot de la station de sauvetage te ramène à ${esc(ILES[from].n)}. Passe au chantier pour réparer.</p><p class="small">Au large, un caillou se repère sur la carte marine, à la couleur de l’eau et aux brisants. Une balise noire et rouge à deux boules noires signale un danger isolé : on passe au large.</p>`
      : `<h3>Trop long</h3><p>La nuit tombe avant ton arrivée : tu rentres à ${esc(ILES[from].n)}. Au près, ne vise pas la bouée en direct : tire des bords vers 45° du vent.</p>`;
  } else {
    S.at = o.to; if (!S.vu.includes(o.to)) S.vu.push(o.to);
    const prev = S.best[C.key], rec = !prev || tR < prev.t; if (rec) S.best[C.key] = { t: Math.round(tR * 10) / 10, g: B.trk };
    const p = paie(o, S.bat, from), ref = tempsRef(from, o.to, Math.max(niveauRoute(from, o.to), S.bat));
    if (o.ty === 'liv') { const bon = tR <= ref * 1.15; gain = p + (bon ? Math.round(p / 2) : 0); S.liv++; if (bon) S.bon++; xp = bon ? 10 : 5;
      h = `<h3>Cargaison livrée à ${esc(ILES[o.to].n)} en ${fmt(tR)}</h3><p>${CARGO[o.c][0]} : <b>+${or(gain)}</b>${bon ? ' (prime de rapidité comprise)' : ` (prime manquée : il fallait moins de ${fmt(ref * 1.15)})`}.</p>`;
    } else { const win = !RV.done || B.t < RV.tFin; if (win) { gain = p; S.reg++; xp = 10; }
      h = win ? `<h3>Victoire contre « ${esc(RV.nom)} » !</h3><p>Arrivé à ${esc(ILES[o.to].n)} en ${fmt(tR)}. <b>+${or(gain)}</b>.</p>` : `<h3>« ${esc(RV.nom)} » arrive le premier</h3><p>Écart : ${Math.round(B.t / SIMX - RV.tFin / SIMX)} s. Pas de prime cette fois. Astuce : reste dans les risées et vire quand la bouée passe dans l’axe de l’autre bord.</p>`; }
    h += `<p class="small">${B.tacks} virement${B.tacks > 1 ? 's' : ''} ou empannage${B.tacks > 1 ? 's' : ''} · ${B.hits ? `${B.hits} choc${B.hits > 1 ? 's' : ''} (réparation au chantier)` : 'aucun choc'}${rec ? ' · nouveau record de traversée' : ` · record : ${fmt(prev.t)}`}.</p>`;
    if (o.to === 6) h += '<p><b>Tu as atteint Cap Lointain, au bout de l’archipel. Bon vent, armateur !</b></p>';
    S.or += gain; S.off = null;
  }
  save(); if (xp && !auto) CB().gain(xp, o.ty === 'liv' ? 'livraison' : 'régate gagnée'); CB().check();
  $('arR').innerHTML = h; B = null; RV = null; ghost = null;
}
$('arBack').onclick = () => { $('arEnd').hidden = true; $('arHub').hidden = false; port(); };
$('arStop').onclick = () => { if (!B) return; B.done = true; B.fail = 'temps'; run = false; fin(); $('arR').innerHTML = '<h3>Demi-tour</h3><p>Tu rentres au port. Aucune cargaison livrée.</p>'; };
$('arReset').onclick = () => { if ($('arReset').dataset.arm !== '1') { $('arReset').dataset.arm = '1'; $('arReset').textContent = 'Confirmer : tout recommencer'; setTimeout(() => { $('arReset').dataset.arm = ''; $('arReset').textContent = 'Recommencer la partie'; }, 4000); return; }
  Object.assign(S, blank()); save(); $('arReset').dataset.arm = ''; $('arReset').textContent = 'Recommencer la partie'; port(); };
function ctl(id, on) { const el = $(id); el.onpointerdown = e => { e.preventDefault(); if (B && run) { B.turn = on; B.tack = null; } }; el.onpointerup = el.onpointerleave = el.onpointercancel = () => { if (B) B.turn = 0; }; }
ctl('arL', -1); ctl('arRt', 1); $('arT').onclick = () => B && run && virer(B);
// Au doigt sur le plan d'eau : tiers gauche = bâbord, tiers droit = tribord, milieu = virer
// Zoom : boutons + et −, pincement à deux doigts, molette
const PT = new Map(); let pin = null;
const ecart = () => { const [a, b] = [...PT.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
cv.onpointerdown = e => { e.preventDefault(); PT.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (PT.size === 2) { pin = { d: ecart(), z: V.z }; if (B) { B.turn = 0; if (B.tack && B.tack.tap) B.tack = null; } return; }
  if (!B || !run || pin) return; const r = cv.getBoundingClientRect(), f = (e.clientX - r.left) / r.width; if (f < 1 / 3) B.turn = -1; else if (f > 2 / 3) B.turn = 1; else { virer(B); if (B.tack) B.tack.tap = 1; } };
cv.onpointermove = e => { if (!PT.has(e.pointerId)) return; PT.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pin && PT.size === 2) zoom(pin.z * ecart() / pin.d); };
cv.onpointerup = cv.onpointerleave = cv.onpointercancel = e => { PT.delete(e.pointerId); if (PT.size < 2 && pin && !PT.size) pin = null; if (B) B.turn = 0; };
cv.addEventListener('wheel', e => { if (!B) return; e.preventDefault(); zoom(V.z * (e.deltaY > 0 ? 0.9 : 1.1)); }, { passive: false });
$('arZi').onclick = () => zoom(V.z * 1.25); $('arZo').onclick = () => zoom(V.z / 1.25);
addEventListener('keydown', e => { if (!B || !run || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key;
  if (k === 'ArrowLeft' || k === 'ArrowRight') { B.turn = k === 'ArrowLeft' ? -1 : 1; B.tack = null; e.preventDefault(); } else if (k === ' ') { virer(B); e.preventDefault(); } });
addEventListener('keyup', e => { if (B && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) B.turn = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden && run) { run = false; $('arP').textContent = 'Reprendre'; } });
$('arP').onclick = () => { if (!B) return; run = !run; $('arP').textContent = run ? 'Pause' : 'Reprendre'; if (run) { last = 0; raf = raf || requestAnimationFrame(loop); } };
new ResizeObserver(fit).observe($('armateur').querySelector('.in'));
V.z = S.zoom || 1; port(); fit();
window.Armateur = { parcours, navire, step, pilote, virer, rivalRun, tempsRef, vent, ILES, ROUTES, BATEAUX, SIMX, S,
  debug: { set auto(v) { auto = v; }, set fast(v) { fast = v; }, get B() { return B; }, port, draw } };
document.addEventListener('cb-view-leave',e=>{if(e.detail.id==='armateur'){if(run){run=false;if(B)B.turn=0;$("arP").textContent="Reprendre";}if(raf){cancelAnimationFrame(raf);raf=0;}}});
document.addEventListener('cb-view-enter',e=>{if(e.detail.id==='armateur')requestAnimationFrame(fit);});
})();
