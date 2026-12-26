// Surveillance : site simulé en local, aucun réseau, aucun appel à Anthropic.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { controler } from '../tools/surveiller.mjs';
import { createHandler } from '../netlify/functions/etat.mjs';

const app = fileURLToPath(new URL('../app/', import.meta.url));
const check = async (name, fn) => { await fn(); console.log('✓ ' + name); };
const sain = () => ({
  '/api/etat': [200, { ia: 'ok' }], '/api/conso': [200, { mois: { usd: 0.1, plafond: 4.5 } }],
  '/.netlify/identity/settings': [200, { external: { email: true } }], '/api/progression': [401, { error: 'x' }],
});
let reponses = sain(), coupures = 0;
const server = createServer((req, res) => {
  if (coupures > 0) { coupures--; res.writeHead(502); return res.end(); }
  const r = reponses[req.url];
  if (r) { res.writeHead(r[0]); return res.end(typeof r[1] === 'string' ? r[1] : JSON.stringify(r[1])); }
  const f = app + (req.url === '/' ? 'index.html' : decodeURIComponent(req.url.slice(1)));
  if (!existsSync(f)) { res.writeHead(404); return res.end(); }
  res.end(readFileSync(f));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const site = `http://127.0.0.1:${server.address().port}`, voir = () => controler(site, { essais: 2, attente: 5 });
const seule = async (motif) => { const p = await voir(); assert.equal(p.length, 1, p.join(' | ')); assert.match(p[0], motif); reponses = sain(); };

await check('Tout va bien : aucune ligne', async () => assert.deepEqual(await voir(), []));
await check('Coupure passagère : nouvel essai, pas d’alerte', async () => { coupures = 1; assert.deepEqual(await voir(), []); });
await check('Clé IA absente, refusée ou contrôle muet : dit lequel', async () => {
  reponses['/api/etat'] = [200, { ia: 'cle_absente' }]; await seule(/manque dans Netlify/);
  reponses['/api/etat'] = [200, { ia: 'cle_refusee' }]; await seule(/refuse la clé/);
  reponses['/api/etat'] = [404, 'non']; await seule(/ne répond pas/);
});
await check('Compteurs illisibles et budget presque atteint', async () => {
  reponses['/api/conso'] = [503, { error: 'x' }]; await seule(/Blobs/);
  reponses['/api/conso'] = [200, { mois: { usd: 4, plafond: 4.5 } }]; await seule(/4\.00 \$ sur 4\.5 \$/);
});
await check('Comptes arrêtés, sauvegarde en panne', async () => {
  reponses['/.netlify/identity/settings'] = [404, '']; await seule(/Identity/);
  reponses['/api/progression'] = [503, { error: 'x' }]; await seule(/progression.*503/);
});
await check('Fichier modifié par l’hébergeur : mode hors ligne signalé', async () => { reponses['/sw.js'] = [200, 'x']; reponses['/permis.js'] = [200, 'modifié']; await seule(/permis\.js/); });
await check('Site arrêté : une seule ligne', async () => { reponses['/'] = [404, '']; await seule(/Le site ne répond pas/); });
server.close();

const avant = process.env.ANTHROPIC_API_KEY, get = (h = {}) => new Request('https://x.test/api/etat', { headers: h });
const etat = async (lire) => { const r = await createHandler(lire)(get()); return (await r.json()).ia; };
const echec = (status) => async () => { throw Object.assign(new Error('sk-secret'), { status }); };
await check('/api/etat : chaque cause, sans rien divulguer', async () => {
  delete process.env.ANTHROPIC_API_KEY;
  assert.equal(await etat(async () => assert.fail('aucun appel sans clé')), 'cle_absente');
  process.env.ANTHROPIC_API_KEY = 'sk-secret';
  assert.equal(await etat(async () => ({})), 'ok');
  assert.equal(await etat(echec(401)), 'cle_refusee');
  assert.equal(await etat(echec(404)), 'modele_introuvable');
  assert.equal(await etat(echec(undefined)), 'injoignable');
  assert(!(await (await createHandler(echec(401))(get())).text()).includes('sk-secret'));
  assert.equal((await createHandler(async () => ({}))(get({ origin: 'https://autre.test' }))).status, 403);
  assert.equal((await createHandler()(new Request('https://x.test/api/etat', { method: 'POST' }))).status, 405);
});
if (avant === undefined) delete process.env.ANTHROPIC_API_KEY; else process.env.ANTHROPIC_API_KEY = avant;
console.log('Surveillance : OK');
