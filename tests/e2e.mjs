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
  // Défi du jour, analyse photo et assistant (appels IA simulés)
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errs.push(`ia: ${e.message}`));
    let sent = null;
    await p.route('**/api/analyse', async r => { sent = r.request().postDataJSON(); await r.fulfill({ json: { vue: 'Pied de mât', elements: [{ nom: 'Winch <b>', role: 'Démultiplie l\'effort', a_verifier: 'Doigts loin du tambour', certitude: 'sûr' }], securite: ['Manivelle retirée'], question: 'Combien de tours ?' } }); });
    await p.route('**/api/assistant', r => r.fulfill({ json: { reponse: 'On choque le hale-bas pour laisser monter la bôme.' } }));
    await p.goto(url); await p.waitForTimeout(500);
    await p.locator('#dfO button').first().click();
    ok(/demain/.test(await p.textContent('#dfE')), 'défi du jour : réponse enregistrée');
    ok(/1 jour/.test(await p.textContent('#dfS')), 'défi du jour : série à 1 jour');
    await p.setInputFiles('#phF', 'app/icon-192.png');
    await p.waitForSelector('#phR .note', { timeout: 5000 });
    ok(sent && /^data:image\/jpeg/.test(sent.image) && sent.bateau === 'mono', 'photo : réduite en JPEG et envoyée');
    ok((await p.innerHTML('#phR')).includes('Winch &lt;b&gt;'), 'photo : résultat affiché et échappé');
    await p.locator('#chSug button').first().click();
    await p.waitForSelector('.msg.cb', { timeout: 5000 });
    ok((await p.locator('.msg').count()) === 2, 'assistant : question et réponse affichées');
    await p.fill('#chI', 'Et en catamaran ?'); await p.click('#chB');
    await p.waitForFunction(() => document.querySelectorAll('.msg').length === 4);
    ok(true, 'assistant : conversation sur deux tours');
    await p.unroute('**/api/assistant'); await p.route('**/api/assistant', r => r.fulfill({ status: 503, json: { error: 'La clé API n\'est pas configurée sur Netlify (ANTHROPIC_API_KEY).' } }));
    await p.fill('#chI', 'Test erreur'); await p.click('#chB');
    await p.waitForFunction(() => /clé API/.test(document.getElementById('chS').textContent));
    ok((await p.inputValue('#chI')) === 'Test erreur', 'assistant : erreur affichée, question conservée');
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
