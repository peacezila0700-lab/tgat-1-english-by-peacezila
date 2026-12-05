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
    { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite (เร็วสุด · ฟรี)', thinking: 'MINIMAL', maxTokens: 512 },
    { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (ฉลาดขึ้น · ฟรี)', thinking: 'LOW', maxTokens: 900 },
  ];
  var noThinking = false;           /* ถ้า API ปฏิเสธ thinkingConfig ให้ปิดไปเลยในรอบนี้ */

  /* สั่งให้ตอบสั้น = โทเค็นน้อยลง = ใช้เวลาน้อยลง */
  var SYSTEM_PROMPT = 'คุณคือพี่ติวภาษาอังกฤษ TGAT1 อธิบายเป็นภาษาไทยสั้น ๆ เข้าใจง่ายสำหรับนักเรียน ม.6 ' +
    'ถ้าผู้ใช้ส่งคำศัพท์หรือประโยคภาษาอังกฤษมา ให้ตอบ 3 บรรทัด: 1) คำแปลไทยตรงบริบท 2) จุดแกรมม่า/สิ่งที่ออกสอบบ่อย 3) ตัวอย่าง 1 ประโยค ' +
    'ตอบให้สั้นที่สุด ไม่เกิน 4 บรรทัด ไม่ต้องเกริ่นนำ ไม่ต้องสรุปท้าย ถ้าเป็นคำทักทายให้ทักทายสั้น ๆ';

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

  /* ---- answer cache (เก็บเฉพาะในเครื่องนี้ ไม่ส่งขึ้นเซิร์ฟเวอร์) ---- */
  function cacheKey(model, q) { return model + '|' + q.toLowerCase().replace(/\s+/g, ' '); }
  function cacheRead() { try { return JSON.parse(localStorage.getItem(CACHE_STORE) || '{}') || {}; } catch (_) { return {}; } }
  function cacheGet(model, q) {
    try {
      var e = cacheRead()[cacheKey(model, q)];
      if (e && e.text && Date.now() - (e.ts || 0) < CACHE_TTL_MS) return e;
    } catch (_) {}
    return null;
  }
  function cachePut(model, q, text, modelId) {
    try {
      var all = cacheRead();
      all[cacheKey(model, q)] = { text: text, model: modelId, ts: Date.now() };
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

  function buildRequest(model, apiKey, prompt, withThinking, stream) {
    var gen = { maxOutputTokens: model.maxTokens || MAX_OUTPUT_TOKENS };
    if (withThinking && model.thinking) gen.thinkingConfig = { thinkingLevel: model.thinking };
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
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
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

  /* opts: { timeoutMs, deadline, withThinking, onDelta } · มี onDelta = ขอคำตอบแบบ streaming */
  function callGemini(model, apiKey, prompt, opts) {
    var stream = typeof opts.onDelta === 'function';
    var req = buildRequest(model, apiKey, prompt, opts.withThinking, stream);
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
        return callGemini(model, apiKey, prompt, { timeoutMs: opts.timeoutMs, deadline: opts.deadline, withThinking: opts.withThinking });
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

  function attempt(model, apiKey, prompt, t0, onDelta) {
    var left = TOTAL_BUDGET_MS - (Date.now() - t0);
    var timeoutMs = Math.max(4000, Math.min(REQUEST_TIMEOUT_MS, left));
    var sentThinking = Boolean(model.thinking && !noThinking);
    return callGemini(model, apiKey, prompt, {
      timeoutMs: timeoutMs,
      deadline: t0 + TOTAL_BUDGET_MS,
      withThinking: sentThinking,
      onDelta: onDelta,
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

  /* onDelta = แสดงคำตอบทีละคำ (streaming) · onStatus = แจ้งสถานะตอนลองซ้ำ/สลับโมเดล · noCache = ไม่ใช้คำตอบที่จำไว้ (ปุ่มทดสอบ) */
  function askGemini(prompt, onDelta, onStatus, noCache) {
    var q = String(prompt || '').trim();
    var quick = quickReply(q);
    if (quick) return Promise.resolve({ ok: true, text: quick, model: 'local', instant: true });
    var apiKey = getKey();
    if (!apiKey) return Promise.resolve({ ok: false, needKey: true });
    if (typeof fetch !== 'function') return Promise.resolve({ ok: false, error: 'เบราว์เซอร์ไม่รองรับการเชื่อมต่อ' });
    if (W.navigator && W.navigator.onLine === false) return Promise.resolve({ ok: false, error: 'ออฟไลน์อยู่ ฟีเจอร์ AI ต้องใช้อินเทอร์เน็ต' });

    var chosen = getModel();
    var hit = noCache ? null : cacheGet(chosen, q);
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
      return attempt(model, apiKey, q, t0, onDelta).then(function (res) {
        if (res.ok) {
          if (!res.truncated && !noCache) cachePut(chosen, q, res.text, res.model);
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

  function ensureUI() {
    if (!D.body) return;
    if (!fab) {
      fab = D.createElement('button');
      fab.type = 'button';
      fab.className = 'askai-fab';
      fab.id = 'askAiFab';
      fab.setAttribute('aria-label', 'เปิดแชทผู้ช่วย AI');
      fab.setAttribute('aria-expanded', 'false');
      fab.textContent = 'ถาม AI';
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

  function renderMessages() {
    var box = D.getElementById('askAiFeed');
    if (!box) return;
    var hasKey = Boolean(getKey());
    if (!chatLog.length) {
      if (!hasKey) {
        box.innerHTML =
          '<div class="askai-msg is-ai">' +
            '<p class="askai-btext">ยังไม่ได้ใส่คีย์ Google AI ฟรี — ไปใส่คีย์และเลือกโมเดลครั้งเดียวในหน้าตั้งค่าได้เลย</p>' +
            '<button type="button" class="st-btn small askai-go-set" data-askai-settings="1">ไปหน้าตั้งค่าใส่คีย์ Gemini →</button>' +
          '</div>';
      } else {
        box.innerHTML =
          '<div class="askai-msg is-ai">' +
            '<p class="askai-btext">พิมพ์คำศัพท์ ประโยค หรือก๊อปโจทย์มาถามได้เลย เปิดทิ้งไว้ข้างๆ เพื่อเทียบกับข้อสอบได้ทันที</p>' +
          '</div>';
      }
      return;
    }
    box.innerHTML = chatLog.map(function (m) {
      if (m.role === 'user') {
        return '<div class="askai-msg is-user"><div class="askai-btext">' + esc(m.text).replace(/\n/g, '<br>') + '</div></div>';
      }
      return '<div class="askai-msg is-ai' + (m.isErr ? ' is-err' : '') + '">' +
        '<div class="askai-btext">' + (m.loading ? '<span class="askai-loading">' + esc(m.loading) + '</span>' : esc(m.text).replace(/\n/g, '<br>')) + '</div>' +
        (m.needKey ? '<button type="button" class="st-btn small askai-go-set" data-askai-settings="1">ไปหน้าตั้งค่าใส่คีย์ Gemini →</button>' : '') +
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
      drawer.setAttribute('aria-label', 'แชทผู้ช่วย AI');
      drawer.innerHTML =
        '<div class="askai-mhead">' +
          '<div class="askai-mhead-info">' +
            '<strong class="askai-mtitle">พี่ติว AI</strong>' +
            '<span class="askai-msub">เทียบกับโจทย์ข้างๆ ได้เลย</span>' +
          '</div>' +
          '<div class="askai-mhead-acts">' +
            '<button type="button" class="askai-iconbtn" data-askai-clear="1" title="ล้างแชท" aria-label="ล้างแชท">ล้าง</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-settings="1" title="ตั้งค่าคีย์และโมเดล" aria-label="ตั้งค่า AI">⚙</button>' +
            '<button type="button" class="askai-iconbtn" data-askai-close="1" title="พับแชท" aria-label="ปิดแชท">✕</button>' +
          '</div>' +
        '</div>' +
        '<div id="askAiFeed" class="askai-feed" aria-live="polite"></div>' +
        '<div class="askai-composer">' +
          '<textarea id="askAiInput" class="askai-ta" rows="1" placeholder="พิมพ์ถามสั้นๆ… (Enter เพื่อส่ง)"></textarea>' +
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

  function runAsk(text) {
    var q = String(text || '').trim();
    if (!q) return;
    if (drawer && drawer.hidden) openDrawer('', false);

    chatLog.push({ role: 'user', text: q });
    if (chatLog.length > 24) chatLog = chatLog.slice(-24);

    if (!getKey() && !quickReply(q)) {
      chatLog.push({
        role: 'ai',
        text: 'ยังไม่ได้ใส่คีย์ Gemini — แตะปุ่มด้านล่างไปวางคีย์ Google AI ฟรีในหน้าตั้งค่า 1 ครั้งก่อนนะ',
        needKey: true
      });
      renderMessages();
      return;
    }

    var my = ++askSeq;
    var t0 = Date.now();
    var acc = '', got = false;
    var aiMsg = { role: 'ai', text: '', loading: 'กำลังพิมพ์…', meta: '' };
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
    askGemini(q, onDelta, onStatus).then(function (res) {
      if (my !== askSeq) return;
      aiMsg.loading = '';
      if (!res.ok) {
        aiMsg.isErr = true;
        aiMsg.needKey = Boolean(res.needKey);
        aiMsg.text = (res.error || 'เรียก AI ไม่สำเร็จ ลองตรวจคีย์ในตั้งค่าอีกครั้ง') +
          (res.detail ? ' (' + String(res.detail).slice(0, 120) + ')' : '');
        renderMessages();
        return;
      }
      if (!got) aiMsg.text = res.text || '(ไม่มีคำตอบ)';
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
    askStream: function (prompt, onDelta, onStatus) { return askGemini(prompt, onDelta, onStatus); },
    clearCache: function () { try { localStorage.removeItem(CACHE_STORE); } catch (_) {} },
    models: MODELS,
    getModel: getModel,
    setModel: setModel,
  });
})();
