// GET /api/etat : état de la clé et du modèle IA, pour la surveillance (tools/surveiller.mjs).
// Lit la fiche du modèle chez Anthropic : aucun texte généré, aucun coût, aucune donnée de l'app.
// Ne voit pas un crédit épuisé : seul un vrai appel le révèle.
import Anthropic from "@anthropic-ai/sdk";
import { json, sameOrigin, MODEL } from "../lib/claude.mjs";

const lireModele = (id) => new Anthropic({ maxRetries: 1, timeout: 8000 }).models.retrieve(id);

export async function etatIA(lire = lireModele) {
  if (!process.env.ANTHROPIC_API_KEY) return "cle_absente";
  try { await lire(MODEL); return "ok"; }
  catch (e) {
    if (e?.status === 401 || e?.status === 403) return "cle_refusee";
    if (e?.status === 404) return "modele_introuvable";
    return "injoignable";
  }
}

export function createHandler(lire) {
  return async (req) => {
    if (req.method !== "GET") return json({ error: "Méthode non autorisée" }, 405);
    if (!sameOrigin(req)) return json({ error: "Origine refusée" }, 403);
    const r = json({ ia: await etatIA(lire), modele: MODEL });
    // Gardé 5 minutes par Netlify : des visites répétées n'appellent pas Anthropic à chaque fois.
    r.headers.set("netlify-cdn-cache-control", "public, max-age=300");
    return r;
  };
}
export default createHandler();
export const config = { path: "/api/etat", rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 20 } };
