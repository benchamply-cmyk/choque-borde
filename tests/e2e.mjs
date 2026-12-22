import {avecCompte} from './compte.mjs';
// Test de bout en bout : charge l'app, parcourt les onglets en monocoque et catamaran,
// termine le quiz, vérifie l'absence d'erreur JS, puis le fonctionnement hors ligne.
import { chromium } from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../app/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain'};
const srv=createServer((req,res)=>{
 let path=new URL(req.url,'http://localhost').pathname;if(path.endsWith('/'))path+='index.html';
 const file=resolve(root,'.'+path);
 if(!file.startsWith(resolve(root)+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(readFileSync(file));
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const port=srv.address().port, url='http://127.0.0.1:'+port+'/index.html';
const errs = []; let fail = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
const b = avecCompte(await chromium.launch());
const legacyPage=async opts=>{const p=await b.newPage(opts);await p.addInitScript(()=>{window.__CB_LEGACY=true;});return p;};
try {
  for (const [w, h, name] of [[1280, 900, 'bureau'], [390, 844, 'mobile']]) {
    const p = await legacyPage({ viewport: { width: w, height: h } });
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
    const p = await legacyPage({ viewport: { width: 1280, height: 900 } });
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
  // Accueil tableau de bord (v0.8)
  {
    const p = await legacyPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errs.push(`accueil: ${e.message}`));
    await p.goto(url); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.querySelector('section[id]').id === 'accueil' && !!document.querySelector('#accueil #dfC') && !!document.querySelector('#accueil h1')), 'accueil : première section, titre et défi du jour');
    ok(await p.locator('#accueil a.ac-tile').count() === 3, 'accueil : tuiles Permis, Jeux, Régate');
    ok(await p.locator('#acTh button').count() === 6, 'accueil : 6 thèmes');
    await p.click('#acTh [data-th=jo]');
    const jo = await p.locator('#acP a').evaluateAll(a => a.map(x => x.hash));
    ok(['#jeux', '#regate', '#escape'].every(h => jo.includes(h)), 'accueil : le thème Jouer liste les jeux');
    await p.click('#acTh [data-th=jo]'); ok(await p.locator('#acP').isHidden(), 'accueil : thème refermé au second appui');
    await p.click('#nav a[data-th=ap]'); ok((await p.locator('#acP a').count()) >= 10 && await p.getAttribute('#acTh [data-th=ap]', 'aria-expanded') === 'true', 'accueil : la nav ouvre le thème Apprendre');
    const all = await p.evaluate(() => [...document.querySelectorAll('section[id]')].map(s => s.id).filter(id => id !== 'accueil'));
    const listed = await p.evaluate(() => { const r = []; for (const b of document.querySelectorAll('#acTh button')) { b.click(); r.push(...[...document.querySelectorAll('#acP a')].map(a => a.hash.slice(1))); } return r; });
    const miss = all.filter(id => !listed.includes(id)); ok(miss.length === 0, 'accueil : chaque section est rangée dans un thème' + (miss.length ? ' : ' + miss.join(', ') : ''));
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, 'accueil : pas de débordement');
    await p.close();
  }
  // Défi du jour, analyse photo et assistant (appels IA simulés)
  {
    const p = await legacyPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errs.push(`ia: ${e.message}`));
    let sent = null;
    await p.route('**/api/analyse', async r => { sent = r.request().postDataJSON(); await r.fulfill({ json: { vue: 'Pied de mât', elements: [{ nom: 'Winch <b>', role: 'Démultiplie l\'effort', a_verifier: 'Doigts loin du tambour', certitude: 'sûr' }], securite: ['Manivelle retirée'], question: 'Combien de tours ?' } }); });
    await p.route('**/api/assistant', r => r.fulfill({ json: { reponse: 'On choque le hale-bas pour laisser monter la bôme.' } }));
    await p.goto(url); await p.waitForTimeout(500);
    await p.locator('#dfO button').first().click();
    ok(/demain/.test(await p.textContent('#dfE')), 'défi du jour : réponse enregistrée');
    ok(/1 jour/.test(await p.textContent('#dfS')), 'défi du jour : série à 1 jour');
    await p.setInputFiles('#phF', 'app/icon-192.png'); await p.waitForSelector('#phRetry'); await p.check('#phConsent'); await p.click('#phRetry');
    await p.waitForSelector('#phR .note', { timeout: 5000 });
    ok(sent && /^data:image\/jpeg/.test(sent.image) && sent.bateau === 'mono', 'photo : réduite en JPEG et envoyée');
    ok((await p.innerHTML('#phR')).includes('Winch &lt;b&gt;'), 'photo : résultat affiché et échappé');
    await p.locator('#chSug button').first().click(); await p.check('#chConsent'); await p.click('#chB');
    await p.waitForSelector('.msg.cb', { timeout: 5000 });
    ok((await p.locator('.msg').count()) === 2, 'assistant : question et réponse affichées');
    await p.fill('#chI', 'Et en catamaran ?'); await p.check('#chHistory'); await p.check('#chConsent'); await p.click('#chB');
    await p.waitForFunction(() => document.querySelectorAll('.msg').length === 4);
    ok(true, 'assistant : conversation sur deux tours');
    await p.unroute('**/api/assistant'); await p.route('**/api/assistant', r => r.fulfill({ status: 503, json: { error: 'La clé API n\'est pas configurée sur Netlify (ANTHROPIC_API_KEY).' } }));
    await p.fill('#chI', 'Test erreur'); await p.check('#chConsent'); await p.click('#chB');
    await p.waitForFunction(() => /clé API/.test(document.getElementById('chS').textContent));
    ok((await p.inputValue('#chI')) === 'Test erreur', 'assistant : erreur affichée, question conservée');
    // Suivi de la conso IA
    await p.route('**/api/conso', r => r.fulfill({ json: { jour: { usd: 0.42, appels: 9, plafond: 0.5 }, mois: { usd: 1.2, appels: 40, plafond: 4.5 }, moi: { questions: { utilisees: 3, max: 8 }, photos: { utilisees: 2, max: 2 } }, modele: 'claude-sonnet-5-5' } }));
    await p.click('#iaR'); await p.waitForSelector('#iaB .ia-g');
    const ia = await p.textContent('#iaB');
    ok(/0,42 \$ \/ 0,50 \$/.test(ia) && /1,20 \$ \/ 4,50 \$/.test(ia) && /3 \/ 8/.test(ia) && /Sonnet 5\.5/.test(ia), 'conso IA : budgets et quotas affichés');
    ok(await p.locator('#iaB .ia-m i.x').count() === 1 && await p.locator('#iaB .ia-m i.w').count() === 1, 'conso IA : jauges orange (≥ 75 %) et rouge (plafond atteint)');
    await p.unroute('**/api/conso'); await p.route('**/api/conso', r => r.fulfill({ status: 404, body: '' }));
    await p.click('#iaR'); await p.waitForFunction(() => /version en ligne/.test(document.getElementById('iaB').textContent));
    ok(true, 'conso IA : message clair hors Netlify');
    await p.close();
  }
  // Module Permis : fiches, entraînement, examen blanc, calculs
  {
    const p = await legacyPage({ viewport: { width: 390, height: 844 } });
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
  // Simulateur de régate : course complète (pilote automatique accéléré), défi par lien, fantôme
  {
    const p = await legacyPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errs.push(`régate: ${e.message}`));
    await p.goto(url); await p.waitForTimeout(500);
    await p.fill('#rgNom', 'Ben'); await p.locator('#rgNom').dispatchEvent('change');
    ok(await p.getAttribute('#rgV [data-v="10"]', 'aria-pressed') === 'true' && await p.evaluate(() => Regate.debug.vit) === 10, 'régate : temps ×10 par défaut');
    await p.click('#rgV [data-v="5"]'); ok(await p.evaluate(() => JSON.parse(localStorage.getItem('voile-regate')).vit) === 5, 'régate : vitesse ×5 choisie et mémorisée');
    await p.click('#rgGo');
    await p.click('#rgVc'); ok(/×10/.test(await p.textContent('#rgVc')) && await p.evaluate(() => Regate.debug.B.tr) === 10, 'régate : vitesse changée en course, barre adaptée');
    await p.click('#rgVc'); ok(/×20/.test(await p.textContent('#rgVc')), 'régate : passage en ×20');
    ok(await p.locator('#rgCtl').isVisible(), 'régate : commandes affichées pendant la course');
    await p.click('#rgSail'); await p.click('#rgReg'); await p.click('#rgT');
    await p.locator('#rgL').dispatchEvent('pointerdown'); await p.waitForTimeout(200); await p.locator('#rgL').dispatchEvent('pointerup');
    await p.evaluate(() => { Regate.debug.auto = true; Regate.debug.fast = 300; });
    await p.waitForSelector('#rgEnd:not([hidden])', { timeout: 30000 });
    ok(/Arrivée en \d+ min/.test(await p.textContent('#rgR')), 'régate : arrivée et chrono');
    ok(!(await p.locator('#rgCtl').isVisible()), 'régate : commandes masquées après l\'arrivée');
    const link = await p.inputValue('#rgLink');
    ok(/\?r=\d+&n=Ben&t=\d+&x=20&g=[\w-]+#regate$/.test(link), 'régate : lien de défi généré');
    ok((await p.evaluate(() => JSON.parse(localStorage.getItem('voile-prog')).b)).regatier, 'régate : badge Régatier');
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, 'régate : pas de débordement');
    const q = await b.newContext({ viewport: { width: 390, height: 844 } }); const p2 = await q.newPage(); await p2.addInitScript(()=>{window.__CB_LEGACY=true;});
    p2.on('pageerror', e => errs.push(`défi: ${e.message}`));
    await p2.goto(link.replace(/^https?:\/\/[^/]+/, `http://127.0.0.1:${port}`).replace('Ben', 'Ami%20%3Cb%3E')); await p2.waitForTimeout(700);
    ok(/joué en temps ×20/.test(await p2.textContent('#rgDefi')), 'défi : vitesse de l\'ami indiquée');
    ok(/Défi reçu/.test(await p2.textContent('#rgDefi')) && (await p2.innerHTML('#rgDefi')).includes('Ami &lt;b&gt;'), 'défi : bandeau affiché et échappé');
    ok(!/\?r=/.test(p2.url()), 'défi : adresse nettoyée');
    ok(await p2.evaluate(() => JSON.parse(localStorage.getItem('voile-regate')).riv[Object.keys(JSON.parse(localStorage.getItem('voile-regate')).riv)[0]].length === 1), 'défi : temps de l\'ami enregistré');
    await p2.click('#rgGo'); await p2.evaluate(() => { Regate.debug.fast = 50; }); await p2.waitForTimeout(400);
    await p2.click('#rgP'); ok(/Reprendre/.test(await p2.textContent('#rgP')), 'défi : pause');
    await p2.click('#rgStop'); ok(await p2.locator('#rgPre').isVisible(), 'défi : abandon, retour au départ');
    ok((await p2.locator('#rgG option').allTextContents()).some(t => /Ami <b>/.test(t)), 'défi : ami proposé comme fantôme');
    await q.close();
    // Module Virtual Regatta
    const nf = await p.locator('#vrThs button').count();
    for (let i = 0; i < nf; i++) await p.locator('#vrThs button').nth(i).click();
    ok(nf >= 8, `VR : ${nf} fiches consultées`);
    await p.click('#vrTabs [data-p=pol]'); await p.fill('#vrTwa', '150'); await p.selectOption('#vrSail', 'spi');
    ok(/sous le vent/.test(await p.textContent('#vrPR')), 'VR : polaire interactive au portant');
    await p.click('#vrTabs [data-p=ex]');
    const types = await p.evaluate(() => Object.keys(VR.EX));
    for (let i = 0; i < 12; i++) {
      await p.selectOption('#vrExT', types[i % types.length]); await p.click('#vrExN');
      const c = await p.evaluate(() => ({ f: VR.cur.f && VR.cur.f.map(x => String(Math.round(x[1] * 10) / 10).replace('.', ',')), a: VR.cur.a }));
      if (c.f) { for (let k = 0; k < c.f.length; k++) await p.fill(`#vrExF input[data-k="${k}"]`, c.f[k]); await p.click('#vrExOk'); }
      else await p.click(`#vrExF button[data-i="${c.a}"]`);
      ok(/Juste/.test(await p.textContent('#vrExE')), `VR : exercice « ${types[i % types.length]} » juste`);
    }
    await p.click('#vrTabs [data-p=qz]');
    for (let i = 0; i < 10; i++) { await p.click('#vrQO button[data-i="0"]'); await p.click('#vrQN'); }
    ok(/Score : 10 \/ 10/.test(await p.textContent('#vrQ')), 'VR : quiz 10/10');
    ok((await p.evaluate(() => JSON.parse(localStorage.getItem('voile-prog')).b)).routeur, 'VR : badge Routeur');
    await p.click('#vrTabs [data-p=liens]');
    ok(await p.locator('#vrP-liens a[href^="https://"]').count() >= 5, 'VR : liens affichés');
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, 'VR : pas de débordement');
    await p.close();
  }
  // v0.7 : Où est le vent, escape game, culture marine, mode à bord
  {
    const p = await legacyPage({ viewport: { width: 390, height: 844 } });
    p.on('pageerror', e => errs.push(`v0.7: ${e.message}`));
    await p.goto(url); await p.waitForTimeout(500);
    const dirs = [0, 45, 90, 135, 180, 225, 270, 315];
    for (let i = 0; i < 10; i++) {
      const q = await p.evaluate(() => ({ w: OuVent.q.w, i: OuVent.AL.findIndex(x => x[1] === OuVent.q.name) }));
      const a = dirs.reduce((m, d) => Math.min(Math.abs(d - q.w), 360 - Math.abs(d - q.w)) < Math.min(Math.abs(m - q.w), 360 - Math.abs(m - q.w)) ? d : m, 0);
      await p.click(`#ovD button[data-a="${a}"]`);
      await p.click(`#ovA button[data-i="${q.i}"]`); await p.click('#ovN');
    }
    ok(/Score : 20 \/ 20/.test(await p.textContent('#ovQ')), 'Où est le vent : série 20/20');
    // tap sur le cercle : reconnu
    await p.click('#ovR'); const box = await p.locator('#ovSvg svg').boundingBox();
    const w = await p.evaluate(() => OuVent.q.w), R = Math.PI / 180;
    await p.mouse.click(box.x + box.width / 2 + Math.sin(w * R) * box.width * .43, box.y + box.height / 2 - Math.cos(w * R) * box.height * .43);
    ok(/Bien vu/.test(await p.textContent('#ovQ')), 'Où est le vent : toucher le cercle fonctionne');
    // Escape game complet
    await p.click('#esGo');
    for (let k = 0; k < 6; k++) {
      const s = await p.evaluate(k => { const st = Escape.STEPS[k]; return { num: st.num ?? null, a: st.light ? Escape.S.light : st.a }; }, k);
      if (k === 0) { await p.click('#esO button[data-i="1"]'); ok(/\+30 s/.test(await p.textContent('#esE')), 'escape : erreur pénalisée'); }
      if (k === 1) { await p.click('#esHi'); ok(/Indice/.test(await p.textContent('#esE')), 'escape : indice'); }
      if (s.num != null) { await p.fill('#esN', String(s.num)); await p.click('#esOk'); } else await p.click(`#esO button[data-i="${s.a}"]`);
      ok(/Bien joué/.test(await p.textContent('#esE')), `escape : énigme ${k + 1} résolue`);
      await p.click('#esNx');
    }
    ok(await p.locator('.es-got svg').count() === 6, 'escape : 6 pavillons récupérés');
    await p.fill('#esW', 'escale'); await p.click('#esOk');
    ok(/Au port/.test(await p.textContent('#esBox')), 'escape : partie gagnée');
    // Culture : dico
    await p.click('#cuDk'); ok(/Retenue/.test(await p.textContent('#cuDk')), 'dico : expression retenue');
    await p.fill('#cuDf', 'galère'); ok(await p.locator('#cuDl button').count() >= 2, 'dico : recherche');
    await p.locator('#cuDl button').first().click(); ok(/galère/i.test(await p.textContent('#cuDj')), 'dico : ouverture depuis la liste');
    // Légendes
    await p.click('#cuTabs [data-p=leg]');
    const nl = await p.locator('#cuLt button').count(); for (let i = 0; i < nl; i++) await p.locator('#cuLt button').nth(i).click();
    ok(nl >= 8 && await p.locator('#cuLf a[href^="https://"]').count() >= 1, `légendes : ${nl} fiches avec sources`);
    ok(await p.locator('#cuRec tbody tr').count() >= 4, 'légendes : tableau des records');
    for (let i = 0; i < 10; i++) { const a = await p.evaluate(() => CULT.lq.a); await p.click(`#cuQO button[data-i="${a}"]`); await p.click('#cuQN'); }
    ok(/Score : 10 \/ 10/.test(await p.textContent('#cuQ')), 'légendes : quiz 10/10');
    // Pavillons
    await p.click('#cuTabs [data-p=pav]');
    ok(await p.locator('#cuPg button').count() === 26, 'pavillons : 26 pavillons affichés');
    await p.click('#cuPg button[data-l="O"]'); ok(/homme à la mer/i.test(await p.textContent('#cuPd')), 'pavillons : O = homme à la mer');
    for (let i = 0; i < 10; i++) { const a = await p.evaluate(() => CULT.pq.a); await p.click(`#cuPO button[data-i="${a}"]`); await p.click('#cuPN'); }
    ok(/Score : 10 \/ 10/.test(await p.textContent('#cuPq')), 'pavillons : quiz 10/10');
    await p.fill('#cuNi', 'Zoé <b>'); ok(await p.locator('#cuNv figure').count() === 4 && (await p.textContent('#cuNv')).includes('ZOEB'), 'prénom en pavillons : accents et caractères spéciaux nettoyés');
    const png = await p.evaluate(async () => (await CULT.nomPng()).size); ok(png > 2000, 'prénom en pavillons : image PNG générée');
    await p.goto(url.replace('index.html', 'index.html?pv=Mona#culture')); await p.waitForTimeout(600);
    ok(await p.inputValue('#cuNi') === 'MONA' && !/pv=/.test(p.url()), 'prénom en pavillons : lien reçu affiché, adresse nettoyée');
    // Mode à bord
    await p.click('#abGo'); ok(await p.locator('#bd').isVisible(), 'à bord : plein écran ouvert');
    await p.click('#chD button[data-d="3"]'); ok((await p.textContent('#chT')).trim() === '3:00', 'à bord : procédure 3 min');
    await p.click('#chGo'); await p.evaluate(() => { Bord.C.end = Date.now() + 65000; }); await p.waitForTimeout(400);
    ok(/^1:0[45]$/.test((await p.textContent('#chT')).trim()) && /préparatoire|Dernière/.test(await p.textContent('#chN')), 'à bord : décompte et prochain signal');
    await p.click('#chSy'); ok((await p.textContent('#chT')).trim() === '1:00', 'à bord : synchro à la minute');
    await p.evaluate(() => { Bord.C.end = Date.now() - 3000; }); await p.waitForTimeout(300);
    ok(/^\+0:0[34]$/.test((await p.textContent('#chT')).trim()), 'à bord : temps depuis le départ');
    await p.click('#chGo');
    await p.click('#bdTabs [data-p=cap]'); await p.evaluate(() => { for (let i = 0; i < 30; i++) Bord.setHeading(355); });
    ok(/35[45]°/.test(await p.textContent('#cpH')) && (await p.textContent('#cpC')).trim() === 'N', 'à bord : cap affiché');
    await p.click('#cpM'); await p.evaluate(() => { for (let i = 0; i < 40; i++) Bord.setHeading(5); });
    ok(/\+1[01]°/.test(await p.textContent('#cpD')), 'à bord : écart au cap mémorisé (passage par le nord)');
    await p.click('#bdTabs [data-p=ck]'); await p.click('#bkL button[data-l="ris"]');
    const n = await p.evaluate(() => Bord.LISTS.find(l => l.id === 'ris').it.length); for (let i = 0; i < n; i++) await p.click('#bkOk');
    ok(/terminé/.test(await p.textContent('#bkBox')), 'à bord : check-list terminée');
    await p.click('#bdTh'); ok(await p.getAttribute('#bd', 'data-th') === 'nuit', 'à bord : mode nuit');
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, 'à bord : pas de débordement');
    await p.keyboard.press('Escape'); ok(!(await p.locator('#bd').isVisible()), 'à bord : fermeture');
    const bdg = await p.evaluate(() => JSON.parse(localStorage.getItem('voile-prog')).b);
    ok(['girouette', 'evade', 'memoire', 'pavois', 'pare'].every(k => bdg[k]), 'badges v0.7 obtenus');
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, 'v0.7 : pas de débordement');
    await p.close();
  }
  // v0.9 : jeux Armateur et Tempête (iPhone)
  {
    const p = await legacyPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    p.on('pageerror', e => errs.push(`v0.9: ${e.message}`));
    await p.goto(url + '#armateur'); await p.waitForTimeout(700);
    ok(await p.locator('#arOf .ar-o').count() >= 3, 'armateur : offres au port');
    ok(await p.evaluate(() => document.getElementById('arM').width > 0), 'armateur : carte dessinée');
    const or0 = await p.evaluate(() => Armateur.S.or);
    await p.evaluate(() => { Armateur.debug.auto = true; Armateur.debug.fast = 40; });
    await p.click('#arOf button[data-o="0"]'); ok(await p.locator('#arRace').isVisible(), 'armateur : traversée lancée');
    await p.click('#arZi'); await p.click('#arZi'); ok(await p.evaluate(() => Armateur.S.zoom > 1.4), 'armateur : zoom avant');
    await p.click('#arZo'); ok(await p.evaluate(() => Armateur.S.zoom < 1.4), 'armateur : zoom arrière');
    await p.locator('#arEnd').waitFor({ state: 'visible', timeout: 20000 });
    ok(/livrée|Victoire|premier/.test(await p.textContent('#arR')), 'armateur : arrivée à destination');
    ok(await p.evaluate(o => Armateur.S.or > o && Armateur.S.at !== 0 && Armateur.S.liv === 1, or0), 'armateur : or gagné, nouvelle île, livraison comptée');
    ok(await p.evaluate(() => Object.keys(Armateur.S.best).length === 1 && Armateur.S.best[Object.keys(Armateur.S.best)[0]].g.length > 10), 'armateur : fantôme enregistré');
    await p.click('#arBack'); await p.evaluate(() => { Armateur.debug.auto = false; Armateur.debug.fast = 1; });
    await p.click('#arOf button[data-o="0"]'); await p.waitForTimeout(300);
    const h0 = await p.evaluate(() => Armateur.debug.B.h); const box = await p.locator('#arC').boundingBox();
    await p.mouse.move(box.x + 20, box.y + box.height / 2); await p.mouse.down(); await p.waitForTimeout(400); await p.mouse.up();
    ok(await p.evaluate(h => Math.abs(Armateur.debug.B.h - h) > 5, h0), 'armateur : virage au doigt (tiers gauche du plan d’eau)');
    await p.click('#arStop'); ok(/Demi-tour/.test(await p.textContent('#arR')), 'armateur : demi-tour');
    await p.click('#arBack');
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('voile-armateur')); s.or = 9999; s.liv = 10; s.vu.push(6); localStorage.setItem('voile-armateur', JSON.stringify(s)); });
    await p.reload(); await p.evaluate(() => location.hash = 'armateur'); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('#arYd').closest('details').open = true);
    for (const i of [1, 2, 3]) await p.click(`#arYd button[data-b="${i}"]`);
    await p.click('#arYd button[data-u="voiles"]');
    ok(await p.evaluate(() => Armateur.S.bat === 3 && Armateur.S.up.voiles === 1), 'armateur : chantier (bateaux et voiles achetés)');
    ok(await p.locator('#arOf button:disabled').count() === 0, 'armateur : grand voilier, toutes les routes ouvertes');
    // Tempête : partie complète avec les bons réflexes, puis une hésitation
    await p.evaluate(() => location.hash = 'tempete'); await p.waitForTimeout(300);
    await p.click('#tpBox button[data-sc="0"]');
    let fin = '';
    for (let k = 0; k < 20 && !fin; k++) { const i = await p.evaluate(() => Tempete.G.opts.findIndex(o => o[3] === 2)); await p.click(`#tpBox button[data-i="${i}"]`);
      ok(k > 0 || /Bon choix/.test(await p.textContent('#tpBox')), 'tempête : bonne réponse corrigée'); const t = await p.textContent('#tpN'); await p.click('#tpN'); if (/bilan/.test(t)) fin = await p.textContent('#tpBox'); }
    ok(/abri|passée/.test(fin) && +fin.match(/(\d+)\s*\/ 100/)[1] >= 85, 'tempête : survie avec un score de 85 ou plus');
    await p.evaluate(() => { Tempete.debug.fast = 60; }); await p.click('#tpAg'); await p.waitForTimeout(800);
    ok(/Trop tard/.test(await p.textContent('#tpBox')), 'tempête : hésitation pénalisée à la fin du chrono');
    ok(await p.evaluate(() => document.getElementById('tpC').width > 0), 'tempête : scène dessinée');
    const bdg = await p.evaluate(() => JSON.parse(localStorage.getItem('voile-prog')).b);
    ok(['caboteur', 'armateur', 'archipel', 'survivant', 'caphornier'].every(k => bdg[k]), 'badges v0.9 obtenus');
    ok(await p.evaluate(() => document.documentElement.scrollWidth) <= 390, 'v0.9 : pas de débordement');
    await p.close();
  }
  const ctx = await b.newContext(); const p = await ctx.newPage(); await p.addInitScript(()=>{window.__CB_LEGACY=true;});
  await p.goto(url); await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(800);
  ok(await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => !!r?.active)), 'service worker actif');
  await ctx.setOffline(true); await p.reload();
  ok((await p.textContent('h1'))?.length > 0, 'page servie hors ligne');
} finally { await b.close(); await new Promise(r=>srv.close(r)); }
ok(errs.length === 0, 'aucune erreur JavaScript' + (errs.length ? ' : ' + errs.join(' | ') : ''));
process.exit(fail ? 1 : 0);
