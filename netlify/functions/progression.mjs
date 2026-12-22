// /api/progression : sauvegarde de la progression d'un compte.
// GET lit, PUT remplace si la version lue est toujours la dernière (sinon 409), DELETE efface les données et le compte.
import { admin } from "@netlify/identity";
import { json, sameOrigin } from "../lib/claude.mjs";
import { currentUser, progressStore, storeName } from "../lib/compte.mjs";
import M from "../../app/core/merge.js";

const MAX_BYTES = 3 * 1024 * 1024, MAX_OPS = 20;
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const bad = (message, status = 400) => Object.assign(new Error(message), { status, publicMessage: message });

export function validate(body) {
  if (!plain(body) || !(body.etag === null || (typeof body.etag === "string" && body.etag.length < 200))
    || typeof body.op !== "string" || !/^[\w-]{8,64}$/.test(body.op) || !plain(body.records)) throw bad("Format de sauvegarde invalide");
  for (const [k, raw] of Object.entries(body.records)) {
    if (!M.KEYS.includes(k) || typeof raw !== "string") throw bad("Enregistrement non autorisé");
    try { JSON.parse(raw); } catch { throw bad("Enregistrement illisible"); }
  }
  // Même filtre que l'application : aucune photo de carnet n'est stockée, quel que soit l'expéditeur.
  return { ...body, records: M.pick(body.records) };
}
async function readBody(req) {
  if (Number(req.headers.get("content-length")) > MAX_BYTES) throw bad("Sauvegarde trop volumineuse (3 Mo maximum)", 413);
  const text = await req.text();
  if (Buffer.byteLength(text) > MAX_BYTES) throw bad("Sauvegarde trop volumineuse (3 Mo maximum)", 413);
  try { return validate(JSON.parse(text)); } catch (e) { throw e.publicMessage ? e : bad("Corps JSON invalide"); }
}

export function createHandler({ user = currentUser, store = progressStore, removeUser = (id) => admin.deleteUser(id) } = {}) {
  return async (req, context) => {
    if (!["GET", "PUT", "DELETE"].includes(req.method)) return json({ error: "Méthode non autorisée" }, 405);
    if (!sameOrigin(req)) return json({ error: "Origine refusée" }, 403);
    try {
      const me = await user(req);
      if (!me) return json({ error: "Reconnecte-toi pour synchroniser." }, 401);
      const s = store(storeName(context)), key = `compte/${me.id}`;
      if (req.method === "GET") {
        const found = await s.getWithMetadata(key, { type: "json" });
        return json(found ? { etag: found.etag, updatedAt: found.data.updatedAt, ops: found.data.ops, records: found.data.records } : { etag: null, updatedAt: null, ops: [], records: {} });
      }
      if (req.method === "PUT") {
        const { etag, op, records } = await readBody(req);
        const previous = etag === null ? null : await s.getWithMetadata(key, { type: "json" });
        if (etag !== null && previous?.etag !== etag) return json({ error: "Version dépassée" }, 409);
        const updatedAt = new Date().toISOString();
        const ops = [...(previous?.data.ops || []), op].slice(-MAX_OPS);
        const r = await s.setJSON(key, { schema: 1, updatedAt, ops, records }, etag === null ? { onlyIfNew: true } : { onlyIfMatch: etag });
        return r.modified ? json({ etag: r.etag, updatedAt }) : json({ error: "Version dépassée" }, 409);
      }
      // Les données d'abord, dans les deux magasins, pour ne rien laisser d'orphelin si la suppression du compte échoue.
      for (const name of ["progression", "progression-apercu"]) await store(name).delete(key);
      await removeUser(me.id);
      return json({ deleted: true });
    } catch (e) {
      if (e.publicMessage) return json({ error: e.publicMessage }, e.status);
      // Ni jeton, ni contenu, ni identifiant dans les journaux.
      console.error("Progression", req.method, e?.name || "Error", e?.status || "");
      return json({ error: "Sauvegarde en ligne indisponible. Ta progression reste sur l’appareil." }, 503);
    }
  };
}
export default createHandler();
export const config = { path: "/api/progression", rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 60 } };
