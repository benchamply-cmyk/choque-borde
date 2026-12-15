// POST /api/assistant : { messages: [{role:"user"|"assistant", content:"..."}], bateau: "mono" | "cata" }
// Répond aux questions de l'équipier comme un chef de bord, à partir du contenu de la formation.
import { ask, fail, json, sameOrigin, MODEL } from "../lib/claude.mjs";
import { check } from "../lib/quota.mjs";

const MAX_TOURS = 12, MAX_CHARS = 1500;

// Contenu stable (mis en cache) : rôle et repères de la formation Choque&Borde.
const SYSTEM = `Tu es le « chef de bord » de l'application Choque&Borde, qui forme des équipiers de voilier (monocoque et catamaran de croisière).
Tu réponds en français, de façon courte (5 à 8 phrases maximum), concrète et bienveillante, au niveau d'un équipier en formation.
Règles :
- Utilise le vocabulaire marin et explique-le au passage (border, choquer, lofer, abattre, amure...).
- Si la question touche la sécurité, rappelle le bon réflexe en premier.
- Si tu n'es pas sûr, ou si cela dépend du bateau, dis-le et renvoie vers le chef de bord ou le manuel du constructeur.
- Ne donne jamais de consigne qui contredit le RIPAM ou la Division 240. Tu ne remplaces pas une formation encadrée.
- Quand c'est utile, termine par une question courte pour vérifier que l'équipier a compris.
- Reste sur la voile et la navigation ; pour un autre sujet, réponds poliment que ce n'est pas ton rôle.
Repères de la formation :
- Allures : vent debout (zone morte, ~40-45° en mono, 50-55° en cata), près serré, bon plein, travers, largue, grand largue, vent arrière.
- Bâbord amure s'écarte de tribord amure ; même amure : celui au vent s'écarte ; le rattrapant s'écarte.
- Penons : au vent qui décroche → border ou abattre ; sous le vent qui décroche → choquer ou lofer.
- Vent apparent : plus fort et plus en avant au près, plus faible au portant.
- Cap : Cm = Cc + d ; Cv = Cm + D (Est positif, Ouest négatif).
- Annonces : « Paré à virer ? / Paré ! / On vire ! », « Paré à empanner ? / Empannez ! ».
- Ris : mono selon la gîte et le vent ; cata selon l'anémomètre et les seuils du constructeur, car il ne gîte pas.
- Mouillage : longueur = (profondeur + marée à venir + étrave) × 3 tout chaîne, × 5 vent fort ou ligne mixte ; amortisseur en mono, patte d'oie en cata ; « Mouillez ! », « À pic ! », « Dérapée ! », « Haute et claire ! ».
- Port : pointe avant, garde avant, garde arrière, pointe arrière ; on ne saute jamais ; pare-battage volant ; dernière amarre en double.
- Homme à la mer : crier, montrer sans quitter des yeux, bouée et feu, touche MOB, Mayday canal 16 si besoin ; CROSS 196 ; 112.
- Mayday ×3, nom du bateau ×3, position, nature, aide demandée, personnes à bord, « À vous ».`;

export default async (req, context) => {
  if (req.method !== "POST") return json({ error: "Méthode non autorisée" }, 405);
  if (!sameOrigin(req)) return json({ error: "Origine refusée" }, 403);
  let body;
  try { body = await req.json(); } catch { return json({ error: "Corps JSON invalide" }, 400); }
  const raw = Array.isArray(body.messages) ? body.messages.slice(-MAX_TOURS) : [];
  const messages = raw
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages.at(-1).role !== "user") return json({ error: "Aucune question reçue" }, 400);
  const bateau = body.bateau === "cata" ? "catamaran" : "monocoque";
  try {
    const q = await check("question", req, context);
    if (!q.ok) return json({ error: q.error, restant: 0 }, q.status);
    const { text, response } = await ask({
      max_tokens: 1500,
      output_config: { effort: "low" },
      system: [
        { type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } },
        { type: "text", text: `L'équipier navigue sur un ${bateau}.` },
      ],
      messages,
    });
    await q.commit(response.usage, MODEL);
    return json({ reponse: text.trim(), restant: q.restant });
  } catch (error) {
    return fail(error);
  }
};

export const config = { path: "/api/assistant" };
