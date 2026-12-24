/* TGAT1 Learning Hub — Unified 30-Day TGAT1 Blueprint Spiral Mastery Curriculum
 * Balanced to real TGAT1 weights (Speaking 50% / Text Completion 25% / Reading 25% · ~2 hrs/day):
 *  - Phase 1 (Day 1–7):   ปูฐานโครงสร้าง & Question–Response พื้นฐาน (CEFR A1–A2 · Boss Day 7)
 *  - Phase 2 (Day 8–15):  พิชิต Speaking 50% & ไวยากรณ์ทำแต้ม Cloze (CEFR A2+–B1 · Boss Day 15)
 *  - Phase 3 (Day 16–22): คำเชื่อม ศัพท์ใช้จริง & อ่านบทความจริง 6 แนว (CEFR B1+–B2 · Boss Day 22)
 *  - Phase 4 (Day 23–30): ปราบกับดักแยกคะแนน 75→90+ ซ่อมจุดอ่อน & ไฟนอลบอส (CEFR B2+ · Final Boss Day 30)
 * Absorbs 100% of all 36 underlying TGAT1_PATH_DATA units + all 14 Exam Mastery Labs +
 * all 32 authentic reading passages (28×1 + 2 Boss×2 = 32/32 exact) + all 4,217 CEFR-graded words
 * + 7 Mini-TGAT1 Checkpoints (15 Qs each = 105 unique exam items).
 */
(function (root) {
  'use strict';
  var W = root || (typeof window !== 'undefined' ? window : globalThis);
  var STATE_KEY = 'tgat1_hub_v57_state_v1';
  var HOUR = 3600000;
  var TOTAL_CHAPTERS = 30;
  var PASS_DAY_PCT = 75;

  /* ------------------------------------------------------------------ Storage */
  function readStore(fallback) {
    try {
      if (typeof W.localStorage === 'undefined' || !W.localStorage) return fallback;
      var raw = W.localStorage.getItem(STATE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }
  function writeStore(obj) {
    try {
      if (typeof W.localStorage === 'undefined' || !W.localStorage) return false;
      W.localStorage.setItem(STATE_KEY, JSON.stringify(obj));
      return true;
    } catch (_) {
      return false;
    }
  }
  function normalizeTrack(t) {
    if (t === 'pareto') return 'pareto';
    if (t === 'fast14' || t === 'fast20' || t === 'fast16') return 'fast14';
    return 'full30';
  }
  function normalizeFilter(f) {
    var valid = ['all', 'w1', 'w2', 'w3', 'w4', 'vocab', 'speaking', 'cloze', 'reading'];
    return valid.indexOf(f) >= 0 ? f : 'all';
  }
  function getState() {
    var s = readStore({});
    var labDone = (s.labDone && typeof s.labDone === 'object') ? s.labDone : {};
    var boosterDone = (s.boosterDone && typeof s.boosterDone === 'object') ? s.boosterDone : {};
    var chapterDone = (s.chapterDone && typeof s.chapterDone === 'object') ? s.chapterDone : {};
    var mergedLabs = Object.assign({}, boosterDone, labDone);
    var dayStars = (s.dayStars && typeof s.dayStars === 'object') ? s.dayStars : {};
    var freezeUsedDays = (s.freezeUsedDays && typeof s.freezeUsedDays === 'object') ? s.freezeUsedDays : {};
    var streakFreezes = (typeof s.streakFreezes === 'number' && isFinite(s.streakFreezes)) ? Math.max(0, Math.min(2, Math.floor(s.streakFreezes))) : 2;
    return {
      track: normalizeTrack(s.track),
      worldFilter: normalizeFilter(s.worldFilter || s.archetypeFilter || 'all'),
      archetypeFilter: normalizeFilter(s.archetypeFilter || s.worldFilter || 'all'),
      nodeDone: (s.nodeDone && typeof s.nodeDone === 'object') ? s.nodeDone : {},
      chapterDone: chapterDone,
      labDone: mergedLabs,
      boosterDone: mergedLabs,
      dayStars: dayStars,
      streakFreezes: streakFreezes,
      freezeUsedDays: freezeUsedDays,
      checkpoints: (s.checkpoints && typeof s.checkpoints === 'object') ? s.checkpoints : {},
      verifications: (s.verifications && typeof s.verifications === 'object') ? s.verifications : {},
      fastForwards: (s.fastForwards && typeof s.fastForwards === 'object') ? s.fastForwards : {},
      bankProgress: (s.bankProgress && typeof s.bankProgress === 'object') ? s.bankProgress : {}
    };
  }
  function saveState(next) {
    return writeStore(next);
  }
  function computeStarsForPct(pct) {
    var p = Number(pct) || 0;
    if (p >= 95) return 3;
    if (p >= 85) return 2;
    if (p >= PASS_DAY_PCT) return 1;
    return 0;
  }
  function recordDayAttempt(dayNo, pct) {
    var d = Math.max(1, Math.min(TOTAL_CHAPTERS, Math.floor(Number(dayNo) || 1)));
    var p = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    var stars = computeStarsForPct(p);
    var passed = p >= PASS_DAY_PCT;
    var s = getState();
    var k = String(d);
    var prev = s.dayStars[k] || { stars: 0, bestPct: 0, passedAt: 0 };
    var nextRec = {
      stars: Math.max(Number(prev.stars) || 0, stars),
      bestPct: Math.max(Number(prev.bestPct) || 0, p),
      lastPct: p,
      passedAt: passed ? (prev.passedAt || Date.now()) : (prev.passedAt || 0),
      updatedAt: Date.now()
    };
    s.dayStars[k] = nextRec;
    if (passed) {
      var prevDone = s.chapterDone[k] || { bestPct: 0, attempts: 0 };
      var doneRec = {
        done: true,
        bestPct: Math.max(Number(prevDone.bestPct) || 0, p),
        lastPct: p,
        stars: nextRec.stars,
        attempts: (Number(prevDone.attempts) || 0) + 1,
        at: Date.now()
      };
      s.chapterDone[k] = doneRec;
      s.labDone[k] = doneRec;
      s.boosterDone[k] = doneRec;
    }
    saveState(s);
    if (passed) scheduleVerification(d, Date.now());
    return {
      dayNo: d,
      passed: passed,
      stars: nextRec.stars,
      bestPct: nextRec.bestPct,
      unlockedNext: (passed && d < TOTAL_CHAPTERS) ? (d + 1) : null
    };
  }
  function getDayProgress(dayNo, hubUnitsState) {
    var d = Math.max(1, Math.min(TOTAL_CHAPTERS, Math.floor(Number(dayNo) || 1)));
    var k = String(d);
    var s = getState();
    var starRec = s.dayStars[k] || null;
    var chDoneRec = s.chapterDone[k] || s.labDone[k] || null;
    var legacyPassed = false;
    if (hubUnitsState && typeof hubUnitsState === 'object') {
      var slot = null;
      if (typeof CURRICULUM_30 !== 'undefined' && Array.isArray(CURRICULUM_30)) {
        for (var i = 0; i < CURRICULUM_30.length; i++) {
          if (CURRICULUM_30[i].n === d) { slot = CURRICULUM_30[i]; break; }
        }
      }
      if (slot && slot.coreUnit && hubUnitsState[String(slot.coreUnit)] && hubUnitsState[String(slot.coreUnit)].st === 'done') {
        legacyPassed = true;
      }
    }
    var passed = Boolean((starRec && starRec.stars >= 1) || (chDoneRec && chDoneRec.done && (Number(chDoneRec.bestPct) || 0) >= PASS_DAY_PCT) || (chDoneRec && chDoneRec.done && chDoneRec.stars >= 1) || legacyPassed);
    var bestPct = Math.max(starRec ? Number(starRec.bestPct) || 0 : 0, chDoneRec ? Number(chDoneRec.bestPct) || 0 : 0);
    var stars = starRec ? Number(starRec.stars) || 0 : computeStarsForPct(bestPct);
    if (passed && stars < 1) stars = 1;
    return { dayNo: d, stars: stars, bestPct: bestPct, passed: passed };
  }
  function isDayUnlocked(dayNo, hubUnitsState) {
    var d = Math.max(1, Math.min(TOTAL_CHAPTERS, Math.floor(Number(dayNo) || 1)));
    if (d <= 1) return true;
    if (getDayProgress(d, hubUnitsState).passed) return true;
    return getDayProgress(d - 1, hubUnitsState).passed;
  }
  function getStreakFreezeInfo() {
    var s = getState();
    return { left: s.streakFreezes, max: 2, usedDays: Object.assign({}, s.freezeUsedDays) };
  }
  function consumeStreakFreeze(ymdKey) {
    var k = String(ymdKey || '');
    if (!k) return false;
    var s = getState();
    if (s.freezeUsedDays[k]) return true;
    if (s.streakFreezes <= 0) return false;
    s.streakFreezes -= 1;
    s.freezeUsedDays[k] = Date.now();
    saveState(s);
    return true;
  }
  function setTrack(track) {
    var s = getState();
    s.track = normalizeTrack(track);
    saveState(s);
    return s;
  }
  function setWorldFilter(filterId) {
    var s = getState();
    var f = normalizeFilter(filterId);
    s.worldFilter = f;
    s.archetypeFilter = f;
    saveState(s);
    return s;
  }
  function setArchetypeFilter(arch) {
    return setWorldFilter(arch);
  }
  function markNodeDone(unitNo, nodeId, score, total) {
    var s = getState();
    var u = String(Number(unitNo) || 1);
    var k = String(nodeId || 'A').toUpperCase();
    s.nodeDone[u] = s.nodeDone[u] || {};
    s.nodeDone[u][k] = { ok: true, score: Number(score) || 0, total: Number(total) || 0, at: Date.now() };
    saveState(s);
    return s.nodeDone[u];
  }
  function getNodeDone(unitNo) {
    var s = getState();
    return s.nodeDone[String(Number(unitNo) || 1)] || {};
  }
  function markChapterDone(chapterNo, score, total) {
    var s = getState();
    var u = String(Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1)));
    var sc = Number(score) || 0;
    var tt = Math.max(1, Number(total) || 1);
    var pct = Math.round((sc / tt) * 100);
    var stars = computeStarsForPct(pct);
    var prev = s.chapterDone[u] || { bestPct: 0, attempts: 0 };
    var rec = {
      done: true,
      bestPct: Math.max(Number(prev.bestPct) || 0, pct),
      lastPct: pct,
      stars: Math.max(Number(prev.stars) || 0, stars),
      score: sc,
      total: tt,
      attempts: (Number(prev.attempts) || 0) + 1,
      at: Date.now()
    };
    s.chapterDone[u] = rec;
    s.labDone[u] = rec;
    s.boosterDone[u] = rec;
    if (stars >= 1) {
      var prevStar = s.dayStars[u] || { stars: 0, bestPct: 0, passedAt: 0 };
      s.dayStars[u] = {
        stars: Math.max(Number(prevStar.stars) || 0, stars),
        bestPct: Math.max(Number(prevStar.bestPct) || 0, pct),
        lastPct: pct,
        passedAt: prevStar.passedAt || Date.now(),
        updatedAt: Date.now()
      };
    }
    saveState(s);
    scheduleVerification(Number(u), Date.now());
    return rec;
  }
  function markLabDone(chapterNo, score, total) {
    return markChapterDone(chapterNo, score, total);
  }

  /* ------------------------------------------------------------------ 4 Spiral Phases (30 Days Total) */
  var WORLDS = Object.freeze([
    {
      id: 'w1',
      num: 1,
      from: 1,
      to: 7,
      short: 'เฟส 1 · ปูฐาน & Speaking ไว (วันที่ 1–7 · A1–A2)',
      title: 'เฟส 1 · ปูฐานโครงสร้าง & Question–Response พื้นฐาน (วันที่ 1–7)',
      en: 'Foundation & Daily Question–Response',
      cefr: 'A1–A2',
      outcome: 'อ่านโครงประโยคออก เลือกชนิดคำและ Tense พื้นฐานแม่น ตอบ Question–Response ฉับไวและสแกนประกาศสั้นได้'
    },
    {
      id: 'w2',
      num: 2,
      from: 8,
      to: 15,
      short: 'เฟส 2 · Speaking 50% & Cloze ทำแต้ม (วันที่ 8–15 · A2+–B1)',
      title: 'เฟส 2 · พิชิต Speaking 50% & ไวยากรณ์ทำแต้ม Cloze (วันที่ 8–15)',
      en: 'Speaking 50% & High-ROI Cloze Grammar',
      cefr: 'A2+–B1',
      outcome: 'เก็บคะแนน Speaking บทสนทนาสั้น–ยาว ควบคู่ Text Completion โครงสร้างซับซ้อนได้แม่นยำ'
    },
    {
      id: 'w3',
      num: 3,
      from: 16,
      to: 22,
      short: 'เฟส 3 · ศัพท์ใช้จริง คำเชื่อม & Reading (วันที่ 16–22 · B1+–B2)',
      title: 'เฟส 3 · คำเชื่อม ศัพท์ปราบเซียน & อ่านบทความจริง 6 แนว (วันที่ 16–22)',
      en: 'Connectors, Active Vocab & Genre Reading',
      cefr: 'B1+–B2',
      outcome: 'คุมคำเชื่อมพลิกเกม ศัพท์ความหมายรอง Phrasal Verbs และแกะบทความจริงครบ 6 แนวคำถามยอดฮิต'
    },
    {
      id: 'w4',
      num: 4,
      from: 23,
      to: 30,
      short: 'เฟส 4 · ปราบกับดัก 75→90+ & สนามจริง (วันที่ 23–30 · B2+)',
      title: 'เฟส 4 · ปราบกับดักแยกคะแนน 75→90+ ซ่อมจุดอ่อน & ไฟนอลบอส (วันที่ 23–30)',
      en: 'Distractor Autopsy, Personal Repair & Full Mock',
      cefr: 'B2+',
      outcome: 'ปราบข้อสอบแยกคะแนนสูง (Paraphrase, Tone/Inference, 2-Choice Showdown) ซ่อมจุดอ่อน และคุมเวลา 60 ข้อ/60 นาที'
    }
  ]);

  var WORLD_BY_ID = Object.create(null);
  WORLDS.forEach(function (w) { WORLD_BY_ID[w.id] = w; });

  /* ------------------------------------------------------------------ 4 Chapter Archetypes */
  var ARCHETYPES = Object.freeze({
    vocab: {
      id: 'vocab',
      code: 'VOCAB-CORE',
      label: 'คลังศัพท์ปราบเซียน',
      short: 'สายศัพท์',
      desc: 'เน้นคำศัพท์ออกบ่อย คำหลายความหมาย และคู่คำสับสนที่มักเจอในช้อยส์เดียวกัน'
    },
    speaking: {
      id: 'speaking',
      code: 'SPEAKING-SPRINT',
      label: 'Speaking 50%',
      short: 'สาย Speaking',
      desc: 'เน้นบทสนทนา 30 ข้อแรก สำนวนสั้น ระดับความสุภาพ และการตอบรับตามสถานการณ์'
    },
    cloze: {
      id: 'cloze',
      code: 'CLOZE-SURGERY',
      label: 'Text Completion',
      short: 'สาย Cloze',
      desc: 'เน้นสูตรมองหน้า–หลังช่องว่าง 5 วินาที ตัวเชื่อม และโครงสร้างช่วยตัดช้อยส์ไว'
    },
    reading: {
      id: 'reading',
      code: 'PASSAGE-MASTER',
      label: 'Reading ตามแนว',
      short: 'สาย Reading',
      desc: 'เน้นสแกนหลักฐาน เทียบการถอดความ จับน้ำเสียง และอ่านเร็วภายใต้เวลาจริง'
    }
  });

  /* ------------------------------------------------------------------ 6 Official TGAT1 Reading Genres */
  var READING_GENRES = Object.freeze([
    { id: 'functional', label: 'ประกาศ · อีเมล · โฆษณา', en: 'Functional Notices & Emails', tip: 'สแกนวันเวลา เงื่อนไข และข้อยกเว้นก่อนเสมอ เก็บคะแนนไวสุดในห้องสอบ' },
    { id: 'environment', label: 'สิ่งแวดล้อมและพลังงาน', en: 'Environment & Sustainability', tip: 'จับโครงสร้าง ปัญหา → สาเหตุ → ผลกระทบ → ทางออก' },
    { id: 'health', label: 'สุขภาพ โภชนาการ และวิทย์', en: 'Health, Medicine & Science', tip: 'ระวังตัวลวงสลับ “สาเหตุ” กับ “ความสัมพันธ์” และคำสุดโต่ง always/never' },
    { id: 'psychology', label: 'จิตวิทยา พฤติกรรม การศึกษา', en: 'Psychology & Education', tip: 'จับข้อสรุปของนักวิจัยและตัวอย่างเปรียบเทียบ 2 กลุ่ม' },
    { id: 'tech_biz', label: 'เทคโนโลยี เศรษฐกิจ การทำงาน', en: 'Tech, Work & Economy', tip: 'มองคำเชื่อมเปรียบเทียบอดีต–ปัจจุบัน และข้อดี–ข้อจำกัด' },
    { id: 'opinion', label: 'บทความวิเคราะห์และทัศนคติ', en: 'Opinion, Tone & Inference', tip: 'ดูคำคุณศัพท์/กริยาวิเศษณ์บอกอารมณ์ผู้เขียนเพื่อตอบข้อ Tone & Attitude' }
  ]);

  function classifyReadingGenre(passage) {
    if (!passage) return 'functional';
    if (passage.functional) return 'functional';
    var blob = (String(passage.genre || '') + ' ' + String(passage.title || '') + ' ' + String(passage.format || '')).toLowerCase();
    if (/email|notice|poster|ad|schedule|memo|announcement|ประกาศ|อีเมล|โฆษณา|ตาราง|functional/.test(blob)) return 'functional';
    if (/envir|climate|plastic|ocean|forest|energy|solar|recycl|bat|wildlife|mangrove|fashion|cooling roof|สิ่งแวดล้อม|พลังงาน/.test(blob)) return 'environment';
    if (/health|sleep|diet|food|medic|brain|stress|disease|scien|สุขภาพ|วิทย์|แพทย์/.test(blob)) return 'health';
    if (/psych|study|school|student|learn|educat|habit|memory|behavior|resilience|focus|competence|จิตวิทยา|การศึกษา/.test(blob)) return 'psychology';
    if (/tech|ai|digital|work|office|econom|market|business|remote|startup|เทคโนโลยี|ธุรกิจ|เศรษฐกิจ/.test(blob)) return 'tech_biz';
    return 'opinion';
  }

  /* ------------------------------------------------------------------ Grammar-for-Cloze 5-Sec Formulas */
  var CLOZE_FORMULAS = Object.freeze({
    'tc.word-form': {
      before: 'a / an / the / adj. / prep. + ___ หรือ S + ___ + O',
      after: 'เช็กคำหลังช่องว่าเป็น N หรือ V แล้วลงท้าย Suffix (-tion/-ment = N, -ive/-ous/-al = Adj, -ly = Adv)',
      elim: 'ตัดช้อยส์ที่ชนิดคำ (POS) ผิดตำแหน่งทิ้งทันที 2 ข้อภายใน 3 วินาที'
    },
    'tc.tense': {
      before: 'หาคำบอกเวลา (since/for/by 2030/yesterday/currently) และกริยาอีกฝั่งของประโยค',
      after: 'เช็กว่าประธานทำเอง (Active) หรือถูกกระทำ (Passive: be + V.3)',
      elim: 'ตัด Tense ที่ขัดกับแกนเวลาของย่อหน้าทิ้งก่อนเสมอ'
    },
    'tc.passive': {
      before: 'ดูประธานหน้าช่องว่าเป็น “สิ่งของ/นโยบาย/รายงาน” ที่ทำกริยาเองไม่ได้หรือไม่',
      after: 'หลังช่องไม่มีกรรมตรง (มักตามด้วย by / in / to / เพื่อขยาย)',
      elim: 'ถ้าขาด V.to be + V.3 หรือใส่ V-ing โดดๆ ให้ตัดทิ้งทันที'
    },
    'tc.agreement': {
      before: 'ตัดส่วนขยายหลัง of / in / with / including ออกเพื่อหาประธานตัวจริง',
      after: 'ประธานเอกพจน์ → กริยาเติม s / is / has · พหูพจน์ → are / have',
      elim: 'ระวัง A number of (พหูพจน์) vs The number of (เอกพจน์)'
    },
    'tc.connector': {
      before: 'เช็กความหมายหน้า-หลังช่อง (ขัดแย้ง / เหตุ-ผล / เสริม / เงื่อนไข)',
      after: 'หลังช่องเป็น ประโยค (S+V) → although/because · เป็น นาม/V-ing → despite/because of',
      elim: 'ตัดตัวเชื่อมที่โครงสร้างผิด (เช่น despite + S+V) ออกก่อนค่อยแปล'
    },
    'tc.conditional': {
      before: 'ดูโครงสร้างกริยาใน Clause อีกฝั่ง (will / would / would have V.3)',
      after: 'Type 1: V.1 ↔ will · Type 2: V.2 ↔ would · Type 3: had V.3 ↔ would have V.3',
      elim: 'ตัดช้อยส์ที่ใส่ will/would ซ้ำในฝั่ง if-clause'
    },
    'tc.relative': {
      before: 'ดูคำนามหน้าช่อง (คน → who/whose · สิ่งของ → which · สถานที่ครบประโยค → where)',
      after: 'ถ้าหลังช่องเป็น คำนามเจ้าของ (___ proposal) → ใช้ whose ทันที',
      elim: 'ห้ามใช้ that หลังเครื่องหมายจุลภาค (,) เด็ดขาด'
    },
    'tc.participle': {
      before: 'ดูว่าประโยคหลักมีกริยาแท้ครบแล้วหรือยัง ถ้าครบแล้ว ช่องว่างต้องเป็นส่วนขยาย (V-ing / V.3)',
      after: 'ประธานทำเอง → V-ing · ประธานถูกกระทำ → V.3',
      elim: 'ตัดช้อยส์ที่เป็นกริยาแท้ซ้อนกันโดยไม่มีคำเชื่อม'
    },
    'tc.gerund-inf': {
      before: 'ดูกริยาหรือบุพบทหน้าช่อง: enjoy/avoid/suggest/prep. + V-ing · decide/plan/manage + to V.1',
      after: 'ระวัง look forward to / be used to / committed to + V-ing (to เป็นบุพบท!)',
      elim: 'ตัด to + V.1 ทิ้งทันทีถ้าหน้าช่องเป็น Preposition (in/on/at/for/of/by/without)'
    },
    'tc.modal': {
      before: 'ดูบริบทความจำเป็น/คาดเดา (must/should/might) และเวลา (อดีตใช้ modal + have V.3)',
      after: 'หลัง Modal Verb ต้องตามด้วย V.infinitive ไม่ผัน (หรือ be + V.3)',
      elim: 'ตัด Modal ที่ตามด้วย to หรือเติม s/ed ทิ้งทันที'
    },
    'tc.compare': {
      before: 'มองหา than (ขั้นกว่า -er/more) · the + ___ + in/of (ขั้นสุด -est/most) · as ___ as',
      after: 'โครงสร้าง The more..., the more... (ยิ่ง...ก็ยิ่ง...)',
      elim: 'ตัดการซ้อนขั้นกว่า (more better / more easier) ทิ้งทันที'
    },
    'tc.preposition': {
      before: 'มองคำหน้าช่องเป็นก้อน Collocation (interested in, depend on, result in/from)',
      after: 'ดูนาม/เวลา/สถานที่หลังช่อง (at + เวลาเป๊ะ · on + วัน · in + เดือน/ปี)',
      elim: 'อย่าแปลบุพบทตรงตัวจากภาษาไทย (discuss ไม่ใช้ about · marry ไม่ใช้ with)'
    },
    'tc.vocab': {
      before: 'หาคำใบ้โทนบวก/ลบ และคำเชื่อมความหมาย (and/but/however/therefore) ในประโยคเดียวกัน',
      after: 'เช็ก Collocation คำที่มักจับคู่กับคำนาม/กริยาข้างเคียง',
      elim: 'ตัดคำที่โทนความหมายตรงข้ามกับทิศทางประโยคออกก่อน'
    },
    default: {
      before: 'สแกน 3 คำหน้าช่องและ 3 คำหลังช่องเพื่อระบุชนิดคำ (POS) และโครงสร้าง S–V ก่อนแปล',
      after: 'อ่านซ้ำทั้งประโยคหลังเติมคำเพื่อตรวจความสอดคล้องของความหมายและโทน',
      elim: 'ตัดช้อยส์ที่ผิดไวยากรณ์หรือผิดโทน 2 ข้อแรก แล้วเทียบ 2 ข้อสุดท้าย'
    }
  });

  function getClozeFormulaForConcepts(concepts) {
    var list = Array.isArray(concepts) ? concepts : [];
    for (var i = 0; i < list.length; i++) {
      var c = String(list[i] || '');
      if (CLOZE_FORMULAS[c]) return Object.assign({ fam: c }, CLOZE_FORMULAS[c]);
      if (/wordform|pos/.test(c)) return Object.assign({ fam: 'tc.word-form' }, CLOZE_FORMULAS['tc.word-form']);
      if (/present|past|perfect|future|tense/.test(c)) return Object.assign({ fam: 'tc.tense' }, CLOZE_FORMULAS['tc.tense']);
      if (/agree/.test(c)) return Object.assign({ fam: 'tc.agreement' }, CLOZE_FORMULAS['tc.agreement']);
      if (/passive/.test(c)) return Object.assign({ fam: 'tc.passive' }, CLOZE_FORMULAS['tc.passive']);
      if (/modal/.test(c)) return Object.assign({ fam: 'tc.modal' }, CLOZE_FORMULAS['tc.modal']);
      if (/gerinf/.test(c)) return Object.assign({ fam: 'tc.gerund-inf' }, CLOZE_FORMULAS['tc.gerund-inf']);
      if (/relative/.test(c)) return Object.assign({ fam: 'tc.relative' }, CLOZE_FORMULAS['tc.relative']);
      if (/cond/.test(c)) return Object.assign({ fam: 'tc.conditional' }, CLOZE_FORMULAS['tc.conditional']);
      if (/compare/.test(c)) return Object.assign({ fam: 'tc.compare' }, CLOZE_FORMULAS['tc.compare']);
      if (/prep/.test(c)) return Object.assign({ fam: 'tc.preposition' }, CLOZE_FORMULAS['tc.preposition']);
      if (/contrast|cause|coord|sub|connect|signal/.test(c)) return Object.assign({ fam: 'tc.connector' }, CLOZE_FORMULAS['tc.connector']);
      if (/vo\.|vocab|colloc|phrasal/.test(c)) return Object.assign({ fam: 'tc.vocab' }, CLOZE_FORMULAS['tc.vocab']);
    }
    return Object.assign({ fam: 'default' }, CLOZE_FORMULAS.default);
  }

  /* ------------------------------------------------------------------ Exam Choice-Cluster Bank */
  var EXAM_CHOICE_CLUSTERS = Object.freeze([
    {
      id: 'trend-up-down',
      title: 'ตระกูลแนวโน้ม ขึ้น / ลง / แกว่งตัว',
      en: 'Trend & Change Verbs',
      category: 'Reading & Text Completion',
      words: [
        { w: 'surge', th: 'พุ่งสูงขึ้นอย่างรวดเร็ว', tone: '+' },
        { w: 'soar', th: 'ทะยานสูงขึ้นมาก', tone: '+' },
        { w: 'plummet', th: 'ดิ่งลงฮวบฮาบ', tone: '-' },
        { w: 'dwindle', th: 'ค่อยๆ ลดน้อยลงจนแทบหมด', tone: '-' },
        { w: 'fluctuate', th: 'ผันผวน ขึ้นๆ ลงๆ', tone: '~' }
      ],
      stem: 'After the sudden fuel shortage, domestic airfare prices began to ___ by nearly 40 percent within a week.',
      opts: ['surge', 'dwindle', 'plummet', 'decline'],
      ans: 0,
      why: 'น้ำมันขาดแคลนอย่างฉับพลัน → ราคาตั๋วต้องพุ่งสูงขึ้นเร็ว = surge (ส่วน dwindle/plummet/decline แปลว่าลดลงทั้งหมด)'
    },
    {
      id: 'support-oppose',
      title: 'ตระกูลสนับสนุน / คัดค้าน / หักล้าง',
      en: 'Stance & Argument Verbs',
      category: 'Reading Attitude & Cloze',
      words: [
        { w: 'advocate', th: 'สนับสนุนอย่างเปิดเผย', tone: '+' },
        { w: 'endorse', th: 'รับรอง / เห็นชอบอย่างเป็นทางการ', tone: '+' },
        { w: 'refute', th: 'หักล้างด้วยหลักฐาน', tone: '-' },
        { w: 'undermine', th: 'บั่นทอน / ทำให้ลดความน่าเชื่อถือ', tone: '-' }
      ],
      stem: 'The new clinical data completely ___ the earlier claim that the supplement cured chronic fatigue.',
      opts: ['endorsed', 'advocated', 'refuted', 'promoted'],
      ans: 2,
      why: 'ข้อมูลใหม่ขัดแย้งและหักล้างคำกล่าวอ้างเดิมอย่างสิ้นเชิง → refuted (ส่วน endorsed/advocated/promoted เป็นโทนสนับสนุนทั้งหมด)'
    },
    {
      id: 'cause-result',
      title: 'ตระกูลเหตุและผล (Cause & Effect Spine)',
      en: 'Causation Verbs & Phrases',
      category: 'Discourse & Text Completion',
      words: [
        { w: 'trigger', th: 'กระตุ้นให้เกิด (เหตุ → ผล)', tone: '→' },
        { w: 'result in', th: 'ส่งผลให้เกิด (เหตุ → ผล)', tone: '→' },
        { w: 'stem from', th: 'มีต้นตอมาจาก (ผล ← เหตุ)', tone: '←' },
        { w: 'attribute to', th: 'ระบุว่าเป็นผลมาจาก (ผล ← เหตุ)', tone: '←' }
      ],
      stem: 'Researchers noted that the sharp drop in urban bee populations primarily ___ habitat loss and pesticide overuse.',
      opts: ['results in', 'stems from', 'triggers', 'leads to'],
      ans: 1,
      why: 'หน้าช่องคือ “ผล” (ประชากรผึ้งลดลง) หลังช่องคือ “สาเหตุ” (สูญเสียถิ่นอาศัย) → ต้องใช้ stems from (มีต้นตอมาจาก)'
    },
    {
      id: 'confusable-verbs',
      title: 'คู่คำหน้าตาคล้ายกัน (Confusable Traps)',
      en: 'High-Frequency Confusable Pairs',
      category: 'Vocab & Cloze Traps',
      words: [
        { w: 'adapt', th: 'ปรับตัวให้เข้ากับ (a = adjust)', tone: 'v.' },
        { w: 'adopt', th: 'รับมาใช้ / รับเลี้ยง (o = option)', tone: 'v.' },
        { w: 'affect', th: 'ส่งผลกระทบ (v.)', tone: 'v.' },
        { w: 'effect', th: 'ผลกระทบ (n.)', tone: 'n.' }
      ],
      stem: 'To reduce plastic waste, the university decided to ___ a zero-single-use policy starting next semester.',
      opts: ['adapt', 'adopt', 'adept', 'afford'],
      ans: 1,
      why: 'รับนโยบายมาบังคับใช้ = adopt (ส่วน adapt = ปรับตัว, adept = เชี่ยวชาญ adj.)'
    },
    {
      id: 'polysemy-exam',
      title: 'ศัพท์พื้นฐานความหมายรองระดับ TGAT1',
      en: 'Academic Polysemy Traps',
      category: 'Polysemy & Reading',
      words: [
        { w: 'address', th: 'จัดการแก้ไขปัญหา (ไม่ใช่ที่อยู่)', tone: 'v.' },
        { w: 'measure', th: 'มาตรการ (ไม่ใช่แค่วัดขนาด)', tone: 'n.' },
        { w: 'account for', th: 'คิดเป็นสัดส่วน / อธิบายสาเหตุ', tone: 'phr.' },
        { w: 'conduct', th: 'ดำเนินการวิจัย/สำรวจ', tone: 'v.' }
      ],
      stem: 'City planners announced urgent ___ to address severe flooding along the riverside district.',
      opts: ['addresses', 'measures', 'accounts', 'conducts'],
      ans: 1,
      why: 'ประกาศ “มาตรการเร่งด่วน” เพื่อจัดการปัญหาน้ำท่วม → urgent measures'
    },
    {
      id: 'severity-degree',
      title: 'ตระกูลระดับความรุนแรงและปริมาณ',
      en: 'Degree & Quantity Modifiers',
      category: 'Text Completion & Reading',
      words: [
        { w: 'scarce', th: 'ขาดแคลน หายาก', tone: '-' },
        { w: 'abundant', th: 'อุดมสมบูรณ์ มีมากมาย', tone: '+' },
        { w: 'negligible', th: 'น้อยนิดจนแทบไม่ส่งผล', tone: '~' },
        { w: 'substantial', th: 'มีนัยสำคัญ จำนวนมาก', tone: '+' }
      ],
      stem: 'Although the battery lasts slightly longer, the weight difference between the two models is ___, at less than two grams.',
      opts: ['substantial', 'abundant', 'negligible', 'severe'],
      ans: 2,
      why: 'น้ำหนักต่างกันน้อยกว่า 2 กรัม (น้อยมากจนแทบไม่รู้สึก) → negligible'
    },
    {
      id: 'contrast-connectors',
      title: 'ตระกูลคำเชื่อมขัดแย้งพลิกเกม',
      en: 'Contrast & Concession Spine',
      category: 'Discourse Spine',
      words: [
        { w: 'nevertheless', th: 'อย่างไรก็ตาม (เชื่อมข้ามประโยค)', tone: '⇄' },
        { w: 'whereas', th: 'ในขณะที่ (เปรียบเทียบ 2 ฝั่งต่างกัน)', tone: '⇄' },
        { w: 'despite', th: 'แม้ว่า (+ คำนาม / V-ing เท่านั้น)', tone: '⇄' },
        { w: 'although', th: 'แม้ว่า (+ S + V เท่านั้น)', tone: '⇄' }
      ],
      stem: '___ the heavy rainfall throughout the morning, the outdoor charity marathon attracted over 3,000 runners.',
      opts: ['Although', 'Despite', 'However', 'Whereas'],
      ans: 1,
      why: 'หลังช่องเป็นกลุ่มคำนาม “the heavy rainfall” (ไม่มีกริยาแท้) → ใช้ Despite เท่านั้น'
    },
    {
      id: 'tone-adjectives',
      title: 'ตระกูลคำคุณศัพท์บอกทัศนคติ (Tone & Attitude)',
      en: 'Author Tone & Attitude Words',
      category: 'Reading Higher-Order',
      words: [
        { w: 'skeptical', th: 'กังขา ไม่ปักใจเชื่อ', tone: '-' },
        { w: 'optimistic', th: 'มองโลกในแง่ดี มีความหวัง', tone: '+' },
        { w: 'cautious', th: 'ระมัดระวัง รอบคอบ', tone: '~' },
        { w: 'indifferent', th: 'เฉยเมย ไม่ใส่ใจ', tone: '~' }
      ],
      stem: 'While the author praises the convenience of AI tutors, she warns against replacing human teachers too quickly. Her tone is best described as ___.',
      opts: ['indifferent', 'cautious', 'hostile', 'humorous'],
      ans: 1,
      why: 'ชมข้อดีแต่เตือนให้ระวังไม่เร่งรีบเกินไป = cautious (รอบคอบ/ระมัดระวัง)'
    }
  ]);

  /* ------------------------------------------------------------------ Thai-L1 Trap Detox Bank (Ch 48) */
  var THAI_L1_TRAPS = Object.freeze([
    {
      id: 'l1-01', c: 'tc.preposition', tag: 'Thai-L1 Detox · ห้ามใส่บุพบทซ้ำ',
      ctx: 'คนไทยมักแปล “ปรึกษาหารือเกี่ยวกับ...” เป็น discuss about (ผิด! discuss มีความหมาย “เกี่ยวกับ” ในตัวแล้ว)',
      stem: 'The student council met yesterday to ___ the new library opening hours.',
      opts: ['discuss', 'discuss about', 'discussing about', 'discussed on'],
      ans: 0,
      why: 'discuss เป็นสกรรมกริยา (Transitive Verb) ตามด้วยกรรมตรงทันที ห้ามใส่ about'
    },
    {
      id: 'l1-02', c: 'tc.connector', tag: 'Thai-L1 Detox · ห้ามใส่ Although คู่กับ But',
      ctx: 'ภาษาไทยพูดว่า “ถึงแม้ว่า...แต่...” แต่ในภาษาอังกฤษห้ามใช้ Although และ but ในประโยคเดียวกัน',
      stem: 'Although the exam seemed challenging at first, ___ managed to finish five minutes early.',
      opts: ['but Maya', 'Maya', 'however Maya', 'yet Maya'],
      ans: 1,
      why: 'มี Although เชื่อมประโยคแล้ว ห้ามเติม but/however/yet ซ้ำหน้าประโยคหลัก'
    },
    {
      id: 'l1-03', c: 'tc.gerund-inf', tag: 'Thai-L1 Detox · look forward to + V-ing',
      ctx: 'เห็น to แล้วเผลอใส่ V.1 แต่ใน look forward to / be used to / object to คำว่า to เป็น Preposition!',
      stem: 'We are looking forward to ___ your team at the national science fair next Friday.',
      opts: ['meet', 'meeting', 'met', 'be met'],
      ans: 1,
      why: 'look forward to ต้องตามด้วย V-ing หรือคำนามเสมอ → meeting'
    },
    {
      id: 'l1-04', c: 'tc.connector', tag: 'Thai-L1 Detox · Despite ไม่ตามด้วย of',
      ctx: 'สับสนระหว่าง in spite of กับ despite จนเผลอเลือก despite of',
      stem: '___ several technical delays, the livestream attracted more than twelve thousand viewers.',
      opts: ['Despite of', 'Despite', 'Although', 'In spite'],
      ans: 1,
      why: 'ใช้ Despite + คำนาม (ห้ามมี of) หรือ In spite of + คำนาม (ต้องมี of)'
    },
    {
      id: 'l1-05', c: 'tc.gerund-inf', tag: 'Thai-L1 Detox · suggest + V-ing (ไม่ใช้ suggest someone to)',
      ctx: 'คนไทยมักแปล “แนะนำให้เขาไป...” เป็น suggest him to go (ผิดไวยากรณ์อังกฤษ!)',
      stem: 'The advisor suggested ___ a short mock test every Sunday morning.',
      opts: ['us to take', 'taking', 'to take', 'for taking'],
      ans: 1,
      why: 'suggest ตามด้วย V-ing (หรือ that + S + V.inf) ห้ามใช้ suggest + คน + to V.1'
    },
    {
      id: 'l1-06', c: 'tc.participle', tag: 'Thai-L1 Detox · -ed (รู้สึก) vs -ing (น่า...)',
      ctx: 'สับสนระหว่าง boring (น่าเบื่อ) กับ bored (รู้สึกเบื่อ)',
      stem: 'Many high schoolers felt genuinely ___ after hearing the astronaut’s keynote speech.',
      opts: ['inspiring', 'inspired', 'inspire', 'inspiration'],
      ans: 1,
      why: 'ประธานคือนักเรียน “รู้สึกได้รับแรงบันดาลใจ” ใช้ -ed (inspired) ส่วนตัวสุนทรพจน์คือ inspiring'
    },
    {
      id: 'l1-07', c: 'tc.vocab', tag: 'Thai-L1 Detox · Almost vs Most',
      ctx: 'แปล “เกือบทุกคน” ผิดเป็น almost students (ผิด! almost เป็น adv. ขยาย all/every ไม่ใช่นามตรงๆ)',
      stem: '___ students in the survey reported studying with flashcards at least three times a week.',
      opts: ['Almost', 'Most', 'Almost of', 'Mostly'],
      ans: 1,
      why: 'หน้านามพหูพจน์โดยไม่มี all/every ใช้ Most students (ถ้าจะใช้ almost ต้องเป็น Almost all students)'
    },
    {
      id: 'l1-08', c: 'tc.vocab', tag: 'Thai-L1 Detox · Borrow (ยืมมา) vs Lend (ให้ยืม)',
      ctx: 'คนไทยใช้คำว่า “ยืม” คำเดียว แต่ภาษาอังกฤษแยกทิศทางชัด: borrow from vs lend to',
      stem: 'Could you ___ me your charger for ten minutes? My phone is down to two percent.',
      opts: ['borrow', 'lend', 'loan from', 'rent from'],
      ans: 1,
      why: 'ให้ฉันยืม = lend me (ทิศทางออกจากคุณมาหาฉัน) ส่วน borrow = ขอยืมมาจากอีกฝ่าย (Can I borrow your charger?)'
    }
  ]);

  /* ------------------------------------------------------------------ 14 Dedicated Exam Mastery Labs */
  var LAB_SPECS = Object.freeze({
    polysemy: {
      cefr: 'B1–B2', archetype: 'vocab', readingGenre: 'opinion', paretoRank: 6, fastTrack: true, minutes: 24,
      scoreValue: { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' },
      title: 'Polysemy Lab: ศัพท์คุ้นตาแต่ความหมายรองออกสอบจริง',
      en: 'High-Frequency Polysemy & Academic Secondary Senses',
      obj: ['แยกความหมายรองที่ออกสอบจริงของคำพื้นฐาน (address, measure, subject, account for, conduct)', 'ไม่โดนตัวลวงที่แปลความหมายชั้นประถมมาหลอกใน Text Completion'],
      concepts: ['tc.vocab', 'rc.vocab'], idiomFns: [], structFams: ['tc.vocab'], vocabGroup: 'polysemy',
      clozeFormula: getClozeFormulaForConcepts(['tc.vocab'])
    },
    'choice-cluster': {
      cefr: 'B1–B2', archetype: 'vocab', readingGenre: 'tech_biz', paretoRank: 8, fastTrack: true, minutes: 24,
      scoreValue: { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' },
      title: 'Choice-Cluster & Confusable Lab: แยกตระกูลช้อยส์คู่ปรับใน 3 วิ',
      en: 'Exam Distractor Clusters & Confusable Word Twins',
      obj: ['จำศัพท์เป็นชุดคู่ปรับที่มักอยู่ช้อยส์ A–D ข้อเดียวกัน (surge/plummet/dwindle, adapt/adopt)', 'ตัดช้อยส์โทนตรงข้ามทิ้งได้ใน 3 วินาทีแม้ไม่รู้ความหมายทุกคำ'],
      concepts: ['tc.vocab', 'tc.collocation', 'rc.tone'], idiomFns: [], structFams: ['tc.compare', 'tc.word-form'], vocabGroup: 'cluster',
      clozeFormula: getClozeFormulaForConcepts(['tc.vocab'])
    },
    'speak-workplace': {
      cefr: 'A2–B1', archetype: 'speaking', readingGenre: 'functional', paretoRank: 1, fastTrack: true, minutes: 22,
      scoreValue: { minQ: 5, maxQ: 7, minPts: 8.3, maxPts: 11.6, label: '5–7 ข้อ (+8.3–11.6 คะแนน)' },
      title: 'Speaking: ที่ทำงาน บริการ นัดหมาย & ขอความช่วยเหลือสุภาพ',
      en: 'Workplace, Service & Polite Requests Speaking Sprint',
      obj: ['ตอบคำขอร้อง ปฏิเสธอย่างสุภาพ และเลื่อนนัดได้อย่างเป็นธรรมชาติ', 'แก้กับดัก Would you mind / Could you possibly ใน 5 วินาที'],
      concepts: ['qr.request', 'conv.short', 'qr.social'], idiomFns: ['request', 'decline', 'plan'], structFams: ['tc.modal'], vocabGroup: 'speaking',
      clozeFormula: getClozeFormulaForConcepts(['tc.modal'])
    },
    'speak-campus': {
      cefr: 'A2–B1', archetype: 'speaking', readingGenre: 'functional', paretoRank: 2, fastTrack: true, minutes: 22,
      scoreValue: { minQ: 5, maxQ: 7, minPts: 8.3, maxPts: 11.6, label: '5–7 ข้อ (+8.3–11.6 คะแนน)' },
      title: 'Speaking: มหาวิทยาลัย การเดินทาง & แก้ปัญหาเฉพาะหน้า',
      en: 'Campus, Travel & Everyday Crisis Speaking Sprint',
      obj: ['เก็บคะแนนเต็มบทสนทนายาว (Long Conversation) ในชีวิตประจำวัน', 'ใช้สำนวนปลอบใจ แสดงความเห็นใจ และตอบรับได้แม่นยำ'],
      concepts: ['conv.long', 'qr.social', 'qr.info'], idiomFns: ['agree', 'support', 'social'], structFams: ['tc.tense'], vocabGroup: 'speaking',
      clozeFormula: getClozeFormulaForConcepts(['tc.tense'])
    },
    'speak-idioms': {
      cefr: 'B1–B1+', archetype: 'speaking', readingGenre: 'opinion', paretoRank: 5, fastTrack: true, minutes: 24,
      scoreValue: { minQ: 4, maxQ: 6, minPts: 6.6, maxPts: 10.0, label: '4–6 ข้อ (+6.6–10.0 คะแนน)' },
      title: 'Speaking: สำนวนสั้น 2–4 คำ น้ำเสียงประชด & ระดับความสุภาพ',
      en: 'Short Idiomatic Reactions, Sarcasm & Register Mastery',
      obj: ['จำขาดสำนวนตอบกลับสั้นที่ออกซ้ำทุกปี (Tell me about it / Couldn’t agree more / Beats me)', 'จับระดับความสุภาพ Formal vs Informal ไม่ให้เลือกช้อยส์หยาบหรือแข็งเกินไป'],
      concepts: ['qr.social', 'conv.short', 'conv.long'], idiomFns: ['opinion', 'report'], structFams: ['tc.tag'], vocabGroup: 'phrasal',
      clozeFormula: getClozeFormulaForConcepts(['tc.vocab'])
    },
    'read-functional': {
      cefr: 'A2–B1', archetype: 'reading', readingGenre: 'functional', paretoRank: 3, fastTrack: true, minutes: 22,
      scoreValue: { minQ: 4, maxQ: 5, minPts: 6.5, maxPts: 8.3, label: '4–5 ข้อ (+6.5–8.3 คะแนน)' },
      title: 'Functional Reading: สแกนประกาศ อีเมล โฆษณา & ตารางใน 4 นาที',
      en: 'Functional Texts Speed-Scan: Emails, Notices & Ads',
      obj: ['เก็บ 5 ข้อแรกของพาร์ท Reading ให้ไวที่สุดใน 4 นาที', 'สแกนวันเวลา เงื่อนไข ข้อยกเว้น และช่องทางติดต่อโดยไม่อ่านทุกคำ'],
      concepts: ['rc.detail', 'rc.purpose', 'rc.inference'], idiomFns: [], structFams: ['tc.preposition', 'tc.article-quant'], vocabGroup: 'functional',
      clozeFormula: getClozeFormulaForConcepts(['tc.preposition'])
    },
    'read-env-health': {
      cefr: 'B1+–B2', archetype: 'reading', readingGenre: 'environment', paretoRank: 12, fastTrack: true, minutes: 28,
      scoreValue: { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' },
      title: 'Genre Reading: สิ่งแวดล้อม พลังงาน สุขภาพ & วิทยาศาสตร์',
      en: 'Genre Reading Mastery: Environment, Health & Science',
      obj: ['ฝึกอ่านบทความแนววิทยาศาสตร์/สิ่งแวดล้อมด้วยสูตร ปัญหา → สาเหตุ → ทางแก้', 'จับคำถอดความ (Paraphrase) และตัดตัวลวงสุดโต่ง'],
      concepts: ['rc.detail', 'rc.main', 'rc.vocab'], idiomFns: [], structFams: ['tc.passive', 'tc.connector'], vocabGroup: 'env_health',
      clozeFormula: getClozeFormulaForConcepts(['tc.passive'])
    },
    'read-psych-tech': {
      cefr: 'B1+–B2', archetype: 'reading', readingGenre: 'psychology', paretoRank: 13, fastTrack: false, minutes: 28,
      scoreValue: { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' },
      title: 'Genre Reading: จิตวิทยา การศึกษา เทคโนโลยี & เศรษฐกิจ',
      en: 'Genre Reading Mastery: Psychology, Education & Digital Economy',
      obj: ['ฝึกแกะบทความวิจัยพฤติกรรมและเทรนด์การทำงานยุคใหม่ภายใต้เวลาจริง', 'จับข้อสรุปเปรียบเทียบ 2 กลุ่มทดลองและหาประโยคหลักฐานก่อนเลือกช้อยส์'],
      concepts: ['rc.main', 'rc.detail', 'rc.inference'], idiomFns: [], structFams: ['tc.structure', 'tc.relative'], vocabGroup: 'psych_tech',
      clozeFormula: getClozeFormulaForConcepts(['tc.relative'])
    },
    'read-tone-infer': {
      cefr: 'B2', archetype: 'reading', readingGenre: 'opinion', paretoRank: 9, fastTrack: true, minutes: 28,
      scoreValue: { minQ: 4, maxQ: 6, minPts: 6.6, maxPts: 10.0, label: '4–6 ข้อ (+6.6–10.0 คะแนน)' },
      title: 'Higher-Order Reading: น้ำเสียง ทัศนคติ & อนุมาน (Tone & Inference)',
      en: 'Higher-Order Reading: Tone, Purpose, Inference & Editorials',
      obj: ['พิชิตข้อสอบแยกคะแนนสูง (75→90+): Inference, Author’s Tone และ Purpose', 'ทำบทความยาว 4 ย่อหน้าครบชุดภายใต้เกณฑ์ 1 นาที/ข้อ'],
      concepts: ['rc.inference', 'rc.tone', 'rc.purpose', 'rc.attitude'], idiomFns: [], structFams: ['tc.connector', 'tc.inversion'], vocabGroup: 'opinion',
      clozeFormula: getClozeFormulaForConcepts(['tc.connector'])
    },
    'cloze-surgery': {
      cefr: 'B1+–B2', archetype: 'cloze', readingGenre: 'tech_biz', paretoRank: 7, fastTrack: true, minutes: 26,
      scoreValue: { minQ: 5, maxQ: 7, minPts: 8.3, maxPts: 11.6, label: '5–7 ข้อ (+8.3–11.6 คะแนน)' },
      title: '5-Sec Cloze Surgery Lab: ผ่าช่องว่าง Verb, Word-Form & Relative',
      en: '5-Second Text Completion Structural Surgery',
      obj: ['รวมโจทย์โครงสร้าง 650+ ข้อ ผ่าช่องว่างแบบไม่ต้องแปลทั้งย่อหน้า', 'ตัดช้อยส์ผิด POS, Passive/Active, Participle และ Relative Clause ภายใน 5 วินาที'],
      concepts: ['tc.word-form', 'tc.relative', 'tc.participle', 'tc.passive', 'tc.agreement'], idiomFns: [],
      structFams: ['tc.word-form', 'tc.relative', 'tc.participle', 'tc.passive', 'tc.agreement', 'tc.gerund-inf'], vocabGroup: 'nuance',
      clozeFormula: getClozeFormulaForConcepts(['tc.word-form'])
    },
    'discourse-spine': {
      cefr: 'B1–B2', archetype: 'cloze', readingGenre: 'opinion', paretoRank: 4, fastTrack: true, discourseSpine: true, minutes: 26,
      scoreValue: { minQ: 6, maxQ: 8, minPts: 10.0, maxPts: 13.3, label: '6–8 ข้อ (+10.0–13.3 คะแนน)' },
      title: 'Discourse Spine Lab: คำเชื่อม 12 คะแนนครบ Speaking + Cloze + Reading',
      en: 'High-Yield Connectors Across Speaking, Cloze & Reading',
      obj: ['เชื่อมโยงคำเชื่อม Contrast / Cause-Effect / Condition ทั้ง 3 พาร์ทของ TGAT1', 'แยกโครงสร้าง + S+V vs + Noun/V-ing ได้ทันทีใน 3 วินาที'],
      concepts: ['tc.connector', 'tc.conditional', 'rc.inference'], idiomFns: [], structFams: ['tc.connector', 'tc.conditional'], vocabGroup: 'frame',
      clozeFormula: getClozeFormulaForConcepts(['tc.connector'])
    },
    'showdown-2choice': {
      cefr: 'B1+–B2', archetype: 'cloze', readingGenre: 'opinion', paretoRank: 10, fastTrack: true, minutes: 20,
      scoreValue: { minQ: 4, maxQ: 6, minPts: 6.6, maxPts: 10.0, label: '4–6 ข้อ (+6.6–10.0 คะแนน)' },
      title: '2-Choice Showdown Lab: ดวล 2 ช้อยส์สุดท้าย (แก้ปัญหาลังเล 50/50)',
      en: 'Final 2-Choice Decision Arena',
      obj: ['ตัด 2 ช้อยส์ผิดชัดทิ้งให้ แล้วฝึกตัดสินใจเฉพาะคู่ช้อยส์ที่ใกล้เคียงกันที่สุด', 'ลดอาการลังเลแล้วเปลี่ยนคำตอบจากถูกเป็นผิดในห้องสอบจริง'],
      concepts: ['tc.vocab', 'tc.connector', 'qr.social'], idiomFns: [], structFams: ['tc.word-form', 'tc.connector', 'tc.modal'], vocabGroup: 'confused',
      clozeFormula: getClozeFormulaForConcepts(['tc.vocab'])
    },
    'reverse-autopsy': {
      cefr: 'B1+–B2', archetype: 'reading', readingGenre: 'psychology', paretoRank: 11, fastTrack: true, minutes: 20,
      scoreValue: { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' },
      title: 'Wrong-Choice Autopsy Lab: ผ่าศพช้อยส์หลอก ทำไมข้อนี้ถึงผิด?',
      en: 'Reverse-Engineering Exam Distractors',
      obj: ['ฝึกมองด้วยสายตาคนออกข้อสอบ: วินิจฉัยว่าช้อยส์หลอกพลาดที่ POS / รูปกริยา / โทน / ข้อมูลเกินจริง', 'เพิ่มความเร็วในการตัดช้อยส์ผิดทุกพาร์ทเกือบเท่าตัว'],
      concepts: ['tc.word-form', 'tc.tense', 'rc.inference'], idiomFns: [], structFams: ['tc.agreement', 'tc.participle', 'tc.relative'], vocabGroup: 'nuance',
      clozeFormula: getClozeFormulaForConcepts(['tc.word-form'])
    },
    'thai-l1-detox': {
      cefr: 'B1–B2', archetype: 'cloze', readingGenre: 'psychology', paretoRank: 14, fastTrack: true, minutes: 22,
      scoreValue: { minQ: 3, maxQ: 5, minPts: 5.0, maxPts: 8.3, label: '3–5 ข้อ (+5.0–8.3 คะแนน)' },
      title: 'Thai-L1 Trap Detox: ล้างกับดักแปลไทยเป็นอังกฤษที่เด็กไทยพลาดซ้ำทุกปี',
      en: 'Eliminating Thai-to-English Interference Traps',
      obj: ['ล้างกับดัก 8 อันดับแรกที่เด็กไทยพลาดบ่อยสุด (discuss about, despite of, although...but, be used to + V-ing)', 'สร้างภูมิคุ้มกันไม่เผลอแปลตรงตัวในพาร์ท Text Completion และ Speaking'],
      concepts: ['tc.preposition', 'tc.gerund-inf', 'tc.used-to', 'tc.connector'], idiomFns: [], structFams: ['tc.used-to', 'tc.preposition', 'tc.gerund-inf'], vocabGroup: 'confused',
      clozeFormula: getClozeFormulaForConcepts(['tc.preposition'])
    }
  });

  /* ------------------------------------------------------------------ Unified 30-Day TGAT1 Blueprint
   * 4 Phases totaling 30 Days (w1: 1–7, w2: 8–15, w3: 16–22, w4: 23–30).
   * Maps 100% of all 36 underlying TGAT1_PATH_DATA units AND all 14 LAB_SPECS cleanly.
   * Exact 14 fastTrack chapters, 4 Boss days (7, 15, 22, 30), vocabTier S→A→B→C. */
  var CURRICULUM_30 = Object.freeze([
    /* Phase 1 (Day 1–7): A1–A2 · ปูฐานโครงสร้าง & Question–Response พื้นฐาน (ศัพท์ S→A) */
    { n: 1,  worldId: 'w1', cefr: 'A1',     vocabTier: 'S', coreUnit: 1,  coreUnits: [1, 2],       labIds: [],                                archetype: 'speaking', readingGenre: 'functional',  fastTrack: true,  paretoRank: 11,
      title: 'วัดระดับ + แกนประโยค (S+V+O/C) & Question–Response ทักทาย/Wh-', en: 'Placement, Core Sentence Engine & Question–Response Basics',
      obj: ['จับประธาน กริยาแท้ กรรม และส่วนเติมเต็มในประโยคง่ายได้แม่น', 'แยกคำถาม Wh- กับ Yes/No เพื่อเลือกคำตอบ Question–Response ได้ทันที', 'สแกนวันเวลาและเงื่อนไขจากประกาศสั้นระดับ A1–A2'] },
    { n: 2,  worldId: 'w1', cefr: 'A1–A2',  vocabTier: 'S', coreUnit: 3,  coreUnits: [3, 4],       labIds: [],                                archetype: 'vocab',    readingGenre: 'functional',  fastTrack: true,  paretoRank: 6,
      title: 'ชนิดคำจากตำแหน่ง & Suffix (Word Forms) · Speaking ขออนุญาต/ขอความช่วยเหลือ', en: 'Parts of Speech, Suffixes & Polite Requests',
      obj: ['มอง 2 คำหน้า–หลังช่องว่างแล้วเลือก n / v / adj / adv ได้ใน 5 วินาที', 'จำหางคำ Suffix (-tion, -ment, -ive, -ous, -ly) เพื่อตัดช้อยส์ไว'] },
    { n: 3,  worldId: 'w1', cefr: 'A1–A2',  vocabTier: 'S', coreUnit: 5,  coreUnits: [5, 6],       labIds: [],                                archetype: 'cloze',    readingGenre: 'health',      fastTrack: false, paretoRank: 20,
      title: 'นามวลี (Article / นับได้–ไม่ได้) & คำขยาย (-ed / -ing) · Speaking ร้านอาหาร/บริการ', en: 'Noun Phrases, Articles, Modifiers & Service Speaking',
      obj: ['แยกนามนับได้/นับไม่ได้ที่ออกสอบบ่อย (information, advice, equipment)', 'แยกความต่าง -ed (คนรู้สึก) กับ -ing (สิ่งนั้นน่า...) ไม่สับสน'] },
    { n: 4,  worldId: 'w1', cefr: 'A2',     vocabTier: 'A', coreUnit: 7,  coreUnits: [7],          labIds: ['thai-l1-detox'],                 archetype: 'cloze',    readingGenre: 'functional',  fastTrack: false, paretoRank: 18,
      title: 'บุพบทเวลา–สถานที่ & ล้างกับดักแปลไทยพื้นฐาน · Speaking นัดหมาย', en: 'Prepositions, Basic Thai-L1 Detox & Scheduling',
      obj: ['ใช้ in / on / at กับเวลาและสถานที่ได้แม่นไม่แปลตรงตัวจากไทย', 'เลิกพลาดกับดัก discuss about, marry with, borrow vs lend'] },
    { n: 5,  worldId: 'w1', cefr: 'A2',     vocabTier: 'A', coreUnit: 10, coreUnits: [10, 11],     labIds: [],                                archetype: 'speaking', readingGenre: 'psychology',  fastTrack: false, paretoRank: 19,
      title: 'Tense ปัจจุบัน–อดีต (Present/Past & used to) · Speaking ชีวิตประจำวัน', en: 'Present & Past Tenses, Past Habits & Everyday Speaking',
      obj: ['เลือก Present/Past Simple–Continuous ตามคำบอกเวลาได้ถูกแกน', 'แยก used to + V.1 (เคยทำ) กับ be/get used to + V-ing (ชินแล้ว)'] },
    { n: 6,  worldId: 'w1', cefr: 'A2',     vocabTier: 'A', coreUnit: 14, coreUnits: [14, 15],     labIds: [],                                archetype: 'speaking', readingGenre: 'tech_biz',    fastTrack: true,  paretoRank: 9,
      title: 'ประธานคู่กริยา (SVA 8 กฎ) & Modal Verbs สุภาพ (Would you mind...)', en: 'Subject–Verb Agreement & Polite Modal Responses',
      obj: ['ตัดส่วนขยายหลัง of/with เพื่อจับคู่ประธานกับกริยาให้ตรงพจน์', 'ตอบคำถาม Would you mind...? และเลือก Modal Verbs สุภาพได้แม่นยำ'] },
    { n: 7,  worldId: 'w1', cefr: 'A2',     vocabTier: 'A', coreUnit: 9,  coreUnits: [9],          labIds: ['read-functional'],               archetype: 'reading',  readingGenre: 'functional',  fastTrack: true,  paretoRank: 4, isBoss: true,
      title: 'บอสเฟส 1: วิเคราะห์ประโยค + Speaking พื้นฐาน + สแกนประกาศ/อีเมล', en: 'Phase 1 Boss: Sentence Analysis, Basic Speaking & Functional Reading',
      obj: ['ผ่าโครงสร้างประโยคและตอบ Question–Response พื้นฐานครบทุกเรื่องในเฟส 1', 'สแกนประกาศ อีเมล โฆษณา เก็บคะแนนเต็มภายใน 4 นาที'] },

    /* Phase 2 (Day 8–15): A2+–B1 · Speaking 50% & ไวยากรณ์ทำแต้ม Cloze (ศัพท์ A→B) */
    { n: 8,  worldId: 'w2', cefr: 'A2+',    vocabTier: 'A', coreUnit: 12, coreUnits: [12, 13],     labIds: [],                                archetype: 'cloze',    readingGenre: 'environment', fastTrack: false, paretoRank: 22,
      title: 'Tense สมบูรณ์ & อนาคต (Perfect, Future & Time Clauses) · แก้ปัญหาเฉพาะหน้า', en: 'Perfect Tenses, Future Forms & Time Clauses',
      obj: ['จับจุด since/for/by 2030 เพื่อใช้ Present/Future Perfect ได้แม่น', 'จำกฎเหล็กหลัง when/until/as soon as ห้ามใส่ will ซ้ำ'] },
    { n: 9,  worldId: 'w2', cefr: 'A2+–B1', vocabTier: 'A', coreUnit: 16, coreUnits: [16],         labIds: [],                                archetype: 'cloze',    readingGenre: 'tech_biz',    fastTrack: true,  paretoRank: 10,
      title: 'Passive Voice & Causative (have/get done) ใน 5 วิ', en: 'Passive Voice & Causative Structures',
      obj: ['เช็กประธานสิ่งของ/รายงานแล้วเลือก be + V.3 ได้ทันทีใน 5 วินาที', 'ใช้ have/get something done ในบริบทการจ้าง/ให้ผู้อื่นทำให้'] },
    { n: 10, worldId: 'w2', cefr: 'A2+–B1', vocabTier: 'A', coreUnit: 17, coreUnits: [17, 18],     labIds: [],                                archetype: 'cloze',    readingGenre: 'health',      fastTrack: false, paretoRank: 21,
      title: 'การเปรียบเทียบ & Gerund / Infinitive (กับดัก look forward to + V-ing)', en: 'Comparatives, Superlatives, Gerunds & Infinitives',
      obj: ['ใช้ขั้นกว่า/ขั้นสุด และ The more..., the more... ไม่ซ้อนคำผิดรูป', 'จำกลุ่มกริยาตามด้วย V-ing vs to V.1 และคู่ stop/remember/try'] },
    { n: 11, worldId: 'w2', cefr: 'B1',     vocabTier: 'B', coreUnit: 15, coreUnits: [15],         labIds: ['speak-workplace'],               archetype: 'speaking', readingGenre: 'functional',  fastTrack: true,  paretoRank: 1,
      title: 'Speaking: ที่ทำงาน บริการ นัดหมาย & ปฏิเสธสุภาพ (Short Conv เต็มบท)', en: 'Workplace, Service, Appointments & Polite Refusals',
      obj: ['จับโฟลว์ Short Conversation 3–4 ช่องว่างได้ต่อเนื่องไม่สะดุด', 'เลือกคำปฏิเสธอ้อม คำขอโทษ และคำเสนอช่วยที่ถูกระดับความสุภาพ'] },
    { n: 12, worldId: 'w2', cefr: 'B1',     vocabTier: 'B', coreUnit: 8,  coreUnits: [8, 29],      labIds: [],                                archetype: 'reading',  readingGenre: 'psychology',  fastTrack: false, paretoRank: 23,
      title: 'อนุประโยคหลัก–รอง (Noun Clause) & การอ้างถึง (it/they/this/such)', en: 'Subordinate / Noun Clauses & Pronoun Reference',
      obj: ['แยก Noun Clause (what/that/whether + S + V) ทำหน้าที่ประธานและกรรม', 'แก้ข้อ Pronoun Reference ในบทความอ่านได้แม่นยำ 100%'] },
    { n: 13, worldId: 'w2', cefr: 'B1',     vocabTier: 'B', coreUnit: 27, coreUnits: [27, 31],     labIds: [],                                archetype: 'cloze',    readingGenre: 'environment', fastTrack: true,  paretoRank: 12,
      title: 'Relative Clauses & Participle Clauses แกะประโยคยาวใน Text Completion', en: 'Relative Clauses, Reduced Participles & Long Sentences',
      obj: ['ใช้ who/which/whose/where และกฎห้ามใช้ that หลังจุลภาคได้แม่น', 'ย่อและแกะประโยคยาวที่มี V-ing / V.3 นำหน้าคอมม่าได้คล่อง'] },
    { n: 14, worldId: 'w2', cefr: 'B1',     vocabTier: 'B', coreUnit: 15, coreUnits: [15, 14],     labIds: ['speak-campus'],                  archetype: 'speaking', readingGenre: 'functional',  fastTrack: true,  paretoRank: 2,
      title: 'Speaking Sprint: มหาวิทยาลัย การเดินทาง แสดงความเห็น & โทนพูด', en: 'Campus, Travel, Opinions & Register Sprint',
      obj: ['เก็บแต้ม Speaking 30 ข้อแรกทั้ง Question–Response และบทสนทนา', 'แยกน้ำเสียงเห็นด้วย ไม่เห็นด้วย และเสนอทางออกอย่างเป็นธรรมชาติ'] },
    { n: 15, worldId: 'w2', cefr: 'B1',     vocabTier: 'B', coreUnit: 16, coreUnits: [16, 14],     labIds: ['cloze-surgery'],                 archetype: 'cloze',    readingGenre: 'tech_biz',    fastTrack: true,  paretoRank: 5, isBoss: true,
      title: 'บอสเฟส 2 (สอบครึ่งทาง): ผ่าช่องว่าง 5 วิ (Cloze Surgery) + Reading 2 เรื่อง', en: 'Phase 2 Boss: 5-Sec Cloze Surgery & Midpoint Exam',
      obj: ['ผ่าช่องว่าง Text Completion ด้วยสูตร POS → SVA/Tense → Passive ใน 5 วิ', 'สอบรวมครึ่งทาง Speaking + Cloze + บทความอ่านจริง 2 เรื่อง'] },

    /* Phase 3 (Day 16–22): B1+–B2 · คำเชื่อม ศัพท์ใช้จริง & Reading 6 แนว (ศัพท์ B) */
    { n: 16, worldId: 'w3', cefr: 'B1+',    vocabTier: 'B', coreUnit: 22, coreUnits: [22, 23, 25, 28], labIds: [],                            archetype: 'cloze',    readingGenre: 'opinion',     fastTrack: false, paretoRank: 16, discourseSpine: true,
      title: 'คำเชื่อมเหตุ–ผล–เงื่อนไข (Cause/Result, If-Clause & Wish)', en: 'Coordination, Cause–Effect, Conditionals & Wish',
      obj: ['ใช้คู่เชื่อม both/either/neither, so/such...that และ unless ได้ไม่พลาด', 'จับคู่ If-Clause ทั้ง 3 แบบ + Mixed และ wish/if only ได้เป๊ะ'] },
    { n: 17, worldId: 'w3', cefr: 'B1+',    vocabTier: 'B', coreUnit: 24, coreUnits: [24, 26, 32], labIds: ['discourse-spine'],               archetype: 'cloze',    readingGenre: 'opinion',     fastTrack: true,  paretoRank: 3, discourseSpine: true,
      title: 'คำเชื่อมขัดแย้งระดับสูง (Although/Despite) & ลำดับความ 3 พาร์ท', en: 'Contrast, Advanced Connectors & 3-Part Discourse Spine',
      obj: ['แยกโครงสร้าง + S+V (although/whereas) vs + N/V-ing (despite) ใน 3 วิ', 'ใช้คำเชื่อมตัวเดียวปลดล็อกคะแนนทั้ง Speaking, Cloze และ Reading'] },
    { n: 18, worldId: 'w3', cefr: 'B1+',    vocabTier: 'B', coreUnit: 19, coreUnits: [19, 20],     labIds: [],                                archetype: 'vocab',    readingGenre: 'health',      fastTrack: false, paretoRank: 17,
      title: 'Active Vocab Power: เดาศัพท์ด้วย Prefix/บริบท, Word Family & Collocations', en: 'Prefixes, Context Clues, Word Families & Collocations',
      obj: ['ใช้ Prefix/Suffix และบริบทรอบข้างเดาความหมายคำที่ไม่เคยเห็นมาก่อน', 'ฝึกใช้ Collocation ออกสอบจริง (make a decision, take measures, rely on)'] },
    { n: 19, worldId: 'w3', cefr: 'B1+–B2', vocabTier: 'B', coreUnit: 21, coreUnits: [21],         labIds: ['choice-cluster'],                archetype: 'vocab',    readingGenre: 'tech_biz',    fastTrack: true,  paretoRank: 7,
      title: 'Phrasal Verbs, คู่คำสับสน & Choice-Cluster ตัดช้อยส์ใน 3 วิ', en: 'Phrasal Verbs, Confusable Twins & Exam Choice-Clusters',
      obj: ['จำ Phrasal Verbs กลุ่ม get/take/make/do/look และแยก adapt/adopt, affect/effect', 'ตัดช้อยส์ตามขั้วความหมายบวก/ลบในชุดคำคู่ปรับภายใน 3 วินาที'] },
    { n: 20, worldId: 'w3', cefr: 'B1+–B2', vocabTier: 'B', coreUnit: 21, coreUnits: [21],         labIds: ['polysemy', 'speak-idioms'],      archetype: 'speaking', readingGenre: 'opinion',     fastTrack: true,  paretoRank: 8,
      title: 'Polysemy (ศัพท์คุ้นตาความหมายรอง) & สำนวน Speaking 2–4 คำ', en: 'Academic Polysemy & Short Idiomatic Speaking Reactions',
      obj: ['รู้ทันความหมายรองที่ออกสอบจริง (address, measure, account for, conduct)', 'จำขาดสำนวนตอบกลับสั้น (Tell me about it, Beats me) และน้ำเสียงประชด'] },
    { n: 21, worldId: 'w3', cefr: 'B2',     vocabTier: 'B', coreUnit: 30, coreUnits: [30],         labIds: ['read-env-health'],               archetype: 'reading',  readingGenre: 'environment', fastTrack: false, paretoRank: 15,
      title: 'Reading 6 คำถามยอดฮิต แนววิทย์–สิ่งแวดล้อม–สุขภาพ & เรียงประโยค', en: '6 Core Reading Question Types, Science/Env & Rearrangement',
      obj: ['แม่น 6 ประเภทคำถามหลัก: Main Idea, Title, Detail, Vocab, Reference, True/False', 'แกะบทความวิทย์/สิ่งแวดล้อมด้วยสูตร ปัญหา → สาเหตุ → ผลกระทบ → ทางแก้'] },
    { n: 22, worldId: 'w3', cefr: 'B2',     vocabTier: 'B', coreUnit: 31, coreUnits: [31],         labIds: ['read-psych-tech', 'thai-l1-detox'], archetype: 'reading', readingGenre: 'psychology', fastTrack: false, paretoRank: 14, isBoss: true,
      title: 'บอสเฟส 3: Reading จิตวิทยา–เทคฯ + Long Conversation & Thai-L1 Detox', en: 'Phase 3 Boss: Psych/Tech Reading & Full Thai-L1 Detox',
      obj: ['แกะบทความวิจัยจิตวิทยา–เทคโนโลยีภายใต้เกณฑ์เวลาจริง', 'ล้างกับดักแปลไทย-อังกฤษครบ 8 อันดับที่เด็กไทยพลาดซ้ำทุกปี'] },

    /* Phase 4 (Day 23–30): B2+ · ปราบกับดักแยกคะแนน 75→90+, ซ่อมจุดอ่อน & สนามจริง (ศัพท์ B→C) */
    { n: 23, worldId: 'w4', cefr: 'B2',     vocabTier: 'B', coreUnit: 33, coreUnits: [33],         labIds: [],                                archetype: 'reading',  readingGenre: 'opinion',     fastTrack: false, paretoRank: 24,
      title: 'Paraphrase Mastery — จับคำถอดความ 100% ระหว่างโจทย์กับบทความ', en: 'Recognising Exam Paraphrase & Semantic Equivalence',
      obj: ['จับคู่ประโยคถอดความระหว่างตัวเลือกกับหลักฐานในบทความได้ไม่หลงคำเหมือน', 'แยกช้อยส์ที่ลอกคำเดิมมาหลอกออกจากช้อยส์ที่เปลี่ยนรูปคำแต่ความหมายตรง'] },
    { n: 24, worldId: 'w4', cefr: 'B2',     vocabTier: 'B', coreUnit: 32, coreUnits: [32, 33],     labIds: ['read-tone-infer'],               archetype: 'reading',  readingGenre: 'opinion',     fastTrack: true,  paretoRank: 13,
      title: 'Higher-Order Reading — น้ำเสียง (Tone), ทัศนคติ & อนุมาน (Inference)', en: 'Higher-Order Reading: Tone, Attitude & Inference',
      obj: ['แยกอารมณ์ผู้เขียน (optimistic, skeptical, cautious, frustrated, grateful)', 'อนุมานอย่างมีหลักฐานรองรับ ตัดช้อยส์ที่เดาเกินจริง (extreme words)'] },
    { n: 25, worldId: 'w4', cefr: 'B2+',    vocabTier: 'C', coreUnit: 34, coreUnits: [34],         labIds: ['reverse-autopsy'],               archetype: 'cloze',    readingGenre: 'psychology',  fastTrack: false, paretoRank: 25,
      title: 'Wrong-Choice Autopsy — ผ่าศพช้อยส์หลอกด้วยสายตาคนออกข้อสอบ', en: 'Reverse-Engineering Exam Distractors',
      obj: ['วินิจฉัยจุดผิดของตัวลวง (ผิด POS / ผิดกริยา / ผิดโทน / ข้อมูลสุดโต่ง)', 'ตัดช้อยส์หลอกทิ้งได้เร็วขึ้นเกือบเท่าตัวในทุกพาร์ท'] },
    { n: 26, worldId: 'w4', cefr: 'B2+',    vocabTier: 'C', coreUnit: 34, coreUnits: [34],         labIds: ['showdown-2choice'],              archetype: 'cloze',    readingGenre: 'opinion',     fastTrack: true,  paretoRank: 10,
      title: '2-Choice Showdown — ดวล 2 ช้อยส์สุดท้าย แก้ลังเล 50/50', en: 'Final 2-Choice Decision Arena',
      obj: ['ฝึกตัดสินใจเฉียบขาดเมื่อเหลือ 2 ช้อยส์ใกล้เคียงที่สุดโดยอิงหลักฐานจริง', 'ลดอาการลังเลแล้วเปลี่ยนคำตอบจากถูกเป็นผิดในห้องสอบ'] },
    { n: 27, worldId: 'w4', cefr: 'B2+',    vocabTier: 'C', coreUnit: 35, coreUnits: [35],         labIds: ['speak-idioms', 'speak-workplace'], archetype: 'speaking', readingGenre: 'functional', fastTrack: false, paretoRank: 26,
      title: 'Speaking ระดับโหด — Long Conversation 5 ช่องว่าง & สำนวนแฝง', en: 'Advanced Long Conversations, Nuance & Register',
      obj: ['เก็บคะแนนเต็มบทสนทนายาว 5 ช่องว่างที่ซับซ้อนและพลิกอารมณ์', 'จับน้ำเสียงแฝง ประชด และระดับความสุภาพ Formal vs Informal แม่นยำ'] },
    { n: 28, worldId: 'w4', cefr: 'B2+',    vocabTier: 'C', coreUnit: 35, coreUnits: [35, 36],     labIds: [],                                archetype: 'reading',  readingGenre: 'tech_biz',    fastTrack: false, paretoRank: 27,
      title: 'คุมเวลา 60 ข้อ/60 นาที & ผ่าจุดผิดซ้ำส่วนตัว (Error-Pattern Surgery)', en: '60-Min Exam Time Control & Personal Error-Pattern Surgery',
      obj: ['วางแผนเวลา 22 นาที Speaking + 35 นาที Cloze/Reading + 3 นาทีตรวจทาน', 'สรุปและปิดรูปแบบข้อผิดซ้ำส่วนตัวก่อนลงสนามสอบจริง'] },
    { n: 29, worldId: 'w4', cefr: 'B2+',    vocabTier: 'C', coreUnit: 35, coreUnits: [35, 36],     labIds: ['choice-cluster', 'thai-l1-detox'], archetype: 'speaking', readingGenre: 'psychology', fastTrack: false, paretoRank: 28, isRepairDay: true,
      title: 'วันซ่อมจุดอ่อนส่วนตัวเต็มระบบ (Personal Repair & Active Vocab Consolidation)', en: 'Personal Repair Day: Mistake Box, FSRS & Stealth Weave Flush',
      obj: ['เคลียร์ทุกคำศัพท์และแนวข้อสอบที่ยังติดค้างใน Mistake Box และคิวทวน', 'ย้ำจุดที่เคยมั่นใจแต่ตอบผิดให้เปลี่ยนเป็นคะแนนชัวร์ก่อนวันไฟนอลบอส'] },
    { n: 30, worldId: 'w4', cefr: 'B2+',    vocabTier: 'C', coreUnit: 36, coreUnits: [36],         labIds: ['showdown-2choice', 'reverse-autopsy'], archetype: 'reading', readingGenre: 'opinion', fastTrack: false, paretoRank: 29, isBoss: true,
      title: 'ไฟนอลบอส: สอบจำลอง TGAT1 เต็มชุด 60 นาที + ใบรับรองจบคอร์ส 30 วัน', en: 'Final Boss: Full 60-Min TGAT1 Simulation & 30-Day Certificate',
      obj: ['ลงสนามจำลองเต็มรูปแบบ 60 ข้อ/60 นาที พร้อมคลังสำรอง 20 ชุดไม่ซ้ำเดิม', 'รับใบสรุปคะแนนรายพาร์ทและใบรับรองพิชิตคอร์ส TGAT1 30 วัน'] }
  ]);
  /* Backward-compatible aliases */
  var CURRICULUM_28 = CURRICULUM_30;
  var CURRICULUM_50 = CURRICULUM_30;

  /* ------------------------------------------------------------------ Chapter Builders */
  function computeScoreValue(ch, archetype) {
    if (ch && ch.scoreValue) return ch.scoreValue;
    var cs = (ch && Array.isArray(ch.concepts)) ? ch.concepts : [];
    var hasConn = cs.some(function (c) { return /connector|conditional|contrast|cause|connect/.test(c); });
    var hasWf = cs.some(function (c) { return /wordform|word-form|vocab|colloc|pos/.test(c); });
    if (archetype === 'speaking') return { minQ: 4, maxQ: 6, minPts: 6.6, maxPts: 10.0, label: '4–6 ข้อ (+6.6–10 คะแนน)' };
    if (hasConn) return { minQ: 4, maxQ: 6, minPts: 6.6, maxPts: 10.0, label: '4–6 ข้อ (+6.6–10 คะแนน)' };
    if (hasWf || archetype === 'vocab') return { minQ: 3, maxQ: 5, minPts: 5.0, maxPts: 8.3, label: '3–5 ข้อ (+5.0–8.3 คะแนน)' };
    if (archetype === 'reading') return { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' };
    return { minQ: 3, maxQ: 4, minPts: 5.0, maxPts: 6.6, label: '3–4 ข้อ (+5.0–6.6 คะแนน)' };
  }

  function buildMicroNodesMeta(archetype) {
    return [
      {
        id: 'A',
        code: 'ช่วงที่ 1',
        title: 'ปูศัพท์ & สำนวนประจำบท',
        th: 'ศัพท์คัดระดับ + วลี/สำนวน Speaking',
        minutes: 30,
        desc: 'เก็บคำศัพท์และสำนวนที่ต้องใช้จริงในวันนี้ก่อนลงสนามโจทย์'
      },
      {
        id: 'B',
        code: 'ช่วงที่ 2',
        title: archetype === 'speaking' ? 'จับโทน & สำนวน Speaking' : 'แกนหลัก & สูตรมองช่องว่าง 5 วิ',
        th: archetype === 'speaking' ? 'สูตรจับโทน + สำนวน Speaking' : 'แกนไวยากรณ์ + สูตรมองช่องว่าง 5 วิ',
        minutes: 45,
        desc: 'ฝึกมองหน้า–หลังช่องว่าง ตัดช้อยส์หลอก และแยกจุดที่คนไทยพลาดบ่อย'
      },
      {
        id: 'C',
        code: 'ช่วงที่ 3',
        title: 'ลงสนาม Speaking + Reading + วัดใจ',
        th: 'บทสนทนา + บทความจริง + วัดใจ 2 ช้อยส์',
        minutes: 45,
        desc: 'ไล่จากประโยคสั้นไปสู่บทสนทนา บทความจริง และโจทย์ทวนข้ามวัน (Interleaving)'
      }
    ];
  }

  function mergeCoreUnitsData(coreUnits, coreByN, slot) {
    var list = (Array.isArray(coreUnits) && coreUnits.length ? coreUnits : [slot.coreUnit || 1])
      .map(function (cu) { return coreByN[cu]; })
      .filter(Boolean);
    var primary = list[0] || { n: slot.coreUnit || 1, title: slot.title, en: slot.en || '', concepts: [], words: [], phrases: [], obj: [] };
    var concepts = [], cSeen = Object.create(null);
    var words = [], wSeen = Object.create(null);
    var phrases = [], pSeen = Object.create(null);
    var extraLearnUnits = [], lSeen = Object.create(null);
    (primary.learn || []).forEach(function (l) { if (l && l.u) lSeen[l.u] = 1; });
    list.forEach(function (u, idx) {
      (u.concepts || []).forEach(function (c) { if (!cSeen[c]) { cSeen[c] = 1; concepts.push(c); } });
      (u.words || []).forEach(function (w) { var k = String(w).toLowerCase(); if (!wSeen[k]) { wSeen[k] = 1; words.push(w); } });
      (u.phrases || []).forEach(function (p) { var k = String(p).toLowerCase(); if (!pSeen[k]) { pSeen[k] = 1; phrases.push(p); } });
      if (idx > 0) {
        (u.learn || []).forEach(function (l) {
          if (l && l.role === 'g' && l.u && !lSeen[l.u]) {
            lSeen[l.u] = 1;
            extraLearnUnits.push({ u: l.u, coreUnit: u.n, mode: l.mode || 'full' });
          }
        });
      }
    });
    (slot.labIds || []).forEach(function (lid) {
      var sp = LAB_SPECS[lid];
      if (!sp) return;
      (sp.concepts || []).forEach(function (c) { if (!cSeen[c]) { cSeen[c] = 1; concepts.push(c); } });
    });
    return { primary: primary, concepts: concepts, words: words, phrases: phrases, extraLearnUnits: extraLearnUnits };
  }

  function getAllChapters(env) {
    var E = env || W;
    var pd = E.TGAT1_PATH_DATA || null;
    var coreList = (pd && Array.isArray(pd.chapters)) ? pd.chapters : [];
    var coreByN = Object.create(null);
    coreList.forEach(function (c) { if (c && c.n) coreByN[c.n] = c; });

    return CURRICULUM_30.map(function (slot) {
      var world = WORLD_BY_ID[slot.worldId] || WORLDS[0];
      var merged = mergeCoreUnitsData(slot.coreUnits, coreByN, slot);
      var archC = slot.archetype || 'cloze';
      var labIds = Array.isArray(slot.labIds) ? slot.labIds.slice() : [];
      var primaryLabSpec = labIds.length ? LAB_SPECS[labIds[0]] : null;
      var scoreValue = computeScoreValue(Object.assign({}, merged.primary, { concepts: merged.concepts }), archC);
      return Object.assign({}, merged.primary, {
        n: slot.n,
        title: slot.title,
        en: slot.en,
        obj: (slot.obj && slot.obj.length) ? slot.obj.slice() : (merged.primary.obj || []),
        concepts: merged.concepts,
        words: merged.words,
        phrases: merged.phrases,
        extraLearnUnits: merged.extraLearnUnits,
        coreUnit: slot.coreUnit,
        coreUnits: (slot.coreUnits || [slot.coreUnit]).slice(),
        labIds: labIds,
        labId: labIds[0] || null,
        isBoss: Boolean(slot.isBoss),
        isRepairDay: Boolean(slot.isRepairDay),
        isLab: false,
        isBooster: false,
        worldId: world.id,
        worldNum: world.num,
        worldShort: world.short,
        worldTitle: world.title,
        cefr: slot.cefr || world.cefr,
        vocabTier: slot.vocabTier || 'A',
        dailyMinutes: 120,
        dailyBlocks: [
          { id: 'warmup', minutes: 20 },
          { id: 'learn', minutes: 30 },
          { id: 'game', minutes: 25 },
          { id: 'prove', minutes: 45 }
        ],
        archetype: archC,
        archetypeMeta: ARCHETYPES[archC],
        scoreValue: scoreValue,
        paretoRank: slot.paretoRank || slot.n,
        fastTrack: Boolean(slot.fastTrack),
        discourseSpine: Boolean(slot.discourseSpine),
        readingGenre: slot.readingGenre || 'functional',
        idiomFns: (primaryLabSpec && primaryLabSpec.idiomFns) || [],
        structFams: (primaryLabSpec && primaryLabSpec.structFams) || [],
        vocabGroup: (primaryLabSpec && primaryLabSpec.vocabGroup) || 'all',
        clozeFormula: getClozeFormulaForConcepts(merged.concepts),
        microNodes: buildMicroNodesMeta(archC)
      });
    });
  }

  function getChapterMeta(chapterNo, env) {
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var all = getAllChapters(env);
    for (var i = 0; i < all.length; i++) {
      if (Number(all[i].n) === u) return all[i];
    }
    return all[0] || null;
  }

  function getChapterByCoreUnit(coreUnitNo, env) {
    var cu = Number(coreUnitNo) || 1;
    var all = getAllChapters(env);
    for (var i = 0; i < all.length; i++) {
      if (Number(all[i].coreUnit) === cu) return all[i];
    }
    for (var j = 0; j < all.length; j++) {
      if (Array.isArray(all[j].coreUnits) && all[j].coreUnits.indexOf(cu) >= 0) return all[j];
    }
    return all[0] || null;
  }

  function getOrderedChapters(track, filterId, env) {
    var all = getAllChapters(env);
    var normTrack = normalizeTrack(track);
    var list = all.slice();
    if (normTrack === 'fast14') {
      list = list.filter(function (c) { return c.fastTrack; });
      list.sort(function (a, b) { return (a.paretoRank || 99) - (b.paretoRank || 99) || a.n - b.n; });
    } else if (normTrack === 'pareto') {
      list.sort(function (a, b) { return (a.paretoRank || 99) - (b.paretoRank || 99) || a.n - b.n; });
    } else {
      list.sort(function (a, b) { return a.n - b.n; });
    }
    if (filterId && filterId !== 'all') {
      if (WORLD_BY_ID[filterId]) {
        list = list.filter(function (c) { return c.worldId === filterId; });
      } else if (ARCHETYPES[filterId]) {
        list = list.filter(function (c) { return c.archetype === filterId; });
      }
    }
    return list;
  }

  /* Returns chapters that carry integrated Exam Mastery Lab drills */
  function getLabChapters(env) {
    return getAllChapters(env).filter(function (c) { return Array.isArray(c.labIds) && c.labIds.length > 0; });
  }

  /* ------------------------------------------------------------------ 100% Resource Utilization Allocator */
  var STOP_WORDS = new Set(('the and for are but not you all can had her was one our out day get has him his how its may new now old see two way who boy did let put say she too use that with have this will your from they know want been good much some time very when come here just like long make many more only over such take than them well were what about after again could every first found great house large learn never other place plant point right small sound spell still study their there these thing think three water where which world would write should through before because people students really going think make take give look work').split(' '));

  function getStudioWords(env) {
    var E = env || W;
    var arr = (E.STUDIO_DATA && Array.isArray(E.STUDIO_DATA.words) && E.STUDIO_DATA.words.length)
      ? E.STUDIO_DATA.words
      : (E.__TGAT1_DATA && E.__TGAT1_DATA.studio && Array.isArray(E.__TGAT1_DATA.studio.words) ? E.__TGAT1_DATA.studio.words : []);
    if (arr.length) return arr;
    var pd = E.TGAT1_PATH_DATA;
    return (pd && pd.words) ? Object.values(pd.words) : [];
  }

  function cefrSortRank(w) {
    if (!w) return 3;
    var lv = String(w.level || w.lv || '').toUpperCase().trim();
    var c = String(w.cefr || '').toUpperCase().trim();
    if (lv === 'S' || lv === 'A1') return 1.0;
    if (lv === 'A' || lv === 'A2') {
      if (/^A1\b/.test(c)) return 2.0;
      if (/^A2\b/.test(c)) return 2.15;
      return 2.3;
    }
    if (lv === 'B' || lv === 'B1' || lv === 'B2') {
      if (/^A2|^B1\b(?!.*B2)/.test(c)) return 3.0;
      if (/^B1\s*[–-]\s*B2/.test(c)) return 3.2;
      if (/^B2\b/.test(c)) return 3.35;
      return 3.15;
    }
    if (lv === 'C' || lv === 'C1' || lv === 'C2') {
      if (/^C[12]\b/.test(c)) return 5.25;
      return 5.0;
    }
    if (c) {
      if (/^A1\b/.test(c)) return 1.0;
      if (/^A2\b/.test(c)) return 2.0;
      if (/^B1\b/.test(c)) return 3.0;
      if (/^B2\b/.test(c)) return 4.0;
      if (/^C[12]\b/.test(c)) return 5.0;
    }
    return 3.0;
  }

  function hashWordKey(s) {
    var h = 2166136261;
    var str = String(s || '').toLowerCase();
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /* Strictly collects REAL reading passages (excludes STUDIO_DATA.reading strategy glossary terms!) */
  function getAllPassages(env) {
    var E = env || W;
    var out = [];
    var seen = Object.create(null);
    function pushList(list, source) {
      if (!Array.isArray(list)) return;
      list.forEach(function (p, idx) {
        if (!p || !p.text || !Array.isArray(p.items) || !p.items.length) return;
        var pid = p.id || (source + '-' + idx);
        if (seen[pid]) return;
        seen[pid] = 1;
        out.push(Object.assign({ id: pid, source: source, genreKey: classifyReadingGenre(p) }, p));
      });
    }
    var r1 = (E.TGAT1_READING && Array.isArray(E.TGAT1_READING.passages)) ? E.TGAT1_READING.passages : [];
    var r2 = (E.TGAT1_EXAM_PACK_V56 && Array.isArray(E.TGAT1_EXAM_PACK_V56.realPassages)) ? E.TGAT1_EXAM_PACK_V56.realPassages : [];
    pushList(r1, 'reading-extended');
    pushList(r2, 'exam-pack-v56');
    return out;
  }

  function computeResourceInventory(env) {
    var E = env || W;
    var allCh = getAllChapters(E);
    var words = getStudioWords(E);
    var pd = E.TGAT1_PATH_DATA || {};
    var studioPhrasesLen = (E.STUDIO_DATA && Array.isArray(E.STUDIO_DATA.phrases)) ? E.STUDIO_DATA.phrases.length : ((E.__TGAT1_DATA && E.__TGAT1_DATA.studio && Array.isArray(E.__TGAT1_DATA.studio.phrases)) ? E.__TGAT1_DATA.studio.phrases.length : 0);
    var pdPhrasesLen = pd.phrases ? Object.keys(pd.phrases).length : 0;
    var phrasesCount = Math.max(studioPhrasesLen, pdPhrasesLen);
    var bankLen = (Array.isArray(E.VLT_BANK) && E.VLT_BANK.length)
      ? E.VLT_BANK.length
      : ((E.__TGAT1_DATA && E.__TGAT1_DATA.vault && Array.isArray(E.__TGAT1_DATA.vault[1])) ? E.__TGAT1_DATA.vault[1].length : 1200);
    var sxLen = (E.TGAT1_STRUCTURE_EXTRA && Array.isArray(E.TGAT1_STRUCTURE_EXTRA.items)) ? E.TGAT1_STRUCTURE_EXTRA.items.length : 0;
    var exGramLen = (E.TGAT1_EXAM_PACK_V56 && Array.isArray(E.TGAT1_EXAM_PACK_V56.extraGrammar)) ? E.TGAT1_EXAM_PACK_V56.extraGrammar.length : 0;
    var curLen = (E.TGAT1_HUB_CURRICULUM && Array.isArray(E.TGAT1_HUB_CURRICULUM.items)) ? E.TGAT1_HUB_CURRICULUM.items.length : 0;
    var passages = getAllPassages(E);
    var passageItems = passages.reduce(function (acc, p) { return acc + (Array.isArray(p.items) ? p.items.length : 0); }, 0);
    var idiomsLen = (E.TGAT1_IDIOMS && Array.isArray(E.TGAT1_IDIOMS.entries)) ? E.TGAT1_IDIOMS.entries.length : 0;
    var sightLen = (E.TGAT1_SIGHT_CONTEXT && Array.isArray(E.TGAT1_SIGHT_CONTEXT.sentences)) ? E.TGAT1_SIGHT_CONTEXT.sentences.length : 0;
    var spk30Len = (E.TGAT1Speaking30D && Array.isArray(E.TGAT1Speaking30D.allItems)) ? E.TGAT1Speaking30D.allItems.length : 0;
    var wordsTotal = Math.max(words.length, pd.words ? Object.keys(pd.words).length : 0);
    var drillStats = (E.TGAT1_CORPUS_DRILL && typeof E.TGAT1_CORPUS_DRILL.stats === 'function') ? E.TGAT1_CORPUS_DRILL.stats() : null;
    var corpusDrillQuestions = Math.max(
      Number(drillStats && drillStats.totalQuestionsCapacity) || 0,
      wordsTotal * 2 + phrasesCount * 2
    );
    var totalQuestions = bankLen + sxLen + exGramLen + curLen + passageItems + THAI_L1_TRAPS.length + spk30Len;
    var totalAllQuestions = totalQuestions + corpusDrillQuestions;
    return {
      worldsTotal: WORLDS.length,
      chaptersTotal: TOTAL_CHAPTERS,
      coreChapters: TOTAL_CHAPTERS,
      bossChapters: allCh.filter(function (c) { return c.isBoss; }).length,
      labChapters: 0,
      boosterChapters: 0,
      fastTrackChapters: allCh.filter(function (c) { return c.fastTrack; }).length,
      wordsTotal: wordsTotal,
      phrasesTotal: phrasesCount,
      vaultQuestions: bankLen,
      structureExtra: sxLen,
      extraGrammar: exGramLen,
      curriculumItems: curLen,
      passagesTotal: passages.length,
      passageQuestions: passageItems,
      idiomsTotal: idiomsLen,
      speaking30dItems: spk30Len,
      sightSentences: sightLen,
      totalQuestions: totalQuestions,
      corpusDrillQuestions: corpusDrillQuestions,
      totalAllQuestions: totalAllQuestions,
      wordsPerChapterAvg: Math.round(Math.max(wordsTotal, 4217) / TOTAL_CHAPTERS)
    };
  }

  /* Allocates EVERY word in the 4,217-word corpus across all 30 chapters sorted strictly A1 → B2+ without alphabetical stem bursts */
  var _allocWordsCache = { len: 0, list: null };
  function getChapterAllocatedWords(chapterNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var all = getStudioWords(E);
    if (!all.length) return [];
    var graded;
    if (_allocWordsCache.len === all.length && _allocWordsCache.list) {
      graded = _allocWordsCache.list;
    } else {
      graded = all.map(function (w, idx) {
        return { w: w, r: cefrSortRank(w), h: hashWordKey((w && w.w) || idx), i: idx };
      });
      graded.sort(function (a, b) { return Math.floor(a.r) - Math.floor(b.r) || a.h - b.h || a.i - b.i; });
      _allocWordsCache = { len: all.length, list: graded };
    }
    var total = graded.length;
    var start = Math.floor(((u - 1) * total) / TOTAL_CHAPTERS);
    var end = Math.floor((u * total) / TOTAL_CHAPTERS);
    return graded.slice(start, end).map(function (x) { return x.w; });
  }

  function getStudioPhrases(env) {
    var E = env || W;
    var arr = (E.STUDIO_DATA && Array.isArray(E.STUDIO_DATA.phrases) && E.STUDIO_DATA.phrases.length)
      ? E.STUDIO_DATA.phrases
      : (E.__TGAT1_DATA && E.__TGAT1_DATA.studio && Array.isArray(E.__TGAT1_DATA.studio.phrases) ? E.__TGAT1_DATA.studio.phrases : []);
    if (arr.length) return arr;
    var pd = E.TGAT1_PATH_DATA;
    return (pd && pd.phrases) ? Object.values(pd.phrases) : [];
  }

  /* Allocates EVERY phrase across all 30 chapters with zero leftovers */
  function getChapterAllocatedPhrases(chapterNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var all = getStudioPhrases(E);
    if (!all.length) return [];
    var total = all.length;
    var start = Math.floor(((u - 1) * total) / TOTAL_CHAPTERS);
    var end = Math.floor((u * total) / TOTAL_CHAPTERS);
    return all.slice(start, end);
  }

  /* Grade-S Curated Pool (896+ items): bridgePack (317 obj) + vocabBoost (80) + confusedPairs (34) + maskable phrases (~490) */
  var _gradeSCache = { key: '', buckets: null, summary: null };
  function isPhraseMaskable(p) {
    if (!p || !p.w || !p.example || String(p.example).length < 15) return false;
    var head = String(p.w).trim().split(/\s+/)[0].replace(/[^A-Za-z]/g, '');
    if (head.length < 2) return false;
    var stem = head.length >= 5 ? head.slice(0, head.length - 1) : head;
    try {
      return new RegExp('\\b' + stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(String(p.example));
    } catch (_) { return false; }
  }
  function buildGradeSPartition(env) {
    var E = env || W;
    var pack56 = E.TGAT1_EXAM_PACK_V56 || {};
    var bridge = Array.isArray(pack56.bridgePack) ? pack56.bridgePack : [];
    var vBoost = Array.isArray(pack56.vocabBoost) ? pack56.vocabBoost : [];
    var confused = Array.isArray(pack56.confusedPairs) ? pack56.confusedPairs : [];
    var phrases = getStudioPhrases(E);
    var key = [bridge.length, vBoost.length, confused.length, phrases.length].join(':');
    if (_gradeSCache.key === key && _gradeSCache.buckets) return _gradeSCache;

    var buckets = {};
    for (var d = 1; d <= TOTAL_CHAPTERS; d++) buckets[d] = [];
    var seen = Object.create(null);
    var counts = { bridge: 0, vocabBoost: 0, confused: 0, phrases: 0, total: 0 };

    function pushG(dayNo, item) {
      var u = Math.max(1, Math.min(TOTAL_CHAPTERS, dayNo));
      buckets[u].push(item);
      counts.total++;
    }
    function phaseOfBridge(b) {
      var c = String((b && b.cefr) || 'A2–B1').toUpperCase();
      var g = String((b && b.group) || 'nuance').toLowerCase();
      if (/^B1\s*[–-]\s*B2|^B2/.test(c)) return 4;
      if (/^A1\s*[–-]\s*A2|^A1\b|^A2\b(?!.*B2)/.test(c) && (g === 'phrasal' || g === 'nuance' || /^A1\s*[–-]\s*A2/.test(c))) return 1;
      if (g === 'frame') return 3;
      if ((g === 'polysemy' || g === 'nuance') && (hashWordKey(b && b.w) % 2 === 1)) return 4;
      return 2;
    }
    var phaseRanges = { 1: [1, 7], 2: [8, 15], 3: [16, 22], 4: [23, 30] };
    function spreadPhase(list, phase, countKey) {
      var rng = phaseRanges[phase] || [8, 15];
      var span = rng[1] - rng[0] + 1;
      list.sort(function (a, b) { return hashWordKey(a.w) - hashWordKey(b.w); });
      list.forEach(function (it, idx) {
        var dayNo = rng[0] + (idx % span);
        pushG(dayNo, it);
        counts[countKey]++;
      });
    }

    var brByPhase = { 1: [], 2: [], 3: [], 4: [] };
    bridge.forEach(function (b) {
      if (!b || !b.w) return;
      var k = String(b.w).trim().toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      var s0 = (Array.isArray(b.senses) && b.senses[b.senses.length - 1]) || (Array.isArray(b.senses) && b.senses[0]) || null;
      var ph = phaseOfBridge(b);
      brByPhase[ph].push({
        w: String(b.w).trim(),
        pos: b.pos || (s0 && s0.pos) || 'n',
        cefr: b.cefr || 'A2–B1',
        group: b.group || 'bridge',
        th: b.th || (s0 && s0.meaning) || '',
        clarity: b.clarity || '',
        col: Array.isArray(b.col) ? b.col : [],
        senses: Array.isArray(b.senses) ? b.senses : [],
        ex: (s0 && s0.example) || '',
        exTh: (s0 && s0.translation) || '',
        gradeKind: 'bridge'
      });
    });
    [1, 2, 3, 4].forEach(function (ph) { spreadPhase(brByPhase[ph], ph, 'bridge'); });

    var boostList = [];
    vBoost.forEach(function (vb) {
      if (!vb || !vb.w) return;
      var k = String(vb.w).trim().toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      boostList.push({
        w: String(vb.w).trim(),
        pos: 'adj',
        cefr: 'B1–B2',
        group: 'word-family',
        th: vb.th || '',
        syn: Array.isArray(vb.syn) ? vb.syn : [],
        ant: Array.isArray(vb.ant) ? vb.ant : [],
        fam: vb.fam || null,
        col: Array.isArray(vb.col) ? vb.col : [],
        clarity: vb.fam ? ('ตระกูลคำ: n=' + (vb.fam.n || '-') + ', v=' + (vb.fam.v || '-') + ', adj=' + (vb.fam.adj || '-') + ', adv=' + (vb.fam.adv || '-')) : '',
        gradeKind: 'vocabBoost'
      });
    });
    spreadPhase(boostList, 3, 'vocabBoost');

    var confEarly = [], confLate = [];
    confused.forEach(function (cp, idx) {
      if (!cp || !cp.a || !cp.b) return;
      var item = {
        w: String(cp.a).trim() + ' / ' + String(cp.b).trim(),
        a: String(cp.a).trim(),
        b: String(cp.b).trim(),
        pos: 'pair',
        cefr: idx < 17 ? 'A2–B1' : 'B1–B2',
        group: 'confused',
        th: cp.note || '',
        note: cp.note || '',
        clarity: cp.note || '',
        gradeKind: 'confused'
      };
      if (idx < Math.ceil(confused.length / 2)) confEarly.push(item);
      else confLate.push(item);
    });
    spreadPhase(confEarly, 2, 'confused');
    spreadPhase(confLate, 4, 'confused');

    var phByPhase = { 1: [], 2: [], 3: [], 4: [] };
    phrases.forEach(function (p) {
      if (!isPhraseMaskable(p)) return;
      var k = String(p.w).trim().toLowerCase();
      if (seen[k]) return;
      seen[k] = 1;
      var t = String(p.type || p.context || '').toLowerCase();
      var ph = 2;
      if (/speak|useful|daily|greeting|polite|response|request/.test(t)) ph = 1;
      else if (/idiom|figur|adv/.test(t)) ph = 4;
      else if (/phrasal/.test(t)) ph = /a2–b2|a2-b2/i.test(t) ? 4 : ((hashWordKey(k) % 3 === 0) ? 1 : 2);
      else if (/reading|signal|connector|trans|link|discour/.test(t)) ph = (hashWordKey(k) % 3 === 0) ? 4 : 3;
      else if (/colloc/.test(t)) ph = (hashWordKey(k) % 3 === 0) ? 4 : 2;
      phByPhase[ph].push({
        w: String(p.w).trim(),
        pos: p.type || 'phrase',
        cefr: ph === 1 ? 'A1–A2' : (ph === 2 ? 'A2–B1' : (ph === 3 ? 'B1–B2' : 'B2')),
        group: /idiom/i.test(t) ? 'idiom' : (/phrasal/i.test(t) ? 'phrasal' : (/signal|connect/i.test(t) ? 'frame' : 'colloc')),
        th: p.th || '',
        example: p.example || '',
        ex: p.example || '',
        exTh: p.exTh || p.translation || '',
        clarity: p.context ? ('หมวด: ' + p.context + (p.th ? ' · ' + p.th : '')) : (p.th || ''),
        gradeKind: 'phrase'
      });
    });
    [1, 2, 3, 4].forEach(function (ph) { spreadPhase(phByPhase[ph], ph, 'phrases'); });

    _gradeSCache = { key: key, buckets: buckets, summary: counts };
    return _gradeSCache;
  }

  function getChapterCuratedGradeS(chapterNo, env) {
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var part = buildGradeSPartition(env);
    return (part.buckets && part.buckets[u]) ? part.buckets[u].slice() : [];
  }

  /* ------------------------------------------------------------------ 100% Full-Pool Question Partitioner (ALL ~2,542 written + ~9,600 vocab drill = 100% coverage) */
  var _partitionCache = { key: '', buckets: null, summary: null };

  function normalizeVltCat(cat) {
    var s = String(cat || '').toLowerCase();
    if (s === 'qr' || s.indexOf('question') >= 0) return 'qr';
    if (s === 'short' || s.indexOf('short') >= 0) return 'short';
    if (s === 'long' || s.indexOf('long') >= 0) return 'long';
    if (s === 'tc' || s.indexOf('text') >= 0 || s.indexOf('cloze') >= 0) return 'tc';
    if (s === 'rc' || s.indexOf('reading') >= 0) return 'rc';
    return 'tc';
  }

  function scoreVltDifficulty(q, catKey, idx) {
    var base = ({ qr: 1.0, short: 1.35, tc: 1.7, long: 2.05, rc: 2.35 })[catKey] || 1.7;
    var ctxLen = String((q && q.context) || '').length;
    var prLen = String((q && q.prompt) || '').length;
    var explicitD = Number(q && q.difficulty) || 0;
    var setNo = Number(q && q.set) || 1;
    return base + Math.min(1.6, (ctxLen + prLen) / 420) + (explicitD * 0.45) + (setNo * 0.025) + (idx * 0.00001);
  }

  function structureFamilyPhaseRange(fam) {
    var f = String(fam || '').toLowerCase();
    // Phase 1 (Day 1–7): Core S+V, Articles/Quantifiers, Prepositions, Comparisons, Simple Speaking
    if (/agreement|article|quant|prep|compare|qr\.suggest/.test(f)) return [1, 7];
    // Phase 2 (Day 8–15): Tenses, Passive, Modals, Gerund/Inf, Used-to, Perfect/Future, Speaking Opinion
    if (/tense|passive|modal|gerund|used-to|perfect|future|qr\.opinion/.test(f)) return [8, 15];
    // Phase 3 (Day 16–22): Connectors, Conditionals, Relative, Word-Form, Correlative, Result, Reading Ref
    if (/connector|conditional|relative|word-form|correlative|result|rc\.reference/.test(f)) return [16, 22];
    // Phase 4 (Day 23–30): Participle, Causative, Wish, Noun-Clause, Structure Traps, Inference/Paraphrase
    return [23, 30];
  }

  function conceptPhaseRange(concept) {
    var c = String(concept || '').toLowerCase();
    if (/sv|be|pron|art|prep|quant|comp|basic|wh|time|offer|polite|adv|adj/.test(c)) return [1, 7];
    if (/tense|past|fut|perf|pass|mod|ger|inf|used|speak|conv|tone|agree|suggest/.test(c)) return [8, 15];
    if (/conn|cond|rel|word|form|vocab|colloc|poly|syn|ant|ref|main|detail/.test(c)) return [16, 22];
    return [23, 30];
  }

  function buildFullWrittenPartition(env) {
    var E = env || W;
    var bank = Array.isArray(E.VLT_BANK) ? E.VLT_BANK : [];
    var sxItems = (E.TGAT1_STRUCTURE_EXTRA && Array.isArray(E.TGAT1_STRUCTURE_EXTRA.items)) ? E.TGAT1_STRUCTURE_EXTRA.items : [];
    var extraG = (E.TGAT1_EXAM_PACK_V56 && Array.isArray(E.TGAT1_EXAM_PACK_V56.extraGrammar)) ? E.TGAT1_EXAM_PACK_V56.extraGrammar : [];
    var hubCurItems = (E.TGAT1_HUB_CURRICULUM && Array.isArray(E.TGAT1_HUB_CURRICULUM.items)) ? E.TGAT1_HUB_CURRICULUM.items : [];
    var pdExtraObj = (E.TGAT1_PATH_DATA && E.TGAT1_PATH_DATA.extra && typeof E.TGAT1_PATH_DATA.extra === 'object') ? E.TGAT1_PATH_DATA.extra : {};
    var pdExtraKeys = Object.keys(pdExtraObj);
    var passages = getAllPassages(E);
    var idioms = (E.TGAT1_IDIOMS && Array.isArray(E.TGAT1_IDIOMS.entries)) ? E.TGAT1_IDIOMS.entries : [];
    var spk30 = (E.TGAT1Speaking30D && Array.isArray(E.TGAT1Speaking30D.allItems)) ? E.TGAT1Speaking30D.allItems : [];

    var cacheKey = [bank.length, sxItems.length, extraG.length, hubCurItems.length, pdExtraKeys.length, passages.length, idioms.length, spk30.length].join(':');
    if (_partitionCache.key === cacheKey && _partitionCache.buckets) {
      return _partitionCache;
    }

    var buckets = {};
    for (var ch = 1; ch <= TOTAL_CHAPTERS; ch++) buckets[ch] = [];
    var globalSeen = Object.create(null);
    var counts = { vault: 0, structure: 0, curriculum: 0, extra: 0, passages: 0, idioms: 0, traps: 0, reservedMockQuestions: 0, reservedMockSets: 0, total: 0 };

    function pushItem(chNo, item) {
      var u = Math.max(1, Math.min(TOTAL_CHAPTERS, chNo));
      if (!item || !item.id || !Array.isArray(item.opts) || item.opts.length < 2) return false;
      var stemStr = String(item.stem || '').trim();
      if (!stemStr) return false;
      var gid = String(item.id);
      if (globalSeen[gid]) return false;
      globalSeen[gid] = 1;
      buckets[u].push(item);
      counts.total++;
      return true;
    }

    // 1) VLT_BANK Sets 1–10 (600 Qs) inside Learning Hub; reserve Sets 11–20 (600 Qs = 10 full 60-min mocks) fresh!
    var vltByCat = { qr: [], short: [], long: [], tc: [], rc: [] };
    var reservedSetsSeen = Object.create(null);
    bank.forEach(function (q, idx) {
      if (!q || !q.id || !Array.isArray(q.options) || q.options.length < 2) return;
      var setNo = Number(q.set) || 0;
      var isReservedMock = setNo > 0 ? setNo >= 11 : /^S(1[1-9]|20)-/i.test(String(q.id));
      if (isReservedMock) {
        counts.reservedMockQuestions++;
        if (setNo >= 11) reservedSetsSeen[setNo] = 1;
        return;
      }
      var ck = normalizeVltCat(q.category);
      vltByCat[ck].push({ q: q, ck: ck, score: scoreVltDifficulty(q, ck, idx), idx: idx });
    });
    counts.reservedMockSets = Object.keys(reservedSetsSeen).length;
    ['qr', 'short', 'long', 'tc', 'rc'].forEach(function (ck) {
      var arr = vltByCat[ck];
      arr.sort(function (a, b) { return a.score - b.score || a.idx - b.idx; });
      var total = arr.length;
      var partMap = { qr: 'speaking', short: 'speaking', long: 'speaking', tc: 'tc', rc: 'rc' };
      var tagMap = {
        qr: 'Speaking · Question–Response',
        short: 'Speaking · Short Conversation',
        long: 'Speaking · Long Conversation',
        tc: 'Reading · Text Completion',
        rc: 'Reading · Comprehension'
      };
      for (var i = 0; i < total; i++) {
        var targetCh = Math.min(TOTAL_CHAPTERS, Math.floor((i * TOTAL_CHAPTERS) / Math.max(1, total)) + 1);
        var q = arr[i].q;
        var normDiff = targetCh <= 7 ? 1 : (targetCh <= 18 ? 2 : 3);
        var stemVal = String(q.prompt || q.context || '').trim();
        var ctxVal = String(q.context || '').trim();
        if (pushItem(targetCh, {
          id: String(q.id),
          source: 'vault',
          part: partMap[ck],
          c: q.category || ck,
          diff: normDiff,
          diffRank: arr[i].score,
          tag: tagMap[ck],
          ctx: ctxVal && ctxVal !== stemVal ? ctxVal : '',
          stem: stemVal,
          opts: q.options.slice(),
          ans: Number(q.answer) || 0,
          why: q.explanation || q.hint || ''
        })) counts.vault++;
      }
    });

    // 2) ALL TGAT1_STRUCTURE_EXTRA + extraGrammar deduplicated (652/652) — grouped by family phase & sorted by difficulty
    var sxDedup = [];
    var sxSeen = Object.create(null);
    sxItems.concat(extraG).forEach(function (sx, idx) {
      if (!sx) return;
      var sid = String(sx.i || sx.id || ('sx-' + idx));
      if (sxSeen[sid]) return;
      var opts = sx.options || sx.o || [];
      var stemTxt = String(sx.s || sx.prompt || sx.p || '').trim();
      if (opts.length < 2 || !stemTxt) return;
      sxSeen[sid] = 1;
      var dVal = Number(sx.d || sx.difficulty) || 2;
      sxDedup.push({ sx: sx, id: sid, opts: opts, stem: stemTxt, d: dVal, range: structureFamilyPhaseRange(sx.f), idx: idx });
    });
    // Partition each phase bucket evenly across its days sorted Easy → Hard
    var sxPhaseGroups = { '1-7': [], '8-15': [], '16-22': [], '23-30': [] };
    sxDedup.forEach(function (x) {
      var rk = x.range[0] + '-' + x.range[1];
      (sxPhaseGroups[rk] || sxPhaseGroups['16-22']).push(x);
    });
    Object.keys(sxPhaseGroups).forEach(function (rk) {
      var arr = sxPhaseGroups[rk];
      var parts = rk.split('-');
      var lo = Number(parts[0]), hi = Number(parts[1]), span = hi - lo + 1;
      arr.sort(function (a, b) { return a.d - b.d || a.idx - b.idx; });
      for (var i = 0; i < arr.length; i++) {
        var targetCh = lo + Math.min(span - 1, Math.floor((i * span) / Math.max(1, arr.length)));
        var x = arr[i], sx = x.sx;
        if (pushItem(targetCh, {
          id: x.id,
          source: 'structure',
          part: /^qr\./.test(String(sx.f || '')) ? 'speaking' : (/^rc\./.test(String(sx.f || '')) ? 'rc' : 'tc'),
          c: sx.f || 'tc.structure',
          diff: x.d,
          diffRank: x.d + (i / Math.max(1, arr.length)) * 0.5,
          tag: 'Grammar & Cloze · ' + (sx.f || 'Structure'),
          ctx: sx.ctx && sx.ctx !== x.stem ? sx.ctx : '',
          stem: x.stem,
          opts: x.opts.slice(),
          ans: Number(sx.answer != null ? sx.answer : sx.a) || 0,
          why: sx.explanation || sx.w || sx.h || ''
        })) counts.structure++;
      }
    });

    // 3) ALL TGAT1_HUB_CURRICULUM.items (364/364) — sorted by difficulty (1..3) and concept phase
    var curPhaseGroups = { '1-7': [], '8-15': [], '16-22': [], '23-30': [] };
    hubCurItems.forEach(function (row, idx) {
      if (!Array.isArray(row) || row.length < 7) return;
      var cid = 'cur-' + String(row[0] || idx);
      var concept = String(row[1] || 'st.core');
      var diff = Number(row[2]) || 1;
      var stem = String(row[3] || '').trim();
      var ctxTxt = String(row[4] || '').trim();
      var opts = Array.isArray(row[5]) ? row[5] : [];
      var ans = Number(row[6]) || 0;
      var why = String(row[8] || row[7] || '').trim();
      if (!stem || opts.length < 2) return;
      var range = conceptPhaseRange(concept);
      // Respect explicit difficulty: diff 1 leans earlier, diff 3 leans later
      if (diff === 1 && range[0] >= 16) range = [8, 15];
      if (diff === 3 && range[1] <= 7) range = [8, 15];
      var rk = range[0] + '-' + range[1];
      (curPhaseGroups[rk] || curPhaseGroups['8-15']).push({ id: cid, concept: concept, diff: diff, stem: stem, ctx: ctxTxt, opts: opts, ans: ans, why: why, idx: idx });
    });
    Object.keys(curPhaseGroups).forEach(function (rk) {
      var arr = curPhaseGroups[rk];
      var parts = rk.split('-');
      var lo = Number(parts[0]), hi = Number(parts[1]), span = hi - lo + 1;
      arr.sort(function (a, b) { return a.diff - b.diff || a.idx - b.idx; });
      for (var i = 0; i < arr.length; i++) {
        var targetCh = lo + Math.min(span - 1, Math.floor((i * span) / Math.max(1, arr.length)));
        var it = arr[i];
        if (pushItem(targetCh, {
          id: it.id,
          source: 'curriculum',
          part: /^s\.|^qr|^conv/.test(it.concept) ? 'speaking' : (/^rc/.test(it.concept) ? 'rc' : 'tc'),
          c: it.concept,
          diff: it.diff,
          diffRank: it.diff + (i / Math.max(1, arr.length)) * 0.4,
          tag: 'Curriculum Core · ' + it.concept,
          ctx: it.ctx,
          stem: it.stem,
          opts: it.opts.slice(),
          ans: it.ans,
          why: it.why
        })) counts.curriculum++;
      }
    });

    // 4) ALL TGAT1_PATH_DATA.extra (80/80 Grammar Clinic items) — distributed smoothly Ch 1..28
    pdExtraKeys.forEach(function (k, idx) {
      var it = pdExtraObj[k];
      if (!it || !Array.isArray(it.opts) || it.opts.length < 2) return;
      var targetCh = Math.min(TOTAL_CHAPTERS, Math.floor((idx * TOTAL_CHAPTERS) / Math.max(1, pdExtraKeys.length)) + 1);
      var dVal = targetCh <= 9 ? 1 : (targetCh <= 19 ? 2 : 3);
      if (pushItem(targetCh, {
        id: 'pdx-' + String(it.id || k),
        source: 'extra',
        part: 'tc',
        c: it.c || 'gr.core',
        diff: dVal,
        diffRank: dVal,
        tag: it.origin || 'Grammar Clinic',
        ctx: it.ctx || '',
        stem: it.stem || '',
        opts: it.opts.slice(),
        ans: Number(it.ans) || 0,
        why: it.why || it.hint || ''
      })) counts.extra++;
    });

    // 5) ALL 32 Authentic Reading Passages (150/150 items) — exact match with getPassagesForChapter
    for (var pch = 1; pch <= TOTAL_CHAPTERS; pch++) {
      var chPassages = getPassagesForChapter(pch, E);
      var pDiff = pch <= 7 ? 1 : (pch <= 18 ? 2 : 3);
      chPassages.forEach(function (p) {
        (p.items || []).forEach(function (it, idx) {
          var pid = 'psg-' + String(it.id || (p.id + '-' + idx));
          if (pushItem(pch, {
            id: pid,
            source: 'passage',
            part: 'rc',
            c: it.type || 'rc.detail',
            diff: pDiff,
            diffRank: pDiff + 0.35,
            tag: 'Reading · ' + (p.genre || p.format || 'Passage'),
            ctx: p.title + '\n\n' + p.text,
            stem: it.prompt || '',
            opts: (it.options || []).slice(),
            ans: Number(it.answer) || 0,
            why: it.why || it.hint || ''
          })) counts.passages++;
        });
      });
    }

    // 6) ALL 80 Speaking Idioms + 8 Thai-L1 Traps + 8 Exam Choice Clusters (96/96)
    idioms.forEach(function (idm, idx) {
      if (!idm) return;
      var targetCh = Math.min(TOTAL_CHAPTERS, Math.floor((idx * TOTAL_CHAPTERS) / Math.max(1, idioms.length)) + 1);
      var dVal = targetCh <= 9 ? 1 : (targetCh <= 19 ? 2 : 3);
      if (pushItem(targetCh, {
        id: 'idm-full-' + String(idm.id || idx),
        source: 'idiom',
        part: 'speaking',
        c: 'qr.social',
        diff: dVal,
        diffRank: dVal + 0.1,
        tag: 'Speaking Idiom · ' + (idm.fn || 'Register'),
        ctx: 'สำนวนออกสอบจริง · ' + (idm.fn || 'Speaking'),
        stem: (idm.ex && idm.ex.q) || ('ถ้าอีกฝ่ายพูดว่า "' + idm.idiom + '" ควรตอบอย่างไร?'),
        opts: pickUniqueIdiomDistractors(idioms, idm, idx * 3 + targetCh),
        ans: 0,
        why: idm.idiom + ' (' + idm.th + ') → ' + (idm.respTh || '')
      })) counts.idioms++;
    });

    THAI_L1_TRAPS.forEach(function (tr, idx) {
      var targetCh = 23 + (idx % 8); // Phase 4 Trap Detox
      if (pushItem(targetCh, {
        id: 'tr-' + tr.id,
        source: 'trap',
        part: 'tc',
        c: tr.c || 'tc.l1-trap',
        diff: 3,
        diffRank: 3.1,
        tag: tr.tag || 'Thai-L1 Detox',
        ctx: tr.ctx || '',
        stem: tr.stem,
        opts: tr.opts.slice(),
        ans: tr.ans,
        why: tr.why
      })) counts.traps++;
    });

    EXAM_CHOICE_CLUSTERS.forEach(function (cl, idx) {
      var targetCh = 16 + (idx % 15); // Phase 3–4 Choice Clusters
      if (pushItem(targetCh, {
        id: 'cl-full-' + cl.id,
        source: 'trap',
        part: 'tc',
        c: 'tc.vocab',
        diff: targetCh <= 22 ? 2 : 3,
        diffRank: targetCh <= 22 ? 2.4 : 3.2,
        tag: 'Choice-Cluster · ' + cl.title,
        ctx: 'คู่ปรับในช้อยส์: ' + cl.words.map(function (w) { return w.w + ' (' + w.th + ')'; }).join(' · '),
        stem: cl.stem,
        opts: cl.opts.slice(),
        ans: cl.ans,
        why: cl.why
      })) counts.traps++;
    });

    if (spk30.length > 0) {
      counts.speaking30d = 0;
      spk30.forEach(function (sp) {
        if (!sp || !sp.id || !Array.isArray(sp.opts) || sp.opts.length !== 4) return;
        var targetCh = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(sp.dayTarget) || 1));
        var dVal = Number(sp.diff) || 2;
        if (pushItem(targetCh, {
          id: String(sp.id),
          source: 'speaking30d',
          part: 'speaking',
          c: sp.c || sp.category || 'qr.social',
          diff: dVal,
          diffRank: dVal + 0.15,
          tag: sp.tag || 'Speaking 30D',
          ctx: sp.ctx || '',
          stem: sp.stem || '',
          opts: sp.opts.slice(),
          ans: Number(sp.ans) || 0,
          why: sp.why || ''
        })) counts.speaking30d++;
      });
    }

    // Ensure every day 1..30 has at least 8 speaking items (rebalance excess from same-phase days)
    var MIN_SPK = 8;
    var pRangesSpk = [[1, 7], [8, 15], [16, 22], [23, 30]];
    pRangesSpk.forEach(function (rng) {
      for (var dNeed = rng[0]; dNeed <= rng[1]; dNeed++) {
        var spkCnt = buckets[dNeed].filter(function (x) { return x.part === 'speaking'; }).length;
        if (spkCnt >= MIN_SPK) continue;
        for (var guard = 0; guard < 16 && spkCnt < MIN_SPK; guard++) {
          var donor = 0, bestCnt = MIN_SPK;
          for (var dSrc = rng[0]; dSrc <= rng[1]; dSrc++) {
            if (dSrc === dNeed) continue;
            var cntS = buckets[dSrc].filter(function (x) { return x.part === 'speaking'; }).length;
            if (cntS > bestCnt) { bestCnt = cntS; donor = dSrc; }
          }
          if (!donor) break;
          var moveIdx = -1;
          for (var mi = buckets[donor].length - 1; mi >= 0; mi--) {
            if (buckets[donor][mi].part === 'speaking') { moveIdx = mi; break; }
          }
          if (moveIdx < 0) break;
          buckets[dNeed].push(buckets[donor].splice(moveIdx, 1)[0]);
          spkCnt++;
        }
      }
    });

    // Sort Days 1..22 Easy → Hard; Days 23..30 Hard → Easy (diff 3 first so advanced days challenge immediately!)
    for (var sCh = 1; sCh <= TOTAL_CHAPTERS; sCh++) {
      if (sCh >= 23) {
        buckets[sCh].sort(function (a, b) {
          return (b.diff - a.diff) || ((b.diffRank || 0) - (a.diffRank || 0));
        });
      } else {
        buckets[sCh].sort(function (a, b) {
          return (a.diff - b.diff) || ((a.diffRank || 0) - (b.diffRank || 0));
        });
      }
    }

    _partitionCache = { key: cacheKey, buckets: buckets, summary: counts };
    return _partitionCache;
  }

  function getChapterWrittenPool(chapterNo, env) {
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var part = buildFullWrittenPartition(env);
    return (part.buckets && part.buckets[u]) ? part.buckets[u].slice() : [];
  }

  function recordBankAnswer(chapterNo, itemId, ok, poolType) {
    if (!itemId) return null;
    var u = String(Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1)));
    var pKey = poolType === 'vocab' ? 'vocab' : 'written';
    var s = getState();
    s.bankProgress[u] = s.bankProgress[u] || { written: {}, vocab: {} };
    s.bankProgress[u][pKey] = s.bankProgress[u][pKey] || {};
    s.bankProgress[u][pKey][String(itemId)] = ok ? 1 : 0;
    saveState(s);
    return s.bankProgress[u];
  }

  function getChapterBankStats(chapterNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var pool = getChapterWrittenPool(u, E);
    var allocWords = getChapterAllocatedWords(u, E);
    var allocPhrases = getChapterAllocatedPhrases(u, E);
    var vocabCapacity = (allocWords.length + allocPhrases.length) * 2;
    var s = getState();
    var rec = (s.bankProgress && s.bankProgress[String(u)]) || { written: {}, vocab: {} };
    var wMap = rec.written || {};
    var vMap = rec.vocab || {};
    var wDone = 0, wRight = 0, wWrong = 0;
    pool.forEach(function (it) {
      if (Object.prototype.hasOwnProperty.call(wMap, it.id)) {
        wDone++;
        if (wMap[it.id] === 1) wRight++;
        else wWrong++;
      }
    });
    var vKeys = Object.keys(vMap);
    var vDone = vKeys.length;
    var vRight = vKeys.filter(function (k) { return vMap[k] === 1; }).length;
    return {
      chapter: u,
      writtenTotal: pool.length,
      writtenDone: wDone,
      writtenLeft: Math.max(0, pool.length - wDone),
      writtenRight: wRight,
      writtenWrong: wWrong,
      writtenAcc: wDone ? Math.round((wRight / wDone) * 100) : 0,
      vocabTotal: vocabCapacity,
      vocabDone: vDone,
      vocabLeft: Math.max(0, vocabCapacity - vDone),
      vocabRight: vRight,
      wordsCount: allocWords.length,
      phrasesCount: allocPhrases.length,
      grandTotal: pool.length + vocabCapacity,
      grandDone: wDone + vDone,
      grandLeft: Math.max(0, (pool.length + vocabCapacity) - (wDone + vDone))
    };
  }

  /* Builds a non-repeating playable round from this chapter's 100% written pool (Easy -> Medium -> Hard) */
  function buildChapterPracticeRound(chapterNo, mode, count, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var lim = Math.max(5, Math.min(60, Number(count) || 15));
    var m = String(mode || 'next');
    var pool = getChapterWrittenPool(u, E);
    if (!pool.length) return [];
    var s = getState();
    var wMap = (s.bankProgress && s.bankProgress[String(u)] && s.bankProgress[String(u)].written) || {};

    var selected = [];
    if (m === 'wrong') {
      selected = pool.filter(function (it) { return wMap[it.id] === 0; });
    } else if (m === 'next') {
      var unseen = pool.filter(function (it) { return !Object.prototype.hasOwnProperty.call(wMap, it.id); });
      var missed = pool.filter(function (it) { return wMap[it.id] === 0; });
      if (unseen.length >= lim) {
        selected = unseen;
      } else if (unseen.length > 0) {
        selected = unseen.concat(missed);
      } else if (missed.length > 0) {
        selected = missed;
      } else {
        selected = pool.slice();
      }
    } else {
      selected = pool.slice();
    }
    return selected.slice(0, lim).map(function (it) {
      return Object.assign({}, it, { opts: it.opts.slice(), poolType: 'written' });
    });
  }

  /* Curates the highest-yield TGAT1 items for this day from Grade-S pool (Polysemy, Phrasal, Connectors, Word-Family, Confused Pairs) + CEFR core words */
  function buildChapterVocabRound(chapterNo, count, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var lim = Math.max(5, Math.min(30, Number(count) || 10));
    var gradeS = getChapterCuratedGradeS(u, E);
    var words = getChapterAllocatedWords(u, E);
    var phrases = getChapterAllocatedPhrases(u, E);
    var allEntries = words.concat(phrases);
    if (!allEntries.length && !gradeS.length) return [];
    var s = getState();
    var vMap = (s.bankProgress && s.bankProgress[String(u)] && s.bankProgress[String(u)].vocab) || {};
    var cd = E.TGAT1_CORPUS_DRILL;
    var bridgeMap = Object.create(null);
    var confusedMap = Object.create(null);
    var boostMap = Object.create(null);
    var pack56 = E.TGAT1_EXAM_PACK_V56 || {};
    if (Array.isArray(pack56.bridgePack)) {
      pack56.bridgePack.forEach(function (b) {
        if (b && b.w) bridgeMap[String(b.w).toLowerCase()] = b;
      });
    }
    if (Array.isArray(pack56.confusedPairs)) {
      pack56.confusedPairs.forEach(function (cp) {
        if (!cp || !cp.a || !cp.b) return;
        confusedMap[String(cp.a).toLowerCase()] = cp;
        confusedMap[String(cp.b).toLowerCase()] = cp;
      });
    }
    if (Array.isArray(pack56.vocabBoost)) {
      pack56.vocabBoost.forEach(function (vb) {
        if (vb && vb.w) boostMap[String(vb.w).toLowerCase()] = vb;
      });
    }
    var lexMap = Object.create(null);
    allEntries.forEach(function (e) { if (e && e.w) lexMap[String(e.w).toLowerCase()] = e; });
    getStudioWords(E).forEach(function (e) {
      if (!e || !e.w) return;
      var k = String(e.w).toLowerCase();
      if (!lexMap[k]) lexMap[k] = e;
    });

    function tagForEntry(e) {
      if (!e) return 'เติมบริบท Cloze';
      var wk = String(e.w || '').toLowerCase();
      var bObj = bridgeMap[wk];
      var grp = (bObj && bObj.group) || e.group || '';
      if (grp === 'polysemy') return 'คำหลายความหมาย';
      if (grp === 'phrasal') return 'กริยาวลีออกบ่อย';
      if (grp === 'frame') return 'คำเชื่อม Cloze';
      if (grp === 'nuance') return 'โทน & นัยยะคำ';
      if (grp === 'confused' || confusedMap[wk]) return 'คู่คำสับสน';
      if (grp === 'word-family' || boostMap[wk]) return 'ตระกูลคำ (POS)';
      if (grp === 'idiom') return 'สำนวนออกสอบ';
      if (grp === 'colloc') return 'Collocation';
      return 'เติมบริบท Cloze';
    }

    function enrichWhy(e, baseWhy) {
      var wk = String((e && e.w) || '').toLowerCase();
      var bObj = bridgeMap[wk];
      var cObj = confusedMap[wk];
      var vObj = boostMap[wk];
      var extra = '';
      if (e && e.clarity) extra = e.clarity;
      else if (bObj && bObj.clarity) extra = bObj.clarity;
      else if (cObj && cObj.note) extra = cObj.note;
      else if (vObj && vObj.fam) extra = 'ตระกูลคำ: n=' + (vObj.fam.n || '-') + ', v=' + (vObj.fam.v || '-') + ', adj=' + (vObj.fam.adj || '-') + ', adv=' + (vObj.fam.adv || '-');
      var colTxt = (bObj && Array.isArray(bObj.col) && bObj.col.length) ? (' · คำคู่: ' + bObj.col.slice(0, 2).join(', '))
        : ((e && Array.isArray(e.col) && e.col.length) ? (' · คำคู่: ' + e.col.slice(0, 2).join(', ')) : '');
      var main = String(baseWhy || ((e && e.w) + ' = ' + ((e && e.th) || ''))).trim();
      if (extra && main.indexOf(extra.slice(0, 18)) < 0) return main + ' — ' + extra + colTxt;
      return main + colTxt;
    }

    function buildConfusedItem(cp, qid) {
      var target = cp.a;
      var other = cp.b;
      var wObj = lexMap[String(target).toLowerCase()];
      var ex = (wObj && Array.isArray(wObj.senses) && wObj.senses[0] && wObj.senses[0].example) || (wObj && wObj.ex) || '';
      var stem = '';
      var rx = new RegExp('\\b' + target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[a-z]*\\b', 'i');
      if (ex && rx.test(ex)) stem = ex.replace(rx, '___');
      var distracts = [target, other];
      for (var di = 0; di < allEntries.length && distracts.length < 4; di++) {
        var cw = String((allEntries[di] && allEntries[di].w) || '').trim();
        if (!cw || distracts.some(function (x) { return x.toLowerCase() === cw.toLowerCase(); })) continue;
        if (!/\s/.test(cw)) distracts.push(cw);
      }
      if (distracts.length < 4) return null;
      return {
        id: qid,
        source: 'vocab-drill',
        poolType: 'vocab',
        part: 'tc',
        c: 'tc.vocab',
        diff: u <= 7 ? 1 : (u <= 22 ? 2 : 3),
        tag: 'คู่คำสับสน · วันที่ ' + u,
        ctx: stem ? '' : ('เลือกคำให้ตรงกับความหมาย: ' + String(cp.note || '').split('·')[0].trim()),
        stem: stem || ('คู่คำสับสน “' + cp.a + ' vs ' + cp.b + '” ข้อใดอธิบายและใช้ได้ตรงบริบทมากที่สุด?'),
        opts: stem ? distracts.slice(0, 4) : [
          cp.a + ' (' + String(cp.note || '').split('·')[0].replace(cp.a, '').replace(/^[=\s]+/, '').trim() + ')',
          cp.b + ' (' + String(cp.note || '').split('·')[0].replace(cp.a, '').replace(/^[=\s]+/, '').trim() + ')',
          'ใช้แทนกันได้ทุกกรณีในประโยคทางการ',
          'ทั้งสองคำเป็นคำกริยาวิเศษณ์ (adverb) เหมือนกัน'
        ],
        ans: 0,
        why: cp.note || (cp.a + ' vs ' + cp.b)
      };
    }

    function buildWordFamilyItem(vb, qid) {
      if (!vb || !vb.fam || !vb.fam.n || !vb.fam.v || !vb.fam.adj || !vb.fam.adv) return null;
      var wObj = lexMap[String(vb.w).toLowerCase()];
      var ex = (wObj && Array.isArray(wObj.senses) && wObj.senses[0] && wObj.senses[0].example) || (wObj && wObj.ex) || '';
      if (!ex) return null;
      var candidatesF = [vb.fam.adj, vb.fam.n, vb.fam.v, vb.fam.adv];
      var masked = null, ansW = '';
      for (var fi = 0; fi < candidatesF.length; fi++) {
        var fw = candidatesF[fi];
        var rxF = new RegExp('\\b' + String(fw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
        if (rxF.test(ex)) { masked = ex.replace(rxF, '___'); ansW = fw; break; }
      }
      if (!masked) return null;
      var uniq = new Set(candidatesF.map(function (x) { return String(x).toLowerCase(); }));
      if (uniq.size < 4) return null;
      var rest = candidatesF.filter(function (x) { return x !== ansW; });
      return {
        id: qid,
        source: 'vocab-drill',
        poolType: 'vocab',
        part: 'tc',
        c: 'tc.word-form',
        diff: u <= 15 ? 2 : 3,
        tag: 'ตระกูลคำ (POS) · วันที่ ' + u,
        ctx: 'สังเกตคำหน้า–หลังช่องว่างเพื่อเลือกชนิดคำ (n/v/adj/adv)',
        stem: masked,
        opts: [ansW].concat(rest.slice(0, 3)),
        ans: 0,
        why: enrichWhy(vb, ansW + ' (' + (vb.th || '') + ')')
      };
    }

    var poolWithGradeS = gradeS.concat(allEntries);
    var candidates = [];
    var seenCand = Object.create(null);

    function addCand(entry, priority, idx) {
      if (!entry || !entry.w) return;
      var wk = String(entry.w).toLowerCase();
      if (seenCand[wk]) return;
      seenCand[wk] = 1;
      var baseKey = wk.replace(/[^a-z0-9]+/g, '_');
      var qid = 'vb-' + u + '-gs-' + baseKey + '-' + idx;
      var stVal = Object.prototype.hasOwnProperty.call(vMap, qid) ? vMap[qid] : -1;
      var seenRank = stVal === -1 ? 0 : (stVal === 0 ? 1 : 2);
      candidates.push({ entry: entry, qid: qid, seenRank: seenRank, priority: priority, idx: idx });
    }

    gradeS.forEach(function (g, i) {
      var pr = g.gradeKind === 'bridge' ? 140 : (g.gradeKind === 'confused' ? 135 : (g.gradeKind === 'vocabBoost' ? 130 : 120));
      addCand(g, pr, i);
    });
    allEntries.forEach(function (e, i) {
      var wk = String((e && e.w) || '').toLowerCase();
      var pr = bridgeMap[wk] ? 115 : (confusedMap[wk] ? 110 : ((Array.isArray(e && e.senses) && e.senses.length >= 2) ? 80 : 40));
      addCand(e, pr, gradeS.length + i);
    });

    candidates.sort(function (a, b) {
      return a.seenRank - b.seenRank || b.priority - a.priority || a.idx - b.idx;
    });

    var out = [];
    for (var i = 0; i < candidates.length && out.length < lim; i++) {
      var cand = candidates[i];
      var e = cand.entry;
      if (e.gradeKind === 'confused' && e.a && e.b) {
        var ci = buildConfusedItem(e, cand.qid);
        if (ci) { out.push(ci); continue; }
      }
      if (e.gradeKind === 'vocabBoost' && e.fam) {
        var wfi = buildWordFamilyItem(e, cand.qid);
        if (wfi) { out.push(wfi); continue; }
      }
      var drillItem = (e.gradeKind === 'bridge' && lexMap[String(e.w).toLowerCase()])
        ? Object.assign({}, lexMap[String(e.w).toLowerCase()], e)
        : e;
      if (cd && typeof cd.buildQuestionForItem === 'function') {
        var built = cd.buildQuestionForItem(drillItem, poolWithGradeS, 'cloze', u * 1000 + cand.idx);
        var opts = (built && (built.options || built.opts)) || [];
        var stemTxt = String((built && (built.prompt || built.stem)) || '').trim();
        if (opts.length >= 4 && stemTxt && /_+/.test(stemTxt)) {
          out.push({
            id: cand.qid,
            source: 'vocab-drill',
            poolType: 'vocab',
            part: 'tc',
            c: 'tc.vocab',
            diff: u <= 7 ? 1 : (u <= 22 ? 2 : 3),
            tag: tagForEntry(e) + ' · วันที่ ' + u,
            ctx: built.context || built.ctx || '',
            stem: stemTxt,
            opts: opts.slice(0, 4),
            ans: Number(built.answer != null ? built.answer : built.ans) || 0,
            why: enrichWhy(e, built.explanation || built.why || (e.w + ' = ' + (e.th || '')))
          });
          continue;
        }
      }
      if (e.gradeKind === 'phrase' && e.example) continue;
      var firstSense = (Array.isArray(drillItem.senses) && drillItem.senses[0]) || null;
      var exSent = (firstSense && (firstSense.example || firstSense.en)) || drillItem.ex || '';
      var exTh = (firstSense && (firstSense.translation || firstSense.exTh)) || drillItem.exTh || '';
      out.push({
        id: cand.qid,
        source: 'vocab-drill',
        poolType: 'vocab',
        part: 'tc',
        c: 'tc.vocab',
        diff: u <= 7 ? 1 : (u <= 22 ? 2 : 3),
        tag: tagForEntry(e) + ' · วันที่ ' + u,
        ctx: exSent,
        stem: 'คำว่า “' + e.w + '” มีความหมายตรงกับข้อใด?',
        opts: pickUniqueThaiMeanings(poolWithGradeS, e.th || e.w, cand.idx * 7 + u),
        ans: 0,
        why: enrichWhy(e, e.w + ' = ' + (e.th || '') + (exTh ? ' · ' + exTh : ''))
      });
    }
    return out;
  }

  function getExcludedNodeBIds(chapterNo, env) {
    var map = Object.create(null);
    var E = env || W;
    try {
      if (E.TGAT1Hub && typeof E.TGAT1Hub.getNodeBIds === 'function') {
        var ids = E.TGAT1Hub.getNodeBIds(chapterNo);
        if (Array.isArray(ids)) ids.forEach(function (id) { if (id) map[String(id)] = 1; });
      }
    } catch (_) {}
    return map;
  }

  /* Required contiguous Stage-4 anchors for Day u:
   * - Assigned Long Conversation (5 blanks from TGAT1Speaking30D, 12/12 dialogues = 60/60 blanks across 30 days)
   * - Assigned Reading passage(s) (1 on normal days, 2 on Boss Days 15 & 30 = 32/32 unique passages) */
  function getDayRequiredAnchors(chapterNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var out = [];
    var seen = Object.create(null);

    function pushAnchor(it) {
      if (!it || !it.id || seen[String(it.id)] || !Array.isArray(it.opts) || it.opts.length < 3) return;
      seen[String(it.id)] = 1;
      out.push(Object.assign({}, it, { opts: it.opts.slice(), poolType: 'written' }));
    }

    var spkMod = E.TGAT1Speaking30D;
    if (spkMod && typeof spkMod.getItemsForDay === 'function') {
      var dayItems = spkMod.getItemsForDay(u) || [];
      dayItems.forEach(function (it) {
        if (it && it.category === 'long') {
          pushAnchor({
            id: it.id,
            source: 'speaking30d',
            part: 'speaking',
            category: 'long',
            c: it.c || 'conv.long',
            tag: it.tag || 'Speaking · Long Conv 5 ช่อง',
            dialogueId: it.dialogueId || '',
            dialogueTitle: it.dialogueTitle || '',
            setting: it.setting || '',
            ctx: it.ctx || '',
            stem: it.stem || '',
            opts: it.opts || [],
            ans: Number(it.ans) || 0,
            hint: it.afterClue || it.hint || '',
            why: it.why || '',
            rung: 2
          });
        }
      });
    } else if (spkMod && Array.isArray(spkMod.LONG_DIALOGUES)) {
      spkMod.LONG_DIALOGUES.forEach(function (dlg) {
        if (!dlg || Number(dlg.dayTarget) !== u) return;
        (dlg.blanks || []).forEach(function (bl) {
          pushAnchor({
            id: bl.id,
            source: 'speaking30d',
            part: 'speaking',
            category: 'long',
            c: 'conv.long',
            tag: 'Speaking · Long Conv 5 ช่อง',
            dialogueId: dlg.id,
            dialogueTitle: dlg.title,
            setting: dlg.setting,
            ctx: dlg.script,
            stem: bl.prompt,
            opts: bl.opts || [],
            ans: Number(bl.ans) || 0,
            hint: bl.afterClue || bl.hint || '',
            why: bl.why || '',
            rung: 2
          });
        });
      });
    }

    var passages = getPassagesForChapter(u, E);
    passages.forEach(function (p) {
      if (!p || !Array.isArray(p.items)) return;
      p.items.forEach(function (it, idx) {
        if (!it || !Array.isArray(it.options) || it.options.length < 3) return;
        pushAnchor({
          id: it.id || ('rc-anchor-' + u + '-' + (p.id || 'p') + '-' + idx),
          source: 'passages',
          part: 'rc',
          c: it.type || 'rc.detail',
          tag: 'Reading · ' + (p.genre || p.format || 'TGAT1 Passage'),
          passageId: p.id,
          ctx: (p.title ? p.title + '\n\n' : '') + (p.text || ''),
          stem: it.prompt || '',
          opts: it.options,
          ans: Number(it.answer) || 0,
          why: it.why || it.hint || '',
          rung: 3
        });
      });
    });

    return out;
  }

  /* Builds a balanced daily round (default 30 Qs = contiguous Long Conv/Reading anchors + balanced real exam Qs + curated Grade-S Cloze/Polysemy/Phrasal/Connector Qs) */
  function buildChapterMegaRound(chapterNo, count, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var lim = Math.max(10, Math.min(30, Number(count) || 30));
    var excl = getExcludedNodeBIds(u, E);
    var anchors = lim >= 15 ? getDayRequiredAnchors(u, E) : [];
    var pickedIds = Object.create(null);
    anchors.forEach(function (a) { if (a && a.id) pickedIds[String(a.id)] = 1; });
    var anchorSpk = 0, anchorRc = 0;
    anchors.forEach(function (a) {
      if (a.part === 'speaking') anchorSpk++;
      else if (a.part === 'rc') anchorRc++;
    });

    var remLim = Math.max(0, lim - anchors.length);
    var wNeed = Math.round(remLim * (2 / 3));
    var vNeed = remLim - wNeed;
    var fullPool = getChapterWrittenPool(u, E);
    var filteredPool = fullPool.filter(function (it) { return it && !excl[String(it.id)] && !pickedIds[String(it.id)]; });
    var activePool = filteredPool.length ? filteredPool : fullPool.filter(function (it) { return it && !pickedIds[String(it.id)]; });
    var s = getState();
    var wMap = (s.bankProgress && s.bankProgress[String(u)] && s.bankProgress[String(u)].written) || {};
    var unseen = activePool.filter(function (it) { return !Object.prototype.hasOwnProperty.call(wMap, it.id); });
    var missed = activePool.filter(function (it) { return wMap[it.id] === 0; });
    var seenOk = activePool.filter(function (it) { return wMap[it.id] === 1; });
    var orderedPool = unseen.concat(missed, seenOk);

    var totalTargetSpk = Math.round(lim * (2 / 3) * 0.4);
    var totalTargetRc = Math.round(lim * (2 / 3)) - totalTargetSpk - Math.round(lim * (2 / 3) * 0.3);
    var targetSpk = Math.max(0, Math.min(wNeed, totalTargetSpk - anchorSpk));
    var targetRc = Math.max(0, Math.min(wNeed - targetSpk, totalTargetRc - anchorRc));
    var targetTc = Math.max(0, wNeed - targetSpk - targetRc);
    var spkArr = [], tcArr = [], rcArr = [], restArr = [];
    orderedPool.forEach(function (it) {
      if (it.part === 'speaking' && spkArr.length < targetSpk) { spkArr.push(it); pickedIds[String(it.id)] = 1; }
      else if (it.part === 'tc' && tcArr.length < targetTc) { tcArr.push(it); pickedIds[String(it.id)] = 1; }
      else if (it.part === 'rc' && rcArr.length < targetRc) { rcArr.push(it); pickedIds[String(it.id)] = 1; }
      else restArr.push(it);
    });
    var wList = spkArr.concat(tcArr, rcArr);
    for (var ri = 0; ri < restArr.length && wList.length < wNeed; ri++) {
      if (!pickedIds[String(restArr[ri].id)]) { wList.push(restArr[ri]); pickedIds[String(restArr[ri].id)] = 1; }
    }
    wList = wList.map(function (it) { return Object.assign({}, it, { opts: it.opts.slice(), poolType: 'written' }); });

    var vList = vNeed > 0 ? buildChapterVocabRound(u, vNeed, E).filter(function (it) { return it && !excl[String(it.id)] && !pickedIds[String(it.id)]; }) : [];
    if (wList.length < wNeed) {
      var extraV = buildChapterVocabRound(u, Math.max(0, remLim - wList.length), E).filter(function (it) { return it && !excl[String(it.id)] && !pickedIds[String(it.id)]; });
      vList = extraV;
    } else if (vList.length < vNeed) {
      for (var rj = 0; rj < restArr.length && wList.length + vList.length < remLim; rj++) {
        if (!pickedIds[String(restArr[rj].id)]) {
          wList.push(Object.assign({}, restArr[rj], { opts: restArr[rj].opts.slice(), poolType: 'written' }));
          pickedIds[String(restArr[rj].id)] = 1;
        }
      }
    }
    // Interleave non-anchor items smoothly: 2 real written -> 1 curated Grade-S vocab/cloze, then append contiguous anchors
    var out = [];
    var wi = 0, vi = 0;
    while (out.length < remLim && (wi < wList.length || vi < vList.length)) {
      if (wi < wList.length) out.push(wList[wi++]);
      if (out.length < remLim && wi < wList.length) out.push(wList[wi++]);
      if (out.length < remLim && vi < vList.length) out.push(vList[vi++]);
    }
    return anchors.length ? out.concat(anchors.slice(0, Math.max(anchors.length, lim - out.length))) : out;
  }

  /* Builds a curated 20-30 Q cross-day round pulling top-yield questions across unlocked days */
  function buildGlobalMegaRound(count, env) {
    var E = env || W;
    var lim = Math.max(10, Math.min(30, Number(count) || 20));
    var perDay = 2;
    var days = [];
    for (var d = 1; d <= TOTAL_CHAPTERS; d++) days.push(d);
    for (var i = days.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = days[i]; days[i] = days[j]; days[j] = tmp;
    }
    var out = [];
    var seen = Object.create(null);
    for (var k = 0; k < days.length && out.length < lim; k++) {
      var chunk = buildChapterMegaRound(days[k], perDay, E);
      for (var m = 0; m < chunk.length && out.length < lim; m++) {
        var it = chunk[m];
        if (!it || seen[it.id]) continue;
        seen[it.id] = 1;
        out.push(Object.assign({}, it, { dayOrigin: days[k] }));
      }
    }
    return out;
  }

  function getGlobalCoverageSummary(env) {
    var E = env || W;
    var part = buildFullWrittenPartition(E);
    var totalWritten = part.summary.total;
    var totalVocab = 0;
    var doneWritten = 0;
    var doneVocab = 0;
    for (var u = 1; u <= TOTAL_CHAPTERS; u++) {
      var st = getChapterBankStats(u, E);
      totalVocab += st.vocabTotal;
      doneWritten += st.writtenDone;
      doneVocab += st.vocabDone;
    }
    return {
      chapters: TOTAL_CHAPTERS,
      breakdown: part.summary,
      writtenTotal: totalWritten,
      writtenDone: doneWritten,
      vocabTotal: totalVocab,
      vocabDone: doneVocab,
      grandTotal: totalWritten + totalVocab,
      grandDone: doneWritten + doneVocab
    };
  }

  /* ------------------------------------------------------------------ Pre-Passage Lexical Priming */
  function extractPrimedVocabForChapter(chapterNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var ch = getChapterMeta(u, E);
    var pd = E.TGAT1_PATH_DATA || {};
    var corpusMap = Object.create(null);
    getStudioWords(E).forEach(function (w) {
      if (w && w.w) corpusMap[String(w.w).toLowerCase()] = w;
    });
    if (pd.words) {
      Object.keys(pd.words).forEach(function (k) {
        var lk = String(k).toLowerCase();
        if (!corpusMap[lk]) corpusMap[lk] = pd.words[k];
      });
    }

    var texts = [];
    if (ch && ch.practice) {
      var refs = [].concat(ch.practice.s || [], ch.practice.r || []);
      refs.forEach(function (r) {
        var q = (r && r.src === 'bank' && typeof E.VLT_get === 'function') ? E.VLT_get(r.id) : null;
        if (q) texts.push(String(q.context || '') + ' ' + String(q.prompt || ''));
      });
    }
    var passages = getPassagesForChapter(u, E);
    passages.forEach(function (p) {
      texts.push(String(p.title || '') + ' ' + String(p.text || ''));
    });

    var joined = texts.join(' ');
    var tokens = joined.toLowerCase().match(/[a-z]{4,}/g) || [];
    var seen = new Set();
    var primed = [];

    for (var i = 0; i < tokens.length && primed.length < 12; i++) {
      var tok = tokens[i];
      if (STOP_WORDS.has(tok) || seen.has(tok)) continue;
      var match = corpusMap[tok]
        || (tok.endsWith('s') && corpusMap[tok.slice(0, -1)])
        || (tok.endsWith('ed') && (corpusMap[tok.slice(0, -2)] || corpusMap[tok.slice(0, -1)]))
        || (tok.endsWith('ing') && (corpusMap[tok.slice(0, -3)] || corpusMap[tok.slice(0, -3) + 'e']));
      if (match && match.w && !seen.has(String(match.w).toLowerCase())) {
        seen.add(String(match.w).toLowerCase());
        primed.push({
          w: match.w,
          th: match.th || '',
          pos: match.pos || '',
          ex: match.ex || '',
          cefr: match.cefr || match.lv || '',
          fromPassage: true
        });
      }
    }

    if (primed.length < 6) {
      var fallback = (ch && Array.isArray(ch.words) && ch.words.length)
        ? ch.words.map(function (k) { return corpusMap[String(k).toLowerCase()]; }).filter(Boolean)
        : getChapterAllocatedWords(u, E);
      for (var j = 0; j < fallback.length && primed.length < 8; j++) {
        var fw = fallback[j];
        if (!fw || !fw.w || seen.has(String(fw.w).toLowerCase())) continue;
        seen.add(String(fw.w).toLowerCase());
        primed.push({ w: fw.w, th: fw.th || '', pos: fw.pos || '', ex: fw.ex || '', cefr: fw.cefr || '', fromPassage: false });
      }
    }
    return primed;
  }

  /* Exact 32/32 passage partition across 30 days:
   * 28 days get 1 unique passage each; Midpoint Boss (Day 15) & Final Boss (Day 30) get 2 unique passages each = 32/32 exact! */
  function getPassagesForChapter(chapterNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var all = getAllPassages(E);
    if (!all.length) return [];
    // Order passages smoothly from Functional (easiest) -> Health/Env -> Psych/Tech -> Opinion (hardest)
    var genreOrder = { functional: 1, health: 2, environment: 3, psychology: 4, tech_biz: 5, opinion: 6 };
    var sorted = all.map(function (p, idx) {
      return { p: p, g: genreOrder[p.genreKey] || 3, i: idx };
    }).sort(function (a, b) { return a.g - b.g || a.i - b.i; }).map(function (x) { return x.p; });

    var cursor = 0;
    for (var chIdx = 1; chIdx <= TOTAL_CHAPTERS; chIdx++) {
      var count = (chIdx === 15 || chIdx === 30) ? 2 : 1;
      if (chIdx === u) {
        var slice = [];
        for (var k = 0; k < count; k++) {
          slice.push(sorted[(cursor + k) % sorted.length]);
        }
        return slice;
      }
      cursor += count;
    }
    return [sorted[0]];
  }

  /* ------------------------------------------------------------------ Adaptive Chapter Morphing */
  function computeAdaptiveMorph(hubState, autopilotState) {
    var ap = autopilotState || (W.TGAT1HubScience && typeof W.TGAT1HubScience.getAutopilotState === 'function' ? W.TGAT1HubScience.getAutopilotState() : null);
    var rx = (ap && ap.activePrescription) || {};
    var counts = (ap && ap.causeCounts) || {};
    var topCause = (ap && ap.lastAutoReason && ap.lastAutoReason.id) || '';
    var vCnt = Number(counts.vocab) || 0;
    var tCnt = (Number(counts.trap) || 0) + (Number(counts.grammar) || 0);
    var rCnt = Number(counts.rush) || 0;

    if (rx.mode === 'vocab_heavy' || (vCnt >= 2 && vCnt >= tCnt && vCnt >= rCnt) || topCause === 'vocab') {
      return {
        mode: 'vocab_heavy',
        label: 'ปรับอัตโนมัติ: เน้นคลังศัพท์ 55%',
        reason: 'ช่วงหลังพลาดที่ความหมายคำศัพท์บ่อย → บทนี้เพิ่มการ์ดทวนศัพท์และความหมายรองให้แน่นขึ้น',
        weights: { vocab: 55, cloze: 20, speaking: 15, reading: 10 },
        skipBasicCards: false
      };
    }
    if (rx.mode === 'trap_surgery' || (tCnt >= 2 && tCnt > vCnt) || topCause === 'trap' || topCause === 'grammar') {
      return {
        mode: 'trap_surgery',
        label: 'ปรับอัตโนมัติ: เน้นจับทางช้อยส์หลอก 60%',
        reason: 'ศัพท์เริ่มแม่นแล้วแต่ยังโดนตัวลวงโครงสร้าง → ย่อการ์ดพื้นฐานแล้วเพิ่มด่านเทียบ 2 ช้อยส์ใกล้กันและจับจุดหลอก',
        weights: { vocab: 20, cloze: 45, speaking: 15, reading: 20 },
        skipBasicCards: true
      };
    }
    if (rCnt >= 2 || topCause === 'rush') {
      return {
        mode: 'speed_reading',
        label: 'ปรับอัตโนมัติ: คุมจังหวะ 1 นาที/ข้อ',
        reason: 'ช่วงหลังตอบเร็วเกินไปจนพลาดรายละเอียด → บทนี้เน้นฝึกสแกน 5 วินาทีและหาหลักฐานก่อนตอบ',
        weights: { vocab: 25, cloze: 25, speaking: 25, reading: 25 },
        skipBasicCards: false
      };
    }
    return {
      mode: 'balanced',
      label: 'ปรับอัตโนมัติ: สมดุลตามแนวข้อสอบ TGAT1',
      reason: 'จัดสัดส่วนตรงน้ำหนักข้อสอบจริง Speaking 50% + Reading/Cloze 50% และปรับตามผลฝึกของคุณอัตโนมัติ',
      weights: { vocab: 30, cloze: 25, speaking: 25, reading: 20 },
      skipBasicCards: false
    };
  }

  /* ------------------------------------------------------------------ 2-Choice Showdown Engine */
  function similarityScore(a, b) {
    var sa = String(a || '').toLowerCase().trim();
    var sb = String(b || '').toLowerCase().trim();
    if (!sa || !sb) return 0;
    var score = Math.max(0, 12 - Math.abs(sa.length - sb.length));
    var prefix = 0;
    while (prefix < sa.length && prefix < sb.length && sa[prefix] === sb[prefix]) prefix++;
    score += prefix * 3;
    var ta = new Set(sa.split(/\s+/));
    sb.split(/\s+/).forEach(function (t) { if (t.length >= 3 && ta.has(t)) score += 6; });
    return score;
  }

  function buildTwoChoiceShowdown(item) {
    if (!item || !Array.isArray(item.opts) || item.opts.length < 3) return null;
    var ansIdx = Number(item.ans);
    if (!Number.isInteger(ansIdx) || ansIdx < 0 || ansIdx >= item.opts.length) return null;
    var ansText = item.opts[ansIdx];
    var distractors = [];
    for (var i = 0; i < item.opts.length; i++) {
      if (i === ansIdx) continue;
      distractors.push({ idx: i, text: item.opts[i], sim: similarityScore(ansText, item.opts[i]) });
    }
    distractors.sort(function (a, b) { return b.sim - a.sim; });
    var hardest = distractors[0];
    var eliminated = distractors.slice(1).map(function (d) { return d.text; });
    var flip = (String(item.id || ansText).length % 2) === 1;
    var pairOpts = flip ? [hardest.text, ansText] : [ansText, hardest.text];
    var pairAns = flip ? 1 : 0;
    return {
      t: 'showdown',
      id: 'sd:' + String(item.id || 'q'),
      srcId: item.id || '',
      c: item.c || 'mixed',
      stem: item.stem || '',
      ctx: item.ctx || '',
      opts: pairOpts,
      ans: pairAns,
      eliminated: eliminated,
      why: item.why || 'เทียบความต่างสำคัญระหว่าง 2 ช้อยส์สุดท้ายตามบริบทและโครงสร้างประโยค'
    };
  }

  /* ------------------------------------------------------------------ Wrong-Choice Reverse Engineering */
  var TRAP_DIAGNOSES = Object.freeze([
    { id: 'pos', label: 'ชนิดคำ (POS) หรือโครงสร้างหน้า-หลังช่องว่างผิดตำแหน่ง' },
    { id: 'verb', label: 'รูปกริยาผิด (Tense / Active-Passive / กริยาไม่แท้ซ้อนกัน)' },
    { id: 'meaning', label: 'ความหมายหรือโทนขัดกับคำเชื่อมและบริบทของประโยค' },
    { id: 'extreme', label: 'ข้อมูลเกินจริง สุดโต่ง หรือไม่ตรงตามบทสนทนา/บทความจริง' }
  ]);

  function inferTrapDiagnosisId(item, wrongText) {
    var c = String((item && item.c) || '').toLowerCase();
    var why = String((item && item.why) || '').toLowerCase();
    var wt = String(wrongText || '').toLowerCase();
    if (/word-form|article|prep|relative|noun-clause|compare/.test(c) || /คำนาม|คุณศัพท์|pos|ชนิดคำ|บุพบท/.test(why)) return 'pos';
    if (/tense|passive|agreement|modal|participle|gerund|verb/.test(c) || /กริยา|tense|passive|v\.3|v-ing|เอกพจน์|พหูพจน์/.test(why)) return 'verb';
    if (/^rc\.|^qr\.|^conv\./.test(c) || /always|never|only|all|เกินจริง|บทความ|สนทนา|ไม่ตรง/.test(why + ' ' + wt)) return 'extreme';
    return 'meaning';
  }

  function buildReverseEngineeringCard(item) {
    if (!item || !Array.isArray(item.opts) || item.opts.length < 2) return null;
    var ansIdx = Number(item.ans);
    if (!Number.isInteger(ansIdx) || ansIdx < 0 || ansIdx >= item.opts.length) return null;
    var wrongIdx = ansIdx === 0 ? 1 : 0;
    var wrongText = item.opts[wrongIdx];
    var diagId = inferTrapDiagnosisId(item, wrongText);
    var opts = TRAP_DIAGNOSES.map(function (d) { return d.label; });
    var ans = TRAP_DIAGNOSES.findIndex(function (d) { return d.id === diagId; });
    if (ans < 0) ans = 2;
    return {
      t: 'reveng',
      id: 're:' + String(item.id || 'q'),
      c: item.c || 'mixed',
      stem: item.stem || '',
      ctx: item.ctx || '',
      correctChoice: item.opts[ansIdx],
      wrongChoice: wrongText,
      opts: opts,
      ans: ans,
      why: item.why || 'การจับจุดผิดของตัวลวงได้ทันทีช่วยตัดช้อยส์ในห้องสอบจริงเร็วขึ้นเกือบเท่าตัว'
    };
  }

  /* ------------------------------------------------------------------ Cross-Chapter Ghost Traps */
  function pickGhostTrapRefs(unitNo, env) {
    var E = env || W;
    var u = Math.max(1, Number(unitNo) || 1);
    var pd = E.TGAT1_PATH_DATA;
    if (!pd || !Array.isArray(pd.chapters) || u <= 1) return [];
    var lookbackStart = Math.max(1, Math.min(36, u) - 4);
    var lookbackEnd = Math.max(1, Math.min(36, u) - 1);
    var out = [];
    for (var prevU = lookbackEnd; prevU >= lookbackStart && out.length < 2; prevU--) {
      var prevCh = pd.chapters[prevU - 1];
      if (!prevCh || !prevCh.practice) continue;
      var pool = [].concat(prevCh.practice.g || [], prevCh.practice.s || [], prevCh.practice.r || []);
      if (pool.length) {
        var pick = pool[(u + prevU) % pool.length];
        out.push(Object.assign({}, pick, { ghostTrap: true, fromUnit: prevU }));
      }
    }
    return out;
  }

  /* ------------------------------------------------------------------ Pre-Test Fast-Forward Evaluator */
  function evaluatePreTestFastForward(flow) {
    if (!flow || !Array.isArray(flow.cards)) return { ready: false, perfect: false, answered: 0, correct: 0, total: 0 };
    var total = 0, answered = 0, correct = 0, firstAfterPreIdx = -1;
    for (var i = 0; i < flow.cards.length; i++) {
      var c = flow.cards[i];
      if (c && c.pre) {
        total++;
        var a = flow.ans && flow.ans[i];
        if (a && a.ph === 'fb') {
          answered++;
          if (a.ok1) correct++;
        }
        firstAfterPreIdx = i + 1;
      }
    }
    var perfect = total >= 3 && answered === total && correct === total;
    return { ready: answered === total && total > 0, perfect: perfect, answered: answered, correct: correct, total: total, firstAfterPreIdx: firstAfterPreIdx };
  }

  function findFastForwardTargetIndex(cards, fromIdx) {
    if (!Array.isArray(cards)) return -1;
    for (var i = Math.max(0, fromIdx); i < cards.length; i++) {
      var c = cards[i];
      if (!c) continue;
      if (c.t === 'showdown' || c.t === 'reveng' || c.part === 's' || c.part === 'r') return i;
    }
    return -1;
  }

  /* ------------------------------------------------------------------ 48-Hour Post-Chapter Verification */
  function scheduleVerification(unitNo, completedAtMs) {
    var u = String(Number(unitNo) || 1);
    var s = getState();
    var at = Number(completedAtMs) || Date.now();
    s.verifications[u] = {
      unit: Number(unitNo) || 1,
      completedAt: at,
      dueAt: at + 48 * HOUR,
      verified: false,
      attempts: (s.verifications[u] && s.verifications[u].attempts) || 0
    };
    saveState(s);
    return s.verifications[u];
  }

  function getDueVerifications(nowMs, hubUnits) {
    var t = Number(nowMs) || Date.now();
    var s = getState();
    if (hubUnits && typeof hubUnits === 'object') {
      var changed = false;
      Object.keys(hubUnits).forEach(function (k) {
        var u = hubUnits[k];
        if (!u || (u.st !== 'done' && !u.completed)) return;
        if (!s.verifications[k]) {
          var at = Number(u.completed) || (t - 49 * HOUR);
          s.verifications[k] = { unit: Number(k), completedAt: at, dueAt: at + 48 * HOUR, verified: false, attempts: 0 };
          changed = true;
        }
      });
      if (changed) saveState(s);
    }
    return Object.values(s.verifications).filter(function (v) {
      return v && !v.verified && Number(v.dueAt) <= t;
    }).sort(function (a, b) { return a.dueAt - b.dueAt; });
  }

  function completeVerification(unitNo, score, total) {
    var u = String(Number(unitNo) || 1);
    var s = getState();
    var sc = Number(score) || 0;
    var tt = Math.max(1, Number(total) || 3);
    var passed = sc >= Math.ceil(tt * 0.67);
    var prev = s.verifications[u] || { unit: Number(unitNo) || 1, completedAt: Date.now(), attempts: 0 };
    s.verifications[u] = {
      unit: Number(unitNo) || 1,
      completedAt: prev.completedAt || Date.now(),
      dueAt: passed ? 0 : (Date.now() + 24 * HOUR),
      verified: passed,
      lastScore: sc,
      total: tt,
      attempts: (Number(prev.attempts) || 0) + 1,
      verifiedAt: passed ? Date.now() : 0
    };
    saveState(s);
    return s.verifications[u];
  }

  /* ------------------------------------------------------------------ 7 Simulated Mini-TGAT1 Checkpoints (1 per 4 chapters = 28) */
  var MINI_CHECKPOINTS = Object.freeze((function () {
    var arr = [];
    for (var cp = 1; cp <= 7; cp++) {
      var from = (cp - 1) * 4 + 1;
      var to = Math.min(TOTAL_CHAPTERS, cp * 4);
      arr.push({
        cp: cp,
        from: from,
        to: to,
        title: 'Mini-TGAT1 Checkpoint ' + cp + ' (บทที่ ' + from + '–' + to + ')',
        minutes: 15,
        totalQuestions: 15,
        ratio: { speaking: 7, tc: 4, rc: 4 }
      });
    }
    return arr;
  })());

  function getMiniCheckpoints(hubState) {
    var s = getState();
    var units = (hubState && hubState.units) || {};
    var allCh = getAllChapters(W);
    return MINI_CHECKPOINTS.map(function (def) {
      var rec = s.checkpoints[String(def.cp)] || null;
      var doneCount = 0;
      for (var u = def.from; u <= def.to; u++) {
        var meta = allCh[u - 1];
        var doneSpiral = Boolean((s.chapterDone && s.chapterDone[String(u)] && s.chapterDone[String(u)].done) || (s.labDone && s.labDone[String(u)] && s.labDone[String(u)].done));
        var doneCore = Boolean(meta && meta.coreUnit && units[meta.coreUnit] && units[meta.coreUnit].st === 'done');
        if (doneSpiral || doneCore) doneCount++;
      }
      return Object.assign({}, def, {
        doneInBlock: doneCount,
        attempts: rec ? rec.attempts : 0,
        bestScore: rec ? rec.bestScore : 0,
        bestPct: rec ? rec.bestPct : 0,
        projectedScore: rec ? rec.projectedScore : 0,
        passed: Boolean(rec && rec.bestPct >= 75),
        recommended: (!rec || rec.bestPct < 75) && doneCount >= 2
      });
    });
  }

  function saveMiniCheckpointResult(cpNo, score, total, breakdown) {
    var cp = Math.max(1, Math.min(7, Number(cpNo) || 1));
    var sc = Math.max(0, Number(score) || 0);
    var tt = Math.max(1, Number(total) || 15);
    var pct = Math.round((sc / tt) * 100);
    var s = getState();
    var prev = s.checkpoints[String(cp)] || { bestPct: 0, bestScore: 0, attempts: 0 };
    s.checkpoints[String(cp)] = {
      cp: cp,
      bestScore: pct >= (Number(prev.bestPct) || 0) ? sc : (Number(prev.bestScore) || sc),
      bestPct: Math.max(Number(prev.bestPct) || 0, pct),
      lastScore: sc,
      lastPct: pct,
      total: tt,
      projectedScore: pct,
      breakdown: breakdown || null,
      attempts: (Number(prev.attempts) || 0) + 1,
      at: Date.now()
    };
    saveState(s);
    return s.checkpoints[String(cp)];
  }

  /* Deterministic unique distractor pickers (guarantee 0 duplicate options) */
  function pickUniqueIdiomDistractors(idioms, correctIdm, seedIdx) {
    var fallbacks = [
      'I have no idea about that.',
      'Maybe we should try next month.',
      'Please wait outside the office.',
      'I completely forgot to bring it.',
      'Never mind, we can cancel it.'
    ];
    var correctResp = String((correctIdm && correctIdm.resp) || '').trim();
    var seen = new Set();
    if (correctResp) seen.add(correctResp.toLowerCase());
    var out = [];
    var len = Array.isArray(idioms) ? idioms.length : 0;
    if (len > 0) {
      for (var step = 1; step <= len && out.length < 3; step++) {
        var cand = idioms[(seedIdx + step * 7) % len];
        var resp = String((cand && cand.resp) || '').trim();
        if (!resp) continue;
        var key = resp.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(resp);
      }
    }
    for (var f = 0; f < fallbacks.length && out.length < 3; f++) {
      var fk = fallbacks[f].toLowerCase();
      if (!seen.has(fk)) {
        seen.add(fk);
        out.push(fallbacks[f]);
      }
    }
    return [correctResp || 'That makes total sense.'].concat(out.slice(0, 3));
  }

  function pickUniqueThaiMeanings(poolWords, correctText, seedIdx) {
    var fallbacks = ['ความหมายเชิงเปรียบเทียบ', 'ลักษณะที่เกิดขึ้นชั่วคราว', 'การดำเนินการตามขั้นตอน', 'ข้อจำกัดในสถานการณ์จริง'];
    var cStr = String(correctText || '').trim();
    var seen = new Set();
    if (cStr) seen.add(cStr.toLowerCase());
    var out = [];
    var len = Array.isArray(poolWords) ? poolWords.length : 0;
    if (len > 0) {
      for (var step = 1; step <= len && out.length < 3; step++) {
        var w = poolWords[(seedIdx + step * 5) % len];
        var th = String((w && w.th) || '').trim();
        if (!th) continue;
        var k = th.toLowerCase();
        if (seen.has(k)) continue;
        seen.add(k);
        out.push(th);
      }
    }
    for (var f = 0; f < fallbacks.length && out.length < 3; f++) {
      if (!seen.has(fallbacks[f])) {
        seen.add(fallbacks[f]);
        out.push(fallbacks[f]);
      }
    }
    return [cStr || 'ความหมายหลัก'].concat(out.slice(0, 3));
  }

  /* Builds exact 15-question Mini-TGAT1 Blueprint (7 Speaking + 4 Text Completion + 4 Reading)
   * Partitioned cleanly across cp 1..12 so all 180 checkpoint slots have 0 overlapping IDs. */
  function buildMiniCheckpointItems(cpNo, env) {
    var E = env || W;
    var cp = Math.max(1, Math.min(12, Number(cpNo) || 1));
    var bank = Array.isArray(E.VLT_BANK) ? E.VLT_BANK : [];
    var sxItems = (E.TGAT1_STRUCTURE_EXTRA && Array.isArray(E.TGAT1_STRUCTURE_EXTRA.items)) ? E.TGAT1_STRUCTURE_EXTRA.items : [];
    var extraG = (E.TGAT1_EXAM_PACK_V56 && Array.isArray(E.TGAT1_EXAM_PACK_V56.extraGrammar)) ? E.TGAT1_EXAM_PACK_V56.extraGrammar : [];
    var passages = getAllPassages(E);
    var idioms = (E.TGAT1_IDIOMS && Array.isArray(E.TGAT1_IDIOMS.entries)) ? E.TGAT1_IDIOMS.entries : [];

    var speakingOut = [];
    var tcOut = [];
    var rcOut = [];
    var usedIds = new Set();

    var bankSpeak = bank.filter(function (q) { return q && (q.category === 'qr' || q.category === 'short' || q.category === 'long'); });
    var speakStart = (cp - 1) * 7;
    for (var i = 0; i < bankSpeak.length && speakingOut.length < 7; i++) {
      var q = bankSpeak[(speakStart + i) % bankSpeak.length];
      if (!q || !q.id || usedIds.has(q.id)) continue;
      usedIds.add(q.id);
      speakingOut.push({
        id: q.id, part: 'speaking', partLabel: 'Speaking (7 ข้อ)', c: q.category || 'qr.social',
        ctx: q.context || '', stem: q.prompt || '', opts: (q.options || []).slice(), ans: Number(q.answer) || 0,
        why: q.explanation || ''
      });
    }
    for (var ii = 0; ii < idioms.length && speakingOut.length < 7; ii++) {
      var idmIdx = ((cp - 1) * 7 + ii) % idioms.length;
      var idm = idioms[idmIdx];
      if (!idm || !idm.ex) continue;
      var idmId = 'cp-idm-' + cp + '-' + (idm.id || idmIdx);
      if (usedIds.has(idmId)) continue;
      usedIds.add(idmId);
      speakingOut.push({
        id: idmId, part: 'speaking', partLabel: 'Speaking (7 ข้อ)', c: 'qr.social',
        ctx: 'สถานการณ์สื่อสารประจำวัน', stem: idm.ex.q || '',
        opts: pickUniqueIdiomDistractors(idioms, idm, idmIdx),
        ans: 0, why: idm.idiom + ' = ' + idm.th + ' → ' + (idm.respTh || '')
      });
    }

    var tcPool = sxItems.concat(extraG);
    var tcStart = (cp - 1) * 4;
    for (var ti = 0; ti < tcPool.length && tcOut.length < 4; ti++) {
      var sxIdx = (tcStart + ti) % tcPool.length;
      var sx = tcPool[sxIdx];
      if (!sx) continue;
      var opts = sx.options || sx.o || [];
      var stemTxt = String(sx.prompt || sx.p || sx.s || '').trim();
      if (opts.length < 3 || !stemTxt) continue;
      var tcId = sx.i || ('cp-tc-' + cp + '-' + sxIdx);
      if (usedIds.has(tcId)) continue;
      usedIds.add(tcId);
      tcOut.push({
        id: tcId, part: 'tc', partLabel: 'Text Completion (4 ข้อ)', c: sx.f || 'tc.structure',
        ctx: sx.ctx || '', stem: stemTxt, opts: opts.slice(), ans: Number(sx.answer != null ? sx.answer : sx.a) || 0,
        why: sx.explanation || sx.w || sx.h || ''
      });
    }

    if (passages.length) {
      var p = passages[(cp - 1) % passages.length];
      (p.items || []).slice(0, 4).forEach(function (it, idx) {
        var rcId = it.id || ('cp-rc-' + cp + '-' + idx);
        if (usedIds.has(rcId)) return;
        usedIds.add(rcId);
        rcOut.push({
          id: rcId, part: 'rc', partLabel: 'Reading (4 ข้อ)', c: it.type || 'rc.detail',
          ctx: p.title + '\n\n' + p.text, stem: it.prompt || '', opts: (it.options || []).slice(), ans: Number(it.answer) || 0,
          why: it.why || it.hint || ''
        });
      });
    }
    var bankRc = bank.filter(function (q) { return q && q.category === 'rc'; });
    var rcStart = (cp - 1) * 4;
    for (var ri = 0; ri < bankRc.length && rcOut.length < 4; ri++) {
      var rq = bankRc[(rcStart + ri) % bankRc.length];
      if (!rq || !rq.id || usedIds.has(rq.id)) continue;
      usedIds.add(rq.id);
      rcOut.push({
        id: rq.id, part: 'rc', partLabel: 'Reading (4 ข้อ)', c: 'rc.detail',
        ctx: rq.context || '', stem: rq.prompt || '', opts: (rq.options || []).slice(), ans: Number(rq.answer) || 0,
        why: rq.explanation || ''
      });
    }

    return speakingOut.slice(0, 7).concat(tcOut.slice(0, 4), rcOut.slice(0, 4));
  }

  /* ------------------------------------------------------------------ Integrated Chapter Drill & Boss Session Builder (Ch 1..28) */
  function buildLabSession(chapterNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(TOTAL_CHAPTERS, Number(chapterNo) || 1));
    var meta = getChapterMeta(u, E);
    if (!meta) return null;

    var items = [];
    var sxItems = (E.TGAT1_STRUCTURE_EXTRA && Array.isArray(E.TGAT1_STRUCTURE_EXTRA.items)) ? E.TGAT1_STRUCTURE_EXTRA.items : [];
    var extraG = (E.TGAT1_EXAM_PACK_V56 && Array.isArray(E.TGAT1_EXAM_PACK_V56.extraGrammar)) ? E.TGAT1_EXAM_PACK_V56.extraGrammar : [];
    var idioms = (E.TGAT1_IDIOMS && Array.isArray(E.TGAT1_IDIOMS.entries)) ? E.TGAT1_IDIOMS.entries : [];
    var bank = Array.isArray(E.VLT_BANK) ? E.VLT_BANK : [];
    var passages = getPassagesForChapter(u, E);
    var primed = extractPrimedVocabForChapter(u, E);
    var allocWords = getChapterAllocatedWords(u, E);
    var lid = meta.labId || '';
    var excl = getExcludedNodeBIds(u, E);

    if (lid === 'showdown-2choice') {
      // Dedicated 2-Choice Showdown Lab (10 curated 50/50 showdowns + 1 Reverse Engineering)
      var sdSources = [];
      bank.slice(0, 240).forEach(function (q) {
        if (q && String(q.prompt || '').trim().length >= 6 && Array.isArray(q.options) && q.options.length >= 4) {
          sdSources.push({ id: q.id, c: q.category || 'mixed', stem: q.prompt, ctx: q.context || '', opts: q.options, ans: q.answer, why: q.explanation || '' });
        }
      });
      sxItems.slice(0, 80).forEach(function (s) {
        if (s && String(s.s || s.prompt || s.p || '').trim().length >= 6 && Array.isArray(s.o) && s.o.length >= 4) {
          sdSources.push({ id: s.i, c: s.f || 'tc.structure', stem: s.s || s.prompt || s.p || '', ctx: s.ctx || '', opts: s.o, ans: s.a, why: s.w || s.h || '' });
        }
      });
      for (var si = 0; si < sdSources.length && items.length < 10; si++) {
        var sdCard = buildTwoChoiceShowdown(sdSources[(si * 13) % sdSources.length]);
        if (sdCard) items.push(Object.assign(sdCard, { rung: 2, tag: '⚡ 2-Choice Showdown · ดวล 2 ช้อยส์สุดท้าย' }));
      }
      if (sdSources.length >= 2) {
        var reS = buildReverseEngineeringCard(sdSources[5 % sdSources.length]);
        if (reS) items.push(Object.assign(reS, { rung: 3, tag: '🔍 Reverse Engineering · ทำไมช้อยส์นี้ถึงผิด?' }));
      }
    } else if (lid === 'reverse-autopsy') {
      // Dedicated Wrong-Choice Autopsy Lab (8 Reverse Engineering cards + 1 Showdown)
      var reSources = [];
      sxItems.slice(0, 80).forEach(function (s) {
        if (s && String(s.s || s.prompt || s.p || '').trim().length >= 6 && Array.isArray(s.o) && s.o.length >= 4) {
          reSources.push({ id: s.i, c: s.f || 'tc.structure', stem: s.s || s.prompt || s.p || '', ctx: s.ctx || '', opts: s.o, ans: s.a, why: s.w || s.h || '' });
        }
      });
      bank.slice(0, 240).forEach(function (q) {
        if (q && String(q.prompt || '').trim().length >= 6 && Array.isArray(q.options) && q.options.length >= 4) {
          reSources.push({ id: q.id, c: q.category || 'mixed', stem: q.prompt, ctx: q.context || '', opts: q.options, ans: q.answer, why: q.explanation || '' });
        }
      });
      for (var ri = 0; ri < reSources.length && items.length < 8; ri++) {
        var reCard = buildReverseEngineeringCard(reSources[(ri * 11) % reSources.length]);
        if (reCard) items.push(Object.assign(reCard, { rung: 2, tag: '🔍 Wrong-Choice Autopsy · ผ่าศพตัวลวง' }));
      }
      if (reSources.length >= 2) {
        var sdR = buildTwoChoiceShowdown(reSources[3 % reSources.length]);
        if (sdR) items.push(Object.assign(sdR, { rung: 3, tag: '⚡ 2-Choice Showdown · ดวล 2 ช้อยส์สุดท้าย' }));
      }
    } else if (lid === 'thai-l1-detox') {
      // Dedicated Thai-L1 Trap Detox Lab (8 curated Thai-L1 traps + 2 used-to/prep structure items + Showdown + Autopsy)
      THAI_L1_TRAPS.forEach(function (tr) {
        items.push(Object.assign({ rung: 1 }, tr, { opts: tr.opts.slice() }));
      });
      var l1Pool = sxItems.filter(function (x) { return x && !excl[String(x.i || '')] && (x.f === 'tc.used-to' || x.f === 'tc.preposition' || x.f === 'tc.gerund-inf'); });
      l1Pool.slice(0, 2).forEach(function (sx, idx) {
        var opts = sx.options || sx.o || [];
        var stemTxt = String(sx.prompt || sx.p || sx.s || '').trim();
        if (opts.length >= 4 && stemTxt) {
          items.push({
            id: sx.i || ('l1-sx-' + idx), rung: 2, tag: 'Thai-L1 Structure Drill', c: sx.f || 'tc.used-to',
            ctx: sx.ctx || '', stem: stemTxt, opts: opts.slice(), ans: Number(sx.answer != null ? sx.answer : sx.a) || 0,
            why: sx.explanation || sx.w || sx.h || ''
          });
        }
      });
      if (items.length >= 2) {
        var sdL = buildTwoChoiceShowdown(items[0]);
        if (sdL) items.push(Object.assign(sdL, { rung: 3, tag: '⚡ 2-Choice Showdown · ดวล 2 ช้อยส์สุดท้าย' }));
        var reL = buildReverseEngineeringCard(items[1]);
        if (reL) items.push(Object.assign(reL, { rung: 3, tag: '🔍 Reverse Engineering · ทำไมช้อยส์นี้ถึงผิด?' }));
      }
    } else if (meta.archetype === 'speaking') {
      var fns = meta.idiomFns || [];
      var matchedIdioms = idioms.filter(function (e) { return !fns.length || fns.indexOf(e.fn) >= 0; });
      matchedIdioms.slice(0, 6).forEach(function (idm, i) {
        items.push({
          id: 'lab-' + u + '-idm-' + i, rung: 1, tag: 'Speaking Idiom & Register', c: 'qr.social',
          ctx: 'สำนวนออกสอบจริง · ' + idm.fn, stem: (idm.ex && idm.ex.q) || ('ถ้าอีกฝ่ายพูดว่า "' + idm.idiom + '" หมายถึงอะไร?'),
          opts: pickUniqueIdiomDistractors(idioms, idm, u * 5 + i * 3),
          ans: 0, why: idm.idiom + ' (' + idm.th + ') → ' + (idm.respTh || '')
        });
      });
      var bSpeak = bank.filter(function (q) { return q && !excl[String(q.id || '')] && String(q.prompt || '').trim().length >= 6 && (q.category === 'qr' || q.category === 'short' || q.category === 'long'); });
      var speakSpan = Math.max(1, bSpeak.length - 4);
      var speakOffset = ((Math.max(1, u) - 1) * 6) % speakSpan;
      bSpeak.slice(speakOffset, speakOffset + 4).forEach(function (q) {
        items.push({
          id: q.id, rung: 2, tag: 'Exam Speaking Arena', c: q.category || 'conv.short',
          ctx: q.context || '', stem: q.prompt || '', opts: (q.options || []).slice(), ans: Number(q.answer) || 0,
          why: q.explanation || ''
        });
      });
      if (E.TGAT1Speaking30D && typeof E.TGAT1Speaking30D.getItemsForDay === 'function') {
        var s30 = (E.TGAT1Speaking30D.getItemsForDay(u) || []).filter(function (sp) { return sp && sp.category !== 'long' && !excl[String(sp.id || '')]; });
        if (s30.length < 2 && typeof E.TGAT1Speaking30D.getItemsUpToTier === 'function') {
          var tierPool = (E.TGAT1Speaking30D.getItemsUpToTier(meta.vocabTier || 'B') || []).filter(function (sp) { return sp && sp.category !== 'long' && !excl[String(sp.id || '')]; });
          var tOff = ((u - 1) * 4) % Math.max(1, tierPool.length);
          s30 = tierPool.slice(tOff, tOff + 4);
        }
        s30.slice(0, 4).forEach(function (sp) {
          if (!sp || !Array.isArray(sp.opts) || sp.opts.length !== 4) return;
          items.push({
            id: sp.id, rung: 2, source: 'speaking30d', tag: sp.tag || 'Speaking 30D', c: sp.c || 'qr.social',
            ctx: sp.ctx || '', stem: sp.stem || '', opts: sp.opts.slice(), ans: Number(sp.ans) || 0,
            why: sp.why || ''
          });
        });
      }
      if (items.length >= 2) {
        var sdSp = buildTwoChoiceShowdown(items[0]);
        if (sdSp) items.push(Object.assign(sdSp, { rung: 3, tag: '⚡ 2-Choice Showdown · ดวล 2 ช้อยส์สุดท้าย' }));
        var reSp = buildReverseEngineeringCard(items[1]);
        if (reSp) items.push(Object.assign(reSp, { rung: 3, tag: '🔍 Reverse Engineering · ทำไมช้อยส์นี้ถึงผิด?' }));
      }
    } else if (meta.archetype === 'vocab') {
      var clusters = lid === 'choice-cluster' ? EXAM_CHOICE_CLUSTERS.slice(0, 6) : EXAM_CHOICE_CLUSTERS.slice(2, 8);
      clusters.forEach(function (cl, idx) {
        items.push({
          id: 'lab-' + u + '-cl-' + idx, rung: 1, tag: 'Exam Choice-Cluster · ' + cl.title, c: 'tc.vocab',
          ctx: 'ชุดคำคู่ปรับ: ' + cl.words.map(function (x) { return x.w + ' (' + x.th + ')'; }).join(' · '),
          stem: cl.stem, opts: cl.opts.slice(), ans: cl.ans, why: cl.why
        });
      });
      allocWords.slice(0, 4).forEach(function (w, idx) {
        var firstSense = (Array.isArray(w.senses) && w.senses[0]) || null;
        var exSent = (firstSense && firstSense.example) || w.ex || '';
        var exTh = (firstSense && firstSense.translation) || w.exTh || '';
        items.push({
          id: 'lab-' + u + '-w-' + idx, rung: 2, tag: '4,217 Corpus Mastery · ' + (w.cefr || 'TGAT1'), c: 'tc.vocab',
          ctx: exSent, stem: 'คำว่า “' + w.w + '” ในบริบทนี้มีความหมายตรงกับข้อใด?',
          opts: pickUniqueThaiMeanings(allocWords, w.th, idx * 7 + u),
          ans: 0, why: w.w + ' = ' + w.th + (exTh ? ' · ' + exTh : '')
        });
      });
      if (items.length >= 2) {
        var sdV = buildTwoChoiceShowdown(items[0]);
        if (sdV) items.push(Object.assign(sdV, { rung: 3, tag: '⚡ 2-Choice Showdown · ดวล 2 ช้อยส์สุดท้าย' }));
        var reV = buildReverseEngineeringCard(items[1]);
        if (reV) items.push(Object.assign(reV, { rung: 3, tag: '🔍 Reverse Engineering · ทำไมช้อยส์นี้ถึงผิด?' }));
      }
    } else if (meta.archetype === 'cloze') {
      var fams = meta.structFams || [];
      var pool = sxItems.concat(extraG).filter(function (x) { return x && !excl[String(x.i || x.id || '')] && (!fams.length || fams.indexOf(x.f) >= 0); });
      pool.slice(0, 8).forEach(function (sx, idx) {
        var opts = sx.options || sx.o || [];
        var stemTxt = String(sx.prompt || sx.p || sx.s || '').trim();
        if (opts.length < 3 || !stemTxt) return;
        items.push({
          id: sx.i || ('lab-' + u + '-sx-' + idx), rung: idx < 4 ? 1 : 2,
          tag: idx < 4 ? 'Rung 1 · 5-Sec Sentence Scan' : 'Rung 2 · Cloze Surgery',
          c: sx.f || 'tc.structure', ctx: sx.ctx || '', stem: stemTxt,
          opts: opts.slice(), ans: Number(sx.answer != null ? sx.answer : sx.a) || 0,
          why: sx.explanation || sx.w || sx.h || ''
        });
      });
      if (items.length >= 2) {
        var sdC = buildTwoChoiceShowdown(items[0]);
        if (sdC) items.push(Object.assign(sdC, { rung: 3, tag: '⚡ 2-Choice Showdown · ดวล 2 ช้อยส์สุดท้าย' }));
        var reC = buildReverseEngineeringCard(items[1]);
        if (reC) items.push(Object.assign(reC, { rung: 3, tag: '🔍 Reverse Engineering · ทำไมช้อยส์นี้ถึงผิด?' }));
      }
    } else {
      primed.slice(0, 3).forEach(function (pw, idx) {
        items.push({
          id: 'lab-' + u + '-prime-' + idx, rung: 1, tag: 'Rung 1 · Pre-Passage Lexical Priming', c: 'tc.vocab',
          ctx: 'คำนี้ปรากฏอยู่ในบทความด้านล่าง เรียนก่อนอ่านเพื่อปลดล็อกความเข้าใจ 98%',
          stem: 'คำว่า “' + pw.w + '” หมายถึงข้อใด?',
          opts: pickUniqueThaiMeanings(allocWords, pw.th || pw.w, idx * 9 + u),
          ans: 0, why: pw.w + ' = ' + (pw.th || '') + (pw.ex ? ' · ' + pw.ex : '')
        });
      });
      if (items.length >= 2) {
        var sdRc = buildTwoChoiceShowdown(items[0]);
        if (sdRc) items.push(Object.assign(sdRc, { rung: 3, tag: '⚡ 2-Choice Showdown · ดวล 2 ช้อยส์สุดท้าย' }));
        var reRc = buildReverseEngineeringCard(items[1]);
        if (reRc) items.push(Object.assign(reRc, { rung: 3, tag: '🔍 Reverse Engineering · ทำไมช้อยส์นี้ถึงผิด?' }));
      }
    }

    // Guarantee full contiguous Reading Passage(s) & Long Conversation anchors on every Lab/Boss day (32/32 passages, 12/12 dialogues)
    var seenLab = Object.create(null);
    items.forEach(function (it) { if (it && it.id) seenLab[String(it.id)] = 1; });
    var dayAnchors = getDayRequiredAnchors(u, E);
    dayAnchors.forEach(function (a) {
      if (!a || !a.id || seenLab[String(a.id)]) return;
      seenLab[String(a.id)] = 1;
      items.push(Object.assign({ rung: a.rung || 3 }, a));
    });

    // Ensure Stage 4 Prove is consistently ~30 questions (45 min) on Lab/Boss days too, with 0 same-day Node B overlap
    if (items.length < 30 && typeof buildChapterMegaRound === 'function') {
      var megaTop = buildChapterMegaRound(u, 30, E);
      for (var ti = 0; ti < megaTop.length && items.length < 30; ti++) {
        var mt = megaTop[ti];
        if (!mt || !mt.id || seenLab[String(mt.id)] || excl[String(mt.id)]) continue;
        seenLab[String(mt.id)] = 1;
        items.push(Object.assign({ rung: 3 }, mt));
      }
    }

    return {
      unit: u,
      meta: meta,
      primedWords: primed,
      allocatedWordCount: allocWords.length,
      passages: passages,
      items: items
    };
  }

  /* ------------------------------------------------------------------ Public API */
  var API = Object.freeze({
    VERSION: '58.0.0',
    TOTAL_CHAPTERS: TOTAL_CHAPTERS,
    PASS_DAY_PCT: PASS_DAY_PCT,
    WORLDS: WORLDS,
    ARCHETYPES: ARCHETYPES,
    READING_GENRES: READING_GENRES,
    CLOZE_FORMULAS: CLOZE_FORMULAS,
    EXAM_CHOICE_CLUSTERS: EXAM_CHOICE_CLUSTERS,
    THAI_L1_TRAPS: THAI_L1_TRAPS,
    CURRICULUM_30: CURRICULUM_30,
    CURRICULUM_28: CURRICULUM_28,
    CURRICULUM_50: CURRICULUM_50,
    LAB_SPECS: LAB_SPECS,
    MINI_CHECKPOINTS: MINI_CHECKPOINTS,
    TRAP_DIAGNOSES: TRAP_DIAGNOSES,
    getState: getState,
    setTrack: setTrack,
    setWorldFilter: setWorldFilter,
    setArchetypeFilter: setArchetypeFilter,
    computeStarsForPct: computeStarsForPct,
    recordDayAttempt: recordDayAttempt,
    getDayProgress: getDayProgress,
    isDayUnlocked: isDayUnlocked,
    getStreakFreezeInfo: getStreakFreezeInfo,
    consumeStreakFreeze: consumeStreakFreeze,
    markNodeDone: markNodeDone,
    getNodeDone: getNodeDone,
    markChapterDone: markChapterDone,
    markLabDone: markLabDone,
    markBoosterDone: markLabDone,
    getAllChapters: getAllChapters,
    getLabChapters: getLabChapters,
    getChapterMeta: getChapterMeta,
    getChapterByCoreUnit: getChapterByCoreUnit,
    getOrderedChapters: getOrderedChapters,
    getAllPassages: getAllPassages,
    computeResourceInventory: computeResourceInventory,
    getChapterAllocatedWords: getChapterAllocatedWords,
    getChapterAllocatedPhrases: getChapterAllocatedPhrases,
    getChapterCuratedGradeS: getChapterCuratedGradeS,
    buildGradeSPartition: buildGradeSPartition,
    getChapterWrittenPool: getChapterWrittenPool,
    getChapterBankStats: getChapterBankStats,
    getGlobalCoverageSummary: getGlobalCoverageSummary,
    recordBankAnswer: recordBankAnswer,
    buildChapterPracticeRound: buildChapterPracticeRound,
    buildChapterVocabRound: buildChapterVocabRound,
    buildChapterMegaRound: buildChapterMegaRound,
    buildGlobalMegaRound: buildGlobalMegaRound,
    extractPrimedVocabForChapter: extractPrimedVocabForChapter,
    getPassagesForChapter: getPassagesForChapter,
    classifyReadingGenre: classifyReadingGenre,
    getClozeFormulaForConcepts: getClozeFormulaForConcepts,
    computeAdaptiveMorph: computeAdaptiveMorph,
    buildTwoChoiceShowdown: buildTwoChoiceShowdown,
    buildReverseEngineeringCard: buildReverseEngineeringCard,
    pickGhostTrapRefs: pickGhostTrapRefs,
    evaluatePreTestFastForward: evaluatePreTestFastForward,
    findFastForwardTargetIndex: findFastForwardTargetIndex,
    scheduleVerification: scheduleVerification,
    getDueVerifications: getDueVerifications,
    completeVerification: completeVerification,
    getMiniCheckpoints: getMiniCheckpoints,
    saveMiniCheckpointResult: saveMiniCheckpointResult,
    buildMiniCheckpointItems: buildMiniCheckpointItems,
    buildLabSession: buildLabSession,
    buildBoosterSession: buildLabSession
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  if (W) {
    W.TGAT1HubV57 = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
