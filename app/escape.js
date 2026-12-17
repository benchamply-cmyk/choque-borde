// Choque&Borde — escape game « Nuit de brume » : scénario original, énigmes de navigation pour rentrer au port.
(() => {
const $ = id => document.getElementById(id);
if (!$('escape')) return;
const KEY = 'voile-escape', WORD = 'ESCALE';
const blank = () => ({ on: false, k: 0, t0: 0, pen: 0, hints: 0, light: 0, best: 0, done: 0 });
const S = (() => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { return blank(); } })();
const save = () => { try { window.CBStorage.writeRaw(KEY, JSON.stringify(S)); } catch (e) {} };
const CB = () => window.CB || { gain() {}, check() {} };
const LIGHTS = [{ n: 3, p: 12, c: 'Fl(3) 12s' }, { n: 2, p: 6, c: 'Fl(2) 6s' }, { n: 4, p: 15, c: 'Fl(4) 15s' }];
const LNAMES = ['Phare de la Pointe du Gouet', 'Feu du Môle Nord', 'Phare de l’Île aux Sternes'];
const fmt = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`; };

/* Étapes : histoire, question, options (ou saisie), bonne réponse, explication, indice */
const STEPS = [
 { t: '22 h 40 · Le moteur cale', h: `<p>Retour de balade sur <b>Mistigri</b>, un voilier de 9 m. La nuit est tombée, le port est à 4 milles. Soudain le moteur tousse, puis cale.</p>
<p>Tu inspectes : la jauge de gazole est à moitié. Ce matin, le chef de bord a complété le réservoir avec un vieux bidon. Dans le bol transparent du <b>filtre décanteur</b>, une couche claire s’est déposée sous le gazole.</p>`,
   q: 'Que fais-tu en premier ?', o: ['Je purge l’eau du décanteur, puis l’air du circuit avant de relancer', 'J’insiste sur le démarreur jusqu’à ce qu’il reparte', 'J’ajoute de l’huile moteur', 'J’appelle le CROSS en Mayday'], a: 0,
   e: 'La couche claire, c’est de l’eau (plus lourde que le gazole). On la purge, puis on purge l’air. Insister au démarreur vide la batterie. Et ce n’est pas une détresse : pas de Mayday.', i: 'Qu’est-ce qui est plus lourd que le gazole et tombe au fond du bol ?',
   after: 'Le moteur repart… puis recale deux minutes plus tard : le filtre est colmaté et il n’y a pas de rechange. Il faudra rentrer <b>à la voile</b>.' },
 { t: '22 h 55 · Envoyer la toile', h: `<p>Le port est plein <b>nord</b> (000°). Le vent souffle du <b>nord-nord-est</b> (020°), 15 nœuds. La grand-voile est hissée, le génois déroulé.</p>`,
   q: 'Comment rejoindre le port ?', o: ['Cap au 000°, voiles bordées à fond', 'Louvoyer au près en tirant des bords, environ 45° de part et d’autre du vent', 'Vent arrière au 200° en attendant mieux', 'Affaler et attendre que le vent tourne'], a: 1,
   e: 'Le port est à 20° du vent : zone morte, impossible d’y aller tout droit. On remonte au près en zigzag, d’un bord sur l’autre.', i: 'Un voilier peut-il naviguer à 20° du vent ?' },
 { t: '23 h 20 · La brume tombe', h: `<p>Une nappe de brume avale les feux de la côte. On voit à peine l’étrave, à 200 m tout au plus. Il faut signaler ta présence à la corne de brume.</p>`,
   q: 'Quel signal émets-tu, en voilier sous voiles ?', o: ['Un son prolongé toutes les 2 minutes', 'Un son prolongé suivi de deux brefs, au moins toutes les 2 minutes', 'Deux sons prolongés toutes les 2 minutes', 'Une volée de cloche toutes les minutes'], a: 1,
   e: 'Un prolongé et deux brefs : voilier, navire non maître de sa manœuvre, à capacité de manœuvre restreinte… Un prolongé seul : navire à moteur faisant route. Deux prolongés : navire à moteur stoppé. La cloche : navire au mouillage.', i: 'Le signal du voilier est plus long que celui du navire à moteur faisant route.' },
 { t: '23 h 45 · Un feu dans la nuit', light: true, h: `<p>La brume se déchire un instant. Sur l’avant, un feu blanc. Observe-le bien et compte : combien d’éclats, et toutes les combien de secondes ?</p>`,
   q: 'Quel est ce feu ?', e: 'Les feux se reconnaissent à leur rythme : Fl(3) 12s signifie un groupe de 3 éclats qui se répète toutes les 12 secondes. Ça te donne ta position.', i: 'Compte les éclats d’un groupe, puis mesure le temps jusqu’au groupe suivant.' },
 { t: '00 h 05 · Le cap à suivre', h: `<p>Grâce au phare, tu fais le point. Sur la carte, la route vers l’entrée du chenal est le <b>035° vrai</b>. Le cartouche indique une <b>déclinaison de 3° Ouest</b>. La déviation du compas est négligeable.</p>`,
   q: 'Quel cap afficher au compas ? (en degrés)', num: 38, e: 'Cap compas = cap vrai − déclinaison. Déclinaison Ouest = négative : 035 − (−3) = 038°. Moyen mnémotechnique : « Ouest, on ajoute ».', i: 'Avec une déclinaison Ouest, le cap compas est plus grand que le cap vrai.' },
 { t: '00 h 30 · L’entrée du port', h: `<p>Voilà les feux du chenal : un feu <b style="color:var(--acc)">rouge</b> et un feu <b style="color:var(--tri)">vert</b>, à éclats. Tu rentres au port, en Europe (système de balisage A).</p>`,
   q: 'Comment passes-tu ?', o: ['Le rouge à ma gauche (bâbord), le vert à ma droite (tribord)', 'Le vert à ma gauche, le rouge à ma droite', 'Je laisse les deux feux du même côté', 'Je passe au plus près du rouge, peu importe le côté'], a: 0,
   e: 'En système A, en rentrant au port : rouge à bâbord, vert à tribord. Moyen mnémotechnique : « rouge, bâbord, retour ».', i: 'En France, en rentrant au port, le rouge est du côté bâbord.' }
];
const N = STEPS.length;
let tick = null, lt = null, lock = false;

function elapsed() { return S.on ? (Date.now() - S.t0) / 1000 + S.pen : 0; }
function flag(l) { return window.CULT ? window.CULT.flagSvg(l, 44) : `<b>${l}</b>`; }
function clock() { $('esT').textContent = S.on ? fmt(elapsed()) : ''; }
function stopLight() { clearTimeout(lt); lt = null; }
function runLight() { stopLight(); const L = LIGHTS[S.light], el = $('esL'); if (!el) return; const t0 = performance.now();
  const step = () => { const t = ((performance.now() - t0) / 1000) % L.p, on = t < L.n * 1.6 && t % 1.6 < .55; el.classList.toggle('on', on); lt = setTimeout(step, 80); }; step(); }

function draw() { stopLight(); lock = false;
  if (!S.on) { $('esBox').innerHTML = `<p>Une sortie qui tourne mal : panne, brume, nuit. Résous les énigmes de navigation pour ramener <b>Mistigri</b> au port. Chaque énigme résolue te donne un <b>pavillon</b> : ensemble, ils forment le nom du ponton où t’attend le gardien.</p>
<p class="small mut">Chrono en marche. Une erreur ajoute 30 s, un indice 60 s. La partie est sauvegardée si tu quittes l’app.</p>
${S.done ? `<p class="small">Meilleur temps : <b>${fmt(S.best)}</b> · ${S.done} sortie${S.done > 1 ? 's' : ''} réussie${S.done > 1 ? 's' : ''}.</p>` : ''}
<div class="row"><button class="p" id="esGo">Larguer les amarres</button></div>`; $('esGo').onclick = go; clock(); return; }
  const got = WORD.slice(0, S.k).split('');
  const bar = `<div class="es-got" aria-label="Pavillons récupérés">${WORD.split('').map((l, i) => i < S.k ? flag(l) : '<span class="es-x">?</span>').join('')}</div>`;
  if (S.k >= N) { $('esBox').innerHTML = `<h3>01 h 00 · Le ponton</h3><p>Mistigri glisse dans le port endormi. Le gardien t’a laissé un message : « Je vous attends au ponton dont le nom est écrit en pavillons sur vos fiches. »</p>${bar}
<label for="esW">Nom du ponton</label><div class="row"><input type="text" id="esW" autocomplete="off" style="max-width:220px;text-transform:uppercase"><button class="p" id="esOk">Valider</button><button id="esHi">Indice (+60 s)</button></div><p id="esE" class="small" role="status"></p>
<p class="small mut">Besoin du code ? Onglet <a href="#culture">Culture marine › Pavillons</a>.</p>`;
    $('esOk').onclick = () => { const v = window.CULT ? window.CULT.clean($('esW').value).replace(/ /g, '') : $('esW').value.toUpperCase().trim(); if (v === WORD) win(); else { S.pen += 30; save(); $('esE').innerHTML = '<b style="color:var(--acc)">Ce n’est pas ça.</b> +30 s.'; } };
    $('esW').onkeydown = e => { if (e.key === 'Enter') $('esOk').click(); };
    $('esHi').onclick = () => { S.pen += 60; S.hints++; save(); $('esE').textContent = `Le mot commence par ${WORD.slice(0, 2)} : c’est un arrêt dans un port, au cours d’un voyage.`; }; return; }
  const s = STEPS[S.k], L = LIGHTS[S.light];
  const opts = s.light ? LIGHTS.map((x, i) => `${x.c} · ${LNAMES[i]}`) : s.o;
  $('esBox').innerHTML = `<p class="small mut">Énigme ${S.k + 1} / ${N}</p><h3>${s.t}</h3>${s.h}${s.light ? '<div class="es-night"><span id="esL" class="es-lt" aria-hidden="true"></span><p class="small" style="color:#bcd">Observe le feu au moins 20 secondes.</p></div>' : ''}${bar}
<p><b>${s.q}</b></p>${s.num != null ? `<div class="row"><input type="text" inputmode="numeric" id="esN" style="max-width:140px" aria-label="Cap compas en degrés"><button class="p" id="esOk">Valider</button></div>` : `<div id="esO">${opts.map((t, i) => `<button class="opt" data-i="${i}">${t}</button>`).join('')}</div>`}
<p id="esE" role="status" style="margin-top:8px"></p><div class="row"><button id="esHi">Indice (+60 s)</button><button class="p" id="esNx" hidden>Continuer</button><button id="esAb">Abandonner</button></div>`;
  if (s.light) runLight();
  const good = () => { if (lock) return; lock = true; $('esE').innerHTML = `<b style="color:var(--tri)">Bien joué !</b> ${s.e}${s.after ? `<br>${s.after}` : ''}<br>Tu récupères le pavillon <b>${WORD[S.k]}</b>.`;
    $('esO')?.querySelectorAll('button').forEach(b => b.disabled = true); $('esHi').hidden = true; $('esNx').hidden = false; $('esNx').focus(); };
  const bad = () => { S.pen += 30; save(); $('esE').innerHTML = '<b style="color:var(--acc)">Raté, +30 s.</b> Réfléchis encore.'; };
  if (s.num != null) { $('esOk').onclick = () => { const v = parseInt(String($('esN').value).replace(/[^\d]/g, ''), 10); v === s.num ? good() : bad(); }; $('esN').onkeydown = e => { if (e.key === 'Enter') $('esOk').click(); }; }
  else $('esO').onclick = e => { const b = e.target.closest('button'); if (!b || lock) return; const i = +b.dataset.i, ok = s.light ? i === S.light : i === s.a; if (ok) { b.classList.add('right'); good(); } else { b.classList.add('wrong'); b.disabled = true; bad(); } };
  $('esHi').onclick = () => { S.pen += 60; S.hints++; save(); $('esE').textContent = 'Indice : ' + s.i; };
  $('esNx').onclick = () => { S.k++; save(); draw(); };
  $('esAb').onclick = () => { if ($('esAb').dataset.arm) { S.on = false; save(); draw(); } else { $('esAb').dataset.arm = 1; $('esAb').textContent = 'Confirmer l’abandon'; } };
}
function go() { Object.assign(S, { on: true, k: 0, t0: Date.now(), pen: 0, hints: 0, light: Math.floor(Math.random() * LIGHTS.length) }); save(); draw(); }
function win() { const t = elapsed(); S.on = false; S.done++; S.best = S.best ? Math.min(S.best, t) : t; save(); stopLight();
  CB().gain(S.hints ? 25 : 35, 'Escape game réussi'); CB().check();
  $('esBox').innerHTML = `<h3>Au port !</h3><p>Le gardien t’accueille avec un thé chaud. Mistigri est amarré au ponton <b>${WORD}</b>.</p><p class="big">${fmt(t)}</p><p class="small">${S.hints ? S.hints + ' indice' + (S.hints > 1 ? 's' : '') + ' utilisé' + (S.hints > 1 ? 's' : '') : 'Sans indice, bravo !'} · Meilleur temps : ${fmt(S.best)}</p><div class="row"><button class="p" id="esGo">Rejouer</button></div>`;
  $('esGo').onclick = go; clock(); }
if(window.CB_USE_LEGACY)tick=setInterval(clock,1000);
draw();
if(!window.CB_USE_LEGACY)stopLight();
document.addEventListener("cb-view-leave",e=>{if(e.detail.id==="escape"){clearInterval(tick);tick=null;stopLight();}});
document.addEventListener("cb-view-enter",e=>{if(e.detail.id==="escape"){clock();if(!tick)tick=setInterval(clock,1000);if($("esL"))runLight();}});
window.Escape = { S, STEPS, LIGHTS, WORD };
})();
