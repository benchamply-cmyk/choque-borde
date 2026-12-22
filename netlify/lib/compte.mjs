// Vérification du compte et stockage de la progression (Netlify Identity + Netlify Blobs).
import { getStore } from "@netlify/blobs";

// L'adresse vient de la configuration Netlify, jamais des en-têtes de la requête : le jeton n'est présenté qu'à notre site.
const identityUrl = (path) => new URL("/.netlify/identity" + path, process.env.URL).href;

// Identity valide lui-même le jeton : un compte supprimé ou un jeton expiré est refusé immédiatement.
export async function currentUser(req) {
  const token = /^Bearer ([\w.-]+)$/.exec(req.headers.get("authorization") || "")?.[1];
  if (!token) return null;
  const r = await fetch(identityUrl("/user"), { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(8000) });
  if ([401, 403, 404].includes(r.status)) return null;
  if (!r.ok) throw new Error(`Identity ${r.status}`);
  const user = await r.json();
  if (typeof user?.id !== "string" || !/^[\w-]{8,64}$/.test(user.id)) throw new Error("Identity : réponse inattendue");
  return { id: user.id };
}

// Données tenues à Francfort. Les aperçus ont leur propre magasin pour ne jamais toucher aux vraies progressions.
export const storeName = (context) => (context?.deploy?.context === "production" ? "progression" : "progression-apercu");
export const progressStore = (name) => getStore({ name, region: "eu-central-1", consistency: "strong" });
