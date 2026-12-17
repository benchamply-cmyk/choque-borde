// Quotas des fonctions IA de Choque&Borde, côté serveur (Netlify Blobs).
// 1. Par utilisateur : nombre d'appels par jour, par adresse IP hachée (jamais stockée en clair).
// 2. Global : dépense estimée (d'après l'usage réel renvoyé par l'API) par jour et par mois,
//    pour rester sous la limite de dépense fixée dans la console Anthropic.
// Réglages par variables d'environnement Netlify (valeurs par défaut entre parenthèses) :
//   QUOTA_QUESTIONS (8) et QUOTA_PHOTOS (2) par personne et par jour,
//   BUDGET_MOIS_USD (4.5) et BUDGET_JOUR_USD (0.5), QUOTA_SEL (sel du hachage).
import { createHash } from "node:crypto";
import { getStore } from "@netlify/blobs";

const num = (v, d) => (Number.isFinite(+v) && v !== "" && v != null ? +v : d);
export const limits = () => ({
  question: num(process.env.QUOTA_QUESTIONS, 8),
  photo: num(process.env.QUOTA_PHOTOS, 2),
  mois: num(process.env.BUDGET_MOIS_USD, 4.5),
  jour: num(process.env.BUDGET_JOUR_USD, 0.5),
});

// Prix publics en $ par million de jetons (entrée, sortie). Lecture cache = 5 % du prix d'entrée
// pour Opus et Sonnet 5.5 (0,20 et 0,10 $), écriture cache = 1,25 × l'entrée.
export const PRICES = {
  "claude-opus-5-5": { in: 4, out: 20, read: 0.2 },
  "claude-sonnet-5-5": { in: 2, out: 10, read: 0.1 },
  "claude-haiku-5-5": { in: 0.1, out: 0.5, read: 0.01 },
};
export function cost(model, usage = {}) {
  const p = PRICES[model] || PRICES["claude-opus-5-5"];
  const it = usage.iterations && usage.iterations.length ? usage.iterations : [usage];
  // Si un repli serveur a servi la requête, chaque itération a son propre usage : on prend le prix le plus élevé par prudence.
  return it.reduce((s, u) => s + ((u.input_tokens || 0) * p.in + (u.cache_creation_input_tokens || 0) * p.in * 1.25
    + (u.cache_read_input_tokens || 0) * p.read + (u.output_tokens || 0) * p.out) / 1e6, 0);
}

// Magasin : Netlify Blobs en production ; mémoire en local (tests, netlify dev sans Blobs).
const mem = new Map();
const memStore = { async get(k) { return mem.has(k) ? JSON.parse(mem.get(k)) : null; }, async setJSON(k, v) { mem.set(k, JSON.stringify(v)); } };
let injected = null;
export const _setStore = (s) => { injected = s; if (s === null) mem.clear(); };
function store() {
  if (injected) return injected;
  try { return getStore({ name: "quota-ia", consistency: "strong" }); }
  catch (e) {
    if (process.env.NETLIFY || process.env.CONTEXT) throw Object.assign(new Error("Blobs indisponible"), { code: "no_store" });
    return memStore;
  }
}

const day = (d = new Date()) => d.toISOString().slice(0, 10), month = (d = new Date()) => d.toISOString().slice(0, 7);
export function clientIp(req, context) {
  return context?.ip || req.headers.get("x-nf-client-connection-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "inconnu";
}
const hash = (ip, d) => createHash("sha256").update(`${process.env.QUOTA_SEL || "choque-borde"}|${d}|${ip}`).digest("hex").slice(0, 32);

// Vérifie les quotas AVANT l'appel. Renvoie { ok, error?, restant, commit(usage, model) }.
export async function check(kind, req, context) {
  const L = limits(), s = store(), d = day(), m = month();
  const kIp = `ip/${d}/${hash(clientIp(req, context), d)}`, kJour = `jour/${d}`, kMois = `mois/${m}`;
  let mine, j, mo;
  try { [mine, j, mo] = await Promise.all([s.get(kIp, { type: "json" }), s.get(kJour, { type: "json" }), s.get(kMois, { type: "json" })]); }
  catch (e) { console.error(e); throw Object.assign(new Error("Blobs indisponible"), { code: "no_store" }); }
  const used = (mine && mine[kind]) || 0, max = L[kind];
  if ((mo?.usd || 0) >= L.mois) return { ok: false, status: 429, error: "Le budget IA du mois est épuisé. L’assistant et l’analyse photo reviennent le 1er du mois prochain." };
  if ((j?.usd || 0) >= L.jour) return { ok: false, status: 429, error: "Le budget IA du jour est épuisé pour toute l’app. Réessaie demain." };
  if (used >= max) return { ok: false, status: 429, error: kind === "photo"
    ? `Tu as utilisé tes ${max} analyses photo du jour. Reviens demain !`
    : `Tu as posé tes ${max} questions du jour au Coach nautique. Reviens demain !` };
  return {
    ok: true, restant: max - used - 1,
    // Enregistre l'appel et sa dépense réelle. Écritures non atomiques : un léger dépassement est possible en cas d'appels simultanés,
    // la limite de dépense de la console Anthropic reste le garde-fou final.
    async commit(usage, model) {
      const usd = cost(model, usage);
      try {
      const [a, b, c] = await Promise.all([s.get(kIp, { type: "json" }), s.get(kJour, { type: "json" }), s.get(kMois, { type: "json" })]);
      await Promise.all([
        s.setJSON(kIp, { ...(a || {}), [kind]: ((a && a[kind]) || 0) + 1 }),
        s.setJSON(kJour, { usd: ((b && b.usd) || 0) + usd, n: ((b && b.n) || 0) + 1 }),
        s.setJSON(kMois, { usd: ((c && c.usd) || 0) + usd, n: ((c && c.n) || 0) + 1 }),
      ]);
      } catch (e) { console.error("quota : enregistrement impossible", e); }
      return usd;
    },
  };
}

// Lecture seule pour le tableau de suivi de l'app : dépense du jour et du mois, et quotas de la personne qui demande.
// Ne renvoie ni adresse IP ni empreinte : seulement des compteurs.
export async function lire(req, context) {
  const L = limits(), s = store(), d = day(), m = month();
  const kIp = `ip/${d}/${hash(clientIp(req, context), d)}`;
  let mine, j, mo;
  try { [mine, j, mo] = await Promise.all([s.get(kIp, { type: "json" }), s.get(`jour/${d}`, { type: "json" }), s.get(`mois/${m}`, { type: "json" })]); }
  catch (e) { console.error(e); throw Object.assign(new Error("Blobs indisponible"), { code: "no_store" }); }
  const r2 = (x) => Math.round((x || 0) * 10000) / 10000;
  return {
    jour: { date: d, usd: r2(j?.usd), appels: j?.n || 0, plafond: L.jour },
    mois: { mois: m, usd: r2(mo?.usd), appels: mo?.n || 0, plafond: L.mois },
    moi: { questions: { utilisees: mine?.question || 0, max: L.question }, photos: { utilisees: mine?.photo || 0, max: L.photo } },
  };
}
