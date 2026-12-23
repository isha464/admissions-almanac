// Storage for reviews.
// Production: Upstash Redis over its REST API (Vercel's KV / Upstash integration sets these variables):
//   KV_REST_API_URL + KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN.
// Local testing only: REVIEWS_STORE=file writes a JSON file (never used on Vercel, whose disk is not persistent).
// With neither configured, the API answers 503 and the site says submissions are switched off.
import fs from "node:fs";

function upstash(url, token) {
  const cmd = async (...args) => {
    const r = await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(args) });
    if (!r.ok) throw new Error("storage error " + r.status);
    const j = await r.json();
    if (j.error) throw new Error("storage error " + j.error);
    return j.result;
  };
  return {
    kind: "upstash",
    async all() { const h = await cmd("HVALS", "rv:items"); return (h || []).map((s) => JSON.parse(s)); },
    async get(id) { const s = await cmd("HGET", "rv:items", id); return s ? JSON.parse(s) : null; },
    async save(r) { await cmd("HSET", "rv:items", r.id, JSON.stringify(r)); },
    async has(set, k) { return (await cmd("SISMEMBER", "rv:" + set, k)) === 1; },
    async add(set, k) { await cmd("SADD", "rv:" + set, k); },
    async incr(k, ttl) { const n = await cmd("INCR", "rv:" + k); if (n === 1) await cmd("EXPIRE", "rv:" + k, ttl); return n; },
    async setOnce(k, ttl) { return (await cmd("SET", "rv:" + k, "1", "NX", "EX", ttl)) === "OK"; },
  };
}

function fileStore(path) {
  const load = () => { try { return JSON.parse(fs.readFileSync(path, "utf8")); } catch { return { items: {}, sets: {}, keys: {} }; } };
  const save = (d) => { fs.writeFileSync(path + ".tmp", JSON.stringify(d)); fs.renameSync(path + ".tmp", path); };
  const live = (d, k) => d.keys[k] && d.keys[k].exp > Date.now();
  return {
    kind: "file",
    async all() { return Object.values(load().items); },
    async get(id) { return load().items[id] || null; },
    async save(r) { const d = load(); d.items[r.id] = r; save(d); },
    async has(set, k) { return ((load().sets[set]) || []).includes(k); },
    async add(set, k) { const d = load(); (d.sets[set] = d.sets[set] || []).push(k); save(d); },
    async incr(k, ttl) { const d = load(); if (!live(d, k)) d.keys[k] = { n: 0, exp: Date.now() + ttl * 1000 }; d.keys[k].n++; save(d); return d.keys[k].n; },
    async setOnce(k, ttl) { const d = load(); if (live(d, k)) return false; d.keys[k] = { n: 1, exp: Date.now() + ttl * 1000 }; save(d); return true; },
  };
}

export function getStore(env = process.env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL, token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return upstash(url, token);
  if (env.REVIEWS_STORE === "file" && !env.VERCEL) return fileStore(env.REVIEWS_FILE || "./reviews-dev.json");
  return null;
}
