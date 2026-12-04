/* v55.0.0 Core Platform Layer — unified Storage adapter (TGAT1Storage),
   local Error Telemetry ring-buffer (TGAT1Errors), Hook Registry (TGAT1Hooks),
   and top-level namespace (window.TGAT1) with 100% legacy alias compatibility. */
(function () {
  'use strict';
  var W = window;
  if (W.TGAT1PlatformReady) return;
  W.TGAT1PlatformReady = true;

  /* 1. Structured Local Error Ring-Buffer (replaces silent catch swallowing) */
  var ERR_LOG = [];
  var ERR_CAP = 100;

  function logError(scope, err) {
    try {
      var msg = err && err.message ? String(err.message) : String(err || 'Unknown error');
      ERR_LOG.push({ at: Date.now(), scope: String(scope || 'app'), message: msg.slice(0, 240) });
      if (ERR_LOG.length > ERR_CAP) ERR_LOG.splice(0, ERR_LOG.length - ERR_CAP);
    } catch (_) {}
  }

  var Errors = Object.freeze({
    log: logError,
    list: function () { return ERR_LOG.slice(); },
    clear: function () { ERR_LOG.length = 0; },
    count: function () { return ERR_LOG.length; },
  });

  /* 2. Centralized Storage Adapter (backward-compatible with all existing tgat1_* keys) */
  var Storage = Object.freeze({
    getRaw: function (key, fallback) {
      try {
        var v = localStorage.getItem(key);
        return v === null ? (fallback === undefined ? null : fallback) : v;
      } catch (e) {
        logError('storage:getRaw', e);
        return fallback === undefined ? null : fallback;
      }
    },
    setRaw: function (key, value) {
      try {
        localStorage.setItem(key, String(value));
        return true;
      } catch (e) {
        logError('storage:setRaw:' + key, e);
        if (e && (e.name === 'QuotaExceededError' || e.code === 22) && typeof W.studioToast === 'function') {
          W.studioToast('พื้นที่เก็บข้อมูลในเบราว์เซอร์ใกล้เต็ม แนะนำส่งออกไฟล์สำรองในหน้าตั้งค่า');
        }
        return false;
      }
    },
    getJSON: function (key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        if (raw === null || raw === '') return fallback;
        return JSON.parse(raw);
      } catch (e) {
        logError('storage:getJSON:' + key, e);
        return fallback;
      }
    },
    setJSON: function (key, obj) {
      try {
        localStorage.setItem(key, JSON.stringify(obj));
        return true;
      } catch (e) {
        logError('storage:setJSON:' + key, e);
        if (e && (e.name === 'QuotaExceededError' || e.code === 22) && typeof W.studioToast === 'function') {
          W.studioToast('พื้นที่เก็บข้อมูลในเบราว์เซอร์ใกล้เต็ม แนะนำส่งออกไฟล์สำรองในหน้าตั้งค่า');
        }
        return false;
      }
    },
    remove: function (key) {
      try { localStorage.removeItem(key); return true; }
      catch (e) { logError('storage:remove:' + key, e); return false; }
    },
    keys: function (prefix) {
      var out = [];
      var p = prefix === undefined ? 'tgat1_' : String(prefix);
      try {
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && (!p || k.indexOf(p) === 0)) out.push(k);
        }
      } catch (e) { logError('storage:keys', e); }
      return out.sort();
    },
    audit: function () {
      var ks = Storage.keys('tgat1_');
      var bytes = 0;
      for (var i = 0; i < ks.length; i++) {
        var v = Storage.getRaw(ks[i], '');
        bytes += (ks[i].length + (v ? v.length : 0)) * 2;
      }
      return {
        keyCount: ks.length,
        approxKB: Math.round((bytes / 1024) * 10) / 10,
        keys: ks,
      };
    },
  });

  /* 3. Hook Registry (eliminates need for future monkey-patching) */
  var hookMap = Object.create(null);
  var Hooks = Object.freeze({
    on: function (name, fn) {
      if (!name || typeof fn !== 'function') return;
      if (!hookMap[name]) hookMap[name] = [];
      if (hookMap[name].indexOf(fn) === -1) hookMap[name].push(fn);
    },
    off: function (name, fn) {
      var list = hookMap[name];
      if (!list) return;
      var idx = list.indexOf(fn);
      if (idx !== -1) list.splice(idx, 1);
    },
    emit: function (name, payload) {
      var list = hookMap[name];
      if (!list || !list.length) return 0;
      var snap = list.slice();
      var ran = 0;
      for (var i = 0; i < snap.length; i++) {
        try { snap[i](payload); ran++; }
        catch (e) { logError('hook:' + name, e); }
      }
      return ran;
    },
    names: function () { return Object.keys(hookMap); },
  });

  W.TGAT1Errors = Errors;
  W.TGAT1Storage = Storage;
  W.TGAT1Hooks = Hooks;
  if (typeof W.TGAT1_ERR !== 'function') {
    W.TGAT1_ERR = function (err, scope) { logError(scope || 'runtime', err); };
  }

  /* 4. Unified Namespace (window.TGAT1) with live getters to subsystem APIs */
  var ns = {};
  Object.defineProperties(ns, {
    version:       { enumerable: true, get: function () { return W.TGAT1_VERSION || null; } },
    storage:       { enumerable: true, value: Storage },
    errors:        { enumerable: true, value: Errors },
    hooks:         { enumerable: true, value: Hooks },
    renderBus:     { enumerable: true, get: function () { return W.TGAT1RenderBus || null; } },
    lazyData:      { enumerable: true, get: function () { return W.TGAT1LazyData || null; } },
    fsrs:          { enumerable: true, get: function () { return W.TGAT1FSRS || null; } },
    choiceElim:    { enumerable: true, get: function () { return W.TGAT1ChoiceElim || null; } },
    pacing:        { enumerable: true, get: function () { return W.TGAT1Pacing || null; } },
    onboarding:    { enumerable: true, get: function () { return W.TGAT1Onboarding || null; } },
    grammarMastery: { enumerable: true, get: function () { return W.TGAT1GrammarMastery || null; } },
    grammarExtra:   { enumerable: true, get: function () { return W.TGAT1GrammarExtra || null; } },
    explainFormat:  { enumerable: true, get: function () { return W.TGAT1ExplainFormat || null; } },
    mistakeBox:     { enumerable: true, get: function () { return W.TGAT1MistakeBox || null; } },
    askAI:          { enumerable: true, get: function () { return W.TGAT1AskAI || null; } },
    generate:       { enumerable: true, get: function () { return W.TGAT1Generate || null; } },
    audio:          { enumerable: true, get: function () { return W.TGAT1_AUDIO || null; } },
    hub:            { enumerable: true, get: function () { return W.TGAT1Hub || null; } },
    custom:         { enumerable: true, get: function () { return W.TGAT1Custom || null; } },
  });
  W.TGAT1 = Object.freeze(ns);
})();
