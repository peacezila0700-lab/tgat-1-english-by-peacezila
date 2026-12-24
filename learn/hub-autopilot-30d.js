/* TGAT1 English Studio — Phase 4: Learning Hub One-Button Autopilot & All-in-One Hub
   Exposes window.TGAT1HubAutopilot.
   Goal: Learner taps ONE button ("กดเรียนเลย →") and the system serves all 4 daily
   stages (Warmup 15m -> Learn 35m -> Game 25m -> Prove 45m), auto-links topic visual
   aids, unifies all mistake queues into a Top-3 Priority Radar, integrates every app
   feature inside Learning Hub, and closes each day with a 1-Minute Takeaway + Bedtime Flash.
   Zero inline on*= handlers, zero MutationObserver, zero window.alert, zero extra CSS. */
(function (root) {
  'use strict';
  var W = (typeof window !== 'undefined') ? window : (root || {});
  var D = (typeof document !== 'undefined') ? document : null;
  var STORE_KEY = 'tgat1_hub_autopilot_v1';

  /* ------------------------------------------------------------------ 1) All-in-One App Tool Registry (4 groups, 30 tools) */
  var TOOL_GROUPS = Object.freeze([
    {
      id: 'vocab',
      title: 'คลังศัพท์ & ความจำ',
      desc: 'ฝึกฟัง พิมพ์ จำก่อนนอน และเคลียร์คำสับสนโดยไม่ต้องออกจาก Hub',
      tools: [
        { id: 'bedtime-flash', label: '🌙 แฟลชการ์ดก่อนนอน', desc: 'ทวนคำสำคัญสั้นๆ ก่อนปิดแอป' },
        { id: 'audio-loop', label: '🎧 ฟังวนคำศัพท์', desc: 'ซึมซับเสียงและการออกเสียง' },
        { id: 'weak-dictation', label: '✍️ เขียนตามคำบอก', desc: 'เน้นเฉพาะคำที่ยังพลาด' },
        { id: 'confusables', label: '⚖️ 24 คู่คำสับสน', desc: 'เทียบ affect/effect, adapt/adopt' },
        { id: 'syn-ant', label: '🔁 Synonym / Antonym', desc: 'แยกคำเหมือน-ตรงข้ามที่ออกสอบ' },
        { id: 'spelling', label: '⌨️ ฝึกสะกดคำ', desc: 'พิมพ์แม่นขึ้นด้วย fuzzy check' },
        { id: 'bookmarks', label: '🔖 คำที่ปักหมุด', desc: 'เปิดคำที่เก็บไว้ทบทวน' },
        { id: 'vocab-explorer', label: '🔎 ค้นคลังศัพท์อัจฉริยะ', desc: 'ค้นทั้ง 4,217 คำ + วลี' }
      ]
    },
    {
      id: 'grammar_reading',
      title: 'ไวยากรณ์ & การอ่านแบบเห็นภาพ',
      desc: 'เห็นโครงสร้างชัดก่อนลงสนามโจทย์ ไม่ต้องท่องกฎลอยๆ',
      tools: [
        { id: 'tense-timeline', label: '⏳ ไทม์ไลน์ Tense', desc: 'เห็นภาพเส้นเวลาในหน้าเดียว' },
        { id: 'decision-tree', label: '🌳 แผนผังตัดสินใจ 5 วิ', desc: 'ไล่ POS → SVA/Tense → Passive' },
        { id: 'transitions', label: '🧭 5 กลุ่มคำเชื่อม', desc: 'ขัดแย้ง เหตุผล เสริมความ เงื่อนไข' },
        { id: 'error-spotting', label: '🔍 จับผิดประโยค', desc: 'ฝึกตาไวหาจุดผิดใน Text Completion' },
        { id: 'phrasal-lab', label: '🔗 กริยาวลี Lab', desc: 'จำกลุ่ม get/take/make/look' },
        { id: 'word-form', label: '🧩 ฝึกชนิดคำ (Word Form)', desc: 'แยก n/v/adj/adv จากท้ายคำ' },
        { id: 'connector-trap', label: '⚡ กับดักคำเชื่อม', desc: 'although+S+V vs despite+N' },
        { id: 'skim-scan', label: '👁️ Skim & Scan อ่านไว', desc: 'กวาดหาประโยคหลักฐานให้ทันเวลา' },
        { id: 'filled-passage', label: '📄 บทความเติมคำครบ', desc: 'อ่านจับจังหวะประโยคจริง' }
      ]
    },
    {
      id: 'speaking',
      title: 'Speaking 50% & ฝึกฟัง–พูด',
      desc: 'เก็บพาร์ตใหญ่สุดของ TGAT1 (30 ข้อ / 50 คะแนน)',
      tools: [
        { id: 'spk-situational', label: '💬 สถานการณ์ & กับดักโทน', desc: 'Would you mind / ปฏิเสธอ้อม' },
        { id: 'spk-long30', label: '🎙️ Long Conv 5 ช่องว่าง', desc: 'ชี้ประโยคถัดไปที่เป็นเฉลย' },
        { id: 'auto-shadowing', label: '🗣️ Shadowing อัตโนมัติ', desc: 'ฝึกพูดตามจังหวะเจ้าของภาษา' },
        { id: 'voice-compare', label: '🔊 เทียบสำเนียงเสียงพูด', desc: 'ฝึกหูจับโทนและคำเน้นเสียง' }
      ]
    },
    {
      id: 'exam_repair',
      title: 'วัดระดับ · ซ่อมจุดอ่อน · สอบจำลอง',
      desc: 'รวมทุกเครื่องมือสอบจริงและสมุดข้อผิดไว้ในที่เดียว',
      tools: [
        { id: 'placement', label: '🎯 วัดระดับ 5 นาที', desc: 'หาจุดเริ่มต้นที่เหมาะที่สุด' },
        { id: 'unified-repair', label: '🔧 ซ่อมข้อผิดรวมทั้งแอป', desc: 'ดึงข้อพลาดทุกโมดูลมาลุยต่อ' },
        { id: 'mistake-box', label: '📦 สมุดข้อผิด (Mistake Box)', desc: 'ทวนข้อที่ครบกำหนดกันลืม' },
        { id: 'smart-review', label: '🧠 Smart Review Mix', desc: 'คละจุดอ่อนส่วนตัวอัตโนมัติ' },
        { id: 'mini-mock', label: '⏱️ Mini Mock จับเวลา', desc: 'ซ้อมสั้นๆ คุมจังหวะห้องสอบ' },
        { id: 'stamina-mock', label: '🏆 สอบจำลอง 60 นาทีเต็ม', desc: 'Speaking 30 + TC 15 + RC ยาว 15' },
        { id: 'readiness', label: '📋 รายงานความพร้อมสอบ', desc: 'เช็กจุดแข็ง–จุดที่ต้องเร่งเก็บ' },
        { id: 'predictor', label: '📈 พยากรณ์คะแนน TCAS', desc: 'ประเมินคะแนน TGAT1 ปัจจุบัน' },
        { id: 'blind-review', label: '🕵️ ทบทวนแบบปิดเฉลย', desc: 'ลองคิดใหม่อีกครั้งก่อนดูคำตอบ' }
      ]
    }
  ]);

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
  function callAttr(fn, args) {
    return 'data-act="call" data-fn="TGAT1HubAutopilot.' + fn + '"' +
      (args !== undefined ? ' data-args="' + esc(JSON.stringify(args)) + '"' : '');
  }
  function clampDay(dayNo) {
    var V = W.TGAT1HubV57;
    var maxCh = (V && V.TOTAL_CHAPTERS) || 30;
    return Math.max(1, Math.min(maxCh, Number(dayNo) || 1));
  }
  function readStore() {
    try {
      var raw = W.localStorage && W.localStorage.getItem(STORE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === 'object' && parsed.days) return parsed;
    } catch (_) {}
    return { v: 1, days: {} };
  }
  function writeStore(st) {
    try {
      if (W.localStorage) W.localStorage.setItem(STORE_KEY, JSON.stringify(st));
    } catch (_) {}
  }
  function ensureDayRec(st, d) {
    var k = String(d);
    if (!st.days[k] || typeof st.days[k] !== 'object') {
      st.days[k] = {
        warmup: { done: false, at: 0, pct: 0 },
        learn: { done: false, at: 0, pct: 0 },
        game: { done: false, at: 0, pct: 0 },
        prove: { done: false, at: 0, pct: 0 },
        takeawaySeen: false
      };
    }
    return st.days[k];
  }
  function markStageDone(dayNo, stageId, pct) {
    if (['warmup', 'learn', 'game', 'prove'].indexOf(stageId) < 0) return null;
    var d = clampDay(dayNo);
    var st = readStore();
    var rec = ensureDayRec(st, d);
    rec[stageId] = {
      done: true,
      at: Date.now(),
      pct: Math.max(Number(rec[stageId] && rec[stageId].pct) || 0, Math.round(Number(pct) || 0))
    };
    writeStore(st);
    return rec[stageId];
  }
  function markTakeawaySeen(dayNo) {
    var d = clampDay(dayNo);
    var st = readStore();
    var rec = ensureDayRec(st, d);
    rec.takeawaySeen = true;
    writeStore(st);
    return true;
  }

  /* ------------------------------------------------------------------ 2) Visual Aid Matcher */
  function getVisualAidForDay(dayNo, env) {
    var E = env || W;
    var d = clampDay(dayNo);
    var V = E.TGAT1HubV57;
    var meta = (V && typeof V.getChapterMeta === 'function') ? V.getChapterMeta(d, E) : null;
    var arch = (meta && meta.archetype) || 'cloze';
    var cs = (meta && Array.isArray(meta.concepts)) ? meta.concepts.join(' ') : '';
    var labs = (meta && Array.isArray(meta.labIds)) ? meta.labIds : [];

    if (arch === 'speaking') {
      return {
        toolId: d >= 11 ? 'spk-long30' : 'spk-situational',
        label: d >= 11 ? '🎙️ โค้ช Long Conv 5 ช่อง' : '💬 โค้ชสถานการณ์ & กับดัก Speaking',
        reason: 'ซ้อมจับโทน มารยาท และประโยคถัดไปที่เป็นตัวเฉลยของวันนี้'
      };
    }
    if ((meta && meta.discourseSpine) || /connect|cond|contrast|cause|wish/.test(cs)) {
      return {
        toolId: 'transitions',
        label: '🧭 แผนผัง 5 กลุ่มคำเชื่อม',
        reason: 'เห็นภาพรวมคำเชื่อมขัดแย้ง–เหตุผล–เงื่อนไขก่อนลงสนามโจทย์'
      };
    }
    if (/tense|perf|past|fut|used/.test(cs)) {
      return {
        toolId: 'tense-timeline',
        label: '⏳ ไทม์ไลน์ Tense เห็นภาพ',
        reason: 'เทียบเส้นเวลาอดีต–ปัจจุบัน–อนาคตชัดในหน้าเดียว'
      };
    }
    if (arch === 'vocab' || labs.indexOf('choice-cluster') >= 0 || labs.indexOf('polysemy') >= 0) {
      return {
        toolId: 'confusables',
        label: '⚖️ 24 คู่คำสับสนออกสอบ',
        reason: 'จับคำคู่ปรับข้างกันให้จำขาดก่อนทำโจทย์'
      };
    }
    if (arch === 'reading') {
      return {
        toolId: 'skim-scan',
        label: '👁️ ฝึกกวาดสายตา Skim & Scan',
        reason: 'หาประโยคหลักฐานให้ไวก่อนตัดช้อยส์บทความจริง'
      };
    }
    return {
      toolId: 'decision-tree',
      label: '🌳 แผนผังตัดสินใจเลือกคำตอบ',
      reason: 'ไล่ทีละขั้น POS → SVA/Tense → Passive ใน 5 วินาที'
    };
  }

  /* ------------------------------------------------------------------ 3) Unified Mistake & Top-3 Priority Radar */
  function getUnifiedMistakeSummary(env) {
    var E = env || W;
    var hubSt = (E.TGAT1Hub && typeof E.TGAT1Hub.state === 'function') ? (E.TGAT1Hub.state() || {}) : {};
    var hubErrors = 0;
    if (hubSt.errors && typeof hubSt.errors === 'object') {
      Object.keys(hubSt.errors).forEach(function (k) {
        var e = hubSt.errors[k];
        if (e && e.wrong > 0) hubErrors++;
      });
    }
    var vaultMissed = 0;
    try {
      var vs = E.VLT_STATE || (typeof VLT_STATE !== 'undefined' ? VLT_STATE : null);
      if (vs && vs.missed && typeof vs.missed === 'object') {
        Object.keys(vs.missed).forEach(function (k) {
          if (vs.missed[k] > 0) vaultMissed++;
        });
      }
    } catch (_) {}
    var mistakeBoxDue = 0;
    try {
      if (E.TGAT1MistakeBox && typeof E.TGAT1MistakeBox.stats === 'function') {
        mistakeBoxDue = Number(E.TGAT1MistakeBox.stats().due) || 0;
      }
    } catch (_) {}
    var fuzzyWords = 0;
    try {
      if (E.TGAT1HubOpt && typeof E.TGAT1HubOpt.getFuzzyList === 'function') {
        fuzzyWords = (E.TGAT1HubOpt.getFuzzyList() || []).length;
      }
    } catch (_) {}
    var stealthWeave = (hubSt.weave && typeof hubSt.weave === 'object') ? Object.keys(hubSt.weave).length : 0;
    var totalPending = hubErrors + vaultMissed + mistakeBoxDue + fuzzyWords;

    var topPriorities = [];
    if (hubErrors + vaultMissed + mistakeBoxDue > 0) {
      topPriorities.push({
        rank: 1,
        title: 'ซ่อมข้อผิดรวมทั้งแอป (' + (hubErrors + vaultMissed + mistakeBoxDue) + ' จุด)',
        desc: 'รวมข้อที่พลาดจากทุกโหมดมาแก้ในรอบเดียว',
        cta: 'ซ่อมทันที →',
        toolId: 'unified-repair'
      });
    }
    var roiTop = null;
    try {
      if (E.TGAT1HubScience && typeof E.TGAT1HubScience.computeRoiScoreProjection === 'function') {
        var proj = E.TGAT1HubScience.computeRoiScoreProjection(E);
        if (proj && Array.isArray(proj.topRoi) && proj.topRoi.length) roiTop = proj.topRoi[0];
      }
    } catch (_) {}
    topPriorities.push({
      rank: topPriorities.length + 1,
      title: roiTop ? ('ดันจุดคุ้มแต้มสุด: ' + roiTop.title) : 'ดัน Speaking 50% (เก็บแต้มไวสุด)',
      desc: roiTop ? ('ลุ้นเพิ่ม +' + roiTop.potentialGain + ' คะแนน') : 'ซ้อมสถานการณ์และกับดักโทนที่ออกสอบบ่อย',
      cta: 'เริ่มซ้อม →',
      toolId: 'spk-situational'
    });
    if (fuzzyWords > 0) {
      topPriorities.push({
        rank: topPriorities.length + 1,
        title: 'เคลียร์คำคุ้นแต่ไม่ชัวร์ (' + fuzzyWords + ' คำ)',
        desc: 'แยกความหมายรองที่ชอบสลับในห้องสอบ',
        cta: 'เคลียร์เลย →',
        fn: 'TGAT1_CORPUS_DRILL.startFuzzy',
        args: [12]
      });
    } else {
      topPriorities.push({
        rank: topPriorities.length + 1,
        title: 'ฝึก Active Collocations & ศัพท์ออกสอบ',
        desc: 'เปลี่ยนคำที่เคยอ่านออกให้กลายเป็นคำที่ใช้ได้จริง',
        cta: 'ลุยศัพท์ →',
        toolId: 'syn-ant'
      });
    }

    return {
      hubErrors: hubErrors,
      vaultMissed: vaultMissed,
      mistakeBoxDue: mistakeBoxDue,
      fuzzyWords: fuzzyWords,
      stealthWeave: stealthWeave,
      totalPending: totalPending,
      topPriorities: topPriorities.slice(0, 3)
    };
  }

  /* ------------------------------------------------------------------ 4) Active Day & 4-Step Guided Plan */
  function getActiveDay(env) {
    var E = env || W;
    var V = E.TGAT1HubV57;
    if (!V) return 1;
    var maxCh = V.TOTAL_CHAPTERS || 30;
    var units = (E.TGAT1Hub && typeof E.TGAT1Hub.state === 'function' && E.TGAT1Hub.state()) ? (E.TGAT1Hub.state().units || {}) : {};
    for (var d = 1; d <= maxCh; d++) {
      var unlocked = typeof V.isDayUnlocked === 'function' ? V.isDayUnlocked(d, units) : true;
      var prog = typeof V.getDayProgress === 'function' ? V.getDayProgress(d, units) : { passed: false };
      if (unlocked && !prog.passed) return d;
    }
    return maxCh;
  }

  function getDayPlan(dayNo, env) {
    var E = env || W;
    var d = clampDay(dayNo);
    var V = E.TGAT1HubV57;
    var meta = (V && typeof V.getChapterMeta === 'function') ? V.getChapterMeta(d, E) : null;
    var coreUnit = (meta && meta.coreUnit) || d;
    var hubSt = (E.TGAT1Hub && typeof E.TGAT1Hub.state === 'function' && E.TGAT1Hub.state()) || {};
    var units = hubSt.units || {};
    var unitSt = units[coreUnit] || units[String(coreUnit)] || { done: {} };
    var nodeDone = (V && typeof V.getNodeDone === 'function') ? (V.getNodeDone(d) || {}) : {};
    var bankStats = (V && typeof V.getChapterBankStats === 'function') ? V.getChapterBankStats(d, E) : null;
    var dayProg = (V && typeof V.getDayProgress === 'function') ? V.getDayProgress(d, units) : { stars: 0, bestPct: 0, passed: false };
    var gamePlan = (E.TGAT1HubMiniGames && typeof E.TGAT1HubMiniGames.getDayGamePlan === 'function')
      ? E.TGAT1HubMiniGames.getDayGamePlan(d, E)
      : { featured: [], progress: { completed: false, playsToday: 0, targetGames: 3 }, primary: null };
    var apSt = readStore();
    var rec = (apSt.days && apSt.days[String(d)]) || {};
    var visualAid = getVisualAidForDay(d, E);

    var wDone = Boolean((rec.warmup && rec.warmup.done) || (nodeDone.A && nodeDone.A.ok) || (bankStats && bankStats.vocabDone >= 10));
    var lDone = Boolean((rec.learn && rec.learn.done) || (nodeDone.B && nodeDone.B.ok) || (unitSt.done && unitSt.done.lesson && coreUnit === d));
    var gDone = Boolean((rec.game && rec.game.done) || (gamePlan.progress && gamePlan.progress.completed));
    var pDone = Boolean(dayProg.passed || (rec.prove && rec.prove.done));
    var targetG = (gamePlan.progress && gamePlan.progress.targetGames) || 3;

    var stages = [
      {
        id: 'warmup', num: 1, minutes: 20, done: wDone,
        short: 'อุ่นเครื่อง 14 คำ + ทวน SRS',
        title: 'ขั้นที่ 1 · ทวนศัพท์เก่า SRS + ปูศัพท์คัดเน้น 14 คำ',
        desc: 'ทวนคำเดิมที่ใกล้ลืมตามรอบความจำ แล้วปูศัพท์ใหม่และสำนวน Grade-S ประจำวัน'
      },
      {
        id: 'learn', num: 2, minutes: 30, done: lDone,
        short: 'เรียนหลัก + เช็ก 10 ข้อ',
        title: 'ขั้นที่ 2 · เรียนหลักให้เข้าใจ + เช็กความแม่น 10 ข้อ & จับไต๋ตัวลวง',
        desc: 'จับแกนสำคัญพร้อมภาพช่วยจำ: ' + visualAid.label + ' — ไม่ต้องท่องจำลอยๆ'
      },
      {
        id: 'game', num: 3, minutes: 25, done: gDone,
        short: 'สลับเล่น 3 มินิเกม',
        title: 'ขั้นที่ 3 · สลับเล่น 3 มินิเกมแก้เบื่อ (คำศัพท์ + สนทนา/อ่าน + สลับบรรยากาศ)',
        desc: 'เปลี่ยนจังหวะด้วยมินิเกมสลับแนวจากคลัง 18 โหมด (ทำแล้ว ' + ((gamePlan.progress && gamePlan.progress.playsToday) || 0) + '/' + targetG + ' เกม)'
      },
      {
        id: 'prove', num: 4, minutes: 45, done: pDone,
        short: d >= 16 ? 'ลงสนามจริง 30 ข้อ (35น.)' : 'ลงสนามจริง 30 ข้อ',
        title: d >= 16 ? 'ขั้นที่ 4 · ลงสนามจริง 30 ข้อ (จับเวลา 35 นาที · ≥ 75%)' : 'ขั้นที่ 4 · ลงสนามจริง 30 ข้อ & วัดผ่าน (≥ 75% ปลดล็อกวันถัดไป)',
        desc: dayProg.passed
          ? ('ผ่านแล้ว! สูงสุด ' + dayProg.bestPct + '% (' + '★'.repeat(dayProg.stars || 1) + ')')
          : 'ครบทั้ง Reading บทความเต็ม + Long Conv (ถ้ามี) + ข้อสอบจริง + Grade-S ผ่าน ≥ 75%'
      }
    ];

    var doneCount = stages.filter(function (s) { return s.done; }).length;
    var nextStep = stages.find(function (s) { return !s.done; }) || null;
    return {
      dayNo: d,
      coreUnit: coreUnit,
      title: (meta && meta.title) || ('วันที่ ' + d),
      cefr: (meta && meta.cefr) || 'B1',
      vocabTier: (meta && meta.vocabTier) || 'A',
      isBoss: Boolean(meta && meta.isBoss),
      isRepairDay: Boolean(meta && meta.isRepairDay),
      minutes: 120,
      stages: stages,
      doneCount: doneCount,
      pct: Math.round((doneCount / 4) * 100),
      nextStep: nextStep,
      allDone: doneCount === 4,
      dayPassed: Boolean(dayProg.passed),
      stars: dayProg.stars || 0,
      bestPct: dayProg.bestPct || 0,
      takeawaySeen: Boolean(rec.takeawaySeen),
      visualAid: visualAid,
      gamePlan: gamePlan
    };
  }

  /* ------------------------------------------------------------------ 5) Launchers (Auto-Serve & All-in-One) */
  function armReturn(dayNo) {
    try {
      if (W.TGAT1Hub && typeof W.TGAT1Hub.armReturnBanner === 'function') W.TGAT1Hub.armReturnBanner(dayNo);
    } catch (_) {}
  }

  function startUnifiedRepair(dayNo) {
    var d = clampDay(dayNo || getActiveDay(W));
    armReturn(d);
    var sum = getUnifiedMistakeSummary(W);
    var V = W.TGAT1HubV57;
    var bStats = (V && typeof V.getChapterBankStats === 'function') ? V.getChapterBankStats(d, W) : null;
    if (sum.mistakeBoxDue > 0 && W.TGAT1MistakeBox && typeof W.TGAT1MistakeBox.start === 'function') {
      W.TGAT1MistakeBox.start(); return 'mistake-box';
    }
    if (bStats && bStats.writtenWrong > 0 && W.TGAT1HubV57UI && typeof W.TGAT1HubV57UI.startChapterBank === 'function') {
      W.TGAT1HubV57UI.startChapterBank(d, 'wrong', 15); return 'chapter-wrong';
    }
    if (sum.fuzzyWords > 0 && W.TGAT1_CORPUS_DRILL && typeof W.TGAT1_CORPUS_DRILL.startFuzzy === 'function') {
      W.TGAT1_CORPUS_DRILL.startFuzzy(12); return 'fuzzy';
    }
    if (sum.vaultMissed > 0 && typeof W.VLT_startReview === 'function') {
      W.VLT_startReview(); return 'vault-review';
    }
    if (W.TGAT1V65 && typeof W.TGAT1V65.startSmartReviewMix === 'function') {
      W.TGAT1V65.startSmartReviewMix(); return 'smart-review';
    }
    if (W.TGAT1HubMiniGames && typeof W.TGAT1HubMiniGames.startGame === 'function') {
      W.TGAT1HubMiniGames.startGame('pos-surgeon', { dayNo: d, fromHub: true }); return 'pos-surgeon';
    }
    return 'none';
  }

  function launchTool(dayNo, toolId) {
    var d = clampDay(dayNo || getActiveDay(W));
    var L65 = W.TGAT1V65Labs;
    var V65 = W.TGAT1V65;
    var L60 = W.TGAT1V60Labs;
    var ST = W.TGAT1SpeakingTrainer;
    var fullScreen = ['spk-situational', 'spk-long30', 'stamina-mock', 'mini-mock', 'spelling', 'skim-scan', 'unified-repair'];
    if (fullScreen.indexOf(toolId) >= 0) armReturn(d);

    var map = {
      'bedtime-flash': function () { return L65 && L65.openBedtimeFlash && (L65.openBedtimeFlash(), true); },
      'audio-loop': function () { return L65 && L65.openAudioLoop && (L65.openAudioLoop(), true); },
      'weak-dictation': function () { return L65 && L65.openWeakDictation && (L65.openWeakDictation(), true); },
      'confusables': function () { return L60 && L60.openConfusables && (L60.openConfusables(), true); },
      'syn-ant': function () { return L65 && L65.openSynAntDrill && (L65.openSynAntDrill(), true); },
      'spelling': function () { return L60 && L60.startSpelling && (L60.startSpelling(), true); },
      'bookmarks': function () { return L65 && L65.openBookmarks && (L65.openBookmarks(), true); },
      'vocab-explorer': function () { return L65 && L65.openSmartVocabExplorer && (L65.openSmartVocabExplorer(), true); },
      'tense-timeline': function () { return L65 && L65.openTenseTimeline && (L65.openTenseTimeline(), true); },
      'decision-tree': function () { return L65 && L65.openDecisionTree && (L65.openDecisionTree(), true); },
      'transitions': function () { return L60 && L60.openTransitions && (L60.openTransitions(), true); },
      'error-spotting': function () { return L65 && L65.openErrorSpotting && (L65.openErrorSpotting(), true); },
      'phrasal-lab': function () { return L65 && L65.openPhrasalLab && (L65.openPhrasalLab(), true); },
      'word-form': function () { return L65 && L65.openWordFormDrill && (L65.openWordFormDrill(), true); },
      'connector-trap': function () { return L65 && L65.openConnectorTrapDrill && (L65.openConnectorTrapDrill(), true); },
      'skim-scan': function () {
        if (V65 && V65.openSkimScanDrill) { V65.openSkimScanDrill(); return true; }
        if (L60 && L60.startSkimming) { L60.startSkimming(); return true; }
        return false;
      },
      'filled-passage': function () { return V65 && V65.openFilledPassage && (V65.openFilledPassage(), true); },
      'spk-situational': function () { return ST && ST.startForDay && (ST.startForDay(d, 'situational'), true); },
      'spk-long30': function () { return ST && ST.startForDay && (ST.startForDay(d, 'long30'), true); },
      'auto-shadowing': function () { return V65 && V65.startAutoShadowing && (V65.startAutoShadowing(), true); },
      'voice-compare': function () { return V65 && V65.openVoiceCompare && (V65.openVoiceCompare(), true); },
      'placement': function () { return V65 && V65.openPlacementTest && (V65.openPlacementTest(), true); },
      'unified-repair': function () { return startUnifiedRepair(d) !== 'none'; },
      'mistake-box': function () {
        if (W.TGAT1MistakeBox && W.TGAT1MistakeBox.start) { W.TGAT1MistakeBox.start(); return true; }
        if (L65 && L65.openMistakeBoxPro) { L65.openMistakeBoxPro(); return true; }
        return false;
      },
      'smart-review': function () { return V65 && V65.startSmartReviewMix && (V65.startSmartReviewMix(), true); },
      'mini-mock': function () { return V65 && V65.startMiniMock && (V65.startMiniMock(), true); },
      'stamina-mock': function () { return ST && ST.startStaminaMock && (ST.startStaminaMock(), true); },
      'readiness': function () { return V65 && V65.openReadinessReport && (V65.openReadinessReport(), true); },
      'predictor': function () { return L60 && L60.openPredictor && (L60.openPredictor(), true); },
      'blind-review': function () { return V65 && V65.openBlindReviewModal && (V65.openBlindReviewModal(), true); }
    };
    var fn = map[toolId];
    if (!fn) return false;
    try { return Boolean(fn()); } catch (_) { return false; }
  }

  function runStage(dayNo, stageId) {
    var d = clampDay(dayNo);
    var plan = getDayPlan(d, W);
    var V = W.TGAT1HubV57;
    var nodeDone = (V && typeof V.getNodeDone === 'function') ? (V.getNodeDone(d) || {}) : {};
    var meta = (V && typeof V.getChapterMeta === 'function') ? V.getChapterMeta(d, W) : null;

    if (stageId === 'warmup') {
      if (!(nodeDone.A && nodeDone.A.ok) && W.TGAT1Hub && typeof W.TGAT1Hub.startNode === 'function') {
        W.TGAT1Hub.startNode(plan.coreUnit, 'A', plan.dayNo); return true;
      }
      if (W.TGAT1HubV57UI && typeof W.TGAT1HubV57UI.startChapterBank === 'function') {
        W.TGAT1HubV57UI.startChapterBank(d, 'vocab', 15); return true;
      }
    }
    if (stageId === 'learn') {
      if (!(nodeDone.B && nodeDone.B.ok) && W.TGAT1Hub && typeof W.TGAT1Hub.startNode === 'function') {
        W.TGAT1Hub.startNode(plan.coreUnit, 'B', plan.dayNo); return true;
      }
      if (W.TGAT1Hub && typeof W.TGAT1Hub.step === 'function') {
        W.TGAT1Hub.step(plan.coreUnit, 'lesson'); return true;
      }
    }
    if (stageId === 'game') {
      var gp = plan.gamePlan || {};
      var feats = Array.isArray(gp.featured) ? gp.featured : [];
      var played = (gp.progress && gp.progress.games) || {};
      var pick = feats.find(function (g) { return !played[g.id]; }) || feats[0];
      if (pick && W.TGAT1HubMiniGames && typeof W.TGAT1HubMiniGames.launchForDay === 'function') {
        W.TGAT1HubMiniGames.launchForDay(d, pick.id); return true;
      }
    }
    if (stageId === 'prove') {
      if (d === 29 && getUnifiedMistakeSummary(W).totalPending > 0) {
        startUnifiedRepair(29); return true;
      }
      if (meta && ((Array.isArray(meta.labIds) && meta.labIds.length) || meta.isBoss) && W.TGAT1HubV57UI && W.TGAT1HubV57UI.startLab) {
        W.TGAT1HubV57UI.startLab(d); return true;
      }
      if (W.TGAT1HubV57UI && typeof W.TGAT1HubV57UI.startChapterBank === 'function') {
        W.TGAT1HubV57UI.startChapterBank(d, 'mega', 30); return true;
      }
    }
    return false;
  }

  function startNext(dayNo) {
    var d = dayNo ? clampDay(dayNo) : getActiveDay(W);
    var plan = getDayPlan(d, W);
    if (plan.nextStep) {
      runStage(d, plan.nextStep.id);
      return { action: 'stage', dayNo: d, stage: plan.nextStep.id };
    }
    if (!plan.takeawaySeen) {
      openDayTakeaway(d);
      return { action: 'takeaway', dayNo: d };
    }
    var V = W.TGAT1HubV57;
    var units = (W.TGAT1Hub && typeof W.TGAT1Hub.state === 'function' && W.TGAT1Hub.state()) ? (W.TGAT1Hub.state().units || {}) : {};
    if (d < 30 && V && typeof V.isDayUnlocked === 'function' && V.isDayUnlocked(d + 1, units)) {
      var nextPlan = getDayPlan(d + 1, W);
      if (nextPlan.nextStep) {
        runStage(d + 1, nextPlan.nextStep.id);
        return { action: 'stage', dayNo: d + 1, stage: nextPlan.nextStep.id };
      }
    }
    if (W.TGAT1Hub && typeof W.TGAT1Hub.openCertificate === 'function') {
      W.TGAT1Hub.openCertificate();
    }
    return { action: 'certificate', dayNo: 30 };
  }

  /* ------------------------------------------------------------------ 6) 1-Minute End-of-Day Takeaway */
  function openDayTakeaway(dayNo) {
    var d = clampDay(dayNo);
    markTakeawaySeen(d);
    var el = appEl();
    if (!el) return null;
    var V = W.TGAT1HubV57;
    var meta = (V && typeof V.getChapterMeta === 'function') ? V.getChapterMeta(d, W) : null;
    var nextMeta = (d < 30 && V && typeof V.getChapterMeta === 'function') ? V.getChapterMeta(d + 1, W) : null;
    var hook = (W.TGAT1HumanCraft && typeof W.TGAT1HumanCraft.getChapterHook === 'function')
      ? W.TGAT1HumanCraft.getChapterHook(d)
      : '';
    var sum = getUnifiedMistakeSummary(W);
    var objs = (meta && Array.isArray(meta.obj)) ? meta.obj : [];
    var units = (W.TGAT1Hub && typeof W.TGAT1Hub.state === 'function' && W.TGAT1Hub.state()) ? (W.TGAT1Hub.state().units || {}) : {};
    var nextUnlocked = Boolean(d < 30 && V && typeof V.isDayUnlocked === 'function' && V.isDayUnlocked(d + 1, units));
    var bossExamBtn = '';
    if (d === 7 || d === 15 || d === 22) {
      var cpNo = d === 7 ? 2 : (d === 15 ? 4 : 6);
      bossExamBtn = '<button type="button" class="st-btn small" data-act="call" data-fn="TGAT1HubV57UI.startMiniCheckpoint" data-args="[' + cpNo + ']">⏱️ ซ้อม Mini-TGAT1 จับเวลา 15 นาที</button>';
    } else if (d >= 30) {
      bossExamBtn = '<button type="button" class="st-btn small" data-act="call" data-fn="VLT_startMock" data-args="[11]">🏆 สอบจำลองเต็ม 60 นาที (ชุดที่ 11 สดใหม่)</button>';
    }

    el.innerHTML = '<div class="lh-top"><button type="button" class="st-btn ghost small" data-act="hub" data-fn="open">← กลับหน้า Learning Hub</button></div>' +
      '<section class="st-card lh-card lh-cert-box" data-day-takeaway="' + d + '" role="status">' +
        '<div class="hc-kicker">สรุปก่อนปิดวัน · ใช้เวลา 1 นาที</div>' +
        '<h1 class="st-title u-mt-6">จบวันที่ ' + d + '/30 เรียบร้อย!</h1>' +
        '<p class="lh-mini">' + esc((meta && meta.title) || '') + '</p>' +
        (hook ? '<div class="hc-hook u-mt-10"><span class="hc-hook-lbl">ทริคจำสั้นๆ</span><p>' + esc(hook) + '</p></div>' : '') +
        (objs.length ? '<h2 class="lh-h">สิ่งที่เก็บเข้าสมองแล้ววันนี้</h2><ul class="lh-obj">' + objs.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="lh-kpis u-mt-10">' +
          '<div><b>' + sum.stealthWeave + '</b><small>จุดแอบทวนใน 1–2 วัน</small></div>' +
          '<div><b>' + sum.totalPending + '</b><small>ข้อผิดรวมทั้งแอป</small></div>' +
        '</div>' +
        (nextMeta ? '<p class="lh-mini u-mt-10"><b>พรุ่งนี้ (วันที่ ' + (d + 1) + '):</b> ' + esc(nextMeta.title) + ' (CEFR ' + esc(nextMeta.cefr) + ')</p>' : '<p class="lh-mini u-mt-10">ครบทั้ง 30 วันแล้ว พร้อมรับใบรับรองและลงสนามสอบจริง!</p>') +
        '<div class="lh-actions u-mt-12">' +
          bossExamBtn +
          '<button type="button" class="st-btn secondary small" ' + callAttr('launchTool', [d, 'bedtime-flash']) + '>🌙 ทวนก่อนนอน 3 นาที</button>' +
          (nextUnlocked
            ? '<button type="button" class="st-btn small" ' + callAttr('startNext', [d + 1]) + '>ลุยต่อวันที่ ' + (d + 1) + ' →</button>'
            : (d >= 30 ? '<button type="button" class="st-btn small" data-act="hub" data-fn="openCertificate">🏆 เปิดใบรับรอง 30 วัน</button>' : '')) +
          '<button type="button" class="st-btn ghost small" data-act="hub" data-fn="open">พักแค่นี้ก่อน</button>' +
        '</div>' +
      '</section>';
    scrollTop();
    return el.innerHTML;
  }

  /* ------------------------------------------------------------------ 7) HTML Renderers */
  function renderMiniStepperHtml(dayNo, env) {
    var plan = getDayPlan(dayNo || getActiveDay(env), env);
    var labels = ['อุ่นเครื่อง', 'เรียนหลัก', 'เกม 25น.', 'วัดผ่าน'];
    var items = plan.stages.map(function (st, idx) {
      var isNow = !st.done && plan.nextStep && plan.nextStep.id === st.id;
      var cls = st.done ? 'is-done' : (isNow ? 'is-now' : '');
      var mark = st.done ? '✓' : String(st.num);
      return '<li class="' + cls + '"><span class="lh-ap-dot" aria-hidden="true">' + mark + '</span><span>' + esc(labels[idx] || st.short) + '</span></li>';
    }).join('');
    return '<ol class="lh-ap-steps" aria-label="4 ขั้นประจำวัน">' + items + '</ol>';
  }

  function renderUnifiedRadarHtml(dayNo, env) {
    var d = clampDay(dayNo || getActiveDay(env));
    var sum = getUnifiedMistakeSummary(env);
    var rows = sum.topPriorities.map(function (p) {
      var act = p.fn
        ? ('data-act="call" data-fn="' + esc(p.fn) + '" data-args="' + esc(JSON.stringify(p.args || [])) + '"')
        : callAttr('launchTool', [d, p.toolId]);
      return '<li>' +
        '<span class="lh-rank is-r' + p.rank + '" aria-label="อันดับ ' + p.rank + '">#' + p.rank + '</span>' +
        '<span class="lh-radar-txt"><b>' + esc(p.title) + '</b><small>' + esc(p.desc) + '</small></span>' +
        '<button type="button" class="st-btn ghost small lh-nowrap" ' + act + '>' + esc(p.cta) + '</button>' +
      '</li>';
    }).join('');
    return '<section class="st-card lh-card lh-radar-card" data-unified-radar="' + d + '" aria-label="เรดาร์จุดอ่อนและอันดับสำคัญ">' +
      '<div class="lh-radar-head">' +
        '<div>' +
          '<div class="hc-kicker">สมุดข้อผิดเดียวทั้งแอป · จัดอันดับสิ่งที่ควรเก็บก่อน</div>' +
          '<p class="lh-mini">ข้อพลาดรวม <b>' + sum.totalPending + '</b> รายการ · แอบทวนเนียน <b>' + sum.stealthWeave + '</b> จุด</p>' +
        '</div>' +
        '<div class="lh-radar-quick">' +
          '<button type="button" class="st-btn ghost small lh-nowrap" ' + callAttr('launchTool', [d, 'placement']) + '>วัดระดับ</button>' +
          '<button type="button" class="st-btn ghost small lh-nowrap" ' + callAttr('launchTool', [d, 'readiness']) + '>ความพร้อม</button>' +
        '</div>' +
      '</div>' +
      '<ul class="lh-list lh-radar-list">' + rows + '</ul>' +
    '</section>';
  }

  function renderDayGuidedRailHtml(dayNo, env) {
    var plan = getDayPlan(dayNo, env);
    var ctaLabel = plan.nextStep
      ? ('เริ่มขั้นที่ ' + plan.nextStep.num + ': ' + plan.nextStep.short + ' (~' + plan.nextStep.minutes + 'น.) →')
      : (plan.takeawaySeen ? ('ไปต่อวันที่ ' + Math.min(30, plan.dayNo + 1) + ' →') : 'ดูสรุป 1 นาทีก่อนปิดวัน →');
    var nodes = plan.stages.map(function (st) {
      var isNext = Boolean(!st.done && plan.nextStep && plan.nextStep.id === st.id);
      var extraBtn = '';
      if (st.id === 'warmup') {
        extraBtn = '<button type="button" class="st-btn ghost small lh-nowrap" ' + callAttr('launchTool', [plan.dayNo, 'audio-loop']) + '>🎧 ฟังวน</button>' +
          '<button type="button" class="st-btn ghost small lh-nowrap" ' + callAttr('launchTool', [plan.dayNo, 'weak-dictation']) + '>✍️ เขียน</button>';
      } else if (st.id === 'learn') {
        extraBtn = '<button type="button" class="st-btn ghost small" ' + callAttr('launchTool', [plan.dayNo, plan.visualAid.toolId]) + '>' + esc(plan.visualAid.label) + '</button>';
      }
      var btnCls = st.done ? 'ghost' : (isNext ? '' : 'secondary');
      var nodeCls = 'lh-v57-node' + (st.done ? ' is-done' : (isNext ? ' is-next' : ''));
      var badge = '<span class="lh-step-num' + (st.done ? ' is-done' : (isNext ? ' is-next' : '')) + '" aria-hidden="true">' + (st.done ? '✓' : st.num) + '</span>';
      return '<div class="' + nodeCls + '">' +
        '<div>' +
          '<div class="lh-v57-meta-line">' + badge + '<span>ขั้นที่ ' + st.num + '/4</span><span aria-hidden="true">·</span><span>~' + st.minutes + ' นาที</span>' + (st.done ? '<span aria-hidden="true">·</span><span class="lh-v57-val">เสร็จแล้ว</span>' : (isNext ? '<span aria-hidden="true">·</span><span class="lh-v57-val">ทำต่อ</span>' : '')) + '</div>' +
          '<div class="lh-v57-ch-t u-mt-4">' + esc(st.title) + '</div>' +
          '<p class="lh-mini u-mt-4">' + esc(st.desc) + '</p>' +
        '</div>' +
        '<div class="lh-step-foot">' +
          (extraBtn ? '<div class="lh-step-tools">' + extraBtn + '</div>' : '') +
          '<button type="button" class="st-btn ' + btnCls + ' small lh-nowrap" ' + callAttr('runStage', [plan.dayNo, st.id]) + '>' + (st.done ? 'ทำอีกรอบ' : (isNext ? 'เริ่มขั้นนี้ →' : 'เริ่มขั้นนี้')) + '</button>' +
        '</div>' +
      '</div>';
    }).join('');
    return '<div class="u-mt-12" data-guided-rail="' + plan.dayNo + '">' +
      '<div class="lh-rail-head">' +
        '<div>' +
          '<div class="hc-kicker">รางนำทางอัตโนมัติ · เสร็จแล้ว ' + plan.doneCount + '/4 ขั้น (' + plan.pct + '%)</div>' +
          '<h2 class="lh-h">กดปุ่มเดียว ระบบเสิร์ฟให้ครบทั้งวัน (~2 ชม.)</h2>' +
        '</div>' +
        '<div class="lh-actions">' +
          '<button type="button" class="st-btn lh-nowrap" ' + callAttr('startNext', [plan.dayNo]) + '>' + esc(ctaLabel) + '</button>' +
          (plan.doneCount >= 3 || plan.dayPassed ? '<button type="button" class="st-btn secondary small lh-nowrap" ' + callAttr('openDayTakeaway', [plan.dayNo]) + '>🌙 สรุป 1 นาที</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="lh-v57-nodes u-mt-8">' + nodes + '</div>' +
    '</div>';
  }

  function renderAllInOneToolboxHtml(dayNo, env) {
    var d = clampDay(dayNo || getActiveDay(env));
    var totalTools = TOOL_GROUPS.reduce(function (acc, g) { return acc + g.tools.length; }, 0);
    var body = TOOL_GROUPS.map(function (g) {
      return '<div class="u-mt-10">' +
        '<div class="hc-kicker">' + esc(g.title) + '</div>' +
        '<p class="lh-mini">' + esc(g.desc) + '</p>' +
        '<div class="lh-actions u-mt-6">' +
          g.tools.map(function (t) {
            return '<button type="button" class="st-btn ghost small" ' + callAttr('launchTool', [d, t.id]) + ' title="' + esc(t.desc) + '">' + esc(t.label) + '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    }).join('');
    return '<details class="st-card lh-card lh-plan u-mt-12" data-autopilot-toolbox="' + d + '">' +
      '<summary><b>ศูนย์รวมเครื่องมือทั้งแอป (' + totalTools + ' ฟีเจอร์ใน Learning Hub เดียว)</b> <small>กดเปิดได้เลยไม่ต้องสลับเมนูหลัก</small></summary>' +
      '<div class="u-mt-8">' + body + '</div>' +
    '</details>';
  }

  function renderHubAutopilotBannerHtml(env) {
    var d = getActiveDay(env);
    var plan = getDayPlan(d, env);
    var smallTxt = plan.nextStep ? plan.nextStep.short : 'สรุป 1 นาที & ไปวันถัดไป';
    return '<div class="st-inline u-mt-8" data-autopilot-banner="' + d + '">' +
      '<button type="button" class="st-btn lh-cta" ' + callAttr('startNext', [d]) + '><span>กดเรียนเลย · วันที่ ' + d + '/30</span><small>' + esc(smallTxt) + '</small></button>' +
      '<button type="button" class="st-btn ghost small" ' + callAttr('launchTool', [d, 'placement']) + '>วัดระดับ 5 นาที</button>' +
      '<button type="button" class="st-btn ghost small" ' + callAttr('launchTool', [d, 'readiness']) + '>ความพร้อมสอบ</button>' +
    '</div>';
  }

  W.TGAT1HubAutopilot = Object.freeze({
    version: '4.0.0',
    STORE_KEY: STORE_KEY,
    TOOL_GROUPS: TOOL_GROUPS,
    getActiveDay: getActiveDay,
    getDayPlan: getDayPlan,
    getVisualAidForDay: getVisualAidForDay,
    getUnifiedMistakeSummary: getUnifiedMistakeSummary,
    markStageDone: markStageDone,
    markTakeawaySeen: markTakeawaySeen,
    launchTool: launchTool,
    startUnifiedRepair: startUnifiedRepair,
    runStage: runStage,
    startNext: startNext,
    openDayTakeaway: openDayTakeaway,
    renderHubAutopilotBannerHtml: renderHubAutopilotBannerHtml,
    renderMiniStepperHtml: renderMiniStepperHtml,
    renderUnifiedRadarHtml: renderUnifiedRadarHtml,
    renderDayGuidedRailHtml: renderDayGuidedRailHtml,
    renderAllInOneToolboxHtml: renderAllInOneToolboxHtml
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
