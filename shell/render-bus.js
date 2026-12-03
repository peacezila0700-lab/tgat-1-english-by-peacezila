/* v54.1.0 Shared Render Bus — consolidates #app MutationObservers into ONE
   requestAnimationFrame-coalesced observer so page switches don't wake 20+ observers
   in the same frame on mobile. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.TGAT1RenderBus) return;

  var listeners = [];
  var scheduled = false;
  var observer = null;

  function flush() {
    scheduled = false;
    var snap = listeners.slice();
    for (var i = 0; i < snap.length; i++) {
      try { snap[i](); } catch (_) {}
    }
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    var raf = W.requestAnimationFrame || function (cb) { return setTimeout(cb, 16); };
    raf(flush);
  }

  function attach() {
    if (observer) return;
    var app = D.getElementById('app');
    if (!app || !W.MutationObserver) return;
    observer = new W.MutationObserver(schedule);
    observer.observe(app, { childList: true, subtree: true });
  }

  function on(fn) {
    if (typeof fn !== 'function') return;
    if (listeners.indexOf(fn) === -1) listeners.push(fn);
    attach();
  }

  function off(fn) {
    var idx = listeners.indexOf(fn);
    if (idx !== -1) listeners.splice(idx, 1);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', attach);
  else attach();

  W.TGAT1RenderBus = Object.freeze({
    on: on,
    off: off,
    flush: schedule,
    count: function () { return listeners.length; },
  });
})();
