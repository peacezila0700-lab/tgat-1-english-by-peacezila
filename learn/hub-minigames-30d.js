/* TGAT1 English Studio — Phase 2: 30-Day Mini-Game Arcade & Active Vocab Engine
   Exposes window.TGAT1HubMiniGames.
   - Binds all 10 existing app games + ships 4 new TGAT1-targeted mini-games:
     1) dialogue-director  (Speaking Q-R / Short Conv / Idiom nuance & register)
     2) pos-surgeon        (5-Second Blank Surgery: POS, Word Family & Collocation)
     3) paraphrase-hunter  (Reading Evidence & Paraphrase Match)
     4) active-vocab-forge (Active Sentence Production + Phrase Chunk Builder)
   - Enforces Easy->Hard vocabTier (S->A->B->C) gating per Day 1..30.
   - Silently weaves Stealth Spiral Weaving v2 misses (concepts + w:<word>) with zero
     remediation badge, and settles hits back to TGAT1Hub.
   - Zero inline handlers (uses shell/delegate.js data-act="call"), zero MutationObserver,
     zero window.alert, zero extra CSS (reuses .rr, .lh-v57-node, .v65-tile, .hc-tools.lh-tools-fold, .lh-next-dock). */
(function (root) {
  'use strict';
  var W = (typeof window !== 'undefined') ? window : (root || {});
  var D = (typeof document !== 'undefined') ? document : null;
  var STORE_KEY = 'tgat1_minigames_30d_v1';
  var RUN = null;

  var TIER_CONFIG = Object.freeze({
    S: {
      tier: 'S',
      cefrs: ['A1', 'A2'],
      diffs: [1],
      fallbackDiffs: [1, 2],
      idiomFns: ['agree', 'social', 'request', 'plan'],
      wordSprintMode: 'bridge'
    },
    A: {
      tier: 'A',
      cefrs: ['A1', 'A2', 'B1'],
      diffs: [1, 2],
      fallbackDiffs: [1, 2],
      idiomFns: ['agree', 'social', 'request', 'plan', 'support'],
      wordSprintMode: 'bridge'
    },
    B: {
      tier: 'B',
      cefrs: ['A2', 'B1', 'B2'],
      diffs: [2, 3],
      fallbackDiffs: [1, 2, 3],
      idiomFns: ['agree', 'social', 'decline', 'request', 'opinion', 'plan', 'support', 'report'],
      wordSprintMode: 'phrasal'
    },
    C: {
      tier: 'C',
      cefrs: ['B1', 'B2', 'C1'],
      diffs: [2, 3],
      fallbackDiffs: [1, 2, 3],
      idiomFns: ['decline', 'opinion', 'support', 'report', 'social', 'agree', 'request', 'plan'],
      wordSprintMode: 'mix'
    }
  });

  var GAME_CATALOG = Object.freeze([
    /* 4 New 30-Day TGAT1 Mini-Games */
    {
      id: 'dialogue-director',
      title: 'Dialogue Director · กำกับบทสนทนา & จับโทน',
      short: 'Dialogue Director',
      kicker: 'ใหม่ · Speaking 50%',
      desc: 'ตัดฉาก Q–R และบทสนทนาสั้น ฝึกเลือกคำตอบที่ถูกมารยาทและจับน้ำเสียงสำนวน',
      skill: 'speaking',
      estMin: 10,
      isNew: true
    },
    {
      id: 'pos-surgeon',
      title: '5-Sec Blank Surgeon · ผ่าช่องว่าง 5 วิ',
      short: '5-Sec Blank Surgeon',
      kicker: 'ใหม่ · Cloze & POS',
      desc: 'สแกนคำหน้า–หลังช่องว่าง ตัดช้อยส์ผิดชนิดคำ (n/v/adj/adv) และโครงสร้างไวใน 5 วิ',
      skill: 'cloze',
      estMin: 10,
      isNew: true
    },
    {
      id: 'paraphrase-hunter',
      title: 'Paraphrase Hunter · ล่าประโยคถอดความ',
      short: 'Paraphrase Hunter',
      kicker: 'ใหม่ · Reading 25%',
      desc: 'อ่านหลักฐาน 2–3 ประโยคที่ตัดมาให้ แล้วจับคู่ช้อยส์ถอดความจริงไม่โดนหลอก',
      skill: 'reading',
      estMin: 10,
      isNew: true
    },
    {
      id: 'active-vocab-forge',
      title: 'Active Vocab Forge · ปั้นคำใช้จริงในประโยค',
      short: 'Active Vocab Forge',
      kicker: 'ใหม่ · Active Vocab',
      desc: 'เติมคำในประโยคจริงและต่อบล็อกวลีให้สมบูรณ์ ไล่ระดับศัพท์ตามวันเรียน S→A→B→C',
      skill: 'vocab',
      estMin: 10,
      isNew: true
    },
    /* 10 Bound Existing App Games */
    {
      id: 'reply-rush',
      title: 'Reply Rush · ตอบโต้ Speaking คอมโบไว',
      short: 'Reply Rush',
      kicker: 'Speaking · เกมเดิม',
      desc: 'ตอบ Question–Response 10 ข้อต่อเนื่อง เก็บคอมโบและฝึกไม่เดาเร็วเกินไป',
      skill: 'speaking',
      estMin: 6,
      isNew: false
    },
    {
      id: 'idiom-match',
      title: 'Idiom Match · จับคู่สำนวน Speaking',
      short: 'Idiom Match',
      kicker: 'Speaking · เกมเดิม',
      desc: 'สุ่มจับคู่ความหมายจากคลัง 80 สำนวนบทสนทนาที่ออกสอบบ่อย',
      skill: 'speaking',
      estMin: 5,
      isNew: false
    },
    {
      id: 'cloze-climb',
      title: 'Cloze Climb · ไต่บันไดเติมบทความ 8 ขั้น',
      short: 'Cloze Climb',
      kicker: 'Cloze · เกมเดิม',
      desc: 'ตอบถูกขึ้น 1 ขั้น ผิดลง 1 ขั้น ไต่บันได Text Completion ให้ถึงยอด',
      skill: 'cloze',
      estMin: 8,
      isNew: false
    },
    {
      id: 'cloze-sprint',
      title: 'Cloze Sprint · สปรินต์เติมคำ 60 วิ',
      short: 'Cloze Sprint',
      kicker: 'Cloze · เกมเดิม',
      desc: 'เติมช่องว่างแบบจับเวลา โบนัสสปีดสำหรับข้อที่ตอบแม่นภายใน 5 วินาที',
      skill: 'cloze',
      estMin: 5,
      isNew: false
    },
    {
      id: 'word-sprint',
      title: 'Word, Phrasal & Connector Sprint',
      short: 'Word Sprint',
      kicker: 'Vocab · เกมเดิม',
      desc: 'สปรินต์ Synonym · Antonym · กริยาวลี · คำเชื่อม 12 ข้อรวด ปรับหมวดตามวัน',
      skill: 'vocab',
      estMin: 6,
      isNew: false
    },
    {
      id: 'connector-dash',
      title: 'Connector Dash · เลือกคำเชื่อมสายฟ้าแลบ',
      short: 'Connector Dash',
      kicker: 'Cloze · เกมเดิม',
      desc: 'ฝึกแยกคำเชื่อมขัดแย้ง เหตุผล และเงื่อนไขอย่างรวดเร็ว',
      skill: 'cloze',
      estMin: 5,
      isNew: false
    },
    {
      id: 'sentence-unscramble',
      title: 'Sentence Unscramble · เรียงประโยคโครงสร้างสอบ',
      short: 'Unscramble',
      kicker: 'Grammar · เกมเดิม',
      desc: 'แตะการ์ดคำเรียงประโยค Inversion, Despite, If-Clause และ Passive',
      skill: 'cloze',
      estMin: 6,
      isNew: false
    },
    {
      id: 'showdown-2choice',
      title: '2-Choice Showdown · ดวล 2 ช้อยส์สุดท้าย',
      short: '2-Choice Showdown',
      kicker: 'Exam Skill · เกมเดิม',
      desc: 'ตัด 2 ช้อยส์ผิดชัดให้ก่อน ซ้อมตัดสินใจคู่ 50/50 แบบไม่ลังเล',
      skill: 'reading',
      estMin: 6,
      isNew: false
    },
    {
      id: 'reverse-autopsy',
      title: 'Reverse Autopsy · ผ่าช้อยส์หลอก',
      short: 'Reverse Autopsy',
      kicker: 'Exam Skill · เกมเดิม',
      desc: 'ดูคำตอบที่ถูกก่อนแล้วจับไต๋ว่าตัวลวงพลาดตรงไหนในมุมคนออกข้อสอบ',
      skill: 'reading',
      estMin: 6,
      isNew: false
    },
    {
      id: 'vocab-match',
      title: 'Vocab Match · จับคู่ศัพท์ความไว',
      short: 'Vocab Match',
      kicker: 'Vocab · เกมเดิม',
      desc: 'จับคู่คำศัพท์อังกฤษกับความหมายไทยเร็วๆ เพื่ออุ่นเครื่องความจำ',
      skill: 'vocab',
      estMin: 5,
      isNew: false
    },
    {
      id: 'vocab-pic',
      title: 'Picture Guess · ทายคำศัพท์จากรูป',
      short: 'Picture Guess',
      kicker: 'Vocab · ภาพจำ',
      desc: 'ดูภาพจริงแล้วทายคำศัพท์ภาษาอังกฤษ ช่วยจำไวและไม่น่าเบื่อ (เหมาะกับช่วงปูฐาน)',
      skill: 'vocab',
      estMin: 6,
      isNew: false
    },
    {
      id: 'vocab-spell',
      title: 'Word Spell · สะกดคำให้แม่น',
      short: 'Word Spell',
      kicker: 'Vocab · รูปคำ',
      desc: 'แตะเรียงตัวอักษรฝึกจำรูปคำและรากศัพท์ที่ใช้จริงใน Cloze',
      skill: 'vocab',
      estMin: 6,
      isNew: false
    },
    {
      id: 'vocab-tr',
      title: 'Quick Translate · แปลประโยคไว',
      short: 'Quick Translate',
      kicker: 'Vocab · บริบท',
      desc: 'อ่านประโยคภาษาอังกฤษสั้นๆ แล้วเลือกความหมายที่ตรงที่สุดในบริบท',
      skill: 'vocab',
      estMin: 6,
      isNew: false
    },
    {
      id: 'confusable-duel',
      title: 'Confusable & Syn/Ant Duel · ดวลคำคล้าย',
      short: 'Confusable Duel',
      kicker: 'Vocab · ดักกับดัก',
      desc: 'สลับฝึกคู่คำสับสน (affect/effect, adapt/adopt) และ Synonym/Antonym ออกสอบบ่อย',
      skill: 'vocab',
      estMin: 6,
      isNew: false
    }
  ]);

  var GAME_BY_ID = Object.create(null);
  GAME_CATALOG.forEach(function (g) { GAME_BY_ID[g.id] = g; });

  /* ------------------------------------------------------------------ helpers */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function appEl() { return D ? D.getElementById('app') : null; }
  function scrollTop() {
    try { if (typeof W.scrollTo === 'function') W.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }
  function calm() {
    try {
      var mm = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
      return mm || (D && D.documentElement && D.documentElement.getAttribute('data-cz-fx') === 'off');
    } catch (_) { return false; }
  }
  function isZen() {
    try { return JSON.parse(W.localStorage.getItem('tgat1_zen_game_v1') || 'false') === true; } catch (_) { return false; }
  }
  function readStore() {
    try {
      var raw = W.localStorage && W.localStorage.getItem(STORE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object' && parsed.dayPlayed && parsed.gameBest) return parsed;
    } catch (_) {}
    return { v: 1, dayPlayed: {}, gameBest: {} };
  }
  function writeStore(st) {
    try {
      if (W.localStorage) W.localStorage.setItem(STORE_KEY, JSON.stringify(st));
    } catch (_) {}
  }
  function clampDay(dayNo) {
    var V = W.TGAT1HubV57;
    var maxCh = (V && V.TOTAL_CHAPTERS) || 30;
    return Math.max(1, Math.min(maxCh, Number(dayNo) || 1));
  }
  function hashSeed(str) {
    var h = 2166136261;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function rngFrom(seed) {
    var x = (seed >>> 0) || 123456789;
    return function () {
      x ^= x << 13; x >>>= 0;
      x ^= x >>> 17; x >>>= 0;
      x ^= x << 5; x >>>= 0;
      return (x >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rnd) {
    var a = arr.slice();
    var r = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function uniqueOpts(correct, candidates, rnd) {
    var seen = Object.create(null);
    var okTxt = String(correct || '').trim();
    if (!okTxt) return null;
    seen[okTxt.toLowerCase()] = 1;
    var out = [okTxt];
    var pool = shuffle(candidates || [], rnd);
    for (var i = 0; i < pool.length && out.length < 4; i++) {
      var c = String(pool[i] || '').trim();
      var k = c.toLowerCase();
      if (!c || seen[k]) continue;
      seen[k] = 1;
      out.push(c);
    }
    if (out.length < 4) return null;
    var finalOpts = shuffle(out, rnd);
    return { opts: finalOpts, ans: finalOpts.indexOf(okTxt) };
  }
  function firstSentence(t, maxLen) {
    var s = String(t || '').trim();
    var m = s.match(/^[\s\S]{10,220}?[.!?。](\s|$)/);
    return (m ? m[0] : s).slice(0, maxLen || 220).trim();
  }
  function normalizeCefr(val) {
    var s = String(val || '').toUpperCase().trim();
    var m = s.match(/\b(A1|A2|B1|B2|C1|C2)\b/);
    return m ? m[1] : '';
  }
  function getTierConfig(dayNo, env) {
    var E = env || W;
    var d = clampDay(dayNo);
    var V = E.TGAT1HubV57;
    var meta = (V && typeof V.getChapterMeta === 'function') ? V.getChapterMeta(d, E) : null;
    var tier = (meta && meta.vocabTier && TIER_CONFIG[meta.vocabTier]) ? meta.vocabTier : (d <= 5 ? 'S' : (d <= 10 ? 'A' : (d <= 24 ? 'B' : 'C')));
    var base = TIER_CONFIG[tier];
    var diffs = tier === 'B' ? (d <= 18 ? [1, 2] : [2, 3]) : base.diffs.slice();
    var wsMode = base.wordSprintMode;
    if (meta && meta.discourseSpine) wsMode = 'conn';
    return {
      dayNo: d,
      tier: tier,
      cefr: (meta && meta.cefr) || (tier === 'S' ? 'A1–A2' : (tier === 'A' ? 'A2–B1' : (tier === 'B' ? 'B1–B2' : 'B2+'))),
      cefrs: base.cefrs.slice(),
      diffs: diffs,
      fallbackDiffs: base.fallbackDiffs.slice(),
      idiomFns: base.idiomFns.slice(),
      wordSprintMode: wsMode,
      meta: meta
    };
  }
  function getWordLex(env) {
    var E = env || W;
    var pdWords = (E.TGAT1_PATH_DATA && E.TGAT1_PATH_DATA.words) || {};
    var stWords = (E.STUDIO_DATA && Array.isArray(E.STUDIO_DATA.words)) ? E.STUDIO_DATA.words : [];
    var byKey = Object.create(null);
    Object.keys(pdWords).forEach(function (k) {
      var obj = pdWords[k];
      if (obj && obj.w) byKey[String(obj.w).toLowerCase()] = obj;
    });
    stWords.forEach(function (w) {
      if (!w || !w.w) return;
      var k = String(w.w).toLowerCase();
      var prev = byKey[k];
      var s0 = (Array.isArray(w.senses) && w.senses[0]) || null;
      if (!prev) {
        byKey[k] = {
          w: w.w,
          th: w.th || (s0 && s0.meaning) || '',
          pos: w.pos || (s0 && s0.pos) || 'n',
          cefr: w.cefr || '',
          lv: w.lv || w.level || '',
          ex: w.ex || (s0 && s0.example) || '',
          exTh: w.exTh || (s0 && s0.translation) || ''
        };
      } else {
        if (!prev.cefr && w.cefr) prev.cefr = w.cefr;
        if (!prev.ex && s0 && s0.example) prev.ex = s0.example;
        if (!prev.exTh && s0 && s0.translation) prev.exTh = s0.translation;
        if (!prev.lv && (w.lv || w.level)) prev.lv = w.lv || w.level;
      }
    });
    return byKey;
  }
  function resolveDayProgress(dayNo) {
    var st = readStore();
    var rec = st.dayPlayed[String(dayNo)] || null;
    var plays = rec ? (rec.count || 0) : 0;
    var gamesDoneCount = (rec && rec.games) ? Object.keys(rec.games).length : 0;
    var bestPct = rec ? (rec.bestPct || 0) : 0;
    return {
      playsToday: plays,
      gamesDoneCount: gamesDoneCount,
      targetGames: 3,
      completed: gamesDoneCount >= 3 || plays >= 3,
      bestPct: bestPct,
      games: (rec && rec.games) || {}
    };
  }
  function recordDayGameComplete(dayNo, gameId, score, pct) {
    var d = clampDay(dayNo);
    var st = readStore();
    var key = String(d);
    var cur = st.dayPlayed[key] || { count: 0, bestPct: 0, doneAt: 0, games: {} };
    if (!cur.games) cur.games = {};
    cur.count = (Number(cur.count) || 0) + 1;
    var p = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    var sc = Math.max(0, Math.round(Number(score) || 0));
    cur.bestPct = Math.max(cur.bestPct || 0, p);
    cur.doneAt = Date.now();
    var gRec = cur.games[gameId] || { plays: 0, bestScore: 0, bestPct: 0 };
    gRec.plays = (gRec.plays || 0) + 1;
    gRec.bestScore = Math.max(gRec.bestScore || 0, sc);
    gRec.bestPct = Math.max(gRec.bestPct || 0, p);
    cur.games[gameId] = gRec;
    st.dayPlayed[key] = cur;

    var gb = st.gameBest[gameId] || { bestScore: 0, bestPct: 0, plays: 0 };
    gb.plays = (gb.plays || 0) + 1;
    gb.bestScore = Math.max(gb.bestScore || 0, sc);
    gb.bestPct = Math.max(gb.bestPct || 0, p);
    st.gameBest[gameId] = gb;

    writeStore(st);
    return resolveDayProgress(d);
  }
  function recordExternalLaunch(dayNo, gameId) {
    var d = clampDay(dayNo);
    var st = readStore();
    var key = String(d);
    var cur = st.dayPlayed[key] || { count: 0, bestPct: 0, doneAt: 0, games: {} };
    if (!cur.games) cur.games = {};
    cur.count = (Number(cur.count) || 0) + 1;
    cur.doneAt = Date.now();
    var gRec = cur.games[gameId] || { plays: 0, bestScore: 0, bestPct: 0 };
    gRec.plays = (gRec.plays || 0) + 1;
    cur.games[gameId] = gRec;
    st.dayPlayed[key] = cur;

    var gb = st.gameBest[gameId] || { bestScore: 0, bestPct: 0, plays: 0 };
    gb.plays = (gb.plays || 0) + 1;
    st.gameBest[gameId] = gb;
    writeStore(st);
    var prog = resolveDayProgress(d);
    if (prog && prog.completed && W.TGAT1HubAutopilot && typeof W.TGAT1HubAutopilot.markStageDone === 'function') {
      try { W.TGAT1HubAutopilot.markStageDone(d, 'game', 100); } catch (_) {}
    }
    return prog;
  }

  /* ------------------------------------------------------------------ 30-day 18-game rotation (0 consecutive repeats on slot 1 or 2) */
  var DAY_GAME_SCHEDULE = Object.freeze({
    1:  ['vocab-pic', 'dialogue-director', 'vocab-match'],
    2:  ['active-vocab-forge', 'reply-rush', 'vocab-spell'],
    3:  ['vocab-match', 'pos-surgeon', 'vocab-tr'],
    4:  ['vocab-pic', 'sentence-unscramble', 'dialogue-director'],
    5:  ['vocab-spell', 'dialogue-director', 'vocab-tr'],
    6:  ['vocab-tr', 'reply-rush', 'pos-surgeon'],
    7:  ['vocab-pic', 'paraphrase-hunter', 'cloze-climb'],
    8:  ['pos-surgeon', 'vocab-match', 'cloze-sprint'],
    9:  ['confusable-duel', 'cloze-climb', 'pos-surgeon'],
    10: ['vocab-pic', 'active-vocab-forge', 'vocab-spell'],
    11: ['idiom-match', 'dialogue-director', 'word-sprint'],
    12: ['vocab-tr', 'paraphrase-hunter', 'cloze-sprint'],
    13: ['sentence-unscramble', 'pos-surgeon', 'vocab-match'],
    14: ['word-sprint', 'dialogue-director', 'reply-rush'],
    15: ['cloze-sprint', 'paraphrase-hunter', 'pos-surgeon'],
    16: ['connector-dash', 'active-vocab-forge', 'sentence-unscramble'],
    17: ['pos-surgeon', 'connector-dash', 'word-sprint'],
    18: ['active-vocab-forge', 'confusable-duel', 'vocab-tr'],
    19: ['confusable-duel', 'pos-surgeon', 'word-sprint'],
    20: ['idiom-match', 'dialogue-director', 'confusable-duel'],
    21: ['word-sprint', 'paraphrase-hunter', 'cloze-climb'],
    22: ['cloze-climb', 'reverse-autopsy', 'paraphrase-hunter'],
    23: ['paraphrase-hunter', 'vocab-tr', 'showdown-2choice'],
    24: ['confusable-duel', 'paraphrase-hunter', 'reverse-autopsy'],
    25: ['reverse-autopsy', 'pos-surgeon', 'confusable-duel'],
    26: ['showdown-2choice', 'active-vocab-forge', 'reverse-autopsy'],
    27: ['dialogue-director', 'idiom-match', 'reply-rush'],
    28: ['cloze-sprint', 'showdown-2choice', 'paraphrase-hunter'],
    29: ['active-vocab-forge', 'sentence-unscramble', 'word-sprint'],
    30: ['showdown-2choice', 'paraphrase-hunter', 'dialogue-director']
  });

  function getDayGamePlan(dayNo, env) {
    var E = env || W;
    var cfg = getTierConfig(dayNo, E);
    var d = cfg.dayNo;
    var triplet = DAY_GAME_SCHEDULE[d] || ['active-vocab-forge', 'dialogue-director', 'pos-surgeon'];
    var featured = triplet.map(function (id) { return GAME_BY_ID[id] || GAME_BY_ID['active-vocab-forge']; });
    var primary = featured[0];
    var companions = [featured[1], featured[2]];

    return {
      dayNo: d,
      vocabTier: cfg.tier,
      cefr: cfg.cefr,
      minutes: 25,
      wordSprintMode: cfg.wordSprintMode,
      primary: primary,
      companions: companions,
      featured: featured,
      allGames: GAME_CATALOG.slice(),
      progress: resolveDayProgress(d)
    };
  }

  /* ------------------------------------------------------------------ text helpers for builders */
  function escapeRe(s) {
    return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  function maskTargetWord(sentence, word) {
    var ex = String(sentence || '').trim();
    var tw = String(word || '').trim();
    if (!ex || !tw) return null;
    var re = new RegExp('\\b' + escapeRe(tw) + '\\b', 'i');
    if (re.test(ex)) return ex.replace(re, '___');
    var stem = tw.length >= 5 ? tw.slice(0, tw.length - 1) : tw;
    var re2 = new RegExp('\\b' + escapeRe(stem) + '[a-z]*\\b', 'i');
    if (re2.test(ex)) return ex.replace(re2, '___');
    return null;
  }
  function buildFiveSecClue(stem) {
    var s = String(stem || '');
    var m = s.match(/([A-Za-z0-9’'-]+(?:\s+[A-Za-z0-9’'-]+)?)?\s*_{2,}\s*([A-Za-z0-9’'-]+(?:\s+[A-Za-z0-9’'-]+)?)?/);
    if (!m) return 'ดูบริบททั้งประโยคและตัดช้อยส์ที่ผิดรูปคำหรือความหมายตรงข้าม';
    var bef = (m[1] || 'ต้นประโยค').trim();
    var aft = (m[2] || 'จบประโยค').trim();
    return 'หน้าช่อง: "' + bef + '" · หลังช่อง: "' + aft + '" → เช็กชนิดคำ (POS) และโครงสร้างเชื่อมกัน';
  }
  function extractEvidenceSnippet(passageText, prompt, correctOpt) {
    var text = String(passageText || '').replace(/\s+/g, ' ').trim();
    if (!text) return '';
    var sents = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
    if (sents.length <= 3) return text;
    var kwSrc = (String(prompt || '') + ' ' + String(correctOpt || '')).toLowerCase();
    var stop = { the: 1, and: 1, that: 1, this: 1, with: 1, for: 1, from: 1, what: 1, which: 1, does: 1, most: 1, about: 1, passage: 1, writer: 1, author: 1, best: 1, true: 1, means: 1 };
    var kws = (kwSrc.match(/[a-z]{4,}/g) || []).filter(function (w) { return !stop[w]; });
    var bestIdx = 0;
    var bestScore = -1;
    for (var i = 0; i < sents.length; i++) {
      var low = sents[i].toLowerCase();
      var sc = 0;
      for (var j = 0; j < kws.length; j++) {
        if (low.indexOf(kws[j]) >= 0) sc += 2;
      }
      if (sc > bestScore) { bestScore = sc; bestIdx = i; }
    }
    var from = Math.max(0, bestIdx - 1);
    var to = Math.min(sents.length, from + 3);
    if (to - from < 3 && from > 0) from = Math.max(0, to - 3);
    return sents.slice(from, to).join(' ').trim();
  }
  function splitIntoPhraseChunks(sentence) {
    var words = String(sentence || '').trim().split(/\s+/).filter(Boolean);
    if (words.length < 4 || words.length > 16) return null;
    var targetGroups = words.length <= 6 ? 3 : 4;
    var base = Math.floor(words.length / targetGroups);
    var extra = words.length % targetGroups;
    var chunks = [];
    var idx = 0;
    for (var g = 0; g < targetGroups; g++) {
      var sz = base + (g < extra ? 1 : 0);
      if (sz <= 0) continue;
      chunks.push(words.slice(idx, idx + sz).join(' '));
      idx += sz;
    }
    return chunks.length >= 3 ? chunks : null;
  }
  function getStealthPool(dayNo, env, opts, kind) {
    if (opts && opts.stealthPool) return opts.stealthPool;
    var E = env || W;
    if (E.TGAT1Hub && typeof E.TGAT1Hub.getStealthWeavePool === 'function') {
      try { return E.TGAT1Hub.getStealthWeavePool(dayNo, kind || 'all') || { items: [], words: [] }; } catch (_) {}
    }
    return { items: [], words: [] };
  }
  function situationTag(text) {
    var low = String(text || '').toLowerCase();
    if (/office|manager|meeting|report|client|deadline|project|work|colleague/.test(low)) return 'ที่ทำงาน';
    if (/campus|professor|exam|class|student|library|assignment|college|study/.test(low)) return 'มหาวิทยาลัย';
    if (/order|table|ticket|flight|hotel|refund|store|shop|cashier|delivery/.test(low)) return 'บริการ & เดินทาง';
    return 'บทสนทนาทั่วไป';
  }
  function normalizeVltQuestion(q, gameId, tag, clue, weaveKey, E) {
    if (!q || !Array.isArray(q.options) || q.options.length !== 4) return null;
    var ansIdx = Number(q.answer);
    if (!Number.isInteger(ansIdx) || ansIdx < 0 || ansIdx >= 4) return null;
    var correct = q.options[ansIdx];
    var ctx = String(q.context || '');
    if (q.category === 'short' && E.TGAT1V60Fixes && typeof E.TGAT1V60Fixes.sliceShortConv === 'function') {
      try { ctx = E.TGAT1V60Fixes.sliceShortConv(q) || ctx; } catch (_) {}
    }
    var optsPack = uniqueOpts(correct, q.options, null);
    if (!optsPack) return null;
    return {
      id: gameId + ':' + (q.id || Math.random().toString(36).slice(2, 8)),
      gameId: gameId,
      mode: 'mcq',
      tag: tag,
      context: ctx,
      clue: clue || buildFiveSecClue(q.prompt || ctx),
      prompt: String(q.prompt || '').trim(),
      opts: optsPack.opts,
      ans: optsPack.ans,
      chunks: null,
      targetWord: '',
      category: q.category || 'tc',
      difficulty: Number(q.difficulty) || 2,
      cefr: '',
      why: firstSentence(q.explanation || q.hint || 'ดูบริบทและโครงสร้างประโยคหลักประกอบ', 260),
      _weaveKey: weaveKey || ''
    };
  }

  /* ------------------------------------------------------------------ 4 new mini-game builders */
  function buildDialogueDirector(cfg, count, E, rnd, stealth) {
    var items = [];
    var usedIds = Object.create(null);
    var bank = Array.isArray(E.VLT_BANK) ? E.VLT_BANK : [];
    var idioms = (E.TGAT1_IDIOMS && Array.isArray(E.TGAT1_IDIOMS.entries)) ? E.TGAT1_IDIOMS.entries : [];

    /* Stealth concept misses relevant to speaking */
    (stealth.items || []).forEach(function (si) {
      if (items.length >= 2) return;
      var c = String(si.c || si.wv || '');
      if (!/^(qr|s\.|speak)/.test(c)) return;
      if (!Array.isArray(si.opts) || si.opts.length !== 4) return;
      var packed = uniqueOpts(si.opts[si.ans], si.opts, rnd);
      if (!packed) return;
      items.push({
        id: 'dd:wv:' + (si.id || items.length),
        gameId: 'dialogue-director',
        mode: 'mcq',
        tag: 'บทสนทนาประจำวัน',
        context: si.ctx || '',
        clue: 'จับคำถามหลัก (Who/What/Would/Could) และระดับความสุภาพของคู่สนทนา',
        prompt: si.stem || si.prompt || 'เลือกคำตอบที่เหมาะสมที่สุด',
        opts: packed.opts,
        ans: packed.ans,
        chunks: null,
        targetWord: '',
        category: c || 'qr',
        difficulty: cfg.diffs[0] || 1,
        cefr: cfg.cefr,
        why: firstSentence(si.why || 'เลือกคำตอบที่รับกับโทนและเจตนาของอีกฝ่ายมากที่สุด', 260),
        _weaveKey: si.wv || si.c || ''
      });
    });

    /* VLT Q-R & Short Conv matching tier difficulty */
    var qrPool = bank.filter(function (q) {
      return q && (q.category === 'qr' || q.category === 'short') &&
        Array.isArray(q.options) && q.options.length === 4 &&
        cfg.diffs.indexOf(Number(q.difficulty) || 2) >= 0;
    });
    if (qrPool.length < count) {
      qrPool = bank.filter(function (q) {
        return q && (q.category === 'qr' || q.category === 'short') &&
          Array.isArray(q.options) && q.options.length === 4 &&
          cfg.fallbackDiffs.indexOf(Number(q.difficulty) || 2) >= 0;
      });
    }
    var idiomPool = idioms.filter(function (e) {
      return e && e.idiom && e.th && e.ex && e.ex.q && e.ex.a &&
        cfg.idiomFns.indexOf(e.fn) >= 0;
    });
    if (idiomPool.length < 4) idiomPool = idioms.filter(function (e) { return e && e.idiom && e.th && e.ex && e.ex.q; });

    /* Blend up to 3 tier-matched Situational & Trap items from TGAT1Speaking30D */
    if (E.TGAT1Speaking30D && typeof E.TGAT1Speaking30D.getItemsUpToTier === 'function') {
      var sitPool = shuffle(E.TGAT1Speaking30D.getItemsUpToTier(cfg.tier, 'situational') || [], rnd);
      for (var si = 0; si < sitPool.length && items.length < count && si < 3; si++) {
        var sp = sitPool[si];
        if (!sp || usedIds[sp.id] || !Array.isArray(sp.opts) || sp.opts.length !== 4) continue;
        usedIds[sp.id] = 1;
        var pkS = uniqueOpts(sp.opts[sp.ans], sp.opts, rnd);
        if (!pkS) continue;
        items.push({
          id: 'dd:s30:' + sp.id,
          gameId: 'dialogue-director',
          mode: 'mcq',
          tag: sp.tag || 'สถานการณ์ Speaking',
          context: sp.ctx || '',
          clue: sp.hint || 'ดูบริบท มารยาท และน้ำเสียงของคู่สนทนา',
          prompt: sp.stem,
          opts: pkS.opts,
          ans: pkS.ans,
          chunks: null,
          targetWord: '',
          category: sp.c || 'qr.social',
          difficulty: Number(sp.diff) || cfg.diffs[0] || 1,
          cefr: cfg.cefr,
          why: firstSentence(sp.why || '', 260),
          _weaveKey: ''
        });
      }
    }

    var qrTarget = Math.max(4, Math.ceil((count - items.length) * 0.65));
    var shQr = shuffle(qrPool, rnd);
    for (var i = 0; i < shQr.length && items.length < qrTarget + 2; i++) {
      if (items.length >= count) break;
      var q = shQr[i];
      if (usedIds[q.id]) continue;
      usedIds[q.id] = 1;
      var sit = situationTag((q.context || '') + ' ' + (q.prompt || ''));
      var clue = q.category === 'short'
        ? 'ดูประโยคก่อน–หลังช่องว่างว่าตอบรับ ปฏิเสธ หรือเสนอทางเลือก'
        : 'เช็กคำขึ้นต้นประโยคและระวังคำตอบที่ตรงคำแต่ผิดความหมาย/มารยาท';
      var norm = normalizeVltQuestion(q, 'dialogue-director', sit, clue, '', E);
      if (norm) items.push(norm);
    }

    var shIdm = shuffle(idiomPool, rnd);
    for (var j = 0; j < shIdm.length && items.length < count; j++) {
      var en = shIdm[j];
      var askMeaning = (j % 2 === 1);
      if (askMeaning) {
        var mDistr = idiomPool.filter(function (x) { return x.id !== en.id; }).map(function (x) { return x.th; });
        var pkM = uniqueOpts(en.th, mDistr, rnd);
        if (!pkM) continue;
        items.push({
          id: 'dd:idm:' + en.id,
          gameId: 'dialogue-director',
          mode: 'mcq',
          tag: 'จับโทนสำนวน',
          context: 'A: ' + en.ex.q + '\nB: ' + en.ex.a,
          clue: 'ฟังน้ำเสียงจากประโยคของ A แล้วเดาความหมายที่ B ตั้งใจสื่อจริง',
          prompt: 'สำนวน "' + en.idiom + '" ในบทสนทนานี้หมายความว่าอะไร?',
          opts: pkM.opts,
          ans: pkM.ans,
          chunks: null,
          targetWord: en.idiom,
          category: 's.idiom',
          difficulty: cfg.tier === 'S' ? 1 : (cfg.tier === 'A' ? 2 : 3),
          cefr: cfg.cefr,
          why: en.idiom + ' = ' + en.th + (en.respTh ? ' (' + en.respTh + ')' : ''),
          _weaveKey: ''
        });
      } else {
        var rDistr = idiomPool.filter(function (x) { return x.id !== en.id && x.fn !== en.fn; }).map(function (x) { return x.resp; });
        var pkR = uniqueOpts(en.resp, rDistr, rnd);
        if (!pkR) continue;
        items.push({
          id: 'dd:idr:' + en.id,
          gameId: 'dialogue-director',
          mode: 'mcq',
          tag: 'เลือกคำตอบให้ตรงโทน',
          context: 'A: ' + en.ex.q,
          clue: 'เลือกสำนวนที่เข้ากับเจตนา "' + en.fn + '" มากที่สุด',
          prompt: 'B ควรตอบกลับว่าอย่างไรให้เป็นธรรมชาติที่สุด?',
          opts: pkR.opts,
          ans: pkR.ans,
          chunks: null,
          targetWord: en.idiom,
          category: 's.tone',
          difficulty: cfg.tier === 'S' ? 1 : (cfg.tier === 'A' ? 2 : 3),
          cefr: cfg.cefr,
          why: '"' + en.idiom + '" แปลว่า ' + en.th + ' — ' + (en.respTh || ''),
          _weaveKey: ''
        });
      }
    }
    return items.slice(0, count);
  }

  function buildPosSurgeon(cfg, count, E, rnd, stealth) {
    var items = [];
    var usedIds = Object.create(null);
    var sxItems = (E.TGAT1_STRUCTURE_EXTRA && Array.isArray(E.TGAT1_STRUCTURE_EXTRA.items)) ? E.TGAT1_STRUCTURE_EXTRA.items : [];
    var vocabBoost = (E.TGAT1_EXAM_PACK_V56 && Array.isArray(E.TGAT1_EXAM_PACK_V56.vocabBoost)) ? E.TGAT1_EXAM_PACK_V56.vocabBoost : [];
    var concepts = (cfg.meta && Array.isArray(cfg.meta.concepts)) ? cfg.meta.concepts : [];
    var V = E.TGAT1HubV57;
    var lex = getWordLex(E);

    /* Stealth concept misses woven silently */
    (stealth.items || []).forEach(function (si) {
      if (items.length >= 2) return;
      var c = String(si.c || si.wv || '');
      if (!Array.isArray(si.opts) || si.opts.length !== 4) return;
      var stem = si.stem || si.prompt || '';
      if (!stem) return;
      var pk = uniqueOpts(si.opts[si.ans], si.opts, rnd);
      if (!pk) return;
      items.push({
        id: 'ps:wv:' + (si.id || items.length),
        gameId: 'pos-surgeon',
        mode: 'mcq',
        tag: 'ผ่าช่องว่าง 5 วิ',
        context: si.ctx || '',
        clue: buildFiveSecClue(stem),
        prompt: stem,
        opts: pk.opts,
        ans: pk.ans,
        chunks: null,
        targetWord: '',
        category: c || 'tc.structure',
        difficulty: cfg.diffs[0] || 1,
        cefr: cfg.cefr,
        why: firstSentence(si.why || 'เช็กคำหน้า–หลังช่องว่างและรูปคำให้ตรงหน้าที่ในประโยค', 260),
        _weaveKey: si.wv || si.c || ''
      });
    });

    /* Word-family POS surgery from vocabBoost in Tier B/C or A */
    if (cfg.tier !== 'S' && vocabBoost.length) {
      var famPool = shuffle(vocabBoost.filter(function (v) {
        return v && v.fam && v.fam.n && v.fam.v && v.fam.adj && v.fam.adv;
      }), rnd);
      for (var fi = 0; fi < famPool.length && items.length < 4; fi++) {
        var fObj = famPool[fi];
        var wObj = lex[String(fObj.w).toLowerCase()];
        var famOpts = [fObj.fam.n, fObj.fam.v, fObj.fam.adj, fObj.fam.adv];
        if (wObj && wObj.ex) {
          var masked = maskTargetWord(wObj.ex, fObj.fam.adj);
          var ansW = fObj.fam.adj;
          if (!masked) { masked = maskTargetWord(wObj.ex, fObj.fam.n); ansW = fObj.fam.n; }
          if (!masked) { masked = maskTargetWord(wObj.ex, fObj.fam.v); ansW = fObj.fam.v; }
          if (!masked) { masked = maskTargetWord(wObj.ex, fObj.fam.adv); ansW = fObj.fam.adv; }
          if (masked && new Set(famOpts.map(function (x) { return String(x).toLowerCase(); })).size === 4) {
            var pkF = uniqueOpts(ansW, famOpts, rnd);
            if (pkF) {
              items.push({
                id: 'ps:fam:' + fObj.w,
                gameId: 'pos-surgeon',
                mode: 'mcq',
                tag: 'แยกชนิดคำ (POS)',
                context: '',
                clue: buildFiveSecClue(masked),
                prompt: masked,
                opts: pkF.opts,
                ans: pkF.ans,
                chunks: null,
                targetWord: ansW,
                category: 'tc.word-form',
                difficulty: cfg.tier === 'C' ? 3 : 2,
                cefr: cfg.cefr,
                why: 'ตระกูลคำ ' + fObj.w + ' (' + (fObj.th || '') + '): n=' + fObj.fam.n + ', v=' + fObj.fam.v + ', adj=' + fObj.fam.adj + ', adv=' + fObj.fam.adv,
                _weaveKey: ''
              });
            }
          }
        }
      }
    }

    /* Structure extra items matching day difficulty & concepts */
    var pref = sxItems.filter(function (x) {
      return x && x.s && Array.isArray(x.o) && x.o.length === 4 &&
        String(x.f || '').indexOf('tc.') === 0 &&
        cfg.diffs.indexOf(Number(x.d) || 2) >= 0 &&
        (concepts.length === 0 || concepts.some(function (c) { return String(x.f).indexOf(c) >= 0 || String(c).indexOf(x.f) >= 0; }));
    });
    var mid = sxItems.filter(function (x) {
      return x && x.s && Array.isArray(x.o) && x.o.length === 4 &&
        String(x.f || '').indexOf('tc.') === 0 &&
        cfg.diffs.indexOf(Number(x.d) || 2) >= 0;
    });
    var fall = sxItems.filter(function (x) {
      return x && x.s && Array.isArray(x.o) && x.o.length === 4 &&
        String(x.f || '').indexOf('tc.') === 0 &&
        cfg.fallbackDiffs.indexOf(Number(x.d) || 2) >= 0;
    });
    var ordered = shuffle(pref, rnd).concat(shuffle(mid, rnd), shuffle(fall, rnd));
    for (var si = 0; si < ordered.length && items.length < count; si++) {
      var x = ordered[si];
      if (!x || usedIds[x.i]) continue;
      usedIds[x.i] = 1;
      var pk = uniqueOpts(x.o[x.a], x.o, rnd);
      if (!pk) continue;
      items.push({
        id: 'ps:sx:' + x.i,
        gameId: 'pos-surgeon',
        mode: 'mcq',
        tag: String(x.f || 'tc.structure').replace('tc.', '').toUpperCase(),
        context: '',
        clue: x.h ? (x.h + ' · ' + buildFiveSecClue(x.s)) : buildFiveSecClue(x.s),
        prompt: x.s,
        opts: pk.opts,
        ans: pk.ans,
        chunks: null,
        targetWord: '',
        category: x.f || 'tc.structure',
        difficulty: Number(x.d) || 2,
        cefr: cfg.cefr,
        why: firstSentence(x.w || x.h || 'เช็กโครงสร้างหน้า–หลังช่องว่าง', 260),
        _weaveKey: ''
      });
    }

    /* Safety top-up from chapter allocated words with real sentences */
    if (items.length < count && V && typeof V.getChapterAllocatedWords === 'function') {
      var ws = shuffle(V.getChapterAllocatedWords(cfg.dayNo, E) || [], rnd);
      var allTexts = ws.map(function (w) { return w.w; });
      for (var wi = 0; wi < ws.length && items.length < count; wi++) {
        var lw = lex[String(ws[wi].w).toLowerCase()] || ws[wi];
        var m = lw.ex ? maskTargetWord(lw.ex, lw.w) : null;
        if (!m) continue;
        var pkW = uniqueOpts(lw.w, allTexts.filter(function (t) { return t !== lw.w; }), rnd);
        if (!pkW) continue;
        items.push({
          id: 'ps:wd:' + lw.w,
          gameId: 'pos-surgeon',
          mode: 'mcq',
          tag: 'เติมคำในบริบท',
          context: '',
          clue: buildFiveSecClue(m),
          prompt: m,
          opts: pkW.opts,
          ans: pkW.ans,
          chunks: null,
          targetWord: lw.w,
          category: 'tc.vocab',
          difficulty: cfg.diffs[0] || 1,
          cefr: normalizeCefr(lw.cefr) || cfg.cefr,
          why: lw.w + ' (' + (lw.pos || '') + ') = ' + (lw.th || ''),
          _weaveKey: ''
        });
      }
    }
    return items.slice(0, count);
  }

  function buildParaphraseHunter(cfg, count, E, rnd, stealth) {
    var items = [];
    var usedIds = Object.create(null);
    var V = E.TGAT1HubV57;
    var rdPassages = (E.TGAT1_READING && Array.isArray(E.TGAT1_READING.passages)) ? E.TGAT1_READING.passages : [];
    var bank = Array.isArray(E.VLT_BANK) ? E.VLT_BANK : [];

    /* Stealth reading misses */
    (stealth.items || []).forEach(function (si) {
      if (items.length >= 2) return;
      var c = String(si.c || si.wv || '');
      if (c.indexOf('rc') !== 0 && c.indexOf('r.') !== 0) return;
      if (!Array.isArray(si.opts) || si.opts.length !== 4) return;
      var pk = uniqueOpts(si.opts[si.ans], si.opts, rnd);
      if (!pk) return;
      items.push({
        id: 'ph:wv:' + (si.id || items.length),
        gameId: 'paraphrase-hunter',
        mode: 'mcq',
        tag: 'จับความถอดความ',
        context: si.ctx || '',
        clue: 'หาคีย์เวิร์ดในประโยคหลักฐาน แล้วเลือกช้อยส์ที่เปลี่ยนรูปคำแต่ความหมายตรงที่สุด',
        prompt: si.stem || si.prompt || 'ข้อใดกล่าวตรงกับบทความมากที่สุด?',
        opts: pk.opts,
        ans: pk.ans,
        chunks: null,
        targetWord: '',
        category: c || 'rc.inference',
        difficulty: cfg.diffs[0] || 2,
        cefr: cfg.cefr,
        why: firstSentence(si.why || 'เทียบความหมายช้อยส์กับประโยคหลักฐานทีละส่วน', 260),
        _weaveKey: si.wv || si.c || ''
      });
    });

    /* Prefer day's mapped passages first, then other passages */
    var dayPassages = (V && typeof V.getPassagesForChapter === 'function') ? (V.getPassagesForChapter(cfg.dayNo, E) || []) : [];
    var pQueue = dayPassages.concat(shuffle(rdPassages, rnd));
    var seenP = Object.create(null);

    for (var pi = 0; pi < pQueue.length && items.length < count; pi++) {
      var p = pQueue[pi];
      if (!p || !p.id || seenP[p.id] || !Array.isArray(p.items)) continue;
      seenP[p.id] = 1;
      var pItems = shuffle(p.items, rnd);
      for (var qi = 0; qi < pItems.length && items.length < count; qi++) {
        var it = pItems[qi];
        if (!it || !Array.isArray(it.options) || it.options.length !== 4) continue;
        if (usedIds[it.id]) continue;
        usedIds[it.id] = 1;
        var ansTxt = it.options[it.answer];
        var snip = extractEvidenceSnippet(p.text || '', it.prompt || '', ansTxt);
        var pk = uniqueOpts(ansTxt, it.options, rnd);
        if (!pk) continue;
        items.push({
          id: 'ph:' + (it.id || (p.id + '_' + qi)),
          gameId: 'paraphrase-hunter',
          mode: 'mcq',
          tag: String(p.genre || 'TGAT1 Reading').split('·')[0].trim(),
          context: snip || String(p.text || '').slice(0, 360),
          clue: it.hint || 'ตัดช้อยส์ที่มีคำสุดโต่ง (always, never, only, completely) หรือแต่งเติมเกินหลักฐาน',
          prompt: String(it.prompt || '').trim(),
          opts: pk.opts,
          ans: pk.ans,
          chunks: null,
          targetWord: '',
          category: it.type || 'rc.detail',
          difficulty: Number(it.difficulty) || 2,
          cefr: cfg.cefr,
          why: firstSentence(it.why || 'ช้อยส์ที่ถูกถอดความตรงกับหลักฐานโดยไม่ขยายความเกินจริง', 260),
          _weaveKey: ''
        });
        if (items.length >= count) break;
      }
    }

    /* Fallback / top-up from VLT_BANK rc */
    if (items.length < count) {
      var rcPool = shuffle(bank.filter(function (q) {
        return q && q.category === 'rc' && q.context && Array.isArray(q.options) && q.options.length === 4 &&
          cfg.fallbackDiffs.indexOf(Number(q.difficulty) || 2) >= 0;
      }), rnd);
      for (var ri = 0; ri < rcPool.length && items.length < count; ri++) {
        var rq = rcPool[ri];
        if (usedIds[rq.id]) continue;
        usedIds[rq.id] = 1;
        var ev = extractEvidenceSnippet(rq.context, rq.prompt, rq.options[rq.answer]);
        var qCopy = Object.assign({}, rq, { context: ev || rq.context });
        var norm = normalizeVltQuestion(qCopy, 'paraphrase-hunter', 'Reading Paraphrase', 'เทียบหลักฐาน 2–3 ประโยคที่ตัดมาให้ แล้วเลือกคำถอดความที่ตรงที่สุด', '', E);
        if (norm) items.push(norm);
      }
    }
    return items.slice(0, count);
  }

  function buildActiveVocabForge(cfg, count, E, rnd, stealth) {
    var items = [];
    var usedWords = Object.create(null);
    var V = E.TGAT1HubV57;
    var lex = getWordLex(E);
    var stWords = (E.STUDIO_DATA && Array.isArray(E.STUDIO_DATA.words)) ? E.STUDIO_DATA.words : [];

    function wordAllowed(wObj) {
      if (!wObj || !wObj.w || !wObj.th) return false;
      var c = normalizeCefr(wObj.cefr);
      if (!c) return cfg.tier !== 'S';
      return cfg.cefrs.indexOf(c) >= 0;
    }

    function enrich(raw) {
      if (!raw || !raw.w) return null;
      var key = String(raw.w).toLowerCase();
      var lx = lex[key] || {};
      var cefr = normalizeCefr(raw.cefr || lx.cefr);
      return {
        w: raw.w,
        th: raw.th || lx.th || '',
        pos: raw.pos || lx.pos || 'n',
        cefr: cefr,
        ex: raw.ex || lx.ex || '',
        exTh: raw.exTh || lx.exTh || ''
      };
    }

    /* Distractor pool strictly matching same CEFR tier */
    var distrPool = [];
    var rawAll = Object.keys(lex).map(function (k) { return lex[k]; });
    for (var d = 0; d < rawAll.length; d++) {
      var dw = rawAll[d];
      if (!dw || !dw.w || !dw.th) continue;
      if (wordAllowed(dw)) distrPool.push(dw);
    }
    if (distrPool.length < 20) distrPool = stWords.filter(function (x) { return x && x.w && x.th; });

    function pickDistractors(target) {
      var tPos = String(target.pos || '').toLowerCase();
      var tLen = String(target.w).length;
      var samePos = distrPool.filter(function (x) {
        return x.w.toLowerCase() !== target.w.toLowerCase() &&
          String(x.pos || '').toLowerCase() === tPos &&
          Math.abs(String(x.w).length - tLen) <= 4;
      });
      var base = samePos.length >= 6 ? samePos : distrPool.filter(function (x) {
        return x.w.toLowerCase() !== target.w.toLowerCase();
      });
      return base.map(function (x) { return x.w; });
    }

    function makeMcqFromWord(wObj, weaveKey) {
      if (!wObj || !wObj.ex || !wObj.th) return null;
      var masked = maskTargetWord(wObj.ex, wObj.w);
      if (!masked) return null;
      var pk = uniqueOpts(wObj.w, pickDistractors(wObj), rnd);
      if (!pk) return null;
      return {
        id: 'avf:m:' + wObj.w.toLowerCase(),
        gameId: 'active-vocab-forge',
        mode: 'mcq',
        tag: 'ใช้ศัพท์ในประโยคจริง · ' + (wObj.cefr || cfg.tier),
        context: 'ความหมายที่ต้องการสื่อ: ' + wObj.th + (wObj.pos ? ' (' + wObj.pos + ')' : ''),
        clue: buildFiveSecClue(masked),
        prompt: masked,
        opts: pk.opts,
        ans: pk.ans,
        chunks: null,
        targetWord: wObj.w,
        category: 'tc.vocab',
        difficulty: cfg.tier === 'S' ? 1 : (cfg.tier === 'A' ? 1 : (cfg.tier === 'B' ? 2 : 3)),
        cefr: wObj.cefr || cfg.cefr,
        why: wObj.w + ' = ' + wObj.th + (wObj.exTh ? ' · ' + wObj.exTh : ''),
        _weaveKey: weaveKey || ''
      };
    }

    function makeChunkFromWord(wObj, weaveKey) {
      if (!wObj || !wObj.ex || !wObj.th) return null;
      var chunks = splitIntoPhraseChunks(wObj.ex);
      if (!chunks) return null;
      return {
        id: 'avf:c:' + wObj.w.toLowerCase(),
        gameId: 'active-vocab-forge',
        mode: 'chunks',
        tag: 'ต่อประโยคใช้ศัพท์ · ' + (wObj.cefr || cfg.tier),
        context: 'คำหลัก: ' + wObj.w + ' (' + wObj.th + ')' + (wObj.exTh ? ' · เป้าหมาย: ' + wObj.exTh : ''),
        clue: 'ขึ้นต้นด้วย "' + chunks[0] + '" หรือจับคู่ประธาน–กริยาให้ครบก่อนต่อส่วนขยาย',
        prompt: 'แตะเรียงวลีให้เป็นประโยคภาษาอังกฤษที่สมบูรณ์',
        opts: [],
        ans: 0,
        chunks: chunks,
        targetWord: wObj.w,
        category: 'tc.vocab',
        difficulty: cfg.tier === 'S' ? 1 : (cfg.tier === 'A' ? 1 : (cfg.tier === 'B' ? 2 : 3)),
        cefr: wObj.cefr || cfg.cefr,
        why: 'ประโยคที่ถูกต้อง: ' + chunks.join(' ') + (wObj.exTh ? ' (' + wObj.exTh + ')' : ''),
        _weaveKey: weaveKey || ''
      };
    }

    /* 1) Stealth-woven missed words (silently up to 2 rounds, no review badge) */
    (stealth.words || []).forEach(function (sw) {
      if (items.length >= 2) return;
      var enriched = enrich(sw);
      if (!enriched) return;
      var k = String(enriched.w).toLowerCase();
      if (usedWords[k]) return;
      var built = makeMcqFromWord(enriched, 'w:' + k);
      if (built) {
        usedWords[k] = 1;
        items.push(built);
      }
    });

    /* 1.2) Silently weave up to 2 due SRS words from Hub memory (strictly CEFR-gated) */
    try {
      var hSt = (E.TGAT1Hub && typeof E.TGAT1Hub.state === 'function') ? E.TGAT1Hub.state() : null;
      var wMem = (hSt && hSt.words && typeof hSt.words === 'object') ? hSt.words : null;
      if (wMem && items.length < Math.max(4, count - 4)) {
        var nowMs = Date.now();
        var dueKeys = Object.keys(wMem).filter(function (wk) {
          var r = wMem[wk];
          return r && r.due && Number(r.due) <= nowMs && !usedWords[String(wk).toLowerCase()];
        }).sort(function (a, b) { return Number(wMem[a].due) - Number(wMem[b].due); });
        var srsAdded = 0;
        for (var si = 0; si < dueKeys.length && srsAdded < 2 && items.length < count - 3; si++) {
          var rawW = enrich({ w: dueKeys[si] });
          if (!rawW || !wordAllowed(rawW)) continue;
          var srsCard = makeMcqFromWord(rawW, '');
          if (srsCard) {
            usedWords[String(rawW.w).toLowerCase()] = 1;
            items.push(srsCard);
            srsAdded++;
          }
        }
      }
    } catch (_) {}

    /* 1.5) Blend up to 2 tier-matched Active Collocations from TGAT1Speaking30D */
    if (E.TGAT1Speaking30D && typeof E.TGAT1Speaking30D.getItemsUpToTier === 'function') {
      var colPool = shuffle(E.TGAT1Speaking30D.getItemsUpToTier(cfg.tier, 'colloc') || [], rnd);
      for (var ci = 0; ci < colPool.length && ci < 2 && items.length < count - 3; ci++) {
        var cp = colPool[ci];
        if (!cp || !Array.isArray(cp.opts) || cp.opts.length !== 4) continue;
        var pkC = uniqueOpts(cp.opts[cp.ans], cp.opts, rnd);
        if (!pkC) continue;
        var colCefr = cp.tier === 'S' ? 'A1' : (cp.tier === 'A' ? 'A2' : (cp.tier === 'B' ? 'B1' : 'B2'));
        items.push({
          id: 'avf:c30:' + cp.id,
          gameId: 'active-vocab-forge',
          mode: 'mcq',
          tag: cp.tag || 'Active Collocation',
          context: cp.ctx || '',
          clue: cp.hint || buildFiveSecClue(cp.stem),
          prompt: cp.stem,
          opts: pkC.opts,
          ans: pkC.ans,
          chunks: null,
          targetWord: cp.targetWord || '',
          category: 'tc.vocab',
          difficulty: Number(cp.diff) || 1,
          cefr: colCefr,
          why: firstSentence(cp.why || '', 260),
          _weaveKey: ''
        });
      }
    }

    /* 1.8) Blend today's Grade-S curated items (Polysemy, Confusable Pairs, Syn/Ant) strictly matching tier! */
    var dayGradeS = (V && typeof V.getChapterCuratedGradeS === 'function')
      ? (V.getChapterCuratedGradeS(cfg.dayNo, E) || [])
      : [];
    function tierAllowsCefrStr(cefrStr) {
      var c = normalizeCefr(cefrStr);
      if (!c) return cfg.tier !== 'S';
      return cfg.cefrs.indexOf(c) >= 0;
    }
    var gsShuf = shuffle(dayGradeS, rnd);
    var gsAdded = 0;
    for (var gi = 0; gi < gsShuf.length && gsAdded < 3 && items.length < count - 3; gi++) {
      var gs = gsShuf[gi];
      if (!gs || !gs.w) continue;
      if (gs.gradeKind === 'confused' && gs.a && gs.b && cfg.tier !== 'S') {
        var pkCf = uniqueOpts(gs.a, [gs.b].concat(distrPool.map(function (x) { return x.w; })), rnd);
        if (!pkCf) continue;
        var aLex = lex[String(gs.a).toLowerCase()] || {};
        var maskedCf = aLex.ex ? maskTargetWord(aLex.ex, gs.a) : null;
        if (!maskedCf) continue;
        items.push({
          id: 'avf:cf:' + gs.a.toLowerCase(),
          gameId: 'active-vocab-forge',
          mode: 'mcq',
          tag: 'คู่คำสับสน · ' + gs.a + ' vs ' + gs.b,
          context: 'ระวังคำคู่ปรับที่หน้าตาหรือเสียงคล้ายกัน!',
          clue: 'เช็กความหมายและหน้าที่ในประโยคระหว่าง ' + gs.a + ' กับ ' + gs.b,
          prompt: maskedCf,
          opts: pkCf.opts,
          ans: pkCf.ans,
          chunks: null,
          targetWord: gs.a,
          category: 'tc.vocab',
          difficulty: cfg.tier === 'C' ? 3 : 2,
          cefr: cfg.tier === 'A' ? 'A2' : (cfg.tier === 'B' ? 'B1' : 'B2'),
          why: gs.note || (gs.a + ' vs ' + gs.b),
          _weaveKey: ''
        });
        usedWords[String(gs.a).toLowerCase()] = 1;
        gsAdded++;
        continue;
      }
      if (gs.gradeKind === 'vocabBoost' && Array.isArray(gs.syn) && gs.syn.length && cfg.tier !== 'S' && cfg.tier !== 'A') {
        var synAns = gs.syn[0];
        var synDist = (Array.isArray(gs.ant) ? gs.ant : []).concat(distrPool.map(function (x) { return x.w; }));
        var pkSy = uniqueOpts(synAns, synDist, rnd);
        if (!pkSy) continue;
        items.push({
          id: 'avf:syn:' + gs.w.toLowerCase(),
          gameId: 'active-vocab-forge',
          mode: 'mcq',
          tag: 'Synonym ออกสอบ · ' + (cfg.cefr || cfg.tier),
          context: 'คำหลัก: ' + gs.w + ' (' + (gs.th || '') + ')',
          clue: 'หาคำที่ความหมายใกล้เคียงกันและขั้วความหมายเดียวกัน',
          prompt: 'คำใดมีความหมายใกล้เคียงกับ “' + gs.w + '” มากที่สุด?',
          opts: pkSy.opts,
          ans: pkSy.ans,
          chunks: null,
          targetWord: gs.w,
          category: 'tc.vocab',
          difficulty: cfg.tier === 'C' ? 3 : 2,
          cefr: cfg.tier === 'C' ? 'B2' : 'B1',
          why: gs.w + ' (' + (gs.th || '') + ') ≈ ' + gs.syn.join(', ') + (gs.ant && gs.ant.length ? ' · ตรงข้าม: ' + gs.ant.join(', ') : ''),
          _weaveKey: ''
        });
        usedWords[String(gs.w).toLowerCase()] = 1;
        gsAdded++;
        continue;
      }
      if (gs.gradeKind === 'bridge' && gs.group === 'polysemy' && Array.isArray(gs.senses) && gs.senses.length >= 2 && tierAllowsCefrStr(gs.cefr)) {
        var sLast = gs.senses[gs.senses.length - 1];
        if (!sLast || !sLast.example || !sLast.meaning) continue;
        var polyKey = String(gs.w).toLowerCase();
        if (usedWords[polyKey]) continue;
        var mDistr = gsShuf.filter(function (x) { return x && x.w !== gs.w && x.th; }).map(function (x) { return String(x.th).split(';')[0].trim(); });
        var altDist = distrPool.map(function (x) { return String(x.th || '').split(';')[0].trim(); });
        var pkPm = uniqueOpts(sLast.meaning, mDistr.concat(altDist), rnd);
        if (!pkPm) continue;
        items.push({
          id: 'avf:pm:' + polyKey,
          gameId: 'active-vocab-forge',
          mode: 'mcq',
          tag: 'คำหลายความหมาย · ' + (normalizeCefr(gs.cefr) || cfg.tier),
          context: sLast.example,
          clue: 'อย่าแปลความหมายแรกที่นึกออก — เช็กว่าในประโยคนี้ทำหน้าที่เป็น ' + (sLast.pos || 'คำสำคัญ'),
          prompt: 'คำว่า “' + gs.w + '” ในประโยคนี้หมายความว่าอย่างไร?',
          opts: pkPm.opts,
          ans: pkPm.ans,
          chunks: null,
          targetWord: gs.w,
          category: 'tc.vocab',
          difficulty: cfg.tier === 'S' ? 1 : (cfg.tier === 'C' ? 3 : 2),
          cefr: normalizeCefr(gs.cefr) || (cfg.tier === 'S' ? 'A2' : 'B1'),
          why: gs.clarity || (gs.w + ' = ' + sLast.meaning),
          _weaveKey: ''
        });
        usedWords[polyKey] = 1;
        gsAdded++;
      }
    }

    /* 2) Candidate words from Day's allocated CEFR slice + meta.words strictly gated by tier */
    var metaWords = (cfg.meta && Array.isArray(cfg.meta.words)) ? cfg.meta.words.map(function (w) { return enrich(lex[String(w).toLowerCase()] || { w: w }); }).filter(wordAllowed) : [];
    var allocWords = (V && typeof V.getChapterAllocatedWords === 'function')
      ? (V.getChapterAllocatedWords(cfg.dayNo, E) || []).map(enrich).filter(wordAllowed)
      : [];
    var fallbackTier = distrPool.map(enrich).filter(wordAllowed);

    var candidates = shuffle(metaWords, rnd).concat(shuffle(allocWords, rnd), shuffle(fallbackTier, rnd));
    var mcqGoal = Math.max(4, count - 3);
    var chunkGoal = count - mcqGoal;
    var mcqCount = items.length;
    var chunkCount = 0;

    for (var i = 0; i < candidates.length && items.length < count; i++) {
      var cw = candidates[i];
      if (!cw || !cw.w) continue;
      var key = String(cw.w).toLowerCase();
      if (usedWords[key]) continue;
      if (chunkCount < chunkGoal && (mcqCount >= mcqGoal || (i % 3 === 2))) {
        var chItem = makeChunkFromWord(cw, '');
        if (chItem) { usedWords[key] = 1; items.push(chItem); chunkCount++; continue; }
      }
      if (mcqCount < mcqGoal) {
        var mItem = makeMcqFromWord(cw, '');
        if (mItem) { usedWords[key] = 1; items.push(mItem); mcqCount++; }
      }
    }

    /* Final top-up so chunks or mcq always fill up cleanly */
    if (items.length < count) {
      for (var j = 0; j < candidates.length && items.length < count; j++) {
        var fw = candidates[j];
        if (!fw || !fw.w || usedWords[String(fw.w).toLowerCase()]) continue;
        var extra = (chunkCount < 1) ? makeChunkFromWord(fw, '') : makeMcqFromWord(fw, '');
        if (extra) {
          usedWords[String(fw.w).toLowerCase()] = 1;
          items.push(extra);
          if (extra.mode === 'chunks') chunkCount++;
        }
      }
    }
    return items.slice(0, count);
  }

  function buildMiniGameItems(gameId, dayNo, count, env, opts) {
    var E = env || W;
    var cfg = getTierConfig(dayNo, E);
    var lim = Math.max(4, Math.min(15, Number(count) || (gameId === 'paraphrase-hunter' ? 10 : 12)));
    var seed = (opts && opts.seed != null) ? Number(opts.seed) : hashSeed('mg30:' + gameId + ':' + cfg.dayNo + ':' + Date.now());
    var rnd = rngFrom(seed);
    var kind = gameId === 'active-vocab-forge' ? 'words' : 'items';
    var stealth = getStealthPool(cfg.dayNo, E, opts, kind);

    if (gameId === 'dialogue-director') return buildDialogueDirector(cfg, lim, E, rnd, stealth);
    if (gameId === 'pos-surgeon') return buildPosSurgeon(cfg, lim, E, rnd, stealth);
    if (gameId === 'paraphrase-hunter') return buildParaphraseHunter(cfg, lim, E, rnd, stealth);
    if (gameId === 'active-vocab-forge') return buildActiveVocabForge(cfg, lim, E, rnd, stealth);
    return [];
  }

  /* ------------------------------------------------------------------ interactive runner */
  function callAttr(fn, args) {
    return 'data-act="call" data-fn="TGAT1HubMiniGames.' + fn + '"' +
      (args !== undefined ? ' data-args="' + esc(JSON.stringify(args)) + '"' : '');
  }

  function syncOutcome(item, ok, pickedText) {
    var correctText = item.mode === 'chunks' ? (item.chunks || []).join(' ') : (item.opts[item.ans] || '');
    try {
      if (W.TGAT1Hub && typeof W.TGAT1Hub.syncExternalResult === 'function') {
        W.TGAT1Hub.syncExternalResult({
          word: item.targetWord || '',
          ok: ok,
          category: item.category || 'tc.vocab',
          selected: String(pickedText || ''),
          answer: String(correctText || ''),
          why: String(item.why || ''),
          source: 'minigame:' + (RUN ? RUN.gameId : '30d')
        });
      }
      if (!ok && W.TGAT1Hub && typeof W.TGAT1Hub.recordStealthMiss === 'function') {
        if (item.category && item.category !== 'vocab') {
          W.TGAT1Hub.recordStealthMiss(item.category, false, item.targetWord || '');
        }
        if (item.targetWord) {
          W.TGAT1Hub.recordStealthMiss(item.targetWord, true);
        }
      }
      if (ok && item._weaveKey && W.TGAT1Hub && typeof W.TGAT1Hub.settleStealthHit === 'function') {
        W.TGAT1Hub.settleStealthHit(item._weaveKey, item._weaveKey.indexOf('w:') === 0);
      }
    } catch (_) {}
  }

  function initChunkState(item) {
    if (!RUN) return;
    if (item && item.mode === 'chunks' && Array.isArray(item.chunks)) {
      RUN.chunkPicked = [];
      RUN.chunkPool = shuffle(item.chunks.map(function (text, idx) { return { id: idx, text: text }; }));
    } else {
      RUN.chunkPicked = [];
      RUN.chunkPool = [];
    }
  }

  function startGame(gameId, opts) {
    var g = GAME_BY_ID[gameId];
    if (!g || !g.isNew) return launchForDay((opts && opts.dayNo) || 1, gameId);
    var cfg = getTierConfig((opts && opts.dayNo) || 1, W);
    var go = function () {
      var lim = gameId === 'paraphrase-hunter' ? 10 : 12;
      var items = buildMiniGameItems(gameId, cfg.dayNo, lim, W, opts);
      if (!items.length) {
        if (W.VLT_toast) W.VLT_toast('กำลังเตรียมโจทย์ ลองกดอีกครั้ง');
        return;
      }
      RUN = {
        gameId: gameId,
        dayNo: cfg.dayNo,
        fromHub: Boolean(opts && opts.fromHub),
        title: g.short,
        items: items,
        i: 0,
        score: 0,
        combo: 0,
        bestCombo: 0,
        correct: 0,
        answers: [],
        elimMode: false,
        elim: [],
        showXRay: false,
        toolsOpen: false,
        chunkPicked: [],
        chunkPool: [],
        t0: (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(),
        zen: isZen()
      };
      initChunkState(items[0]);
      renderRun();
    };
    if ((!Array.isArray(W.VLT_BANK) || !W.VLT_BANK.length) && typeof W.VLT_ensureBank === 'function') {
      var el = appEl();
      if (el) el.innerHTML = '<div class="st-card lh-card" role="status">กำลังโหลดคลังข้อสอบและศัพท์ประจำวัน…</div>';
      W.VLT_ensureBank().then(go).catch(go);
      return;
    }
    go();
  }

  function renderRun() {
    var a = appEl();
    if (!a || !RUN) return;
    var item = RUN.items[RUN.i];
    if (!item) return finishRun();
    var an = RUN.answers[RUN.i] || null;
    var segs = RUN.items.map(function (_, idx) {
      var ans = RUN.answers[idx];
      return '<i class="' + (ans == null ? (idx === RUN.i ? 'is-now' : '') : (ans.ok ? 'is-ok' : 'is-bad')) + '"></i>';
    }).join('');
    var hot = RUN.combo >= 5 ? ' is-hot' : (RUN.combo >= 3 ? ' is-warm' : '');
    var quitLabel = RUN.fromHub ? ('← วันที่ ' + RUN.dayNo) : '← ออก';
    var header = '<div class="rr-top">' +
      '<button type="button" class="rr-quit" ' + callAttr('quit') + '>' + esc(quitLabel) + '</button>' +
      '<div class="rr-meta">' +
        '<span class="rr-n">ข้อ ' + (RUN.i + 1) + '/' + RUN.items.length + (RUN.zen ? ' · 🌿 Zen' : '') + '</span>' +
        '<span class="rr-combo' + hot + '" aria-live="polite">' + (RUN.combo >= 2 ? ('คอมโบ ×' + RUN.combo) : 'ตอบถูกติดกันเก็บคอมโบ') + '</span>' +
        '<span class="rr-score"><b>' + RUN.score + '</b> คะแนน</span>' +
      '</div></div><div class="rr-segs" aria-hidden="true">' + segs + '</div>';

    var bodyHtml = '';
    if (item.mode === 'chunks') {
      var pickedHtml = RUN.chunkPicked.length
        ? RUN.chunkPicked.map(function (c, idx) {
            return '<button type="button" class="v65-tile is-picked" ' + (an ? 'disabled' : callAttr('unpickChunk', [idx])) + '>' + esc(c.text) + '</button>';
          }).join(' ')
        : '<span class="lh-mini">แตะวลีด้านล่างเพื่อต่อเป็นประโยคที่ถูกต้อง</span>';
      var poolHtml = RUN.chunkPool.map(function (c, idx) {
        return '<button type="button" class="v65-tile" ' + (an ? 'disabled' : callAttr('pickChunk', [idx])) + '>' + esc(c.text) + '</button>';
      }).join('');
      var ctrlHtml = an ? '' : '<div class="lh-actions u-mt-10">' +
        '<button type="button" class="st-btn small" ' + callAttr('checkChunks') + (RUN.chunkPool.length ? ' disabled' : '') + '>ตรวจประโยค</button>' +
        '<button type="button" class="st-btn ghost small" ' + callAttr('resetChunks') + '>เรียงใหม่</button>' +
      '</div>';
      var fbChunk = an ? '<div class="rr-fb ' + (an.ok ? 'is-ok' : 'is-bad') + ' u-mt-10" role="status"><b>' + (an.ok ? ('ถูกเป๊ะ · +' + an.gain) : 'ยังไม่ตรง · ลองดูลำดับวลีที่ถูก') + '</b><p>' + esc(item.why) + '</p></div>' : '';
      bodyHtml = '<div class="v65-exp-box">' + pickedHtml + '</div>' +
        '<div class="v65-row u-mt-10">' + poolHtml + '</div>' + ctrlHtml + fbChunk;
    } else {
      var optsHtml = item.opts.map(function (o, idx) {
        var cls = 'opt rr-opt';
        var isElim = !an && RUN.elim.indexOf(idx) >= 0;
        if (isElim) cls += ' lh-opt-elim';
        if (an) {
          if (idx === item.ans) cls += ' is-correct';
          else if (idx === an.pick) cls += ' is-wrong';
          else cls += ' is-dim';
        }
        return '<button type="button" class="' + cls + '" ' + (an ? 'disabled' : callAttr('pick', [idx])) + '>' +
          '<span class="rr-l">' + 'ABCD'[idx] + '</span>' +
          '<span class="rr-t" lang="en">' + esc(o) + '</span></button>';
      }).join('');

      var xrayHtml = (RUN.showXRay && !an)
        ? '<div class="ws-hint u-mt-8">🔍 ' + esc(item.clue) + '</div>'
        : '';
      var toolsHtml = !an
        ? '<details class="hc-tools lh-tools-fold u-mt-10"' + (RUN.toolsOpen ? ' open' : '') + '>' +
            '<summary>ตัวช่วยทำข้อสอบ (ตัดช้อยส์ · คำใบ้ X-Ray)</summary>' +
            '<div class="hc-tools-body"><div class="st-inline">' +
              '<button type="button" class="st-btn ' + (RUN.elimMode ? 'secondary' : 'ghost') + ' small" ' + callAttr('toggleElimMode') + '>' + (RUN.elimMode ? '✓ ปิดโหมดตัดช้อยส์' : '✕ ตัดช้อยส์') + '</button>' +
              '<button type="button" class="st-btn ' + (RUN.showXRay ? 'secondary' : 'ghost') + ' small" ' + callAttr('toggleXRay') + '>' + (RUN.showXRay ? '✓ ซ่อน X-Ray' : '🔍 X-Ray หน้า–หลังช่อง') + '</button>' +
            '</div></div></details>'
        : '';
      var fbMcq = an
        ? '<div class="rr-fb ' + (an.ok ? 'is-ok' : 'is-bad') + '" role="status">' +
            '<b>' + (an.ok ? (an.speedBonus ? ('ถูก + ไวมาก! +' + an.gain) : ('ถูก +' + an.gain)) : ('ยังไม่ใช่ · คำตอบคือ ' + 'ABCD'[item.ans])) + '</b>' +
            '<p>' + esc(item.why) + '</p></div>'
        : '';
      bodyHtml = xrayHtml + '<div class="rr-body"><div class="rr-opts">' + optsHtml + '</div>' + fbMcq + '</div>' + toolsHtml;
    }

    var ctxHtml = item.context ? '<p class="rr-ctx">' + esc(item.context) + '</p>' : '';
    var nextDock = an
      ? '<div class="lh-next-dock"><button type="button" class="st-btn" ' + callAttr('next') + '>' +
          (RUN.i < RUN.items.length - 1 ? 'ข้อถัดไป →' : 'ดูสรุปผล →') + '</button></div>'
      : '';

    a.innerHTML = '<section class="rr" data-mg30="' + esc(RUN.gameId) + '" aria-label="' + esc(RUN.title) + '">' +
      header +
      '<article class="rr-card' + (an ? ' has-fb' : '') + '">' +
        '<p class="rr-k">' + esc(RUN.title) + ' · ' + esc(item.tag || '') + '</p>' +
        ctxHtml +
        '<h1 class="rr-q">' + esc(item.prompt) + '</h1>' +
        bodyHtml +
      '</article></section>' + nextDock;
  }

  function nowMs() {
    return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  }

  function toggleElimMode() {
    if (!RUN || RUN.answers[RUN.i]) return;
    RUN.elimMode = !RUN.elimMode;
    RUN.toolsOpen = true;
    renderRun();
  }
  function toggleXRay() {
    if (!RUN || RUN.answers[RUN.i]) return;
    RUN.showXRay = !RUN.showXRay;
    RUN.toolsOpen = true;
    renderRun();
  }
  function pick(idx) {
    if (!RUN || RUN.answers[RUN.i]) return;
    var item = RUN.items[RUN.i];
    if (!item || item.mode === 'chunks') return;
    var i = Number(idx);
    if (RUN.elimMode) {
      var pos = RUN.elim.indexOf(i);
      if (pos >= 0) RUN.elim.splice(pos, 1);
      else RUN.elim.push(i);
      RUN.toolsOpen = true;
      renderRun();
      return;
    }
    var dt = (nowMs() - RUN.t0) / 1000;
    var ok = i === item.ans;
    var speedBonus = ok && !RUN.zen && dt <= 5;
    var gain = 0;
    if (ok) {
      gain = 100 + (speedBonus ? 25 : 0) + Math.min(30, RUN.combo * 5);
      RUN.combo++;
      RUN.correct++;
      RUN.bestCombo = Math.max(RUN.bestCombo, RUN.combo);
    } else if (!RUN.zen) {
      RUN.combo = 0;
    }
    RUN.score += gain;
    RUN.answers[RUN.i] = { pick: i, ok: ok, gain: gain, speedBonus: speedBonus };
    syncOutcome(item, ok, item.opts[i] || '');
    renderRun();
  }
  function pickChunk(poolIdx) {
    if (!RUN || RUN.answers[RUN.i]) return;
    var idx = Number(poolIdx);
    if (idx < 0 || idx >= RUN.chunkPool.length) return;
    RUN.chunkPicked.push(RUN.chunkPool.splice(idx, 1)[0]);
    renderRun();
  }
  function unpickChunk(pickIdx) {
    if (!RUN || RUN.answers[RUN.i]) return;
    var idx = Number(pickIdx);
    if (idx < 0 || idx >= RUN.chunkPicked.length) return;
    RUN.chunkPool.push(RUN.chunkPicked.splice(idx, 1)[0]);
    renderRun();
  }
  function resetChunks() {
    if (!RUN || RUN.answers[RUN.i]) return;
    initChunkState(RUN.items[RUN.i]);
    renderRun();
  }
  function checkChunks() {
    if (!RUN || RUN.answers[RUN.i]) return;
    var item = RUN.items[RUN.i];
    if (!item || item.mode !== 'chunks' || RUN.chunkPool.length > 0) return;
    var built = RUN.chunkPicked.map(function (c) { return c.text; }).join(' ');
    var target = (item.chunks || []).join(' ');
    var ok = built === target;
    var gain = ok ? (120 + Math.min(30, RUN.combo * 5)) : 0;
    if (ok) {
      RUN.combo++;
      RUN.correct++;
      RUN.bestCombo = Math.max(RUN.bestCombo, RUN.combo);
    } else if (!RUN.zen) {
      RUN.combo = 0;
    }
    RUN.score += gain;
    RUN.answers[RUN.i] = { pick: -1, built: built, ok: ok, gain: gain };
    syncOutcome(item, ok, built);
    renderRun();
  }
  function next() {
    if (!RUN || !RUN.answers[RUN.i]) return;
    if (RUN.i < RUN.items.length - 1) {
      RUN.i++;
      RUN.elimMode = false;
      RUN.elim = [];
      RUN.showXRay = false;
      RUN.toolsOpen = false;
      RUN.t0 = nowMs();
      initChunkState(RUN.items[RUN.i]);
      renderRun();
    } else {
      finishRun();
    }
  }
  function quit() {
    var r = RUN;
    RUN = null;
    if (r && r.fromHub && W.TGAT1Hub && typeof W.TGAT1Hub.openSpiral === 'function') {
      W.TGAT1Hub.openSpiral(r.dayNo);
    } else if (typeof W.studioNav === 'function') {
      W.studioNav('game');
    }
  }
  function finishRun() {
    var r = RUN;
    RUN = null;
    var a = appEl();
    if (!r || !a) return;
    var total = r.items.length || 1;
    var pct = Math.round((r.correct / total) * 100);
    var prog = recordDayGameComplete(r.dayNo, r.gameId, r.score, pct);
    if (prog && prog.completed && W.TGAT1HubAutopilot) {
      W.TGAT1HubAutopilot.markStageDone(r.dayNo, 'game', pct);
    }
    try {
      if (W.TGAT1V65Labs) {
        if (typeof W.TGAT1V65Labs.recordGameRun === 'function') W.TGAT1V65Labs.recordGameRun(r.gameId, r.score);
        if (typeof W.TGAT1V65Labs.bumpDaily3 === 'function') W.TGAT1V65Labs.bumpDaily3('game');
      }
    } catch (_) {}

    var plan = getDayGamePlan(r.dayNo, W);
    var nextGame = plan.featured.find(function (g) { return !prog.games[g.id]; }) || plan.featured.find(function (g) { return g.id !== r.gameId; }) || plan.primary;
    var needNextGame = !prog.completed;
    var nextIdx = Math.min(prog.targetGames, (prog.playsToday || 0) + 1);
    var apNextBtn = (r.fromHub && W.TGAT1HubAutopilot)
      ? '<button type="button" class="st-btn' + (needNextGame ? ' secondary' : '') + '" data-act="call" data-fn="TGAT1HubAutopilot.startNext" data-args="[' + r.dayNo + ']">' + (needNextGame ? ('ข้ามไปขั้นถัดไปของวันที่ ' + r.dayNo) : ('🚀 ไปขั้นที่ 4: ลงสนามจริงวันที่ ' + r.dayNo + ' →')) + '</button>'
      : '';
    var nextGameBtn = '<button type="button" class="st-btn' + ((!needNextGame && apNextBtn) ? ' secondary' : '') + '" ' + callAttr('launchForDay', [r.dayNo, nextGame.id]) + '>' + (needNextGame ? ('🎮 เล่นเกมที่ ' + nextIdx + '/' + prog.targetGames + ' ของวันนี้: ' + esc(nextGame.short) + ' →') : ('เล่นต่อ: ' + esc(nextGame.short) + ' →')) + '</button>';
    var misses = [];
    for (var i = 0; i < r.items.length; i++) {
      if (r.answers[i] && !r.answers[i].ok) misses.push({ item: r.items[i], ans: r.answers[i] });
    }
    var missHtml = misses.length
      ? '<h2 class="rr-h">ข้อที่พลาด (' + misses.length + ')</h2><ol class="rr-miss">' + misses.map(function (m) {
          var rightTxt = m.item.mode === 'chunks' ? (m.item.chunks || []).join(' ') : (m.item.opts[m.item.ans] || '');
          return '<li><p class="rr-mq">' + esc(m.item.prompt) + '</p>' +
            '<p><span class="rr-tag is-ok">ที่ถูก</span> <span lang="en">' + esc(rightTxt) + '</span></p>' +
            '<p class="rr-why">' + esc(m.item.why) + '</p></li>';
        }).join('') + '</ol>'
      : '<p class="rr-allok">ถูกครบทุกข้อ! สกิลวันที่ ' + r.dayNo + ' แน่นมาก</p>';

    a.innerHTML = '<section class="rr rr-end" data-mg30-done="' + esc(r.gameId) + '">' +
      '<article class="rr-card rr-result">' +
        '<p class="rr-k">' + esc(r.title) + ' · วันที่ ' + r.dayNo + '/30</p>' +
        '<p class="rr-big"><b>' + r.score + '</b> คะแนน</p>' +
        '<div class="rr-stats">' +
          '<p><b>' + r.correct + '/' + total + '</b><span>ตอบถูก (' + pct + '%)</span></p>' +
          '<p><b>×' + r.bestCombo + '</b><span>คอมโบสูงสุด</span></p>' +
          '<p><b>' + prog.playsToday + '/' + prog.targetGames + '</b><span>' + (prog.completed ? 'ครบช่วงเกมวันนี้แล้ว' : 'รอบเกมวันที่ ' + r.dayNo) + '</span></p>' +
        '</div>' +
        '<div class="rr-actions">' +
          (needNextGame ? (nextGameBtn + apNextBtn) : (apNextBtn + nextGameBtn)) +
          '<button type="button" class="st-btn secondary" ' + callAttr('startGame', [r.gameId, { dayNo: r.dayNo, fromHub: r.fromHub }]) + '>เล่นอีกรอบ</button>' +
          '<button type="button" class="st-btn ghost" ' + (r.fromHub ? ('data-act="hub" data-fn="openSpiral" data-args="[' + r.dayNo + ']"') : 'data-act="nav" data-arg="game"') + '>' + (r.fromHub ? ('← กลับวันที่ ' + r.dayNo) : 'กลับ Game Center') + '</button>' +
        '</div>' +
      '</article>' +
      '<section class="rr-card rr-review">' + missHtml + '</section></section>';
    if (pct >= 80 && !calm() && W.TGAT1FX && D && D.documentElement.getAttribute('data-cz-confetti') !== 'off') {
      try { W.TGAT1FX.confetti(); } catch (_) {}
    }
    scrollTop();
  }

  /* ------------------------------------------------------------------ launcher for all 18 games */
  function launchForDay(dayNo, gameId) {
    var d = clampDay(dayNo);
    var cfg = getTierConfig(d, W);
    var g = GAME_BY_ID[gameId];
    if (!g) return false;
    if (g.isNew) {
      startGame(gameId, { dayNo: d, fromHub: true });
      return true;
    }

    recordExternalLaunch(d, gameId);
    var arm = function () {
      if (W.TGAT1Hub && typeof W.TGAT1Hub.armReturnBanner === 'function') W.TGAT1Hub.armReturnBanner(d);
    };
    var setTier = function () {
      if (typeof W.studioGameLevel === 'function') {
        try { W.studioGameLevel(cfg.tier); } catch (_) {}
      }
    };
    if (gameId === 'idiom-match' && W.TGAT1V65Labs && W.TGAT1V65Labs.startIdiomMatch) {
      W.TGAT1V65Labs.startIdiomMatch(); return true;
    }
    if (gameId === 'connector-dash' && W.TGAT1V65Labs && W.TGAT1V65Labs.startConnectorDash) {
      W.TGAT1V65Labs.startConnectorDash(); return true;
    }
    if (gameId === 'sentence-unscramble' && W.TGAT1V65Labs && W.TGAT1V65Labs.startSentenceUnscramble) {
      W.TGAT1V65Labs.startSentenceUnscramble(); return true;
    }
    if (gameId === 'cloze-sprint' && W.TGAT1ClozeSprint && W.TGAT1ClozeSprint.start) {
      arm(); W.TGAT1ClozeSprint.start(12); return true;
    }
    if (gameId === 'showdown-2choice' && W.TGAT1HubV57UI && W.TGAT1HubV57UI.startShowdownArena) {
      arm(); W.TGAT1HubV57UI.startShowdownArena(10); return true;
    }
    if (gameId === 'reverse-autopsy' && W.TGAT1HubV57UI && W.TGAT1HubV57UI.startReverseEngArena) {
      arm(); W.TGAT1HubV57UI.startReverseEngArena(8); return true;
    }
    if (gameId === 'reply-rush' && W.TGAT1ReplyRush && W.TGAT1ReplyRush.start) {
      arm(); W.TGAT1ReplyRush.start(); return true;
    }
    if (gameId === 'cloze-climb' && W.TGAT1MoreGames && W.TGAT1MoreGames.openClozeClimb) {
      arm(); W.TGAT1MoreGames.openClozeClimb(); return true;
    }
    if (gameId === 'word-sprint' && W.TGAT1WordSprint && W.TGAT1WordSprint.start) {
      arm(); W.TGAT1WordSprint.start(cfg.wordSprintMode); return true;
    }
    if (gameId === 'vocab-match' && typeof W.studioRunVocabGame === 'function') {
      arm(); setTier(); W.studioRunVocabGame('match'); return true;
    }
    if (gameId === 'vocab-pic' && typeof W.studioRunVocabGame === 'function') {
      arm(); setTier(); W.studioRunVocabGame('pic'); return true;
    }
    if (gameId === 'vocab-spell' && typeof W.studioRunVocabGame === 'function') {
      arm(); setTier(); W.studioRunVocabGame('spell'); return true;
    }
    if (gameId === 'vocab-tr' && typeof W.studioRunVocabGame === 'function') {
      arm(); setTier(); W.studioRunVocabGame('tr'); return true;
    }
    if (gameId === 'confusable-duel') {
      arm();
      if (d % 2 === 0 && W.TGAT1V65Labs && typeof W.TGAT1V65Labs.openSynAntDrill === 'function') {
        W.TGAT1V65Labs.openSynAntDrill(); return true;
      }
      if (W.TGAT1V60Labs && typeof W.TGAT1V60Labs.openConfusables === 'function') {
        W.TGAT1V60Labs.openConfusables(); return true;
      }
      if (W.TGAT1V65Labs && typeof W.TGAT1V65Labs.openSynAntDrill === 'function') {
        W.TGAT1V65Labs.openSynAntDrill(); return true;
      }
    }
    startGame('active-vocab-forge', { dayNo: d, fromHub: true });
    return true;
  }

  /* ------------------------------------------------------------------ Day Arena & Quick Strip HTML */
  function renderDayGameArenaHtml(dayNo, opts) {
    var plan = getDayGamePlan(dayNo, W);
    var p = plan.progress;
    var badgeTxt = p.completed
      ? ('✓ เล่นครบช่วงเกมวันนี้แล้ว (' + p.playsToday + ' รอบ)')
      : ('เล่น 3 เกมสลับกัน · ทำแล้ว ' + p.playsToday + '/' + p.targetGames);
    var roleLabels = ['เกม 1 · คำศัพท์/โครงสร้าง', 'เกม 2 · สนทนา/อ่าน/บริบท', 'เกม 3 · ปิดรอบสลับแนว'];
    var featuredIds = Object.create(null);
    plan.featured.forEach(function (g) { featuredIds[g.id] = 1; });
    var restGames = plan.allGames.filter(function (g) { return !featuredIds[g.id]; });

    var nodesHtml = plan.featured.map(function (g, idx) {
      var rec = p.games[g.id];
      var metaLine = roleLabels[idx] + ' · ~' + g.estMin + ' นาที' + (rec ? (' · เล่นแล้ว ' + rec.plays + ' รอบ') : '');
      return '<div class="lh-v57-node' + (rec ? ' is-done' : '') + '">' +
        '<div>' +
          '<div class="lh-v57-meta-line"><span>' + esc(metaLine) + '</span>' + (g.isNew ? '<span aria-hidden="true">·</span><span class="lh-v57-val">เด่น</span>' : '') + '</div>' +
          '<div class="lh-v57-ch-t u-mt-4">' + esc(g.title) + '</div>' +
          '<p class="lh-mini u-mt-4">' + esc(g.desc) + '</p>' +
        '</div>' +
        '<div class="lh-actions"><button type="button" class="st-btn secondary small lh-nowrap" ' + callAttr('launchForDay', [plan.dayNo, g.id]) + '>' + (rec ? 'เล่นอีกรอบ' : 'เริ่มเล่น →') + '</button></div>' +
      '</div>';
    }).join('');

    var extraHtml = '<details class="lh-plan u-mt-10"><summary><b>คลังมินิเกมทั้งหมด (' + plan.allGames.length + ' โหมด)</b> <small>สลับเล่นเกมอื่นแก้เบื่อได้ทุกเมื่อ</small></summary>' +
      '<div class="lh-actions u-mt-8">' +
      restGames.map(function (g) {
        return '<button type="button" class="st-btn ghost small" ' + callAttr('launchForDay', [plan.dayNo, g.id]) + '>' + esc(g.short) + '</button>';
      }).join('') +
      '</div></details>';

    var wrapCls = (opts && opts.embedded) ? 'u-mt-12' : 'st-card lh-card u-mt-12';
    return '<div class="' + wrapCls + '" data-day-games="' + plan.dayNo + '">' +
      '<div class="lh-v57-meta-line"><span>ช่วงเกมแก้เบื่อ ~' + plan.minutes + ' นาที</span><span aria-hidden="true">·</span><span>ระดับศัพท์ ' + esc(plan.vocabTier) + ' (CEFR ' + esc(String(plan.cefr || '').toUpperCase()) + ')</span><span aria-hidden="true">·</span><span class="lh-v57-val">' + esc(badgeTxt) + '</span></div>' +
      '<h2 class="lh-h u-mt-4">เกมฝึกทักษะประจำวันที่ ' + plan.dayNo + ' (18 มินิเกมสลับครบทุกพาร์ท)</h2>' +
      '<div class="lh-v57-nodes u-mt-8">' + nodesHtml + '</div>' +
      extraHtml +
    '</div>';
  }

  function renderTodayQuickStripHtml(dayNo) {
    var plan = getDayGamePlan(dayNo, W);
    var p = plan.progress;
    return '<section class="st-card lh-card lh-games-card" data-mg30-strip="' + plan.dayNo + '" aria-label="ช่วงเกมประจำวัน">' +
      '<div>' +
        '<div class="hc-kicker">ช่วงเกม 25 นาที · วันที่ ' + plan.dayNo + '/30 · ศัพท์ ' + esc(plan.vocabTier) + '</div>' +
        '<p class="lh-mini">' + (p.completed ? 'เล่นครบช่วงเกมวันนี้แล้ว ไปขั้นต่อไปได้เลย' : 'พักสมองด้วย 3 มินิเกมสลับแนวตรงบท (ทำแล้ว ' + p.playsToday + '/' + p.targetGames + ' รอบ)') + '</p>' +
      '</div>' +
      '<div class="lh-game-chips">' +
        plan.featured.map(function (g) {
          return '<button type="button" class="st-btn secondary small lh-game-chip lh-nowrap" ' + callAttr('launchForDay', [plan.dayNo, g.id]) + '>' + esc(g.short) + '</button>';
        }).join('') +
      '</div>' +
    '</section>';
  }

  /* ------------------------------------------------------------------ Game Center integration (no MutationObserver) */
  function injectGameCenterCards() {
    var a = appEl();
    if (!a || RUN || a.querySelector('[data-mg30-cards],.rr,.cc,.ws')) return;
    var p = '';
    try { p = W.STUDIO_PAGE || (typeof STUDIO_PAGE !== 'undefined' ? STUDIO_PAGE : ''); } catch (_) {}
    if (p !== 'game') return;
    var curDay = 1;
    try {
      if (W.TGAT1Hub && W.TGAT1Hub.__test && W.TGAT1Hub.state) {
        curDay = W.TGAT1Hub.__test.curSpiralDay(W.TGAT1Hub.state().unit);
      }
    } catch (_) {}
    var sec = D.createElement('section');
    sec.className = 'mg-cards';
    sec.setAttribute('data-mg30-cards', '1');
    sec.setAttribute('data-gc-sec', 'exam');
    sec.setAttribute('aria-label', 'มินิเกม TGAT1 30 วัน');
    sec.innerHTML = GAME_CATALOG.filter(function (g) { return g.isNew; }).map(function (g) {
      return '<article class="rr-feature mg-card"><div class="rr-feature-copy">' +
        '<p class="rr-k">' + esc(g.kicker) + '</p>' +
        '<h2>' + esc(g.short) + '</h2>' +
        '<p>' + esc(g.desc) + '</p>' +
        '</div><button type="button" class="st-btn" ' + callAttr('startGame', [g.id, { dayNo: curDay, fromHub: false }]) + '>เริ่มเล่น</button></article>';
    }).join('');
    var anchor = a.querySelector('#gcCatBar,.module-hero,.st-section-head');
    if (anchor && anchor.parentNode === a) a.insertBefore(sec, anchor.nextSibling);
    else a.insertBefore(sec, a.firstChild);
    var active = a.querySelector('#gcCatBar .is-active');
    if (active && typeof W.studioGameFilter === 'function') {
      W.studioGameFilter(active.getAttribute('data-gc-tab') || 'exam');
    }
  }

  function boot() {
    if (!D) return;
    if (typeof W.addEventListener === 'function') {
      W.addEventListener('tgat1:nav', function () { RUN = null; });
    }
    D.addEventListener('keydown', function (e) {
      if (!RUN || !D.querySelector('#app .rr[data-mg30]')) return;
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      var an = RUN.answers[RUN.i];
      if (e.key === 'Enter' && an) { e.preventDefault(); next(); return; }
      if (an) return;
      var k = String(e.key || '').toUpperCase();
      var idx = 'ABCD'.indexOf(k);
      if (idx < 0 && /^[1-4]$/.test(k)) idx = Number(k) - 1;
      if (idx >= 0) {
        var item = RUN.items[RUN.i];
        if (item && item.mode === 'chunks') {
          if (idx < RUN.chunkPool.length) { e.preventDefault(); pickChunk(idx); }
        } else {
          e.preventDefault(); pick(idx);
        }
      }
    });
    if (W.TGAT1RenderBus && typeof W.TGAT1RenderBus.on === 'function') {
      W.TGAT1RenderBus.on(injectGameCenterCards);
    }
    injectGameCenterCards();
  }
  if (D) {
    if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
    else boot();
  }

  var API = Object.freeze({
    version: '2.0.0',
    STORE_KEY: STORE_KEY,
    GAME_CATALOG: GAME_CATALOG,
    TIER_CONFIG: TIER_CONFIG,
    getTierConfig: getTierConfig,
    getDayGamePlan: getDayGamePlan,
    buildMiniGameItems: buildMiniGameItems,
    recordDayGameComplete: recordDayGameComplete,
    resolveDayProgress: resolveDayProgress,
    renderDayGameArenaHtml: renderDayGameArenaHtml,
    renderTodayQuickStripHtml: renderTodayQuickStripHtml,
    startGame: startGame,
    launchForDay: launchForDay,
    pick: pick,
    pickChunk: pickChunk,
    unpickChunk: unpickChunk,
    resetChunks: resetChunks,
    checkChunks: checkChunks,
    toggleElimMode: toggleElimMode,
    toggleXRay: toggleXRay,
    next: next,
    quit: quit,
    _getRun: function () { return RUN; }
  });
  W.TGAT1HubMiniGames = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
