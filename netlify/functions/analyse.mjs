// POST /api/analyse : { image: "<base64 JPEG>", bateau: "mono" | "cata" }
// Renvoie la liste des éléments du bateau visibles sur la photo, leur rôle et les points à vérifier.
import { ask, fail, json, sameOrigin, MODEL, previewPaidBlocked, previewBlocked } from "../lib/claude.mjs";
import { check } from "../lib/quota.mjs";

const MAX_B64 = 3_000_000; // ~2,2 Mo d'image : l'app réduit les photos à 1280 px avant l'envoi

const SCHEMA = {
  type: "object",
  properties: {
    vue: { type: "string", description: "Ce que montre la photo, en une phrase" },
    elements: {
      type: "array",
      items: {
        type: "object",
        properties: {
          nom: { type: "string" },
          role: { type: "string" },
          a_verifier: { type: "string" },
          certitude: { type: "string", enum: ["sûr", "probable", "incertain"] },
        },
        required: ["nom", "role", "a_verifier", "certitude"],
        additionalProperties: false,
      },
    },
    securite: { type: "array", items: { type: "string" } },
    question: { type: "string", description: "Une question courte pour vérifier que l'équipier a retenu" },
  },
  required: ["vue", "elements", "securite", "question"],
  additionalProperties: false,
};

const SYSTEM = `Tu es moniteur de voile et tu formes un équipier débutant sur un voilier de croisière.
On t'envoie une photo prise à bord. Identifie les éléments de gréement, d'accastillage et de sécurité visibles (par exemple winch, bloqueur, taquet, poulie, chariot d'écoute, hale-bas, enrouleur, filière, chandelier, davier, guindeau, bouée, etc.).
Pour chaque élément : son nom en français marin, son rôle en une phrase simple, et les éléments à faire confirmer par le chef de bord. Ne valide jamais l’état, la sécurité, une réparation ou l’usage réel d’un équipement.
Mets "incertain" quand la photo ne permet pas d'être sûr ; n'invente pas d'éléments que tu ne vois pas.
Ajoute les points de sécurité utiles (doigts près d'un winch, cordage sous tension, etc.).
Si la photo ne montre pas un bateau, dis-le dans "vue" et laisse "elements" vide.
Réponds en français, phrases courtes, niveau équipier.`;

export default async (req, context) => {
  if (req.method !== "POST") return json({ error: "Méthode non autorisée" }, 405);
  if (!sameOrigin(req)) return json({ error: "Origine refusée" }, 403);
  let body;
  const reader=req.body?.getReader();
  if(!reader)return json({error:"Corps absent"},400);
  const decoder=new TextDecoder();let total=0,raw="";
  try {
    while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;
      if(total>MAX_B64+4096){await reader.cancel();return json({error:"Photo trop lourde"},413);}
      raw+=decoder.decode(value,{stream:true});
    }
    body=JSON.parse(raw+decoder.decode());
  } catch { return json({ error: "Corps JSON invalide" }, 400); }
  finally {reader.releaseLock();}
  if(!body||typeof body!=="object"||Array.isArray(body)||Object.keys(body).some(k=>!["image","bateau","consent"].includes(k)))return json({error:"Format photo invalide"},400);
  const image = typeof body.image === "string" ? body.image.replace(/^data:image\/\w+;base64,/, "") : "";
  if (!image) return json({ error: "Aucune photo reçue" }, 400);
  if (image.length > MAX_B64) return json({ error: "Photo trop lourde" }, 413);
  if(!/^[A-Za-z0-9+/]+={0,2}$/.test(image))return json({error:"Image invalide"},400);
  if(body.consent!==true)return json({error:"Consentement explicite à l’envoi de la photo requis"},400);
  if(!["mono","cata"].includes(body.bateau))return json({error:"Type de bateau invalide"},400);
  if(previewPaidBlocked(context))return previewBlocked();
  const bateau = body.bateau === "cata" ? "un catamaran" : "un monocoque";
  try {
    const q = await check("photo", req, context);
    if (!q.ok) return json({ error: q.error, restant: 0 }, q.status);
    const { text, response } = await ask({
      max_tokens: 3000,
      output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
      system: SYSTEM,
      messages: [{
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
          { type: "text", text: `Photo prise à bord d'${bateau}. Quels éléments vois-tu ?` },
        ],
      }],
    });
    await q.commit(response.usage, MODEL);
    const data = JSON.parse(text);
    return json({ ...data, restant: q.restant });
  } catch (error) {
    return fail(error);
  }
};

export const config = { path: "/api/analyse" };
