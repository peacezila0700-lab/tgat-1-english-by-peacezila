(function (W, D) {
  'use strict';
  if (W.TGAT1Island) return;

  var ROOT_ID = 'tgIslandRoot';
  var expanded = false;
  var activeSnapshot = null;
  var pollTimer = null;
  var spkSessionStart = 0;
  var spkLastHeader = '';
  var wsSessionStart = 0;
  var wsLastMode = '';
  var lastRenderKey = '';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function logic() {
    return W.TGAT1CoreLogic || null;
  }

  function formatClock(sec, isShort) {
    var lg = logic();
    if (lg && typeof lg.formatIslandClock === 'function') {
      return lg.formatIslandClock(sec, isShort);
    }
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return {
      text: String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0'),
      tone: isShort ? (s <= 15 ? 'danger' : s <= 30 ? 'warn' : 'normal') : (s <= 60 ? 'danger' : s <= 300 ? 'warn' : 'normal'),
      sec: s
    };
  }

  function parseMMSS(txt) {
    var m = String(txt || '').match(/(\d{1,2}):(\d{2})/);
    if (!m) return 0;
    return Number(m[1]) * 60 + Number(m[2]);
  }

  function ensureRoot() {
    var root = D.getElementById(ROOT_ID);
    if (root) return root;
    root = D.createElement('aside');
    root.id = ROOT_ID;
    root.className = 'tg-island-root';
    root.setAttribute('aria-label', 'สถานะการจับเวลาสอบและฝึกทักษะ');
    root.setAttribute('aria-live', 'polite');
    root.hidden = true;
    D.body.appendChild(root);

    root.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('[data-island-act]') : null;
      if (!btn) {
        e.stopPropagation();
        return;
      }
      e.stopPropagation();
      var act = btn.getAttribute('data-island-act');
      if (act === 'toggle') {
        expanded = !expanded;
        renderNow(true);
      } else if (act === 'close') {
        expanded = false;
        renderNow(true);
      } else if (act === 'goto') {
        var idx = Number(btn.getAttribute('data-idx'));
        if (Number.isFinite(idx) && typeof W.VLT_goto === 'function') {
          W.VLT_goto(idx);
          expanded = false;
          renderNow();
        }
      } else if (act === 'next-unanswered') {
        var r = activeSnapshot && activeSnapshot.raw;
        var rQs = r && (Array.isArray(r.qs) ? r.qs : r.items);
        if (r && Array.isArray(rQs) && rQs.length && typeof W.VLT_goto === 'function') {
          var ans = r.answers || {};
          var curIdx = Number.isInteger(r.index) ? r.index : (Number(r.i) || 0);
          var found = -1;
          for (var offset = 1; offset <= rQs.length; offset++) {
            var k = (curIdx + offset) % rQs.length;
            var qk = rQs[k];
            var isDone = (qk && qk.id != null && Number.isInteger(ans[qk.id])) || ans[k] !== undefined;
            if (!isDone) { found = k; break; }
          }
          if (found >= 0) W.VLT_goto(found);
          expanded = false;
          renderNow();
        }
      } else if (act === 'flag') {
        var rFlag = activeSnapshot && activeSnapshot.raw;
        if (rFlag && Array.isArray(rFlag.flagged) && typeof W.V17_toggleFlag === 'function') {
          W.V17_toggleFlag();
          renderNow(true);
        } else if (typeof W.VLT_toggleFlag === 'function') {
          W.VLT_toggleFlag();
          renderNow(true);
        }
      } else if (act === 'submit-mock') {
        if (typeof W.VLT_submitMock === 'function') {
          expanded = false;
          W.VLT_submitMock();
        }
      } else if (act === 'finish-vlt') {
        if (typeof W.VLT_finish === 'function') {
          expanded = false;
          W.VLT_finish();
        }
      } else if (act === 'scroll-passage') {
        var p = D.querySelector('#rtPassageBody, .rt-passage-pane, .v382-passage-panel');
        if (p && p.scrollIntoView) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
        expanded = false;
        renderNow();
      } else if (act === 'scroll-question') {
        var q = D.querySelector('#rtQPane, .v382-question-panel, .vault-view');
        if (q && q.scrollIntoView) q.scrollIntoView({ behavior: 'smooth', block: 'start' });
        expanded = false;
        renderNow();
      } else if (act === 'open-ai') {
        expanded = false;
        renderNow();
        var fab = D.querySelector('.askai-fab');
        if (fab) fab.click();
      }
    });

    D.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && expanded) {
        expanded = false;
        renderNow();
      }
    });

    D.addEventListener('click', function (e) {
      if (!expanded) return;
      if (!e.target || !e.target.isConnected) return;
      if (e.target.closest && e.target.closest('#' + ROOT_ID)) return;
      expanded = false;
      renderNow(true);
    });

    return root;
  }

  function detectSnapshot() {
    var vlt = null;
    try { vlt = typeof W.VLT_getRun === 'function' ? W.VLT_getRun() : null; } catch (_) {}
    var vltQs = vlt && (Array.isArray(vlt.qs) ? vlt.qs : (Array.isArray(vlt.items) ? vlt.items : null));
    if (vlt && Array.isArray(vltQs) && vltQs.length) {
      var mode = vlt.mode;
      if (mode === 'mock' || mode === 'sprint') {
        var totalSec = Number(vlt.timeLimit) || (mode === 'mock' ? 3600 : 90);
        var left = vlt.deadline
          ? Math.max(0, Math.ceil((Number(vlt.deadline) - Date.now()) / 1000))
          : (Number.isFinite(vlt.seconds) ? Math.max(0, Math.floor(Number(vlt.seconds))) : totalSec);
        var elapsed = Math.max(0, totalSec - left);
        var ansMap = vlt.answers || {};
        var ansCount = 0;
        for (var ai = 0; ai < vltQs.length; ai++) {
          var aq = vltQs[ai];
          if ((aq && aq.id != null && Number.isInteger(ansMap[aq.id])) || ansMap[ai] !== undefined) ansCount++;
        }
        var curIdx = Number.isInteger(vlt.index) ? vlt.index : (Number(vlt.i) || 0);
        var curItem = vltQs[curIdx] || {};
        if (mode === 'mock') {
          var pacing = logic() && logic().computeMockPacing
            ? logic().computeMockPacing({
                answered: ansCount,
                total: vltQs.length,
                elapsedSec: elapsed,
                totalSec: totalSec,
                currentIdx: curIdx,
                currentCat: curItem.category || ''
              })
            : { pct: Math.round((ansCount / vltQs.length) * 100), paceStatus: 'on-track', paceLabel: 'กำลังสอบ', partLabel: 'TGAT1 Mock' };
          return {
            kind: 'mock',
            mode: 'mock',
            clock: formatClock(left, false),
            title: 'ข้อ ' + (curIdx + 1) + '/' + vltQs.length,
            sub: ansCount + ' ตอบแล้ว',
            pacing: pacing,
            raw: vlt,
            canExpand: true
          };
        }
        return {
          kind: 'sprint',
          mode: 'sprint',
          clock: formatClock(left, true),
          title: 'Sprint 90s · ข้อ ' + (curIdx + 1),
          sub: '🔥 ' + (vlt.combo || 0) + ' · ⭐ ' + (vlt.score || 0),
          raw: vlt,
          canExpand: true
        };
      }
    }

    // Reading Speed Trainer active timer
    var rtTimerEl = D.getElementById('strTimerVal');
    if (rtTimerEl && D.getElementById('rtQPane')) {
      var sec = parseMMSS(rtTimerEl.textContent);
      var paceTone = sec > 90 ? 'danger' : sec > 60 ? 'warn' : 'normal';
      var qTitle = (D.querySelector('.rt-q-pane .st-eyebrow') || {}).textContent || 'Reading Pace';
      return {
        kind: 'reading',
        mode: 'reading',
        clock: { text: (rtTimerEl.textContent || '0:00').trim(), tone: paceTone, sec: sec },
        title: String(qTitle).trim().slice(0, 26),
        sub: sec > 90 ? 'เกิน 1:30' : 'เป้า 1:30/ข้อ',
        canExpand: true
      };
    }

    // Word Sprint / Reply Rush active round
    var rr = D.querySelector('#app .rr');
    if (rr && rr.querySelector('.rr-q')) {
      var scoreTxt = ((rr.querySelector('.rr-sc') || rr.querySelector('.rr-score') || {}).textContent || '').trim();
      var roundTxt = ((rr.querySelector('.rr-prog') || rr.querySelector('.rr-hd span') || {}).textContent || '').trim();
      var timerNode = rr.querySelector('.rr-tm, .rr-timer');
      var clockText = '';
      if (timerNode && /\d/.test(timerNode.textContent || '')) {
        clockText = timerNode.textContent.trim();
      } else {
        if (wsLastMode !== roundTxt) {
          if (!wsSessionStart) wsSessionStart = Date.now();
          wsLastMode = roundTxt;
        }
        var wsSec = Math.floor((Date.now() - wsSessionStart) / 1000);
        clockText = formatClock(wsSec, false).text;
      }
      var isWS = rr.classList.contains('ws');
      return {
        kind: 'game',
        mode: isWS ? 'word-sprint' : 'reply-rush',
        clock: { text: clockText, tone: 'normal', sec: 0 },
        title: (isWS ? 'Word Sprint' : 'Reply Rush') + (roundTxt ? ' · ' + roundTxt.slice(0, 14) : ''),
        sub: scoreTxt ? scoreTxt.slice(0, 18) : 'กำลังทำเวลา',
        canExpand: false
      };
    } else {
      wsSessionStart = 0;
      wsLastMode = '';
    }

    // Speaking Trainer active drill
    var stQuiz = D.querySelector('#app .st-card .vault-options');
    if (stQuiz) {
      var eb = ((D.querySelector('#app .st-card .st-eyebrow') || {}).textContent || '').trim();
      if (!spkSessionStart || spkLastHeader !== eb && !/^ข้อ/.test(spkLastHeader)) {
        if (!spkSessionStart) spkSessionStart = Date.now();
      }
      spkLastHeader = eb;
      var elSec = Math.floor((Date.now() - spkSessionStart) / 1000);
      return {
        kind: 'speaking',
        mode: 'speaking',
        clock: formatClock(elSec, false),
        title: eb ? eb.slice(0, 26) : 'Speaking Drill',
        sub: 'ฝึกตอบไว',
        canExpand: false
      };
    } else {
      spkSessionStart = 0;
      spkLastHeader = '';
    }

    return null;
  }

  function isFlagged(flags, idx, qid) {
    if (!flags) return false;
    if (Array.isArray(flags)) {
      return Boolean((qid != null && flags.indexOf(qid) >= 0) || flags[idx]);
    }
    return Boolean(flags[idx] || (qid != null && flags[qid]));
  }

  function renderDrawer(snap) {
    if (!expanded || !snap || !snap.canExpand) return '';
    if (snap.kind === 'mock' && snap.raw) {
      var r = snap.raw;
      var rQs = Array.isArray(r.qs) ? r.qs : (Array.isArray(r.items) ? r.items : []);
      var curIdx = Number.isInteger(r.index) ? r.index : (Number(r.i) || 0);
      var p = snap.pacing || {};
      var flags = r.flagged || {};
      var ans = r.answers || {};
      var dots = '';
      for (var i = 0; i < rQs.length; i++) {
        var qi = rQs[i];
        var cls = 'tg-is-dot';
        if (i === curIdx) cls += ' is-cur';
        if ((qi && qi.id != null && Number.isInteger(ans[qi.id])) || ans[i] !== undefined) cls += ' is-done';
        if (isFlagged(flags, i, qi && qi.id)) cls += ' is-flag';
        dots += '<button type="button" class="' + cls + '" data-island-act="goto" data-idx="' + i + '" aria-label="ไปข้อ ' + (i + 1) + '">' + (i + 1) + '</button>';
      }
      var curQ = rQs[curIdx];
      var curFlagged = isFlagged(flags, curIdx, curQ && curQ.id);
      var hasFlagApi = typeof W.V17_toggleFlag === 'function' || typeof W.VLT_toggleFlag === 'function';
      return '<div class="tg-island-drawer" role="region" aria-label="แผงควบคุมข้อสอบ">' +
        '<div class="tg-is-dr-head">' +
          '<div><b>' + esc(p.partLabel || 'TGAT1 Mock Exam') + '</b><small>' + esc(p.paceLabel || '') + ' · เฉลี่ยเหลือ ' + esc(p.secPerLeftQ || 60) + ' วิ/ข้อ</small></div>' +
          '<span class="tg-is-pace ' + esc(p.paceStatus || 'on-track') + '">' + esc(p.pct || 0) + '%</span>' +
        '</div>' +
        '<div class="tg-is-bar"><i style="width:' + Math.min(100, Math.max(0, Number(p.pct) || 0)) + '%"></i></div>' +
        '<div class="tg-is-dots" aria-label="ข้ามไปยังข้อที่ต้องการ">' + dots + '</div>' +
        '<div class="tg-is-actions">' +
          '<button type="button" class="tg-is-btn" data-island-act="next-unanswered">ข้ามไปข้อถัดไปที่ยังไม่ทำ</button>' +
          (hasFlagApi ? '<button type="button" class="tg-is-btn" data-island-act="flag">' + (curFlagged ? '★ เลิกปักหมุด' : '☆ ปักหมุดข้อนี้') + '</button>' : '') +
          '<button type="button" class="tg-is-btn danger" data-island-act="submit-mock">ส่งข้อสอบ</button>' +
        '</div>' +
      '</div>';
    }
    if (snap.kind === 'sprint' && snap.raw) {
      var sr = snap.raw;
      return '<div class="tg-island-drawer" role="region" aria-label="สถานะ Sprint">' +
        '<div class="tg-is-dr-head">' +
          '<div><b>TGAT1 90s Sprint</b><small>ตอบไว 90 วินาที · เฉพาะโจทย์สั้น Speaking & Grammar</small></div>' +
          '<span class="tg-is-pace ahead">' + esc(Object.keys(sr.answers || {}).length) + ' ข้อ</span>' +
        '</div>' +
        '<div class="tg-is-actions">' +
          '<button type="button" class="tg-is-btn" data-island-act="close">กลับไปทำต่อ</button>' +
          '<button type="button" class="tg-is-btn danger" data-island-act="finish-vlt">จบและดูสรุป</button>' +
        '</div>' +
      '</div>';
    }
    if (snap.kind === 'reading') {
      return '<div class="tg-island-drawer" role="region" aria-label="สถานะการจับเวลาอ่าน">' +
        '<div class="tg-is-dr-head">' +
          '<div><b>Reading Pace Target</b><small>มาตรฐาน TGAT1 Reading: ควรจบภายใน 1:30 ต่อข้อ</small></div>' +
        '</div>' +
        '<div class="tg-is-actions">' +
          '<button type="button" class="tg-is-btn" data-island-act="scroll-passage">เลื่อนดูบทความ</button>' +
          '<button type="button" class="tg-is-btn" data-island-act="scroll-question">เลื่อนดูคำถาม</button>' +
          '<button type="button" class="tg-is-btn" data-island-act="open-ai">ถาม AI ติวเตอร์</button>' +
        '</div>' +
      '</div>';
    }
    return '';
  }

  function computeStructureKey(snap) {
    if (!snap) return '';
    if (!expanded) return 'c|' + snap.kind + '|' + snap.title + '|' + snap.sub + '|' + (snap.clock && snap.clock.tone || 'normal');
    if (snap.kind === 'mock' && snap.raw) {
      var r = snap.raw;
      var rQs = Array.isArray(r.qs) ? r.qs : (Array.isArray(r.items) ? r.items : []);
      var curIdx = Number.isInteger(r.index) ? r.index : (Number(r.i) || 0);
      var flagCount = Object.keys(r.flagged || {}).length;
      return 'e|mock|' + curIdx + '|' + snap.sub + '|' + flagCount + '|' + (r.flagged && r.flagged[curIdx] ? 1 : 0) + '|' + rQs.length;
    }
    return 'e|' + snap.kind + '|' + snap.title + '|' + snap.sub;
  }

  function renderNow(forceRebuild) {
    var root = ensureRoot();
    var snap = detectSnapshot();
    activeSnapshot = snap;
    if (!snap) {
      expanded = false;
      lastRenderKey = '';
      root.hidden = true;
      root.innerHTML = '';
      D.documentElement.removeAttribute('data-island-active');
      return;
    }

    D.documentElement.setAttribute('data-island-active', '1');
    root.hidden = false;

    var key = computeStructureKey(snap);
    var pillEl = root.querySelector('.tg-island-pill');
    if (!forceRebuild && pillEl && key === lastRenderKey) {
      var timeEl = pillEl.querySelector('.tg-is-time');
      if (timeEl && snap.clock && timeEl.textContent !== snap.clock.text) {
        timeEl.textContent = snap.clock.text;
      }
      var nextTone = snap.clock ? snap.clock.tone : 'normal';
      pillEl.className = 'tg-island-pill tone-' + nextTone + (expanded ? ' is-open' : '');
      return;
    }

    lastRenderKey = key;
    var tone = snap.clock ? snap.clock.tone : 'normal';
    var chev = snap.canExpand ? '<span class="tg-is-chev" aria-hidden="true">' + (expanded ? '▴' : '▾') + '</span>' : '';
    var pillHtml =
      '<button type="button" class="tg-island-pill tone-' + esc(tone) + (expanded ? ' is-open' : '') + '" data-island-act="' + (snap.canExpand ? 'toggle' : 'close') + '" aria-expanded="' + (expanded ? 'true' : 'false') + '">' +
        '<span class="tg-is-dotline" aria-hidden="true"></span>' +
        '<span class="tg-is-time">' + esc(snap.clock.text) + '</span>' +
        '<span class="tg-is-sep" aria-hidden="true">·</span>' +
        '<span class="tg-is-meta"><b>' + esc(snap.title) + '</b><small>' + esc(snap.sub) + '</small></span>' +
        chev +
      '</button>';

    root.innerHTML = pillHtml + renderDrawer(snap);
  }

  function sync() {
    renderNow(true);
  }

  function boot() {
    ensureRoot();
    renderNow(true);
    if (!pollTimer) {
      pollTimer = setInterval(function () {
        if (D.hidden) return;
        // Fast bail-out if nothing timed is open, only full render when active or transitioning off
        var next = detectSnapshot();
        if (next || activeSnapshot) renderNow(false);
      }, 450);
    }
    W.addEventListener('hashchange', function () { expanded = false; renderNow(true); });
  }

  if (D.readyState === 'loading') {
    D.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  W.TGAT1Island = Object.freeze({
    sync: sync,
    collapse: function () { expanded = false; renderNow(); },
    isActive: function () { return !!activeSnapshot; }
  });
})(window, document);
