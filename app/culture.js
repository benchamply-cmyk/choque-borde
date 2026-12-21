// Choque&Borde — module « Culture marine » : dico des marins (une expression par jour), légendes et records, pavillons du code international.
(() => {
const $ = id => document.getElementById(id);
const C = window.CULTURE; if (!C) return;
const KEY = 'voile-culture';
const blank = () => ({ dico: {}, leg: {}, legBest: 0, pv: {}, pvBest: 0, nom: '' });
const S = (() => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return blank(); } })();
const save = () => { try { window.CBStorage.writeRaw(KEY, JSON.stringify(S)); } catch (e) {} };
const CB = () => window.CB || { gain() {}, check() {} };
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ---------- Pavillons : dessin SVG (60 x 40) ---------- */
const K = { R: '#d7262e', Y: '#f6cf00', B: '#1b3d93', W: '#ffffff', N: '#111111' };
const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${K[c]}"/>`;
const pg = (p, c) => `<polygon points="${p}" fill="${K[c]}"/>`;
const FLAG = {
 A: r(0, 0, 30, 40, 'W') + pg('30,0 60,0 45,20 60,40 30,40', 'B'),
 B: pg('0,0 60,0 45,20 60,40 0,40', 'R'),
 C: r(0, 0, 60, 8, 'B') + r(0, 8, 60, 8, 'W') + r(0, 16, 60, 8, 'R') + r(0, 24, 60, 8, 'W') + r(0, 32, 60, 8, 'B'),
 D: r(0, 0, 60, 40, 'Y') + r(0, 10, 60, 20, 'B'),
 E: r(0, 0, 60, 20, 'B') + r(0, 20, 60, 20, 'R'),
 F: r(0, 0, 60, 40, 'W') + pg('30,0 60,20 30,40 0,20', 'R'),
 G: [0, 1, 2, 3, 4, 5].map(i => r(i * 10, 0, 10, 40, i % 2 ? 'B' : 'Y')).join(''),
 H: r(0, 0, 30, 40, 'W') + r(30, 0, 30, 40, 'R'),
 I: r(0, 0, 60, 40, 'Y') + `<circle cx="30" cy="20" r="10" fill="${K.N}"/>`,
 J: r(0, 0, 60, 40, 'B') + r(0, 13.3, 60, 13.4, 'W'),
 K: r(0, 0, 30, 40, 'Y') + r(30, 0, 30, 40, 'B'),
 L: r(0, 0, 30, 20, 'Y') + r(30, 0, 30, 20, 'N') + r(0, 20, 30, 20, 'N') + r(30, 20, 30, 20, 'Y'),
 M: r(0, 0, 60, 40, 'B') + `<path d="M0 0L60 40M60 0L0 40" stroke="${K.W}" stroke-width="8"/>`,
 N: [0, 1, 2, 3].flatMap(i => [0, 1, 2, 3].map(j => r(j * 15, i * 10, 15, 10, (i + j) % 2 ? 'W' : 'B'))).join(''),
 O: pg('0,0 60,40 0,40', 'Y') + pg('0,0 60,0 60,40', 'R'),
 P: r(0, 0, 60, 40, 'B') + r(20, 13, 20, 14, 'W'),
 Q: r(0, 0, 60, 40, 'Y'),
 R: r(0, 0, 60, 40, 'R') + r(25, 0, 10, 40, 'Y') + r(0, 15, 60, 10, 'Y'),
 S: r(0, 0, 60, 40, 'W') + r(20, 13, 20, 14, 'B'),
 T: r(0, 0, 20, 40, 'R') + r(20, 0, 20, 40, 'W') + r(40, 0, 20, 40, 'B'),
 U: r(0, 0, 30, 20, 'R') + r(30, 0, 30, 20, 'W') + r(0, 20, 30, 20, 'W') + r(30, 20, 30, 20, 'R'),
 V: r(0, 0, 60, 40, 'W') + `<path d="M0 0L60 40M60 0L0 40" stroke="${K.R}" stroke-width="8"/>`,
 W: r(0, 0, 60, 40, 'B') + r(7, 7, 46, 26, 'W') + r(14, 14, 32, 12, 'R'),
 X: r(0, 0, 60, 40, 'W') + r(25, 0, 10, 40, 'B') + r(0, 15, 60, 10, 'B'),
 Y: r(0, 0, 60, 40, 'Y') + [-40, -20, 0, 20, 40, 60].map(x => `<path d="M${x} 40L${x + 40} 0L${x + 50} 0L${x + 10} 40Z" fill="${K.R}"/>`).join(''),
 Z: pg('0,0 60,0 30,20', 'Y') + pg('60,0 60,40 30,20', 'B') + pg('0,40 60,40 30,20', 'R') + pg('0,0 0,40 30,20', 'N')
};
let fid = 0;
const flagSvg = (l, w = 60) => { const sw = l === 'A' || l === 'B', id = 'cf' + (++fid);
  return `<svg viewBox="-1 -1 62 42" style="width:${w}px;max-width:100%" role="img" aria-label="Pavillon ${l}, ${C.PAV.find(p => p[0] === l)[1]}"><clipPath id="${id}"><rect width="60" height="40"/></clipPath><g clip-path="url(#${id})">${FLAG[l]}</g><path d="${sw ? 'M0 0H60L45 20L60 40H0Z' : 'M0 0H60V40H0Z'}" fill="none" stroke="#555" stroke-width="1"/></svg>`; };

/* ---------- Onglets ---------- */
let leg = C.LEG[0].id, lq = [], lqi = 0, lqs = 0, pq = [], pqi = 0, pqs = 0, pvSel = 'A', dic = 0, lqDone = false, pqDone = false;
function tabs(p) { for (const b of $('cuTabs').children) b.setAttribute('aria-selected', b.dataset.p === p); for (const el of document.querySelectorAll('.cu-p')) el.hidden = el.id !== 'cuP-' + p;
  if (p === 'leg') legDraw(); if (p === 'pav') pavDraw(); }
$('cuTabs').onclick = e => { const p = e.target.closest('button')?.dataset.p; if (p) tabs(p); };

/* ---------- Dico des marins ---------- */
const today = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); };
const dayIdx = () => today() % C.DICO.length;
dic = dayIdx();
function dicoDraw() { const e = C.DICO[dic], known = !!S.dico[e[0]], n = Object.keys(S.dico).length;
  $('cuDj').innerHTML = `<p class="small mut">${dic === dayIdx() ? 'Expression du jour' : 'Expression ' + (dic + 1) + ' / ' + C.DICO.length}</p>
<h3 style="font-size:30px">« ${e[0]} »</h3><p><b>Sens :</b> ${e[1]}</p><p><b>Origine marine :</b> ${e[2]}</p><p class="mut"><i>${e[3]}</i></p>
<div class="row"><button class="p" id="cuDk" ${known ? 'disabled' : ''}>${known ? 'Retenue ✓' : 'Je la retiens'}</button><button id="cuDr">Une autre au hasard</button><button id="cuDt">Celle du jour</button></div>`;
  $('cuDs').textContent = `${n} expression${n > 1 ? 's' : ''} retenue${n > 1 ? 's' : ''} sur ${C.DICO.length}.`;
  $('cuDk').onclick = () => { if (S.dico[e[0]]) return; S.dico[e[0]] = 1; save(); CB().gain(2, 'expression retenue'); dicoDraw(); dicoList(); };
  $('cuDr').onclick = () => { let i; do i = Math.floor(Math.random() * C.DICO.length); while (i === dic && C.DICO.length > 1); dic = i; dicoDraw(); };
  $('cuDt').onclick = () => { dic = dayIdx(); dicoDraw(); }; }
function dicoList() { const f = ($('cuDf').value || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  $('cuDl').innerHTML = C.DICO.map((e, i) => [e, i]).filter(([e]) => !f || norm(e.join(' ')).includes(f))
    .map(([e, i]) => `<li><button class="pf-lk" data-i="${i}">${e[0]}${S.dico[e[0]] ? ' ✓' : ''}</button> <span class="small">${e[1]}</span></li>`).join('') || '<li class="mut">Aucune expression trouvée.</li>'; }
$('cuDf').oninput = dicoList;
$('cuDl').onclick = e => { const b = e.target.closest('button'); if (!b) return; dic = +b.dataset.i; dicoDraw(); $('cuDj').scrollIntoView({ block: 'nearest' }); };

/* ---------- Légendes et records ---------- */
function legDraw() { $('cuLt').innerHTML = C.LEG.map(f => `<button data-f="${f.id}" aria-pressed="${f.id === leg}">${f.t}${S.leg[f.id] ? ' ✓' : ''}</button>`).join('');
  const f = C.LEG.find(x => x.id === leg);
  $('cuLf').innerHTML = `<h3 class="pf-ft">${f.t}</h3><p class="small mut">${f.st}</p>${f.h}<p class="small mut" style="margin-top:10px">Sources : ${f.src.map(s => `<a href="${s[1]}" target="_blank" rel="noopener">${s[0]}</a>`).join(' · ')}</p>`; }
$('cuLt').onclick = e => { const b = e.target.closest('button'); if (!b) return; leg = b.dataset.f; if (!S.leg[leg]) { S.leg[leg] = 1; save(); CB().gain(3); } legDraw(); };
$('cuRec').innerHTML = `<table class="stack"><thead><tr><th>Record</th><th>Détenteur</th><th>Temps</th><th>Année</th></tr></thead><tbody>${C.REC.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
function lqNew() { lq = mix(C.LEGQ).slice(0, 10).map(q => { const o = mix(q[1].map((t, i) => [t, i === q[2]])); return { q: q[0], o: o.map(x => x[0]), a: o.findIndex(x => x[1]), e: q[3], f: q[4] }; }); lqi = 0; lqs = 0; lqDone = false; lqAsk(); }
function lqAsk() { $('cuQE').innerHTML = ''; $('cuQO').dataset.lock = ''; $('cuQN').hidden = true;
  if (lqi >= lq.length) { $('cuQ').textContent = `Score : ${lqs} / ${lq.length}`; $('cuQO').innerHTML = ''; $('cuQC').textContent = '';
    if (!lqDone) { lqDone = true; S.legBest = Math.max(S.legBest, lqs); save(); CB().gain(lqs * 3, 'quiz Légendes'); CB().check(); } return; }
  const q = lq[lqi]; $('cuQC').textContent = `Question ${lqi + 1} / ${lq.length}`; $('cuQ').textContent = q.q;
  $('cuQO').innerHTML = q.o.map((t, i) => `<button class="opt" data-i="${i}">${t}</button>`).join(''); }
$('cuQO').onclick = e => { const b = e.target.closest('button'); if (!b || $('cuQO').dataset.lock === '1') return; const q = lq[lqi], i = +b.dataset.i;
  $('cuQO').dataset.lock = '1'; [...$('cuQO').children].forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add('right'); else if (j === i) x.classList.add('wrong'); });
  if (i === q.a) lqs++; $('cuQE').innerHTML = `${i === q.a ? '<b style="color:var(--tri)">Exact.</b>' : '<b style="color:var(--acc)">Raté.</b>'} ${q.e}`; $('cuQN').hidden = false; };
$('cuQN').onclick = () => { $('cuQO').dataset.lock = ''; lqi++; lqAsk(); };
$('cuQR').onclick = lqNew;

/* ---------- Pavillons ---------- */
function pavDraw() { $('cuPg').innerHTML = C.PAV.map(p => `<button data-l="${p[0]}" aria-pressed="${p[0] === pvSel}" aria-label="${p[0]}, ${p[1]}">${flagSvg(p[0], 48)}<b>${p[0]}</b>${S.pv[p[0]] ? '<span class="small">✓</span>' : ''}</button>`).join('');
  const p = C.PAV.find(x => x[0] === pvSel);
  $('cuPd').innerHTML = `<div class="row" style="align-items:center;gap:16px">${flagSvg(p[0], 120)}<div><h3 style="margin:0">${p[0]} · ${p[1]}</h3></div></div>
<p style="margin-top:10px"><b>Signal seul :</b> ${p[2]}</p>${p[3] ? `<p><b>En régate :</b> ${p[3]}</p>` : ''}`; }
$('cuPg').onclick = e => { const b = e.target.closest('button'); if (!b) return; pvSel = b.dataset.l; pavDraw(); };
function pqNew() { const L = C.PAV; pq = mix(L).slice(0, 10).map(p => { const kind = Math.random() < .5 ? 'l' : 's';
  const wrong = mix(L.filter(x => x !== p && (kind === 'l' || x[2] !== p[2]))).slice(0, 3); const o = mix([p, ...wrong]);
  return { l: p[0], kind, o: o.map(x => kind === 'l' ? `${x[0]} · ${x[1]}` : x[2]), a: o.indexOf(p) }; }); pqi = 0; pqs = 0; pqDone = false; pqAsk(); }
function pqAsk() { $('cuPE').innerHTML = ''; $('cuPN').hidden = true;
  if (pqi >= pq.length) { $('cuPq').innerHTML = `<h3>Score : ${pqs} / ${pq.length}</h3>`; $('cuPO').innerHTML = ''; $('cuPC').textContent = '';
    if (!pqDone) { pqDone = true; S.pvBest = Math.max(S.pvBest, pqs); save(); CB().gain(pqs * 2, 'quiz Pavillons'); CB().check(); } return; }
  const q = pq[pqi]; $('cuPC').textContent = `Question ${pqi + 1} / ${pq.length}`;
  $('cuPq').innerHTML = `${flagSvg(q.l, 140)}<h3 style="margin-top:10px">${q.kind === 'l' ? 'Quelle lettre ?' : 'Que signifie ce pavillon hissé seul ?'}</h3>`;
  $('cuPO').innerHTML = q.o.map((t, i) => `<button class="opt" data-i="${i}">${t}</button>`).join(''); $('cuPO').dataset.lock = ''; }
$('cuPO').onclick = e => { const b = e.target.closest('button'); if (!b || $('cuPO').dataset.lock === '1') return; const q = pq[pqi], i = +b.dataset.i, p = C.PAV.find(x => x[0] === q.l);
  $('cuPO').dataset.lock = '1'; [...$('cuPO').children].forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add('right'); else if (j === i) x.classList.add('wrong'); });
  if (i === q.a) { pqs++; S.pv[q.l] = 1; save(); }
  $('cuPE').innerHTML = `${i === q.a ? '<b style="color:var(--tri)">Exact.</b>' : '<b style="color:var(--acc)">Raté.</b>'} ${p[0]} · ${p[1]} : ${p[2]}`; $('cuPN').hidden = false; };
$('cuPN').onclick = () => { pqi++; pqAsk(); };
$('cuPR').onclick = pqNew;

/* Prénom en pavillons */
const clean = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z ]/g, '').replace(/ +/g, ' ').trim().slice(0, 24);
function nomDraw() { const n = clean($('cuNi').value); S.nom = n; save();
  $('cuNv').innerHTML = n ? n.split('').map(l => l === ' ' ? '<span class="cu-sp"></span>' : `<figure>${flagSvg(l, 56)}<figcaption>${l}</figcaption></figure>`).join('') : '<p class="mut small">Tape ton prénom : chaque lettre devient un pavillon.</p>';
  $('cuNact').hidden = !n; $('cuNs').textContent = ''; }
$('cuNi').oninput = nomDraw;
const nomLink = () => location.origin + location.pathname + '?pv=' + encodeURIComponent(clean($('cuNi').value)) + '#culture';
function nomPng() { const n = clean($('cuNi').value), L = n.split(''), per = Math.min(8, Math.max(1, ...n.split(' ').map(w => w.length))), fw = 120, fh = 80, g = 14, cap = 26;
  const rows = []; let row = []; for (const w of n.split(' ')) { if (row.length && row.length + 1 + w.length > per) { rows.push(row); row = []; } if (row.length) row.push(' '); for (const c of w) { if (row.length >= per) { rows.push(row); row = []; } row.push(c); } } if (row.length) rows.push(row);
  const W = per * (fw + g) + g, H = rows.length * (fh + cap + g) + g + 34;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#0b5f8f"/>`;
  rows.forEach((rw, i) => rw.forEach((c, j) => { if (c === ' ') return; const x = g + j * (fw + g), y = g + i * (fh + cap + g);
    s += `<g transform="translate(${x} ${y}) scale(2)"><clipPath id="p${i}_${j}"><rect width="60" height="40"/></clipPath><g clip-path="url(#p${i}_${j})">${FLAG[c]}</g><path d="${c === 'A' || c === 'B' ? 'M0 0H60L45 20L60 40H0Z' : 'M0 0H60V40H0Z'}" fill="none" stroke="#fff" stroke-width="1"/></g><text x="${x + fw / 2}" y="${y + fh + 20}" fill="#fff" font-family="sans-serif" font-size="18" font-weight="700" text-anchor="middle">${c}</text>`; }));
  s += `<text x="${W - g}" y="${H - 12}" fill="#dcecf6" font-family="sans-serif" font-size="14" text-anchor="end">Choque&amp;Borde · code international des signaux</text></svg>`;
  return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(img, 0, 0); cv.toBlob(b => b ? res(b) : rej(new Error('image')), 'image/png'); }; img.onerror = rej; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); }); }
$('cuNsh').onclick = async () => { const n = clean($('cuNi').value); if (!n) return;
  try { const b = await nomPng(), f = new File([b], `pavillons-${n.replace(/ /g, '-').toLowerCase()}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: `${n} en pavillons`, text: `Mon prénom en pavillons du code international : ${n}` }); $('cuNs').textContent = 'Partagé.'; return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); $('cuNs').textContent = 'Image téléchargée : tu peux l’envoyer.';
  } catch (e) { if (e && e.name === 'AbortError') return; $('cuNs').textContent = 'Partage impossible ici : copie le lien.'; } };
$('cuNcp').onclick = async () => { const u = nomLink(); try { await navigator.clipboard.writeText(u); $('cuNs').textContent = 'Lien copié.'; } catch (e) { $('cuNs').textContent = u; } };

/* Lien reçu : ?pv=NOM */
try { const q = new URLSearchParams(location.search), v = q.get('pv'); if (v) { $('cuNi').value = clean(v); q.delete('pv'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + '#culture'); tabs('pav'); } else if (S.nom) $('cuNi').value = S.nom; } catch (e) {}

dicoDraw(); dicoList(); legDraw(); lqNew(); pavDraw(); pqNew(); nomDraw();
window.CULT = { S, FLAG, flagSvg, clean, get lq() { return lq[lqi]; }, get pq() { return pq[pqi]; }, nomPng };
})();
