// Contrôle le site en ligne et ses services externes. Écrit une ligne par problème, et rien si tout va bien.
// Usage : node tools/surveiller.mjs [adresse du site]. Aucun appel IA payant, aucun compte utilisé.
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const IA = {
  cle_absente: 'la clé ANTHROPIC_API_KEY manque dans Netlify',
  cle_refusee: 'Anthropic refuse la clé ANTHROPIC_API_KEY',
  modele_introuvable: 'le modèle réglé n’existe plus chez Anthropic (CLAUDE_MODEL)',
  injoignable: 'Anthropic ne répond pas',
};

export async function controler(site, { essais = 3, attente = 20_000 } = {}) {
  const pannes = [];
  // Une coupure passagère n'est pas une panne : nouvel essai si le réseau ou le serveur flanche.
  const lire = async (chemin) => {
    for (let n = 1; ; n++) {
      try {
        const r = await fetch(new URL(chemin, site), { cache: 'no-store', signal: AbortSignal.timeout(20_000) });
        const corps = Buffer.from(await r.arrayBuffer());
        if (r.status < 500 || n >= essais) return { status: r.status, corps };
      } catch { if (n >= essais) return { status: 0, corps: Buffer.alloc(0) }; }
      await new Promise((ok) => setTimeout(ok, attente));
    }
  };
  const lireJson = async (chemin) => { const r = await lire(chemin); try { return { ...r, json: JSON.parse(r.corps) }; } catch { return { ...r, json: null }; } };

  const accueil = await lire('/');
  if (accueil.status !== 200 || !/Choque/.test(accueil.corps)) return [`Le site ne répond pas (${accueil.status || 'pas de réponse'}).`];

  // Mode hors ligne : l'app refuse un fichier dont l'empreinte diffère. Netlify peut en modifier un à l'insu du dépôt.
  let inventaire;
  try { inventaire = JSON.parse(String((await lire('/offline-manifest.js')).corps).replace(/^globalThis\.CB_OFFLINE=/, '').trim().replace(/;$/, '')); } catch { /* signalé ci-dessous */ }
  if (!inventaire?.assets?.length) pannes.push('Mode hors ligne : l’inventaire des fichiers est illisible.');
  else {
    const faux = [];
    for (const a of inventaire.assets) {
      const { corps } = await lire('/' + a.path);
      if (createHash('sha256').update(corps).digest('hex') !== a.sha256) faux.push(a.path);
    }
    if (faux.length) pannes.push(`Mode hors ligne : ${faux.length} fichier(s) différents de l’inventaire (${faux.slice(0, 3).join(', ')}). L’app ne s’installe plus hors ligne.`);
  }

  const ia = (await lireJson('/api/etat')).json?.ia;
  if (ia !== 'ok') pannes.push(`Coach et analyse photo : ${IA[ia] ?? 'le contrôle de la clé IA ne répond pas'}.`);

  const conso = await lireJson('/api/conso'), mois = conso.json?.mois;
  if (conso.status !== 200 || !mois) pannes.push('Compteurs IA (Netlify Blobs) : illisibles, le Coach est suspendu par prudence.');
  else if (mois.usd >= mois.plafond * 0.8) pannes.push(`Budget IA du mois : ${mois.usd.toFixed(2)} $ sur ${mois.plafond} $.`);

  const comptes = await lireJson('/.netlify/identity/settings');
  if (comptes.status !== 200 || !comptes.json?.external) pannes.push('Comptes (Netlify Identity) : le service ne répond pas, connexion impossible.');

  // Sans connexion, la réponse attendue est « reconnecte-toi » : la fonction est donc en marche.
  const progression = await lire('/api/progression');
  if (progression.status !== 401) pannes.push(`Sauvegarde de la progression : réponse inattendue (${progression.status || 'pas de réponse'}).`);
  return pannes;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const pannes = await controler(process.argv[2] ?? 'https://choque-borde.netlify.app');
  if (pannes.length) console.log(pannes.join('\n'));
}
