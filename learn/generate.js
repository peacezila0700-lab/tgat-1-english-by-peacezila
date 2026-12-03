/* v55.3.0 · Guided Sentence Studio + Online Grammar Check (LanguageTool Public API + Optional Gemini Free Tier).
   - Zero hardcoded secrets: Gemini API key is entered by the learner in their own browser only (type="password", never echoed).
   - Layer 1 (automatic, no key): LanguageTool Public HTTP API (https://api.languagetool.org/v2/check) with 1-tap fix chips.
   - Layer 2 (optional, user key): Gemini API Free Tier (x-goog-api-key header) for Thai grammar & meaning feedback.
   - Plus POS-aware Sentence Frames, Voice Input, TTS playback, and Self-Generated Cloze Quiz.
   Zero edits to core layout; 100% CSP-safe & XSS-escaped. */
(function () {
  'use strict';
  var W = window, D = document;
  var KEY = 'tgat1_mysentences_v1';
  var GEMINI_KEY_STORE = 'tgat1_gemini_key_v1';
  if (W.TGAT1Generate && W.TGAT1Generate.version === '55.3.0') return;

  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || '{}');
      return o && typeof o === 'object' ? o : {};
    } catch (e) { return {}; }
  }
  function save(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  function getGeminiKey() {
    try { return (localStorage.getItem(GEMINI_KEY_STORE) || '').trim(); } catch (_) { return ''; }
  }
  function setGeminiKey(v) {
    try {
      var k = String(v || '').trim();
      if (k) localStorage.setItem(GEMINI_KEY_STORE, k);
      else localStorage.removeItem(GEMINI_KEY_STORE);
    } catch (_) {}
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function lookupMeta(word) {
    var w = String(word || '').trim();
    if (!w) return null;
    try {
      if (typeof W.TGAT1_wordByKey === 'function') return W.TGAT1_wordByKey(w) || null;
      var words = W.STUDIO_DATA && W.STUDIO_DATA.words;
      if (Array.isArray(words)) {
        var lo = w.toLowerCase();
        for (var i = 0; i < words.length; i++) {
          if (words[i] && String(words[i].w).toLowerCase() === lo) return words[i];
        }
      }
    } catch (_) {}
    return null;
  }

  function normPos(rawPos) {
    var p = String(rawPos || '').toLowerCase();
    if (p.indexOf('phr') >= 0) return 'phrv';
    if (/\badj\b|adjective/.test(p)) return 'adj';
    if (/\badv\b|adverb/.test(p)) return 'adv';
    if (/\bv\b|verb/.test(p)) return 'v';
    if (/\bn\b|noun/.test(p)) return 'n';
    return 'gen';
  }

  function buildFrames(word, posCode) {
    var w = String(word || '').trim();
    var art = /^[aeiou]/i.test(w) ? 'an' : 'a';
    if (posCode === 'adj') {
      return [
        { label: 'วางหน้าคำนาม (a/an + adj + N)', tpl: 'We talked about ' + art + ' ' + w + ' problem at school today.' },
        { label: 'วางหลัง is/are (S + be + adj)', tpl: 'This plan seems very ' + w + ' for our group.' },
        { label: 'เล่าเรื่องตัวเอง', tpl: 'I think my daily routine is quite ' + w + ' right now.' },
      ];
    }
    if (posCode === 'v' || posCode === 'phrv') {
      return [
        { label: 'ตั้งใจทำ (try to + V1)', tpl: 'I try to ' + w + ' my study schedule every week.' },
        { label: 'ควรทำ (should + V1)', tpl: 'Students should ' + w + ' this skill before the exam.' },
        { label: 'เล่าเรื่องเพื่อน/ทีม', tpl: 'My friends and I plan to ' + w + ' together this weekend.' },
      ];
    }
    if (posCode === 'n') {
      return [
        { label: 'เป็นกรรม (need/have + a/the + N)', tpl: 'Our team needs a clear ' + w + ' before Friday.' },
        { label: 'เป็นประธาน (The + N + helps...)', tpl: 'The ' + w + ' helped me understand the lesson better.' },
        { label: 'เรื่องใกล้ตัว', tpl: 'I learned about this ' + w + ' from my English class.' },
      ];
    }
    if (posCode === 'adv') {
      return [
        { label: 'ขยายกริยา (S + adv + V)', tpl: 'My English score ' + w + ' improved after daily practice.' },
        { label: 'ขยายท้ายประโยค', tpl: 'She explained the difficult grammar rule very ' + w + '.' },
      ];
    }
    return [
      { label: 'โครงประโยคพื้นฐาน (เรื่องเรียน)', tpl: 'In my English class, we practiced using ' + w + ' in context.' },
      { label: 'โครงประโยคชีวิตประจำวัน', tpl: 'Yesterday I noticed ' + w + ' while reading an article.' },
    ];
  }

  function posGuideText(posCode) {
    if (posCode === 'adj') return 'คำคุณศัพท์ (adj) · วางหน้าคำนาม (an internal issue) หรือหลัง is/am/are/seem';
    if (posCode === 'v') return 'คำกริยา (v) · วางหลังประธาน หรือหลัง to / should / can (เช่น try to + V1)';
    if (posCode === 'phrv') return 'กริยาวลี (phr v) · ใช้ยกชุดตามหลังประธานหรือ to / should';
    if (posCode === 'n') return 'คำนาม (n) · มักมี a/an/the/my นำหน้า หรือใช้เป็นประธาน/กรรมของประโยค';
    if (posCode === 'adv') return 'คำวิเศษณ์ (adv) · วางหน้ากริยาแท้ หรือท้ายประโยคเพื่อบอกลักษณะ/ระดับ';
    return 'แตะโครงประโยคด้านล่างแล้วเปลี่ยนคำให้เป็นเรื่องของคุณเองได้เลย';
  }

  function forms(w) {
    w = w.toLowerCase().trim();
    var b = w.replace(/e$/, '');
    var out = [w, w + 's', w + 'es', w + 'ed', w + 'd', w + 'ing', b + 'ing', w + 'er', w + 'ly'];
    if (/y$/.test(w)) out.push(w.slice(0, -1) + 'ies', w.slice(0, -1) + 'ied');
    if (/[^aeiou][aeiou][bdgmnprt]$/.test(w)) out.push(w + w.slice(-1) + 'ed', w + w.slice(-1) + 'ing');
    return out;
  }

  function uses(s, w) {
    var t = ' ' + s.toLowerCase().replace(/[^a-z' -]/g, ' ').replace(/\s+/g, ' ') + ' ';
    if (w.indexOf(' ') >= 0) return t.indexOf(' ' + w.toLowerCase() + ' ') >= 0;
    return forms(w).some(function (f) { return t.indexOf(' ' + f + ' ') >= 0; });
  }

  function check(s, w, posCode) {
    var tips = [];
    var trimmed = String(s || '').trim();
    var words = trimmed.split(/\s+/).filter(Boolean);
    if (!uses(trimmed, w)) tips.push('ยังไม่มีคำว่า “' + w + '” ในประโยค');
    if (words.length < 5) tips.push('ลองให้ยาวขึ้นอีกนิด (อย่างน้อย 5 คำ) จะได้เห็นบริบทชัด');
    if (/[ก-๙]/.test(trimmed)) tips.push('ลองเขียนเป็นภาษาอังกฤษทั้งประโยค (ใช้โครงไกด์ด้านบนช่วยได้)');

    var low = trimmed.toLowerCase();
    var wl = String(w || '').toLowerCase();
    if (posCode === 'adj' && new RegExp('\\b(i|you|we|they|he|she|it)\\s+' + wl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(low)) {
      tips.push('“' + w + '” เป็นคำคุณศัพท์ (adj) ต้องมี is/am/are คั่น (เช่น It is ' + w + ') หรือวางหน้าคำนาม');
    }
    if (posCode === 'n' && new RegExp('\\b(i|you|we|they)\\s+' + wl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+it\\b').test(low)) {
      tips.push('“' + w + '” เป็นคำนาม (n) ไม่ใช่กริยา ลองใส่กริยาหน้าคำนี้ เช่น have/need a ' + w);
    }
    if (/^(i|you|we|they|he|she|it)\s+(do|got|get|buy)\s+it\b/i.test(trimmed)) {
      tips.push('ลองเปลี่ยน “it” เป็นคำนามจริงในชีวิตประจำวัน จะช่วยให้สมองจำภาพคำนี้แม่นขึ้นมาก');
    }
    return tips;
  }

  /* ---- Layer 1: LanguageTool Public HTTP API (free, no key) ---- */
  function checkOnlineLT(text) {
    if (typeof fetch !== 'function') return Promise.resolve({ ok: false, offline: true, matches: [] });
    var body = new URLSearchParams();
    body.set('text', String(text || ''));
    body.set('language', 'en-US');
    return fetch('https://api.languagetool.org/v2/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (data) {
      var matches = Array.isArray(data && data.matches) ? data.matches : [];
      return { ok: true, matches: matches };
    }).catch(function () {
      return { ok: false, offline: true, matches: [] };
    });
  }

  function applyLTReplacement(text, offset, length, replacement) {
    return text.slice(0, offset) + replacement + text.slice(offset + length);
  }

  /* ---- Layer 2: Optional Gemini Free Tier (Thai grammar + naturalness coach) ---- */
  /* ---- Layer 2 resilience (v55.4.1 hotfix): timeout · retry 429/408/5xx · สลับโมเดลเมื่อคิวเต็ม (503) ---- */
  var GEMINI_MODELS = [
    { id: 'gemini-3.8-flash', thinking: 'LOW' },
    { id: 'gemini-4-hydrogen', thinking: 'LOW' },
    { id: 'gemini-3.5-flash-lite', thinking: 'MINIMAL' },
  ];
  var GEMINI_TIMEOUT_MS = 20000, GEMINI_BUDGET_MS = 60000, GEMINI_MAX_ATTEMPTS = 2;
  var geminiNoThinking = false;

  function geminiFindModel(id) {
    for (var i = 0; i < GEMINI_MODELS.length; i++) if (GEMINI_MODELS[i].id === id) return GEMINI_MODELS[i];
    return GEMINI_MODELS[0];
  }
  function geminiSleep(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
  function geminiBackoff(attempt) { return 1000 * Math.pow(2, attempt) + Math.floor(Math.random() * 400); }
  function geminiMessage(json) { return String((json && json.error && (json.error.message || json.error.status)) || ''); }
  function geminiIsKeyProblem(status, json) {
    if (status !== 400 && status !== 401 && status !== 403) return false;
    return /api[\s_-]*key|key not valid|API_KEY_INVALID|API_KEY_EXPIRED|API_KEY_SERVICE_BLOCKED/i.test(geminiMessage(json));
  }
  function geminiClassify(status, json) {
    if (geminiIsKeyProblem(status, json)) return 'fatal';
    if (status === 408 || status === 429 || status >= 500) return 'transient';
    if (status === 400 || status === 401 || status === 403 || status === 404) return 'unavailable';
    return 'fatal';
  }

  function callGeminiModel(model, apiKey, word, sentence, timeoutMs, withThinking) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model.id) + ':generateContent';
    var gen = { maxOutputTokens: 600, responseMimeType: 'application/json' };
    if (withThinking && model.thinking) gen.thinkingConfig = { thinkingLevel: model.thinking };
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { try { ctl.abort(); } catch (_) {} }, timeoutMs) : 0;
    var prompt =
      'You are a friendly Thai TGAT1 English tutor. Check this student sentence using the target word "' + word + '".\n' +
      'Sentence: "' + sentence + '"\n' +
      'Reply strictly in JSON (no markdown fences) with keys:\n' +
      '{"ok": boolean, "thaiNote": "1-2 short Thai sentences explaining grammar/meaning errors or praising if correct", "better": "one natural, grammatically correct English sentence using the target word"}';
    var init = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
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

  function checkOnlineGemini(word, sentence) {
    var apiKey = getGeminiKey();
    if (!apiKey) return Promise.resolve({ ok: false, needKey: true });
    if (typeof fetch !== 'function') return Promise.resolve({ ok: false, error: 'เบราว์เซอร์ไม่รองรับ fetch' });
    if (W.navigator && W.navigator.onLine === false) return Promise.resolve({ ok: false, error: 'ออฟไลน์อยู่' });

    var pref = (function () { try { return (localStorage.getItem('tgat1_gemini_model_v1') || '').trim(); } catch (_) { return ''; } })();
    var ids = [pref].concat(GEMINI_MODELS.map(function (m) { return m.id; })).filter(function (id, i, a) { return id && a.indexOf(id) === i; });
    var models = ids.map(geminiFindModel);
    var t0 = Date.now(), last = null;

    function parseOk(res) {
      var cand = res.json && res.json.candidates && res.json.candidates[0];
      var parts = (cand && cand.content && cand.content.parts) || [];
      var raw = parts.filter(function (p) { return p && !p.thought; }).map(function (p) { return p.text || ''; }).join('');
      var cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
      if (!cleaned) {
        var why = cand && cand.finishReason;
        return { ok: false, kind: 'unavailable', status: res.status, detail: 'ไม่มีคำตอบ' + (why ? ' (' + why + ')' : '') };
      }
      try {
        var parsed = JSON.parse(cleaned);
        return {
          ok: true,
          isGood: Boolean(parsed.ok),
          thaiNote: String(parsed.thaiNote || ''),
          better: String(parsed.better || ''),
        };
      } catch (_) {
        return { ok: true, isGood: false, thaiNote: cleaned.slice(0, 260), better: '' };
      }
    }

    function attempt(model) {
      var left = GEMINI_BUDGET_MS - (Date.now() - t0);
      var timeoutMs = Math.max(4000, Math.min(GEMINI_TIMEOUT_MS, left));
      var sentThinking = Boolean(model.thinking && !geminiNoThinking);
      return callGeminiModel(model, apiKey, word, sentence, timeoutMs, sentThinking).then(function (res) {
        if (res.ok) return parseOk(res);
        return {
          ok: false,
          kind: geminiClassify(res.status, res.json),
          keyProblem: geminiIsKeyProblem(res.status, res.json),
          status: res.status,
          detail: geminiMessage(res.json) || ('HTTP ' + res.status),
          sentThinking: sentThinking,
        };
      }).catch(function (e) {
        var aborted = Boolean(e && e.name === 'AbortError');
        return { ok: false, kind: 'transient', status: 0, timedOut: aborted, detail: aborted ? 'หมดเวลาเชื่อมต่อ' : ((e && e.message) || 'เครือข่ายขัดข้อง') };
      });
    }

    function fail() {
      var s = last ? last.status : 0;
      var msg;
      if (last && last.keyProblem) msg = 'คีย์ Gemini ไม่ถูกต้องหรือถูกระงับ';
      else if (s === 429) msg = 'เรียกเกินโควตา (429) รอสักครู่แล้วลองใหม่';
      else if (s >= 500) msg = 'เซิร์ฟเวอร์ Gemini คิวเต็มชั่วคราว ลองใหม่อีกครั้ง';
      else if (s === 0) msg = 'เชื่อมต่อเครือข่ายไม่สำเร็จ';
      else msg = 'HTTP ' + s;
      return { ok: false, error: msg + (last && last.detail ? ' · ' + last.detail : '') };
    }

    function step(mi, ai) {
      if (mi >= models.length || Date.now() - t0 >= GEMINI_BUDGET_MS) return Promise.resolve(fail());
      var model = models[mi];
      return attempt(model).then(function (res) {
        if (res.ok) return res;
        last = res;
        if (res.kind === 'fatal') return fail();
        /* 400 ทั้งที่เพิ่งส่ง thinkingConfig ไป = API ไม่รับพารามิเตอร์นี้ → ปิดแล้วลองใหม่กับโมเดลเดิม */
        if (res.status === 400 && res.sentThinking && !geminiNoThinking) { geminiNoThinking = true; return step(mi, ai); }
        if (res.kind === 'transient' && !res.timedOut && ai + 1 < GEMINI_MAX_ATTEMPTS) {
          return geminiSleep(geminiBackoff(ai)).then(function () { return step(mi, ai + 1); });
        }
        return step(mi + 1, 0);
      });
    }
    return step(0, 0);
  }

  function speakText(txt) {
    try {
      if (W.TGAT1_AUDIO && typeof W.TGAT1_AUDIO.speak === 'function') { W.TGAT1_AUDIO.speak(txt); return; }
      if (W.speechSynthesis) {
        W.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(txt);
        u.lang = 'en-US';
        u.rate = 0.95;
        W.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }

  function hasSpeechRec() {
    return Boolean(W.SpeechRecognition || W.webkitSpeechRecognition);
  }

  function totalSavedCount() {
    var all = load(), n = 0;
    Object.keys(all).forEach(function (k) { if (Array.isArray(all[k])) n += all[k].length; });
    return n;
  }

  function maskWordInSentence(sentence, word) {
    var fs = word.indexOf(' ') >= 0 ? [word] : forms(word);
    fs.sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < fs.length; i++) {
      var re = new RegExp('\\b' + fs[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
      if (re.test(sentence)) return sentence.replace(re, '________');
    }
    return sentence;
  }

  function pickLookalikeDistractors(targetWord, allSavedWords) {
    var tgt = String(targetWord || '').toLowerCase();
    var prefix = tgt.slice(0, 2);
    var pool = [];
    try {
      var dict = (W.STUDIO_DATA && W.STUDIO_DATA.words) || [];
      for (var i = 0; i < dict.length; i++) {
        var row = dict[i];
        if (!row || !row.w) continue;
        var wl = String(row.w).toLowerCase();
        if (wl === tgt) continue;
        if (wl.slice(0, 2) === prefix || Math.abs(wl.length - tgt.length) <= 2) {
          pool.push(row.w);
          if (pool.length >= 60) break;
        }
      }
    } catch (_) {}
    allSavedWords.forEach(function (sw) {
      if (sw.toLowerCase() !== tgt) pool.push(sw);
    });
    for (var j = pool.length - 1; j > 0; j--) {
      var r = Math.floor(Math.random() * (j + 1));
      var tmp = pool[j]; pool[j] = pool[r]; pool[r] = tmp;
    }
    var out = [], seen = {};
    seen[tgt] = true;
    for (var k = 0; k < pool.length && out.length < 3; k++) {
      var lo = String(pool[k]).toLowerCase();
      if (!seen[lo]) { seen[lo] = true; out.push(pool[k]); }
    }
    var fallbacks = ['maintain', 'consider', 'approach', 'response'];
    for (var m = 0; m < fallbacks.length && out.length < 3; m++) {
      if (!seen[fallbacks[m]]) { seen[fallbacks[m]] = true; out.push(fallbacks[m]); }
    }
    return out;
  }

  var QUIZ = null;

  function openSentenceBank(mode) {
    var app = D.getElementById('app');
    if (!app) return;
    var all = load();
    var entries = [];
    Object.keys(all).forEach(function (w) {
      var list = Array.isArray(all[w]) ? all[w] : [];
      list.forEach(function (sent) { entries.push({ word: w, sentence: sent }); });
    });

    if (mode === 'quiz' && entries.length > 0) {
      for (var i = entries.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = entries[i]; entries[i] = entries[j]; entries[j] = t;
      }
      var savedWords = Object.keys(all);
      QUIZ = {
        items: entries.slice(0, 10).map(function (e) {
          var meta = lookupMeta(e.word);
          var dists = pickLookalikeDistractors(e.word, savedWords);
          var opts = [e.word].concat(dists);
          for (var a = opts.length - 1; a > 0; a--) {
            var b = Math.floor(Math.random() * (a + 1));
            var tmp = opts[a]; opts[a] = opts[b]; opts[b] = tmp;
          }
          return {
            word: e.word,
            th: (meta && meta.th) || '',
            sentence: e.sentence,
            masked: maskWordInSentence(e.sentence, e.word),
            opts: opts,
            answer: opts.indexOf(e.word),
          };
        }),
        idx: 0,
        score: 0,
        picked: -1,
      };
      renderQuiz();
      return;
    }

    QUIZ = null;
    app.innerHTML =
      '<div class="st-section-head">' +
        '<div><div class="st-eyebrow">MY SENTENCE BANK · GENERATION EFFECT</div>' +
        '<h1 class="st-title">สมุดประโยคที่ฉันแต่งเอง (' + entries.length + ')</h1>' +
        '<p class="st-subtitle">ประโยคที่คุณแต่งเองคือตัวช่วยจำที่แม่นที่สุด กดฟังเสียงหรือเอากลับมาฝึกเติมคำแบบเจาะช่องว่างได้เลย</p></div>' +
        '<button type="button" class="st-btn ghost" data-gen-close="1">กลับ</button>' +
      '</div>' +
      (entries.length
        ? '<div class="st-card gen-bank-top"><button type="button" class="st-btn" data-gen-quiz="1">ฝึกเติมคำจากประโยคของฉัน (' + Math.min(10, entries.length) + ' ข้อ)</button></div>' +
          '<div class="gen-bank-list">' +
          entries.slice().reverse().map(function (e) {
            var meta = lookupMeta(e.word);
            return '<div class="st-card gen-bank-item">' +
              '<div class="gen-bank-head"><b>' + esc(e.word) + '</b>' + (meta && meta.th ? '<small>' + esc(meta.th) + '</small>' : '') +
              '<button type="button" class="st-btn ghost gen-spk" data-gen-speak="' + esc(e.sentence) + '">🔊 ฟัง</button></div>' +
              '<p class="gen-bank-sent" lang="en">' + esc(e.sentence) + '</p>' +
            '</div>';
          }).join('') + '</div>'
        : '<div class="st-card"><p class="st-subtitle">ยังไม่มีประโยคที่บันทึกไว้ ลองแต่งประโยคตอนเรียนคำศัพท์ใน Learning Hub แล้วประโยคจะมาเก็บไว้ที่นี่อัตโนมัติครับ</p></div>');
  }

  function renderQuiz() {
    var app = D.getElementById('app');
    if (!app || !QUIZ) return;
    if (QUIZ.idx >= QUIZ.items.length) {
      var pct = Math.round((QUIZ.score / Math.max(1, QUIZ.items.length)) * 100);
      app.innerHTML =
        '<div class="st-section-head"><div><div class="st-eyebrow">SELF-GENERATED CLOZE · SUMMARY</div><h1 class="st-title">ทวนประโยคของตัวเองจบแล้ว!</h1></div>' +
        '<button type="button" class="st-btn ghost" data-gen-bank="1">กลับสมุดประโยค</button></div>' +
        '<div class="st-card ge-summary"><div class="ge-score">' + pct + '%</div>' +
        '<p class="st-subtitle">จำได้ ' + QUIZ.score + ' จาก ' + QUIZ.items.length + ' ประโยคที่คุณแต่งเอง</p>' +
        '<div class="ge-actions"><button type="button" class="st-btn" data-gen-quiz="1">ฝึกอีกรอบ</button>' +
        '<button type="button" class="st-btn ghost" data-gen-bank="1">ดูสมุดประโยค</button></div></div>';
      QUIZ = null;
      return;
    }
    var item = QUIZ.items[QUIZ.idx];
    var locked = QUIZ.picked >= 0;
    app.innerHTML =
      '<div class="st-section-head">' +
        '<div><div class="st-eyebrow">MY SENTENCE CLOZE · ข้อ ' + (QUIZ.idx + 1) + '/' + QUIZ.items.length + '</div>' +
        '<h1 class="st-title">เติมคำลงในประโยคที่คุณเคยแต่งเอง</h1></div>' +
        '<button type="button" class="st-btn ghost" data-gen-bank="1">ออก</button>' +
      '</div>' +
      '<div class="st-card">' +
        (item.th ? '<p class="st-subtitle">ความหมายคำที่หายไป: <b>' + esc(item.th) + '</b></p>' : '') +
        '<div class="ge-stem" lang="en">' + esc(item.masked) + '</div>' +
        '<div class="ge-opts">' +
          item.opts.map(function (o, idx) {
            var cls = 'ge-opt';
            if (locked) {
              if (idx === item.answer) cls += ' is-correct';
              else if (idx === QUIZ.picked) cls += ' is-wrong';
            }
            return '<button type="button" class="' + cls + '" data-gen-qpick="' + idx + '"' + (locked ? ' disabled' : '') + '>' +
              '<span class="ge-letter">' + String.fromCharCode(65 + idx) + '</span><span>' + esc(o) + '</span></button>';
          }).join('') +
        '</div>' +
        (locked
          ? '<div class="st-alert ge-exp"><b>' + (QUIZ.picked === item.answer ? '✓ จำประโยคของตัวเองได้เป๊ะ!' : '✕ คำที่ถูกคือ ' + esc(item.word)) + '</b><br>' +
            '<span lang="en">' + esc(item.sentence) + '</span> ' +
            '<button type="button" class="st-btn ghost gen-spk" data-gen-speak="' + esc(item.sentence) + '">🔊 ฟัง</button></div>' +
            '<div class="ge-actions"><button type="button" class="st-btn" data-gen-qnext="1">' +
            (QUIZ.idx === QUIZ.items.length - 1 ? 'ดูสรุปผล' : 'ข้อถัดไป →') + '</button></div>'
          : '') +
      '</div>';
  }

  function box(word) {
    var meta = lookupMeta(word);
    var posCode = normPos(meta && meta.pos);
    var frames = buildFrames(word, posCode);
    var list = (load()[word.toLowerCase()] || []);
    var savedAll = totalSavedCount();
    var hasKey = Boolean(getGeminiKey());

    var frameBtns = frames.map(function (f) {
      return '<button type="button" class="gen-frame" data-gen-tpl="' + esc(f.tpl) + '">' + esc(f.label) + '</button>';
    }).join('');

    return '<section class="gen gen-v2" data-gen-word="' + esc(word) + '" data-gen-pos="' + esc(posCode) + '">' +
      '<div class="gen-top">' +
        '<h2 class="gen-h">ฝึกแต่งประโยค + ตรวจแกรมม่าออนไลน์ <span>ช่วยให้จำได้นานขึ้น 25–40%</span></h2>' +
        (savedAll > 0 ? '<button type="button" class="gen-bank-btn" data-gen-bank="1">สมุดประโยคของฉัน (' + savedAll + ')</button>' : '') +
      '</div>' +
      '<p class="gen-guide">' + esc(posGuideText(posCode)) + '</p>' +
      '<div class="gen-frames" aria-label="โครงประโยคช่วยแต่ง">' + frameBtns + '</div>' +
      '<div class="gen-row">' +
        '<label class="gen-sr" for="genIn">ประโยคของฉัน</label>' +
        '<input id="genIn" class="gen-in" type="text" lang="en" autocomplete="off" autocapitalize="sentences" spellcheck="true" maxlength="180" placeholder="แตะโครงด้านบน หรือพิมพ์ประโยคที่ใช้คำว่า ' + esc(word) + '...">' +
        (hasSpeechRec() ? '<button type="button" class="st-btn ghost small gen-mic" data-gen-mic="1" aria-label="พูดแต่งประโยคด้วยเสียง" title="พูดแต่งประโยคด้วยเสียง">🎤</button>' : '') +
        '<button type="button" class="st-btn small gen-save">ตรวจ &amp; บันทึก</button>' +
      '</div>' +
      '<div class="gen-ai-bar">' +
        '<button type="button" class="gen-frame" data-gen-ai="1">✨ ให้ Gemini ตรวจ &amp; อธิบายไทย' + (hasKey ? '' : ' (ตั้งคีย์ฟรี)') + '</button>' +
        '<details class="gen-key-fold"><summary>⚙️ คีย์ Gemini ฟรี ' + (hasKey ? '(บันทึกแล้ว)' : '') + '</summary>' +
          '<div class="gen-key-row">' +
            '<input type="password" class="gen-key-in" autocomplete="off" placeholder="วางรหัส AIza... จาก Google AI Studio">' +
            '<button type="button" class="st-btn small" data-gen-key-save="1">เก็บคีย์</button>' +
            (hasKey ? '<button type="button" class="st-btn ghost small" data-gen-key-clear="1">ลบคีย์</button>' : '') +
          '</div>' +
          '<p class="gen-key-note">เก็บเฉพาะในเครื่องนี้ ไม่ส่งขึ้น GitHub · ตรวจแกรมม่าฟรีอัตโนมัติโดย <a href="https://languagetool.org" target="_blank" rel="noopener">LanguageTool</a></p>' +
        '</details>' +
      '</div>' +
      '<div class="gen-fb" role="status" aria-live="polite"></div>' +
      (list.length
        ? '<ul class="gen-list">' + list.slice(-3).map(function (x) {
            return '<li lang="en"><span>' + esc(x) + '</span><button type="button" class="gen-mini-spk" data-gen-speak="' + esc(x) + '" aria-label="ฟังเสียงประโยคนี้">🔊</button></li>';
          }).join('') + '</ul>'
        : '') +
    '</section>';
  }

  function decorate() {
    var h = D.querySelector('#app h1.lh-word');
    if (!h) return;
    var card = h.parentElement;
    if (!card || card.querySelector('.gen')) return;
    var word = (h.childNodes[0] && h.childNodes[0].nodeValue || h.textContent).trim();
    if (!word || word.length > 40) return;
    var tmp = D.createElement('div');
    tmp.innerHTML = box(word);
    var el = tmp.firstChild;
    var actions = card.querySelector('.lh-actions');
    if (actions) card.insertBefore(el, actions);
    else card.appendChild(el);
  }

  function commitSentence(s, w, v, fbS, inpS, notePrefix) {
    var o = load(), k = w.toLowerCase();
    o[k] = (o[k] || []).concat([v]).slice(-10);
    save(o);
    fbS.className = 'gen-fb is-ok';
    fbS.innerHTML = esc((notePrefix ? notePrefix + ' · ' : '') + 'บันทึกแล้ว! เก็บไว้ใน “สมุดประโยคของฉัน” เรียบร้อย');
    inpS.value = '';
    var ul = s.querySelector('.gen-list');
    if (!ul) { ul = D.createElement('ul'); ul.className = 'gen-list'; s.appendChild(ul); }
    var li = D.createElement('li');
    li.lang = 'en';
    li.innerHTML = '<span>' + esc(v) + '</span><button type="button" class="gen-mini-spk" data-gen-speak="' + esc(v) + '" aria-label="ฟังเสียงประโยคนี้">🔊</button>';
    ul.appendChild(li);
  }

  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;

    var fBtn = t.closest('[data-gen-tpl]');
    if (fBtn) {
      e.preventDefault();
      var sec = fBtn.closest('.gen');
      var inp = sec && sec.querySelector('.gen-in');
      var fb = sec && sec.querySelector('.gen-fb');
      if (inp) { inp.value = fBtn.getAttribute('data-gen-tpl') || ''; inp.focus(); }
      if (fb) { fb.className = 'gen-fb is-tip'; fb.textContent = 'วางโครงที่ถูกแกรมม่าให้แล้ว ลองเปลี่ยนคำให้เป็นเรื่องของคุณเอง แล้วกดตรวจ & บันทึกนะ'; }
      return;
    }

    var applyFix = t.closest('[data-gen-apply]');
    if (applyFix) {
      e.preventDefault();
      var secA = applyFix.closest('.gen');
      var inpA = secA && secA.querySelector('.gen-in');
      var fbA = secA && secA.querySelector('.gen-fb');
      if (inpA) { inpA.value = applyFix.getAttribute('data-gen-apply') || ''; inpA.focus(); }
      if (fbA) { fbA.className = 'gen-fb is-ok'; fbA.textContent = 'แก้ประโยคให้แล้ว กด “ตรวจ & บันทึก” เพื่อเก็บลงสมุดได้เลย'; }
      return;
    }

    var keySave = t.closest('[data-gen-key-save]');
    if (keySave) {
      e.preventDefault();
      var secK = keySave.closest('.gen');
      var kIn = secK && secK.querySelector('.gen-key-in');
      var fbK = secK && secK.querySelector('.gen-fb');
      var val = kIn ? kIn.value.trim() : '';
      if (!val) { if (fbK) { fbK.className = 'gen-fb is-tip'; fbK.textContent = 'วางรหัส Gemini API Key (AIza...) ก่อนกดเก็บคีย์นะ'; } return; }
      setGeminiKey(val);
      if (kIn) kIn.value = '';
      if (fbK) { fbK.className = 'gen-fb is-ok'; fbK.textContent = 'เก็บคีย์ Gemini ไว้ในเครื่องนี้แล้ว (กดปุ่ม ✨ ให้ Gemini ตรวจได้เลย)'; }
      return;
    }

    var keyClear = t.closest('[data-gen-key-clear]');
    if (keyClear) {
      e.preventDefault();
      setGeminiKey('');
      var secC = keyClear.closest('.gen');
      var fbC = secC && secC.querySelector('.gen-fb');
      if (fbC) { fbC.className = 'gen-fb is-tip'; fbC.textContent = 'ลบคีย์ Gemini ออกจากเครื่องนี้แล้ว'; }
      return;
    }

    var aiBtn = t.closest('[data-gen-ai]');
    if (aiBtn) {
      e.preventDefault();
      var secG = aiBtn.closest('.gen');
      var wG = secG.getAttribute('data-gen-word');
      var inpG = secG.querySelector('.gen-in');
      var fbG = secG.querySelector('.gen-fb');
      var vG = (inpG.value || '').trim();
      if (!vG) { fbG.className = 'gen-fb is-tip'; fbG.textContent = 'พิมพ์ประโยคก่อนแล้วค่อยกดให้ Gemini ตรวจนะ'; return; }
      if (!getGeminiKey()) {
        var det = secG.querySelector('.gen-key-fold');
        if (det) det.open = true;
        fbG.className = 'gen-fb is-tip';
        fbG.textContent = 'ยังไม่ได้ใส่คีย์ Gemini ฟรี — วางรหัส AIza... ในช่อง ⚙️ ด้านบน 1 ครั้งก่อนนะ';
        return;
      }
      fbG.className = 'gen-fb is-tip';
      fbG.textContent = 'กำลังให้ Gemini ตรวจแกรมม่าและความเป็นธรรมชาติ…';
      checkOnlineGemini(wG, vG).then(function (res) {
        if (!res.ok) {
          fbG.className = 'gen-fb is-tip';
          fbG.textContent = 'ตรวจด้วย Gemini ไม่สำเร็จ (' + (res.error || 'ลองตรวจคีย์ AIza... อีกครั้ง') + ')';
          return;
        }
        fbG.className = 'gen-fb ' + (res.isGood ? 'is-ok' : 'is-tip');
        fbG.innerHTML =
          '<div><b>' + (res.isGood ? '✓ ประโยคธรรมชาติและถูกแกรมม่า!' : '💡 ข้อแนะนำจาก Gemini:') + '</b> ' + esc(res.thaiNote) + '</div>' +
          (res.better
            ? '<div class="gen-fix-row"><span lang="en">' + esc(res.better) + '</span> ' +
              '<button type="button" class="gen-frame" data-gen-apply="' + esc(res.better) + '">ใช้ประโยคนี้</button></div>'
            : '');
      });
      return;
    }

    var micBtn = t.closest('[data-gen-mic]');
    if (micBtn) {
      e.preventDefault();
      var SR = W.SpeechRecognition || W.webkitSpeechRecognition;
      if (!SR) return;
      var secM = micBtn.closest('.gen');
      var inpM = secM && secM.querySelector('.gen-in');
      var fbM = secM && secM.querySelector('.gen-fb');
      try {
        var rec = new SR();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        micBtn.textContent = '⏺';
        if (fbM) { fbM.className = 'gen-fb is-tip'; fbM.textContent = 'กำลังฟัง… พูดประโยคภาษาอังกฤษได้เลย'; }
        rec.onresult = function (ev) {
          var said = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
          if (inpM && said) inpM.value = said;
          if (fbM) { fbM.className = 'gen-fb is-ok'; fbM.textContent = 'รับเสียงแล้ว กด “ตรวจ & บันทึก” ได้เลย'; }
        };
        rec.onerror = function () {
          if (fbM) { fbM.className = 'gen-fb is-tip'; fbM.textContent = 'ไม่ได้ยินเสียงหรือยังไม่ได้อนุญาตไมโครโฟน ลองพิมพ์แทนได้นะ'; }
        };
        rec.onend = function () { micBtn.textContent = '🎤'; };
        rec.start();
      } catch (_) { micBtn.textContent = '🎤'; }
      return;
    }

    var spk = t.closest('[data-gen-speak]');
    if (spk) { e.preventDefault(); speakText(spk.getAttribute('data-gen-speak') || ''); return; }

    if (t.closest('[data-gen-bank]')) { e.preventDefault(); openSentenceBank('bank'); return; }
    if (t.closest('[data-gen-quiz]')) { e.preventDefault(); openSentenceBank('quiz'); return; }
    if (t.closest('[data-gen-close]')) {
      e.preventDefault();
      QUIZ = null;
      if (typeof W.studioNav === 'function') W.studioNav('hub');
      return;
    }

    var qPick = t.closest('[data-gen-qpick]');
    if (qPick && QUIZ && QUIZ.picked < 0) {
      e.preventDefault();
      QUIZ.picked = parseInt(qPick.getAttribute('data-gen-qpick'), 10);
      if (QUIZ.picked === QUIZ.items[QUIZ.idx].answer) QUIZ.score++;
      renderQuiz();
      return;
    }
    if (t.closest('[data-gen-qnext]') && QUIZ) {
      e.preventDefault();
      QUIZ.idx++;
      QUIZ.picked = -1;
      renderQuiz();
      return;
    }

    var saveBtn = t.closest('.gen-save');
    if (saveBtn) {
      var s = saveBtn.closest('.gen');
      var w = s.getAttribute('data-gen-word');
      var posCode = s.getAttribute('data-gen-pos') || 'gen';
      var inpS = s.querySelector('.gen-in');
      var fbS = s.querySelector('.gen-fb');
      var v = (inpS.value || '').trim();
      if (!v) { fbS.className = 'gen-fb is-tip'; fbS.textContent = 'แตะโครงด้านบนหรือพิมพ์ประโยคก่อน แล้วกดตรวจ & บันทึก'; return; }

      var tips = check(v, w, posCode);
      if (tips.length) {
        fbS.className = 'gen-fb is-tip';
        fbS.textContent = tips.join(' · ');
        return;
      }

      // Layer 1: Automatic online grammar check via LanguageTool
      fbS.className = 'gen-fb is-tip';
      fbS.textContent = 'กำลังตรวจแกรมม่าออนไลน์…';
      checkOnlineLT(v).then(function (lt) {
        if (!lt.ok) {
          commitSentence(s, w, v, fbS, inpS, 'โหมดออฟไลน์');
          return;
        }
        var issues = lt.matches.slice(0, 3);
        if (!issues.length) {
          commitSentence(s, w, v, fbS, inpS, '✓ ผ่านการตรวจแกรมม่าออนไลน์ (LanguageTool)');
          return;
        }
        fbS.className = 'gen-fb is-tip';
        fbS.innerHTML =
          '<div><b>พบจุดที่น่าแก้ ' + issues.length + ' จุด (LanguageTool):</b></div>' +
          '<ul class="gen-lt-list">' +
          issues.map(function (m) {
            var badSpan = v.slice(m.offset, m.offset + m.length);
            var rep = m.replacements && m.replacements[0] ? m.replacements[0].value : '';
            var fixed = rep ? applyLTReplacement(v, m.offset, m.length, rep) : '';
            return '<li><b>“' + esc(badSpan) + '”</b> — ' + esc(m.message || 'ตรวจไวยากรณ์จุดนี้') +
              (fixed ? ' <button type="button" class="gen-frame" data-gen-apply="' + esc(fixed) + '">แก้เป็น “' + esc(rep) + '”</button>' : '') +
              '</li>';
          }).join('') +
          '</ul>';
      });
    }
  });

  D.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('gen-in')) {
      e.preventDefault();
      var b = e.target.parentElement.querySelector('.gen-save');
      if (b) b.click();
    }
  });

  var pend = false;
  function run() {
    if (pend) return;
    pend = true;
    (W.requestAnimationFrame || setTimeout)(function () {
      pend = false;
      try { decorate(); } catch (e) {}
    });
  }
  function boot() {
    run();
    if (W.TGAT1RenderBus && W.TGAT1RenderBus.on) {
      W.TGAT1RenderBus.on(run);
    } else {
      var app = D.getElementById('app');
      if (app && W.MutationObserver) new MutationObserver(run).observe(app, { childList: true, subtree: true });
    }
  }

  W.TGAT1Generate = Object.freeze({
    version: '55.3.0',
    all: load,
    check: check,
    checkOnlineLT: checkOnlineLT,
    checkOnlineGemini: checkOnlineGemini,
    applyLTReplacement: applyLTReplacement,
    buildFrames: buildFrames,
    maskWordInSentence: maskWordInSentence,
    openBank: function () { openSentenceBank('bank'); },
    startQuiz: function () { openSentenceBank('quiz'); },
  });

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
