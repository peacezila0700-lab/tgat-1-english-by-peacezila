/* v55.4.0 · Floating "Ask AI" Tutor & Selection Translate/Explain (Gemini Free Tier AQ/AIza Key).
   - Works on every screen (auto-hides during timed Mock Exams so real test simulation stays clean).
   - Long-press / highlight any English word or sentence -> 1-tap "✨ แปล/ถาม AI" bar appears.
   - Shares the learner's own local Gemini key (tgat1_gemini_key_v1) with Sentence Studio & Learning Hub.
   - Zero hardcoded secrets, 100% CSP-safe (no inline handlers), XSS-escaped, supports AQ. keys via x-goog-api-key.
   - v55.4.1 hotfix: ทุกคำขอมี timeout · retry แบบ exponential backoff เมื่อเจอ 429/408/5xx · โมเดลหลักคิวเต็ม (503)
     จะสลับไปโมเดลสำรองเองแทนที่จะล้มทันที · ไม่ส่ง temperature (รุ่นใหม่ไม่รับแล้ว) และขอ thinking ระดับต่ำเพื่อลดความช้า
   - speed-up: คำตอบแสดงแบบ streaming ทีละคำ (ไม่ต้องรอคำตอบครบ) · โมเดลเริ่มต้นคือตัวเร็วสุด · สั่งตอบสั้น
     · คำทักทายตอบจากเครื่องทันที · จำคำตอบที่เคยถามไว้ในเครื่อง · แสดงเวลาที่ใช้จริง */
(function () {
  'use strict';
  var W = window, D = document;
  var KEY_STORE = 'tgat1_gemini_key_v1';
  var MODEL_STORE = 'tgat1_gemini_model_v1';
  var CACHE_STORE = 'tgat1_askai_cache_v1';
  if (W.TGAT1AskAI) return;

  /* ---- resilience knobs ---- */
  var REQUEST_TIMEOUT_MS = 20000;   /* โหมดไม่ stream: สูงสุดต่อ 1 ครั้งที่ยิง */
  var FIRST_TOKEN_MS = 12000;       /* stream: ถ้ายังไม่ได้คำแรกในเวลานี้ → ตัดแล้วสลับโมเดล */
  var IDLE_MS = 15000;              /* stream: ข้อมูลหยุดไหลนานเกินนี้ → ตัด */
  var TOTAL_BUDGET_MS = 60000;      /* สูงสุดต่อ 1 คำถาม (ทุกโมเดลรวมกัน) */
  var MAX_ATTEMPTS = 2;             /* ต่อโมเดล */
  var BACKOFF_BASE_MS = 1000;
  var MAX_OUTPUT_TOKENS = 900;      /* ค่าเริ่มต้นถ้าโมเดลไม่ได้กำหนดเอง · thinking tokens นับรวมในเพดานนี้ด้วย */
  var CACHE_MAX = 40;               /* จำคำตอบล่าสุดไว้ในเครื่อง (เฉพาะเครื่องนี้) */
  var CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

  /* โมเดลที่ใช้ได้จริงกับ Google AI Free Tier · ลำดับในลิสต์ = ลำดับ fallback: ตัวเร็วสุดขึ้นก่อน */
  var MODELS = [
    { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite (เร็วสุด · ฟรี)', thinking: 'MINIMAL', maxTokens: 900 },
    { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (ฉลาดขึ้น · ฟรี)', thinking: 'LOW', maxTokens: 1500 },
  ];
  var noThinking = false;           /* ถ้า API ปฏิเสธ thinkingConfig ให้ปิดไปเลยในรอบนี้ */

  /* สรุปความรู้ทั้งหมดของแอป + หลักการสอบ TGAT1 + คำสั่งตอบไว (สั้นตรงประเด็น อ่านจบในแชทเล็กๆ ทันที) */
  var SYSTEM_PROMPT = 'คุณคือพี่ติวภาษาอังกฤษ TGAT1 ประจำแอป TGAT1 English Studio ตอบภาษาไทยเป็นกันเอง ถูกหลักภาษา และตรงประเด็นทันที\n' +
    'กติกาการตอบ:\n' +
    '- คำถามคำศัพท์ ประโยค หรือข้อสงสัยทั่วไป: ตอบให้สั้นที่สุด ไม่เกิน 4 บรรทัด (คำแปลไทยตรงบริบท / หลักแกรมม่า-จุดออกสอบ / ตัวอย่าง 1 ประโยค)\n' +
    '- คำถามเกี่ยวกับโจทย์หรือบทเรียนบนหน้าจอที่ผู้ใช้เปิดอยู่: ตอบตรงจุดโดยอ้างอิงจาก [บริบทหน้าจอปัจจุบัน] ที่แนบให้ด้านล่าง ไม่ต้องขอให้ผู้ใช้ก๊อปโจทย์ซ้ำ สรุปสั้นๆ 3 ข้อ: 1) คำตอบ/หลักที่ถูกต้อง 2) จุดหลอกหรือข้อควรระวัง 3) เคล็ดลับจำ 1 บรรทัด (ห้ามเปลี่ยนเฉลยถ้าแอปแสดงเฉลยไว้แล้ว)\n' +
    '- ห้ามใช้ **, ## หรือ Markdown หนักๆ ใช้ข้อความธรรมดาและไม่เกริ่นนำหรือสรุปเยิ่นเย้อ\n' +
    'ภาพรวมเนื้อหาทั้งหมดในแอปนี้ (ใช้ตอบได้ทันทีไม่ต้องถามซ้ำ):\n' +
    '- โครงสร้างข้อสอบ TGAT1 (60 ข้อ · 60 นาที แบ่ง 2 ส่วนใหญ่): 1) Speaking (30 ข้อ): ถาม–ตอบสั้น Question–Response 10 ข้อ, บทสนทนาสั้น 10 ข้อ, บทสนทนายาว 10 ข้อ (วัดมารยาทสังคม น้ำเสียง สำนวน idioms และการตอบตรงสถานการณ์) 2) Reading & Grammar (30 ข้อ): เติมบทความ Text Completion 15 ข้อ (วัด Part of Speech, Tense/Voice, Connector, Collocation, S–V Agreement), อ่านจับใจความ Reading Comprehension 15 ข้อ (วัด Main Idea, Detail, Inference, Pronoun Ref, Vocab in Context, Tone/Purpose)\n' +
    '- 6 เฟสในเมนู "เรียน" (36 บท): 1) โครงสร้างประโยค (S+V, ส่วนขยาย, Modifier, Prep) 2) กริยา-Tense-Voice-Modal 3) ประโยคซ้อน (Relative, Adverb, Conjunction, Conditionals, Gerund/Inf) 4) Speaking & Idioms (มารยาท, Request/Refusal, Idiom 80 สำนวน) 5) เติมบทความ & อ่านจับใจความ (Skim/Scan, Clause, Reference, Inference) 6) ตะลุยข้อสอบ & ปิดจุดอ่อน\n' +
    '- เมนูหลักอื่นในแอป: แกรมมาร์ (คู่มือ 20 หัวข้อหลัก + 588 ข้อฝึกแยก 27 ตระกูล Grammar/Speaking/Reading + เติมบทความ 8 เรื่อง + คำสับสน/รากศัพท์), คำศัพท์ (คลัง 4,021 คำเรียงความถี่ข้อสอบ + ทวนอัจฉริยะ FSRS + แฟลชการ์ด + แยกชนิดคำ + แต่งประโยค), ข้อสอบ (Mock Exam จับเวลา 20 ชุด + แถบ Dynamic Island บนจอ + Speaking Trainer มีโหมดฟังอย่างเดียวและเสียงอ่าน + ทวนข้อผิด), อ่าน (22 บทอ่าน 250–400 คำ + โหมดกระดาษ Sepia + ไฮไลต์หลักฐาน), เกม (Vocab Boost 80 ตระกูลคำศัพท์, Word Sprint, Reply Rush, Sentence Studio ตรวจแต่งประโยค), สถิติ/โปรไฟล์/ตั้งค่า (Simulator จำลองคะแนน TGAT1, แผนโค้งสุดท้าย 7 วัน, วิเคราะห์ความแม่นยำ 5 พาร์ต, ธีมสี/Accent, แถบแท็บล่าง Liquid Glass, ตั้งค่าคีย์และโมเดล Gemini)';

  /* คำทักทาย/คำขอบคุณภาษาไทย ตอบจากเครื่องทันที ไม่ต้องเสียเวลาเรียก AI
     (เฉพาะคำไทยเท่านั้น — คำอังกฤษเดี่ยว ๆ เช่น hello, yes ต้องส่งให้ AI แปล เพราะผู้ใช้อาจถามความหมาย) */
  var QUICK = [
    { keys: ['สวัสดี', 'สวัสดีครับ', 'สวัสดีค่ะ', 'สวัสดีคะ', 'สวัสดีจ้า', 'สวัสดีฮะ', 'สวัสดีนะ', 'หวัดดี', 'หวัดดีครับ', 'หวัดดีค่ะ'],
      text: 'สวัสดี 👋 พิมพ์คำศัพท์ ประโยค หรือข้อสงสัยภาษาอังกฤษมาได้เลย เช่น "คำนี้แปลว่าอะไร" หรือ "ทำไมประโยคนี้ใช้ tense นี้"' },
    { keys: ['เป็นไง', 'เป็นไงบ้าง', 'สบายดีไหม', 'สบายดีมั้ย'],
      text: 'สบายดี พร้อมช่วยติวภาษาอังกฤษเสมอ 🙂 มีคำศัพท์หรือประโยคไหนอยากให้ช่วยดูไหม' },
    { keys: ['ขอบคุณ', 'ขอบคุณครับ', 'ขอบคุณค่ะ', 'ขอบคุณคะ', 'ขอบใจ', 'ขอบใจครับ', 'ขอบใจค่ะ'],
      text: 'ยินดี 😊 ถ้ามีคำศัพท์หรือประโยคไหนสงสัยอีก พิมพ์มาได้เลย' },
    { keys: ['โอเค', 'โอเคครับ', 'โอเคค่ะ', 'เค', 'ครับ', 'ค่ะ', 'คะ', 'จ้า', 'ได้', 'ได้ครับ', 'ได้ค่ะ', 'ใช่', 'ไม่', 'ไม่ใช่'],
      text: 'รับทราบ 🙂 ถ้าอยากถามอะไรเพิ่ม พิมพ์มาได้เลย' },
    { keys: ['ลาก่อน', 'บ๊ายบาย', 'บาย', 'ไปละ', 'ไปก่อน'],
      text: 'ลาก่อน 👋 โชคดีกับการสอบ TGAT1 นะ' },
  ];
  function normalize(s) {
    return String(s || '').toLowerCase().replace(/[\s\u200b.,!?;:()"'“”‘’\-–—~*_\/\\]+/g, '');
  }
  function quickReply(q) {
    var n = normalize(q);
    if (!n || n.length > 24) return '';
    for (var i = 0; i < QUICK.length; i++) if (QUICK[i].keys.indexOf(n) >= 0) return QUICK[i].text;
    return '';
  }

  /* ---- smart live screen + learner digest (ไม่ต้องให้ผู้ใช้ก๊อปวางเอง) ---- */
  var PAGE_TH = {
    home: 'หน้าแรก (ภาพรวมเส้นทาง 48 บทและภารกิจวันนี้)',
    hub: 'เรียน (Learning Hub 48 บท: 36 บทหลัก + 12 บทพิเศษ)',
    grammar: 'แกรมมาร์ (คู่มือ 20 หัวข้อ & แบบฝึก)',
    vocab: 'คำศัพท์ (คลัง 4,021 คำ & FSRS)',
    exam: 'ข้อสอบ (จำลอง 60 ข้อ / ฝึกแยกส่วน / Speaking)',
    reading: 'อ่าน (บทอ่าน 22 เรื่องจับใจความ)',
    game: 'เกม (ทวนศัพท์ / Reply Rush / Sentence Studio)',
    analytics: 'สถิติพัฒนาการ',
    profile: 'โปรไฟล์ผู้เรียน',
    settings: 'ตั้งค่าและปรับแต่ง',
  };
  function cleanTxt(s, max) {
    var t = String(s || '').replace(/\s+/g, ' ').trim();
    if (max && t.length > max) t = t.slice(0, max - 1) + '…';
    return t;
  }
  function pickText(root, sel, max) {
    try {
      if (!root || typeof root.querySelector !== 'function') return '';
      var el = root.querySelector(sel);
      if (!el || el.hidden) return '';
      return cleanTxt(el.innerText !== undefined ? el.innerText : el.textContent, max);
    } catch (_) { return ''; }
  }
  function pickAll(root, sel, limit, eachMax) {
    var out = [];
    try {
      if (!root || typeof root.querySelectorAll !== 'function') return out;
      var list = root.querySelectorAll(sel) || [];
      for (var i = 0; i < list.length && out.length < limit; i++) {
        var el = list[i];
        if (!el || el.hidden) continue;
        if (el.closest && (el.closest('[hidden]') || el.closest('#askAiDrawer'))) continue;
        var t = cleanTxt(el.innerText !== undefined ? el.innerText : el.textContent, eachMax);
        if (t && out.indexOf(t) < 0) out.push(t);
      }
    } catch (_) {}
    return out;
  }
  function shortHash(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }
  function collectLiveState() {
    var page = '';
    try { page = typeof W.STUDIO_PAGE === 'string' ? W.STUDIO_PAGE : (typeof STUDIO_PAGE !== 'undefined' ? String(STUDIO_PAGE) : ''); } catch (_) {}
    var modal = null, app = null;
    try { modal = D.getElementById('studioModal'); if (modal && modal.hidden) modal = null; } catch (_) {}
    try { app = D.getElementById('app'); } catch (_) {}
    var scope = modal || app;
    var lines = [];
    if (page) lines.push('หน้าที่เปิด: ' + (PAGE_TH[page] || page) + (modal ? ' (เปิดหน้าต่างย่อยอยู่)' : ''));

    // สรุปสถิติผู้เรียนย่อๆ
    try {
      var stats = [];
      if (typeof W.STUDIO_PROFILE === 'object' && W.STUDIO_PROFILE && W.STUDIO_PROFILE.target) stats.push('เป้า ' + W.STUDIO_PROFILE.target + ' คะแนน');
      if (typeof W.studioWeakPart === 'function') {
        var wp = W.studioWeakPart();
        if (wp && wp.name) stats.push('พาร์ตที่ควรเสริมสุด: ' + wp.name + (wp.acc != null ? ' (' + wp.acc + '%)' : ''));
      }
      if (typeof W.studioDueWords === 'function') {
        var dw = W.studioDueWords();
        if (dw && dw.length) stats.push('ศัพท์รอทวน: ' + dw.length + ' คำ');
      }
      if (stats.length) lines.push('ข้อมูลผู้เรียน: ' + stats.join(' · '));
    } catch (_) {}

    var title = pickText(scope, '.st-flash-word, .vault-title, .lh-unit-t, .ex-title, h1, h2, .st-title', 110);
    if (title) lines.push('หัวข้อที่ดูอยู่: ' + title);

    // ศัพท์ & แฟลชการ์ด
    var flashMean = pickText(scope, '.st-flash-th, .v15-flash-detail, .st-poly-item', 220);
    if (flashMean) lines.push('ความหมาย/รายละเอียดศัพท์: ' + flashMean);

    // บทอ่าน / บทสนทนา / บริบท / คำอธิบายบทเรียน
    var pass = pickText(scope, '.rt-passage-pane, .reading-passage, .v382-passage-panel, .vault-context, .lh-ctx, .lh-example, .st-phrase-context, .st-dialogue, .gm-guide-body', 680);
    if (pass) lines.push('บทความ/บริบทที่แสดง: ' + pass);

    // โจทย์ปัจจุบัน (ไม่ดึงข้อมูลเฉลยที่ซ่อนอยู่)
    var stem = pickText(scope, '.vault-prompt, .vault-question, .ge-stem, .rt-q-pane h2, #rtQPane h2, .v382-stem, .lh-stem, .st-question-text, .qp, .qt, .v14-stem, h2[lang="en"]', 260);
    if (stem) lines.push('โจทย์ปัจจุบัน: ' + stem);

    // ตัวเลือกบนหน้าจอ
    var opts = pickAll(scope, '.vault-option, .ge-opt, .v382-answer, .lh-opt, .opt, .st-opt-btn, .v14-option, .v14-choice', 5, 110);
    if (opts.length) lines.push('ตัวเลือกบนหน้าจอ: ' + opts.join(' | '));

    // เฉลย/คำอธิบายที่แอปเปิดให้เห็นแล้ว (เฉพาะที่แสดงอยู่จริง ไม่สปอยล์ข้อที่ยังไม่ตอบ)
    var fb = pickText(scope, '.vault-feedback, .ge-exp, .v382-feedback, .lh-fb, .fb, .st-coach-note, .st-alert', 340);
    if (fb) lines.push('เฉลย/คำอธิบายที่แสดงอยู่: ' + fb);

    // ข้อความที่ผู้ใช้กำลังพิมพ์ค้าง (เช่น Sentence Studio)
    try {
      if (scope && typeof scope.querySelector === 'function') {
        var inp = scope.querySelector('textarea:not(#askAiInput), input[type="text"]:not(#askAiInput)');
        if (inp && inp.value && cleanTxt(inp.value, 180)) {
          lines.push('คำตอบ/ประโยคที่ผู้ใช้พิมพ์ไว้: ' + cleanTxt(inp.value, 180));
        }
      }
    } catch (_) {}

    // ถ้าหน้านี้ไม่มีโจทย์/บทความ (เช่น หน้าแรก หน้าสถิติ หน้ารายการคู่มือ) ให้เก็บข้อความสรุปสำคัญบนหน้า
    if (!pass && !stem && !flashMean) {
      var extra = pickAll(scope, '.hm-next-t, .hm-card h3, .st-card h3, .gm-tier h3, .st-word b, .st-kpi-value, .an39-sum li', 8, 90);
      if (extra.length) lines.push('รายการสำคัญบนหน้านี้: ' + extra.join(' · '));
    }

    var text = lines.join('\n');
    if (text.length > 1500) text = text.slice(0, 1497) + '…';
    var teleObj = (W.TGAT1AIAgent && typeof W.TGAT1AIAgent.collectLearnerTelemetry === 'function')
      ? W.TGAT1AIAgent.collectLearnerTelemetry(W)
      : null;
    var teleText = (teleObj && W.TGAT1AIAgent && typeof W.TGAT1AIAgent.formatTelemetryDigest === 'function')
      ? W.TGAT1AIAgent.formatTelemetryDigest(teleObj)
      : '';
    var scorePrefix = (teleObj && teleObj.projectedScore != null)
      ? ('~' + teleObj.projectedScore + '/100 · บท ' + teleObj.curUnit + ' · ')
      : '';
    var badge = title ? (scorePrefix + (PAGE_TH[page] ? PAGE_TH[page].split(' ')[0] + ' · ' : '') + title) : (scorePrefix + (PAGE_TH[page] || ''));
    return {
      text: text,
      telemetry: teleText,
      telemetryObj: teleObj,
      badge: cleanTxt(badge, 54),
      page: page,
      hasQuestion: Boolean(stem || pass || flashMean)
    };
  }
  function collectLiveContext() {
    var st = collectLiveState();
    return st.telemetry ? (st.telemetry + (st.text ? '\n' + st.text : '')) : st.text;
  }

  /* ---- answer cache (เก็บเฉพาะในเครื่องนี้ แยกตามโมเดล + คำถาม + บริบทหน้าจอ เพื่อไม่ตอบซ้ำผิดข้อ) ---- */
  function cacheKey(model, q, ctxSig) {
    return model + '|' + (ctxSig ? ctxSig + '|' : '') + q.toLowerCase().replace(/\s+/g, ' ');
  }
  function cacheRead() { try { return JSON.parse(localStorage.getItem(CACHE_STORE) || '{}') || {}; } catch (_) { return {}; } }
  function cacheGet(model, q, ctxSig) {
    try {
      var e = cacheRead()[cacheKey(model, q, ctxSig)];
      if (e && e.text && Date.now() - (e.ts || 0) < CACHE_TTL_MS) return e;
    } catch (_) {}
    return null;
  }
  function cachePut(model, q, text, modelId, ctxSig) {
    try {
      var all = cacheRead();
      all[cacheKey(model, q, ctxSig)] = { text: text, model: modelId, ts: Date.now() };
      var keys = Object.keys(all);
      if (keys.length > CACHE_MAX) {
        keys.sort(function (a, b) { return (all[a].ts || 0) - (all[b].ts || 0); });
        for (var i = 0; i < keys.length - CACHE_MAX; i++) delete all[keys[i]];
      }
      localStorage.setItem(CACHE_STORE, JSON.stringify(all));
    } catch (_) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function getKey() {
    try { return (localStorage.getItem(KEY_STORE) || '').trim(); } catch (_) { return ''; }
  }
  function setKey(v) {
    try {
      var k = String(v || '').trim();
      if (k) localStorage.setItem(KEY_STORE, k);
      else localStorage.removeItem(KEY_STORE);
    } catch (_) {}
  }
  function getModel() {
    try {
      var m = (localStorage.getItem(MODEL_STORE) || '').trim();
      if (m && MODELS.some(function (x) { return x.id === m; })) return m;
    } catch (_) {}
    return MODELS[0].id;
  }
  function setModel(m) {
    try { localStorage.setItem(MODEL_STORE, String(m || MODELS[0].id)); } catch (_) {}
  }

  function inTimedMock() {
    try {
      var r = W.__VLT_RUN__ || (typeof VLT_RUN !== 'undefined' ? VLT_RUN : null);
      return Boolean(r && r.mode === 'mock' && !r.finished);
    } catch (_) { return false; }
  }

  function findModel(id) {
    for (var i = 0; i < MODELS.length; i++) if (MODELS[i].id === id) return MODELS[i];
    return MODELS[0];
  }
  function sleep(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }
  function backoffMs(attempt) {
    return BACKOFF_BASE_MS * Math.pow(2, attempt) + Math.floor(Math.random() * 400);
  }
  function apiMessage(json) {
    return String((json && json.error && (json.error.message || json.error.status)) || '');
  }
  function isKeyProblem(status, json) {
    if (status !== 400 && status !== 401 && status !== 403) return false;
    return /api[\s_-]*key|key not valid|API_KEY_INVALID|API_KEY_EXPIRED|API_KEY_SERVICE_BLOCKED/i.test(apiMessage(json));
  }
  /* 'transient' = ลองซ้ำ/สลับโมเดลได้ · 'unavailable' = โมเดลนี้ใช้ไม่ได้ สลับทันที · 'fatal' = หยุด */
  function classify(status, json) {
    if (isKeyProblem(status, json)) return 'fatal';
    if (status === 408 || status === 429 || status >= 500) return 'transient';
    if (status === 400 || status === 401 || status === 403 || status === 404) return 'unavailable';
    return 'fatal';
  }

  function buildContents(prompt, history) {
    var out = [];
    if (Array.isArray(history) && history.length) {
      for (var i = 0; i < history.length; i++) {
        var item = history[i];
        if (!item || !item.text) continue;
        var role = item.role === 'model' ? 'model' : 'user';
        /* กัน role ซ้ำติดกันหรือเริ่มด้วย model ตามกฎของ Gemini */
        if (!out.length && role !== 'user') continue;
        if (out.length && out[out.length - 1].role === role) {
          out[out.length - 1].parts[0].text += '\n' + item.text;
        } else {
          out.push({ role: role, parts: [{ text: String(item.text) }] });
        }
      }
      if (out.length && out[out.length - 1].role === 'user') {
        out[out.length - 1].parts[0].text += '\n' + prompt;
        return out;
      }
    }
    out.push({ role: 'user', parts: [{ text: prompt }] });
    return out;
  }

  function buildRequest(model, apiKey, prompt, withThinking, stream, extra) {
    var gen = { maxOutputTokens: model.maxTokens || MAX_OUTPUT_TOKENS };
    if (withThinking && model.thinking) gen.thinkingConfig = { thinkingLevel: model.thinking };
    var sysText = SYSTEM_PROMPT;
    if (W.TGAT1AIAgent && typeof W.TGAT1AIAgent.buildAgentSystemPrompt === 'function') {
      sysText = W.TGAT1AIAgent.buildAgentSystemPrompt(
        (extra && extra.telemetry) || '',
        (extra && extra.liveCtx) || ''
      );
    } else if (extra && extra.liveCtx) {
      sysText += '\n\n[บริบทหน้าจอปัจจุบันของผู้เรียน (ใช้ตอบคำถามได้ทันที)]\n' + extra.liveCtx;
    }
    return {
      url: 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model.id) +
        (stream ? ':streamGenerateContent?alt=sse' : ':generateContent'),
      init: {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sysText }] },
          contents: buildContents(prompt, extra && extra.history),
          generationConfig: gen,
        }),
      },
    };
  }

  function readJson(r) {
    return r.json().then(function (j) { return { status: r.status, ok: r.ok, json: j }; }, function (err) {
      if (err && err.name === 'AbortError') throw err; /* ถูกตัดเวลาระหว่างอ่าน body → ให้ถือเป็น timeout */
      return { status: r.status, ok: r.ok, json: null };
    });
  }

  /* อ่าน SSE จาก streamGenerateContent แล้วส่งข้อความทีละชิ้นให้ onDelta ทันทีที่โมเดลเขียนออกมา */
  function readSse(r, onDelta, arm) {
    var reader = r.body.getReader();
    var dec = typeof TextDecoder === 'function' ? new TextDecoder() : null;
    var buf = '', text = '', finish = '';
    function pump() {
      return reader.read().then(function (step) {
        if (step.done) return { text: text, finishReason: finish };
        var v = step.value;
        buf += typeof v === 'string' ? v : (dec ? dec.decode(v, { stream: true }) : String.fromCharCode.apply(null, v));
        var lines = buf.split(/\r?\n/);
        buf = lines.pop() || ''; /* เศษที่ยังไม่ครบบรรทัด เก็บไว้รอชิ้นถัดไป */
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i];
          if (line.slice(0, 5) !== 'data:') continue;
          var payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          var j;
          try { j = JSON.parse(payload); } catch (_) { continue; }
          if (j.error) {
            var se = new Error(String((j.error && j.error.message) || 'stream error'));
            se.partialText = text;
            throw se;
          }
          var cand = j.candidates && j.candidates[0];
          if (cand && cand.finishReason) finish = cand.finishReason;
          var parts = (cand && cand.content && cand.content.parts) || [];
          for (var k = 0; k < parts.length; k++) {
            var p = parts[k];
            if (!p || p.thought || !p.text) continue; /* ข้ามข้อความที่เป็นการคิด ไม่แสดงให้ผู้ใช้ */
            text += p.text;
            try { onDelta(p.text); } catch (_) {}
          }
        }
        arm(IDLE_MS); /* ได้ข้อมูลแล้ว → ต่อเวลา */
        return pump();
      });
    }
    return pump().then(function (out) { return out; }, function (err) {
      err.partialText = text;
      throw err;
    });
  }

  /* opts: { timeoutMs, deadline, withThinking, onDelta, extra } · มี onDelta = ขอคำตอบแบบ streaming */
  function callGemini(model, apiKey, prompt, opts) {
    var stream = typeof opts.onDelta === 'function';
    var req = buildRequest(model, apiKey, prompt, opts.withThinking, stream, opts.extra);
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = 0;
    function disarm() { if (timer) { clearTimeout(timer); timer = 0; } }
    function arm(ms) {
      disarm();
      if (!ctl) return;
      timer = setTimeout(function () { timer = 0; try { ctl.abort(); } catch (_) {} }, Math.max(1, Math.min(ms, opts.deadline - Date.now())));
    }
    arm(stream ? FIRST_TOKEN_MS : opts.timeoutMs);
    var init = req.init;
    if (ctl) init.signal = ctl.signal;
    return fetch(req.url, init).then(function (r) {
      if (!stream || !r.ok) {
        return readJson(r).then(function (res) { disarm(); return res; }, function (err) { disarm(); throw err; });
      }
      if (!r.body || typeof r.body.getReader !== 'function') {
        /* เบราว์เซอร์เก่าไม่รองรับการอ่าน stream → ขอใหม่แบบปกติ (ไม่ stream) แล้วแสดงผลทีเดียว */
        disarm();
        return callGemini(model, apiKey, prompt, { timeoutMs: opts.timeoutMs, deadline: opts.deadline, withThinking: opts.withThinking, extra: opts.extra });
      }
      return readSse(r, opts.onDelta, arm).then(function (out) {
        disarm();
        return {
          status: r.status,
          ok: true,
          streamed: true,
          json: { candidates: [{ content: { parts: [{ text: out.text }] }, finishReason: out.finishReason }] },
        };
      }, function (err) { disarm(); throw err; });
    }, function (err) { disarm(); throw err; });
  }

  function attempt(model, apiKey, prompt, t0, onDelta, extra) {
    var left = TOTAL_BUDGET_MS - (Date.now() - t0);
    var timeoutMs = Math.max(4000, Math.min(REQUEST_TIMEOUT_MS, left));
    var sentThinking = Boolean(model.thinking && !noThinking);
    return callGemini(model, apiKey, prompt, {
      timeoutMs: timeoutMs,
      deadline: t0 + TOTAL_BUDGET_MS,
      withThinking: sentThinking,
      onDelta: onDelta,
      extra: extra,
    }).then(function (res) {
      if (res.ok) {
        var cand = res.json && res.json.candidates && res.json.candidates[0];
        var parts = (cand && cand.content && cand.content.parts) || [];
        var text = parts.filter(function (p) { return p && !p.thought; }).map(function (p) { return p.text || ''; }).join('').trim();
        if (text) {
          var out = { ok: true, text: text, model: model.id };
          if (cand && cand.finishReason === 'MAX_TOKENS') out.truncated = true; /* ตอบไม่ครบเพราะชนเพดานความยาว */
          return out;
        }
        var why = cand && cand.finishReason;
        return { ok: false, kind: 'unavailable', status: res.status, detail: 'ไม่มีคำตอบ' + (why ? ' (' + why + ')' : ''), model: model.id, sentThinking: sentThinking };
      }
      return {
        ok: false,
        kind: classify(res.status, res.json),
        keyProblem: isKeyProblem(res.status, res.json),
        status: res.status,
        detail: apiMessage(res.json) || ('HTTP ' + res.status),
        model: model.id,
        sentThinking: sentThinking,
      };
    }).catch(function (e) {
      var partial = ((e && e.partialText) || '').trim();
      if (partial) return { ok: true, text: partial, model: model.id, truncated: true }; /* ได้คำตอบมาบางส่วนแล้ว เก็บไว้ให้ผู้ใช้ */
      var aborted = Boolean(e && e.name === 'AbortError');
      return {
        ok: false,
        kind: 'transient',
        status: 0,
        timedOut: aborted,
        detail: aborted ? 'หมดเวลาเชื่อมต่อ' : ((e && e.message) || 'เครือข่ายขัดข้อง'),
        model: model.id,
      };
    });
  }

  function failure(last, tried, outOfTime) {
    var s = last ? last.status : 0;
    var base;
    if (last && last.keyProblem) base = 'คีย์ Gemini ไม่ถูกต้องหรือถูกระงับ — ตรวจคีย์ใน Google AI Studio อีกครั้ง';
    else if (outOfTime || (last && last.timedOut)) base = 'ใช้เวลานานผิดปกติ — ลองใหม่อีกครั้ง';
    else if (s === 429) base = 'เรียกเกินโควตา (429) — รอสักครู่แล้วลองใหม่';
    else if (s >= 500) base = 'เซิร์ฟเวอร์ Gemini คิวเต็มชั่วคราว — ลองใหม่อีกครั้ง';
    else if (s === 400 || s === 401 || s === 403) base = 'คำขอถูกปฏิเสธ (HTTP ' + s + ') — ลองเปลี่ยนโมเดลหรือตรวจคีย์';
    else if (s === 404) base = 'โมเดลที่เลือกใช้ไม่ได้กับคีย์นี้ — ลองเปลี่ยนโมเดล';
    else if (s === 0) base = 'เชื่อมต่อเครือข่ายไม่สำเร็จ — ตรวจสัญญาณอินเทอร์เน็ต';
    else base = 'เรียกโมเดลไม่สำเร็จ (HTTP ' + s + ')';
    return { ok: false, error: base, detail: last ? last.detail : '', status: s, tried: tried.slice() };
  }

  /* onDelta = แสดงคำตอบทีละคำ (streaming) · onStatus = แจ้งสถานะตอนลองซ้ำ/สลับโมเดล · noCache = ไม่ใช้คำตอบที่จำไว้ · extraOpts = { liveCtx, history } */
  function askGemini(prompt, onDelta, onStatus, noCache, extraOpts) {
    var q = String(prompt || '').trim();
    var quick = quickReply(q);
    if (quick) return Promise.resolve({ ok: true, text: quick, model: 'local', instant: true });
    var apiKey = getKey();
    if (!apiKey) return Promise.resolve({ ok: false, needKey: true });
    if (typeof fetch !== 'function') return Promise.resolve({ ok: false, error: 'เบราว์เซอร์ไม่รองรับการเชื่อมต่อ' });
    if (W.navigator && W.navigator.onLine === false) return Promise.resolve({ ok: false, error: 'ออฟไลน์อยู่ ฟีเจอร์ AI ต้องใช้อินเทอร์เน็ต' });

    var extra = extraOpts || {};
    var liveCtx = typeof extra.liveCtx === 'string' ? extra.liveCtx : '';
    var hasHist = Array.isArray(extra.history) && extra.history.length > 0;
    var ctxSig = liveCtx ? shortHash(liveCtx) : '';
    var chosen = getModel();
    /* ถ้ามีประวัติคุยต่อเนื่อง ให้ข้ามแคชเพื่อให้ตอบต่อเนื่องตามบทสนทนา */
    var hit = (noCache || hasHist) ? null : cacheGet(chosen, q, ctxSig);
    if (hit) {
      if (typeof onDelta === 'function') { try { onDelta(hit.text); } catch (_) {} }
      return Promise.resolve({ ok: true, text: hit.text, model: hit.model || chosen, cached: true });
    }
    var ids = [chosen].concat(MODELS.map(function (m) { return m.id; }).filter(function (id) { return id !== chosen; }));
    var models = ids.map(findModel);
    var t0 = Date.now(), tried = [], last = null;
    function say(kind) { if (typeof onStatus === 'function') { try { onStatus(kind); } catch (_) {} } }

    function step(mi, ai) {
      if (mi >= models.length || Date.now() - t0 >= TOTAL_BUDGET_MS) return Promise.resolve(failure(last, tried, Date.now() - t0 >= TOTAL_BUDGET_MS));
      var model = models[mi];
      if (tried.indexOf(model.id) < 0) tried.push(model.id);
      return attempt(model, apiKey, q, t0, onDelta, extra).then(function (res) {
        if (res.ok) {
          if (!res.truncated && !noCache && !hasHist) cachePut(chosen, q, res.text, res.model, ctxSig);
          return res;
        }
        last = res;
        if (res.kind === 'fatal') return failure(last, tried, false);
        /* 400 ทั้งที่เพิ่งส่ง thinkingConfig ไป = API ไม่รับพารามิเตอร์นี้ → ปิดแล้วลองใหม่กับโมเดลเดิม */
        if (res.status === 400 && res.sentThinking && !noThinking) { noThinking = true; return step(mi, ai); }
        if (res.kind === 'transient' && !res.timedOut && ai + 1 < MAX_ATTEMPTS) {
          say('retry');
          return sleep(backoffMs(ai)).then(function () { return step(mi, ai + 1); });
        }
        say('fallback');
        return step(mi + 1, 0);
      });
    }
    return step(0, 0);
  }

  /* ---- UI Elements (Floating FAB, Selection Pill, Messenger-style Corner Chat) ---- */
  var fab = null, selBar = null, drawer = null, lastSelected = '';
  var askSeq = 0; /* กันผลลัพธ์ของคำถามเก่ามาทับของใหม่ */
  var chatLog = []; /* เก็บประวัติแชทในเซสชันปัจจุบันไว้เทียบโจทย์ได้ต่อเนื่อง */
  var showPromptPanel = false;

  function ensureUI() {
    if (!D.body) return;
    if (!fab) {
      fab = D.createElement('button');
      fab.type = 'button';
      fab.className = 'askai-fab';
      fab.id = 'askAiFab';
      fab.setAttribute('aria-label', 'เปิดแชทโค้ช AI Agent');
      fab.setAttribute('aria-expanded', 'false');
      fab.textContent = 'โค้ช AI';
      D.body.appendChild(fab);
    }
    if (!selBar) {
      selBar = D.createElement('div');
      selBar.className = 'askai-selbar';
      selBar.id = 'askAiSelBar';
      selBar.hidden = true;
      selBar.innerHTML =
        '<button type="button" class="askai-selbtn" data-askai-sel="translate">แปล &amp; อธิบายคำที่เลือก</button>' +
        '<button type="button" class="askai-selbtn ghost" data-askai-sel="ask">ถามต่อ</button>';
      D.body.appendChild(selBar);
    }
    syncVisibility();
  }

  function syncVisibility() {
    var hide = inTimedMock();
    if (fab) fab.hidden = hide;
    if (selBar && hide) selBar.hidden = true;
    if (drawer && hide) {
      drawer.hidden = true;
      if (fab) fab.setAttribute('aria-expanded', 'false');
    }
  }

  function quickPromptsHtml(st) {
    var list;
    if (st.page === 'vocab') {
      list = [
        'อธิบายคำศัพท์บนหน้านี้ + วิธีจำและวิธีใช้จริง',
        'คำพ้องและคำที่ชอบออกสอบสับสนกับคำนี้มีอะไรบ้าง',
        'วิเคราะห์คำคุ้นแต่ไม่ชัวร์ของฉันและจัดคิวซ่อมให้หน่อย',
      ];
    } else if (st.hasQuestion) {
      list = [
        'อธิบายข้อนี้หรือหน้านี้ให้เข้าใจง่ายๆ หน่อย',
        'ชี้จุดหลอกและหลักแกรมม่าที่ต้องระวังตรงนี้',
        'แปลศัพท์สำคัญและสรุปใจความตรงนี้สั้นๆ',
      ];
    } else {
      list = [
        'วิเคราะห์จุดอ่อนจริงของฉันและปรับแผนฝึกให้เหมาะหน่อย',
        'จัดตารางฝึกวันนี้ (10–30 นาที) ที่ดึงคะแนน TGAT1 ไวสุด',
        'ทวนเทคนิคทำคะแนนไวแต่ละพาร์ตของ TGAT1 (Speaking 50 / Reading 50)',
      ];
    }
    return '<div class="askai-chips">' + list.map(function (q) {
      return '<button type="button" class="askai-chip" data-askai-quick="' + esc(q) + '">' + esc(q) + '</button>';
    }).join('') + '</div>';
  }

  function getPromptPreviewText() {
    var st = collectLiveState();
    if (W.TGAT1AIAgent && typeof W.TGAT1AIAgent.buildAgentSystemPrompt === 'function') {
      return W.TGAT1AIAgent.buildAgentSystemPrompt(st.telemetry, st.text);
    }
    return SYSTEM_PROMPT + (st.text ? '\n\n' + st.text : '');
  }

  function stripDisplayText(raw, isStreaming) {
    var s = String(raw || '');
    if (W.TGAT1AIAgent && typeof W.TGAT1AIAgent.parseAgentActions === 'function') {
      s = W.TGAT1AIAgent.parseAgentActions(s).text;
    }
    if (isStreaming) {
      s = s.replace(/\[\[ACTION:[^\]]*$/i, '').trim();
    }
    return s;
  }

  function renderMessages() {
    var box = D.getElementById('askAiFeed');
    if (!box) return;
    var st = collectLiveState();
    try {
      var sub = D.getElementById('askAiSub');
      if (sub) sub.textContent = st.badge ? ('ข้อมูลสด: ' + st.badge) : 'อ่านสถิติจริง & ปรับแผนในแอปได้ทันที';
    } catch (_) {}
    var pBox = D.getElementById('askAiPromptPanel');
    if (pBox) {
      pBox.hidden = !showPromptPanel;
      if (showPromptPanel) {
        var pre = D.getElementById('askAiPromptPre');
        if (pre) pre.textContent = getPromptPreviewText();
      }
    }
    var hasKey = Boolean(getKey());
    if (!chatLog.length) {
      if (!hasKey) {
        box.innerHTML =
          '<div class="askai-msg is-ai">' +
            '<p class="askai-btext">ยังไม่ได้ใส่คีย์ Google AI Studio ฟรี — แตะปุ่มด้านล่างไปวางคีย์ 1 ครั้ง แล้วโค้ช AI จะอ่านสถิติจริง (ROI, CBM, Autopsy, WPM) ช่วยติวและปรับแผนให้คุณได้ทันที</p>' +
            '<button type="button" class="st-btn small askai-go-set" data-askai-settings="1">ไปหน้าตั้งค่าใส่คีย์ Gemini ฟรี →</button>' +
          '</div>';
      } else {
        box.innerHTML =
          '<div class="askai-msg is-ai">' +
            '<p class="askai-btext">พร้อมลุยแล้ว! ฉันเชื่อมต่อข้อมูลจริงของคุณ (คะแนนพยากรณ์ ROI, จุดมั่นใจผิด CBM, สาเหตุพลาด Autopsy, WPM และหน้าจอที่เปิดอยู่) ถามภาษาอังกฤษ หรือกดปุ่มด้านบนให้ช่วยวิเคราะห์และปรับแผนในแอปได้เลย</p>' +
            quickPromptsHtml(st) +
          '</div>';
      }
      return;
    }
    box.innerHTML = chatLog.map(function (m, mIdx) {
      if (m.role === 'user') {
        return '<div class="askai-msg is-user"><div class="askai-btext">' + esc(m.text).replace(/\n/g, '<br>') + '</div></div>';
      }
      var visible = m.loading ? '' : stripDisplayText(m.text, Boolean(m.streaming));
      var actionsHtml = '';
      if (!m.loading && !m.streaming && Array.isArray(m.actions) && m.actions.length) {
        actionsHtml = '<div class="askai-actions-box">' +
          '<div class="askai-actions-lbl">⚡ คำสั่งปรับแผน / เปิดฝึกที่โค้ช AI แนะนำ:</div>' +
          '<div class="askai-actions-row">' +
            m.actions.map(function (a, aIdx) {
              var done = Boolean(m.doneActions && m.doneActions[aIdx]);
              return '<button type="button" class="askai-actbtn' + (done ? ' is-done' : '') + '" data-askai-exec-msg="' + mIdx + '" data-askai-exec-act="' + aIdx + '">' +
                (done ? '✓ ' : '⚡ ') + esc(a.label) +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>';
      }
      return '<div class="askai-msg is-ai' + (m.isErr ? ' is-err' : '') + '">' +
        '<div class="askai-btext">' + (m.loading ? '<span class="askai-loading">' + esc(m.loading) + '</span>' : esc(visible).replace(/\n/g, '<br>')) + '</div>' +
        actionsHtml +
        (m.needKey ? '<button type="button" class="st-btn small askai-go-set" data-askai-settings="1">ไปหน้าตั้งค่าใส่คีย์ Gemini ฟรี →</button>' : '') +
        (m.meta ? '<p class="askai-meta">' + esc(m.meta) + '</p>' : '') +
      '</div>';
    }).join('');
    box.scrollTop = box.scrollHeight;
  }

  function openDrawer(prefillPrompt, autoSend) {
    ensureUI();
    if (!drawer) {
      drawer = D.createElement('aside');
      drawer.className = 'askai-messenger';
      drawer.id = 'askAiDrawer';
      drawer.setAttribute('role', 'region');
      drawer.setAttribute('aria-label', 'แชทโค้ช AI Agent');
      drawer.innerHTML =
        '<div class="askai-mhead">' +
          '<div class="askai-mhead-info">' +
            '<strong class="askai-mtitle">โค้ช AI Agent</strong>' +
            '<span id="askAiSub" class="askai-msub">อ่านสถิติจริง &amp; ปรับแผนในแอปได้ทันที</span>' +
          '</div>' +
          '<div class="askai-mhead-acts">' +
            '<button type="button" class="askai-iconbtn" data-askai-prompt-view="1" title="ดู/คัดลอก System Prompt + ข้อมูลจริง" aria-label="ดู Prompt">Prompt</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-clear="1" title="ล้างแชท" aria-label="ล้างแชท">ล้าง</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-settings="1" title="ตั้งค่าคีย์และโมเดล" aria-label="ตั้งค่า AI">⚙</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-close="1" title="พับแชท" aria-label="ปิดแชท">✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="askai-agent-bar" role="toolbar" aria-label="คำสั่งด่วนโค้ช AI">' +
          '<button type="button" class="askai-abtn" data-askai-preset="audit">วิเคราะห์แผน</button>' +
          '<button type="button" class="askai-abtn" data-askai-preset="todayPlan">จัดฝึกวันนี้</button>' +
          '<button type="button" class="askai-abtn" data-askai-preset="languageHelp">อธิบายหน้านี้</button>' +
        '</div>' +
        '<div id="askAiPromptPanel" class="askai-prompt-panel" hidden>' +
          '<div class="askai-prompt-head">' +
            '<b>Agent System Prompt + ข้อมูลจริง</b>' +
            '<button type="button" class="askai-iconbtn" data-askai-copy-prompt="1">คัดลอก</button>' +
          '</div>' +
          '<pre id="askAiPromptPre" class="askai-prompt-pre"></pre>' +
        '</div>' +
        '<div id="askAiFeed" class="askai-feed" aria-live="polite"></div>' +
        '<div class="askai-composer">' +
          '<textarea id="askAiInput" class="askai-ta" rows="1" placeholder="ถามอังกฤษ หรือสั่งโค้ชปรับแผน..."></textarea>' +
          '<button type="button" class="askai-sendbtn" data-askai-send="1" aria-label="ส่งคำถาม">ส่ง</button>' +
        '</div>';
      D.body.appendChild(drawer);
    }
    drawer.hidden = false;
    if (fab) fab.setAttribute('aria-expanded', 'true');
    renderMessages();
    var ta = D.getElementById('askAiInput');
    if (ta && typeof prefillPrompt === 'string' && prefillPrompt) {
      ta.value = prefillPrompt;
    }
    if (autoSend && prefillPrompt) {
      if (ta) ta.value = '';
      runAsk(prefillPrompt);
    } else if (ta) {
      ta.focus();
    }
  }

  function closeDrawer() {
    if (drawer) drawer.hidden = true;
    if (fab) fab.setAttribute('aria-expanded', 'false');
  }

  function goToAiSettings() {
    closeDrawer();
    try {
      if (W.TGAT1Custom && typeof W.TGAT1Custom.openTab === 'function') {
        W.TGAT1Custom.openTab('ai');
      } else if (typeof W.studioNav === 'function') {
        W.studioNav('settings');
      }
      setTimeout(function () {
        var tab = D.querySelector('[data-cz-tab="ai"]');
        if (tab) tab.click();
        var sec = D.getElementById('czGemKeyIn') || D.getElementById('czGemSection');
        if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 150);
    } catch (_) {}
  }

  function buildHistoryTurns(log) {
    var turns = [];
    for (var i = 0; i < log.length; i++) {
      var m = log[i];
      if (!m || m.loading || m.isErr || !m.text) continue;
      turns.push({ role: m.role === 'user' ? 'user' : 'model', text: String(m.text).slice(0, 600) });
    }
    return turns.slice(-6);
  }

  function runPreset(presetKey) {
    var presets = (W.TGAT1AIAgent && W.TGAT1AIAgent.PRESET_PROMPTS) || {};
    var prompt = presets[presetKey] || presets.audit || 'ช่วยวิเคราะห์จุดอ่อนและแนะนำแผนฝึก TGAT1 วันนี้ให้หน่อย';
    showPromptPanel = false;
    openDrawer(prompt, true);
  }

  function runAsk(text) {
    var q = String(text || '').trim();
    if (!q) return;
    if (!drawer || drawer.hidden) openDrawer('', false);

    var priorTurns = buildHistoryTurns(chatLog);
    var liveState = collectLiveState();

    chatLog.push({ role: 'user', text: q });
    if (chatLog.length > 24) chatLog = chatLog.slice(-24);

    if (!getKey() && !quickReply(q)) {
      chatLog.push({
        role: 'ai',
        text: 'ยังไม่ได้ใส่คีย์ Gemini — แตะปุ่มด้านล่างไปวางคีย์ Google AI Studio ฟรีในหน้าตั้งค่า 1 ครั้งก่อนนะ',
        needKey: true
      });
      renderMessages();
      return;
    }

    var my = ++askSeq;
    var t0 = Date.now();
    var acc = '', got = false;
    var aiMsg = { role: 'ai', text: '', loading: 'กำลังวิเคราะห์ข้อมูล & พิมพ์คำตอบ…', streaming: true, actions: [], doneActions: {}, meta: '' };
    chatLog.push(aiMsg);
    renderMessages();

    function onDelta(chunk) {
      if (my !== askSeq) return;
      got = true;
      acc += chunk;
      aiMsg.loading = '';
      aiMsg.text = acc;
      renderMessages();
    }
    function onStatus(kind) {
      if (my !== askSeq || got) return;
      aiMsg.loading = kind === 'retry' ? 'กำลังลองใหม่…' : 'กำลังสลับโมเดลสำรอง…';
      renderMessages();
    }
    askGemini(q, onDelta, onStatus, false, {
      liveCtx: liveState.text,
      telemetry: liveState.telemetry,
      history: priorTurns
    }).then(function (res) {
      if (my !== askSeq) return;
      aiMsg.loading = '';
      aiMsg.streaming = false;
      if (!res.ok) {
        aiMsg.isErr = true;
        aiMsg.needKey = Boolean(res.needKey);
        aiMsg.text = (res.error || 'เรียก AI ไม่สำเร็จ ลองตรวจคีย์ในตั้งค่าอีกครั้ง') +
          (res.detail ? ' (' + String(res.detail).slice(0, 120) + ')' : '');
        renderMessages();
        return;
      }
      var finalRaw = got ? acc : (res.text || '(ไม่มีคำตอบ)');
      if (W.TGAT1AIAgent && typeof W.TGAT1AIAgent.parseAgentActions === 'function') {
        var parsed = W.TGAT1AIAgent.parseAgentActions(finalRaw);
        aiMsg.text = parsed.text || '(พร้อมดำเนินการตามปุ่มด้านล่าง)';
        aiMsg.actions = parsed.actions || [];
      } else {
        aiMsg.text = finalRaw;
      }
      var secs = ((Date.now() - t0) / 1000).toFixed(1);
      aiMsg.meta = (res.instant ? 'ตอบทันที' : res.cached ? 'จากแคช' : res.model) + ' · ' + secs + ' วิ' + (res.truncated ? ' · ตัดสั้น' : '');
      renderMessages();
    });
  }

  /* ---- Selection watcher (mobile long-press / desktop drag highlight) ---- */
  var selTimer = 0;
  function checkSelection() {
    if (inTimedMock()) {
      if (selBar) selBar.hidden = true;
      return;
    }
    var txt = '';
    try {
      var sel = W.getSelection && W.getSelection();
      if (sel && sel.anchorNode && drawer && drawer.contains(sel.anchorNode)) {
        if (selBar) selBar.hidden = true;
        return;
      }
      txt = sel ? String(sel.toString() || '').trim() : '';
    } catch (_) {}
    if (txt.length >= 2 && txt.length <= 280 && /[A-Za-z]/.test(txt)) {
      lastSelected = txt;
      ensureUI();
      if (selBar) selBar.hidden = false;
    } else {
      if (selBar) selBar.hidden = true;
    }
  }

  D.addEventListener('selectionchange', function () {
    clearTimeout(selTimer);
    selTimer = setTimeout(checkSelection, 180);
  });

  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;

    if (t.closest('#askAiFab')) {
      e.preventDefault();
      if (drawer && !drawer.hidden) closeDrawer();
      else openDrawer('', false);
      return;
    }
    var selBtn = t.closest('[data-askai-sel]');
    if (selBtn) {
      e.preventDefault();
      var mode = selBtn.getAttribute('data-askai-sel');
      var picked = lastSelected;
      if (selBar) selBar.hidden = true;
      if (mode === 'translate') {
        openDrawer('ช่วยแปลและอธิบายแกรมม่าแบบกระชับ:\n"' + picked + '"', true);
      } else {
        openDrawer('"' + picked + '" หมายความว่ายังไง ', false);
      }
      return;
    }
    if (t.closest('[data-askai-close]')) {
      e.preventDefault();
      closeDrawer();
      return;
    }
    if (t.closest('[data-askai-clear]')) {
      e.preventDefault();
      askSeq++;
      chatLog = [];
      renderMessages();
      return;
    }
    if (t.closest('[data-askai-settings]')) {
      e.preventDefault();
      goToAiSettings();
      return;
    }
    if (t.closest('[data-askai-prompt-view]')) {
      e.preventDefault();
      showPromptPanel = !showPromptPanel;
      renderMessages();
      return;
    }
    if (t.closest('[data-askai-copy-prompt]')) {
      e.preventDefault();
      var txt = getPromptPreviewText();
      try {
        if (W.navigator && W.navigator.clipboard && W.navigator.clipboard.writeText) {
          W.navigator.clipboard.writeText(txt);
        }
        if (typeof W.studioToast === 'function') W.studioToast('คัดลอก Agent Prompt + ข้อมูลจริงแล้ว ✓');
      } catch (_) {}
      return;
    }
    var presetBtn = t.closest('[data-askai-preset]');
    if (presetBtn) {
      e.preventDefault();
      runPreset(presetBtn.getAttribute('data-askai-preset') || 'audit');
      return;
    }
    var execBtn = t.closest('[data-askai-exec-msg]');
    if (execBtn) {
      e.preventDefault();
      var mIdx = Number(execBtn.getAttribute('data-askai-exec-msg'));
      var aIdx = Number(execBtn.getAttribute('data-askai-exec-act'));
      var msg = chatLog[mIdx];
      var act = msg && msg.actions && msg.actions[aIdx];
      if (act && W.TGAT1AIAgent && typeof W.TGAT1AIAgent.executeAgentAction === 'function') {
        var res = W.TGAT1AIAgent.executeAgentAction(act, W);
        if (res && res.ok) {
          msg.doneActions = msg.doneActions || {};
          msg.doneActions[aIdx] = true;
          if (typeof W.studioToast === 'function') W.studioToast(res.message || 'ดำเนินการแล้ว ✓');
          if (res.closeDrawer) closeDrawer();
          else renderMessages();
        } else if (typeof W.studioToast === 'function') {
          W.studioToast((res && res.message) || 'ไม่สามารถทำรายการนี้ได้');
        }
      }
      return;
    }
    var quickBtn = t.closest('[data-askai-quick]');
    if (quickBtn) {
      e.preventDefault();
      runAsk(quickBtn.getAttribute('data-askai-quick') || '');
      return;
    }
    if (t.closest('[data-askai-send]')) {
      e.preventDefault();
      var ta = D.getElementById('askAiInput');
      var val = ta ? ta.value : '';
      if (ta) ta.value = '';
      runAsk(val);
    }
  });

  D.addEventListener('keydown', function (e) {
    if (e.target && e.target.id === 'askAiInput' && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      var val = e.target.value;
      e.target.value = '';
      runAsk(val);
    }
    if (e.key === 'Escape' && drawer && !drawer.hidden) {
      closeDrawer();
    }
  });

  function boot() {
    ensureUI();
    if (W.TGAT1RenderBus && W.TGAT1RenderBus.on) W.TGAT1RenderBus.on(syncVisibility);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  W.TGAT1AskAI = Object.freeze({
    open: openDrawer,
    close: closeDrawer,
    ask: askGemini,
    askStream: function (prompt, onDelta, onStatus, extraOpts) { return askGemini(prompt, onDelta, onStatus, false, extraOpts); },
    runPreset: runPreset,
    getPromptPreview: getPromptPreviewText,
    execAction: function (act) { return W.TGAT1AIAgent ? W.TGAT1AIAgent.executeAgentAction(act, W) : { ok: false }; },
    inspectContext: collectLiveContext,
    clearCache: function () { try { localStorage.removeItem(CACHE_STORE); } catch (_) {} },
    models: MODELS,
    getModel: getModel,
    setModel: setModel,
  });
})();
