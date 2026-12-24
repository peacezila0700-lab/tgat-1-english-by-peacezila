/* ============================================================================
   TGAT1 English Studio — Interactive Research-Backed Learning Hub Labs (v56.2)
   Implements UI runners for Phase A, B & C Labs:
   - Diagnostic Placement (15q · 5 min)
   - Mixed Trap Interleaving (with CBM, Elimination, Autopsy & Pacing)
   - Morphological Word-Form Slot Lab
   - Collocation & Preposition Chunk Lab
   - Unknown-Word Context Guessing Lab
   - Speaking Register & Indirect Politeness Lab
   - Timed Reading Fluency (WPM × Accuracy) + Sentence X-Ray + Evidence Locator
   - Weekly Forgetting-Curve Rescue
   - 7-Day Final Taper Personalized Cheat-Sheet
   Strict CSP: zero inline on* handlers, all actions via data-act="call".
   ============================================================================ */
(function (root) {
  'use strict';
  var W = (typeof window !== 'undefined') ? window : (root || {});
  var D = (typeof document !== 'undefined') ? document : null;

  var RUN = null; // active quiz/reading lab run
  var TICK_ID = 0;

  function S() { return W.TGAT1HubScience || null; }
  function O() { return W.TGAT1HubOpt || null; }
  function H() { return W.TGAT1Hub || null; }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function stopTick() {
    if (TICK_ID) {
      clearInterval(TICK_ID);
      TICK_ID = 0;
    }
  }

  function appEl() {
    return D ? D.getElementById('app') : null;
  }

  function scrollTop() {
    try { if (W.scrollTo) W.scrollTo(0, 0); } catch (_) {}
  }

  function renderXRayHtml(sentence) {
    var sc = S();
    if (!sc || !sentence) return esc(sentence || '');
    var xr = sc.analyzeSentenceXRay(sentence);
    if (!xr || !Array.isArray(xr.segments) || !xr.segments.length) return esc(sentence);
    return xr.segments.map(function (seg) {
      if (seg.role === 'subj') return '<mark class="lh-xr-subj" title="ประธานหลัก (Core Subject)">' + esc(seg.text) + '</mark>';
      if (seg.role === 'verb') return '<mark class="lh-xr-verb" title="กริยาแท้ (Main Verb)">' + esc(seg.text) + '</mark>';
      if (seg.role === 'mod') return '<span class="lh-xr-mod" title="ส่วนขยาย (ข้ามชั่วคราวตอนเช็ก S-V)">(' + esc(seg.text) + ')</span>';
      return '<span>' + esc(seg.text) + '</span>';
    }).join(' ');
  }

  function renderBoldTarget(text) {
    return esc(text).replace(/\*\*([^*]+)\*\*/g, '<mark class="lh-xr-verb">$1</mark>');
  }

  function startQuizRun(cfg) {
    stopTick();
    if (typeof W.studioCloseModal === 'function') W.studioCloseModal();
    RUN = {
      mode: cfg.mode,
      title: cfg.title,
      eyebrow: cfg.eyebrow || 'TGAT1 RESEARCH LAB',
      subtitle: cfg.subtitle || '',
      part: cfg.part || 'vocab',
      items: cfg.items || [],
      index: 0,
      correct: 0,
      answers: [],
      answered: false,
      selected: -1,
      conf: 'unsure',
      elimMode: false,
      eliminated: {},
      showXRay: false,
      autopsyPicked: '',
      cbmOutcome: null,
      paceOutcome: null,
      qStartedAt: Date.now(),
      isPlacement: !!cfg.isPlacement,
      enableCbm: cfg.enableCbm !== false,
      enableElim: cfg.enableElim !== false,
      enableXRay: !!cfg.enableXRay,
      done: false
    };
    startPaceTicker();
    renderLab();
    scrollTop();
  }

  function startPaceTicker() {
    stopTick();
    if (!D) return;
    TICK_ID = setInterval(function () {
      if (!RUN || RUN.done) { stopTick(); return; }
      if (RUN.mode === 'timed-reading' && RUN.phase === 'read') {
        var rEl = D.getElementById('labReadClock');
        if (rEl) {
          var sec = Math.max(1, Math.round((Date.now() - RUN.readStartedAt) / 1000));
          var wpmNow = S() ? S().computeWPM(RUN.wordCount, Date.now() - RUN.readStartedAt) : 0;
          rEl.textContent = sec + ' วิ · ~' + wpmNow + ' WPM';
        }
        return;
      }
      if (RUN.answered) return;
      var el = D.getElementById('labPaceClock');
      if (!el || !S()) return;
      var elapsed = Math.max(1, Math.round((Date.now() - RUN.qStartedAt) / 1000));
      var ev = S().evaluatePace(RUN.part, elapsed);
      el.textContent = elapsed + ' วิ / เป้า ' + ev.target + ' วิ · ' + ev.label;
      el.className = 'lh-pace-pill is-' + ev.zone;
    }, 1000);
  }

  /* ==========================================================================
     PUBLIC LAUNCHERS FOR ALL LABS
     ========================================================================== */
  function startPlacement() {
    var sc = S();
    if (!sc) return;
    startQuizRun({
      mode: 'placement',
      eyebrow: '5-MINUTE DIAGNOSTIC PLACEMENT · วัดระดับก่อนเริ่มเรียน',
      title: 'แบบวัดระดับ TGAT1 (15 ข้อ · A2 → B2)',
      subtitle: 'คละครบ Speaking · Text Completion · Reading · Vocab เพื่อแนะนำบทเริ่มต้นและ Fast-Track ที่เหมาะกับคุณที่สุด',
      part: 'reading',
      items: sc.PLACEMENT_ITEMS.map(function (it) {
        return {
          badge: 'ระดับ ' + it.tier + ' · ' + it.part.toUpperCase(),
          cat: it.part === 'speaking' ? 'qr.social' : (it.part === 'reading' ? 'rc.detail' : 'tc.vocab'),
          stem: it.stem,
          options: it.options,
          ans: it.ans,
          why: it.why
        };
      }),
      isPlacement: true,
      enableCbm: false,
      enableElim: true,
      enableXRay: false
    });
  }

  function startInterleave(scope) {
    var sc = S();
    if (!sc) return;
    var items = shuffle(sc.INTERLEAVE_TRAPS).slice(0, 10).map(function (it) {
      return {
        badge: 'กับดักคละหัวข้อ: ' + it.trap,
        cat: it.cat || 'tc.grammar',
        stem: it.stem,
        options: it.options,
        ans: it.ans,
        why: it.why
      };
    });
    startQuizRun({
      mode: 'interleave',
      eyebrow: 'DESIRABLE INTERLEAVING · ฝึกแยกกับดักคละหัวข้อแบบห้องสอบจริง',
      title: 'Mixed Trap Interleaving (10 ข้อคละเรื่อง)',
      subtitle: 'ไม่บอกชื่อบทล่วงหน้า! ฝึกวินิจฉัยเอง + ตัดช้อยส์ผิด + วัดความมั่นใจ CBM เหมือนเจอข้อสอบจริง',
      part: 'reading',
      items: items,
      enableCbm: true,
      enableElim: true,
      enableXRay: true
    });
  }

  function startWordFormLab(count) {
    var sc = S();
    if (!sc) return;
    var n = Math.max(6, Math.min(sc.WORD_FORM_ITEMS.length, Number(count) || 12));
    var items = shuffle(sc.WORD_FORM_ITEMS).slice(0, n).map(function (it) {
      return {
        badge: 'Word-Form Slot · ต้องการ ' + it.posNeed.toUpperCase(),
        clue: it.clue,
        cat: 'tc.word-form',
        stem: it.stem,
        options: it.options,
        ans: it.ans,
        why: it.why
      };
    });
    startQuizRun({
      mode: 'wordform',
      eyebrow: 'MORPHOLOGICAL WORD-FORM MATRIX · ผ่าชนิดคำ & Suffix',
      title: 'Word-Form Slot Lab (' + n + ' ข้อ)',
      subtitle: 'แก้จุดอ่อนภาษาไทย (คำโดด) ฝึกดูคำหน้า-หลังช่องว่างแล้วเลือกชนิดคำ n / v / adj / adv ให้ขาดใน 5 วินาที',
      part: 'vocab',
      items: items,
      enableCbm: true,
      enableElim: true,
      enableXRay: true
    });
  }

  function startCollocationLab(count) {
    var sc = S();
    if (!sc) return;
    var n = Math.max(6, Math.min(sc.COLLOCATION_CHUNKS.length, Number(count) || 12));
    var items = shuffle(sc.COLLOCATION_CHUNKS).slice(0, n).map(function (it) {
      return {
        badge: 'Collocation & Preposition Chunk · ' + it.th,
        clue: 'จำคำเป็นก้อน (Chunking): สังเกตคำหลัก “' + it.head + '”',
        cat: 'tc.vocab',
        word: it.head,
        stem: it.stem,
        options: it.options,
        ans: it.ans,
        why: it.chunk + ' = ' + it.th + ' · ' + it.why
      };
    });
    startQuizRun({
      mode: 'collocation',
      eyebrow: 'LEXICAL CHUNKING · จำคำเป็นคู่ & Preposition ออกสอบ',
      title: 'Collocation & Preposition Lab (' + n + ' ข้อ)',
      subtitle: 'ยกระดับจาก B1 → B2 ด้วยคู่คำที่ใช้ร่วมกันจริงในข้อสอบ TGAT1 ลดการแปลตรงตัวแบบไทย',
      part: 'vocab',
      items: items,
      enableCbm: true,
      enableElim: true,
      enableXRay: false
    });
  }

  function startContextGuessLab(count) {
    var sc = S();
    if (!sc) return;
    var n = Math.max(5, Math.min(sc.CONTEXT_GUESS_ITEMS.length, Number(count) || 10));
    var items = shuffle(sc.CONTEXT_GUESS_ITEMS).slice(0, n).map(function (it) {
      var toneTxt = it.tone === 'pos' ? 'โทนบวก (+)' : (it.tone === 'neg' ? 'โทนลบ (−)' : 'โทนกลาง (0)');
      return {
        badge: 'Unknown-Word Context Guessing · ' + toneTxt,
        clue: 'จุดสังเกตในประโยค: ' + it.signal,
        cat: 'rc.vocab',
        word: it.target,
        stem: it.sentence,
        isRichStem: true,
        options: it.options,
        ans: it.ans,
        why: it.why
      };
    });
    startQuizRun({
      mode: 'context-guess',
      eyebrow: 'CONTEXTUAL GUESSING LAB · ฝึกเดาศัพท์ที่ไม่รู้จักจากบริบท',
      title: 'เดาศัพท์จากสัญญาณบริบท (' + n + ' ข้อ)',
      subtitle: 'ในห้องสอบจริงเจอคำไม่คุ้นแน่นอน ฝึกใช้คำเชื่อมขัดแย้ง, นิยามหลังขีดยาว (—) และโทนประโยคกู้คะแนน 20–30%',
      part: 'reading',
      items: items,
      enableCbm: true,
      enableElim: true,
      enableXRay: false
    });
  }

  function startSpeakingToneLab(count) {
    var sc = S();
    if (!sc) return;
    var n = Math.max(6, Math.min(sc.SPEAKING_TONE_ITEMS.length, Number(count) || 12));
    var items = shuffle(sc.SPEAKING_TONE_ITEMS).slice(0, n).map(function (it) {
      return {
        badge: 'Speaking Register: ' + it.register,
        clue: 'สถานการณ์: ' + it.situation,
        cat: 'qr.social',
        stem: it.prompt,
        options: it.options,
        ans: it.ans,
        why: it.why
      };
    });
    startQuizRun({
      mode: 'speaking-tone',
      eyebrow: 'TGAT1 SPEAKING 50% ROI · มารยาท โทน และการปฏิเสธอ้อม',
      title: 'Speaking Register & Tone Radar (' + n + ' ข้อ)',
      subtitle: 'พาร์ท Speaking คิดเป็นครึ่งหนึ่งของคะแนน TGAT1 (50/100) ฝึกจับความสุภาพ น้ำเสียง และกับดัก Would you mind / I couldn’t agree more',
      part: 'speaking',
      items: items,
      enableCbm: true,
      enableElim: true,
      enableXRay: false
    });
  }

  function startWeeklyRescue() {
    var sc = S();
    var h = H();
    var opt = O();
    if (!sc) return;
    var hubState = h && typeof h.state === 'function' ? h.state() : {};
    var fuzzy = opt && typeof opt.getFuzzyList === 'function' ? opt.getFuzzyList() : [];
    var plan = sc.buildWeeklyRescuePlan(hubState, fuzzy);
    if (plan.rescueCount >= 4 && W.TGAT1_CORPUS_DRILL && typeof W.TGAT1_CORPUS_DRILL.startFuzzy === 'function') {
      // Combine decaying/fuzzy words with high-yield trap interleaving
      var trapMix = shuffle(sc.INTERLEAVE_TRAPS).slice(0, 6).map(function (it) {
        return {
          badge: 'กู้ความจำโครงสร้าง · ' + it.trap,
          cat: it.cat,
          stem: it.stem,
          options: it.options,
          ans: it.ans,
          why: it.why
        };
      });
      var wfMix = shuffle(sc.WORD_FORM_ITEMS).slice(0, 4).map(function (it) {
        return {
          badge: 'กู้ความจำรูปคำ · ' + it.posNeed.toUpperCase(),
          clue: it.clue,
          cat: 'tc.word-form',
          stem: it.stem,
          options: it.options,
          ans: it.ans,
          why: it.why
        };
      });
      var spMix = shuffle(sc.SPEAKING_TONE_ITEMS).slice(0, 5).map(function (it) {
        return {
          badge: 'กู้ความจำ Speaking · ' + it.register,
          clue: it.situation,
          cat: 'qr.social',
          stem: it.prompt,
          options: it.options,
          ans: it.ans,
          why: it.why
        };
      });
      startQuizRun({
        mode: 'weekly-rescue',
        eyebrow: 'WEEKLY FORGETTING-CURVE RESCUE · กู้ความจำก่อนลืมรายสัปดาห์',
        title: 'รอบกู้ความจำอัตโนมัติ (15 ข้อผสม)',
        subtitle: 'คัดหัวข้อที่ใกล้ตกเหวความจำ + กับดักที่ออกบ่อย มาทบทวนในบริบทใหม่ก่อนลืม (มีคำรอทวน ' + plan.rescueCount + ' คำ)',
        part: 'reading',
        items: trapMix.concat(wfMix, spMix),
        enableCbm: true,
        enableElim: true,
        enableXRay: true
      });
      return;
    }
    // Fresh user fallback: balanced 12-item spiral rescue
    var balanced = shuffle(sc.INTERLEAVE_TRAPS).slice(0, 5).map(function (it) {
      return { badge: 'Rescue · ' + it.trap, cat: it.cat, stem: it.stem, options: it.options, ans: it.ans, why: it.why };
    }).concat(shuffle(sc.COLLOCATION_CHUNKS).slice(0, 4).map(function (it) {
      return { badge: 'Rescue Collocation · ' + it.th, cat: 'tc.vocab', word: it.head, stem: it.stem, options: it.options, ans: it.ans, why: it.why };
    })).concat(shuffle(sc.SPEAKING_TONE_ITEMS).slice(0, 3).map(function (it) {
      return { badge: 'Rescue Speaking · ' + it.register, clue: it.situation, cat: 'qr.social', stem: it.prompt, options: it.options, ans: it.ans, why: it.why };
    }));
    startQuizRun({
      mode: 'weekly-rescue',
      eyebrow: 'WEEKLY FORGETTING-CURVE RESCUE · กู้ความจำรายสัปดาห์',
      title: 'รอบกู้ความจำครบพาร์ท (12 ข้อ)',
      subtitle: 'ผสมโครงสร้าง + คู่คำ Collocation + Speaking เพื่อยึดความจำระยะยาว',
      part: 'reading',
      items: balanced,
      enableCbm: true,
      enableElim: true,
      enableXRay: true
    });
  }

  /* ==========================================================================
     TIMED READING FLUENCY (WPM × ACCURACY) + X-RAY + EVIDENCE LOCATOR (#11 & #13)
     ========================================================================== */
  function startTimedReadingLab(idx) {
    var sc = S();
    if (!sc || !sc.TIMED_PASSAGES.length) return;
    stopTick();
    if (typeof W.studioCloseModal === 'function') W.studioCloseModal();
    var pIdx = ((Number(idx) || 0) % sc.TIMED_PASSAGES.length + sc.TIMED_PASSAGES.length) % sc.TIMED_PASSAGES.length;
    var passage = sc.TIMED_PASSAGES[pIdx];
    RUN = {
      mode: 'timed-reading',
      passageIdx: pIdx,
      passage: passage,
      wordCount: sc.countWords(passage.text),
      phase: 'read', // 'read' -> 'quiz' -> 'done'
      readStartedAt: Date.now(),
      readElapsedMs: 0,
      wpm: 0,
      showXRay: false,
      index: 0,
      correct: 0,
      answered: false,
      selected: -1,
      eliminated: {},
      elimMode: false,
      conf: 'unsure',
      qStartedAt: Date.now(),
      part: 'reading',
      done: false
    };
    startPaceTicker();
    renderTimedReading();
    scrollTop();
  }

  function finishReadingPhase() {
    if (!RUN || RUN.mode !== 'timed-reading' || RUN.phase !== 'read') return;
    RUN.readElapsedMs = Math.max(3000, Date.now() - RUN.readStartedAt);
    RUN.wpm = S() ? S().computeWPM(RUN.wordCount, RUN.readElapsedMs) : 120;
    RUN.phase = 'quiz';
    RUN.qStartedAt = Date.now();
    renderTimedReading();
    scrollTop();
  }

  function toggleTimedXRay() {
    if (!RUN) return;
    RUN.toolsOpen = true;
    RUN.showXRay = !RUN.showXRay;
    if (RUN.mode === 'timed-reading') renderTimedReading();
    else renderLab();
  }

  function renderPassageWithHighlights(text, evidence, useXRay) {
    var sents = String(text || '').split(/(?<=[.!?])\s+/).filter(Boolean);
    return sents.map(function (sent) {
      var isEv = evidence && sent.indexOf(evidence.slice(0, 32)) >= 0;
      var inner = useXRay ? renderXRayHtml(sent) : esc(sent);
      if (isEv) {
        return '<span class="lh-ev-hit" title="ประโยคหลักฐานของข้อนี้">' + inner + '</span>';
      }
      return inner;
    }).join(' ');
  }

  function renderTimedReading() {
    var el = appEl();
    if (!el || !RUN || RUN.mode !== 'timed-reading') return;
    var p = RUN.passage;
    var sc = S();

    var switcher = sc.TIMED_PASSAGES.map(function (tp, i) {
      return '<button type="button" class="st-tab ' + (i === RUN.passageIdx ? 'active' : '') + '" data-act="call" data-fn="TGAT1HubLabs.startTimedReadingLab" data-args="[' + i + ']">บทที่ ' + (i + 1) + ' (' + esc(tp.cefr) + ')</button>';
    }).join('');

    if (RUN.phase === 'done') {
      var accPct = Math.round((RUN.correct / p.questions.length) * 100);
      var eff = sc.recordWpmSession(p.id, RUN.wpm, accPct);
      var wSum = sc.getWpmSummary();
      el.innerHTML =
        '<div class="lh-top"><button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1HubLabs.exit">← กลับ Learning Hub</button></div>' +
        '<section class="st-card lh-card">' +
          '<div class="st-eyebrow">TIMED READING FLUENCY RESULT · ความเร็ว × ความแม่นยำ</div>' +
          '<h1 class="st-title">สรุปผล: ' + esc(p.title) + '</h1>' +
          '<div class="lh-kpis u-mt-12">' +
            '<div><b>' + eff.wpm + '</b><small>WPM (ความเร็วอ่าน)</small></div>' +
            '<div><b>' + eff.accPct + '%</b><small>ความแม่นยำ (' + RUN.correct + '/' + p.questions.length + ')</small></div>' +
            '<div><b>' + eff.efficiency + '</b><small>Reading Efficiency</small></div>' +
            '<div><b>' + wSum.bestWpm + '</b><small>สถิติ WPM สูงสุด</small></div>' +
          '</div>' +
          '<div class="st-clarity-box u-mt-12"><div class="st-clarity-head">📊 ประเมินความพร้อม 60 ข้อ 60 นาที</div><p>' + esc(eff.band) + ' · เป้าหมายสอบ TGAT1 จริงควรอ่านได้ 150+ WPM ที่ความแม่นยำ ≥ 80%</p></div>' +
          '<div class="lh-actions u-mt-14">' +
            '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1HubLabs.startTimedReadingLab" data-args="[' + ((RUN.passageIdx + 1) % sc.TIMED_PASSAGES.length) + ']">ลุยบทอ่านถัดไป →</button>' +
            '<button type="button" class="st-btn ghost" data-act="call" data-fn="TGAT1HubLabs.exit">กลับ Learning Hub</button>' +
          '</div>' +
        '</section>';
      return;
    }

    var activeQ = RUN.phase === 'quiz' ? p.questions[RUN.index] : null;
    var activeEvidence = (activeQ && RUN.answered) ? (activeQ.evidence || sc.extractEvidenceSentence(p.text, activeQ.stem, activeQ.options[activeQ.ans])) : '';

    var toolsDrawerHtml = (RUN.phase === 'quiz' && activeQ && !RUN.answered)
      ? '<details class="hc-tools lh-tools-fold u-mt-10"' + (RUN.toolsOpen ? ' open' : '') + '>' +
          '<summary>ตัวช่วยทำข้อสอบ (ตัดช้อยส์ · โครงสร้างประโยค · ความมั่นใจ)</summary>' +
          '<div class="hc-tools-body">' +
            '<div class="st-inline">' +
              '<span class="hc-muted">มั่นใจแค่ไหน:</span>' +
              [['sure', 'ชัวร์'], ['unsure', 'ลังเล'], ['guess', 'เดา']].map(function (c) {
                return '<button type="button" class="st-btn ' + (RUN.conf === c[0] ? '' : 'ghost') + ' small" data-act="call" data-fn="TGAT1HubLabs.setConf" data-args="[&quot;' + c[0] + '&quot;]">' + c[1] + '</button>';
              }).join('') +
            '</div>' +
            '<div class="st-inline u-mt-8">' +
              '<button type="button" class="st-btn ' + (RUN.elimMode ? 'secondary' : 'ghost') + ' small" data-act="call" data-fn="TGAT1HubLabs.toggleElimMode">' + (RUN.elimMode ? '✓ ปิดโหมดตัดช้อยส์' : '✕ ตัดช้อยส์') + '</button>' +
              '<button type="button" class="st-btn ' + (RUN.showXRay ? 'secondary' : 'ghost') + ' small" data-act="call" data-fn="TGAT1HubLabs.toggleXRay">' + (RUN.showXRay ? '✓ ปิด X-Ray' : '🔍 X-Ray โครงสร้าง') + '</button>' +
            '</div>' +
          '</div>' +
        '</details>'
      : '';

    var passageBox =
      '<div class="st-card lh-card">' +
        '<div class="st-inline u-between">' +
          '<span class="st-tag blue lh-cefr-tag">CEFR ' + esc(p.cefr) + ' · ' + RUN.wordCount + ' คำ</span>' +
          '<div class="st-inline">' +
            (RUN.phase === 'read' ? '<span id="labReadClock" class="lh-pace-pill is-ok">กำลังจับเวลา WPM...</span>' : '<span class="lh-pace-pill is-ok">ความเร็วรอบนี้: ' + RUN.wpm + ' WPM</span>') +
          '</div>' +
        '</div>' +
        '<h2 class="u-mt-10" lang="en">' + esc(p.title) + '</h2>' +
        (RUN.showXRay ? '<p class="lh-mini u-mt-4"><mark class="lh-xr-subj">ประธานหลัก [S]</mark> · <mark class="lh-xr-verb">กริยาแท้ [V]</mark> · <span class="lh-xr-mod">(ส่วนขยายตัดข้ามชั่วคราว)</span></p>' : '') +
        '<p class="lh-p-read u-mt-10" lang="en">' + renderPassageWithHighlights(p.text, activeEvidence, RUN.showXRay) + '</p>' +
        (RUN.phase === 'read'
          ? '<div class="lh-actions u-mt-14"><button type="button" class="st-btn" data-act="call" data-fn="TGAT1HubLabs.finishReadingPhase">✓ อ่านจบแล้ว · ล็อกความเร็ว WPM &amp; เริ่มตอบ ' + p.questions.length + ' ข้อ →</button></div>'
          : '') +
      '</div>';

    var quizBox = '';
    if (RUN.phase === 'quiz' && activeQ) {
      var optsHtml = activeQ.options.map(function (opt, idx) {
        var isElim = !!RUN.eliminated[idx];
        var cls = 'st-btn secondary cd-choice';
        var mark = '';
        if (RUN.answered) {
          if (idx === activeQ.ans) { cls = 'st-btn cd-choice cd-opt-ok'; mark = '<span>✓</span>'; }
          else if (idx === RUN.selected) { cls = 'st-btn cd-choice cd-opt-bad'; mark = '<span>✗</span>'; }
          else cls = 'st-btn ghost cd-choice';
        } else if (isElim) {
          cls = 'st-btn ghost cd-choice lh-opt-elim';
          mark = '<small>ตัดทิ้งแล้ว</small>';
        }
        var fn = (!RUN.answered && RUN.elimMode) ? 'TGAT1HubLabs.toggleElim' : 'TGAT1HubLabs.answerTimedQ';
        return '<button type="button" class="' + cls + '" ' + (RUN.answered ? 'disabled' : '') + ' data-act="call" data-fn="' + fn + '" data-args="[' + idx + ']">' +
          '<span class="cd-choice-l"><b>' + String.fromCharCode(65 + idx) + '.</b> ' + esc(opt) + '</span>' + mark +
        '</button>';
      }).join('');

      var fbHtml = '';
      if (RUN.answered) {
        var ok = RUN.selected === activeQ.ans;
        fbHtml =
          '<div class="st-alert ' + (ok ? '' : 'bad') + ' u-mt-14">' +
            '<b>' + (ok ? '✓ ถูกต้อง! ดูประโยคหลักฐานที่ไฮไลต์สีเหลืองด้านบน' : '✗ ยังไม่ถูก · ดูประโยคหลักฐานที่ไฮไลต์สีเหลืองด้านบน') + '</b>' +
            '<div class="st-clarity-box u-mt-8"><div class="st-clarity-head">🔎 Evidence Locator &amp; Paraphrase Pair</div>' +
              '<p lang="en"><b>หลักฐานในบทอ่าน:</b> “' + esc(activeEvidence) + '”</p>' +
              '<p class="u-mt-4"><b>การแปลงรูปคำ (Paraphrase):</b> ' + esc(activeQ.paraphrase || '') + '</p>' +
            '</div>' +
            '<div class="lh-actions u-mt-12"><button type="button" class="st-btn" data-act="call" data-fn="TGAT1HubLabs.nextTimedQ">' +
              (RUN.index + 1 >= p.questions.length ? 'ดูผล WPM × Accuracy →' : 'ข้อต่อไป (' + (RUN.index + 2) + '/' + p.questions.length + ') →') +
            '</button></div>' +
          '</div>';
      }

      quizBox =
        '<section class="st-card lh-card">' +
          '<div class="st-inline u-between">' +
            '<span class="st-tag">' + esc(activeQ.qtype) + ' · ข้อ ' + (RUN.index + 1) + '/' + p.questions.length + '</span>' +
            '<span id="labPaceClock" class="lh-pace-pill is-ok">เป้า 65 วิ/ข้อ</span>' +
          '</div>' +
          '<h3 class="u-mt-10" lang="en">' + esc(activeQ.stem) + '</h3>' +
          toolsDrawerHtml +
          '<div class="st-grid two u-mt-12">' + optsHtml + '</div>' +
          fbHtml +
        '</section>';
    }

    el.innerHTML =
      '<div class="lh-top st-inline u-between">' +
        '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1HubLabs.exit">← กลับ Learning Hub</button>' +
        '<div class="st-inline">' + switcher + '</div>' +
      '</div>' +
      passageBox + quizBox;
  }

  function answerTimedQ(idx) {
    if (!RUN || RUN.mode !== 'timed-reading' || RUN.answered) return;
    var q = RUN.passage.questions[RUN.index];
    RUN.answered = true;
    RUN.selected = Number(idx);
    var ok = RUN.selected === q.ans;
    if (ok) RUN.correct += 1;
    var elapsedSec = Math.max(1, Math.round((Date.now() - RUN.qStartedAt) / 1000));
    if (S()) S().recordPace('reading', elapsedSec);
    if (H() && typeof H().syncExternalResult === 'function') {
      var catMap = { 'Main Idea': 'rc.main', 'Detail': 'rc.detail', 'Inference': 'rc.inference', 'Reference': 'rc.reference', 'Vocab in Context': 'rc.vocab', 'Author Tone': 'rc.purpose', 'NOT Mentioned': 'rc.not' };
      H().syncExternalResult({
        ok: ok,
        category: catMap[q.qtype] || 'rc.detail',
        selected: q.options[RUN.selected] || '',
        answer: q.options[q.ans] || '',
        why: q.paraphrase || q.evidence || '',
        source: 'timed-reading'
      });
    }
    renderTimedReading();
  }

  function nextTimedQ() {
    if (!RUN || RUN.mode !== 'timed-reading') return;
    if (RUN.index + 1 >= RUN.passage.questions.length) {
      RUN.phase = 'done';
      RUN.done = true;
      stopTick();
    } else {
      RUN.index += 1;
      RUN.answered = false;
      RUN.selected = -1;
      RUN.eliminated = {};
      RUN.elimMode = false;
      RUN.qStartedAt = Date.now();
    }
    renderTimedReading();
    scrollTop();
  }

  /* ==========================================================================
     GENERIC INTERACTIVE LAB CONTROLS (CBM, ELIMINATION, AUTOPSY, ANSWER, NEXT)
     ========================================================================== */
  function setConf(c) {
    if (!RUN || RUN.answered) return;
    RUN.toolsOpen = true;
    RUN.conf = (c === 'sure' || c === 'unsure' || c === 'guess') ? c : 'unsure';
    if (RUN.mode === 'timed-reading') renderTimedReading();
    else renderLab();
  }

  function toggleElimMode() {
    if (!RUN || RUN.answered) return;
    RUN.toolsOpen = true;
    RUN.elimMode = !RUN.elimMode;
    if (RUN.mode === 'timed-reading') renderTimedReading();
    else renderLab();
  }

  function toggleElim(idx) {
    if (!RUN || RUN.answered) return;
    RUN.toolsOpen = true;
    var k = Number(idx);
    RUN.eliminated[k] = !RUN.eliminated[k];
    if (RUN.mode === 'timed-reading') renderTimedReading();
    else renderLab();
  }

  function pickAutopsy(reasonId) {
    if (!RUN || !RUN.answered || RUN.autopsyPicked) return;
    RUN.autopsyPicked = reasonId;
    var q = RUN.items[RUN.index];
    if (S()) S().recordAutopsy(reasonId, { cat: q && q.cat, word: q && q.word });
    renderLab();
  }

  function answer(idx) {
    if (!RUN || RUN.answered || RUN.done) return;
    var q = RUN.items[RUN.index];
    if (!q) return;
    RUN.answered = true;
    RUN.selected = Number(idx);
    RUN.answers[RUN.index] = RUN.selected;
    var ok = RUN.selected === q.ans;
    if (ok) RUN.correct += 1;

    var elapsedSec = Math.max(1, Math.round((Date.now() - RUN.qStartedAt) / 1000));
    if (S()) {
      var elimCnt = RUN.eliminated ? Object.values(RUN.eliminated).filter(Boolean).length : 0;
      if (!RUN.isPlacement && typeof S().observeQuestionOutcome === 'function') {
        var obs = S().observeQuestionOutcome({
          ok: ok,
          cat: q.cat || 'tc.vocab',
          elapsedSec: elapsedSec,
          elimCount: elimCnt,
          conf: RUN.conf,
          skipCbm: !RUN.enableCbm,
          word: q.word || '',
          label: q.word || q.badge || q.stem.slice(0, 50),
          stem: q.stem || '',
          selectedText: q.options[RUN.selected] || '',
          answerText: q.options[q.ans] || '',
          mode: RUN.mode || '',
          why: q.why || ''
        }, W);
        RUN.paceOutcome = obs.pace;
        RUN.cbmOutcome = obs.cbm;
        if (obs.autoCause) {
          RUN.autopsyPicked = obs.autoCause.id;
          RUN.autoCause = obs.autoCause;
        }
      } else {
        RUN.paceOutcome = S().recordPace(RUN.part, elapsedSec);
        if (RUN.enableCbm) {
          RUN.cbmOutcome = S().recordCbm({
            ok: ok,
            conf: RUN.conf,
            label: q.word || q.badge || q.stem.slice(0, 50),
            cat: q.cat || 'tc.vocab',
            why: q.why || ''
          });
        }
      }
    }

    // Two-way sync back into Learning Hub
    if (H() && typeof H().syncExternalResult === 'function' && !RUN.isPlacement) {
      H().syncExternalResult({
        word: q.word || '',
        ok: ok,
        category: q.cat || 'tc.vocab',
        selected: q.options[RUN.selected] || '',
        answer: q.options[q.ans] || '',
        why: q.why || '',
        source: 'hub-lab:' + RUN.mode,
        conf: RUN.conf
      });
    }

    // If high-confidence error on a word, auto-flag fuzzy for Clarity Drill
    if (!ok && RUN.conf === 'sure' && q.word && O() && typeof O().markFuzzy === 'function') {
      O().markFuzzy(q.word, 'มั่นใจแต่ตอบผิดใน ' + RUN.title);
    }

    renderLab();
  }

  function next() {
    if (!RUN) return;
    if (RUN.index + 1 >= RUN.items.length) {
      RUN.done = true;
      stopTick();
      renderLabSummary();
      scrollTop();
      return;
    }
    RUN.index += 1;
    RUN.answered = false;
    RUN.selected = -1;
    RUN.conf = 'unsure';
    RUN.elimMode = false;
    RUN.eliminated = {};
    RUN.autopsyPicked = '';
    RUN.cbmOutcome = null;
    RUN.paceOutcome = null;
    RUN.qStartedAt = Date.now();
    renderLab();
    scrollTop();
  }

  function renderLab() {
    var el = appEl();
    if (!el || !RUN) return;
    if (RUN.done) { renderLabSummary(); return; }
    var q = RUN.items[RUN.index];
    if (!q) return;
    var n = RUN.index + 1;
    var total = RUN.items.length;
    var pct = Math.round((n / total) * 100);
    var sc = S();

    var stemHtml = q.isRichStem
      ? renderBoldTarget(q.stem)
      : (RUN.showXRay ? renderXRayHtml(q.stem) : esc(q.stem));

    var choicesHtml = q.options.map(function (opt, idx) {
      var isElim = !!(RUN.eliminated && RUN.eliminated[idx]);
      var cls = 'st-btn secondary cd-choice';
      var mark = '';
      if (RUN.answered) {
        if (idx === q.ans) { cls = 'st-btn cd-choice cd-opt-ok'; mark = '<span aria-hidden="true">✓</span>'; }
        else if (idx === RUN.selected) { cls = 'st-btn cd-choice cd-opt-bad'; mark = '<span aria-hidden="true">✗</span>'; }
        else cls = 'st-btn ghost cd-choice';
      } else if (isElim) {
        cls = 'st-btn ghost cd-choice lh-opt-elim';
        mark = '<small>ตัดทิ้งแล้ว</small>';
      }
      var fn = (!RUN.answered && RUN.elimMode) ? 'TGAT1HubLabs.toggleElim' : 'TGAT1HubLabs.answer';
      return '<button type="button" class="' + cls + '" ' + (RUN.answered ? 'disabled' : '') + ' data-act="call" data-fn="' + fn + '" data-args="[' + idx + ']">' +
        '<span class="cd-choice-l"><b>' + String.fromCharCode(65 + idx) + '.</b> ' + esc(opt) + '</span>' + mark +
      '</button>';
    }).join('');

    var toolsDrawerHtml = !RUN.answered
      ? '<details class="hc-tools lh-tools-fold u-mt-10"' + (RUN.toolsOpen ? ' open' : '') + '>' +
          '<summary>ตัวช่วยทำข้อสอบ (ตัดช้อยส์ · โครงสร้างประโยค · ความมั่นใจ)</summary>' +
          '<div class="hc-tools-body">' +
            (RUN.enableCbm ? (
              '<div class="st-inline">' +
                '<span class="hc-muted">มั่นใจแค่ไหน:</span>' +
                [['sure', 'ชัวร์'], ['unsure', 'ลังเล'], ['guess', 'เดา']].map(function (c) {
                  return '<button type="button" class="st-btn ' + (RUN.conf === c[0] ? '' : 'ghost') + ' small" data-act="call" data-fn="TGAT1HubLabs.setConf" data-args="[&quot;' + c[0] + '&quot;]">' + c[1] + '</button>';
                }).join('') +
              '</div>'
            ) : '') +
            '<div class="st-inline u-mt-8">' +
              (RUN.enableElim ? '<button type="button" class="st-btn ' + (RUN.elimMode ? 'secondary' : 'ghost') + ' small" data-act="call" data-fn="TGAT1HubLabs.toggleElimMode">' + (RUN.elimMode ? '✓ ปิดโหมดตัดช้อยส์' : '✕ ตัดช้อยส์') + '</button>' : '') +
              (RUN.enableXRay ? '<button type="button" class="st-btn ' + (RUN.showXRay ? 'secondary' : 'ghost') + ' small" data-act="call" data-fn="TGAT1HubLabs.toggleXRay">' + (RUN.showXRay ? '✓ ปิด X-Ray' : '🔍 X-Ray โครงสร้าง') + '</button>' : '') +
            '</div>' +
          '</div>' +
        '</details>'
      : '';

    var fbHtml = '';
    var nextDockHtml = '';
    if (RUN.answered) {
      var ok = RUN.selected === q.ans;
      var paceNote = RUN.paceOutcome ? '<span class="lh-pace-pill is-' + RUN.paceOutcome.zone + '">' + RUN.paceOutcome.sec + ' วิ · ' + esc(RUN.paceOutcome.label) + '</span>' : '';
      var autopsyHtml = '';
      if (!ok && sc && !RUN.isPlacement) {
        var autoC = RUN.autoCause;
        var cLbl = autoC ? autoC.label : (sc.AUTOPSY_REASONS[RUN.autopsyPicked || 'vocab'] ? sc.AUTOPSY_REASONS[RUN.autopsyPicked || 'vocab'].label : 'ขาดศัพท์/บริบท');
        autopsyHtml = '<p class="lh-mini u-mt-8">✓ ระบบวิเคราะห์สาเหตุและปรับคิวซ่อมให้อัตโนมัติแล้ว: <b>' + esc(cLbl) + '</b>' + (autoC && autoC.detail ? (' — ' + esc(autoC.detail)) : '') + '</p>';
      }
      var nextBtnLabel = n >= total ? 'ดูสรุปผล →' : 'ข้อถัดไป (' + (n + 1) + '/' + total + ') →';
      var dockVerdict = ok ? '✓ ถูกต้อง!' : '✗ เฉลย: ' + String.fromCharCode(65 + q.ans);

      fbHtml =
        '<div class="st-alert ' + (ok ? '' : 'bad') + ' u-mt-14">' +
          '<div class="st-inline u-between"><b>' + (ok ? '✓ ถูกต้อง!' : '✗ ยังไม่ถูก · คำตอบที่ถูกคือ ' + String.fromCharCode(65 + q.ans)) + '</b>' + paceNote + '</div>' +
          '<div class="st-clarity-box u-mt-8"><div class="st-clarity-head">💡 เฉลยเชิงลึก</div><p>' + esc(q.why || '') + '</p></div>' +
          autopsyHtml +
        '</div>';
      nextDockHtml =
        '<div class="lh-next-dock" role="region" aria-label="ไปข้อถัดไป">' +
          '<span class="lh-next-dock-msg ' + (ok ? 'is-ok' : 'is-bad') + '">' + dockVerdict + '</span>' +
          '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1HubLabs.next">' + nextBtnLabel + '</button>' +
        '</div>';
    }

    el.innerHTML =
      '<div class="lh-top st-inline u-between">' +
        '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1HubLabs.exit">← กลับ Learning Hub</button>' +
        '<span id="labPaceClock" class="lh-pace-pill is-ok">กำลังจับจังหวะ...</span>' +
      '</div>' +
      '<section class="st-card lh-card">' +
        '<div class="st-eyebrow">' + esc(RUN.eyebrow) + '</div>' +
        '<h1 class="st-title">' + esc(RUN.title) + ' · ข้อ ' + n + '/' + total + '</h1>' +
        '<p class="lh-mini">' + esc(RUN.subtitle) + '</p>' +
        '<div class="lh-bar u-mt-10"><i style="width:' + pct + '%"></i></div>' +
        '<div class="st-inline u-between u-mt-12"><span class="st-tag blue">' + esc(q.badge || 'TGAT1') + '</span></div>' +
        (q.clue ? '<p class="lh-mini u-mt-8"><b>แนวคิด:</b> ' + esc(q.clue) + '</p>' : '') +
        (RUN.showXRay ? '<p class="lh-mini u-mt-4"><mark class="lh-xr-subj">ประธาน [S]</mark> · <mark class="lh-xr-verb">กริยาแท้ [V]</mark> · <span class="lh-xr-mod">(ส่วนขยาย)</span></p>' : '') +
        '<div class="st-clarity-box u-mt-10"><p class="lh-p-read" lang="en">' + stemHtml + '</p></div>' +
        toolsDrawerHtml +
        '<div class="st-grid two u-mt-12">' + choicesHtml + '</div>' +
        fbHtml +
      '</section>' +
      nextDockHtml;
  }

  function renderLabSummary() {
    var el = appEl();
    if (!el || !RUN) return;
    var sc = S();
    var total = RUN.items.length || 1;
    var pct = Math.round((RUN.correct / total) * 100);

    if (RUN.isPlacement && sc) {
      var res = sc.scorePlacement(RUN.answers);
      el.innerHTML =
        '<div class="lh-top"><button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1HubLabs.exit">← กลับ Learning Hub</button></div>' +
        '<section class="st-card lh-card">' +
          '<div class="st-eyebrow">DIAGNOSTIC PLACEMENT RESULT · ผลวัดระดับ TGAT1</div>' +
          '<h1 class="st-title">ระดับประเมินปัจจุบัน: ' + esc(res.cefr) + ' (' + res.score + '/' + res.total + ' · ' + res.pct + '%)</h1>' +
          '<div class="lh-kpis u-mt-12">' +
            '<div><b>' + res.byTier.A2.k + '/' + res.byTier.A2.n + '</b><small>ฐาน A2</small></div>' +
            '<div><b>' + res.byTier.B1.k + '/' + res.byTier.B1.n + '</b><small>ระดับ B1</small></div>' +
            '<div><b>' + res.byTier.B2.k + '/' + res.byTier.B2.n + '</b><small>ระดับสอบ B2</small></div>' +
            '<div><b>บทที่ ' + res.startUnit + '</b><small>จุดเริ่มแนะนำ</small></div>' +
          '</div>' +
          '<div class="st-clarity-box u-mt-12"><div class="st-clarity-head">🎯 แผนเริ่มต้นที่เหมาะกับระดับของคุณ</div><p>' + esc(res.advice) + '</p></div>' +
          '<div class="lh-actions u-mt-14">' +
            '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1HubLabs.exit">กลับ Learning Hub เพื่อเริ่มตามแผน</button>' +
          '</div>' +
        '</section>';
      return;
    }

    var cbm = sc ? sc.getCbmSummary() : null;
    el.innerHTML =
      '<div class="lh-top"><button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1HubLabs.exit">← กลับ Learning Hub</button></div>' +
      '<section class="st-card lh-card">' +
        '<div class="st-eyebrow">LAB COMPLETE · ซิงก์ข้อมูลเข้า Learning Hub เรียบร้อย</div>' +
        '<h1 class="st-title">จบชุด: ' + esc(RUN.title) + '</h1>' +
        '<div class="lh-kpis u-mt-12">' +
          '<div><b>' + RUN.correct + '/' + total + '</b><small>คะแนนรอบนี้ (' + pct + '%)</small></div>' +
          (cbm ? '<div><b>' + cbm.calibrationPct + '%</b><small>ความแม่นยำการประเมินตน (CBM)</small></div>' : '') +
          (cbm ? '<div><b>' + cbm.sureWrong + '</b><small>จุดมั่นใจแต่ผิดสะสม</small></div>' : '') +
        '</div>' +
        '<div class="lh-actions u-mt-14">' +
          '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1HubLabs.exit">กลับ Learning Hub</button>' +
        '</div>' +
      '</section>';
  }

  /* ==========================================================================
     7-DAY FINAL TAPER PERSONALIZED CHEAT-SHEET — Feature #20
     ========================================================================== */
  function openFinalTaper() {
    stopTick();
    var el = appEl();
    var sc = S();
    var h = H();
    var opt = O();
    if (!el || !sc) return;
    var hubState = h && typeof h.state === 'function' ? h.state() : {};
    var plan = h && typeof h.plan === 'function' ? h.plan() : { daysLeft: 7 };
    var fuzzy = opt && typeof opt.getFuzzyList === 'function' ? opt.getFuzzyList() : [];
    var cbm = sc.getCbmSummary();
    var auto = sc.getAutopsySummary();
    var roi = sc.computeBlueprintROI(hubState, 75);
    var brief = sc.buildFinalTaperBrief(hubState, fuzzy, cbm, auto, roi, plan.daysLeft);

    el.innerHTML =
      '<div class="lh-top st-inline u-between">' +
        '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1HubLabs.exit">← กลับ Learning Hub</button>' +
        '<button type="button" class="st-btn secondary small" data-act="call" data-fn="TGAT1HubLabs.printTaper">🖨 พิมพ์สรุป 1 หน้า</button>' +
      '</div>' +
      '<section class="st-card lh-card">' +
        '<div class="st-eyebrow">PRE-EXAM 7-DAY FINAL TAPER · แผ่นสรุปโค้งสุดท้ายเฉพาะตัวคุณ</div>' +
        '<h1 class="st-title">แผนโค้งสุดท้าย 7 วันก่อนสอบ TGAT1 (อีก ' + brief.daysLeft + ' วัน)</h1>' +
        '<p class="lh-mini">อิงงานวิจัยช่วง Taper: 7 วันสุดท้ายห้ามอัดเนื้อหาใหม่จำนวนมาก แต่ให้ย้ำเฉพาะ “กับดักที่ตัวเองเคยมั่นใจผิด + คำที่ยังคุ้นไม่ชัวร์ + พาร์ทที่ดึงคะแนนได้ไวสุด”</p>' +
        '<div class="lh-kpis u-mt-12">' +
          '<div><b>' + brief.projectedScore + '/100</b><small>คะแนนคาดการณ์ปัจจุบัน</small></div>' +
          '<div><b>' + brief.targetScore + '/100</b><small>เป้าหมาย</small></div>' +
          '<div><b>' + brief.dangerItems.length + '</b><small>จุดมั่นใจแต่ผิด (Danger)</small></div>' +
          '<div><b>' + brief.fuzzyWords.length + '</b><small>คำคุ้นแต่ไม่ชัวร์ในคิว</small></div>' +
        '</div>' +
      '</section>' +
      '<div class="lh-grid">' +
        '<section class="st-card lh-card">' +
          '<h2>⚠️ Danger List (เคยมั่นใจแต่ผิด) &amp; คำค้าง Clarity</h2>' +
          (brief.dangerItems.length
            ? brief.dangerItems.map(function (d) { return '<div class="st-clarity-box u-mt-8"><b>' + esc(d.label) + '</b><p class="lh-mini u-mt-4">' + esc(d.why || d.cat) + '</p></div>'; }).join('')
            : '<p class="lh-mini">ยังไม่มีจุด Danger สะสม — ลองทำ Mixed Trap Interleaving พร้อมกด CBM เพื่อสแกนจุดบอด</p>') +
          (brief.fuzzyWords.length
            ? '<p class="lh-mini u-mt-10"><b>คำคุ้นแต่ไม่ชัวร์:</b> ' + brief.fuzzyWords.map(function (f) { return esc(f.w); }).join(' · ') + '</p>'
            : '') +
        '</section>' +
        '<section class="st-card lh-card">' +
          '<h2>🎯 พาร์ทที่คุ้มเวลาที่สุด (Top ROI) &amp; สาเหตุผิดหลัก</h2>' +
          '<ul class="lh-list">' + brief.topRoi.map(function (r) {
            return '<li><span><b>' + esc(r.title) + '</b></span><small>ตอนนี้ ' + r.estPct + '% · ลุ้นเพิ่ม +' + r.potentialGain + ' คะแนน</small></li>';
          }).join('') + '</ul>' +
          (brief.topAutopsy ? '<p class="lh-mini u-mt-10"><b>สาเหตุที่พลาดบ่อยสุดของคุณ:</b> ' + esc(brief.topAutopsy.label) + '</p>' : '') +
        '</section>' +
      '</div>' +
      '<section class="st-card lh-card">' +
        '<h2>🇹🇭 6 กับดักคิดแบบไทย (L1 Interference) ที่ต้องระวังในห้องสอบ</h2>' +
        '<div class="st-grid two u-mt-10">' +
          brief.l1Traps.map(function (t) {
            return '<div class="st-clarity-box">' +
              '<div class="st-clarity-head">' + esc(t.tag) + '</div>' +
              '<p class="lh-mini"><b>✗ แปลแบบไทย:</b> <span lang="en">' + esc(t.thaiThink) + '</span></p>' +
              '<p class="lh-mini"><b>✓ อังกฤษจริง:</b> <span lang="en">' + esc(t.englishReal) + '</span></p>' +
              '<p class="lh-mini">' + esc(t.why) + '</p>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</section>' +
      '<section class="st-card lh-card">' +
        '<h2>📅 ตาราง Taper 7 วันก่อนเข้าห้องสอบจริง</h2>' +
        '<ul class="lh-list">' + brief.schedule.map(function (row) {
          return '<li><span><b>' + esc(row.day) + '</b> · ' + esc(row.focus) + '</span><small>~' + row.mins + ' นาที</small></li>';
        }).join('') + '</ul>' +
      '</section>';
    scrollTop();
  }

  function printTaper() {
    try { if (typeof W.print === 'function') W.print(); } catch (_) {}
  }

  function exit() {
    stopTick();
    RUN = null;
    if (H() && typeof H().open === 'function') H().open();
  }

  W.TGAT1HubLabs = {
    startPlacement: startPlacement,
    startInterleave: startInterleave,
    startWordFormLab: startWordFormLab,
    startCollocationLab: startCollocationLab,
    startContextGuessLab: startContextGuessLab,
    startSpeakingToneLab: startSpeakingToneLab,
    startTimedReadingLab: startTimedReadingLab,
    startWeeklyRescue: startWeeklyRescue,
    openFinalTaper: openFinalTaper,
    printTaper: printTaper,
    finishReadingPhase: finishReadingPhase,
    toggleXRay: toggleTimedXRay,
    setConf: setConf,
    toggleElimMode: toggleElimMode,
    toggleElim: toggleElim,
    pickAutopsy: pickAutopsy,
    answer: answer,
    next: next,
    answerTimedQ: answerTimedQ,
    nextTimedQ: nextTimedQ,
    exit: exit,
    renderXRayHtml: renderXRayHtml
  };
})(typeof window !== 'undefined' ? window : globalThis);
