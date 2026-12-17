// Appel commun à Claude pour les fonctions Netlify de Choque&Borde.
// La clé API est lue dans la variable d'environnement ANTHROPIC_API_KEY (réglée dans Netlify),
// elle n'est jamais envoyée au navigateur.
import Anthropic from "@anthropic-ai/sdk";

import { PRICES } from "./quota.mjs";

// Modèle réglable par la variable d'environnement CLAUDE_MODEL (Sonnet 5.5 par défaut, choix de Ben le 2026-12-15).
export const MODEL = PRICES[process.env.CLAUDE_MODEL] ? process.env.CLAUDE_MODEL : "claude-sonnet-5-5";
// Les replis serveur (en cas de refus) existent pour Opus et Sonnet, pas pour Haiku.
const FALLBACK = MODEL !== "claude-haiku-5-5";
let client;
const getClient = () => (client ??= new Anthropic());

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

// Envoie la requête avec les replis serveur activés (en cas de refus, l'API relance sur un autre modèle).
export async function ask(params) {
  if (!process.env.ANTHROPIC_API_KEY) throw Object.assign(new Error("ANTHROPIC_API_KEY manquante"), { code: "no_key" });
  const response = await getClient().beta.messages.create({
    model: MODEL,
    ...(FALLBACK ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" } : {}),
    ...params,
  });
  if (response.stop_reason === "refusal") throw Object.assign(new Error("refus"), { code: "refusal" });
  const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  return { text, response };
}

// Traduit une erreur en réponse HTTP lisible par l'app.
export function fail(error) {
  if (error.code === "no_key") return json({ error: "La clé API n'est pas configurée sur Netlify (ANTHROPIC_API_KEY)." }, 503);
  if (error.code === "no_store") return json({ error: "Compteur de quotas indisponible : service IA suspendu par prudence. Réessayez plus tard." }, 503);
  if (error.code === "refusal") return json({ error: "Demande refusée par le modèle. Reformulez votre question ou essayez une autre photo." }, 422);
  if (error instanceof Anthropic.AuthenticationError) return json({ error: "Clé API refusée : vérifiez ANTHROPIC_API_KEY sur Netlify." }, 502);
  if (error instanceof Anthropic.RateLimitError) return json({ error: "Trop de demandes en même temps. Réessayez dans une minute." }, 429);
  if (error instanceof Anthropic.APIError && /credit|billing|spend|limit/i.test(error.message || "") && [400, 402, 403].includes(error.status))
    return json({ error: "Le budget IA du mois est épuisé. L’assistant et l’analyse photo reviennent le mois prochain." }, 429);
  if (error instanceof Anthropic.BadRequestError) return json({ error: "Demande invalide (photo trop lourde ou format non pris en charge ?)." }, 400);
  if (error instanceof Anthropic.APIError) return json({ error: `Service IA indisponible (${error.status}). Réessayez plus tard.` }, 502);
  // Never log a provider error object; it may contain request/user data.
  console.error("Erreur IA inattendue", error?.name || "Error");
  return json({ error: "Erreur inattendue côté serveur." }, 500);
}

// Same-origin is not authentication; the preview also uses Netlify team-login protection.
export function sameOrigin(req) {
  const origin = req.headers.get("origin");
  return !origin || origin === new URL(req.url).origin;
}

// Preview can run local documentation and fixed emergency guidance without paying a model.
// A trusted runtime context, not a client-supplied header, selects the preview.
export function previewPaidBlocked(context) {
  const kind=context?.deploy?.context;
  return (["deploy-preview","branch-deploy","preview-server"].includes(kind)||context?.deploy?.published===false) && process.env.CB_PREVIEW_AI_ENABLED!=="true";
}
export const previewBlocked = () => json({error:"Recette sans appel IA payant. Recherche locale disponible ; autorisation de test du modèle requise."},503);
