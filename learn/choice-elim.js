/* v54.1.0 Choice Elimination — adds a non-intrusive "✕" strike-through toggle
   on answer choices across Exam Vault (.vault-option), Reading Trainer (STR_answer),
   Grammar Clinic (STG_answer), and Grammar Extra (.ge-opt).
   Ephemeral per-question Map state; capture-phase stopPropagation so tapping ✕
   never accidentally submits an answer. */
(function () {
  'use strict';
  var W = window, D = document;
  var eliminated = new Map();
  var OPTION_SEL = '.vault-option, .st-action-card[data-fn="STR_answer"], .st-action-card[data-fn="STG_answer"], .ge-opt[data-ge-pick]';

  function currentQuestionKey() {
    try {
      var run = W.__VLT_RUN__;
      if (run && Array.isArray(run.qs) && run.qs[run.idx]) {
        var q = run.qs[run.idx];
        return String(q.id || ('vlt-' + run.idx));
      }
    } catch (_) {}
    var app = D.getElementById('app');
    if (app) {
      var h1 = app.querySelector('.st-title');
      var h2 = app.querySelector('h2, .ge-stem');
      var key = ((h1 && h1.textContent) || '') + '|' + ((h2 && h2.textContent) || '').slice(0, 60);
      if (key.length > 1) return key;
    }
    return 'q-default';
  }

  function keyFor(qKey, idx) {
    return String(qKey) + '::' + String(idx);
  }

  function isEliminated(qKey, idx) {
    return eliminated.get(keyFor(qKey, idx)) === true;
  }

  function toggle(qKey, idx) {
    var k = keyFor(qKey, idx);
    var next = !eliminated.get(k);
    if (next) eliminated.set(k, true);
    else eliminated.delete(k);
    return next;
  }

  function clearAll() {
    eliminated.clear();
  }

  function isLockedOption(opt) {
    if (!opt) return true;
    if (opt.disabled || opt.hasAttribute('disabled')) return true;
    var cl = opt.classList;
    if (!cl) return false;
    return cl.contains('correct') || cl.contains('wrong') || cl.contains('is-correct') || cl.contains('is-wrong');
  }

  function decorate() {
    var app = D.getElementById('app');
    if (!app) return;
    var opts = app.querySelectorAll(OPTION_SEL);
    if (!opts || !opts.length) return;
    var qKey = currentQuestionKey();

    for (var i = 0; i < opts.length; i++) {
      var opt = opts[i];
      if (isLockedOption(opt)) {
        var oldBtn = opt.querySelector('.ce-btn');
        if (oldBtn) oldBtn.remove();
        opt.classList.remove('ce-elim');
        continue;
      }

      if (!opt.classList.contains('ce-host')) opt.classList.add('ce-host');
      var btn = opt.querySelector('.ce-btn');
      if (!btn) {
        btn = D.createElement('span');
        btn.className = 'ce-btn';
        btn.setAttribute('role', 'button');
        btn.setAttribute('tabindex', '0');
        btn.setAttribute('aria-label', 'ขีดฆ่าตัวเลือกนี้');
        btn.setAttribute('title', 'ขีดฆ่าตัวเลือกนี้');
        btn.textContent = '✕';
        opt.appendChild(btn);
      }
      btn.setAttribute('data-ce-q', qKey);
      btn.setAttribute('data-ce-i', String(i));
      var elim = isEliminated(qKey, i);
      opt.classList.toggle('ce-elim', elim);
      btn.setAttribute('aria-pressed', elim ? 'true' : 'false');
    }
  }

  function handleActivate(e) {
    var btn = e.target && e.target.closest ? e.target.closest('.ce-btn') : null;
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    var qKey = btn.getAttribute('data-ce-q') || currentQuestionKey();
    var idx = parseInt(btn.getAttribute('data-ce-i') || '0', 10);
    var elim = toggle(qKey, idx);
    var opt = btn.closest('.ce-host');
    if (opt) opt.classList.toggle('ce-elim', elim);
    btn.setAttribute('aria-pressed', elim ? 'true' : 'false');
  }

  D.addEventListener('click', handleActivate, true);
  D.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    handleActivate(e);
  }, true);

  var pend = false;
  function run() {
    if (pend) return;
    pend = true;
    (W.requestAnimationFrame || setTimeout)(function () {
      pend = false;
      try { decorate(); } catch (_) {}
    });
  }

  function boot() {
    if (W.TGAT1RenderBus && typeof W.TGAT1RenderBus.on === 'function') {
      W.TGAT1RenderBus.on(decorate);
    } else {
      var app = D.getElementById('app');
      if (app && W.MutationObserver) {
        new W.MutationObserver(run).observe(app, { childList: true, subtree: true });
      }
    }
    run();
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  W.TGAT1ChoiceElim = Object.freeze({
    toggle: toggle,
    isEliminated: isEliminated,
    clear: clearAll,
    selector: OPTION_SEL,
  });
})();
