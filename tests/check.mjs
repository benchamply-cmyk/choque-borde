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
process.exit(fail ? 1 : 0);
