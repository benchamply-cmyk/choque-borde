// Test de bout en bout : charge l'app, parcourt les onglets en monocoque et catamaran,
// termine le quiz, vérifie l'absence d'erreur JS, puis le fonctionnement hors ligne.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
const port = 8766, url = `http://localhost:${port}/index.html`;
const srv = spawn('npx', ['--yes', 'http-server', 'app', '-p', String(port), '-s', '-c-1'], { stdio: 'ignore' });
await new Promise(r => setTimeout(r, 2500));
const errs = []; let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
const b = await chromium.launch();
try {
  for (const [w, h, name] of [[1280, 900, 'bureau'], [390, 844, 'mobile']]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => errs.push(`${name}: ${e.message}`));
    await p.goto(url); await p.waitForTimeout(600);
    for (const t of ['mono', 'cata']) {
      await p.click(`.seg button[data-t=${t}]`);
      for (const sel of ['#mTabs button', '#aTabs button', '#pTabs button', '#lTabs button', '[data-game]']) {
        const n = await p.locator(sel).count();
        for (let i = 0; i < n; i++) await p.locator(sel).nth(i).click();
      }
    }
    for (let i = 0; i < 40 && await p.locator('#qO button').count(); i++) { await p.locator('#qO button').first().click(); await p.click('#qNext'); }
    ok(/Score|maîtris/i.test(await p.textContent('#qQ')), `${name} : quiz terminé`);
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= w, `${name} : pas de débordement horizontal`);
    await p.close();
  }
  // Mini-jeux et situations : parties complètes
  {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
    p.on('pageerror', e => errs.push(`jeux: ${e.message}`));
    await p.goto(url); await p.waitForTimeout(500);
    await p.click('[data-game=piece]');
    for (let i = 0; i < 10; i++) await p.locator('#gSv .mk').nth(i).click();
    ok(/Score/.test(await p.textContent('#gQ')), 'Nomme la pièce : partie terminée');
    await p.click('[data-game=ordre]');
    for (let k = 0; k < 12 && await p.locator('#gPool button').count(); k++) await p.locator(`#gPool button[data-i="${k}"]`).click();
    ok(/Termin|Parfait/.test(await p.textContent('#gR')), 'Remets dans l\'ordre : partie terminée');
    await p.click('[data-game=amarre]');
    for (let i = 0; i < 5; i++) { await p.locator('#gO button').first().click(); await p.click('#gN'); }
    ok(/Score/.test(await p.textContent('#gQ')), 'Quelle amarre ? : partie terminée');
    await p.click('[data-game=barre]'); await p.click('#gGo');
    for (let i = 0; i < 10; i++) { await p.click('#gL'); await p.click('#gB'); }
    await p.waitForTimeout(31000);
    ok(/%/.test(await p.textContent('#gR')), 'Barre aux penons : partie terminée');
    for (let i = 0; i < 10; i++) { await p.locator('#scO button').nth(1).click(); await p.click('#scNext'); }
    const xp = await p.evaluate(() => JSON.parse(localStorage.getItem('voile-prog')).xp);
    ok(xp > 0, `points gagnés (${xp})`);
    const nb = await p.locator('.bd.on').count(); ok(nb >= 2, `badges débloqués (${nb}) : ` + await p.evaluate(() => localStorage.getItem('voile-prog')));
    await p.close();
  }
  const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(url); await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(800);
  ok(await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => !!r?.active)), 'service worker actif');
  await ctx.setOffline(true); await p.reload();
  ok((await p.textContent('h1'))?.length > 0, 'page servie hors ligne');
} finally { await b.close(); srv.kill(); }
ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
process.exit(fail ? 1 : 0);
