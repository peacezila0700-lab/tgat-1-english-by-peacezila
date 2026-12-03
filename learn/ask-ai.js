/* v55.4.0 · Floating "Ask AI" Tutor & Selection Translate/Explain (Gemini Free Tier AQ/AIza Key).
   - Works on every screen (auto-hides during timed Mock Exams so real test simulation stays clean).
   - Long-press / highlight any English word or sentence -> 1-tap "✨ แปล/ถาม AI" bar appears.
   - Shares the learner's own local Gemini key (tgat1_gemini_key_v1) with Sentence Studio & Learning Hub.
   - Zero hardcoded secrets, 100% CSP-safe (no inline handlers), XSS-escaped, supports AQ. keys via x-goog-api-key.
   - v55.4.1 hotfix: ทุกคำขอมี timeout · retry แบบ exponential backoff เมื่อเจอ 429/408/5xx · โมเดลหลักคิวเต็ม (503)
     จะสลับไปโมเดลสำรองเองแทนที่จะล้มทันที · ไม่ส่ง temperature (รุ่นใหม่ไม่รับแล้ว) และขอ thinking ระดับต่ำเพื่อลดความช้า */
(function () {
  'use strict';
  var W = window, D = document;
  var KEY_STORE = 'tgat1_gemini_key_v1';
  var MODEL_STORE = 'tgat1_gemini_model_v1';
  if (W.TGAT1AskAI) return;

  /* ---- resilience knobs ---- */
  var REQUEST_TIMEOUT_MS = 20000;   /* สูงสุดต่อ 1 ครั้งที่ยิง */
  var TOTAL_BUDGET_MS = 60000;      /* สูงสุดต่อ 1 คำถาม (ทุกโมเดลรวมกัน) */
  var MAX_ATTEMPTS = 2;             /* ต่อโมเดล */
  var BACKOFF_BASE_MS = 1000;
  var MAX_OUTPUT_TOKENS = 900;      /* thinking tokens นับรวมในเพดานนี้ด้วย */

  /* โมเดลที่ใช้ได้กับ Free Tier · thinking = ระดับการคิดที่ขอ (ลดทั้งความช้าและโควตา) */
  var MODELS = [
    { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (ฉลาด · ฟรี)', thinking: 'LOW' },
    { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (รุ่นใหม่ · ฟรี)', thinking: 'LOW' },
    { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (เร็วสุด · ฟรี)', thinking: 'MINIMAL' },
  ];
  var noThinking = false;           /* ถ้า API ปฏิเสธ thinkingConfig ให้ปิดไปเลยในรอบนี้ */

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

  function callGemini(model, apiKey, prompt, timeoutMs, withThinking) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model.id) + ':generateContent';
    var gen = { maxOutputTokens: MAX_OUTPUT_TOKENS };
    if (withThinking && model.thinking) gen.thinkingConfig = { thinkingLevel: model.thinking };
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { try { ctl.abort(); } catch (_) {} }, timeoutMs) : 0;
    var init = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: 'คุณคือพี่ติวภาษาอังกฤษ TGAT1 ที่อธิบายเป็นภาษาไทยชัดเจน กระชับ เข้าใจง่ายสำหรับนักเรียน ม.6 ถ้าผู้ใช้ส่งคำศัพท์หรือประโยคภาษาอังกฤษมา ให้บอก: 1) คำแปลไทยที่ตรงบริบท 2) โครงสร้างแกรมม่า/จุดที่ออกสอบบ่อยสั้นๆ 3) ตัวอย่างสั้นๆ 1 ประโยคถ้าช่วยจำได้ ตอบกระชับอ่านง่ายบนมือถือ'
          }]
        },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: gen,
      }),
    };
    if (ctl) init.signal = ctl.signal;
    return fetch(url, init).then(function (r) {
      return r.json().then(function (j) { return { status: r.status, ok: r.ok, json: j }; }, function (err) {
        if (err && err.name === 'AbortError') throw err; /* ถูกตัดเวลาระหว่างอ่าน body → ให้ถือเป็น timeout */
        return { status: r.status, ok: r.ok, json: null };
      });
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      return res;
    }, function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  function attempt(model, apiKey, prompt, t0) {
    var left = TOTAL_BUDGET_MS - (Date.now() - t0);
    var timeoutMs = Math.max(4000, Math.min(REQUEST_TIMEOUT_MS, left));
    var sentThinking = Boolean(model.thinking && !noThinking);
    return callGemini(model, apiKey, prompt, timeoutMs, sentThinking).then(function (res) {
      if (res.ok) {
        var cand = res.json && res.json.candidates && res.json.candidates[0];
        var parts = (cand && cand.content && cand.content.parts) || [];
        var text = parts.filter(function (p) { return p && !p.thought; }).map(function (p) { return p.text || ''; }).join('').trim();
        if (text) return { ok: true, text: text, model: model.id };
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
    else if (outOfTime) base = 'ใช้เวลานานผิดปกติ — ลองใหม่อีกครั้ง';
    else if (s === 429) base = 'เรียกเกินโควตา (429) — รอสักครู่แล้วลองใหม่';
    else if (s >= 500) base = 'เซิร์ฟเวอร์ Gemini คิวเต็มชั่วคราว — ลองใหม่อีกครั้ง';
    else if (s === 400 || s === 401 || s === 403) base = 'คำขอถูกปฏิเสธ (HTTP ' + s + ') — ลองเปลี่ยนโมเดลหรือตรวจคีย์';
    else if (s === 404) base = 'โมเดลที่เลือกใช้ไม่ได้กับคีย์นี้ — ลองเปลี่ยนโมเดล';
    else if (s === 0) base = 'เชื่อมต่อเครือข่ายไม่สำเร็จ — ตรวจสัญญาณอินเทอร์เน็ต';
    else base = 'เรียกโมเดลไม่สำเร็จ (HTTP ' + s + ')';
    return { ok: false, error: base, detail: last ? last.detail : '', status: s, tried: tried.slice() };
  }

  function askGemini(prompt) {
    var apiKey = getKey();
    if (!apiKey) return Promise.resolve({ ok: false, needKey: true });
    if (typeof fetch !== 'function') return Promise.resolve({ ok: false, error: 'เบราว์เซอร์ไม่รองรับการเชื่อมต่อ' });
    if (W.navigator && W.navigator.onLine === false) return Promise.resolve({ ok: false, error: 'ออฟไลน์อยู่ ฟีเจอร์ AI ต้องใช้อินเทอร์เน็ต' });

    var chosen = getModel();
    var ids = [chosen].concat(MODELS.map(function (m) { return m.id; }).filter(function (id) { return id !== chosen; }));
    var models = ids.map(findModel);
    var t0 = Date.now(), tried = [], last = null;

    function step(mi, ai) {
      if (mi >= models.length || Date.now() - t0 >= TOTAL_BUDGET_MS) return Promise.resolve(failure(last, tried, Date.now() - t0 >= TOTAL_BUDGET_MS));
      var model = models[mi];
      if (tried.indexOf(model.id) < 0) tried.push(model.id);
      return attempt(model, apiKey, prompt, t0).then(function (res) {
        if (res.ok) return res;
        last = res;
        if (res.kind === 'fatal') return failure(last, tried, false);
        /* 400 ทั้งที่เพิ่งส่ง thinkingConfig ไป = API ไม่รับพารามิเตอร์นี้ → ปิดแล้วลองใหม่กับโมเดลเดิม */
        if (res.status === 400 && res.sentThinking && !noThinking) { noThinking = true; return step(mi, ai); }
        if (res.kind === 'transient' && !res.timedOut && ai + 1 < MAX_ATTEMPTS) {
          return sleep(backoffMs(ai)).then(function () { return step(mi, ai + 1); });
        }
        return step(mi + 1, 0);
      });
    }
    return step(0, 0);
  }

  /* ---- UI Elements (Floating button, Selection Pill, Drawer Modal) ---- */
  var fab = null, selBar = null, drawer = null, lastSelected = '';
  var askSeq = 0; /* กันผลลัพธ์ของคำถามเก่ามาทับของใหม่ */

  function ensureUI() {
    if (!D.body) return;
    if (!fab) {
      fab = D.createElement('button');
      fab.type = 'button';
      fab.className = 'askai-fab';
      fab.id = 'askAiFab';
      fab.setAttribute('aria-label', 'เปิดผู้ช่วย AI ถามภาษาอังกฤษ');
      fab.textContent = '✨ ถาม AI';
      D.body.appendChild(fab);
    }
    if (!selBar) {
      selBar = D.createElement('div');
      selBar.className = 'askai-selbar';
      selBar.id = 'askAiSelBar';
      selBar.hidden = true;
      selBar.innerHTML =
        '<button type="button" class="askai-selbtn" data-askai-sel="translate">✨ แปล &amp; อธิบายคำที่เลือก</button>' +
        '<button type="button" class="askai-selbtn ghost" data-askai-sel="ask">ถามต่อ</button>';
      D.body.appendChild(selBar);
    }
    syncVisibility();
  }

  function syncVisibility() {
    if (fab) fab.hidden = inTimedMock();
    if (selBar && inTimedMock()) selBar.hidden = true;
  }

  function openDrawer(prefillPrompt, autoSend) {
    ensureUI();
    if (!drawer) {
      drawer = D.createElement('div');
      drawer.className = 'askai-backdrop';
      drawer.id = 'askAiDrawer';
      D.body.appendChild(drawer);
    }
    var hasKey = Boolean(getKey());
    var curModel = getModel();
    drawer.hidden = false;
    drawer.innerHTML =
      '<div class="askai-sheet" role="dialog" aria-modal="true" aria-labelledby="askAiTitle">' +
        '<div class="askai-head">' +
          '<div><div class="st-eyebrow">AI ENGLISH TUTOR · GEMINI</div><h2 id="askAiTitle" class="askai-title">ถาม AI ได้ทุกเรื่องภาษาอังกฤษ</h2></div>' +
          '<button type="button" class="st-btn ghost small" data-askai-close="1">ปิด ✕</button>' +
        '</div>' +
        '<details class="askai-cfg"' + (hasKey ? '' : ' open') + '>' +
          '<summary>⚙️ ตั้งค่าคีย์ Gemini ' + (hasKey ? '(บันทึกแล้ว · ใช้ร่วมกันทั้งแอป)' : '(วางคีย์ AQ... หรือ AIza... ฟรี 1 ครั้ง)') + '</summary>' +
          '<div class="askai-cfg-body">' +
            '<label class="askai-lbl">โมเดล <select class="askai-sel" id="askAiModel">' +
              MODELS.map(function (m) {
                return '<option value="' + esc(m.id) + '"' + (m.id === curModel ? ' selected' : '') + '>' + esc(m.label) + '</option>';
              }).join('') +
            '</select></label>' +
            '<div class="askai-key-row">' +
              '<input type="password" id="askAiKeyIn" class="askai-in" autocomplete="off" placeholder="วางคีย์ AQ... จาก Google AI Studio">' +
              '<button type="button" class="st-btn small" data-askai-savekey="1">เก็บคีย์</button>' +
              (hasKey ? '<button type="button" class="st-btn ghost small" data-askai-clearkey="1">ลบคีย์</button>' : '') +
            '</div>' +
            '<p class="askai-note">คีย์เก็บไว้เฉพาะในเครื่องคุณเท่านั้น ไม่ส่งขึ้น GitHub</p>' +
          '</div>' +
        '</details>' +
        '<div class="askai-qrow">' +
          '<textarea id="askAiInput" class="askai-ta" rows="2" placeholder="พิมพ์คำศัพท์ ประโยค หรือข้อสงสัย เช่น คำนี้แปลว่าอะไร / ทำไมใช้ Tense นี้...">' + esc(prefillPrompt || '') + '</textarea>' +
          '<button type="button" class="st-btn" data-askai-send="1">ส่งถาม AI</button>' +
        '</div>' +
        '<div id="askAiOut" class="askai-out" aria-live="polite"></div>' +
      '</div>';

    if (autoSend && prefillPrompt) {
      runAsk(prefillPrompt);
    } else {
      var ta = D.getElementById('askAiInput');
      if (ta) ta.focus();
    }
  }

  function closeDrawer() {
    if (drawer) drawer.hidden = true;
  }

  function runAsk(text) {
    var out = D.getElementById('askAiOut');
    if (!out) return;
    var q = String(text || '').trim();
    if (!q) { out.textContent = 'พิมพ์คำถามหรือคำศัพท์ก่อนกดส่งนะ'; return; }
    if (!getKey()) {
      var cfg = drawer && drawer.querySelector('.askai-cfg');
      if (cfg) cfg.open = true;
      out.textContent = 'ยังไม่ได้ใส่คีย์ Gemini — วางคีย์ AQ... ด้านบน 1 ครั้งก่อนนะ';
      return;
    }
    var my = ++askSeq;
    out.innerHTML = '<p class="askai-loading">กำลังถาม Gemini… (สูงสุด 1 นาที)</p>';
    askGemini(q).then(function (res) {
      if (my !== askSeq) return; /* มีคำถามใหม่กว่าแล้ว ไม่ต้องทับ */
      if (!res.ok) {
        out.innerHTML = '<p class="askai-err">เรียก AI ไม่สำเร็จ: ' + esc(res.error || 'ลองตรวจคีย์อีกครั้ง') +
          (res.detail ? ' <small>(' + esc(String(res.detail).slice(0, 160)) + ')</small>' : '') + '</p>';
        return;
      }
      var safeHtml = esc(res.text || '(ไม่มีคำตอบ)').replace(/\n/g, '<br>');
      out.innerHTML =
        '<div class="askai-ans">' + safeHtml + '</div>' +
        '<p class="askai-meta">ตอบโดย ' + esc(res.model) + ' · AI อาจคลาดเคลื่อนได้ ให้ยึดเฉลยในข้อสอบเป็นหลัก</p>';
    });
  }

  /* ---- Selection watcher (mobile long-press / desktop drag highlight) ---- */
  var selTimer = 0;
  function checkSelection() {
    if (inTimedMock() || (drawer && !drawer.hidden)) {
      if (selBar) selBar.hidden = true;
      return;
    }
    var txt = '';
    try {
      var sel = W.getSelection && W.getSelection();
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
      openDrawer('', false);
      return;
    }
    var selBtn = t.closest('[data-askai-sel]');
    if (selBtn) {
      e.preventDefault();
      var mode = selBtn.getAttribute('data-askai-sel');
      var picked = lastSelected;
      if (selBar) selBar.hidden = true;
      if (mode === 'translate') {
        openDrawer('ช่วยแปลและอธิบายแกรมม่าของข้อความนี้แบบกระชับ:\n"' + picked + '"', true);
      } else {
        openDrawer('ข้อความนี้หมายความว่ายังไง: "' + picked + '" ', false);
      }
      return;
    }
    if (t.closest('[data-askai-close]') || (drawer && e.target === drawer)) {
      e.preventDefault();
      closeDrawer();
      return;
    }
    if (t.closest('[data-askai-savekey]')) {
      e.preventDefault();
      var inp = D.getElementById('askAiKeyIn');
      var out = D.getElementById('askAiOut');
      var val = inp ? inp.value.trim() : '';
      if (!val) { if (out) out.textContent = 'วางคีย์ AQ... ก่อนกดเก็บคีย์นะ'; return; }
      setKey(val);
      if (inp) inp.value = '';
      if (out) out.textContent = 'เก็บคีย์ Gemini ไว้ในเครื่องนี้แล้ว (ใช้ได้ทั้งปุ่มถาม AI, แต่งประโยค และ Learning Hub)';
      return;
    }
    if (t.closest('[data-askai-clearkey]')) {
      e.preventDefault();
      setKey('');
      var outC = D.getElementById('askAiOut');
      if (outC) outC.textContent = 'ลบคีย์ Gemini ออกจากเครื่องนี้แล้ว';
      return;
    }
    if (t.closest('[data-askai-send]')) {
      e.preventDefault();
      var ta = D.getElementById('askAiInput');
      runAsk(ta ? ta.value : '');
    }
  });

  D.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'askAiModel') {
      setModel(e.target.value);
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
    models: MODELS,
    getModel: getModel,
    setModel: setModel,
  });
})();
