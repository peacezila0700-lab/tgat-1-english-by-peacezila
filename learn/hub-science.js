/* ============================================================================
   TGAT1 English Studio — Research-Backed Learning Hub Science Engine (v56.2)
   Implements all 20 evidence-based SLA, Cognitive Science, Thai EFL & TGAT1
   Blueprint engines as pure, decoupled, deterministic functions + local stores.
   Zero DOM dependencies (runs identically in browser & Node unit tests).
   ============================================================================ */
(function (root) {
  'use strict';
  var W = (typeof window !== 'undefined') ? window : (root || {});

  var K_CBM = 'tgat1_hub_cbm_v1';
  var K_AUTOPSY = 'tgat1_hub_autopsy_v1';
  var K_PACING = 'tgat1_hub_pacing_v1';
  var K_WPM = 'tgat1_hub_wpm_v1';
  var K_PLACEMENT = 'tgat1_hub_placement_v1';
  var K_MICRO = 'tgat1_hub_micro_v1';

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

  function normKey(s) {
    return String(s || '').trim().toLowerCase();
  }

  /* ==========================================================================
     1. CERTAINTY-BASED MARKING (CBM) — Feature #1
     Measures metacognitive calibration: eliminates "Illusion of Competence"
     ========================================================================== */
  function freshCbm() {
    return {
      sureOk: 0,
      sureWrong: 0,
      unsureOk: 0,
      unsureWrong: 0,
      guessOk: 0,
      guessWrong: 0,
      dangerItems: [] // recent high-confidence errors
    };
  }

  function classifyCbm(ok, conf) {
    var c = (conf === 'sure' || conf === 'unsure' || conf === 'guess') ? conf : 'unsure';
    if (ok && c === 'sure') {
      return {
        code: 'calibrated_mastery',
        label: 'ชัวร์และถูก · แม่นจริง',
        points: 3,
        advanceSrs: true,
        recheckDays: 0,
        urgency: 0
      };
    }
    if (ok && c === 'unsure') {
      return {
        code: 'fragile_ok',
        label: 'ถูกแต่ยังลังเล · ควรย้ำความไว',
        points: 2,
        advanceSrs: true,
        recheckDays: 3,
        urgency: 1
      };
    }
    if (ok && c === 'guess') {
      return {
        code: 'lucky_guess',
        label: 'เดาแล้วถูก · ห้ามเลื่อนขั้น (วนซ้ำใน 2 วัน)',
        points: 1,
        advanceSrs: false,
        recheckDays: 2,
        urgency: 2
      };
    }
    if (!ok && c === 'sure') {
      return {
        code: 'danger_misconception',
        label: 'มั่นใจแต่ผิด! (จุดอันตราย · ดึงซ่อมด่วน ×3)',
        points: -2,
        advanceSrs: false,
        recheckDays: 1,
        urgency: 3
      };
    }
    if (!ok && c === 'unsure') {
      return {
        code: 'calibrated_miss',
        label: 'ลังเลและพลาด · รู้ขอบเขตตัวเองดี',
        points: 0,
        advanceSrs: false,
        recheckDays: 1,
        urgency: 1
      };
    }
    return {
      code: 'honest_guess_miss',
      label: 'เดาและผิด · ต้องปูพื้นฐานคำ/กฎนี้',
      points: 0,
      advanceSrs: false,
      recheckDays: 1,
      urgency: 2
    };
  }

  function recordCbm(payload) {
    var p = payload || {};
    var ok = !!p.ok;
    var conf = (p.conf === 'sure' || p.conf === 'unsure' || p.conf === 'guess') ? p.conf : 'unsure';
    var res = classifyCbm(ok, conf);
    var st = Object.assign(freshCbm(), safeRead(K_CBM, {}));
    var key = conf + (ok ? 'Ok' : 'Wrong');
    st[key] = (st[key] || 0) + 1;
    if (res.code === 'danger_misconception' && p.label) {
      var list = Array.isArray(st.dangerItems) ? st.dangerItems.slice() : [];
      list.unshift({
        label: String(p.label).slice(0, 80),
        cat: String(p.cat || 'vocab'),
        why: String(p.why || '').slice(0, 140),
        at: Date.now()
      });
      // deduplicate by label
      var seen = {};
      st.dangerItems = list.filter(function (x) {
        var k = normKey(x.label);
        if (!k || seen[k]) return false;
        seen[k] = true;
        return true;
      }).slice(0, 24);
    }
    safeWrite(K_CBM, st);
    return Object.assign({}, res, { summary: getCbmSummary(st) });
  }

  function getCbmSummary(override) {
    var st = Object.assign(freshCbm(), override || safeRead(K_CBM, {}));
    var total = st.sureOk + st.sureWrong + st.unsureOk + st.unsureWrong + st.guessOk + st.guessWrong;
    var sureTotal = st.sureOk + st.sureWrong;
    var overconfPct = sureTotal ? Math.round((st.sureWrong / sureTotal) * 100) : 0;
    var luckyCount = st.guessOk;
    // Calibration score: rewards sureOk & honest uncertainty, penalizes sureWrong & lucky guess
    var calPct = total
      ? Math.max(0, Math.min(100, Math.round(((st.sureOk * 1.0 + st.unsureOk * 0.8 + st.unsureWrong * 0.6 + st.guessWrong * 0.5 - st.sureWrong * 0.6) / total) * 100)))
      : 0;
    var profile = 'ยังไม่มีข้อมูลพอ';
    if (total >= 5) {
      if (overconfPct >= 30) profile = 'มั่นใจเกินจริง (Overconfident) — ระวังกับดักแปลไทย';
      else if (luckyCount >= Math.ceil(total * 0.25)) profile = 'เดาถูกบ่อย — ต้องอุดความแม่นก่อนสอบจริง';
      else if (calPct >= 75) profile = 'ประเมินตัวเองแม่น (Well-Calibrated)';
      else profile = 'กำลังปรับสมดุลความมั่นใจ';
    }
    return {
      total: total,
      sureOk: st.sureOk,
      sureWrong: st.sureWrong,
      unsureOk: st.unsureOk,
      unsureWrong: st.unsureWrong,
      guessOk: st.guessOk,
      guessWrong: st.guessWrong,
      overconfPct: overconfPct,
      luckyCount: luckyCount,
      calibrationPct: calPct,
      profile: profile,
      dangerItems: Array.isArray(st.dangerItems) ? st.dangerItems : []
    };
  }

  /* ==========================================================================
     2. POST-ERROR ROOT-CAUSE AUTOPSY — Feature #2
     ========================================================================== */
  var AUTOPSY_REASONS = {
    vocab: { id: 'vocab', label: 'ไม่รู้คำศัพท์/สำนวน', short: 'ขาดศัพท์', actionFn: 'TGAT1_CORPUS_DRILL.start', actionArgs: ['bridge', 12, 'mixed'], btn: 'ซ่อมคลังศัพท์ (12 ข้อ)' },
    context: { id: 'context', label: 'รู้คำแต่แปลบริบท/โทนพลาด', short: 'พลาดบริบท', actionFn: 'TGAT1HubLabs.startContextGuessLab', actionArgs: [10], btn: 'ฝึกเดาบริบท & โทน' },
    grammar: { id: 'grammar', label: 'งงโครงสร้าง/ชนิดคำ (POS)', short: 'พลาดโครงสร้าง', actionFn: 'TGAT1HubLabs.startWordFormLab', actionArgs: [12], btn: 'ฝึกโครงสร้าง & รูปคำ' },
    careless: { id: 'careless', label: 'อ่านรีบ/สะเพร่าไม่ได้ตัดช้อยส์', short: 'รีบ/สะเพร่า', actionFn: 'TGAT1HubLabs.startInterleave', actionArgs: ['all'], btn: 'ฝึกตัดช้อยส์คละกับดัก' }
  };

  function recordAutopsy(reasonId, meta) {
    var id = AUTOPSY_REASONS[reasonId] ? reasonId : 'vocab';
    var st = safeRead(K_AUTOPSY, { counts: { vocab: 0, context: 0, grammar: 0, careless: 0 }, recent: [] });
    st.counts = Object.assign({ vocab: 0, context: 0, grammar: 0, careless: 0 }, st.counts || {});
    st.counts[id] = (st.counts[id] || 0) + 1;
    st.recent = (Array.isArray(st.recent) ? st.recent : []).slice(0, 29);
    st.recent.unshift({
      reason: id,
      cat: (meta && meta.cat) || '',
      word: (meta && meta.word) || '',
      at: Date.now()
    });
    safeWrite(K_AUTOPSY, st);
    return getAutopsySummary(st);
  }

  function getAutopsySummary(override) {
    var st = override || safeRead(K_AUTOPSY, { counts: { vocab: 0, context: 0, grammar: 0, careless: 0 }, recent: [] });
    var c = Object.assign({ vocab: 0, context: 0, grammar: 0, careless: 0 }, st.counts || {});
    var total = c.vocab + c.context + c.grammar + c.careless;
    var topId = null;
    var topCount = 0;
    Object.keys(c).forEach(function (k) {
      if (c[k] > topCount) { topCount = c[k]; topId = k; }
    });
    return {
      total: total,
      counts: c,
      topReason: topId ? AUTOPSY_REASONS[topId] : null,
      topCount: topCount,
      topPct: total ? Math.round((topCount / total) * 100) : 0,
      reasons: AUTOPSY_REASONS
    };
  }

  /* ==========================================================================
     3. 1-MINUTE EXAM PACING METRONOME — Feature #14
     Speaking target: 45s | Reading/TC target: 65s | Vocab/Drill target: 30s
     ========================================================================== */
  var PACING_TARGETS = {
    speaking: { target: 45, warn: 65, label: 'Speaking (เป้า 45 วิ/ข้อ)' },
    reading: { target: 65, warn: 85, label: 'Reading & TC (เป้า 65 วิ/ข้อ)' },
    vocab: { target: 30, warn: 50, label: 'ศัพท์ & โครงสร้าง (เป้า 30 วิ/ข้อ)' }
  };

  function resolvePacingPart(cat) {
    var s = String(cat || '').toLowerCase();
    if (/^(qr|sc|lc)|speak|conv|idiom/.test(s)) return 'speaking';
    if (/^(rc|tc)|read|cloze|passage/.test(s)) return 'reading';
    return 'vocab';
  }

  function evaluatePace(part, sec) {
    var p = PACING_TARGETS[part] ? part : resolvePacingPart(part);
    var cfg = PACING_TARGETS[p];
    var s = Math.max(1, Math.round(Number(sec) || 1));
    var zone = s <= cfg.target ? 'ok' : (s <= cfg.warn ? 'warn' : 'slow');
    var label = zone === 'ok' ? 'ทันจังหวะสอบ' : (zone === 'warn' ? 'เริ่มตึงมือ' : 'เกินเวลาเป้า!');
    return { part: p, sec: s, target: cfg.target, warn: cfg.warn, zone: zone, label: label };
  }

  function recordPace(catOrPart, sec) {
    var part = PACING_TARGETS[catOrPart] ? catOrPart : resolvePacingPart(catOrPart);
    var clamped = Math.max(1, Math.min(300, Math.round(Number(sec) || 1)));
    var st = safeRead(K_PACING, { speaking: { n: 0, sum: 0, slow: 0 }, reading: { n: 0, sum: 0, slow: 0 }, vocab: { n: 0, sum: 0, slow: 0 } });
    if (!st[part]) st[part] = { n: 0, sum: 0, slow: 0 };
    st[part].n += 1;
    st[part].sum += clamped;
    if (clamped > PACING_TARGETS[part].warn) st[part].slow += 1;
    safeWrite(K_PACING, st);
    return evaluatePace(part, clamped);
  }

  function getPacingSummary(override) {
    var st = override || safeRead(K_PACING, {});
    var parts = ['speaking', 'reading', 'vocab'].map(function (k) {
      var r = st[k] || { n: 0, sum: 0, slow: 0 };
      var avg = r.n ? Math.round(r.sum / r.n) : 0;
      var cfg = PACING_TARGETS[k];
      var status = !r.n ? 'none' : (avg <= cfg.target ? 'ok' : (avg <= cfg.warn ? 'warn' : 'slow'));
      return {
        part: k,
        label: cfg.label,
        n: r.n,
        avgSec: avg,
        targetSec: cfg.target,
        slowCount: r.slow || 0,
        status: status
      };
    });
    var slowest = parts.filter(function (x) { return x.n >= 3 && x.status !== 'ok'; })
      .sort(function (a, b) { return (b.avgSec - b.targetSec) - (a.avgSec - a.targetSec); })[0] || null;
    return { parts: parts, slowest: slowest };
  }

  /* ==========================================================================
     4. TGAT1 BLUEPRINT 14-TYPE MASTERY & SCORE-GAIN ROI SIMULATOR (#15 & #16)
     Exact TCAS TGAT1 91 Weights: 60 items = 100 pts (Speaking 50 + Reading 50)
     ========================================================================== */
  var BLUEPRINT_PARTS = [
    { id: 'qr', title: 'Question–Response (ถาม–ตอบสั้น)', group: 'Speaking', items: 10, maxPts: 16.7, match: /^qr\./, drillFn: 'TGAT1HubLabs.startSpeakingToneLab', drillArgs: [12] },
    { id: 'sc', title: 'Short Conversations (สนทนาสั้น)', group: 'Speaking', items: 10, maxPts: 16.7, match: /^sc\.|conv\.short/, drillFn: 'TGAT1HubLabs.startSpeakingToneLab', drillArgs: [12] },
    { id: 'lc', title: 'Long Conversations (สนทนายาว)', group: 'Speaking', items: 10, maxPts: 16.6, match: /^lc\.|conv\.long/, drillFn: 'TGAT1HubLabs.startSpeakingToneLab', drillArgs: [12] },
    { id: 'tc', title: 'Text Completion (เติมบทความ 15 ข้อ)', group: 'Reading', items: 15, maxPts: 25.0, match: /^tc\./, drillFn: 'TGAT1HubLabs.startWordFormLab', drillArgs: [12] },
    { id: 'rc', title: 'Reading Comprehension (อ่านจับใจความ 15 ข้อ)', group: 'Reading', items: 15, maxPts: 25.0, match: /^rc\./, drillFn: 'TGAT1HubLabs.startTimedReadingLab', drillArgs: [0] }
  ];

  var SUBTYPE_BLUEPRINT = [
    { id: 'qr.social', label: 'Q–R: มารยาท/ตอบรับ/ปฏิเสธ', group: 'Speaking', match: /^qr\.(social|pol|resp|req|idiom)/, fallback: 'qr' },
    { id: 'qr.info', label: 'Q–R: Wh-Question & ข้อมูล', group: 'Speaking', match: /^qr\.(wh|info|time|yes)/, fallback: 'qr' },
    { id: 'conv.tone', label: 'Conversation: โทน/สำนวน/ความสัมพันธ์', group: 'Speaking', match: /^(sc|lc)\./, fallback: 'sc' },
    { id: 'tc.vocab', label: 'TC: ศัพท์ในบริบท & Polysemy', group: 'Text Completion', match: /^tc\.(vocab|poly|coll)/, fallback: 'tc' },
    { id: 'tc.connector', label: 'TC: คำเชื่อม (Connectors)', group: 'Text Completion', match: /^tc\.(conn|link|trans)/, fallback: 'tc' },
    { id: 'tc.wordform', label: 'TC: รูปคำ & ชนิดคำ (POS)', group: 'Text Completion', match: /^tc\.(word-form|pos|morph|adj|adv)/, fallback: 'tc' },
    { id: 'tc.grammar', label: 'TC: Tense / Voice / S–V / Clause', group: 'Text Completion', match: /^tc\.(tense|voice|sv|clause|rel|if|inv|tag|ger|mod)/, fallback: 'tc' },
    { id: 'rc.main', label: 'RC: Main Idea & Title', group: 'Reading', match: /^rc\.(main|title|topic)/, fallback: 'rc' },
    { id: 'rc.purpose', label: 'RC: Purpose & Author Tone', group: 'Reading', match: /^rc\.(purp|tone|att)/, fallback: 'rc' },
    { id: 'rc.detail', label: 'RC: Specific Detail (ข้อเท็จจริง)', group: 'Reading', match: /^rc\.(detail|fact|true)/, fallback: 'rc' },
    { id: 'rc.inference', label: 'RC: Inference (อนุมาน)', group: 'Reading', match: /^rc\.(inf|imply|concl)/, fallback: 'rc' },
    { id: 'rc.reference', label: 'RC: Reference (it / they / this)', group: 'Reading', match: /^rc\.(ref|pron)/, fallback: 'rc' },
    { id: 'rc.vocab', label: 'RC: Vocab in Context', group: 'Reading', match: /^rc\.(vocab|syn|word)/, fallback: 'rc' },
    { id: 'rc.not', label: 'RC: NOT Mentioned / Except', group: 'Reading', match: /^rc\.(not|exc|false)/, fallback: 'rc' }
  ];

  function computeBlueprintROI(hubState, targetScore) {
    var tgt = Math.max(50, Math.min(100, Number(targetScore) || 75));
    var concepts = (hubState && hubState.concepts) || {};
    var baselineAcc = 0.52; // realistic A2+/low-B1 baseline before evidence

    var partRows = BLUEPRINT_PARTS.map(function (bp) {
      var a = 0;
      var k = 0;
      Object.keys(concepts).forEach(function (cKey) {
        var rec = concepts[cKey];
        if (!rec || !rec.a) return;
        if (bp.match.test(cKey)) {
          a += Number(rec.a) || 0;
          k += Number(rec.k) || 0;
        }
      });
      // Bayesian smoothing with 4 prior observations at baselineAcc so 1 wrong answer doesn't show 0%
      var smoothedAcc = (k + baselineAcc * 4) / (a + 4);
      var rawPct = a > 0 ? Math.round((k / a) * 100) : null;
      var estPts = +(bp.maxPts * smoothedAcc).toFixed(1);
      var targetAcc = 0.85;
      var potentialGain = +(Math.max(0, (targetAcc - smoothedAcc) * bp.maxPts)).toFixed(1);
      // Speaking is empirically faster to lift for Thai A2+/B1 learners (1.2x ROI weight)
      var roiScore = +(potentialGain * (bp.group === 'Speaking' ? 1.2 : 1.0)).toFixed(2);
      return {
        id: bp.id,
        title: bp.title,
        group: bp.group,
        items: bp.items,
        maxPts: bp.maxPts,
        attempts: a,
        correct: k,
        rawPct: rawPct,
        estPct: Math.round(smoothedAcc * 100),
        estPts: estPts,
        potentialGain: potentialGain,
        roiScore: roiScore,
        drillFn: bp.drillFn,
        drillArgs: bp.drillArgs
      };
    });

    var projected = Math.round(partRows.reduce(function (s, r) { return s + r.estPts; }, 0));
    var speakingPts = +(partRows.filter(function (r) { return r.group === 'Speaking'; }).reduce(function (s, r) { return s + r.estPts; }, 0)).toFixed(1);
    var readingPts = +(partRows.filter(function (r) { return r.group === 'Reading'; }).reduce(function (s, r) { return s + r.estPts; }, 0)).toFixed(1);
    var topRoi = partRows.slice().sort(function (a, b) { return b.roiScore - a.roiScore; }).slice(0, 3);

    var subtypes = SUBTYPE_BLUEPRINT.map(function (sb) {
      var a = 0;
      var k = 0;
      Object.keys(concepts).forEach(function (cKey) {
        var rec = concepts[cKey];
        if (!rec || !rec.a) return;
        if (sb.match.test(cKey)) {
          a += Number(rec.a) || 0;
          k += Number(rec.k) || 0;
        }
      });
      return {
        id: sb.id,
        label: sb.label,
        group: sb.group,
        attempts: a,
        correct: k,
        pct: a ? Math.round((k / a) * 100) : null
      };
    });

    return {
      targetScore: tgt,
      projectedScore: projected,
      gap: Math.max(0, tgt - projected),
      speakingPts: speakingPts,
      readingPts: readingPts,
      parts: partRows,
      topRoi: topRoi,
      subtypes: subtypes
    };
  }

  /* ==========================================================================
     5. CONTRASTIVE THAI–ENGLISH L1 INTERFERENCE SHIELD — Feature #6
     ========================================================================== */
  var THAI_L1_TRAPS = [
    { id: 'l1-sv', chapters: [1, 2, 3, 13], tag: 'S–V Agreement', thaiThink: 'The list of new rules are very strict.', englishReal: 'The list of new rules IS very strict.', why: 'ภาษาไทยไม่ผันกริยาตามเอกพจน์/พหูพจน์ · ต้องยึดคำนามหลักหน้า of (list = เอกพจน์) ไม่ใช่ rules' },
    { id: 'l1-there', chapters: [1, 2, 4], tag: 'Dummy Subject (มี)', thaiThink: 'In this library have many books.', englishReal: 'There ARE many books in this library.', why: 'ไทยใช้ “มี” ลอย ๆ ได้ แต่อังกฤษต้องขึ้นด้วย There is/are + คำนามหลักเสมอ' },
    { id: 'l1-tense', chapters: [4, 5, 6, 7], tag: 'Tenseless L1', thaiThink: 'Yesterday I go to the clinic and meet the doctor.', englishReal: 'Yesterday I WENT to the clinic and MET the doctor.', why: 'ภาษาไทยบอกเวลาด้วยคำว่า “เมื่อวาน” อย่างเดียว แต่อังกฤษบังคับเปลี่ยนรูปกริยาทุกตัวเป็น V2' },
    { id: 'l1-although', chapters: [8, 9, 15, 16], tag: 'Double Connector', thaiThink: 'Although it rained heavily, but we still arrived on time.', englishReal: 'Although it rained heavily, we still arrived on time.', why: 'ไทยพูด “ถึงแม้ว่า...แต่...” คู่กันได้ แต่อังกฤษห้ามใช้ Although/Even though คู่กับ but เด็ดขาด' },
    { id: 'l1-because', chapters: [8, 9, 15], tag: 'Because vs Because of', thaiThink: 'Because the heavy traffic, the bus was delayed.', englishReal: 'Because OF the heavy traffic, the bus was delayed.', why: 'Because ต้องตามด้วยประโยค (S+V) · ถ้าตามด้วยคำนาม/วลี ต้องใช้ Because of / Due to' },
    { id: 'l1-eding', chapters: [10, 11, 14, 17], tag: '-ed vs -ing Adjectives', thaiThink: 'I am very boring in this lecture.', englishReal: 'I am very BORED in this lecture. (The lecture is BORING.)', why: 'ไทยใช้ “น่าเบื่อ/เบื่อ” ปนกัน · อังกฤษ: -ed = รู้สึกเอง (คน), -ing = เป็นตัวการทำให้รู้สึก' },
    { id: 'l1-article', chapters: [3, 12, 18], tag: 'Articles (a/an/the)', thaiThink: 'She is engineer at international company.', englishReal: 'She is AN engineer at AN international company.', why: 'ไทยไม่มี Article · นามนับได้เอกพจน์ในอังกฤษห้ามอยู่เปลือย ต้องมี a/an/the/my/this นำหน้า' },
    { id: 'l1-passive', chapters: [7, 13, 19, 20], tag: 'Passive Voice Omission', thaiThink: 'The bridge built in 1995.', englishReal: 'The bridge WAS BUILT in 1995.', why: 'ไทยพูด “สะพานสร้างเมื่อปี 1995” โดยละคำว่า “ถูก” ได้ แต่อังกฤษต้องใส่ be + V3 เสมอเมื่อประธานเป็นผู้ถูกกระทำ' },
    { id: 'l1-prep-discuss', chapters: [14, 21, 22], tag: 'Zero-Preposition Verbs', thaiThink: 'Let us discuss about the budget and contact with him.', englishReal: 'Let us DISCUSS the budget and CONTACT him.', why: 'ไทยแปลว่า “ถกเกี่ยวกับ / ติดต่อกับ” เลยเผลอเติม about/with · กริยา discuss, contact, enter, marry, emphasize ไม่ต้องมีบุพบท!' },
    { id: 'l1-uncount', chapters: [11, 23, 24], tag: 'Uncountable Traps', thaiThink: 'Thank you for these useful informations and advices.', englishReal: 'Thank you for this useful INFORMATION and ADVICE.', why: 'information, advice, equipment, furniture, research, feedback เป็นนามนับไม่ได้ ห้ามเติม -s และใช้กริยาเอกพจน์' },
    { id: 'l1-say-tell', chapters: [16, 25, 26], tag: 'Say / Tell / Suggest', thaiThink: 'She suggested me to take a break.', englishReal: 'She suggested THAT I take a break / suggested TAKING a break.', why: 'suggest / recommend ห้ามตามด้วย คน + to Vเด็ดขาด (ต่างจาก advise/tell someone to V)' },
    { id: 'l1-rel', chapters: [17, 27, 28, 29], tag: 'Relative Clause Redundant Pronoun', thaiThink: 'The book that I bought it yesterday is missing.', englishReal: 'The book that I bought yesterday is missing.', why: 'ไทยพูดซ้ำกรรมได้ แต่อังกฤษ that/which แทนกรรมไปแล้ว ห้ามใส่ it ซ้ำท้าย clause' },
    { id: 'l1-modal', chapters: [6, 30, 31], tag: 'Modal + Base Verb', thaiThink: 'Students must to submit the form before Friday.', englishReal: 'Students MUST SUBMIT the form before Friday.', why: 'หลัง can/could/will/would/should/must/may/might ตามด้วย V.infinitive (ไม่เติม to/s/ed)' },
    { id: 'l1-plural-one', chapters: [2, 32, 33, 34, 35, 36], tag: 'One of the + Plural N + Singular V', thaiThink: 'One of the student are absent today.', englishReal: 'One of the STUDENTS IS absent today.', why: 'หลัง one of the ต้องเป็นนามพหูพจน์ (students) แต่กริยาหลักต้องเอกพจน์ (is) ตามคำว่า One' }
  ];

  function getL1TrapsForChapter(unitNo) {
    var n = Math.max(1, Math.min(36, Number(unitNo) || 1));
    var matched = THAI_L1_TRAPS.filter(function (t) { return t.chapters.indexOf(n) >= 0; });
    if (matched.length >= 2) return matched.slice(0, 2);
    var fb = [THAI_L1_TRAPS[(n - 1) % THAI_L1_TRAPS.length], THAI_L1_TRAPS[(n + 4) % THAI_L1_TRAPS.length]];
    return matched.concat(fb.filter(function (x) { return matched.indexOf(x) < 0; })).slice(0, 2);
  }

  /* ==========================================================================
     6. SENTENCE X-RAY / CORE S–V STRUCTURE ANALYZER — Feature #7
     Highlights [Core Subject], [Main Verb], and (Modifier / Prep / Rel Clause)
     ========================================================================== */
  var AUX_VERBS = /^(is|are|was|were|am|has|have|had|do|does|did|will|would|shall|should|can|could|may|might|must|been|being)$/i;
  var PREP_START = /^(of|in|on|at|for|with|by|from|about|under|over|between|among|through|during|without|against|despite|regarding|including|located|displayed|written|published|designed|built|made|found)$/i;
  var REL_START = /^(who|whom|whose|which|that|where|when)$/i;
  var MAIN_VERBS = /^(assume|assumes|assumed|suggest|suggests|suggested|call|calls|called|flood|floods|flooded|weaken|weakens|weakened|let|lets|remember|remembers|schedule|schedules|make|makes|made|take|takes|took|continue|continues|continued|deliver|delivers|delivered|lower|lowers|lowered|encourage|encourages|encouraged|allow|allows|allowed|reveal|reveals|revealed|tend|tends|tended|force|forces|forced|create|creates|created|shine|shines|remain|remains|remained|prove|proves|proved|show|shows|showed|explain|explains|explained|report|reports|reported|indicate|indicates|indicated|approve|approves|approved|receive|receives|received|decide|decides|decided|increase|increases|increased|reduce|reduces|reduced|go|goes|went|arrive|arrives|arrived|reach|reaches|reached|need|needs|needed|want|wants|wanted|help|helps|helped|offer|offers|offered|keep|keeps|kept|turn|turns|turned|partner|partners|partnered|prefer|prefers|worry|worries|worried|require|requires|required|prevent|prevents|prevented|compare|compares|compared|combine|combines|combined|result|results|resulted|grow|grows|grew|spend|spends|spent)$/i;
  var NOT_VERB_S = /^(this|that|these|those|students|people|books|rules|items|years|days|hours|news|series|studies|learners|pauses|process|critics|notes|laptops|parks|cities|images|breaks|errors|peers|gardens|benefits|benches|trees|temperatures|afternoons|conversations|neighbors|volunteers|transcripts|users|lectures|concepts|details|words|links|questions|schedules|materials|tools|worlds|screens|traces|spaces|lots|rooftops|corners|degrees|cafes|businesses|schools|costs|universities|methods|excursions|photographs|applicants|essays|times|conditions|panels|textbooks|quizzes)$/i;

  function analyzeSentenceXRay(sentence) {
    var raw = String(sentence || '').trim();
    if (!raw) return { raw: '', subject: '', verb: '', modifiers: [], segments: [] };
    var tokens = raw.split(/\s+/);
    var segments = [];
    var modifiers = [];
    var startIdx = 0;

    // 1. Detect introductory adverbial / subordinate clause before first comma (e.g., "However,", "During these short pauses,", "When learners ...,")
    var firstClean = tokens[0].replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, '');
    if (/^(however|therefore|moreover|furthermore|nevertheless|meanwhile|instead|unfortunately|equally|similarly|consequently|finally|initially|overall|as|when|while|although|though|because|since|if|unless|despite|during|in|on|at|by|for|after|before|to)$/i.test(firstClean)) {
      var commaIdx = -1;
      for (var ci = 0; ci < Math.min(tokens.length - 2, 18); ci++) {
        if (/,$/.test(tokens[ci])) { commaIdx = ci; break; }
      }
      if (commaIdx >= 0 && commaIdx < tokens.length - 2) {
        var leadMod = tokens.slice(0, commaIdx + 1).join(' ');
        modifiers.push(leadMod);
        segments.push({ role: 'mod', text: leadMod });
        startIdx = commaIdx + 1;
      }
    }

    var verbIdx = -1;
    var depth = 0;

    // 2. Locate main verb in the main clause outside embedded modifier/relative phrases
    for (var i = startIdx + 1; i < tokens.length; i++) {
      var clean = tokens[i].replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, '');
      if (PREP_START.test(clean) || REL_START.test(clean)) {
        if (depth === 0 && i < tokens.length - 2) depth = 1;
        continue;
      }
      if (AUX_VERBS.test(clean) || MAIN_VERBS.test(clean)) {
        if (depth === 0) { verbIdx = i; break; }
        if (depth === 1 && i >= startIdx + 4 && AUX_VERBS.test(clean)) { verbIdx = i; break; }
      }
      if (depth === 0 && i >= startIdx + 1 && /(ed|es|s)$/.test(clean) && clean.length >= 4 && !NOT_VERB_S.test(clean)) {
        verbIdx = i;
        break;
      }
      if (/,/.test(tokens[i]) && depth > 0) depth = 0;
    }

    // Fallback: pick first auxiliary or main verb anywhere after startIdx
    if (verbIdx === -1) {
      for (var j = startIdx + 1; j < tokens.length; j++) {
        var cj = tokens[j].replace(/[^a-zA-Z']/g, '');
        if (AUX_VERBS.test(cj) || MAIN_VERBS.test(cj)) { verbIdx = j; break; }
      }
    }

    var verbEnd = verbIdx;
    if (verbIdx >= 0 && verbIdx + 1 < tokens.length) {
      var nextClean = tokens[verbIdx + 1].replace(/[^a-zA-Z']/g, '');
      if (AUX_VERBS.test(tokens[verbIdx].replace(/[^a-zA-Z']/g, '')) && (/^(not|never|always|also|already|just|still|often|been|be|rarely|remarkably)$/i.test(nextClean) || /(ing|ed|en)$/i.test(nextClean))) {
        verbEnd = verbIdx + 1;
        if (verbEnd + 1 < tokens.length && /^(not|been|being|be|rarely)$/i.test(nextClean)) {
          verbEnd = verbEnd + 1;
        }
      }
    }

    var subjectParts = [];

    if (verbIdx > startIdx) {
      var modStart = -1;
      for (var k = startIdx + 1; k < verbIdx; k++) {
        var ck = tokens[k].replace(/[^a-zA-Z']/g, '');
        if (PREP_START.test(ck) || REL_START.test(ck)) {
          modStart = k;
          break;
        }
      }
      if (modStart > startIdx) {
        var subjStr = tokens.slice(startIdx, modStart).join(' ');
        var modStr = tokens.slice(modStart, verbIdx).join(' ');
        subjectParts.push(subjStr);
        modifiers.push(modStr);
        segments.push({ role: 'subj', text: subjStr });
        segments.push({ role: 'mod', text: modStr });
      } else {
        var subjAll = tokens.slice(startIdx, verbIdx).join(' ');
        subjectParts.push(subjAll);
        segments.push({ role: 'subj', text: subjAll });
      }
      var verbStr = tokens.slice(verbIdx, verbEnd + 1).join(' ');
      segments.push({ role: 'verb', text: verbStr });
      if (verbEnd + 1 < tokens.length) {
        segments.push({ role: 'rest', text: tokens.slice(verbEnd + 1).join(' ') });
      }
      return {
        raw: raw,
        subject: subjectParts.join(' '),
        verb: verbStr,
        modifiers: modifiers,
        segments: segments
      };
    }

    return {
      raw: raw,
      subject: tokens.slice(startIdx, Math.min(startIdx + 3, tokens.length)).join(' '),
      verb: '',
      modifiers: modifiers,
      segments: segments.concat([{ role: 'rest', text: tokens.slice(startIdx).join(' ') }])
    };
  }

  /* ==========================================================================
     7. MORPHOLOGICAL WORD-FORM SLOT MATRIX — Feature #8
     ========================================================================== */
  var WORD_FORM_ITEMS = [
    { stem: 'The committee made a very ______ decision regarding the new scholarship.', clue: 'a + very + [___] + noun → ต้องการ Adjective', posNeed: 'adj', options: ['economy', 'economical', 'economically', 'economize'], ans: 1, why: 'หน้าคำนาม decision ต้องเป็น Adjective (-al: economical = ประหยัด/คุ้มค่า)' },
    { stem: 'Our team must ______ the survey results before Friday afternoon.', clue: 'modal (must) + [___] → ต้องการ V.infinitive', posNeed: 'v', options: ['analysis', 'analytical', 'analyze', 'analytically'], ans: 2, why: 'หลัง modal verb (must) ต้องตามด้วยกริยาช่อง 1 ไม่ผัน (-ze: analyze)' },
    { stem: 'The new software improved customer ______ by nearly thirty percent.', clue: 'noun (customer) + [___] → ต้องการ Noun หลัก', posNeed: 'n', options: ['satisfy', 'satisfactory', 'satisfaction', 'satisfactorily'], ans: 2, why: 'ตำแหน่งกรรมหลักของ improved ต้องเป็นคำนาม (-tion: satisfaction = ความพึงพอใจ)' },
    { stem: 'The nurse explained the safety procedure ______ so every patient understood.', clue: 'explained + object + [___] → ขยายกริยา = Adverb', posNeed: 'adv', options: ['clear', 'clarity', 'clarify', 'clearly'], ans: 3, why: 'ขยายกริยา explained ว่าอธิบายอย่างไร ต้องใช้ Adverb (-ly: clearly)' },
    { stem: 'Regular exercise has a ______ effect on both sleep quality and mood.', clue: 'a + [___] + noun (effect) → ต้องการ Adjective', posNeed: 'adj', options: ['benefit', 'beneficial', 'beneficially', 'beneficiary'], ans: 1, why: 'ขยายคำนาม effect ใช้ Adjective (-ial: beneficial = เป็นประโยชน์)' },
    { stem: 'We apologize for the ______ caused by the sudden schedule change.', clue: 'the + [___] → ต้องการ Noun', posNeed: 'n', options: ['inconvenient', 'inconvenience', 'inconveniently', 'convenient'], ans: 1, why: 'หลัง article the ต้องเป็นคำนาม (-ence: inconvenience = ความไม่สะดวก)' },
    { stem: 'Because of the heavy storm, the flight departed ______ later than planned.', clue: '[___] + comparative (later) → ขยายขั้นกว่า = Adverb', posNeed: 'adv', options: ['significant', 'significance', 'significantly', 'signify'], ans: 2, why: 'ขยายคำคุณศัพท์ขั้นกว่า later ต้องใช้ Adverb (-ly: significantly = อย่างมีนัยสำคัญ)' },
    { stem: 'Applicants should demonstrate strong ______ skills during the group interview.', clue: 'strong + [___] + skills → คำนามประสมหรือ Adj ที่ใช้คู่ skills', posNeed: 'n', options: ['communicate', 'communication', 'communicatively', 'communicator'], ans: 1, why: 'communication skills เป็นคู่คำนามประสม (compound noun) ที่ออกสอบ TGAT1 บ่อยมาก' },
    { stem: 'The manager praised the staff for handling the complaint so ______.', clue: 'handling + obj + so + [___] → ขยายการกระทำ = Adverb', posNeed: 'adv', options: ['profession', 'professional', 'professionally', 'professionalism'], ans: 2, why: 'ขยายกริยา handling ว่าจัดการอย่างไร ต้องใช้ Adverb (-ly: professionally)' },
    { stem: 'This training program aims to ______ students for university interviews.', clue: 'aims to + [___] → ต้องการ V.infinitive', posNeed: 'v', options: ['preparation', 'preparatory', 'prepare', 'preparedness'], ans: 2, why: 'หลัง to (infinitive) ใน aims to + V1 ต้องใช้กริยาแท้ prepare' },
    { stem: 'Air pollution remains a serious ______ issue in many rapidly growing cities.', clue: 'a serious + [___] + noun (issue) → ต้องการ Adjective', posNeed: 'adj', options: ['environment', 'environmental', 'environmentally', 'environmentalist'], ans: 1, why: 'ขยายคำนาม issue ต้องใช้ Adjective (-al: environmental)' },
    { stem: 'The clinic requires written ______ from a parent before the vaccine is given.', clue: 'written (adj) + [___] → ต้องการ Noun', posNeed: 'n', options: ['permit', 'permissive', 'permission', 'permissively'], ans: 2, why: 'หลังคำคุณศัพท์ written ต้องตามด้วยคำนาม (-sion: permission = คำอนุญาต)' },
    { stem: 'Solar energy is becoming an increasingly ______ option for rural schools.', clue: 'increasingly (adv) + [___] + noun → ต้องการ Adjective', posNeed: 'adj', options: ['rely', 'reliability', 'reliable', 'reliably'], ans: 2, why: 'ระหว่าง adverb (increasingly) กับ noun (option) ต้องเป็น Adjective (-able: reliable)' },
    { stem: 'All visitors are ______ advised to check the weather forecast before hiking.', clue: 'are + [___] + V3 (advised) → ขยายกริยา = Adverb', posNeed: 'adv', options: ['strong', 'strength', 'strengthen', 'strongly'], ans: 3, why: 'วางคั่นระหว่าง be และ V3 เพื่อขยายกริยา advised ต้องใช้ Adverb (-ly: strongly)' },
    { stem: 'Her ______ to the volunteer project inspired many younger classmates.', clue: 'Her (possessive) + [___] → ต้องการ Noun', posNeed: 'n', options: ['dedicate', 'dedicated', 'dedication', 'dedicating'], ans: 2, why: 'หลังสรรพนามแสดงความเป็นเจ้าของ Her ต้องเป็นคำนาม (-tion: dedication = ความทุ่มเท)' },
    { stem: 'The charity plans to ______ free textbooks to five community libraries.', clue: 'plans to + [___] → ต้องการ V.infinitive', posNeed: 'v', options: ['distribution', 'distributive', 'distribute', 'distributor'], ans: 2, why: 'หลัง plans to ต้องใช้กริยาช่อง 1 distribute (แจกจ่าย)' }
  ];

  /* ==========================================================================
     8. COLLOCATION & PREPOSITION CHUNKING — Feature #9
     ========================================================================== */
  var COLLOCATION_CHUNKS = [
    { head: 'decision', chunk: 'make a decision', prepOrPartner: 'make', stem: 'Students need enough information before they ______ a final decision.', options: ['do', 'make', 'take', 'have'], ans: 1, th: 'ตัดสินใจ', why: 'decision คู่กับ make เสมอ (ห้ามใช้ do a decision)' },
    { head: 'deadline', chunk: 'meet a deadline', prepOrPartner: 'meet', stem: 'The design team worked overtime to ______ the Friday deadline.', options: ['catch', 'reach', 'meet', 'touch'], ans: 2, th: 'ส่งงานทันกำหนดเส้นตาย', why: 'deadline ใช้คู่กับ meet a deadline (ทำทันกำหนด)' },
    { head: 'effort', chunk: 'make an effort', prepOrPartner: 'make', stem: 'Even when the passage looks long, you should ______ an effort to scan keywords.', options: ['do', 'make', 'put', 'give'], ans: 1, th: 'พยายาม', why: 'effort ใช้คู่กับ make an effort (หรือ put effort into)' },
    { head: 'attention', chunk: 'pay attention to', prepOrPartner: 'pay', stem: 'Please ______ close attention to the transition words between paragraphs.', options: ['give', 'pay', 'take', 'make'], ans: 1, th: 'ตั้งใจฟัง/สังเกต', why: 'attention ใช้คู่กับ pay attention to เสมอ' },
    { head: 'advantage', chunk: 'take advantage of', prepOrPartner: 'take', stem: 'You should ______ advantage of the free mock exams before January.', options: ['make', 'get', 'take', 'do'], ans: 2, th: 'ใช้ประโยชน์จาก', why: 'สำนวนมาตรฐานคือ take advantage of' },
    { head: 'result', chunk: 'result in (นำไปสู่)', prepOrPartner: 'in', stem: 'Skipping breakfast can result ______ lower concentration during morning exams.', options: ['from', 'in', 'to', 'with'], ans: 1, th: 'ส่งผลให้เกิด (เหตุ → ผล)', why: 'result IN + ผลลัพธ์ · ต่างจาก result FROM + สาเหตุ' },
    { head: 'result', chunk: 'result from (เกิดจาก)', prepOrPartner: 'from', stem: 'Many careless mistakes result ______ rushing through the last ten questions.', options: ['in', 'to', 'from', 'by'], ans: 2, th: 'มีสาเหตุมาจาก (ผล ← เหตุ)', why: 'result FROM + สาเหตุ (การรีบทำข้อสอบเป็นต้นเหตุ)' },
    { head: 'responsible', chunk: 'responsible for', prepOrPartner: 'for', stem: 'Each group leader is responsible ______ submitting the slides on time.', options: ['to', 'with', 'for', 'about'], ans: 2, th: 'รับผิดชอบต่อ', why: 'responsible FOR + สิ่งที่รับผิดชอบ/V-ing' },
    { head: 'aware', chunk: 'aware of', prepOrPartner: 'of', stem: 'Most consumers are now more aware ______ the impact of single-use plastic.', options: ['about', 'of', 'with', 'for'], ans: 1, th: 'ตระหนักถึง', why: 'aware OF เสมอ (อย่าเผลอแปลไทยว่า aware about)' },
    { head: 'committed', chunk: 'committed to + V-ing', prepOrPartner: 'to', stem: 'The school is committed ______ reducing food waste in the cafeteria.', options: ['for', 'with', 'to', 'in'], ans: 2, th: 'มุ่งมั่นต่อ (ตามด้วย V-ing/N)', why: 'committed TO (+ V-ing / Noun) เช่นเดียวกับ dedicated to, look forward to' },
    { head: 'cope', chunk: 'cope with', prepOrPartner: 'with', stem: 'Breathing exercises help students cope ______ exam anxiety effectively.', options: ['to', 'for', 'with', 'against'], ans: 2, th: 'รับมือกับ', why: 'cope WITH = รับมือกับ (เหมือน deal with)' },
    { head: 'prevent', chunk: 'prevent ... from + V-ing', prepOrPartner: 'from', stem: 'Clear road signs help prevent drivers ______ entering the construction zone.', options: ['to', 'of', 'from', 'against'], ans: 2, th: 'ป้องกันไม่ให้', why: 'โครงสร้าง prevent/stop/keep + คน + FROM + V-ing' },
    { head: 'consistent', chunk: 'consistent with', prepOrPartner: 'with', stem: 'The new findings are consistent ______ earlier studies on sleep and memory.', options: ['to', 'with', 'for', 'about'], ans: 1, th: 'สอดคล้องกับ', why: 'consistent WITH = สอดคล้องกันกับ' },
    { head: 'rely', chunk: 'rely on', prepOrPartner: 'on', stem: 'In TGAT1 Reading, do not rely solely ______ guesswork without checking the text.', options: ['in', 'with', 'on', 'at'], ans: 2, th: 'พึ่งพา', why: 'rely ON / depend ON / count ON ใช้ on เสมอ' },
    { head: 'research', chunk: 'conduct / carry out research', prepOrPartner: 'conduct', stem: 'University professors will ______ research on how teenagers manage screen time.', options: ['make', 'conduct', 'create', 'build'], ans: 1, th: 'ทำวิจัย', why: 'research ใช้คู่กับ conduct / carry out / do (ห้ามใช้ make research)' },
    { head: 'damage', chunk: 'cause damage to', prepOrPartner: 'cause', stem: 'Heavy flooding can ______ severe damage to riverside farmland.', options: ['make', 'do', 'cause', 'give'], ans: 2, th: 'ก่อให้เกิดความเสียหายต่อ', why: 'damage ใช้คู่กับ cause damage to (หรือ do damage to)' }
  ];

  function getCollocationsForWord(word) {
    var w = normKey(word);
    if (!w) return [];
    return COLLOCATION_CHUNKS.filter(function (c) {
      return normKey(c.head) === w || normKey(c.chunk).indexOf(w) >= 0;
    });
  }

  /* ==========================================================================
     9. UNKNOWN-WORD CONTEXTUAL GUESSING LAB — Feature #10
     ========================================================================== */
  var CONTEXT_GUESS_ITEMS = [
    {
      sentence: 'Unlike his usually talkative sister, Mark remained **taciturn** throughout the entire dinner, answering only with brief nods.',
      target: 'taciturn',
      signal: 'Unlike + talkative (คำเชื่อมขัดแย้ง)',
      tone: 'neutral',
      options: ['พูดมากและเสียงดัง', 'พูดน้อย/เงียบขรึม', 'หิวมาก', 'ใจร้อน'],
      ans: 1,
      why: 'คำว่า Unlike (ต่างจาก) เทียบกับ talkative (พูดมาก) + answering only with brief nods → เดาได้ทันทีว่าแปลว่า พูดน้อย/เงียบขรึม'
    },
    {
      sentence: 'Although the trail looked **arduous** at first, with steep rocky climbs, the hikers felt proud once they reached the summit.',
      target: 'arduous',
      signal: 'Although + with steep rocky climbs (คำอธิบายเสริม)',
      tone: 'neg',
      options: ['ยากลำบาก/เหนื่อยมาก', 'สั้นและเดินง่าย', 'เปียกชื้น', 'อันตรายจากสัตว์ป่า'],
      ans: 0,
      why: 'บริบทอธิบายต่อว่า with steep rocky climbs (ทางชันและเต็มไปด้วยหิน) + Although ... felt proud → ยากลำบาก'
    },
    {
      sentence: 'The museum banned flash photography because bright light can **deteriorate** ancient paintings; in other words, it slowly ruins their colors.',
      target: 'deteriorate',
      signal: 'in other words, it slowly ruins (สัญญาณนิยามตรงตัว)',
      tone: 'neg',
      options: ['ทำให้สีสดขึ้น', 'ทำให้เสื่อมสภาพ/เสียหาย', 'ทำให้มีราคาสูงขึ้น', 'ทำให้เคลื่อนย้ายง่าย'],
      ans: 1,
      why: 'หลังคำว่า in other words (กล่าวอีกนัยหนึ่ง) แปลความหมายให้เสร็จสรรพว่า slowly ruins → เสื่อมสภาพ'
    },
    {
      sentence: 'Smartphones have become **ubiquitous** in modern classrooms; you can spot them in nearly every student’s hand or backpack.',
      target: 'ubiquitous',
      signal: 'semicolon (;) + nearly every student’s hand (อธิบายขยายความ)',
      tone: 'neutral',
      options: ['หายากและราคาแพง', 'มีอยู่ทุกหนทุกแห่ง', 'ถูกห้ามใช้เด็ดขาด', 'ล้าสมัย'],
      ans: 1,
      why: 'ประโยคหลังเครื่องหมาย ; ขยายว่า “เห็นได้ในมือหรือกระเป๋าของนักเรียนแทบทุกคน” → มีอยู่ทั่วไปทุกที่'
    },
    {
      sentence: 'The mayor proposed a **feasible** plan—one that the city can actually afford and finish within six months.',
      target: 'feasible',
      signal: 'dash (—) + actually afford and finish (นิยามหลังขีดยาว)',
      tone: 'pos',
      options: ['เป็นไปได้/ทำได้จริง', 'เพ้อฝัน/ทำไม่ได้', 'ลับเฉพาะ', 'ชั่วคราว'],
      ans: 0,
      why: 'หลังเครื่องหมายขีดยาว (—) อธิบายชัดว่า “เมืองจ่ายไหวและทำเสร็จใน 6 เดือนจริง” → เป็นไปได้จริง'
    },
    {
      sentence: 'Rather than **alleviating** the traffic jam, closing the main bridge made commuters wait twice as long.',
      target: 'alleviating',
      signal: 'Rather than + wait twice as long (โครงสร้างตรงข้าม)',
      tone: 'pos',
      options: ['ทำให้แย่ลง', 'บรรเทา/ทำให้ลดลง', 'ถ่ายภาพบันทึกไว้', 'เก็บค่าผ่านทาง'],
      ans: 1,
      why: 'Rather than (แทนที่จะ...) ตรงข้ามกับ wait twice as long (รถติดหนักขึ้นสองเท่า) → แปลว่า บรรเทา/ลดความรุนแรง'
    },
    {
      sentence: 'The journalist’s report was **impartial**, giving equal space to both supporters and critics of the policy.',
      target: 'impartial',
      signal: 'giving equal space to both sides (ยกตัวอย่างอธิบาย)',
      tone: 'pos',
      options: ['เข้าข้างฝ่ายใดฝ่ายหนึ่ง', 'เป็นกลาง/ยุติธรรม', 'สั้นเกินไป', 'ไม่น่าเชื่อถือ'],
      ans: 1,
      why: 'วลีขยาย giving equal space to both supporters and critics (ให้พื้นที่ทั้งฝ่ายหนุนและฝ่ายค้านเท่ากัน) → เป็นกลาง'
    },
    {
      sentence: 'Due to the **scarcity** of fresh water during the dry season, villagers had to ration every bucket carefully.',
      target: 'scarcity',
      signal: 'Due to + dry season + ration every bucket (เหตุ→ผล)',
      tone: 'neg',
      options: ['ความอุดมสมบูรณ์', 'ความขาดแคลน', 'ความสกปรก', 'ความเย็นจัด'],
      ans: 1,
      why: 'หน้าแล้ง (dry season) + ต้องปันส่วนน้ำทุกถัง (ration) เป็นผลมาจากความขาดแคลน (scarcity)'
    },
    {
      sentence: 'The new café attracted **skeptical** neighbors who doubted whether a shop on such a quiet street could survive.',
      target: 'skeptical',
      signal: 'who doubted whether... (Relative Clause ขยายตรงตัว)',
      tone: 'neg',
      options: ['ที่ตื่นเต้นดีใจ', 'ที่สงสัย/ไม่ค่อยเชื่อ', 'ที่ร่ำรวยมาก', 'ที่โกรธเกรี้ยว'],
      ans: 1,
      why: 'who doubted whether... (ที่สงสัยว่า...) แปลความหมายของ skeptical ให้ตรง ๆ เลยว่า ขี้สงสัย/ไม่ปักใจเชื่อ'
    },
    {
      sentence: 'Even tiny daily habits can yield **substantial** progress over a year, whereas cramming for one night rarely works.',
      target: 'substantial',
      signal: 'Even tiny ... yield + whereas cramming rarely works (Contrast)',
      tone: 'pos',
      options: ['เล็กน้อยจนมองไม่เห็น', 'มาก/เป็นกอบเป็นกำ', 'ช้าและน่าเบื่อ', 'แพงเกินไป'],
      ans: 1,
      why: 'Even tiny (แม้แต่นิสัยเล็ก ๆ) แย้งกับผลลัพธ์ตรงข้าม → ได้ความก้าวหน้าอย่างมาก (substantial)'
    }
  ];

  /* ==========================================================================
     10. SPEAKING REGISTER, TONE & INDIRECTNESS RADAR — Feature #12
     ========================================================================== */
  var SPEAKING_TONE_ITEMS = [
    {
      situation: 'เพื่อนชวนไปดูหนังคืนนี้ แต่คุณต้องอ่านหนังสือสอบ TGAT1 พรุ่งนี้ (อยากปฏิเสธแบบรักษาน้ำใจเพื่อน)',
      register: 'เพื่อน / ปฏิเสธอ้อมอย่างสุภาพ',
      prompt: 'Friend: "Hey, we’re catching the 8 p.m. movie tonight. Want to join us?"',
      options: [
        'No, I don’t want to go with you.',
        'I’d love to, but I really need to review for tomorrow’s test. Rain check?',
        'You should study instead of watching movies.',
        'That sounds boring to me.'
      ],
      ans: 1,
      why: 'การปฏิเสธแบบสุภาพใน TGAT1 มักใช้สูตร "I’d love to, but + เหตุผล + Rain check? (ขอเลื่อนเป็นคราวหน้า)" ไม่ห้วนและไม่สั่งสอนเพื่อน'
    },
    {
      situation: 'พูดกับอาจารย์ที่ปรึกษาเพื่อขอเลื่อนนัดส่งรายงาน 1 วัน (ทางการ/สุภาพ)',
      register: 'ทางการ / ขออนุญาตผู้ใหญ่',
      prompt: 'Student: "Excuse me, Professor. _____"',
      options: [
        'Give me one more day for the report.',
        'I will hand it in tomorrow, okay?',
        'Would it be possible to submit the report by tomorrow afternoon?',
        'You have to extend my deadline.'
      ],
      ans: 2,
      why: 'โครงสร้าง Would it be possible to... / Could I possibly... เป็นระดับความสุภาพ (Formal Register) ที่ถูกต้องเมื่อคุยกับอาจารย์/หัวหน้า'
    },
    {
      situation: 'เพื่อนเพิ่งรู้ผลว่าสอบไม่ติดรอบแรกและกำลังเสียใจมาก (โทนเห็นใจ/ให้กำลังใจ)',
      register: 'เห็นใจ & ให้กำลังใจ (Empathy)',
      prompt: 'Friend: "I didn’t make the shortlist. All that effort feels wasted."',
      options: [
        'I told you that you didn’t study hard enough.',
        'I’m really sorry to hear that. Don’t be too hard on yourself—you still have the next round.',
        'Never mind, it’s not a big deal at all.',
        'Congratulations! Better luck next year.'
      ],
      ans: 1,
      why: 'สูตรปลอบใจที่ TGAT1 ออกทุกปี: I’m sorry to hear that + Don’t be too hard on yourself (อย่าโทษตัวเองหนักเกินไป) + กำลังใจเชิงบวก'
    },
    {
      situation: 'ลูกค้าโทรมาบ่นว่าได้สินค้าผิดสี พนักงานต้องรับเรื่องอย่างมืออาชีพ',
      register: 'บริการลูกค้า / สุภาพมืออาชีพ',
      prompt: 'Customer: "I ordered the blue backpack, but you sent me a green one!"',
      options: [
        'Are you sure you didn’t click green by mistake?',
        'Green actually looks nicer than blue.',
        'I sincerely apologize for the mix-up. Let me arrange a replacement right away.',
        'Wait a minute, it’s not my fault.'
      ],
      ans: 2,
      why: 'งานบริการต้องขอโทษทันที (sincerely apologize for the mix-up) + เสนอทางแก้ (arrange a replacement) ห้ามโยนความผิดให้ลูกค้า'
    },
    {
      situation: 'เพื่อนถามความเห็นเรื่องเสื้อที่เพิ่งซื้อ แต่คุณคิดว่าสีมันดูแปลกนิดหน่อย (ติแบบรักษาน้ำใจ)',
      register: 'ปฏิเสธ/ติอ้อม ๆ (Tactful Feedback)',
      prompt: 'Friend: "Be honest—does this neon jacket suit me?"',
      options: [
        'Honestly, it looks terrible on you.',
        'It’s definitely bold, though I think the navy one complements you even better.',
        'Take it off immediately.',
        'Why would anyone buy that color?'
      ],
      ans: 1,
      why: 'การให้คำติแบบสุภาพ (Hedging/Tactful) จะชมมุมกลาง ๆ ก่อน (bold) แล้วแนะนำตัวเลือกที่ดีกว่าอย่างนุ่มนวล'
    },
    {
      situation: 'เพื่อนขอบคุณที่คุณช่วยติวภาษาอังกฤษก่อนสอบ (ตอบรับคำขอบคุณอย่างเป็นธรรมชาติ)',
      register: 'ตอบรับคำขอบคุณ (Natural Response)',
      prompt: 'Friend: "Thanks a million for walking me through those cloze questions!"',
      options: [
        'Yes, you owe me one.',
        'Anytime! Glad I could help.',
        'Never mind.',
        'Of course, I am very smart.'
      ],
      ans: 1,
      why: 'Anytime! / Don’t mention it! / My pleasure! / Glad I could help เป็นสำนวนรับคำขอบคุณ · ระวังกับดัก Never mind (แปลว่า ช่างเถอะ ใช้กับคำขอโทษหรือเรื่องที่จบไป)'
    },
    {
      situation: 'เพื่อนขอโทษที่ทำน้ำหกใส่สมุดโน้ตคุณเล็กน้อย',
      register: 'ตอบรับคำขอโทษ (Accepting Apology)',
      prompt: 'Classmate: "Oh no, I’m so sorry! I spilled water on the corner of your notebook."',
      options: [
        'You’re welcome.',
        'No worries at all—it’ll dry in a minute.',
        'My pleasure!',
        'That’s a good idea.'
      ],
      ans: 1,
      why: 'ตอบรับคำขอโทษใช้ No worries / Never mind / Don’t worry about it · ห้ามสับสนกับ You’re welcome / My pleasure (ใช้รับคำขอบคุณ!)'
    },
    {
      situation: 'เพื่อนเสนอไอเดียทำโครงงานที่คุณเห็นด้วยอย่างมาก (สำนวนเห็นด้วยเต็มที่)',
      register: 'เห็นด้วย (Strong Agreement)',
      prompt: 'Teammate: "Why don’t we interview local café owners to make our presentation more lively?"',
      options: [
        'I couldn’t agree more! That will make us stand out.',
        'I could care less about that.',
        'Suit yourself, whatever.',
        'You must be joking.'
      ],
      ans: 0,
      why: 'I couldn’t agree more! แปลว่า “เห็นด้วยอย่างที่สุด” (ระวัง! มีคำว่า couldn’t แต่ความหมายคือ เห็นด้วย 100% — กับดักยอดฮิต TGAT1!)'
    },
    {
      situation: 'ต้องการแทรกถามคำถามระหว่างที่วิทยากรกำลังสรุปประเด็น (ขัดจังหวะอย่างสุภาพ)',
      register: 'ทางการ / ขอแทรกถาม',
      prompt: 'Audience member: "_____, could you clarify the deadline for scholarship applications?"',
      options: [
        'Stop talking for a second',
        'Sorry to interrupt, but',
        'Listen to me now',
        'Hey you'
      ],
      ans: 1,
      why: 'Sorry to interrupt, but... / Excuse me for interrupting... คือวลีสุภาพมาตรฐานเวลาขอแทรกถาม'
    },
    {
      situation: 'ได้ยินข่าวดีว่าพี่สาวได้ทุนเรียนต่อต่างประเทศ',
      register: 'แสดงความยินดี (Congratulating)',
      prompt: 'Sister: "Guess what? I just got the email—I won the full scholarship!"',
      options: [
        'What a pity!',
        'That’s fantastic news! You totally deserve it.',
        'Better luck next time.',
        'I’m sorry to hear that.'
      ],
      ans: 1,
      why: 'ข่าวดีต้องตอบด้วย That’s fantastic news! / Good for you! / You totally deserve it! (ห้ามหลง What a pity = น่าเสียดาย)'
    },
    {
      situation: 'ต้องการขอให้คนแปลกหน้าช่วยถ่ายรูปให้ที่สวนสาธารณะ',
      register: 'สุภาพกับคนแปลกหน้า (Polite Request)',
      prompt: 'Tourist: "Excuse me, _____ taking a quick photo of us?"',
      options: [
        'do you want',
        'would you mind',
        'can you please',
        'will you like'
      ],
      ans: 1,
      why: 'Would you mind + V-ing (taking) = รังเกียจไหมถ้าจะช่วย... (จำแม่น ๆ: ถ้าตอบตกลงต้องตอบว่า Not at all! / No, of course not!)'
    },
    {
      situation: 'มีคนถามว่า "Would you mind if I opened the window?" แล้วคุณยินดีให้เปิดได้เลย',
      register: 'กับดัก Mind (ตอบตกลงต้องใช้ปฏิเสธ!)',
      prompt: 'Passenger: "Would you mind if I opened the window? It’s a bit stuffy."',
      options: [
        'Yes, go ahead.',
        'Not at all. Please go ahead.',
        'Yes, I mind very much, please open it.',
        'Thank you so much.'
      ],
      ans: 1,
      why: 'กับดักอันดับ 1 ของ TGAT1! Do/Would you mind...? = “คุณรังเกียจไหม” ถ้ายินดีให้ทำต้องตอบว่า Not at all / No, go ahead (ไม่รังเกียจเลย)'
    }
  ];

  function classifySpeakingRegister(text) {
    var s = String(text || '').toLowerCase();
    if (/would you mind|could you possibly|would it be possible|professor|manager|apologize|sincerely/.test(s)) {
      return { tag: 'ทางการ / สุภาพสูง', tip: 'สังเกตโครงสร้างอ้อม เช่น Would it be possible / Would you mind + V-ing' };
    }
    if (/sorry to hear|shame|pity|hard on yourself|cheer up|passed away|failed/.test(s)) {
      return { tag: 'เห็นใจ / ปลอบใจ', tip: 'เลือกคำตอบที่รับฟังความรู้สึกและให้กำลังใจ ไม่ตำหนิซ้ำ' };
    }
    if (/rain check|love to, but|afraid i can|unfortunately|busy/.test(s)) {
      return { tag: 'ปฏิเสธอ้อมอย่างสุภาพ', tip: 'ปฏิเสธแบบรักษาน้ำใจ: ชื่นชม/ขอบคุณก่อน → ให้เหตุผลสั้น ๆ' };
    }
    if (/thanks|thank you|appreciate|grateful/.test(s)) {
      return { tag: 'ตอบรับคำขอบคุณ', tip: 'ใช้ Anytime / My pleasure / Don’t mention it (ระวังอย่าใช้ Never mind)' };
    }
    if (/sorry|apolog|excuse me|spilled|late|my bad/.test(s)) {
      return { tag: 'ขอโทษ & ให้อภัย', tip: 'ตอบรับคำขอโทษใช้ No worries / Never mind / That’s alright' };
    }
    return { tag: 'บทสนทนาทั่วไป / โทนธรรมชาติ', tip: 'ดูความสัมพันธ์ผู้พูด + ประโยคก่อนหน้าและหลังช่องว่างคู่กัน' };
  }

  /* ==========================================================================
     11. TIMED READING FLUENCY (WPM × ACCURACY) + EVIDENCE LOCATOR (#11 & #13)
     ========================================================================== */
  var TIMED_PASSAGES = [
    {
      id: 'tr-1',
      title: 'Why Short Study Breaks Boost Memory',
      cefr: 'B1',
      text: 'Many high school students assume that studying for four straight hours without stopping is the fastest way to prepare for university entrance exams. However, recent neuroscience studies suggest the opposite. When learners take a brief ten-minute break after every forty-five minutes of focused review, the brain continues to replay and stabilize newly learned information in the background. Researchers call this quiet process offline consolidation. During these short pauses, stepping away from bright screens is essential. Checking social media floods working memory with unrelated images and weakens recall, whereas stretching, drinking water, or taking a short walk lets memory traces settle cleanly. As a result, students who schedule intentional breaks often remember more vocabulary and make fewer careless errors than peers who study nonstop until midnight.',
      questions: [
        {
          qtype: 'Main Idea',
          stem: 'What is the main purpose of this passage?',
          options: [
            'To argue that students should avoid university entrance exams',
            'To explain why planned screen-free breaks improve learning and memory',
            'To compare social media apps used by teenagers',
            'To prove that studying after midnight is impossible'
          ],
          ans: 1,
          evidence: 'When learners take a brief ten-minute break after every forty-five minutes of focused review, the brain continues to replay and stabilize newly learned information in the background.',
          paraphrase: 'planned screen-free breaks ↔ schedule intentional breaks + stepping away from bright screens'
        },
        {
          qtype: 'Detail',
          stem: 'According to the passage, why should students avoid checking social media during a break?',
          options: [
            'It uses too much phone battery.',
            'It fills working memory with unrelated content and hurts recall.',
            'It makes students fall asleep too quickly.',
            'It prevents them from drinking enough water.'
          ],
          ans: 1,
          evidence: 'Checking social media floods working memory with unrelated images and weakens recall, whereas stretching, drinking water, or taking a short walk lets memory traces settle cleanly.',
          paraphrase: 'fills working memory & hurts recall ↔ floods working memory & weakens recall'
        },
        {
          qtype: 'Vocab in Context',
          stem: 'The word "intentional" in the last sentence is closest in meaning to ______.',
          options: ['accidental', 'planned', 'expensive', 'exhausting'],
          ans: 1,
          evidence: 'As a result, students who schedule intentional breaks often remember more vocabulary and make fewer careless errors than peers who study nonstop until midnight.',
          paraphrase: 'schedule intentional breaks ↔ วางแผนพักอย่างตั้งใจ (planned)'
        }
      ]
    },
    {
      id: 'tr-2',
      title: 'The Rise of Urban Pocket Parks',
      cefr: 'B1+',
      text: 'In densely crowded cities where land is scarce and expensive, building massive public parks is rarely realistic. To bring nature back into daily life, urban planners are turning neglected empty lots, narrow rooftops, and unused street corners into pocket parks—miniature green spaces often smaller than a single tennis court. Despite their modest size, these tiny gardens deliver impressive benefits. Shaded benches and native trees lower surrounding street temperatures by several degrees during hot summer afternoons. Equally important, pocket parks encourage brief, friendly conversations among neighbors who might otherwise rush past one another. While critics initially worried that small parks would attract litter, cities that partner with nearby cafés and local volunteers have kept them remarkably clean and welcoming.',
      questions: [
        {
          qtype: 'Inference',
          stem: 'Why are pocket parks becoming popular in large cities?',
          options: [
            'Large plots of open land are hard to find and costly.',
            'Citizens prefer tennis courts over green spaces.',
            'Big parks are legally banned in city centers.',
            'Local cafés want to sell more trees.'
          ],
          ans: 0,
          evidence: 'In densely crowded cities where land is scarce and expensive, building massive public parks is rarely realistic.',
          paraphrase: 'hard to find and costly ↔ scarce and expensive'
        },
        {
          qtype: 'Reference',
          stem: 'What does the word "them" in the last sentence refer to?',
          options: ['critics', 'nearby cafés', 'small parks', 'local volunteers'],
          ans: 2,
          evidence: 'While critics initially worried that small parks would attract litter, cities that partner with nearby cafés and local volunteers have kept them remarkably clean and welcoming.',
          paraphrase: 'kept them clean ↔ kept small parks clean (ดูคำนามพหูพจน์ที่สอดคล้องกับความหมาย “สะอาดและน่าอยู่”)'
        },
        {
          qtype: 'Detail',
          stem: 'How have cities addressed concerns about litter in pocket parks?',
          options: [
            'By charging an entrance fee to all visitors',
            'By closing the parks during summer afternoons',
            'By collaborating with nearby businesses and community volunteers',
            'By removing all shaded benches'
          ],
          ans: 2,
          evidence: 'cities that partner with nearby cafés and local volunteers have kept them remarkably clean and welcoming.',
          paraphrase: 'collaborating with nearby businesses ↔ partner with nearby cafés'
        }
      ]
    },
    {
      id: 'tr-3',
      title: 'Why Paper Notes Still Outperform Laptops in Lectures',
      cefr: 'B2',
      text: 'Typing on a laptop allows students to record almost every word a teacher speaks, which initially sounds like a clear advantage. Yet experimental studies comparing handwritten notes with typed transcripts reveal a surprising twist. Because typing is so rapid, laptop users tend to transcribe lectures mindlessly without processing the underlying concepts. By contrast, handwriting is slower, forcing learners to listen actively, filter out minor details, and rephrase key ideas in their own words. That extra mental effort—though slightly uncomfortable in the moment—creates stronger conceptual links that pay off on inferential exam questions. Nevertheless, laptops still shine when organizing schedules or searching archived materials, suggesting that combining handwritten study notes with digital review tools offers the best of both worlds.',
      questions: [
        {
          qtype: 'Detail',
          stem: 'According to the passage, why does slower handwriting help students learn deeper?',
          options: [
            'It prevents teachers from speaking too quickly.',
            'It forces learners to summarize and rewrite ideas in their own words.',
            'It produces longer transcripts than typing.',
            'It removes the need for exam review.'
          ],
          ans: 1,
          evidence: 'By contrast, handwriting is slower, forcing learners to listen actively, filter out minor details, and rephrase key ideas in their own words.',
          paraphrase: 'summarize and rewrite ↔ filter out minor details and rephrase'
        },
        {
          qtype: 'Author Tone',
          stem: 'What is the author’s overall attitude toward laptops in studying?',
          options: [
            'Completely hostile and dismissive',
            'Balanced, recognizing both limitations and useful roles',
            'Overly enthusiastic without mentioning drawbacks',
            'Uncertain whether laptops exist in schools'
          ],
          ans: 1,
          evidence: 'Nevertheless, laptops still shine when organizing schedules or searching archived materials, suggesting that combining handwritten study notes with digital review tools offers the best of both worlds.',
          paraphrase: 'balanced ↔ ยอมรับข้อจำกัดตอนจดเลคเชอร์ แต่ชี้ข้อดีด้านจัดการตารางและค้นหาข้อมูล (best of both worlds)'
        },
        {
          qtype: 'NOT Mentioned',
          stem: 'Which of the following is NOT mentioned as a benefit of either method?',
          options: [
            'Stronger performance on inferential questions',
            'Easy searching of archived study materials',
            'Faster organization of study schedules',
            'Lower textbook costs for universities'
          ],
          ans: 3,
          evidence: 'Nevertheless, laptops still shine when organizing schedules or searching archived materials... creates stronger conceptual links that pay off on inferential exam questions.',
          paraphrase: 'ข้อ A, B, C ระบุชัดในบทความ · ข้อ D (ค่าหนังสือเรียนถูกลง) ไม่ได้กล่าวถึงเลย'
        }
      ]
    }
  ];

  function countWords(text) {
    var s = String(text || '').trim();
    if (!s) return 0;
    return s.split(/\s+/).filter(Boolean).length;
  }

  function computeWPM(wordCount, elapsedMs) {
    var words = Math.max(1, Number(wordCount) || 1);
    var mins = Math.max(0.25, (Number(elapsedMs) || 15000) / 60000);
    return Math.min(450, Math.round(words / mins));
  }

  function computeReadingEfficiency(wpm, accPct) {
    var w = Math.max(0, Number(wpm) || 0);
    var a = Math.max(0, Math.min(100, Number(accPct) || 0));
    var eff = Math.round(w * (a / 100));
    var band = w < 110
      ? 'ยังอ่านช้ากว่าเกณฑ์สอบ (เป้า 150+ WPM)'
      : (w < 145 ? 'ใกล้เกณฑ์สอบแล้ว (ดันอีกนิดให้ถึง 150 WPM)' : (w < 185 ? 'ความเร็วพร้อมสอบ TGAT1!' : 'อ่านเร็วระดับโปร!'));
    return { wpm: w, accPct: a, efficiency: eff, band: band };
  }

  function recordWpmSession(passageId, wpm, accPct) {
    var eff = computeReadingEfficiency(wpm, accPct);
    var list = safeRead(K_WPM, { history: [] });
    if (!Array.isArray(list.history)) list.history = [];
    list.history.unshift({ id: passageId, wpm: eff.wpm, accPct: eff.accPct, efficiency: eff.efficiency, at: Date.now() });
    list.history = list.history.slice(0, 20);
    safeWrite(K_WPM, list);
    return eff;
  }

  function getWpmSummary() {
    var list = safeRead(K_WPM, { history: [] });
    var h = Array.isArray(list.history) ? list.history : [];
    if (!h.length) return { count: 0, avgWpm: 0, bestWpm: 0, avgAcc: 0, latest: null };
    var avgWpm = Math.round(h.reduce(function (s, x) { return s + (x.wpm || 0); }, 0) / h.length);
    var bestWpm = h.reduce(function (m, x) { return Math.max(m, x.wpm || 0); }, 0);
    var avgAcc = Math.round(h.reduce(function (s, x) { return s + (x.accPct || 0); }, 0) / h.length);
    return { count: h.length, avgWpm: avgWpm, bestWpm: bestWpm, avgAcc: avgAcc, latest: h[0] };
  }

  function extractEvidenceSentence(passageText, stem, correctOpt) {
    var text = String(passageText || '').trim();
    if (!text) return '';
    var sents = text.split(/(?<=[.!?])\s+/).filter(Boolean);
    if (!sents.length) return '';
    var stop = { the: 1, a: 1, an: 1, is: 1, are: 1, was: 1, were: 1, to: 1, of: 1, in: 1, on: 1, for: 1, with: 1, that: 1, this: 1, and: 1, or: 1, but: 1, it: 1, they: 1, what: 1, which: 1, according: 1, passage: 1 };
    var queryWords = (String(stem || '') + ' ' + String(correctOpt || '')).toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 4 && !stop[w]; });
    var best = sents[0];
    var bestScore = -1;
    sents.forEach(function (sent) {
      var low = sent.toLowerCase();
      var score = 0;
      queryWords.forEach(function (qw) {
        if (low.indexOf(qw.slice(0, Math.min(5, qw.length))) >= 0) score += 1;
      });
      if (score > bestScore) { bestScore = score; best = sent; }
    });
    return best;
  }

  /* ==========================================================================
     12. MIXED TRAP INTERLEAVING POOL — Feature #5
     ========================================================================== */
  var INTERLEAVE_TRAPS = [
    { trap: 'Although vs Despite', cat: 'tc.connector', stem: '______ the heavy rain, the outdoor charity concert went ahead as scheduled.', options: ['Although', 'Despite', 'Because', 'Whereas'], ans: 1, why: 'หลังช่องว่างเป็นนามวลี (the heavy rain) ไม่มีกริยาแท้ → ต้องใช้ Despite / In spite of (ไม่ใช่ Although)' },
    { trap: 'Tense vs Voice', cat: 'tc.grammar', stem: 'The historical library ______ in 1924 and renovated twice since then.', options: ['built', 'was built', 'has built', 'building'], ans: 1, why: 'ห้องสมุดเป็น “ผู้ถูกสร้าง” + มีปีอดีตชัด (in 1924) → ใช้ Past Simple Passive (was built)' },
    { trap: 'S–V Agreement + Modifier', cat: 'tc.grammar', stem: 'A collection of rare photographs from northern Thailand ______ currently on display.', options: ['are', 'were', 'is', 'have'], ans: 2, why: 'ประธานหลักคือคำหน้า of (A collection = เอกพจน์) + currently → ใช้ is' },
    { trap: 'Gerund vs Infinitive', cat: 'tc.grammar', stem: 'We are looking forward to ______ your feedback on the draft proposal.', options: ['receive', 'receiving', 'received', 'be receive'], ans: 1, why: 'look forward to + V-ing (receiving) เพราะ to ตัวนี้เป็นบุพบท' },
    { trap: 'Polysemy (Subject)', cat: 'tc.vocab', stem: 'All outdoor excursions are ______ to sudden cancellation if a storm warning is issued.', options: ['subject', 'object', 'project', 'aspect'], ans: 0, why: 'be subject to = ขึ้นอยู่กับ/อาจได้รับผลกระทบจาก (ความหมายระดับสอบ ไม่ใช่ “วิชาเรียน”)' },
    { trap: 'Speaking Mind Trap', cat: 'qr.social', stem: 'Passenger: "Would you mind if I switched seats with my sister?" You (ยินดี): "______"', options: ['Yes, please do.', 'Not at all, go right ahead.', 'Yes, I’d love to.', 'Thank you very much.'], ans: 1, why: 'Would you mind...? = รังเกียจไหม · ถ้ายินดีต้องตอบปฏิเสธ Not at all!' },
    { trap: 'Word-Form POS', cat: 'tc.word-form', stem: 'The startup grew ______ after launching its free mobile study app.', options: ['rapid', 'rapidity', 'rapidly', 'rapidness'], ans: 2, why: 'ขยายกริยา grew (เติบโตอย่างไร) → ใช้ Adverb (-ly: rapidly)' },
    { trap: 'Result in vs Result from', cat: 'tc.vocab', stem: 'Poor time management often results ______ unfinished reading passages.', options: ['from', 'in', 'with', 'about'], ans: 1, why: 'result IN + ผลลัพธ์ (การอ่านไม่ทันคือผลลัพธ์)' },
    { trap: 'Participle (-ed vs -ing)', cat: 'tc.grammar', stem: '______ by the clear explanation, the students immediately solved the remaining problems.', options: ['Encouraging', 'Encouraged', 'Encourage', 'Encouragement'], ans: 1, why: 'นักเรียนเป็น “ผู้ได้รับกำลังใจ” (ถูกกระทำ) → ขึ้นต้นด้วย V3 (Encouraged)' },
    { trap: 'Confusable (Economic vs Economical)', cat: 'tc.vocab', stem: 'Taking the electric train is far more ______ than driving alone in rush-hour traffic.', options: ['economic', 'economical', 'economy', 'economist'], ans: 1, why: 'economical = ประหยัด/คุ้มค่า · ต่างจาก economic = เกี่ยวกับเศรษฐกิจ' },
    { trap: 'Connector (Unless = If not)', cat: 'tc.connector', stem: 'You will not receive the confirmation email ______ you verify your address first.', options: ['unless', 'despite', 'therefore', 'while'], ans: 0, why: 'unless = ถ้าไม่... (You won’t get it unless you verify = ถ้าไม่ยืนยันจะไม่ได้รับ)' },
    { trap: 'Speaking Agreement Idiom', cat: 'qr.social', stem: 'Friend: "I think practicing timed reading every day is the best way to boost our TGAT1 score." You (เห็นด้วยสุด ๆ): "______"', options: ['I couldn’t agree more!', 'I couldn’t care less.', 'Never mind.', 'Suit yourself.'], ans: 0, why: 'I couldn’t agree more = เห็นด้วยอย่างที่สุด (ห้ามสับสนกับ couldn’t care less = ไม่สนเลย)' }
  ];

  /* ==========================================================================
     13. DIAGNOSTIC PLACEMENT TEST (15 ITEMS · 5 MINUTES) — Feature #18
     ========================================================================== */
  var PLACEMENT_ITEMS = [
    // A2 tier (5 items)
    { tier: 'A2', part: 'speaking', stem: 'A: "Thanks so much for helping me carry these boxes!"  B: "______"', options: ['Never mind.', 'My pleasure!', 'I’m sorry.', 'Good luck!'], ans: 1, why: 'รับคำขอบคุณใช้ My pleasure! / Anytime!' },
    { tier: 'A2', part: 'tc', stem: 'There ______ two libraries and a quiet study room on the third floor.', options: ['is', 'are', 'has', 'have'], ans: 1, why: 'There are + นามพหูพจน์ (two libraries)' },
    { tier: 'A2', part: 'tc', stem: 'Yesterday evening, our class ______ a review session before the quiz.', options: ['hold', 'holds', 'held', 'holding'], ans: 2, why: 'Yesterday evening → Past Simple (V2: held)' },
    { tier: 'A2', part: 'reading', stem: 'Read: "The clinic closes at 5 p.m. on weekdays and 2 p.m. on Saturdays." When can you visit on Saturday?', options: ['At 4 p.m.', 'At 1 p.m.', 'At 6 p.m.', 'Only on Sunday'], ans: 1, why: 'วันเสาร์ปิดบ่าย 2 โมง → ไปได้ตอนบ่าย 1 โมง' },
    { tier: 'A2', part: 'vocab', stem: 'Could you please ______ a table for four people at 7 p.m.?', options: ['book', 'read', 'write', 'study'], ans: 0, why: 'book (v.) = จอง (ความหมายกริยาออกสอบบ่อยมาก)' },
    // B1 tier (5 items)
    { tier: 'B1', part: 'speaking', stem: 'A: "Would you mind lowering the volume a bit?"  B (ยินดีทำตาม): "______"', options: ['Yes, of course.', 'Not at all, sorry about that.', 'Yes, I would.', 'You’re welcome.'], ans: 1, why: 'Would you mind...? ตอบตกลงต้องใช้ Not at all' },
    { tier: 'B1', part: 'tc', stem: '______ the heavy traffic, everyone arrived at the conference hall on time.', options: ['Although', 'Because', 'Despite', 'However'], ans: 2, why: 'Despite + คำนาม/นามวลี (the heavy traffic)' },
    { tier: 'B1', part: 'tc', stem: 'The workshop gave students a ______ opportunity to practice public speaking.', options: ['value', 'valuable', 'valuably', 'valuation'], ans: 1, why: 'หน้าคำนาม opportunity ต้องเป็น Adjective (valuable)' },
    { tier: 'B1', part: 'vocab', stem: 'Lack of sleep can result ______ slower reaction times during exams.', options: ['from', 'in', 'with', 'to'], ans: 1, why: 'result IN + ผลลัพธ์' },
    { tier: 'B1', part: 'reading', stem: 'Read: "Unlike traditional textbooks, interactive quizzes force learners to retrieve answers actively." What is a key feature of interactive quizzes?', options: ['They are cheaper to print.', 'They require active memory recall.', 'They replace teachers completely.', 'They take four hours to finish.'], ans: 1, why: 'force learners to retrieve answers actively ↔ require active memory recall' },
    // B2 tier (5 items)
    { tier: 'B2', part: 'speaking', stem: 'Colleague: "We should cut the introduction so we have more time for Q&A." You (เห็นด้วยมาก): "______"', options: ['I couldn’t agree more.', 'I could care less.', 'That’s beside the point.', 'Don’t mention it.'], ans: 0, why: 'I couldn’t agree more = เห็นด้วยอย่างยิ่ง' },
    { tier: 'B2', part: 'tc', stem: 'The final schedule is ______ to change depending on weather conditions.', options: ['object', 'subject', 'project', 'inject'], ans: 1, why: 'be subject to change = อาจมีการเปลี่ยนแปลงได้' },
    { tier: 'B2', part: 'tc', stem: 'Never before ______ so many students registered for the scholarship workshop.', options: ['have', 'has', 'did', 'were'], ans: 0, why: 'Inversion หลัง Never before + ประธานพหูพจน์ (so many students) + V3 (registered) → have' },
    { tier: 'B2', part: 'vocab', stem: 'The committee reached a **unanimous** decision; every single member voted in favor of the new policy.', options: ['เสียงแตก/ไม่เห็นตรงกัน', 'เป็นเอกฉันท์ (เห็นตรงกันทุกคน)', 'เร่งรีบและผิดพลาด', 'ลับเฉพาะ'], ans: 1, why: 'every single member voted in favor → เป็นเอกฉันท์ (unanimous)' },
    { tier: 'B2', part: 'reading', stem: 'Read: "While solar costs have plunged, storing electricity overnight remains a hurdle." What can be inferred?', options: [
      'Solar panels are now more expensive than ever.',
      'Energy storage is still a challenge for solar power.',
      'Solar power works best at midnight.',
      'Nobody uses solar power anymore.'
    ], ans: 1, why: 'remains a hurdle = ยังคงเป็นอุปสรรค/ความท้าทาย (challenge)' }
  ];

  function scorePlacement(answers) {
    var ansArr = Array.isArray(answers) ? answers : [];
    var total = PLACEMENT_ITEMS.length;
    var ok = 0;
    var byTier = { A2: { k: 0, n: 0 }, B1: { k: 0, n: 0 }, B2: { k: 0, n: 0 } };
    var byPart = { speaking: { k: 0, n: 0 }, tc: { k: 0, n: 0 }, reading: { k: 0, n: 0 }, vocab: { k: 0, n: 0 } };
    PLACEMENT_ITEMS.forEach(function (it, i) {
      byTier[it.tier].n += 1;
      byPart[it.part].n += 1;
      if (ansArr[i] === it.ans) {
        ok += 1;
        byTier[it.tier].k += 1;
        byPart[it.part].k += 1;
      }
    });
    var pct = Math.round((ok / total) * 100);
    var cefr = 'A2';
    var startUnit = 1;
    var advice = 'แนะนำเริ่มบทที่ 1 แบบเต็มระบบ ปูฐานโครงสร้าง + คำหลายความหมาย A1–A2+ ให้แน่นก่อน';
    if (ok >= 13) {
      cefr = 'B1+ / B2';
      startUnit = 13;
      advice = 'พื้นฐาน A1–A2+ แข็งแรงมาก! แนะนำ Fast-Track เฟส 1 (ใช้ Pre-Check ข้ามคำง่าย) แล้วอัดเต็มเฟส 2–3 + Boss & Timed Reading';
    } else if (ok >= 10) {
      cefr = 'B1 กลาง';
      startUnit = 7;
      advice = 'พื้นฐานหลักผ่านแล้ว แนะนำ Fast-Track บท 1–6 (ทำ Pre-Check 15 วิ) แล้วลุยเต็มที่ตั้งแต่บทที่ 7 เป็นต้นไป';
    } else if (ok >= 7) {
      cefr = 'A2+ / B1 ต้น';
      startUnit = 1;
      advice = 'อยู่ในช่วงเปลี่ยนผ่าน A2+→B1 (ตรงเป้าหลักสูตรนี้พอดี!) แนะนำเริ่มบทที่ 1 คู่กับ Pre-Check และ Clarity Drill คำหลายความหมาย';
    }
    var weakestPart = Object.keys(byPart).sort(function (a, b) {
      var pa = byPart[a].n ? byPart[a].k / byPart[a].n : 1;
      var pb = byPart[b].n ? byPart[b].k / byPart[b].n : 1;
      return pa - pb;
    })[0];

    var result = {
      score: ok,
      total: total,
      pct: pct,
      cefr: cefr,
      startUnit: startUnit,
      advice: advice,
      weakestPart: weakestPart,
      byTier: byTier,
      byPart: byPart,
      at: Date.now()
    };
    safeWrite(K_PLACEMENT, result);
    return result;
  }

  function getPlacementResult() {
    var r = safeRead(K_PLACEMENT, null);
    return (r && r.total) ? r : null;
  }

  /* ==========================================================================
     14. WEEKLY FORGETTING-CURVE RESCUE & 7-DAY FINAL TAPER (#19 & #20)
     ========================================================================== */
  function buildWeeklyRescuePlan(hubState, fuzzyList) {
    var s = hubState || {};
    var nowMs = Date.now();
    var DAY = 86400000;
    var dueWords = [];
    Object.keys(s.words || {}).forEach(function (w) {
      var r = s.words[w];
      if (!r || typeof r !== 'object') return;
      var overdue = (r.due || 0) <= nowMs + 2 * DAY;
      var fragile = (r.k || 0) <= 2 || (r.l || 0) > 0;
      if (overdue || fragile) {
        dueWords.push({ w: w, urgency: ((r.l || 0) * 3) + (overdue ? 2 : 0) + (r.k === 0 ? 2 : 0) });
      }
    });
    dueWords.sort(function (a, b) { return b.urgency - a.urgency; });

    var fuzzyWords = (Array.isArray(fuzzyList) ? fuzzyList : []).map(function (f) { return f.w; }).filter(Boolean);
    var seen = {};
    var combined = [];
    fuzzyWords.concat(dueWords.map(function (x) { return x.w; })).forEach(function (w) {
      var k = normKey(w);
      if (!k || seen[k]) return;
      seen[k] = true;
      combined.push(w);
    });

    var weakConcepts = Object.keys(s.concepts || {}).map(function (c) {
      var r = s.concepts[c];
      if (!r || !r.a) return null;
      return { c: c, acc: Math.round((r.k / r.a) * 100), a: r.a };
    }).filter(function (x) { return x && x.acc < 75; }).sort(function (a, b) { return a.acc - b.acc; }).slice(0, 5);

    return {
      rescueWords: combined.slice(0, 15),
      rescueCount: combined.slice(0, 15).length,
      weakConcepts: weakConcepts,
      ready: combined.length > 0 || weakConcepts.length > 0
    };
  }

  function buildFinalTaperBrief(hubState, fuzzyList, cbmSum, autopsySum, roiData, daysLeft) {
    var s = hubState || {};
    var cbm = cbmSum || getCbmSummary();
    var auto = autopsySum || getAutopsySummary();
    var roi = roiData || computeBlueprintROI(s, 75);
    var dLeft = Number.isFinite(Number(daysLeft)) ? Number(daysLeft) : 7;

    var topErrors = Object.values(s.errors || {})
      .filter(function (e) { return e && e.wrong > 0; })
      .sort(function (a, b) { return (b.wrong || 0) - (a.wrong || 0); })
      .slice(0, 8);

    var schedule = [
      { day: 'D-7', focus: 'ซ่อมจุดอ่อน ROI อันดับ 1 (' + ((roi.topRoi[0] && roi.topRoi[0].title) || 'Speaking') + ') + Clarity Drill', mins: 45 },
      { day: 'D-6', focus: 'จำลองสอบจับเวลา 60 นาทีเต็ม (คุมจังหวะ Speaking 45 วิ / Reading 65 วิ)', mins: 60 },
      { day: 'D-5', focus: 'ผ่าข้อผิดจากรอบจำลอง + ฝึก Mixed Trap Interleaving 20 ข้อ', mins: 45 },
      { day: 'D-4', focus: 'Timed Reading Fluency 3 บท (ดันความเร็ว ≥150 WPM) + Word-Form & Collocation', mins: 45 },
      { day: 'D-3', focus: 'เก็บตก Speaking Register & Indirect Idioms (เก็บเต็ม 50% คะแนน Speaking)', mins: 40 },
      { day: 'D-2', focus: 'อ่านทวนแผ่นสรุปกับดักแปลไทย + คำ Fuzzy ที่เหลือ (ห้ามอัดเนื้อหาใหม่)', mins: 30 },
      { day: 'D-1', focus: 'พักสมอง นอนให้พอ 8 ชม. อ่านผ่านตาเฉพาะ Danger List 10 นาทีพอ', mins: 10 }
    ];

    return {
      isExamWeek: dLeft <= 7,
      daysLeft: dLeft,
      projectedScore: roi.projectedScore,
      targetScore: roi.targetScore,
      topRoi: roi.topRoi.slice(0, 2),
      dangerItems: (cbm.dangerItems || []).slice(0, 8),
      fuzzyWords: (Array.isArray(fuzzyList) ? fuzzyList : []).slice(0, 10),
      topErrors: topErrors,
      topAutopsy: auto.topReason,
      l1Traps: THAI_L1_TRAPS.slice(0, 6),
      schedule: schedule
    };
  }

  /* ==========================================================================
     15. MICRO-SESSION TRACKER (10-Minute Habit Mode) — Feature #17
     ========================================================================== */
  function recordMicroSession(unitNo, cardsDone, okCount) {
    var st = safeRead(K_MICRO, { totalSessions: 0, byUnit: {}, lastAt: 0 });
    st.totalSessions = (st.totalSessions || 0) + 1;
    st.byUnit = st.byUnit || {};
    st.byUnit[unitNo] = (st.byUnit[unitNo] || 0) + 1;
    st.lastAt = Date.now();
    st.lastCards = Number(cardsDone) || 0;
    st.lastOk = Number(okCount) || 0;
    safeWrite(K_MICRO, st);
    return st;
  }

  function getMicroStats() {
    return safeRead(K_MICRO, { totalSessions: 0, byUnit: {}, lastAt: 0 });
  }

  /* ==========================================================================
     16. SILENT BEHAVIORAL AUTOPILOT & ZERO-CLICK ROOT-CAUSE ENGINE (v56.4)
     Passively observes answer behavior (elapsed time, distractor morphology,
     choice elimination, confidence, and category) to automatically classify
     root causes, mutate the Clarity Queue, and build adaptive repair cards
     for the next lesson without requiring a single button click from the learner.
     ========================================================================== */
  var K_AUTOPILOT = 'tgat1_autopilot_state_v1';

  function freshAutopilotState() {
    return {
      enabled: true,
      observedTotal: 0,
      observedMisses: 0,
      lastAutoReason: null, // { id, label, short, detail, word, cat, at }
      activePrescription: {
        focusPart: 'speaking',
        focusReason: 'vocab',
        injectWords: [],
        injectCats: ['qr.social', 'tc.vocab'],
        pacingMode: 'normal',
        summaryText: 'ระบบจัดคิวอัตโนมัติพร้อมทำงาน · สังเกตจุดพลาดและปรับสัดส่วนโจทย์ในบทเรียนให้เองเงียบๆ',
        source: 'local',
        updatedAt: 0
      },
      lastAiSyncAt: 0,
      lastAiSyncMilestone: 0,
      recentLog: [] // latest 6 silent adjustments
    };
  }

  function getAutopilotState(override) {
    var base = freshAutopilotState();
    var stored = override || safeRead(K_AUTOPILOT, {});
    var st = Object.assign({}, base, stored || {});
    st.activePrescription = Object.assign({}, base.activePrescription, (stored && stored.activePrescription) || {});
    if (!Array.isArray(st.activePrescription.injectWords)) st.activePrescription.injectWords = [];
    if (!Array.isArray(st.activePrescription.injectCats)) st.activePrescription.injectCats = [];
    if (!Array.isArray(st.recentLog)) st.recentLog = [];
    return st;
  }

  function pushAutopilotLog(st, text, kind) {
    var msg = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 180);
    if (!msg) return;
    var list = Array.isArray(st.recentLog) ? st.recentLog.slice() : [];
    if (list[0] && list[0].text === msg) return;
    list.unshift({
      text: msg,
      kind: kind || 'auto',
      at: Date.now()
    });
    st.recentLog = list.slice(0, 6);
  }

  function looksMorphologicalPair(a, b) {
    var s1 = String(a || '').trim().toLowerCase().replace(/[^a-z]/g, '');
    var s2 = String(b || '').trim().toLowerCase().replace(/[^a-z]/g, '');
    if (s1.length < 4 || s2.length < 4 || s1 === s2) return false;
    var prefixLen = Math.min(4, s1.length, s2.length);
    if (s1.slice(0, prefixLen) !== s2.slice(0, prefixLen)) return false;
    var sufRx = /(tion|sion|ment|ness|ity|ance|ence|ive|ous|ful|less|able|ible|al|ic|ly|ed|ing|er|or|ist)$/;
    return sufRx.test(s1) || sufRx.test(s2);
  }

  function inferRootCauseAutomatically(payload) {
    var p = payload || {};
    var cat = String(p.cat || p.category || '').toLowerCase();
    var sec = Math.max(1, Number(p.elapsedSec) || 15);
    var elimCount = Math.max(0, Number(p.elimCount) || 0);
    var isLongReading = Boolean(p.isLongReading) || /^rc\./.test(cat);
    var selectedText = String(p.selectedText || '').trim();
    var answerText = String(p.answerText || '').trim();
    var stem = String(p.stem || '').trim();
    var mode = String(p.mode || '').toLowerCase();

    var reasonId = 'vocab';
    var detail = 'จำความหมายรองหรือคู่คำในบริบทนี้ยังไม่แม่น ระบบดึงเข้าคิวซ่อมอัตโนมัติแล้ว';

    // 1. Careless / Rushed response without choice elimination
    var rushThreshold = isLongReading ? 8 : 5;
    if (sec <= rushThreshold && elimCount === 0 && p.conf !== 'guess') {
      reasonId = 'careless';
      detail = 'ตอบเร็วเกินไป (' + sec + ' วิ) โดยไม่ตัดช้อยส์หลอก ระบบจะแทรกโจทย์ฝึกสติตัดตัวลวงให้';
    }
    // 2. Grammar / POS / Word-Form / Sentence structure
    else if (
      mode === 'wordform' ||
      /word-form|pos|suffix|grammar|structure|tense|voice|clause|s-v|agreement|inversion|tag|gerund|participle|modal|relative|conditional/.test(cat) ||
      looksMorphologicalPair(selectedText, answerText)
    ) {
      reasonId = 'grammar';
      detail = 'สับสนโครงสร้างประโยคหรือรูปคำ (POS/Suffix) ระบบจะแทรกโจทย์ผ่าโครงสร้างให้ในบทถัดไป';
    }
    // 3. Context / Register / Tone / Discourse connector / Reading inference
    else if (
      mode === 'speaking' ||
      mode === 'context' ||
      /^(qr|sc|lc|conv)|speaking|register|tone|inference|purpose|attitude|connector|frame|discourse|main|detail/.test(cat) ||
      /\b(however|although|despite|moreover|therefore|whereas|unless|otherwise|meanwhile)\b/i.test(selectedText + ' ' + answerText)
    ) {
      reasonId = 'context';
      detail = 'ตีความบริบท น้ำเสียง หรือตัวเชื่อมคลาดเคลื่อน ระบบจะแทรกโจทย์จับสัญญาณบริบทให้';
    }
    // 4. Vocabulary / Polysemy / Collocation / Phrasal verb
    else {
      reasonId = 'vocab';
      if (p.word) {
        detail = 'พลาดคำว่า “' + p.word + '” ในบริบทข้อสอบ ระบบส่งเข้าคิวทบทวนและเตรียมแทรกในบทเรียนให้แล้ว';
      } else if (stem) {
        detail = 'พลาดศัพท์/สำนวนสำคัญในข้อนี้ ระบบบันทึกเพื่อดึงโจทย์คู่คำใกล้เคียงมาซ้ำให้';
      }
    }

    var meta = AUTOPSY_REASONS[reasonId] || AUTOPSY_REASONS.vocab;
    return {
      id: reasonId,
      label: meta.label,
      short: meta.short,
      detail: detail,
      sec: sec
    };
  }

  function recomputeAutopilotPrescription(st, win) {
    var g = win || W || {};
    var cur = st || getAutopilotState();
    var hub = g.TGAT1Hub || null;
    var opt = g.TGAT1HubOpt || null;
    var hubState = (hub && typeof hub.state === 'function') ? (hub.state() || {}) : {};
    var autoSum = getAutopsySummary();
    var cbmSum = getCbmSummary();
    var paceSum = getPacingSummary();
    var roi = computeBlueprintROI(hubState, 75);
    var fuzzyList = (opt && typeof opt.getFuzzyList === 'function') ? (opt.getFuzzyList() || []) : [];

    var topCause = (autoSum && autoSum.topReason) ? autoSum.topReason.id : (cur.lastAutoReason ? cur.lastAutoReason.id : 'vocab');
    var topRoiItem = (roi && roi.topRoi && roi.topRoi[0]) ? roi.topRoi[0] : null;
    var focusPart = (roi && roi.speakingPts < roi.readingPts) ? 'speaking' : 'reading';

    // Collect top words to silently weave into the next lesson
    var injectWords = [];
    var seenW = {};
    function addW(w) {
      var cl = String(w || '').trim();
      var k = cl.toLowerCase();
      if (!cl || cl.length > 36 || seenW[k]) return;
      seenW[k] = true;
      injectWords.push(cl);
    }
    if (cur.lastAutoReason && cur.lastAutoReason.word) addW(cur.lastAutoReason.word);
    (cbmSum.dangerItems || []).slice(0, 4).forEach(function (d) {
      if (d && d.label && /^[a-zA-Z\s'-]{2,28}$/.test(d.label)) addW(d.label);
    });
    fuzzyList.slice(0, 5).forEach(function (f) { if (f && f.w) addW(f.w); });

    // Collect top categories to silently weave into the next lesson
    var injectCats = [];
    var seenC = {};
    function addC(c) {
      var cl = String(c || '').trim();
      if (!cl || seenC[cl]) return;
      seenC[cl] = true;
      injectCats.push(cl);
    }
    if (cur.lastAutoReason && cur.lastAutoReason.cat) addC(cur.lastAutoReason.cat);
    if (topCause === 'grammar') addC('tc.grammar');
    else if (topCause === 'context') addC(focusPart === 'speaking' ? 'qr.social' : 'rc.inference');
    else if (topCause === 'careless') addC('tc.vocab');
    if (topRoiItem && topRoiItem.cats && topRoiItem.cats[0]) addC(topRoiItem.cats[0]);

    var slowPacing = Boolean(paceSum && paceSum.slowest && paceSum.slowest.avgSec > paceSum.slowest.targetSec + 15);
    var pacingMode = slowPacing ? 'pace-guard' : 'normal';

    var reasonTh = (AUTOPSY_REASONS[topCause] && AUTOPSY_REASONS[topCause].short) || 'คลังศัพท์';
    var roiTh = topRoiItem ? topRoiItem.title : 'Speaking & Reading';
    var summaryParts = ['เน้นซ่อม ' + reasonTh];
    if (injectWords.length) summaryParts.push('แทรกคำไม่ชัวร์ ' + injectWords.length + ' คำ (' + injectWords.slice(0, 3).join(', ') + ')');
    summaryParts.push('ดึงคะแนนพาร์ต ' + roiTh);
    if (slowPacing) summaryParts.push('ปรับโหมดกระชับคุมเวลาต่อข้อ');

    cur.activePrescription = {
      focusPart: focusPart,
      focusReason: topCause,
      injectWords: injectWords.slice(0, 4),
      injectCats: injectCats.slice(0, 3),
      pacingMode: pacingMode,
      summaryText: 'จัดคิวอัตโนมัติแล้ว: ' + summaryParts.join(' · '),
      source: cur.activePrescription && cur.activePrescription.source === 'gemini' ? 'gemini' : 'local',
      updatedAt: Date.now()
    };
    return cur.activePrescription;
  }

  function observeQuestionOutcome(payload, win) {
    var g = win || W || {};
    var p = payload || {};
    var ok = !!p.ok;
    var cat = String(p.cat || p.category || 'tc.vocab');
    var elapsedSec = Math.max(1, Math.round(Number(p.elapsedSec) || 12));
    var conf = (p.conf === 'sure' || p.conf === 'unsure' || p.conf === 'guess') ? p.conf : 'unsure';
    var word = String(p.word || '').trim();

    var paceRes = recordPace(cat, elapsedSec);
    var cbmRes = p.skipCbm ? null : recordCbm({
      ok: ok,
      conf: conf,
      label: word || p.label || String(p.stem || '').slice(0, 48),
      cat: cat,
      why: p.why || ''
    });

    var st = getAutopilotState();
    st.observedTotal = (st.observedTotal || 0) + 1;

    var autoCause = null;
    if (!ok) {
      st.observedMisses = (st.observedMisses || 0) + 1;
      autoCause = inferRootCauseAutomatically({
        cat: cat,
        elapsedSec: elapsedSec,
        elimCount: p.elimCount || 0,
        conf: conf,
        word: word,
        stem: p.stem || '',
        selectedText: p.selectedText || '',
        answerText: p.answerText || '',
        mode: p.mode || '',
        isLongReading: p.isLongReading
      });
      recordAutopsy(autoCause.id, { cat: cat, word: word });
      st.lastAutoReason = {
        id: autoCause.id,
        label: autoCause.label,
        short: autoCause.short,
        detail: autoCause.detail,
        word: word,
        cat: cat,
        at: Date.now()
      };

      // Silently queue missed or high-confidence-wrong word into Clarity Queue
      if (word && g.TGAT1HubOpt && typeof g.TGAT1HubOpt.markFuzzy === 'function') {
        g.TGAT1HubOpt.markFuzzy(word, 'Autopilot ตรวจพบจุดพลาด (' + autoCause.short + ') · จัดเข้าคิวทบทวนอัตโนมัติ');
      }
      pushAutopilotLog(
        st,
        'จับสาเหตุอัตโนมัติ: ' + autoCause.short + (word ? ' (“' + word + '”)' : '') + ' · ปรับคิวโจทย์ถัดไปให้แล้ว',
        'miss'
      );
    } else if (word && elapsedSec > 38 && g.TGAT1HubOpt && typeof g.TGAT1HubOpt.markFuzzy === 'function') {
      // Answered right, but took >38s on a vocab item -> fragile fluency, silently reinforce
      g.TGAT1HubOpt.markFuzzy(word, 'Autopilot พบว่าใช้เวลาคิดนาน (' + elapsedSec + ' วิ) · ดึงมาซ้อมความไวเพิ่ม');
    }

    recomputeAutopilotPrescription(st, g);
    safeWrite(K_AUTOPILOT, st);

    // Trigger silent background Gemini Autopilot check if milestone reached (non-blocking)
    try {
      if (g.TGAT1AIAgent && typeof g.TGAT1AIAgent.maybeRunSilentAutopilot === 'function') {
        g.TGAT1AIAgent.maybeRunSilentAutopilot(g, false);
      }
    } catch (_) {}

    return {
      ok: ok,
      pace: paceRes,
      cbm: cbmRes,
      autoCause: autoCause,
      prescription: st.activePrescription
    };
  }

  function recordAutopilotAdjustment(summaryText, meta) {
    var st = getAutopilotState();
    var m = meta || {};
    if (summaryText) {
      st.activePrescription.summaryText = String(summaryText).replace(/\s+/g, ' ').trim().slice(0, 200);
    }
    if (m.source) st.activePrescription.source = m.source;
    if (Array.isArray(m.injectWords) && m.injectWords.length) {
      st.activePrescription.injectWords = m.injectWords.slice(0, 4);
    }
    st.activePrescription.updatedAt = Date.now();
    if (m.aiSynced) {
      st.lastAiSyncAt = Date.now();
      st.lastAiSyncMilestone = st.observedTotal || 0;
    }
    pushAutopilotLog(st, st.activePrescription.summaryText, m.source || 'auto');
    safeWrite(K_AUTOPILOT, st);
    return st;
  }

  var api = {
    // 1. CBM
    classifyCbm: classifyCbm,
    recordCbm: recordCbm,
    getCbmSummary: getCbmSummary,
    // 2. Autopsy
    AUTOPSY_REASONS: AUTOPSY_REASONS,
    recordAutopsy: recordAutopsy,
    getAutopsySummary: getAutopsySummary,
    // 3. Pacing
    PACING_TARGETS: PACING_TARGETS,
    resolvePacingPart: resolvePacingPart,
    evaluatePace: evaluatePace,
    recordPace: recordPace,
    getPacingSummary: getPacingSummary,
    // 4. Blueprint & ROI
    BLUEPRINT_PARTS: BLUEPRINT_PARTS,
    SUBTYPE_BLUEPRINT: SUBTYPE_BLUEPRINT,
    computeBlueprintROI: computeBlueprintROI,
    // 5. Thai L1 Shield
    THAI_L1_TRAPS: THAI_L1_TRAPS,
    getL1TrapsForChapter: getL1TrapsForChapter,
    // 6. Sentence X-Ray
    analyzeSentenceXRay: analyzeSentenceXRay,
    // 7-10. Curated Labs Data
    WORD_FORM_ITEMS: WORD_FORM_ITEMS,
    COLLOCATION_CHUNKS: COLLOCATION_CHUNKS,
    getCollocationsForWord: getCollocationsForWord,
    CONTEXT_GUESS_ITEMS: CONTEXT_GUESS_ITEMS,
    SPEAKING_TONE_ITEMS: SPEAKING_TONE_ITEMS,
    classifySpeakingRegister: classifySpeakingRegister,
    // 11. Timed Reading + Evidence
    TIMED_PASSAGES: TIMED_PASSAGES,
    countWords: countWords,
    computeWPM: computeWPM,
    computeReadingEfficiency: computeReadingEfficiency,
    recordWpmSession: recordWpmSession,
    getWpmSummary: getWpmSummary,
    extractEvidenceSentence: extractEvidenceSentence,
    // 12. Interleaving
    INTERLEAVE_TRAPS: INTERLEAVE_TRAPS,
    // 13. Placement
    PLACEMENT_ITEMS: PLACEMENT_ITEMS,
    scorePlacement: scorePlacement,
    getPlacementResult: getPlacementResult,
    // 14. Weekly Rescue & Final Taper
    buildWeeklyRescuePlan: buildWeeklyRescuePlan,
    buildFinalTaperBrief: buildFinalTaperBrief,
    // 15. Micro-Session
    recordMicroSession: recordMicroSession,
    getMicroStats: getMicroStats,
    // 16. Silent Autopilot & Auto Root-Cause Inference
    inferRootCauseAutomatically: inferRootCauseAutomatically,
    observeQuestionOutcome: observeQuestionOutcome,
    getAutopilotState: getAutopilotState,
    recomputeAutopilotPrescription: recomputeAutopilotPrescription,
    recordAutopilotAdjustment: recordAutopilotAdjustment
  };

  if (W) W.TGAT1HubScience = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
