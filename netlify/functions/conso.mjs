// GET /api/conso : tableau de suivi de la consommation IA (lecture seule, aucun appel à Claude).
// Renvoie la dépense estimée du jour et du mois face aux plafonds, et les quotas restants de la personne qui demande.
// Aucune adresse IP ni empreinte n'est renvoyée.
import { json, fail, sameOrigin, MODEL } from "../lib/claude.mjs";
import { lire } from "../lib/quota.mjs";

export default async (req, context) => {
  if (req.method !== "GET") return json({ error: "Méthode non autorisée" }, 405);
  if (!sameOrigin(req)) return json({ error: "Origine refusée" }, 403);
  try {
    return json({ ...(await lire(req, context)), modele: MODEL });
  } catch (error) {
    return fail(error);
  }
};

export const config = { path: "/api/conso" };
