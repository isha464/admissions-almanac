/* DC runtime: a small replacement for the artifact viewer's template engine.
   Supports what the pages use:
   - <template data-for="list" data-as="item"> and <template data-if="expr">
   - data-b-<attr>="expr"   bound attributes (boolean attributes set as properties)
   - {{expr}} in text
   - data-on-<event>="expr" event handlers (onChange on text fields fires as you type, like React)
   - class Component extends DCLogic { renderVals(); componentDidMount(); componentWillUnmount() }
   Expressions are dotted paths, e.g. r.badge or on.grad. No dependencies. */
(function () {
  'use strict';
  var BOOL = { checked: 1, disabled: 1, hidden: 1, selected: 1, open: 1, readonly: 1, required: 1 };
  var EVENTS = { click: 'click', change: 'change', input: 'input', keydown: 'keydown', pointerdown: 'pointerdown',
    pointermove: 'pointermove', pointerup: 'pointerup', pointercancel: 'pointercancel', submit: 'submit', focus: 'focus', blur: 'blur' };

  function get(scope, expr) {
    expr = String(expr).trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    var parts = expr.split('.');
    var v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }

  function str(v) { return v == null ? '' : String(v); }

  function DCLogic() { this.state = {}; this.props = {}; }
  DCLogic.prototype.setState = function (u) {
    var patch = typeof u === 'function' ? u(this.state || {}) : u;
    this.state = Object.assign({}, this.state || {}, patch || {});
    if (this.__schedule) this.__schedule();
  };
  window.DCLogic = DCLogic;

  function Renderer(comp, root) {
    this.comp = comp;
    this.root = root;
    this.vals = comp.renderVals();
    this.bindings = [];   // top-level {node, kind, attr, expr, tpl}
    this.blocks = [];     // top-level {tpl, anchorEnd, nodes, kind, inputs}
    this.walk(root, this.vals, this.bindings, this.blocks);
  }

  Renderer.prototype.setAttr = function (el, attr, v, initial) {
    if (attr === 'value' && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')) {
      // fields stay in the user's hands while focused; otherwise mirror state (so a reset clears them)
      if ((initial && str(v) !== '') || (!initial && document.activeElement !== el && str(v) !== el.value)) el.value = str(v);
      return;
    }
    if (BOOL[attr]) {
      var on = v === true || v === 'true';
      try { el[attr] = on; } catch (e) {}
      if (on) el.setAttribute(attr, ''); else el.removeAttribute(attr);
      return;
    }
    if (v === false || v == null) { el.removeAttribute(attr); return; }
    el.setAttribute(attr, str(v));
  };

  Renderer.prototype.walk = function (node, scope, bindings, blocks) {
    var self = this;
    var kids = Array.prototype.slice.call(node.childNodes);
    kids.forEach(function (n) {
      if (n.nodeType === 3) {
        if (n.nodeValue.indexOf('{{') >= 0) {
          var tpl = n.nodeValue;
          var b = { node: n, kind: 'text', tpl: tpl };
          n.nodeValue = tpl.replace(/\{\{\s*([^}]+?)\s*\}\}/g, function (_, e) { return str(get(scope, e)); });
          bindings.push(b);
        }
        return;
      }
      if (n.nodeType !== 1) return;
      if (n.tagName === 'TEMPLATE' && (n.hasAttribute('data-for') || n.hasAttribute('data-if'))) {
        var blk = { tpl: n, nodes: [], kind: n.hasAttribute('data-for') ? 'for' : 'if' };
        blk.inputs = !!n.content.querySelector('input, select, textarea');
        self.renderBlock(blk, scope);
        blocks.push(blk);
        return;
      }
      var attrs = Array.prototype.slice.call(n.attributes);
      attrs.forEach(function (a) {
        if (a.name.indexOf('data-b-') === 0) {
          var attr = a.name.slice(7), expr = a.value;
          self.setAttr(n, attr, get(scope, expr), true);
          bindings.push({ node: n, kind: 'attr', attr: attr, expr: expr });
        } else if (a.name.indexOf('data-on-') === 0) {
          var ev = a.name.slice(8), fn = get(scope, a.value);
          if (typeof fn !== 'function') return;
          var type = EVENTS[ev] || ev;
          if (ev === 'change' && (n.tagName === 'TEXTAREA' || (n.tagName === 'INPUT' && !/^(checkbox|radio|range|file)$/i.test(n.type)))) type = 'input';
          n.addEventListener(type, function (e) { fn.call(self.comp, e); });
        }
      });
      self.walk(n, scope, bindings, blocks);
    });
  };

  Renderer.prototype.renderBlock = function (blk, scope) {
    var self = this, tpl = blk.tpl, frag = document.createDocumentFragment();
    blk.inner = { bindings: [], blocks: [] };
    blk.scope = scope;
    var items;
    if (blk.kind === 'if') items = get(scope, tpl.getAttribute('data-if')) ? [scope] : [];
    else {
      var list = get(scope, tpl.getAttribute('data-for')) || [];
      var as = tpl.getAttribute('data-as');
      items = list.map(function (it, i) { var s = Object.create(scope); s[as] = it; s.$index = i; return s; });
    }
    var nodes = [];
    blk.items = [];
    items.forEach(function (s) {
      var c = tpl.content.cloneNode(true);
      var wrap = document.createElement('div');
      wrap.appendChild(c);
      var rec = { bindings: [], blocks: [] };
      blk.items.push(rec);
      self.walk(wrap, s, rec.bindings, rec.blocks);
      while (wrap.firstChild) { nodes.push(wrap.firstChild); frag.appendChild(wrap.firstChild); }
    });
    var after = blk.nodes.length ? blk.nodes[blk.nodes.length - 1].nextSibling : tpl.nextSibling;
    blk.nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    tpl.parentNode.insertBefore(frag, blk.nodes.length ? after : tpl.nextSibling);
    blk.nodes = nodes;
  };

  Renderer.prototype.updateLists = function (bindings, blocks, scope) {
    var self = this;
    bindings.forEach(function (b) {
      if (b.kind === 'text') b.node.nodeValue = b.tpl.replace(/\{\{\s*([^}]+?)\s*\}\}/g, function (_, e) { return str(get(scope, e)); });
      else self.setAttr(b.node, b.attr, get(scope, b.expr), false);
    });
    blocks.forEach(function (blk) {
      if (blk.inputs && blk.kind === 'for') {
        // form rows: keep the fields (and focus); only refresh their bound values
        var list = get(scope, blk.tpl.getAttribute('data-for')) || [];
        var as = blk.tpl.getAttribute('data-as');
        if (list.length === blk.items.length) {
          list.forEach(function (it, i) { var s = Object.create(scope); s[as] = it; s.$index = i; self.updateLists(blk.items[i].bindings, blk.items[i].blocks, s); });
          return;
        }
      }
      self.renderBlock(blk, scope);
    });
  };

  Renderer.prototype.update = function () {
    this.vals = this.comp.renderVals();
    this.updateLists(this.bindings, this.blocks, this.vals);
  };

  window.DC = {
    mount: function (Component, root) {
      var comp = new Component();
      if (!comp.state) comp.state = {};
      var r;
      var queued = false;
      comp.__schedule = function () {
        if (queued || !r) return;
        queued = true;
        (window.requestAnimationFrame || setTimeout)(function () { queued = false; r.update(); });
      };
      r = new Renderer(comp, root);
      if (typeof comp.componentDidMount === 'function') comp.componentDidMount();
      window.addEventListener('pagehide', function () { if (typeof comp.componentWillUnmount === 'function') comp.componentWillUnmount(); });
      return comp;
    }
  };
})();
