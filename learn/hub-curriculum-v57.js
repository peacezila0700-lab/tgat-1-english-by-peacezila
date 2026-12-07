/* TGAT1 Learning Hub v57 Curriculum & Maximum Resource Engine
 * Implements all 20 research-backed curriculum & score-maximization systems:
 *  1) 3 Micro-Nodes per chapter (Node A: Lexical Priming · Node B: 5-Sec Cloze Rule · Node C: Exam Arena)
 *  2) 4 Specialized Chapter Archetypes (VOCAB-CORE, SPEAKING-SPRINT, CLOZE-SURGERY, PASSAGE-MASTER)
 *  3) 48-Chapter Architecture (36 Core Blueprint Chapters + 12 High-ROI Booster Chapters)
 *  4) Pareto 80/20 High-ROI Ordering (top 15 chapters = ~75% TGAT1 blueprint weight)
 *  5) Dual-Track Curriculum (Full 48-Chapter Track vs Fast-Track 16 Core Blueprint Chapters)
 *  6) Pre-Passage Lexical Priming (extracts exact target vocabulary appearing in the chapter's texts)
 *  7) Triple-Context Encounter Rule (1 Anchor Word = 3 encounters: Card -> Cloze -> Passage/Context)
 *  8) Exam Choice-Cluster Grouping (curated + dynamic synonym/antonym/confused choice clusters)
 *  9) Grammar-for-Cloze 5-Second Scan Formulas (Before-Blank / After-Blank -> Eliminate)
 * 10) 6 Genre-Specific Reading Chapters mapping all 32 passages (22 extended + 10 real-length)
 * 11) Adaptive Chapter Morphing (auto-adjusts card weights from Silent Autopilot error profile)
 * 12) 2-Choice Showdown Engine (prunes 2 weakest distractors -> trains final 2-choice decision)
 * 13) Sentence -> Mini-Cloze -> Exam Passage 3-Rung Escalation Ladder
 * 14) Cross-Chapter Ghost Traps (silent earlier-chapter trap injection to break blocked-practice illusion)
 * 15) Discourse Spine Chapters (dedicated 12-point connector/transition backbone)
 * 16) Deterministic Exam Score Value Tags per chapter (expected TGAT1 questions & +points/100)
 * 17) Pre-Test Fast-Forward evaluator (3/3 on pre-test unlocks instant jump past basic theory)
 * 18) Wrong-Choice Reverse Engineering generator ("Why is distractor X wrong?")
 * 19) 48-Hour Post-Chapter Micro-Verification scheduler & mastery lock
 * 20) 12 Simulated Mini-TGAT1 Checkpoints (every 4 chapters: 15 Qs / 15 min = 7 Speaking + 4 TC + 4 RC)
 * Plus: 100% Resource Utilization Allocator across all 4,017+ words, 654 phrases, 1,200 vault Qs,
 *       588 structure-extra Qs, 128 extra grammar Qs, 32 reading passages, and 80 speaking idioms.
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
  function getState() {
    var s = readStore({});
    return {
      track: s.track === 'pareto' || s.track === 'fast16' ? s.track : 'full48',
      archetypeFilter: s.archetypeFilter || 'all',
      nodeDone: (s.nodeDone && typeof s.nodeDone === 'object') ? s.nodeDone : {},
      boosterDone: (s.boosterDone && typeof s.boosterDone === 'object') ? s.boosterDone : {},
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
    s.track = (track === 'pareto' || track === 'fast16') ? track : 'full48';
    saveState(s);
    return s;
  }
  function setArchetypeFilter(arch) {
    var s = getState();
    s.archetypeFilter = ['all', 'vocab', 'speaking', 'cloze', 'reading'].indexOf(arch) >= 0 ? arch : 'all';
    saveState(s);
    return s;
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
  function markBoosterDone(unitNo, score, total) {
    var s = getState();
    var u = String(Number(unitNo) || 37);
    var sc = Number(score) || 0;
    var tt = Math.max(1, Number(total) || 1);
    var pct = Math.round((sc / tt) * 100);
    var prev = s.boosterDone[u] || { bestPct: 0, attempts: 0 };
    s.boosterDone[u] = {
      done: true,
      bestPct: Math.max(Number(prev.bestPct) || 0, pct),
      lastPct: pct,
      score: sc,
      total: tt,
      attempts: (Number(prev.attempts) || 0) + 1,
      at: Date.now()
    };
    saveState(s);
    scheduleVerification(Number(unitNo), Date.now());
    return s.boosterDone[u];
  }

  /* ------------------------------------------------------------------ #2: 4 Chapter Archetypes */
  var ARCHETYPES = Object.freeze({
    vocab: {
      id: 'vocab',
      code: 'VOCAB-CORE',
      label: 'คลังศัพท์ปราบเซียน',
      short: 'Vocab-Core',
      desc: 'เน้นคลังศัพท์ความถี่สูง คำหลายความหมาย (Polysemy) และตระกูลช้อยส์หลอก'
    },
    speaking: {
      id: 'speaking',
      code: 'SPEAKING-SPRINT',
      label: 'โกยคะแนน Speaking 50%',
      short: 'Speaking-Sprint',
      desc: 'เน้นบทสนทนา 30 ข้อแรก สำนวนสั้น ระดับความสุภาพ และการตอบรับตามบริบท'
    },
    cloze: {
      id: 'cloze',
      code: 'CLOZE-SURGERY',
      label: 'ผ่าช่องว่าง Text Completion',
      short: 'Cloze-Surgery',
      desc: 'เน้นสูตรมองหน้า-หลังช่องว่าง 5 วินาที ตัวเชื่อม และโครงสร้างตัดช้อยส์ไว'
    },
    reading: {
      id: 'reading',
      code: 'PASSAGE-MASTER',
      label: 'ชำแหละบทความตาม Genre',
      short: 'Passage-Master',
      desc: 'เน้นสแกนหลักฐาน ถอดความ (Paraphrase) จับน้ำเสียง และอ่านเร็วภายใต้เวลาจริง'
    }
  });

  /* ------------------------------------------------------------------ #10: 6 Official TGAT1 Reading Genres */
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
    if (/envir|climate|plastic|ocean|forest|energy|solar|recycl|bat|wildlife|สิ่งแวดล้อม|พลังงาน/.test(blob)) return 'environment';
    if (/health|sleep|diet|food|medic|brain|stress|disease|scien|สุขภาพ|วิทย์|แพทย์/.test(blob)) return 'health';
    if (/psych|study|school|student|learn|educat|habit|memory|behavior|จิตวิทยา|การศึกษา/.test(blob)) return 'psychology';
    if (/tech|ai|digital|work|office|econom|market|business|remote|startup|เทคโนโลยี|ธุรกิจ|เศรษฐกิจ/.test(blob)) return 'tech_biz';
    return 'opinion';
  }

  /* ------------------------------------------------------------------ #9: Grammar-for-Cloze 5-Sec Formulas */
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
    }
    return Object.assign({ fam: 'default' }, CLOZE_FORMULAS.default);
  }

  /* ------------------------------------------------------------------ #8: Exam Choice-Cluster Bank */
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

  /* ------------------------------------------------------------------ #3: 12 High-ROI Booster Chapters (Ch 37-48) */
  var BOOSTER_CHAPTERS = Object.freeze([
    {
      n: 37, isBooster: true, phase: 1, cefr: 'A2–B1', archetype: 'reading', readingGenre: 'functional',
      paretoRank: 3, fastTrack: true, minutes: 25,
      scoreValue: { minQ: 4, maxQ: 5, minPts: 6.5, maxPts: 8.3, label: '4–5 ข้อ (+6.5–8.3 คะแนน)' },
      title: 'Booster 37 · บทอ่านประกาศ อีเมล โฆษณา & ตาราง (Functional Texts)',
      en: 'Functional Texts Speed-Scan: Emails, Notices & Ads',
      obj: ['เก็บ 5 ข้อแรกของพาร์ท Reading ให้ไวที่สุดใน 4 นาที', 'สแกนวันเวลา เงื่อนไข ข้อยกเว้น และช่องทางติดต่อโดยไม่อ่านทุกคำ'],
      concepts: ['rc.detail', 'rc.purpose', 'rc.inference'],
      idiomFns: [], structFams: ['tc.preposition', 'tc.article-quant'],
      vocabGroup: 'functional',
      clozeFormula: getClozeFormulaForConcepts(['tc.preposition'])
    },
    {
      n: 38, isBooster: true, phase: 1, cefr: 'A2–B1', archetype: 'speaking', readingGenre: 'functional',
      paretoRank: 1, fastTrack: true, minutes: 22,
      scoreValue: { minQ: 5, maxQ: 7, minPts: 8.3, maxPts: 11.6, label: '5–7 ข้อ (+8.3–11.6 คะแนน)' },
      title: 'Booster 38 · Speaking สถานการณ์ที่ทำงาน บริการ & นัดหมาย',
      en: 'Workplace, Service & Polite Requests Speaking Sprint',
      obj: ['ตอบคำขอร้อง ปฏิเสธอย่างสุภาพ และเลื่อนนัดได้อย่างเป็นธรรมชาติ', 'แก้กับดัก Would you mind / Could you possibly ใน 5 วินาที'],
      concepts: ['qr.request', 'conv.short', 'qr.social'],
      idiomFns: ['request', 'decline', 'plan'], structFams: ['tc.modal'],
      vocabGroup: 'speaking',
      clozeFormula: getClozeFormulaForConcepts(['tc.modal'])
    },
    {
      n: 39, isBooster: true, phase: 1, cefr: 'A2–B1', archetype: 'speaking', readingGenre: 'functional',
      paretoRank: 2, fastTrack: true, minutes: 22,
      scoreValue: { minQ: 5, maxQ: 7, minPts: 8.3, maxPts: 11.6, label: '5–7 ข้อ (+8.3–11.6 คะแนน)' },
      title: 'Booster 39 · Speaking มหาวิทยาลัย การเดินทาง & แก้ปัญหาเฉพาะหน้า',
      en: 'Campus, Travel & Everyday Crisis Speaking Sprint',
      obj: ['เก็บคะแนนเต็มบทสนทนายาว (Long Conversation) ในชีวิตประจำวัน', 'ใช้สำนวนปลอบใจ แสดงความเห็นใจ และตอบรับได้แม่นยำ'],
      concepts: ['conv.long', 'qr.social', 'qr.info'],
      idiomFns: ['agree', 'support', 'social'], structFams: ['tc.tense'],
      vocabGroup: 'speaking',
      clozeFormula: getClozeFormulaForConcepts(['tc.tense'])
    },
    {
      n: 40, isBooster: true, phase: 2, cefr: 'B1–B1+', archetype: 'speaking', readingGenre: 'opinion',
      paretoRank: 5, fastTrack: true, minutes: 25,
      scoreValue: { minQ: 4, maxQ: 6, minPts: 6.6, maxPts: 10.0, label: '4–6 ข้อ (+6.6–10.0 คะแนน)' },
      title: 'Booster 40 · สำนวนสั้น 2–4 คำ & น้ำเสียงประชด/เห็นด้วยสุดๆ',
      en: 'Short Idiomatic Reactions, Sarcasm & Register Mastery',
      obj: ['จำขาดสำนวนตอบกลับสั้นที่ออกซ้ำทุกปี (Tell me about it / Couldn’t agree more / Beats me)', 'จับระดับความสุภาพ Formal vs Informal ไม่ให้เลือกช้อยส์หยาบหรือแข็งเกินไป'],
      concepts: ['qr.social', 'conv.short', 'conv.long'],
      idiomFns: ['opinion', 'report'], structFams: ['tc.tag'],
      vocabGroup: 'phrasal',
      clozeFormula: getClozeFormulaForConcepts(['tc.vocab'])
    },
    {
      n: 41, isBooster: true, phase: 2, cefr: 'B1–B2', archetype: 'vocab', readingGenre: 'opinion',
      paretoRank: 6, fastTrack: true, minutes: 25,
      scoreValue: { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' },
      title: 'Booster 41 · Polysemy Traps: ศัพท์คุ้นตาแต่ความหมายรองออกสอบ',
      en: 'High-Frequency Polysemy & Academic Secondary Senses',
      obj: ['แยกความหมายรองที่ออกสอบจริงของคำพื้นฐาน (address, measure, subject, account for, conduct)', 'ไม่โดนตัวลวงที่แปลความหมายชั้นประถมมาหลอกใน Text Completion'],
      concepts: ['tc.vocab', 'rc.vocab'],
      idiomFns: [], structFams: ['tc.vocab'],
      vocabGroup: 'polysemy',
      clozeFormula: getClozeFormulaForConcepts(['tc.vocab'])
    },
    {
      n: 42, isBooster: true, phase: 2, cefr: 'B1–B2', archetype: 'vocab', readingGenre: 'tech_biz',
      paretoRank: 8, fastTrack: true, minutes: 25,
      scoreValue: { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' },
      title: 'Booster 42 · Exam Choice-Clusters: ตระกูลช้อยส์ที่ชอบออกหลอกคู่กัน',
      en: 'Exam Distractor-Family Clustering (Trends, Stance & Degree)',
      obj: ['จำศัพท์เป็น “ชุดคู่ปรับ” ที่มักอยู่ช้อยส์ A-B-C-D ข้อเดียวกัน (surge/plummet/dwindle)', 'ตัดช้อยส์โทนตรงข้ามทิ้งได้ใน 3 วินาทีแม้ไม่รู้ความหมายทุกคำ'],
      concepts: ['tc.vocab', 'rc.vocab', 'rc.tone'],
      idiomFns: [], structFams: ['tc.compare'],
      vocabGroup: 'cluster',
      clozeFormula: getClozeFormulaForConcepts(['tc.vocab'])
    },
    {
      n: 43, isBooster: true, phase: 2, cefr: 'B1–B2', archetype: 'vocab', readingGenre: 'psychology',
      paretoRank: 11, fastTrack: false, minutes: 25,
      scoreValue: { minQ: 3, maxQ: 4, minPts: 5.0, maxPts: 6.6, label: '3–4 ข้อ (+5.0–6.6 คะแนน)' },
      title: 'Booster 43 · คู่คำสับสน (Confusable Pairs) & Collocation ก้อนคำ',
      en: 'Confusable Pairs & Preposition Collocation Chunks',
      obj: ['แยกคู่คำสับสนระดับชาติ (adapt/adopt, affect/effect, economic/economical, sensitive/sensible)', 'จำก้อนคำ Collocation ที่ใช้คู่กันเสมอโดยไม่แปลตรงตัวแบบไทย'],
      concepts: ['tc.collocation', 'tc.preposition', 'tc.vocab'],
      idiomFns: [], structFams: ['tc.preposition', 'tc.word-form'],
      vocabGroup: 'confused',
      clozeFormula: getClozeFormulaForConcepts(['tc.preposition'])
    },
    {
      n: 44, isBooster: true, phase: 2, cefr: 'B1–B2', archetype: 'cloze', readingGenre: 'opinion',
      paretoRank: 4, fastTrack: true, discourseSpine: true, minutes: 28,
      scoreValue: { minQ: 6, maxQ: 8, minPts: 10.0, maxPts: 13.3, label: '6–8 ข้อ (+10.0–13.3 คะแนน)' },
      title: 'Booster 44 · Discourse Spine: คำเชื่อมพลิกเกม 12 คะแนน',
      en: 'High-Yield Connectors Across Speaking, Cloze & Reading',
      obj: ['เชื่อมโยงคำเชื่อม Contrast / Cause-Effect / Condition ทั้ง 3 พาร์ทของ TGAT1', 'แยกโครงสร้าง + S+V vs + Noun/V-ing ได้ทันทีใน 3 วินาที'],
      concepts: ['tc.connector', 'tc.conditional', 'rc.inference'],
      idiomFns: [], structFams: ['tc.connector', 'tc.conditional'],
      vocabGroup: 'frame',
      clozeFormula: getClozeFormulaForConcepts(['tc.connector'])
    },
    {
      n: 45, isBooster: true, phase: 3, cefr: 'B1+–B2', archetype: 'cloze', readingGenre: 'tech_biz',
      paretoRank: 7, fastTrack: true, minutes: 28,
      scoreValue: { minQ: 5, maxQ: 7, minPts: 8.3, maxPts: 11.6, label: '5–7 ข้อ (+8.3–11.6 คะแนน)' },
      title: 'Booster 45 · 5-Sec Cloze Surgery: ผ่าช่องว่าง Verb, Word-Form & Relative',
      en: '5-Second Text Completion Structural Surgery',
      obj: ['รวมโจทย์โครงสร้าง 588+128 ข้อ ผ่าช่องว่างแบบไม่ต้องแปลทั้งย่อหน้า', 'ตัดช้อยส์ผิด POS, Passive/Active, Participle และ Relative Clause ภายใน 5 วินาที'],
      concepts: ['tc.word-form', 'tc.relative', 'tc.participle', 'tc.passive', 'tc.agreement'],
      idiomFns: [], structFams: ['tc.word-form', 'tc.relative', 'tc.participle', 'tc.passive', 'tc.agreement', 'tc.gerund-inf'],
      vocabGroup: 'nuance',
      clozeFormula: getClozeFormulaForConcepts(['tc.word-form'])
    },
    {
      n: 46, isBooster: true, phase: 3, cefr: 'B1+–B2', archetype: 'reading', readingGenre: 'environment',
      paretoRank: 12, fastTrack: false, minutes: 30,
      scoreValue: { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' },
      title: 'Booster 46 · Genre Reading: สิ่งแวดล้อม สุขภาพ & วิทยาศาสตร์',
      en: 'Genre Reading Mastery: Environment, Health & Science',
      obj: ['ฝึกอ่านบทความแนววิทยาศาสตร์/สิ่งแวดล้อมที่ออกสอบทุกปีด้วยสูตร ปัญหา-สาเหตุ-ทางแก้', 'จับคำถอดความ (Paraphrase) และตัดตัวลวงสุดโต่ง'],
      concepts: ['rc.detail', 'rc.main', 'rc.vocab'],
      idiomFns: [], structFams: ['tc.passive', 'tc.connector'],
      vocabGroup: 'env_health',
      clozeFormula: getClozeFormulaForConcepts(['tc.passive'])
    },
    {
      n: 47, isBooster: true, phase: 3, cefr: 'B1+–B2', archetype: 'reading', readingGenre: 'psychology',
      paretoRank: 13, fastTrack: false, minutes: 30,
      scoreValue: { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' },
      title: 'Booster 47 · Genre Reading: จิตวิทยา การศึกษา เทคโนโลยี & เศรษฐกิจ',
      en: 'Genre Reading Mastery: Psychology, Education & Digital Economy',
      obj: ['ฝึกแกะบทความวิจัยพฤติกรรมและเทรนด์การทำงานยุคใหม่ภายใต้เวลาจริง', 'เช็กความเร็วอ่าน (WPM) พร้อมหาประโยคหลักฐานก่อนเลือกช้อยส์'],
      concepts: ['rc.main', 'rc.detail', 'rc.inference'],
      idiomFns: [], structFams: ['tc.structure', 'tc.relative'],
      vocabGroup: 'psych_tech',
      clozeFormula: getClozeFormulaForConcepts(['tc.relative'])
    },
    {
      n: 48, isBooster: true, phase: 3, cefr: 'B2 · Final', archetype: 'reading', readingGenre: 'opinion',
      paretoRank: 10, fastTrack: true, minutes: 30,
      scoreValue: { minQ: 4, maxQ: 6, minPts: 6.6, maxPts: 10.0, label: '4–6 ข้อ (+6.6–10.0 คะแนน)' },
      title: 'Booster 48 · Tone, Attitude & Inference: บทความ 4 ย่อหน้าจับเวลาจริง',
      en: 'Higher-Order Reading: Tone, Purpose, Inference & Timed Passages',
      obj: ['พิชิตข้อสอบแยกคะแนนสูง (75→90+): Inference, Author’s Tone และ Purpose', 'ทำบทความยาว 4 ย่อหน้าครบชุดภายใต้เกณฑ์ 1 นาที/ข้อ'],
      concepts: ['rc.inference', 'rc.tone', 'rc.purpose', 'rc.attitude'],
      idiomFns: [], structFams: ['tc.connector', 'tc.inversion'],
      vocabGroup: 'opinion',
      clozeFormula: getClozeFormulaForConcepts(['tc.connector'])
    }
  ]);

  /* ------------------------------------------------------------------ Core 36 Enrichment (#2, #4, #5, #16) */
  // High-ROI Fast-Track core chapters (paired with 9 fastTrack boosters = 16 Fast-Track Blueprint Chapters!)
  var FAST_TRACK_CORE = Object.freeze([1, 2, 3, 5, 7, 10, 14]);
  var DISCOURSE_CORE = Object.freeze([5, 11, 18, 26]);

  function inferCoreArchetype(ch) {
    var n = Number(ch && ch.n) || 1;
    var cs = (ch && Array.isArray(ch.concepts)) ? ch.concepts : [];
    var blob = cs.join(' ') + ' ' + String((ch && ch.title) || '') + ' ' + String((ch && ch.en) || '');
    if (n % 4 === 1) {
      if (/qr\.|conv\.|speak|บทสนทนา/.test(blob)) return 'speaking';
      if (/vocab|word-form|colloc|คำศัพท์|รูปคำ/.test(blob)) return 'vocab';
      return 'cloze';
    }
    if (n % 4 === 2) return 'speaking';
    if (n % 4 === 3) return 'vocab';
    return 'reading';
  }

  function computeScoreValue(ch, archetype) {
    if (ch && ch.scoreValue) return ch.scoreValue;
    var cs = (ch && Array.isArray(ch.concepts)) ? ch.concepts : [];
    var hasConn = cs.some(function (c) { return /connector|conditional/.test(c); });
    var hasWf = cs.some(function (c) { return /word-form|vocab|colloc/.test(c); });
    if (archetype === 'speaking') {
      return { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' };
    }
    if (hasConn) {
      return { minQ: 4, maxQ: 5, minPts: 6.6, maxPts: 8.3, label: '4–5 ข้อ (+6.6–8.3 คะแนน)' };
    }
    if (hasWf || archetype === 'vocab') {
      return { minQ: 3, maxQ: 5, minPts: 5.0, maxPts: 8.3, label: '3–5 ข้อ (+5.0–8.3 คะแนน)' };
    }
    if (archetype === 'reading') {
      return { minQ: 3, maxQ: 4, minPts: 5.0, maxPts: 6.6, label: '3–4 ข้อ (+5.0–6.6 คะแนน)' };
    }
    return { minQ: 2, maxQ: 4, minPts: 3.3, maxPts: 6.6, label: '2–4 ข้อ (+3.3–6.6 คะแนน)' };
  }

  function computeParetoRank(ch, archetype, scoreVal) {
    if (ch && typeof ch.paretoRank === 'number') return ch.paretoRank;
    var n = Number(ch && ch.n) || 1;
    if (FAST_TRACK_CORE.indexOf(n) >= 0) return 9 + FAST_TRACK_CORE.indexOf(n);
    var base = archetype === 'speaking' ? 16 : (archetype === 'vocab' ? 22 : (archetype === 'cloze' ? 28 : 34));
    var ptsBoost = Math.round((Number(scoreVal && scoreVal.maxPts) || 5) * 0.5);
    return Math.max(14, Math.min(48, base + (n % 12) - ptsBoost));
  }

  function buildMicroNodesMeta(ch, archetype) {
    var n = Number(ch && ch.n) || 1;
    return [
      {
        id: 'A',
        code: 'Node A',
        title: 'Lexical & Chunk Priming',
        th: 'ปูศัพท์ในบทอ่าน + ตระกูลช้อยส์',
        minutes: 10,
        desc: 'เรียนเฉพาะคำศัพท์ที่โผล่ในบทอ่านของบทนี้ + คู่คำสับสน + กฎเจอซ้ำ 3 มิติ'
      },
      {
        id: 'B',
        code: 'Node B',
        title: archetype === 'speaking' ? 'Speaking Register & Idioms' : '5-Sec Cloze Rule & Trap',
        th: archetype === 'speaking' ? 'สูตรจับโทน + สำนวน Speaking' : 'สูตรมองช่องว่าง 5 วิ + จับผิดช้อยส์หลอก',
        minutes: 10,
        desc: 'สูตรตัดช้อยส์ 5 วินาที + การ์ดจับผิดตัวลวง (Wrong-Choice Reverse Engineering)'
      },
      {
        id: 'C',
        code: 'Node C',
        title: 'Exam Escalation & Showdown',
        th: 'ไต่บันไดข้อสอบจริง + ดวล 2 ช้อยส์',
        minutes: 12,
        desc: 'ประโยคสั้น → Cloze → บทความจริง + ดวล 2 ช้อยส์สุดท้าย + โจทย์หลอกข้ามบท (Ghost Trap)'
      }
    ];
  }

  function enrichCoreChapter(ch) {
    var n = Number(ch && ch.n) || 1;
    var archetype = inferCoreArchetype(ch);
    var scoreValue = computeScoreValue(ch, archetype);
    var paretoRank = computeParetoRank(ch, archetype, scoreValue);
    var genres = ['functional', 'environment', 'health', 'psychology', 'tech_biz', 'opinion'];
    return Object.assign({}, ch, {
      isBooster: false,
      archetype: archetype,
      archetypeMeta: ARCHETYPES[archetype],
      scoreValue: scoreValue,
      paretoRank: paretoRank,
      fastTrack: FAST_TRACK_CORE.indexOf(n) >= 0,
      discourseSpine: DISCOURSE_CORE.indexOf(n) >= 0,
      readingGenre: genres[(n - 1) % genres.length],
      clozeFormula: getClozeFormulaForConcepts(ch && ch.concepts),
      microNodes: buildMicroNodesMeta(ch, archetype)
    });
  }

  function getAllChapters(env) {
    var E = env || W;
    var pd = E.TGAT1_PATH_DATA || null;
    var core = (pd && Array.isArray(pd.chapters)) ? pd.chapters.map(enrichCoreChapter) : [];
    var boosters = BOOSTER_CHAPTERS.map(function (b) {
      return Object.assign({}, b, {
        archetypeMeta: ARCHETYPES[b.archetype],
        microNodes: buildMicroNodesMeta(b, b.archetype)
      });
    });
    return core.concat(boosters);
  }

  function getChapterMeta(unitNo, env) {
    var u = Number(unitNo) || 1;
    var all = getAllChapters(env);
    for (var i = 0; i < all.length; i++) {
      if (Number(all[i].n) === u) return all[i];
    }
    return all[0] || null;
  }

  function getOrderedChapters(track, archetypeFilter, env) {
    var all = getAllChapters(env);
    var list = all.slice();
    if (track === 'fast16') {
      list = list.filter(function (c) { return c.fastTrack; });
      list.sort(function (a, b) { return (a.paretoRank || 99) - (b.paretoRank || 99) || a.n - b.n; });
    } else if (track === 'pareto') {
      list.sort(function (a, b) { return (a.paretoRank || 99) - (b.paretoRank || 99) || a.n - b.n; });
    } else {
      list.sort(function (a, b) { return a.n - b.n; });
    }
    if (archetypeFilter && archetypeFilter !== 'all') {
      list = list.filter(function (c) { return c.archetype === archetypeFilter; });
    }
    return list;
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

  function getAllPassages(env) {
    var E = env || W;
    var out = [];
    var seen = Object.create(null);
    function pushList(list, source) {
      if (!Array.isArray(list)) return;
      list.forEach(function (p, idx) {
        if (!p) return;
        var pid = p.id || (source + '-' + idx);
        if (seen[pid]) return;
        seen[pid] = 1;
        out.push(Object.assign({ id: pid, source: source, genreKey: classifyReadingGenre(p) }, p));
      });
    }
    var r1 = (E.TGAT1_READING && Array.isArray(E.TGAT1_READING.passages)) ? E.TGAT1_READING.passages : [];
    var r2 = (E.TGAT1_EXAM_PACK_V56 && Array.isArray(E.TGAT1_EXAM_PACK_V56.realPassages)) ? E.TGAT1_EXAM_PACK_V56.realPassages : [];
    var r0 = (E.STUDIO_DATA && Array.isArray(E.STUDIO_DATA.reading))
      ? E.STUDIO_DATA.reading
      : ((E.__TGAT1_DATA && E.__TGAT1_DATA.studio && Array.isArray(E.__TGAT1_DATA.studio.reading)) ? E.__TGAT1_DATA.studio.reading : []);
    pushList(r1, 'reading-extended');
    pushList(r2, 'exam-pack-v56');
    pushList(r0, 'studio-reading');
    return out;
  }

  function computeResourceInventory(env) {
    var E = env || W;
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
    var totalQuestions = bankLen + sxLen + exGramLen + curLen + passageItems;
    var totalAllQuestions = totalQuestions + corpusDrillQuestions;
    return {
      chaptersTotal: 48,
      coreChapters: 36,
      boosterChapters: 12,
      fastTrackChapters: getAllChapters(E).filter(function (c) { return c.fastTrack; }).length,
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
      wordsPerChapterAvg: Math.round(Math.max(wordsTotal, 4017) / 48)
    };
  }

  /* Allocates EVERY word in the 4,017+ word corpus deterministically across the 48 chapters */
  function getChapterAllocatedWords(unitNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(48, Number(unitNo) || 1));
    var all = getStudioWords(E);
    if (!all.length) return [];
    var sliceSize = Math.ceil(all.length / 48);
    var start = (u - 1) * sliceSize;
    return all.slice(start, Math.min(all.length, start + sliceSize));
  }

  /* ------------------------------------------------------------------ #6: Pre-Passage Lexical Priming */
  function extractPrimedVocabForChapter(unitNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(48, Number(unitNo) || 1));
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

    // Collect actual text from this chapter's Speaking/Reading practice & mapped passages
    var texts = [];
    if (ch && !ch.isBooster && ch.practice) {
      var refs = [].concat(ch.practice.s || [], ch.practice.r || []);
      refs.forEach(function (r) {
        var q = (r && r.src === 'bank' && typeof E.VLT_get === 'function') ? E.VLT_get(r.id) : null;
        if (q) {
          texts.push(String(q.context || '') + ' ' + String(q.prompt || ''));
        }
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
      // Try exact match or stem match (-s, -ed, -ing)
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

    // Top up from chapter's allocated words if text bank not yet loaded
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

  function getPassagesForChapter(unitNo, env) {
    var E = env || W;
    var u = Math.max(1, Math.min(48, Number(unitNo) || 1));
    var ch = getChapterMeta(u, E);
    var all = getAllPassages(E);
    if (!all.length) return [];
    if (ch && ch.isBooster) {
      var g = ch.readingGenre || 'functional';
      var matched = all.filter(function (p) {
        if (u === 37) return p.genreKey === 'functional' || p.functional;
        if (u === 46) return p.genreKey === 'environment' || p.genreKey === 'health';
        if (u === 47) return p.genreKey === 'psychology' || p.genreKey === 'tech_biz';
        if (u === 48) return p.genreKey === 'opinion' || (p.items || []).some(function (it) { return /inference|tone|attitude|purpose/.test(String(it.type || '')); });
        return p.genreKey === g;
      });
      return (matched.length ? matched : all).slice(0, 4);
    }
    return [all[(u - 1) % all.length]];
  }

  /* ------------------------------------------------------------------ #11: Adaptive Chapter Morphing */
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

  /* ------------------------------------------------------------------ #12: 2-Choice Showdown Engine */
  function similarityScore(a, b) {
    var sa = String(a || '').toLowerCase().trim();
    var sb = String(b || '').toLowerCase().trim();
    if (!sa || !sb) return 0;
    var score = 0;
    // Closer length = more plausible exam distractor
    score += Math.max(0, 12 - Math.abs(sa.length - sb.length));
    // Shared prefix (e.g., adapt/adopt, economic/economical)
    var prefix = 0;
    while (prefix < sa.length && prefix < sb.length && sa[prefix] === sb[prefix]) prefix++;
    score += prefix * 3;
    // Shared word tokens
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

  /* ------------------------------------------------------------------ #18: Wrong-Choice Reverse Engineering */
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

  /* ------------------------------------------------------------------ #14: Cross-Chapter Ghost Traps */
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

  /* ------------------------------------------------------------------ #17: Pre-Test Fast-Forward Evaluator */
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
    // Jump past basic grammar theory & basic word cards straight to Speaking / Reading / Exam Arena
    for (var i = Math.max(0, fromIdx); i < cards.length; i++) {
      var c = cards[i];
      if (!c) continue;
      if (c.t === 'showdown' || c.t === 'reveng' || c.part === 's' || c.part === 'r') return i;
    }
    return -1;
  }

  /* ------------------------------------------------------------------ #19: 48-Hour Post-Chapter Verification */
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
    // Auto-seed from completed hub units that don't yet have a verification entry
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

  /* ------------------------------------------------------------------ #20: 12 Simulated Mini-TGAT1 Checkpoints */
  var MINI_CHECKPOINTS = Object.freeze((function () {
    var arr = [];
    for (var cp = 1; cp <= 12; cp++) {
      var from = (cp - 1) * 4 + 1;
      var to = cp * 4;
      arr.push({
        cp: cp,
        from: from,
        to: to,
        title: 'Mini-TGAT1 Checkpoint ' + cp + ' (บทที่ ' + from + '–' + to + ')',
        minutes: 15,
        totalQuestions: 15,
        ratio: { speaking: 7, tc: 4, rc: 4 },
        isBoosterBlock: cp >= 10
      });
    }
    return arr;
  })());

  function getMiniCheckpoints(hubState) {
    var s = getState();
    var units = (hubState && hubState.units) || {};
    return MINI_CHECKPOINTS.map(function (def) {
      var rec = s.checkpoints[String(def.cp)] || null;
      var doneCount = 0;
      for (var u = def.from; u <= def.to; u++) {
        if ((units[u] && units[u].st === 'done') || (s.boosterDone[String(u)] && s.boosterDone[String(u)].done)) {
          doneCount++;
        }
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

  /* Deterministic unique distractor pickers (guarantee 0 duplicate options in Speaking/Vocab items) */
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

    // 1) 7 Speaking items (strictly disjoint slices per checkpoint: (cp-1)*7 .. cp*7-1)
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

    // 2) 4 Text Completion items (strictly disjoint slices per checkpoint: (cp-1)*4 .. cp*4-1)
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

    // 3) 4 Reading items (each checkpoint gets its own distinct passage index cp-1)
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

  /* ------------------------------------------------------------------ Booster Chapter & Escalation Builder */
  function buildBoosterSession(unitNo, env) {
    var E = env || W;
    var u = Math.max(37, Math.min(48, Number(unitNo) || 37));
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

    // Rung 1: Speaking / Vocab / Choice-Cluster items depending on archetype
    if (meta.archetype === 'speaking') {
      var fns = meta.idiomFns || [];
      var matchedIdioms = idioms.filter(function (e) { return !fns.length || fns.indexOf(e.fn) >= 0; });
      matchedIdioms.slice(0, 6).forEach(function (idm, i) {
        items.push({
          id: 'b-' + u + '-idm-' + i, rung: 1, tag: 'Speaking Idiom & Register', c: 'qr.social',
          ctx: 'สำนวนออกสอบจริง · ' + idm.fn, stem: (idm.ex && idm.ex.q) || ('ถ้าอีกฝ่ายพูดว่า "' + idm.idiom + '" หมายถึงอะไร?'),
          opts: pickUniqueIdiomDistractors(idioms, idm, u * 5 + i * 3),
          ans: 0, why: idm.idiom + ' (' + idm.th + ') → ' + (idm.respTh || '')
        });
      });
      var bSpeak = bank.filter(function (q) { return q && (q.category === 'qr' || q.category === 'short' || q.category === 'long'); });
      bSpeak.slice((u - 38) * 6, (u - 38) * 6 + 4).forEach(function (q) {
        items.push({
          id: q.id, rung: 2, tag: 'Exam Speaking Arena', c: q.category || 'conv.short',
          ctx: q.context || '', stem: q.prompt || '', opts: (q.options || []).slice(), ans: Number(q.answer) || 0,
          why: q.explanation || ''
        });
      });
    } else if (meta.archetype === 'vocab') {
      var clusters = u === 42 ? EXAM_CHOICE_CLUSTERS.slice(0, 6) : EXAM_CHOICE_CLUSTERS.slice(2, 8);
      clusters.forEach(function (cl, idx) {
        items.push({
          id: 'b-' + u + '-cl-' + idx, rung: 1, tag: 'Exam Choice-Cluster · ' + cl.title, c: 'tc.vocab',
          ctx: 'ชุดคำคู่ปรับ: ' + cl.words.map(function (x) { return x.w + ' (' + x.th + ')'; }).join(' · '),
          stem: cl.stem, opts: cl.opts.slice(), ans: cl.ans, why: cl.why
        });
      });
      // Add allocated corpus words as contextual cloze items (strictly unique Thai distractors)
      allocWords.slice(0, 4).forEach(function (w, idx) {
        items.push({
          id: 'b-' + u + '-w-' + idx, rung: 2, tag: '4,217 Corpus Mastery · ' + (w.cefr || 'TGAT1'), c: 'tc.vocab',
          ctx: w.ex || '', stem: 'คำว่า “' + w.w + '” ในบริบทนี้มีความหมายตรงกับข้อใด?',
          opts: pickUniqueThaiMeanings(allocWords, w.th, idx * 7 + u),
          ans: 0, why: w.w + ' = ' + w.th + (w.exTh ? ' · ' + w.exTh : '')
        });
      });
    } else if (meta.archetype === 'cloze') {
      var fams = meta.structFams || [];
      var pool = sxItems.concat(extraG).filter(function (x) { return x && (!fams.length || fams.indexOf(x.f) >= 0); });
      pool.slice(0, 8).forEach(function (sx, idx) {
        var opts = sx.options || sx.o || [];
        var stemTxt = String(sx.prompt || sx.p || sx.s || '').trim();
        if (opts.length < 3 || !stemTxt) return;
        items.push({
          id: sx.i || ('b-' + u + '-sx-' + idx), rung: idx < 4 ? 1 : 2,
          tag: idx < 4 ? 'Rung 1 · 5-Sec Sentence Scan' : 'Rung 2 · Cloze Surgery',
          c: sx.f || 'tc.structure', ctx: sx.ctx || '', stem: stemTxt,
          opts: opts.slice(), ans: Number(sx.answer != null ? sx.answer : sx.a) || 0,
          why: sx.explanation || sx.w || sx.h || ''
        });
      });
    } else {
      // Reading Genre Booster (37, 46, 47, 48): Rung 1 Primed Vocab -> Rung 2/3 Real Passages
      primed.slice(0, 3).forEach(function (pw, idx) {
        items.push({
          id: 'b-' + u + '-prime-' + idx, rung: 1, tag: 'Rung 1 · Pre-Passage Lexical Priming', c: 'tc.vocab',
          ctx: 'คำนี้ปรากฏอยู่ในบทความด้านล่าง เรียนก่อนอ่านเพื่อปลดล็อกความเข้าใจ 98%',
          stem: 'คำว่า “' + pw.w + '” หมายถึงข้อใด?',
          opts: pickUniqueThaiMeanings(allocWords, pw.th || pw.w, idx * 9 + u),
          ans: 0, why: pw.w + ' = ' + (pw.th || '') + (pw.ex ? ' · ' + pw.ex : '')
        });
      });
      passages.slice(0, 2).forEach(function (p) {
        (p.items || []).slice(0, 4).forEach(function (it, idx) {
          items.push({
            id: it.id || ('b-' + u + '-rc-' + idx), rung: 3, tag: 'Rung 3 · ' + (p.genre || p.format || 'TGAT1 Passage'),
            c: it.type || 'rc.detail', ctx: p.title + '\n\n' + p.text, stem: it.prompt || '',
            opts: (it.options || []).slice(), ans: Number(it.answer) || 0, why: it.why || it.hint || ''
          });
        });
      });
    }

    // Add 1 Two-Choice Showdown + 1 Wrong-Choice Reverse Engineering card from the booster's items!
    if (items.length >= 2) {
      var sd = buildTwoChoiceShowdown(items[0]);
      if (sd) items.push(Object.assign(sd, { rung: 3, tag: '⚡ 2-Choice Showdown · ดวล 2 ช้อยส์สุดท้าย' }));
      var re = buildReverseEngineeringCard(items[1]);
      if (re) items.push(Object.assign(re, { rung: 3, tag: '🔍 Reverse Engineering · ทำไมช้อยส์นี้ถึงผิด?' }));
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
    ARCHETYPES: ARCHETYPES,
    READING_GENRES: READING_GENRES,
    CLOZE_FORMULAS: CLOZE_FORMULAS,
    EXAM_CHOICE_CLUSTERS: EXAM_CHOICE_CLUSTERS,
    BOOSTER_CHAPTERS: BOOSTER_CHAPTERS,
    MINI_CHECKPOINTS: MINI_CHECKPOINTS,
    TRAP_DIAGNOSES: TRAP_DIAGNOSES,
    getState: getState,
    setTrack: setTrack,
    setArchetypeFilter: setArchetypeFilter,
    markNodeDone: markNodeDone,
    getNodeDone: getNodeDone,
    markBoosterDone: markBoosterDone,
    getAllChapters: getAllChapters,
    getChapterMeta: getChapterMeta,
    getOrderedChapters: getOrderedChapters,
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
    buildBoosterSession: buildBoosterSession
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  }
  if (W) {
    W.TGAT1HubV57 = API;
  }
})(typeof window !== 'undefined' ? window : globalThis);
