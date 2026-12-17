// Choque&Borde — mini-simulateur de régate (jeu original) : plan d'eau 2D, vent qui tourne et risées,
// polaires simples, virements et empannages, parcours bouées, chrono, fantôme et défi entre amis par lien.
(() => {
const R = Math.PI / 180, KN = 0.5144, DT = 0.1, LIM = 1800;
// Vitesse du temps : facteur par rapport au temps réel. Le chrono compte le temps de course simulé,
// donc les temps restent comparables quelle que soit la vitesse choisie (défis par lien compris).
const VITS = [1, 5, 10, 20], VIT0 = 10, TURN_REEL = 100; // ° par seconde réelle à la barre
const norm = a => ((a % 360) + 540) % 360 - 180; // angle dans [-180, 180[

/* ---------- Polaires (bateau de 9 m imaginaire, vitesses en nœuds pour 12 nœuds de vent) ---------- */
const FOC = [[0, 0], [25, 0], [35, 3], [42, 5.4], [50, 6.2], [60, 6.6], [75, 7], [90, 7.2], [105, 7.1], [120, 6.7], [135, 6], [150, 5.2], [165, 4.6], [180, 4.3]];
const SPI = [[0, 0], [60, 0], [80, 4], [95, 6.4], [110, 7.8], [125, 8.3], [140, 8.1], [155, 7.4], [170, 6.6], [180, 6.2]];
const SAILS = { foc: FOC, spi: SPI }, SNAME = { foc: 'Foc', spi: 'Spi' };
function bsp(twa, tws, sail = 'foc') {
  const a = Math.min(180, Math.abs(twa)), T = SAILS[sail];
  let i = 1; while (i < T.length - 1 && T[i][0] < a) i++;
  const [a0, v0] = T[i - 1], [a1, v1] = T[i], v = v0 + (v1 - v0) * (a - a0) / (a1 - a0 || 1);
  return Math.max(0, v) * Math.min(1.3, Math.pow(Math.max(tws, 0) / 12, 0.55));
}
const bestSail = (twa, tws) => (bsp(twa, tws, 'spi') > bsp(twa, tws, 'foc') ? 'spi' : 'foc');
function best(tws, up) { // angle et VMG optimaux au près (up) ou au portant, toutes voiles
  let b = { twa: 0, vmg: 0, sail: 'foc', v: 0 };
  for (let a = up ? 30 : 90; a <= (up ? 90 : 180); a += 0.5) for (const s of ['foc', 'spi']) {
    const v = bsp(a, tws, s), g = Math.abs(v * Math.cos(a * R));
    if (g > b.vmg) b = { twa: a, vmg: g, sail: s, v };
  }
  return b;
}
window.Polaire = { bsp, best, bestSail, FOC, SPI, SNAME };

/* ---------- Météo et parcours, tirés d'une graine : même graine = même course ---------- */
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const MARKS = [{ x: 0, y: 650, n: 'Bouée au vent' }, { x: 0, y: -80, n: 'Bouée sous le vent' }], LINE = 80, RZ = 30;
function course(seed) {
  const r = rng(seed), u = (a, b) => a + (b - a) * r();
  const W = { tws: u(10, 14), d0: u(-4, 4), a1: u(4, 9), p1: u(150, 300), f1: u(0, 6.3), a2: u(2, 4), p2: u(60, 120), f2: u(0, 6.3), gx: u(-5, 5), puffs: [] };
  for (let i = 0; i < 7; i++) W.puffs.push({ x: u(-450, 450), y: u(-300, 1000), r: u(80, 170), a: u(-3, 4) });
  return W;
}
function wind(W, t, x, y) {
  const d = W.d0 + W.a1 * Math.sin(2 * Math.PI * t / W.p1 + W.f1) + W.a2 * Math.sin(2 * Math.PI * t / W.p2 + W.f2) + W.gx * x / 500;
  let s = W.tws;
  for (const p of W.puffs) { const py = ((p.y - 2.5 * t + 300) % 1300 + 1300) % 1300 - 300, dx = x - p.x, dy = y - py; s += p.a * Math.exp(-(dx * dx + dy * dy) / (p.r * p.r)); }
  return { d, s: Math.max(4, s) };
}

/* ---------- Simulation à pas fixe ---------- */
function boat(W) { return { W, t: 0, x: 0, y: 0, h: 45, v: 0, sail: 'foc', reg: 'cap', lock: 45, turn: 0, tr: 20, tack: null, swap: 0, leg: 0, done: false, dnf: false, tacks: 0, gybes: 0, dist: 0, trk: [[0, 0]], tw: wind(W, 0, 0, 0) }; }
function step(b) {
  if (b.done) return;
  const w = wind(b.W, b.t, b.x, b.y); b.tw = w;
  let twa = norm(b.h - w.d);
  if (b.tack) { // virement ou empannage automatique : on tourne vers l'amure opposée par le bon côté
    const dir = b.tack.dir; b.h = (b.h + dir * 20 * DT + 360) % 360; twa = norm(b.h - w.d);
    if (Math.abs(norm(twa - b.tack.to)) < 20 * DT) { b.h = (w.d + b.tack.to + 360) % 360; b.lock = b.tack.to; b.tack = null; twa = norm(b.h - w.d); }
  } else if (b.turn) { b.h = (b.h + b.turn * b.tr * DT + 360) % 360; twa = norm(b.h - w.d); b.lock = twa; }
  else if (b.reg === 'twa') { b.h = (w.d + b.lock + 360) % 360; twa = b.lock; }
  const prev = b.ptwa ?? twa;
  if (Math.sign(prev) !== Math.sign(twa) && prev !== 0 && twa !== 0) { // changement d'amure
    if (Math.abs(prev) < 90) { b.tacks++; b.v *= 0.8; } else { b.gybes++; b.v *= 0.9; }
  }
  b.ptwa = twa;
  if (b.swap > 0) b.swap -= DT;
  const target = bsp(twa, w.s, b.sail) * (b.swap > 0 ? 0.7 : 1);
  b.v += (target - b.v) * (1 - Math.exp(-DT / (target > b.v ? 4 : 3)));
  const m = b.v * KN * DT, py = b.y;
  b.x += m * Math.sin(b.h * R); b.y += m * Math.cos(b.h * R); b.dist += m; b.t += DT;
  b.x = Math.max(-700, Math.min(700, b.x)); b.y = Math.max(-500, Math.min(1100, b.y));
  if (Math.round(b.t / DT) % 10 === 0) b.trk.push([b.x, b.y]);
  const mk = MARKS[b.leg];
  if (mk && Math.hypot(b.x - mk.x, b.y - mk.y) < RZ) { b.leg++; b.onMark && b.onMark(b.leg); }
  if (b.leg === 2 && py < 0 && b.y >= 0 && Math.abs(b.x) <= LINE) { b.done = true; b.trk.push([b.x, b.y]); }
  if (b.t > LIM) { b.done = true; b.dnf = true; }
}
const sw = (b, sail) => { if (b.sail !== sail) { b.sail = sail; b.swap = 8; } };
function tack(b) { if (b.tack) return; const twa = norm(b.h - b.tw.d); if (Math.abs(twa) < 1) return; b.tack = { to: -twa, dir: (Math.abs(twa) < 90 ? -1 : 1) * Math.sign(twa) }; b.turn = 0; }

/* ---------- Bot : routage simple (laylines, meilleure voile) ---------- */
function bot(b) {
  const tgt = b.leg < 2 ? MARKS[b.leg] : { x: 0, y: 12 }, w = b.tw;
  const brg = Math.atan2(tgt.x - b.x, tgt.y - b.y) / R, twa = norm(b.h - w.d), dTwa = norm(brg - w.d), s = Math.sign(twa) || 1;
  const up = best(w.s, true).twa, dn = best(w.s, false).twa;
  let want = dTwa;
  if (Math.abs(dTwa) < up) want = Math.sign(dTwa) === -s && Math.abs(dTwa) >= up - 2 ? -s * up : s * up;
  else if (Math.abs(dTwa) > dn) want = Math.sign(dTwa) === -s && Math.abs(dTwa) <= dn + 2 ? -s * dn : s * dn;
  if (want !== dTwa && Math.abs(b.x - tgt.x) > 250 && Math.sign(Math.sin((w.d + want) * R)) === Math.sign(b.x - tgt.x)) want = -want;
  sw(b, bestSail(want, w.s));
  if (Math.sign(want) !== s && Math.abs(want) > 3 && Math.abs(twa) > 3) { if (!b.tack) tack(b); }
  else if (!b.tack) { b.reg = 'twa'; b.lock = want; }
}
function botRun(seed) { const b = boat(course(seed)); while (!b.done) { bot(b); step(b); } return b; }

/* ---------- Fantôme : trace échantillonnée à la seconde, codée en deltas (0,5 m) ---------- */
const AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function enc(trk) { let s = '', cx = 0, cy = 0;
  for (const [x, y] of trk) { const dx = Math.max(-32, Math.min(31, Math.round((x - cx) * 2))), dy = Math.max(-32, Math.min(31, Math.round((y - cy) * 2)));
    cx += dx / 2; cy += dy / 2; s += AL[dx + 32] + AL[dy + 32]; } return s; }
function dec(s) { const o = []; let cx = 0, cy = 0;
  for (let i = 0; i + 1 < s.length; i += 2) { const a = AL.indexOf(s[i]), c = AL.indexOf(s[i + 1]); if (a < 0 || c < 0) return null; cx += (a - 32) / 2; cy += (c - 32) / 2; o.push([cx, cy]); } return o; }
const fmt = t => `${Math.floor(t / 60)} min ${String(Math.floor(t % 60)).padStart(2, '0')} s`;
const today = () => { const d = new Date(); return +`${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; };
const seedName = s => (String(s).length === 8 ? `Course du ${String(s).slice(6)}/${String(s).slice(4, 6)}/${String(s).slice(0, 4)}` : `Course libre n° ${s}`);

/* ---------- Interface ---------- */
const $ = id => document.getElementById(id);
if (!$('regate')) { window.Regate = { bsp, best, course, wind, boat, step, bot, botRun, enc, dec }; return; }
const KEY = 'voile-regate';
const blank = () => ({ nom: '', best: {}, hist: [], riv: {}, vit: VIT0 });
const S = (() => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return blank(); } })();
const save = () => { try { window.CBStorage.writeRaw(KEY, JSON.stringify(S)); } catch (e) {} };
const CB = () => window.CB || { gain() {}, check() {} };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cv = $('rgC'), ctx = cv.getContext('2d');
let seed = today(), B = null, ghost = null, ghostName = '', run = false, last = 0, acc = 0, aids = true, fast = 1, auto = false, raf = 0;

// Défi reçu par lien : ?r=graine&n=nom&t=temps(dixièmes)&g=trace
(() => { const q = new URLSearchParams(location.search), r = +q.get('r');
  if (!r) return; const g = dec(q.get('g') || ''), n = (q.get('n') || 'Un ami').slice(0, 24), t = +q.get('t'); const x = VITS.includes(+q.get('x')) ? ` (joué en temps ×${+q.get('x')})` : '';
  seed = r;
  if (g && g.length > 5 && t > 0) { const L = S.riv[r] = (S.riv[r] || []).filter(x => x.n !== n); L.push({ n, t: t / 10, g: q.get('g') }); save(); ghost = g; ghostName = n;
    $('rgDefi').innerHTML = `<b>Défi reçu :</b> ${esc(n)} a bouclé la ${esc(seedName(r).toLowerCase())} en ${fmt(t / 10)}${x}. Son fantôme navigue avec toi. Le chrono compte le temps de course : choisis la vitesse que tu veux, les temps restent comparables.`; $('rgDefi').hidden = false; }
  history.replaceState(null, '', location.pathname + '#regate');
  setTimeout(() => $('regate').scrollIntoView(), 300);
})();

function fit() { const w = cv.parentElement.clientWidth, h = Math.round(w * (w < 600 ? 1.25 : 0.72)), d = window.devicePixelRatio || 1;
  cv.style.height = h + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0); draw(); }
function view() { const w = cv.clientWidth, h = cv.clientHeight, x0 = -460, x1 = 460, y0 = -230, y1 = 780, k = Math.min(w / (x1 - x0), h / (y1 - y0));
  return { k, X: x => w / 2 + x * k, Y: y => h / 2 - (y - (y0 + y1) / 2) * k, w, h }; }
function arrow(x, y, d, len, col) { const a = (d + 180) * R; ctx.strokeStyle = col; ctx.beginPath();
  const ex = x + Math.sin(a) * len, ey = y - Math.cos(a) * len; ctx.moveTo(x, y); ctx.lineTo(ex, ey);
  ctx.lineTo(ex - Math.sin(a - 0.5) * 5, ey + Math.cos(a - 0.5) * 5); ctx.moveTo(ex, ey); ctx.lineTo(ex - Math.sin(a + 0.5) * 5, ey + Math.cos(a + 0.5) * 5); ctx.stroke(); }
function hull(x, y, h, col, al, sail, twa) { ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(h * R);
  ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -11); ctx.quadraticCurveTo(6, -2, 4, 9); ctx.lineTo(-4, 9); ctx.quadraticCurveTo(-6, -2, 0, -11); ctx.fill(); ctx.stroke();
  if (twa != null) { ctx.strokeStyle = sail === 'spi' ? '#ffb000' : '#fff'; ctx.lineWidth = sail === 'spi' ? 4 : 2.5; ctx.beginPath(); ctx.moveTo(0, -3);
    const s = Math.sign(twa) || 1, a = Math.min(85, Math.max(8, Math.abs(twa) / 2)) * R; ctx.lineTo(Math.sin(a) * 11 * s, -3 + Math.cos(a) * 11); ctx.stroke(); }
  ctx.restore(); }
function draw() {
  if (!cv.clientWidth) return;
  const V = view(), W = B ? B.W : course(seed), t = B ? B.t : 0, dark = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark';
  ctx.fillStyle = dark ? '#0a2a40' : '#2f86b8'; ctx.fillRect(0, 0, V.w, V.h);
  // Champ de vent : plus le bleu est sombre, plus il y a de vent (risées)
  for (const p of W.puffs) { const py = ((p.y - 2.5 * t + 300) % 1300 + 1300) % 1300 - 300, x = V.X(p.x), y = V.Y(py), r = p.r * 1.6 * V.k;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r), c = p.a > 0 ? `rgba(0,25,70,${Math.min(0.5, p.a * 0.12)})` : `rgba(255,255,255,${Math.min(0.35, -p.a * 0.1)})`;
    g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  if (aids) { ctx.lineWidth = 1.2; for (let gx = -400; gx <= 400; gx += (V.w < 600 ? 160 : 100)) for (let gy = -160; gy <= 760; gy += (V.w < 600 ? 150 : 115)) { const w = wind(W, t, gx, gy); arrow(V.X(gx), V.Y(gy), w.d, 8 + w.s, 'rgba(255,255,255,.55)'); } }
  // Ligne de départ / arrivée
  ctx.setLineDash([6, 5]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(V.X(-LINE), V.Y(0)); ctx.lineTo(V.X(LINE), V.Y(0)); ctx.stroke(); ctx.setLineDash([]);
  for (const s of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(V.X(s * LINE), V.Y(0), 4, 0, 7); ctx.fill(); }
  // Laylines de la bouée visée (aide)
  const leg = B ? B.leg : 0, w0 = wind(W, t, 0, 300);
  if (aids && leg < 2) { const m = MARKS[leg], up = leg === 0, a = best(w0.s, up).twa; ctx.strokeStyle = 'rgba(255,230,120,.75)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 4]);
    for (const s of [-1, 1]) { const hd = (w0.d + 180 + s * (up ? a : a - 180)) * R; ctx.beginPath(); ctx.moveTo(V.X(m.x), V.Y(m.y)); ctx.lineTo(V.X(m.x + Math.sin(hd) * (up ? 900 : -900)), V.Y(m.y + Math.cos(hd) * (up ? 900 : -900))); ctx.stroke(); }
    ctx.setLineDash([]); }
  MARKS.forEach((m, i) => { ctx.fillStyle = i < leg ? '#9ff0c4' : '#ff7a00'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(V.X(m.x), V.Y(m.y), 7, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '600 12px Barlow,sans-serif'; ctx.fillText(String(i + 1), V.X(m.x) + 10, V.Y(m.y) + 4); });
  // Fantôme
  if (ghost) { const k = Math.min(ghost.length - 1, Math.floor(t)), p = ghost[k], q = ghost[Math.min(ghost.length - 1, k + 1)], f = Math.min(1, t - k);
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ghost.slice(0, k + 1).forEach(([x, y], i) => i ? ctx.lineTo(V.X(x), V.Y(y)) : ctx.moveTo(V.X(x), V.Y(y))); ctx.stroke();
    const gx = p[0] + (q[0] - p[0]) * f, gy = p[1] + (q[1] - p[1]) * f, gh = Math.atan2(q[0] - p[0], q[1] - p[1]) / R;
    hull(V.X(gx), V.Y(gy), gh, '#c9d6df', 0.6); ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '12px Barlow,sans-serif'; ctx.fillText(ghostName, V.X(gx) + 12, V.Y(gy) - 8); }
  if (B) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); B.trk.forEach(([x, y], i) => i ? ctx.lineTo(V.X(x), V.Y(y)) : ctx.moveTo(V.X(x), V.Y(y))); ctx.lineTo(V.X(B.x), V.Y(B.y)); ctx.stroke();
    hull(V.X(B.x), V.Y(B.y), B.h, '#d7263d', 1, B.sail, norm(B.h - B.tw.d)); }
  else hull(V.X(0), V.Y(0), 45, '#d7263d', 1, 'foc', 45 - W.d0);
  // Rose du vent
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(8, 8, 104, 46); ctx.lineWidth = 2; arrow(36, 31, (B ? B.tw : wind(W, t, 0, 0)).d, 18, '#fff');
  ctx.fillStyle = '#fff'; ctx.font = '600 13px Barlow,sans-serif'; const ww = B ? B.tw : wind(W, 0, 0, 0); ctx.fillText(`${Math.round(ww.s)} nds`, 58, 27); ctx.fillText(`${String(Math.round((ww.d + 360) % 360)).padStart(3, '0')}°`, 58, 44);
}
if (!VITS.includes(S.vit)) S.vit = VIT0;
const turnRate = () => Math.min(20, TURN_REEL / S.vit);
function setVit(v) { S.vit = VITS.includes(v) ? v : VIT0; save(); if (B) B.tr = turnRate();
  document.querySelectorAll('#rgV button').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.v === S.vit)));
  const k = $('rgVc'); if (k) k.textContent = `Temps ×${S.vit}`; }
function hud() { if (!B) { $('rgH').innerHTML = ''; return; }
  const twa = norm(B.h - B.tw.d), tg = bsp(twa, B.tw.s, B.sail), vmg = B.v * Math.cos(twa * R), pc = tg > 0.1 ? Math.round(B.v / tg * 100) : 0, ok = bestSail(twa, B.tw.s) === B.sail;
  const c = (l, v, x = '') => `<div class="rg-c ${x}"><span>${l}</span><b>${v}</b></div>`;
  $('rgH').innerHTML = c('Chrono', fmt(B.t)) + c('Vitesse', B.v.toFixed(1) + ' nds') + c('Angle au vent', `${Math.abs(Math.round(twa))}° ${twa < 0 ? 'tribord' : 'bâbord'} amure`, Math.abs(twa) < 32 ? 'warn' : '') +
    c('VMG', `${vmg.toFixed(1)} nds`) + c('Vent', `${B.tw.s.toFixed(0)} nds`) + c('Voile', SNAME[B.sail] + (B.swap > 0 ? ' (envoi…)' : ok ? '' : ' ⚠'), ok ? '' : 'warn') +
    c('Polaire', pc + ' %') + c('Cap suivant', B.leg < 2 ? `${B.leg + 1}. ${MARKS[B.leg].n}` : 'Arrivée');
  $('rgReg').textContent = B.reg === 'twa' ? 'Régulateur : angle au vent' : 'Régulateur : cap';
  $('rgSail').textContent = B.sail === 'spi' ? 'Affaler le spi' : 'Envoyer le spi'; }
function loop(ts) {
  raf = 0; if (!run) return;
  acc += Math.min(0.25, (ts - (last || ts)) / 1000) * S.vit * fast; last = ts;
  while (acc >= DT && !B.done) { if (auto) bot(B); step(B); acc -= DT; }
  draw(); hud();
  if (B.done) return finish();
  raf = requestAnimationFrame(loop);
}
function start() {
  B = boat(course(seed)); B.tr = turnRate(); B.onMark = l => { $('rgS').textContent = l === 1 ? 'Bouée au vent passée : cap sur la bouée sous le vent.' : 'Bouée sous le vent passée : remonte franchir la ligne d’arrivée.'; };
  if (!ghost) { const g = $('rgG').value; if (g === 'bot') { ghost = botRun(seed).trk; ghostName = 'Bot du club'; }
    else if (g === 'moi' && S.best[seed]?.g) { ghost = dec(S.best[seed].g); ghostName = 'Mon record'; }
    else if (g.startsWith('r:')) { const r = (S.riv[seed] || [])[+g.slice(2)]; if (r) { ghost = dec(r.g); ghostName = r.n; } } }
  run = true; last = 0; acc = 0; $('rgPre').hidden = true; $('rgEnd').hidden = true; $('rgCtl').hidden = false; $('rgStop').hidden = false;
  $('rgS').textContent = 'Partez ! Remonte au vent vers la bouée 1 (orange), laisse-la où tu veux, puis descends à la bouée 2 et franchis la ligne.';
  if (!raf) raf = requestAnimationFrame(loop); cv.focus({ preventScroll: true });
}
function finish() {
  run = false; $('rgCtl').hidden = true; $('rgStop').hidden = true; $('rgEnd').hidden = false;
  if (B.dnf) { $('rgR').innerHTML = `<h3>Abandon</h3><p>Temps limite de 30 minutes dépassé. Astuce : au près, vise l’angle où la VMG est la meilleure (environ 44°), pas le cap direct.</p>`; $('rgShare').hidden = true; return; }
  const t = Math.round(B.t * 10) / 10, g = enc(B.trk), prev = S.best[seed], rec = !prev || t < prev.t;
  if (rec) S.best[seed] = { t, g }; S.hist.unshift({ s: seed, t, d: Date.now(), v: B.tacks, e: B.gybes }); S.hist = S.hist.slice(0, 20); save();
  const vmg = (MARKS[0].y * 2 + 160) / B.t / KN, rv = (S.riv[seed] || []).map(r => ({ n: r.n, t: r.t })), me = { n: S.nom ? S.nom + ' (moi)' : 'Moi', t: S.best[seed].t, me: 1 }, bt = botRun(seed);
  const board = [me, ...rv, { n: 'Bot du club', t: Math.round(bt.t * 10) / 10 }].sort((a, b) => a.t - b.t);
  $('rgR').innerHTML = `<h3>Arrivée en ${fmt(t)}${rec && prev ? ' · nouveau record !' : ''}</h3>
<p>${esc(seedName(seed))} · temps ×${S.vit} · ${B.tacks} virement${B.tacks > 1 ? 's' : ''}, ${B.gybes} empannage${B.gybes > 1 ? 's' : ''}, ${Math.round(B.dist)} m parcourus (parcours direct : ${MARKS[0].y * 2 + 160} m), VMG moyenne ${vmg.toFixed(1)} nds.</p>
<table class="rg-t"><tr><th>#</th><th>Skipper</th><th>Temps</th></tr>${board.map((r, i) => `<tr${r.me ? ' class="me"' : ''}><td>${i + 1}</td><td>${esc(r.n)}</td><td>${fmt(r.t)}</td></tr>`).join('')}</table>`;
  $('rgShare').hidden = false; $('rgLink').value = link();
  CB().gain(rec ? 20 : 10, 'régate terminée'); if (t < Math.round(bt.t * 10) / 10 && !auto) { S.bot = 1; save(); CB().gain(10, 'Bot du club battu'); } CB().check(); pre();
}
function link() { const b = S.best[seed]; return `${location.origin}${location.pathname}?r=${seed}&n=${encodeURIComponent(S.nom || 'Un ami')}&t=${Math.round(b.t * 10)}&x=${S.vit}&g=${b.g}#regate`; }
function pre() {
  $('rgNom').value = S.nom; $('rgCo').textContent = seedName(seed);
  const rv = S.riv[seed] || [], cur = ghost ? '' : $('rgG').value;
  $('rgG').innerHTML = `<option value="bot">Bot du club</option>${S.best[seed]?.g ? '<option value="moi">Mon record</option>' : ''}${rv.map((r, i) => `<option value="r:${i}">${esc(r.n)} (${fmt(r.t)})</option>`).join('')}<option value="">Aucun</option>`;
  if (cur && [...$('rgG').options].some(o => o.value === cur)) $('rgG').value = cur;
  const b = S.best[seed]; $('rgB').textContent = b ? `Ton record sur cette course : ${fmt(b.t)}.` : 'Pas encore de temps sur cette course.';
  const h = S.hist.slice(0, 5); $('rgHist').innerHTML = h.length ? '<h3>Mes dernières régates</h3><ul class="pf-r">' + h.map(x => `<li>${esc(seedName(x.s))} : ${fmt(x.t)}</li>`).join('') + '</ul>' : '';
}
function ctl(id, on) { const el = $(id); el.onpointerdown = e => { e.preventDefault(); if (B && run) { B.turn = on; B.tack = null; B.reg = 'cap'; } }; el.onpointerup = el.onpointerleave = el.onpointercancel = () => { if (B) B.turn = 0; }; }
ctl('rgL', -1); ctl('rgRt', 1);
$('rgT').onclick = () => B && run && tack(B);
$('rgReg').onclick = () => { if (B) { B.reg = B.reg === 'cap' ? 'twa' : 'cap'; B.lock = norm(B.h - B.tw.d); hud(); } };
$('rgSail').onclick = () => B && sw(B, B.sail === 'spi' ? 'foc' : 'spi');
$('rgP').onclick = () => { if (!B || B.done) return; run = !run; $('rgP').textContent = run ? 'Pause' : 'Reprendre'; if (run) { last = 0; raf = raf || requestAnimationFrame(loop); } };
$('rgStop').onclick = () => { run = false; B = null; ghost = null; $('rgCtl').hidden = true; $('rgStop').hidden = true; $('rgPre').hidden = false; $('rgS').textContent = ''; pre(); draw(); hud(); };
$('rgAid').onchange = e => { aids = e.target.checked; draw(); };
$('rgGo').onclick = start;
$('rgV').onclick = e => { const v = +e.target.dataset.v; if (v) setVit(v); };
$('rgVc').onclick = () => setVit(VITS[(VITS.indexOf(S.vit) + 1) % VITS.length]);
$('rgDay').onclick = () => { seed = today(); ghost = null; $('rgDefi').hidden = true; pre(); draw(); };
$('rgNew').onclick = () => { seed = 100000 + Math.floor(Math.random() * 900000); ghost = null; $('rgDefi').hidden = true; pre(); draw(); };
$('rgNom').onchange = e => { S.nom = e.target.value.trim().slice(0, 24); save(); };
$('rgAgain').onclick = () => { ghost = null; $('rgEnd').hidden = true; $('rgPre').hidden = false; B = null; pre(); draw(); hud(); };
$('rgShareB').onclick = async () => { const u = link(), txt = `${S.nom || 'Un ami'} te défie sur Choque&Borde : ${seedName(seed)} en ${fmt(S.best[seed].t)}. À toi !`;
  if (navigator.share) { try { await navigator.share({ title: 'Défi régate', text: txt, url: u }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(u); $('rgCp').textContent = 'Lien copié : envoie-le à tes amis.'; } catch (e) { $('rgLink').select(); $('rgCp').textContent = 'Copie le lien ci-dessus.'; } };
addEventListener('keydown', e => { if (!B || !run || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  const k = e.key; if (k === 'ArrowLeft' || k === 'ArrowRight') { B.turn = k === 'ArrowLeft' ? -1 : 1; B.tack = null; B.reg = 'cap'; e.preventDefault(); }
  else if (k === ' ') { tack(B); e.preventDefault(); } else if (k === 's' || k === 'S') sw(B, B.sail === 'spi' ? 'foc' : 'spi'); else if (k === 'r' || k === 'R') $('rgReg').click(); });
addEventListener('keyup', e => { if (B && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) B.turn = 0; });
document.addEventListener('visibilitychange', () => { if (document.hidden && run) $('rgP').click(); });
new ResizeObserver(fit).observe(cv.parentElement);
setVit(S.vit); pre(); fit();
window.Regate = { bsp, best, course, wind, boat, step, bot, botRun, enc, dec, VITS, debug: { set auto(v) { auto = v; }, set fast(v) { fast = v; }, get B() { return B; }, get vit() { return S.vit; }, link } };
document.addEventListener('cb-view-leave',e=>{if(e.detail.id==='regate'){if(run){run=false;if(B)B.turn=0;$("rgP").textContent="Reprendre";}if(raf){cancelAnimationFrame(raf);raf=0;}}});
document.addEventListener('cb-view-enter',e=>{if(e.detail.id==='regate')requestAnimationFrame(fit);});
})();
