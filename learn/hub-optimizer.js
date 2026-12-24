/* TGAT1 Learning Hub Optimizer Engine (v56.1)
 * Pure pedagogical & state logic for:
 *  1) 3-Phase CEFR Progressive Difficulty Ladder (Ch 1-12 A1-A2+, Ch 13-24 B1, Ch 25-36 B1+-B2)
 *  2) 4-Stage Word Mastery Depth (Paul Nation: Receptive -> Polysemy -> Productive Cloze -> Exam Trap)
 *  3) Fuzzy ("คุ้นแต่ไม่ชัวร์ 100%") Detector & Clarity Queue
 *  4) 15-Second Chapter Pre-Check (skip known A1-A2 words, flag fuzzy words)
 *  5) 6 Milestone Spiral Boss Reviews (Ch 1-6 ... Ch 31-36)
 *  6) Adaptive Weak-Point Auto-Router
 *  7) Memoized Corpus Index Cache (zero O(N) map rebuilds)
 */
(function (root) {
  'use strict';
  var W = root || (typeof window !== 'undefined' ? window : globalThis);
  var FUZZY_KEY = 'tgat1_fuzzy_words_v1';
  var PRECHECK_KEY = 'tgat1_precheck_v1';
  var BOSS_KEY = 'tgat1_hub_boss_v1';

  /* ------------------------------------------------------------------ Storage helpers */
  function readStore(key, fallback) {
    try {
      if (typeof W.localStorage === 'undefined' || !W.localStorage) return fallback;
      var raw = W.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }
  function writeStore(key, obj) {
    try {
      if (typeof W.localStorage === 'undefined' || !W.localStorage) return false;
      W.localStorage.setItem(key, JSON.stringify(obj));
      return true;
    } catch (_) {
      return false;
    }
  }
  function normKey(w) {
    return String(w || '').trim().toLowerCase();
  }

  /* ------------------------------------------------------------------ 1) 3-Phase CEFR Difficulty Ladder */
  var PHASES = [
    {
      phase: 1,
      cefr: 'A1–A2+',
      badge: 'เฟส 1 · ปูพื้น A1–A2+',
      title: 'เฟส 1: Foundation Bridge (บทที่ 1–12)',
      focus: 'คำความถี่สูง A1–A2+ · แยกความหมายหลัก vs ความหมายรอง · กริยาวลีและคำเชื่อมที่ใช้บ่อยทุกวัน',
      preferredGroups: ['polysemy', 'phrasal', 'frame', 'nuance'],
      targetSenseIndex: 0,
      distractorDifficulty: 'core',
      from: 1,
      to: 12
    },
    {
      phase: 2,
      cefr: 'B1',
      badge: 'เฟส 2 · อุดรอยรั่ว B1',
      title: 'เฟส 2: B1 Nuance & Connectors (บทที่ 13–24)',
      focus: 'คู่คำสับสน · คำบอกระดับความหมาย (barely / rather / fairly) · คำเชื่อมขัดแย้ง/เหตุผลระดับ B1',
      preferredGroups: ['nuance', 'frame', 'polysemy', 'phrasal'],
      targetSenseIndex: 1,
      distractorDifficulty: 'pos',
      from: 13,
      to: 24
    },
    {
      phase: 3,
      cefr: 'B1+–B2',
      badge: 'เฟส 3 · ปราบเซียน B1+–B2',
      title: 'เฟส 3: Exam Mastery (บทที่ 25–36)',
      focus: 'ความหมายรองเชิงวิชาการ (address / subject / account for) · ตัวลวง POS เหมือนเป๊ะระดับห้องสอบจริง TGAT1',
      preferredGroups: ['polysemy', 'frame', 'nuance', 'phrasal'],
      targetSenseIndex: 1,
      distractorDifficulty: 'hard',
      from: 25,
      to: 36
    }
  ];

  function getChapterPhase(unitNo) {
    var n = Math.max(1, Math.min(36, Number(unitNo) || 1));
    if (n <= 12) return Object.assign({}, PHASES[0]);
    if (n <= 24) return Object.assign({}, PHASES[1]);
    return Object.assign({}, PHASES[2]);
  }

  function getAllPhases() {
    return PHASES.map(function (p) { return Object.assign({}, p); });
  }

  function cefrRank(item) {
    var raw = String((item && (item.cefr || item.level || item.lvl)) || '').toUpperCase();
    if (/^A1|A1–A2|A1-A2|^S$/.test(raw)) return 1;
    if (/^A2\b|A2–B1|A2-B1|^A$/.test(raw)) return 2;
    if (/^B1\b|B1–B2|B1-B2|^B$/.test(raw)) return 3;
    if (/B2|C1|^C$/.test(raw)) return 4;
    return 2;
  }

  function filterItemsForPhase(items, phaseNo) {
    if (!Array.isArray(items) || !items.length) return [];
    var p = Number(phaseNo) || 1;
    var sorted = items.slice().sort(function (a, b) {
      var ra = cefrRank(a);
      var rb = cefrRank(b);
      if (p === 1) return ra - rb;
      if (p === 3) return rb - ra;
      // Phase 2 prefers middle ranks (2 and 3) first
      var da = Math.abs(ra - 2.5);
      var db = Math.abs(rb - 2.5);
      return da - db;
    });
    return sorted;
  }

  /* ------------------------------------------------------------------ 2) Fuzzy Detector ("คุ้นแต่ไม่ชัวร์") */
  function loadFuzzy() {
    var m = readStore(FUZZY_KEY, {});
    return (m && typeof m === 'object' && !Array.isArray(m)) ? m : {};
  }

  function saveFuzzy(map) {
    return writeStore(FUZZY_KEY, map || {});
  }

  function isFuzzy(wordKey, fuzzyMap) {
    var k = normKey(wordKey);
    if (!k) return false;
    var m = fuzzyMap || loadFuzzy();
    return Boolean(m[k]);
  }

  function markFuzzy(wordKey, reason) {
    var raw = String(wordKey || '').trim();
    var k = normKey(raw);
    if (!k) return null;
    var m = loadFuzzy();
    var prev = m[k] || { w: raw, count: 0, cleared: 0 };
    m[k] = {
      w: prev.w || raw,
      reason: String(reason || prev.reason || 'คุ้นแต่ไม่ชัวร์ 100%'),
      count: (Number(prev.count) || 0) + 1,
      cleared: 0,
      at: Date.now()
    };
    saveFuzzy(m);
    return m[k];
  }

  function clearFuzzy(wordKey) {
    var k = normKey(wordKey);
    if (!k) return false;
    var m = loadFuzzy();
    if (!m[k]) return false;
    delete m[k];
    saveFuzzy(m);
    return true;
  }

  function toggleFuzzy(wordKey, reason) {
    if (isFuzzy(wordKey)) {
      clearFuzzy(wordKey);
      return false;
    }
    markFuzzy(wordKey, reason);
    return true;
  }

  function recordClarityPass(wordKey, forceClear) {
    var k = normKey(wordKey);
    if (!k) return { cleared: false, remaining: 0 };
    var m = loadFuzzy();
    if (!m[k]) return { cleared: true, remaining: 0 };
    if (forceClear) {
      delete m[k];
      saveFuzzy(m);
      return { cleared: true, remaining: 0 };
    }
    var c = (Number(m[k].cleared) || 0) + 1;
    if (c >= 2) {
      delete m[k];
      saveFuzzy(m);
      return { cleared: true, remaining: 0 };
    }
    m[k].cleared = c;
    m[k].at = Date.now();
    saveFuzzy(m);
    return { cleared: false, remaining: 2 - c };
  }

  function getFuzzyList() {
    var m = loadFuzzy();
    return Object.keys(m).map(function (k) { return m[k]; }).filter(Boolean).sort(function (a, b) {
      return (b.at || 0) - (a.at || 0);
    });
  }

  function getFuzzyCount() {
    return Object.keys(loadFuzzy()).length;
  }

  /* ------------------------------------------------------------------ 3) 4-Stage Word Mastery Depth */
  var STAGE_META = [
    { stage: 0, short: 'ยังไม่เริ่ม', label: 'ขั้น 0 · คำใหม่', color: 'muted' },
    { stage: 1, short: 'ขั้น 1 · รู้จักคำ', label: 'ขั้น 1 · จับความหมายหลัก (Receptive)', color: 'warn' },
    { stage: 2, short: 'ขั้น 2 · รู้บริบท', label: 'ขั้น 2 · แยกหลายความหมาย (Polysemy)', color: 'blue' },
    { stage: 3, short: 'ขั้น 3 · เติมประโยคได้', label: 'ขั้น 3 · ใช้งานในบริบท (Productive Cloze)', color: 'indigo' },
    { stage: 4, short: 'ขั้น 4 · ชัวร์ 100%', label: 'ขั้น 4 · ปราบตัวลวงระดับสอบจริง (Mastery)', color: 'ok' }
  ];

  function getWordMasteryStage(wordKey, hubWords, vItems, fuzzyMap) {
    var raw = String(wordKey || '').trim();
    var k = normKey(raw);
    var hw = hubWords || (W.TGAT1Hub && typeof W.TGAT1Hub.state === 'function' ? (W.TGAT1Hub.state().words || {}) : {});
    var vi = vItems || (W.STUDIO_VSTATE && W.STUDIO_VSTATE.items) || {};
    var fm = fuzzyMap || loadFuzzy();

    var hRec = hw[raw] || hw[k] || null;
    var vRec = vi[raw] || vi[k] || null;
    var fuzzy = Boolean(fm[k]);

    var hk = Number(hRec && hRec.k) || 0;
    var hn = Number(hRec && hRec.n) || 0;
    var hiv = Number(hRec && hRec.iv) || 0;
    var vreps = Number(vRec && vRec.reps) || 0;
    var vStatus = String((vRec && vRec.status) || '');
    var viv = Number(vRec && vRec.interval) || 0;

    var stage = 0;
    if (fuzzy) {
      stage = 1;
    } else if (vStatus === 'again' || (hn > 0 && hk === 0)) {
      stage = 1;
    } else if ((hk >= 4 && hiv >= 7) || (vStatus === 'known' && vreps >= 5 && viv >= 7)) {
      stage = 4;
    } else if ((hk >= 2 && hiv >= 3) || (vStatus === 'known' && (vreps >= 2 || (hRec && hRec.prechecked)))) {
      stage = 3;
    } else if (hk >= 1 || vreps >= 1 || vStatus === 'learning' || vStatus === 'known') {
      stage = 2;
    } else if (hn > 0) {
      stage = 1;
    }

    var meta = STAGE_META[stage] || STAGE_META[0];
    return {
      stage: stage,
      short: fuzzy ? '🤔 คุ้นแต่ไม่ชัวร์' : meta.short,
      label: fuzzy ? 'รอเคลียร์ใน Clarity Drill (คุ้นแต่ไม่ชัวร์)' : meta.label,
      color: fuzzy ? 'warn' : meta.color,
      fuzzy: fuzzy,
      k: hk,
      n: hn,
      reps: vreps
    };
  }

  function pickAdaptiveQuestionSpec(wordKey, phaseNo, opts) {
    var o = opts || {};
    var m = getWordMasteryStage(wordKey, o.hubWords, o.vItems, o.fuzzyMap);
    var p = Number(phaseNo) || 1;
    if (m.fuzzy) {
      return { stage: m.stage, kind: 'meaning', senseIdx: 1, label: 'Clarity Drill · แยกความหมายรองที่ชอบสับสน', hardTrap: false };
    }
    if (m.stage <= 1) {
      return { stage: m.stage, kind: 'meaning', senseIdx: 0, label: 'ขั้น 1 · จับความหมายหลัก (Receptive)', hardTrap: false };
    }
    if (m.stage === 2) {
      return { stage: m.stage, kind: 'meaning', senseIdx: 1, label: 'ขั้น 2 · ตีความบริบทหลายความหมาย (Polysemy)', hardTrap: false };
    }
    if (m.stage === 3) {
      return { stage: m.stage, kind: 'cloze', senseIdx: p >= 2 ? 1 : 0, label: 'ขั้น 3 · เติมคำในประโยค (Productive Cloze)', hardTrap: false };
    }
    return { stage: m.stage, kind: 'cloze', senseIdx: 1, label: 'ขั้น 4 · ปราบตัวลวงระดับสอบจริง (Exam Mastery)', hardTrap: true };
  }

  function summarizeMastery(wordKeys, hubWords, vItems, fuzzyMap) {
    var list = Array.isArray(wordKeys) ? wordKeys : [];
    var fm = fuzzyMap || loadFuzzy();
    var out = { total: list.length, s0: 0, s1: 0, s2: 0, s3: 0, s4: 0, fuzzy: 0, mastered: 0, masteredPct: 0 };
    for (var i = 0; i < list.length; i++) {
      var k = typeof list[i] === 'string' ? list[i] : (list[i] && list[i].w);
      if (!k) continue;
      var m = getWordMasteryStage(k, hubWords, vItems, fm);
      out['s' + m.stage]++;
      if (m.fuzzy) out.fuzzy++;
      if (m.stage >= 3 && !m.fuzzy) out.mastered++;
    }
    out.masteredPct = out.total ? Math.round((out.mastered / out.total) * 100) : 0;
    return out;
  }

  /* ------------------------------------------------------------------ 4) 15-Second Chapter Pre-Check */
  function loadPreChecks() {
    var m = readStore(PRECHECK_KEY, {});
    return (m && typeof m === 'object' && !Array.isArray(m)) ? m : {};
  }

  function getChapterPreCheck(unitNo) {
    var m = loadPreChecks();
    var rec = m[String(Number(unitNo) || 1)];
    if (!rec || typeof rec !== 'object') return { known: [], fuzzy: [], at: 0 };
    return {
      known: Array.isArray(rec.known) ? rec.known.slice() : [],
      fuzzy: Array.isArray(rec.fuzzy) ? rec.fuzzy.slice() : [],
      at: Number(rec.at) || 0
    };
  }

  function saveChapterPreCheck(unitNo, knownWords, fuzzyWords) {
    var u = String(Number(unitNo) || 1);
    var known = Array.isArray(knownWords) ? Array.from(new Set(knownWords.filter(Boolean))) : [];
    var fuzzy = Array.isArray(fuzzyWords) ? Array.from(new Set(fuzzyWords.filter(Boolean))) : [];
    // Ensure mutually exclusive (fuzzy overrides known)
    var fuzzySet = new Set(fuzzy.map(normKey));
    known = known.filter(function (w) { return !fuzzySet.has(normKey(w)); });

    var all = loadPreChecks();
    all[u] = { known: known, fuzzy: fuzzy, at: Date.now() };
    writeStore(PRECHECK_KEY, all);

    // Sync fuzzy words into Fuzzy Detector
    fuzzy.forEach(function (w) { markFuzzy(w, 'ปักหมุดจาก Pre-Check บทที่ ' + u); });
    known.forEach(function (w) { clearFuzzy(w); });

    // Sync known words into STUDIO_VSTATE and Learning Hub so lesson & SRS respect skipped basics
    try {
      if (W.STUDIO_VSTATE && W.STUDIO_VSTATE.items) {
        known.forEach(function (w) {
          var prev = W.STUDIO_VSTATE.items[w] || { reps: 0 };
          W.STUDIO_VSTATE.items[w] = Object.assign({}, prev, {
            status: 'known',
            reps: Math.max(3, Number(prev.reps) || 0),
            interval: Math.max(7, Number(prev.interval) || 0),
            due: Date.now() + 7 * 86400000,
            last: Date.now(),
            source: 'precheck'
          });
        });
        if (typeof W.studioSaveVState === 'function') W.studioSaveVState();
      }
    } catch (_) {}

    try {
      if (W.TGAT1Hub && typeof W.TGAT1Hub.syncExternalResult === 'function') {
        known.forEach(function (w) {
          W.TGAT1Hub.syncExternalResult({ word: w, ok: true, prechecked: true, source: 'precheck', quiet: true });
        });
      }
    } catch (_) {}

    return all[u];
  }

  /* ------------------------------------------------------------------ 5) 6 Milestone Spiral Boss Reviews */
  var BOSS_DEFS = [
    { block: 1, from: 1, to: 6, phase: 1, cefr: 'A1–A2+', title: 'Boss 1 · ปูพื้นคลังคำหลัก (บทที่ 1–6)' },
    { block: 2, from: 7, to: 12, phase: 1, cefr: 'A2+', title: 'Boss 2 · จบเฟส 1 พื้นฐานแน่น (บทที่ 7–12)' },
    { block: 3, from: 13, to: 18, phase: 2, cefr: 'B1', title: 'Boss 3 · ปลดล็อก B1 & ตัวเชื่อม (บทที่ 13–18)' },
    { block: 4, from: 19, to: 24, phase: 2, cefr: 'B1+', title: 'Boss 4 · จบเฟส 2 คู่สับสน & กริยาวลี (บทที่ 19–24)' },
    { block: 5, from: 25, to: 30, phase: 3, cefr: 'B1+–B2', title: 'Boss 5 · ความหมายรองห้องสอบจริง (บทที่ 25–30)' },
    { block: 6, from: 31, to: 36, phase: 3, cefr: 'B2 · Final', title: 'Boss 6 · ไฟนอลปราบเซียนครบ 36 บท (บทที่ 31–36)' }
  ];

  function loadBossStore() {
    var m = readStore(BOSS_KEY, {});
    return (m && typeof m === 'object' && !Array.isArray(m)) ? m : {};
  }

  function saveBossResult(blockNo, score, total) {
    var b = Math.max(1, Math.min(6, Number(blockNo) || 1));
    var sc = Math.max(0, Number(score) || 0);
    var tt = Math.max(1, Number(total) || 20);
    var pct = Math.round((sc / tt) * 100);
    var store = loadBossStore();
    var prev = store[String(b)] || { bestPct: 0, bestScore: 0, total: tt, attempts: 0, passed: false };
    var bestPct = Math.max(Number(prev.bestPct) || 0, pct);
    store[String(b)] = {
      block: b,
      bestPct: bestPct,
      bestScore: pct >= (Number(prev.bestPct) || 0) ? sc : (Number(prev.bestScore) || sc),
      total: tt,
      lastPct: pct,
      attempts: (Number(prev.attempts) || 0) + 1,
      passed: bestPct >= 75,
      at: Date.now()
    };
    writeStore(BOSS_KEY, store);
    return store[String(b)];
  }

  function getBossBlocks(hubState) {
    var store = loadBossStore();
    var curUnit = Number(hubState && hubState.unit) || 1;
    var units = (hubState && hubState.units) || {};
    return BOSS_DEFS.map(function (def) {
      var rec = store[String(def.block)] || null;
      var doneInBlock = 0;
      for (var u = def.from; u <= def.to; u++) {
        if (units[u] && units[u].st === 'done') doneInBlock++;
      }
      var recommended = (!rec || !rec.passed) && (doneInBlock >= 3 || curUnit >= def.to);
      return Object.assign({}, def, {
        doneInBlock: doneInBlock,
        bestPct: rec ? rec.bestPct : 0,
        bestScore: rec ? rec.bestScore : 0,
        total: rec ? rec.total : 20,
        attempts: rec ? rec.attempts : 0,
        passed: Boolean(rec && rec.passed),
        recommended: recommended
      });
    });
  }

  /* ------------------------------------------------------------------ 6) Adaptive Weak-Point Auto-Router */
  function computeWeakPointRoute(hubState, fuzzyCountOverride) {
    var s = hubState || {};
    var fCount = typeof fuzzyCountOverride === 'number' ? fuzzyCountOverride : getFuzzyCount();
    if (fCount >= 3) {
      return {
        priority: 'fuzzy',
        badge: '🎯 Clarity Queue · ' + fCount + ' คำ',
        title: 'เคลียร์คำที่ “คุ้นแต่ไม่ชัวร์” ให้ขาด 100%',
        reason: 'คุณปักหมุดคำที่ยังก้ำกึ่งไว้ ' + fCount + ' คำ ระบบจัดโหมด Clarity Drill เทียบทุกความหมายพร้อมโจทย์บริบทให้ทันที',
        btnLabel: '⚡ เข้า Clarity Drill (' + Math.min(12, Math.max(5, fCount)) + ' ข้อ)',
        fn: 'TGAT1_CORPUS_DRILL.startFuzzy',
        args: [Math.min(12, Math.max(5, fCount))]
      };
    }

    var scores = {};
    var addScore = function (bucket, weight) {
      scores[bucket] = (scores[bucket] || 0) + weight;
    };

    var classifyCat = function (cat) {
      var c = String(cat || '').toLowerCase();
      if (/connect|conj|conditional|logic/.test(c)) return 'connector';
      if (/word-form|compare|participle|nuance/.test(c)) return 'wordform';
      if (/^qr\.|^conv\.|speaking|conversation|phrasal|idiom/.test(c)) return 'phrasal';
      if (/vocab|collocation|polysemy/.test(c)) return 'polysemy';
      if (/^rc\.|reading|infer|tone|main/.test(c)) return 'reading';
      if (/^tc\.|grammar|structure|tense|relative|prep/.test(c)) return 'structure';
      return 'polysemy';
    };

    var errs = s.errors && typeof s.errors === 'object' ? Object.values(s.errors) : [];
    errs.forEach(function (e) {
      if (!e || !(Number(e.wrong) > 0)) return;
      var w = Number(e.wrong) * (e.type === 'misconception' ? 2.5 : 1.5);
      addScore(classifyCat(e.c || e.skill), w);
    });

    var cons = s.concepts && typeof s.concepts === 'object' ? Object.entries(s.concepts) : [];
    cons.forEach(function (pair) {
      var cat = pair[0], r = pair[1];
      if (!r || !(Number(r.a) >= 2)) return;
      var acc = (Number(r.k) || 0) / Number(r.a);
      if (acc < 0.75) {
        addScore(classifyCat(cat), (0.8 - acc) * 10);
      }
    });

    var top = Object.entries(scores).sort(function (a, b) { return b[1] - a[1]; })[0];
    if (top && top[1] > 0) {
      var bucket = top[0];
      var routes = {
        connector: {
          priority: 'weak-connector',
          badge: '🎯 จุดอ่อนตรวจพบ · ตัวเชื่อม & ตรรกะ',
          title: 'แก้จุดอ่อนเรื่องคำเชื่อม & โครงสร้างประโยค (Connectors)',
          reason: 'สถิติย้อนหลังพบว่าพลาดหมวดตัวเชื่อม/เงื่อนไขบ่อยที่สุด ฝึกเติมคำเชื่อมแบบ Cloze จะช่วยเก็บคะแนน Part II ได้ไวสุด',
          btnLabel: '🔗 ซ้อมโจทย์คำเชื่อม 15 ข้อ',
          fn: 'TGAT1_CORPUS_DRILL.start',
          args: ['frame', 15, 'cloze']
        },
        wordform: {
          priority: 'weak-wordform',
          badge: '🎯 จุดอ่อนตรวจพบ · รูปคำ & Nuance',
          title: 'แก้จุดอ่อนเรื่องชนิดคำ (POS) และคำบอกระดับ',
          reason: 'ระบบพบความคลาดเคลื่อนในหมวดรูปคำ/คำขยาย แนะนำซ้อมสปรินต์จับ POS & Nuance ให้แม่นขึ้น',
          btnLabel: '⚡ ซ้อม Word-Form Sprint (12 ข้อ)',
          fn: 'TGAT1WordSprint.start',
          args: ['wf']
        },
        phrasal: {
          priority: 'weak-phrasal',
          badge: '🎯 จุดอ่อนตรวจพบ · บทสนทนา & กริยาวลี',
          title: 'แก้จุดอ่อน Speaking, สำนวน & กริยาวลีออกสอบ',
          reason: 'พาร์ตบทสนทนามักหลอกด้วยกริยาวลีที่แปลตรงตัวไม่ได้ ฝึกชุด Phrasal Verbs & Frames เพื่อตอบได้ทันที',
          btnLabel: '💬 ซ้อมกริยาวลี & สำนวน 15 ข้อ',
          fn: 'TGAT1_CORPUS_DRILL.start',
          args: ['phrasal', 15, 'mixed']
        },
        polysemy: {
          priority: 'weak-polysemy',
          badge: '🎯 จุดอ่อนตรวจพบ · คำศัพท์หลายความหมาย',
          title: 'แก้จุดอ่อนศัพท์ออกสอบ & คำพื้นฐานหลายความหมาย',
          reason: 'ข้อสอบ TGAT1 มักถามความหมายรองของคำที่ดูคุ้นตา มาซ้อมโจทย์ Polysemy เพื่อกันโดนหลอก',
          btnLabel: '⚡ ซ้อมคำหลายความหมาย 15 ข้อ',
          fn: 'TGAT1_CORPUS_DRILL.start',
          args: ['polysemy', 15, 'mixed']
        },
        reading: {
          priority: 'weak-reading',
          badge: '🎯 จุดอ่อนตรวจพบ · การตีความ Reading',
          title: 'เสริมการตีความคำศัพท์ในบริบทการอ่าน (Reading)',
          reason: 'ฝึกเดาความหมายคำและตัวเชื่อมจากประโยคจริง จะช่วยให้ทำข้อสอบ Reading เร็วและแม่นขึ้น',
          btnLabel: '📖 ซ้อมตีความบริบท 15 ข้อ',
          fn: 'TGAT1_CORPUS_DRILL.startTopic',
          args: ['reading polysemy', 15]
        },
        structure: {
          priority: 'weak-structure',
          badge: '🎯 จุดอ่อนตรวจพบ · โครงสร้าง Text Completion',
          title: 'อุดจุดอ่อนโครงสร้างประโยค & ตัวเชื่อม Text Completion',
          reason: 'ซ้อมโจทย์เติมช่องว่างเชิงโครงสร้างจากคลังศัพท์และคำเชื่อมเพื่อลดความผิดพลาดในพาร์ต Cloze',
          btnLabel: '🧭 ซ้อมโจทย์โครงสร้าง 15 ข้อ',
          fn: 'TGAT1_CORPUS_DRILL.startTopic',
          args: ['structure', 15]
        }
      };
      return routes[bucket] || routes.polysemy;
    }

    var curU = Math.max(1, Math.min(36, Number(s.unit) || 1));
    var ph = getChapterPhase(curU);
    return {
      priority: 'phase-default',
      badge: '🧭 แนะนำตามเฟสปัจจุบัน · ' + ph.badge,
      title: 'อุ่นเครื่องศัพท์ วลี & คำเชื่อมประจำบทที่ ' + curU,
      reason: 'พร้อมลุย' + ph.title + ' — เริ่มอุ่นเครื่อง 12 ข้อหรือกดปุ่ม “กดเรียนเลย” ด้านบนเพื่อเริ่มแผนวันนี้ได้เลย',
      btnLabel: '🎯 อุ่นเครื่องบทที่ ' + curU + ' (12 ข้อ)',
      fn: 'TGAT1_CORPUS_DRILL.startChapter',
      args: [curU, 'all', 12]
    };
  }

  /* ------------------------------------------------------------------ 7) Memoized Corpus Index Cache */
  var CACHE_SIG = '';
  var CACHE_IDX = null;

  function getCorpusIndex(words, phrases) {
    var ws = Array.isArray(words) ? words : [];
    var ps = Array.isArray(phrases) ? phrases : [];
    var sig = ws.length + ':' + ps.length + ':' + (ws[0] ? ws[0].w : '') + ':' + (ws[ws.length - 1] ? ws[ws.length - 1].w : '');
    if (CACHE_IDX && CACHE_SIG === sig) return CACHE_IDX;

    var wordMap = Object.create(null);
    var phraseMap = Object.create(null);
    var bridge = [];
    var polysemy = [];
    var nuance = [];
    var phrasal = [];
    var frame = [];

    for (var i = 0; i < ws.length; i++) {
      var w = ws[i];
      if (!w || !w.w) continue;
      wordMap[normKey(w.w)] = w;
      if (w.bridgeCore) {
        bridge.push(w);
        if (w.bridgeGroup === 'polysemy') polysemy.push(w);
        else if (w.bridgeGroup === 'nuance') nuance.push(w);
        else if (w.bridgeGroup === 'phrasal') phrasal.push(w);
        else if (w.bridgeGroup === 'frame') frame.push(w);
      }
    }
    for (var j = 0; j < ps.length; j++) {
      var p = ps[j];
      if (!p || !p.w) continue;
      phraseMap[normKey(p.w)] = p;
    }

    CACHE_SIG = sig;
    CACHE_IDX = {
      words: ws,
      phrases: ps,
      wordMap: wordMap,
      phraseMap: phraseMap,
      bridge: bridge,
      polysemy: polysemy,
      nuance: nuance,
      phrasal: phrasal,
      frame: frame,
      phasePoly: {
        1: filterItemsForPhase(polysemy, 1),
        2: filterItemsForPhase(polysemy, 2),
        3: filterItemsForPhase(polysemy, 3)
      },
      phaseNuance: {
        1: filterItemsForPhase(nuance, 1),
        2: filterItemsForPhase(nuance, 2),
        3: filterItemsForPhase(nuance, 3)
      },
      phasePhrasal: {
        1: filterItemsForPhase(phrasal, 1),
        2: filterItemsForPhase(phrasal, 2),
        3: filterItemsForPhase(phrasal, 3)
      },
      phaseFrame: {
        1: filterItemsForPhase(frame, 1),
        2: filterItemsForPhase(frame, 2),
        3: filterItemsForPhase(frame, 3)
      },
      totalQuestionsCapacity: (ws.length + ps.length) * 2
    };
    return CACHE_IDX;
  }

  function invalidateCorpusCache() {
    CACHE_SIG = '';
    CACHE_IDX = null;
  }

  var API = Object.freeze({
    PHASES: PHASES,
    BOSS_DEFS: BOSS_DEFS,
    getChapterPhase: getChapterPhase,
    getAllPhases: getAllPhases,
    cefrRank: cefrRank,
    filterItemsForPhase: filterItemsForPhase,
    loadFuzzy: loadFuzzy,
    isFuzzy: isFuzzy,
    markFuzzy: markFuzzy,
    clearFuzzy: clearFuzzy,
    toggleFuzzy: toggleFuzzy,
    recordClarityPass: recordClarityPass,
    getFuzzyList: getFuzzyList,
    getFuzzyCount: getFuzzyCount,
    getWordMasteryStage: getWordMasteryStage,
    pickAdaptiveQuestionSpec: pickAdaptiveQuestionSpec,
    summarizeMastery: summarizeMastery,
    getChapterPreCheck: getChapterPreCheck,
    saveChapterPreCheck: saveChapterPreCheck,
    getBossBlocks: getBossBlocks,
    saveBossResult: saveBossResult,
    computeWeakPointRoute: computeWeakPointRoute,
    getCorpusIndex: getCorpusIndex,
    invalidateCorpusCache: invalidateCorpusCache
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  if (W) {
    W.TGAT1HubOpt = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
