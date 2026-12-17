// Choque&Borde — module Permis : fiches, entraînement par thème, examen blanc, calculs hauturiers, ressources.
(() => {
const P = window.PERMIS; if (!P || !document.getElementById('permis')) return;
const $ = id => document.getElementById(id);
const KEY = 'voile-permis';
const blank = () => ({ lt: {}, th: {}, ex: [], ca: { ok: 0, n: 0 }, f: {} });
const S = (() => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return blank(); } })();
const save = () => { try { window.CBStorage.writeRaw(KEY, JSON.stringify(S)); } catch (e) {} };
const CB = () => window.CB || { gain() {}, check() {} };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hid = s => { let h = 0; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h.toString(36); };
const Q = P.QS.map(q => ({ th: q[0], q: q[1], o: q[2], a: q[3], e: q[4], il: q[5], id: hid(q[1]) }));
const TH = Object.fromEntries(P.FICHES.map(f => [f.id, f]));
const isCot = q => TH[q.th]?.niv === 'c';

/* ---------- Illustrations : marques de balisage et feux de navires ---------- */
let uid = 0;
function mark(c) {
  const Y = '#f5c400', K = '#1c1c1c', R = '#d7263d', G = '#13955a', W = '#ffffff', U = '#1f5fbf';
  const D = { CN: [[K, Y], 'uu', K, 'Cardinale Nord'], CS: [[Y, K], 'dd', K, 'Cardinale Sud'], CE: [[K, Y, K], 'ud', K, 'Cardinale Est'], CW: [[Y, K, Y], 'du', K, 'Cardinale Ouest'],
    BA: [[R], 'c', R, 'Marque latérale bâbord'], TR: [[G], 'u', G, 'Marque latérale tribord'], DI: [[K, R, K], 'oo', K, 'Danger isolé'],
    ES: [[R, W], 'o', R, 'Eaux saines', 1], SP: [[Y], 'x', Y, 'Marque spéciale'], DN: [[U, Y], '+', Y, 'Nouveau danger', 1] }[c];
  if (!D) return '';
  const [bands, top, tc, name, vert] = D, id = 'pfk' + (++uid), body = 'M42 78 L78 78 L88 138 L32 138 Z';
  let fill = '';
  if (vert) { const w = 56 / 6; for (let i = 0; i < 6; i++) fill += `<rect x="${32 + i * w}" y="78" width="${w + .6}" height="60" fill="${bands[i % 2]}"/>`; }
  else { const h = 60 / bands.length; bands.forEach((b, i) => { fill += `<rect x="30" y="${78 + i * h}" width="60" height="${h + .6}" fill="${b}"/>`; }); }
  const cone = (y, up) => `<path d="${up ? `M47 ${y + 14} L73 ${y + 14} L60 ${y}` : `M47 ${y} L73 ${y} L60 ${y + 14}`} Z" fill="${tc}" stroke="#333" stroke-width="1"/>`;
  let t = '';
  if (/^[ud]{2}$/.test(top)) t = cone(20, top[0] === 'u') + cone(37, top[1] === 'u');
  else if (top === 'oo') t = `<circle cx="60" cy="25" r="8" fill="${tc}"/><circle cx="60" cy="45" r="8" fill="${tc}"/>`;
  else if (top === 'o') t = `<circle cx="60" cy="42" r="10" fill="${tc}" stroke="#333" stroke-width="1"/>`;
  else if (top === 'c') t = `<rect x="49" y="34" width="22" height="24" fill="${tc}" stroke="#333" stroke-width="1"/>`;
  else if (top === 'u') t = cone(38, true).replace('M47 52 L73 52', 'M45 56 L75 56').replace('L60 38', 'L60 34');
  else if (top === 'x') t = `<path d="M48 30 L72 54 M72 30 L48 54" stroke="#333" stroke-width="9" stroke-linecap="round"/><path d="M48 30 L72 54 M72 30 L48 54" stroke="${tc}" stroke-width="6" stroke-linecap="round"/>`;
  else if (top === '+') t = `<path d="M60 26 V58 M44 42 H76" stroke="#333" stroke-width="9" stroke-linecap="round"/><path d="M60 26 V58 M44 42 H76" stroke="${tc}" stroke-width="6" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 158" role="img" aria-label="${name}"><title>${name}</title><line x1="60" y1="14" x2="60" y2="78" stroke="#555" stroke-width="3"/>${t}`
    + `<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">${fill}</g><path d="${body}" fill="none" stroke="#333" stroke-width="1.5"/>`
    + `<path d="M8 146 q13 -7 26 0 t26 0 t26 0 t26 0" fill="none" stroke="#3a8fc4" stroke-width="3"/></svg>`;
}
const LC = { w: ['#fffbe8', 'blanc'], r: ['#ff4040', 'rouge'], g: ['#2bff8a', 'vert'], y: ['#ffd23b', 'jaune'] };
function lights(spec) {
  const rows = spec.split('/'), W = 140, H = Math.max(96, rows.length * 26 + 44);
  let s = `<rect width="${W}" height="${H}" rx="10" fill="#0a1824"/><line x1="10" y1="${H - 14}" x2="${W - 10}" y2="${H - 14}" stroke="#1f3a52" stroke-width="2"/>`;
  rows.forEach((r, i) => { const n = r.length; [...r].forEach((ch, j) => { const c = LC[ch]; if (!c) return; const x = W / 2 + (j - (n - 1) / 2) * 30, y = 22 + i * 26;
    s += `<circle cx="${x}" cy="${y}" r="10" fill="${c[0]}" opacity=".22"/><circle cx="${x}" cy="${y}" r="5.5" fill="${c[0]}"/>`; }); });
  const lab = 'Feux vus de nuit, de haut en bas : ' + rows.map(r => [...r].filter(ch => LC[ch]).map(ch => LC[ch][1]).join(' et ')).join(', puis ');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${lab}"><title>${lab}</title>${s}</svg>`;
}
const ill = c => !c ? '' : c.startsWith('m:') ? mark(c.slice(2)) : c.startsWith('l:') ? lights(c.slice(2)) : '';
const fillIll = h => h.replace(/\{\{([ml]:[^}]+)\}\}/g, (_, c) => ill(c));

/* ---------- Onglets ---------- */
const tabs = [...$('pfTabs').children];
function setTab(p) { tabs.forEach(b => b.setAttribute('aria-selected', b.dataset.p === p)); document.querySelectorAll('#permis .pf-p').forEach(d => { d.hidden = d.id !== 'pfP-' + p; }); }
tabs.forEach(b => { b.onclick = () => setTab(b.dataset.p); });

/* ---------- Fiches ---------- */
let fc = 'reg';
const thStat = th => { const qs = Q.filter(q => q.th === th); return [qs.filter(q => (S.lt[q.id] || 0) >= 2).length, qs.length]; };
function fiches() {
  $('pfThs').innerHTML = P.FICHES.map(f => { const [m, n] = thStat(f.id);
    return `<button data-f="${f.id}" aria-pressed="${f.id === fc}"><span class="tag ${f.niv === 'h' ? 'b' : 't'}">${f.niv === 'h' ? 'Hauturier' : 'Côtier'}</span><span>${f.t}${S.f[f.id] ? ' ✓' : ''}</span><span class="small">${n ? `${m} / ${n} questions maîtrisées` : 'Pas de questions'}</span></button>`; }).join('');
  const f = TH[fc];
  $('pfF').innerHTML = `<h3 class="pf-ft">${f.t}</h3>${fillIll(f.h)}<div class="row" style="margin-top:12px"><button class="p" data-tr="${f.id}">M’entraîner sur ce thème</button></div>`;
}
$('pfThs').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; fc = b.dataset.f; S.f[fc] = 1; save(); fiches(); $('pfF').scrollIntoView({ block: 'start' }); };
$('pfF').onclick = e => { const b = e.target.closest('[data-tr]'); if (!b) return; $('pfSel').value = b.dataset.tr; setTab('train'); newSer(); $('pfP-train').scrollIntoView({ block: 'start' }); };

/* ---------- Entraînement par thème ---------- */
$('pfSel').innerHTML = `<option value="cot">Tout le côtier</option><option value="hau">Tout le hauturier</option><option value="all">Côtier et hauturier</option><option value="rev">Mes questions à revoir</option>`
  + P.FICHES.filter(f => Q.some(q => q.th === f.id)).map(f => `<option value="${f.id}">${f.niv === 'h' ? 'Hauturier' : 'Côtier'} : ${f.t}</option>`).join('');
const pool = v => v === 'cot' ? Q.filter(isCot) : v === 'hau' ? Q.filter(q => !isCot(q)) : v === 'all' ? Q : v === 'rev' ? Q.filter(q => S.lt[q.id] === 0) : Q.filter(q => q.th === v);
let ser = [], si = 0, sOk = 0, sAns = false, sOrd = [], sMiss = new Set();
function newSer() {
  const p = pool($('pfSel').value);
  ser = mix(p).sort((x, y) => (S.lt[x.id] || 0) - (S.lt[y.id] || 0)).slice(0, 10); si = 0; sOk = 0; sMiss = new Set(); trQ();
}
function trQ() {
  $('pfNext').hidden = true;
  if (!ser.length) { $('pfN').textContent = ''; $('pfS').textContent = ''; $('pfI').innerHTML = ''; $('pfO').innerHTML = ''; $('pfE').textContent = '';
    $('pfQ').textContent = $('pfSel').value === 'rev' ? 'Aucune question à revoir : toutes vos dernières réponses sont justes.' : 'Aucune question pour ce choix.'; return; }
  if (si >= ser.length) {
    $('pfN').textContent = 'Série terminée'; $('pfI').innerHTML = ''; $('pfO').innerHTML = '';
    $('pfQ').textContent = `Score : ${sOk} / ${ser.length}`;
    $('pfE').innerHTML = sMiss.size ? 'À revoir : ' + [...sMiss].map(t => `<button class="pf-lk" data-f2="${t}">fiche ${esc(TH[t].t)}</button>`).join(' ') : 'Sans faute, bravo.';
    if (sOk === ser.length) CB().gain(10, 'série sans faute'); stats(); fiches(); return;
  }
  const q = ser[si], m = S.lt[q.id] || 0; sAns = false; sOrd = mix(q.o.map((_, i) => i));
  $('pfN').textContent = `Question ${si + 1} / ${ser.length} · ${TH[q.th].t} · maîtrise ${'●'.repeat(m)}${'○'.repeat(3 - m)}`;
  $('pfS').textContent = `Score : ${sOk}`; $('pfI').innerHTML = ill(q.il); $('pfQ').textContent = q.q; $('pfE').textContent = '';
  $('pfO').innerHTML = sOrd.map(i => `<button class="opt" data-i="${i}">${esc(q.o[i])}</button>`).join('');
}
$('pfO').onclick = e => {
  const b = e.target.closest('[data-i]'); if (!b || sAns) return; sAns = true;
  const q = ser[si], i = +b.dataset.i, ok = i === q.a, m = S.lt[q.id] || 0;
  [...$('pfO').children].forEach(x => { if (+x.dataset.i === q.a) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
  const t = S.th[q.th] || [0, 0]; S.th[q.th] = [t[0] + (ok ? 1 : 0), t[1] + 1];
  if (ok) { sOk++; S.lt[q.id] = Math.min(3, m + 1); if (m < 3) CB().gain(3); } else { S.lt[q.id] = 0; sMiss.add(q.th); }
  save(); $('pfS').textContent = `Score : ${sOk}`; $('pfE').innerHTML = `<b>${ok ? 'Juste.' : 'Faux.'}</b> ${esc(q.e)}`; $('pfNext').hidden = false; $('pfNext').focus({ preventScroll: true });
};
$('pfNext').onclick = () => { if (!sAns) return; si++; trQ(); };
$('pfGo').onclick = newSer;
$('pfSel').onchange = newSer;
$('pfE').onclick = e => { const b = e.target.closest('[data-f2]'); if (!b) return; fc = b.dataset.f2; S.f[fc] = 1; save(); setTab('fiches'); fiches(); $('pfF').scrollIntoView({ block: 'start' }); };
function stats() {
  const rows = P.FICHES.filter(f => Q.some(q => q.th === f.id)).map(f => { const t = S.th[f.id] || [0, 0], [m, n] = thStat(f.id);
    return `<tr><td>${f.t}</td><td>${t[1] ? Math.round(t[0] / t[1] * 100) + ' %' : '–'}</td><td>${m} / ${n}</td></tr>`; }).join('');
  $('pfStat').innerHTML = `<summary>Mes résultats par thème</summary><table class="stack"><thead><tr><th>Thème</th><th>Réponses justes</th><th>Maîtrisées</th></tr></thead><tbody>${rows}</tbody></table>`;
}

/* ---------- Examen blanc côtier (40 questions, 5 erreurs admises) ---------- */
const EXN = 40, EXMAX = 5;
let ex = null;
function exStart() { ex = { qs: mix(Q.filter(isCot)).slice(0, EXN).map(q => ({ q, ord: mix(q.o.map((_, i) => i)) })), ans: [], i: 0, pick: null }; exDraw(); }
function exDraw() {
  const B = $('pxBox');
  if (!ex) { B.innerHTML = `<h3>Examen blanc, option côtière</h3><p>${EXN} questions tirées dans tous les thèmes côtiers. Comme à l’examen : ${EXMAX} erreurs au maximum. La correction s’affiche à la fin.</p><div class="row"><button class="p" id="pxGo">Commencer l’examen</button></div>`; exHist(); return; }
  if (ex.i >= ex.qs.length) return exEnd();
  const { q, ord } = ex.qs[ex.i];
  B.innerHTML = `<div class="row" style="justify-content:space-between"><span class="small mut">Question ${ex.i + 1} / ${ex.qs.length}</span><span class="small">${TH[q.th].t}</span></div>
    <div class="pf-i">${ill(q.il)}</div><h3>${esc(q.q)}</h3><div id="pxO">${ord.map(i => `<button class="opt" data-i="${i}" aria-pressed="false">${esc(q.o[i])}</button>`).join('')}</div>
    <div class="row" style="margin-top:8px"><button class="p" id="pxV" disabled>Valider</button><button id="pxStop">Abandonner</button></div>`;
}
function exEnd() {
  const errs = ex.qs.map((x, k) => ({ ...x, a: ex.ans[k] })).filter(x => x.a !== x.q.a), ok = ex.qs.length - errs.length, pass = errs.length <= EXMAX;
  S.ex.push({ d: Date.now(), ok, n: ex.qs.length }); S.ex = S.ex.slice(-20);
  ex.qs.forEach((x, k) => { const id = x.q.id, m = S.lt[id] || 0; S.lt[id] = ex.ans[k] === x.q.a ? Math.min(3, m + 1) : 0; });
  save(); ex = null;
  $('pxBox').innerHTML = `<h3>${pass ? 'Reçu' : 'Ajourné'} : ${ok} / ${ok + errs.length}</h3><p>${errs.length} erreur${errs.length > 1 ? 's' : ''} (${EXMAX} au maximum). ${pass ? 'Continuez à vous entraîner sur les thèmes ratés pour garder de la marge.' : 'Revoyez les fiches des thèmes ratés, puis retentez.'}</p>`
    + (errs.length ? `<h3 style="font-size:19px">Correction</h3>` + errs.map(x => `<div class="note"><p><b>${esc(x.q.q)}</b></p>${ill(x.q.il) ? `<div class="pf-i">${ill(x.q.il)}</div>` : ''}<p class="small">Votre réponse : ${esc(x.q.o[x.a])}<br>Bonne réponse : ${esc(x.q.o[x.q.a])}</p><p class="small">${esc(x.q.e)}</p></div>`).join('') : '')
    + `<div class="row"><button class="p" id="pxGo">Nouvel examen blanc</button></div>`;
  if (pass) CB().gain(20, 'examen blanc réussi'); CB().check(); exHist(); fiches(); stats();
}
function exHist() {
  const h = S.ex.slice(-10).reverse();
  $('pxH').innerHTML = h.length ? `<h3 style="font-size:19px">Mes examens blancs</h3><table><tr><th>Date</th><th>Score</th><th>Résultat</th></tr>${h.map(e => `<tr><td>${new Date(e.d).toLocaleDateString('fr-FR')}</td><td>${e.ok} / ${e.n}</td><td>${e.n - e.ok <= EXMAX ? '<span class="tag t">Reçu</span>' : '<span class="tag b">Ajourné</span>'}</td></tr>`).join('')}</table>` : '';
}
$('pxBox').onclick = e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.id === 'pxGo') return exStart();
  if (t.id === 'pxStop') { ex = null; return exDraw(); }
  if (t.dataset.i != null) { ex.pick = +t.dataset.i; [...$('pxO').children].forEach(b => b.setAttribute('aria-pressed', b === t)); $('pxV').disabled = false; return; }
  if (t.id === 'pxV' && ex.pick != null) { ex.ans[ex.i] = ex.pick; ex.pick = null; ex.i++; exDraw(); }
};

/* ---------- Calculs hauturiers (exercices générés) ---------- */
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const n360 = a => ((Math.round(a) % 360) + 360) % 360;
const dg = a => String(n360(a)).padStart(3, '0') + '°';
const nb = (x, d = 1) => x.toFixed(d).replace('.', ',');
const fw = x => x === 0 ? '0°' : `${Math.abs(x)}° ${x > 0 ? 'E' : 'W'}`;
const sw = x => (x >= 0 ? '+' : '−') + Math.abs(x) + '°';
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')} h ${String(m % 60).padStart(2, '0')}`;
const CUM = [0, 1, 3, 6, 9, 11, 12];
const CT = {
  cap: ['Conversion de caps', () => {
    const D = ri(-8, 8), d = ri(-6, 6), W = D + d;
    if (Math.random() < .5) { const Cc = ri(0, 359), Cv = n360(Cc + W);
      return { q: `Cap compas <b>${dg(Cc)}</b>, déclinaison <b>${fw(D)}</b>, déviation <b>${fw(d)}</b>. Calculez la variation W et le cap vrai.`,
        f: [{ l: 'W (°, Est positif)', v: W, tol: 0 }, { l: 'Cv (°)', v: Cv, tol: 0, deg: 1 }],
        sol: `W = D + d = ${sw(D)} ${sw(d)} = ${sw(W)}.<br>Cv = Cc + W = ${dg(Cc)} ${sw(W)} = <b>${dg(Cv)}</b>.` }; }
    const Cv = ri(0, 359), Cc = n360(Cv - W);
    return { q: `Vous voulez suivre le cap vrai <b>${dg(Cv)}</b> tracé sur la carte. Déclinaison <b>${fw(D)}</b>, déviation <b>${fw(d)}</b>. Quel cap compas afficher ?`,
      f: [{ l: 'Cc (°)', v: Cc, tol: 0, deg: 1 }], sol: `W = ${sw(D)} ${sw(d)} = ${sw(W)}.<br>Cc = Cv − W = ${dg(Cv)} − (${sw(W)}) = <b>${dg(Cc)}</b>.` };
  }],
  rel: ['Relèvement vrai', () => {
    const Zc = ri(0, 359), W = ri(-10, 10), Zv = n360(Zc + W);
    return { q: `Vous relevez un phare au compas de relèvement : <b>Zc = ${dg(Zc)}</b>. La variation vaut <b>W = ${fw(W)}</b>. Quel relèvement vrai tracez-vous sur la carte ?`,
      f: [{ l: 'Zv (°)', v: Zv, tol: 0, deg: 1 }], sol: `Zv = Zc + W = ${dg(Zc)} ${sw(W)} = <b>${dg(Zv)}</b>.` };
  }],
  der: ['Dérive due au vent', () => {
    const Cc = ri(0, 359), W = ri(-8, 8), der = ri(3, 10), bab = Math.random() < .5, Cv = n360(Cc + W), Rs = n360(Cv + (bab ? der : -der));
    return { q: `Cap compas <b>${dg(Cc)}</b>, W = <b>${fw(W)}</b>. Le vent vient de <b>${bab ? 'bâbord' : 'tribord'}</b> et la dérive est estimée à <b>${der}°</b>. Cap vrai et route surface ?`,
      f: [{ l: 'Cv (°)', v: Cv, tol: 0, deg: 1 }, { l: 'Rs (°)', v: Rs, tol: 0, deg: 1 }],
      sol: `Cv = ${dg(Cc)} ${sw(W)} = ${dg(Cv)}.<br>Vent de ${bab ? 'bâbord : le bateau glisse vers tribord, on ajoute' : 'tribord : le bateau glisse vers bâbord, on retranche'} la dérive. Rs = ${dg(Cv)} ${bab ? '+' : '−'} ${der}° = <b>${dg(Rs)}</b>.` };
  }],
  cou: ['Route et vitesse fond (courant)', () => {
    const Rs = ri(0, 359), Vs = ri(4, 8), Cd = ri(0, 359), Vc = ri(5, 30) / 10;
    const x = Vs * Math.sin(rad(Rs)) + Vc * Math.sin(rad(Cd)), y = Vs * Math.cos(rad(Rs)) + Vc * Math.cos(rad(Cd)), Rf = n360(deg(Math.atan2(x, y))), Vf = Math.hypot(x, y);
    return { q: `Route surface <b>${dg(Rs)}</b> à <b>${Vs} nœuds</b>. Le courant porte au <b>${dg(Cd)}</b> à <b>${nb(Vc)} nœud${Vc >= 2 ? 's' : ''}</b>. Route fond et vitesse fond ?`,
      f: [{ l: 'Rf (°)', v: Rf, tol: 3, deg: 1 }, { l: 'Vf (nœuds)', v: Vf, tol: .2 }],
      sol: `Sur la carte : depuis le départ, tracez ${Vs} milles au ${dg(Rs)} (1 h de route surface), puis au bout ${nb(Vc)} mille au ${dg(Cd)} (1 h de courant). Le segment départ → arrivée donne la route fond.<br>Résultat : Rf ≈ <b>${dg(Rf)}</b>, Vf ≈ <b>${nb(Vf)} nœuds</b> (tolérance ±3° et ±0,2 nœud).` };
  }],
  inv: ['Cap à suivre avec courant', () => {
    let Rf, Vs, Cd, Vc, Rs, Vf;
    do { Rf = ri(0, 359); Vs = ri(4, 8); Cd = ri(0, 359); Vc = ri(5, 25) / 10;
      Rs = Rf - deg(Math.asin(Vc * Math.sin(rad(Cd - Rf)) / Vs)); Vf = Vs * Math.cos(rad(Rs - Rf)) + Vc * Math.cos(rad(Cd - Rf)); } while (Vf < 1);
    return { q: `Vous voulez faire une route fond <b>${dg(Rf)}</b>. Votre vitesse surface est de <b>${Vs} nœuds</b> et le courant porte au <b>${dg(Cd)}</b> à <b>${nb(Vc)} nœud${Vc >= 2 ? 's' : ''}</b>. Quelle route surface suivre, et à quelle vitesse fond avancerez-vous ?`,
      f: [{ l: 'Rs (°)', v: n360(Rs), tol: 3, deg: 1 }, { l: 'Vf (nœuds)', v: Vf, tol: .2 }],
      sol: `Sur la carte : tracez la route fond voulue, puis depuis le départ le vecteur courant (${nb(Vc)} mille au ${dg(Cd)}). De son extrémité, un arc de ${Vs} milles coupe la route fond : la direction de ce dernier segment est la route surface, et la distance départ → intersection la vitesse fond.<br>Résultat : Rs ≈ <b>${dg(Rs)}</b>, Vf ≈ <b>${nb(Vf)} nœuds</b>. Il reste à retirer la dérive puis W pour obtenir le cap compas.` };
  }],
  dvt: ['Distance, vitesse, temps', () => {
    const V = ri(8, 16) / 2, t = ri(4, 24) * 5, D = Math.round(V * t / 60 * 10) / 10, k = ri(0, 2);
    if (k === 0) return { q: `Vous naviguez à <b>${nb(V)} nœuds</b> pendant <b>${t} minutes</b>. Quelle distance parcourez-vous ?`, f: [{ l: 'Distance (milles)', v: V * t / 60, tol: .1 }], sol: `D = V × t = ${nb(V)} × ${t}/60 = <b>${nb(V * t / 60, 2)} milles</b>.` };
    if (k === 1) { const dep = ri(36, 60) * 15, T = D / V * 60;
      return { q: `Départ à <b>${hm(dep)}</b> pour <b>${nb(D)} milles</b> à <b>${nb(V)} nœuds</b>. Durée du trajet en minutes ?`, f: [{ l: 'Durée (min)', v: T, tol: 2 }], sol: `t = D ÷ V = ${nb(D)} ÷ ${nb(V)} = ${nb(D / V, 2)} h, soit <b>${Math.round(T)} min</b>. Arrivée vers ${hm(dep + Math.round(T))}.` }; }
    return { q: `Vous avez parcouru <b>${nb(D)} milles</b> en <b>${t} minutes</b>. Quelle est votre vitesse moyenne ?`, f: [{ l: 'Vitesse (nœuds)', v: D / t * 60, tol: .1 }], sol: `V = D ÷ t = ${nb(D)} ÷ (${t}/60) = <b>${nb(D / t * 60, 2)} nœuds</b>.` };
  }],
  dou: ['Règle des douzièmes', () => {
    const bm = ri(4, 20) / 10, pm = Math.round((bm + ri(25, 60) / 10) * 10) / 10, M = pm - bm, dur = [360, 372, 390][ri(0, 2)], mh = dur / 6, k = ri(1, 5), up = Math.random() < .5;
    const t0 = ri(20, 60) * 15, h = up ? bm + CUM[k] * M / 12 : pm - CUM[k] * M / 12;
    const a = up ? ['BM', t0, bm] : ['PM', t0, pm], b = up ? ['PM', t0 + dur, pm] : ['BM', t0 + dur, bm];
    return { q: `${a[0]} à <b>${hm(a[1])}</b> (${nb(a[2])} m), ${b[0]} à <b>${hm(b[1])}</b> (${nb(b[2])} m). Quelle hauteur de marée à <b>${hm(t0 + k * mh)}</b> ?`,
      f: [{ l: 'Hauteur (m)', v: h, tol: .05 }],
      sol: `Marnage = ${nb(pm)} − ${nb(bm)} = ${nb(M)} m, 1/12 = ${nb(M / 12, 2)} m. Durée ${Math.floor(dur / 60)} h ${String(dur % 60).padStart(2, '0')}, heure-marée = ${mh} min.<br>${hm(t0 + k * mh)} = ${a[0]} + ${k} heure${k > 1 ? 's' : ''}-marée : la mer a ${up ? 'monté' : 'baissé'} de ${CUM[k]}/12.<br>Hauteur = ${nb(a[2])} ${up ? '+' : '−'} ${CUM[k]} × ${nb(M / 12, 3)} = <b>${nb(h, 2)} m</b>.` };
  }],
  pas: ['Heure de passage (marée)', () => {
    let bm, pm, M, s, te, need, k;
    do { bm = ri(4, 15) / 10; pm = Math.round((bm + ri(30, 55) / 10) * 10) / 10; M = pm - bm; s = Math.random() < .5 ? -ri(2, 20) / 10 : ri(0, 10) / 10; te = ri(12, 20) / 10;
      need = Math.round((te + .5 - s) * 100) / 100; k = CUM.findIndex(c => bm + c * M / 12 >= need - 1e-9); } while (k < 1 || k > 5);
    const sonde = s < 0 ? `un découvrant de <b>${nb(-s)} m</b> (sonde soulignée)` : `une sonde de <b>${nb(s)} m</b>`;
    return { q: `Le passage présente ${sonde}. Tirant d’eau <b>${nb(te)} m</b>, pied de pilote <b>0,5 m</b>. BM ${nb(bm)} m, PM ${nb(pm)} m. Quelle hauteur de marée faut-il, et au bout de combien d’heures-marée après la BM peut-on passer (nombre entier) ?`,
      f: [{ l: 'Hauteur de marée nécessaire (m)', v: need, tol: .05 }, { l: 'Heures-marée après la BM', v: k, tol: 0 }],
      sol: `Hauteur d’eau voulue = ${nb(te)} + 0,5 = ${nb(te + .5)} m. ${s < 0 ? `Sur un découvrant, il faut en plus couvrir ${nb(-s)} m` : `La sonde fournit déjà ${nb(s)} m`} : hauteur de marée nécessaire = <b>${nb(need, 2)} m</b>.<br>Marnage ${nb(M)} m, 1/12 = ${nb(M / 12, 2)} m. Il faut monter de ${nb(need - bm, 2)} m au-dessus de la BM.<br>`
        + CUM.slice(1, 6).map((c, i) => `${i + 1} h-marée : ${nb(bm + c * M / 12, 2)} m`).join(' · ') + `<br>On peut passer après <b>${k} heure${k > 1 ? 's' : ''}-marée</b>.` };
  }]
};
$('pcT').innerHTML = Object.entries(CT).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('');
let cur = null, cDone = false;
function cNew() { cur = CT[$('pcT').value][1](); cDone = false;
  $('pcQ').innerHTML = `<p>${cur.q}</p>`;
  $('pcF').innerHTML = cur.f.map((f, i) => `<label>${f.l}<input type="text" inputmode="decimal" autocomplete="off" data-k="${i}"></label>`).join('');
  $('pcE').innerHTML = ''; cStat(); }
function cCheck() {
  if (!cur) return;
  const inp = [...$('pcF').querySelectorAll('input')];
  const res = cur.f.map((f, i) => { const x = parseFloat(inp[i].value.replace(',', '.').replace('°', '')); if (!isFinite(x)) return false;
    const d = f.deg ? Math.abs(((x - f.v) % 360 + 540) % 360 - 180) : Math.abs(x - f.v); return d <= f.tol + 1e-9; });
  const all = res.every(Boolean);
  inp.forEach((el, i) => el.setAttribute('aria-invalid', !res[i]));
  if (!cDone) { cDone = true; S.ca.n++; if (all) { S.ca.ok++; CB().gain(5, 'calcul juste'); } save(); CB().check(); }
  $('pcE').innerHTML = `<div class="note"><p><b>${all ? 'Juste !' : 'Pas tout à fait.'}</b> ${cur.f.map((f, i) => `${f.l} : ${res[i] ? '✓' : '✗'}`).join(' · ')}</p><p class="small">${cur.sol}</p></div>`;
  cStat();
}
function cStat() { $('pcS').textContent = S.ca.n ? `Calculs justes du premier coup : ${S.ca.ok} / ${S.ca.n}` : ''; }
$('pcNew').onclick = cNew; $('pcT').onchange = cNew; $('pcOk').onclick = cCheck;
$('pcF').onkeydown = e => { if (e.key === 'Enter') cCheck(); };
window.PermisCalc = { gen: k => CT[k][1](), types: Object.keys(CT), cur: () => cur };

/* ---------- Ressources ---------- */
$('pfR').innerHTML = P.RES.map(([g, L]) => `<div class="card"><h3>${g}</h3><ul class="pf-r">${L.map(([t, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a><br><span class="small mut">${d}</span></li>`).join('')}</ul></div>`).join('');

fiches(); newSer(); stats(); exDraw(); cNew(); setTab('fiches');
// Progression pour l'accueil : questions maîtrisées (2 bonnes réponses d'affilée ou plus) / total
window.PermisProg = () => [Q.filter(q => (S.lt[q.id] || 0) >= 2).length, Q.length];
})();
