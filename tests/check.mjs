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
for (const f of ['sw.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png', 'permis-data.js', 'permis.js']) ok(existsSync(join(dir, f)), `${f} présent`);
try { const m = JSON.parse(readFileSync(join(dir, 'manifest.webmanifest'), 'utf8')); ok(m.name && m.icons?.length, 'manifest JSON valide'); } catch { ok(false, 'manifest JSON valide'); }
try { execFileSync(process.execPath, ['--check', join(dir, 'sw.js')]); ok(true, 'sw.js : syntaxe valide'); } catch (e) { ok(false, 'sw.js : ' + e.stderr); }
const body = html.replace(/<script>[\s\S]*?<\/script>/g, '');
const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
ok(dup.length === 0, 'aucun id en double' + (dup.length ? ' : ' + dup.join(', ') : ''));
// Module Permis : syntaxe, mise en cache, données cohérentes
for (const f of ['permis-data.js', 'permis.js']) { try { execFileSync(process.execPath, ['--check', join(dir, f)]); ok(true, `${f} : syntaxe valide`); } catch (e) { ok(false, `${f} : ${e.stderr}`); } }
const sw = readFileSync(join(dir, 'sw.js'), 'utf8');
ok(sw.includes("'permis-data.js'") && sw.includes("'permis.js'"), 'sw.js met en cache le module Permis');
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
// Fonctions Netlify : syntaxe et validation des entrées (sans clé API, aucun appel réseau)
const fdir = new URL('../netlify/functions/', import.meta.url).pathname;
const savedKey = process.env.ANTHROPIC_API_KEY; delete process.env.ANTHROPIC_API_KEY;
const post = (u, body, headers = {}) => new Request('https://x.test' + u, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body) });
const fa = (await import(join(fdir, 'analyse.mjs'))).default, fb = (await import(join(fdir, 'assistant.mjs'))).default;
ok((await fa(post('/api/analyse', {}))).status === 400, 'analyse : refuse une requête sans photo');
ok((await fa(post('/api/analyse', { image: 'x'.repeat(3_000_001) }))).status === 413, 'analyse : refuse une photo trop lourde');
ok((await fa(post('/api/analyse', { image: 'abc' }))).status === 503, 'analyse : message clair sans clé API');
ok((await fb(post('/api/assistant', { messages: [] }))).status === 400, 'assistant : refuse une conversation vide');
ok((await fb(post('/api/assistant', { messages: [{ role: 'user', content: 'Bonjour' }] }))).status === 503, 'assistant : message clair sans clé API');
ok((await fb(post('/api/assistant', {}, { origin: 'https://autre.test' }))).status === 403, 'assistant : refuse une autre origine');
ok((await fa(new Request('https://x.test/api/analyse'))).status === 405, 'analyse : refuse GET');
if (savedKey) process.env.ANTHROPIC_API_KEY = savedKey;
process.exit(fail ? 1 : 0);
