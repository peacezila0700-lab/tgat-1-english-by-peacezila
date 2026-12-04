/* v55.4.1 Shared Render & Lifecycle Bus — consolidates #app and document.body
   MutationObservers into at most TWO requestAnimationFrame-coalesced observers
   so page switches never wake 30+ competing observers in the same frame. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.TGAT1RenderBus) return;

  var appListeners = [];
  var appScheduled = false;
  var appObserver = null;

  var bodyListeners = [];
  var bodyScheduled = false;
  var bodyObserver = null;

  function flushList(list) {
    var snap = list.slice();
    for (var i = 0; i < snap.length; i++) {
      try { snap[i](); } catch (e) {
        if (typeof W.TGAT1_ERR === 'function') W.TGAT1_ERR(e, 'render-bus');
      }
    }
  }

  function flushApp() {
    appScheduled = false;
    flushList(appListeners);
  }

  function scheduleApp() {
    if (appScheduled) return;
    appScheduled = true;
    var raf = W.requestAnimationFrame || function (cb) { return setTimeout(cb, 16); };
    raf(flushApp);
  }

  function attachApp() {
    if (appObserver) return;
    var app = D.getElementById('app');
    if (!app || !W.MutationObserver) return;
    appObserver = new W.MutationObserver(scheduleApp);
    appObserver.observe(app, { childList: true, subtree: true });
  }

  function flushBody() {
    bodyScheduled = false;
    flushList(bodyListeners);
  }

  function scheduleBody() {
    if (bodyScheduled) return;
    bodyScheduled = true;
    var raf = W.requestAnimationFrame || function (cb) { return setTimeout(cb, 16); };
    raf(flushBody);
  }

  function attachBody() {
    if (bodyObserver) return;
    if (!D.body || !W.MutationObserver) return;
    bodyObserver = new W.MutationObserver(scheduleBody);
    bodyObserver.observe(D.body, { childList: true, subtree: true });
  }

  function on(fn) {
    if (typeof fn !== 'function') return;
    if (appListeners.indexOf(fn) === -1) appListeners.push(fn);
    attachApp();
  }

  function off(fn) {
    var idx = appListeners.indexOf(fn);
    if (idx !== -1) appListeners.splice(idx, 1);
  }

  function onBody(fn) {
    if (typeof fn !== 'function') return;
    if (bodyListeners.indexOf(fn) === -1) bodyListeners.push(fn);
    attachBody();
  }

  function offBody(fn) {
    var idx = bodyListeners.indexOf(fn);
    if (idx !== -1) bodyListeners.splice(idx, 1);
  }

  function boot() {
    attachApp();
    if (bodyListeners.length) attachBody();
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  W.TGAT1RenderBus = Object.freeze({
    on: on,
    off: off,
    onBody: onBody,
    offBody: offBody,
    flush: scheduleApp,
    flushBody: scheduleBody,
    count: function () { return appListeners.length; },
    bodyCount: function () { return bodyListeners.length; },
    stats: function () {
      return {
        appListeners: appListeners.length,
        bodyListeners: bodyListeners.length,
        liveObservers: (appObserver ? 1 : 0) + (bodyObserver ? 1 : 0),
      };
    },
  });
})();
