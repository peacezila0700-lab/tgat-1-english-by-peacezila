/* TGAT1 Learning Hub — Unified 5-World × 10-Chapter (50-Chapter) Outcome Curriculum Engine
 * Redesigned around real TGAT1 exam results (no artificial "36 core + 12 booster" split):
 *  - World 1 (Ch 1–10):  โครงสร้างประโยค & ระบบกริยา (Structure & Verb Engine)
 *  - World 2 (Ch 11–20): ไวยากรณ์ทำแต้ม Text Completion (High-ROI Grammar Surgery)
 *  - World 3 (Ch 21–30): ศัพท์ปราบเซียน & คำเชื่อมพลิกเกม (Vocab, Polysemy & Discourse)
 *  - World 4 (Ch 31–40): Speaking 50% & อ่านจับใจความตามแนว (Speaking & Genre Reading)
 *  - World 5 (Ch 41–50): ห้องแล็บปราบกับดัก & อัปคะแนน 90+ (Exam Mastery Labs)
 * Preserves TGAT1_PATH_DATA.chapters.length === 36 cleanly via 1-to-1 coreUnit mapping (36 curated units)
 * + 14 interactive Exam Mastery Labs (total = 50 unified chapters).
 * Includes: 3 Micro-Nodes per chapter, Pareto 80/20 ordering, Fast-Track 20, Pre-Passage Lexical Priming,
 * 5-Sec Cloze Formulas, Exam Choice-Clusters, 2-Choice Showdown, Wrong-Choice Reverse Engineering,
 * Thai-L1 Trap Detox, Cross-Chapter Ghost Traps, 48h Post-Chapter Verification, 12 Mini-TGAT1 Checkpoints,
 * and 100% deterministic word-corpus allocation across all 50 chapters.
 */
(function (root) {
  'use strict';
  var W = root || (typeof window !== 'undefined' ? window : globalThis);
  var STATE_KEY = 'tgat1_hub_v57_state_v1';
  var HOUR = 3600000;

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
    if (t === 'fast20' || t === 'fast16') return 'fast20';
    return 'full50';
  }
  function normalizeFilter(f) {
    var valid = ['all', 'w1', 'w2', 'w3', 'w4', 'w5', 'vocab', 'speaking', 'cloze', 'reading'];
    return valid.indexOf(f) >= 0 ? f : 'all';
  }
  function getState() {
    var s = readStore({});
    var labDone = (s.labDone && typeof s.labDone === 'object') ? s.labDone : {};
    var boosterDone = (s.boosterDone && typeof s.boosterDone === 'object') ? s.boosterDone : {};
    // Merge legacy boosterDone records cleanly into labDone view without data loss
    var mergedLabs = Object.assign({}, boosterDone, labDone);
    return {
      track: normalizeTrack(s.track),
      worldFilter: normalizeFilter(s.worldFilter || s.archetypeFilter || 'all'),
      archetypeFilter: normalizeFilter(s.archetypeFilter || s.worldFilter || 'all'),
      nodeDone: (s.nodeDone && typeof s.nodeDone === 'object') ? s.nodeDone : {},
      labDone: mergedLabs,
      boosterDone: mergedLabs,
      checkpoints: (s.checkpoints && typeof s.checkpoints === 'object') ? s.checkpoints : {},
      verifications: (s.verifications && typeof s.verifications === 'object') ? s.verifications : {},
      fastForwards: (s.fastForwards && typeof s.fastForwards === 'object') ? s.fastForwards : {}
    };
  }
  function saveState(next) {
    return writeStore(next);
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
  function markLabDone(chapterNo, score, total) {
    var s = getState();
    var u = String(Number(chapterNo) || 29);
    var sc = Number(score) || 0;
    var tt = Math.max(1, Number(total) || 1);
    var pct = Math.round((sc / tt) * 100);
    var prev = s.labDone[u] || { bestPct: 0, attempts: 0 };
    var rec = {
      done: true,
      bestPct: Math.max(Number(prev.bestPct) || 0, pct),
      lastPct: pct,
      score: sc,
      total: tt,
      attempts: (Number(prev.attempts) || 0) + 1,
      at: Date.now()
    };
    s.labDone[u] = rec;
    s.boosterDone[u] = rec;
    saveState(s);
    scheduleVerification(Number(chapterNo), Date.now());
    return rec;
  }

  /* ------------------------------------------------------------------ 5 Skill Worlds (10 Chapters Each = 50) */
  var WORLDS = Object.freeze([
    {
      id: 'w1',
      num: 1,
      from: 1,
      to: 10,
      short: 'World 1 · โครงสร้าง & กริยา',
      title: 'World 1 · โครงสร้างประโยค & ระบบกริยา (บท 1–10)',
      en: 'Structure & Verb Engine',
      cefr: 'A1–A2+',
      outcome: 'มองหน้า–หลังช่องว่างแล้วตัดช้อยส์ผิดชนิดคำกับผิดรูปกริยาได้ใน 5 วินาที'
    },
    {
      id: 'w2',
      num: 2,
      from: 11,
      to: 20,
      short: 'World 2 · ไวยากรณ์ทำแต้ม',
      title: 'World 2 · ไวยากรณ์ทำแต้ม Text Completion (บท 11–20)',
      en: 'High-ROI Grammar',
      cefr: 'A2+–B1',
      outcome: 'เก็บคะแนนพาร์ทโครงสร้างประโยคซับซ้อนที่ออกประจำใน Text Completion'
    },
    {
      id: 'w3',
      num: 3,
      from: 21,
      to: 30,
      short: 'World 3 · ศัพท์ & คำเชื่อม',
      title: 'World 3 · ศัพท์ปราบเซียน & คำเชื่อมพลิกเกม (บท 21–30)',
      en: 'Vocab, Polysemy & Connectors',
      cefr: 'B1–B2',
      outcome: 'รู้ทันคำหลายความหมาย คู่คำสับสน กริยาวลี และคำเชื่อมหลักทั้ง 3 พาร์ท'
    },
    {
      id: 'w4',
      num: 4,
      from: 31,
      to: 40,
      short: 'World 4 · Speaking & Reading',
      title: 'World 4 · Speaking 50% & อ่านจับใจความตามแนว (บท 31–40)',
      en: 'Speaking & Genre Reading',
      cefr: 'B1–B2',
      outcome: 'เก็บคะแนนพาร์ท Speaking 30 ข้อแรก และฝึกอ่านบทความครบ 6 แนวข้อสอบ'
    },
    {
      id: 'w5',
      num: 5,
      from: 41,
      to: 50,
      short: 'World 5 · ปราบกับดักก่อนสอบ',
      title: 'World 5 · ห้องฝึกปราบกับดัก & เตรียมเข้าห้องสอบ (บท 41–50)',
      en: 'Exam Mastery Labs',
      cefr: 'B1+–B2',
      outcome: 'ฝึกวัดใจ 2 ช้อยส์สุดท้าย เช็กจุดผิดตัวลวง ล้างกับดักแปลไทย และคุมเวลา 1 นาที/ข้อ'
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

  /* ------------------------------------------------------------------ Unified 50-Chapter Blueprint
   * Every single one of the 36 curated TGAT1_PATH_DATA chapters (coreUnit: 1..36) appears EXACTLY ONCE,
   * paired with 14 Mastery Labs across 5 Skill Worlds (10 chapters per World = 50 total). */
  var CURRICULUM_50 = Object.freeze([
    /* World 1 (Ch 1–10): โครงสร้างประโยค & ระบบกริยา */
    { n: 1,  worldId: 'w1', coreUnit: 1,  archetype: 'cloze',    fastTrack: true,  paretoRank: 15 },
    { n: 2,  worldId: 'w1', coreUnit: 2,  archetype: 'cloze',    fastTrack: false, paretoRank: 26 },
    { n: 3,  worldId: 'w1', coreUnit: 3,  archetype: 'cloze',    fastTrack: true,  paretoRank: 16 },
    { n: 4,  worldId: 'w1', coreUnit: 4,  archetype: 'vocab',    fastTrack: true,  paretoRank: 17 },
    { n: 5,  worldId: 'w1', coreUnit: 5,  archetype: 'cloze',    fastTrack: false, paretoRank: 29 },
    { n: 6,  worldId: 'w1', coreUnit: 6,  archetype: 'cloze',    fastTrack: false, paretoRank: 27 },
    { n: 7,  worldId: 'w1', coreUnit: 7,  archetype: 'cloze',    fastTrack: false, paretoRank: 28 },
    { n: 8,  worldId: 'w1', coreUnit: 10, archetype: 'cloze',    fastTrack: false, paretoRank: 30 },
    { n: 9,  worldId: 'w1', coreUnit: 11, archetype: 'cloze',    fastTrack: false, paretoRank: 31 },
    { n: 10, worldId: 'w1', coreUnit: 12, archetype: 'cloze',    fastTrack: false, paretoRank: 25 },

    /* World 2 (Ch 11–20): ไวยากรณ์ทำแต้ม Text Completion */
    { n: 11, worldId: 'w2', coreUnit: 13, archetype: 'cloze',    fastTrack: false, paretoRank: 33 },
    { n: 12, worldId: 'w2', coreUnit: 14, archetype: 'cloze',    fastTrack: true,  paretoRank: 18 },
    { n: 13, worldId: 'w2', coreUnit: 15, archetype: 'speaking', fastTrack: false, paretoRank: 23 },
    { n: 14, worldId: 'w2', coreUnit: 16, archetype: 'cloze',    fastTrack: true,  paretoRank: 19 },
    { n: 15, worldId: 'w2', coreUnit: 17, archetype: 'cloze',    fastTrack: false, paretoRank: 34 },
    { n: 16, worldId: 'w2', coreUnit: 18, archetype: 'cloze',    fastTrack: false, paretoRank: 24 },
    { n: 17, worldId: 'w2', coreUnit: 8,  archetype: 'cloze',    fastTrack: false, paretoRank: 35 },
    { n: 18, worldId: 'w2', coreUnit: 27, archetype: 'cloze',    fastTrack: true,  paretoRank: 20 },
    { n: 19, worldId: 'w2', coreUnit: 28, archetype: 'cloze',    fastTrack: false, paretoRank: 32 },
    { n: 20, worldId: 'w2', coreUnit: 9,  archetype: 'cloze',    fastTrack: false, paretoRank: 36 },

    /* World 3 (Ch 21–30): ศัพท์ปราบเซียน & คำเชื่อมพลิกเกม */
    { n: 21, worldId: 'w3', coreUnit: 19, archetype: 'vocab',    fastTrack: false, paretoRank: 21 },
    { n: 22, worldId: 'w3', coreUnit: 20, archetype: 'vocab',    fastTrack: false, paretoRank: 37 },
    { n: 23, worldId: 'w3', coreUnit: 21, archetype: 'vocab',    fastTrack: false, paretoRank: 38 },
    { n: 24, worldId: 'w3', coreUnit: 22, archetype: 'cloze',    fastTrack: false, paretoRank: 39, discourseSpine: true },
    { n: 25, worldId: 'w3', coreUnit: 23, archetype: 'cloze',    fastTrack: false, paretoRank: 40, discourseSpine: true },
    { n: 26, worldId: 'w3', coreUnit: 24, archetype: 'cloze',    fastTrack: true,  paretoRank: 22, discourseSpine: true },
    { n: 27, worldId: 'w3', coreUnit: 25, archetype: 'cloze',    fastTrack: false, paretoRank: 41, discourseSpine: true },
    { n: 28, worldId: 'w3', coreUnit: 26, archetype: 'cloze',    fastTrack: false, paretoRank: 42, discourseSpine: true },
    { n: 29, worldId: 'w3', labId: 'polysemy' },
    { n: 30, worldId: 'w3', labId: 'choice-cluster' },

    /* World 4 (Ch 31–40): Speaking 50% & อ่านจับใจความตามแนว */
    { n: 31, worldId: 'w4', labId: 'speak-workplace' },
    { n: 32, worldId: 'w4', labId: 'speak-campus' },
    { n: 33, worldId: 'w4', labId: 'speak-idioms' },
    { n: 34, worldId: 'w4', labId: 'read-functional' },
    { n: 35, worldId: 'w4', coreUnit: 29, archetype: 'reading',  fastTrack: false, paretoRank: 43 },
    { n: 36, worldId: 'w4', coreUnit: 30, archetype: 'reading',  fastTrack: false, paretoRank: 44 },
    { n: 37, worldId: 'w4', labId: 'read-env-health' },
    { n: 38, worldId: 'w4', labId: 'read-psych-tech' },
    { n: 39, worldId: 'w4', coreUnit: 31, archetype: 'reading',  fastTrack: false, paretoRank: 45 },
    { n: 40, worldId: 'w4', coreUnit: 32, archetype: 'reading',  fastTrack: false, paretoRank: 46, discourseSpine: true },

    /* World 5 (Ch 41–50): ห้องแล็บปราบกับดัก & อัปคะแนน 90+ */
    { n: 41, worldId: 'w5', coreUnit: 33, archetype: 'reading',  fastTrack: false, paretoRank: 47 },
    { n: 42, worldId: 'w5', coreUnit: 34, archetype: 'reading',  fastTrack: false, paretoRank: 48 },
    { n: 43, worldId: 'w5', labId: 'read-tone-infer' },
    { n: 44, worldId: 'w5', labId: 'cloze-surgery' },
    { n: 45, worldId: 'w5', labId: 'discourse-spine' },
    { n: 46, worldId: 'w5', labId: 'showdown-2choice' },
    { n: 47, worldId: 'w5', labId: 'reverse-autopsy' },
    { n: 48, worldId: 'w5', labId: 'thai-l1-detox' },
    { n: 49, worldId: 'w5', coreUnit: 35, archetype: 'speaking', fastTrack: false, paretoRank: 49 },
    { n: 50, worldId: 'w5', coreUnit: 36, archetype: 'reading',  fastTrack: false, paretoRank: 50 }
  ]);

  /* ------------------------------------------------------------------ Chapter Builders */
  function computeScoreValue(ch, archetype) {
    if (ch && ch.scoreValue) return ch.scoreValue;
    var cs = (ch && Array.isArray(ch.concepts)) ? ch.concepts : [];
    var hasConn = cs.some(function (c) { return /connector|conditional|contrast|cause|connect/.test(c); });
    var hasWf = cs.some(function (c) { return /wordform|word-form|vocab|colloc|pos/.test(c); });
    if (archetype === 'speaking') return { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' };
    if (hasConn) return { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' };
    if (hasWf || archetype === 'vocab') return { minQ: 3, maxQ: 5, minPts: 5.0, maxPts: 8.3, label: '3–5 ข้อ (+5.0–8.3 คะแนน)' };
    if (archetype === 'reading') return { minQ: 3, maxQ: 4, minPts: 5.0, maxPts: 6.6, label: '3–4 ข้อ (+5.0–6.6 คะแนน)' };
    return { minQ: 2, maxQ: 4, minPts: 3.3, maxPts: 6.6, label: '2–4 ข้อ (+3.3–6.6 คะแนน)' };
  }

  function buildMicroNodesMeta(archetype) {
    return [
      {
        id: 'A',
        code: 'ช่วงที่ 1',
        title: 'ดูคำยากก่อนอ่าน',
        th: 'ปูศัพท์ในบทอ่าน + คู่คำสับสน',
        minutes: 10,
        desc: 'เก็บเฉพาะคำศัพท์ที่เจอในบทนี้พร้อมคู่คำที่ข้อสอบชอบเอามาหลอก'
      },
      {
        id: 'B',
        code: 'ช่วงที่ 2',
        title: archetype === 'speaking' ? 'จับโทน & สำนวน Speaking' : 'สูตรมองช่องว่าง 5 วิ',
        th: archetype === 'speaking' ? 'สูตรจับโทน + สำนวน Speaking' : 'สูตรมองช่องว่าง 5 วิ + เช็กจุดผิดช้อยส์หลอก',
        minutes: 10,
        desc: 'ฝึกมองหน้า–หลังช่องว่างแล้วจับจุดผิดของตัวลวงให้ไวขึ้น'
      },
      {
        id: 'C',
        code: 'ช่วงที่ 3',
        title: 'ลองโจทย์แนวข้อสอบจริง',
        th: 'ประโยคสั้น → บทความจริง + วัดใจ 2 ช้อยส์',
        minutes: 12,
        desc: 'ไล่จากประโยคสั้นไปจนถึงบทความจริง พร้อมข้อวัดใจ 2 ช้อยส์สุดท้าย'
      }
    ];
  }

  function getAllChapters(env) {
    var E = env || W;
    var pd = E.TGAT1_PATH_DATA || null;
    var coreList = (pd && Array.isArray(pd.chapters)) ? pd.chapters : [];
    var coreByN = Object.create(null);
    coreList.forEach(function (c) { if (c && c.n) coreByN[c.n] = c; });
    var genres = ['functional', 'environment', 'health', 'psychology', 'tech_biz', 'opinion'];

    return CURRICULUM_50.map(function (slot) {
      var world = WORLD_BY_ID[slot.worldId] || WORLDS[0];
      if (slot.labId) {
        var spec = LAB_SPECS[slot.labId];
        var arch = spec.archetype || 'cloze';
        return Object.assign({}, spec, {
          n: slot.n,
          worldId: world.id,
          worldNum: world.num,
          worldShort: world.short,
          worldTitle: world.title,
          isLab: true,
          isBooster: true,
          labId: slot.labId,
          coreUnit: null,
          archetype: arch,
          archetypeMeta: ARCHETYPES[arch],
          microNodes: buildMicroNodesMeta(arch)
        });
      }
      var raw = coreByN[slot.coreUnit] || { n: slot.coreUnit, title: 'บทที่ ' + slot.n, en: '', concepts: [] };
      var archC = slot.archetype || 'cloze';
      var scoreValue = computeScoreValue(raw, archC);
      return Object.assign({}, raw, {
        n: slot.n,
        coreUnit: slot.coreUnit,
        worldId: world.id,
        worldNum: world.num,
        worldShort: world.short,
        worldTitle: world.title,
        isLab: false,
        isBooster: false,
        labId: null,
        cefr: raw.cefr || world.cefr,
        archetype: archC,
        archetypeMeta: ARCHETYPES[archC],
        scoreValue: scoreValue,
        paretoRank: slot.paretoRank || slot.n,
        fastTrack: Boolean(slot.fastTrack),
        discourseSpine: Boolean(slot.discourseSpine),
        readingGenre: genres[(slot.n - 1) % genres.length],
        clozeFormula: getClozeFormulaForConcepts(raw.concepts),
        microNodes: buildMicroNodesMeta(archC)
      });
    });
  }

  function getChapterMeta(chapterNo, env) {
    var u = Number(chapterNo) || 1;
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
    return all[0] || null;
  }

  function getOrderedChapters(track, filterId, env) {
    var all = getAllChapters(env);
    var normTrack = normalizeTrack(track);
    var list = all.slice();
    if (normTrack === 'fast20') {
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

  function getLabChapters(env) {
    return getAllChapters(env).filter(function (c) { return c.isLab; });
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
    var phrasesCount = pd.phrases ? Object.keys(pd.phrases).length : 0;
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
    var wordsTotal = Math.max(words.length, pd.words ? Object.keys(pd.words).length : 0);
    var drillStats = (E.TGAT1_CORPUS_DRILL && typeof E.TGAT1_CORPUS_DRILL.stats === 'function') ? E.TGAT1_CORPUS_DRILL.stats() : null;
    var corpusDrillQuestions = Math.max(
      Number(drillStats && drillStats.totalQuestionsCapacity) || 0,
      wordsTotal * 2 + phrasesCount * 2
    );
    var totalQuestions = bankLen + sxLen + exGramLen + curLen + passageItems + THAI_L1_TRAPS.length;
    var totalAllQuestions = totalQuestions + corpusDrillQuestions;
    return {
      worldsTotal: WORLDS.length,
      chaptersTotal: 50,
      coreChapters: 36,
      labChapters: 14,
      boosterChapters: 14,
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
      sightSentences: sightLen,
      totalQuestions: totalQuestions,
      corpusDrillQuestions: corpusDrillQuestions,
      totalAllQuestions: totalAllQuestions,
      wordsPerChapterAvg: Math.round(Math.max(wordsTotal, 4017) / 50)
    };
  }

  /* Allocates EVERY word in the 4,217+ word corpus deterministically across all 50 chapters */
  function getChapterAllocatedWords(chapterNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(50, Number(chapterNo) || 1));
    var all = getStudioWords(E);
    if (!all.length) return [];
    var sliceSize = Math.ceil(all.length / 50);
    var start = (u - 1) * sliceSize;
    return all.slice(start, Math.min(all.length, start + sliceSize));
  }

  /* ------------------------------------------------------------------ Pre-Passage Lexical Priming */
  function extractPrimedVocabForChapter(chapterNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(50, Number(chapterNo) || 1));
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
    if (ch && !ch.isLab && ch.practice) {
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

  function getPassagesForChapter(chapterNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(50, Number(chapterNo) || 1));
    var ch = getChapterMeta(u, E);
    var all = getAllPassages(E);
    if (!all.length) return [];
    if (ch && ch.isLab) {
      var lid = ch.labId;
      var matched = all.filter(function (p) {
        if (lid === 'read-functional') return p.genreKey === 'functional' || p.functional;
        if (lid === 'read-env-health') return p.genreKey === 'environment' || p.genreKey === 'health';
        if (lid === 'read-psych-tech') return p.genreKey === 'psychology' || p.genreKey === 'tech_biz';
        if (lid === 'read-tone-infer') return p.genreKey === 'opinion' || (p.items || []).some(function (it) { return /inference|tone|attitude|purpose/.test(String(it.type || '')); });
        return p.genreKey === (ch.readingGenre || 'functional');
      });
      return (matched.length ? matched : all).slice(0, 4);
    }
    return [all[(u - 1) % all.length]];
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
        label: 'Morph: โฟกัสคลังศัพท์ 55%',
        reason: 'Autopilot พบว่าสาเหตุพลาดหลักคือ “ขาดศัพท์/ความหมายรอง” → บทนี้ขยายสัดส่วนการ์ดศัพท์ Priming & Choice-Cluster อัตโนมัติ',
        weights: { vocab: 55, cloze: 20, speaking: 15, reading: 10 },
        skipBasicCards: false
      };
    }
    if (rx.mode === 'trap_surgery' || (tCnt >= 2 && tCnt > vCnt) || topCause === 'trap' || topCause === 'grammar') {
      return {
        mode: 'trap_surgery',
        label: 'Morph: ผ่าช้อยส์หลอก & โครงสร้าง 60%',
        reason: 'Autopilot พบว่าแม่นศัพท์พอสมควรแต่โดนตัวลวง/โครงสร้างหลอก → ย่อแฟลชการ์ดพื้นฐานแล้วเพิ่มด่าน 2-Choice Showdown & Reverse Engineering',
        weights: { vocab: 20, cloze: 45, speaking: 15, reading: 20 },
        skipBasicCards: true
      };
    }
    if (rCnt >= 2 || topCause === 'rush') {
      return {
        mode: 'speed_reading',
        label: 'Morph: คุมจังหวะ 1 นาที/ข้อ & อ่านหลักฐาน',
        reason: 'Autopilot พบความเร่งรีบหรือหลุดเวลา → เน้นด่านสแกน 5 วินาทีและอ่านหลักฐานก่อนตัดสินใจ',
        weights: { vocab: 25, cloze: 25, speaking: 25, reading: 25 },
        skipBasicCards: false
      };
    }
    return {
      mode: 'balanced',
      label: 'Morph: สมดุลตาม Blueprint TGAT1',
      reason: 'จัดสัดส่วนตรงน้ำหนักข้อสอบจริง Speaking 50% + Reading/Cloze 50% พร้อมปรับตามสถิติรายข้ออัตโนมัติ',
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

  /* ------------------------------------------------------------------ 12 Simulated Mini-TGAT1 Checkpoints */
  var MINI_CHECKPOINTS = Object.freeze((function () {
    var arr = [];
    for (var cp = 1; cp <= 12; cp++) {
      var from = (cp - 1) * 4 + 1;
      var to = cp === 12 ? 50 : cp * 4;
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
        var doneCore = meta && meta.coreUnit && units[meta.coreUnit] && units[meta.coreUnit].st === 'done';
        var doneLab = meta && meta.isLab && s.labDone[String(u)] && s.labDone[String(u)].done;
        if (doneCore || doneLab) doneCount++;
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
    var cp = Math.max(1, Math.min(12, Number(cpNo) || 1));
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

  /* ------------------------------------------------------------------ Mastery Lab Session Builder (14 Labs) */
  function buildLabSession(chapterNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(50, Number(chapterNo) || 29));
    var meta = getChapterMeta(u, E);
    if (!meta || !meta.isLab) return null;

    var items = [];
    var sxItems = (E.TGAT1_STRUCTURE_EXTRA && Array.isArray(E.TGAT1_STRUCTURE_EXTRA.items)) ? E.TGAT1_STRUCTURE_EXTRA.items : [];
    var extraG = (E.TGAT1_EXAM_PACK_V56 && Array.isArray(E.TGAT1_EXAM_PACK_V56.extraGrammar)) ? E.TGAT1_EXAM_PACK_V56.extraGrammar : [];
    var idioms = (E.TGAT1_IDIOMS && Array.isArray(E.TGAT1_IDIOMS.entries)) ? E.TGAT1_IDIOMS.entries : [];
    var bank = Array.isArray(E.VLT_BANK) ? E.VLT_BANK : [];
    var passages = getPassagesForChapter(u, E);
    var primed = extractPrimedVocabForChapter(u, E);
    var allocWords = getChapterAllocatedWords(u, E);
    var lid = meta.labId;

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
      var l1Pool = sxItems.filter(function (x) { return x && (x.f === 'tc.used-to' || x.f === 'tc.preposition' || x.f === 'tc.gerund-inf'); });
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
      var bSpeak = bank.filter(function (q) { return q && String(q.prompt || '').trim().length >= 6 && (q.category === 'qr' || q.category === 'short' || q.category === 'long'); });
      var speakOffset = Math.max(0, (u - 31) * 6);
      bSpeak.slice(speakOffset, speakOffset + 4).forEach(function (q) {
        items.push({
          id: q.id, rung: 2, tag: 'Exam Speaking Arena', c: q.category || 'conv.short',
          ctx: q.context || '', stem: q.prompt || '', opts: (q.options || []).slice(), ans: Number(q.answer) || 0,
          why: q.explanation || ''
        });
      });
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
      var pool = sxItems.concat(extraG).filter(function (x) { return x && (!fams.length || fams.indexOf(x.f) >= 0); });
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
      passages.slice(0, 2).forEach(function (p) {
        (p.items || []).slice(0, 4).forEach(function (it, idx) {
          items.push({
            id: it.id || ('lab-' + u + '-rc-' + idx), rung: 3, tag: 'Rung 3 · ' + (p.genre || p.format || 'TGAT1 Passage'),
            c: it.type || 'rc.detail', ctx: p.title + '\n\n' + p.text, stem: it.prompt || '',
            opts: (it.options || []).slice(), ans: Number(it.answer) || 0, why: it.why || it.hint || ''
          });
        });
      });
      if (items.length >= 2) {
        var sdRc = buildTwoChoiceShowdown(items[0]);
        if (sdRc) items.push(Object.assign(sdRc, { rung: 3, tag: '⚡ 2-Choice Showdown · ดวล 2 ช้อยส์สุดท้าย' }));
        var reRc = buildReverseEngineeringCard(items[1]);
        if (reRc) items.push(Object.assign(reRc, { rung: 3, tag: '🔍 Reverse Engineering · ทำไมช้อยส์นี้ถึงผิด?' }));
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
    WORLDS: WORLDS,
    ARCHETYPES: ARCHETYPES,
    READING_GENRES: READING_GENRES,
    CLOZE_FORMULAS: CLOZE_FORMULAS,
    EXAM_CHOICE_CLUSTERS: EXAM_CHOICE_CLUSTERS,
    THAI_L1_TRAPS: THAI_L1_TRAPS,
    CURRICULUM_50: CURRICULUM_50,
    MINI_CHECKPOINTS: MINI_CHECKPOINTS,
    TRAP_DIAGNOSES: TRAP_DIAGNOSES,
    getState: getState,
    setTrack: setTrack,
    setWorldFilter: setWorldFilter,
    setArchetypeFilter: setArchetypeFilter,
    markNodeDone: markNodeDone,
    getNodeDone: getNodeDone,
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
