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
  var MAX_OUTPUT_TOKENS = 512;      /* ตอบกระชับไวขึ้น (ลดเวลาสร้างคำตอบเกือบครึ่ง) */
  var CACHE_MAX = 40;               /* จำคำตอบล่าสุดไว้ในเครื่อง (เฉพาะเครื่องนี้) */
  var CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
  var WEB_GROUND_STORE = 'tgat1_askai_web_v1';
  var SAVED_CHATS_STORE = 'tgat1_askai_saved_v1';
  var NOTES_STORE = 'tgat1_askai_notes_v1';
  var QUOTA_STORE = 'tgat1_askai_quota_v1';
  var SESS_CHAT_STORE = 'tgat1_askai_sess_v1';
  var DEPTH_STORE = 'tgat1_askai_depth_v1';
  var activeCtl = null;

  /* โมเดลฟรีที่เบาและเร็วที่สุดบน Google AI Studio Free Tier:
     - gemini-3.1-flash-lite: โมเดล Flash-Lite ปิดคิดวน (MINIMAL) เร็วสุดในตระกูล Gemini
     - gemma-3-4b-it / 12b / 27b: โมเดลเล็กสุด โควตาฟรีสูงมาก (30 RPM / 14,400 ครั้ง/วัน) ไม่คิดวน
     - gemini-4-hydrogen: ตัวสำรองฟรีเมื่อต้องการวิเคราะห์ละเอียด */
  var MODELS = [
    { id: 'gemini-3.1-flash-lite', short: '⚡ 3.1 Lite', label: 'Gemini 3.1 Flash-Lite (เร็วมาก · ฟรี 500/วัน)', thinking: 'MINIMAL', maxTokens: 512 },
    { id: 'gemini-3.5-flash-lite', short: '⚡ 3.5 Lite', label: 'Gemini 3.5 Flash-Lite (เร็วมาก · ฟรี 500/วัน)', thinking: 'MINIMAL', maxTokens: 512 },
    { id: 'gemma-3-12b-it', short: '🌿 Gemma 12B', label: 'Gemma 3 12B (แนะนำ · ไทยลื่น · ฟรี 14,400/วัน)', noSystem: true, maxTokens: 512 },
    { id: 'gemma-3-27b-it', short: '📘 Gemma 27B', label: 'Gemma 3 27B (ละเอียด+อ่านภาพ · ฟรี 14,400/วัน)', noSystem: true, maxTokens: 600 },
    { id: 'gemma-3-4b-it', short: '🪶 Gemma 4B', label: 'Gemma 3 4B (เบาสุด · ไวสุด · ฟรี 14,400/วัน)', noSystem: true, maxTokens: 480 },
    { id: 'gemini-3.8-flash', short: '🧠 3.8 Flash', label: 'Gemini 3.8 Flash (คิดลึก · ฟรี 20/วัน)', thinking: 'LOW', maxTokens: 800 },
    { id: 'gemini-4-hydrogen', short: '✨ 4 Hydrogen', label: 'Gemini 4 Hydrogen (คิดลึก · ฟรี 20/วัน)', thinking: 'LOW', maxTokens: 900 },
  ];
  var noThinking = false;           /* ถ้า API ปฏิเสธ thinkingConfig ให้ปิดไปเลยในรอบนี้ */

  /* คำสั่งสั้นกระชับสำหรับโหมดตอบไว (ลดโทเคนขาเข้า ~75% เพื่อให้โมเดลตัวเล็กตอบกลับใน ~1 วินาที) */
  var SYSTEM_PROMPT = 'คุณคือ "พี่ติว" รุ่นพี่ติว TGAT1 (60 ข้อ/60 นาที: Speaking 30 + Reading 30 · แผน 30 วัน [30 บท · 4 เฟส], มินิเกม 14 โหมด, คู่มือแกะ Speaking 10 กฎทอง + บทสนทนายาว 5 ช่อง, ศัพท์ 4,217 คำ, วลี 701 วลี, บทอ่าน 32 เรื่อง, ข้อสอบ 1,200 ข้อ) คุยไทยเป็นกันเอง ตรงประเด็น ห้ามใช้ ** หรือ ##\n' +
    'กติกาตอบไว: ตอบสั้นตรงประเด็นไม่เกิน 4 บรรทัด ยึด [ข้อมูลอ้างอิงที่ค้นมาให้แล้ว] และ [บริบทหน้าจอปัจจุบัน] เป็นหลัก ห้ามมั่ว ห้ามเปลี่ยนเฉลยหน้าจอ\n' +
    '- คำศัพท์/ประโยค: แปลตามบริบท + จุดระวังสอบ + ตัวอย่างสั้น 1 ประโยค · โจทย์: ชี้คำใบ้ + เหตุผลข้อถูก/ผิด';

  /* คำทักทาย/คำขอบคุณภาษาไทย ตอบจากเครื่องทันทีแบบรุ่นพี่ติว ไม่ต้องเสียเวลาเรียก AI */
  var QUICK = [
    { keys: ['สวัสดี', 'สวัสดีครับ', 'สวัสดีค่ะ', 'สวัสดีคะ', 'สวัสดีจ้า', 'สวัสดีฮะ', 'สวัสดีนะ', 'หวัดดี', 'หวัดดีครับ', 'หวัดดีค่ะ'],
      text: 'สวัสดีครับ! ติดศัพท์ คำเชื่อม หรือข้อไหนพิมพ์ถามพี่ติวมาได้เลยนะ' },
    { keys: ['เป็นไง', 'เป็นไงบ้าง', 'สบายดีไหม', 'สบายดีมั้ย'],
      text: 'สบายดีเลย วันนี้เป็นไงบ้าง เหนื่อยไหม มีข้อไหนชวนงงส่งมาให้ช่วยดูได้นะ' },
    { keys: ['ขอบคุณ', 'ขอบคุณครับ', 'ขอบคุณค่ะ', 'ขอบคุณคะ', 'ขอบใจ', 'ขอบใจครับ', 'ขอบใจค่ะ'],
      text: 'ยินดีเลย สู้ๆ นะ ถ้าติดตรงไหนอีกทักมาได้ตลอด' },
    { keys: ['โอเค', 'โอเคครับ', 'โอเคค่ะ', 'เค', 'ครับ', 'ค่ะ', 'คะ', 'จ้า', 'ได้', 'ได้ครับ', 'ได้ค่ะ', 'ใช่', 'ไม่', 'ไม่ใช่'],
      text: 'ได้เลย ติดอะไรเพิ่มพิมพ์มาได้เสมอนะ' },
    { keys: ['ลาก่อน', 'บ๊ายบาย', 'บาย', 'ไปละ', 'ไปก่อน'],
      text: 'ไว้เจอกันใหม่นะ อย่าลืมพักผ่อนด้วยล่ะ ขอให้มือขึ้นในวันสอบ' },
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
    home: 'หน้าแรก (ภาพรวมแผน 30 วันและภารกิจวันนี้)',
    hub: 'เรียน (Learning Hub แผน 30 วัน · 30 บท · 4 เฟส)',
    grammar: 'แกรมมาร์ (คู่มือ 20 หัวข้อ & แบบฝึก)',
    vocab: 'คำศัพท์ (คลัง 4,217 คำ & สมุดจด)',
    exam: 'ข้อสอบ (จำลอง 60 ข้อ / ฝึกแยกส่วน / Speaking)',
    reading: 'อ่าน (บทความเต็ม 32 เรื่องจับใจความ)',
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

  /* Safe Markdown formatter (XSS-escaped first, then bold/italic/code/headings/lists/tables) */
  function renderMd(raw) {
    var safe = esc(raw || '');
    var lines = safe.split('\n');
    var out = [], tbl = [];
    function inlineFmt(s) {
      return s
        .replace(/`([^`\n]+)`/g, '<code class="askai-code">$1</code>')
        .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    }
    function flushTbl() {
      if (!tbl.length) return;
      var rows = tbl.filter(function (r) { return !/^\|?[\s:\-|]+\|?$/.test(r.trim()); });
      if (rows.length) {
        var html = '<div class="askai-tbl-wrap"><table class="askai-tbl">';
        rows.forEach(function (r, idx) {
          var cells = r.trim().replace(/^\||\|$/g, '').split('|');
          var tag = idx === 0 ? 'th' : 'td';
          html += '<tr>' + cells.map(function (c) { return '<' + tag + '>' + inlineFmt(c.trim()) + '</' + tag + '>'; }).join('') + '</tr>';
        });
        html += '</table></div>';
        out.push(html);
      }
      tbl = [];
    }
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i];
      if (/^\s*\|.+\|\s*$/.test(ln)) { tbl.push(ln); continue; }
      flushTbl();
      if (/^#{1,3}\s+/.test(ln)) {
        out.push('<div class="askai-h">' + inlineFmt(ln.replace(/^#{1,3}\s+/, '')) + '</div>');
      } else if (/^\s*(?:[-*•])\s+/.test(ln)) {
        out.push('<div class="askai-li">• ' + inlineFmt(ln.replace(/^\s*(?:[-*•])\s+/, '')) + '</div>');
      } else if (/^\s*\d+\.\s+/.test(ln)) {
        out.push('<div class="askai-li">' + inlineFmt(ln.trim()) + '</div>');
      } else {
        out.push(inlineFmt(ln));
      }
    }
    flushTbl();
    return out.join('<br>').replace(/(<br>)?(<div class="askai-(?:h|li|tbl-wrap)">)/g, '$2').replace(/(<\/div>)(<br>)+/g, '$1');
  }

  var MODEL_CAPS = {
    'gemma-3-12b-it': 14400,
    'gemma-3-27b-it': 14400,
    'gemma-3-4b-it': 14400,
    'gemini-3.1-flash-lite': 500,
    'gemini-3.5-flash-lite': 500,
    'gemini-3.8-flash': 20,
    'gemini-4-hydrogen': 20
  };
  var MODEL_QUOTA_STORE = 'tgat1_askai_mquota_v1';
  var DOCK_STORE = 'tgat1_askai_dock_v1';

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function getDailyQuota() {
    try {
      var o = JSON.parse(localStorage.getItem(QUOTA_STORE) || '{}') || {};
      return o.day === todayKey() ? (o.n | 0) : 0;
    } catch (_) { return 0; }
  }
  function getModelQuotas() {
    try {
      var o = JSON.parse(localStorage.getItem(MODEL_QUOTA_STORE) || '{}') || {};
      return o.day === todayKey() && o.by ? o.by : {};
    } catch (_) { return {}; }
  }
  function formatModelQuotaLabel(modelId) {
    var mid = modelId || getModel();
    var m = findModel(mid);
    var used = getModelQuotas()[mid] | 0;
    var cap = MODEL_CAPS[mid] || 500;
    return (m.short || mid).replace(/^[^\w]+/, '').trim() + ': ' + used + '/' + cap.toLocaleString();
  }
  function bumpDailyQuota(modelId) {
    var n = getDailyQuota() + 1;
    var mid = modelId || getModel();
    try {
      localStorage.setItem(QUOTA_STORE, JSON.stringify({ day: todayKey(), n: n }));
      var by = getModelQuotas();
      by[mid] = (by[mid] | 0) + 1;
      localStorage.setItem(MODEL_QUOTA_STORE, JSON.stringify({ day: todayKey(), by: by }));
    } catch (_) {}
    var el = D.getElementById('askAiQuota');
    if (el) el.textContent = formatModelQuotaLabel(getModel());
    return n;
  }

  function inferTag(text) {
    var s = String(text || '');
    if (/ศัพท์|แปล|meaning|vocab|synonym|สำนวน/i.test(s)) return 'ศัพท์';
    if (/tense|grammar|แกรมม่า|passive|gerund|if-clause|เชื่อม/i.test(s)) return 'แกรมมาร์';
    return 'ข้อสอบ';
  }
  function getSavedChats() {
    try {
      var list = JSON.parse(localStorage.getItem(SAVED_CHATS_STORE) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (_) { return []; }
  }
  function saveCurrentChat() {
    var clean = chatLog.filter(function (m) { return m && !m.loading && m.text; }).map(function (m) {
      return { role: m.role, text: String(m.text).slice(0, 1500), meta: m.meta || '' };
    });
    if (!clean.length) return false;
    var firstQ = (clean.find(function (m) { return m.role === 'user'; }) || clean[0]).text.slice(0, 56);
    var list = getSavedChats();
    list.unshift({ id: String(Date.now()), title: firstQ, tag: inferTag(firstQ), ts: Date.now(), msgs: clean });
    if (list.length > 30) list = list.slice(0, 30);
    try { localStorage.setItem(SAVED_CHATS_STORE, JSON.stringify(list)); } catch (_) { return false; }
    return true;
  }
  function deleteSavedChat(id) {
    var list = getSavedChats().filter(function (c) { return c.id !== id; });
    try { localStorage.setItem(SAVED_CHATS_STORE, JSON.stringify(list)); } catch (_) {}
  }
  function getSavedNotes() {
    try {
      var list = JSON.parse(localStorage.getItem(NOTES_STORE) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (_) { return []; }
  }
  function saveReplyToNotes(text) {
    var clean = String(text || '').trim();
    if (!clean) return false;
    try {
      var list = getSavedNotes();
      list.unshift({ id: String(Date.now()), ts: Date.now(), tag: inferTag(clean), text: clean.slice(0, 1200) });
      if (list.length > 60) list = list.slice(0, 60);
      localStorage.setItem(NOTES_STORE, JSON.stringify(list));
      return true;
    } catch (_) { return false; }
  }
  function deleteSavedNote(idx) {
    var list = getSavedNotes();
    list.splice(idx, 1);
    try { localStorage.setItem(NOTES_STORE, JSON.stringify(list)); } catch (_) {}
  }
  function isSideDockOn() {
    try { return localStorage.getItem(DOCK_STORE) === '1'; } catch (_) { return false; }
  }
  function setSideDock(on) {
    try { localStorage.setItem(DOCK_STORE, on ? '1' : '0'); } catch (_) {}
    if (drawer) drawer.classList.toggle('is-sidedock', Boolean(on));
  }
  function resetFabPosition() {
    try {
      localStorage.removeItem('tgat1_askai_y_v1');
      D.documentElement.style.setProperty('--askai-y', '44%');
      if (fab) fab.classList.remove('v60-folded');
      if (typeof W.studioToast === 'function') W.studioToast('รีเซ็ตตำแหน่งปุ่มพี่ติวกลับกึ่งกลางแล้ว ✓');
    } catch (_) {}
  }

  function getKey() {
    try {
      var sk = (W.sessionStorage && W.sessionStorage.getItem(KEY_STORE)) || '';
      if (sk.trim()) return sk.trim();
    } catch (_) {}
    try { return (localStorage.getItem(KEY_STORE) || '').trim(); } catch (_) { return ''; }
  }
  function setKey(v, sessionOnly) {
    var k = String(v || '').trim();
    try {
      if (sessionOnly && W.sessionStorage) {
        if (k) W.sessionStorage.setItem(KEY_STORE, k);
        else W.sessionStorage.removeItem(KEY_STORE);
        localStorage.removeItem(KEY_STORE);
        return;
      }
      if (W.sessionStorage) W.sessionStorage.removeItem(KEY_STORE);
      if (k) localStorage.setItem(KEY_STORE, k);
      else localStorage.removeItem(KEY_STORE);
    } catch (_) {}
  }
  function isSessionOnlyKey() {
    try { return Boolean(W.sessionStorage && W.sessionStorage.getItem(KEY_STORE)); } catch (_) { return false; }
  }
  function setSessionOnlyKey(on) {
    var k = getKey();
    if (k) setKey(k, Boolean(on));
  }
  function isRealBrowserEnv() {
    try { return Boolean(W.location && /^https?:$/.test(String(W.location.protocol || ''))); } catch (_) { return false; }
  }
  function getModel() {
    try {
      var m = (localStorage.getItem(MODEL_STORE) || '').trim();
      if (m && MODELS.some(function (x) { return x.id === m; })) return m;
    } catch (_) {}
    /* ในเบราว์เซอร์จริงใช้ Gemma 3 12B เป็นค่าเริ่มต้น (โควตาฟรี 14,400 ครั้ง/วัน · 30 RPM ไม่ติดเต็มง่าย) */
    if (isRealBrowserEnv()) return 'gemma-3-12b-it';
    return MODELS[0].id;
  }
  function setModel(m) {
    try { localStorage.setItem(MODEL_STORE, String(m || MODELS[0].id)); } catch (_) {}
  }
  function isWebGroundOn() {
    try { return localStorage.getItem(WEB_GROUND_STORE) !== '0'; } catch (_) { return true; }
  }
  function setWebGround(on) {
    try { localStorage.setItem(WEB_GROUND_STORE, on ? '1' : '0'); } catch (_) {}
  }
  function getReplyDepth() {
    try { return localStorage.getItem(DEPTH_STORE) === 'detail' ? 'detail' : 'short'; } catch (_) { return 'short'; }
  }
  function setReplyDepth(mode) {
    var m = mode === 'detail' ? 'detail' : 'short';
    try { localStorage.setItem(DEPTH_STORE, m); } catch (_) {}
    return m;
  }
  function saveSessionChat() {
    try {
      if (!W.sessionStorage) return;
      var compact = chatLog.filter(function (m) { return m && !m.loading && m.text; }).slice(-16).map(function (m) {
        return { role: m.role, text: String(m.text).slice(0, 1500), meta: m.meta || '', isErr: Boolean(m.isErr) };
      });
      W.sessionStorage.setItem(SESS_CHAT_STORE, JSON.stringify(compact));
    } catch (_) {}
  }
  function loadSessionChat() {
    try {
      if (!W.sessionStorage) return [];
      var arr = JSON.parse(W.sessionStorage.getItem(SESS_CHAT_STORE) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }
  function exportSavedNotesTxt() {
    var notes = getSavedNotes();
    if (!notes.length) {
      if (typeof W.studioToast === 'function') W.studioToast('ยังไม่มีโน้ตสำหรับส่งออก');
      return false;
    }
    try {
      var body = '# สมุดโน้ตพี่ติว TGAT1 (' + notes.length + ' รายการ)\n\n' + notes.map(function (n, i) {
        return (i + 1) + '. [' + (n.tag || inferTag(n.text)) + '] ' + String(n.text || '');
      }).join('\n\n---\n\n');
      var blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = D.createElement('a');
      a.href = url;
      a.download = 'tgat1-notes-' + todayKey() + '.txt';
      D.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      if (typeof W.studioToast === 'function') W.studioToast('ส่งออกสมุดโน้ตเป็นไฟล์ .txt แล้ว ✓');
      return true;
    } catch (_) { return false; }
  }

  /* ---- Instant Local + Free Live Web/Dictionary Grounding (ช่วยโมเดลเล็กตอบแม่นและไว) ---- */
  function extractTargetWords(q) {
    var s = String(q || '').replace(/https?:\/\/\S+/g, ' ');
    var quoted = s.match(/["'“”‘’]([A-Za-z][A-Za-z\s'-]{1,28})["'“”‘’]/);
    if (quoted && quoted[1]) return [quoted[1].trim()];
    var stop = { the:1, and:1, for:1, that:1, this:1, with:1, from:1, what:1, does:1, mean:1, tgat:1, tgat1:1, grammar:1, english:1, vocab:1, speaking:1, reading:1, word:1, sentence:1, translate:1, explain:1 };
    var words = (s.match(/\b[A-Za-z][A-Za-z'-]{2,24}\b/g) || []).filter(function (w) { return !stop[w.toLowerCase()]; });
    var uniq = [];
    for (var i = 0; i < words.length && uniq.length < 2; i++) {
      var low = words[i].toLowerCase();
      if (uniq.indexOf(low) < 0) uniq.push(low);
    }
    return uniq;
  }

  function lookupLocalKnowledge(q) {
    var targets = extractTargetWords(q);
    if (!targets.length) return '';
    var notes = [];
    try {
      var sd = (typeof STUDIO_DATA !== 'undefined' && STUDIO_DATA) || (W.__TGAT1_DATA && W.__TGAT1_DATA.studio);
      var pools = [];
      if (sd && Array.isArray(sd.words)) pools.push(sd.words);
      if (sd && Array.isArray(sd.phrases)) pools.push(sd.phrases);
      for (var t = 0; t < targets.length; t++) {
        var key = targets[t].toLowerCase();
        var stem = key.replace(/(?:ing|ed|es|s)$/, '');
        var found = null;
        for (var p = 0; p < pools.length && !found; p++) {
          var arr = pools[p];
          for (var i = 0; i < arr.length; i++) {
            var w = String(arr[i].w || '').toLowerCase().trim();
            if (w === key || (stem.length >= 4 && w === stem)) { found = arr[i]; break; }
          }
        }
        if (found) {
          var line = found.w + (found.pos ? ' (' + found.pos + ')' : '') + ': ' + String(found.th || '').slice(0, 120);
          if (found.ex) line += ' | Ex: ' + String(found.ex).slice(0, 95);
          notes.push(line);
        }
      }
      if (W.TGAT1V60Labs && Array.isArray(W.TGAT1V60Labs.confusables)) {
        for (var c = 0; c < W.TGAT1V60Labs.confusables.length; c++) {
          var pair = W.TGAT1V60Labs.confusables[c];
          if (targets.indexOf(pair.a) >= 0 || targets.indexOf(pair.b) >= 0) {
            notes.push('คู่สับสน: ' + pair.a + ' (' + pair.aTh + ') vs ' + pair.b + ' (' + pair.bTh + ') — ' + pair.why);
            break;
          }
        }
      }
      /* ค้นสำนวน TGAT1 Speaking 80 สำนวน (0ms) ช่วยโมเดลเล็กไม่แปลสำนวนตรงตัว */
      var qLow = String(q || '').toLowerCase();
      if (W.TGAT1_IDIOMS && Array.isArray(W.TGAT1_IDIOMS.entries)) {
        for (var idm = 0; idm < W.TGAT1_IDIOMS.entries.length && notes.length < 4; idm++) {
          var ent = W.TGAT1_IDIOMS.entries[idm];
          var ph = String(ent.idiom || '').toLowerCase().replace(/[’']/g, "'").replace(/…/g, '').trim();
          if (ph.length >= 4 && qLow.replace(/[’']/g, "'").indexOf(ph) >= 0) {
            notes.push('สำนวน TGAT1 "' + ent.idiom + '": ' + ent.th + (ent.resp ? ' | Ex: ' + ent.resp : ''));
          }
        }
      }
    } catch (_) {}
    return notes.slice(0, 4).join('\n');
  }

  function fetchJsonTimed(url, ms) {
    if (typeof fetch !== 'function') return Promise.resolve(null);
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var tm = ctl ? setTimeout(function () { try { ctl.abort(); } catch (_) {} }, ms || 1500) : 0;
    return fetch(url, ctl ? { signal: ctl.signal } : undefined).then(function (r) {
      if (tm) clearTimeout(tm);
      return r && r.ok ? r.json().catch(function () { return null; }) : null;
    }).catch(function () {
      if (tm) clearTimeout(tm);
      return null;
    });
  }

  function lookupWeb(prompt) {
    var local = lookupLocalKnowledge(prompt);
    var targets = extractTargetWords(prompt);
    var canFetchWeb = typeof fetch === 'function' && !(W.navigator && W.navigator.onLine === false);
    if (!canFetchWeb) return Promise.resolve({ text: local, source: local ? 'local' : '' });

    // 1) English single-word dictionary lookup (fast free dictionaryapi.dev)
    var word = targets.length ? targets[0].replace(/[^a-z-]/gi, '') : '';
    var tasks = [];
    if (word && word.length >= 2 && word.length <= 24) {
      tasks.push(fetchJsonTimed('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word), 1500).then(function (d) {
        if (!Array.isArray(d) || !d[0]) return '';
        var e = d[0];
        var phon = e.phonetic || ((e.phonetics || []).find(function (x) { return x && x.text; }) || {}).text || '';
        var m = (e.meanings || [])[0];
        var def = m && m.definitions && m.definitions[0];
        if (!def || !def.definition) return '';
        var syns = (m.synonyms || def.synonyms || []).slice(0, 4).join(', ');
        return 'Dictionary [' + e.word + (phon ? ' ' + phon : '') + ' · ' + (m.partOfSpeech || '') + ']: ' +
          String(def.definition).slice(0, 150) +
          (def.example ? ' | Ex: ' + String(def.example).slice(0, 90) : '') +
          (syns ? ' | Syn: ' + syns : '');
      }));
    }

    // 2) Concise Wikipedia summary if asking factual/concept query (EN or TH)
    var wantsTopic = !word || /คืออะไร|ต่างกัน|หมายถึง|ประวัติ|กฎ|หลักการ|what is|explain|difference/i.test(prompt);
    if (wantsTopic) {
      var topic = word || String(prompt || '').replace(/คืออะไร|หมายถึง|อธิบาย|ช่วย|หน่อย|สั้นๆ|แปลว่าอะไร|\?/g, '').trim().slice(0, 48);
      if (topic && topic.length >= 2) {
        var lang = /[ก-๛]/.test(topic) ? 'th' : 'en';
        var wikiUrl = 'https://' + lang + '.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(topic.replace(/\s+/g, '_'));
        tasks.push(fetchJsonTimed(wikiUrl, 1500).then(function (w) {
          if (!w || !w.extract || w.type === 'disambiguation') return '';
          return 'Web [' + (w.title || topic) + ']: ' + String(w.extract).replace(/\s+/g, ' ').slice(0, 210);
        }));
      }
    }

    if (!tasks.length) return Promise.resolve({ text: local, source: local ? 'local' : '' });
    return Promise.all(tasks).then(function (parts) {
      var webLines = parts.filter(Boolean);
      var all = [];
      if (local) all.push(local);
      if (webLines.length) all.push(webLines.join('\n'));
      return {
        text: all.join('\n').slice(0, 560),
        source: webLines.length ? 'web' : (local ? 'local' : '')
      };
    });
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

  function needsAgentPlan(prompt, extra) {
    if (extra && extra.forceAgent) return true;
    var s = String(prompt || '');
    return /วิเคราะห์จุดอ่อน|จัดตาราง|วางแผน|ปรับแผน|จัดฝึกวันนี้|ปรับเป้า|สถิติ|คะแนนรวม|คำคุ้นแต่ไม่ชัวร์/.test(s);
  }

  function fallbackIdsFor(chosen, hasImage) {
    if (hasImage) {
      /* ภาพโจทย์/ชีทเรียน → ส่งให้โมเดลที่รองรับภาพแม่นและเร็ว พร้อมสำรอง 3.5 Lite และ Gemma 3 27B (14,400/วัน) */
      if (chosen === 'gemini-4-hydrogen') return ['gemini-4-hydrogen', 'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemma-3-27b-it'];
      if (chosen === 'gemini-3.5-flash-lite') return ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemma-3-27b-it'];
      if (chosen === 'gemini-3.8-flash') return ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemma-3-27b-it'];
      if (chosen === 'gemma-3-27b-it') return ['gemma-3-27b-it', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
      return ['gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemma-3-27b-it', 'gemini-4-hydrogen'];
    }
    if (chosen === 'gemini-3.1-flash-lite') return ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'];
    if (chosen === 'gemini-3.5-flash-lite') return ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
    if (chosen === 'gemini-3.8-flash') return ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];
    if (chosen === 'gemma-3-12b-it') return ['gemma-3-12b-it', 'gemma-3-27b-it', 'gemma-3-4b-it', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
    if (chosen === 'gemma-3-27b-it') return ['gemma-3-27b-it', 'gemma-3-12b-it', 'gemma-3-4b-it', 'gemini-3.5-flash-lite'];
    if (chosen === 'gemma-3-4b-it') return ['gemma-3-4b-it', 'gemma-3-12b-it', 'gemma-3-27b-it', 'gemini-3.5-flash-lite'];
    return [chosen, 'gemini-3.1-flash-lite'];
  }

  function buildRequest(model, apiKey, prompt, withThinking, stream, extra) {
    var isDetail = getReplyDepth() === 'detail';
    var gen = { maxOutputTokens: isDetail ? Math.max(900, model.maxTokens || MAX_OUTPUT_TOKENS) : (model.maxTokens || MAX_OUTPUT_TOKENS) };
    if (withThinking && model.thinking && !model.noSystem) gen.thinkingConfig = { thinkingLevel: model.thinking };
    var useFullAgent = needsAgentPlan(prompt, extra) && W.TGAT1AIAgent && typeof W.TGAT1AIAgent.buildAgentSystemPrompt === 'function';
    var sysText = SYSTEM_PROMPT;
    if (useFullAgent) {
      sysText = W.TGAT1AIAgent.buildAgentSystemPrompt(
        (extra && extra.telemetry) || '',
        (extra && extra.liveCtx) || ''
      );
    } else if (extra && extra.liveCtx) {
      sysText += '\n\n[บริบทหน้าจอปัจจุบัน]\n' + String(extra.liveCtx).slice(0, 900);
    }
    if (isDetail) {
      sysText += '\n\n[โหมดตอบละเอียด]: อธิบายครบทุกช้อยส์ A–D (บอกเหตุผลว่าข้อถูกถูกเพราะอะไร และข้อผิดแต่ละข้อผิดตรงไหน) พร้อมหลักแกรมม่าและตัวอย่างใช้งานจริง';
    }
    if (extra && extra.groundText) {
      sysText += '\n\n[ข้อมูลอ้างอิงที่ค้นมาให้แล้ว (ใช้อ้างอิงตอบได้เลย ห้ามแต่งเอง)]\n' + String(extra.groundText).slice(0, 560);
    }
    var contents = buildContents(prompt, extra && extra.history);
    if (extra && extra.image && extra.image.data) {
      var lastTurn = contents[contents.length - 1];
      if (lastTurn && Array.isArray(lastTurn.parts)) {
        lastTurn.parts.push({
          inlineData: {
            mimeType: extra.image.mimeType || 'image/jpeg',
            data: extra.image.data
          }
        });
      }
    }
    var bodyObj = { contents: contents, generationConfig: gen };
    if (model.noSystem) {
      /* Gemma 3 บน Google AI API ไม่รับ systemInstruction แยก → ผสานลงข้อความแรกของผู้ใช้แทน */
      contents[0].parts[0].text = '[คำสั่งผู้ช่วย]\n' + sysText + '\n\n[คำถาม]\n' + contents[0].parts[0].text;
    } else {
      bodyObj.systemInstruction = { parts: [{ text: sysText }] };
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
        body: JSON.stringify(bodyObj),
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
    activeCtl = ctl;
    var timer = 0;
    function disarm() {
      if (timer) { clearTimeout(timer); timer = 0; }
      if (activeCtl === ctl) activeCtl = null;
    }
    function arm(ms) {
      disarm();
      if (!ctl) return;
      activeCtl = ctl;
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
  function stopActive() {
    if (activeCtl) { try { activeCtl.abort(); } catch (_) {} activeCtl = null; }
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
    else if (s === 429) base = 'โควตาฟรีของโมเดลนี้เต็ม (429) — Google รีเซ็ตโควตารายวันตอน 14:00–15:00 น. เวลาไทย (เที่ยงคืนสหรัฐฯ) แนะนำสลับใช้ Gemma 3 12B (ฟรี 14,400 ครั้ง/วัน) ได้ทันที';
    else if (s >= 500) base = 'เซิร์ฟเวอร์ Gemini คิวเต็มชั่วคราว — ลองใหม่อีกครั้ง';
    else if (s === 400 || s === 401 || s === 403) base = 'คำขอถูกปฏิเสธ (HTTP ' + s + ') — ลองเปลี่ยนโมเดลหรือตรวจคีย์';
    else if (s === 404) base = 'โมเดลที่เลือกใช้ไม่ได้กับคีย์นี้ — ลองเปลี่ยนเป็น Gemma 3 12B';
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
    var hasImg = Boolean(extra && extra.image && extra.image.data);
    /* ถ้ามีประวัติคุยต่อเนื่องหรือมีรูปแนบ ให้ข้ามแคช */
    var hit = (noCache || hasHist || hasImg) ? null : cacheGet(chosen, q, ctxSig);
    if (hit) {
      if (typeof onDelta === 'function') { try { onDelta(hit.text); } catch (_) {} }
      return Promise.resolve({ ok: true, text: hit.text, model: hit.model || chosen, cached: true });
    }
    var ids = fallbackIdsFor(chosen, hasImg);
    var models = ids.map(findModel);
    var t0 = Date.now(), tried = [], last = null;
    function say(kind, info) { if (typeof onStatus === 'function') { try { onStatus(kind, info); } catch (_) {} } }

    var gemmaAppended = false;
    function step(mi, ai) {
      if (mi >= models.length) {
        /* ถ้าตระกูล Gemini ชนโควตา 429 หรือ 404 หมดแล้ว → สลับลง 3.5 Lite (500/วัน) + Gemma 3 12B/27B/4B (ฟรี 14,400 ครั้ง/วัน) อัตโนมัติทันที */
        if (!hasImg && !gemmaAppended && last && (last.status === 429 || last.status === 404)) {
          gemmaAppended = true;
          ['gemini-3.5-flash-lite', 'gemma-3-12b-it', 'gemma-3-27b-it', 'gemma-3-4b-it'].forEach(function (gid) {
            if (tried.indexOf(gid) < 0) models.push(findModel(gid));
          });
        }
        if (mi >= models.length) return Promise.resolve(failure(last, tried, false));
      }
      if (Date.now() - t0 >= TOTAL_BUDGET_MS) return Promise.resolve(failure(last, tried, true));
      var model = models[mi];
      if (tried.indexOf(model.id) < 0) tried.push(model.id);
      return attempt(model, apiKey, q, t0, onDelta, extra).then(function (res) {
        if (res.ok) {
          if (!res.truncated && !noCache && !hasHist && !hasImg) cachePut(chosen, q, res.text, res.model, ctxSig);
          return res;
        }
        last = res;
        if (res.kind === 'fatal') return failure(last, tried, false);
        /* 400 ทั้งที่เพิ่งส่ง thinkingConfig ไป = API ไม่รับพารามิเตอร์นี้ → ปิดแล้วลองใหม่กับโมเดลเดิม */
        if (res.status === 400 && res.sentThinking && !noThinking) { noThinking = true; return step(mi, ai); }
        if (res.kind === 'transient' && !res.timedOut && ai + 1 < MAX_ATTEMPTS) {
          var waitMs = res.status === 429 ? Math.max(2500, backoffMs(ai + 1)) : backoffMs(ai);
          say(res.status === 429 ? 'rate' : 'retry', { waitSec: Math.ceil(waitMs / 1000) });
          return sleep(waitMs).then(function () { return step(mi, ai + 1); });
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
  var chatLog = loadSessionChat(); /* #45 จำแชทระหว่างรอบใน sessionStorage ไม่หายเมื่อรีเฟรช */
  var showPromptPanel = false, showSavedPanel = false, showNotesPanel = false, showToolsPanel = false;
  var savedSearch = '', savedTag = 'ทั้งหมด', notesSearch = '';
  var pendingImg = null; /* รูปชีท/โจทย์ที่รอส่งแนบ ({ mimeType, data, dataUrl }) */
  var cropRect = null; /* พิกัดกรอบลากเลือก { x1, y1, x2, y2 } แบบอัตราส่วน 0..1 */
  var voiceRec = null, isListening = false, micLang = 'th-TH';
  var isBusy = false, fontStep = 0;

  function renderImgPreview() {
    var box = D.getElementById('askAiImgPreview');
    if (!box) return;
    if (!pendingImg) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = '<img src="' + pendingImg.dataUrl + '" alt="ภาพโจทย์ที่แนบ" class="askai-thumb"/>' +
      '<span>แนบรูปโจทย์พร้อมส่ง</span>' +
      '<button type="button" class="askai-iconbtn" data-askai-crop="1" title="ครอปเฉพาะข้อสอบก่อนส่ง">✂️ ครอป</button>' +
      '<button type="button" class="askai-iconbtn" data-askai-img-clear="1" aria-label="ลบรูปที่แนบ">✕</button>';
  }

  /* #9 Interactive Drag-to-Select HTML5 Canvas Image Cropper (+ Quick Presets) */
  function openImageCropper() {
    if (!pendingImg || !pendingImg.dataUrl) return;
    var old = D.getElementById('askAiCropModal');
    if (old) old.remove();
    cropRect = null;
    var m = D.createElement('div');
    m.id = 'askAiCropModal';
    m.className = 'v65-modal-ov';
    m.innerHTML =
      '<div class="v65-modal-card">' +
        '<div class="v65-modal-hd"><strong>✂️ ลากครอบเฉพาะส่วนโจทย์ หรือเลือกโซนด่วน</strong>' +
          '<button type="button" class="v65-xbtn" data-askai-crop-close="1">✕</button></div>' +
        '<div class="v65-modal-bd">' +
          '<p class="v65-muted">ลากนิ้วหรือเมาส์บนรูปเพื่อเลือกกรอบเฉพาะข้อสอบที่ต้องการถาม</p>' +
          '<div id="askAiCropWrap" class="v65-crop-wrap">' +
            '<img id="askAiCropImg" src="' + pendingImg.dataUrl + '" alt="ตัวอย่างภาพ" class="askai-crop-img" draggable="false"/>' +
            '<div id="askAiCropBox" class="v65-crop-rect" hidden></div>' +
          '</div>' +
          '<div class="v65-row">' +
            '<button type="button" class="v65-mini-btn is-pri" data-askai-crop-zone="custom">✂️ ใช้กรอบที่ลาก</button>' +
            '<button type="button" class="v65-mini-btn" data-askai-crop-zone="top">ครึ่งบน</button>' +
            '<button type="button" class="v65-mini-btn" data-askai-crop-zone="mid">ช่วงกลาง</button>' +
            '<button type="button" class="v65-mini-btn" data-askai-crop-zone="bot">ครึ่งล่าง</button>' +
            '<button type="button" class="v65-mini-btn" data-askai-crop-close="1">ใช้ภาพเต็ม</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    D.body.appendChild(m);
    var wrap = D.getElementById('askAiCropWrap');
    var box = D.getElementById('askAiCropBox');
    if (wrap && box) {
      var dragging = false, sx = 0, sy = 0;
      var toNorm = function (ev) {
        var r = wrap.getBoundingClientRect();
        return {
          x: Math.max(0, Math.min(1, (ev.clientX - r.left) / Math.max(1, r.width))),
          y: Math.max(0, Math.min(1, (ev.clientY - r.top) / Math.max(1, r.height)))
        };
      };
      var syncBox = function () {
        if (!cropRect) { box.hidden = true; return; }
        var x1 = Math.min(cropRect.x1, cropRect.x2), y1 = Math.min(cropRect.y1, cropRect.y2);
        var x2 = Math.max(cropRect.x1, cropRect.x2), y2 = Math.max(cropRect.y1, cropRect.y2);
        box.hidden = false;
        box.style.left = (x1 * 100).toFixed(1) + '%';
        box.style.top = (y1 * 100).toFixed(1) + '%';
        box.style.width = ((x2 - x1) * 100).toFixed(1) + '%';
        box.style.height = ((y2 - y1) * 100).toFixed(1) + '%';
      };
      wrap.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        var p = toNorm(ev);
        dragging = true; sx = p.x; sy = p.y;
        cropRect = { x1: sx, y1: sy, x2: sx, y2: sy };
        syncBox();
      });
      wrap.addEventListener('pointermove', function (ev) {
        if (!dragging) return;
        var p = toNorm(ev);
        cropRect = { x1: sx, y1: sy, x2: p.x, y2: p.y };
        syncBox();
      });
      var stopD = function () { dragging = false; };
      wrap.addEventListener('pointerup', stopD);
      wrap.addEventListener('pointercancel', stopD);
    }
  }
  function applyImageCrop(zone) {
    if (!pendingImg || !pendingImg.dataUrl) return;
    var img = new Image();
    img.onload = function () {
      try {
        var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        var sx = 0, sy = 0, sw = w, sh = h;
        if (zone === 'custom' && cropRect) {
          var x1 = Math.min(cropRect.x1, cropRect.x2), x2 = Math.max(cropRect.x1, cropRect.x2);
          var y1 = Math.min(cropRect.y1, cropRect.y2), y2 = Math.max(cropRect.y1, cropRect.y2);
          if (x2 - x1 > 0.05 && y2 - y1 > 0.05) {
            sx = Math.round(x1 * w); sy = Math.round(y1 * h);
            sw = Math.max(40, Math.round((x2 - x1) * w));
            sh = Math.max(40, Math.round((y2 - y1) * h));
          }
        } else {
          sy = zone === 'top' ? 0 : (zone === 'mid' ? Math.round(h * 0.22) : Math.round(h * 0.45));
          sh = Math.max(40, Math.round(h * 0.55));
          if (sy + sh > h) sh = h - sy;
        }
        var cv = D.createElement('canvas');
        cv.width = sw; cv.height = sh;
        var cx = cv.getContext('2d');
        if (cx) {
          cx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
          var url = cv.toDataURL('image/jpeg', 0.82);
          pendingImg = { mimeType: 'image/jpeg', data: url.split(',')[1] || '', dataUrl: url };
          renderImgPreview();
          if (typeof W.studioToast === 'function') W.studioToast('ครอปภาพโจทย์เรียบร้อย พร้อมส่ง ✓');
        }
      } catch (_) {}
      var m = D.getElementById('askAiCropModal');
      if (m) m.remove();
    };
    img.src = pendingImg.dataUrl;
  }

  function compressImageFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || typeof FileReader !== 'function') return reject(new Error('no file'));
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error('read failed')); };
      reader.onload = function () {
        var rawUrl = String(reader.result || '');
        var img = new Image();
        img.onerror = function () {
          var m = rawUrl.match(/^data:([^;]+);base64,(.+)$/);
          if (m) resolve({ mimeType: m[1], data: m[2], dataUrl: rawUrl });
          else reject(new Error('invalid image'));
        };
        img.onload = function () {
          try {
            var maxSide = 1024;
            var w = img.naturalWidth || img.width || 800;
            var h = img.naturalHeight || img.height || 800;
            var sc = Math.min(1, maxSide / Math.max(w, h));
            var cw = Math.max(1, Math.round(w * sc)), ch = Math.max(1, Math.round(h * sc));
            var cv = D.createElement('canvas');
            cv.width = cw; cv.height = ch;
            var cx = cv.getContext('2d');
            if (cx) {
              cx.drawImage(img, 0, 0, cw, ch);
              var dataUrl = cv.toDataURL('image/jpeg', 0.78);
              var b64 = dataUrl.split(',')[1] || '';
              if (b64) return resolve({ mimeType: 'image/jpeg', data: b64, dataUrl: dataUrl });
            }
          } catch (_) {}
          var m2 = rawUrl.match(/^data:([^;]+);base64,(.+)$/);
          if (m2) resolve({ mimeType: m2[1], data: m2[2], dataUrl: rawUrl });
          else reject(new Error('encode failed'));
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  function toggleVoiceInput() {
    var SR = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!SR) {
      if (typeof W.studioToast === 'function') W.studioToast('เบราว์เซอร์นี้ยังไม่รองรับสั่งงานด้วยเสียง (แนะนำ Chrome บน Android)');
      return;
    }
    var btn = D.getElementById('askAiMicBtn');
    if (isListening && voiceRec) {
      try { voiceRec.stop(); } catch (_) {}
      isListening = false;
      if (btn) btn.classList.remove('is-rec');
      return;
    }
    try {
      voiceRec = new SR();
      voiceRec.lang = micLang;
      voiceRec.interimResults = false;
      voiceRec.maxAlternatives = 1;
      isListening = true;
      if (btn) btn.classList.add('is-rec');
      voiceRec.onresult = function (ev) {
        var tr = ev && ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
        var ta = D.getElementById('askAiInput');
        if (ta && tr) {
          ta.value = (ta.value ? ta.value.trim() + ' ' : '') + tr.trim();
          ta.focus();
        }
      };
      voiceRec.onend = function () {
        isListening = false;
        var b = D.getElementById('askAiMicBtn');
        if (b) b.classList.remove('is-rec');
      };
      voiceRec.onerror = function () {
        isListening = false;
        var b = D.getElementById('askAiMicBtn');
        if (b) b.classList.remove('is-rec');
      };
      voiceRec.start();
    } catch (_) {
      isListening = false;
      if (btn) btn.classList.remove('is-rec');
    }
  }

  function speakAiReply(text) {
    try {
      if (!W.speechSynthesis) return;
      W.speechSynthesis.cancel();
      var clean = String(text || '').replace(/https?:\/\/\S+/g, '').trim().slice(0, 600);
      if (!clean) return;
      var u = new SpeechSynthesisUtterance(clean);
      u.lang = /[ก-๛]/.test(clean) ? 'th-TH' : 'en-US';
      u.rate = 1.02;
      W.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function ensureUI() {
    if (!D.body) return;
    if (!fab) {
      fab = D.createElement('button');
      fab.type = 'button';
      fab.className = 'askai-fab';
      fab.id = 'askAiFab';
      fab.setAttribute('aria-label', 'เปิดแชทพี่ติว');
      fab.setAttribute('aria-expanded', 'false');
      fab.textContent = 'พี่ติว';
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
      s = s.replace(/\[\[ACTION:[^\]]*$/i, '');
    }
    return s;
  }

  function renderMessages() {
    var box = D.getElementById('askAiFeed');
    if (!box) return;
    var st = collectLiveState();
    try {
      var sub = D.getElementById('askAiSub');
      if (sub) sub.textContent = st.badge ? ('ดูอยู่: ' + st.badge) : 'ถามคำศัพท์ แกรมม่า หรือให้ช่วยจัดแผนฝึกได้เลย';
    } catch (_) {}
    var pBox = D.getElementById('askAiPromptPanel');
    if (pBox) {
      pBox.hidden = !showPromptPanel;
      if (showPromptPanel) {
        var sumEl = D.getElementById('askAiCtxSummary');
        if (sumEl) {
          var bullets = (st.text || '').split('\n').filter(Boolean).slice(0, 5);
          sumEl.innerHTML = bullets.length
            ? bullets.map(function (b) { return '<div class="askai-li">• ' + esc(b) + '</div>'; }).join('')
            : '<div class="askai-meta">กำลังดูหน้า: ' + esc(st.badge || 'หน้าหลัก') + '</div>';
        }
        var pre = D.getElementById('askAiPromptPre');
        if (pre) pre.textContent = getPromptPreviewText();
      }
    }
    var sBox = D.getElementById('askAiSavedPanel');
    if (sBox) {
      sBox.hidden = !showSavedPanel;
      if (showSavedPanel) {
        var saved = getSavedChats().filter(function (c) {
          var okTag = savedTag === 'ทั้งหมด' || (c.tag || inferTag(c.title)) === savedTag;
          var okQ = !savedSearch || String(c.title || '').toLowerCase().indexOf(savedSearch.toLowerCase()) >= 0;
          return okTag && okQ;
        });
        sBox.innerHTML =
          '<div class="askai-prompt-head"><b>แชทที่เก็บไว้ (' + saved.length + ')</b><button type="button" class="askai-iconbtn" data-askai-saved-panel="1">ปิด</button></div>' +
          '<input type="search" id="askAiSavedSearch" class="askai-ssearch" placeholder="ค้นหาแชทที่เคยเก็บ..." value="' + esc(savedSearch) + '"/>' +
          '<div class="askai-stags">' + ['ทั้งหมด', 'ศัพท์', 'แกรมมาร์', 'ข้อสอบ'].map(function (tg) {
            return '<button type="button" class="askai-stag' + (savedTag === tg ? ' is-on' : '') + '" data-askai-stag="' + tg + '">' + tg + '</button>';
          }).join('') + '</div>' +
          (saved.length ? saved.map(function (c) {
            return '<div class="askai-saved-row"><button type="button" class="askai-saved-open" data-askai-load-saved="' + esc(c.id) + '">[' + esc(c.tag || inferTag(c.title)) + '] ' + esc(c.title) + '</button>' +
              '<button type="button" class="askai-iconbtn" data-askai-del-saved="' + esc(c.id) + '" aria-label="ลบแชทที่เก็บ">✕</button></div>';
          }).join('') : '<p class="askai-meta">ไม่พบแชทที่เก็บไว้ — กดปุ่ม 💾 ด้านบนเมื่ออยากเก็บบทสนทนาที่สำคัญ</p>');
      }
    }
    var nBox = D.getElementById('askAiNotesPanel');
    if (nBox) {
      nBox.hidden = !showNotesPanel;
      if (showNotesPanel) {
        var allNotes = getSavedNotes();
        var notes = allNotes.map(function (n, origIdx) { return { n: n, origIdx: origIdx }; }).filter(function (row) {
          return !notesSearch || String(row.n.text || '').toLowerCase().indexOf(notesSearch.toLowerCase()) >= 0;
        });
        nBox.innerHTML =
          '<div class="askai-prompt-head"><b>📔 สมุดโน้ตพี่ติว (' + notes.length + '/' + allNotes.length + ')</b>' +
            '<div><button type="button" class="askai-iconbtn" data-askai-export-notes="1" title="ส่งออกเป็นไฟล์ .txt">⬇️ .txt</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-notes-panel="1">ปิด</button></div></div>' +
          '<input type="search" id="askAiNotesSearch" class="askai-ssearch" placeholder="ค้นหาโน้ตที่จดไว้..." value="' + esc(notesSearch) + '"/>' +
          (notes.length ? notes.slice(0, 30).map(function (row) {
            var n = row.n;
            return '<div class="askai-saved-row"><div class="askai-note-txt"><span class="askai-ntag">' + esc(n.tag || inferTag(n.text)) + '</span> ' + esc(String(n.text || '').slice(0, 140)) + '</div>' +
              '<button type="button" class="askai-iconbtn" data-askai-del-note="' + row.origIdx + '" aria-label="ลบโน้ต">✕</button></div>';
          }).join('') : '<p class="askai-meta">ไม่พบโน้ตที่บันทึก — กดปุ่ม 📝 ใต้คำตอบพี่ติวเพื่อเก็บสรุปสำคัญไว้ทวน</p>');
      }
    }
    var sendBtn = D.getElementById('askAiSendBtn');
    if (sendBtn) {
      sendBtn.textContent = isBusy ? '⏹ หยุด' : 'ส่ง';
      sendBtn.setAttribute('data-askai-send', isBusy ? '0' : '1');
      sendBtn.setAttribute('data-askai-stop', isBusy ? '1' : '0');
    }
    var hasKey = Boolean(getKey());
    if (!chatLog.length) {
      if (!hasKey) {
        box.innerHTML =
          '<div class="askai-msg is-ai">' +
            '<p class="askai-btext">ถ้าอยากให้พี่ติว AI ช่วยอธิบายข้อที่งง แตะปุ่มด้านล่างไปใส่คีย์ Gemini ฟรีครั้งเดียวก่อนนะ</p>' +
            '<p class="askai-meta"><b>💡 ยังไม่ใส่คีย์ก็ใช้งานฟรีได้ 100% ออฟไลน์:</b> แผน 30 วัน (30 บท · 4 เฟส) · คลังศัพท์ 4,217 คำ &amp; 701 วลี · บทความอ่าน 32 เรื่อง · ข้อสอบจำลอง 1,200 ข้อ + เฉลยละเอียด</p>' +
            '<button type="button" class="st-btn small askai-go-set" data-askai-settings="1">ไปหน้าตั้งค่าใส่คีย์ฟรี →</button>' +
          '</div>';
      } else {
        box.innerHTML =
          '<div class="askai-msg is-ai">' +
            '<p class="askai-btext">ว่าไง มีศัพท์ ประโยค หรือข้อไหนบนหน้าจอที่ชวนงงไหม ส่งมาถาม แนบรูป วางภาพ (Ctrl+V) หรือกดไมค์พูดถามพี่ติวได้เลย</p>' +
            quickPromptsHtml(st) +
          '</div>';
      }
      return;
    }
    box.innerHTML = chatLog.map(function (m, mIdx) {
      if (m.role === 'user') {
        var imgTag = m.imgUrl ? '<img src="' + m.imgUrl + '" alt="ภาพโจทย์" class="askai-msg-img"/>' : '';
        return '<div class="askai-msg is-user">' + imgTag + '<div class="askai-btext">' + esc(m.text).replace(/\n/g, '<br>') + '</div></div>';
      }
      var visible = m.loading ? '' : stripDisplayText(m.text, Boolean(m.streaming));
      var actionsHtml = '';
      if (!m.loading && !m.streaming && Array.isArray(m.actions) && m.actions.length) {
        actionsHtml = '<div class="askai-actions-box">' +
          '<div class="askai-actions-lbl">ปุ่มลัดที่พี่ติวจัดไว้ให้:</div>' +
          '<div class="askai-actions-row">' +
            m.actions.map(function (a, aIdx) {
              var done = Boolean(m.doneActions && m.doneActions[aIdx]);
              return '<button type="button" class="askai-actbtn' + (done ? ' is-done' : '') + '" data-askai-exec-msg="' + mIdx + '" data-askai-exec-act="' + aIdx + '">' +
                (done ? '✓ ' : '') + esc(a.label) +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>';
      }
      var footHtml = '';
      var followHtml = '';
      if (!m.loading && !m.streaming && !m.isErr && visible) {
        footHtml = '<div class="askai-foot-row">' +
          (m.meta ? '<span class="askai-meta">' + esc(m.meta) + '</span>' : '<span></span>') +
          '<div class="askai-foot-btns">' +
            '<button type="button" class="askai-saybtn" data-askai-copy="' + mIdx + '" title="คัดลอกคำตอบ">📋</button>' +
            '<button type="button" class="askai-saybtn" data-askai-note="' + mIdx + '" title="จดลงสมุดบันทึก">📝</button>' +
            '<button type="button" class="askai-saybtn" data-askai-regen="' + mIdx + '" title="ให้ตอบใหม่ด้วยโมเดลปัจจุบัน">↻</button>' +
            '<button type="button" class="askai-saybtn" data-askai-say="' + mIdx + '" title="ฟังพี่ติวอ่านออกเสียง">🔊</button>' +
          '</div>' +
        '</div>';
        if (mIdx === chatLog.length - 1) {
          followHtml = '<div class="askai-follow-row">' +
            '<button type="button" class="askai-fchip" data-askai-quick="ช่วยย่อคำตอบเมื่อกี้ให้สั้นกระชับเหลือ 2 บรรทัด">ย่อสั้นลง</button>' +
            '<button type="button" class="askai-fchip" data-askai-quick="ขอตัวอย่างประโยคภาษาอังกฤษเพิ่ม 2 ประโยคพร้อมคำแปล">ขอตัวอย่าง 2 ประโยค</button>' +
            '<button type="button" class="askai-fchip" data-askai-quick="ออกโจทย์ TGAT1 แนวเดียวกันให้ลองฝึก 1 ข้อ (อย่าเพิ่งเฉลย)">ออกโจทย์คล้ายกัน 1 ข้อ</button>' +
          '</div>';
        }
      } else if (m.meta) {
        footHtml = '<p class="askai-meta">' + esc(m.meta) + '</p>';
      }
      var bodyHtml = m.loading
        ? '<span class="askai-loading"><span class="askai-dots" aria-hidden="true"><i></i><i></i><i></i></span>' + esc(m.loading) + '</span>'
        : (m.isErr ? esc(visible).replace(/\n/g, '<br>') : renderMd(visible));
      return '<div class="askai-msg is-ai' + (m.isErr ? ' is-err' : '') + '">' +
        '<div class="askai-btext"' + (m.streaming ? ' data-askai-live="1"' : '') + '>' + bodyHtml + '</div>' +
        actionsHtml +
        (m.needKey ? '<button type="button" class="st-btn small askai-go-set" data-askai-settings="1">ไปหน้าตั้งค่าใส่คีย์ฟรี →</button>' : '') +
        (m.canSwitchGemma ? '<button type="button" class="st-btn small askai-go-set" data-askai-switch="gemma-3-12b-it">🌿 สลับไปใช้ Gemma 3 12B (ฟรี 14,400/วัน) แล้วถามซ้ำทันที</button>' : '') +
        footHtml +
        followHtml +
      '</div>';
    }).join('');
    box.scrollTop = box.scrollHeight;
  }

  function syncSpeedControls() {
    var sel = D.getElementById('askAiModelSel');
    if (sel) sel.value = getModel();
    var wb = D.getElementById('askAiWebBtn');
    if (wb) {
      var on = isWebGroundOn();
      wb.classList.toggle('is-active', on);
      wb.setAttribute('aria-pressed', String(on));
      wb.textContent = on ? '🌐 เว็บ: เปิด' : '🌐 เว็บ: ปิด';
    }
    var db = D.getElementById('askAiDepthBtn');
    if (db) {
      var det = getReplyDepth() === 'detail';
      db.classList.toggle('is-active', det);
      db.textContent = det ? '📖 ละเอียด A–D' : '⚡ ตอบสั้น';
    }
    var qt = D.getElementById('askAiQuota');
    if (qt) qt.textContent = formatModelQuotaLabel(getModel());
  }

  function syncToolsPanel(open) {
    if (typeof open === 'boolean') showToolsPanel = open;
    var tp = D.getElementById('askAiToolsPanel');
    var tb = D.getElementById('askAiToolsBtn');
    if (tp) tp.hidden = !showToolsPanel;
    if (tb) {
      tb.setAttribute('aria-expanded', showToolsPanel ? 'true' : 'false');
      tb.classList.toggle('is-active', showToolsPanel);
    }
  }

  function openDrawer(prefillPrompt, autoSend) {
    ensureUI();
    if (!drawer) {
      drawer = D.createElement('aside');
      drawer.className = 'askai-messenger' + (isSideDockOn() ? ' is-sidedock' : '');
      drawer.id = 'askAiDrawer';
      drawer.setAttribute('role', 'region');
      drawer.setAttribute('aria-label', 'แชทพี่ติว');
      var curM = getModel();
      var webOn = isWebGroundOn();
      var detOn = getReplyDepth() === 'detail';
      drawer.innerHTML =
        '<div class="askai-mhead">' +
          '<div class="askai-mhead-info">' +
            '<strong class="askai-mtitle">พี่ติว TGAT1</strong>' +
            '<span id="askAiSub" class="askai-msub">ถามคำศัพท์ แกรมม่า หรือให้ช่วยจัดแผนฝึกได้เลย</span>' +
          '</div>' +
          '<div class="askai-mhead-acts">' +
            '<button type="button" id="askAiToolsBtn" class="askai-iconbtn" data-askai-tools="1" aria-expanded="false" title="เปิดเมนูโมเดลและคำสั่งด่วน">เมนู</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-dock="1" title="ปักแชทข้างจอ / ลอยอิสระ" aria-label="ปักแชทข้างจอ">◫</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-clear="1" title="ล้างแชท" aria-label="ล้างแชท">ล้าง</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-close="1" title="พับแชท" aria-label="ปิดแชท">✕</button>' +
          '</div>' +
        '</div>' +
        '<div id="askAiToolsPanel" class="askai-tools-panel" hidden>' +
          '<div class="askai-speed-bar" role="toolbar" aria-label="เลือกโมเดลความเร็วและค้นข้อมูลเว็บ">' +
            '<select id="askAiModelSel" class="askai-msel" data-askai-model-sel="1" aria-label="เลือกโมเดลฟรี">' +
              MODELS.map(function (m) {
                return '<option value="' + esc(m.id) + '"' + (m.id === curM ? ' selected' : '') + '>' + esc(m.short || m.id) + '</option>';
              }).join('') +
            '</select>' +
            '<button type="button" id="askAiWebBtn" class="askai-webbtn' + (webOn ? ' is-active' : '') + '" data-askai-web-toggle="1" aria-pressed="' + webOn + '">' + (webOn ? '🌐 เว็บ: เปิด' : '🌐 เว็บ: ปิด') + '</button>' +
            '<button type="button" id="askAiDepthBtn" class="askai-webbtn' + (detOn ? ' is-active' : '') + '" data-askai-depth-toggle="1" title="สลับความละเอียดคำตอบ">' + (detOn ? '📖 ละเอียด A–D' : '⚡ ตอบสั้น') + '</button>' +
            '<span id="askAiQuota" class="askai-quota" title="โควตาโมเดลที่ใช้วันนี้">' + esc(formatModelQuotaLabel(curM)) + '</span>' +
          '</div>' +
          '<div class="askai-agent-bar" role="toolbar" aria-label="คำสั่งด่วนพี่ติว">' +
            '<button type="button" class="askai-abtn" data-askai-quick="ขอคำใบ้ข้อบนหน้าจอทีละขั้นแบบยังไม่เฉลยคำตอบตรงๆ">💡 ใบ้ก่อน</button>' +
            '<button type="button" class="askai-abtn" data-askai-quick="ช่วยตรวจประโยคที่ฉันพิมพ์บนหน้าจอนี้ตามรูบริก 4 ด้าน: 1) แกรมม่า (เต็ม 5) 2) การเลือกใช้คำศัพท์ (เต็ม 5) 3) ความเป็นธรรมชาติแบบเจ้าของภาษา (เต็ม 5) 4) ประโยคตัวอย่างที่อัปเกรดระดับข้อสอบ TGAT1">📝 ตรวจรูบริก 4 ด้าน</button>' +
            '<button type="button" class="askai-abtn" data-askai-quick="ช่วยแปลบทความหรือบทสนทนาบนหน้าจอนี้เป็นภาษาไทยอ่านง่ายพร้อมสรุปใจความหลัก">🌐 แปลหน้านี้</button>' +
            '<button type="button" class="askai-abtn" data-askai-preset="audit">เช็กจุดอ่อน</button>' +
            '<button type="button" class="askai-abtn" data-askai-preset="todayPlan">จัดฝึกวันนี้</button>' +
            '<button type="button" class="askai-abtn" data-askai-prompt-view="1">ดูบริบท</button>' +
          '</div>' +
          '<div class="askai-util-row" role="toolbar" aria-label="เครื่องมือเพิ่มเติม">' +
            '<button type="button" class="askai-iconbtn" data-askai-save-chat="1" title="เก็บแชทนี้ไว้ดูภายหลัง" aria-label="เก็บแชทนี้">💾 เก็บแชท</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-saved-panel="1" title="เปิดแชทที่เคยเก็บไว้" aria-label="แชทที่เก็บไว้">📂 แชทเก็บ</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-notes-panel="1" title="เปิดสมุดโน้ตพี่ติว" aria-label="สมุดโน้ตพี่ติว">📔 โน้ต</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-font="1" title="ปรับขนาดตัวอักษรในแชท" aria-label="ขนาดอักษร">A+ อักษร</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-wide="1" title="ขยายหรือย่อหน้าต่างแชท" aria-label="ขยายแชท">⤢ ขยาย</button>' +
            '<button type="button" id="askAiMicLang" class="askai-iconbtn" data-askai-mic-lang="1" title="สลับภาษาไมค์ ไทย / อังกฤษ">' + (micLang === 'en-US' ? 'ไมค์: EN' : 'ไมค์: TH') + '</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-settings="1" title="ตั้งค่าคีย์และโมเดล" aria-label="ตั้งค่า">⚙ ตั้งค่า</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-reset-fab="1" title="รีเซ็ตตำแหน่งปุ่มพี่ติวกลับกึ่งกลาง" aria-label="รีเซ็ตปุ่ม">↺ รีเซ็ต</button>' +
          '</div>' +
        '</div>' +
        '<div id="askAiSavedPanel" class="askai-prompt-panel" hidden></div>' +
        '<div id="askAiNotesPanel" class="askai-prompt-panel" hidden></div>' +
        '<div id="askAiPromptPanel" class="askai-prompt-panel" hidden>' +
          '<div class="askai-prompt-head">' +
            '<b>สิ่งที่พี่ติวกำลังมองเห็นบนหน้าจอ</b>' +
            '<button type="button" class="askai-iconbtn" data-askai-copy-prompt="1">คัดลอก</button>' +
          '</div>' +
          '<div id="askAiCtxSummary"></div>' +
          '<details><summary class="askai-meta">ดูข้อความระบบแบบละเอียด</summary><pre id="askAiPromptPre" class="askai-prompt-pre"></pre></details>' +
        '</div>' +
        '<div id="askAiFeed" class="askai-feed" aria-live="polite"></div>' +
        '<div id="askAiImgPreview" class="askai-img-preview" hidden></div>' +
        '<div class="askai-composer">' +
          '<input type="file" id="askAiImgFile" accept="image/*" hidden/>' +
          '<button type="button" class="askai-toolbtn" data-askai-img="1" title="แนบรูปโจทย์หรือวางภาพ Ctrl+V" aria-label="แนบรูปโจทย์">📷</button>' +
          '<button type="button" id="askAiMicBtn" class="askai-toolbtn" data-askai-mic="1" title="พูดถามพี่ติวด้วยเสียง" aria-label="พูดถามด้วยเสียง">🎙️</button>' +
          '<textarea id="askAiInput" class="askai-ta" rows="1" placeholder="พิมพ์ถามพี่ติว หรือวางรูป…"></textarea>' +
          '<button type="button" id="askAiSendBtn" class="askai-sendbtn" data-askai-send="1" aria-label="ส่งคำถาม">ส่ง</button>' +
        '</div>';
      D.body.appendChild(drawer);
      /* Swipe-down on header to dismiss drawer cleanly on Android Tablet */
      var dragY0 = null;
      var headEl = drawer.querySelector('.askai-mhead');
      if (headEl) {
        headEl.addEventListener('pointerdown', function (ev) {
          if (ev.target && ev.target.closest && ev.target.closest('button')) return;
          dragY0 = ev.clientY;
        }, { passive: true });
        headEl.addEventListener('pointermove', function (ev) {
          if (dragY0 == null) return;
          var dy = ev.clientY - dragY0;
          if (dy > 8) drawer.style.transform = 'translateY(' + Math.min(180, dy) + 'px)';
        }, { passive: true });
        var endDrag = function (ev) {
          if (dragY0 == null) return;
          var dy = (ev && typeof ev.clientY === 'number') ? (ev.clientY - dragY0) : 0;
          dragY0 = null;
          drawer.style.transform = '';
          if (dy > 76) closeDrawer();
        };
        headEl.addEventListener('pointerup', endDrag, { passive: true });
        headEl.addEventListener('pointercancel', endDrag, { passive: true });
      }
    }
    drawer.hidden = false;
    if (fab) fab.setAttribute('aria-expanded', 'true');
    syncSpeedControls();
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

  function runAsk(text, forceNoCache) {
    var img = pendingImg;
    var q = String(text || '').trim();
    if (!q && img) q = 'ช่วยอ่านโจทย์ในรูปนี้แล้วเฉลยพร้อมอธิบายเหตุผลข้อถูกและข้อผิดแบบกระชับที';
    if (!q) return;
    if (!drawer || drawer.hidden) openDrawer('', false);

    pendingImg = null;
    renderImgPreview();

    var priorTurns = buildHistoryTurns(chatLog).slice(-2);
    var liveState = collectLiveState();

    chatLog.push({ role: 'user', text: q, imgUrl: img ? img.dataUrl : '' });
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
    isBusy = true;
    var t0 = Date.now();
    var acc = '', got = false, cdTimer = 0;
    function stopCd() { if (cdTimer) { clearInterval(cdTimer); cdTimer = 0; } }
    var aiMsg = { role: 'ai', text: '', loading: img ? 'กำลังอ่านรูปโจทย์…' : 'กำลังพิมพ์คำตอบ…', streaming: true, actions: [], doneActions: {}, meta: '' };
    chatLog.push(aiMsg);
    renderMessages();

    function onDelta(chunk) {
      if (my !== askSeq) return;
      stopCd();
      got = true;
      acc += chunk;
      aiMsg.loading = '';
      aiMsg.text = acc;
      var box = D.getElementById('askAiFeed');
      var liveEl = box && box.querySelector ? box.querySelector('[data-askai-live="1"]') : null;
      if (liveEl) {
        liveEl.innerHTML = renderMd(stripDisplayText(acc, true));
        box.scrollTop = box.scrollHeight;
      } else {
        renderMessages();
      }
    }
    function onStatus(kind, info) {
      if (my !== askSeq || got) return;
      stopCd();
      if (kind === 'rate') {
        var rem = (info && info.waitSec) || 4;
        aiMsg.loading = 'โควตาฟรีเต็มชั่วคราว · ลองใหม่อัตโนมัติใน ' + rem + ' วิ…';
        renderMessages();
        cdTimer = setInterval(function () {
          if (my !== askSeq || got) { stopCd(); return; }
          rem = Math.max(1, rem - 1);
          aiMsg.loading = 'โควตาฟรีเต็มชั่วคราว · ลองใหม่อัตโนมัติใน ' + rem + ' วิ…';
          renderMessages();
        }, 1000);
        return;
      }
      aiMsg.loading = kind === 'retry' ? 'กำลังลองใหม่…' : 'กำลังสลับโมเดลสำรอง…';
      renderMessages();
    }

    var isRealBrowser = Boolean(W.location && /^https?:$/.test(String(W.location.protocol || '')));
    var localFact = img ? '' : lookupLocalKnowledge(q);
    var needWeb = Boolean(!img && isRealBrowser && isWebGroundOn() && !quickReply(q) && !needsAgentPlan(q));
    function startAsk(groundText, groundSource) {
      if (my !== askSeq) return;
      askGemini(q, onDelta, onStatus, Boolean(forceNoCache), {
        liveCtx: liveState.text,
        telemetry: liveState.telemetry,
        history: priorTurns,
        groundText: groundText || '',
        image: img || null
      }).then(function (res) {
        stopCd();
        if (my !== askSeq) return;
        isBusy = false;
        aiMsg.loading = '';
        aiMsg.streaming = false;
        if (!res.ok) {
          aiMsg.isErr = true;
          aiMsg.needKey = Boolean(res.needKey);
          aiMsg.canSwitchGemma = Boolean((res.status === 429 || res.status === 404) && getModel() !== 'gemma-3-12b-it');
          aiMsg.text = (res.error || 'เรียก AI ไม่สำเร็จ ลองตรวจคีย์ในตั้งค่าอีกครั้ง') +
            (res.detail ? ' (' + String(res.detail).slice(0, 120) + ')' : '');
          renderMessages();
          return;
        }
        if (!res.instant && !res.cached) bumpDailyQuota(res.model);
        var finalRaw = got ? acc : (res.text || '(ไม่มีคำตอบ)');
        if (W.TGAT1AIAgent && typeof W.TGAT1AIAgent.parseAgentActions === 'function') {
          var parsed = W.TGAT1AIAgent.parseAgentActions(finalRaw);
          aiMsg.text = parsed.text || '(พร้อมดำเนินการตามปุ่มด้านล่าง)';
          aiMsg.actions = parsed.actions || [];
        } else {
          aiMsg.text = finalRaw;
        }
        var secs = ((Date.now() - t0) / 1000).toFixed(1);
        var srcTag = img ? ' · 📷 วิเคราะห์รูป' : (groundSource === 'web' ? ' · 🌐 ค้นเว็บ' : (groundSource === 'local' ? ' · 📖 คลังคำ' : ''));
        aiMsg.meta = (res.instant ? 'ตอบทันที' : res.cached ? 'จากแคช' : res.model) + ' · ' + secs + ' วิ' + srcTag + (res.truncated ? ' · ตัดสั้น' : '');
        saveSessionChat();
        renderMessages();
      });
    }
    if (needWeb) {
      lookupWeb(q).then(function (g) { startAsk(g && g.text, g && g.source); }, function () { startAsk(localFact, localFact ? 'local' : ''); });
    } else {
      startAsk(localFact, localFact ? 'local' : '');
    }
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
      saveSessionChat();
      renderMessages();
      return;
    }
    var swBtn = t.closest('[data-askai-switch]');
    if (swBtn) {
      e.preventDefault();
      var nextM = swBtn.getAttribute('data-askai-switch') || 'gemma-3-12b-it';
      setModel(nextM);
      syncSpeedControls();
      var setSel2 = D.getElementById('czGemModelSel');
      if (setSel2) setSel2.value = nextM;
      for (var si = chatLog.length - 1; si >= 0; si--) {
        if (chatLog[si] && chatLog[si].role === 'user' && chatLog[si].text) {
          runAsk(chatLog[si].text, true);
          break;
        }
      }
      return;
    }
    if (t.closest('[data-askai-tools]')) {
      e.preventDefault();
      syncToolsPanel(!showToolsPanel);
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
      if (showPromptPanel) { showSavedPanel = false; showNotesPanel = false; syncToolsPanel(false); }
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
      syncToolsPanel(false);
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
      syncToolsPanel(false);
      runAsk(quickBtn.getAttribute('data-askai-quick') || '');
      return;
    }
    if (t.closest('[data-askai-web-toggle]')) {
      e.preventDefault();
      setWebGround(!isWebGroundOn());
      syncSpeedControls();
      return;
    }
    if (t.closest('[data-askai-depth-toggle]')) {
      e.preventDefault();
      var nd = setReplyDepth(getReplyDepth() === 'detail' ? 'short' : 'detail');
      syncSpeedControls();
      if (typeof W.studioToast === 'function') W.studioToast(nd === 'detail' ? 'สลับเป็นโหมดตอบละเอียดครบทุกช้อยส์ A–D แล้ว 📖' : 'สลับเป็นโหมดตอบสั้นกระชับไวขึ้นแล้ว ⚡');
      return;
    }
    if (t.closest('[data-askai-export-notes]')) {
      e.preventDefault();
      exportSavedNotesTxt();
      return;
    }
    if (t.closest('[data-askai-img]')) {
      e.preventDefault();
      var fi = D.getElementById('askAiImgFile');
      if (fi) fi.click();
      return;
    }
    if (t.closest('[data-askai-img-clear]')) {
      e.preventDefault();
      pendingImg = null;
      renderImgPreview();
      return;
    }
    if (t.closest('[data-askai-mic]')) {
      e.preventDefault();
      toggleVoiceInput();
      return;
    }
    if (t.closest('[data-askai-crop]')) {
      e.preventDefault();
      openImageCropper();
      return;
    }
    var cz = t.closest('[data-askai-crop-zone]');
    if (cz) {
      e.preventDefault();
      applyImageCrop(cz.getAttribute('data-askai-crop-zone'));
      return;
    }
    if (t.closest('[data-askai-crop-close]')) {
      e.preventDefault();
      var cm = D.getElementById('askAiCropModal');
      if (cm) cm.remove();
      return;
    }
    if (t.closest('[data-askai-dock]')) {
      e.preventDefault();
      var nextD = !isSideDockOn();
      setSideDock(nextD);
      if (typeof W.studioToast === 'function') W.studioToast(nextD ? 'ปักแชทพี่ติวชิดข้างจอแล้ว (อ่านโจทย์คู่กันได้)' : 'สลับกลับเป็นหน้าต่างแชทลอยแล้ว');
      return;
    }
    if (t.closest('[data-askai-reset-fab]')) {
      e.preventDefault();
      resetFabPosition();
      return;
    }
    if (t.closest('[data-askai-save-chat]')) {
      e.preventDefault();
      var okSave = saveCurrentChat();
      if (typeof W.studioToast === 'function') W.studioToast(okSave ? 'เก็บแชทนี้ไว้แล้ว (เปิดดูได้ที่ปุ่ม 📂)' : 'ยังไม่มีบทสนทนาให้เก็บ');
      return;
    }
    if (t.closest('[data-askai-saved-panel]')) {
      e.preventDefault();
      showSavedPanel = !showSavedPanel;
      if (showSavedPanel) { showPromptPanel = false; showNotesPanel = false; syncToolsPanel(false); }
      renderMessages();
      return;
    }
    if (t.closest('[data-askai-notes-panel]')) {
      e.preventDefault();
      showNotesPanel = !showNotesPanel;
      if (showNotesPanel) { showPromptPanel = false; showSavedPanel = false; syncToolsPanel(false); }
      renderMessages();
      return;
    }
    var stagBtn = t.closest('[data-askai-stag]');
    if (stagBtn) {
      e.preventDefault();
      savedTag = stagBtn.getAttribute('data-askai-stag') || 'ทั้งหมด';
      renderMessages();
      return;
    }
    var delNote = t.closest('[data-askai-del-note]');
    if (delNote) {
      e.preventDefault();
      deleteSavedNote(Number(delNote.getAttribute('data-askai-del-note')));
      renderMessages();
      return;
    }
    var loadSaved = t.closest('[data-askai-load-saved]');
    if (loadSaved) {
      e.preventDefault();
      var sid = loadSaved.getAttribute('data-askai-load-saved');
      var hit = getSavedChats().find(function (c) { return c.id === sid; });
      if (hit && Array.isArray(hit.msgs)) {
        chatLog = hit.msgs.slice();
        showSavedPanel = false;
        renderMessages();
      }
      return;
    }
    var delSaved = t.closest('[data-askai-del-saved]');
    if (delSaved) {
      e.preventDefault();
      deleteSavedChat(delSaved.getAttribute('data-askai-del-saved'));
      renderMessages();
      return;
    }
    if (t.closest('[data-askai-wide]')) {
      e.preventDefault();
      if (drawer) drawer.classList.toggle('is-wide');
      return;
    }
    if (t.closest('[data-askai-font]')) {
      e.preventDefault();
      fontStep = (fontStep + 1) % 3;
      if (drawer) drawer.setAttribute('data-font', fontStep === 2 ? 'xl' : (fontStep === 1 ? 'lg' : 'md'));
      return;
    }
    if (t.closest('[data-askai-mic-lang]')) {
      e.preventDefault();
      micLang = micLang === 'th-TH' ? 'en-US' : 'th-TH';
      var ml = D.getElementById('askAiMicLang');
      if (ml) ml.textContent = micLang === 'en-US' ? 'ไมค์: EN' : 'ไมค์: TH';
      return;
    }
    var cpBtn = t.closest('[data-askai-copy]');
    if (cpBtn) {
      e.preventDefault();
      var cm = chatLog[Number(cpBtn.getAttribute('data-askai-copy'))];
      if (cm && cm.text) {
        try { if (W.navigator && W.navigator.clipboard) W.navigator.clipboard.writeText(stripDisplayText(cm.text, false)); } catch (_) {}
        if (typeof W.studioToast === 'function') W.studioToast('คัดลอกคำตอบแล้ว ✓');
      }
      return;
    }
    var noteBtn = t.closest('[data-askai-note]');
    if (noteBtn) {
      e.preventDefault();
      var nm = chatLog[Number(noteBtn.getAttribute('data-askai-note'))];
      if (nm && nm.text && saveReplyToNotes(stripDisplayText(nm.text, false))) {
        if (typeof W.studioToast === 'function') W.studioToast('บันทึกลงสมุดโน้ตพี่ติวแล้ว ✓');
      }
      return;
    }
    var regBtn = t.closest('[data-askai-regen]');
    if (regBtn) {
      e.preventDefault();
      var rIdx = Number(regBtn.getAttribute('data-askai-regen'));
      for (var ri = rIdx - 1; ri >= 0; ri--) {
        if (chatLog[ri] && chatLog[ri].role === 'user' && chatLog[ri].text) {
          runAsk(chatLog[ri].text, true);
          break;
        }
      }
      return;
    }
    if (t.closest('[data-askai-stop="1"]')) {
      e.preventDefault();
      stopActive();
      isBusy = false;
      renderMessages();
      return;
    }
    var sayBtn = t.closest('[data-askai-say]');
    if (sayBtn) {
      e.preventDefault();
      var sm = chatLog[Number(sayBtn.getAttribute('data-askai-say'))];
      if (sm && sm.text) speakAiReply(stripDisplayText(sm.text, false));
      return;
    }
    if (t.closest('[data-askai-send="1"]')) {
      e.preventDefault();
      var ta = D.getElementById('askAiInput');
      var val = ta ? ta.value : '';
      if (ta) ta.value = '';
      runAsk(val);
    }
  });

  /* Clipboard image paste (Ctrl+V / Android screenshot paste) directly into Ask AI */
  D.addEventListener('paste', function (e) {
    if (!drawer || drawer.hidden) return;
    var items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (var i = 0; i < items.length; i++) {
      if (items[i].type && items[i].type.indexOf('image/') === 0) {
        var f = items[i].getAsFile && items[i].getAsFile();
        if (f) {
          e.preventDefault();
          compressImageFile(f).then(function (imgObj) {
            pendingImg = imgObj;
            renderImgPreview();
            if (typeof W.studioToast === 'function') W.studioToast('วางรูปโจทย์แล้ว พร้อมส่ง ✓');
          }).catch(function () {});
        }
        return;
      }
    }
  });

  D.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.id === 'askAiImgFile' && t.files && t.files[0]) {
      compressImageFile(t.files[0]).then(function (imgObj) {
        pendingImg = imgObj;
        renderImgPreview();
      }).catch(function () {
        if (typeof W.studioToast === 'function') W.studioToast('อ่านไฟล์รูปไม่สำเร็จ ลองเลือกรูปใหม่อีกครั้ง');
      });
      t.value = '';
      return;
    }
    if (t && t.hasAttribute && t.hasAttribute('data-askai-model-sel')) {
      setModel(t.value);
      syncSpeedControls();
      var setSel = D.getElementById('czGemModelSel');
      if (setSel) setSel.value = t.value;
    }
  });

  D.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'askAiSavedSearch') {
      savedSearch = e.target.value || '';
      renderMessages();
    } else if (e.target && e.target.id === 'askAiNotesSearch') {
      notesSearch = e.target.value || '';
      renderMessages();
    }
  });
  D.addEventListener('dblclick', function (e) {
    if (e.target && e.target.closest && e.target.closest('#askAiFab')) resetFabPosition();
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
    stop: stopActive,
    ask: askGemini,
    askStream: function (prompt, onDelta, onStatus, extraOpts) { return askGemini(prompt, onDelta, onStatus, false, extraOpts); },
    renderMd: renderMd,
    saveChat: saveCurrentChat,
    getSavedChats: getSavedChats,
    deleteSavedChat: deleteSavedChat,
    getSavedNotes: getSavedNotes,
    getDailyQuota: getDailyQuota,
    getModelQuotas: getModelQuotas,
    formatModelQuotaLabel: formatModelQuotaLabel,
    isSideDockOn: isSideDockOn,
    setSideDock: setSideDock,
    resetFabPosition: resetFabPosition,
    setSessionOnlyKey: setSessionOnlyKey,
    isSessionOnlyKey: isSessionOnlyKey,
    lookupWeb: lookupWeb,
    lookupLocal: lookupLocalKnowledge,
    isWebGroundOn: isWebGroundOn,
    setWebGround: setWebGround,
    getReplyDepth: getReplyDepth,
    setReplyDepth: setReplyDepth,
    exportSavedNotesTxt: exportSavedNotesTxt,
    loadSessionChat: loadSessionChat,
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
