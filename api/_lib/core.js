// Review service: validation, spam guards, moderation and reporting.
// Storage is injected (see store.js), so the same logic runs in production and in tests.
import crypto from "node:crypto";

export const COLLEGES = {
  iima: "IIM Ahmedabad", iimb: "IIM Bangalore", iimc: "IIM Calcutta", iimi: "IIM Indore", iimk: "IIM Kozhikode",
  iimm: "IIM Mumbai", iims: "IIM Shillong", isb: "ISB", xlri: "XLRI Jamshedpur", fms: "FMS Delhi", iitd: "IIT Delhi (DMS)", jbims: "JBIMS",
};
export const PROGRAMMES = { "mba2": "Two-year MBA / PGP", "mba1": "One-year MBA / PGP", "exec": "Executive or part-time MBA", "phd": "Doctoral programme", "other": "Other programme" };
export const RELATIONS = { current: "Current student", alum: "Graduate" };
export const CATS = { academic: "Academic experience", faculty: "Faculty and teaching", campus: "Campus life", peers: "Peer network",
  placements: "Placements and career support", infra: "Infrastructure", roi: "Fees and return on investment" };
export const REPORT_REASONS = { false: "Looks false or misleading", offensive: "Abusive or offensive", personal: "Shares personal or confidential information", spam: "Spam or advertising", other: "Something else" };

export const LIMITS = { bodyMin: 200, bodyMax: 4000, headMax: 90, minFillMs: 8000, perDay: 3, perCollegeDays: 30, hideAfterReports: 3, noteMax: 300 };

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
export const fingerprint = (ip, ua, salt) => sha(`${salt}|${ip || "?"}|${(ua || "").slice(0, 200)}`).slice(0, 32);
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const clean = (s) => String(s ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

const RX_URL = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|in|net|org|io|co|edu|ac\.in)\b)/i;
const RX_EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const RX_PHONE = /(\+?\d[\d\s-]{8,}\d)/;

export function validate(input) {
  const e = {};
  const v = {
    college: String(input.college || ""), programme: String(input.programme || ""), relation: String(input.relation || ""),
    batch: Number.parseInt(input.batch, 10), overall: Number.parseInt(input.overall, 10),
    headline: clean(input.headline).slice(0, 200), body: clean(input.body), cats: {},
  };
  if (!COLLEGES[v.college]) e.college = "Choose the college you studied at.";
  if (!PROGRAMMES[v.programme]) e.programme = "Choose your programme.";
  if (!RELATIONS[v.relation]) e.relation = "Say whether you are a current student or a graduate.";
  const yr = new Date().getUTCFullYear();
  if (!Number.isInteger(v.batch) || v.batch < yr - 30 || v.batch > yr + 3) e.batch = `Enter your graduation year (for example ${yr + 1}).`;
  if (!Number.isInteger(v.overall) || v.overall < 1 || v.overall > 5) e.overall = "Give an overall rating from 1 to 5.";
  for (const k of Object.keys(CATS)) {
    const raw = input.cats && input.cats[k];
    if (raw === undefined || raw === null || raw === "") continue;
    const n = Number.parseInt(raw, 10);
    if (!Number.isInteger(n) || n < 1 || n > 5) e["cat_" + k] = "Ratings run from 1 to 5.";
    else v.cats[k] = n;
  }
  if (v.headline.length > LIMITS.headMax) e.headline = `Keep the headline under ${LIMITS.headMax} characters.`;
  if (v.body.length < LIMITS.bodyMin) e.body = `Write at least ${LIMITS.bodyMin} characters, so readers get real detail (you have ${v.body.length}).`;
  else if (v.body.length > LIMITS.bodyMax) e.body = `Keep it under ${LIMITS.bodyMax} characters (you have ${v.body.length}).`;
  const text = v.headline + "\n" + v.body;
  if (!e.body && RX_EMAIL.test(text)) e.body = "Please remove email addresses. Reviews are published without contact details.";
  else if (!e.body && RX_URL.test(text)) e.body = "Please remove links and web addresses.";
  else if (!e.body && RX_PHONE.test(text)) e.body = "Please remove phone numbers. Reviews are published without contact details.";
  const letters = v.body.replace(/[^A-Za-z]/g, "");
  if (!e.body && letters.length > 40 && letters.replace(/[^A-Z]/g, "").length / letters.length > 0.7) e.body = "Please write in normal sentence case rather than capitals.";
  if (input.consent !== true && input.consent !== "true" && input.consent !== "on") e.consent = "Confirm that this is your own experience and follows the guidelines.";
  return { ok: Object.keys(e).length === 0, errors: e, value: v };
}

export const publicView = (r) => ({
  id: r.id, college: r.college, collegeName: COLLEGES[r.college], programme: r.programme, programmeName: PROGRAMMES[r.programme],
  relation: r.relation, relationName: RELATIONS[r.relation], batch: r.batch, overall: r.overall, cats: r.cats, headline: r.headline, body: r.body,
  date: r.createdAt.slice(0, 10), verified: r.verified === true, verifyNote: r.verified ? r.verifyNote : null,
});

export async function submit(store, input, meta) {
  // spam traps: hidden field and a minimum time on the form
  if (input.website) return { status: 400, body: { error: "rejected", message: "This submission could not be accepted." } };
  const started = Number(input.started);
  if (!Number.isFinite(started) || meta.now - started < LIMITS.minFillMs) return { status: 400, body: { error: "too_fast", message: "That was submitted very quickly. Please read it through and submit again." } };
  const chk = validate(input);
  if (!chk.ok) return { status: 422, body: { error: "invalid", errors: chk.errors } };
  const v = chk.value;
  const dupKey = sha(norm(v.body));
  if (await store.has("dup", dupKey)) return { status: 409, body: { error: "duplicate", message: "This review has already been submitted. It is waiting for moderation." } };
  const fp = meta.fp;
  if (!(await store.setOnce(`once:${fp}:${v.college}`, LIMITS.perCollegeDays * 86400))) return { status: 409, body: { error: "duplicate_college", message: `A review for ${COLLEGES[v.college]} was already sent from this device recently. One review per college is enough; it is waiting for moderation.` } };
  const n = await store.incr(`day:${fp}`, 86400);
  if (n > LIMITS.perDay) return { status: 429, body: { error: "rate_limited", message: "Too many reviews from this device today. Please try again tomorrow." } };
  const id = crypto.randomBytes(9).toString("base64url");
  const r = { id, ...v, status: "pending", verified: false, verifyNote: null, createdAt: new Date(meta.now).toISOString(), moderatedAt: null, rejectReason: null, reports: [], fp, dupKey };
  await store.save(r);
  await store.add("dup", dupKey);
  return { status: 201, body: { ok: true, id, status: "pending", message: "Thank you. Your review is pending moderation and is not public yet." } };
}

export async function listPublic(store, q) {
  const all = (await store.all()).filter((r) => r.status === "approved");
  let list = all;
  if (q.college && COLLEGES[q.college]) list = list.filter((r) => r.college === q.college);
  if (q.programme && PROGRAMMES[q.programme]) list = list.filter((r) => r.programme === q.programme);
  if (q.category && CATS[q.category]) list = list.filter((r) => r.cats && r.cats[q.category]);
  if (q.tone === "positive") list = list.filter((r) => r.overall >= 4);
  if (q.tone === "critical") list = list.filter((r) => r.overall <= 2);
  const sort = q.sort || "newest";
  list = list.slice().sort((a, b) => sort === "rating_high" ? b.overall - a.overall || b.createdAt.localeCompare(a.createdAt)
    : sort === "rating_low" ? a.overall - b.overall || b.createdAt.localeCompare(a.createdAt) : b.createdAt.localeCompare(a.createdAt));
  const counts = {};
  for (const r of all) counts[r.college] = (counts[r.college] || 0) + 1;
  // a rating distribution only once there is enough genuine data
  let dist = null;
  if (q.college && COLLEGES[q.college]) {
    const mine = all.filter((r) => r.college === q.college);
    if (mine.length >= 5) { dist = [0, 0, 0, 0, 0]; mine.forEach((r) => dist[r.overall - 1]++); }
  }
  const limit = Math.min(Math.max(Number.parseInt(q.limit, 10) || 50, 1), 100);
  return { status: 200, body: { reviews: list.slice(0, limit).map(publicView), total: list.length, counts, dist, minForDistribution: 5 } };
}

export async function report(store, input, meta) {
  const r = await store.get(String(input.id || ""));
  if (!r || r.status !== "approved") return { status: 404, body: { error: "not_found", message: "That review is no longer available." } };
  if (!REPORT_REASONS[input.reason]) return { status: 422, body: { error: "invalid", errors: { reason: "Choose a reason." } } };
  const note = clean(input.note).slice(0, LIMITS.noteMax);
  if (!(await store.setOnce(`rep:${meta.fp}:${r.id}`, 365 * 86400))) return { status: 409, body: { error: "already_reported", message: "You have already reported this review. A moderator will look at it." } };
  r.reports = (r.reports || []).concat([{ reason: input.reason, note, at: new Date(meta.now).toISOString() }]);
  if (r.reports.length >= LIMITS.hideAfterReports) { r.status = "hidden"; r.moderatedAt = null; }
  await store.save(r);
  return { status: 200, body: { ok: true, message: "Thanks. A moderator will review this report." } };
}

export function checkAdmin(header, token) {
  if (!token || token.length < 24) return { status: 503, body: { error: "admin_disabled", message: "Moderation is switched off: no ADMIN_TOKEN (24+ characters) is set on the server." } };
  const got = String(header || "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(sha(got)), b = Buffer.from(sha(token));
  if (!got || !crypto.timingSafeEqual(a, b)) return { status: 401, body: { error: "unauthorised", message: "That moderation key is not valid." } };
  return null;
}

export async function adminList(store, q) {
  const status = ["pending", "approved", "rejected", "hidden"].includes(q.status) ? q.status : "pending";
  const list = (await store.all()).filter((r) => r.status === status).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const tally = { pending: 0, approved: 0, rejected: 0, hidden: 0 };
  (await store.all()).forEach((r) => { tally[r.status] = (tally[r.status] || 0) + 1; });
  return { status: 200, body: { reviews: list.map((r) => ({ ...publicView(r), status: r.status, rejectReason: r.rejectReason, reports: r.reports || [], createdAt: r.createdAt })), tally } };
}

export async function adminAct(store, input, meta) {
  const r = await store.get(String(input.id || ""));
  if (!r) return { status: 404, body: { error: "not_found" } };
  const a = input.action, note = clean(input.note).slice(0, LIMITS.noteMax);
  if (a === "approve") { r.status = "approved"; r.rejectReason = null; }
  else if (a === "reject") { if (!note) return { status: 422, body: { error: "invalid", errors: { note: "Give a reason for rejecting." } } }; r.status = "rejected"; r.rejectReason = note; r.verified = false; }
  else if (a === "verify") { if (r.status !== "approved") return { status: 409, body: { error: "not_approved", message: "Approve a review before marking it verified." } }; if (!note) return { status: 422, body: { error: "invalid", errors: { note: "Say how the reviewer was verified." } } }; r.verified = true; r.verifyNote = note; }
  else if (a === "unverify") { r.verified = false; r.verifyNote = null; }
  else if (a === "hide") { r.status = "hidden"; }
  else if (a === "clear_reports") { r.reports = []; }
  else return { status: 422, body: { error: "invalid", errors: { action: "Unknown action." } } };
  r.moderatedAt = new Date(meta.now).toISOString();
  await store.save(r);
  return { status: 200, body: { ok: true, review: { id: r.id, status: r.status, verified: r.verified } } };
}
