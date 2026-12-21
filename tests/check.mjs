// Vérifications statiques : script inline valide, fichiers PWA présents, manifest JSON valide.
import { readFileSync, existsSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const dir = new URL('../app/', import.meta.url).pathname;
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
const html = readFileSync(join(dir, 'index.html'), 'utf8');
ok(html.startsWith('<!DOCTYPE html>'), 'index.html commence par <!DOCTYPE html>');
ok(/<title>[^<]+<\/title>/.test(html), 'balise <title> présente');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const tmp = mkdtempSync(join(tmpdir(), 'cb-'));
scripts.forEach((s, i) => {
  const f = join(tmp, `s${i}.js`); writeFileSync(f, s);
  try { execFileSync(process.execPath, ['--check', f]); ok(true, `script inline ${i + 1} : syntaxe valide`); }
  catch (e) { ok(false, `script inline ${i + 1} : ${e.stderr}`); }
});
for (const f of ['sw.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'permis-data.js', 'permis.js', 'regate.js', 'vr.js', 'culture-data.js', 'culture.js', 'ouvent.js', 'escape.js', 'bord.js', 'armateur.js', 'tempete.js']) ok(existsSync(join(dir, f)), `${f} présent`);
try { const m = JSON.parse(readFileSync(join(dir, 'manifest.webmanifest'), 'utf8')); ok(m.name && m.icons?.length, 'manifest JSON valide'); } catch { ok(false, 'manifest JSON valide'); }
for (const [file,n,color] of [['icon-32.png',32,6],['icon-180.png',180,2],['icon-192.png',192,2],['icon-512.png',512,2],['icon-maskable.png',512,2],['brand/rope-horizon.png',536,6]]) {
 const p=readFileSync(join(dir,file));ok(p.readUInt32BE(16)===n&&p.readUInt32BE(20)===n&&p[25]===color,file+' : dimensions et canal alpha conformes');
}
const iconMarkup=readFileSync(join(dir,'index.html'),'utf8');
ok(iconMarkup.includes('rel="apple-touch-icon" href="icon-180.png" sizes="180x180"'),'icône Apple Touch 180 × 180 explicitement déclarée');
ok(iconMarkup.includes('rel="icon" href="icon-512.png" type="image/png" sizes="512x512"'),'icône haute résolution 512 × 512 déclarée');

try { execFileSync(process.execPath, ['--check', join(dir, 'sw.js')]); ok(true, 'sw.js : syntaxe valide'); } catch (e) { ok(false, 'sw.js : ' + e.stderr); }
const body = html.replace(/<script>[\s\S]*?<\/script>/g, '');
const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
ok(dup.length === 0, 'aucun id en double' + (dup.length ? ' : ' + dup.join(', ') : ''));
// Module Permis : syntaxe, mise en cache, données cohérentes
for (const f of ['permis-data.js', 'permis.js']) { try { execFileSync(process.execPath, ['--check', join(dir, f)]); ok(true, `${f} : syntaxe valide`); } catch (e) { ok(false, `${f} : ${e.stderr}`); } }
const sw = readFileSync(join(dir, 'sw.js'), 'utf8');
const offlineManifest = JSON.parse(readFileSync(join(dir, 'offline-manifest.js'), 'utf8').replace(/^globalThis.CB_OFFLINE=/,'').trim().replace(/;$/,''));
const cached = name => offlineManifest.assets.some(a => a.path === name);
ok(cached('permis-data.js') && cached('permis.js'), 'sw.js met en cache le module Permis');
{
  const g = { window: {} }; new Function('window', readFileSync(join(dir, 'permis-data.js'), 'utf8'))(g.window);
  const P = g.window.PERMIS, ths = new Set(P.FICHES.map(f => f.id));
  ok(P.QS.length >= 150, `permis : ${P.QS.length} questions`);
  const bad = P.QS.filter(q => !ths.has(q[0]) || !Array.isArray(q[2]) || q[2].length < 2 || !(q[3] >= 0 && q[3] < q[2].length) || !q[4] || new Set(q[2]).size !== q[2].length);
  ok(bad.length === 0, 'permis : questions bien formées' + (bad.length ? ' : ' + bad.map(q => q[1]).join(' | ') : ''));
  const txt = P.QS.map(q => q[1]); const dq = txt.filter((t, i) => txt.indexOf(t) !== i && !/^Vous voyez ces feux|^Cette marque/.test(t));
  ok(dq.length === 0, 'permis : pas de question en double' + (dq.length ? ' : ' + dq.join(' | ') : ''));
  ok(P.QS.filter(q => P.FICHES.find(f => f.id === q[0]).niv === 'c').length >= 40, 'permis : assez de questions côtières pour un examen blanc de 40');
  ok(P.RES.flatMap(g => g[1]).every(r => /^https:\/\//.test(r[1])), 'permis : liens de ressources en https');
}
// Régate et module Virtual Regatta : syntaxe, cache, simulation déterministe, codage du fantôme
for (const f of ['regate.js', 'vr.js']) { try { execFileSync(process.execPath, ['--check', join(dir, f)]); ok(true, `${f} : syntaxe valide`); } catch (e) { ok(false, `${f} : ${e.stderr}`); } }
ok(cached('regate.js') && cached('vr.js'), 'sw.js met en cache la régate et le module Virtual Regatta');
{
  const w = {}; new Function('window', 'document', 'location', 'history', readFileSync(join(dir, 'regate.js'), 'utf8'))(w, { getElementById: () => null }, {}, {});
  const G = w.Regate, seeds = [20261215, 123456, 42, 987654, 20270101];
  const runs = seeds.map(s => G.botRun(s));
  ok(runs.every(b => !b.dnf && b.t > 300 && b.t < 900), 'régate : le bot termine chaque course (' + runs.map(b => Math.round(b.t)).join(', ') + ' s)');
  ok(G.botRun(42).t === runs[2].t, 'régate : même graine, même course');
  const err = runs.map(b => { const d = G.dec(G.enc(b.trk)); return Math.max(...d.map((p, i) => Math.hypot(p[0] - b.trk[i][0], p[1] - b.trk[i][1]))); });
  ok(Math.max(...err) < 0.5, 'régate : fantôme codé sans dérive');
  ok(runs.every(b => G.enc(b.trk).length < 2000), 'régate : lien de défi de taille raisonnable');
  const up = G.best(12, true), dn = G.best(12, false);
  ok(up.twa > 38 && up.twa < 50 && dn.twa > 135 && dn.twa < 170 && dn.sail === 'spi', `polaire : près ${up.twa}°, portant ${dn.twa}° au spi`);
  ok(G.dec('*!') === null, 'régate : fantôme invalide refusé');
}
// v0.7 : culture marine, Où est le vent, escape game, mode à bord
for (const f of ['culture-data.js', 'culture.js', 'ouvent.js', 'escape.js', 'bord.js']) { try { execFileSync(process.execPath, ['--check', join(dir, f)]); ok(true, `${f} : syntaxe valide`); } catch (e) { ok(false, `${f} : ${e.stderr}`); } ok(cached(f), `sw.js met en cache ${f}`); ok(html.includes(`<script src="${f}"></script>`), `index.html charge ${f}`); }
ok(sw.includes("const V='cb-offline-'+M.release") && offlineManifest.schema===1, 'cache versionné par empreinte de release');
// v0.9 : jeux Armateur et Tempête
for (const f of ['armateur.js', 'tempete.js']) { try { execFileSync(process.execPath, ['--check', join(dir, f)]); ok(true, `${f} : syntaxe valide`); } catch (e) { ok(false, `${f} : ${e.stderr}`); } ok(cached(f), `sw.js met en cache ${f}`); ok(html.includes(`<script src="${f}"></script>`), `index.html charge ${f}`); }
{
  const w = {}; new Function('window', 'document', readFileSync(join(dir, 'regate.js'), 'utf8') + '\n' + readFileSync(join(dir, 'armateur.js'), 'utf8'))(w, { getElementById: () => null });
  const A = w.Armateur, res = [];
  ok(!!w.Polaire, 'armateur : réutilise les polaires du simulateur');
  for (const [a, b] of A.ROUTES) for (const [x, y] of [[a, b], [b, a]]) { const lv = Math.max(A.ILES[x].lv, A.ILES[y].lv); const r = A.rivalRun(A.parcours(x, y), lv); res.push([`${x}>${y}`, r.fail ? 999 : r.t / A.SIMX]); }
  const bad = res.filter(r => r[1] < 25 || r[1] > 130);
  ok(bad.length === 0, `armateur : chaque traversée bouclée par le pilote en 25 à 130 s réelles (${Math.round(Math.min(...res.map(r => r[1])))} à ${Math.round(Math.max(...res.map(r => r[1])))} s)` + (bad.length ? ' : ' + bad.map(r => r.join(' ')).join(', ') : ''));
  const C1 = A.parcours(0, 1), C2 = A.parcours(0, 1);
  ok(JSON.stringify(C1.gates) === JSON.stringify(C2.gates) && C1.W.tws === C2.W.tws, 'armateur : même route, même plan d’eau (fantôme comparable)');
  ok(A.ROUTES.every(([a, b]) => { const C = A.parcours(a, b); return C.obs.filter(o => o.roc).every(o => C.gates.every(g => Math.hypot(g.x - o.x, g.y - o.y) > o.R + 35)); }), 'armateur : aucune bouée posée sur un caillou');
  const st = A.navire(A.parcours(0, 1), 0, null, 0, false); ok(Math.abs(((st.h - st.tw.d) % 360 + 540) % 360 - 180) >= 30, 'armateur : jamais de départ bout au vent');
  const reach = new Set([0]); let more = true; while (more) { more = false; for (const [a, b] of A.ROUTES) for (const [x, y] of [[a, b], [b, a]]) if (reach.has(x) && !reach.has(y)) { reach.add(y); more = true; } }
  ok(reach.size === A.ILES.length && A.ILES.some(i => i.lv === 3), 'armateur : toutes les îles accessibles, Cap Lointain réservé au grand voilier');
}
{
  const t = readFileSync(join(dir, 'tempete.js'), 'utf8');
  ok((t.match(/\{ id: '/g) || []).length === 3, 'tempête : 3 scénarios');
  ok(/MAYDAY est réservé au danger grave et imminent/.test(t) && /PAN PAN/.test(t) && /canal 16/.test(t), 'tempête : PAN PAN / MAYDAY / canal 16 corrects');
}
{
  const w = {}; new Function('window', readFileSync(join(dir, 'culture-data.js'), 'utf8'))(w); const C = w.CULTURE;
  const ex = C.DICO.map(d => d[0]);
  ok(C.DICO.length >= 40 && C.DICO.every(d => d.length === 4 && d.every(x => typeof x === 'string' && x.length > 3)), `dico : ${C.DICO.length} expressions complètes`);
  ok(new Set(ex).size === ex.length, 'dico : pas d\'expression en double');
  const ids = new Set(C.LEG.map(l => l.id));
  ok(C.LEG.length >= 8 && C.LEG.every(l => l.src.length && l.src.every(s => /^https:\/\//.test(s[1]))), `légendes : ${C.LEG.length} fiches sourcées en https`);
  ok(C.LEGQ.length >= 12 && C.LEGQ.every(q => q[1].length === 4 && q[2] >= 0 && q[2] < 4 && new Set(q[1]).size === 4 && ids.has(q[4]) && q[3]), `légendes : ${C.LEGQ.length} questions bien formées`);
  ok(C.PAV.map(p => p[0]).join('') === 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' && C.PAV.every(p => p[1] && p[2]), 'pavillons : 26 lettres de A à Z avec nom et sens');
  const cu = readFileSync(join(dir, 'culture.js'), 'utf8');
  ok([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].every(l => new RegExp(`\\n ${l}: `).test(cu)), 'pavillons : un dessin pour chaque lettre');
  ok(C.PAVSRC.every(s => /^https:\/\//.test(s[1])), 'pavillons : sources en https');
  const es = readFileSync(join(dir, 'escape.js'), 'utf8');
  ok((es.match(/\n \{ t: '/g) || []).length === "ESCALE".length, 'escape game : une énigme par lettre du mot final');
  ok(/num: 38/.test(es) && 35 - (-3) === 38, 'escape game : cap compas = cap vrai − déclinaison (035° et 3° W → 038°)');
}
// Fonctions Netlify : syntaxe et validation des entrées (sans clé API, aucun appel réseau)
const fdir = new URL('../netlify/functions/', import.meta.url).pathname;
const savedKey = process.env.ANTHROPIC_API_KEY; delete process.env.ANTHROPIC_API_KEY;
const post = (u, body, headers = {}) => new Request('https://x.test' + u, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
const fa = (await import(join(fdir, 'analyse.mjs'))).default, fb = (await import(join(fdir, 'assistant.mjs'))).default;
ok((await fa(post('/api/analyse', {}))).status === 400, 'analyse : refuse une requête sans photo');
ok((await fa(post('/api/analyse', { image: 'x'.repeat(3_000_001) }))).status === 413, 'analyse : refuse une photo trop lourde');
ok((await fa(post('/api/analyse', { image: 'abc', bateau:'mono', consent:true }))).status === 503, 'analyse : message clair sans clé API');
ok((await fb(post('/api/assistant', { messages: [] }))).status === 400, 'assistant : refuse une conversation vide');
ok((await fb(post('/api/assistant', { consent:true, history:false, context:{module:null,level:null,bateau:null,revision:false}, messages: [{ role: 'user', content: 'Bonjour' }] }))).status === 503, 'assistant : message clair sans clé API');
ok((await fb(post('/api/assistant', {}, { origin: 'https://autre.test' }))).status === 403, 'assistant : refuse une autre origine');
ok((await fa(new Request('https://x.test/api/analyse'))).status === 405, 'analyse : refuse GET');
// Quotas IA côté serveur (magasin en mémoire, sans Netlify)
{
  const Q = await import(join(fdir, '../lib/quota.mjs'));
  Q._setStore(null);
  ok(Math.abs(Q.cost('claude-opus-5-5', { input_tokens: 1000, output_tokens: 1000 }) - 0.024) < 1e-9, 'quota : coût Opus 5.5 (1 k entrée + 1 k sortie = 0,024 $)');
  ok(Q.cost('claude-haiku-5-5', { input_tokens: 1000, output_tokens: 1000 }) < 0.001, 'quota : coût Haiku 5.5 très inférieur');
  const req = ip => new Request('https://x.test/api/assistant', { method: 'POST', headers: { 'x-nf-client-connection-ip': ip } });
  process.env.QUOTA_QUESTIONS = '2';
  const a1 = await Q.check('question', req('1.2.3.4')); await a1.commit({ input_tokens: 100, output_tokens: 100 }, 'claude-opus-5-5');
  const a2 = await Q.check('question', req('1.2.3.4')); await a2.commit({ input_tokens: 100, output_tokens: 100 }, 'claude-opus-5-5');
  const a3 = await Q.check('question', req('1.2.3.4'));
  ok(a1.ok && a1.restant === 1 && a2.ok && a2.restant === 0 && !a3.ok && a3.status === 429 && /2 questions du jour/.test(a3.error), 'quota : 2 questions par jour puis refus clair');
  ok((await Q.check('question', req('5.6.7.8'))).ok && (await Q.check('photo', req('1.2.3.4'))).ok, 'quota : compté par personne et par type');
  const big = await Q.check('photo', req('9.9.9.9')); await big.commit({ input_tokens: 0, output_tokens: 300000 }, 'claude-opus-5-5');
  const b2 = await Q.check('question', req('8.8.8.8'));
  ok(!b2.ok && /budget IA du (jour|mois)/.test(b2.error), 'quota : budget global épuisé, tout le monde est bloqué');
  // Fonction complète : refus 429 avant tout appel à l'API
  ok((await fb(post('/api/assistant', { consent:true, history:false, context:{module:null,level:null,bateau:null,revision:false}, messages: [{ role: 'user', content: 'Bonjour' }] }, { 'x-nf-client-connection-ip': '1.2.3.4' }))).status === 429, 'assistant : quota atteint → 429 sans appel à l\'API');
  // Tableau de suivi : lecture seule, compteurs de la personne, aucune IP renvoyée
  const fc = (await import(join(fdir, 'conso.mjs'))).default;
  const get = (ip, h = {}) => new Request('https://x.test/api/conso', { headers: { 'x-nf-client-connection-ip': ip, ...h } });
  const rc = await fc(get('1.2.3.4')), c = await rc.json(), raw = JSON.stringify(c);
  ok(rc.status === 200 && c.moi.questions.utilisees === 2 && c.moi.questions.max === 2 && c.moi.photos.utilisees === 0 && c.moi.photos.max === 2, 'conso : quotas de la personne relus');
  ok(c.jour.usd > 0 && c.jour.plafond === 0.5 && c.mois.plafond === 4.5 && c.mois.appels === 3, 'conso : dépense du jour et du mois face aux plafonds');
  ok(!/1\.2\.3\.4|ip\//.test(raw) && !/[0-9a-f]{32}/.test(raw), 'conso : aucune IP ni empreinte renvoyée');
  ok((await (await fc(get('7.7.7.7'))).json()).moi.questions.utilisees === 0, 'conso : autre personne, compteurs à zéro');
  ok((await fc(new Request('https://x.test/api/conso', { method: 'POST' }))).status === 405, 'conso : lecture seule (POST refusé)');
  ok((await fc(get('1.2.3.4', { origin: 'https://autre.test' }))).status === 403, 'conso : refuse une autre origine');
  delete process.env.QUOTA_QUESTIONS; Q._setStore(null);
}
if (savedKey) process.env.ANTHROPIC_API_KEY = savedKey;
process.exit(fail ? 1 : 0);
