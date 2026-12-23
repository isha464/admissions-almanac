// GET  /api/reviews?college=&programme=&category=&tone=&sort=   approved reviews only
// POST /api/reviews                                                new review, stored as pending
import { submit, listPublic } from "./_lib/core.js";
import { send, readBody, meta, query, withStore, guard } from "./_lib/http.js";
import { getStore } from "./_lib/store.js";

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") { res.setHeader("Allow", "GET, POST"); return send(res, { status: 405, body: { error: "method" } }); }
  if (req.method === "GET" && !getStore()) return send(res, { status: 200, body: { configured: false, reviews: [], total: 0, counts: {}, dist: null, message: "The review service is not connected to a database on this copy of the site." } }, "no-store");
  const store = withStore(res); if (!store) return;
  await guard(res, async () => {
    if (req.method === "GET") return send(res, await listPublic(store, query(req)), "public, s-maxage=30, stale-while-revalidate=60");
    const body = await readBody(req);
    if (!body) return send(res, { status: 400, body: { error: "bad_json", message: "The form could not be read. Please try again." } });
    return send(res, await submit(store, body, meta(req)));
  });
}
