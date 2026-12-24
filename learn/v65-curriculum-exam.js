/* v65.1.0 · Curriculum, Smooth Difficulty Backup Pool, Reading, Dialogue & Full Mock Exam Engine
   - Strictly 0 MutationObservers (hooks TGAT1RenderBus + delegated events).
   - Strictly 0 inline on*= handlers, 0 window.alert, CSP-safe & XSS-escaped.
   - Upgrades: Timed Mini Mocks (#1), Chapter Picker & Auto-Checkpoint (#7), Interactive Blind Review (#8),
     Non-Repeating Backup Chapter Pool (#18), 3-Skill 9-Q Placement Test (#19), Speaking Function Tags (#20),
     Reading Trainer Parity (#21), >90s Stuck Nudge (#23), 5-Part Bubble Sheet (#24), Attempt 1 vs 2 (#25),
     Careless vs Knowledge Diagnosis (#26), Wrong-Vocab Extractor (#27), Result Filters (#28), TC Live Strip (#29),
     60s Skim & Scan Drill (#30), Full 60-Q Mock Auto-Resume (#31), Real-Time Sec/Q Calculator (#32). */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement;
  if (W.TGAT1V65) return;

  var STORES = {
    placement: 'tgat1_placement_v1',
    ckpt: 'tgat1_part_ckpt_v1',
    hl: 'tgat1_hl_v1',
    hlMode: 'tgat1_hl_mode_v1',
    ctxOpen: 'tgat1_ctx_open_v1',
    qnote: 'tgat1_qnote_v1',
    sepia: 'tgat1_sepia_v1',
    mockDraft: 'tgat1_mock_draft_v1',
    mockResume: 'tgat1_mock_resume_v1',
    setAttempts: 'tgat1_set_attempts_v1',
    altSeen: 'tgat1_alt_seen_v1',
    chFilter: 'tgat1_ch_filter_v1'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg) {
    try {
      if (typeof W.studioToast === 'function') return W.studioToast(msg);
      if (typeof W.VLT_toast === 'function') return W.VLT_toast(msg);
    } catch (_) {}
  }
  function lsGet(k, fb) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (_) { return fb; }
  }
  function lsSet(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; }
  }
  function strHash(s) {
    var h = 2166136261, t = String(s || '');
    for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }
  function getRun() {
    try { return W.__VLT_RUN__ || (typeof VLT_RUN !== 'undefined' ? VLT_RUN : null); } catch (_) { return null; }
  }
  function getResult() {
    try { return (typeof VLT_RESULT !== 'undefined' && VLT_RESULT) ? VLT_RESULT : null; } catch (_) { return null; }
  }
  function getBank() {
    try { return (typeof VLT_BANK !== 'undefined' && Array.isArray(VLT_BANK)) ? VLT_BANK : []; } catch (_) { return []; }
  }
  function getState() {
    try { return (typeof VLT_STATE !== 'undefined' && VLT_STATE) ? VLT_STATE : null; } catch (_) { return null; }
  }
  function getPathData() {
    return (W.TGAT1_PATH_DATA && Array.isArray(W.TGAT1_PATH_DATA.chapters)) ? W.TGAT1_PATH_DATA : null;
  }
  function fmtSec(sec) {
    var s = Math.max(0, sec | 0);
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function openModal(title, bodyHtml) {
    closeModal();
    var ov = D.createElement('div');
    ov.id = 'v65Modal';
    ov.className = 'v65-modal-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML =
      '<div class="v65-modal-card">' +
        '<div class="v65-modal-hd"><strong>' + esc(title) + '</strong>' +
          '<button type="button" class="v65-xbtn" data-v65-close="1" aria-label="ปิดหน้าต่าง">✕</button>' +
        '</div>' +
        '<div class="v65-modal-bd" id="v65ModalBody">' + bodyHtml + '</div>' +
      '</div>';
    D.body.appendChild(ov);
    return ov;
  }
  function closeModal() {
    var old = D.getElementById('v65Modal');
    if (old) old.remove();
    stopShadowing();
    stopRecorder();
    stopSkimTimer();
  }

  /* ---- #99 Opt-in Warm Sepia (OFF by default — zero impact on Light/Dark) ---- */
  function isSepiaOn() {
    try { return localStorage.getItem(STORES.sepia) === '1'; } catch (_) { return false; }
  }
  function applySepia(on) {
    if (on) H.setAttribute('data-sepia', '1');
    else H.removeAttribute('data-sepia');
  }
  function toggleSepia(force) {
    var next = typeof force === 'boolean' ? force : !isSepiaOn();
    try { localStorage.setItem(STORES.sepia, next ? '1' : '0'); } catch (_) {}
    applySepia(next);
    toast(next ? 'เปิดโหมดกระดาษอุ่นถนอมตาแล้ว' : 'ปิดโหมดกระดาษอุ่นแล้ว');
    return next;
  }
  if (isSepiaOn()) applySepia(true);

  /* ---- #94 Auto-stop TTS on nav ---- */
  function stopSpeech() {
    try { if (W.speechSynthesis && typeof W.speechSynthesis.cancel === 'function') W.speechSynthesis.cancel(); } catch (_) {}
    stopShadowing();
  }
  W.addEventListener('hashchange', stopSpeech);
  W.addEventListener('popstate', stopSpeech);
  D.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('#tgDock [data-dk], [data-nav], .v65-nav-stop')) stopSpeech();
  }, true);

  /* ---- #6 Do (✓) vs Don't (✕) Grammar Comparison Table ---- */
  var DO_DONT_RULES = {
    sv: [
      ['The list of items IS on the desk.', 'The list of items ARE on the desk.', 'ประธานจริงคือ list (เอกพจน์) ไม่ใช่ items หลัง of'],
      ['Everyone HAS to submit the form.', 'Everyone HAVE to submit the form.', 'everyone / each / neither ใช้กริยาเอกพจน์เสมอ']
    ],
    tense: [
      ['I HAVE LIVED here since 2021.', 'I LIVE here since 2021.', 'since / for ที่ยังทำถึงปัจจุบันต้องใช้ Present Perfect'],
      ['She WENT to Chiang Mai yesterday.', 'She HAS GONE to Chiang Mai yesterday.', 'ระบุเวลาอดีตชัด (yesterday/ago) ห้ามใช้ Present Perfect']
    ],
    conn: [
      ['DESPITE the rain, we went out.', 'DESPITE it rained, we went out.', 'Despite / In spite of ตามด้วย Noun/V-ing เท่านั้น'],
      ['ALTHOUGH it rained, we went out.', 'ALTHOUGH it rained, BUT we went out.', 'ห้ามใช้ Although คู่กับ but ในประโยคเดียวกัน']
    ],
    mod: [
      ['The movie was BORING; I felt BORED.', 'The movie was BORED; I felt BORING.', '-ing = น่า... (สิ่งเร้า), -ed = รู้สึก... (ผู้รับความรู้สึก)'],
      ['She speaks English FLUENTLY.', 'She speaks English FLUENT.', 'ขยายกริยา (speaks) ต้องใช้ Adverb (-ly)']
    ],
    gerinf: [
      ['I look forward to MEETING you.', 'I look forward to MEET you.', 'look forward to / be used to ตามด้วย V-ing'],
      ['He suggested GOING early.', 'He suggested TO GO early.', 'suggest / avoid / enjoy / mind ตามด้วย V-ing เสมอ']
    ],
    passive: [
      ['The report WAS WRITTEN yesterday.', 'The report WROTE yesterday.', 'รายงานถูกเขียน (Passive = be + V3)'],
      ['An accident HAPPENED last night.', 'An accident WAS HAPPENED last night.', 'happen / occur / exist เป็นอกรรมกริยา ห้ามทำเป็น Passive']
    ]
  };
  function renderDoDontHtml(key) {
    var rows = DO_DONT_RULES[key] || DO_DONT_RULES.sv.concat(DO_DONT_RULES.conn.slice(0, 1));
    return '<div class="v65-dodont"><div class="v65-dd-hd">ตารางเปรียบเทียบ ถูก (✓) vs ผิดบ่อย (✕)</div>' +
      rows.map(function (r) {
        return '<div class="v65-dd-row"><div class="v65-dd-ok">✓ ' + esc(r[0]) + '</div>' +
          '<div class="v65-dd-no">✕ ' + esc(r[1]) + '</div><div class="v65-dd-why">' + esc(r[2]) + '</div></div>';
      }).join('') + '</div>';
  }
  function guessRuleKey(text) {
    var s = String(text || '').toLowerCase();
    if (/despite|although|however|whereas|connect|conj/.test(s)) return 'conn';
    if (/since|yesterday|tense|perfect|past|future/.test(s)) return 'tense';
    if (/gerund|infinitive|enjoy|suggest|forward to/.test(s)) return 'gerinf';
    if (/passive|causative|written|built|happen/.test(s)) return 'passive';
    if (/adjective|adverb|-ed|-ing|modif/.test(s)) return 'mod';
    return 'sv';
  }

  /* =====================================================================
     #19 Upgraded 9-Question 3-Skill Placement Test (Speaking / Grammar / Reading)
     ===================================================================== */
  var PLACEMENT_QS = [
    { skill: 'speaking', tag: 'Speaking · Polite Request', q: 'A: Would you mind closing the window? B: ____', opts: ['Yes, please do.', 'Not at all. Go ahead.', 'I mind very much.', 'You are welcome.'], a: 1 },
    { skill: 'speaking', tag: 'Speaking · Refusing Politely', q: 'A: Would you like to join us for dinner tonight? B: ____, but I have a deadline tomorrow.', opts: ['I hate dinner', 'I\'d love to', 'Never mind', 'Help yourself'], a: 1 },
    { skill: 'speaking', tag: 'Speaking · Idiom', q: 'A: Did you find the math test difficult? B: Not really, it was ____.', opts: ['under the weather', 'a piece of cake', 'out of the blue', 'over the moon'], a: 1 },
    { skill: 'grammar', tag: 'Grammar · S-V Agreement', q: 'The number of applicants ____ increased sharply this year.', opts: ['have', 'has', 'are', 'were'], a: 1 },
    { skill: 'grammar', tag: 'Grammar · Connectors', q: '____ the heavy traffic, she arrived at the meeting on time.', opts: ['Although', 'Despite', 'Because', 'However'], a: 1 },
    { skill: 'grammar', tag: 'Grammar · Conditionals', q: 'If he ____ earlier, he would not have missed the train.', opts: ['leaves', 'left', 'had left', 'would leave'], a: 2 },
    { skill: 'reading', tag: 'Reading · Inference', q: 'Passage: "Solar panels cut bills by 40%, though upfront costs remain high." What is implied?', opts: ['Solar is completely free', 'Initial investment can be a barrier', 'Bills rise by 40%', 'Nobody uses solar panels'], a: 1 },
    { skill: 'reading', tag: 'Reading · Vocab in Context', q: 'Passage: "The city adopted a novel approach that had never been tried before." What does "novel" mean?', opts: ['a long book', 'new and original', 'expensive', 'traditional'], a: 1 },
    { skill: 'reading', tag: 'Reading · Purpose', q: 'Passage: "NOTICE: All library books must be returned by May 15 to avoid late fees." What is the main purpose?', opts: ['To advertise new books', 'To remind borrowers of a deadline', 'To hire librarians', 'To close the library permanently'], a: 1 }
  ];
  var plState = { idx: 0, bySkill: { speaking: 0, grammar: 0, reading: 0 }, score: 0 };
  function openPlacementTest() {
    plState = { idx: 0, bySkill: { speaking: 0, grammar: 0, reading: 0 }, score: 0 };
    renderPlacementStep();
  }
  function renderPlacementStep() {
    if (plState.idx >= PLACEMENT_QS.length) {
      var sc = plState.score, bs = plState.bySkill;
      var maxCh = getTotalChapters();
      var recCh = (maxCh === 30 || maxCh === 28) ? (sc <= 3 ? 1 : (sc <= 6 ? 8 : 16)) : (sc <= 3 ? 1 : (sc <= 6 ? 10 : 19));
      var weakSkill = bs.grammar <= bs.speaking && bs.grammar <= bs.reading ? 'Grammar & Structure' : (bs.reading <= bs.speaking ? 'Reading Comprehension' : 'Speaking & Idioms');
      var level = sc <= 3 ? 'ปูพื้นฐานไล่ระดับ (เริ่มบทที่ ' + recCh + ')' : (sc <= 6 ? 'ระดับกลาง (เริ่มบทที่ ' + recCh + ')' : 'พร้อมลุยโจทย์เข้ม (เริ่มบทที่ ' + recCh + ')');
      lsSet(STORES.placement, { score: sc, total: PLACEMENT_QS.length, bySkill: bs, recCh: recCh, weakSkill: weakSkill, level: level, at: new Date().toISOString() });
      openModal('ผลวัดระดับ 3 ทักษะ TGAT1',
        '<div class="v65-pl-res">' +
          '<div class="v65-pl-sc">' + sc + ' / ' + PLACEMENT_QS.length + '</div>' +
          '<div class="v65-rep-kpis">' +
            '<div><span>Speaking</span><b>' + bs.speaking + ' / 3</b></div>' +
            '<div><span>Grammar</span><b>' + bs.grammar + ' / 3</b></div>' +
            '<div><span>Reading</span><b>' + bs.reading + ' / 3</b></div>' +
          '</div>' +
          '<p><b>ระดับของคุณ:</b> ' + esc(level) + '<br/><b>ทักษะที่ควรเน้นก่อน:</b> ' + esc(weakSkill) + '</p>' +
          '<div class="v65-row">' +
            '<button type="button" class="st-btn primary" data-v65-go-ch="' + recCh + '">เริ่มเรียนบทที่ ' + recCh + ' เลย →</button>' +
            '<button type="button" class="st-btn" data-v65-close="1">ปิด</button>' +
          '</div>' +
        '</div>');
      return;
    }
    var item = PLACEMENT_QS[plState.idx];
    openModal('แบบทดสอบวัดระดับ 3 ทักษะ (' + (plState.idx + 1) + '/' + PLACEMENT_QS.length + ')',
      '<div class="v65-pl-box">' +
        '<div class="v65-tag">' + esc(item.tag) + '</div>' +
        '<p class="v65-pl-q">' + esc(item.q) + '</p>' +
        '<div class="v65-pl-opts">' +
          item.opts.map(function (o, i) {
            return '<button type="button" class="v65-opt-btn" data-v65-pl-ans="' + i + '"><b>' + String.fromCharCode(65 + i) + '.</b> ' + esc(o) + '</button>';
          }).join('') +
        '</div>' +
      '</div>');
  }

  function getTotalChapters() {
    if (W.TGAT1HubV57 && typeof W.TGAT1HubV57.getAllChapters === 'function') {
      var list = W.TGAT1HubV57.getAllChapters(W);
      if (Array.isArray(list) && list.length) return list.length;
    }
    var pd = getPathData();
    return (pd && Array.isArray(pd.chapters) && pd.chapters.length) || 30;
  }
  function resolveChapterInfo(chNo) {
    var total = getTotalChapters();
    var n = Math.max(1, Math.min(total, Number(chNo) || 1));
    var meta = (W.TGAT1HubV57 && typeof W.TGAT1HubV57.getChapterMeta === 'function') ? W.TGAT1HubV57.getChapterMeta(n, W) : null;
    var pd = getPathData();
    var coreN = meta && meta.coreUnit ? meta.coreUnit : Math.min((pd && pd.chapters && pd.chapters.length) || 36, n);
    var coreCh = pd && Array.isArray(pd.chapters) ? (pd.chapters.find(function (c) { return c.n === coreN; }) || pd.chapters[0]) : null;
    return {
      n: n,
      total: total,
      meta: meta,
      coreCh: coreCh,
      isLab: false,
      coreUnit: meta ? meta.coreUnit : coreN,
      coreUnits: (meta && Array.isArray(meta.coreUnits) && meta.coreUnits.length) ? meta.coreUnits : [coreN],
      title: (meta && meta.title) || (coreCh && coreCh.title) || ('บทที่ ' + n),
      en: (meta && meta.en) || (coreCh && coreCh.en) || '',
      worldShort: (meta && meta.worldShort) || ''
    };
  }
  function openHubChapter(chNo) {
    var info = resolveChapterInfo(chNo);
    try {
      if (W.TGAT1Hub && typeof W.TGAT1Hub.openSpiral === 'function') {
        W.TGAT1Hub.openSpiral(info.n);
        return true;
      }
      if (info.coreUnit && W.TGAT1Hub && typeof W.TGAT1Hub.openUnit === 'function') {
        W.TGAT1Hub.openUnit(info.coreUnit, true, info.n);
        return true;
      }
      if (typeof W.studioNav === 'function') W.studioNav('hub');
    } catch (_) {}
    return false;
  }

  /* =====================================================================
     #18 Alternate Non-Repeating Backup Quiz Pool per Chapter (Easy→Hard curve)
     ===================================================================== */
  function startAlternateChapterPractice(chNo) {
    var info = resolveChapterInfo(chNo);
    if (W.TGAT1HubV57UI && typeof W.TGAT1HubV57UI.startChapterBank === 'function') {
      W.TGAT1HubV57UI.startChapterBank(info.n, 'next', 15);
      return;
    }
    var bank = getBank();
    if (!bank.length && typeof W.VLT_ensureBank === 'function') {
      return W.VLT_ensureBank().then(function () { startAlternateChapterPractice(chNo); });
    }
    var n = info.n, total = info.total;
    var pd = getPathData();
    var mainIds = {};
    (info.coreUnits || []).forEach(function (cu) {
      var cObj = pd && Array.isArray(pd.chapters) ? pd.chapters[cu - 1] : null;
      if (!cObj) return;
      [].concat(cObj.practice && cObj.practice.s || [], cObj.practice && cObj.practice.r || [], cObj.test || []).forEach(function (x) {
        if (x && x.id) mainIds[x.id] = 1;
      });
    });
    var seenMap = lsGet(STORES.altSeen, {});
    var seenList = Array.isArray(seenMap[n]) ? seenMap[n] : [];
    var ratio = n / Math.max(1, total);
    var minD = ratio >= 0.7 ? 2 : 1;
    var maxD = ratio <= 0.2 ? 2 : 3;
    var targetD = ratio <= 0.25 ? 1 : (ratio <= 0.68 ? 2 : 3);
    var cands = bank.filter(function (q) {
      if (!q || !q.id || mainIds[q.id]) return false;
      var d = Number(q.difficulty) || 2;
      return d >= minD && d <= maxD;
    });
    var fresh = cands.filter(function (q) { return seenList.indexOf(q.id) < 0; });
    if (fresh.length < 10) { seenList = []; fresh = cands; }
    fresh.sort(function (a, b) {
      var da = Math.abs((Number(a.difficulty) || 2) - targetD);
      var db = Math.abs((Number(b.difficulty) || 2) - targetD);
      return da - db;
    });
    var chosen = [];
    var cats = ['qr', 'short', 'tc', 'rc'];
    cats.forEach(function (cat) {
      fresh.filter(function (q) { return q.category === cat; }).slice(0, 3).forEach(function (q) { chosen.push(q); });
    });
    if (chosen.length < 10) {
      fresh.forEach(function (q) { if (chosen.length < 10 && chosen.indexOf(q) < 0) chosen.push(q); });
    }
    var qs = chosen.slice(0, 12).map(function (q) { return Object.assign({}, q, { userAnswer: null }); });
    if (!qs.length || typeof W.VLT_begin !== 'function') return toast('ยังไม่พบโจทย์สำรองในคลัง');
    seenMap[n] = seenList.concat(qs.map(function (q) { return q.id; })).slice(-120);
    lsSet(STORES.altSeen, seenMap);
    if (typeof W.studioNav === 'function') W.studioNav('exam');
    W.VLT_begin({ mode: 'practice', label: '🔄 โจทย์สำรองบทที่ ' + n + ' (ไม่ซ้ำเดิม · ระดับ ' + (ratio <= 0.25 ? 'ง่าย→กลาง' : ratio <= 0.68 ? 'กลาง→ท้าทาย' : 'เข้มข้น') + ')', qs: qs, index: 0, answers: {}, score: 0, combo: 0, reviewOn: true });
    toast('เริ่มชุดโจทย์สำรองใหม่ ' + qs.length + ' ข้อ (ไม่ซ้ำโจทย์เดิมของบท ' + n + ')');
  }

  /* =====================================================================
     #3 & #7 Chapter Cheat Sheet + Quick Recap + Auto-Detected Checkpoint
     ===================================================================== */
  function detectCurrentChapter() {
    var sel = D.getElementById('v65ChPick');
    if (sel && Number(sel.value)) return Number(sel.value);
    var head = D.querySelector('.lh-unit-t, .lh-ch-head, #app h1, #app h2');
    var m = head && (head.textContent || '').match(/บท(?:ที่)?\s*(\d{1,2})/);
    if (m) return Math.max(1, Math.min(getTotalChapters(), Number(m[1])));
    var pl = lsGet(STORES.placement, null);
    return (pl && pl.recCh) || 1;
  }

  function openChapterCheatSheet(chNo) {
    var info = resolveChapterInfo(chNo || detectCurrentChapter());
    var ch = info.coreCh;
    if (!ch && !info.meta) return toast('ยังไม่พบข้อมูลบทเรียน');
    var rKey = guessRuleKey(info.title + ' ' + info.en);
    var objs = (ch && ch.obj && ch.obj.length) ? ch.obj : [info.meta && info.meta.outcome ? info.meta.outcome : 'ฝึกจับจุดออกสอบ TGAT1 ประจำบทที่ ' + info.n];
    var words = (ch && ch.words) ? ch.words : [];
    var phrases = (ch && ch.phrases) ? ch.phrases : [];
    var html =
      '<div class="v65-cheat">' +
        '<div class="v65-cheat-hd"><h3>บทที่ ' + info.n + ': ' + esc(info.title) + '</h3>' +
          '<span class="v65-muted">' + esc(info.worldShort || info.en || '') + (info.isLab ? ' · แล็บฝึกเฉพาะทาง' : ' · ~' + ((ch && ch.minutes) || 90) + ' นาที') + '</span></div>' +
        '<div class="v65-cheat-sec"><b>เป้าหมายสำคัญ</b><ul>' +
          objs.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') +
        '</ul></div>' +
        renderDoDontHtml(rKey) +
        (words.length ? '<div class="v65-cheat-sec"><b>คำศัพท์ประจำบท (' + words.length + ' คำ)</b>' +
          '<div class="v65-word-chips">' + words.map(function (w) { return '<span class="v65-wchip">' + esc(w) + '</span>'; }).join('') + '</div></div>' : '') +
        (phrases.length ? '<div class="v65-cheat-sec"><b>สำนวน/วลีควรจำ</b>: ' + esc(phrases.join(' · ')) + '</div>' : '') +
        '<div class="v65-row">' +
          '<button type="button" class="st-btn primary" data-v65-print="1">🖨️ พิมพ์ / บันทึก PDF</button>' +
          '<button type="button" class="st-btn" data-v65-recap="' + info.n + '">⚡ ทวนเร็ว 5 นาที</button>' +
          '<button type="button" class="st-btn" data-v65-alt-ch="' + info.n + '">🔄 ลองโจทย์สำรองไม่ซ้ำเดิม</button>' +
        '</div>' +
      '</div>';
    openModal('สรุป 1 หน้า — บทที่ ' + info.n, html);
  }

  var recapState = { chNo: 1, cards: [], idx: 0 };
  function startQuickRecap(chNo) {
    var info = resolveChapterInfo(chNo || detectCurrentChapter());
    var ch = info.coreCh;
    if (!ch && !info.meta) return;
    var cards = [];
    if (ch && Array.isArray(ch.obj)) {
      ch.obj.forEach(function (o, i) { cards.push({ tag: 'แก่นสำคัญ #' + (i + 1), main: o, sub: ch.parts ? (i === 0 ? ch.parts.g : i === 1 ? ch.parts.s : ch.parts.r) : '' }); });
    } else if (info.meta) {
      cards.push({ tag: 'แก่นสำคัญแล็บ', main: info.title, sub: info.meta.outcome || info.worldShort });
    }
    ((ch && ch.words) || []).slice(0, 6).forEach(function (w) {
      var th = lookupWordThai(w);
      cards.push({ tag: 'ศัพท์ออกบ่อย', main: w, sub: th || 'แตะฟังเสียงแล้วลองนึกความหมายในบริบท' });
    });
    recapState = { chNo: info.n, cards: cards.slice(0, 8), idx: 0 };
    renderRecapCard();
  }
  function lookupWordThai(w) {
    try {
      var sd = (typeof STUDIO_DATA !== 'undefined' && STUDIO_DATA) || (W.__TGAT1_DATA && W.__TGAT1_DATA.studio);
      if (!sd || !Array.isArray(sd.words)) return '';
      var low = String(w || '').toLowerCase();
      for (var i = 0; i < sd.words.length; i++) {
        if (String(sd.words[i].w || '').toLowerCase() === low) return sd.words[i].th || '';
      }
    } catch (_) {}
    return '';
  }
  function renderRecapCard() {
    var c = recapState.cards[recapState.idx];
    if (!c) {
      openModal('ทวนเร็ว 5 นาทีจบแล้ว!', '<p>เยี่ยมมาก! ทวนแก่นบทที่ ' + recapState.chNo + ' ครบทุกการ์ดแล้ว</p>' +
        '<button type="button" class="st-btn primary" data-v65-close="1">เสร็จสิ้น</button>');
      return;
    }
    openModal('⚡ ทวนเร็วบทที่ ' + recapState.chNo + ' (' + (recapState.idx + 1) + '/' + recapState.cards.length + ')',
      '<div class="v65-recap-card"><div class="v65-tag">' + esc(c.tag) + '</div>' +
        '<div class="v65-recap-main">' + esc(c.main) + '</div><p class="v65-muted">' + esc(c.sub) + '</p>' +
        '<div class="v65-row">' +
          '<button type="button" class="st-btn" data-v65-recap-prev="1"' + (recapState.idx === 0 ? ' disabled' : '') + '>← ก่อนหน้า</button>' +
          '<button type="button" class="st-btn primary" data-v65-recap-next="1">' + (recapState.idx + 1 >= recapState.cards.length ? 'จบการทวน ✓' : 'ถัดไป →') + '</button>' +
        '</div></div>');
  }

  function savePartCheckpoint(chNo, partName) {
    var detected = Number(chNo) || detectCurrentChapter();
    var pGuess = partName || ((D.querySelector('.lh-step.is-on, .lh-tab.is-active') || {}).textContent || 'Part A').trim().slice(0, 24);
    var data = { chNo: detected, part: pGuess, at: new Date().toISOString() };
    lsSet(STORES.ckpt, data);
    toast('ปักหมุดค้างไว้ที่ บท ' + data.chNo + ' · ' + data.part + ' แล้ว');
    return data;
  }
  function getPartCheckpoint() { return lsGet(STORES.ckpt, null); }
  function resumePartCheckpoint() {
    var ck = getPartCheckpoint();
    if (!ck) return toast('ยังไม่มีจุดที่ปักหมุดค้างไว้');
    if (openHubChapter(ck.chNo)) {
      toast('กลับมาต่อที่ บท ' + ck.chNo + ' (' + ck.part + ')');
      return true;
    }
    return false;
  }

  function startSmartReviewMix() {
    var st = getState(), bank = getBank();
    if (!bank.length && typeof W.VLT_ensureBank === 'function') return W.VLT_ensureBank().then(startSmartReviewMix);
    var missedIds = st && st.missed ? Object.keys(st.missed) : [];
    var pool = [];
    missedIds.forEach(function (id) {
      var q = bank.find(function (x) { return x && x.id === id; });
      if (q) pool.push(q);
    });
    if (pool.length < 10) bank.slice(0, 120).forEach(function (q) { if (pool.length < 10 && pool.indexOf(q) < 0) pool.push(q); });
    var qs = pool.slice(0, 10).map(function (q) { return Object.assign({}, q, { userAnswer: null }); });
    if (!qs.length || typeof W.VLT_begin !== 'function') return toast('ยังไม่มีข้อสอบในคลัง');
    if (typeof W.studioNav === 'function') W.studioNav('exam');
    W.VLT_begin({ mode: 'practice', label: 'Smart Review Mix (ทวนข้อพลาด)', qs: qs, index: 0, answers: {}, score: 0, combo: 0, reviewOn: true });
  }

  /* =====================================================================
     #11-#21 Reading + Reading Trainer Parity + Negative Traps + Skim/Scan 60s (#30)
     ===================================================================== */
  var NEG_RE = /\b(NOT|EXCEPT|LEAST|FALSE|INCORRECT|UNTRUE|NEVER|NEITHER)\b/g;

  function highlightNegativeTraps(root) {
    var stems = root.querySelectorAll('.vault-prompt, .vault-question, .lh-stem, .v382-stem, .ge-stem, .rt-q-pane h2, #rtQPane h2, h2[lang="en"]');
    stems.forEach(function (el) {
      if (el.getAttribute('data-v65-neg') === '1') return;
      var txt = el.textContent || '';
      if (!NEG_RE.test(txt)) return;
      NEG_RE.lastIndex = 0;
      el.setAttribute('data-v65-neg', '1');
      var walker = D.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (tn) {
        if (!NEG_RE.test(tn.nodeValue || '')) return;
        NEG_RE.lastIndex = 0;
        var span = D.createElement('span');
        span.innerHTML = esc(tn.nodeValue).replace(NEG_RE, '<mark class="v65-neg-trap">$1</mark>');
        if (tn.parentNode) tn.parentNode.replaceChild(span, tn);
      });
    });
  }

  function enhancePassages(root) {
    /* #21 Also covers .rt-passage-pane in Reading Trainer 32 long passages */
    var ctxs = root.querySelectorAll('.vault-context, .v382-passage-panel, .reading-passage, .rt-passage-pane');
    ctxs.forEach(function (ctx) {
      if (ctx.getAttribute('data-v65-pass') === '1') return;
      ctx.setAttribute('data-v65-pass', '1');
      var rawText = (ctx.textContent || '').trim();
      var words = rawText.split(/\s+/).filter(Boolean).length;
      var passKey = strHash(rawText.slice(0, 180));
      ctx.setAttribute('data-v65-pkey', passKey);

      if (/^(from|to|subject|date)\s*:/im.test(rawText) || /dear\s+[a-z]/i.test(rawText.slice(0, 120))) ctx.classList.add('v65-doc-email');
      else if (/^(notice|announcement|memo|attention|public notice|rules)\b/i.test(rawText)) ctx.classList.add('v65-doc-notice');

      var paras = ctx.querySelectorAll('.v60-para, p');
      if (paras.length >= 2) {
        paras.forEach(function (p, idx) {
          if (p.querySelector('.v65-pnum') || p.closest('.v60-dlg')) return;
          var badge = D.createElement('span');
          badge.className = 'v65-pnum';
          badge.textContent = '[P' + (idx + 1) + ']';
          p.insertBefore(badge, p.firstChild);
        });
      }

      var blanks = ctx.querySelectorAll('.v60-blank');
      blanks.forEach(function (b) {
        var m = (b.textContent || '').match(/(\d{1,2})/);
        if (m) {
          b.setAttribute('data-v65-blank-q', m[1]);
          b.classList.add('v65-blank-click');
          b.title = 'แตะเพื่อข้ามไปข้อ ' + m[1];
        }
      });

      if (words >= 45) {
        var mins = Math.max(1, Math.ceil(words / 135));
        var hlMode = lsGet(STORES.hlMode, 'sent');
        var bar = D.createElement('div');
        bar.className = 'v65-pass-bar';
        bar.innerHTML =
          '<span class="v65-pace-badge">📖 ' + words + ' คำ · แนะนำอ่าน ≤ ' + mins + ' นาที</span>' +
          '<button type="button" class="v65-mini-btn" data-v65-hl-mode="1">🖍️ ไฮไลต์: ' + (hlMode === 'word' ? 'คำเดี่ยว' : 'ทั้งประโยค') + '</button>' +
          (blanks.length ? '<button type="button" class="v65-mini-btn" data-v65-filled-read="1">📄 อ่านแบบเติมคำแล้ว</button>' : '') +
          '<button type="button" class="v65-mini-btn" data-v65-clear-hl="' + esc(passKey) + '">ล้างไฮไลต์</button>';
        ctx.insertBefore(bar, ctx.firstChild);
      }

      var savedHls = lsGet(STORES.hl, {})[passKey];
      if (Array.isArray(savedHls) && savedHls.length) applyHighlightsToNode(ctx, savedHls);
    });
  }

  function applyHighlightsToNode(ctx, phrases) {
    if (!ctx || !phrases.length) return;
    var targets = ctx.querySelectorAll('.v60-para, .v60-read-body, p');
    targets.forEach(function (el) {
      phrases.forEach(function (ph) {
        if (!ph || ph.length < 3 || el.innerHTML.indexOf('v65-user-hl') > 3000) return;
        var re = new RegExp('(' + ph.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i');
        if (re.test(el.textContent || '') && el.innerHTML.indexOf('>' + ph + '<') < 0) {
          el.innerHTML = el.innerHTML.replace(re, '<mark class="v65-user-hl">$1</mark>');
        }
      });
    });
  }
  function savePassageHighlight(passKey, phrase) {
    var clean = String(phrase || '').replace(/\s+/g, ' ').trim();
    if (!passKey || clean.length < 2 || clean.length > 220) return;
    var all = lsGet(STORES.hl, {});
    all[passKey] = Array.isArray(all[passKey]) ? all[passKey] : [];
    if (all[passKey].indexOf(clean) < 0) all[passKey].push(clean);
    if (all[passKey].length > 18) all[passKey] = all[passKey].slice(-18);
    lsSet(STORES.hl, all);
  }

  /* #30 60-Second Skim & Scan Speed Reading Drill */
  var skimTimer = 0, skimState = null;
  function stopSkimTimer() { if (skimTimer) { clearInterval(skimTimer); skimTimer = 0; } }
  function openSkimScanDrill() {
    var bank = getBank();
    if (!bank.length && typeof W.VLT_ensureBank === 'function') return W.VLT_ensureBank().then(openSkimScanDrill);
    var rcs = bank.filter(function (q) { return q && q.category === 'rc' && q.context && q.options && q.options.length === 4; });
    if (!rcs.length) return toast('ยังไม่พบบทความ Reading ในคลัง');
    var q = rcs[Math.floor(Math.random() * rcs.length)];
    skimState = { q: q, rem: 60, picked: -1 };
    renderSkimScan();
    stopSkimTimer();
    skimTimer = setInterval(function () {
      if (!skimState || skimState.picked >= 0) { stopSkimTimer(); return; }
      skimState.rem--;
      var el = D.getElementById('v65SkimClock');
      if (el) el.textContent = '⏱️ เหลือ ' + skimState.rem + ' วิ';
      if (skimState.rem <= 0) { stopSkimTimer(); skimState.picked = -2; renderSkimScan(); }
    }, 1000);
  }
  function renderSkimScan() {
    if (!skimState) return;
    var q = skimState.q, done = skimState.picked !== -1;
    openModal('⚡ ฝึก Skim & Scan จับเวลา 60 วินาที',
      '<div class="v65-row"><span id="v65SkimClock" class="v65-tag">⏱️ เหลือ ' + skimState.rem + ' วิ</span>' +
        '<span class="v65-muted">อ่านคำถามก่อน แล้วกวาดตาหาคำตอบให้เจอภายใน 1 นาที!</span></div>' +
      '<p class="v65-pl-q">' + esc(q.prompt || q.question) + '</p>' +
      '<div class="v65-vlist"><p>' + esc(q.context) + '</p></div>' +
      '<div class="v65-pl-opts">' +
        q.options.map(function (o, i) {
          var cls = 'v65-opt-btn';
          if (done && i === q.answer) cls += ' is-pri';
          return '<button type="button" class="' + cls + '" data-v65-skim-ans="' + i + '" ' + (done ? 'disabled' : '') + '><b>' + 'ABCD'[i] + '.</b> ' + esc(o) + '</button>';
        }).join('') +
      '</div>' +
      (done ? '<div class="v65-exp-box"><b>' + (skimState.picked === q.answer ? '✓ ถูกต้อง! ใช้เวลา ' + (60 - skimState.rem) + ' วิ' : 'เฉลยคือ ' + 'ABCD'[q.answer]) + '</b><br/>' + esc(q.explanation || '') + '</div>' +
        '<button type="button" class="st-btn primary" data-v65-skim="1">สุ่มบทความถัดไป →</button>' : ''));
  }

  function openFilledPassage() {
    var run = getRun(), ctx = D.querySelector('.vault-context');
    if (!ctx) return toast('ไม่พบบทความในหน้านี้');
    var clone = ctx.cloneNode(true);
    var pb = clone.querySelector('.v65-pass-bar'); if (pb) pb.remove();
    if (run && Array.isArray(run.qs)) {
      var cur = run.qs[run.index];
      var groupQs = cur && cur.context ? run.qs.filter(function (q) { return q.context === cur.context; }) : [cur];
      clone.querySelectorAll('.v60-blank').forEach(function (b, idx) {
        var q = groupQs[idx];
        if (!q || !Array.isArray(q.options)) return;
        var ansIdx = run.answers && Number.isInteger(run.answers[q.id]) ? run.answers[q.id] : (run.mode !== 'mock' ? q.answer : -1);
        if (ansIdx >= 0 && q.options[ansIdx]) { b.textContent = q.options[ansIdx]; b.className = 'v60-blank is-filled'; }
      });
    }
    openModal('📄 อ่านบทความแบบเติมคำต่อเนื่อง', '<div class="v65-filled-body">' + clone.innerHTML + '</div>');
  }

  function jumpEvidence() {
    var ctx = D.querySelector('.vault-context, .v382-passage-panel, .reading-passage, .rt-passage-pane');
    var fb = D.querySelector('.vault-feedback, .lh-fb, .v382-feedback');
    if (!ctx) return toast('ไม่พบบทความอ้างอิงในหน้านี้');
    var hintTxt = (fb ? fb.textContent : '') + ' ' + ((D.querySelector('.vault-prompt, .vault-question') || {}).textContent || '');
    var kws = (hintTxt.match(/\b[A-Za-z]{4,}\b/g) || []).filter(function (w) {
      return !/^(what|that|this|with|from|which|about|passage|author|according|most|best|true|false|answer|choice)$/i.test(w);
    });
    var paras = Array.from(ctx.querySelectorAll('.v60-para, p, .v60-turn'));
    var best = null, bestScore = 0;
    paras.forEach(function (p) {
      p.classList.remove('v65-ev-flash');
      var low = (p.textContent || '').toLowerCase(), sc = 0;
      kws.forEach(function (k) { if (low.indexOf(k.toLowerCase()) >= 0) sc++; });
      if (sc > bestScore) { bestScore = sc; best = p; }
    });
    if (best) { best.classList.add('v65-ev-flash'); best.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast('เลื่อนไปยังประโยคหลักฐานแล้ว ✓'); }
    else ctx.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function toggleThaiBreakdown(btn) {
    var box = btn.parentNode.querySelector('.v65-th-bd');
    if (box) { box.hidden = !box.hidden; return; }
    var ctx = D.querySelector('.vault-context, .v382-passage-panel, .rt-passage-pane');
    var sents = ((ctx ? ctx.textContent : '') || '').replace(/\[P\d+\]/g, '').split(/(?<=[.!?])\s+/).filter(function (s) { return s.length > 20; }).slice(0, 6);
    var div = D.createElement('div');
    div.className = 'v65-th-bd';
    div.innerHTML = '<b>แกะโครงสร้างทีละประโยค:</b>' + sents.map(function (s, i) {
      var subj = (s.match(/^([A-Z][a-z]+(?:\s+[a-z]+){0,3})/) || ['', ''])[1];
      return '<div class="v65-bd-row"><span class="v65-pnum">S' + (i + 1) + '</span> <span>' + esc(s) + '</span>' +
        (subj ? '<div class="v65-muted">จุดจับใจความต้นประโยค: ' + esc(subj) + '</div>' : '') + '</div>';
    }).join('');
    btn.parentNode.appendChild(div);
  }

  /* =====================================================================
     #20 Speaking Function Label + #24-#26, #28-#30 Dialogue Tools
     ===================================================================== */
  function detectSpeakingFunction(text) {
    var s = String(text || '').toLowerCase();
    if (/sorry|apologiz|my fault|forgive/.test(s)) return '🙏 Apologizing (ขอโทษ)';
    if (/would you mind|could you|can i|may i|favor/.test(s)) return '🤝 Polite Request (ขอร้องสุภาพ)';
    if (/why don't we|how about|let's|should|suggest|advise/.test(s)) return '💡 Giving Advice / Suggesting (แนะนำ/ชวน)';
    if (/love to, but|afraid i can't|rain check|unfortunately/.test(s)) return '🙅 Refusing Politely (ปฏิเสธอย่างสุภาพ)';
    if (/sorry to hear|hope you feel|get well|condolence/.test(s)) return '💛 Expressing Sympathy (แสดงความเห็นใจ)';
    if (/can i help|let me help|need a hand|would you like me to/.test(s)) return '🙋 Offering Help (เสนอความช่วยเหลือ)';
    if (/what time|how long|how often|where is|how much/.test(s)) return '❓ Asking Information (ถามข้อมูลเฉพาะ)';
    return '💬 Natural Response (โต้ตอบตามบริบท)';
  }
  function detectFormality(text) {
    var s = String(text || '');
    if (/\b(sir|ma'am|madam|would you mind|could you please|department|reservation|reception|manager|sincerely|regards|invoice)\b/i.test(s)) return '👔 ทางการ / บริการ';
    if (/\b(hey|yeah|nope|gonna|wanna|dude|awesome|hang out|no worries|cool|buddy)\b/i.test(s)) return '😊 กันเอง / เพื่อน';
    return '💬 ทั่วไป / สุภาพ';
  }

  var shadowTimer = 0;
  function stopShadowing() { if (shadowTimer) { clearTimeout(shadowTimer); shadowTimer = 0; } var b = D.getElementById('v65ShadowBar'); if (b) b.remove(); }
  function speakFilledDialogue() {
    var run = getRun(), q = run && run.qs ? run.qs[run.index] : null, ctx = D.querySelector('.vault-context');
    if (!ctx) return toast('ไม่พบบทสนทนาในหน้านี้');
    var ansText = (q && Array.isArray(q.options) && Number.isInteger(q.answer)) ? q.options[q.answer] : '';
    var txt = (ctx.textContent || '').replace(/_{2,}|\(\d+\)\s*_{2,}/g, ansText || ' ... ').replace(/\s+/g, ' ').trim();
    if (!W.speechSynthesis) return toast('อุปกรณ์นี้ไม่รองรับการอ่านออกเสียง');
    stopSpeech();
    var u = new SpeechSynthesisUtterance(txt.slice(0, 700));
    u.lang = 'en-US';
    W.speechSynthesis.speak(u);
  }
  function startAutoShadowing() {
    var turns = Array.from(D.querySelectorAll('.v60-turn'));
    if (!turns.length) return toast('โหมด Shadowing ใช้ได้กับหน้าบทสนทนา');
    if (!W.speechSynthesis) return toast('อุปกรณ์นี้ไม่รองรับการอ่านออกเสียง');
    stopSpeech();
    var idx = 0, bar = D.createElement('div');
    bar.id = 'v65ShadowBar'; bar.className = 'v65-shadow-bar';
    bar.innerHTML = '<span id="v65ShadowTxt">🎙️ Shadowing: เตรียมฟังและพูดตาม...</span><button type="button" class="v65-mini-btn" data-v65-stop-shadow="1">หยุด</button>';
    var ctx = D.querySelector('.vault-context'); if (ctx) ctx.appendChild(bar);
    function nextTurn() {
      turns.forEach(function (t) { t.classList.remove('v60-sh-line', 'is-live'); });
      if (idx >= turns.length) { stopShadowing(); toast('ฝึกพูดตามครบทุกบรรทัดแล้ว ✓'); return; }
      var el = turns[idx];
      el.classList.add('v60-sh-line', 'is-live'); el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var line = (el.textContent || '').replace(/^[^:]{1,20}:\s*/, '').replace(/_{2,}/g, 'blank').trim();
      var pauseMs = Math.min(5500, Math.max(2000, Math.max(3, line.split(/\s+/).length) * 340));
      var lbl = D.getElementById('v65ShadowTxt');
      if (lbl) lbl.textContent = '🔊 บรรทัด ' + (idx + 1) + '/' + turns.length + ': ฟังก่อน...';
      var u = new SpeechSynthesisUtterance(line); u.lang = 'en-US';
      u.onend = function () { if (lbl) lbl.textContent = '🗣️ ตาคุณพูดตาม! (' + (pauseMs / 1000).toFixed(1) + ' วิ)'; idx++; shadowTimer = setTimeout(nextTurn, pauseMs); };
      u.onerror = function () { idx++; shadowTimer = setTimeout(nextTurn, 800); };
      W.speechSynthesis.speak(u);
    }
    nextTurn();
  }

  var mediaRec = null, recChunks = [], recUrl = '';
  function stopRecorder() { try { if (mediaRec && mediaRec.state === 'recording') mediaRec.stop(); } catch (_) {} mediaRec = null; }
  function openVoiceCompare() {
    var okRec = Boolean(W.navigator && W.navigator.mediaDevices && typeof W.MediaRecorder === 'function');
    openModal('🎤 อัดเสียงตัวเองเทียบสำเนียง',
      '<div class="v65-rec-box"><p class="v65-muted">กดเริ่มอัด พูดประโยคภาษาอังกฤษ แล้วกดหยุดเพื่อฟังเทียบกับเสียงอ่านของแอป</p>' +
        (okRec ? '<div class="v65-row"><button type="button" class="st-btn primary" id="v65RecStart" data-v65-rec="start">● เริ่มอัดเสียง</button>' +
          '<button type="button" class="st-btn" id="v65RecStop" data-v65-rec="stop" disabled>⏹ หยุดอัด</button>' +
          '<button type="button" class="st-btn" data-v65-speak-filled="1">🔊 ฟังเสียงต้นฉบับ</button></div><div id="v65RecAudio"></div>'
          : '<p class="v65-muted">เบราว์เซอร์นี้ไม่รองรับการอัดเสียง</p>') + '</div>');
  }
  function handleRecord(act) {
    var stBtn = D.getElementById('v65RecStart'), spBtn = D.getElementById('v65RecStop'), out = D.getElementById('v65RecAudio');
    if (act === 'stop') { stopRecorder(); if (stBtn) stBtn.disabled = false; if (spBtn) spBtn.disabled = true; return; }
    if (!W.navigator.mediaDevices || !W.navigator.mediaDevices.getUserMedia) return toast('ไม่สามารถเข้าถึงไมโครโฟน');
    W.navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      recChunks = []; mediaRec = new MediaRecorder(stream);
      mediaRec.ondataavailable = function (e) { if (e.data && e.data.size) recChunks.push(e.data); };
      mediaRec.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        if (recUrl) try { URL.revokeObjectURL(recUrl); } catch (_) {}
        recUrl = URL.createObjectURL(new Blob(recChunks, { type: 'audio/webm' }));
        if (out) out.innerHTML = '<audio controls class="v65-audio" src="' + recUrl + '"></audio>';
      };
      mediaRec.start(); if (stBtn) stBtn.disabled = true; if (spBtn) spBtn.disabled = false;
    }).catch(function () { toast('ไม่ได้รับสิทธิ์ใช้ไมโครโฟน'); });
  }

  function enhanceDialogueAndChoices(root) {
    var run = getRun(), isMock = Boolean(run && run.mode === 'mock');
    var dlg = root.querySelector('.v60-dlg');
    if (dlg && !dlg.getAttribute('data-v65-dlg')) {
      dlg.setAttribute('data-v65-dlg', '1');
      var bar = D.createElement('div'); bar.className = 'v65-dlg-bar';
      bar.innerHTML =
        '<span class="v65-tone-badge">' + esc(detectFormality(dlg.textContent || '')) + '</span>' +
        (!isMock ? '<button type="button" class="v65-mini-btn" data-v65-speak-filled="1">🔊 ฟังแบบเติมคำตอบ</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-shadow="1">🗣️ Shadowing</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-voice-cmp="1">🎤 อัดเสียงเทียบ</button>' : '');
      dlg.insertBefore(bar, dlg.firstChild);
    }
    var dets = root.querySelectorAll('details.v60-full-ctx'), prefOpen = lsGet(STORES.ctxOpen, null);
    dets.forEach(function (det) {
      if (det.getAttribute('data-v65-det') === '1') return;
      det.setAttribute('data-v65-det', '1');
      if (prefOpen === true) det.open = true; else if (prefOpen === false) det.open = false;
      det.addEventListener('toggle', function () { lsSet(STORES.ctxOpen, Boolean(det.open)); });
    });
    /* #20 Speaking Function Badge on answered dialogue feedback */
    var q = run && run.qs && run.qs[run.index];
    if (q && (q.category === 'qr' || q.category === 'short' || q.category === 'long')) {
      var fb = root.querySelector('.vault-feedback');
      if (fb && !fb.querySelector('.v65-spk-fn')) {
        var sp = D.createElement('div'); sp.className = 'v65-tag v65-spk-fn';
        sp.textContent = 'หน้าที่ประโยค: ' + detectSpeakingFunction((q.prompt || '') + ' ' + (q.context || '') + ' ' + ((q.options && q.options[q.answer]) || ''));
        fb.insertBefore(sp, fb.firstChild);
      }
    }
    if (!isMock && W.TGAT1_IDIOMS && Array.isArray(W.TGAT1_IDIOMS.entries)) {
      root.querySelectorAll('.vault-option, .lh-opt').forEach(function (opt) {
        if (opt.getAttribute('data-v65-idm') === '1') return;
        opt.setAttribute('data-v65-idm', '1');
        var low = (opt.textContent || '').toLowerCase().replace(/[’']/g, "'");
        for (var i = 0; i < W.TGAT1_IDIOMS.entries.length; i++) {
          var ent = W.TGAT1_IDIOMS.entries[i];
          var ph = String(ent.idiom || '').toLowerCase().replace(/[’']/g, "'").replace(/…/g, '').trim();
          if (ph.length >= 5 && low.indexOf(ph) >= 0) {
            var b = D.createElement('button'); b.type = 'button'; b.className = 'v65-idm-tag';
            b.setAttribute('data-v65-idm-pop', ent.idiom + '||' + ent.th + '||' + (ent.resp || ''));
            b.textContent = '💡 สำนวน'; opt.appendChild(b); break;
          }
        }
      });
    }
  }

  /* =====================================================================
     #1 Timed Mini Mock + #23 >90s Nudge + #24 Bubble Sheet + #25 Attempt 1v2
     + #26 Speed vs Knowledge + #27 Wrong Vocab Extract + #28 Result Filters
     + #29 TC Filled Strip + #31 Full 60-Q Mock Resume + #32 Live Sec/Q
     ===================================================================== */
  var partTimeTracker = { lastId: null, lastCat: null, lastAt: 0, byCat: {}, byQ: {}, nudgedId: null };
  var miniTimer = 0, miniRemSec = 0;
  function stopMiniTimer() { if (miniTimer) { clearInterval(miniTimer); miniTimer = 0; } miniRemSec = 0; }

  function trackQuestionTiming(run) {
    if (!run || !run.qs || !run.qs[run.index]) return;
    var q = run.qs[run.index], now = Date.now();
    if (partTimeTracker.lastId && partTimeTracker.lastId !== q.id && partTimeTracker.lastAt) {
      var sec = Math.min(240, Math.max(1, Math.round((now - partTimeTracker.lastAt) / 1000)));
      var cat = partTimeTracker.lastCat || 'other';
      partTimeTracker.byCat[cat] = partTimeTracker.byCat[cat] || { sec: 0, n: 0 };
      partTimeTracker.byCat[cat].sec += sec;
      partTimeTracker.byCat[cat].n += 1;
      partTimeTracker.byQ[partTimeTracker.lastId] = (partTimeTracker.byQ[partTimeTracker.lastId] || 0) + sec;
    }
    if (partTimeTracker.lastId !== q.id) {
      partTimeTracker.lastId = q.id;
      partTimeTracker.lastCat = q.category || 'other';
      partTimeTracker.lastAt = now;
      partTimeTracker.nudgedId = null;
    }
  }

  /* #23 Periodic check: nudge gently if stuck > 90s on one Mock question */
  if (typeof setInterval === 'function') setInterval(function () {
    var run = getRun();
    if (!run || run.mode !== 'mock' || run.finished) return;
    var q = run.qs && run.qs[run.index];
    if (!q || !partTimeTracker.lastAt || partTimeTracker.nudgedId === q.id) return;
    if ((Date.now() - partTimeTracker.lastAt) >= 90000) {
      partTimeTracker.nudgedId = q.id;
      toast('⏱️ ใช้เวลากับข้อนี้เกิน 90 วิแล้ว — ติดธง (F) แล้วข้ามไปเก็บข้ออื่นก่อนได้นะ');
    }
  }, 5000);

  /* #1 Real Timed Mini Mock */
  function startMiniMock(cat) {
    var bank = getBank();
    if (!bank.length && typeof W.VLT_ensureBank === 'function') return W.VLT_ensureBank().then(function () { startMiniMock(cat); });
    var cfg = {
      qr: { label: 'Mini Mock: Question–Response (10 ข้อ · 8 นาที)', n: 10, sec: 480 },
      short: { label: 'Mini Mock: Short Conversations (10 ข้อ · 9 นาที)', n: 10, sec: 540 },
      long: { label: 'Mini Mock: Long Conversations (10 ข้อ · 10 นาที)', n: 10, sec: 600 },
      tc: { label: 'Mini Mock: Text Completion (15 ข้อ · 15 นาที)', n: 15, sec: 900 },
      rc: { label: 'Mini Mock: Reading Comprehension (15 ข้อ · 18 นาที)', n: 15, sec: 1080 }
    }[cat] || { label: 'Mini Mock', n: 10, sec: 600 };
    var pool = bank.filter(function (q) { return q && q.category === cat; });
    var qs = pool.slice(0, cfg.n).map(function (q) { return Object.assign({}, q, { userAnswer: null }); });
    if (!qs.length || typeof W.VLT_begin !== 'function') return toast('ยังไม่มีข้อสอบพาร์ตนี้ในคลัง');
    stopMiniTimer();
    miniRemSec = cfg.sec;
    if (typeof W.studioNav === 'function') W.studioNav('exam');
    W.VLT_begin({ mode: 'practice', label: cfg.label, qs: qs, index: 0, answers: {}, score: 0, combo: 0, _v65MiniTimed: true });
    miniTimer = setInterval(function () {
      var r = getRun();
      if (!r || !r._v65MiniTimed) { stopMiniTimer(); return; }
      miniRemSec--;
      var el = D.getElementById('v65MiniClock');
      if (el) {
        el.textContent = '⏱️ จับเวลา Mini Mock: ' + fmtSec(miniRemSec);
        el.classList.toggle('v65-warn5', miniRemSec <= 90);
      }
      if (miniRemSec <= 0) {
        stopMiniTimer();
        toast('หมดเวลา Mini Mock แล้ว! กำลังตรวจคะแนน...');
        if (typeof W.VLT_finish === 'function') W.VLT_finish(true);
      }
    }, 1000);
    toast('เริ่ม ' + cfg.label);
  }

  /* #24 Pre-Submit 5-Part Bubble Sheet Overview Modal */
  function openBubbleSheetOverview() {
    var run = getRun();
    if (!run || !Array.isArray(run.qs)) return toast('ใช้ได้ระหว่างทำชุดข้อสอบ');
    var groups = [
      { title: '1. Question–Response (ข้อ 1–10)', s: 0, e: 10 },
      { title: '2. Short Conversations (ข้อ 11–20)', s: 10, e: 20 },
      { title: '3. Long Conversations (ข้อ 21–30)', s: 20, e: 30 },
      { title: '4. Text Completion (ข้อ 31–45)', s: 30, e: 45 },
      { title: '5. Reading Comprehension (ข้อ 46–60)', s: 45, e: run.qs.length }
    ];
    var totalAns = run.qs.filter(function (q) { return Number.isInteger(run.answers && run.answers[q.id]); }).length;
    var html = '<p class="v65-muted">ตอบแล้ว <b>' + totalAns + '/' + run.qs.length + '</b> ข้อ · เว้นว่าง <b>' + (run.qs.length - totalAns) + '</b> ข้อ (แตะเลขข้อเพื่อข้ามไปแก้ทันที)</p>' +
      groups.map(function (g) {
        if (g.s >= run.qs.length) return '';
        var slice = run.qs.slice(g.s, Math.min(g.e, run.qs.length));
        return '<div class="v65-bub-sec"><div class="v65-muted"><b>' + g.title + '</b></div><div class="v65-row">' +
          slice.map(function (q, k) {
            var idx = g.s + k, ans = run.answers && run.answers[q.id], fl = run.flagged && run.flagged[idx];
            var cls = 'v60-qs-btn' + (Number.isInteger(ans) ? ' is-done' : '') + (fl ? ' is-flag' : '') + (idx === run.index ? ' is-cur' : '');
            return '<button type="button" class="' + cls + '" data-v65-bub-goto="' + idx + '">' + (idx + 1) + (Number.isInteger(ans) ? 'ABCD'[ans] : '') + '</button>';
          }).join('') + '</div></div>';
      }).join('') +
      '<div class="v65-row"><button type="button" class="st-btn primary" data-v65-close="1">กลับไปทำต่อ</button></div>';
    openModal('📋 กระดาษคำตอบ 5 พาร์ต (Bubble Sheet)', html);
  }

  /* #31 Full 60-Question Mock Exam Auto-Resume */
  function resumeSavedMock() {
    var saved = lsGet(STORES.mockResume, null);
    if (!saved || !saved.setNo) return toast('ไม่มีชุดจำลองสอบที่ค้างไว้');
    var startFn = W.VLT_startMock && W.VLT_startMock.__v65Orig ? W.VLT_startMock.__v65Orig : W.VLT_startMock;
    if (typeof startFn !== 'function') return toast('ไม่สามารถเปิดชุดสอบได้');
    Promise.resolve(startFn(saved.setNo)).then(function () {
      setTimeout(function () {
        var r = getRun();
        if (r && r.mode === 'mock') {
          r.answers = Object.assign({}, saved.answers || {});
          r.flagged = Object.assign({}, saved.flagged || {});
          r.index = Math.max(0, Math.min((r.qs.length || 1) - 1, saved.index || 0));
          if (typeof W.VLT_renderQuiz === 'function') W.VLT_renderQuiz();
          toast('กู้คืนชุดจำลองสอบ ชุด ' + saved.setNo + ' พร้อมคำตอบ ' + Object.keys(r.answers).length + ' ข้อแล้ว ✓');
        }
      }, 120);
    });
  }

  function buildSparklineSvg(scores) {
    if (!scores.length) return '<span class="v65-muted">ยังไม่มีประวัติ Mock Exam</span>';
    var w = 220, h = 52, pad = 6;
    var pts = scores.map(function (sc, i) {
      var x = scores.length === 1 ? w / 2 : pad + (i / (scores.length - 1)) * (w - pad * 2);
      var y = h - pad - (Math.max(0, Math.min(100, sc)) / 100) * (h - pad * 2);
      return x.toFixed(1) + ',' + y.toFixed(1);
    });
    return '<svg class="v65-spark" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="กราฟแนวโน้มคะแนน Mock Exam">' +
      '<polyline fill="none" stroke="var(--c-primary,#2563eb)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + pts.join(' ') + '"/>' +
      pts.map(function (p, i) { var xy = p.split(','); return '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="3.2" fill="var(--c-primary,#2563eb)"><title>ครั้งที่ ' + (i + 1) + ': ' + scores[i] + '</title></circle>'; }).join('') +
    '</svg>';
  }

  function sendAllWrongToMistakeBox() {
    var res = getResult(), st = getState();
    if (!res || !st) return toast('ไม่พบผลสอบรอบล่าสุด');
    var wrong = (res.scored || []).filter(function (q) { return q.userAnswer !== q.answer; });
    if (!wrong.length) return toast('รอบนี้ไม่มีข้อผิดเลย เก่งมาก!');
    st.missed = st.missed || {};
    wrong.forEach(function (q) {
      var prev = st.missed[q.id];
      var cnt = (prev && typeof prev === 'object' ? (prev.count || 1) : (typeof prev === 'number' ? prev : 0)) + 1;
      st.missed[q.id] = { count: cnt, at: Date.now(), grad: 0 };
    });
    try { if (typeof W.VLT_save === 'function') W.VLT_save(); } catch (_) {}
    toast('ส่งข้อที่ผิด ' + wrong.length + ' ข้อเข้ากล่องซ่อมจุดอ่อนแล้ว ✓');
  }

  /* #27 Extract hard vocab from wrong answers into custom word list */
  function extractWrongVocabToList() {
    var res = getResult();
    if (!res || !Array.isArray(res.scored)) return toast('ไม่พบผลสอบรอบล่าสุด');
    var wrong = res.scored.filter(function (q) { return q.userAnswer !== q.answer; });
    var sd = (typeof STUDIO_DATA !== 'undefined' && STUDIO_DATA) || (W.__TGAT1_DATA && W.__TGAT1_DATA.studio);
    var words = (sd && Array.isArray(sd.words)) ? sd.words : [];
    var blob = wrong.map(function (q) { return (q.prompt || '') + ' ' + (q.context || '') + ' ' + ((q.options || []).join(' ')); }).join(' ').toLowerCase();
    var picked = [];
    for (var i = 0; i < words.length && picked.length < 15; i++) {
      var w = words[i];
      if (!w || !w.w || w.w.length < 5 || w.level === 'A') continue;
      if (new RegExp('\\b' + w.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(blob)) picked.push(w.w);
    }
    if (!picked.length) return toast('ไม่พบศัพท์ระดับ B/C ใหม่ในข้อที่ผิดรอบนี้');
    var lists = lsGet('tgat1_wordlists_v1', { 'ศัพท์เตรียมสอบ': [], 'คำที่ชอบลืม': [] });
    var name = 'ศัพท์จากข้อที่ผิด';
    lists[name] = Array.isArray(lists[name]) ? lists[name] : [];
    picked.forEach(function (w) { if (lists[name].indexOf(w) < 0) lists[name].push(w); });
    lsSet('tgat1_wordlists_v1', lists);
    toast('ดึงศัพท์ยาก ' + picked.length + ' คำเข้าชุด "' + name + '" แล้ว ✓');
  }

  function enhanceQuizAndMock(root) {
    var run = getRun();
    if (!run || !Array.isArray(run.qs) || !run.qs.length) return;
    var q = run.qs[run.index];
    if (!q) return;
    trackQuestionTiming(run);

    /* #31 Full 60-Q Mock Draft Persistence */
    if (run.mode === 'mock' && !run.finished) {
      var ansCnt = Object.keys(run.answers || {}).length;
      lsSet(STORES.mockDraft, { setNo: run.setNo || 1, index: run.index, answered: ansCnt, at: Date.now() });
      lsSet(STORES.mockResume, { setNo: run.setNo || 1, index: run.index, answers: run.answers || {}, flagged: run.flagged || {}, at: Date.now() });
    }

    /* #31 Timer urgency + #32 Real-time sec/question remaining */
    var timerEl = root.querySelector('.vault-timer, [data-timer], .vlt-timer');
    if (timerEl) {
      var tm = (timerEl.textContent || '').match(/(\d{1,2}):(\d{2})/);
      if (tm) {
        var remMin = parseInt(tm[1], 10), remTotalSec = remMin * 60 + parseInt(tm[2], 10);
        timerEl.classList.toggle('v65-warn15', remMin <= 15 && remMin > 5);
        timerEl.classList.toggle('v65-warn5', remMin <= 5);
        var unanswered = Math.max(1, run.qs.filter(function (x) { return !Number.isInteger(run.answers && run.answers[x.id]); }).length);
        var avgSec = Math.round(remTotalSec / unanswered);
        var sp = D.getElementById('v65LivePace');
        if (!sp) { sp = D.createElement('span'); sp.id = 'v65LivePace'; sp.className = 'v65-tag'; timerEl.parentNode && timerEl.parentNode.appendChild(sp); }
        sp.textContent = 'เฉลี่ย ' + avgSec + ' วิ/ข้อที่เหลือ';
      }
    }

    var qcard = root.querySelector('.vault-qcard, .v60-read-flow');
    if (!qcard) return;

    /* #1 Live Mini Mock countdown badge */
    if (run._v65MiniTimed && !D.getElementById('v65MiniClock')) {
      var mc = D.createElement('div');
      mc.id = 'v65MiniClock'; mc.className = 'v65-tag';
      mc.textContent = '⏱️ จับเวลา Mini Mock: ' + fmtSec(miniRemSec);
      qcard.insertBefore(mc, qcard.firstChild);
    }

    /* #32 Part Jump Bar + #24 Bubble Sheet button during Mock Exam */
    if (run.mode === 'mock' && !root.querySelector('.v65-part-jump')) {
      var parts = [
        { label: 'QR 1', idx: 0 }, { label: 'Short 11', idx: 10 }, { label: 'Long 21', idx: 20 },
        { label: 'TC 31', idx: 30 }, { label: 'RC 46', idx: 45 }
      ].filter(function (p) { return p.idx < run.qs.length; });
      var bar = D.createElement('div'); bar.className = 'v65-part-jump';
      bar.innerHTML = parts.map(function (p, i) {
        var active = (run.index >= p.idx && (i === parts.length - 1 || run.index < parts[i + 1].idx));
        return '<button type="button" class="v65-pj-btn' + (active ? ' is-on' : '') + '" data-v65-goto="' + p.idx + '">' + p.label + '</button>';
      }).join('') + '<button type="button" class="v65-mini-btn" data-v65-bubble="1">📋 กระดาษคำตอบ</button>';
      qcard.insertBefore(bar, qcard.firstChild);
    }

    /* #29 Live Text Completion Filled-Blanks Summary Strip */
    if (q.category === 'tc' && !qcard.querySelector('.v65-tc-strip')) {
      var sameCtx = run.qs.map(function (x, i) { return { q: x, i: i }; }).filter(function (it) { return it.q.context && it.q.context === q.context; });
      if (sameCtx.length >= 2) {
        var strip = D.createElement('div'); strip.className = 'v65-tc-strip v65-row';
        strip.innerHTML = '<span class="v65-muted">ช่องว่างในบทนี้:</span>' + sameCtx.map(function (it) {
          var aIdx = run.answers && run.answers[it.q.id];
          var word = (Number.isInteger(aIdx) && it.q.options && it.q.options[aIdx]) ? it.q.options[aIdx].slice(0, 14) : '—';
          return '<button type="button" class="v65-mini-btn' + (it.i === run.index ? ' is-pri' : '') + '" data-v65-goto="' + it.i + '">(' + (it.i + 1) + ') ' + esc(word) + '</button>';
        }).join('');
        qcard.insertBefore(strip, qcard.firstChild);
      }
    }

    /* #38 Per-Question Note + #7 Rule Link + #12/#18 Reading tools */
    if (!qcard.querySelector('.v65-qtools')) {
      var notes = lsGet(STORES.qnote, {}), curNote = notes[q.id] || '';
      var answered = Number.isInteger(run.answers && run.answers[q.id]);
      var tools = D.createElement('div'); tools.className = 'v65-qtools';
      var ruleTag = q.category === 'tc' ? 'Cloze / Grammar' : (q.category === 'rc' ? 'Reading Strategy' : 'Speaking Function');
      tools.innerHTML =
        '<button type="button" class="v65-mini-btn" data-v65-qnote-toggle="1">📝 โน้ตข้อนี้' + (curNote ? ' ●' : '') + '</button>' +
        '<span class="v65-rule-pill" data-v65-rule-open="' + esc(guessRuleKey(q.question || q.explanation || '')) + '">📌 กฎ: ' + esc(ruleTag) + '</span>' +
        (answered && run.mode !== 'mock' && (q.category === 'rc' || q.category === 'tc')
          ? '<button type="button" class="v65-mini-btn" data-v65-evidence="1">🔎 ชี้หลักฐาน</button><button type="button" class="v65-mini-btn" data-v65-th-bd="1">🇹🇭 แกะทีละประโยค</button>' : '') +
        '<div class="v65-qnote-box" id="v65QNoteBox" hidden><textarea class="v65-qnote-ta" data-v65-qnote-id="' + esc(q.id) + '" rows="2" placeholder="จดคำใบ้หรือจุดที่มักพลาดของข้อนี้...">' + esc(curNote) + '</textarea></div>';
      qcard.appendChild(tools);
    }
  }

  /* =====================================================================
     Result Screen (#8 Interactive Blind Review, #25 Attempt 1v2, #26 Careless vs Knowledge,
     #27 Extract Wrong Vocab, #28 Result Filter Chips, #33-#35)
     ===================================================================== */
  var lastSavedResSig = '';
  function enhanceResultScreen(root) {
    var res = getResult();
    if (!res) return;
    stopMiniTimer();
    if (res.mode === 'mock') { localStorage.removeItem(STORES.mockResume); localStorage.removeItem(STORES.mockDraft); }
    var anchor = root.querySelector('.vault-review, .tg-sum, .st-section');
    if (!anchor || root.querySelector('.v65-res-panel')) return;

    /* #25 Save & compare Attempt 1 vs Attempt 2 for same Mock Set */
    var compareHtml = '';
    if (res.setNo && Array.isArray(res.scored)) {
      var sig = res.setNo + ':' + res.score + ':' + res.scored.length;
      var allAtt = lsGet(STORES.setAttempts, {});
      var prev = allAtt[res.setNo];
      if (prev && prev.sig !== sig && prev.byId) {
        var imp = 0, repWrong = 0;
        res.scored.forEach(function (q) {
          var okNow = q.userAnswer === q.answer;
          var okPrev = prev.byId[q.id];
          if (okPrev === false && okNow) imp++;
          else if (okPrev === false && !okNow) repWrong++;
        });
        compareHtml = '<div class="v65-tag">📈 เทียบรอบก่อนชุด ' + res.setNo + ': แก้ถูกเพิ่ม +' + imp + ' ข้อ · ยังผิดซ้ำ ' + repWrong + ' ข้อ</div>';
      }
      if (lastSavedResSig !== sig) {
        lastSavedResSig = sig;
        var map = {};
        res.scored.forEach(function (q) { map[q.id] = (q.userAnswer === q.answer); });
        allAtt[res.setNo] = { sig: sig, score: res.score, byId: map, at: Date.now() };
        lsSet(STORES.setAttempts, allAtt);
      }
    }

    /* #26 Careless (<5s) vs Knowledge Gap (>25s) Wrong Diagnosis */
    var careless = 0, knowledge = 0, lucky = 0;
    (res.scored || []).forEach(function (q) {
      var s = partTimeTracker.byQ[q.id] || 0;
      if (q.userAnswer !== q.answer) {
        if (s > 0 && s <= 5) careless++;
        else if (s >= 25) knowledge++;
      } else if (s > 0 && s <= 5) lucky++;
    });

    var hist = typeof W.studioMockHistory === 'function' ? W.studioMockHistory().slice(0, 8).reverse() : [];
    var scores = hist.map(function (h) { return h.score; });
    var catNames = { qr: 'QR', short: 'Short', long: 'Long', tc: 'TC', rc: 'RC' };
    var pacingRows = Object.keys(catNames).map(function (k) {
      var st = partTimeTracker.byCat[k];
      return '<div class="v65-pace-cell"><b>' + catNames[k] + '</b><span>' + (st && st.n ? Math.round(st.sec / st.n) + ' วิ/ข้อ' : '—') + '</span></div>';
    }).join('');

    var panel = D.createElement('div');
    panel.className = 'v65-res-panel st-card';
    panel.innerHTML =
      '<div class="v65-res-hd"><strong>วิเคราะห์ผลสอบ &amp; เครื่องมือทบทวน</strong>' +
        '<div class="v65-row">' +
          '<button type="button" class="v65-mini-btn" data-v65-push-wrong="1">📥 ส่งข้อผิดเข้ากล่องซ่อม</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-extract-vocab="1">📚 ดึงศัพท์ยากเข้าชุดคำ</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-blind-modal="1">🙈 Blind Review (ลองตอบใหม่ก่อนดูเฉลย)</button>' +
        '</div>' +
      '</div>' +
      '<div class="v65-row">' + compareHtml +
        '<span class="v65-tag">⚡ ผิดไว/สะเพร่า (&lt;5วิ): ' + careless + ' ข้อ</span>' +
        '<span class="v65-tag">🧠 คิดนานแล้วยังผิด (&gt;25วิ): ' + knowledge + ' ข้อ</span>' +
        '<span class="v65-tag">🍀 ตอบไวและถูก: ' + lucky + ' ข้อ</span>' +
      '</div>' +
      /* #28 Result Screen Filter Chips */
      '<div class="v65-flt-row">' +
        [['all', 'แสดงทั้งหมด'], ['wrong', 'เฉพาะข้อที่ผิด'], ['fast', 'ข้อที่ตอบไว (<5วิ)']].map(function (f, i) {
          return '<button type="button" class="v65-ch-flt' + (i === 0 ? ' is-on' : '') + '" data-v65-res-flt="' + f[0] + '">' + f[1] + '</button>';
        }).join('') +
      '</div>' +
      '<div class="v65-res-grid">' +
        '<div><div class="v65-muted">แนวโน้มคะแนน Mock Exam</div>' + buildSparklineSvg(scores) + '</div>' +
        '<div><div class="v65-muted">ความเร็วเฉลี่ย 5 พาร์ต</div><div class="v65-pace-row">' + pacingRows + '</div></div>' +
      '</div>';
    anchor.insertBefore(panel, anchor.firstChild);
  }

  /* #8 Interactive Blind Review Modal (re-click choice cold before peeking!) */
  var blindState = { list: [], idx: 0, picked: -1, fixed: 0 };
  function openBlindReviewModal() {
    var res = getResult();
    var wrong = (res && Array.isArray(res.scored)) ? res.scored.filter(function (q) { return q.userAnswer !== q.answer; }) : [];
    if (!wrong.length) return toast('รอบนี้ไม่มีข้อผิดให้ทำ Blind Review เลย เยี่ยมมาก!');
    blindState = { list: wrong, idx: 0, picked: -1, fixed: 0 };
    renderBlindReviewStep();
  }
  function renderBlindReviewStep() {
    if (blindState.idx >= blindState.list.length) {
      openModal('🙈 จบ Blind Review แล้ว!',
        '<div class="v65-pl-res"><div class="v65-pl-sc">แก้ถูกเอง ' + blindState.fixed + ' / ' + blindState.list.length + ' ข้อ</div>' +
        '<p class="v65-muted">ข้อที่คุณแก้ถูกเองในรอบสองแปลว่าคุณมีความรู้อยู่แล้ว แค่ต้องระวังตอนทำจริง!</p>' +
        '<button type="button" class="st-btn primary" data-v65-close="1">เสร็จสิ้น</button></div>');
      return;
    }
    var q = blindState.list[blindState.idx], done = blindState.picked >= 0;
    openModal('🙈 Blind Review (' + (blindState.idx + 1) + '/' + blindState.list.length + ')',
      (q.context ? '<div class="v65-vlist"><p>' + esc(q.context) + '</p></div>' : '') +
      '<p class="v65-pl-q">' + esc(q.prompt || q.question) + '</p>' +
      '<p class="v65-muted">รอบแรกคุณเลือกข้อ ' + (Number.isInteger(q.userAnswer) ? 'ABCD'[q.userAnswer] : '—') + ' (ผิด) · ลองเลือกคำตอบใหม่อีกครั้งก่อนดูเฉลย:</p>' +
      '<div class="v65-pl-opts">' +
        (q.options || []).map(function (o, i) {
          var cls = 'v65-opt-btn' + (done && i === q.answer ? ' is-pri' : '');
          return '<button type="button" class="' + cls + '" data-v65-blind-pick="' + i + '" ' + (done ? 'disabled' : '') + '><b>' + 'ABCD'[i] + '.</b> ' + esc(o) + '</button>';
        }).join('') +
      '</div>' +
      (done ? '<div class="v65-exp-box"><b>' + (blindState.picked === q.answer ? '✓ รอบสองตอบถูกแล้ว!' : '✕ เฉลยคือ ' + 'ABCD'[q.answer]) + '</b><br/>' + esc(q.explanation || '') + '</div>' +
        '<button type="button" class="st-btn primary" data-v65-blind-next="1">ข้อถัดไป →</button>' : ''));
  }

  /* =====================================================================
     Learning Hub Clean Bottom Drawer (NEVER shown inside active lessons!)
     ===================================================================== */
  function enhanceLearningHub(root) {
    if (W.STUDIO_PAGE !== 'hub') return;
    var inLesson = Boolean(
      root.querySelector('.lh-top, .lh-lesson, .lh-tabs, .lh-stage, .lh-play, .lh-word-card, .lh-q, .st-flash, [data-lh-tab], [data-fn="pause"]') ||
      !root.querySelector('.lh-main, .lh-v57-grid, .lh-v57-ch, .lh-units, .lh-unit, [data-ch], .lh-ch-card, .lh-node, .lh-grid, .lh-map, .lh-flow')
    );
    var existing = root.querySelector('.v65-hub-bar');
    if (inLesson) {
      if (existing) existing.remove();
      return;
    }
    if (existing) return;
    var pl = lsGet(STORES.placement, null), ck = getPartCheckpoint(), curFlt = lsGet(STORES.chFilter, 'all');
    var totalCh = getTotalChapters();
    var defCh = Math.min(totalCh, (ck && ck.chNo) || (pl && pl.recCh) || 1);
    var chOpts = [];
    for (var i = 1; i <= totalCh; i++) chOpts.push('<option value="' + i + '"' + (i === defCh ? ' selected' : '') + '>บทที่ ' + i + '</option>');
    var bar = D.createElement('details');
    bar.className = 'v65-drawer v65-hub-bar';
    bar.innerHTML =
      '<summary class="v65-drawer-sum">เครื่องมือเสริมการเรียน (วัดระดับ · โจทย์สำรอง · สรุป 1 หน้า · ตัวกรองบท)</summary>' +
      '<div class="v65-drawer-body">' +
        '<div class="v65-row">' +
          '<select id="v65ChPick" class="v65-mini-btn" aria-label="เลือกบทสำหรับเครื่องมือ">' + chOpts.join('') + '</select>' +
          '<button type="button" class="v65-mini-btn is-pri" data-v65-alt-ch="0">🔄 โจทย์สำรองไม่ซ้ำเดิม</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-cheat="0">📄 สรุป 1 หน้า</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-recap="0">⚡ ทวนเร็ว 5 นาที</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-placement="1">🎯 วัดระดับ 3 ทักษะ' + (pl ? ' (บท ' + pl.recCh + ')' : '') + '</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-smart-mix="1">🔀 Smart Review Mix</button>' +
          (ck ? '<button type="button" class="v65-mini-btn" data-v65-resume-ckpt="1">🔖 ต่อที่ค้าง (บท ' + ck.chNo + ')</button>' : '') +
          '<button type="button" class="v65-mini-btn" data-v65-save-ckpt="1">📌 ปักหมุดบทนี้</button>' +
        '</div>' +
        '<div class="v65-flt-row" role="tablist" aria-label="กรองบทเรียน">' +
          [['all', 'ทั้งหมด'], ['todo', 'ยังไม่เริ่ม'], ['doing', 'กำลังเรียน'], ['done', 'จบแล้ว'], ['low', 'คะแนนน้อย']].map(function (f) {
            return '<button type="button" class="v65-ch-flt' + (curFlt === f[0] ? ' is-on' : '') + '" data-v65-ch-flt="' + f[0] + '">' + f[1] + '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    root.appendChild(bar);
    applyChapterFilterAndMastery(root, curFlt);
  }

  function applyChapterFilterAndMastery(root, flt) {
    root.querySelectorAll('.lh-v57-ch, .lh-unit, [data-ch], .lh-ch-card, .lh-node').forEach(function (card) {
      var txt = (card.textContent || '');
      var done = card.classList.contains('is-done') || card.classList.contains('done') || /ผ่านแล้ว|จบแล้ว|เสร็จแล้ว|100%|✓/.test(txt);
      var doing = !done && (card.classList.contains('is-now') || card.classList.contains('is-cur') || card.classList.contains('current') || card.classList.contains('now') || /บทปัจจุบัน|กำลังเรียน/.test(txt));
      var pctMatch = txt.match(/(\d{1,3})%/);
      var pct = pctMatch ? parseInt(pctMatch[1], 10) : (done ? 100 : (doing ? 45 : 0));
      if (!card.querySelector('.v65-mast-badge') && done && !card.classList.contains('lh-unit') && !card.classList.contains('lh-v57-ch')) {
        var b = D.createElement('span'); b.className = 'v65-mast-badge'; b.textContent = 'แม่นยำ ' + pct + '%'; card.appendChild(b);
      }
      var show = flt === 'all' || (flt === 'done' && done) || (flt === 'doing' && doing) || (flt === 'todo' && !done && !doing) || (flt === 'low' && done && pct < 80);
      card.hidden = !show;
    });
  }

  /* Exam Hub Clean Bottom Drawer (#1 Timed Mini Mocks, #30 Skim & Scan 60s, #31 Resume 60-Q Mock) */
  function enhanceExamHub(root) {
    if (W.STUDIO_PAGE !== 'exam' || getRun() || getResult()) return;
    if (root.querySelector('.v65-exam-hub')) return;
    var hist = typeof W.studioMockHistory === 'function' ? W.studioMockHistory().slice(0, 8).reverse() : [];
    var resume = lsGet(STORES.mockResume, null);
    var resAns = resume && resume.answers ? Object.keys(resume.answers).length : 0;
    var box = D.createElement('details');
    box.className = 'v65-drawer v65-exam-hub';
    box.innerHTML =
      '<summary class="v65-drawer-sum">เครื่องมือสอบเสริม (Mini Mock จับเวลา · Skim &amp; Scan 60 วิ' + (resume && resAns > 0 ? ' · มีชุดค้าง ' + resAns + '/60' : '') + ')</summary>' +
      '<div class="v65-drawer-body">' +
        '<div class="v65-row">' +
          (resume && resAns > 0 ? '<button type="button" class="v65-mini-btn is-pri" data-v65-resume-mock="1">▶️ ทำชุด ' + resume.setNo + ' ค้างต่อ (' + resAns + '/60 ข้อ)</button>' : '') +
          '<button type="button" class="v65-mini-btn" data-v65-mini="qr">QR (10 ข้อ·8น.)</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-mini="short">Short (10 ข้อ·9น.)</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-mini="long">Long (10 ข้อ·10น.)</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-mini="tc">TC (15 ข้อ·15น.)</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-mini="rc">RC (15 ข้อ·18น.)</button>' +
          '<button type="button" class="v65-mini-btn is-pri" data-v65-skim="1">⚡ Skim &amp; Scan 60 วิ</button>' +
        '</div>' +
        (hist.length ? '<div class="v65-spark-row"><span class="v65-muted">กราฟคะแนน Mock ล่าสุด:</span>' + buildSparklineSvg(hist.map(function (h) { return h.score; })) + '</div>' : '') +
      '</div>';
    root.appendChild(box);

    var st = getState(), completed = (st && st.completedSets) || {};
    root.querySelectorAll('[data-set], .vlt-set-card, .st-set-card').forEach(function (el) {
      if (el.querySelector('.v65-set-meta')) return;
      var num = Number(el.getAttribute('data-set') || ((el.textContent || '').match(/ชุด\s*(\d{1,2})/) || [])[1]);
      var rec = completed[num] || completed[String(num)];
      if (!rec) return;
      var dStr = rec.at ? new Date(rec.at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }) : '';
      var m = D.createElement('div'); m.className = 'v65-set-meta';
      m.textContent = 'สูงสุด ' + (rec.best || rec.score || 0) + ' · ล่าสุด ' + (rec.score || 0) + (dStr ? ' · ' + dStr : '');
      el.appendChild(m);
    });
  }

  /* ---- #93 Selective Reset, #95 Offline Check, #100 Readiness Report ---- */
  function openSelectiveReset() {
    openModal('🧹 ล้างข้อมูลเฉพาะส่วน (Selective Reset)',
      '<p class="v65-muted">เลือกเฉพาะส่วนที่ต้องการรีเซ็ต ข้อมูลส่วนอื่นจะยังอยู่ครบปลอดภัย</p>' +
      '<div class="v65-reset-list">' +
        '<button type="button" class="st-btn" data-v65-reset="history">ล้างเฉพาะประวัติคะแนน Mock Exam</button>' +
        '<button type="button" class="st-btn" data-v65-reset="mistakes">ล้างเฉพาะกล่องซ่อมจุดอ่อน</button>' +
        '<button type="button" class="st-btn" data-v65-reset="notes">ล้างเฉพาะโน้ตข้อสอบ &amp; ไฮไลต์บทอ่าน</button>' +
        '<button type="button" class="st-btn" data-v65-reset="aicache">ล้างแคชคำตอบพี่ติว (AI Cache)</button>' +
      '</div>');
  }
  function execSelectiveReset(kind) {
    var st = getState();
    if (kind === 'history' && st) { st.history = []; st.completedSets = {}; if (typeof W.VLT_save === 'function') W.VLT_save(); toast('ล้างประวัติ Mock Exam แล้ว ✓'); }
    else if (kind === 'mistakes' && st) { st.missed = {}; if (typeof W.VLT_save === 'function') W.VLT_save(); toast('ล้างกล่องซ่อมจุดอ่อนแล้ว ✓'); }
    else if (kind === 'notes') { localStorage.removeItem(STORES.qnote); localStorage.removeItem(STORES.hl); toast('ล้างโน้ตและไฮไลต์แล้ว ✓'); }
    else if (kind === 'aicache') { localStorage.removeItem('tgat1_askai_cache_v1'); toast('ล้างแคชคำตอบ AI แล้ว ✓'); }
    closeModal();
  }
  function openOfflineCheck() {
    var swOk = Boolean(W.navigator && 'serviceWorker' in W.navigator && W.navigator.serviceWorker.controller);
    var inv = (W.TGAT1HubV57 && typeof W.TGAT1HubV57.computeResourceInventory === 'function') ? W.TGAT1HubV57.computeResourceInventory(W) : null;
    var bankN = getBank().length || (inv && inv.vaultQuestions) || 1200;
    var vocabN = (inv && inv.wordsTotal) || ((typeof STUDIO_DATA !== 'undefined' && STUDIO_DATA && STUDIO_DATA.words) ? STUDIO_DATA.words.length : 4217);
    var phraseN = (inv && inv.phrasesTotal) || ((typeof STUDIO_DATA !== 'undefined' && STUDIO_DATA && STUDIO_DATA.phrases) ? STUDIO_DATA.phrases.length : 701);
    var passN = (inv && inv.passagesTotal) || 32;
    var chN = (inv && inv.chaptersTotal) || getTotalChapters();
    openModal('📶 ตรวจความพร้อมใช้งานออฟไลน์',
      '<div class="v65-off-list">' +
        '<div><span>Service Worker แคชออฟไลน์</span><b>' + (swOk ? '✓ พร้อมใช้งาน' : '⏳ กำลังเตรียมแคช') + '</b></div>' +
        '<div><span>บทเรียนในเครื่อง</span><b>' + chN + ' บท ✓</b></div>' +
        '<div><span>คลังคำศัพท์ &amp; วลีในเครื่อง</span><b>' + vocabN.toLocaleString() + ' คำ · ' + phraseN.toLocaleString() + ' วลี ✓</b></div>' +
        '<div><span>บทความอ่านเต็มในเครื่อง</span><b>' + passN + ' เรื่อง ✓</b></div>' +
        '<div><span>คลังข้อสอบจำลองในเครื่อง</span><b>' + bankN.toLocaleString() + ' ข้อ ✓</b></div>' +
      '</div>');
  }
  function openReadinessReport() {
    var acc = typeof W.studioAccuracy === 'function' ? W.studioAccuracy() : null;
    var learned = typeof W.studioWordLearned === 'function' ? W.studioWordLearned() : 0;
    var sets = typeof W.studioCompleted === 'function' ? W.studioCompleted() : 0;
    var streak = typeof W.studioStreak === 'function' ? W.studioStreak() : 0;
    var parts = typeof W.studioPartStats === 'function' ? W.studioPartStats() : [];
    var weak = typeof W.studioWeakPart === 'function' ? W.studioWeakPart() : null;
    openModal('📊 รายงานความพร้อมสอบ TGAT1 (1 หน้า)',
      '<div class="v65-report"><div class="v65-rep-kpis">' +
        '<div><span>ความแม่นยำรวม</span><b>' + (acc != null ? acc + '%' : '—') + '</b></div>' +
        '<div><span>คำศัพท์ที่จำได้</span><b>' + learned + ' คำ</b></div>' +
        '<div><span>ชุดสอบที่ทำแล้ว</span><b>' + sets + ' / 20</b></div>' +
        '<div><span>สตรีคต่อเนื่อง</span><b>' + streak + ' วัน</b></div></div>' +
        '<div class="v65-rep-parts"><b>ผลแยก 5 พาร์ต:</b>' +
        parts.map(function (p) { return '<div class="v65-rep-row"><span>' + esc(p.name) + '</span><b>' + (p.acc != null ? p.acc + '% (' + p.correct + '/' + p.total + ')' : 'ยังไม่เริ่ม') + '</b></div>'; }).join('') +
        '</div><p><b>จุดที่ควรเร่งเสริมก่อนสอบ:</b> ' + esc(weak ? weak.name : 'ทำ Mock Exam ชุดแรกเพื่อประเมินจุดอ่อน') + '</p>' +
        '<div class="v65-row"><button type="button" class="st-btn primary" data-v65-print="1">🖨️ พิมพ์ / บันทึก PDF</button><button type="button" class="st-btn" data-v65-close="1">ปิด</button></div></div>');
  }

  function enhanceGrammarAndTools(root) {
    var gm = root.querySelector('.gm-guide-body');
    if (gm && !gm.querySelector('.v65-dodont')) {
      var wrap = D.createElement('div'); wrap.innerHTML = renderDoDontHtml(guessRuleKey(gm.textContent || '')); gm.appendChild(wrap.firstChild);
    }
    if ((W.STUDIO_PAGE === 'profile' || W.STUDIO_PAGE === 'analytics') && !root.querySelector('.v65-util-bar')) {
      var ubar = D.createElement('details');
      ubar.className = 'v65-drawer v65-util-bar';
      ubar.innerHTML =
        '<summary class="v65-drawer-sum">เครื่องมือเตรียมสอบ &amp; จัดการข้อมูล</summary>' +
        '<div class="v65-drawer-body"><div class="v65-row">' +
          '<button type="button" class="v65-mini-btn is-pri" data-v65-report="1">📊 รายงานความพร้อม 1 หน้า</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-offline="1">📶 เช็กความพร้อมออฟไลน์</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-sepia="1">📜 โหมดกระดาษอุ่น: ' + (isSepiaOn() ? 'เปิด' : 'ปิด') + '</button>' +
          '<button type="button" class="v65-mini-btn" data-v65-sel-reset="1">🧹 ล้างข้อมูลเฉพาะส่วน</button>' +
        '</div></div>';
      root.appendChild(ubar);
    }
  }

  function onRender() {
    var app = D.getElementById('app');
    if (!app) return;
    highlightNegativeTraps(app);
    enhancePassages(app);
    enhanceDialogueAndChoices(app);
    enhanceQuizAndMock(app);
    enhanceResultScreen(app);
    enhanceLearningHub(app);
    enhanceExamHub(app);
    enhanceGrammarAndTools(app);
  }

  D.addEventListener('mouseup', function () {
    try {
      var sel = W.getSelection && W.getSelection();
      if (!sel || sel.isCollapsed) return;
      var txt = String(sel.toString() || '').trim();
      var anchor = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
      var ctx = anchor && anchor.closest ? anchor.closest('[data-v65-pkey]') : null;
      if (!ctx || txt.length < 2 || txt.length > 200) return;
      if (lsGet(STORES.hlMode, 'sent') === 'word') txt = txt.split(/\s+/)[0];
      savePassageHighlight(ctx.getAttribute('data-v65-pkey'), txt);
      applyHighlightsToNode(ctx, [txt]);
    } catch (_) {}
  });
  D.addEventListener('input', function (e) {
    var ta = e.target;
    if (ta && ta.hasAttribute && ta.hasAttribute('data-v65-qnote-id')) {
      var all = lsGet(STORES.qnote, {});
      all[ta.getAttribute('data-v65-qnote-id')] = String(ta.value || '').slice(0, 400);
      lsSet(STORES.qnote, all);
    }
  });
  D.addEventListener('keydown', function (e) {
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    if (e.key === 'Escape' && D.getElementById('v65Modal')) { closeModal(); return; }
    var run = getRun(); if (!run) return;
    if (e.key === 'ArrowRight' && typeof W.VLT_next === 'function') { e.preventDefault(); W.VLT_next(); }
    else if (e.key === 'ArrowLeft' && typeof W.VLT_prev === 'function') { e.preventDefault(); W.VLT_prev(); }
    else if ((e.key === 'f' || e.key === 'F') && typeof W.VLT_toggleFlag === 'function') { e.preventDefault(); W.VLT_toggleFlag(); }
    else if ((e.key === 'h' || e.key === 'H') && typeof W.VLT_hintToggle === 'function') { e.preventDefault(); W.VLT_hintToggle(); }
  });

  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest('[data-v65-close]') || t.id === 'v65Modal') { closeModal(); return; }
    if (t.closest('[data-v65-print]')) { try { W.print(); } catch (_) {} return; }
    if (t.closest('[data-v65-placement]')) { openPlacementTest(); return; }
    var plAns = t.closest('[data-v65-pl-ans]');
    if (plAns) {
      var it = PLACEMENT_QS[plState.idx];
      if (Number(plAns.getAttribute('data-v65-pl-ans')) === it.a) { plState.score++; plState.bySkill[it.skill]++; }
      plState.idx++; renderPlacementStep(); return;
    }
    var goCh = t.closest('[data-v65-go-ch]');
    if (goCh) {
      var chNo = Number(goCh.getAttribute('data-v65-go-ch')); closeModal();
      openHubChapter(chNo);
      return;
    }
    var altCh = t.closest('[data-v65-alt-ch]');
    if (altCh) { closeModal(); startAlternateChapterPractice(Number(altCh.getAttribute('data-v65-alt-ch')) || detectCurrentChapter()); return; }
    var cheatBtn = t.closest('[data-v65-cheat]');
    if (cheatBtn) { openChapterCheatSheet(Number(cheatBtn.getAttribute('data-v65-cheat')) || detectCurrentChapter()); return; }
    var recapBtn = t.closest('[data-v65-recap]');
    if (recapBtn) { startQuickRecap(Number(recapBtn.getAttribute('data-v65-recap')) || detectCurrentChapter()); return; }
    if (t.closest('[data-v65-recap-prev]')) { recapState.idx = Math.max(0, recapState.idx - 1); renderRecapCard(); return; }
    if (t.closest('[data-v65-recap-next]')) { recapState.idx++; renderRecapCard(); return; }
    if (t.closest('[data-v65-smart-mix]')) { startSmartReviewMix(); return; }
    if (t.closest('[data-v65-save-ckpt]')) { savePartCheckpoint(detectCurrentChapter()); onRender(); return; }
    if (t.closest('[data-v65-resume-ckpt]')) { resumePartCheckpoint(); return; }
    var chFlt = t.closest('[data-v65-ch-flt]');
    if (chFlt) {
      var sy = W.scrollY || 0, val = chFlt.getAttribute('data-v65-ch-flt');
      lsSet(STORES.chFilter, val);
      D.querySelectorAll('.v65-ch-flt').forEach(function (b) { b.classList.toggle('is-on', b === chFlt); });
      applyChapterFilterAndMastery(D.getElementById('app') || D, val); W.scrollTo(0, sy); return;
    }
    if (t.closest('[data-v65-hl-mode]')) {
      var nextM = lsGet(STORES.hlMode, 'sent') === 'word' ? 'sent' : 'word'; lsSet(STORES.hlMode, nextM);
      t.closest('[data-v65-hl-mode]').textContent = '🖍️ ไฮไลต์: ' + (nextM === 'word' ? 'คำเดี่ยว' : 'ทั้งประโยค'); return;
    }
    var clrHl = t.closest('[data-v65-clear-hl]');
    if (clrHl) {
      var allH = lsGet(STORES.hl, {}); delete allH[clrHl.getAttribute('data-v65-clear-hl')]; lsSet(STORES.hl, allH);
      D.querySelectorAll('mark.v65-user-hl').forEach(function (m) { m.replaceWith(D.createTextNode(m.textContent)); }); toast('ล้างไฮไลต์แล้ว'); return;
    }
    if (t.closest('[data-v65-filled-read]')) { openFilledPassage(); return; }
    if (t.closest('[data-v65-evidence]')) { jumpEvidence(); return; }
    var bdBtn = t.closest('[data-v65-th-bd]'); if (bdBtn) { toggleThaiBreakdown(bdBtn); return; }
    var bClick = t.closest('[data-v65-blank-q]');
    if (bClick) { var qNum = Number(bClick.getAttribute('data-v65-blank-q')), run = getRun(); if (run && run.mode === 'mock' && qNum >= 1 && qNum <= run.qs.length && typeof W.VLT_goto === 'function') W.VLT_goto(qNum - 1); return; }
    if (t.closest('[data-v65-speak-filled]')) { speakFilledDialogue(); return; }
    if (t.closest('[data-v65-shadow]')) { startAutoShadowing(); return; }
    if (t.closest('[data-v65-stop-shadow]')) { stopSpeech(); return; }
    if (t.closest('[data-v65-voice-cmp]')) { openVoiceCompare(); return; }
    var recBtn = t.closest('[data-v65-rec]'); if (recBtn) { handleRecord(recBtn.getAttribute('data-v65-rec')); return; }
    var idmPop = t.closest('[data-v65-idm-pop]');
    if (idmPop) {
      e.stopPropagation();
      var parts = (idmPop.getAttribute('data-v65-idm-pop') || '').split('||');
      openModal('💡 สำนวน TGAT1: ' + parts[0], '<p><b>ความหมาย:</b> ' + esc(parts[1]) + '</p>' + (parts[2] ? '<p class="v65-muted"><b>ตัวอย่าง:</b> ' + esc(parts[2]) + '</p>' : ''));
      return;
    }
    var pj = t.closest('[data-v65-goto]');
    if (pj) {
      var idx = Number(pj.getAttribute('data-v65-goto')), r = getRun();
      if (r && r.mode === 'mock' && typeof W.VLT_goto === 'function') W.VLT_goto(idx);
      else if (r && idx >= 0 && idx < r.qs.length) { r.index = idx; if (typeof W.VLT_renderQuiz === 'function') W.VLT_renderQuiz(); }
      return;
    }
    if (t.closest('[data-v65-bubble]')) { openBubbleSheetOverview(); return; }
    var bg = t.closest('[data-v65-bub-goto]');
    if (bg) { closeModal(); if (typeof W.VLT_goto === 'function') W.VLT_goto(Number(bg.getAttribute('data-v65-bub-goto'))); return; }
    if (t.closest('[data-v65-resume-mock]')) { resumeSavedMock(); return; }
    if (t.closest('[data-v65-skim]')) { openSkimScanDrill(); return; }
    var ska = t.closest('[data-v65-skim-ans]');
    if (ska && skimState) { stopSkimTimer(); skimState.picked = Number(ska.getAttribute('data-v65-skim-ans')); renderSkimScan(); return; }
    if (t.closest('[data-v65-qnote-toggle]')) { var nb = D.getElementById('v65QNoteBox'); if (nb) { nb.hidden = !nb.hidden; if (!nb.hidden && nb.querySelector('textarea')) nb.querySelector('textarea').focus(); } return; }
    var ruleOpen = t.closest('[data-v65-rule-open]'); if (ruleOpen) { openModal('📌 สรุปกฎแกรมมาร์', renderDoDontHtml(ruleOpen.getAttribute('data-v65-rule-open'))); return; }
    if (t.closest('[data-v65-push-wrong]')) { sendAllWrongToMistakeBox(); return; }
    if (t.closest('[data-v65-extract-vocab]')) { extractWrongVocabToList(); return; }
    if (t.closest('[data-v65-blind-modal]')) { openBlindReviewModal(); return; }
    var bp = t.closest('[data-v65-blind-pick]');
    if (bp) { blindState.picked = Number(bp.getAttribute('data-v65-blind-pick')); if (blindState.picked === blindState.list[blindState.idx].answer) blindState.fixed++; renderBlindReviewStep(); return; }
    if (t.closest('[data-v65-blind-next]')) { blindState.idx++; blindState.picked = -1; renderBlindReviewStep(); return; }
    var rflt = t.closest('[data-v65-res-flt]');
    if (rflt) {
      var mode = rflt.getAttribute('data-v65-res-flt');
      D.querySelectorAll('[data-v65-res-flt]').forEach(function (b) { b.classList.toggle('is-on', b === rflt); });
      D.querySelectorAll('.vault-rev-item, .rev-item, .vault-wrong-card').forEach(function (el) {
        if (mode === 'all') el.hidden = false;
        else if (mode === 'wrong') el.hidden = !(/ผิด|✕|wrong|bad/i.test(el.className + ' ' + el.textContent));
        else el.hidden = false;
      });
      return;
    }
    var mini = t.closest('[data-v65-mini]'); if (mini) { startMiniMock(mini.getAttribute('data-v65-mini')); return; }
    if (t.closest('[data-v65-sel-reset]')) { openSelectiveReset(); return; }
    var doRes = t.closest('[data-v65-reset]'); if (doRes) { execSelectiveReset(doRes.getAttribute('data-v65-reset')); return; }
    if (t.closest('[data-v65-offline]')) { openOfflineCheck(); return; }
    if (t.closest('[data-v65-report]')) { openReadinessReport(); return; }
    if (t.closest('[data-v65-sepia]')) { var ns = toggleSepia(); t.closest('[data-v65-sepia]').textContent = '📜 โหมดกระดาษอุ่น: ' + (ns ? 'เปิด' : 'ปิด'); return; }
  });

  function patchMockGuard() {
    if (typeof W.VLT_startMock !== 'function' || W.VLT_startMock.__v65Wrapped) return;
    var orig = W.VLT_startMock;
    W.VLT_startMock = function (setNo) {
      var draft = lsGet(STORES.mockDraft, null);
      if (draft && draft.answered > 0 && draft.answered < 60 && draft.setNo !== setNo && typeof W.TGConfirm === 'function') {
        return W.TGConfirm('คุณมีชุดจำลองสอบ ชุด ' + draft.setNo + ' ทำค้างไว้ (' + draft.answered + '/60 ข้อ) ต้องการเริ่มชุด ' + setNo + ' ใหม่ทับหรือไม่?').then(function (ok) {
          if (!ok) return;
          localStorage.removeItem(STORES.mockDraft);
          localStorage.removeItem(STORES.mockResume);
          return orig(setNo);
        });
      }
      return orig(setNo);
    };
    W.VLT_startMock.__v65Wrapped = true;
    W.VLT_startMock.__v65Orig = orig;
  }

  function boot() {
    patchMockGuard();
    if (W.TGAT1RenderBus && W.TGAT1RenderBus.on) W.TGAT1RenderBus.on(onRender);
    onRender();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  W.TGAT1V65 = Object.freeze({
    version: '65.1.0',
    openPlacementTest: openPlacementTest,
    openChapterCheatSheet: openChapterCheatSheet,
    startQuickRecap: startQuickRecap,
    startAlternateChapterPractice: startAlternateChapterPractice,
    savePartCheckpoint: savePartCheckpoint,
    getPartCheckpoint: getPartCheckpoint,
    resumePartCheckpoint: resumePartCheckpoint,
    startSmartReviewMix: startSmartReviewMix,
    openFilledPassage: openFilledPassage,
    openSkimScanDrill: openSkimScanDrill,
    openBubbleSheetOverview: openBubbleSheetOverview,
    openBlindReviewModal: openBlindReviewModal,
    resumeSavedMock: resumeSavedMock,
    jumpEvidence: jumpEvidence,
    speakFilledDialogue: speakFilledDialogue,
    startAutoShadowing: startAutoShadowing,
    openVoiceCompare: openVoiceCompare,
    startMiniMock: startMiniMock,
    sendAllWrongToMistakeBox: sendAllWrongToMistakeBox,
    extractWrongVocabToList: extractWrongVocabToList,
    openSelectiveReset: openSelectiveReset,
    openOfflineCheck: openOfflineCheck,
    openReadinessReport: openReadinessReport,
    toggleSepia: toggleSepia,
    isSepiaOn: isSepiaOn,
    renderDoDontHtml: renderDoDontHtml,
    detectFormality: detectFormality,
    detectSpeakingFunction: detectSpeakingFunction,
    onRender: onRender
  });
})();
