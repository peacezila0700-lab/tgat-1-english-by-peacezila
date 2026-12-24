/* v63 Android Tablet Ultra Upgrade Pack
   Zero MutationObservers · Zero inline handlers · Zero window.alert · Strict CSP safe.
   Covers: Error Boundary, Left Navigation Rail, Draggable Ask AI FAB, S-Pen Annotation Canvas,
   Full Bluetooth Keyboard nav, Auto SVG Charts/Posters for Reading, Mock Pause/Resume,
   Per-Question Time Breakdown, Confidence Lucky-Guess Tracker, Permanent Bookmark Folders,
   Paragraph Organization Lab, Adaptive Difficulty Trainer, AI Fresh Question Pack Generator,
   TGAT1 66-68 Trend Tags, Recency-Weighted Trend Chart, OMR Bubble Sheet, Speech Shadowing Recorder,
   Pomodoro 25/5 Timer, Custom Vocab CSV Importer, Context Cloze Typing, Printable Wrong Worksheet,
   and Unified Storage Inspector/Backup. */
(function (W, D) {
  'use strict';
  if (W.TGAT1V63) return;

  var H = D.documentElement;
  var RAIL_KEY = 'tgat1_nav_rail_v1';
  var FAB_Y_KEY = 'tgat1_fab_y_v1';
  var QMARKS_KEY = 'tgat1_qmarks_v1';
  var LUCKY_KEY = 'tgat1_lucky_v1';
  var HIST_KEY = 'tgat1_score_hist_v1';
  var AI_PACKS_KEY = 'tgat1_ai_packs_v1';
  var CUSTOM_DECKS_KEY = 'tgat1_custom_decks_v1';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg) {
    try { if (typeof W.studioToast === 'function') W.studioToast(msg); } catch (_) {}
  }
  function readJson(k, fb) {
    try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? fb : v; } catch (_) { return fb; }
  }
  function writeJson(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; }
  }
  function shuf(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* =========================================================================
     #48 GLOBAL ERROR BOUNDARY (Calm recovery card if render crashes)
     ========================================================================= */
  var errCount = 0;
  function showRecovery(msg) {
    if (D.getElementById('v63ErrBar')) return;
    var bar = D.createElement('div');
    bar.id = 'v63ErrBar';
    bar.className = 'v63-err-bar';
    bar.setAttribute('role', 'alert');
    bar.innerHTML = '<span>พบข้อผิดพลาดชั่วคราว (' + esc(String(msg || '').slice(0, 80)) + ')</span>' +
      '<div class="st-inline"><button type="button" class="v60-mini-pill" data-v63-recover="home">กู้หน้าแรก</button>' +
      '<button type="button" class="v60-mini-pill" data-v63-recover="close">ปิด</button></div>';
    if (D.body) D.body.appendChild(bar);
  }
  W.addEventListener('error', function (ev) {
    errCount++;
    var app = D.getElementById('app');
    if (errCount >= 1 && (!app || !app.textContent.trim())) showRecovery(ev && ev.message);
  });
  W.addEventListener('unhandledrejection', function (ev) {
    var r = ev && ev.reason;
    var msg = (r && r.message) ? r.message : String(r || '');
    if (/ChunkLoad|SyntaxError|TypeError/i.test(msg)) {
      var app = D.getElementById('app');
      if (!app || !app.textContent.trim()) showRecovery(msg);
    }
  });

  /* =========================================================================
     #13 LANDSCAPE TABLET LEFT NAVIGATION RAIL TOGGLE
     ========================================================================= */
  function isRailOn() {
    try { return localStorage.getItem(RAIL_KEY) === '1'; } catch (_) { return false; }
  }
  function applyRail(on) {
    if (on) H.setAttribute('data-nav-rail', '1');
    else H.removeAttribute('data-nav-rail');
    var b = D.getElementById('v63RailBtn');
    if (b) {
      b.textContent = on ? '⊟ แถบล่าง' : '⊞ แถบข้างซ้าย';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  function toggleRail() {
    var next = !isRailOn();
    try { localStorage.setItem(RAIL_KEY, next ? '1' : '0'); } catch (_) {}
    applyRail(next);
    toast(next ? 'สลับเมนูเป็นแถบข้างซ้ายสำหรับแท็บเล็ตแนวนอนแล้ว ✓' : 'กลับไปใช้แถบเมนูล่างแล้ว ✓');
    return next;
  }

  /* =========================================================================
     #18 DRAGGABLE ASK AI FAB (Vertical right-edge repositioning)
     ========================================================================= */
  function initDraggableFab() {
    var fab = D.getElementById('askAiFab');
    if (!fab || fab.__v63Drag) return;
    fab.__v63Drag = true;
    try {
      var savedY = Number(localStorage.getItem(FAB_Y_KEY));
      if (savedY >= 24 && savedY <= 540) fab.style.bottom = savedY + 'px';
    } catch (_) {}
    var drag = null, suppressClick = false;
    fab.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      var rect = fab.getBoundingClientRect();
      drag = { y0: e.clientY, b0: Math.max(16, (W.innerHeight || 720) - rect.bottom), moved: false };
    }, { passive: true });
    D.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dy = drag.y0 - e.clientY;
      if (!drag.moved && Math.abs(dy) > 12) drag.moved = true;
      if (!drag.moved) return;
      var nb = Math.max(20, Math.min((W.innerHeight || 720) - 96, Math.round(drag.b0 + dy)));
      fab.style.bottom = nb + 'px';
    }, { passive: true });
    var finish = function () {
      if (!drag) return;
      var moved = drag.moved;
      drag = null;
      if (moved) {
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 160);
        try { localStorage.setItem(FAB_Y_KEY, String(parseInt(fab.style.bottom, 10) || 24)); } catch (_) {}
      }
    };
    D.addEventListener('pointerup', finish, { passive: true });
    D.addEventListener('pointercancel', finish, { passive: true });
    fab.addEventListener('click', function (e) {
      if (suppressClick) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  }

  /* =========================================================================
     #14 S-PEN / STYLUS FREEHAND ANNOTATION CANVAS OVER PASSAGES
     ========================================================================= */
  var penColor = 'rgba(250,204,21,0.42)', penSize = 14;
  function togglePenOnContext(host) {
    if (!host) return;
    var existing = host.querySelector('.v63-pen-cv');
    var bar = host.querySelector('.v63-pen-bar');
    if (existing) {
      existing.remove();
      if (bar) bar.remove();
      host.classList.remove('v63-pen-on');
      return;
    }
    host.classList.add('v63-pen-on');
    var tb = D.createElement('div');
    tb.className = 'v63-pen-bar';
    tb.innerHTML =
      '<button type="button" class="v60-mini-pill" data-v63-ink="hl">🖍️ ไฮไลต์</button>' +
      '<button type="button" class="v60-mini-pill" data-v63-ink="red">🖊️ แดง</button>' +
      '<button type="button" class="v60-mini-pill" data-v63-ink="blue">🖊️ น้ำเงิน</button>' +
      '<button type="button" class="v60-mini-pill" data-v63-ink="clear">🧽 ลบ</button>' +
      '<button type="button" class="v60-mini-pill" data-v63-ink="off">✕ ปิดปากกา</button>';
    host.insertBefore(tb, host.firstChild);

    var cv = D.createElement('canvas');
    cv.className = 'v63-pen-cv';
    var w = Math.max(280, host.scrollWidth || host.clientWidth || 500);
    var h = Math.max(160, host.scrollHeight || host.clientHeight || 280);
    cv.width = w; cv.height = h;
    host.appendChild(cv);
    var ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return;
    var drawing = false;
    function pt(ev) {
      var r = cv.getBoundingClientRect();
      return {
        x: (ev.clientX - r.left) * (cv.width / Math.max(1, r.width)),
        y: (ev.clientY - r.top) * (cv.height / Math.max(1, r.height)),
        p: (ev.pointerType === 'pen' && ev.pressure > 0) ? ev.pressure : 0.65
      };
    }
    cv.addEventListener('pointerdown', function (ev) {
      ev.preventDefault();
      drawing = true;
      var p = pt(ev);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.strokeStyle = penColor;
      ctx.lineWidth = penSize * (0.7 + p.p * 0.6);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    });
    cv.addEventListener('pointermove', function (ev) {
      if (!drawing) return;
      ev.preventDefault();
      var p = pt(ev);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });
    var stopDraw = function () { drawing = false; };
    cv.addEventListener('pointerup', stopDraw);
    cv.addEventListener('pointercancel', stopDraw);
  }

  /* =========================================================================
     #21 AUTO SVG VISUAL STIMULI (Charts / Posters / Notices) FOR READING
     ========================================================================= */
  function buildVisualStimulus(text) {
    var t = String(text || '');
    if (t.length < 40) return '';
    // Case A: Extract labeled percentages / numeric stats for a real SVG bar chart
    var pctRe = /([A-Za-z][A-Za-z0-9 &\/-]{1,26})[:\s–-]{1,4}(\d{1,3}(?:\.\d+)?)\s*%/g;
    var bars = [], m;
    while ((m = pctRe.exec(t)) && bars.length < 6) {
      var val = parseFloat(m[2]);
      if (val > 0 && val <= 100) {
        var lbl = m[1].trim().replace(/^(?:and|or|with|of|the|at|by|for)\s+/i, '');
        if (lbl.length >= 2 && !bars.some(function (b) { return b.lbl.toLowerCase() === lbl.toLowerCase(); })) {
          bars.push({ lbl: lbl.slice(0, 22), val: val });
        }
      }
    }
    if (bars.length >= 2) {
      var h = 28 + bars.length * 30;
      var colors = ['#2563eb', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];
      var rows = bars.map(function (b, idx) {
        var y = 24 + idx * 30;
        var bw = Math.max(8, Math.round((b.val / 100) * 210));
        return '<text x="4" y="' + (y + 13) + '" font-size="11" fill="currentColor">' + esc(b.lbl) + '</text>' +
          '<rect x="132" y="' + y + '" width="' + bw + '" height="18" rx="5" fill="' + colors[idx % colors.length] + '"/>' +
          '<text x="' + (138 + bw) + '" y="' + (y + 13) + '" font-size="11" font-weight="700" fill="currentColor">' + b.val + '%</text>';
      }).join('');
      return '<div class="v63-vis-card"><div class="v63-vis-head">📊 แผนภูมิภาพประกอบจากข้อมูลในโจทย์</div>' +
        '<svg viewBox="0 0 390 ' + h + '" class="v63-chart-svg" role="img" aria-label="แผนภูมิข้อมูลจากโจทย์">' + rows + '</svg></div>';
    }
    // Case B: Poster / Notice / Ad / Schedule styled visual card
    if (/\b(NOTICE|ANNOUNCEMENT|POSTER|ADVERTISEMENT|MEMO|SCHEDULE|TIMETABLE|WARNING|EVENT|DISCOUNT|OPENING HOURS|FOR SALE|WANTED)\b/i.test(t)) {
      var lines = t.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
      var head = lines[0] && lines[0].length < 80 ? lines[0] : 'NOTICE / VISUAL STIMULUS';
      var kv = [];
      for (var i = 1; i < lines.length && kv.length < 5; i++) {
        var idx = lines[i].indexOf(':');
        if (idx > 1 && idx < 28) kv.push([lines[i].slice(0, idx), lines[i].slice(idx + 1).trim()]);
      }
      if (kv.length >= 2) {
        return '<div class="v63-vis-card v63-poster"><div class="v63-poster-hd">📌 ' + esc(head) + '</div>' +
          kv.map(function (p) { return '<div class="v63-poster-row"><b>' + esc(p[0]) + ':</b> <span>' + esc(p[1]) + '</span></div>'; }).join('') +
        '</div>';
      }
    }
    return '';
  }

  /* =========================================================================
     #29 TGAT1 66-68 TREND FREQUENCY TAGS
     ========================================================================= */
  function trendTagFor(q) {
    if (!q) return '';
    var cat = String(q.category || '').toLowerCase();
    var txt = String((q.topic || '') + ' ' + (q.prompt || '')).toLowerCase();
    if (/main idea|purpose|title|tone|infer|imply/.test(txt)) return '🔥 ออกทุกปี 66–68 · จับใจความ/อนุมาน';
    if (/transition|connect|despite|although|however|clause/.test(txt)) return '🔥 ออกบ่อยมาก 66–68 · คำเชื่อม/Clause';
    if (/tense|passive|if-clause|participle|agreement|verb/.test(txt)) return '⚡ จุดหลอกยอดฮิต 66–68 · โครงสร้างกริยา';
    if (cat === 'qr') return '📌 คะแนนช่วย · ตอบโต้สั้น (Speaking)';
    if (cat === 'short' || cat === 'long') return '🔥 ออกทุกปี 66–68 · สำนวนบทสนทนา';
    if (cat === 'tc') return '⚡ จุดชี้ชะตา 66–68 · Text Completion';
    if (cat === 'rc') return '🔥 ออกทุกปี 66–68 · Reading';
    return '';
  }

  /* =========================================================================
     #22 MOCK PAUSE · #23 PER-Q TIMER · #24 CONFIDENCE · #25 BOOKMARKS · #31 OMR
     ========================================================================= */
  var qTiming = { runId: '', activeId: '', startedAt: 0, map: {} };
  var confidenceMap = {}; /* qId -> 'sure' | 'guess' */
  var pauseState = null;

  function currentVaultRun() {
    try { return W.__VLT_RUN__ || (typeof VLT_RUN !== 'undefined' ? VLT_RUN : null); } catch (_) { return null; }
  }
  function currentVaultQ() {
    var r = currentVaultRun();
    if (!r || !Array.isArray(r.qs)) return null;
    var i = Number.isInteger(r.index) ? r.index : (r.idx || 0);
    return r.qs[i] || null;
  }

  function flushQTime() {
    if (!qTiming.activeId || !qTiming.startedAt) return;
    var sec = Math.max(1, Math.round((Date.now() - qTiming.startedAt) / 1000));
    qTiming.map[qTiming.activeId] = (qTiming.map[qTiming.activeId] || 0) + sec;
    qTiming.startedAt = Date.now();
  }

  function trackVaultProgress() {
    var r = currentVaultRun();
    var q = currentVaultQ();
    if (!r || !q) return;
    var rid = String(r.startedAt || r.mode || 'run');
    if (qTiming.runId !== rid) {
      qTiming = { runId: rid, activeId: '', startedAt: 0, map: {} };
      confidenceMap = {};
    }
    if (qTiming.activeId !== q.id) {
      flushQTime();
      qTiming.activeId = q.id;
      qTiming.startedAt = Date.now();
    }
    // Check if run just finished -> log history + lucky guesses
    if (r.finished && !r.__v63Logged) {
      r.__v63Logged = true;
      flushQTime();
      var total = r.qs.length || 1, ok = 0, lucky = 0;
      var ans = r.ans || r.answers || {};
      r.qs.forEach(function (item, idx) {
        var picked = ans[idx] !== undefined ? ans[idx] : ans[item.id];
        if (picked === item.answer) {
          ok++;
          if (confidenceMap[item.id] === 'guess') lucky++;
        }
      });
      var pct = Math.round((ok / total) * 100);
      recordScoreHistory(pct, r.mode || 'practice', lucky);
    }
  }

  function recordScoreHistory(pct, mode, lucky) {
    var hist = readJson(HIST_KEY, []);
    hist.push({ ts: Date.now(), pct: Math.max(0, Math.min(100, Number(pct) || 0)), mode: mode || 'practice', lucky: lucky | 0 });
    if (hist.length > 60) hist = hist.slice(-60);
    writeJson(HIST_KEY, hist);
    if (lucky > 0) {
      var lk = readJson(LUCKY_KEY, { total: 0, items: [] });
      lk.total = (lk.total || 0) + lucky;
      writeJson(LUCKY_KEY, lk);
    }
  }

  function toggleMockPause() {
    var r = currentVaultRun();
    if (!r || r.finished) { toast('ใช้ได้ระหว่างทำข้อสอบจับเวลาเท่านั้น'); return; }
    if (pauseState) {
      var pausedMs = Date.now() - pauseState.at;
      if (typeof r.deadline === 'number') r.deadline += pausedMs;
      if (typeof r.endsAt === 'number') r.endsAt += pausedMs;
      pauseState = null;
      var cur = D.getElementById('v63PauseCurtain');
      if (cur) cur.remove();
      qTiming.startedAt = Date.now();
      toast('กลับมาจับเวลาต่อแล้ว ▶');
      return;
    }
    flushQTime();
    pauseState = { at: Date.now() };
    var ov = D.createElement('div');
    ov.id = 'v63PauseCurtain';
    ov.className = 'v63-pause-curtain';
    ov.innerHTML = '<div class="st-card v63-pause-box">' +
      '<div class="hc-kicker">MOCK EXAM PAUSED</div>' +
      '<h2>⏸ พักเวลาชั่วคราว</h2>' +
      '<p class="st-subtitle">ซ่อนหน้าข้อสอบไว้ชั่วคราวเพื่อให้การจำลองเวลาตรงจริงที่สุด</p>' +
      '<button type="button" class="st-btn u-mt-12" data-v63-pause="1">▶ ทำข้อสอบต่อ</button>' +
    '</div>';
    D.body.appendChild(ov);
  }

  /* Bookmarks (#25) */
  var BM_FOLDERS = ['ออกชัวร์', 'หลอกโหด', 'ทวนก่อนสอบ'];
  function getBookmarks() { return readJson(QMARKS_KEY, []); }
  function saveBookmark(q, folder) {
    if (!q || !q.id) return false;
    var list = getBookmarks().filter(function (x) { return x.id !== q.id; });
    list.unshift({
      id: q.id, folder: folder || BM_FOLDERS[0], ts: Date.now(),
      category: q.category || '', prompt: String(q.prompt || '').slice(0, 260),
      context: String(q.context || '').slice(0, 600),
      options: Array.isArray(q.options) ? q.options : [],
      answer: q.answer, explanation: String(q.explanation || '').slice(0, 420)
    });
    if (list.length > 120) list = list.slice(0, 120);
    return writeJson(QMARKS_KEY, list);
  }
  function removeBookmark(id) {
    writeJson(QMARKS_KEY, getBookmarks().filter(function (x) { return x.id !== id; }));
  }

  function openBookmarks(filterFolder) {
    var app = D.getElementById('app');
    if (!app) return;
    var all = getBookmarks();
    var list = filterFolder ? all.filter(function (b) { return b.folder === filterFolder; }) : all;
    app.innerHTML =
      '<div class="st-section-head u-mt-0">' +
        '<div><div class="hc-kicker">PERMANENT QUESTION BOOKMARKS</div>' +
        '<h1 class="st-title">🔖 คลังข้อสอบที่บุ๊กมาร์ก (' + all.length + ' ข้อ)</h1></div>' +
        '<div class="st-inline"><button type="button" class="st-btn small" data-v63-print-sheet="1">🖨️ พิมพ์เป็นชีท A4</button>' +
        '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="exam">← ศูนย์สอบ</button></div>' +
      '</div>' +
      '<div class="st-inline u-mt-10">' +
        '<button type="button" class="v60-mini-pill' + (!filterFolder ? ' is-active' : '') + '" data-v63-bm-filter="">ทั้งหมด (' + all.length + ')</button>' +
        BM_FOLDERS.map(function (f) {
          var n = all.filter(function (x) { return x.folder === f; }).length;
          return '<button type="button" class="v60-mini-pill' + (filterFolder === f ? ' is-active' : '') + '" data-v63-bm-filter="' + esc(f) + '">' + esc(f) + ' (' + n + ')</button>';
        }).join('') +
      '</div>' +
      (list.length ? '<div class="st-grid u-mt-12">' + list.map(function (b) {
        var ansTxt = (b.options && b.options[b.answer]) ? b.options[b.answer] : '';
        return '<div class="st-card"><div class="v60-sec-top"><span class="hc-tag">' + esc(b.folder) + '</span>' +
          '<button type="button" class="v60-mini-pill" data-v63-bm-del="' + esc(b.id) + '">ลบ ✕</button></div>' +
          (b.context ? '<p class="v60-pair-tip" lang="en">' + esc(b.context.slice(0, 260)) + (b.context.length > 260 ? '…' : '') + '</p>' : '') +
          '<p class="u-mt-6"><b>' + esc(b.prompt) + '</b></p>' +
          '<details class="v60-full-ctx"><summary>ดูเฉลยและเหตุผล</summary><div class="v60-full-body"><b>คำตอบ:</b> ' + esc(ansTxt) + '<br>' + esc(b.explanation) + '</div></details>' +
        '</div>';
      }).join('') + '</div>' : '<div class="st-card u-mt-12"><p class="st-subtitle">ยังไม่มีข้อที่บุ๊กมาร์กไว้ — กดปุ่ม 🔖 ระหว่างทำข้อสอบเพื่อเก็บเข้าโฟลเดอร์ได้เลย</p></div>');
  }

  /* OMR Bubble Sheet (#31) */
  function toggleOmrSheet() {
    var ex = D.getElementById('v63OmrSheet');
    if (ex) { ex.remove(); return; }
    var r = currentVaultRun();
    if (!r || !Array.isArray(r.qs)) { toast('เปิดใช้ได้ระหว่างทำข้อสอบ'); return; }
    var ans = r.ans || r.answers || {};
    var box = D.createElement('aside');
    box.id = 'v63OmrSheet';
    box.className = 'v63-omr-sheet st-card';
    var rows = r.qs.map(function (q, idx) {
      var picked = ans[idx] !== undefined ? ans[idx] : ans[q.id];
      return '<div class="v63-omr-row' + (idx === r.idx ? ' is-cur' : '') + '"><span>' + (idx + 1) + '</span>' +
        ['A', 'B', 'C', 'D'].map(function (L, oi) {
          return '<button type="button" class="v63-omr-b' + (picked === oi ? ' is-fill' : '') + '" data-v63-omr-q="' + idx + '" data-v63-omr-o="' + oi + '">' + L + '</button>';
        }).join('') + '</div>';
    }).join('');
    box.innerHTML = '<div class="v60-sec-top"><b>⚫ กระดาษคำตอบฝนวงกลม (OMR)</b><button type="button" class="v60-mini-pill" data-v63-omr="1">ปิด ✕</button></div>' +
      '<div class="v63-omr-grid u-mt-8">' + rows + '</div>';
    D.body.appendChild(box);
  }

  /* =========================================================================
     #26 PARAGRAPH / SENTENCE ORGANIZATION LAB (10 TGAT1 Coherence Puzzles)
     ========================================================================= */
  var PARA_SETS = [
    { title: 'การทำงานแบบ Hybrid Work', sents: [
      'First, many technology companies began offering flexible remote schedules after 2021.',
      'However, managers soon noticed that purely remote teams struggled with spontaneous brainstorming.',
      'As a result, most organizations adopted a hybrid model combining home and office days.',
      'Ultimately, this balanced approach boosted both employee satisfaction and collaboration.'
    ], why: 'ดูคำเชื่อมลำดับเวลาและเหตุผล: First → However (แย้งปัญหา) → As a result (ผลลัพธ์) → Ultimately (สรุป)' },
    { title: 'ไมโครพลาสติกในมหาสมุทร', sents: [
      'Every year, millions of tons of plastic waste enter the world’s oceans.',
      'Over time, sunlight and waves break these large items down into tiny microplastics.',
      'Marine animals then mistake these particles for food and consume them.',
      'Consequently, microplastics eventually make their way up the human food chain.'
    ], why: 'สังเกตคำอ้างอิง (these large items → tiny microplastics → these particles) และคำสรุป Consequently' },
    { title: 'การนอนหลับกับความจำ', sents: [
      'Many students stay awake all night cramming before an important exam.',
      'Yet neuroscience research shows that sleep deprivation severely weakens memory consolidation.',
      'During deep sleep, the brain organizes newly learned facts into long-term storage.',
      'Therefore, getting seven hours of rest is far more effective than last-minute cramming.'
    ], why: 'เปิดด้วยพฤติกรรมทั่วไป → Yet (แย้งด้วยงานวิจัย) → อธิบายกลไก During deep sleep → สรุปด้วย Therefore' },
    { title: 'รถไฟฟ้ากับมลพิษเมือง', sents: [
      'Urban air pollution has become a major health concern in Southeast Asian capitals.',
      'To tackle this issue, several governments now subsidize electric public buses.',
      'Unlike diesel vehicles, these electric fleets produce zero tailpipe emissions.',
      'In addition, their quiet motors significantly reduce noise levels along busy roads.'
    ], why: 'ปัญหา (Urban air pollution) → ทางแก้ (To tackle this issue) → จุดเด่นแรก (Unlike diesel...) → เสริมข้อดีที่สอง (In addition)' },
    { title: 'ทักษะการสื่อสารข้ามวัฒนธรรม', sents: [
      'In global workplaces, polite expressions vary greatly from one culture to another.',
      'For instance, direct disagreement may be appreciated in Germany but seen as rude in Japan.',
      'Without cultural awareness, even fluent English speakers can unintentionally cause offense.',
      'For this reason, international firms now include cross-cultural training for all staff.'
    ], why: 'ประโยคหลัก (vary greatly) → ยกตัวอย่าง (For instance) → ผลเสียถ้าขาด (Without...) → สรุปทางแก้ (For this reason)' },
    { title: 'เกษตรแนวตั้งในเมือง (Vertical Farming)', sents: [
      'Traditional agriculture requires vast areas of farmland and large amounts of freshwater.',
      'Vertical farming offers an innovative alternative by growing crops in stacked indoor layers.',
      'Because these facilities control light and humidity precisely, harvests happen year-round.',
      'Furthermore, placing farms inside cities cuts transportation emissions dramatically.'
    ], why: 'ข้อจำกัดวิธีเดิม → แนะนำทางเลือก (Vertical farming) → อธิบายจุดเด่นแรก (Because these facilities...) → เพิ่มข้อดี (Furthermore)' },
    { title: 'การอ่านจับใจความแบบ Skimming', sents: [
      'Under tight exam time limits, reading every single word of a passage is rarely practical.',
      'Instead, skilled readers first skim the title and topic sentences to grasp the main idea.',
      'Once they understand the overall structure, they scan quickly for specific dates or names.',
      'This two-step strategy saves valuable minutes without sacrificing comprehension.'
    ], why: 'ปัญหาเวลาจำกัด → Instead (ขั้นที่ 1 skim) → Once they understand... (ขั้นที่ 2 scan) → สรุป (This two-step strategy)' },
    { title: 'ปัญญาประดิษฐ์ในวงการแพทย์', sents: [
      'Radiologists must inspect hundreds of medical scans every week, which can lead to fatigue.',
      'Modern AI tools can now highlight suspicious shadows on X-rays within seconds.',
      'Nevertheless, doctors remain responsible for confirming diagnoses and advising patients.',
      'Thus, AI serves best as a supportive assistant rather than a replacement for physicians.'
    ], why: 'ปัญหาหมอเหนื่อยล้า → AI ช่วยชี้จุด → Nevertheless (ข้อจำกัด/บทบาทหมอ) → สรุปด้วย Thus' }
  ];

  var PARA_RUN = null;
  function startParaLab() {
    PARA_RUN = { i: 0, score: 0, order: shuf([0, 1, 2, 3]), sel: -1, checked: false };
    renderParaLab();
  }
  function renderParaLab() {
    var app = D.getElementById('app');
    if (!app || !PARA_RUN) return;
    if (PARA_RUN.i >= PARA_SETS.length) {
      app.innerHTML = '<div class="st-card tg-sum"><div class="hc-kicker">PARAGRAPH ORGANIZATION</div><h1 class="st-title">จบด่านเรียงย่อหน้า!</h1>' +
        '<p class="tg-sum-score">' + PARA_RUN.score + '<span>/' + PARA_SETS.length + '</span></p>' +
        '<div class="st-inline u-mt-12"><button type="button" class="st-btn" data-v63-para="start">ฝึกใหม่อีกรอบ</button>' +
        '<button type="button" class="st-btn ghost" data-act="nav" data-arg="reading">← Reading</button></div></div>';
      return;
    }
    var item = PARA_SETS[PARA_RUN.i];
    var okAll = PARA_RUN.checked && PARA_RUN.order.every(function (v, idx) { return v === idx; });
    app.innerHTML =
      '<div class="st-section-head u-mt-0"><div><div class="hc-kicker">PARAGRAPH ORGANIZATION · ข้อ ' + (PARA_RUN.i + 1) + '/' + PARA_SETS.length + '</div>' +
      '<h1 class="st-title">🧩 เรียงประโยคให้เป็นย่อหน้าที่สมบูรณ์: ' + esc(item.title) + '</h1>' +
      '<p class="st-subtitle">แตะ 2 ประโยคเพื่อสลับตำแหน่ง หรือกด ▲ / ▼ แล้วกดตรวจคำตอบ</p></div>' +
      '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="reading">← Reading</button></div>' +
      '<div class="st-grid u-mt-12">' +
      PARA_RUN.order.map(function (origIdx, pos) {
        var st = PARA_RUN.checked ? (origIdx === pos ? ' is-ok' : ' is-bad') : (PARA_RUN.sel === pos ? ' is-sel' : '');
        return '<div class="v63-para-item' + st + '" data-v63-para-tap="' + pos + '">' +
          '<span class="v63-para-num">' + (pos + 1) + '</span>' +
          '<span class="v63-para-txt" lang="en">' + esc(item.sents[origIdx]) + '</span>' +
          (!PARA_RUN.checked ? '<span class="v63-para-mv"><button type="button" class="v60-mini-pill" data-v63-para-up="' + pos + '">▲</button><button type="button" class="v60-mini-pill" data-v63-para-dn="' + pos + '">▼</button></span>' : '') +
        '</div>';
      }).join('') +
      '</div>' +
      (PARA_RUN.checked ? '<div class="v60-explain u-mt-12"><div class="' + (okAll ? 'v60-exp-right' : 'v60-exp-picked') + '">' +
        '<div class="v60-exp-tag ' + (okAll ? 'is-ok' : 'is-bad') + '">' + (okAll ? '✓ เรียงถูกต้องสมบูรณ์!' : 'ยังไม่ตรงลำดับ — ดูเฉลยจุดเชื่อมด้านล่าง') + '</div>' +
        '<p class="v60-exp-p">' + esc(item.why) + '</p>' +
        (!okAll ? '<ol class="u-mt-8">' + item.sents.map(function (s) { return '<li lang="en">' + esc(s) + '</li>'; }).join('') + '</ol>' : '') +
      '</div></div>' : '') +
      '<div class="st-inline u-mt-14">' +
        (!PARA_RUN.checked
          ? '<button type="button" class="st-btn" data-v63-para="check">ตรวจลำดับ</button>'
          : '<button type="button" class="st-btn" data-v63-para="next">ข้อถัดไป →</button>') +
      '</div>';
  }

  /* =========================================================================
     #27 ADAPTIVE DIFFICULTY TRAINER (1 -> 2 -> 3 Dynamic Leveling)
     ========================================================================= */
  function loadVaultQuestions() {
    try {
      var raw = W.__TGAT1_DATA && W.__TGAT1_DATA.vault;
      if (!raw || !raw[0] || !raw[1]) return [];
      var pool = raw[0], F = ['id', 'set', 'category', 'kind', 'section', 'prompt', 'context', 'options', 'answer', 'explanation', 'hint', 'topic', 'difficulty'];
      return raw[1].map(function (row) {
        var q = {};
        for (var i = 0; i < F.length; i++) {
          var v = row[i];
          q[F[i]] = Array.isArray(v) ? v.map(function (x) { return pool[x]; }) : (typeof v === 'number' && (F[i] === 'set' || F[i] === 'answer' || F[i] === 'difficulty') ? v : pool[v]);
        }
        return q;
      });
    } catch (_) { return []; }
  }

  var ADAPT = null;
  function startAdaptive() {
    var qs = loadVaultQuestions();
    if (!qs.length) { toast('กำลังโหลดคลังข้อสอบ ลองเปิดหน้าข้อสอบก่อน 1 ครั้ง'); return; }
    var buckets = { 1: shuf(qs.filter(function (q) { return (q.difficulty || 2) <= 1; })), 2: shuf(qs.filter(function (q) { return (q.difficulty || 2) === 2; })), 3: shuf(qs.filter(function (q) { return (q.difficulty || 2) >= 3; })) };
    ADAPT = { buckets: buckets, lvl: 2, okStreak: 0, badStreak: 0, count: 0, max: 12, score: 0, cur: null, picked: -1 };
    pickNextAdapt();
    renderAdaptive();
  }
  function pickNextAdapt() {
    if (!ADAPT) return;
    var b = ADAPT.buckets[ADAPT.lvl];
    if (!b || !b.length) b = ADAPT.buckets[2].length ? ADAPT.buckets[2] : (ADAPT.buckets[1].length ? ADAPT.buckets[1] : ADAPT.buckets[3]);
    ADAPT.cur = b && b.length ? b.pop() : null;
    ADAPT.picked = -1;
  }
  function renderAdaptive() {
    var app = D.getElementById('app');
    if (!app || !ADAPT) return;
    if (ADAPT.count >= ADAPT.max || !ADAPT.cur) {
      var pct = Math.round((ADAPT.score / Math.max(1, ADAPT.count)) * 100);
      recordScoreHistory(pct, 'adaptive', 0);
      app.innerHTML = '<div class="st-card tg-sum"><div class="hc-kicker">ADAPTIVE DIFFICULTY</div><h1 class="st-title">จบด่านปรับระดับอัตโนมัติ!</h1>' +
        '<p class="tg-sum-score">' + ADAPT.score + '<span>/' + ADAPT.count + '</span></p>' +
        '<p class="st-subtitle">ระดับสูงสุดที่ไปถึง: <b>ระดับ ' + ADAPT.lvl + '/3</b></p>' +
        '<div class="st-inline u-mt-12"><button type="button" class="st-btn" data-v63-adapt="start">เล่นชุดใหม่</button>' +
        '<button type="button" class="st-btn ghost" data-act="nav" data-arg="exam">← ศูนย์สอบ</button></div></div>';
      return;
    }
    var q = ADAPT.cur;
    var stars = ADAPT.lvl === 3 ? '⭐⭐⭐ ยาก' : (ADAPT.lvl === 2 ? '⭐⭐ กลาง' : '⭐ พื้นฐาน');
    var expHtml = (ADAPT.picked >= 0 && W.TGAT1V60 && W.TGAT1V60.explainQuestion) ? W.TGAT1V60.explainQuestion(q, ADAPT.picked) : '';
    var v60 = W.TGAT1V60 || null;
    var adaptCtxHtml = '';
    if (q.context) {
      var tBlk = (v60 && typeof v60.extractTargetBlank === 'function') ? v60.extractTargetBlank(q.prompt || '') : null;
      var isDlg = q.category === 'short' || q.category === 'long' || /(?:^|\n)[A-Za-z][A-Za-z0-9 .'\-]{0,18}:\s/.test(String(q.context));
      var inner = (isDlg && v60 && typeof v60.formatDialogue === 'function')
        ? v60.formatDialogue(q.context, tBlk)
        : (v60 && typeof v60.formatPassage === 'function' ? v60.formatPassage(q.context, tBlk) : esc(q.context).replace(/\n/g, '<br>'));
      adaptCtxHtml = '<div class="vault-context" lang="en">' + inner + '</div>';
    }
    app.innerHTML =
      '<div class="st-section-head u-mt-0"><div><div class="hc-kicker">ADAPTIVE MODE · ข้อ ' + (ADAPT.count + 1) + '/' + ADAPT.max + ' · ระดับ ' + stars + '</div>' +
      '<h1 class="st-title">🎯 ฝึกปรับความยากอัตโนมัติ</h1></div>' +
      '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="exam">← ศูนย์สอบ</button></div>' +
      '<div class="st-card u-mt-12">' +
        adaptCtxHtml +
        '<p class="vault-prompt u-mt-10"><b>' + esc(q.prompt) + '</b></p>' +
        '<div class="hc-g5-opts u-mt-10">' + (q.options || []).map(function (opt, oi) {
          var cls = 'hc-opt';
          if (ADAPT.picked >= 0) { if (oi === q.answer) cls += ' is-ok'; else if (oi === ADAPT.picked) cls += ' is-bad'; }
          return '<button type="button" class="' + cls + '" data-v63-adapt-ans="' + oi + '"' + (ADAPT.picked >= 0 ? ' disabled' : '') + '>' + esc(opt) + '</button>';
        }).join('') + '</div>' +
        expHtml +
        (ADAPT.picked >= 0 ? '<div class="u-mt-12"><button type="button" class="st-btn" data-v63-adapt="next">ข้อถัดไป →</button></div>' : '') +
      '</div>';
  }

  /* =========================================================================
     #28 AI FRESH QUESTION PACK GENERATOR & PERMANENT BANK
     ========================================================================= */
  function getAiPacks() { return readJson(AI_PACKS_KEY, []); }
  var AI_QUIZ = null;
  function openAiGenerator() {
    var app = D.getElementById('app');
    if (!app) return;
    var packs = getAiPacks();
    app.innerHTML =
      '<div class="st-section-head u-mt-0"><div><div class="hc-kicker">AI FRESH QUESTION PACKS</div>' +
      '<h1 class="st-title">✨ สร้างชุดข้อสอบใหม่ด้วย AI &amp; เซฟลงคลังถาวร</h1>' +
      '<p class="st-subtitle">แก้ปัญหาจำข้อสอบเดิมได้ — สร้างข้อสอบแนว TGAT1 ใหม่เอี่ยม 5 ข้อ/ชุด เก็บไว้ทำซ้ำได้ตลอด</p></div>' +
      '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="exam">← ศูนย์สอบ</button></div>' +
      '<div class="st-card u-mt-12">' +
        '<div class="st-inline">' +
          '<select id="v63AiCat" class="st-select"><option value="Speaking Conversation">Speaking (บทสนทนา &amp; สำนวน)</option><option value="Text Completion Grammar">Text Completion (แกรมม่า &amp; คำเชื่อม)</option><option value="Reading Comprehension">Reading (จับใจความสั้น)</option></select>' +
          '<button type="button" class="st-btn" id="v63AiGenBtn" data-v63-aigen="run">✨ สร้างชุดใหม่ 5 ข้อ</button>' +
        '</div><div id="v63AiGenStat" class="v60-pair-tip u-mt-8"></div>' +
      '</div>' +
      '<div class="st-grid u-mt-12">' + (packs.length ? packs.map(function (p, idx) {
        return '<div class="st-card v60-sec-top"><div><b>' + esc(p.title) + '</b><div class="v60-pair-tip">' + p.qs.length + ' ข้อ · สร้างเมื่อ ' + new Date(p.ts).toLocaleDateString('th-TH') + '</div></div>' +
          '<div class="st-inline"><button type="button" class="st-btn small" data-v63-aipack-play="' + idx + '">ทำชุดนี้ ▶</button>' +
          '<button type="button" class="v60-mini-pill" data-v63-aipack-del="' + idx + '">ลบ</button></div></div>';
      }).join('') : '<div class="st-card"><p class="st-subtitle">ยังไม่มีชุดที่สร้างไว้ กดปุ่ม ✨ ด้านบนเพื่อสร้างชุดแรกได้เลย</p></div>') + '</div>';
  }
  function runAiPackGen() {
    if (!W.TGAT1AskAI) return;
    var catEl = D.getElementById('v63AiCat');
    var stEl = D.getElementById('v63AiGenStat');
    var cat = catEl ? catEl.value : 'Text Completion Grammar';
    if (stEl) stEl.textContent = 'กำลังให้ AI ออกข้อสอบใหม่ 5 ข้อ…';
    var prompt = 'สร้างข้อสอบ TGAT1 ภาษาอังกฤษใหม่ 5 ข้อ หมวด ' + cat + ' ตอบเป็น JSON Array เท่านั้น ไม่มีข้อความอื่น รูปแบบ: [{"context":"...","prompt":"...","options":["A","B","C","D"],"answer":0,"explanation":"อธิบายภาษาไทยสั้นชัด"}]';
    W.TGAT1AskAI.ask(prompt, null, null, true).then(function (res) {
      if (!res || !res.ok) {
        if (stEl) stEl.textContent = (res && res.needKey) ? 'กรุณาใส่คีย์ Gemini ฟรีในหน้าตั้งค่าก่อน' : ((res && res.error) || 'สร้างไม่สำเร็จ ลองใหม่');
        return;
      }
      var m = String(res.text || '').match(/\[[\s\S]*\]/);
      if (!m) { if (stEl) stEl.textContent = 'รูปแบบ JSON ไม่สมบูรณ์ กดลองใหม่อีกครั้ง'; return; }
      try {
        var parsed = JSON.parse(m[0]).filter(function (q) { return q && q.prompt && Array.isArray(q.options) && q.options.length === 4 && typeof q.answer === 'number'; });
        if (!parsed.length) throw new Error('empty');
        var packs = getAiPacks();
        packs.unshift({ title: cat + ' #' + (packs.length + 1), ts: Date.now(), qs: parsed });
        writeJson(AI_PACKS_KEY, packs.slice(0, 20));
        toast('สร้างและเซฟข้อสอบใหม่ ' + parsed.length + ' ข้อแล้ว ✓');
        openAiGenerator();
      } catch (_) {
        if (stEl) stEl.textContent = 'อ่านข้อสอบไม่สำเร็จ ลองกดสร้างใหม่อีกครั้ง';
      }
    });
  }
  function playAiPack(idx) {
    var packs = getAiPacks();
    var p = packs[idx];
    if (!p || !p.qs.length) return;
    AI_QUIZ = { title: p.title, qs: p.qs, i: 0, score: 0, picked: -1 };
    renderAiQuiz();
  }
  function renderAiQuiz() {
    var app = D.getElementById('app');
    if (!app || !AI_QUIZ) return;
    if (AI_QUIZ.i >= AI_QUIZ.qs.length) {
      app.innerHTML = '<div class="st-card tg-sum"><div class="hc-kicker">' + esc(AI_QUIZ.title) + '</div><h1 class="st-title">จบชุดข้อสอบ AI!</h1>' +
        '<p class="tg-sum-score">' + AI_QUIZ.score + '<span>/' + AI_QUIZ.qs.length + '</span></p>' +
        '<button type="button" class="st-btn u-mt-12" data-v63-aigen="open">← กลับคลังข้อสอบ AI</button></div>';
      return;
    }
    var q = AI_QUIZ.qs[AI_QUIZ.i];
    var v60a = W.TGAT1V60 || null;
    var aiCtxHtml = '';
    if (q.context) {
      var isDlgA = /(?:^|\n)[A-Za-z][A-Za-z0-9 .'\-]{0,18}:\s/.test(String(q.context));
      var innerA = (isDlgA && v60a && typeof v60a.formatDialogue === 'function')
        ? v60a.formatDialogue(q.context, null)
        : (v60a && typeof v60a.formatPassage === 'function' ? v60a.formatPassage(q.context, null) : esc(q.context).replace(/\n/g, '<br>'));
      aiCtxHtml = '<div class="vault-context" lang="en">' + innerA + '</div>';
    }
    app.innerHTML = '<div class="st-section-head u-mt-0"><div><div class="hc-kicker">' + esc(AI_QUIZ.title) + ' · ข้อ ' + (AI_QUIZ.i + 1) + '/' + AI_QUIZ.qs.length + '</div>' +
      '<h1 class="st-title">✨ ฝึกชุดข้อสอบสร้างใหม่</h1></div><button type="button" class="st-btn ghost small" data-v63-aigen="open">← คลัง AI</button></div>' +
      '<div class="st-card u-mt-12">' + aiCtxHtml +
      '<p class="vault-prompt u-mt-8"><b>' + esc(q.prompt) + '</b></p><div class="hc-g5-opts u-mt-10">' +
      q.options.map(function (o, oi) {
        var cls = 'hc-opt' + (AI_QUIZ.picked >= 0 ? (oi === q.answer ? ' is-ok' : (oi === AI_QUIZ.picked ? ' is-bad' : '')) : '');
        return '<button type="button" class="' + cls + '" data-v63-aiq-ans="' + oi + '"' + (AI_QUIZ.picked >= 0 ? ' disabled' : '') + '>' + esc(o) + '</button>';
      }).join('') + '</div>' +
      (AI_QUIZ.picked >= 0 ? '<div class="v60-explain u-mt-10"><div class="v60-exp-right"><div class="v60-exp-tag is-ok">เฉลยและคำอธิบาย</div><p class="v60-exp-p">' + esc(q.explanation || '') + '</p></div></div><button type="button" class="st-btn u-mt-12" data-v63-aiq="next">ข้อถัดไป →</button>' : '') +
      '</div>';
  }

  /* =========================================================================
     #34 SPEECH SHADOWING RECORDER (MediaRecorder Original vs Your Voice)
     ========================================================================= */
  var shadRec = null, shadChunks = [], shadUrl = '';
  function openShadowingRecorder() {
    var app = D.getElementById('app');
    if (!app) return;
    var samples = [
      'Could I take a rain check on dinner tonight? I have an early exam tomorrow.',
      'Despite the heavy traffic, we managed to arrive at the station on time.',
      'I’m afraid I can’t make it this weekend, but let’s catch up next week.',
      'The new policy aims to reduce plastic waste by fifty percent within two years.'
    ];
    app.innerHTML =
      '<div class="st-section-head u-mt-0"><div><div class="hc-kicker">SPEECH SHADOWING RECORDER</div>' +
      '<h1 class="st-title">🎤 อัดเสียงตัวเองฝึกออกเสียงเทียบ</h1>' +
      '<p class="st-subtitle">ฟังประโยคต้นแบบ → กดอัดเสียงพูดตาม → ฟังเทียบจังหวะและการเน้นเสียงได้เลย</p></div>' +
      '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="vocab">← คลังศัพท์</button></div>' +
      '<div class="st-card u-mt-12">' +
        '<select id="v63ShadSel" class="st-select">' + samples.map(function (s, i) { return '<option value="' + i + '">' + esc(s) + '</option>'; }).join('') + '</select>' +
        '<div class="st-inline u-mt-12">' +
          '<button type="button" class="st-btn secondary small" data-v63-shad="play">🔊 ฟังต้นแบบ</button>' +
          '<button type="button" class="st-btn small" id="v63ShadRecBtn" data-v63-shad="rec">🎙️ เริ่มอัดเสียง</button>' +
          '<button type="button" class="st-btn ghost small" data-v63-shad="mine">▶ ฟังเสียงที่อัด</button>' +
        '</div><audio id="v63ShadAudio" class="u-mt-12" controls hidden></audio>' +
        '<p id="v63ShadStat" class="v60-pair-tip u-mt-8">ข้อมูลเสียงอยู่เฉพาะในเครื่องของคุณ ไม่มีการอัปโหลดออกภายนอก</p>' +
      '</div>';
  }
  function toggleShadowRec() {
    var st = D.getElementById('v63ShadStat');
    var btn = D.getElementById('v63ShadRecBtn');
    if (shadRec && shadRec.state === 'recording') {
      shadRec.stop();
      if (btn) btn.textContent = '🎙️ เริ่มอัดเสียง';
      return;
    }
    if (!W.navigator || !W.navigator.mediaDevices || !W.navigator.mediaDevices.getUserMedia || typeof W.MediaRecorder !== 'function') {
      if (st) st.textContent = 'เบราว์เซอร์นี้ยังไม่รองรับการอัดเสียง (แนะนำ Chrome บน Android)';
      return;
    }
    W.navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      shadChunks = [];
      shadRec = new W.MediaRecorder(stream);
      shadRec.ondataavailable = function (ev) { if (ev.data && ev.data.size) shadChunks.push(ev.data); };
      shadRec.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        var blob = new Blob(shadChunks, { type: 'audio/webm' });
        if (shadUrl) { try { URL.revokeObjectURL(shadUrl); } catch (_) {} }
        shadUrl = URL.createObjectURL(blob);
        var au = D.getElementById('v63ShadAudio');
        if (au) { au.src = shadUrl; au.hidden = false; }
        if (st) st.textContent = 'อัดเสร็จแล้ว ✓ กดปุ่ม ▶ ฟังเสียงที่อัดเพื่อเทียบกับต้นแบบได้เลย';
      };
      shadRec.start();
      if (btn) btn.textContent = '⏹ หยุดอัด';
      if (st) st.textContent = 'กำลังอัดเสียง… พูดตามประโยคด้านบนได้เลย';
    }).catch(function () {
      if (st) st.textContent = 'ยังไม่ได้อนุญาตไมโครโฟน กรุณากดอนุญาตในเบราว์เซอร์';
    });
  }

  /* =========================================================================
     #35 POMODORO 25/5 STUDY TIMER
     ========================================================================= */
  var pomo = { running: false, mode: 'study', left: 25 * 60, timer: 0 };
  function fmtMmSs(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  function updatePomoBtn() {
    var b = D.getElementById('v63PomoBtn');
    if (!b) return;
    b.textContent = pomo.running
      ? ((pomo.mode === 'study' ? '🍅 อ่าน ' : '☕ พัก ') + fmtMmSs(pomo.left))
      : '🍅 Pomodoro 25/5';
    b.classList.toggle('is-active', pomo.running);
  }
  function togglePomodoro() {
    if (pomo.running) {
      clearInterval(pomo.timer);
      pomo.running = false;
      updatePomoBtn();
      return;
    }
    pomo.running = true;
    pomo.timer = setInterval(function () {
      pomo.left--;
      if (pomo.left <= 0) {
        pomo.mode = pomo.mode === 'study' ? 'break' : 'study';
        pomo.left = (pomo.mode === 'study' ? 25 : 5) * 60;
        try { if (W.TGAT1Sound) W.TGAT1Sound.play('done'); } catch (_) {}
        toast(pomo.mode === 'break' ? '🍅 ครบ 25 นาทีแล้ว! พักสายตา 5 นาที' : '⏰ หมดเวลาพัก เริ่มอ่านรอบใหม่ 25 นาที');
      }
      updatePomoBtn();
    }, 1000);
    updatePomoBtn();
  }

  /* =========================================================================
     #36 CUSTOM VOCAB DECK IMPORTER (CSV / Paste -> Instant Flashcard Deck)
     ========================================================================= */
  function parseVocabLines(raw) {
    var out = [];
    String(raw || '').split(/\r?\n/).forEach(function (line) {
      var s = line.trim();
      if (!s) return;
      var parts = s.split(/\t|\s+[-–—:]\s+|,/);
      if (parts.length >= 2) {
        var w = parts[0].trim(), th = parts.slice(1).join(', ').trim();
        if (w && th) out.push({ w: w, th: th });
      }
    });
    return out;
  }
  function getCustomDecks() { return readJson(CUSTOM_DECKS_KEY, []); }
  var C_DECK = null;
  function openCustomDeckImporter() {
    var app = D.getElementById('app');
    if (!app) return;
    var decks = getCustomDecks();
    app.innerHTML =
      '<div class="st-section-head u-mt-0"><div><div class="hc-kicker">CUSTOM VOCAB DECK IMPORTER</div>' +
      '<h1 class="st-title">📥 นำเข้าชุดคำศัพท์เอง (CSV / วางลิสต์)</h1>' +
      '<p class="st-subtitle">วางคำศัพท์จากชีทโรงเรียนรูปแบบ <code>word - ความหมาย</code> หรือ <code>word,ความหมาย</code> บรรทัดละ 1 คำ</p></div>' +
      '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="vocab">← คลังศัพท์</button></div>' +
      '<div class="st-card u-mt-12">' +
        '<input type="text" id="v63DeckName" class="st-input" placeholder="ชื่อชุดคำศัพท์ เช่น ศัพท์สอบกลางภาค บทที่ 4"/>' +
        '<textarea id="v63DeckRaw" class="st-textarea u-mt-8" rows="5" placeholder="resilient - ยืดหยุ่น ปรับตัวเก่ง&#10;inevitable - หลีกเลี่ยงไม่ได้&#10;mitigate, บรรเทาให้เบาลง"></textarea>' +
        '<div class="st-inline u-mt-10"><button type="button" class="st-btn" data-v63-deck="save">บันทึกเป็นชุดแฟลชการ์ด</button></div>' +
      '</div>' +
      '<div class="st-grid u-mt-12">' + (decks.length ? decks.map(function (d, idx) {
        return '<div class="st-card v60-sec-top"><div><b>' + esc(d.name) + '</b><div class="v60-pair-tip">' + d.words.length + ' คำ</div></div>' +
          '<div class="st-inline"><button type="button" class="st-btn small" data-v63-deck-play="' + idx + '">ทวนแฟลชการ์ด ▶</button>' +
          '<button type="button" class="v60-mini-pill" data-v63-deck-del="' + idx + '">ลบ</button></div></div>';
      }).join('') : '') + '</div>';
  }
  function renderCustomDeckRun() {
    var app = D.getElementById('app');
    if (!app || !C_DECK) return;
    var cur = C_DECK.words[C_DECK.i];
    app.innerHTML =
      '<div class="st-section-head u-mt-0"><div><div class="hc-kicker">' + esc(C_DECK.name) + ' · คำที่ ' + (C_DECK.i + 1) + '/' + C_DECK.words.length + '</div>' +
      '<h1 class="st-title">แฟลชการ์ดชุดส่วนตัว</h1></div><button type="button" class="st-btn ghost small" data-v63-deck="open">← ชุดทั้งหมด</button></div>' +
      '<div class="st-card st-flash u-mt-12" data-v63-deck="flip">' +
        '<h2 lang="en">' + esc(cur.w) + '</h2>' +
        (C_DECK.show ? '<p class="u-mt-10"><b>' + esc(cur.th) + '</b></p>' : '<p class="v60-pair-tip u-mt-10">แตะการ์ดเพื่อดูความหมาย</p>') +
      '</div>' +
      '<div class="st-inline u-mt-12">' +
        '<button type="button" class="st-btn secondary small" data-v63-deck="prev">← คำก่อน</button>' +
        '<button type="button" class="st-btn small" data-v63-deck="flip">พลิกการ์ด</button>' +
        '<button type="button" class="st-btn small" data-v63-deck="next">คำถัดไป →</button>' +
      '</div>';
  }

  /* =========================================================================
     #37 CONTEXT CLOZE TYPING LAB (Sentence-Level Fuzzy Typing)
     ========================================================================= */
  var CLOZE_RUN = null;
  function startClozeTyping() {
    var pool = [];
    try {
      var sd = (typeof STUDIO_DATA !== 'undefined' && STUDIO_DATA) || (W.__TGAT1_DATA && W.__TGAT1_DATA.studio);
      if (sd && Array.isArray(sd.words)) {
        pool = sd.words.filter(function (w) {
          return w && w.w && w.ex && w.th && /^[a-zA-Z]{4,14}$/.test(w.w) && new RegExp('\\b' + w.w + '\\b', 'i').test(w.ex);
        });
      }
    } catch (_) {}
    if (pool.length < 5) {
      pool = [
        { w: 'despite', th: 'แม้ว่า (+คำนาม)', ex: 'Despite the heavy rain, the match continued.' },
        { w: 'adapt', th: 'ปรับตัว', ex: 'Students must adapt quickly to the new exam format.' },
        { w: 'significant', th: 'สำคัญ มีนัยสำคัญ', ex: 'There was a significant improvement in her reading score.' },
        { w: 'reduce', th: 'ลดลง', ex: 'Public transit helps reduce urban air pollution.' },
        { w: 'reliable', th: 'เชื่อถือได้', ex: 'Always check whether the news source is reliable.' }
      ];
    }
    CLOZE_RUN = { qs: shuf(pool).slice(0, 8), i: 0, score: 0, res: null };
    renderClozeTyping();
  }
  function renderClozeTyping() {
    var app = D.getElementById('app');
    if (!app || !CLOZE_RUN) return;
    if (CLOZE_RUN.i >= CLOZE_RUN.qs.length) {
      app.innerHTML = '<div class="st-card tg-sum"><div class="hc-kicker">CONTEXT CLOZE TYPING</div><h1 class="st-title">จบด่านเติมคำในประโยค!</h1>' +
        '<p class="tg-sum-score">' + CLOZE_RUN.score + '<span>/' + CLOZE_RUN.qs.length + '</span></p>' +
        '<div class="st-inline u-mt-12"><button type="button" class="st-btn" data-v63-cloze="start">ชุดใหม่ 8 ประโยค</button>' +
        '<button type="button" class="st-btn ghost" data-act="nav" data-arg="vocab">← คลังศัพท์</button></div></div>';
      return;
    }
    var cur = CLOZE_RUN.qs[CLOZE_RUN.i];
    var blanked = String(cur.ex).replace(new RegExp('\\b' + cur.w + '\\b', 'i'), '_____');
    app.innerHTML =
      '<div class="st-section-head u-mt-0"><div><div class="hc-kicker">CONTEXT CLOZE TYPING · ข้อ ' + (CLOZE_RUN.i + 1) + '/' + CLOZE_RUN.qs.length + '</div>' +
      '<h1 class="st-title">✍️ พิมพ์เติมคำลงในประโยคจริง</h1></div><button type="button" class="st-btn ghost small" data-act="nav" data-arg="vocab">← คลังศัพท์</button></div>' +
      '<div class="st-card u-mt-12">' +
        '<p class="hc-drill-quote" lang="en">' + esc(blanked) + '</p>' +
        '<p class="v60-pair-tip">ความหมายคำที่หายไป: <b>' + esc(cur.th) + '</b> · ขึ้นต้นด้วย <b lang="en">' + esc(cur.w[0].toUpperCase()) + '…</b> (' + cur.w.length + ' ตัว)</p>' +
        '<div class="v60-spell-row u-mt-10"><input type="text" id="v63ClozeIn" class="st-input" autocomplete="off" spellcheck="false" placeholder="พิมพ์คำที่หายไปลงในช่องว่าง…"' + (CLOZE_RUN.res ? ' disabled value="' + esc(CLOZE_RUN.res.typed) + '"' : '') + '/>' +
        (!CLOZE_RUN.res ? '<button type="button" class="st-btn" data-v63-cloze="check">ตรวจ</button>' : '<button type="button" class="st-btn" data-v63-cloze="next">ถัดไป →</button>') + '</div>' +
        (CLOZE_RUN.res ? '<div class="v60-explain u-mt-10"><div class="' + (CLOZE_RUN.res.ok ? 'v60-exp-right' : 'v60-exp-picked') + '"><div class="v60-exp-tag ' + (CLOZE_RUN.res.ok ? 'is-ok' : 'is-bad') + '">' + esc(CLOZE_RUN.res.tag) + '</div><p class="v60-exp-p">คำตอบ: <b lang="en">' + esc(cur.w) + '</b> — ' + esc(cur.ex) + '</p></div></div>' : '') +
      '</div>';
    var inp = D.getElementById('v63ClozeIn');
    if (inp && !CLOZE_RUN.res) inp.focus();
  }

  /* =========================================================================
     #30 RECENCY-WEIGHTED PREDICTOR + #38 MULTI-WEEK TREND SVG CHART + #44 BACKUP
     ========================================================================= */
  function computeRecencyTrend() {
    var hist = readJson(HIST_KEY, []);
    var now = Date.now(), wSum = 0, vSum = 0, luckySum = 0;
    hist.forEach(function (h) {
      var days = Math.max(0, (now - (h.ts || now)) / 86400000);
      var w = Math.exp(-days / 14); // 14-day half-life recency weight
      wSum += w;
      vSum += (h.pct || 0) * w;
      luckySum += (h.lucky || 0);
    });
    var weighted = wSum > 0 ? Math.round(vSum / wSum) : null;
    return { hist: hist, weighted: weighted, luckyTotal: luckySum };
  }

  function renderTrendSvg(hist) {
    if (!hist || hist.length < 2) {
      return '<p class="v60-pair-tip">ทำข้อสอบหรือชุดฝึกครบ 2 ครั้งขึ้นไป กราฟเส้นพัฒนาการคะแนนจะแสดงตรงนี้อัตโนมัติ</p>';
    }
    var pts = hist.slice(-14);
    var Wsvg = 420, Hsvg = 128, pad = 22;
    var step = (Wsvg - pad * 2) / Math.max(1, pts.length - 1);
    var coords = pts.map(function (p, i) {
      var x = pad + i * step;
      var y = (Hsvg - pad) - ((Math.max(0, Math.min(100, p.pct)) / 100) * (Hsvg - pad * 2));
      return { x: x, y: y, pct: p.pct };
    });
    var poly = coords.map(function (c) { return c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ');
    var dots = coords.map(function (c) {
      return '<circle cx="' + c.x.toFixed(1) + '" cy="' + c.y.toFixed(1) + '" r="3.5" fill="#2563eb"/>' +
        '<text x="' + c.x.toFixed(1) + '" y="' + Math.max(11, c.y - 6).toFixed(1) + '" text-anchor="middle" font-size="9.5" fill="currentColor">' + c.pct + '</text>';
    }).join('');
    return '<svg viewBox="0 0 ' + Wsvg + ' ' + Hsvg + '" class="v63-trend-svg" role="img" aria-label="กราฟเส้นพัฒนาการคะแนน">' +
      '<line x1="' + pad + '" y1="' + (Hsvg - pad) + '" x2="' + (Wsvg - pad) + '" y2="' + (Hsvg - pad) + '" stroke="currentColor" opacity=".2"/>' +
      '<polyline fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linejoin="round" points="' + poly + '"/>' + dots + '</svg>';
  }

  /* #39 Printable Wrong-Only + Bookmarked Worksheet with Answer Key at the Back */
  function openPrintableWorksheet() {
    var app = D.getElementById('app');
    if (!app) return;
    var items = getBookmarks().slice(0, 30);
    if (items.length < 10) {
      var qs = loadVaultQuestions();
      var wrongIds = [];
      try {
        var mb = JSON.parse(localStorage.getItem('tgat1_mistake_box_v1') || '{}');
        if (mb && typeof mb === 'object') wrongIds = Object.keys(mb);
      } catch (_) {}
      qs.forEach(function (q) {
        if (items.length < 25 && wrongIds.indexOf(q.id) >= 0 && !items.some(function (x) { return x.id === q.id; })) {
          items.push(q);
        }
      });
      if (!items.length) items = shuf(qs).slice(0, 15);
    }
    var L = ['A', 'B', 'C', 'D'];
    app.innerHTML =
      '<div class="st-section-head u-mt-0 v63-noprint"><div><div class="hc-kicker">PRINTABLE A4 WORKSHEET</div>' +
      '<h1 class="st-title">🖨️ ชีทข้อสอบทบทวน (' + items.length + ' ข้อ + เฉลยแยกหน้าหลัง)</h1></div>' +
      '<div class="st-inline"><button type="button" class="st-btn" data-v63-doprint="1">🖨️ สั่งพิมพ์ / บันทึก PDF</button>' +
      '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="analytics">← กลับ</button></div></div>' +
      '<div class="v63-print-sheet u-mt-12">' +
        '<h2>TGAT1 Review Worksheet · ชุดทบทวนข้อผิด &amp; ข้อบุ๊กมาร์ก (' + items.length + ' ข้อ)</h2>' +
        items.map(function (q, i) {
          return '<div class="st-card u-mt-8"><b>ข้อ ' + (i + 1) + '.</b> ' + (q.context ? '<div class="v60-pair-tip" lang="en">' + esc(q.context) + '</div>' : '') +
            '<p class="u-mt-4">' + esc(q.prompt) + '</p>' +
            '<div class="v63-print-opts">' + (q.options || []).map(function (o, oi) { return '<div>(' + L[oi] + ') ' + esc(o) + '</div>'; }).join('') + '</div></div>';
        }).join('') +
        '<div class="v63-print-key"><h2>เฉลยและคำอธิบายละเอียด (Answer Key)</h2>' +
        items.map(function (q, i) {
          var ans = (q.options && q.options[q.answer]) ? '(' + L[q.answer] + ') ' + q.options[q.answer] : L[q.answer];
          return '<p><b>ข้อ ' + (i + 1) + ':</b> ' + esc(ans) + (q.explanation ? ' — ' + esc(q.explanation) : '') + '</p>';
        }).join('') + '</div>' +
      '</div>';
  }

  /* #44 Unified Storage Inspector & 1-Tap JSON Backup */
  function exportAllBackup() {
    var dump = { version: 'v63', exportedAt: new Date().toISOString(), keys: {} };
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf('tgat1_') !== 0 || k === 'tgat1_gemini_key_v1') continue;
        dump.keys[k] = localStorage.getItem(k);
      }
      var blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = D.createElement('a');
      a.href = url; a.download = 'tgat1-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      D.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      toast('สำรองข้อมูลทั้งหมดเป็นไฟล์ JSON แล้ว ✓');
    } catch (_) {}
  }

  /* =========================================================================
     DECORATE SCREENS VIA RENDERBUS (0 MutationObservers!)
     ========================================================================= */
  function decorateAll() {
    initDraggableFab();
    trackVaultProgress();
    var app = D.getElementById('app');
    if (!app) return;

    // 1) Home top tools: Left Rail toggle (tablet landscape >=1024px) + Pomodoro 25/5
    var topTools = D.getElementById('v60TopTools');
    if (topTools && !D.getElementById('v63PomoBtn')) {
      topTools.insertAdjacentHTML('beforeend',
        '<button type="button" id="v63PomoBtn" class="v60-mini-pill" data-v63-pomo="1">🍅 Pomodoro 25/5</button>' +
        '<button type="button" id="v63RailBtn" class="v60-mini-pill v63-wide-only" data-v63-rail="1" aria-pressed="' + isRailOn() + '">' + (isRailOn() ? '⊟ แถบล่าง' : '⊞ แถบข้างซ้าย') + '</button>'
      );
      updatePomoBtn();
    }

    // 2) Active Vault/Reading context: S-Pen toggle + Visual SVG Chart/Poster + Trend Tag + Pause/Confidence/Bookmark/OMR bar
    var ctxEl = app.querySelector('.vault-context, .rt-passage-pane');
    if (ctxEl && !ctxEl.querySelector('.v63-ctx-tools')) {
      var rawCtx = ctxEl.textContent || '';
      var vis = buildVisualStimulus(rawCtx);
      var q = currentVaultQ();
      var trend = trendTagFor(q);
      var barHtml = '<div class="v63-ctx-tools">' +
        (trend ? '<span class="hc-tag">' + esc(trend) + '</span>' : '') +
        '<button type="button" class="v60-mini-pill" data-v63-pen="1">✏️ ปากกาขีดบทอ่าน</button>' +
      '</div>' + vis;
      ctxEl.insertAdjacentHTML('afterbegin', barHtml);
    }

    // 3) Exam Question Toolbar: Pause Mock + Confidence (มั่นใจ/เดา) + Bookmark Folder + OMR Sheet
    var qCard = app.querySelector('.vault-qcard');
    var q = currentVaultQ();
    if (qCard && q && !qCard.querySelector('#v63ExamTools')) {
      var r = currentVaultRun();
      var conf = confidenceMap[q.id] || '';
      var isBm = getBookmarks().some(function (b) { return b.id === q.id; });
      qCard.insertAdjacentHTML('afterbegin',
        '<div class="v63-exam-tools" id="v63ExamTools">' +
          (r && !r.finished ? '<button type="button" class="v60-mini-pill" data-v63-pause="1">⏸ พักเวลา</button>' : '') +
          '<button type="button" class="v60-mini-pill' + (conf === 'sure' ? ' is-active' : '') + '" data-v63-conf="sure">✓ มั่นใจ</button>' +
          '<button type="button" class="v60-mini-pill' + (conf === 'guess' ? ' is-active' : '') + '" data-v63-conf="guess">🎲 เดา 50/50</button>' +
          '<button type="button" class="v60-mini-pill' + (isBm ? ' is-active' : '') + '" data-v63-bm-add="1">' + (isBm ? '🔖 เก็บแล้ว' : '🔖 บุ๊กมาร์ก') + '</button>' +
          (r && !r.finished ? '<button type="button" class="v60-mini-pill" data-v63-omr="1">⚫ กระดาษ OMR</button>' : '') +
        '</div>'
      );
    }

    // 4) Exam Summary: Per-Question Slowest Time Breakdown + Lucky Guess Alert
    var sum = app.querySelector('.tg-sum');
    if (sum && !sum.querySelector('#v63TimeReport') && Object.keys(qTiming.map).length >= 2) {
      var entries = Object.keys(qTiming.map).map(function (k) { return { id: k, sec: qTiming.map[k] }; }).sort(function (a, b) { return b.sec - a.sec; });
      var totalSec = entries.reduce(function (s, x) { return s + x.sec; }, 0);
      var avg = Math.round(totalSec / entries.length);
      var guesses = Object.keys(confidenceMap).filter(function (k) { return confidenceMap[k] === 'guess'; }).length;
      sum.insertAdjacentHTML('beforeend',
        '<div class="v63-time-rep u-mt-12" id="v63TimeReport">' +
          '<b>⏱️ วิเคราะห์เวลารายข้อ (เฉลี่ย ' + avg + ' วิ/ข้อ)</b>' +
          (guesses ? '<p class="v60-pair-tip">🎲 ข้อที่คุณระบุว่าเดาในรอบนี้: <b>' + guesses + ' ข้อ</b> — แนะนำกดทวนซ้ำแม้ตอบถูก</p>' : '') +
          '<div class="v60-pair-row u-mt-6"><span>ข้อที่ใช้เวลานานสุด 3 อันดับ</span><b>' + entries.slice(0, 3).map(function (e) { return e.sec + ' วิ'; }).join(' · ') + '</b></div>' +
        '</div>'
      );
    }

    // 5) Entry bars on Vocab / Reading / Exam / Analytics
    var pg = '';
    try { pg = typeof STUDIO_PAGE !== 'undefined' ? STUDIO_PAGE : ''; } catch (_) {}
    var vBar = D.getElementById('v60VocabLabBar');
    if (vBar && !vBar.querySelector('[data-v63-cloze]')) {
      vBar.insertAdjacentHTML('beforeend',
        '<button type="button" class="st-btn secondary small" data-v63-cloze="start">✍️ เติมคำในประโยค</button>' +
        '<button type="button" class="st-btn ghost small" data-v63-deck="open">📥 นำเข้าศัพท์เอง (CSV)</button>' +
        '<button type="button" class="st-btn ghost small" data-v63-shad="open">🎤 อัดเสียงเทียบสำเนียง</button>'
      );
    }
    var rBar = D.getElementById('v60ReadLabBar');
    if (rBar && !rBar.querySelector('[data-v63-para]')) {
      rBar.insertAdjacentHTML('beforeend',
        '<button type="button" class="st-btn secondary small" data-v63-para="start">🧩 เรียงประโยค/ย่อหน้า</button>'
      );
    }
    if (pg === 'exam' && !app.querySelector('#v63ExamLabBar')) {
      var headE = app.querySelector('.st-section-head, h1');
      if (headE) {
        headE.insertAdjacentHTML('afterend',
          '<div class="st-inline v60-lab-bar u-mt-10" id="v63ExamLabBar">' +
            '<button type="button" class="st-btn small" data-v63-adapt="start">🎯 ฝึกปรับระดับอัตโนมัติ</button>' +
            '<button type="button" class="st-btn secondary small" data-v63-aigen="open">✨ สร้างข้อสอบใหม่ด้วย AI</button>' +
            '<button type="button" class="st-btn ghost small" data-v63-bm-open="1">🔖 คลังข้อที่บุ๊กมาร์ก</button>' +
          '</div>'
        );
      }
    }
    var aBar = D.getElementById('v60PredBar');
    if (aBar && !aBar.querySelector('[data-v63-print-sheet]')) {
      aBar.insertAdjacentHTML('beforeend',
        '<button type="button" class="st-btn secondary small" data-v63-print-sheet="1">🖨️ สร้างชีทข้อผิดพร้อมเฉลยหลัง (A4)</button>' +
        '<button type="button" class="st-btn ghost small" data-v63-backup="1">💾 สำรองข้อมูล JSON</button>'
      );
      if (!D.getElementById('v63TrendCard')) {
        var tr = computeRecencyTrend();
        aBar.insertAdjacentHTML('afterend',
          '<div class="st-card u-mt-12" id="v63TrendCard">' +
            '<div class="v60-sec-top"><h2 class="u-h-sm-tight">📈 กราฟพัฒนาการคะแนน (ถ่วงน้ำหนักรอบล่าสุด)</h2>' +
            (tr.weighted != null ? '<span class="hc-tag">คะแนนล่าสุดถ่วงน้ำหนัก: ' + tr.weighted + '%</span>' : '') + '</div>' +
            renderTrendSvg(tr.hist) +
          '</div>'
        );
      }
    }
  }

  /* =========================================================================
     #19 FULL BLUETOOTH KEYBOARD NAVIGATION + KEYCAP BADGES
     ========================================================================= */
  D.addEventListener('keydown', function (e) {
    var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    var inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);
    if (e.target && e.target.id === 'v63ClozeIn' && e.key === 'Enter') {
      e.preventDefault();
      if (CLOZE_RUN && !CLOZE_RUN.res) checkCloze();
      else { CLOZE_RUN.i++; CLOZE_RUN.res = null; renderClozeTyping(); }
      return;
    }
    if (inField) return;
    if (/^[1-4]$/.test(e.key) || e.key === 'ArrowLeft' || e.key === 'ArrowRight') H.setAttribute('data-kbd', '1');
    if (e.key === ' ' && D.querySelector('#app .st-flash')) {
      e.preventDefault();
      var fl = D.querySelector('#app .st-flash');
      if (fl) fl.click();
    } else if (e.key === 'ArrowRight') {
      var nb = D.querySelector('#app [data-act="next"], #app .vault-next, #app [data-v63-deck="next"]');
      if (nb) { e.preventDefault(); nb.click(); }
    } else if (e.key === 'ArrowLeft') {
      var pb = D.querySelector('#app [data-act="prev"], #app .vault-prev, #app [data-v63-deck="prev"]');
      if (pb) { e.preventDefault(); pb.click(); }
    }
  });

  function checkCloze() {
    if (!CLOZE_RUN || CLOZE_RUN.res) return;
    var inp = D.getElementById('v63ClozeIn');
    var typed = inp ? String(inp.value || '').trim() : '';
    if (!typed) return;
    var cur = CLOZE_RUN.qs[CLOZE_RUN.i];
    var d = (W.TGAT1V60Labs && W.TGAT1V60Labs.editDist) ? W.TGAT1V60Labs.editDist(typed, cur.w) : (typed.toLowerCase() === cur.w.toLowerCase() ? 0 : 2);
    if (d === 0) {
      CLOZE_RUN.score++;
      CLOZE_RUN.res = { ok: true, typed: typed, tag: '✓ เติมคำเป๊ะตามบริบท!' };
      try { if (W.TGAT1Sound) W.TGAT1Sound.play('ok'); } catch (_) {}
    } else {
      CLOZE_RUN.res = { ok: false, typed: typed, tag: d === 1 ? 'เกือบถูก! ผิดแค่ 1 ตัวอักษร' : 'ยังไม่ตรง (ต่าง ' + d + ' ตำแหน่ง)' };
      try { if (W.TGAT1Sound) W.TGAT1Sound.play('bad'); } catch (_) {}
    }
    renderClozeTyping();
  }

  /* =========================================================================
     UNIFIED EVENT DELEGATION (0 inline handlers!)
     ========================================================================= */
  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;

    var rec = t.closest('[data-v63-recover]');
    if (rec) {
      var bar = D.getElementById('v63ErrBar');
      if (bar) bar.remove();
      if (rec.getAttribute('data-v63-recover') === 'home' && typeof W.studioNav === 'function') W.studioNav('home');
      return;
    }
    if (t.closest('[data-v63-rail]')) { toggleRail(); return; }
    if (t.closest('[data-v63-pomo]')) { togglePomodoro(); return; }
    if (t.closest('[data-v63-pause]')) { toggleMockPause(); return; }
    if (t.closest('[data-v63-omr]')) { toggleOmrSheet(); return; }
    if (t.closest('[data-v63-print-sheet]')) { openPrintableWorksheet(); return; }
    if (t.closest('[data-v63-doprint]')) { try { W.print(); } catch (_) {} return; }
    if (t.closest('[data-v63-backup]')) { exportAllBackup(); return; }

    var penBtn = t.closest('[data-v63-pen]');
    if (penBtn) { togglePenOnContext(penBtn.closest('.vault-context, .rt-passage-pane')); return; }
    var inkBtn = t.closest('[data-v63-ink]');
    if (inkBtn) {
      var mode = inkBtn.getAttribute('data-v63-ink');
      var host = inkBtn.closest('.vault-context, .rt-passage-pane');
      if (mode === 'hl') { penColor = 'rgba(250,204,21,0.42)'; penSize = 14; }
      else if (mode === 'red') { penColor = '#ef4444'; penSize = 2.6; }
      else if (mode === 'blue') { penColor = '#2563eb'; penSize = 2.6; }
      else if (mode === 'clear' && host) {
        var cv = host.querySelector('.v63-pen-cv');
        if (cv && cv.getContext) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
      } else if (mode === 'off') { togglePenOnContext(host); }
      return;
    }

    var confBtn = t.closest('[data-v63-conf]');
    if (confBtn) {
      var cq = currentVaultQ();
      if (cq) {
        var val = confBtn.getAttribute('data-v63-conf');
        confidenceMap[cq.id] = confidenceMap[cq.id] === val ? '' : val;
        var wrap = D.getElementById('v63ExamTools');
        if (wrap) wrap.querySelectorAll('[data-v63-conf]').forEach(function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-v63-conf') === confidenceMap[cq.id]);
        });
      }
      return;
    }
    if (t.closest('[data-v63-bm-add]')) {
      var bq = currentVaultQ();
      if (bq) {
        var curBm = getBookmarks().find(function (b) { return b.id === bq.id; });
        var nextFolder = curBm ? BM_FOLDERS[(BM_FOLDERS.indexOf(curBm.folder) + 1) % BM_FOLDERS.length] : BM_FOLDERS[0];
        saveBookmark(bq, nextFolder);
        toast('บุ๊กมาร์กเข้าโฟลเดอร์ "' + nextFolder + '" แล้ว 🔖');
        var btn = t.closest('[data-v63-bm-add]');
        btn.classList.add('is-active');
        btn.textContent = '🔖 ' + nextFolder;
      }
      return;
    }
    if (t.closest('[data-v63-bm-open]')) { openBookmarks(''); return; }
    var bmF = t.closest('[data-v63-bm-filter]');
    if (bmF) { openBookmarks(bmF.getAttribute('data-v63-bm-filter') || ''); return; }
    var bmD = t.closest('[data-v63-bm-del]');
    if (bmD) { removeBookmark(bmD.getAttribute('data-v63-bm-del')); openBookmarks(''); return; }

    var omrB = t.closest('[data-v63-omr-q]');
    if (omrB) {
      var qi = Number(omrB.getAttribute('data-v63-omr-q'));
      var oi = Number(omrB.getAttribute('data-v63-omr-o'));
      var r = currentVaultRun();
      if (r && r.qs && r.qs[qi]) {
        r.idx = qi;
        if (r.ans) r.ans[qi] = oi;
        if (typeof W.VLT_render === 'function') W.VLT_render();
        toggleOmrSheet();
        toggleOmrSheet();
      }
      return;
    }

    var para = t.closest('[data-v63-para]');
    if (para) {
      var pa = para.getAttribute('data-v63-para');
      if (pa === 'start') startParaLab();
      else if (pa === 'check' && PARA_RUN) {
        PARA_RUN.checked = true;
        if (PARA_RUN.order.every(function (v, idx) { return v === idx; })) PARA_RUN.score++;
        renderParaLab();
      } else if (pa === 'next' && PARA_RUN) {
        PARA_RUN.i++; PARA_RUN.order = shuf([0, 1, 2, 3]); PARA_RUN.sel = -1; PARA_RUN.checked = false;
        renderParaLab();
      }
      return;
    }
    var pUp = t.closest('[data-v63-para-up]');
    if (pUp && PARA_RUN && !PARA_RUN.checked) {
      var idx = Number(pUp.getAttribute('data-v63-para-up'));
      if (idx > 0) { var tmp = PARA_RUN.order[idx - 1]; PARA_RUN.order[idx - 1] = PARA_RUN.order[idx]; PARA_RUN.order[idx] = tmp; renderParaLab(); }
      return;
    }
    var pDn = t.closest('[data-v63-para-dn]');
    if (pDn && PARA_RUN && !PARA_RUN.checked) {
      var idx2 = Number(pDn.getAttribute('data-v63-para-dn'));
      if (idx2 < PARA_RUN.order.length - 1) { var tmp2 = PARA_RUN.order[idx2 + 1]; PARA_RUN.order[idx2 + 1] = PARA_RUN.order[idx2]; PARA_RUN.order[idx2] = tmp2; renderParaLab(); }
      return;
    }
    var pTap = t.closest('[data-v63-para-tap]');
    if (pTap && PARA_RUN && !PARA_RUN.checked) {
      var pos = Number(pTap.getAttribute('data-v63-para-tap'));
      if (PARA_RUN.sel < 0) PARA_RUN.sel = pos;
      else if (PARA_RUN.sel === pos) PARA_RUN.sel = -1;
      else {
        var sw = PARA_RUN.order[PARA_RUN.sel];
        PARA_RUN.order[PARA_RUN.sel] = PARA_RUN.order[pos];
        PARA_RUN.order[pos] = sw;
        PARA_RUN.sel = -1;
      }
      renderParaLab();
      return;
    }

    var ad = t.closest('[data-v63-adapt]');
    if (ad) {
      var aa = ad.getAttribute('data-v63-adapt');
      if (aa === 'start') startAdaptive();
      else if (aa === 'next' && ADAPT) { pickNextAdapt(); renderAdaptive(); }
      return;
    }
    var adA = t.closest('[data-v63-adapt-ans]');
    if (adA && ADAPT && ADAPT.picked < 0) {
      ADAPT.picked = Number(adA.getAttribute('data-v63-adapt-ans'));
      ADAPT.count++;
      if (ADAPT.picked === ADAPT.cur.answer) {
        ADAPT.score++; ADAPT.okStreak++; ADAPT.badStreak = 0;
        if (ADAPT.okStreak >= 2 && ADAPT.lvl < 3) { ADAPT.lvl++; ADAPT.okStreak = 0; }
        try { if (W.TGAT1Sound) W.TGAT1Sound.play('ok'); } catch (_) {}
      } else {
        ADAPT.badStreak++; ADAPT.okStreak = 0;
        if (ADAPT.badStreak >= 2 && ADAPT.lvl > 1) { ADAPT.lvl--; ADAPT.badStreak = 0; }
        try { if (W.TGAT1Sound) W.TGAT1Sound.play('bad'); } catch (_) {}
      }
      renderAdaptive();
      return;
    }

    var ag = t.closest('[data-v63-aigen]');
    if (ag) {
      if (ag.getAttribute('data-v63-aigen') === 'open') openAiGenerator();
      else runAiPackGen();
      return;
    }
    var apP = t.closest('[data-v63-aipack-play]');
    if (apP) { playAiPack(Number(apP.getAttribute('data-v63-aipack-play'))); return; }
    var apD = t.closest('[data-v63-aipack-del]');
    if (apD) {
      var ps = getAiPacks(); ps.splice(Number(apD.getAttribute('data-v63-aipack-del')), 1);
      writeJson(AI_PACKS_KEY, ps); openAiGenerator(); return;
    }
    var aiQA = t.closest('[data-v63-aiq-ans]');
    if (aiQA && AI_QUIZ && AI_QUIZ.picked < 0) {
      AI_QUIZ.picked = Number(aiQA.getAttribute('data-v63-aiq-ans'));
      if (AI_QUIZ.picked === AI_QUIZ.qs[AI_QUIZ.i].answer) AI_QUIZ.score++;
      renderAiQuiz(); return;
    }
    if (t.closest('[data-v63-aiq="next"]') && AI_QUIZ) {
      AI_QUIZ.i++; AI_QUIZ.picked = -1; renderAiQuiz(); return;
    }

    var sh = t.closest('[data-v63-shad]');
    if (sh) {
      var sa = sh.getAttribute('data-v63-shad');
      if (sa === 'open') openShadowingRecorder();
      else if (sa === 'rec') toggleShadowRec();
      else if (sa === 'play') {
        var sel = D.getElementById('v63ShadSel');
        var txt = sel ? sel.options[sel.selectedIndex].textContent : '';
        try { if (W.studioSpeak) W.studioSpeak(txt); else if (W.speechSynthesis) { W.speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(txt); u.lang = 'en-US'; W.speechSynthesis.speak(u); } } catch (_) {}
      } else if (sa === 'mine') {
        var au = D.getElementById('v63ShadAudio');
        if (au && au.src) au.play();
        else toast('ยังไม่ได้อัดเสียง กดปุ่ม 🎙️ เริ่มอัดเสียงก่อน');
      }
      return;
    }

    var dk = t.closest('[data-v63-deck]');
    if (dk) {
      var da = dk.getAttribute('data-v63-deck');
      if (da === 'open') openCustomDeckImporter();
      else if (da === 'save') {
        var nm = (D.getElementById('v63DeckName') || {}).value || ('ชุดศัพท์ #' + (getCustomDecks().length + 1));
        var raw = (D.getElementById('v63DeckRaw') || {}).value || '';
        var words = parseVocabLines(raw);
        if (!words.length) { toast('ไม่พบคำศัพท์ กรุณาพิมพ์รูปแบบ word - ความหมาย'); return; }
        var decks = getCustomDecks();
        decks.unshift({ name: nm.trim(), words: words, ts: Date.now() });
        writeJson(CUSTOM_DECKS_KEY, decks.slice(0, 20));
        toast('บันทึกชุดศัพท์ ' + words.length + ' คำแล้ว ✓');
        openCustomDeckImporter();
      } else if (C_DECK) {
        if (da === 'flip') C_DECK.show = !C_DECK.show;
        else if (da === 'next') { C_DECK.i = (C_DECK.i + 1) % C_DECK.words.length; C_DECK.show = false; }
        else if (da === 'prev') { C_DECK.i = (C_DECK.i - 1 + C_DECK.words.length) % C_DECK.words.length; C_DECK.show = false; }
        renderCustomDeckRun();
      }
      return;
    }
    var dkP = t.closest('[data-v63-deck-play]');
    if (dkP) {
      var d = getCustomDecks()[Number(dkP.getAttribute('data-v63-deck-play'))];
      if (d && d.words.length) { C_DECK = { name: d.name, words: d.words, i: 0, show: false }; renderCustomDeckRun(); }
      return;
    }
    var dkD = t.closest('[data-v63-deck-del]');
    if (dkD) {
      var ds = getCustomDecks(); ds.splice(Number(dkD.getAttribute('data-v63-deck-del')), 1);
      writeJson(CUSTOM_DECKS_KEY, ds); openCustomDeckImporter(); return;
    }

    var cl = t.closest('[data-v63-cloze]');
    if (cl) {
      var ca = cl.getAttribute('data-v63-cloze');
      if (ca === 'start') startClozeTyping();
      else if (ca === 'check') checkCloze();
      else if (ca === 'next' && CLOZE_RUN) { CLOZE_RUN.i++; CLOZE_RUN.res = null; renderClozeTyping(); }
    }
  });

  var pend = false;
  function onRender() {
    if (pend) return;
    pend = true;
    (W.requestAnimationFrame || setTimeout)(function () {
      pend = false;
      try { decorateAll(); } catch (_) {}
    });
  }
  function boot() {
    applyRail(isRailOn());
    if (W.TGAT1RenderBus && W.TGAT1RenderBus.on) W.TGAT1RenderBus.on(onRender);
    onRender();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  W.TGAT1V63 = Object.freeze({
    toggleRail: toggleRail,
    isRailOn: isRailOn,
    buildVisualStimulus: buildVisualStimulus,
    trendTagFor: trendTagFor,
    toggleMockPause: toggleMockPause,
    toggleOmrSheet: toggleOmrSheet,
    saveBookmark: saveBookmark,
    getBookmarks: getBookmarks,
    openBookmarks: openBookmarks,
    startParaLab: startParaLab,
    startAdaptive: startAdaptive,
    openAiGenerator: openAiGenerator,
    openShadowingRecorder: openShadowingRecorder,
    togglePomodoro: togglePomodoro,
    parseVocabLines: parseVocabLines,
    openCustomDeckImporter: openCustomDeckImporter,
    startClozeTyping: startClozeTyping,
    computeRecencyTrend: computeRecencyTrend,
    renderTrendSvg: renderTrendSvg,
    openPrintableWorksheet: openPrintableWorksheet,
    exportAllBackup: exportAllBackup
  });
})(window, document);
