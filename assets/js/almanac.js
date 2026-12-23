/* The Admissions Almanac · shared interface behaviour (progressive enhancement only).
   - quiet reveal of research panels as they enter the viewport (skipped when reduced motion is preferred)
   - the homepage's chess experience is loaded on demand by /assets/js/chess/almanac-chess.js */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    var root = document.documentElement;
    root.classList.add('aa-reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('aa-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
    var watch = function () {
      document.querySelectorAll('main .sec:not(.aa-in)').forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < innerHeight) el.classList.add('aa-in'); else io.observe(el);
      });
    };
    watch();
    // panels added later by the page's own templates
    new MutationObserver(function () { watch(); }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
    // safety: never leave content hidden (e.g. printing, anchors, find-in-page)
    window.addEventListener('beforeprint', function () { document.querySelectorAll('main .sec').forEach(function (el) { el.classList.add('aa-in'); }); });
    setTimeout(function () { if (location.hash) document.querySelectorAll('main .sec').forEach(function (el) { el.classList.add('aa-in'); }); }, 50);
  }
  // the sticky section bar sits under the sticky masthead: keep its offset equal to the masthead's real height
  var hdr = document.querySelector('.hdr');
  var setH = function () { if (hdr) document.documentElement.style.setProperty('--aa-hdr', Math.round(hdr.getBoundingClientRect().height) + 'px'); };
  setH();
  if (hdr && 'ResizeObserver' in window) new ResizeObserver(setH).observe(hdr);
  // profile section bar: mark the section being read (links work without this; it only adds aria-current)
  var pnav = document.querySelector('.aa-pnav');
  if (pnav) {
    var links = Array.prototype.slice.call(pnav.querySelectorAll('a[href^="#"]'));
    var secs = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var spy = function () {
      var y = (hdr ? hdr.getBoundingClientRect().height : 64) + pnav.getBoundingClientRect().height + 24, cur = -1;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= y) cur = i; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = secs.length - 1;
      if (cur < 0) { var ol0 = pnav.querySelector('ol'); if (ol0.scrollLeft) ol0.scrollLeft = 0; }
      links.forEach(function (a, i) {
        if (i === cur) {
          if (a.getAttribute('aria-current') !== 'true') {
            a.setAttribute('aria-current', 'true');
            var ol = pnav.querySelector('ol'), l = a.parentNode.offsetLeft;
            if (ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: Math.max(0, l - 16), behavior: reduce ? 'auto' : 'smooth' });
          }
        } else a.removeAttribute('aria-current');
      });
    };
    var tick = false;
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; spy(); }); } }, { passive: true });
    window.addEventListener('resize', spy);
    spy();
  }
  // the 3D board: loaded only when its section approaches the viewport, never when WebGL is missing
  var b3 = document.querySelector('.aa-b3');
  if (b3) {
    var gl = (function () { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } })();
    if (!gl) { b3.classList.add('is-fallback'); }
    else {
      var go = function () { import('/assets/js/board3d.js').then(function (m) { m.init(b3); }).catch(function (e) { b3.classList.add('is-fallback'); console.warn('3D board failed to load', e); }); };
      if ('IntersectionObserver' in window) {
        var lo = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { lo.disconnect(); go(); } }, { rootMargin: '600px 0px' });
        lo.observe(b3);
      } else go();
    }
  }
})();
