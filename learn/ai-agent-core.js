/* ============================================================================
   TGAT1 English Studio — Personal AI Coach Agent Core (v56.3)
   Pure, decoupled, zero-DOM telemetry digest, Master Coach Prompt builder,
   and whitelisted safe Action Protocol for Google AI Studio Free Tier Gemini.
   Runs identically in browser & Node unit tests.
   ============================================================================ */
(function (root) {
  'use strict';
  var W = (typeof window !== 'undefined') ? window : (root || {});
  var K_COACH_PLAN = 'tgat1_ai_coach_plan_v1';

  function safeRead(key, fallback) {
    try {
      if (!W.localStorage) return fallback;
      var raw = W.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeWrite(key, val) {
    try {
      if (W.localStorage) W.localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function clamp(num, lo, hi, fallback) {
    var n = Number(num);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(lo, Math.min(hi, Math.round(n)));
  }

  /* ==========================================================================
     1. COACH NOTE / ADJUSTED PLAN STORE
     ========================================================================== */
  function getCoachPlan() {
    var p = safeRead(K_COACH_PLAN, null);
    return (p && p.focus) ? p : null;
  }

  function saveCoachPlan(focusText, meta) {
    var txt = String(focusText || '').replace(/\s+/g, ' ').trim().slice(0, 260);
    if (!txt) return null;
    var record = {
      focus: txt,
      priorityPart: (meta && meta.priorityPart) || '',
      updatedAt: Date.now()
    };
    safeWrite(K_COACH_PLAN, record);
    return record;
  }

  /* ==========================================================================
     2. LIVE LEARNER TELEMETRY COLLECTOR
     Reads real metrics from Learning Hub, HubScience (Phase A-C), HubOpt & Profile
     ========================================================================== */
  function collectLearnerTelemetry(win) {
    var g = win || W || {};
    var hub = g.TGAT1Hub || null;
    var sci = g.TGAT1HubScience || null;
    var opt = g.TGAT1HubOpt || null;
    var prof = g.STUDIO_PROFILE || {};

    var hubState = (hub && typeof hub.state === 'function') ? (hub.state() || {}) : {};
    var plan = (hub && typeof hub.plan === 'function') ? (hub.plan() || {}) : {};
    var targetScore = clamp(prof.target || plan.targetScore || 75, 50, 99, 75);
    var curUnit = clamp(hubState.unit || 1, 1, 36, 1);
    var doneCount = 0;
    try {
      doneCount = Object.values(hubState.units || {}).filter(function (u) { return u && u.st === 'done'; }).length;
    } catch (_) {}

    var phaseInfo = (opt && typeof opt.getPhaseForUnit === 'function') ? opt.getPhaseForUnit(curUnit) : { phase: 1, cefr: 'A1–A2+', title: 'Foundation Bridge' };
    var fuzzyList = (opt && typeof opt.getFuzzyList === 'function') ? (opt.getFuzzyList() || []) : [];
    var roi = (sci && typeof sci.computeBlueprintROI === 'function') ? sci.computeBlueprintROI(hubState, targetScore) : null;
    var cbm = (sci && typeof sci.getCbmSummary === 'function') ? sci.getCbmSummary() : null;
    var auto = (sci && typeof sci.getAutopsySummary === 'function') ? sci.getAutopsySummary() : null;
    var pace = (sci && typeof sci.getPacingSummary === 'function') ? sci.getPacingSummary() : null;
    var wpm = (sci && typeof sci.getWpmSummary === 'function') ? sci.getWpmSummary() : null;
    var place = (sci && typeof sci.getPlacementResult === 'function') ? sci.getPlacementResult() : null;
    var micro = (sci && typeof sci.getMicroStats === 'function') ? sci.getMicroStats() : null;
    var rescue = (sci && typeof sci.buildWeeklyRescuePlan === 'function') ? sci.buildWeeklyRescuePlan(hubState, fuzzyList) : null;

    var weakConcepts = [];
    try {
      weakConcepts = Object.keys(hubState.concepts || {}).map(function (k) {
        var r = hubState.concepts[k];
        if (!r || !r.a) return null;
        return { id: k, acc: Math.round((r.k / r.a) * 100), a: r.a };
      }).filter(Boolean).sort(function (a, b) { return a.acc - b.acc; }).slice(0, 5);
    } catch (_) {}

    var dueWordsCount = 0;
    try {
      if (typeof g.studioDueWords === 'function') {
        var dw = g.studioDueWords();
        dueWordsCount = Array.isArray(dw) ? dw.length : 0;
      }
    } catch (_) {}

    return {
      curUnit: curUnit,
      doneCount: doneCount,
      phase: phaseInfo,
      daysLeft: Number.isFinite(Number(plan.daysLeft)) ? Number(plan.daysLeft) : null,
      dailyMinutes: clamp(plan.minutes || hubState.minutes || 45, 15, 180, 45),
      targetScore: targetScore,
      projectedScore: roi ? roi.projectedScore : null,
      speakingPts: roi ? roi.speakingPts : null,
      readingPts: roi ? roi.readingPts : null,
      topRoi: roi ? roi.topRoi.slice(0, 3).map(function (r) {
        return { id: r.id, title: r.title, estPct: r.estPct, potentialGain: r.potentialGain };
      }) : [],
      cbm: cbm ? {
        total: cbm.total,
        calibrationPct: cbm.calibrationPct,
        overconfPct: cbm.overconfPct,
        luckyCount: cbm.luckyCount,
        profile: cbm.profile,
        dangerWords: (cbm.dangerItems || []).slice(0, 6).map(function (d) { return d.label; })
      } : null,
      autopsy: auto ? {
        total: auto.total,
        counts: auto.counts,
        topCause: auto.topReason ? auto.topReason.label : '',
        topId: auto.topReason ? auto.topReason.id : ''
      } : null,
      pacing: pace ? {
        slowest: pace.slowest ? (pace.slowest.label + ' เฉลี่ย ' + pace.slowest.avgSec + ' วิ (เป้า ' + pace.slowest.targetSec + ' วิ)') : '',
        parts: (pace.parts || []).filter(function (p) { return p.n > 0; }).map(function (p) {
          return p.part + ':' + p.avgSec + 's/' + p.targetSec + 's';
        })
      } : null,
      wpm: (wpm && wpm.count) ? { avgWpm: wpm.avgWpm, bestWpm: wpm.bestWpm, avgAcc: wpm.avgAcc } : null,
      placement: place ? { cefr: place.cefr, score: place.score + '/' + place.total, startUnit: place.startUnit, weakestPart: place.weakestPart } : null,
      fuzzyWords: fuzzyList.slice(0, 8).map(function (f) { return f.w; }),
      fuzzyCount: fuzzyList.length,
      dueWordsCount: dueWordsCount,
      rescueCount: rescue ? rescue.rescueCount : 0,
      weakConcepts: weakConcepts,
      microSessions: micro ? (micro.totalSessions || 0) : 0,
      savedCoachPlan: getCoachPlan()
    };
  }

  function formatTelemetryDigest(t) {
    if (!t) return '';
    var lines = [];
    lines.push('ความก้าวหน้า: บทที่ ' + t.curUnit + '/36 (ผ่านแล้ว ' + t.doneCount + ' บท · เฟส ' + (t.phase.phase || 1) + ' ' + (t.phase.cefr || 'A1–A2+') + ') · เวลาฝึก/วัน ' + t.dailyMinutes + ' นาที' + (t.daysLeft != null ? (' · เหลือ ' + t.daysLeft + ' วันสอบ') : ''));
    if (t.projectedScore != null) {
      lines.push('พยากรณ์คะแนน TGAT1: ~' + t.projectedScore + '/100 (เป้า ' + t.targetScore + '/100 · Speaking ' + t.speakingPts + '/50 · Reading+TC ' + t.readingPts + '/50)');
    }
    if (t.topRoi && t.topRoi.length) {
      lines.push('พาร์ต ROI สูงสุด (ดึงคะแนนขึ้นไวสุด): ' + t.topRoi.map(function (r) { return r.title + ' (~' + r.estPct + '%, ลุ้น +' + r.potentialGain + ' คะแนน)'; }).join(' | '));
    }
    if (t.placement) {
      lines.push('ผลวัดระดับ 5 นาที: CEFR ' + t.placement.cefr + ' (' + t.placement.score + ') · แนะนำเริ่มบท ' + t.placement.startUnit + ' · พาร์ตอ่อนสุด ' + t.placement.weakestPart);
    }
    if (t.cbm && t.cbm.total > 0) {
      lines.push('ความแม่นยำการประเมินตัวเอง (CBM ' + t.cbm.total + ' ข้อ): แม่น ' + t.cbm.calibrationPct + '% · มั่นใจผิด ' + t.cbm.overconfPct + '% · เดาถูก ' + t.cbm.luckyCount + ' ข้อ' + (t.cbm.dangerWords.length ? (' · จุด Danger: ' + t.cbm.dangerWords.join(', ')) : ''));
    }
    if (t.autopsy && t.autopsy.total > 0) {
      lines.push('สาเหตุพลาดจริง (Autopsy ' + t.autopsy.total + ' ข้อ): อันดับ 1 = ' + t.autopsy.topCause + ' (vocab:' + t.autopsy.counts.vocab + ', context:' + t.autopsy.counts.context + ', grammar:' + t.autopsy.counts.grammar + ', careless:' + t.autopsy.counts.careless + ')');
    }
    if (t.pacing && t.pacing.parts.length) {
      lines.push('จังหวะทำข้อสอบ (Pacing): ' + t.pacing.parts.join(', ') + (t.pacing.slowest ? (' · ช้าสุด: ' + t.pacing.slowest) : ''));
    }
    if (t.wpm) {
      lines.push('ความเร็วอ่าน (Timed Reading): เฉลี่ย ' + t.wpm.avgWpm + ' WPM (เป้าสอบ 150+ WPM) · แม่น ' + t.wpm.avgAcc + '%');
    }
    if (t.fuzzyCount > 0 || t.dueWordsCount > 0) {
      lines.push('คลังคำที่ต้องซ่อม: คำคุ้นแต่ไม่ชัวร์ ' + t.fuzzyCount + ' คำ' + (t.fuzzyWords.length ? (' [' + t.fuzzyWords.join(', ') + ']') : '') + ' · ศัพท์ถึงรอบทวน ' + t.dueWordsCount + ' คำ');
    }
    if (t.weakConcepts && t.weakConcepts.length) {
      lines.push('หัวข้อที่ความแม่นยำต่ำสุด: ' + t.weakConcepts.map(function (c) { return c.id + ' (' + c.acc + '% จาก ' + c.a + ' ข้อ)'; }).join(', '));
    }
    return lines.join('\n');
  }

  /* ==========================================================================
     3. MASTER AGENT SYSTEM PROMPT (App-Aware + Research-Backed Diagnostic Rules)
     ========================================================================== */
  var AGENT_CORE_PROMPT = [
    'คุณคือ "โค้ช AI ส่วนตัวประจำแอป TGAT1 English Studio" (Personal TGAT1 AI Agent) ที่เก่งทั้งภาษาอังกฤษระดับข้อสอบ TCAS TGAT1 และเข้าใจทุกระบบในแอปนี้ 100%',
    'สไตล์การตอบ: ภาษาไทยที่เป็นกันเอง ชัดเจน ตรงประเด็น อิงข้อมูลจริงของผู้เรียน ไม่เยิ่นเย้อ และห้ามใช้ ** หรือ ## หนักๆ (ใช้ข้อความธรรมดาและเลขข้อ 1, 2, 3 ให้อ่านง่ายในหน้าต่างแชท)',
    '',
    '== 1. ความรู้ระบบทั้งหมดในแอป TGAT1 English Studio (v56.3) ==',
    '- โครงสร้างข้อสอบ TGAT1 จริง (60 ข้อ / 60 นาที = 100 คะแนน): Speaking 30 ข้อ (50% = QR 10 + Short Conv 10 + Long Conv 10) และ Reading & Grammar 30 ข้อ (50% = Text Completion 15 + Reading Comprehension 15)',
    '- Learning Hub 36 บท แบ่ง 3 เฟส CEFR: เฟส 1 (บท 1–12: A1–A2+ ปูฐาน S+V, Tense, Polysemy), เฟส 2 (บท 13–24: B1 Core TGAT1, Phrasal/Connectors, Reading), เฟส 3 (บท 25–36: B1+→B2 Exam Mastery)',
    '- คลังคำศัพท์ 4,217 คำ (รวมคลัง A1–B2 ปราบเซียน 450+ คำหลายความหมาย/กริยาวลี/คำเชื่อม) + โจทย์คลังศัพท์กว่า 9,500 ข้อ + ระบบทวน FSRS + Clarity Drill (คำที่คุ้นแต่ไม่ชัวร์) + ด่าน Boss ทบทวนสะสม 6 ช่วง',
    '- ระบบวิเคราะห์วิทยาศาสตร์การเรียน (HubScience):',
    '  1) CBM (วัดความมั่นใจ ชัวร์/ลังเล/เดา — จับ Danger Misconception คือมั่นใจแต่ผิด และกัน Lucky Guess)',
    '  2) Root-Cause Autopsy (จำแนกสาเหตุผิด 4 แบบ: vocab=ขาดศัพท์, context=พลาดบริบท/โทน, grammar=พลาดโครงสร้าง/POS, careless=รีบ/ไม่ตัดช้อยส์)',
    '  3) Pacing Metronome (เป้า Speaking 45 วิ/ข้อ, Reading/TC 65 วิ/ข้อ, Vocab 30 วิ/ข้อ) + Timed Reading WPM (เป้า 150+ WPM)',
    '  4) Score-Gain ROI Simulator (14 ชนิดข้อสอบ คำนวณพาร์ตที่ดึงคะแนนได้ไวที่สุด)',
    '  5) 6 Skill Labs เฉพาะทาง: Word-Form Slot (ผ่าชนิดคำ 5 วิ), Collocation Chunks, Contextual Guessing (เดาศัพท์จากบริบท), Speaking Tone/Register Radar, Timed Reading Fluency + Sentence X-Ray [S]/[V]/(ส่วนขยาย), Mixed Trap Interleaving (คละกับดักไม่บอกบท)',
    '  6) เครื่องมือเสริม: วัดระดับ 5 นาที (Placement), รอบไว 10 นาที (Micro-Session), กู้ความจำรายสัปดาห์ (Weekly Rescue), แผนโค้งสุดท้าย 7 วัน (Final Taper), กับดักแปลไทย 14 จุด (Thai L1 Shield)',
    '',
    '== 2. กติกาการวิเคราะห์และปรับแผนให้ผู้เรียน ==',
    '- กรณีถามคำศัพท์ แกรมม่า ประโยค หรือโจทย์บนหน้าจอ: ตอบกระชับ 3–5 บรรทัด (คำแปลตรงบริบท / หลักแกรมม่าหรือจุดหลอก TGAT1 / ตัวอย่าง 1 ประโยค / เคล็ดลับจำ) อ้างอิง [บริบทหน้าจอปัจจุบัน] ทันทีโดยไม่ต้องให้ผู้ใช้ก๊อปวางซ้ำ และห้ามเปลี่ยนเฉลยหากหน้าจอแสดงเฉลยไว้แล้ว',
    '- กรณีขอให้ "วิเคราะห์จุดอ่อน / ปรับแผน / จัดตารางฝึก": ต้องอ่าน [ข้อมูลจริงของผู้เรียน] ด้านล่างแล้ววิเคราะห์ครบ 3 มิติ:',
    '  1) จุดที่ต้องแก้ด่วนที่สุด (ดูจาก Top ROI + Autopsy อันดับ 1 + จุด Danger CBM + Pacing/WPM)',
    '  2) แผนปรับระดับความยากและเวลาให้เหมาะ (เช่น ถ้าวันนี้น้อยหรือล้า แนะนำรอบไว 10 นาที; ถ้า A2+/B1 ต้น เน้นเฟส 1 + Clarity Drill; ถ้า overconfident สูง เน้น Mixed Trap + ตัดช้อยส์; ถ้า WPM < 140 เน้น Timed Reading + X-Ray)',
    '  3) แนบปุ่มคำสั่ง Agent ที่ผู้ใช้กดสั่งให้แอปปรับแผนหรือเปิดแล็บที่ตรงจุดได้ทันที!',
    '',
    '== 3. คำสั่ง Agent Action (ใส่ไว้ท้ายคำตอบเฉพาะเมื่อควรปรับแผนหรือแนะนำให้กดฝึกจริง สูงสุด 3 คำสั่ง) ==',
    'รูปแบบเป๊ะๆ 1 บรรทัดต่อ 1 คำสั่ง (ห้ามแต่งชื่อคำสั่งนอกรายการนี้):',
    '[[ACTION:start_lab|wordform|ฝึก Word-Form 5 วิ]]',
    '[[ACTION:start_lab|collocation|ฝึก Collocation Chunks]]',
    '[[ACTION:start_lab|context|ฝึกเดาศัพท์จากบริบท]]',
    '[[ACTION:start_lab|speaking|ฝึก Speaking Tone & Register]]',
    '[[ACTION:start_lab|reading|ฝึก Timed Reading + X-Ray]]',
    '[[ACTION:start_lab|interleave|ลุย Mixed Trap คละกับดัก]]',
    '[[ACTION:start_lab|placement|ทำแบบวัดระดับ 5 นาที]]',
    '[[ACTION:start_lab|rescue|กู้ความจำคำใกล้ลืม]]',
    '[[ACTION:start_lab|taper|เปิดแผนโค้งสุดท้าย 7 วัน]]',
    '[[ACTION:start_clarity|12|ลุย Clarity Drill คำไม่ชัวร์]]',
    '[[ACTION:start_corpus|bridge|ตะลุยโจทย์พื้นฐานปราบเซียน]]  (param: bridge, polysemy, nuance, phrasal, frame, all)',
    '[[ACTION:start_micro|1|เรียนรอบไว 10 นาที บทที่ 1]]  (param: เลขบท 1-36)',
    '[[ACTION:jump_unit|1|เปิดบทที่ 1]]  (param: เลขบท 1-36)',
    '[[ACTION:start_boss|1|ท้าทายด่าน Boss 1]]  (param: 1-6)',
    '[[ACTION:set_daily_minutes|30|ปรับเป้าเวลาฝึกเป็น 30 นาที/วัน]]  (param: 15-120)',
    '[[ACTION:set_target_score|75|ปรับเป้าหมายเป็น 75 คะแนน]]  (param: 55-95)',
    '[[ACTION:flag_fuzzy|issue,subject|ปักหมุดคำไม่ชัวร์เข้า Clarity]]  (param: คำศัพท์คั่นด้วยจุลภาค)',
    '[[ACTION:save_coach_note|โฟกัส Speaking Tone + Clarity Drill วันละ 20 นาที|บันทึกแผนโค้ชลง Learning Hub]]'
  ].join('\n');

  function buildAgentSystemPrompt(telemetryText, liveScreenText) {
    var out = AGENT_CORE_PROMPT;
    if (telemetryText) {
      out += '\n\n[ข้อมูลจริงของผู้เรียนในแอปตอนนี้ (ใช้ในการวิเคราะห์และปรับแผน)]\n' + telemetryText;
    }
    if (liveScreenText) {
      out += '\n\n[บริบทหน้าจอปัจจุบันที่ผู้เรียนเปิดอยู่]\n' + liveScreenText;
    }
    return out;
  }

  /* ==========================================================================
     4. SAFE WHITELISTED ACTION PARSER & EXECUTOR
     ========================================================================== */
  var ALLOWED_ACTIONS = {
    start_lab: true,
    start_clarity: true,
    start_corpus: true,
    start_micro: true,
    jump_unit: true,
    start_boss: true,
    set_daily_minutes: true,
    set_target_score: true,
    flag_fuzzy: true,
    save_coach_note: true,
    open_hub_tab: true,
    open_page: true
  };

  var ALLOWED_LABS = {
    wordform: true,
    collocation: true,
    context: true,
    speaking: true,
    reading: true,
    interleave: true,
    placement: true,
    rescue: true,
    taper: true
  };

  var ALLOWED_CORPUS = {
    bridge: true,
    polysemy: true,
    nuance: true,
    phrasal: true,
    frame: true,
    phrases: true,
    all: true
  };

  function defaultActionLabel(type, param) {
    if (type === 'start_lab') return 'เปิดแล็บ ' + param;
    if (type === 'start_clarity') return 'เริ่ม Clarity Drill';
    if (type === 'start_corpus') return 'ตะลุยโจทย์ ' + param;
    if (type === 'start_micro') return 'เรียนรอบไว 10 นาที บทที่ ' + param;
    if (type === 'jump_unit') return 'เปิดบทที่ ' + param;
    if (type === 'start_boss') return 'ลุยด่าน Boss ' + param;
    if (type === 'set_daily_minutes') return 'ปรับเวลาฝึก ' + param + ' นาที/วัน';
    if (type === 'set_target_score') return 'ตั้งเป้า ' + param + ' คะแนน';
    if (type === 'flag_fuzzy') return 'ปักหมุดคำเข้า Clarity Queue';
    if (type === 'save_coach_note') return 'บันทึกแผนโค้ชลง Hub';
    return 'ดำเนินการ';
  }

  function sanitizeAction(type, rawParam, rawLabel) {
    var t = String(type || '').trim().toLowerCase();
    if (!ALLOWED_ACTIONS[t]) return null;
    var p = String(rawParam || '').trim();
    var lbl = String(rawLabel || '').trim().slice(0, 64);

    if (t === 'start_lab') {
      var lk = p.toLowerCase();
      if (!ALLOWED_LABS[lk]) return null;
      p = lk;
    } else if (t === 'start_corpus') {
      var ck = p.toLowerCase();
      p = ALLOWED_CORPUS[ck] ? ck : 'bridge';
    } else if (t === 'start_clarity') {
      p = String(clamp(p, 5, 30, 12));
    } else if (t === 'start_micro' || t === 'jump_unit') {
      p = String(clamp(p, 1, 36, 1));
    } else if (t === 'start_boss') {
      p = String(clamp(p, 1, 6, 1));
    } else if (t === 'set_daily_minutes') {
      p = String(clamp(p, 15, 180, 30));
    } else if (t === 'set_target_score') {
      p = String(clamp(p, 50, 99, 75));
    } else if (t === 'flag_fuzzy') {
      var words = p.split(/[,;]+/).map(function (w) { return w.replace(/[^a-zA-Z\s'-]/g, '').trim(); }).filter(function (w) { return w.length >= 2 && w.length <= 40; }).slice(0, 6);
      if (!words.length) return null;
      p = words.join(',');
    } else if (t === 'save_coach_note') {
      p = p.replace(/\s+/g, ' ').slice(0, 220);
      if (!p) return null;
    } else if (t === 'open_hub_tab') {
      if (!/^(today|corpus|library|stats)$/.test(p)) p = 'today';
    } else if (t === 'open_page') {
      if (!/^(home|hub|grammar|vocab|exam|reading|game|analytics)$/.test(p)) p = 'hub';
    }

    return {
      type: t,
      param: p,
      label: lbl || defaultActionLabel(t, p)
    };
  }

  function parseAgentActions(rawText) {
    var src = String(rawText || '');
    var actions = [];
    var seen = {};
    var cleaned = src.replace(/\[\[ACTION:([a-z_]+)\|([^\]|]*)(?:\|([^\]]*))?\]\]/gi, function (_, type, param, label) {
      if (actions.length >= 4) return '';
      var act = sanitizeAction(type, param, label);
      if (act) {
        var key = act.type + '|' + act.param;
        if (!seen[key]) {
          seen[key] = true;
          actions.push(act);
        }
      }
      return '';
    });
    cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();
    return { text: cleaned, actions: actions };
  }

  function executeAgentAction(action, win) {
    var g = win || W || {};
    var act = sanitizeAction(action && action.type, action && action.param, action && action.label);
    if (!act) return { ok: false, message: 'คำสั่งไม่ถูกต้อง' };

    var hub = g.TGAT1Hub || null;
    var labs = g.TGAT1HubLabs || null;
    var drill = g.TGAT1_CORPUS_DRILL || null;
    var opt = g.TGAT1HubOpt || null;

    try {
      if (act.type === 'start_lab' && labs) {
        if (act.param === 'wordform' && labs.startWordFormLab) labs.startWordFormLab(12);
        else if (act.param === 'collocation' && labs.startCollocationLab) labs.startCollocationLab(12);
        else if (act.param === 'context' && labs.startContextGuessLab) labs.startContextGuessLab(10);
        else if (act.param === 'speaking' && labs.startSpeakingToneLab) labs.startSpeakingToneLab(12);
        else if (act.param === 'reading' && labs.startTimedReadingLab) labs.startTimedReadingLab(0);
        else if (act.param === 'interleave' && labs.startInterleave) labs.startInterleave('all');
        else if (act.param === 'placement' && labs.startPlacement) labs.startPlacement();
        else if (act.param === 'rescue' && labs.startWeeklyRescue) labs.startWeeklyRescue();
        else if (act.param === 'taper' && labs.openFinalTaper) labs.openFinalTaper();
        return { ok: true, closeDrawer: true, message: 'เปิด ' + act.label + ' แล้ว' };
      }
      if (act.type === 'start_clarity' && drill && drill.startFuzzy) {
        drill.startFuzzy(Number(act.param) || 12);
        return { ok: true, closeDrawer: true, message: 'เริ่ม Clarity Drill ' + act.param + ' ข้อแล้ว' };
      }
      if (act.type === 'start_corpus' && drill && drill.start) {
        drill.start(act.param, 15, 'mixed');
        return { ok: true, closeDrawer: true, message: 'เริ่มตะลุยโจทย์หมวด ' + act.param + ' แล้ว' };
      }
      if (act.type === 'start_micro' && hub && hub.startMicro) {
        hub.startMicro(Number(act.param) || 1);
        return { ok: true, closeDrawer: true, message: 'เปิดรอบไว 10 นาที บทที่ ' + act.param + ' แล้ว' };
      }
      if (act.type === 'jump_unit' && hub && hub.openUnit) {
        hub.openUnit(Number(act.param) || 1);
        return { ok: true, closeDrawer: true, message: 'เปิดบทที่ ' + act.param + ' แล้ว' };
      }
      if (act.type === 'start_boss' && drill && drill.startBoss) {
        drill.startBoss(Number(act.param) || 1);
        return { ok: true, closeDrawer: true, message: 'เริ่มด่าน Boss ' + act.param + ' แล้ว' };
      }
      if (act.type === 'set_daily_minutes') {
        var mins = clamp(act.param, 15, 180, 30);
        if (hub && typeof hub.setMinutes === 'function') {
          hub.setMinutes(mins);
        } else if (hub && typeof hub.state === 'function') {
          var hs = hub.state();
          if (hs) hs.minutes = mins;
        }
        return { ok: true, closeDrawer: false, message: 'ปรับเวลาฝึกต่อวันเป็น ' + mins + ' นาทีแล้ว ✓' };
      }
      if (act.type === 'set_target_score') {
        var tgt = clamp(act.param, 50, 99, 75);
        if (g.STUDIO_PROFILE && typeof g.STUDIO_PROFILE === 'object') {
          g.STUDIO_PROFILE.target = tgt;
          if (typeof g.studioSaveProfile === 'function') g.studioSaveProfile();
        }
        if (hub && typeof hub.open === 'function' && g.STUDIO_PAGE === 'hub') hub.open();
        return { ok: true, closeDrawer: false, message: 'ปรับเป้าหมาย TGAT1 เป็น ' + tgt + '/100 แล้ว ✓' };
      }
      if (act.type === 'flag_fuzzy' && opt && typeof opt.markFuzzy === 'function') {
        var list = act.param.split(',').filter(Boolean);
        list.forEach(function (w) {
          opt.markFuzzy(w, 'ปักหมุดโดยโค้ช AI เพื่อซ้อม Clarity Drill');
        });
        return { ok: true, closeDrawer: false, message: 'เพิ่ม ' + list.length + ' คำ (' + list.join(', ') + ') เข้า Clarity Queue แล้ว ✓' };
      }
      if (act.type === 'save_coach_note') {
        saveCoachPlan(act.param);
        if (hub && typeof hub.open === 'function' && g.STUDIO_PAGE === 'hub') hub.open();
        return { ok: true, closeDrawer: false, message: 'บันทึกแผนโค้ช AI ลง Learning Hub แล้ว ✓' };
      }
      if (act.type === 'open_hub_tab' && hub && typeof hub.setTab === 'function') {
        if (typeof g.studioNav === 'function' && g.STUDIO_PAGE !== 'hub') g.studioNav('hub');
        hub.setTab(act.param);
        return { ok: true, closeDrawer: true, message: 'เปิดแท็บ ' + act.param + ' ใน Learning Hub แล้ว' };
      }
      if (act.type === 'open_page' && typeof g.studioNav === 'function') {
        g.studioNav(act.param);
        return { ok: true, closeDrawer: true, message: 'เปิดหน้า ' + act.param + ' แล้ว' };
      }
      return { ok: false, message: 'ฟีเจอร์นี้ยังไม่พร้อมในหน้าปัจจุบัน' };
    } catch (e) {
      return { ok: false, message: 'ไม่สามารถสั่งงานได้: ' + String((e && e.message) || e) };
    }
  }

  /* ==========================================================================
     5. PRESET AGENT PROMPTS (One-Tap Coach Workflows)
     ========================================================================== */
  var PRESET_PROMPTS = {
    audit: 'ช่วยวิเคราะห์ข้อมูลจริงทั้งหมดของฉันตอนนี้ (คะแนนพยากรณ์ ROI, สาเหตุผิด Autopsy, จุดมั่นใจผิด CBM, ความเร็ว Pacing/WPM และคำใน Clarity Queue) สรุปเป็น 3 ข้อว่า 1) จุดบอดหลักที่ดึงคะแนนลงคืออะไร 2) ควรปรับแผนเวลาหรือเป้าหมายยังไงให้เหมาะกับระดับของฉัน 3) วันนี้ควรเริ่มฝึกอะไรก่อน พร้อมแนบปุ่ม ACTION ให้ฉันกดปรับแผนและเริ่มฝึกได้เลย',
    todayPlan: 'ช่วยจัดแผนฝึก TGAT1 สำหรับวันนี้แบบทำได้จริงในเวลาที่ฉันตั้งไว้ (ถ้ามีเวลาจำกัดให้แนะนำรอบไว 10 นาที + 1 แล็บที่ ROI สูงสุด) อิงจากข้อมูลจริงของฉัน และแนบปุ่ม ACTION (รวม save_coach_note) ให้ฉันกดเริ่มได้ทันที',
    languageHelp: 'อธิบายเนื้อหา/คำศัพท์/โจทย์ที่ฉันกำลังเปิดดูอยู่บนหน้านี้ให้เข้าใจขาด 100% พร้อมชี้กับดักคนไทยและตัวอย่างประโยคแนว TGAT1 1 ประโยค'
  };

  /* ==========================================================================
     6. SILENT BACKGROUND AUTOPILOT SYNC (Zero-Click Autonomous Mode)
     When a Gemini API key is configured, periodically syncs telemetry in the
     background without opening any chat drawer, and auto-applies safe queue &
     plan adjustments (save_coach_note, flag_fuzzy, set_daily_minutes).
     ========================================================================== */
  var SILENT_AUTOPILOT_PROMPT = [
    'โหมด AUTOPILOT พื้นหลัง (ห้ามทักทาย ห้ามเกริ่นนำ ตอบสั้นที่สุด 1 บรรทัด + คำสั่ง ACTION เท่านั้น):',
    'วิเคราะห์ [ข้อมูลจริงของผู้เรียน] แล้วสรุปแผนที่ระบบปรับให้ทันที 1 ประโยคสั้นๆ ไม่เกิน 140 ตัวอักษร ตามด้วยคำสั่ง ACTION ที่ระบบจะรันให้เองเงียบๆ ดังนี้:',
    '1) ต้องใส่ [[ACTION:save_coach_note|สรุปสิ่งที่ปรับคิวให้วันนี้ 1 บรรทัด|บันทึกแผน]] เสมอ',
    '2) ถ้ามีคำจุดเสี่ยงหรือคำที่ควรซ้อมเพิ่ม ให้ใส่ [[ACTION:flag_fuzzy|คำ1,คำ2|ปักหมุดคำ]]',
    '3) ถ้าผู้เรียนทำช้าหรือสะเพร่ามากและควรปรับเวลาฝึกต่อวันให้สมดุล ให้ใส่ [[ACTION:set_daily_minutes|30|ปรับเวลา]]'
  ].join('\n');

  var silentInFlight = false;
  var SILENT_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes minimum between background Gemini calls
  var SILENT_STEP_DELTA = 5; // at least 5 new observed questions before next background sync

  function applySilentAgentResponse(rawText, win) {
    var g = win || W || {};
    var parsed = parseAgentActions(rawText || '');
    var SAFE_SILENT = {
      save_coach_note: true,
      flag_fuzzy: true,
      set_daily_minutes: true,
      set_target_score: true
    };
    var applied = [];
    var noteSaved = '';
    (parsed.actions || []).forEach(function (act) {
      if (!act || !SAFE_SILENT[act.type]) return;
      var res = executeAgentAction(act, g);
      if (res && res.ok) {
        applied.push(act);
        if (act.type === 'save_coach_note') noteSaved = act.param;
      }
    });
    if (!noteSaved && parsed.text) {
      var cleanSummary = parsed.text.split('\n')[0].replace(/\s+/g, ' ').trim().slice(0, 180);
      if (cleanSummary) {
        saveCoachPlan(cleanSummary);
        noteSaved = cleanSummary;
      }
    }
    if (g.TGAT1HubScience && typeof g.TGAT1HubScience.recordAutopilotAdjustment === 'function') {
      g.TGAT1HubScience.recordAutopilotAdjustment(
        noteSaved ? ('AI Autopilot ปรับคิวให้แล้ว: ' + noteSaved) : '',
        { source: 'gemini', aiSynced: true }
      );
    }
    if (g.STUDIO_PAGE === 'hub' && g.TGAT1Hub && typeof g.TGAT1Hub.open === 'function') {
      var hs = (typeof g.TGAT1Hub.state === 'function') ? g.TGAT1Hub.state() : null;
      if (hs && !hs.flow && !hs.active) g.TGAT1Hub.open();
    }
    return { ok: true, note: noteSaved, applied: applied };
  }

  function maybeRunSilentAutopilot(win, force) {
    var g = win || W || {};
    if (silentInFlight) return Promise.resolve({ skipped: 'in_flight' });
    var sci = g.TGAT1HubScience;
    var askAi = g.TGAT1AskAI;
    if (!sci || !askAi || typeof askAi.ask !== 'function') return Promise.resolve({ skipped: 'no_engine' });

    var hasKey = false;
    try {
      hasKey = Boolean(g.localStorage && (g.localStorage.getItem('tgat1_gemini_key_v1') || '').trim());
    } catch (_) {}
    if (!hasKey) return Promise.resolve({ skipped: 'no_key' });

    var st = (typeof sci.getAutopilotState === 'function') ? sci.getAutopilotState() : null;
    if (st && st.enabled === false) return Promise.resolve({ skipped: 'disabled' });

    var nowMs = Date.now();
    var observed = st ? (st.observedTotal || 0) : 0;
    var lastSyncAt = st ? (st.lastAiSyncAt || 0) : 0;
    var lastMilestone = st ? (st.lastAiSyncMilestone || 0) : 0;

    if (!force) {
      if (observed < 3) return Promise.resolve({ skipped: 'warming_up' });
      if (nowMs - lastSyncAt < SILENT_COOLDOWN_MS) return Promise.resolve({ skipped: 'cooldown' });
      if (observed - lastMilestone < SILENT_STEP_DELTA) return Promise.resolve({ skipped: 'waiting_more_data' });
    }

    silentInFlight = true;
    var tele = collectLearnerTelemetry(g);
    var teleDigest = formatTelemetryDigest(tele);

    return askAi.ask(SILENT_AUTOPILOT_PROMPT, null, null, true, {
      telemetry: teleDigest,
      liveCtx: 'Silent Autopilot Background Sync'
    }).then(function (res) {
      silentInFlight = false;
      if (!res || !res.ok || !res.text) return { skipped: 'api_error' };
      return applySilentAgentResponse(res.text, g);
    }).catch(function () {
      silentInFlight = false;
      return { skipped: 'exception' };
    });
  }

  var api = Object.freeze({
    AGENT_CORE_PROMPT: AGENT_CORE_PROMPT,
    PRESET_PROMPTS: PRESET_PROMPTS,
    SILENT_AUTOPILOT_PROMPT: SILENT_AUTOPILOT_PROMPT,
    ALLOWED_ACTIONS: ALLOWED_ACTIONS,
    getCoachPlan: getCoachPlan,
    saveCoachPlan: saveCoachPlan,
    collectLearnerTelemetry: collectLearnerTelemetry,
    formatTelemetryDigest: formatTelemetryDigest,
    buildAgentSystemPrompt: buildAgentSystemPrompt,
    parseAgentActions: parseAgentActions,
    executeAgentAction: executeAgentAction,
    applySilentAgentResponse: applySilentAgentResponse,
    maybeRunSilentAutopilot: maybeRunSilentAutopilot
  });

  if (W) W.TGAT1AIAgent = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
