// Test de l'aperçu mobile commentable : génère apercu/index.html, vérifie qu'il est autonome,
// qu'il contient toutes les sections de l'app (y compris les futures), sans erreur JS ni débordement.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const root = new URL('../', import.meta.url).pathname;
let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
try { execFileSync('python3', ['tools/apercu-mobile.py'], { cwd: root, stdio: 'pipe' }); ok(true, 'aperçu généré'); }
catch (e) { ok(false, 'aperçu généré : ' + e.stderr); process.exit(1); }
const app = readFileSync(root + 'app/index.html', 'utf8'), ap = readFileSync(root + 'apercu/index.html', 'utf8');
const ids = h => [...h.matchAll(/<section[^>]*\sid="([^"]+)"/g)].map(m => m[1]);
const manq = ids(app).filter(i => !ids(ap).includes(i));
ok(manq.length === 0, `aperçu : ${ids(app).length} sections de l'app présentes` + (manq.length ? ' — manquantes : ' + manq.join(', ') : ''));
const locaux = [...ap.matchAll(/<script\s+src="([^"]+)"/g)].map(m => m[1]).filter(s => !/^(https?:)?\/\//.test(s));
ok(locaux.length === 0, 'aperçu autonome : aucun script local externe' + (locaux.length ? ' : ' + locaux.join(', ') : ''));
ok(!/@media\s*\(max-width:\s*(39\d|[4-9]\d\d|\d{4,})px\)/.test(ap), 'aperçu : mises en page mobiles forcées');
const b = await chromium.launch(); const errs = [];
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + root + 'apercu/index.html'); await p.waitForTimeout(800);
  ok(await p.evaluate(() => document.body.getBoundingClientRect().width) <= 390, 'aperçu : cadré à 390 px sur grand écran');
  const vides = await p.evaluate(() => [...document.querySelectorAll('section[id]')].filter(s => s.offsetHeight < 40).map(s => s.id));
  ok(vides.length === 0, 'aperçu : toutes les sections affichées' + (vides.length ? ' — vides : ' + vides.join(', ') : ''));
  const larges = await p.evaluate(() => [...document.querySelectorAll('section[id]')].filter(s => s.scrollWidth > s.clientWidth + 1).map(s => s.id));
  ok(larges.length === 0, 'aperçu : aucune section ne déborde' + (larges.length ? ' : ' + larges.join(', ') : ''));
  // Modules chargés par scripts externes dans l'app (ex. Permis) : bien rendus dans l'aperçu
  ok(await p.locator('#pfThs button, #pfThs > *').count() > 0, 'aperçu : module Permis rendu');
  ok(await p.evaluate(() => document.getElementById('rgC').width > 0 && !!window.Regate), 'aperçu : simulateur de régate rendu');
  ok(await p.locator('#vrThs button').count() >= 8, 'aperçu : module Virtual Regatta rendu');
  ok(await p.evaluate(() => document.getElementById('arM').width > 0 && !!window.Armateur && document.querySelectorAll('#arOf .ar-o').length >= 3), 'aperçu : jeu Armateur rendu');
  ok(await p.evaluate(() => document.getElementById('tpC').width > 0 && document.querySelectorAll('#tpBox button[data-sc]').length === 3), 'aperçu : jeu Tempête rendu');
} finally { await b.close(); }
ok(errs.length === 0, 'aperçu : aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
process.exit(fail ? 1 : 0);
