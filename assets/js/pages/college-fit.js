class Component extends DCLogic {
ui() {
if (!this._h) {
const self = this;
const refs = {};
const ang = new WeakMap();
const isHex = function (el) { return el.getAttribute('data-kind') === 'hex'; };
const base = function (el) { return isHex(el) ? 0 : -18; };
const step = function (el) { return isHex(el) ? 60 : 180; };
const tf = function (el, a) { el.style.transform = isHex(el) ? 'rotateX(-10deg) rotateY(' + a + 'deg)' : 'perspective(1100px) rotateX(8deg) rotateY(' + a + 'deg)'; };
const st = {};
this._aim = function (x, y) {
const svg = refs.L;
if (!svg) return;
const r = svg.getBoundingClientRect();
[[80, 'IL'], [120, 'IR']].forEach(function (p) {
const iris = refs[p[1]];
if (!iris) return;
const ex = r.left + r.width * p[0] / 200, ey = r.top + r.height * 104 / 240;
const dx = x - ex, dy = y - ey;
const d = Math.max(1, Math.sqrt(dx * dx + dy * dy));
const k = Math.min(1, d / 120);
iris.style.transform = 'translate(' + (dx / d * 5.5 * k).toFixed(2) + 'px, ' + (dy / d * 5 * k).toFixed(2) + 'px)';
});
};
this._h = {
fold: function (e) {
const b = e.currentTarget, sec = b.closest('.sec'), body = sec && sec.querySelector('.fold-b');
if (!body) return;
const shown = window.getComputedStyle(body).display !== 'none';
sec.classList.toggle('folded', shown); sec.classList.toggle('unfolded', !shown);
b.setAttribute('aria-expanded', shown ? 'false' : 'true');
},
colF: function () {
const g = document.querySelector('.cl-grid');
if (!g) return;
const ty = document.querySelector('.cl-type').value, ex = document.querySelector('.cl-exam').value, so = document.querySelector('.cl-sort').value;
const qel = document.querySelector('.cl-q'), qv = qel ? qel.value.trim().toLowerCase() : '';
try { window.sessionStorage.setItem('colF', JSON.stringify({ ty: ty, ex: ex, so: so, q: qel ? qel.value : '' })); } catch (err) { }
const cards = Array.prototype.slice.call(g.querySelectorAll('.cc'));
let n = 0, miss = 0;
cards.forEach(function (c) {
const exs = (c.getAttribute('data-exam') || '').split(' ');
const words = qv ? qv.split(/\s+/) : [], hay = c.getAttribute('data-q') || '';
const ok = (ty === 'all' || c.getAttribute('data-kind') === ty) && (ex === 'all' || (ex === 'cat' ? exs.indexOf('cat') >= 0 : exs.indexOf('other') >= 0)) && words.every(function (w) { return hay.indexOf(w) >= 0; });
if (ok) { c.removeAttribute('hidden'); n++; } else c.setAttribute('hidden', '');
});
const num = function (c, k) { const v = c.getAttribute('data-' + k); return v === '' || v === null ? null : parseFloat(v); };
const xk = { fee: 'feex', med: 'medx' }[so];
const isX = function (c) { return !!(xk && c.getAttribute('data-' + xk)); };
const dir = { rank: 1, fee: 1, med: -1, cat: -1, int: -1, ord: 1 };
cards.sort(function (a, b) {
if (so === 'name') return a.getAttribute('data-name').localeCompare(b.getAttribute('data-name'));
const k = so, x = num(a, k), y = num(b, k);
if (x === null && y === null) return (isX(b) - isX(a)) || num(a, 'ord') - num(b, 'ord');
if (x === null) return 1; if (y === null) return -1;
if (k === 'rank' && x === 999 && y === 999) return num(a, 'ord') - num(b, 'ord');
return dir[k] * (x - y) || num(a, 'ord') - num(b, 'ord');
});
let xn = 0;
cards.forEach(function (c) { g.appendChild(c); if (!c.hasAttribute('hidden') && so !== 'ord' && so !== 'name' && (num(c, so) === null || (so === 'rank' && num(c, so) === 999))) { if (isX(c)) xn++; else miss++; } });
const labels = { ord: '', rank: 'NIRF 2025 rank', med: 'median salary', fee: 'fee', cat: 'CAT share', int: 'interview share', name: '' };
const cnt = document.querySelector('.cl-count');
if (cnt) cnt.textContent = (n === 12 ? 'Showing all 12 colleges.' : 'Showing ' + n + ' of 12 colleges.') + (miss ? ' ' + miss + (miss === 1 ? ' has' : ' have') + ' no ' + labels[so] + ' and ' + (miss === 1 ? 'is' : 'are') + ' listed last.' : '') + (n === 0 ? ' Change a filter to see colleges.' : '') + (xn ? ' ' + xn + (so === 'fee' ? (xn === 1 ? ' fee covers' : ' fees cover') + ' something different (all-in cost, an estimate or tuition only), so ' + (xn === 1 ? 'it is' : 'they are') + ' not ranked and listed after the rest.' : (xn === 1 ? ' median includes' : ' medians include') + ' a different programme, so ' + (xn === 1 ? 'it is' : 'they are') + ' not ranked and listed after the rest.') : '') + (so === 'fee' ? ' Ranked fees are whole-programme fees for different batches; read each card’s fee line.' : '');
if (cnt && !n) cnt.textContent = qv ? 'No college matches “' + qel.value.trim() + '”' + (ty !== 'all' || ex !== 'all' ? ' with these filters' : '') + '. Try a city, a short name like IIMA, or an exam.' : 'No college matches these filters. Change a filter to see colleges.';
const rb = document.querySelector('.cl-reset'); if (rb) rb.hidden = n > 0;
},
goCmp: function (e) {
const id = e.currentTarget.getAttribute('data-id'), bid = e.currentTarget.getAttribute('data-b');
try { window.sessionStorage.setItem('h2hA', id); if (bid) window.sessionStorage.setItem('h2hB', bid); } catch (err) { }
},
goRev: function (e) {
const id = e.currentTarget.getAttribute('data-college'), w = e.currentTarget.getAttribute('data-write');
try { window.sessionStorage.setItem('rvCollege', id); if (w) window.sessionStorage.setItem('rvWrite', '1'); } catch (err) { }
},
revF: function () {
const c = document.querySelector('.rv-c').value, t = document.querySelector('.rv-t').value;
let n = 0;
document.querySelectorAll('.rv').forEach(function (r) { const ok = (c === 'all' || r.getAttribute('data-c') === c) && (t === 'all' || r.getAttribute('data-t') === t); if (ok) { r.removeAttribute('hidden'); n++; } else r.setAttribute('hidden', ''); });
const emp = document.querySelector('.rv-empty'), cnt = document.querySelector('.rv-count');
const cs = document.querySelector('.rv-c'), nm = c === 'all' ? '' : ' for ' + cs.options[cs.selectedIndex].text;
const kind = t === 'all' ? 'reviews' : t === 'written' ? 'written reviews' : 'video testimonials';
if (emp) { if (n) emp.setAttribute('hidden', ''); else emp.removeAttribute('hidden'); const et = emp.querySelector('.rv-et'); if (et) et.textContent = 'No verified ' + kind + nm + ' yet'; }
if (cnt) cnt.textContent = n ? n + ' verified ' + kind + nm + '.' : 'No verified ' + kind + nm + ' yet.';
},
rvInit: function () {
const API = '/api/reviews';
const COL = { iima: 'IIM Ahmedabad', iimb: 'IIM Bangalore', iimc: 'IIM Calcutta', iimi: 'IIM Indore', iimk: 'IIM Kozhikode', iimm: 'IIM Mumbai', iims: 'IIM Shillong', isb: 'ISB', xlri: 'XLRI Jamshedpur', fms: 'FMS Delhi', iitd: 'IIT Delhi (DMS)', jbims: 'JBIMS' };
const CATS = { academic: 'Academic experience', faculty: 'Faculty and teaching', campus: 'Campus life', peers: 'Peer network', placements: 'Placements and career support', infra: 'Infrastructure', roi: 'Fees and return on investment' };
const LIM = { bodyMin: 200, bodyMax: 4000, headMax: 90 };
const esc = function (s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
const stars = function (n) { let o = ''; for (let i = 1; i <= 5; i++) o += '<span class="' + (i <= n ? 'on' : 'off') + '">★</span>'; return '<span class="rv-stars" role="img" aria-label="Rated ' + n + ' out of 5">' + o + '</span>'; };
const fmtDate = function (d) { try { return new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); } catch (e) { return d; } };
const revHref = (function () { const a = document.querySelector('a[href*="eviews"]'); return a ? a.getAttribute('href').split('?')[0].split('#')[0] : '/reviews'; })();
const get = function (url) {
if (noServer) return Promise.resolve({ status: 404, body: { error: 'no_api' } });
const ctl = window.AbortController ? new AbortController() : null;
const t = setTimeout(function () { if (ctl) ctl.abort(); }, 9000);
return fetch(url, { headers: { Accept: 'application/json' }, signal: ctl ? ctl.signal : undefined }).then(function (r) {
clearTimeout(t);
const ct = r.headers.get('content-type') || '';
if (ct.indexOf('json') < 0) return { status: r.status === 404 ? 404 : r.status, body: { error: r.status === 404 ? 'no_api' : 'bad_response' } };
return r.json().then(function (b) { return { status: r.status, body: b }; });
}).catch(function () { clearTimeout(t); return { status: 0, body: { error: 'network' } }; });
};
const post = function (url, data) {
return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) }).then(function (r) {
const ct = r.headers.get('content-type') || '';
if (ct.indexOf('json') < 0) return { status: r.status, body: { error: r.status === 404 ? 'no_api' : 'bad_response' } };
return r.json().then(function (b) { return { status: r.status, body: b }; });
}).catch(function () { return { status: 0, body: { error: 'network' } }; });
};
const offline = function (st) { return st.status === 503 || st.status === 404 || (st.body && (st.body.configured === false || st.body.error === 'not_configured' || st.body.error === 'no_api')); };
// the design canvas has no server behind it, so don't call one
const noServer = /\.dc\.html$/.test(window.location.pathname) || window.location.protocol === 'about:' || window.location.protocol === 'blob:' || window.location.protocol === 'file:';
const OFF_MSG = 'The review service is not connected to a database on this copy of the site, so reviews can’t be read or sent here yet. Nothing you type would be saved, so the form stays closed.';
const card = function (r, compact) {
const paras = esc(r.body).split(/\n\n+/).map(function (p) { return '<p>' + p.replace(/\n/g, '<br>') + '</p>'; }).join('');
const long = r.body.length > 520;
const cats = Object.keys(CATS).filter(function (k) { return r.cats && r.cats[k]; }).map(function (k) { return '<div><dt>' + CATS[k] + '</dt><dd>' + stars(r.cats[k]) + '</dd></div>'; }).join('');
const badge = r.verified ? '<span class="h2st off" title="' + esc(r.verifyNote || '') + '">Verified by a moderator</span>' : '<span class="h2st rep">Unverified</span>';
return '<article class="rvc" data-id="' + esc(r.id) + '">' +
'<header class="rvc-h">' + stars(r.overall) + '<h3>' + esc(r.headline || ('A ' + r.relationName.toLowerCase() + '’s review of ' + r.collegeName)) + '</h3>' +
'<p class="rvc-m"><b>' + esc(r.collegeName) + '</b> · ' + esc(r.programmeName) + ' · Class of ' + esc(r.batch) + ' · ' + esc(r.relationName) + '</p>' +
'<p class="rvc-b">' + badge + '<span class="rv-op">Personal opinion</span><span class="rvc-d">Posted ' + fmtDate(r.date) + '</span></p></header>' +
'<div class="rvc-t' + (long && !compact ? ' clamp' : '') + '" id="rvt-' + esc(r.id) + '">' + paras + '</div>' +
(long && !compact ? '<button type="button" class="lnk rv-more" aria-expanded="false" aria-controls="rvt-' + esc(r.id) + '">Read the full review</button>' : '') +
(cats && !compact ? '<dl class="rvc-c">' + cats + '</dl>' : '') +
(compact ? '' : '<footer class="rvc-f"><button type="button" class="lnk rv-rep" aria-expanded="false">Report this review</button><div class="rv-repf" hidden></div><p class="rv-repmsg" role="status"></p></footer>') +
'</article>';
};

// ---------- college page snippet ----------
const snip = document.querySelector('.rv-snip');
if (snip) {
const cid = snip.getAttribute('data-college'), name = COL[cid] || '';
const box = snip.querySelector('.rv-snip-b');
box.innerHTML = '<p class="rv-load" role="status">Loading reviews…</p>';
get(API + '?college=' + encodeURIComponent(cid) + '&limit=2').then(function (st) {
if (offline(st)) { box.innerHTML = '<p class="rv-off">Student reviews for ' + esc(name) + ' will appear here once the review service is switched on. Every review is moderated before it is published.</p>'; return; }
if (st.status !== 200) { box.innerHTML = '<p class="rv-off">Reviews couldn’t be loaded just now. <button type="button" class="lnk rv-retry">Try again</button></p>'; box.querySelector('.rv-retry').addEventListener('click', function () { self._h.rvInit(); }); return; }
const n = (st.body.counts && st.body.counts[cid]) || 0;
if (!n) { box.innerHTML = '<p class="rv-off">No published reviews for ' + esc(name) + ' yet. If you study or studied here, yours could be the first.</p>'; return; }
box.innerHTML = '<p class="rv-n">' + n + ' published review' + (n === 1 ? '' : 's') + '. Each one is a personal opinion, checked by a moderator for the guidelines, not for accuracy.</p><div class="rv-grid">' + st.body.reviews.map(function (r) { return card(r, true); }).join('') + '</div>';
});
snip.querySelectorAll('a[data-college]').forEach(function (a) { a.addEventListener('click', function () { try { sessionStorage.setItem('rvCollege', cid); if (a.getAttribute('data-write')) sessionStorage.setItem('rvWrite', '1'); } catch (e) { } }); });
}

// ---------- reviews page ----------
const app = document.querySelector('.rv-app');
if (!app || app.getAttribute('data-ready')) return;
app.setAttribute('data-ready', '1');
const $ = function (s) { return app.querySelector(s); };
const sel = { college: $('.rv-fc'), programme: $('.rv-fp'), category: $('.rv-fk'), tone: $('.rv-ft'), sort: $('.rv-fs') };
const list = $('.rv-list2'), status = $('.rv-status'), dist = $('.rv-dist'), writeBtn = $('.rv-write'), offBox = $('.rv-offbox');
let svcOff = false, lastCounts = {};
// state from the address or from the link that brought the reader here
try {
const q = new URLSearchParams(window.location.search);
Object.keys(sel).forEach(function (k) { const v = q.get(k); if (v && sel[k] && Array.prototype.some.call(sel[k].options, function (o) { return o.value === v; })) sel[k].value = v; });
const c = sessionStorage.getItem('rvCollege'); if (c && !q.get('college')) sel.college.value = c; sessionStorage.removeItem('rvCollege');
} catch (e) { }
const qs = function () { const p = []; Object.keys(sel).forEach(function (k) { const v = sel[k].value; if (v && v !== 'all' && !(k === 'sort' && v === 'newest')) p.push(k + '=' + encodeURIComponent(v)); }); return p.join('&'); };
const syncUrl = function () { try { if (/\.dc\.html$/.test(window.location.pathname) || window.location.protocol === 'about:') return; const s = qs(); history.replaceState(null, '', window.location.pathname + (s ? '?' + s : '')); } catch (e) { } };
const setOff = function () {
svcOff = true; offBox.hidden = false; offBox.querySelector('.rv-offt').textContent = OFF_MSG;
writeBtn.setAttribute('aria-disabled', 'true'); writeBtn.setAttribute('aria-describedby', 'rv-offnote');
const on = $('.rv-offnote'); if (on) on.hidden = false;
};
const load = function () {
syncUrl(); if (typeof renderChips === 'function') renderChips();
status.textContent = 'Loading reviews…'; list.setAttribute('aria-busy', 'true');
list.innerHTML = '<div class="rv-skel" aria-hidden="true"><i></i><i></i><i></i></div>';
get(API + '?' + qs()).then(function (st) {
list.removeAttribute('aria-busy');
if (offline(st)) { setOff(); status.textContent = 'Live reviews aren’t available yet: the review service isn’t connected.'; dist.innerHTML = ''; list.innerHTML = '<div class="rv-empty2 rv-pending"><h3>Live reviews aren’t available yet</h3><p>Moderated reviews will appear here once the production review service is connected. Each will show its rating, college, programme, graduation year, posting date and a label: <span class="h2st rep">Unverified</span> by default, or <span class="h2st off">Verified by a moderator</span> only after a real check.</p><p>Until then this page shows none. No review, rating or badge here is invented.</p></div>'; return; }
if (st.status !== 200) {
status.textContent = 'Reviews couldn’t be loaded.';
list.innerHTML = '<div class="rv-empty2"><h3>Reviews couldn’t be loaded</h3><p>The connection failed or the service didn’t answer. Your filters are kept.</p><button type="button" class="btn rv-retry2">Try again</button></div>';
list.querySelector('.rv-retry2').addEventListener('click', load); return;
}
const b = st.body; lastCounts = b.counts || {};
Array.prototype.forEach.call(sel.college.options, function (o) { if (o.value !== 'all') o.textContent = COL[o.value] + (lastCounts[o.value] ? ' (' + lastCounts[o.value] + ')' : ''); });
const filtered = qs().replace(/(^|&)sort=[^&]*/, '') !== '';
const anyAtAll = Object.keys(lastCounts).length > 0;
status.textContent = b.total ? 'Showing ' + Math.min(b.total, b.reviews.length) + ' of ' + b.total + ' published review' + (b.total === 1 ? '' : 's') + '.' : (anyAtAll || filtered ? 'No reviews match these filters.' : 'No reviews published yet.');
if (!b.total) {
list.innerHTML = filtered ? '<div class="rv-empty2"><h3>Nothing matches these filters</h3><p>Try another college or programme, or clear the filters to see every published review.</p><button type="button" class="btn rv-clear">Clear filters</button></div>'
: '<div class="rv-empty2"><h3>No reviews yet</h3><p>Nothing has been published so far. That’s deliberate: no review here is written by us or copied from elsewhere. If you study or studied at one of these colleges, you can write the first one.</p></div>';
const cl = list.querySelector('.rv-clear'); if (cl) cl.addEventListener('click', function () { sel.college.value = 'all'; sel.programme.value = 'all'; sel.category.value = 'all'; sel.tone.value = 'all'; load(); });
} else list.innerHTML = b.reviews.map(function (r) { return card(r, false); }).join('');
if (b.dist) {
const tot = b.dist.reduce(function (a, c) { return a + c; }, 0);
dist.innerHTML = '<h3>How ' + esc(COL[sel.college.value]) + ' was rated</h3><p class="note">From ' + tot + ' published reviews. Opinions, not a measure of quality.</p>' + [5, 4, 3, 2, 1].map(function (s) { const n = b.dist[s - 1]; return '<div class="rv-bar"><span>' + s + ' ★</span><span class="trk"><i style="width:' + Math.round(100 * n / tot) + '%"></i></span><span>' + n + '</span></div>'; }).join('');
} else dist.innerHTML = sel.college.value !== 'all' ? '<p class="note">A rating breakdown appears once a college has at least ' + (b.minForDistribution || 5) + ' published reviews, so a handful of opinions isn’t passed off as a score.</p>' : '';
});
};
// ---------- filter sheet (phones): changes are staged until "Show reviews"; Escape or Cancel restores ----------
const sheet = $('.rv-fsheet'), trig = $('.rv-ftrig'), chips = $('.rv-chips'), fcount = $('.rv-fcount');
const DEF = { college: 'all', programme: 'all', category: 'all', tone: 'all', sort: 'newest' };
const LBL = { college: 'College', programme: 'Programme', category: 'Topic', tone: 'Tone', sort: 'Sort' };
let snap = null;
const sheetOpen = function () { return sheet && sheet.classList.contains('open'); };
const openSheet = function () {
snap = {}; Object.keys(sel).forEach(function (k) { snap[k] = sel[k].value; });
sheet.classList.add('open'); sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
trig.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('sheet-lock', 'fsheet-lock');
setTimeout(function () { sel.college.focus(); }, 20);
};
const closeSheet = function (apply) {
if (!sheetOpen()) return;
if (!apply && snap) Object.keys(sel).forEach(function (k) { sel[k].value = snap[k]; });
sheet.classList.remove('open'); sheet.removeAttribute('role'); sheet.removeAttribute('aria-modal');
trig.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('sheet-lock', 'fsheet-lock');
if (apply) load();
trig.focus();
};
const renderChips = function () {
let n = 0; const parts = [];
Object.keys(sel).forEach(function (k) {
if (sel[k].value === DEF[k]) return;
if (k !== 'sort') n++;
const txt = sel[k].options[sel[k].selectedIndex].textContent.replace(/ \(\d+\)$/, '');
parts.push('<button type="button" class="rv-chip" data-k="' + k + '" aria-label="Remove ' + LBL[k].toLowerCase() + ' filter: ' + esc(txt) + '">' + esc(txt) + '<span aria-hidden="true">×</span></button>');
});
chips.innerHTML = parts.join('');
if (fcount) { fcount.hidden = !n; fcount.textContent = n ? String(n) : ''; }
};
if (trig) trig.addEventListener('click', openSheet);
app.querySelector('.rv-fapply').addEventListener('click', function () { closeSheet(true); });
app.querySelector('.rv-fcancel').addEventListener('click', function () { closeSheet(false); });
app.querySelector('.rv-freset').addEventListener('click', function () { Object.keys(sel).forEach(function (k) { sel[k].value = DEF[k]; }); sel.college.focus(); });
document.addEventListener('keydown', function (e) {
if (!sheetOpen()) return;
if (e.key === 'Escape') { e.preventDefault(); closeSheet(false); return; }
if (e.key === 'Tab') {
const els = Array.prototype.slice.call(sheet.querySelectorAll('button, select'));
const first = els[0], last = els[els.length - 1];
if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
});
chips.addEventListener('click', function (e) { const c = e.target.closest('.rv-chip'); if (!c) return; const k = c.getAttribute('data-k'); sel[k].value = DEF[k]; load(); trig && trig.offsetParent ? trig.focus() : sel[k].focus(); });
Object.keys(sel).forEach(function (k) { sel[k].addEventListener('change', function () { if (!sheetOpen()) load(); }); });
// read more / report (event delegation)
list.addEventListener('click', function (e) {
const more = e.target.closest('.rv-more');
if (more) { const t = document.getElementById(more.getAttribute('aria-controls')); const open = more.getAttribute('aria-expanded') !== 'true'; t.classList.toggle('clamp', !open); more.setAttribute('aria-expanded', open ? 'true' : 'false'); more.textContent = open ? 'Show less' : 'Read the full review'; return; }
const rep = e.target.closest('.rv-rep');
if (rep) {
const art = rep.closest('.rvc'), f = art.querySelector('.rv-repf');
const open = f.hidden;
if (open && !f.innerHTML) {
const reasons = { false: 'Looks false or misleading', offensive: 'Abusive or offensive', personal: 'Shares personal or confidential information', spam: 'Spam or advertising', other: 'Something else' };
const rid = art.getAttribute('data-id');
f.innerHTML = '<fieldset><legend>Why are you reporting it?</legend>' + Object.keys(reasons).map(function (k) { return '<label class="rv-rad"><input type="radio" name="rr-' + esc(rid) + '" value="' + k + '"> ' + reasons[k] + '</label>'; }).join('') + '</fieldset><label class="lb">Anything a moderator should know? (optional)<textarea class="in rv-repn" maxlength="300" rows="2"></textarea></label><p class="rv-ferr" role="alert"></p><div class="rv-acts"><button type="button" class="btn pri rv-reps">Send report</button><button type="button" class="btn rv-repc">Cancel</button></div>';
}
f.hidden = !open; rep.setAttribute('aria-expanded', open ? 'true' : 'false');
if (open) { const first = f.querySelector('input'); if (first) first.focus(); }
return;
}
if (e.target.closest('.rv-repc')) { const art = e.target.closest('.rvc'); art.querySelector('.rv-repf').hidden = true; const r = art.querySelector('.rv-rep'); r.setAttribute('aria-expanded', 'false'); r.focus(); return; }
const send = e.target.closest('.rv-reps');
if (send) {
const art = send.closest('.rvc'), f = art.querySelector('.rv-repf'), msg = art.querySelector('.rv-repmsg'), err = f.querySelector('.rv-ferr');
const ch = f.querySelector('input:checked');
if (!ch) { err.textContent = 'Choose a reason first.'; f.querySelector('input').focus(); return; }
err.textContent = ''; send.disabled = true; send.textContent = 'Sending…';
post(API + '/report', { id: art.getAttribute('data-id'), reason: ch.value, note: f.querySelector('.rv-repn').value }).then(function (st) {
send.disabled = false; send.textContent = 'Send report';
if (st.status === 200 || st.status === 409) { f.hidden = true; const r = art.querySelector('.rv-rep'); r.hidden = true; msg.textContent = st.body.message || 'Thanks. A moderator will review this report.'; msg.className = 'rv-repmsg ok'; }
else if (st.status === 404) { msg.textContent = 'This review is no longer published.'; }
else err.textContent = (st.body && st.body.message) || 'The report couldn’t be sent. Please try again.';
});
}
});
// ---------- write a review (modal dialog) ----------
const dlg = $('.rv-dlg'), form = $('.rv-form'), sumBox = $('.rv-errsum'), okBox = $('.rv-ok');
let opener = null, started = 0;
const fld = function (n) { return form.querySelector('[name="' + n + '"]'); };
const openDlg = function () {
if (svcOff) { offBox.hidden = false; offBox.querySelector('.rv-offt').focus(); return; }
opener = document.activeElement; started = Date.now();
form.hidden = false; okBox.hidden = true; sumBox.hidden = true;
if (sel.college.value !== 'all' && !fld('college').value) fld('college').value = sel.college.value;
document.documentElement.classList.add('sheet-lock');
if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
setTimeout(function () { (fld('college').value ? fld('programme') : fld('college')).focus(); }, 30);
};
const closeDlg = function () { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); };
dlg.addEventListener('close', function () { document.documentElement.classList.remove('sheet-lock'); if (opener && opener.focus) opener.focus(); });
dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDlg(); });
writeBtn.addEventListener('click', openDlg);
app.querySelectorAll('.rv-close').forEach(function (b) { b.addEventListener('click', closeDlg); });
const body = fld('body'), cnt = $('.rv-cnt'), head = fld('headline'), hcnt = $('.rv-hcnt');
const upd = function () { const n = body.value.trim().length; cnt.textContent = n < LIM.bodyMin ? n + ' of at least ' + LIM.bodyMin + ' characters' : n + ' characters' + (n > LIM.bodyMax ? ' (over the ' + LIM.bodyMax + ' limit)' : ''); cnt.classList.toggle('good', n >= LIM.bodyMin && n <= LIM.bodyMax); hcnt.textContent = head.value.length + ' / ' + LIM.headMax; };
body.addEventListener('input', upd); head.addEventListener('input', upd); upd();
const setErr = function (name, msg) {
const el = name === 'overall' ? form.querySelector('.rv-overall') : name === 'relation' ? form.querySelector('.rv-rel') : fld(name);
const box = form.querySelector('[data-err="' + name + '"]');
if (box) box.textContent = msg || '';
if (el) { if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); }
};
const LABEL = { college: 'College', programme: 'Programme', relation: 'Your connection', batch: 'Graduation year', overall: 'Overall rating', headline: 'Headline', body: 'Your experience', consent: 'Confirmation' };
const showErrs = function (errs) {
Object.keys(LABEL).forEach(function (k) { setErr(k, ''); });
const keys = Object.keys(errs);
keys.forEach(function (k) { setErr(k, errs[k]); });
if (!keys.length) { sumBox.hidden = true; return; }
sumBox.hidden = false;
sumBox.innerHTML = '<h3>Please fix ' + (keys.length === 1 ? 'this' : 'these ' + keys.length + ' things') + ' before sending</h3><ul>' + keys.map(function (k) { return '<li><a href="#rvf-' + k + '" data-f="' + k + '">' + (LABEL[k] || k) + ': ' + esc(errs[k]) + '</a></li>'; }).join('') + '</ul>';
sumBox.focus();
};
sumBox.addEventListener('click', function (e) { const a = e.target.closest('a[data-f]'); if (!a) return; e.preventDefault(); const k = a.getAttribute('data-f'); const el = k === 'overall' ? form.querySelector('.rv-overall input') : k === 'relation' ? form.querySelector('.rv-rel input') : fld(k); if (el) el.focus(); });
const collect = function () {
const ov = form.querySelector('.rv-overall input:checked'), rel = form.querySelector('.rv-rel input:checked');
const cats = {}; Object.keys(CATS).forEach(function (k) { const v = fld('cat_' + k).value; if (v) cats[k] = v; });
return { college: fld('college').value, programme: fld('programme').value, relation: rel ? rel.value : '', batch: fld('batch').value, overall: ov ? ov.value : '', cats: cats, headline: head.value, body: body.value, consent: fld('consent').checked, website: fld('website').value, started: started };
};
const check = function (d) {
const e = {}, yr = new Date().getFullYear();
if (!d.college) e.college = 'Choose the college you studied at.';
if (!d.programme) e.programme = 'Choose your programme.';
if (!d.relation) e.relation = 'Say whether you are a current student or a graduate.';
const by = parseInt(d.batch, 10); if (!by || by < yr - 30 || by > yr + 3) e.batch = 'Enter your graduation year (for example ' + (yr + 1) + ').';
if (!d.overall) e.overall = 'Give an overall rating from 1 to 5.';
if (d.headline.length > LIM.headMax) e.headline = 'Keep the headline under ' + LIM.headMax + ' characters.';
const n = d.body.trim().length; if (n < LIM.bodyMin) e.body = 'Write at least ' + LIM.bodyMin + ' characters, so readers get real detail (you have ' + n + ').'; else if (n > LIM.bodyMax) e.body = 'Keep it under ' + LIM.bodyMax + ' characters.';
if (!d.consent) e.consent = 'Confirm that this is your own experience and follows the guidelines.';
return e;
};
const sendBtn = $('.rv-send'), formMsg = $('.rv-fmsg');
form.addEventListener('submit', function (ev) {
ev.preventDefault();
formMsg.textContent = '';
const d = collect(), errs = check(d);
showErrs(errs); if (Object.keys(errs).length) return;
sendBtn.disabled = true; sendBtn.classList.add('busy'); sendBtn.textContent = 'Sending…';
post(API, d).then(function (st) {
sendBtn.disabled = false; sendBtn.classList.remove('busy'); sendBtn.textContent = 'Send for moderation';
if (st.status === 201) {
form.hidden = true; okBox.hidden = false;
okBox.querySelector('.rv-okt').textContent = st.body.message || 'Thank you. Your review is pending moderation and is not public yet.';
okBox.querySelector('h3').focus();
form.reset(); upd(); return;
}
if (st.status === 422 && st.body.errors) { showErrs(st.body.errors); return; }
if (offline(st)) { closeDlg(); setOff(); return; }
formMsg.textContent = st.status === 0 ? 'Couldn’t reach the review service. Nothing was sent; your text is still here, so you can try again.' : (st.body && st.body.message) || 'Something went wrong. Nothing was saved. Please try again.';
formMsg.focus();
});
});
try { if (sessionStorage.getItem('rvWrite') || window.location.hash === '#write') { sessionStorage.removeItem('rvWrite'); setTimeout(function () { if (!svcOff) openDlg(); }, 600); } } catch (e) { }
load();
},

h2hData: function () {
if (self._h2d) return self._h2d;
const r = document.querySelector('.h2h-root');
if (!r) return null;
try { self._h2d = JSON.parse(r.getAttribute('data-d')); } catch (err) { self._h2d = null; }
return self._h2d;
},
h2hInit: function () {
const h = self._h, D = h.h2hData();
if (!D) return;
let a = null, b = null;
try { const q = new URLSearchParams(window.location.search); a = q.get('a'); b = q.get('b'); } catch (err) { }
const sa = document.querySelector('.h2-a'), sb = document.querySelector('.h2-b');
if (!a) { try { a = window.sessionStorage.getItem('h2hA'); window.sessionStorage.removeItem('h2hA'); if (!b) { b = window.sessionStorage.getItem('h2hB'); window.sessionStorage.removeItem('h2hB'); } } catch (err) { } if (a && !b && a === sb.value) b = a === 'iima' ? 'iimb' : 'iima'; }
if (a && D.c[a]) sa.value = a;
if (b && D.c[b]) sb.value = b;
if (sa.value === sb.value) { const alt = D.order.filter(function (k) { return k !== sa.value; })[0]; sb.value = alt; }
const chart = document.querySelector('.h2chart'), tip = document.querySelector('.h2tip'), sec = document.getElementById('h2-chart-sec');
const show = function (g) {
if (!g || !tip) return;
document.querySelectorAll('.h2g.on').forEach(function (x) { if (x !== g) x.classList.remove('on'); });
g.classList.add('on');
tip.innerHTML = g.getAttribute('data-tip');
tip.hidden = false;
const sr = sec.getBoundingClientRect(), gr = g.getBoundingClientRect();
const w = Math.min(300, sr.width - 24);
tip.style.maxWidth = w + 'px';
let left = gr.left - sr.left + Math.min(gr.width * 0.35, gr.width - w);
left = Math.max(12, Math.min(left, sr.width - w - 12));
tip.style.left = left + 'px';
tip.style.top = (gr.bottom - sr.top + 6) + 'px';
const bar = document.querySelector('.bbar');
const br = bar ? bar.getBoundingClientRect() : null;
const limit = (br && br.height > 0 && br.top < window.innerHeight) ? br.top : window.innerHeight;
const th = tip.getBoundingClientRect().height;
if (gr.bottom + 6 + th > limit - 4) tip.style.top = Math.max(0, gr.top - sr.top - th - 6) + 'px';
};
const hide = function () { if (tip) tip.hidden = true; document.querySelectorAll('.h2g.on').forEach(function (x) { x.classList.remove('on'); }); };
if (chart) {
chart.addEventListener('mouseover', function (e) { show(e.target.closest('.h2g')); });
chart.addEventListener('mouseleave', hide);
chart.addEventListener('focusin', function (e) { show(e.target.closest('.h2g')); });
chart.addEventListener('focusout', hide);
chart.addEventListener('click', function (e) { const g = e.target.closest('.h2g'); if (g && g.classList.contains('on') && e.pointerType === 'touch') hide(); else show(g); });
}
h.h2hRender();
},
h2hSel: function () { self._h.h2hRender(); },
h2hSwap: function () {
const sa = document.querySelector('.h2-a'), sb = document.querySelector('.h2-b');
const t = sa.value; sa.value = sb.value; sb.value = t;
self._h.h2hRender();
},
h2hPri: function (e) {
const b = e.currentTarget;
b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
self._h.h2hVerdict();
},
h2hFmt: function (k, v) {
if (v === null || v === undefined) return '';
if (k === 'rec') return Math.round(v) + '';
if (k === 'rank') return '#' + v;
if (k === 'score' || k === 'tlr' || k === 'rpc' || k === 'go' || k === 'oi' || k === 'pr') return String(Math.round(v * 100) / 100);
if (k === 'val') return (+v).toFixed(2) + '×';
if (k === 'w') return v + '%';
if (v >= 100) return '₹' + (v / 100).toFixed(2) + ' Cr';
return '₹' + (+v).toFixed(2) + ' L';
},
h2hCmp: function (a, b, dir, kind) {
if (a === null || a === undefined || b === null || b === undefined) return null;
if (!dir) return { s: 'nc' };
const d = a - b;
const big = Math.max(Math.abs(a), Math.abs(b)) || 1;
const sim = (kind === 'money' || kind === 'ratio' || kind === 'count') ? Math.abs(d) <= 0.05 * big : kind === 'rank' ? d === 0 : kind === 'pct' ? Math.abs(d) < 5 : Math.abs(d) <= 2;
if (sim) return { s: 'sim', d: d };
const aBetter = dir > 0 ? d > 0 : d < 0;
return { s: aBetter ? 'a' : 'b', d: d };
},
h2hNC: function (k, A, B) {
// returns a reason when two values exist but measure different things, else null
const D = self._h.h2hData();
const fee = function (c) { return c.fee; };
const feeWhy = function () {
const a = A.fee, b = B.fee;
if (a.v === null || b.v === null) return null;
if (a.scope !== b.scope) return 'they cover different things (' + A.short + ': ' + D.scopeLong[a.scope] + '; ' + B.short + ': ' + D.scopeLong[b.scope] + ')';
if (!a.batch || !b.batch) return 'the batch is not stated for ' + (!a.batch ? A.short : B.short);
if (a.batch !== b.batch) return 'they are for different batches (' + A.short + ' ' + a.batch + ', ' + B.short + ' ' + b.batch + ')';
return null;
};
const grpWhy = function (p) { const ga = A[p] && A[p].grp, gb = B[p] && B[p].grp; if (A[p].v === null || B[p].v === null) return null; return (ga || gb) && ga !== gb ? (ga || gb) : null; };
if (k === 'fee') return feeWhy();
if (k === 'med' || k === 'avg' || k === 'rec') return grpWhy(k);
if (k === 'val') return feeWhy() || grpWhy('med');
return null;
},
h2hRows: function () {
// key, label, sub, getter, dir (+1 higher is stronger, -1 lower is stronger, 0 no judgement), kind
const n = function (k) { return function (c) { return c.nirf ? c.nirf[k] : null; }; };
return [
{ g: 'Overview', rows: [
{ k: 'kind', l: 'Type of institution', t: 'txt', get: function (c) { return c.kind; } },
{ k: 'loc', l: 'Location', t: 'txt', get: function (c) { return c.city + ', ' + c.state; } },
{ k: 'prog', l: 'Flagship programme', t: 'txt', get: function (c) { return c.prog; } },
{ k: 'other', l: 'Other full-time programmes', s: 'Specialisations are electives within each programme', t: 'txt', get: function (c) { return c.other || null; }, miss: 'Not compiled' } ] },
{ g: 'Admission', note: 'From each college’s published policy, as on its page in this guide', rows: [
{ k: 'exam', l: 'Entrance exam', t: 'txt', get: function (c) { return c.exam; } },
{ k: 'min', l: 'Minimum to be considered', s: 'General category', t: 'txt', get: function (c) { return c.min.txt; }, st: function (c) { return c.min.st; }, src: function (c) { return c.min.src; } },
{ k: 'w', l: 'What decides the final score', s: 'Share of 100: CAT, interview, writing, profile', t: 'w', get: function (c) { return c.w; } } ] },
{ g: 'Dates', note: 'The next published date in each college’s 2027 cycle; status is worked out from today’s date', rows: [
{ k: 'cycle', l: 'Admission cycle', t: 'txt', get: function (c) { return c.cycle; } },
{ k: 'next', l: 'Next key date', s: 'From the college’s or exam body’s own page unless marked Reported', t: 'txt', get: function (c) { if (!c.next) return c.nextNa || null; let td = ''; try { td = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { td = new Date().toISOString().slice(0, 10); } const n = c.next, past = td > n.end, today = td === n.end; const w = n.kind === 'deadline' ? (today ? 'Closes today' : past ? 'Closed' : 'Open') : n.kind === 'event' ? (today ? 'Today' : past ? 'Done' : 'Upcoming') : (past ? 'Passed' : 'Expected'); return n.l + ': ' + n.t + ' (' + w + ')' + (c.nextNa ? '. ' + c.nextNa : ''); }, st: function (c) { return c.next ? c.next.st : 'na'; }, src: function (c) { return c.next ? c.next.src : ''; } } ] },
{ g: 'Cost', note: 'Two fees are ranked only when they are for the same batch and cover the same things', rows: [
{ k: 'fee', l: 'Programme fee', s: 'As published, with its batch and what it covers', p: 'fee', dir: -1, kind: 'money' },
{ k: 'val', l: 'Fee ÷ one year’s median salary', s: 'Computed here; lower means a faster payback', dir: -1, kind: 'ratio', get: function (c) { return (c.fee.v && c.med.v) ? Math.round(c.fee.v / c.med.v * 100) / 100 : null; }, miss: 'Needs both fee and median', st: function (c) { return (c.fee.v && c.med.v) ? 'calc' : 'na'; } } ] },
{ g: 'Placements', note: 'Class of 2025, final placements, the same year for both', rows: [
{ k: 'med', l: 'Median salary', s: 'Half the batch earned more than this', p: 'med', dir: 1, kind: 'money' },
{ k: 'avg', l: 'Average salary', p: 'avg', dir: 1, kind: 'money' },
{ k: 'high', l: 'Highest package', s: 'One offer; says little about a typical outcome, so not compared', p: 'high', dir: 0, kind: 'money' },
{ k: 'rec', l: 'Recruiters in final placements', s: 'Industry exposure', p: 'rec', dir: 1, kind: 'count' } ] },
{ g: 'Academic environment', note: 'NIRF 2025, Management; parameter detail is in the chart below', rows: [
{ k: 'rank', l: 'NIRF 2025 rank', dir: -1, kind: 'rank', get: function (c) { return c.nirf ? c.nirf.rank : null; } },
{ k: 'score', l: 'NIRF 2025 overall score', s: 'Out of 100', dir: 1, kind: 'score', get: n('score') },
{ k: 'tlr', l: 'Faculty and resources', s: 'NIRF teaching, learning & resources score', dir: 1, kind: 'score', get: n('tlr') } ] }
];
},
h2hRender: function () {
const h = self._h, D = h.h2hData();
if (!D) return;
const sa = document.querySelector('.h2-a'), sb = document.querySelector('.h2-b');
const ia = sa.value, ib = sb.value;
const A = D.c[ia], B = D.c[ib];
const live = document.querySelector('.h2live');
Array.prototype.forEach.call(sa.options, function (o) { o.disabled = o.value === ib; });
Array.prototype.forEach.call(sb.options, function (o) { o.disabled = o.value === ia; });
try { const u = new URL(window.location.href); u.searchParams.set('a', ia); u.searchParams.set('b', ib); window.history.replaceState(null, '', u.toString()); } catch (err) { }
if (ia === ib) {
if (live) { live.textContent = 'Pick two different colleges to compare.'; live.className = 'h2live warn'; }
return;
}
if (live) { live.textContent = 'Comparing ' + A.name + ' (A) with ' + B.name + ' (B).'; live.className = 'h2live'; }
const esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
const stTag = function (st) { return st === 'off' ? '<span class="h2st off">Official</span>' : st === 'rep' ? '<span class="h2st rep">Reported</span>' : st === 'calc' ? '<span class="h2st off">Computed</span>' : st === 'na' ? '<span class="h2st na">Not available</span>' : ''; };
const res = { a: [], b: [], sim: [], miss: [], nc: [] };
// table
let t = '<div class="h2hd"><span></span><span class="h2c"><i class="h2k ka"></i><a href="' + A.page + '">' + esc(A.name) + '</a></span><span class="h2c"><i class="h2k kb"></i><a href="' + B.page + '">' + esc(B.name) + '</a></span></div>';
const srcs = [];
h.h2hRows().forEach(function (grp, gi) {
t += '<div class="h2grp"><span>' + (gi + 1) + ' · ' + grp.g + '</span>' + (grp.note ? '<small>' + grp.note + '</small>' : '') + '</div>';
grp.rows.forEach(function (r) {
const cell = function (c) {
let v, st, note = '', src = '';
let batch = null, scope = null;
if (r.p) { v = c[r.p].v; st = c[r.p].st; note = c[r.p].note; src = c[r.p].src; batch = c[r.p].batch || null; scope = c[r.p].scope || null; }
else { v = r.get(c); st = r.st ? r.st(c) : ''; src = r.src ? r.src(c) : ''; }
if (r.k === 'score' || r.k === 'tlr' || r.k === 'rank') { st = c.nirf ? (r.k === 'tlr' ? 'rep' : 'off') : 'na'; note = (!c.nirf && r.k === 'rank') ? (c.nirfnote || '') : ''; src = c.nirf ? D.nirfSrc : ''; if (src) srcs.push(['NIRF rows', c.short, src, c.prov ? c.prov.nirf.url : '', c.prov ? c.prov.nirf.when : '']); src = ''; }
if (src) { const pk = r.p === 'fee' ? 'fee' : (r.p === 'med' || (r.p === 'avg' && c.avg.src === c.med.src)) ? 'med' : r.k === 'min' ? 'min' : r.p === 'high' ? 'high' : ''; const pv = pk && c.prov ? c.prov[pk] : null; srcs.push([r.l, c.short, src, pv ? pv.url : '', pv ? pv.when : '']); }
return { v: v, st: st, note: note, batch: batch, scope: scope };
};
const ca = cell(A), cb = cell(B);
let cmp = (r.dir !== undefined) ? h.h2hCmp(ca.v, cb.v, r.dir, r.kind) : null;
const ncWhy = (cmp && r.dir) ? h.h2hNC(r.k, A, B) : null;
if (ncWhy) { cmp = { s: 'x', why: ncWhy }; res.nc.push(r.l + ' (' + ncWhy + ')'); }
if (cmp && r.dir) { if (cmp.s === 'a') res.a.push([r, ca.v, cb.v]); else if (cmp.s === 'b') res.b.push([r, ca.v, cb.v]); else if (cmp.s === 'sim') res.sim.push(r.l); }
if (r.dir && (ca.v === null || cb.v === null || ca.v === undefined || cb.v === undefined)) res.miss.push(r.l);
const badge = function (side) {
if (!cmp) return (r.dir !== undefined && r.dir !== 0) ? '<span class="h2b nc">Can’t compare</span>' : '';
if (cmp.s === 'nc') return '';
if (cmp.s === 'x') return '<span class="h2b nc">Not directly comparable</span>';
if (cmp.s === 'sim') return '<span class="h2b sim">≈ Similar</span>';
const win = cmp.s === side;
const up = r.k === 'rank' ? win : (side === 'a') === (cmp.d > 0);
const word = r.k === 'rank' ? (win ? 'Better rank' : 'Lower rank') : (up ? 'Higher' : 'Lower');
const by = r.kind === 'money' ? ' by ' + h.h2hFmt('m', Math.abs(Math.round(cmp.d * 100) / 100)) : r.kind === 'score' ? ' by ' + (Math.round(Math.abs(cmp.d) * 100) / 100) : '';
return '<span class="h2b ' + (win ? 'lead' : 'trail') + '">' + (up ? '▲ ' : '▼ ') + word + (win ? by : '') + '</span>';
};
const val = function (c) {
if (r.t === 'w') {
if (!c.w) return '<span class="h2v txt">No points formula published</span><span class="h2n">' + esc(c.hol || '') + '</span>';
const cols = { exam: '#e2bd62', int: '#f38bb3', wri: '#c3a6e0', pro: '#f6e9ef' };
const nm = { exam: 'CAT', int: 'Interview', wri: 'Writing', pro: 'Profile' };
let bar = '<div class="h2wbar" role="img" aria-label="' + ['exam', 'int', 'wri', 'pro'].map(function (k) { return nm[k] + ' ' + c.w[k]; }).join(', ') + '">';
['exam', 'int', 'wri', 'pro'].forEach(function (k) { if (c.w[k]) bar += '<span style="width:' + c.w[k] + '%;background:' + cols[k] + '"></span>'; });
return '<span class="h2v txt">' + ['exam', 'int', 'wri', 'pro'].filter(function (k) { return c.w[k]; }).map(function (k) { return nm[k] + ' ' + c.w[k]; }).join(' · ') + '</span>' + bar + '</div>';
}
if (c.v === null || c.v === undefined || c.v === '') return '<span class="h2v miss"><span class="h2st na">' + (r.miss || (/^Not verified/.test(c.note || '') ? 'Not verified' : 'Not available')) + '</span></span>';
if (r.t === 'txt') return '<span class="h2v txt">' + esc(c.v) + '</span>';
return '<span class="h2v">' + h.h2hFmt(r.k === 'val' ? 'val' : r.kind === 'money' ? 'm' : r.k, c.v) + '</span>';
};
const one = function (c, side) {
const tag = (r.t === 'txt' && !r.st) || r.t === 'w' || c.v === null || c.v === undefined ? '' : stTag(c.st);
const b = badge(side);
const basis = (r.k === 'fee' && c.v !== null && c.v !== undefined) ? '<span class="h2fb">' + (c.batch ? 'Batch ' + esc(c.batch) : 'Batch not stated') + ' · ' + esc(D.scope[c.scope] || '') + '</span>' : '';
return '<div class="h2c">' + val(c) + basis + ((tag || b) ? '<div class="h2meta">' + b + tag + '</div>' : '') + (c.note ? '<span class="h2n">' + esc(c.note) + '</span>' : '') + '</div>';
};
t += '<div class="h2r" data-k="' + r.k + '"><div class="h2l">' + r.l + (r.s ? '<small>' + r.s + '</small>' : '') + '</div>' + one(ca, 'a') + one(cb, 'b') + '</div>';
});
});
t += '<div class="h2grp"><span>6 · Campus and student experience</span><small>Student-reported, kept apart from institutional data</small></div>';
[['Infrastructure and campus facilities', 'No comparable measure across these colleges.'], ['Hostel and accommodation', 'See the fee notes above for what each fee includes.'], ['Internships', 'Stipends are reported in different units, so they cannot be lined up fairly.'], ['Student reviews and satisfaction', 'Not included: no verified, comparable source.'], ['Alumni network', 'No published, comparable figure.']].forEach(function (x) {
t += '<div class="h2r"><div class="h2l">' + x[0] + '</div><div class="h2span"><span class="h2st na">Not available</span> ' + x[1] + '</div></div>';
});
const seen = {};
t += '<details class="h2src"><summary>Sources for every value above</summary><ul>' + srcs.filter(function (s) { const k = s.join('|'); if (seen[k]) return false; seen[k] = 1; return true; }).map(function (s) { return '<li><b>' + esc(s[1]) + ', ' + esc(s[0].toLowerCase()) + ':</b> ' + (s[3] ? '<a href="' + esc(s[3]) + '" rel="noopener">' + esc(s[2]) + '</a>' : esc(s[2]) + ' (no link yet)') + (s[4] ? ' <span class="qsrc-d">· ' + esc(s[4]) + '</span>' : '') + '</li>'; }).join('') + '<li><b>Fee ÷ median:</b> computed here from the two values above it.</li></ul></details>';
document.querySelector('.h2tbl').innerHTML = t;
// summary
const fmtPair = function (x) { const r = x[0]; const k = r.k === 'val' ? 'val' : r.kind === 'money' ? 'm' : r.k; return r.l + ': ' + h.h2hFmt(k, x[1]) + ' vs ' + h.h2hFmt(k, x[2]); };
const rel = function (x) { return Math.abs(x[1] - x[2]) / (Math.max(Math.abs(x[1]), Math.abs(x[2])) || 1); };
const col = function (C, list, key) {
const top = list.slice().sort(function (p, q) { return rel(q) - rel(p); });
return '<div class="h2col"><h3><i class="h2k ' + key + '"></i>' + esc(C.name) + '</h3>' + (top.length ? '<ul>' + top.map(function (x) { return '<li>' + fmtPair(x) + '</li>'; }).join('') + '</ul>' : '<p>No clear lead on the measures that can be compared.</p>') + '</div>';
};
// keep the ordering A then B in each pair as (this college vs the other)
const flip = function (x) { return [x[0], x[2], x[1]]; };
let s = col(A, res.a, 'ka') + col(B, res.b.map(flip), 'kb');
s += '<p class="h2also">' + (res.sim.length ? 'Similar on: ' + res.sim.join(', ') + '. ' : '') + (res.nc.length ? 'Not directly comparable: ' + esc(res.nc.join('; ')) + '. ' : '') + (res.miss.length ? 'Can’t compare (data missing for at least one): ' + res.miss.join(', ') + '.' : '') + '</p>';
document.querySelector('.h2sum').innerHTML = s;
// chart
const na = document.querySelector('.h2na-a'), nb = document.querySelector('.h2na-b');
if (na) na.textContent = 'A · ' + A.name; if (nb) nb.textContent = 'B · ' + B.name;
let ch = '<div class="h2axis" aria-hidden="true"><span></span><span class="ax"><span style="left:0">0</span><span style="left:25%">25</span><span style="left:50%">50</span><span style="left:75%">75</span><span style="left:100%">100</span></span><span></span></div>';
const keys = D.nirfKeys.concat([['score', 'Overall NIRF score', 'Weighted total of the five parameters above', 0]]);
keys.forEach(function (kk) {
const k = kk[0];
const va = A.nirf ? A.nirf[k] : null, vb = B.nirf ? B.nirf[k] : null;
const bar = function (v, cls, C) { return v === null ? '<div class="bw"><span class="nr">' + esc(C.short) + ': not in NIRF 2025</span></div>' : '<div class="bw"><i class="' + cls + '" style="width:' + v + '%"></i><em style="left:calc(' + v + '% + 6px)">' + h.h2hFmt(k, v) + '</em></div>'; };
let diff = '—', who = '';
if (va !== null && vb !== null) { const d = Math.round((va - vb) * 100) / 100; if (Math.abs(d) <= 2) { diff = '≈'; who = 'similar'; } else { diff = '+' + Math.abs(d).toFixed(1); who = d > 0 ? A.short : B.short; } }
const lab = kk[1] + (kk[3] ? ' (' + kk[3] + '% of score)' : '');
const tipTxt = '<b>' + esc(kk[1]) + '</b>' + esc(kk[2]) + '.<br>' + esc(A.short) + ': ' + (va === null ? 'not ranked' : h.h2hFmt(k, va)) + ' · ' + esc(B.short) + ': ' + (vb === null ? 'not ranked' : h.h2hFmt(k, vb)) + (who && who !== 'similar' ? '<br>' + esc(who) + ' is ahead by ' + diff.slice(1) + ' points.' : who === 'similar' ? '<br>Within 2 points: similar.' : '');
const aria = kk[1] + ': ' + A.name + ' ' + (va === null ? 'not ranked' : va) + ', ' + B.name + ' ' + (vb === null ? 'not ranked' : vb) + (who && who !== 'similar' ? ', ' + who + ' ahead by ' + diff.slice(1) : who === 'similar' ? ', similar' : '');
ch += '<div class="h2g' + (k === 'score' ? ' ov' : '') + '" tabindex="0" role="img" aria-label="' + esc(aria) + '" data-tip="' + esc(tipTxt) + '"><div class="h2gl">' + esc(kk[1]) + (kk[3] ? '<small>' + kk[3] + '% of the overall score</small>' : '<small>Out of 100</small>') + '</div><div class="h2gb"><div class="trk">' + bar(va, 'a', A) + bar(vb, 'b', B) + '</div></div><div class="h2gd">' + (who === 'similar' ? '<b>≈</b>similar' : who ? '<b>' + diff + '</b>' + esc(who) : '<b>—</b>no pair') + '</div></div>';
});
if (!A.nirf && !B.nirf) ch = '<p class="h2n" style="font-size:15px;margin:4px 0">Neither college appears in the NIRF 2025 Management list, so there is no common score to chart for this pair. The table above compares them on fees and placements instead.</p>';
else if (!A.nirf || !B.nirf) ch += '<p class="h2n" style="margin:8px 0 0">' + esc(!A.nirf ? A.nirfnote : B.nirfnote) + ' There is no comparable substitute score, so its bars are left empty.</p>';
document.querySelector('.h2chart').innerHTML = ch;
h.h2hVerdict();
},
h2hVerdict: function () {
const h = self._h, D = h.h2hData();
const box = document.querySelector('.h2verdict');
if (!D || !box) return;
const ia = document.querySelector('.h2-a').value, ib = document.querySelector('.h2-b').value;
if (ia === ib) { box.innerHTML = ''; return; }
const A = D.c[ia], B = D.c[ib];
const P = {
med: { l: 'Typical salary (median, Class of 2025)', get: function (c) { return c.med.v; }, dir: 1, kind: 'money', alt: function (c) { return c.avg.v; }, altl: 'average salary' },
fee: { l: 'Programme fee', get: function (c) { return c.fee.v; }, dir: -1, kind: 'money' },
val: { l: 'Fee ÷ one year’s median salary', get: function (c) { return (c.fee.v && c.med.v) ? Math.round(c.fee.v / c.med.v * 100) / 100 : null; }, dir: -1, kind: 'ratio' },
tlr: { l: 'NIRF teaching, learning & resources', get: function (c) { return c.nirf ? c.nirf.tlr : null; }, dir: 1, kind: 'score' },
rpc: { l: 'NIRF research & professional practice', get: function (c) { return c.nirf ? c.nirf.rpc : null; }, dir: 1, kind: 'score' },
pr: { l: 'NIRF peer perception', get: function (c) { return c.nirf ? c.nirf.pr : null; }, dir: 1, kind: 'score' },
rec: { l: 'Recruiters in 2025 final placements', get: function (c) { return c.rec.v; }, dir: 1, kind: 'count' },
exam: { l: 'CAT’s share of the final score', get: function (c) { return c.w ? c.w.exam : null; }, dir: 1, kind: 'w', why: 'A larger share rewards a strong CAT score.' },
int: { l: 'Interview’s share of the final score', get: function (c) { return c.w ? c.w.int : null; }, dir: 1, kind: 'w', why: 'A larger share rewards a strong interview.' },
pro: { l: 'Profile’s share of the final score', get: function (c) { return c.w ? c.w.pro : null; }, dir: 1, kind: 'w', why: 'A larger share rewards marks, work experience and diversity points.' }
};
const fk = function (p, v) { return p.kind === 'money' ? h.h2hFmt('m', v) : p.kind === 'ratio' ? h.h2hFmt('val', v) : p.kind === 'w' ? v + '%' : p.kind === 'count' ? Math.round(v) + '' : h.h2hFmt('score', v); };
const on = Array.prototype.filter.call(document.querySelectorAll('.h2pri'), function (b) { return b.getAttribute('aria-pressed') === 'true'; });
if (!on.length) { box.innerHTML = '<p class="h2n">Pick at least one priority above.</p>'; return; }
let ta = 0, tb = 0, ts = 0, tn = 0, tx = 0;
const li = on.map(function (b) {
const p = P[b.getAttribute('data-k')];
let va = p.get(A), vb = p.get(B), lab = p.l;
if ((va === null || vb === null) && p.alt && p.alt(A) !== null && p.alt(B) !== null) { va = p.alt(A); vb = p.alt(B); lab = p.l.replace('median', p.altl); }
const kind = p.kind === 'w' ? 'pct' : p.kind === 'ratio' ? 'score' : p.kind;
let c = h.h2hCmp(va, vb, p.dir, kind === 'score' && p.kind === 'ratio' ? 'ratio' : kind);
const why = c ? h.h2hNC(lab === p.l ? b.getAttribute('data-k') : 'avg', A, B) : null;
if (why) c = { s: 'x', why: why };
const pair = (va === null ? 'not available' : fk(p, va)) + ' vs ' + (vb === null ? 'not available' : fk(p, vb));
let out;
if (!c) { tn++; out = '<b>' + lab + ':</b> can’t compare (' + esc2(A.short) + ' ' + (va === null ? 'not available' : fk(p, va)) + ', ' + esc2(B.short) + ' ' + (vb === null ? 'not available' : fk(p, vb)) + ').'; }
else if (c.s === 'x') { tx++; out = '<b>' + lab + ':</b> not directly comparable, because ' + esc2(c.why) + ' (' + pair + ').'; }
else if (c.s === 'sim') { ts++; out = '<b>' + lab + ':</b> similar (' + pair + ').'; }
else { const w = c.s === 'a' ? A : B; if (c.s === 'a') ta++; else tb++; out = '<b>' + lab + ':</b> ' + esc2(w.name) + ' leads (' + esc2(A.short) + ' ' + fk(p, va) + ', ' + esc2(B.short) + ' ' + fk(p, vb) + ').'; }
return '<li>' + out + (p.why ? ' <span class="h2n">' + p.why + '</span>' : '') + '</li>';
});
function esc2(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
const n = on.length;
let tally = 'Across your ' + n + (n === 1 ? ' priority' : ' priorities') + ': ' + esc2(A.name) + ' leads on ' + ta + ', ' + esc2(B.name) + ' on ' + tb + (ts ? ', ' + ts + ' similar' : '') + (tn ? ', ' + tn + ' can’t be compared' : '') + (tx ? ', ' + tx + ' not directly comparable' : '') + '.';
tally += ' This counts each priority equally and uses only the data on this page, so treat it as a starting point, not a ranking. Read both colleges’ pages and their latest reports before you decide.';
box.innerHTML = '<ol>' + li.join('') + '</ol><p class="tally">' + tally + '</p>';
},
setL: function (el) { refs.L = el; },
setR: function (el) { refs.R = el; },
setIL: function (el) { refs.IL = el; },
setIR: function (el) { refs.IR = el; },
look: function (e) {
self._last = Date.now();
self._aim(e.clientX, e.clientY);
},
down: function (e) {
const el = e.currentTarget;
const a = ang.has(el) ? ang.get(el) : base(el);
st.el = el; st.x = e.clientX; st.a0 = a; st.a = a; st.t = performance.now(); st.v = 0; st.lx = e.clientX;
el.style.transition = 'none';
try { el.setPointerCapture(e.pointerId); } catch (err) {}
},
move: function (e) {
if (st.el !== e.currentTarget) return;
const now = performance.now();
const a = st.a0 + (e.clientX - st.x) * 0.7;
st.v = (e.clientX - st.lx) * 0.7 / Math.max(1, now - st.t);
st.lx = e.clientX; st.t = now; st.a = a;
tf(st.el, a);
},
up: function (e) {
const el = st.el;
if (!el || el !== e.currentTarget) return;
st.el = null;
const b = base(el), s = step(el);
let target = st.a + st.v * 450;
target = Math.round((target - b) / s) * s + b;
const dur = Math.min(2.4, 0.6 + Math.abs(target - st.a) / 480);
el.style.transition = 'transform ' + dur.toFixed(2) + 's cubic-bezier(.12,.8,.2,1)';
ang.set(el, target);
tf(el, target);
},
turnKey: function (e) {
const k = e.key;
if (['Enter', ' ', 'ArrowRight', 'ArrowLeft'].indexOf(k) < 0) return;
e.preventDefault();
const el = e.currentTarget;
const a = ang.has(el) ? ang.get(el) : base(el);
const target = a + (k === 'ArrowLeft' ? -1 : 1) * step(el);
el.style.transition = 'transform .9s cubic-bezier(.12,.8,.2,1)';
ang.set(el, target);
tf(el, target);
},
jump: function (e) {
const id = e.currentTarget.getAttribute('data-to');
const el = document.getElementById(id);
if (!el) return;
const fsec = el.closest('.sec'); const fbody = fsec && fsec.querySelector('.fold-b'); if (fbody && window.getComputedStyle(fbody).display === 'none') { const fb = fsec.querySelector('.fold-t'); if (fb) fb.click(); }
const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
el.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' });
el.setAttribute('tabindex', '-1');
try { el.focus({ preventScroll: true }); } catch (err) {}
},
toTop: function () {
const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
window.scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' });
const m = document.getElementById('main');
if (m) { try { m.focus({ preventScroll: true }); } catch (err) {} }
},
skip: function (e) {
e.preventDefault();
const m = document.getElementById('main');
if (m) { m.scrollIntoView(); try { m.focus({ preventScroll: true }); } catch (err) {} }
},
gateKey: function (e) {
const b = e.currentTarget;
const sec = b.closest('.journey');
const k = b.getAttribute('data-k');
const on = b.getAttribute('aria-pressed') !== 'true';
sec.querySelectorAll('.jk').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
const msg = sec.querySelector('.jmsg');
if (!on) { sec.removeAttribute('data-focus'); sec.querySelectorAll('.gate li').forEach(function (li) { li.classList.remove('hit'); }); sec.querySelectorAll('.gate').forEach(function (g) { g.classList.remove('none'); }); if (msg) msg.textContent = 'Showing every factor.'; return; }
b.setAttribute('aria-pressed', 'true');
sec.setAttribute('data-focus', k);
const names = ['Eligibility', 'Interview shortlist', 'Final selection'];
const where = [];
sec.querySelectorAll('.gate').forEach(function (g, i) {
let hit = false;
g.querySelectorAll('li').forEach(function (li) { const h = (li.getAttribute('data-k') || '').split(' ').indexOf(k) >= 0; li.classList.toggle('hit', h); if (h) hit = true; });
g.classList.toggle('none', !hit);
if (hit) where.push(names[i]);
});
const lab = b.textContent;
if (msg) msg.textContent = where.length ? lab + ' counts at ' + (where.length === 3 ? 'all three gates' : where.join(' and ')) + '.' : lab + ' does not count at any gate here.';
},
cmpSort: function (e) {
const b = e.currentTarget;
const sec = b.closest('.cmp-final');
const k = b.getAttribute('data-k');
const on = b.getAttribute('aria-pressed') !== 'true';
sec.querySelectorAll('.srt-b').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
const box = sec.querySelector('.cmp-sortable');
const rows = Array.prototype.slice.call(box.children);
const first = rows.map(function (r) { return r.getBoundingClientRect().top; });
let order;
if (on) { b.setAttribute('aria-pressed', 'true'); sec.setAttribute('data-focus', k); order = rows.slice().sort(function (a, c) { return parseFloat(c.getAttribute('data-' + k)) - parseFloat(a.getAttribute('data-' + k)); }); }
else { sec.setAttribute('data-focus', ''); sec.removeAttribute('data-focus'); order = rows.slice().sort(function (a, c) { return (+a.getAttribute('data-ord')) - (+c.getAttribute('data-ord')); }); }
order.forEach(function (r) { box.appendChild(r); });
const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!rm) rows.forEach(function (r, i) {
const d = first[i] - r.getBoundingClientRect().top;
if (!d) return;
r.style.transition = 'none'; r.style.transform = 'translateY(' + d + 'px)';
requestAnimationFrame(function () { requestAnimationFrame(function () { r.style.transition = 'transform .55s cubic-bezier(.2,.8,.2,1)'; r.style.transform = ''; }); });
});
const ins = sec.querySelector('.cmp-ins');
if (!ins) return;
const vis = order.filter(function (r) { return !r.hasAttribute('hidden'); });
if (!on || !vis.length) { ins.innerHTML = '<span class="ins-k">Read this</span>Pick a factor above to see the range across your chosen colleges.'; return; }
const nm = b.textContent.trim();
const hi = vis[0], lo = vis[vis.length - 1];
const v = function (r) { return parseFloat(r.getAttribute('data-' + k)); };
ins.innerHTML = '<span class="ins-k">Read this</span>' + (v(hi) === v(lo) ? nm + ' carries ' + v(hi) + ' of 100 at every selected college.' : nm + ' ranges from ' + v(lo) + ' at ' + lo.getAttribute('data-name') + ' to ' + v(hi) + ' at ' + hi.getAttribute('data-name') + ', a gap of ' + (Math.round((v(hi) - v(lo)) * 10) / 10) + ' points out of 100.');
},
cmpToggle: function (e) {
const b = e.currentTarget;
const on = b.getAttribute('aria-pressed') !== 'true';
const all = document.querySelectorAll('.cmp-c[aria-pressed=true]').length;
if (!on && all <= 1) { const c = document.querySelector('.cmp-count'); if (c) c.textContent = 'Keep at least one college selected'; return; }
b.setAttribute('aria-pressed', on ? 'true' : 'false');
const id = b.getAttribute('data-id');
document.querySelectorAll('.cmp-r[data-id="' + id + '"]').forEach(function (r) { if (on) r.removeAttribute('hidden'); else r.setAttribute('hidden', ''); });
const n = document.querySelectorAll('.cmp-c[aria-pressed=true]').length;
const c = document.querySelector('.cmp-count'); if (c) c.textContent = 'Comparing ' + n + (n === 1 ? ' college' : ' colleges');
const act = document.querySelector('.srt-b[aria-pressed=true]');
if (act) { act.setAttribute('aria-pressed', 'false'); act.click(); }
},
cmpCat: function (e) {
const cg = e.target.value;
document.querySelectorAll('.cmp-r[data-cut]').forEach(function (r) {
const c = JSON.parse(r.getAttribute('data-cut'))[cg];
if (!c) return;
r.querySelector('.m3').textContent = c[3] ? c[3] : 'none';
r.querySelector('.m0').textContent = c[0]; r.querySelector('.m1').textContent = c[1]; r.querySelector('.m2').textContent = c[2];
});
},
tip: function () {
self.setState(function (s) { return { tipOpen: !(s && s.tipOpen) }; });
},
poke: function (e) {
const el = e.currentTarget;
el.classList.remove('go');
void el.offsetWidth;
el.classList.add('go');
clearTimeout(el._t);
el._t = setTimeout(function () { el.classList.remove('go'); }, 2600);
},
ckIn: function (e) {
const root = e.target.closest('.ckw');
if (!root) return;
const cg = (root.querySelector('.ckc') || {}).value || 'gen';
const fmt = function (n) { return (Math.round(n * 10) / 10).toFixed(1); };
if (root.classList.contains('ckall')) {
const all = JSON.parse(root.getAttribute('data-all'));
const inp = root.querySelector('.ckin');
const v = parseFloat(inp.value);
root.querySelector('.ckv').textContent = fmt(v);
root.querySelector('.ckfill').style.width = v + '%';
let n = 0;
root.querySelectorAll('.chip').forEach(function (c) {
const cut = all[c.getAttribute('data-id')][cg][3];
const ok = v >= cut;
if (ok) n++;
c.classList.toggle('ok', ok);
c.querySelector('em').textContent = cut ? 'min ' + cut : 'no overall min';
});
root.querySelector('.cksum').textContent = n === 0 ? 'At ' + fmt(v) + ' you are below every published overall minimum here.' : 'At ' + fmt(v) + ' you clear the overall minimum at ' + n + ' of ' + Object.keys(all).length + ' IIMs. Section minimums and profile points still apply, and real calls usually need more.';
return;
}
const cut = JSON.parse(root.getAttribute('data-cut'))[cg];
const real = JSON.parse(root.getAttribute('data-real') || '{}')[cg];
let fails = [];
root.querySelectorAll('.ckr').forEach(function (r) {
const i = +r.getAttribute('data-i');
const v = parseFloat(r.querySelector('.ckin').value);
const m = cut[i];
const ok = v >= m;
r.querySelector('.ckv').textContent = fmt(v);
r.querySelector('.ckm').textContent = m ? 'min ' + m : 'no minimum';
const f = r.querySelector('.ckfill');
f.style.width = v + '%';
f.classList.toggle('bad', !ok);
const t = r.querySelector('.cktick');
t.style.left = m + '%';
t.style.opacity = m ? 1 : 0;
r.classList.toggle('miss', !ok);
if (!ok) fails.push(r.getAttribute('data-n'));
});
const name = root.getAttribute('data-name');
const sum = root.querySelector('.cksum');
const ov = parseFloat(root.querySelector('.ckr[data-i="3"] .ckin').value);
if (fails.length) { sum.textContent = 'Below ' + name + '\'s minimum in ' + fails.join(', ') + '. Every minimum has to be met for a call.'; sum.className = 'cksum bad'; }
else if (real && ov < real) { sum.textContent = 'You clear every published minimum. For context, 2026 interview calls in this category were reported at ' + real + '+ overall (reported, not a rule).'; sum.className = 'cksum warn'; }
else { sum.textContent = 'You clear every published minimum, so you are eligible to be considered. The interview call then depends on the call score below.'; sum.className = 'cksum ok'; }
}
};
}
const h = this._h;
const open = !!(this.state && this.state.tipOpen);
return { setL: h.setL, setR: h.setR, setIL: h.setIL, setIR: h.setIR, look: h.look, down: h.down, move: h.move, up: h.up, toggleTip: h.tip, poke: h.poke, ckIn: h.ckIn, turnKey: h.turnKey, jump: h.jump, gateKey: h.gateKey, cmpSort: h.cmpSort, cmpToggle: h.cmpToggle, cmpCat: h.cmpCat, toTop: h.toTop, skip: h.skip, h2hSel: h.h2hSel, colF: h.colF, fold: h.fold, goCmp: h.goCmp, goRev: h.goRev, revF: h.revF, h2hSwap: h.h2hSwap, h2hPri: h.h2hPri, tipOpen: open, tipClosed: !open };
}

componentDidMount() {
const syncFold = function () { document.querySelectorAll('.fold-t').forEach(function (b) { const s = b.closest('.sec'), body = s && s.querySelector('.fold-b'); if (body) b.setAttribute('aria-expanded', window.getComputedStyle(body).display === 'none' ? 'false' : 'true'); }); };
syncFold();
if (window.matchMedia && !this._foldMq) { this._foldMq = window.matchMedia('(max-width: 760px)'); try { this._foldMq.addEventListener('change', syncFold); } catch (err) { } }
if (!this._ddOff) {
const closeAll = function (e) { if (e && e.target && e.target.closest && e.target.closest('.hmenu')) return; document.querySelectorAll('details.dd[open], details.bmore[open]').forEach(function (d) { if (!e || !d.contains(e.target)) d.removeAttribute('open'); }); };
const onKey = function (e) { if (e.key === 'Escape') { const o = document.querySelector('details.dd[open], details.bmore[open]'); const viaMenu = o && o.classList.contains('top-open'); closeAll(); if (o) { const s = viaMenu ? document.querySelector('.hmenu') : o.querySelector('summary'); if (s) s.focus(); } } };
document.addEventListener('click', closeAll);
document.addEventListener('keydown', onKey);
this._ddOff = function () { document.removeEventListener('click', closeAll); document.removeEventListener('keydown', onKey); };
}
if (document.querySelector('.h2h-root') && this._h) this._h.h2hInit();
if (document.querySelector('.fit-peek') && !this._fitOff) {
const upd = function () {
document.querySelectorAll('.fold-t').forEach(function (b) {
const body = b.nextElementSibling; if (!body) return;
let n = 0;
body.querySelectorAll('input, select, textarea').forEach(function (el) { if ((el.type === 'checkbox' || el.type === 'radio') ? el.checked : (el.value !== '' && el.value !== '0')) n++; });
const t = b.querySelector('.ft-n'); if (t) t.textContent = n ? '✓ ' + n + ' answered' : '';
});
};
document.addEventListener('input', upd); document.addEventListener('change', upd); upd();
this._fitOff = function () { document.removeEventListener('input', upd); document.removeEventListener('change', upd); };
}
const hs = document.querySelector('.hsearch');
if (hs && !hs._w) {
hs._w = 1;
const hsRun = function (e) {
if (e) e.preventDefault();
const q = hs.querySelector('.hs-q').value.trim();
try { window.sessionStorage.setItem('colF', JSON.stringify({ ty: 'all', ex: 'all', so: 'ord', q: q })); } catch (err) { }
const go = hs.querySelector('.hs-go'); if (go) go.click();
};
hs.addEventListener('submit', hsRun);
hs.querySelector('.hs-b').addEventListener('click', hsRun);
hs.querySelector('.hs-q').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) hsRun(e); });
}
if ((document.querySelector('.rv-app') || document.querySelector('.rv-snip')) && this._h) this._h.rvInit();
if (document.querySelector('.cl-grid') && this._h) {
const hh = this._h;
const restore = function () {
let st = null;
try { st = JSON.parse(window.sessionStorage.getItem('colF') || 'null'); } catch (err) { }
const set = function (sel, v) { const el = document.querySelector(sel); if (el && v && Array.prototype.some.call(el.options, function (o) { return o.value === v; })) el.value = v; };
if (st) { set('.cl-type', st.ty); set('.cl-exam', st.ex); set('.cl-sort', st.so); const qe = document.querySelector('.cl-q'); if (qe && typeof st.q === 'string') qe.value = st.q; }
hh.colF();
};
restore();
const qin = document.querySelector('.cl-q'); if (qin && !qin._w) { qin._w = 1; qin.addEventListener('input', function () { hh.colF(); }); }
const rbt = document.querySelector('.cl-reset'); if (rbt && !rbt._w) { rbt._w = 1; rbt.addEventListener('click', function () { document.querySelector('.cl-q').value = ''; document.querySelector('.cl-type').value = 'all'; document.querySelector('.cl-exam').value = 'all'; hh.colF(); document.querySelector('.cl-q').focus(); }); }
const onShow = function () { restore(); };
window.addEventListener('pageshow', onShow);
this._colOff = function () { window.removeEventListener('pageshow', onShow); };
}
const more = document.querySelector('details.bmore');
const hm = document.querySelector('.hmenu');
if (hm && more && !hm._w) { hm._w = 1; hm.addEventListener('click', function () { if (more.open) { more.open = false; return; } more.classList.add('top-open'); more.open = true; }); more.addEventListener('toggle', function () { if (!more.open) { more.classList.remove('top-open'); } hm.setAttribute('aria-expanded', more.open ? 'true' : 'false'); }); }
if (more && !this._moreOff) {
const sheet = more.querySelector('.sheet');
const onTog = function () {
const root = document.documentElement;
if (more.open) {
root.classList.add('sheet-lock');
const cur = sheet && (sheet.querySelector('a[aria-current=page]') || sheet.querySelector('a'));
if (cur) { try { cur.focus({ preventScroll: true }); } catch (err) { cur.focus(); } }
} else root.classList.remove('sheet-lock');
};
const onKey = function (e) {
if (!more.open || e.key !== 'Tab' || !sheet) return;
const els = [more.querySelector('summary')].concat(Array.prototype.slice.call(sheet.querySelectorAll('a')));
const first = els[0], last = els[els.length - 1];
if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
};
more.addEventListener('toggle', onTog);
document.addEventListener('keydown', onKey);
this._moreOff = function () { more.removeEventListener('toggle', onTog); document.removeEventListener('keydown', onKey); document.documentElement.classList.remove('sheet-lock'); };
}
// key dates: recompute status from today's date (India time) so the labels never go stale
(function () {
const items = document.querySelectorAll('.kd-i, .cc-st[data-end]');
if (!items.length) return;
let today;
try { today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (err) { const d = new Date(); today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
items.forEach(function (li) {
const end = li.getAttribute('data-end'), kind = li.getAttribute('data-kind'), sp = li.querySelector('.kd-s');
if (!end || !sp) return;
let c, w;
if (kind === 'deadline') { if (today === end) { c = 'open'; w = 'Closes today'; } else if (today > end) { c = 'closed'; w = 'Closed'; } else { c = 'open'; w = 'Open'; } }
else if (kind === 'event') { if (today === end) { c = 'open'; w = 'Today'; } else if (today > end) { c = 'done'; w = 'Done'; } else { c = 'up'; w = 'Upcoming'; } }
else { if (today > end) { c = 'done'; w = 'Passed'; } else { c = 'up'; w = 'Expected'; } }
sp.className = 'kd-s s-' + c; sp.textContent = w;
});
})();
document.querySelectorAll('.cmp-sortable').forEach(function (box) { Array.prototype.forEach.call(box.children, function (r, i) { r.setAttribute('data-ord', i); }); });
const rmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!rmo && 'IntersectionObserver' in window) {
const secs = [];
document.querySelectorAll('.cbar, .fbar').forEach(function (b) { const s = b.closest('.sec'); if (s && secs.indexOf(s) < 0) secs.push(s); });
const io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { threshold: 0.15 });
secs.forEach(function (s) { const r = s.getBoundingClientRect(); if (r.top < window.innerHeight * 0.9) return; s.classList.add('rv'); io.observe(s); });
this._ioOff = function () { io.disconnect(); };
}
const tt = document.querySelector('.totop');
if (tt) {
let on = null;
const chk = function () { const v = (window.scrollY || 0) > 700; if (v !== on) { on = v; tt.classList.toggle('show', v); } };
chk();
window.addEventListener('scroll', chk, { passive: true });
this._ttOff = function () { window.removeEventListener('scroll', chk); };
}
const el = document.querySelector('.flyb');
if (!el || !el.parentNode || window.getComputedStyle(el.parentNode).display === 'none') return;
const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const st = { x: 0, y: 0, vx: 0, vy: 0, r: 0, tx: 0, ty: 0, raf: 0, last: 0 };
const target = function () {
const se = document.scrollingElement || document.documentElement;
const max = Math.max(1, se.scrollHeight - window.innerHeight);
const p = Math.min(1, Math.max(0, (window.scrollY || se.scrollTop) / max));
const W = window.innerWidth, H = window.innerHeight;
const bw = el.offsetWidth || 100;
const a = p * Math.PI * 2;
const sx = Math.sin(a * 1.3 - 0.6) + 0.35 * Math.sin(a * 3.7 + 1.1);
const ex = Math.sign(sx) * Math.pow(Math.min(1, Math.abs(sx) / 1.2), 0.5);
const loop = 0.07 * Math.min(W, 520);
let x = (0.5 + 0.48 * ex) * (W - bw) + loop * Math.cos(a * 6.1);
let y = (0.18 + 0.58 * (0.5 + 0.5 * (0.75 * Math.sin(a * 2.3 + 1.2) + 0.25 * Math.sin(a * 5.3)))) * H + loop * Math.sin(a * 6.1);
const bh = el.offsetHeight || bw * 0.75;
const obs = [];
document.querySelectorAll('.glass, .sec, .face, .hdr, .toc, .brd, .chip, .cc, .cl-leg, .rv, .note').forEach(function (n) {
const r = n.getBoundingClientRect();
if (r.bottom > -40 && r.top < H + 40 && r.width > 0) obs.push([r.left - 8, r.top - 8, r.right + 8, r.bottom + 8]);
});
let best = null, bestCost = Infinity;
const step = 18;
for (let cy = H * 0.04; cy <= H * 0.9 - bh; cy += step) {
for (let cx = -bw * 0.45; cx <= W - bw * 0.55; cx += step) {
let ov = 0;
for (let i = 0; i < obs.length; i++) {
const o = obs[i];
const ix = Math.min(cx + bw, o[2]) - Math.max(cx, o[0]);
if (ix <= 0) continue;
const iy = Math.min(cy + bh, o[3]) - Math.max(cy, o[1]);
if (iy > 0) ov += ix * iy;
}
const off = Math.max(0, -cx) + Math.max(0, cx + bw - W);
const dist = Math.hypot(cx - x, cy - y);
const cost = ov * 3 + off * bh * 1.5 + dist * 1.2;
if (cost < bestCost) { bestCost = cost; best = [cx, cy, ov]; }
}
}
if (best) { st.tx = best[0]; st.ty = best[1]; st.covered = best[2] > bw * bh * 0.25; }
else { st.tx = x; st.ty = y; st.covered = true; }
};
const tick = function (now) {
const dt = Math.min(2.5, st.last ? (now - st.last) / 16.67 : 1);
st.last = now;
const k = 0.018, damp = Math.pow(0.88, dt);
st.vx = (st.vx + (st.tx - st.x) * k * dt) * damp;
st.vy = (st.vy + (st.ty - st.y) * k * dt) * damp;
st.x += st.vx * dt; st.y += st.vy * dt;
const sp = Math.sqrt(st.vx * st.vx + st.vy * st.vy);
if (sp > 0.6) {
let want = Math.atan2(st.vy, st.vx) * 180 / Math.PI + 90;
let d = ((want - st.r) % 360 + 540) % 360 - 180;
st.r += d * Math.min(1, 0.07 * dt * Math.min(1, sp / 3));
}
el.style.transform = 'translate3d(' + st.x.toFixed(1) + 'px,' + st.y.toFixed(1) + 'px,0) rotate(' + st.r.toFixed(1) + 'deg)';
const far = Math.abs(st.tx - st.x) + Math.abs(st.ty - st.y);
if (far > 0.5 || sp > 0.05) st.raf = requestAnimationFrame(tick);
else { st.raf = 0; st.last = 0; el.classList.remove('flying'); el.classList.toggle('rest', !!st.covered); }
};
const onScroll = function () {
target();
el.classList.add('flying'); el.classList.remove('rest');
if (!st.raf) st.raf = requestAnimationFrame(tick);
};
target(); st.x = st.tx; st.y = st.ty;
el.style.transform = 'translate3d(' + st.x + 'px,' + st.y + 'px,0)';
el.style.opacity = 1;
if (reduce) return;
this._flyOff = function () { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (st.raf) cancelAnimationFrame(st.raf); };
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });
}
componentWillUnmount() {
if (this._ddOff) this._ddOff();
if (this._colOff) this._colOff();
if (this._moreOff) this._moreOff();
if (this._fitOff) this._fitOff();
if (this._flyOff) this._flyOff();
if (this._ttOff) this._ttOff();
if (this._ioOff) this._ioOff();
}

renderVals() {
const f = (this.state && this.state.f) || {};
const self = this;
const set = function (k) {
return function (e) {
const t = e.target;
const val = t.type === 'checkbox' ? t.checked : t.value;
self.setState(function (s) {
const prev = (s && s.f) || {};
const next = Object.assign({}, prev);
next[k] = val;
return { f: next };
});
};
};
const reset = function () { self.setState({ f: {} }); };
const keys = ['category','gender','domicile','board10','stream','disc','grad','gstat','ini','ca','cfa','cat','varc','dilr','qa','xat','gmat','gre','mah','otherex','months','interns','cv','story'];
const on = {};
const v = {};
keys.forEach(function (k) { on[k] = set(k); v[k] = (k === 'ca' || k === 'cfa') ? !!f[k] : (f[k] == null ? '' : String(f[k])); });

const num = function (x) { const n = parseFloat(x); return isNaN(n) ? NaN : n; };
const has = function (n) { return !isNaN(n); };
const clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
const fmt = function (n) { return has(n) ? (Math.round(n * 10) / 10) + '%' : 'n/a'; };

const mkRows = function (pre, label) {
const out = [];
for (let i = 0; i < 6; i++) {
const nk = pre + '_n' + i, mk = pre + '_m' + i;
out.push({ nid: 'f-' + nk, mid: 'f-' + mk, nlabel: label + ' subject ' + (i + 1), mlabel: label + ' subject ' + (i + 1) + ' marks', n: f[nk] == null ? '' : String(f[nk]), m: f[mk] == null ? '' : String(f[mk]), onN: set(nk), onM: set(mk) });
}
return out;
};
const rows10 = mkRows('s10', 'Class 10');
const rows12 = mkRows('s12', 'Class 12');
const agg = function (rows) {
const ms = rows.map(function (r) { return num(r.m); }).filter(function (n) { return has(n) && n >= 0 && n <= 100; });
if (!ms.length) return { all: NaN, best: NaN };
const all = ms.reduce(function (a, b) { return a + b; }, 0) / ms.length;
const top = ms.slice().sort(function (a, b) { return b - a; }).slice(0, 5);
const best = top.reduce(function (a, b) { return a + b; }, 0) / top.length;
return { all: all, best: best };
};
const a10 = agg(rows10), a12 = agg(rows12);
const t10 = a10.all, t12 = a12.all;
const in100 = function (x) { return has(x) && x >= 0 && x <= 100 ? x : NaN; };
const g = in100(num(f.grad));
const mRaw = num(f.months);
const m = has(mRaw) ? Math.max(0, mRaw) : 0;
const cat = in100(num(f.cat)), varc = in100(num(f.varc)), dilr = in100(num(f.dilr)), qa = in100(num(f.qa));
const cg = f.category || 'gen';
const nonMale = f.gender === 'female' || f.gender === 'other';
const disc = f.disc || '';
const isEng = disc === 'eng';
const ca = !!f.ca, cfa = !!f.cfa, ini = f.ini === 'yes';
const reservedLow = cg === 'sc' || cg === 'st' || cg === 'pwd';

const expDefs = [
['x_lead', 'Led a club, team, society or student body'],
['x_sport', 'Sport at state level or above'],
['x_comp', 'Won or placed in case competitions, hackathons or olympiads'],
['x_found', 'Founded a startup or side business'],
['x_fam', 'Worked in or managed a family business'],
['x_joint', 'Shared major responsibilities in a joint family (caregiving, money, running the home)'],
['x_earn', 'Worked or earned to support family or studies'],
['x_vol', 'Volunteering, NGO or social work'],
['x_res', 'Research paper, publication or patent'],
['x_arts', 'Arts, music, debate, MUN or public speaking awards'],
['x_cert', 'Certifications or courses outside your degree'],
['x_hard', 'Overcame a major personal or family challenge'],
['x_reloc', 'Moved cities or countries, or lived in a small town and adapted']
];
const exps = expDefs.map(function (d) { return { id: 'f-' + d[0], label: d[1], checked: !!f[d[0]], on: set(d[0]) }; });
const nChecked = expDefs.filter(function (d) { return !!f[d[0]]; }).length;
const words = function (s) { return (s || '').trim().split(/\s+/).filter(Boolean).length; };
const lines = function (s) { return (s || '').split('\n').filter(function (l) { return l.trim(); }).length; };
const interns = has(num(f.interns)) ? num(f.interns) : 0;
let pts = nChecked + Math.min(interns, 3) * 0.5 + Math.min(lines(f.otherex), 3) * 0.5;
if (words(f.cv) >= 40) pts += 1;
if (words(f.story) >= 60) pts += 1.5;
if (m >= 12) pts += 1;
const S = clamp(pts / 9, 0, 1);

const errs = [];
const rng = function (k, lab, lo, hi) { const x = num(f[k]); if (f[k] != null && f[k] !== '' && (isNaN(x) || x < lo || x > hi)) errs.push(lab + ' must be between ' + lo + ' and ' + hi + '.'); };
for (let i = 0; i < 6; i++) { rng('s10_m' + i, 'Class 10 subject ' + (i + 1) + ' marks', 0, 100); rng('s12_m' + i, 'Class 12 subject ' + (i + 1) + ' marks', 0, 100); }
rng('grad', 'Graduation %', 0, 100); rng('cat', 'CAT percentile', 0, 100); rng('varc', 'VARC percentile', 0, 100); rng('dilr', 'DILR percentile', 0, 100); rng('qa', 'QA percentile', 0, 100);
rng('xat', 'XAT percentile', 0, 100); rng('mah', 'MAH-CET percentile', 0, 100); rng('months', 'Work experience (months)', 0, 480); rng('gmat', 'GMAT Focus score', 205, 805); rng('gre', 'GRE score', 260, 340);
const hasData = Object.keys(f).some(function (k) { return f[k] !== '' && f[k] !== false && f[k] != null; });

const bf = function (p) { return has(p) ? clamp((p - 55) / 35, 0, 1) : 0; };
const bandA = function (p) { return !has(p) ? 0 : p > 90 ? 10 : p > 80 ? 8 : p > 70 ? 5 : p > 60 ? 3 : p > 55 ? 2 : 1; };
const workA = function (x) { return x < 12 ? 0 : x <= 36 ? 0.2 * (x - 11) : 5; };
const catC = function (p) { return has(p) ? clamp((p - 80) / 20, 0, 1) : NaN; };
const sec3 = function (wv, wd, wq) { return has(varc) && has(dilr) && has(qa) ? (wv * varc + wd * dilr + wq * qa) / (wv + wd + wq) : cat; };

const P = {};
P.iima = (bandA(t10) + bandA(t12) + bandA(g) + workA(m) + (nonMale ? 3 : 0)) / 38;
P.iimb = (5 * bf(t10) + 5 * bf(t12) + 5 * bf(g) + 10 * Math.min(m / 36, 1)) / 25;
const c10 = !has(t10) ? 0 : t10 >= 80 ? 10 : t10 >= 75 ? 8 : t10 >= 70 ? 6 : t10 >= 65 ? 4 : t10 >= 60 ? 2 : 0;
const c12 = !has(t12) ? 0 : t12 >= 80 ? 15 : t12 >= 75 ? 12 : t12 >= 70 ? 9 : t12 >= 65 ? 6 : t12 >= 60 ? 3 : 0;
const cdiv = ca ? 6 : disc === 'law' ? 5 : (disc && !isEng) ? 4 : 0;
P.iimc = (c10 + c12 + cdiv + 8 * Math.min(m / 36, 1)) / 39;
P.iimi = (10 * bf(t10) + 25 * bf(t12) + ((nonMale || (disc && !isEng)) ? 7 : 0) + 3 * Math.min(m / 12, 1)) / 45;
// IIMK 2027–29 final score: work experience is the only profile component (Annexure 2: 0/4/8/12/6/2/0 points).
const kw = m < 13 ? 0 : m < 19 ? 4 : m < 25 ? 8 : m < 31 ? 12 : m < 37 ? 6 : m <= 48 ? 2 : 0;
P.iimk = kw / 12;
const thr = f.stream === 'com' ? [90, 75, 65, 55, 50] : f.stream === 'arts' ? [85, 70, 60, 50, 45] : [90, 80, 70, 60, 55];
const mb = !has(t12) ? 0 : t12 > thr[0] ? 10 : t12 > thr[1] ? 8 : t12 > thr[2] ? 5 : t12 > thr[3] ? 3 : t12 > thr[4] ? 2 : 1;
P.iimm = (0.7 * (bandA(t10) + mb + bandA(g)) + 0.2 * workA(m)) / 22;
const sb = function (p, gr) { return !has(p) ? 0 : p >= 95 ? 10 : p >= 90 ? 9 : p >= 85 ? 8 : p >= 80 ? (gr ? 6 : 5) : p >= 75 ? (gr ? 4 : 2) : p >= 70 ? (gr ? 2 : 0) : 0; };
const sw = m < 7 ? 0 : m < 12 ? 6 : m < 18 ? 12 : m < 24 ? 14 : m < 30 ? 10 : m < 36 ? 6 : m < 42 ? 2 : 0;
P.iims = (10 * (sb(t10, false) + sb(t12, false) + sb(g, true) + sw) / 44 + (nonMale ? 10 : 0)) / 20;
const d5 = function (p) { return !has(p) ? 0 : p >= 90 ? 5 : p >= 85 ? 3 : p >= 80 ? 2 : p >= 75 ? 1 : 0; };
const g5 = !has(g) ? 0 : g >= 90 ? 5 : g >= 85 ? 4 : g >= 80 ? 3 : g >= 75 ? 2 : g >= 70 ? 1 : 0;
const w7 = m < 6 ? 0 : m < 12 ? 1 : m <= 18 ? 4 : m <= 36 ? 7 : m <= 48 ? 4 : 1;
P.iitd = (g5 + d5(t12) + d5(t10) + w7 + (nonMale ? 8 : 0) + (ini ? 5 : 0)) / 35;
const fs = function (p) { return !has(p) ? 0 : p >= 75 ? 10 : p >= 60 ? 5 : 0; };
P.fms = (fs(t10) + fs(t12)) / 20;

const CUT = {
iima: { gen: [85,85,85,95], ews: [85,85,85,95], obc: [80,80,80,90], sc: [75,75,75,85], st: [65,65,65,75], pwd: [75,75,75,85] },
iimb: { gen: [80,75,75,85], ews: [70,65,65,75], obc: [70,65,65,75], sc: [65,60,60,70], st: [55,55,55,65], pwd: [50,50,50,60] },
iimc: { gen: [80,80,75,85], ews: [70,65,65,75], obc: [70,65,65,75], sc: [65,60,60,70], st: [55,55,55,65], pwd: [45,45,45,55] },
iimi: { gen: [80,80,80,90], ews: [80,80,80,90], obc: [70,70,70,80], sc: [55,55,55,60], st: [40,40,40,45], pwd: [40,40,40,45] },
iimk: { gen: [75,75,75,85], ews: [65,65,65,75], obc: [65,65,65,75], sc: [55,55,55,65], st: [45,45,45,55], pwd: [45,45,45,55] },
iimm: { gen: [80,80,75,85], ews: [70,65,65,75], obc: [70,65,65,75], sc: [65,60,60,70], st: [55,55,55,65], pwd: [45,45,45,55] },
iims: { gen: [75,75,75,0], ews: [75,75,75,0], obc: [75,75,75,0], sc: [60,60,60,0], st: [50,50,50,0], pwd: [50,50,50,0] }
};
const C = [
{ id: 'iimb', name: 'IIM Bangalore', href: '/iim-bangalore', w: [25,40,10,25], cp: sec3(8.75, 10, 6.25), gmin: reservedLow ? 45 : 50, note: 'Work-ex points peak at 36 months · 2027–29 rules' },
{ id: 'iima', name: 'IIM Ahmedabad', href: '/iim-ahmedabad', w: [26,50,10,14], cp: cat, gmin: reservedLow ? 45 : 50, note: '90%+ marks earn full points · 2027–29 rules' },
{ id: 'iimc', name: 'IIM Calcutta', href: '/iim-calcutta', w: [30,48,8,14], cp: cat, gmin: reservedLow ? 45 : 50, note: 'Non-engineers gain up to 6 points · 2027–29 rules' },
{ id: 'iimk', name: 'IIM Kozhikode', href: '/iim-kozhikode', w: [43,45,0,12], cp: cat, gmin: ca ? 0 : 60, school: reservedLow ? 55 : 60, note: 'Work experience is 12%, peaking at 25 to 30 months · 2027–29 rules' },
{ id: 'iimi', name: 'IIM Indore', href: '/iim-indore', w: [40,45,0,15], cp: sec3(20, 10, 10), gmin: reservedLow ? 45 : 50, note: 'Class 12 is 25 call points · 2027–29 rules' },
{ id: 'iims', name: 'IIM Shillong', href: '/iim-shillong', w: [40,40,0,20], cp: cat, gmin: reservedLow ? 45 : 50, note: 'Work-ex peaks at 18 to 24 months · Uses 2026–28 rules (2027–29 not out yet)' },
{ id: 'iitd', name: 'IIT Delhi', href: '/iit-delhi', w: [40,40,0,20], cp: cat, gmin: reservedLow ? 55 : 60, note: 'Extracurriculars scored in the interview · Uses 2026–28 rules (2027–29 not out yet)' },
{ id: 'fms', name: 'FMS Delhi', href: '/fms-delhi', w: [50,15,15,20], cp: sec3(40, 30, 30), gmin: (cg === 'sc' || cg === 'st') ? 0 : cg === 'gen' ? 50 : 45, note: 'VARC counts 40% · 2027–29 rules' },
{ id: 'iimm', name: 'IIM Mumbai', href: '/iim-mumbai', w: [60,20,0,20], cp: cat, gmin: reservedLow ? 45 : 50, note: 'CAT is 60% of the final · Uses 2026–28 rules (2027–29 not out yet)' }
];
const badge = function (kind) {
const bg = kind === 'ok' ? 'rgba(170,230,190,.25)' : kind === 'warn' ? 'rgba(255,214,150,.25)' : 'rgba(255,150,170,.28)';
return 'padding: 3px 10px; border-radius: 999px; background: ' + bg + '; border: 1px solid rgba(255,255,255,.35); color: #fff; font-size: 13px; white-space: nowrap';
};
const results = C.map(function (c) {
const p = P[c.id];
const cc = catC(c.cp);
let fit;
if (has(cc)) fit = (c.w[0] * cc + (c.w[1] + c.w[2]) * S + c.w[3] * p);
else fit = ((c.w[1] + c.w[2]) * S + c.w[3] * p) / (100 - c.w[0]) * 100;
if (c.id === 'fms' && nonMale) fit = Math.min(100, fit + 5);
const cPart = has(cc) ? c.w[0] * cc : NaN, pPart = c.w[3] * p, iPart = (c.w[1] + c.w[2]) * S;
const gaps = [];
let status = 'Clears published minimums', kind = 'ok', order = 0;
const cut = CUT[c.id] ? CUT[c.id][cg] : null;
if (has(g) && g < c.gmin) { status = 'Not eligible: graduation below ' + c.gmin + '%'; kind = 'bad'; order = 2; }
else if (c.school && ((has(t10) && t10 < c.school) || (has(t12) && t12 < c.school))) { status = 'Not eligible: 10th or 12th below ' + c.school + '%'; kind = 'bad'; order = 2; }
else if (!has(cat)) { status = 'Add your CAT score'; kind = 'warn'; order = 1; }
else if (cut) {
const secs = [varc, dilr, qa];
const failSec = secs.some(function (s, i) { return has(s) && s < cut[i]; });
const nmS = ['VARC', 'DILR', 'QA'];
secs.forEach(function (s, i) { if (has(s) && s < cut[i]) gaps.push(nmS[i] + ' ' + s + ' is below the ' + cut[i] + ' minimum'); });
if (cut[3] && cat < cut[3]) gaps.push('Overall ' + cat + ' is below the ' + cut[3] + ' minimum');
if (cat < cut[3] || failSec) { status = 'Below published CAT minimum'; kind = 'bad'; order = 2; }
else if (!secs.every(has)) { status = 'Clears overall; add section scores'; kind = 'warn'; }
}
if (c.id === 'iima' && cg === 'gen' && has(cat) && order === 0 && cat < 95.34) status = 'Clears minimum; 2026 calls went to 95.34+';
if (c.id === 'iimm' && cg === 'gen' && has(cat) && order === 0 && cat < 96.5) status = 'Clears minimum; 2026 calls went to 96.5+';
if (has(g) && g < c.gmin) gaps.unshift('Graduation ' + g + '% is below the ' + c.gmin + '% eligibility line');
if (c.school && has(t10) && t10 < c.school) gaps.unshift('Class 10 ' + Math.round(t10 * 10) / 10 + '% is below ' + c.school + '%');
if (c.school && has(t12) && t12 < c.school) gaps.unshift('Class 12 ' + Math.round(t12 * 10) / 10 + '% is below ' + c.school + '%');
const r1 = function (x) { return Math.round(x * 10) / 10; };
const bonus = (c.id === 'fms' && nonMale) ? ' · Bonus for women +5 (published)' : '';
const expl = (has(cPart) ? 'CAT ' + r1(cPart) + ' of ' + c.w[0] : 'CAT not entered (' + c.w[0] + ' points left out, index rescaled)') + ' · Profile ' + r1(pPart) + ' of ' + c.w[3] + ' · Interview and writing ' + r1(iPart) + ' of ' + (c.w[1] + c.w[2]) + bonus;
const oC = has(cPart) ? c.w[0] - cPart : NaN, oP = c.w[3] - pPart;
let lever = '';
if (has(oC) && oC >= oP) lever = 'Of what can be measured now, CAT has the most points open here: ' + r1(oC) + ' of ' + c.w[0] + '.';
else if (has(oC)) lever = 'Of what can be measured now, profile points have the most open here: ' + r1(oP) + ' of ' + c.w[3] + ', from marks, work and diversity rules.';
return { name: c.name, href: c.href, fitN: fit, order: order, status: status, kind: kind, why: c.note, expl: expl, lever: lever, gaps: gaps.join('; '), hasGaps: gaps.length > 0, cP: has(cPart) ? cPart : 0, pP: pPart, iP: iPart };
});
results.sort(function (a, b) { return a.order - b.order || b.fitN - a.fitN; });
const ranked = results.map(function (r, i) {
const fv = Math.round(r.fitN);
const col = r.order === 2 ? 'rgba(255,255,255,.35)' : 'linear-gradient(90deg, #f38bb3, #c3a6e0)';
const dim = r.order === 2 ? '; opacity: .45' : '';
const leverOut = r.order === 2 ? '' : r.lever;
return { rank: i + 1, name: r.name, href: r.href, fit: fv, status: r.status, why: r.why, badge: badge(r.kind), expl: r.expl, gaps: r.gaps, hasGaps: r.hasGaps,
segC: 'display: block; height: 100%; width: ' + r.cP + '%; background: #e2bd62' + dim,
segP: 'display: block; height: 100%; width: ' + r.pP + '%; background: #f6e9ef' + dim,
segI: 'display: block; height: 100%; width: ' + r.iP + '%; background: repeating-linear-gradient(135deg, #f38bb3 0 6px, #e77aa5 6px 12px)' + dim,
aria: 'Fit index ' + fv + ' out of 100. ' + r.expl, lever: leverOut, hasLever: !!leverOut };
});

const holistic = [];
const gmat = num(f.gmat), gre = num(f.gre), xat = num(f.xat), mah = num(f.mah);
if (m >= 24) {
let t = 'You meet the 2-year work rule for the one-year PGP. ';
let k = 'ok', st = 'PGP: eligible on work experience';
if (has(gmat)) t += 'Your GMAT Focus ' + gmat + ' is ' + (gmat >= 672 ? 'at or above' : 'below') + ' the Class of 2027 average of 672. ';
else if (has(gre)) t += 'Your GRE ' + gre + ' is ' + (gre >= 325 ? 'at or above' : 'below') + ' the class average of 325. ';
else { t += 'The PGP needs a GMAT or GRE score; CAT is not accepted. '; k = 'warn'; st = 'PGP: add GMAT or GRE'; }
holistic.push({ name: 'ISB', href: '/isb', status: st, badge: badge(k), text: t + 'Essays, a recommendation and the interview carry your story.' });
} else {
let t = 'Under 24 months of work points you to PGP YL, which accepts CAT, GMAT or GRE. ';
if (has(cat)) t += 'Its first batch averaged 98.12 percentile in CAT; you entered ' + cat + '. ';
else if (has(gmat)) t += 'Its first batch averaged 682.5 in GMAT; you entered ' + gmat + '. ';
holistic.push({ name: 'ISB', href: '/isb', status: 'PGP YL route', badge: badge(has(cat) || has(gmat) ? 'ok' : 'warn'), text: t + 'Selection is holistic, with no published weights.' });
}
if (has(xat)) {
const male = f.gender === 'male';
const bm = male ? 94 : 88;
const hr = male ? (isEng ? 92 : 90) : (isEng ? 87 : 84);
const okb = xat >= bm, okh = xat >= hr;
holistic.push({ name: 'XLRI', href: '/xlri', status: okb ? 'Above the BM call cutoff' : okh ? 'Above the HRM call cutoff' : 'Below 2026 call cutoffs', badge: badge(okb || okh ? 'ok' : 'bad'), text: 'XAT 2026 cutoffs for your group: BM ' + bm + ', HRM ' + hr + ' (General). Section cutoffs also apply; then GD/PI and profile decide.' });
} else {
holistic.push({ name: 'XLRI', href: '/xlri', status: 'Add your XAT score', badge: badge('warn'), text: 'XLRI calls candidates on XAT alone, then weighs academics, work, GD/PI and extracurriculars.' });
}
if (f.domicile === 'yes' && has(mah)) {
const close = { gen: 99.94, ews: 99.87, obc: 99.81, sc: 99.51, st: 97.33, pwd: 99.5 }[cg];
holistic.push({ name: 'JBIMS', href: '/jbims', status: mah >= close ? 'At or above the 2025 closing line' : 'Below the 2025 closing line', badge: badge(mah >= close ? 'ok' : 'bad'), text: 'The 2025 closing MAH-CET percentile for your category was about ' + close + '. Seats are allotted by rank through the state process.' });
} else {
holistic.push({ name: 'JBIMS', href: '/jbims', status: f.domicile === 'yes' ? 'Add your MAH-CET percentile' : 'All-India seats only', badge: badge('warn'), text: f.domicile === 'yes' ? 'Maharashtra candidates are ranked by MAH-CET in the state process; 2025 closed near 99.94 for General.' : 'Without Maharashtra domicile you compete for a limited all-India quota with CAT, CMAT or similar; no CAT cutoff is published.' });
}

const Q = [];
const add = function (k, t) { if (f[k]) Q.push({ t: t }); };
add('x_fam', 'Walk us through one decision you took in the family business. What changed because of it, in numbers?');
add('x_fam', 'Why leave the family business for an MBA, and what will you bring back?');
add('x_joint', 'How did you balance studies with your responsibilities at home? Give one specific week as an example.');
add('x_joint', 'What has managing a large household taught you about people, money or conflict?');
add('x_earn', 'How did you manage work alongside college, and what did you give up for it?');
add('x_lead', 'Tell us about a time your team disagreed with you. What did you do?');
add('x_sport', 'What has competitive sport taught you about pressure and losing?');
add('x_comp', 'Pick one competition: what exactly was your contribution, and what would you change?');
add('x_found', 'What are your venture\'s numbers today, and why did it grow or stall?');
add('x_vol', 'What did you see on the ground that a policy or company misses?');
add('x_res', 'Explain your research to someone outside your field in two minutes.');
add('x_arts', 'How does your art, debating or speaking show up in how you work with people?');
add('x_hard', 'What did that challenge change in how you make decisions?');
add('x_reloc', 'What was hardest about adapting to a new place, and how did you handle it?');
add('x_cert', 'Which course outside your degree changed how you think, and how have you used it?');
if (has(mRaw)) Q.push({ t: m >= 12 ? 'Why an MBA now, and why not grow in your current job?' : 'Why an MBA straight after graduation, without full-time work?' });
if (disc && !isEng) Q.push({ t: 'Expect questions from your degree subjects; panels test the basics of what you studied.' });
const sc = Math.round(S * 100);
const storyText = sc >= 70 ? 'You have plenty of material. Turn each experience into a short story with a situation, your action and a result with numbers.' : sc >= 35 ? 'Good start. Add detail in the box above: what you did, how often, and what changed because of you.' : 'Interview and writing tests carry 20 to 60% of the final score. Tick what applies and describe it; panels value family business and household responsibility when you can show what you handled.';

const chips = [
{ label: 'Class 10', val: fmt(t10) },
{ label: 'Class 12', val: fmt(t12) },
{ label: 'Graduation', val: fmt(g) },
{ label: 'Work', val: m + ' months' },
{ label: 'CAT', val: has(cat) ? cat : 'n/a' }
];

return Object.assign(this.ui(), {
v: v, on: on, reset: reset, rows10: rows10, rows12: rows12, exps: exps,
s10: { all: fmt(a10.all), best: fmt(a10.best) }, s12: { all: fmt(a12.all), best: fmt(a12.best) },
empty: !hasData, hasData: hasData, peek: (hasData && ranked.length) ? 'Top fit: ' + ranked[0].name + ' · ' + ranked[0].fit + '/100' : 'Results update as you fill in each step', errs: errs.map(function (t) { return { t: t }; }), hasErrs: errs.length > 0, chips: chips, ranked: ranked, holistic: holistic,
story: { score: sc, text: storyText }, questions: Q.length ? Q : [{ t: 'Tick your experiences to see questions panels are likely to ask.' }]
});
}
}
