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
  // Module Permis : fiches, entraînement, examen blanc, calculs
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errs.push(`permis: ${e.message}`));
    await p.goto(url); await p.waitForTimeout(500);
    const nf = await p.locator('#pfThs button').count();
    for (let i = 0; i < nf; i++) await p.locator('#pfThs button').nth(i).click();
    ok(nf >= 10, `permis : ${nf} fiches consultées`);
    await p.click('#pfThs [data-f=bal]');
    ok(await p.locator('#pfF svg').count() >= 10, 'permis : marques de balisage dessinées');
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, 'permis : pas de débordement (fiches)');
    await p.click('#pfF [data-tr]');
    for (let i = 0; i < 10; i++) { await p.locator('#pfO button').first().click(); await p.click('#pfNext'); }
    ok(/Score/.test(await p.textContent('#pfQ')), 'permis : série d\'entraînement terminée');
    await p.click('#pfTabs [data-p=exam]'); await p.click('#pxGo');
    for (let i = 0; i < 40; i++) {
      await p.evaluate(() => { const bs = [...document.querySelectorAll('#pxO button')], t = document.querySelector('#pxBox h3').textContent, txt = bs.map(b => b.textContent);
        const q = PERMIS.QS.find(q => q[1] === t && q[2].every(o => txt.includes(o))); bs.find(b => b.textContent === q[2][q[3]]).click(); });
      await p.click('#pxV');
    }
    ok(/Reçu : 40 \/ 40/.test(await p.textContent('#pxBox h3')), 'permis : examen blanc réussi à 40/40');
    await p.click('#pxGo'); for (let i = 0; i < 40; i++) { await p.locator('#pxO button').first().click(); await p.click('#pxV'); }
    ok((await p.locator('#pxH tr').count()) === 3, 'permis : historique des 2 examens');
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, 'permis : pas de débordement (correction)');
    const bad = await p.evaluate(() => { const r = d => d * Math.PI / 180, out = [];
      for (const k of PermisCalc.types) for (let i = 0; i < 300; i++) { const c = PermisCalc.gen(k); if (!c.f.every(f => isFinite(f.v))) out.push(k + ' non fini');
        if (k === 'inv') { const m = c.q.match(/(\d{3})°/g).map(x => +x.slice(0, 3)), vs = +c.q.match(/(\d) nœuds/)[1], vc = +c.q.match(/à <b>([\d,]+) nœud/)[1].replace(',', '.');
          const rs = c.f[0].v, x = vs * Math.sin(r(rs)) + vc * Math.sin(r(m[1])), y = vs * Math.cos(r(rs)) + vc * Math.cos(r(m[1])), rf = (Math.atan2(x, y) * 180 / Math.PI + 360) % 360;
          if (Math.abs(((rf - m[0]) % 360 + 540) % 360 - 180) > 1.5 || Math.abs(Math.hypot(x, y) - c.f[1].v) > .05) out.push('inv incohérent : ' + c.q); } }
      return out; });
    ok(bad.length === 0, 'permis : générateurs de calculs cohérents' + (bad.length ? ' : ' + bad.slice(0, 3).join(' | ') : ''));
    await p.click('#pfTabs [data-p=calc]');
    const types = await p.evaluate(() => PermisCalc.types);
    for (const t of [...types, 'cap', 'dou']) {
      await p.selectOption('#pcT', t);
      const vals = await p.evaluate(() => PermisCalc.cur().f.map(f => String(Math.round(f.v * 100) / 100).replace('.', ',')));
      for (let i = 0; i < vals.length; i++) await p.fill(`#pcF input[data-k="${i}"]`, vals[i]);
      await p.click('#pcOk');
      ok(/Juste/.test(await p.textContent('#pcE')), `permis : calcul « ${t} » accepté`);
    }
    await p.click('#pcNew'); await p.fill('#pcF input[data-k="0"]', '9999'); await p.click('#pcOk');
    ok(/Pas tout/.test(await p.textContent('#pcE')), 'permis : mauvaise réponse corrigée');
    const pr = await p.evaluate(() => JSON.parse(localStorage.getItem('voile-prog')).b);
    ok(pr.cotier && pr.navigateur, 'permis : badges Côtier blanc et Navigateur');
    await p.click('#pfTabs [data-p=res]');
    ok(await p.locator('#pfR a[href^="https://"]').count() >= 10, 'permis : ressources affichées');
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
