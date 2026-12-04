/* v54.0.0 · TGAT1 Pacing Coach (ตัวคุมจังหวะ 60 ข้อ / 60 นาที).
   Tracks per-question & per-part active time during Mock Exams (pausing when tab is hidden),
   shows a gentle halfway pacing cue at Q30 (Speaking -> Reading), and renders a per-part
   seconds/question breakdown on the Mock result screen. */
(function () {
  'use strict';
  var D = document, W = window;
  if (W.TGAT1Pacing) return;

  // Target seconds per question based on TGAT1 60-min strategy (Speaking ~22m, Reading ~38m)
  var TARGET_SEC = { qr: 40, short: 45, long: 50, tc: 70, rc: 80 };
  var CAT_LABEL = {
    qr: 'Question–Response',
    short: 'Short Conversations',
    long: 'Long Conversations',
    tc: 'Text Completion',
    rc: 'Reading Comprehension',
  };

  var activeRun = null; // { setNo, startedAt, pausedMs, qStart, qCat, qId, pausedAt, perCat:{[c]:{ms,n,seen:{}}}, halfwayShown }
  var lastSummary = null;

  function recordSeen(cat, qId) {
    if (!activeRun) return;
    if (!activeRun.perCat[cat]) activeRun.perCat[cat] = { ms: 0, n: 0, seen: {} };
    var key = qId ? String(qId) : ('anon-' + activeRun.perCat[cat].n);
    if (!activeRun.perCat[cat].seen[key]) {
      activeRun.perCat[cat].seen[key] = true;
      activeRun.perCat[cat].n += 1;
    }
  }

  function flushCurrent(now) {
    if (!activeRun || activeRun.pausedAt || !activeRun.qStart) return;
    var delta = Math.max(0, Math.min(300000, now - activeRun.qStart)); // cap single-item outlier at 5m
    var cat = activeRun.qCat || 'other';
    recordSeen(cat, activeRun.qId);
    activeRun.perCat[cat].ms += delta;
    activeRun.qStart = now;
  }

  function startRun(runObj) {
    lastSummary = null;
    if (!runObj || runObj.mode !== 'mock') { activeRun = null; return; }
    var now = Date.now();
    var idx = Number.isInteger(runObj.index) ? runObj.index : 0;
    var q0 = Array.isArray(runObj.qs) && runObj.qs[idx];
    activeRun = {
      setNo: runObj.setNo || null,
      startedAt: now,
      pausedMs: 0,
      qStart: now,
      qCat: q0 ? q0.category : 'qr',
      qId: q0 ? (q0.id || ('idx-' + idx)) : ('idx-' + idx),
      pausedAt: D.hidden ? now : 0,
      perCat: {},
      halfwayShown: false,
    };
  }

  function onNavigate(runObj) {
    if (!activeRun || !runObj || runObj.mode !== 'mock') return;
    var now = Date.now();
    flushCurrent(now);
    var idx = Number.isInteger(runObj.index) ? runObj.index : 0;
    var q = Array.isArray(runObj.qs) && runObj.qs[idx];
    if (q) {
      activeRun.qCat = q.category || 'other';
      activeRun.qId = q.id || ('idx-' + idx);
    }

    // Gentle halfway checkpoint when entering Q31 (index 30 = start of Reading)
    if (!activeRun.halfwayShown && idx >= 30) {
      activeRun.halfwayShown = true;
      var activeMs = Math.max(0, (now - activeRun.startedAt) - (activeRun.pausedMs || 0));
      var elapsedMin = Math.round(activeMs / 60000);
      var msg = elapsedMin <= 25
        ? 'จบ Speaking ใน ' + elapsedMin + ' นาที (ตามเป้า!) · เหลือ ' + Math.max(0, 60 - elapsedMin) + ' นาทีสำหรับ Reading'
        : 'จบ Speaking ใน ' + elapsedMin + ' นาที · เร่งจังหวะ Reading อีกนิด (เหลือ ' + Math.max(0, 60 - elapsedMin) + ' นาที)';
      try { if (typeof W.VLT_toast === 'function') W.VLT_toast(msg); } catch (_) {}
    }
  }

  function buildSummary(perCat) {
    var order = ['qr', 'short', 'long', 'tc', 'rc'];
    var rows = [];
    order.forEach(function (cat) {
      var rec = perCat[cat];
      if (!rec || !rec.n) return;
      var avgSec = Math.round(rec.ms / 1000 / rec.n);
      var target = TARGET_SEC[cat] || 60;
      var status = avgSec <= target ? 'ok' : avgSec <= target * 1.25 ? 'warn' : 'slow';
      rows.push({
        cat: cat,
        label: CAT_LABEL[cat] || cat,
        avgSec: avgSec,
        target: target,
        totalMin: Math.round((rec.ms / 60000) * 10) / 10,
        count: rec.n,
        status: status,
      });
    });
    return rows;
  }

  function finishRun() {
    if (!activeRun) return;
    var now = Date.now();
    if (activeRun.pausedAt) {
      activeRun.pausedMs += Math.max(0, now - activeRun.pausedAt);
      activeRun.pausedAt = 0;
    } else {
      flushCurrent(now);
    }
    lastSummary = {
      setNo: activeRun.setNo,
      rows: buildSummary(activeRun.perCat),
      at: now,
    };
    activeRun = null;
  }

  D.addEventListener('visibilitychange', function () {
    if (!activeRun) return;
    var now = Date.now();
    if (D.hidden) {
      flushCurrent(now);
      activeRun.pausedAt = now;
    } else if (activeRun.pausedAt) {
      activeRun.pausedMs += Math.max(0, now - activeRun.pausedAt);
      activeRun.qStart = now;
      activeRun.pausedAt = 0;
    }
  });

  function renderSummaryCard() {
    if (!lastSummary || !lastSummary.rows.length) return;
    var app = D.getElementById('app');
    if (!app || app.querySelector('#tgPacingSummary')) return;
    var scoreEl = app.querySelector('.vault-result-score, .tg-sum-score');
    if (!scoreEl) return;
    var host = scoreEl.closest('.vault-hero, .st-card, .vault-view') || app;
    var sec = D.createElement('section');
    sec.id = 'tgPacingSummary';
    sec.className = 'vault-hero pc-card';
    var badgeText = { ok: 'ตามเป้า', warn: 'ตึงเล็กน้อย', slow: 'ช้ากว่าเป้า' };
    sec.innerHTML =
      '<div class="st-eyebrow">TGAT1 PACING COACH · จังหวะเวลา 60 นาที</div>' +
      '<h3 style="margin:6px 0 8px">เวลาเฉลี่ยต่อข้อรายพาร์ท</h3>' +
      '<div class="pc-rows">' +
      lastSummary.rows.map(function (r) {
        return '<div class="pc-row">' +
          '<span class="pc-name"><b>' + r.label + '</b><small>เป้า ≤ ' + r.target + ' วิ/ข้อ</small></span>' +
          '<span class="pc-val">' + r.avgSec + ' วิ/ข้อ</span>' +
          '<span class="pc-pill is-' + r.status + '">' + badgeText[r.status] + '</span>' +
          '</div>';
      }).join('') +
      '</div>';
    if (host.parentNode) host.parentNode.insertBefore(sec, host.nextSibling);
    else app.appendChild(sec);
  }

  function installHooks() {
    if (typeof W.VLT_begin === 'function' && !W.VLT_begin.__pc) {
      var origBegin = W.VLT_begin;
      W.VLT_begin = function (cfg) {
        try { startRun(cfg); } catch (_) {}
        return origBegin.apply(this, arguments);
      };
      W.VLT_begin.__pc = 1;
    }
    ['VLT_next', 'VLT_prev', 'VLT_goto'].forEach(function (name) {
      if (typeof W[name] === 'function' && !W[name].__pc) {
        var orig = W[name];
        W[name] = function () {
          var r = orig.apply(this, arguments);
          try { onNavigate(W.__VLT_RUN__); } catch (_) {}
          return r;
        };
        W[name].__pc = 1;
      }
    });
    if (typeof W.VLT_finish === 'function' && !W.VLT_finish.__pc) {
      var origFin = W.VLT_finish;
      W.VLT_finish = function () {
        try { finishRun(); } catch (_) {}
        var r = origFin.apply(this, arguments);
        setTimeout(renderSummaryCard, 80);
        return r;
      };
      W.VLT_finish.__pc = 1;
    }
  }

  var pend = false;
  function run() {
    if (pend) return;
    pend = true;
    (W.requestAnimationFrame || setTimeout)(function () {
      pend = false;
      try { renderSummaryCard(); } catch (_) {}
    });
  }

  function boot() {
    installHooks();
    if (W.TGAT1RenderBus && W.TGAT1RenderBus.on) { W.TGAT1RenderBus.on(run); }
    else { var app = D.getElementById('app'); if (app && W.MutationObserver) new MutationObserver(run).observe(app, { childList: true, subtree: true }); }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  W.TGAT1Pacing = Object.freeze({
    buildSummary: buildSummary,
    last: function () { return lastSummary ? JSON.parse(JSON.stringify(lastSummary)) : null; },
    targets: Object.freeze(Object.assign({}, TARGET_SEC)),
  });
})();
