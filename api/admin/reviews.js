// Moderation API. Every request needs "Authorization: Bearer <ADMIN_TOKEN>"; the token lives only in the server's environment.
// GET  /api/admin/reviews?status=pending|approved|rejected|hidden
// POST /api/admin/reviews  { id, action: approve|reject|verify|unverify|hide|clear_reports, note }
import { checkAdmin, adminList, adminAct } from "../_lib/core.js";
import { send, readBody, meta, query, withStore, guard } from "../_lib/http.js";

export default async function handler(req, res) {
  res.setHeader("X-Robots-Tag", "noindex");
  if (req.method !== "GET" && req.method !== "POST") { res.setHeader("Allow", "GET, POST"); return send(res, { status: 405, body: { error: "method" } }); }
  const denied = checkAdmin(req.headers.authorization, process.env.ADMIN_TOKEN);
  if (denied) return send(res, denied);
  const store = withStore(res); if (!store) return;
  await guard(res, async () => {
    if (req.method === "GET") return send(res, await adminList(store, query(req)));
    const body = await readBody(req);
    if (!body) return send(res, { status: 400, body: { error: "bad_json" } });
    send(res, await adminAct(store, body, meta(req)));
  });
}
