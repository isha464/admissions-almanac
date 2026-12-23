// POST /api/reviews/report  { id, reason, note }  — three reports hide a review until a moderator looks again
import { report } from "../_lib/core.js";
import { send, readBody, meta, withStore, guard } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return send(res, { status: 405, body: { error: "method" } }); }
  const store = withStore(res); if (!store) return;
  await guard(res, async () => {
    const body = await readBody(req);
    if (!body) return send(res, { status: 400, body: { error: "bad_json" } });
    send(res, await report(store, body, meta(req)));
  });
}
