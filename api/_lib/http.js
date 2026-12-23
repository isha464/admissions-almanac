import { getStore } from "./store.js";
import { fingerprint } from "./core.js";

export function send(res, out, cache) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", cache || "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.statusCode = out.status;
  res.end(JSON.stringify(out.body));
}

export async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") { try { return JSON.parse(req.body); } catch { return null; } }
  let raw = "";
  for await (const chunk of req) { raw += chunk; if (raw.length > 20000) return null; }
  try { return JSON.parse(raw || "{}"); } catch { return null; }
}

export function meta(req) {
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || (req.socket && req.socket.remoteAddress) || "";
  return { now: Date.now(), fp: fingerprint(ip, req.headers["user-agent"], process.env.REVIEW_SALT || "set-REVIEW_SALT-in-production") };
}

export function query(req) {
  if (req.query) return req.query;
  const u = new URL(req.url, "http://x");
  return Object.fromEntries(u.searchParams.entries());
}

export function withStore(res) {
  const store = getStore();
  if (!store) { send(res, { status: 503, body: { error: "not_configured", message: "The review service is not connected to a database on this copy of the site, so submissions are switched off." } }); return null; }
  return store;
}

export async function guard(res, fn) {
  try { await fn(); } catch (e) { send(res, { status: 502, body: { error: "storage_unavailable", message: "The review database did not respond. Nothing was saved. Please try again in a minute." } }); }
}
