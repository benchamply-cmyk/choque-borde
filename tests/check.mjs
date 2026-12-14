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
for (const f of ['sw.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png']) ok(existsSync(join(dir, f)), `${f} présent`);
try { const m = JSON.parse(readFileSync(join(dir, 'manifest.webmanifest'), 'utf8')); ok(m.name && m.icons?.length, 'manifest JSON valide'); } catch { ok(false, 'manifest JSON valide'); }
try { execFileSync(process.execPath, ['--check', join(dir, 'sw.js')]); ok(true, 'sw.js : syntaxe valide'); } catch (e) { ok(false, 'sw.js : ' + e.stderr); }
const body = html.replace(/<script>[\s\S]*?<\/script>/g, '');
const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
ok(dup.length === 0, 'aucun id en double' + (dup.length ? ' : ' + dup.join(', ') : ''));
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
