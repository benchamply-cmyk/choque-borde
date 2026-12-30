// Choque&Borde — mode « à bord » : interface plein écran très contrastée (soleil ou nuit),
// chrono de départ de régate, compas (capteur du téléphone), check-lists lues à voix haute.
(() => {
const $ = id => document.getElementById(id);
if (!$('bd')) return;
const KEY = 'voile-bord';
const blank = () => ({ th: 'jour', voix: true, dur: 5, lists: {}, cap: null });
const S = (() => { try { return Object.assign(blank(), JSON.parse(CBStorage.read(KEY)) || {}); } catch (e) { return blank(); } })();
const save = () => { try { window.CBStorage.writeRaw(KEY, JSON.stringify(S)); } catch (e) {} };
const CB = () => window.CB || { gain() {}, check() {} };
const pad = n => String(n).padStart(2, '0');

/* ---------- Ouverture, thème, écran allumé ---------- */
let wake = null, tab = 'chrono', opener = null;
async function keepAwake() { try { if ('wakeLock' in navigator && document.visibilityState === 'visible' && !$('bd').hidden) wake = await navigator.wakeLock.request('screen'); } catch (e) {} }
function open(p) { opener = document.activeElement; if (['chrono', 'cap', 'ck'].includes(p)) tab = p; $('bd').hidden = false; document.documentElement.classList.add('bd-on'); theme(); tabs(tab); keepAwake(); $('bdX').focus(); }
function close() { $('bd').hidden = true; document.documentElement.classList.remove('bd-on'); try { wake && wake.release(); } catch (e) {} wake = null; compassOff(); stopListen(); speechSynthesis?.cancel?.(); (opener?.isConnected ? opener : $('abGo')).focus(); }
document.addEventListener('visibilitychange', () => { if (!$('bd').hidden) keepAwake(); });
$('abGo').onclick = () => open();
window.CBBord = { open };
 $('bdX').onclick = close;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('bd').hidden) close(); });
function theme() { $('bd').dataset.th = S.th; $('bdTh').textContent = S.th === 'jour' ? 'Mode nuit' : 'Mode soleil'; }
$('bdTh').onclick = () => { S.th = S.th === 'jour' ? 'nuit' : 'jour'; save(); theme(); };
function tabs(p) { tab = p; for (const b of $('bdTabs').children) b.setAttribute('aria-selected', b.dataset.p === p); for (const el of document.querySelectorAll('.bd-p')) el.hidden = el.id !== 'bdP-' + p; if (p !== 'cap') compassOff(); if (p === 'ck') ckDraw(); }
$('bdTabs').onclick = e => { const p = e.target.closest('button')?.dataset.p; if (p) tabs(p); };

/* ---------- Son et voix ---------- */
let ac = null;
function beep(ms = 180, f = 880) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = 'square'; g.gain.value = .25; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + ms / 1000); } catch (e) {} }
function say(t) { if (!S.voix || !('speechSynthesis' in window)) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) {} }
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
function voixDraw() { for (const b of document.querySelectorAll('.bdVoix')) { b.setAttribute('aria-pressed', S.voix); b.textContent = S.voix ? 'Voix : oui' : 'Voix : non'; } }
document.querySelectorAll('.bdVoix').forEach(b => b.onclick = () => { S.voix = !S.voix; save(); voixDraw(); });

/* ---------- Chrono de départ (procédure 5-4-1-0 ou 3-2-1-0) ---------- */
const C = { end: 0, run: false, last: null, tm: null };
function seq() { return S.dur === 5 ? [[300, 'Signal d’avertissement'], [240, 'Signal préparatoire'], [60, 'Dernière minute'], [0, 'Départ']] : [[180, 'Signal d’avertissement'], [120, 'Signal préparatoire'], [60, 'Dernière minute'], [0, 'Départ']]; }
function remain() { return C.run ? (C.end - Date.now()) / 1000 : S.dur * 60; }
function chDraw() { const r = remain(), neg = r < 0, s = Math.ceil(Math.abs(r) - (neg ? 1 : 0) * 0), a = neg ? Math.floor(-r) : Math.ceil(r);
  $('chT').textContent = (neg ? '+' : '') + `${Math.floor(a / 60)}:${pad(a % 60)}`;
  $('chT').classList.toggle('urg', !neg && C.run && r <= 60);
  const nx = seq().find(x => r > x[0]);
  $('chN').textContent = !C.run ? `Procédure ${S.dur}-${S.dur === 5 ? 4 : 2}-1-0` : neg ? 'Course en cours' : nx ? `${nx[1]} dans ${Math.ceil(r - nx[0])} s` : 'Départ !';
  $('chGo').textContent = C.run ? 'Arrêter' : 'Démarrer'; $('chSy').disabled = !C.run || r < 0;
  for (const b of $('chD').children) b.setAttribute('aria-pressed', +b.dataset.d === S.dur); }
function announce(sec) { // sec = secondes entières restantes, appelé une fois par seconde franchie
  if (sec > 0 && sec % 60 === 0) { beep(600, 660); vib(400); say(sec === 60 ? 'Une minute' : `${sec / 60} minutes`); return; }
  if (sec === 30 || sec === 20) { beep(250); say(`${sec} secondes`); return; }
  if (sec === 10) { beep(250); say('Dix'); return; }
  if (sec > 0 && sec <= 5) { beep(120, 1000); say(String(sec)); return; }
  if (sec === 0) { beep(900, 520); vib([300, 100, 300]); say('Partez !'); } }
function chTick() { const r = remain(), sec = Math.ceil(r); if (C.last !== null && sec < C.last) for (let s = C.last - 1; s >= sec; s--) if (s >= 0) announce(s); C.last = sec; chDraw(); }
function chStart() { C.end = Date.now() + S.dur * 60000; C.run = true; C.last = S.dur * 60; announce(S.dur * 60); clearInterval(C.tm); C.tm = setInterval(chTick, 100); chDraw(); }
function chStop() { C.run = false; clearInterval(C.tm); C.tm = null; chDraw(); }
$('chGo').onclick = () => C.run ? chStop() : chStart();
$('chSy').onclick = () => { if (!C.run) return; const r = remain(), m = Math.round(r / 60) * 60; C.end = Date.now() + m * 1000; C.last = m + 1; chTick(); say('Synchro'); };
$('chD').onclick = e => { const b = e.target.closest('button'); if (!b || C.run) return; S.dur = +b.dataset.d; save(); chDraw(); };

/* ---------- Compas ---------- */
const CARD = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
let hd = null, sx = 0, sy = 0, cmpOn = false, cmpT = null;
const card = h => CARD[Math.round(h / 22.5) % 16];
function rose() { let s = ''; for (let a = 0; a < 360; a += 10) { const l = a % 30 ? 8 : 16, R1 = 118, R2 = R1 - l, x1 = Math.sin(a * Math.PI / 180), y1 = -Math.cos(a * Math.PI / 180);
    s += `<line x1="${x1 * R1}" y1="${y1 * R1}" x2="${x1 * R2}" y2="${y1 * R2}" stroke="currentColor" stroke-width="${a % 90 ? 2 : 4}"/>`;
    if (a % 30 === 0) s += `<text x="${x1 * 86}" y="${y1 * 86 + 7}" text-anchor="middle" font-size="${a % 90 ? 16 : 24}" font-weight="700" fill="currentColor">${a % 90 ? a : ['N', 'E', 'S', 'O'][a / 90]}</text>`; }
  return s; }
$('cpSv').innerHTML = `<svg viewBox="-130 -130 260 260" aria-hidden="true"><g id="cpR">${rose()}</g><path d="M0 -128L-10 -108H10Z" fill="var(--bd-acc)"/></svg>`;
function setHeading(h) { if (h == null || isNaN(h)) return; h = ((h % 360) + 360) % 360;
  sx = sx * .7 + Math.sin(h * Math.PI / 180) * .3; sy = sy * .7 + Math.cos(h * Math.PI / 180) * .3; hd = ((Math.atan2(sx, sy) * 180 / Math.PI) + 360) % 360;
  if (Math.hypot(sx, sy) < .2) hd = h; cpDraw(); }
function cpDraw() { if (hd == null) return; const h = Math.round(hd) % 360;
  $('cpH').textContent = `${String(h).padStart(3, '0')}°`; $('cpC').textContent = card(h); document.getElementById('cpR')?.setAttribute('transform', `rotate(${-hd})`);
  if (S.cap != null) { let d = Math.round(hd - S.cap); d = ((d + 540) % 360) - 180; $('cpD').textContent = `Écart au cap mémorisé (${String(S.cap).padStart(3, '0')}°) : ${d > 0 ? '+' : ''}${d}°`; } else $('cpD').textContent = ''; }
function onOri(e) { const h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.absolute || e.type === 'deviceorientationabsolute') && e.alpha != null ? 360 - e.alpha : null; if (h != null) { clearTimeout(cmpT); $('cpS').textContent = 'Téléphone à plat, haut de l’écran vers l’étrave.'; setHeading(h); } }
async function compassOn() { $('cpS').textContent = 'Recherche du capteur…';
  try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') { $('cpS').textContent = 'Accès au capteur refusé : autorise-le dans les réglages du navigateur.'; return; } } } catch (e) {}
  if (!('DeviceOrientationEvent' in window)) { $('cpS').textContent = 'Pas de capteur d’orientation sur cet appareil.'; return; }
  cmpOn = true; window.addEventListener('deviceorientationabsolute', onOri); window.addEventListener('deviceorientation', onOri); $('cpGo').textContent = 'Couper le compas';
  cmpT = setTimeout(() => { if (hd == null) $('cpS').textContent = 'Aucune mesure reçue : cet appareil n’a pas de boussole, ou la page n’est pas ouverte en https.'; }, 3000); }
function compassOff() { if (!cmpOn) return; cmpOn = false; clearTimeout(cmpT); window.removeEventListener('deviceorientationabsolute', onOri); window.removeEventListener('deviceorientation', onOri); $('cpGo').textContent = 'Activer le compas'; }
$('cpGo').onclick = () => cmpOn ? compassOff() : compassOn();
$('cpM').onclick = () => { if (hd == null) { $('cpS').textContent = 'Active d’abord le compas.'; return; } S.cap = Math.round(hd) % 360; save(); cpDraw(); say(`Cap ${S.cap} mémorisé`); };
$('cpZ').onclick = () => { S.cap = null; save(); cpDraw(); };

/* ---------- Check-lists vocales ---------- */
const LISTS = [
 { id: 'app', t: 'Avant d’appareiller', it: ['Météo consultée, bulletin noté', 'Gilets capelés et réglés', 'Moteur : niveau d’huile vérifié', 'Moteur démarré : eau de refroidissement à l’échappement', 'VHF allumée, veille sur le canal 16', 'Hublots et panneaux fermés', 'Écoutes et drisses claires, winchs libres', 'Amarres et pare-battages prêts à rentrer', 'Équipage briefé : rôles et homme à la mer'] },
 { id: 'ris', t: 'Prendre un ris', it: ['Bateau au près, grand-voile déventée', 'Choquer le hale-bas', 'Reprendre la balancine si besoin', 'Affaler la drisse jusqu’au repère', 'Crocher l’œillet d’amure', 'Réétarquer la drisse', 'Border la bosse de ris', 'Relâcher la balancine, reprendre le hale-bas', 'Border l’écoute et repartir'] },
 { id: 'nuit', t: 'Avant la nuit', it: ['Feux de navigation allumés et vérifiés', 'Lampes frontales en lumière rouge, piles de rechange', 'Lignes de vie en place, longes à portée', 'Lampes flash des gilets vérifiées', 'Quarts organisés', 'Boisson chaude et en-cas prêts', 'Position notée au livre de bord', 'Vêtements chauds à portée'] },
 { id: 'port', t: 'Arrivée au port', it: ['Place demandée à la capitainerie', 'Voiles affalées et ferlées', 'Moteur en marche, vitesse réduite', 'Pare-battages du bon côté, à la bonne hauteur', 'Amarres avant, arrière et gardes prêtes et lovées', 'Gaffe à portée de main', 'Équipier prêt à descendre, sans jamais sauter', 'Rôles annoncés à l’équipage'] }
];
let ck = null, ci = 0, rec = null, listening = false;
function ckDraw() { $('bkL').innerHTML = LISTS.map(l => `<button data-l="${l.id}" aria-pressed="${ck && ck.id === l.id}">${l.t}${S.lists[l.id] ? ' ✓' : ''}</button>`).join('');
  if (!ck) { $('bkBox').innerHTML = '<p class="bd-mid">Choisis une check-list. Chaque point est lu à voix haute ; touche « Fait » ou dis « fait ».</p>'; return; }
  if (ci >= ck.it.length) { $('bkBox').innerHTML = `<p class="bd-big">✓ ${ck.t} : terminé</p><div class="row"><button class="bd-b" id="bkAg">Recommencer</button></div>`; $('bkAg').onclick = () => startList(ck.id); return; }
  $('bkBox').innerHTML = `<p class="bd-mid">${ck.t} · ${ci + 1} / ${ck.it.length}</p><p class="bd-big" id="bkIt">${ck.it[ci]}</p>
<div class="bd-row"><button class="bd-b bd-ok" id="bkOk">Fait ✓</button></div><div class="bd-row"><button class="bd-b" id="bkPv" ${ci ? '' : 'disabled'}>Précédent</button><button class="bd-b" id="bkRp">Relire</button></div>
<ol class="bd-ol">${ck.it.map((t, i) => `<li class="${i < ci ? 'ok' : i === ci ? 'on' : ''}">${t}</li>`).join('')}</ol>`;
  $('bkOk').onclick = next; $('bkPv').onclick = () => { if (ci) { ci--; ckDraw(); say(ck.it[ci]); } }; $('bkRp').onclick = () => say(ck.it[ci]); }
function startList(id) { ck = LISTS.find(l => l.id === id); ci = 0; ckDraw(); say(`${ck.t}. ${ck.it[0]}`); }
function next() { if (!ck || ci >= ck.it.length) return; ci++; beep(80, 1200);
  if (ci >= ck.it.length) { const first = !S.lists[ck.id]; S.lists[ck.id] = (S.lists[ck.id] || 0) + 1; save(); say(`${ck.t} : terminé.`); if (first) CB().gain(5, 'check-list terminée'); CB().check(); } else say(ck.it[ci]); ckDraw(); }
$('bkL').onclick = e => { const b = e.target.closest('button'); if (b) startList(b.dataset.l); };
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function stopListen() { listening = false; try { rec && rec.stop(); } catch (e) {} $('bkV').setAttribute('aria-pressed', 'false'); $('bkV').textContent = 'Commande vocale'; }
if (!SR) { $('bkV').hidden = true; $('bkVs').textContent = 'La commande vocale n’est pas disponible dans ce navigateur : utilise les boutons.'; }
else $('bkV').onclick = () => { if (listening) return stopListen();
  rec = new SR(); rec.lang = 'fr-FR'; rec.continuous = true; rec.interimResults = false;
  rec.onresult = e => { const t = e.results[e.results.length - 1][0].transcript.toLowerCase(); $('bkVs').textContent = `Entendu : « ${t.trim()} »`;
    if (/\b(fait|ok|okay|suivant|paré|pare|c'est bon|validé)\b/.test(t)) next(); else if (/répète|relis|encore/.test(t) && ck && ci < ck.it.length) say(ck.it[ci]); else if (/précédent|retour/.test(t)) $('bkPv')?.click(); };
  rec.onerror = e => { $('bkVs').textContent = e.error === 'not-allowed' ? 'Micro refusé : autorise-le dans le navigateur.' : 'Commande vocale interrompue (' + e.error + ').'; };
  rec.onend = () => { if (listening) try { rec.start(); } catch (e) { stopListen(); } };
  try { rec.start(); listening = true; $('bkV').setAttribute('aria-pressed', 'true'); $('bkV').textContent = 'Arrêter l’écoute'; $('bkVs').textContent = 'J’écoute : dis « fait », « répète » ou « précédent ». Nécessite souvent une connexion.'; } catch (e) { $('bkVs').textContent = 'Impossible de lancer le micro.'; } };

voixDraw(); chDraw(); theme();
window.Bord = { S, LISTS, setHeading, get hd() { return hd; }, chStart, chStop, remain, C };
})();
