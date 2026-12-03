/* v55.4.0 · Floating "Ask AI" Tutor & Selection Translate/Explain (Gemini Free Tier AQ/AIza Key).
   - Works on every screen (auto-hides during timed Mock Exams so real test simulation stays clean).
   - Long-press / highlight any English word or sentence -> 1-tap "✨ แปล/ถาม AI" bar appears.
   - Shares the learner's own local Gemini key (tgat1_gemini_key_v1) with Sentence Studio & Learning Hub.
   - Zero hardcoded secrets, 100% CSP-safe (no inline handlers), XSS-escaped, supports AQ. keys via x-goog-api-key. */
(function () {
  'use strict';
  var W = window, D = document;
  var KEY_STORE = 'tgat1_gemini_key_v1';
  var MODEL_STORE = 'tgat1_gemini_model_v1';
  if (W.TGAT1AskAI) return;

  var MODELS = [
    { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (ฉลาดสุด · ฟรี)' },
    { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (เร็วสุด · ฟรี)' },
    { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (สำรอง)' },
  ];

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

  function callGemini(model, apiKey, prompt) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
    return fetch(url, {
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
        generationConfig: { temperature: 0.25, maxOutputTokens: 480 },
      }),
    }).then(function (r) {
      return r.json().then(function (j) { return { status: r.status, ok: r.ok, json: j }; });
    });
  }

  function askGemini(prompt) {
    var apiKey = getKey();
    if (!apiKey) return Promise.resolve({ ok: false, needKey: true });
    if (typeof fetch !== 'function') return Promise.resolve({ ok: false, error: 'เบราว์เซอร์ไม่รองรับการเชื่อมต่อ' });

    var chosen = getModel();
    var chain = [chosen].concat(MODELS.map(function (m) { return m.id; }).filter(function (id) { return id !== chosen; }));

    function tryIdx(i) {
      if (i >= chain.length) return Promise.resolve({ ok: false, error: 'เรียกโมเดลไม่สำเร็จ ลองตรวจคีย์อีกครั้ง' });
      return callGemini(chain[i], apiKey, prompt).then(function (res) {
        if (!res.ok && (res.status === 404 || res.status === 429) && i + 1 < chain.length) {
          return tryIdx(i + 1);
        }
        if (!res.ok) {
          var msg = (res.json && res.json.error && res.json.error.message) || ('HTTP ' + res.status);
          return { ok: false, error: msg };
        }
        var text = res.json && res.json.candidates && res.json.candidates[0] &&
          res.json.candidates[0].content && res.json.candidates[0].content.parts &&
          res.json.candidates[0].content.parts[0] && res.json.candidates[0].content.parts[0].text || '';
        return { ok: true, text: text.trim(), model: chain[i] };
      });
    }
    return tryIdx(0).catch(function (e) {
      return { ok: false, error: (e && e.message) || 'เชื่อมต่อ Gemini ไม่สำเร็จ' };
    });
  }

  /* ---- UI Elements (Floating button, Selection Pill, Drawer Modal) ---- */
  var fab = null, selBar = null, drawer = null, lastSelected = '';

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
    out.innerHTML = '<p class="askai-loading">กำลังถาม Gemini…</p>';
    askGemini(q).then(function (res) {
      if (!res.ok) {
        out.innerHTML = '<p class="askai-err">เรียก AI ไม่สำเร็จ: ' + esc(res.error || 'ลองตรวจคีย์อีกครั้ง') + '</p>';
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
