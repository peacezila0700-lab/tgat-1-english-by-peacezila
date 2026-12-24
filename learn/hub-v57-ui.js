/* TGAT1 Learning Hub v57 Interactive UI & Arenas
 * Powers:
 *  - Booster Chapters (37-48) overview & full interactive sessions
 *  - 12 Simulated Mini-TGAT1 Checkpoints (15 Qs · 15:00 countdown · 7 Speaking + 4 TC + 4 RC)
 *  - 2-Choice Showdown Arena (final 2-choice decision trainer)
 *  - Wrong-Choice Reverse Engineering Arena ("Why is distractor X wrong?")
 *  - Exam Choice-Cluster Drill (curated synonym/antonym/confusable choice families)
 *  - 48-Hour Post-Chapter Micro-Verification (3-item long-term mastery lock)
 *  - 6-Genre Reading Explorer (maps all 32 passages)
 * Zero inline on*= handlers (100% CSP-compliant via TGAT1Delegate data-act="call").
 */
(function (root) {
  'use strict';
  var W = root || (typeof window !== 'undefined' ? window : globalThis);
  var D = W.document;
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };
  var callAct = function (fn, args) {
    return 'data-act="call" data-fn="TGAT1HubV57UI.' + esc(fn) + '"' + (args ? ' data-args="' + esc(JSON.stringify(args)) + '"' : '');
  };

  var RUN = null;
  var TIMER_ID = 0;

  function stopTimer() {
    if (TIMER_ID) {
      clearInterval(TIMER_ID);
      TIMER_ID = 0;
    }
  }

  function appEl() {
    return D ? D.getElementById('app') : null;
  }

  function setChrome(title) {
    try {
      if (typeof W.STUDIO_PAGE !== 'undefined') W.STUDIO_PAGE = 'hub';
      if (typeof W.studioUpdateChrome === 'function') W.studioUpdateChrome('hub');
      var t = D && D.getElementById('studioTitle');
      if (t && title) t.textContent = title;
    } catch (_) {}
  }

  function scrollTop() {
    try { W.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  function ensureBankThen(fn) {
    var needBank = !(Array.isArray(W.VLT_BANK) && W.VLT_BANK.length > 0) && typeof W.VLT_ensureBank === 'function';
    var needVocab = !W.__vocabLoaded && !(W.STUDIO_DATA && Array.isArray(W.STUDIO_DATA.words) && W.STUDIO_DATA.words.length > 3000) && typeof W.studioEnsureVocab === 'function';
    if (!needBank && !needVocab) {
      if (W.TGAT1_EXAM_PACK_V56 && typeof W.TGAT1_EXAM_PACK_V56.mergeVocabBoost === 'function') {
        try { W.TGAT1_EXAM_PACK_V56.mergeVocabBoost(); } catch (_) {}
      }
      return fn();
    }
    var el = appEl();
    if (el) el.innerHTML = '<div class="st-card lh-card" role="status">กำลังคัดชุดข้อสอบประจำวันให้…</div>';
    var jobs = [];
    if (needBank) jobs.push(Promise.resolve().then(function () { return W.VLT_ensureBank(); }).catch(function () {}));
    if (needVocab) jobs.push(Promise.resolve().then(function () { return W.studioEnsureVocab(); }).catch(function () {}));
    Promise.all(jobs).then(function () {
      if (W.TGAT1_EXAM_PACK_V56 && typeof W.TGAT1_EXAM_PACK_V56.mergeVocabBoost === 'function') {
        try { W.TGAT1_EXAM_PACK_V56.mergeVocabBoost(); } catch (_) {}
      }
      fn();
    }).catch(fn);
  }

  function fmtTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function shuffleOpts(item) {
    var opts = Array.isArray(item.opts) ? item.opts.slice() : [];
    var order = opts.map(function (_, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = order[i]; order[i] = order[j]; order[j] = tmp;
    }
    return Object.assign({}, item, {
      opts: order.map(function (idx) { return opts[idx]; }),
      ans: order.indexOf(Number(item.ans) || 0)
    });
  }

  /* ------------------------------------------------------------------ 1) Integrated Chapter Drill / Boss Arena (Unified 1..28) */
  function openLab(chapterNo) {
    stopTimer();
    RUN = null;
    ensureBankThen(function () {
      var V = W.TGAT1HubV57;
      var el = appEl();
      if (!V || !el) return;
      var maxCh = (V && V.TOTAL_CHAPTERS) || 30;
      var u = Math.max(1, Math.min(maxCh, Number(chapterNo) || 1));
      var session = V.buildLabSession(u, W);
      if (!session) return;
      var meta = session.meta;
      var st = V.getState();
      var doneRec = (st.chapterDone && st.chapterDone[String(u)]) || (st.labDone && st.labDone[String(u)]) || null;
      var formula = meta.clozeFormula || V.getClozeFormulaForConcepts(meta.concepts);
      setChrome('วันที่ ' + u + '/' + maxCh + ' · ' + (meta.worldShort || meta.archetypeMeta.short));

      var primedHtml = session.primedWords.length
        ? '<div class="lh-vocab-words u-mt-8">' + session.primedWords.slice(0, 10).map(function (w) {
            return '<button type="button" class="lh-vocab-word" data-act="vocab-open-term" data-arg="' + esc(w.w) + '"><b lang="en">' + esc(w.w) + '</b><small>' + esc(w.th || w.pos || '') + '</small></button>';
          }).join('') + '</div>'
        : '';

      var passagesHtml = session.passages.length
        ? '<ul class="lh-list u-mt-8">' + session.passages.map(function (p) {
            return '<li><span><b lang="en">' + esc(p.title) + '</b> <small>· ' + esc(p.genre || p.format || '') + ' (' + ((p.items && p.items.length) || 0) + ' ข้อ)</small></span>' +
              (p.source === 'reading-extended' ? '<button type="button" class="st-btn ghost small" data-act="hub" data-fn="reading" data-args="' + esc(JSON.stringify([p.id])) + '">เปิดอ่านเต็มเรื่อง →</button>' : '') +
              '</li>';
          }).join('') + '</ul>'
        : '';

      var hookText = (W.TGAT1HumanCraft && typeof W.TGAT1HumanCraft.getChapterHook === 'function')
        ? W.TGAT1HumanCraft.getChapterHook(u)
        : '';
      var drillScope = ({ functional: 'all', speaking: 'phrasal', phrasal: 'phrasal', polysemy: 'polysemy', cluster: 'bridge', confused: 'bridge', frame: 'frame', nuance: 'polysemy', env_health: 'all', psych_tech: 'all', opinion: 'all' })[meta.vocabGroup] || 'all';

      el.innerHTML =
        '<div class="lh-top"><button type="button" class="st-btn ghost small" data-act="hub" data-fn="open">← กลับหน้าเรียน</button></div>' +
        '<section class="st-card lh-card" data-world="' + esc(meta.worldId || 'w1') + '">' +
          '<div class="lh-v57-meta-line">' +
            '<span>วันที่ ' + u + '/' + maxCh + '</span><span aria-hidden="true">·</span>' +
            '<span>' + esc(meta.worldShort || meta.archetypeMeta.label) + '</span><span aria-hidden="true">·</span>' +
            '<span class="lh-v57-val">' + esc(meta.scoreValue.label) + '</span>' +
          '</div>' +
          '<h1 class="st-title u-mt-6">' + esc(meta.title) + '</h1>' +
          '<p class="lh-mini u-mt-6">โจทย์ฝึกตรงบท <b>' + session.items.length + ' ข้อ</b> · คลังศัพท์ประจำบท <b>' + session.allocatedWordCount + ' คำ</b>' + (doneRec ? ' · สูงสุด <b>' + doneRec.bestPct + '%</b>' : '') + '</p>' +
          (hookText ? '<div class="hc-hook u-mt-10"><span class="hc-hook-lbl">ทริคจำพี่ติว</span><p>' + esc(hookText) + '</p></div>' : '') +
          '<div class="lh-actions u-mt-12">' +
            '<button type="button" class="st-btn" ' + callAct('startLab', [u]) + '>เริ่มฝึกบทที่ ' + u + ' (' + session.items.length + ' ข้อ) →</button>' +
          '</div>' +
          '<div class="hc-link-list u-mt-10">' +
            (W.TGAT1_CORPUS_DRILL ? '<button type="button" class="hc-link-row" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="' + esc(JSON.stringify([drillScope, 20, 'mixed'])) + '"><span><b>ตะลุยโจทย์คลังศัพท์ตรงบทนี้</b><small>สุ่ม 20 ข้อจากคลังศัพท์และคำเชื่อมที่เกี่ยวข้อง</small></span><span aria-hidden="true">›</span></button>' : '') +
            '<button type="button" class="hc-link-row" ' + callAct('startShowdownArena', [8]) + '><span><b>วัดใจ 2 ช้อยส์สุดท้าย</b><small>ตัด 2 ข้อผิดชัดให้ก่อน เหลือเฉพาะคู่ที่ใกล้กัน</small></span><span aria-hidden="true">›</span></button>' +
            '<button type="button" class="hc-link-row" ' + callAct('startReverseEngArena', [6]) + '><span><b>เช็กจุดผิดช้อยส์หลอก</b><small>ฝึกดูให้ออกว่าตัวลวงพลาดตรงจุดไหน</small></span><span aria-hidden="true">›</span></button>' +
          '</div>' +
          (W.TGAT1HubMiniGames ? W.TGAT1HubMiniGames.renderDayGameArenaHtml(u, { embedded: true }) : '') +
          (W.TGAT1Speaking30D ? W.TGAT1Speaking30D.renderDecoderDrawerHtml(u) : '') +
          '<h2 class="lh-h">สิ่งที่ได้จากบทนี้</h2>' +
          '<ul class="lh-obj">' + (meta.obj || []).map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>' +
          '<div class="lh-v57-formula u-mt-10">' +
            '<div class="lh-v57-formula-head">จุดเช็กไวหน้า–หลังช่องว่าง (5 วินาที)</div>' +
            '<p class="lh-mini"><b>หน้าช่อง:</b> ' + esc(formula.before) + '</p>' +
            '<p class="lh-mini"><b>หลังช่อง:</b> ' + esc(formula.after) + '</p>' +
            '<p class="lh-mini"><b>วิธีตัดช้อยส์:</b> ' + esc(formula.elim) + '</p>' +
          '</div>' +
          (primedHtml ? '<h2 class="lh-h">ดูคำยากก่อนอ่าน (ศัพท์ที่เจอในบทนี้)</h2>' + primedHtml : '') +
          (passagesHtml ? '<h2 class="lh-h">บทความเต็มที่เชื่อมกับบทนี้</h2>' + passagesHtml : '') +
        '</section>';
      scrollTop();
    });
  }

  function startLab(chapterNo) {
    ensureBankThen(function () {
      var V = W.TGAT1HubV57;
      if (!V) return;
      var maxCh = (V && V.TOTAL_CHAPTERS) || 30;
      var u = Math.max(1, Math.min(maxCh, Number(chapterNo) || 1));
      var session = V.buildLabSession(u, W);
      if (!session || !session.items.length) return;
      startRun({
        kind: 'lab',
        unit: u,
        title: 'วันที่ ' + u + '/' + maxCh + ' · ' + session.meta.title,
        subtitle: (session.meta.worldShort || session.meta.archetypeMeta.label) + ' · มูลค่า ' + session.meta.scoreValue.label,
        items: session.items.map(function (it) { return it.t === 'showdown' || it.t === 'reveng' ? it : shuffleOpts(it); }),
        timedSec: 0
      });
    });
  }

  /* ------------------------------------------------------------------ 1B) 100% Full-Pool Chapter Bank Runner (Written + 9,800+ Corpus = 12,400+ total) */
  function startChapterBank(chapterNo, mode, count) {
    ensureBankThen(function () {
      var V = W.TGAT1HubV57;
      if (!V) return;
      var maxCh = (V && V.TOTAL_CHAPTERS) || 30;
      var u = Math.max(1, Math.min(maxCh, Number(chapterNo) || 1));
      var m = String(mode || 'next');
      var lim = Number(count) || (m === 'heavy' || m === 'mega' || m === 'global-mega' ? 30 : 15);
      var meta = V.getChapterMeta ? V.getChapterMeta(u, W) : null;
      var isVocab = m === 'vocab';
      var isMega = m === 'mega';
      var isGlobal = m === 'global-mega';
      var items = isGlobal
        ? (V.buildGlobalMegaRound ? V.buildGlobalMegaRound(lim, W) : [])
        : (isMega
          ? (V.buildChapterMegaRound ? V.buildChapterMegaRound(u, lim, W) : [])
          : (isVocab
            ? (V.buildChapterVocabRound ? V.buildChapterVocabRound(u, lim, W) : [])
            : (V.buildChapterPracticeRound ? V.buildChapterPracticeRound(u, m === 'heavy' ? 'next' : m, lim, W) : [])));
      if (!items.length) return;
      var modeLabel = isGlobal
        ? 'ชุดคละหัวกะทิ TGAT1 (คัดจากคลัง 9,800+ & ข้อสอบจริง)'
        : (isMega
          ? 'ชุดคัดพิเศษประจำวัน (ข้อสอบจริง + หัวกะทิคลัง 9,800+)'
          : (isVocab
            ? 'คัดหัวกะทิคลัง 9,800+ ประจำวัน (Cloze · คำหลายความหมาย · กริยาวลี)'
            : (m === 'wrong' ? 'ซ่อมข้อที่เคยพลาด' : (m === 'heavy' ? 'ชุดข้อสอบจริง 30 ข้อ' : 'ชุดข้อสอบจริง 15 ข้อ'))));
      startRun({
        kind: isGlobal ? 'global-mega' : (isMega ? 'ch-mega' : (isVocab ? 'ch-vocab' : 'ch-bank')),
        mode: m,
        reqCount: lim,
        unit: isGlobal ? 0 : u,
        title: isGlobal ? modeLabel : ('วันที่ ' + u + '/' + maxCh + ' · ' + modeLabel),
        subtitle: isGlobal
          ? ('คัดเฉพาะตัวออกสอบบ่อยสุด (' + items.length + ' ข้อใหม่ไม่ซ้ำ)')
          : ((meta ? meta.title + ' · CEFR ' + meta.cefr : '') + ' (' + items.length + ' ข้อ)'),
        items: items.map(shuffleOpts),
        timedSec: 0
      });
    });
  }

  function startGlobalMegaBank(count) {
    startChapterBank(1, 'global-mega', Number(count) || 30);
  }

  /* ------------------------------------------------------------------ 2) Mini-TGAT1 Checkpoint (15 Qs / 15 min) */
  function startMiniCheckpoint(cpNo) {
    ensureBankThen(function () {
      var V = W.TGAT1HubV57;
      if (!V) return;
      var cp = Math.max(1, Math.min(7, Number(cpNo) || 1));
      var items = V.buildMiniCheckpointItems(cp, W);
      if (!items.length) return;
      startRun({
        kind: 'checkpoint',
        cp: cp,
        title: 'Mini-TGAT1 Checkpoint ' + cp + ' (15 ข้อ · 15 นาที)',
        subtitle: 'สัดส่วนตรงข้อสอบจริง: Speaking 7 + Text Completion 4 + Reading 4',
        items: items.map(shuffleOpts),
        timedSec: 15 * 60
      });
    });
  }

  /* ------------------------------------------------------------------ 3) 2-Choice Showdown Arena */
  function startShowdownArena(count) {
    ensureBankThen(function () {
      var V = W.TGAT1HubV57;
      if (!V) return;
      var n = Math.max(4, Math.min(15, Number(count) || 10));
      var bank = Array.isArray(W.VLT_BANK) ? W.VLT_BANK : [];
      var sx = (W.TGAT1_STRUCTURE_EXTRA && Array.isArray(W.TGAT1_STRUCTURE_EXTRA.items)) ? W.TGAT1_STRUCTURE_EXTRA.items : [];
      var pool = [];
      bank.slice(0, 120).forEach(function (q) {
        if (q && Array.isArray(q.options) && q.options.length >= 4) {
          pool.push({ id: q.id, c: q.category || 'mixed', stem: q.prompt, ctx: q.context || '', opts: q.options, ans: q.answer, why: q.explanation || '' });
        }
      });
      sx.slice(0, 80).forEach(function (s) {
        if (s && Array.isArray(s.o) && s.o.length >= 4) {
          pool.push({ id: s.i, c: s.f || 'tc.structure', stem: s.s || s.prompt || s.p || '', ctx: s.ctx || '', opts: s.o, ans: s.a, why: s.w || s.h || '' });
        }
      });
      // Deterministic-ish shuffle
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      var items = [];
      for (var k = 0; k < pool.length && items.length < n; k++) {
        var sd = V.buildTwoChoiceShowdown(pool[k]);
        if (sd) items.push(Object.assign(sd, { tag: 'วัดใจ 2 ช้อยส์สุดท้าย' }));
      }
      if (!items.length) return;
      startRun({
        kind: 'showdown',
        title: 'วัดใจ 2 ช้อยส์สุดท้าย',
        subtitle: 'ตัด 2 ข้อผิดชัดให้แล้ว เหลือแค่ข้อถูกกับตัวหลอกที่ใกล้กันที่สุด',
        items: items,
        timedSec: 0
      });
    });
  }

  /* ------------------------------------------------------------------ 4) Wrong-Choice Reverse Engineering Arena */
  function startReverseEngArena(count) {
    ensureBankThen(function () {
      var V = W.TGAT1HubV57;
      if (!V) return;
      var n = Math.max(4, Math.min(12, Number(count) || 8));
      var sx = (W.TGAT1_STRUCTURE_EXTRA && Array.isArray(W.TGAT1_STRUCTURE_EXTRA.items)) ? W.TGAT1_STRUCTURE_EXTRA.items : [];
      var bank = Array.isArray(W.VLT_BANK) ? W.VLT_BANK : [];
      var pool = [];
      sx.slice(0, 60).forEach(function (s) {
        if (s && Array.isArray(s.o) && s.o.length >= 4) {
          pool.push({ id: s.i, c: s.f || 'tc.structure', stem: s.s || s.prompt || s.p || '', ctx: s.ctx || '', opts: s.o, ans: s.a, why: s.w || s.h || '' });
        }
      });
      bank.slice(0, 60).forEach(function (q) {
        if (q && Array.isArray(q.options) && q.options.length >= 4) {
          pool.push({ id: q.id, c: q.category || 'mixed', stem: q.prompt, ctx: q.context || '', opts: q.options, ans: q.answer, why: q.explanation || '' });
        }
      });
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      var items = [];
      for (var k = 0; k < pool.length && items.length < n; k++) {
        var re = V.buildReverseEngineeringCard(pool[k]);
        if (re) items.push(Object.assign(re, { tag: 'เช็กจุดผิดช้อยส์หลอก' }));
      }
      if (!items.length) return;
      startRun({
        kind: 'reveng',
        title: 'เช็กจุดผิดช้อยส์หลอก',
        subtitle: 'ดูเฉลยข้อถูกก่อน แล้วลองจับจุดว่าทำไมตัวหลอกข้อนี้ถึงใช้ไม่ได้',
        items: items,
        timedSec: 0
      });
    });
  }

  /* ------------------------------------------------------------------ 5) Exam Choice-Cluster Drill */
  function startChoiceClusterDrill() {
    var V = W.TGAT1HubV57;
    if (!V) return;
    var items = V.EXAM_CHOICE_CLUSTERS.map(function (cl) {
      return shuffleOpts({
        id: 'cl-' + cl.id,
        c: 'tc.vocab',
        tag: 'Exam Choice-Cluster · ' + cl.title,
        ctx: 'ชุดคำคู่ปรับในช้อยส์: ' + cl.words.map(function (w) { return w.w + ' (' + w.th + ')'; }).join(' · '),
        stem: cl.stem,
        opts: cl.opts.slice(),
        ans: cl.ans,
        why: cl.why
      });
    });
    startRun({
      kind: 'cluster',
      title: 'Exam Choice-Cluster Drill · ตระกูลช้อยส์คู่ปรับ TGAT1',
      subtitle: 'ฝึกแยกคำที่มักถูกวางเป็นช้อยส์ A-B-C-D ในข้อสอบข้อเดียวกัน',
      items: items,
      timedSec: 0
    });
  }

  /* ------------------------------------------------------------------ 6) 48-Hour Post-Chapter Verification */
  function startVerification(unitNo) {
    ensureBankThen(function () {
      var V = W.TGAT1HubV57;
      if (!V) return;
      var maxCh = (V && V.TOTAL_CHAPTERS) || 30;
      var u = Math.max(1, Math.min(maxCh, Number(unitNo) || 1));
      var items = [];
      var bank = Array.isArray(W.VLT_BANK) ? W.VLT_BANK : [];
      var sx = (W.TGAT1_STRUCTURE_EXTRA && Array.isArray(W.TGAT1_STRUCTURE_EXTRA.items)) ? W.TGAT1_STRUCTURE_EXTRA.items : [];
      var pd = W.TGAT1_PATH_DATA;
      var chMeta = V.getChapterMeta ? V.getChapterMeta(u, W) : null;
      var coreNo = (chMeta && chMeta.coreUnit) ? chMeta.coreUnit : (u <= 36 ? u : 0);
      var coreCh = (coreNo && pd && pd.chapters && pd.chapters[coreNo - 1]) || null;
      if (coreCh && coreCh.practice) {
        var refs = [].concat(coreCh.practice.g || [], coreCh.practice.s || [], coreCh.practice.r || []);
        refs.forEach(function (r) {
          if (items.length >= 3) return;
          if (r && r.src === 'bank' && typeof W.VLT_get === 'function') {
            var q = W.VLT_get(r.id);
            if (q && Array.isArray(q.options)) {
              items.push({ id: 'ver-' + q.id, c: r.c || q.category || 'mixed', tag: '48h Memory Lock · บทที่ ' + u, ctx: q.context || '', stem: q.prompt, opts: q.options.slice(), ans: q.answer, why: q.explanation || '' });
            }
          }
        });
      }
      for (var i = 0; i < sx.length && items.length < 3; i++) {
        var s = sx[(u * 7 + i * 3) % sx.length];
        if (s && Array.isArray(s.o)) {
          items.push({ id: 'ver-' + s.i, c: s.f || 'tc.structure', tag: '48h Memory Lock · บทที่ ' + u, ctx: s.ctx || '', stem: s.s || s.prompt || s.p || '', opts: s.o.slice(), ans: s.a, why: s.w || s.h || '' });
        }
      }
      for (var j = 0; j < bank.length && items.length < 3; j++) {
        var bq = bank[(u * 11 + j) % bank.length];
        if (bq && Array.isArray(bq.options)) {
          items.push({ id: 'ver-' + bq.id, c: bq.category || 'mixed', tag: '48h Memory Lock · บทที่ ' + u, ctx: bq.context || '', stem: bq.prompt, opts: bq.options.slice(), ans: bq.answer, why: bq.explanation || '' });
        }
      }
      if (!items.length) return;
      startRun({
        kind: 'verify48',
        unit: u,
        title: 'เช็กความจำหลัง 48 ชม. · บทที่ ' + u + ' (3 ข้อ)',
        subtitle: 'ผ่านอย่างน้อย 2/3 ข้อเพื่อล็อกสถานะ Verified Mastered ถาวร',
        items: items.slice(0, 3).map(shuffleOpts),
        timedSec: 0
      });
    });
  }

  /* ------------------------------------------------------------------ 7) 6-Genre Reading Explorer */
  function startGenreReading(genreId) {
    var V = W.TGAT1HubV57;
    if (!V) return;
    var g = String(genreId || 'functional');
    var gMeta = V.READING_GENRES.find(function (x) { return x.id === g; }) || V.READING_GENRES[0];
    var allP = V.getAllPassages ? V.getAllPassages(W) : V.getPassagesForChapter(34, W);
    var passages = allP.filter(function (p) { return V.classifyReadingGenre(p) === g; });
    if (!passages.length) passages = allP;
    var items = [];
    passages.slice(0, 2).forEach(function (p) {
      (p.items || []).slice(0, 4).forEach(function (it, idx) {
        items.push({
          id: it.id || ('gr-' + g + '-' + idx),
          c: it.type || 'rc.detail',
          tag: 'Genre Reading · ' + gMeta.label,
          ctx: p.title + '\n\n' + p.text,
          stem: it.prompt || '',
          opts: (it.options || []).slice(),
          ans: Number(it.answer) || 0,
          why: it.why || it.hint || ''
        });
      });
    });
    if (!items.length) return;
    startRun({
      kind: 'genre',
      genre: g,
      title: 'Genre Reading · ' + gMeta.label,
      subtitle: gMeta.tip,
      items: items.map(shuffleOpts),
      timedSec: 0
    });
  }

  /* ------------------------------------------------------------------ Unified Interactive Runner */
  function startRun(cfg) {
    stopTimer();
    RUN = {
      kind: cfg.kind,
      mode: cfg.mode || '',
      unit: cfg.unit || 0,
      cp: cfg.cp || 0,
      title: cfg.title,
      subtitle: cfg.subtitle || '',
      items: cfg.items,
      i: 0,
      ans: [],
      score: 0,
      partStats: { speaking: { k: 0, t: 0 }, tc: { k: 0, t: 0 }, rc: { k: 0, t: 0 } },
      timedSec: Number(cfg.timedSec) || 0,
      leftSec: Number(cfg.timedSec) || 0,
      onBreak: false,
      breaksTaken: [],
      elimMode: false,
      elim: {},
      showXRay: false,
      conf: '',
      toolsOpen: false,
      itemAt: Date.now()
    };
    if (RUN.timedSec > 0) {
      TIMER_ID = setInterval(function () {
        if (!RUN) { stopTimer(); return; }
        RUN.leftSec = Math.max(0, RUN.leftSec - 1);
        var elT = D && D.getElementById('lhV57Timer');
        if (elT) elT.textContent = fmtTime(RUN.leftSec);
        if (RUN.leftSec <= 0) {
          stopTimer();
          finishRun();
        }
      }, 1000);
    }
    renderRun();
    scrollTop();
  }

  function formatContextHtml(it) {
    if (!it || !it.ctx) return '';
    var raw = String(it.ctx || '').replace(/\r\n?/g, '\n').trim();
    if (!raw) return '';
    var V60 = W.TGAT1V60 || null;
    var catHint = String(it.part || it.c || '').toLowerCase();
    var hasMultiSpk = /(?:^|\n|[.?!'"]\s+)(?!Note\s*:|Tip\s*:|Example\s*:|Warning\s*:|Situation\s*:|Context\s*:|Setting\s*:)(?:[A-Z][a-z]{1,14}(?:\s+[A-Z][a-z]{1,10})?|Speaker\s*\d+|Person\s*[A-Z0-9]|[A-Z]):\s/.test(raw);
    var isDlg = /^speaking|^qr|^short|^long/.test(catHint) || hasMultiSpk;

    if (V60) {
      var targetBlank = typeof V60.extractTargetBlank === 'function' ? V60.extractTargetBlank(it.stem || '') : null;
      if (isDlg && typeof V60.formatDialogue === 'function') {
        var sliced = (catHint === 'short' && typeof V60.sliceShortConv === 'function')
          ? V60.sliceShortConv(raw, it.stem || '')
          : { focused: raw };
        return '<div class="lh-ctx lh-ctx-rich" lang="en" tabindex="0">' + V60.formatDialogue(sliced.focused || raw, targetBlank) + '</div>';
      }
      if (typeof V60.formatPassage === 'function') {
        var spots = typeof V60.extractRcSpotTerms === 'function' ? V60.extractRcSpotTerms(it.stem || '') : [];
        return '<div class="lh-ctx lh-ctx-rich" lang="en" tabindex="0">' + V60.formatPassage(raw, targetBlank, null, spots) + '</div>';
      }
    }

    // Fallback formatter (node tests or minimal boot)
    if (isDlg) {
      var sp = raw
        .replace(/((?:Situation|Context|Setting)\s*:[^\n]*?[.?!])\s+([A-Za-z][A-Za-z0-9 .'\-]{0,16}:)/g, '$1\n$2')
        .replace(/([.?!'"])\s+((?!Note\s*:|Tip\s*:|Example\s*:|Warning\s*:)(?:[A-Z][a-z]{1,14}(?:\s+[A-Z][a-z]{1,10})?|Speaker\s*\d+|Person\s*[A-Z0-9]|[A-Z])\s*:)/g, '$1\n$2');
      var lines = sp.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
      var spks = [];
      var turns = lines.map(function (ln) {
        if (/^(?:situation|context|setting)\s*:/i.test(ln)) return '<div class="v60-dlg-sit">' + esc(ln) + '</div>';
        var m = ln.match(/^([A-Za-z][A-Za-z0-9 .'\-]{0,20}):\s*(.*)$/);
        var spk = m ? m[1].trim() : '';
        var say = m ? m[2].trim() : ln;
        var sIdx = 0;
        if (spk) {
          sIdx = spks.indexOf(spk.toLowerCase());
          if (sIdx < 0) { spks.push(spk.toLowerCase()); sIdx = spks.length - 1; }
        }
        return '<div class="v60-turn ' + ((sIdx % 2) ? 'is-s2' : 'is-s1') + '">' +
          (spk ? '<span class="v60-spk is-spk' + (sIdx % 2) + '">' + esc(spk) + '</span>' : '') +
          '<span class="v60-say">' + esc(say) + '</span></div>';
      }).join('');
      return '<div class="lh-ctx lh-ctx-rich" lang="en" tabindex="0"><div class="v60-dlg" lang="en">' + turns + '</div></div>';
    }

    var blocks = raw.split(/\n{2,}/).map(function (b) { return b.trim(); }).filter(Boolean);
    var paras = [];
    blocks.forEach(function (blk) {
      if (blk.length < 230) { paras.push(blk); return; }
      var sents = blk.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [blk];
      if (sents.length <= 3) { paras.push(blk); return; }
      for (var i = 0; i < sents.length; i += 2) {
        paras.push(sents.slice(i, i + 2).map(function (s) { return s.trim(); }).filter(Boolean).join(' '));
      }
    });
    return '<div class="lh-ctx lh-ctx-rich" lang="en" tabindex="0"><div class="v60-read-body" lang="en">' +
      paras.map(function (p) { return '<p class="v60-para">' + esc(p) + '</p>'; }).join('') +
      '</div></div>';
  }

  function resumeFromBreak() {
    if (!RUN) return;
    RUN.onBreak = false;
    RUN.itemAt = Date.now();
    renderRun();
    scrollTop();
  }

  function renderRun() {
    var el = appEl();
    if (!el || !RUN) return;
    if (RUN.onBreak) {
      setChrome(RUN.title + ' · พักสายตา');
      var doneCount = RUN.i;
      var accNow = Math.round((RUN.score / Math.max(1, doneCount)) * 100);
      var pctDone = Math.round((doneCount / Math.max(1, RUN.items.length)) * 100);
      el.innerHTML =
        '<div class="lh-top">' +
          '<button type="button" class="st-btn ghost small" ' + callAct('exit') + '>← กลับ Learning Hub</button>' +
          '<span class="lh-count">ทำไปแล้ว ' + doneCount + ' / ' + RUN.items.length + ' ข้อ</span>' +
        '</div>' +
        '<section class="st-card lh-flow lh-rest-card" role="status" aria-live="polite">' +
          '<div class="lh-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pctDone + '"><i style="width:' + pctDone + '%"></i></div>' +
          '<div class="st-eyebrow u-mt-8">พักสายตา &amp; ฟื้นสมาธิ · ช่วงที่ ' + Math.max(1, Math.floor(doneCount / 10)) + '</div>' +
          '<h1 class="st-title u-mt-4">ทำไปแล้ว ' + doneCount + ' ข้อ (แม่น ' + accNow + '%)</h1>' +
          '<p class="lh-p">พักสายตาสัก 20 วินาที: ลองมองไกลออกไปจากหน้าจอสักครู่ กระพริบตาช้าๆ หรือจิบน้ำ ก่อนลุยอีกชุด จะช่วยให้สมองไม่ล้าและอ่านแม่นขึ้นใน iPad</p>' +
          '<div class="lh-actions u-mt-12">' +
            '<button type="button" class="st-btn" id="lhV57ResumeBreak" ' + callAct('resumeFromBreak') + '>พักพอแล้ว ลุยต่อข้อที่ ' + (doneCount + 1) + ' →</button>' +
            '<button type="button" class="st-btn ghost small" ' + callAct('exit') + '>พักแค่นี้ก่อน (ระบบบันทึกให้แล้ว)</button>' +
          '</div>' +
        '</section>';
      return;
    }
    var it = RUN.items[RUN.i];
    if (!it) { finishRun(); return; }
    var a = RUN.ans[RUN.i] || null;
    var done = Boolean(a && a.done);
    setChrome(RUN.title);

    var pct = Math.round((RUN.i / Math.max(1, RUN.items.length)) * 100);
    var timerHtml = RUN.timedSec > 0
      ? '<span class="lh-v57-timer" id="lhV57Timer" aria-live="off">' + fmtTime(RUN.leftSec) + '</span>'
      : '';

    var specialBox = '';
    if (it.t === 'showdown') {
      specialBox = '<div class="lh-v57-callout"><b>วัดใจ 2 ช้อยส์สุดท้าย:</b> ตัด 2 ข้อที่ผิดชัดออกให้แล้ว (' +
        esc((it.eliminated || []).join(' / ')) + ') — ลองเลือกข้อที่ตรงบริบทที่สุด</div>';
    } else if (it.t === 'reveng') {
      specialBox = '<div class="lh-v57-callout">' +
        '<div><b>คำตอบที่ถูก:</b> <span lang="en">' + esc(it.correctChoice) + '</span></div>' +
        '<div class="u-mt-4"><b>ตัวหลอกที่ต้องดู:</b> <span class="lh-v57-wrong-spot" lang="en">' + esc(it.wrongChoice) + '</span></div>' +
        '<div class="lh-mini u-mt-4">ตัวหลอกข้อนี้พลาดตรงไหน? เลือกเหตุผลด้านล่าง</div>' +
        '</div>';
    }

    var ctxHtml = formatContextHtml(it);

    var optsHtml = (it.opts || []).map(function (o, idx) {
      var isElim = !done && RUN.elim && RUN.elim[idx];
      var cls = '';
      if (done) {
        if (idx === it.ans) cls = 'ok';
        else if (idx === a.sel) cls = 'bad';
      } else if (isElim) {
        cls = 'lh-opt-elim';
      }
      var fn = (!done && RUN.elimMode) ? callAct('toggleElim', [idx]) : callAct('pick', [idx]);
      return '<button type="button" class="lh-opt ' + cls + '" ' + (done ? 'disabled' : '') + ' ' + fn + '>' +
        '<span class="lh-L">' + String.fromCharCode(65 + idx) + '</span>' +
        '<span class="lh-o"' + (/[ก-๙]/.test(o) ? '' : ' lang="en"') + '>' + esc(o) + '</span>' +
        (done && idx === it.ans ? '<span class="lh-mark">ถูก</span>' : (isElim ? '<span class="lh-mark">ตัดออก</span>' : '')) +
        '</button>';
    }).join('');

    var toolsDrawerHtml = !done
      ? '<details class="hc-tools lh-tools-fold u-mt-10"' + (RUN.toolsOpen ? ' open' : '') + '>' +
          '<summary>ตัวช่วยทำข้อสอบ (ตัดช้อยส์ · โครงสร้างประโยค · ความมั่นใจ)</summary>' +
          '<div class="hc-tools-body">' +
            '<div class="st-inline">' +
              '<span class="hc-muted">มั่นใจแค่ไหน:</span>' +
              [['sure', 'ชัวร์'], ['unsure', 'ลังเล'], ['guess', 'เดา']].map(function (c) {
                return '<button type="button" class="st-btn ' + (RUN.conf === c[0] ? '' : 'ghost') + ' small" ' + callAct('setConf', [c[0]]) + '>' + c[1] + '</button>';
              }).join('') +
            '</div>' +
            '<div class="st-inline u-mt-8">' +
              '<button type="button" class="st-btn ' + (RUN.elimMode ? 'secondary' : 'ghost') + ' small" ' + callAct('toggleElimMode') + '>' + (RUN.elimMode ? '✓ ปิดโหมดตัดช้อยส์' : '✕ ตัดช้อยส์') + '</button>' +
              '<button type="button" class="st-btn ' + (RUN.showXRay ? 'secondary' : 'ghost') + ' small" ' + callAct('toggleXRay') + '>' + (RUN.showXRay ? '✓ ปิด X-Ray' : '🔍 X-Ray โครงสร้าง') + '</button>' +
            '</div>' +
          '</div>' +
        '</details>'
      : '';

    var stemHtml = (RUN.showXRay && W.TGAT1HubLabs && typeof W.TGAT1HubLabs.renderXRayHtml === 'function')
      ? W.TGAT1HubLabs.renderXRayHtml(it.stem || '')
      : esc(it.stem || '');

    var fbHeadline = done
      ? ((W.TGAT1HumanCraft && typeof W.TGAT1HumanCraft.pickHumanFeedback === 'function')
          ? W.TGAT1HumanCraft.pickHumanFeedback({ ok: a.ok, streak: RUN.streak || 0, elapsedSec: a.elapsedSec || 0, seed: RUN.i + RUN.score })
          : (a.ok ? 'ถูกต้อง' : 'ยังไม่ถูก'))
      : '';
    var wrongListHtml = (done && Array.isArray(it.wrong) && it.wrong.some(Boolean))
      ? '<details class="v60-exp-others u-mt-8"><summary>ดูเหตุผลที่ตัวเลือกอื่นผิด</summary><ul>' +
          (it.opts || []).map(function (o, idx) {
            return (idx !== it.ans && it.wrong[idx])
              ? '<li><b>' + String.fromCharCode(65 + idx) + '.</b> ' + esc(it.wrong[idx]) + '</li>'
              : '';
          }).join('') +
        '</ul></details>'
      : '';
    var fbHtml = done
      ? '<div class="lh-fb ' + (a.ok ? 'good' : 'bad') + '" role="status" id="lhV57Fb">' +
          '<b>' + esc(fbHeadline) + '</b>' +
          (it.why ? '<p>' + esc(it.why) + '</p>' : '') +
          wrongListHtml +
          (!a.ok && a.autoCause ? '<p class="lh-mini u-mt-6">เก็บจุดนี้ไว้ทวนให้แล้ว: <b>' + esc(a.autoCause.label) + '</b></p>' : '') +
        '</div>'
      : '';

    el.innerHTML =
      '<div class="lh-top">' +
        '<button type="button" class="st-btn ghost small" ' + callAct('exit') + '>← กลับ Learning Hub</button>' +
        '<div class="st-inline">' + timerHtml + '<span class="lh-count">ข้อ ' + (RUN.i + 1) + ' / ' + RUN.items.length + '</span></div>' +
      '</div>' +
      '<section class="st-card lh-q lh-flow" aria-live="polite">' +
        '<div class="lh-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>' +
        '<div class="lh-v57-meta-line">' +
          '<span>' + esc(it.partLabel || it.tag || RUN.title) + '</span>' +
          (RUN.subtitle ? '<span aria-hidden="true">·</span><span>' + esc(RUN.subtitle) + '</span>' : '') +
        '</div>' +
        ctxHtml +
        '<h2 class="lh-stem"' + (/[ก-๙]/.test(it.stem || '') ? '' : ' lang="en"') + '>' + stemHtml + '</h2>' +
        specialBox +
        toolsDrawerHtml +
        '<div class="lh-opts">' + optsHtml + '</div>' +
        fbHtml +
      '</section>' +
      (done
        ? '<div class="lh-next-dock">' +
            '<span class="lh-next-dock-msg ' + (a.ok ? 'is-ok' : 'is-bad') + '">' +
              (a.ok ? '✓ ถูกต้อง!' : '✗ เฉลย: ' + String.fromCharCode(65 + Number(it.ans))) +
            '</span>' +
            '<button type="button" class="st-btn" id="lhV57Next" ' + callAct('next') + '>' + (RUN.i < RUN.items.length - 1 ? 'ข้อถัดไป →' : 'สรุปคะแนน →') + '</button>' +
          '</div>'
        : '');
  }

  function pick(idx) {
    if (!RUN) return;
    if (RUN.ans[RUN.i] && RUN.ans[RUN.i].done) return;
    var it = RUN.items[RUN.i];
    if (!it) return;
    var sel = Number(idx);
    var ok = sel === Number(it.ans);
    if (ok) {
      RUN.score++;
      RUN.streak = (RUN.streak || 0) + 1;
    } else {
      RUN.streak = 0;
    }
    if (it.part && RUN.partStats[it.part]) {
      RUN.partStats[it.part].t++;
      if (ok) RUN.partStats[it.part].k++;
    }
    var elapsedSec = Math.max(1, Math.round((Date.now() - (RUN.itemAt || Date.now())) / 1000));
    var autoCause = null;
    // Silent Autopilot & Learning Hub sync
    try {
      var usedConf = RUN.conf || 'unsure';
      if (W.TGAT1HubScience && typeof W.TGAT1HubScience.observeQuestionOutcome === 'function') {
        var obs = W.TGAT1HubScience.observeQuestionOutcome({
          ok: ok,
          cat: it.c || 'tc.vocab',
          elapsedSec: elapsedSec,
          conf: usedConf,
          stem: it.stem || '',
          selectedText: (it.opts && it.opts[sel]) || '',
          answerText: (it.opts && it.opts[it.ans]) || '',
          why: it.why || '',
          isLongReading: Boolean(it.ctx && String(it.ctx).length >= 220)
        }, W);
        if (obs && obs.autoCause) autoCause = obs.autoCause;
      }
      if (W.TGAT1Hub && typeof W.TGAT1Hub.syncExternalResult === 'function') {
        W.TGAT1Hub.syncExternalResult({
          ok: ok,
          category: it.c || 'tc.vocab',
          source: 'v57-' + RUN.kind,
          selected: (it.opts && it.opts[sel]) || '',
          answer: (it.opts && it.opts[it.ans]) || '',
          why: it.why || ''
        });
      }
      if ((!ok || (RUN.conf === 'sure' && !ok)) && W.TGAT1Hub && typeof W.TGAT1Hub.recordStealthMiss === 'function') {
        W.TGAT1Hub.recordStealthMiss(it.c || it.part || 'tc.vocab', false, it.word || '');
      }
      if ((RUN.kind === 'ch-bank' || RUN.kind === 'ch-vocab' || RUN.kind === 'ch-mega' || RUN.kind === 'global-mega') && W.TGAT1HubV57 && typeof W.TGAT1HubV57.recordBankAnswer === 'function') {
        var targetUnit = Number(it.dayOrigin || RUN.unit) || 1;
        var pType = (RUN.kind === 'ch-vocab' || it.poolType === 'vocab') ? 'vocab' : 'written';
        W.TGAT1HubV57.recordBankAnswer(targetUnit, it.id, ok, pType);
      }
    } catch (_) {}

    RUN.ans[RUN.i] = { sel: sel, ok: ok, done: true, autoCause: autoCause, elapsedSec: elapsedSec };
    renderRun();
  }

  function toggleElimMode() {
    if (!RUN || (RUN.ans[RUN.i] && RUN.ans[RUN.i].done)) return;
    RUN.toolsOpen = true;
    RUN.elimMode = !RUN.elimMode;
    renderRun();
  }

  function toggleElim(idx) {
    if (!RUN || (RUN.ans[RUN.i] && RUN.ans[RUN.i].done)) return;
    RUN.toolsOpen = true;
    RUN.elim = RUN.elim || {};
    var k = Number(idx);
    RUN.elim[k] = !RUN.elim[k];
    renderRun();
  }

  function toggleXRay() {
    if (!RUN) return;
    RUN.toolsOpen = true;
    RUN.showXRay = !RUN.showXRay;
    renderRun();
  }

  function setConf(c) {
    if (!RUN || (RUN.ans[RUN.i] && RUN.ans[RUN.i].done)) return;
    RUN.toolsOpen = true;
    RUN.conf = (c === 'sure' || c === 'unsure' || c === 'guess') ? c : 'unsure';
    renderRun();
  }

  function next() {
    if (!RUN) return;
    if (RUN.onBreak) {
      resumeFromBreak();
      return;
    }
    if (RUN.i < RUN.items.length - 1) {
      var nextIdx = RUN.i + 1;
      if (RUN.timedSec === 0 && RUN.items.length >= 12 && nextIdx < RUN.items.length && nextIdx % 10 === 0 && RUN.breaksTaken.indexOf(nextIdx) < 0) {
        RUN.breaksTaken.push(nextIdx);
        RUN.i = nextIdx;
        RUN.onBreak = true;
        RUN.elimMode = false;
        RUN.elim = {};
        RUN.conf = '';
        renderRun();
        scrollTop();
        return;
      }
      RUN.i = nextIdx;
      RUN.elimMode = false;
      RUN.elim = {};
      RUN.conf = '';
      RUN.itemAt = Date.now();
      renderRun();
      scrollTop();
      return;
    }
    finishRun();
  }

  function finishRun() {
    stopTimer();
    var r = RUN;
    RUN = null;
    if (!r) return exit();
    var el = appEl();
    if (!el) return;
    var V = W.TGAT1HubV57;
    var maxCh = (V && V.TOTAL_CHAPTERS) || 30;
    var total = Math.max(1, r.items.length);
    var pct = Math.round((r.score / total) * 100);
    var summaryNote = '';
    var dayResult = null;

    if (V) {
      if ((r.kind === 'lab' || r.kind === 'booster' || r.kind === 'ch-bank' || r.kind === 'ch-mega') && r.unit >= 1 && total >= 10 && typeof V.recordDayAttempt === 'function') {
        dayResult = V.recordDayAttempt(r.unit, pct);
      }
      if ((r.kind === 'lab' || r.kind === 'booster') && r.unit >= 1) {
        V.markLabDone(r.unit, r.score, total);
        var starsTxt = dayResult ? (dayResult.stars === 3 ? '★★★' : dayResult.stars === 2 ? '★★☆' : dayResult.stars === 1 ? '★☆☆' : '') : '';
        summaryNote = dayResult && dayResult.passed
          ? 'ผ่านวันที่ ' + r.unit + '/' + maxCh + ' ' + starsTxt + (dayResult.unlockedNext ? ' · ปลดล็อกวันที่ ' + dayResult.unlockedNext + ' แล้ว!' : ' · พิชิตครบ 30 วันแล้ว!')
          : 'ได้ ' + pct + '% (เกณฑ์ปลดล็อกวันที่ถัดไปคือ ≥ 75%) — กดซ่อมจุดที่พลาดแล้วลองอีกรอบได้เลย';
      } else if (r.kind === 'checkpoint' && r.cp >= 1) {
        V.saveMiniCheckpointResult(r.cp, r.score, total, r.partStats);
        summaryNote = 'เทียบสเกล TGAT1 เต็ม 100 ของชุด ' + r.cp + ' ประมาณ ' + pct + '/100 คะแนน';
      } else if (r.kind === 'verify48' && r.unit >= 1) {
        var ver = V.completeVerification(r.unit, r.score, total);
        summaryNote = ver.verified
          ? 'แม่นเลย! วันที่ ' + r.unit + ' จำได้ข้ามวันแล้ว'
          : 'ยังมีบางจุดที่เลือนนิดหน่อย เก็บไว้ให้เจอรอบหน้าอีกทีนะ';
      } else if (r.kind === 'global-mega' && typeof V.getGlobalCoverageSummary === 'function') {
        var gCov = V.getGlobalCoverageSummary(W);
        summaryNote = 'เก็บชุดคัดพิเศษสะสมไปแล้ว ' + gCov.grandDone.toLocaleString() + ' / 900 ข้อ (เป้า 30 วัน × วันละ 30 ข้อ)';
      } else if ((r.kind === 'ch-bank' || r.kind === 'ch-vocab' || r.kind === 'ch-mega') && r.unit >= 1 && typeof V.getChapterBankStats === 'function') {
        var bSt = V.getChapterBankStats(r.unit, W);
        var dayDoneCap = Math.min(30, bSt.grandDone || 0);
        if (r.kind === 'ch-vocab') {
          summaryNote = 'ฝึกชุดคัด Cloze/ศัพท์จากคลัง 9,800+ วันที่ ' + r.unit + ' เสร็จแล้ว (เก็บสะสมวันนี้ ' + dayDoneCap + '/30 ข้อ)';
        } else if (r.kind === 'ch-mega') {
          var starSuffixM = dayResult && dayResult.passed
            ? ' · ปลดล็อกวันที่ ' + (dayResult.unlockedNext || r.unit) + ' ' + (dayResult.stars === 3 ? '★★★' : dayResult.stars === 2 ? '★★☆' : '★☆☆')
            : '';
          summaryNote = 'เก็บชุดคัดพิเศษวันที่ ' + r.unit + ' ไปแล้ว ' + dayDoneCap + '/30 ข้อ' + (bSt.grandDone >= 30 ? ' (ครบเป้าวันนี้แล้ว!)' : '') + starSuffixM;
        } else {
          var starSuffix = dayResult && dayResult.passed
            ? ' · ปลดล็อกวันที่ ' + (dayResult.unlockedNext || r.unit) + ' ' + (dayResult.stars === 3 ? '★★★' : dayResult.stars === 2 ? '★★☆' : '★☆☆')
            : '';
          summaryNote = 'เก็บข้อสอบจริงวันที่ ' + r.unit + ' ไปแล้ว ' + bSt.writtenDone + ' ข้อ (แม่น ' + bSt.writtenAcc + '%)' + starSuffix;
          if (bSt.writtenDone >= Math.min(30, bSt.writtenTotal) && bSt.writtenAcc >= 75) {
            V.markChapterDone(r.unit, bSt.writtenRight, bSt.writtenDone);
          }
        }
      }
    }

    if (W.TGAT1HubAutopilot && r.unit >= 1) {
      if (r.kind === 'ch-vocab') {
        W.TGAT1HubAutopilot.markStageDone(r.unit, 'warmup', pct);
      } else if (
        (r.kind === 'lab' || r.kind === 'booster' || r.kind === 'ch-bank' || r.kind === 'ch-mega') &&
        ((dayResult && dayResult.passed) || pct >= 75)
      ) {
        W.TGAT1HubAutopilot.markStageDone(r.unit, 'prove', pct);
      }
    }

    var nextUnlocked = Boolean(V && typeof V.isDayUnlocked === 'function' ? (r.unit < maxCh && V.isDayUnlocked(r.unit + 1)) : (r.unit < maxCh));
    var bankNextHtml = '';
    var nextCnt = Math.min(30, Number(r.reqCount) || 15);
    if (r.kind === 'global-mega') {
      bankNextHtml = '<button type="button" class="st-btn" ' + callAct('startGlobalMegaBank', [20]) + '>ทำชุดคละหัวกะทิอีก 20 ข้อ →</button>';
    } else if ((r.kind === 'ch-bank' || r.kind === 'ch-vocab' || r.kind === 'ch-mega') && r.unit >= 1 && V && typeof V.getChapterBankStats === 'function') {
      var stNow = V.getChapterBankStats(r.unit, W);
      if (r.kind === 'ch-mega') {
        bankNextHtml += '<button type="button" class="st-btn secondary" ' + callAct('startChapterBank', [r.unit, 'mega', 15]) + '>ฝึกเพิ่มอีก 15 ข้อ (ไม่บังคับ) →</button>';
        if (stNow.writtenWrong > 0) {
          bankNextHtml += '<button type="button" class="st-btn secondary" ' + callAct('startChapterBank', [r.unit, 'wrong', 15]) + '>🔧 ซ่อมจุดที่พลาด (' + stNow.writtenWrong + ' ข้อ)</button>';
        }
      } else if (r.kind === 'ch-vocab') {
        bankNextHtml = '<button type="button" class="st-btn secondary" ' + callAct('startChapterBank', [r.unit, 'vocab', 15]) + '>ฝึก Cloze/ศัพท์เพิ่มอีก 15 ข้อ →</button>';
      } else {
        if (stNow.writtenLeft > 0) {
          bankNextHtml += '<button type="button" class="st-btn secondary" ' + callAct('startChapterBank', [r.unit, 'next', nextCnt]) + '>ฝึกข้อสอบจริงเพิ่มอีก ' + nextCnt + ' ข้อ →</button>';
        }
        if (stNow.writtenWrong > 0) {
          bankNextHtml += '<button type="button" class="st-btn secondary" ' + callAct('startChapterBank', [r.unit, 'wrong', 15]) + '>🔧 ซ่อมจุดที่พลาด (' + stNow.writtenWrong + ' ข้อ)</button>';
        }
      }
      bankNextHtml += '<button type="button" class="st-btn ghost" data-act="hub" data-fn="openSpiral" data-args="[' + r.unit + ']">กลับหน้าวันที่ ' + r.unit + '</button>';
      if (r.unit < maxCh && nextUnlocked) {
        bankNextHtml += '<button type="button" class="st-btn secondary" data-act="hub" data-fn="openSpiral" data-args="[' + (r.unit + 1) + ']">ลุยต่อวันที่ ' + (r.unit + 1) + ' 🚀</button>';
      }
    }

    var apBtnHtml = '';
    if (W.TGAT1HubAutopilot && r.unit >= 1) {
      var apPlan = W.TGAT1HubAutopilot.getDayPlan(r.unit, W);
      if (apPlan.nextStep) {
        apBtnHtml = '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1HubAutopilot.startNext" data-args="[' + r.unit + ']">🚀 ไปขั้นถัดไปของวันที่ ' + r.unit + ' →</button>';
      } else if (!apPlan.takeawaySeen) {
        apBtnHtml = '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1HubAutopilot.openDayTakeaway" data-args="[' + r.unit + ']">🌙 สรุป 1 นาทีก่อนปิดวัน</button>';
      }
    }

    var breakdownHtml = r.kind === 'checkpoint'
      ? '<div class="lh-kpis u-mt-10">' +
          '<div><b>' + r.partStats.speaking.k + '/' + r.partStats.speaking.t + '</b><small>Speaking (50%)</small></div>' +
          '<div><b>' + r.partStats.tc.k + '/' + r.partStats.tc.t + '</b><small>Text Completion (25%)</small></div>' +
          '<div><b>' + r.partStats.rc.k + '/' + r.partStats.rc.t + '</b><small>Reading (25%)</small></div>' +
          '<div><b>' + pct + '/100</b><small>คาดการณ์ TGAT1</small></div>' +
        '</div>'
      : '';

    el.innerHTML =
      '<section class="st-card lh-card" role="status">' +
        '<div class="lh-v57-meta-line"><span>' + esc(r.title) + '</span><span aria-hidden="true">·</span><span>เสร็จสิ้น</span></div>' +
        '<h1 class="st-title u-mt-6">ตอบถูก ' + r.score + ' / ' + total + ' ข้อ (' + pct + '%)' + (dayResult && dayResult.stars ? ' <span class="lh-day-stars">' + ('★'.repeat(dayResult.stars) + '☆'.repeat(3 - dayResult.stars)) + '</span>' : '') + '</h1>' +
        (summaryNote ? '<p class="lh-p">' + esc(summaryNote) + '</p>' : '') +
        breakdownHtml +
        '<div class="lh-actions u-mt-12">' +
          apBtnHtml +
          bankNextHtml +
          '<button type="button" class="st-btn ' + (bankNextHtml || apBtnHtml ? 'ghost' : '') + '" ' + callAct('exit') + '>กลับ Learning Hub</button>' +
          ((r.kind === 'lab' || r.kind === 'booster') && r.unit < maxCh && nextUnlocked ? '<button type="button" class="st-btn secondary" data-act="hub" data-fn="openSpiral" data-args="[' + (r.unit + 1) + ']">ไปวันที่ ' + (r.unit + 1) + ' →</button>' : '') +
          ((r.kind === 'lab' || r.kind === 'booster') && !nextUnlocked && r.unit < maxCh ? '<button type="button" class="st-btn secondary" ' + callAct('startChapterBank', [r.unit, 'wrong', 15]) + '>🔧 ซ่อมจุดที่พลาดเพื่อปลดล็อกวันที่ ' + (r.unit + 1) + '</button>' : '') +
          (r.kind === 'checkpoint' && r.cp < 7 ? '<button type="button" class="st-btn secondary" ' + callAct('startMiniCheckpoint', [r.cp + 1]) + '>ลุย Checkpoint ' + (r.cp + 1) + ' →</button>' : '') +
        '</div>' +
      '</section>';
    scrollTop();
  }

  function exit() {
    stopTimer();
    RUN = null;
    if (W.TGAT1Hub && typeof W.TGAT1Hub.open === 'function') {
      W.TGAT1Hub.open();
    }
  }

  var API = Object.freeze({
    openLab: openLab,
    startLab: startLab,
    startChapterBank: startChapterBank,
    startGlobalMegaBank: startGlobalMegaBank,
    openBooster: openLab,
    startBooster: startLab,
    startMiniCheckpoint: startMiniCheckpoint,
    startShowdownArena: startShowdownArena,
    startReverseEngArena: startReverseEngArena,
    startChoiceClusterDrill: startChoiceClusterDrill,
    startVerification: startVerification,
    startGenreReading: startGenreReading,
    pick: pick,
    toggleElimMode: toggleElimMode,
    toggleElim: toggleElim,
    toggleXRay: toggleXRay,
    setConf: setConf,
    next: next,
    resumeFromBreak: resumeFromBreak,
    exit: exit,
    activeRun: function () { return RUN ? { kind: RUN.kind, i: RUN.i, total: RUN.items.length, score: RUN.score, onBreak: Boolean(RUN.onBreak) } : null; }
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  if (W) {
    W.TGAT1HubV57UI = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
