/* Central whitelisted Event Delegation engine (CSP-safe, zero eval/new Function).
   Supports click, change, input, keydown, and submit across index.html, premium.js,
   learning-hub.js, and app.js so CSP can enforce script-src 'self' without 'unsafe-inline'. */
(function () {
  'use strict';
  var D = document, W = window;
  if (W.TGAT1Delegate) return;

  var REG = Object.create(null);

  function register(name, fn) {
    if (typeof name === 'string' && name && typeof fn === 'function') {
      REG[name] = fn;
    }
  }

  // Safely resolve an own-property dot-path on window (blocks prototype-chain calls)
  function resolveFn(path) {
    if (!path || typeof path !== 'string') return null;
    var parts = path.split('.');
    var ctx = W;
    for (var i = 0; i < parts.length; i++) {
      var k = parts[i];
      if (!k || k === '__proto__' || k === 'constructor' || k === 'prototype') return null;
      if (ctx == null) return null;
      if (i > 0 && !Object.prototype.hasOwnProperty.call(ctx, k)) return null;
      var next = ctx[k];
      if (i === parts.length - 1) {
        return typeof next === 'function' ? { ctx: ctx, fn: next } : null;
      }
      ctx = next;
    }
    return null;
  }

  // Generic whitelisted function call (replaces inline onclick/oninput/onchange/onsubmit)
  register('call', function (el, ev) {
    if (el.getAttribute('data-prevent') === '1' && ev && ev.preventDefault) ev.preventDefault();
    var path = el.getAttribute('data-fn');
    var target = resolveFn(path);
    if (!target) return;
    var pass = el.getAttribute('data-pass');
    var args = [];
    if (pass === 'el') args = [el];
    else if (pass === 'val') args = [el.value];
    else if (pass === 'ev') args = [ev];
    else if (pass === 't') args = [el.dataset ? el.dataset.t : el.getAttribute('data-t')];
    else {
      var raw = el.getAttribute('data-args');
      if (raw) {
        try {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) args = parsed;
        } catch (_) { return; }
      }
    }
    target.fn.apply(target.ctx, args);
  });

  // Built-in core shell actions
  register('nav', function (el, ev) {
    if (el.tagName === 'A' || el.getAttribute('data-prevent') === '1') ev.preventDefault();
    var target = el.getAttribute('data-arg') || el.getAttribute('data-page');
    if (target && typeof W.studioNav === 'function') W.studioNav(target);
    if (el.getAttribute('data-close-more') === '1' && typeof W.studioMobileMoreClose === 'function') {
      W.studioMobileMoreClose();
    }
  });

  register('search', function () {
    if (typeof W.studioSearchOpen === 'function') W.studioSearchOpen();
  });

  register('mobile-more', function (el) {
    if (typeof W.studioMobileMore === 'function') W.studioMobileMore(el);
  });

  register('fx-motion', function (el) {
    var val = el.getAttribute('data-arg');
    if (val === null) val = el.getAttribute('data-v') || '';
    if (W.TGAT1FX && typeof W.TGAT1FX.setMotion === 'function') {
      W.TGAT1FX.setMotion(val);
    }
  });

  register('export-all', function () {
    if (typeof W.studioExportAll === 'function') W.studioExportAll();
  });

  register('vocab-open-term', function (el) {
    var term = el.getAttribute('data-arg') || '';
    if (W.TGAT1VocabularyLab && typeof W.TGAT1VocabularyLab.openTerm === 'function') {
      W.TGAT1VocabularyLab.openTerm(term);
    }
  });

  register('click-id', function (el) {
    var id = el.getAttribute('data-arg');
    var target = id && D.getElementById(id);
    if (target && typeof target.click === 'function') target.click();
  });

  register('scroll-id', function (el, ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    var id = el.getAttribute('data-arg');
    var target = id && D.getElementById(id);
    if (target && typeof target.scrollIntoView === 'function') target.scrollIntoView({ block: 'start' });
  });

  register('flash-flip-key', function (el, ev) {
    if ((ev.key === 'Enter' || ev.key === ' ') && typeof W.studioFlashFlip === 'function') {
      ev.preventDefault();
      W.studioFlashFlip();
    }
  });

  register('v15-recall-enter', function (el, ev) {
    if (ev.key === 'Enter' && typeof W.V15_checkRecall === 'function') {
      W.V15_checkRecall();
    }
  });

  // Learning Hub actions
  register('hub', function (el) {
    var fn = el.getAttribute('data-fn');
    var hub = W.TGAT1Hub;
    if (!fn || !hub || !Object.prototype.hasOwnProperty.call(hub, fn) || typeof hub[fn] !== 'function') return;
    var raw = el.getAttribute('data-args');
    var args = [];
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) args = parsed;
      } catch (_) { return; }
    }
    hub[fn].apply(hub, args);
  });

  register('hub-type', function (el) {
    if (W.TGAT1Hub && typeof W.TGAT1Hub.type === 'function') {
      W.TGAT1Hub.type(el.value);
    }
  });

  register('hub-typed-enter', function (el, ev) {
    if (ev.key === 'Enter' && W.TGAT1Hub && typeof W.TGAT1Hub.typedCheck === 'function') {
      ev.preventDefault();
      W.TGAT1Hub.typedCheck(el.value);
    }
  });

  function dispatch(attr, ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var el = t.closest('[' + attr + ']');
    if (!el || el.disabled) return;
    var act = el.getAttribute(attr);
    var fn = act && REG[act];
    if (typeof fn === 'function') fn(el, ev);
  }

  D.addEventListener('click', function (e) { dispatch('data-act', e); });
  D.addEventListener('change', function (e) { dispatch('data-change-act', e); });
  D.addEventListener('input', function (e) { dispatch('data-input-act', e); });
  D.addEventListener('keydown', function (e) { dispatch('data-key-act', e); });
  D.addEventListener('submit', function (e) { dispatch('data-submit-act', e); });

  W.TGAT1Delegate = Object.freeze({
    register: register,
    has: function (name) { return typeof REG[name] === 'function'; },
    list: function () { return Object.keys(REG); },
  });
})();
