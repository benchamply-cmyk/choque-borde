// Appel commun à Claude pour les fonctions Netlify de Choque&Borde.
// La clé API est lue dans la variable d'environnement ANTHROPIC_API_KEY (réglée dans Netlify),
// elle n'est jamais envoyée au navigateur.
import Anthropic from "@anthropic-ai/sdk";

export const MODEL = "claude-opus-5-5";
let client;
const getClient = () => (client ??= new Anthropic());

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

// Envoie la requête avec les replis serveur activés (en cas de refus, l'API relance sur un autre modèle).
export async function ask(params) {
  if (!process.env.ANTHROPIC_API_KEY) throw Object.assign(new Error("ANTHROPIC_API_KEY manquante"), { code: "no_key" });
  const response = await getClient().beta.messages.create({
    model: MODEL,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    ...params,
  });
  if (response.stop_reason === "refusal") throw Object.assign(new Error("refus"), { code: "refusal" });
  const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  return { text, response };
}

// Traduit une erreur en réponse HTTP lisible par l'app.
export function fail(error) {
  if (error.code === "no_key") return json({ error: "La clé API n'est pas configurée sur Netlify (ANTHROPIC_API_KEY)." }, 503);
  if (error.code === "refusal") return json({ error: "Demande refusée par le modèle. Reformulez votre question ou essayez une autre photo." }, 422);
  if (error instanceof Anthropic.AuthenticationError) return json({ error: "Clé API refusée : vérifiez ANTHROPIC_API_KEY sur Netlify." }, 502);
  if (error instanceof Anthropic.RateLimitError) return json({ error: "Trop de demandes en même temps. Réessayez dans une minute." }, 429);
  if (error instanceof Anthropic.BadRequestError) return json({ error: "Demande invalide (photo trop lourde ou format non pris en charge ?)." }, 400);
  if (error instanceof Anthropic.APIError) return json({ error: `Service IA indisponible (${error.status}). Réessayez plus tard.` }, 502);
  console.error(error);
  return json({ error: "Erreur inattendue côté serveur." }, 500);
}

// Le site est protégé par la connexion d'équipe Netlify ; on refuse aussi les appels d'une autre origine.
export function sameOrigin(req) {
  const origin = req.headers.get("origin");
  return !origin || origin === new URL(req.url).origin;
}
