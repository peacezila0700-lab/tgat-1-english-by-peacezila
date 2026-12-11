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

  var IRREGULAR_VERBS = {
    arise: ['arose', 'arisen'], awake: ['awoke', 'awoken'], be: ['am', 'is', 'are', 'was', 'were', 'been', 'being'],
    bear: ['bore', 'borne'], beat: ['beaten'], become: ['became'], begin: ['began', 'begun'],
    bend: ['bent'], bet: ['bet'], bind: ['bound'], bite: ['bit', 'bitten'], bleed: ['bled'],
    blow: ['blew', 'blown'], break: ['broke', 'broken'], breed: ['bred'], bring: ['brought'],
    broadcast: ['broadcast'], build: ['built'], burn: ['burnt'], burst: ['burst'], buy: ['bought'],
    cast: ['cast'], catch: ['caught'], choose: ['chose', 'chosen'], cling: ['clung'], come: ['came'],
    cost: ['cost'], creep: ['crept'], cut: ['cut'], deal: ['dealt'], dig: ['dug'], do: ['does', 'did', 'done'],
    draw: ['drew', 'drawn'], dream: ['dreamt'], drink: ['drank', 'drunk'], drive: ['drove', 'driven'],
    eat: ['ate', 'eaten'], fall: ['fell', 'fallen'], feed: ['fed'], feel: ['felt'], fight: ['fought'],
    find: ['found'], flee: ['fled'], fly: ['flew', 'flown'], forbid: ['forbade', 'forbidden'],
    forecast: ['forecast'], forget: ['forgot', 'forgotten'], forgive: ['forgave', 'forgiven'],
    freeze: ['froze', 'frozen'], get: ['got', 'gotten'], give: ['gave', 'given'], go: ['goes', 'went', 'gone'],
    grow: ['grew', 'grown'], hang: ['hung'], have: ['has', 'had', 'having'], hear: ['heard'],
    hide: ['hid', 'hidden'], hit: ['hit'], hold: ['held'], hurt: ['hurt'], keep: ['kept'],
    know: ['knew', 'known'], lay: ['laid'], lead: ['led'], lean: ['leant'], leap: ['leapt'],
    learn: ['learnt'], leave: ['left'], lend: ['lent'], let: ['let'], lie: ['lay', 'lain', 'lying'],
    light: ['lit'], lose: ['lost'], make: ['made'], mean: ['meant'], meet: ['met'],
    mislead: ['misled'], mistake: ['mistook', 'mistaken'], misunderstand: ['misunderstood'],
    overcome: ['overcame'], overtake: ['overtook', 'overtaken'], pay: ['paid'], put: ['put'],
    quit: ['quit'], read: ['read'], rebuild: ['rebuilt'], redo: ['redid', 'redone'],
    repay: ['repaid'], rewrite: ['rewrote', 'rewritten'], ride: ['rode', 'ridden'], ring: ['rang', 'rung'],
    rise: ['rose', 'risen'], run: ['ran'], say: ['said'], see: ['saw', 'seen'], seek: ['sought'],
    sell: ['sold'], send: ['sent'], set: ['set'], shake: ['shook', 'shaken'], shine: ['shone'],
    shoot: ['shot'], show: ['shown'], shrink: ['shrank', 'shrunk'], shut: ['shut'], sing: ['sang', 'sung'],
    sink: ['sank', 'sunk'], sit: ['sat'], sleep: ['slept'], slide: ['slid'], speak: ['spoke', 'spoken'],
    speed: ['sped'], spend: ['spent'], spill: ['spilt'], spin: ['spun'], split: ['split'],
    spread: ['spread'], spring: ['sprang', 'sprung'], stand: ['stood'], steal: ['stole', 'stolen'],
    stick: ['stuck'], sting: ['stung'], strike: ['struck'], strive: ['strove', 'striven'],
    swear: ['swore', 'sworn'], sweep: ['swept'], swim: ['swam', 'swum'], swing: ['swung'],
    take: ['took', 'taken'], teach: ['taught'], tear: ['tore', 'torn'], tell: ['told'],
    think: ['thought'], throw: ['threw', 'thrown'], undergo: ['underwent', 'undergone'],
    understand: ['understood'], undertake: ['undertook', 'undertaken'], undo: ['undid', 'undone'],
    upset: ['upset'], wake: ['woke', 'woken'], wear: ['wore', 'worn'], weave: ['wove', 'woven'],
    win: ['won'], wind: ['wound'], withdraw: ['withdrew', 'withdrawn'], withhold: ['withheld'],
    withstand: ['withstood'], write: ['wrote', 'written']
  };

  function normQuotes(s) {
    return String(s || '').replace(/[\u2018\u2019\u2032]/g, "'").replace(/[\u201C\u201D]/g, '"');
  }

  function cleanTerm(w) {
    return normQuotes(w).replace(/[.!?,;:…]+$/g, '').replace(/\s+/g, ' ').trim();
  }

  function forms(w) {
    w = cleanTerm(w).toLowerCase();
    if (!w) return [];
    var b = w.replace(/e$/, '');
    var out = [w, w + 's', w + 'es', w + 'ed', w + 'd', w + 'ing', b + 'ing', w + 'er', w + 'ly'];
    if (/y$/.test(w)) out.push(w.slice(0, -1) + 'ies', w.slice(0, -1) + 'ied');
    if (/[^aeiou][aeiou][bdgmnprt]$/.test(w)) out.push(w + w.slice(-1) + 'ed', w + w.slice(-1) + 'ing');
    var irr = IRREGULAR_VERBS[w];
    if (irr) {
      for (var i = 0; i < irr.length; i++) out.push(irr[i]);
    }
    var seen = Object.create(null), uniq = [];
    for (var j = 0; j < out.length; j++) {
      if (out[j] && !seen[out[j]]) { seen[out[j]] = 1; uniq.push(out[j]); }
    }
    return uniq;
  }

  function matchForms(w) {
    var clean = cleanTerm(w).toLowerCase();
    if (!clean) return [];
    if (clean.indexOf(' ') < 0) return forms(clean);
    var parts = clean.split(' ');
    var head = parts[0];
    var tail = parts.slice(1).join(' ');
    var lastWord = parts[parts.length - 1];
    var prefix = parts.slice(0, -1).join(' ');
    var out = [clean];
    var headForms = forms(head);
    for (var i = 0; i < headForms.length; i++) {
      var cand = headForms[i] + ' ' + tail;
      if (out.indexOf(cand) < 0) out.push(cand);
    }
    var lastForms = forms(lastWord);
    for (var j = 0; j < lastForms.length; j++) {
      var cand2 = prefix + ' ' + lastForms[j];
      if (out.indexOf(cand2) < 0) out.push(cand2);
    }
    return out;
  }

  function uses(s, w) {
    var t = ' ' + normQuotes(s).toLowerCase().replace(/[^a-z' -]/g, ' ').replace(/\s+/g, ' ') + ' ';
    var fs = matchForms(w);
    return fs.some(function (f) { return t.indexOf(' ' + f + ' ') >= 0; });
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
    { id: 'gemini-3.1-flash-lite', thinking: 'MINIMAL' },
    { id: 'gemini-3.5-flash-lite', thinking: 'MINIMAL' },
    { id: 'gemma-3-12b-it', noSystem: true },
    { id: 'gemma-3-27b-it', noSystem: true },
    { id: 'gemma-3-4b-it', noSystem: true },
    { id: 'gemini-3.8-flash', thinking: 'LOW' },
    { id: 'gemini-4-hydrogen', thinking: 'LOW' },
  ];
  var GEMINI_TIMEOUT_MS = 20000, GEMINI_BUDGET_MS = 60000, GEMINI_MAX_ATTEMPTS = 2;
  var geminiNoThinking = false;

  function geminiFindModel(id) {
    for (var i = 0; i < GEMINI_MODELS.length; i++) if (GEMINI_MODELS[i].id === id) return GEMINI_MODELS[i];
    return GEMINI_MODELS[0];
  }
  function geminiFallbackIds(pref) {
    var chosen = pref && GEMINI_MODELS.some(function (m) { return m.id === pref; }) ? pref : GEMINI_MODELS[0].id;
    if (chosen === 'gemini-3.1-flash-lite') return ['gemini-3.1-flash-lite', 'gemini-4-hydrogen', 'gemini-3.5-flash-lite', 'gemma-3-12b-it'];
    if (chosen === 'gemini-3.5-flash-lite') return ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemma-3-12b-it'];
    if (chosen === 'gemma-3-4b-it') return ['gemma-3-4b-it', 'gemma-3-12b-it', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
    if (/^gemma-/i.test(chosen)) return [chosen, 'gemma-3-12b-it', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
    return [chosen, 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemma-3-12b-it'];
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

  function callGeminiModel(model, apiKey, word, sentence, timeoutMs, withThinking, customPrompt) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model.id) + ':generateContent';
    var gen = { maxOutputTokens: customPrompt ? 900 : 480 };
    if (!model.noSystem) gen.responseMimeType = 'application/json';
    if (withThinking && model.thinking && !model.noSystem) gen.thinkingConfig = { thinkingLevel: model.thinking };
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { try { ctl.abort(); } catch (_) {} }, timeoutMs) : 0;
    var prompt = customPrompt || (
      'You are a friendly Thai TGAT1 English tutor. Check this student sentence using the target word "' + word + '".\n' +
      'Sentence: "' + sentence + '"\n' +
      'Reply strictly in JSON (no markdown fences) with keys:\n' +
      '{"ok": boolean, "thaiNote": "1-2 short Thai sentences explaining grammar/meaning errors or praising if correct", "better": "one natural, grammatically correct English sentence using the target word"}'
    );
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
    var ids = geminiFallbackIds(pref);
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

  /* ---- Multi-source Real Example Collector & Optional AI Example Generator ---- */
  var AI_EX_STORE = 'tgat1_ai_examples_v1';
  var TTS_RATE_STORE = 'tgat1_tts_rate_v1';
  var AI_EX_CACHE = (function () {
    try {
      var parsed = JSON.parse(localStorage.getItem(AI_EX_STORE) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) { return {}; }
  })();
  var BANK_EX_CACHE = {};
  var VOCAB_IDX_CACHE = { len: -1, map: {} };
  var SENSE_POS_CACHE = { len: -1, map: null };
  var CORPUS_IDX_CACHE = { sig: '', corpus: [], inv: null };
  var PHRASE_MAP_CACHE = { sig: '', map: null };
  var VAULT_STR_CACHE = { sig: '', list: null };
  var PLAY_TOKEN = 0;
  var GEN_UID = 0;

  function saveAiExamplesCache() {
    try {
      var keys = Object.keys(AI_EX_CACHE);
      if (keys.length > 200) {
        keys.slice(0, keys.length - 200).forEach(function (k) { delete AI_EX_CACHE[k]; });
      }
      localStorage.setItem(AI_EX_STORE, JSON.stringify(AI_EX_CACHE));
    } catch (_) {}
  }

  function getSavedTtsRate() {
    try {
      var r = parseFloat(localStorage.getItem(TTS_RATE_STORE) || '');
      if (r === 0.72 || r === 0.96) return r;
    } catch (_) {}
    return 0.96;
  }

  function setSavedTtsRate(rate) {
    try { localStorage.setItem(TTS_RATE_STORE, String(rate)); } catch (_) {}
  }

  function normSentKey(s) {
    return normQuotes(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function escapeRegex(s) {
    return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function flexQuoteRegex(s) {
    return escapeRegex(s).replace(/'/g, "['\\u2018\\u2019]");
  }

  function highlightWord(sentence, word) {
    var raw = String(sentence || '');
    var w = cleanTerm(word);
    if (!w) return esc(raw);
    var fs = matchForms(w);
    fs = fs.filter(Boolean).sort(function (a, b) { return b.length - a.length; });
    var pat = fs.map(flexQuoteRegex).join('|');
    if (!pat) return esc(raw);
    var re = new RegExp('(^|[^A-Za-z])(' + pat + ')(?=$|[^A-Za-z])', 'gi');
    var out = '', last = 0, m;
    while ((m = re.exec(raw)) !== null) {
      var start = m.index + m[1].length;
      var hit = m[2];
      out += esc(raw.slice(last, start)) + '<mark class="gen-hl">' + esc(hit) + '</mark>';
      last = start + hit.length;
    }
    return out + esc(raw.slice(last));
  }

  function getVocabWordsArray() {
    if (W.STUDIO_DATA && Array.isArray(W.STUDIO_DATA.words) && W.STUDIO_DATA.words.length) return W.STUDIO_DATA.words;
    if (W.__TGAT1_DATA && W.__TGAT1_DATA.studio && Array.isArray(W.__TGAT1_DATA.studio.words)) return W.__TGAT1_DATA.studio.words;
    return [];
  }

  function getSensePosMap() {
    var lazy = W.__TGAT1_DATA && Array.isArray(W.__TGAT1_DATA.lazySenses) ? W.__TGAT1_DATA.lazySenses : null;
    if (!lazy) return null;
    if (SENSE_POS_CACHE.len !== lazy.length || !SENSE_POS_CACHE.map) {
      var m = Object.create(null);
      for (var k = 0; k < lazy.length; k++) m[lazy[k]] = k;
      SENSE_POS_CACHE = { len: lazy.length, map: m };
    }
    return SENSE_POS_CACHE.map;
  }

  function getSensesForWord(row, wordIdx) {
    if (!row) return null;
    try {
      var desc = Object.getOwnPropertyDescriptor(row, 'senses');
      if (desc && typeof desc.get !== 'function' && Array.isArray(row.senses) && row.senses.length) {
        return row.senses;
      }
    } catch (_) {}
    if (W.__TGAT1_SENSES && Array.isArray(W.__TGAT1_SENSES)) {
      var posMap = getSensePosMap();
      if (posMap && posMap[wordIdx] !== undefined) {
        var sn = W.__TGAT1_SENSES[posMap[wordIdx]];
        if (Array.isArray(sn) && sn.length) return sn;
      }
    }
    return null;
  }

  function getVocabEntry(word) {
    var arr = getVocabWordsArray();
    if (arr.length !== VOCAB_IDX_CACHE.len) {
      var map = {};
      for (var i = 0; i < arr.length; i++) {
        var row = arr[i];
        if (row && row.w) map[cleanTerm(row.w).toLowerCase()] = { i: i, w: row };
      }
      VOCAB_IDX_CACHE = { len: arr.length, map: map };
    }
    return VOCAB_IDX_CACHE.map[cleanTerm(word).toLowerCase()] || null;
  }

  function getPhraseMap() {
    var pPath = W.TGAT1_PATH_DATA && W.TGAT1_PATH_DATA.phrases;
    var pHub = W.TGAT1_HUB_DATA && W.TGAT1_HUB_DATA.phrases;
    var pStu = W.STUDIO_DATA && Array.isArray(W.STUDIO_DATA.phrases) ? W.STUDIO_DATA.phrases : null;
    var pIdm = W.TGAT1_IDIOMS && Array.isArray(W.TGAT1_IDIOMS.entries) ? W.TGAT1_IDIOMS.entries : null;
    var sig = (pPath ? 1 : 0) + ':' + (pHub ? 1 : 0) + ':' + (pStu ? pStu.length : 0) + ':' + (pIdm ? pIdm.length : 0);
    if (PHRASE_MAP_CACHE.sig === sig && PHRASE_MAP_CACHE.map) return PHRASE_MAP_CACHE.map;
    var map = Object.create(null);
    function push(key, en, th, tag) {
      var k = cleanTerm(key).toLowerCase();
      if (!k || !en) return;
      if (!map[k]) map[k] = [];
      map[k].push({ en: en, th: th || '', tag: tag || 'ตัวอย่างวลี' });
    }
    if (pPath && typeof pPath === 'object') {
      Object.keys(pPath).forEach(function (k) {
        var p = pPath[k];
        if (p && p.ex) push(p.w || k, p.ex, p.exTh || '', p.type ? 'วลี · ' + p.type : 'ตัวอย่างวลีประจำบท');
      });
    }
    if (pHub && typeof pHub === 'object') {
      Object.keys(pHub).forEach(function (k) {
        var list = pHub[k];
        if (!Array.isArray(list)) return;
        for (var i = 0; i < list.length; i++) {
          var p = list[i];
          if (p && (p.ex || p.example)) push(p.w || p.en, p.ex || p.example, p.exTh || p.translation || '', 'ตัวอย่างวลีประจำบท');
        }
      });
    }
    if (pStu) {
      for (var j = 0; j < pStu.length; j++) {
        var ps = pStu[j];
        if (ps && (ps.example || ps.ex)) push(ps.w, ps.example || ps.ex, ps.exTh || ps.translation || '', 'คลังวลี');
      }
    }
    if (pIdm) {
      for (var m = 0; m < pIdm.length; m++) {
        var idm = pIdm[m];
        if (!idm || !idm.idiom) continue;
        if (idm.resp) push(idm.idiom, idm.resp, idm.respTh || '', 'คลังสำนวน Speaking');
        if (idm.ex && idm.ex.q && idm.ex.a) {
          push(idm.idiom, idm.ex.q + ' — ' + idm.ex.a, idm.respTh || '', 'บทสนทนาจริง');
        }
      }
    }
    PHRASE_MAP_CACHE = { sig: sig, map: map };
    return map;
  }

  function getCrossCorpusIndex() {
    var arr = getVocabWordsArray();
    var snLen = Array.isArray(W.__TGAT1_SENSES) ? W.__TGAT1_SENSES.length : 0;
    var idmLen = (W.TGAT1_IDIOMS && Array.isArray(W.TGAT1_IDIOMS.entries)) ? W.TGAT1_IDIOMS.entries.length : 0;
    var sig = arr.length + ':' + snLen + ':' + idmLen;
    if (CORPUS_IDX_CACHE.sig === sig && CORPUS_IDX_CACHE.inv) return CORPUS_IDX_CACHE;
    var corpus = [];
    var inv = Object.create(null);
    function indexSentence(en, th, owner, tag) {
      var ex = String(en || '').replace(/\s+/g, ' ').trim();
      if (ex.length < 16) return;
      var cIdx = corpus.length;
      corpus.push({ en: ex, th: String(th || '').trim(), owner: owner, tag: tag || 'ตัวอย่างบริบทอื่น' });
      var toks = normQuotes(ex).toLowerCase().match(/[a-z']+/g);
      if (!toks) return;
      var localSeen = Object.create(null);
      for (var t = 0; t < toks.length; t++) {
        var tok = toks[t].replace(/^'+|'+$/g, '');
        if (tok.length < 2 || localSeen[tok]) continue;
        localSeen[tok] = 1;
        if (!inv[tok]) inv[tok] = [];
        if (inv[tok].length < 12) inv[tok].push(cIdx);
      }
    }
    for (var i = 0; i < arr.length; i++) {
      var row = arr[i];
      if (!row) continue;
      var sn = getSensesForWord(row, i);
      if (!Array.isArray(sn)) continue;
      var owner = cleanTerm(row.w).toLowerCase();
      for (var s = 0; s < sn.length; s++) {
        var item = sn[s];
        if (item && item.example) indexSentence(item.example, item.translation || '', owner, 'ตัวอย่างบริบทอื่น');
      }
    }
    if (W.TGAT1_IDIOMS && Array.isArray(W.TGAT1_IDIOMS.entries)) {
      for (var m = 0; m < W.TGAT1_IDIOMS.entries.length; m++) {
        var idm = W.TGAT1_IDIOMS.entries[m];
        if (idm && idm.resp) indexSentence(idm.resp, idm.respTh || '', cleanTerm(idm.idiom).toLowerCase(), 'คลังสำนวน Speaking');
      }
    }
    CORPUS_IDX_CACHE = { sig: sig, corpus: corpus, inv: inv };
    return CORPUS_IDX_CACHE;
  }

  function lookupCrossCorpus(word, maxTake) {
    var w = cleanTerm(word);
    var lo = w.toLowerCase();
    if (!lo) return [];
    var idx = getCrossCorpusIndex();
    if (!idx.inv || !idx.corpus.length) return [];
    var out = [], used = Object.create(null);
    if (lo.indexOf(' ') >= 0) {
      var words = lo.match(/[a-z']+/g) || [];
      var keys = [];
      for (var wi = 0; wi < words.length; wi++) {
        var wt = words[wi].replace(/^'+|'+$/g, '');
        if (wt.length >= 3 && !/^(the|and|for|you|are|not|but|that|this|with|have|from)$/.test(wt)) keys.push(wt);
      }
      if (!keys.length) keys = words;
      keys.sort(function (a, b) { return b.length - a.length; });
      var keyForms = keys[0] ? forms(keys[0]) : [];
      for (var ki = 0; ki < keyForms.length && out.length < maxTake; ki++) {
        var bucket = idx.inv[keyForms[ki]];
        if (!bucket) continue;
        for (var bi = 0; bi < bucket.length && out.length < maxTake; bi++) {
          var ci0 = bucket[bi];
          if (used[ci0]) continue;
          used[ci0] = 1;
          var c = idx.corpus[ci0];
          if (!c || c.owner === lo) continue;
          if (uses(c.en, w)) out.push(c);
        }
      }
      return out;
    }
    var fs = forms(lo);
    for (var fi = 0; fi < fs.length && out.length < maxTake; fi++) {
      var b = idx.inv[fs[fi]];
      if (!b) continue;
      for (var j = 0; j < b.length && out.length < maxTake; j++) {
        var ci = b[j];
        if (used[ci]) continue;
        used[ci] = 1;
        var row = idx.corpus[ci];
        if (!row || row.owner === lo) continue;
        out.push(row);
      }
    }
    return out;
  }

  function extractMatchingSentences(text, word, maxTake) {
    if (!text) return [];
    var parts = String(text).replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/);
    var out = [];
    for (var i = 0; i < parts.length && out.length < maxTake; i++) {
      var s = parts[i].trim();
      if (s.length < 22 || s.length > 180) continue;
      if (/_{2,}|\(\d+\)\s*_|[ก-๙]/.test(s)) continue;
      if (/^(which|what|choose|select|complete|read the|according to the passage|the word\s+["“])/i.test(s) && /\?$/.test(s)) continue;
      if (uses(s, word)) out.push(s);
    }
    return out;
  }

  function getVaultStringPool() {
    var bank = (typeof W.VLT_BANK !== 'undefined' && Array.isArray(W.VLT_BANK) && W.VLT_BANK.length) ? W.VLT_BANK : null;
    var raw = (!bank && W.__TGAT1_DATA && Array.isArray(W.__TGAT1_DATA.vault) && Array.isArray(W.__TGAT1_DATA.vault[0]))
      ? W.__TGAT1_DATA.vault[0] : null;
    var sig = bank ? ('B:' + bank.length) : (raw ? ('R:' + raw.length) : '0');
    if (VAULT_STR_CACHE.sig === sig && VAULT_STR_CACHE.list) return VAULT_STR_CACHE.list;
    var list = [];
    if (bank) {
      for (var i = 0; i < bank.length; i++) {
        var q = bank[i];
        if (!q) continue;
        if (q.context) list.push(q.context);
        if (q.prompt && q.prompt.length > 24 && !/blank|closest in meaning|best completes/i.test(q.prompt)) list.push(q.prompt);
      }
    } else if (raw) {
      for (var j = 0; j < raw.length; j++) {
        var st = raw[j];
        if (typeof st === 'string' && st.length >= 24 && !/[ก-๙]/.test(st) && !/blank|closest in meaning|best completes/i.test(st)) {
          list.push(st);
        }
      }
    }
    VAULT_STR_CACHE = { sig: sig, list: list };
    return list;
  }

  function scanVaultExamples(word) {
    var k = cleanTerm(word).toLowerCase();
    var pool = getVaultStringPool();
    var cacheKey = VAULT_STR_CACHE.sig + '|' + k;
    if (BANK_EX_CACHE[cacheKey]) return BANK_EX_CACHE[cacheKey];
    if (!pool.length) return [];
    var out = [], seen = {};
    for (var i = 0; i < pool.length && out.length < 3; i++) {
      var found = extractMatchingSentences(pool[i], word, 1);
      for (var j = 0; j < found.length && out.length < 3; j++) {
        var nk = normSentKey(found[j]);
        if (!nk || seen[nk]) continue;
        seen[nk] = true;
        out.push({ en: found[j], th: '', tag: 'เจอในข้อสอบ TGAT1' });
      }
    }
    BANK_EX_CACHE[cacheKey] = out;
    return out;
  }

  function scanExtraLearningExamples(word, maxTake) {
    var out = [], seen = {};
    function tryText(txt, tag) {
      if (out.length >= maxTake || !txt) return;
      var found = extractMatchingSentences(txt, word, 1);
      for (var i = 0; i < found.length && out.length < maxTake; i++) {
        var nk = normSentKey(found[i]);
        if (!nk || seen[nk]) continue;
        seen[nk] = true;
        out.push({ en: found[i], th: '', tag: tag });
      }
    }
    try {
      var cur = W.TGAT1_HUB_CURRICULUM && Array.isArray(W.TGAT1_HUB_CURRICULUM.items) ? W.TGAT1_HUB_CURRICULUM.items : [];
      for (var i = 0; i < cur.length && out.length < maxTake; i++) {
        if (cur[i] && cur[i].ctx) tryText(cur[i].ctx, 'จากบทฝึก Learning Hub');
      }
      var sx = W.TGAT1_STRUCTURE_EXTRA;
      var sxArr = Array.isArray(sx) ? sx : (sx && Array.isArray(sx.items) ? sx.items : []);
      for (var j = 0; j < sxArr.length && out.length < maxTake; j++) {
        if (sxArr[j] && sxArr[j].ctx) tryText(sxArr[j].ctx, 'จากคลังโครงสร้างประโยค');
      }
    } catch (_) {}
    return out;
  }

  function collectExamples(word, alreadyShownKeys) {
    var w = String(word || '').trim();
    var clean = cleanTerm(w);
    var lo = clean.toLowerCase();
    var shown = alreadyShownKeys || {};
    var items = [], seen = {};

    function add(en, th, tag, cat) {
      var text = String(en || '').replace(/\s+/g, ' ').trim();
      if (!text || text.length < 10) return;
      var nk = normSentKey(text);
      if (!nk || seen[nk]) return;
      seen[nk] = true;
      var item = {
        en: text,
        th: String(th || '').trim(),
        tag: String(tag || '').trim(),
        cat: cat || '',
        onCard: Boolean(shown[nk]),
      };
      if (W.TGAT1CoreLogic && typeof W.TGAT1CoreLogic.classifyExampleCategory === 'function') {
        item.cat = W.TGAT1CoreLogic.classifyExampleCategory(item);
      } else {
        item.cat = item.cat || 'daily';
      }
      items.push(item);
    }

    // 1. AI-generated examples cached permanently in localStorage
    if (Array.isArray(AI_EX_CACHE[lo])) {
      AI_EX_CACHE[lo].forEach(function (x) { add(x.en, x.th, x.tag || 'ตัวอย่างจาก AI', x.cat); });
    }

    // 2. Multi-sense dictionary (inline row.senses first, then lazySenses reverse-mapped __TGAT1_SENSES)
    var hit = getVocabEntry(clean);
    if (hit) {
      var senses = getSensesForWord(hit.w, hit.i);
      if (Array.isArray(senses)) {
        senses.forEach(function (sn) {
          if (!sn || !sn.example) return;
          var note = [sn.pos, sn.meaning].filter(Boolean).join(' · ');
          add(sn.example, sn.translation || '', note || 'คลังความหมาย');
        });
      }
      if (hit.w.example || hit.w.ex) add(hit.w.example || hit.w.ex, hit.w.exTh || hit.w.translation || '', 'คลังคำศัพท์');
    }

    // 3. Phrase & Idiom banks (TGAT1_PATH_DATA.phrases + TGAT1_HUB_DATA.phrases + STUDIO_DATA.phrases + TGAT1_IDIOMS)
    try {
      var pMap = getPhraseMap();
      var pHits = pMap[lo];
      if (Array.isArray(pHits)) {
        pHits.forEach(function (ph) { add(ph.en, ph.th, ph.tag, 'idiom'); });
      }
    } catch (_) {}

    // 4. Cross-dictionary & idiom real sentences with Thai translations (O(1) inverted index)
    lookupCrossCorpus(clean, 8).forEach(function (cx) {
      add(cx.en, cx.th, cx.tag || 'ตัวอย่างบริบทอื่น');
    });

    // 5. Sight Context & Extended Reading passages
    try {
      var SC = W.TGAT1_SIGHT_CONTEXT;
      if (SC) {
        if (typeof SC.sentence === 'function') {
          var ss = SC.sentence(clean) || SC.sentence(w);
          if (ss) add(ss, '', 'ประโยคบริบทเสริม');
        }
        if (Array.isArray(SC.passages)) {
          for (var pi = 0; pi < SC.passages.length; pi++) {
            var p = SC.passages[pi];
            if (!p || !p.text) continue;
            var matched = Array.isArray(p.words) && p.words.some(function (pw) { return cleanTerm(pw).toLowerCase() === lo; });
            if (matched || uses(p.text, clean)) {
              var sents = extractMatchingSentences(p.text, clean, 2);
              sents.forEach(function (st) { add(st, '', 'จากบทอ่าน · ' + (p.title || 'บริบทจริง'), 'exam'); });
            }
          }
        }
      }
      var RD = W.TGAT1_READING;
      if (RD && Array.isArray(RD.passages)) {
        var rAdded = 0;
        for (var ri = 0; ri < RD.passages.length && rAdded < 3; ri++) {
          var rp = RD.passages[ri];
          var body = rp && (rp.text || rp.passage || (Array.isArray(rp.paragraphs) ? rp.paragraphs.join(' ') : ''));
          if (!body || !uses(body, clean)) continue;
          var rs = extractMatchingSentences(body, clean, 1);
          if (rs.length) { add(rs[0], '', 'จากบทอ่าน TGAT1', 'exam'); rAdded++; }
        }
      }
    } catch (_) {}

    // 6. Learning Path word entry
    try {
      var pw = W.TGAT1_PATH_DATA && W.TGAT1_PATH_DATA.words && (W.TGAT1_PATH_DATA.words[w] || W.TGAT1_PATH_DATA.words[clean] || W.TGAT1_PATH_DATA.words[lo]);
      if (pw && pw.ex) add(pw.ex, pw.exTh || '', 'ตัวอย่างประจำบท');
    } catch (_) {}

    // 7. Real TGAT1 Exam Vault sentences (VLT_BANK or compressed __TGAT1_DATA.vault string pool)
    scanVaultExamples(clean).forEach(function (x) { add(x.en, x.th, x.tag, 'exam'); });

    // 8. Curriculum & Structure extra contexts if still under 10
    if (items.filter(function (x) { return !x.onCard; }).length < 10) {
      scanExtraLearningExamples(clean, 3).forEach(function (x) { add(x.en, x.th, x.tag, 'exam'); });
    }

    // 9. Learner's own saved sentences
    var mine = load()[lo] || load()[w.toLowerCase()] || [];
    mine.forEach(function (ms) { add(ms, 'ประโยคที่คุณเคยแต่งเอง', 'สมุดของฉัน', 'daily'); });

    // Sort real corpus sentences first: fresh (not duplicated on card) + Thai translation first
    items.sort(function (a, b) {
      if (a.onCard !== b.onCard) return a.onCard ? 1 : -1;
      if (Boolean(a.th) !== Boolean(b.th)) return a.th ? -1 : 1;
      return 0;
    });

    // 10. Top up to >= 10 balanced bilingual sentences offline via POS- & meaning-aware synthesizer
    var meta = (hit && hit.w) || lookupMeta(clean) || lookupPhraseMeta(clean);
    if (W.TGAT1CoreLogic && typeof W.TGAT1CoreLogic.synthesizeMemorySentences === 'function') {
      items = W.TGAT1CoreLogic.synthesizeMemorySentences({
        word: clean || w,
        pos: meta && meta.pos,
        th: meta && meta.th,
        collocations: meta && meta.collocations,
        synonyms: meta && meta.synonymsV12,
        existing: items,
        targetCount: 10
      });
    }

    // Ensure non-card real sentences stay ahead of card duplicates, while keeping real corpus ahead of synthesized
    items.sort(function (a, b) {
      if (Boolean(a.onCard) !== Boolean(b.onCard)) return a.onCard ? 1 : -1;
      if (Boolean(a.synthesized) !== Boolean(b.synthesized)) return a.synthesized ? 1 : -1;
      if (Boolean(a.th) !== Boolean(b.th)) return a.th ? -1 : 1;
      return 0;
    });

    return items;
  }

  function lookupPhraseMeta(word) {
    var lo = cleanTerm(word).toLowerCase();
    if (!lo) return null;
    try {
      var phrases = W.STUDIO_DATA && Array.isArray(W.STUDIO_DATA.phrases) ? W.STUDIO_DATA.phrases : [];
      for (var i = 0; i < phrases.length; i++) {
        if (phrases[i] && cleanTerm(phrases[i].w).toLowerCase() === lo) {
          return { w: phrases[i].w, pos: phrases[i].type || 'phrase', th: phrases[i].th || '' };
        }
      }
      var pPath = W.TGAT1_PATH_DATA && W.TGAT1_PATH_DATA.phrases;
      if (pPath && typeof pPath === 'object') {
        var ks = Object.keys(pPath);
        for (var j = 0; j < ks.length; j++) {
          var p = pPath[ks[j]];
          if (p && cleanTerm(p.w || ks[j]).toLowerCase() === lo) {
            return { w: p.w || ks[j], pos: p.type || 'phrase', th: p.th || '' };
          }
        }
      }
    } catch (_) {}
    return null;
  }

  function fetchMoreExamplesGemini(word, thaiHint, existingSentences) {
    var apiKey = getGeminiKey();
    if (!apiKey) return Promise.resolve({ ok: false, needKey: true });
    if (typeof fetch !== 'function') return Promise.resolve({ ok: false, error: 'เบราว์เซอร์ไม่รองรับ fetch' });
    if (W.navigator && W.navigator.onLine === false) return Promise.resolve({ ok: false, error: 'ออฟไลน์อยู่' });

    var pref = (function () { try { return (localStorage.getItem('tgat1_gemini_model_v1') || '').trim(); } catch (_) { return ''; } })();
    var ids = [pref].concat(GEMINI_MODELS.map(function (m) { return m.id; })).filter(function (id, i, a) { return id && a.indexOf(id) === i; });
    var models = ids.map(geminiFindModel);
    var t0 = Date.now(), last = null;
    var avoid = (existingSentences || []).slice(0, 8).map(function (s) { return '- ' + s; }).join('\n');
    var prompt =
      'You are a Thai TGAT1 English tutor helping a student master the word "' + word + '"' + (thaiHint ? ' (meaning: ' + thaiHint + ')' : '') + '.\n' +
      'Write 5 distinct, natural, grammatical English example sentences (9-18 words each) using "' + word + '" across everyday life ("daily"), TGAT1 exam/academic reading ("exam"), and speaking dialogue or collocations ("idiom").\n' +
      (avoid ? 'Do NOT repeat these existing sentences:\n' + avoid + '\n' : '') +
      'Reply strictly in JSON (no markdown fences) with shape:\n' +
      '{"items":[{"en":"English sentence","th":"คำแปลภาษาไทยธรรมชาติ","cat":"daily|exam|idiom","note":"บริบทสั้น 2-4 คำ"}]}';

    function parseList(res) {
      var cand = res.json && res.json.candidates && res.json.candidates[0];
      var parts = (cand && cand.content && cand.content.parts) || [];
      var raw = parts.filter(function (p) { return p && !p.thought; }).map(function (p) { return p.text || ''; }).join('');
      var cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
      if (!cleaned) return { ok: false, kind: 'unavailable', status: res.status, detail: 'ไม่มีคำตอบ' };
      try {
        var parsed = JSON.parse(cleaned);
        var arr = Array.isArray(parsed && parsed.items) ? parsed.items : (Array.isArray(parsed) ? parsed : []);
        var good = arr.filter(function (x) { return x && typeof x.en === 'string' && x.en.trim().length >= 10; }).slice(0, 5).map(function (x) {
          var c = String(x.cat || '').toLowerCase();
          if (c !== 'daily' && c !== 'exam' && c !== 'idiom') c = 'daily';
          return {
            en: x.en.trim(),
            th: String(x.th || '').trim(),
            cat: c,
            tag: 'ตัวอย่างจาก AI' + (x.note ? ' · ' + String(x.note).trim() : ''),
          };
        });
        if (!good.length) return { ok: false, kind: 'unavailable', status: res.status, detail: 'รูปแบบคำตอบไม่ครบ' };
        return { ok: true, items: good };
      } catch (_) {
        return { ok: false, kind: 'unavailable', status: res.status, detail: 'อ่านข้อมูลไม่สำเร็จ' };
      }
    }

    function attempt(model) {
      var left = GEMINI_BUDGET_MS - (Date.now() - t0);
      var timeoutMs = Math.max(4000, Math.min(GEMINI_TIMEOUT_MS, left));
      var sentThinking = Boolean(model.thinking && !geminiNoThinking);
      return callGeminiModel(model, apiKey, word, '', timeoutMs, sentThinking, prompt).then(function (res) {
        if (res.ok) return parseList(res);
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
      var msg = last && last.keyProblem ? 'คีย์ Gemini ไม่ถูกต้องหรือถูกระงับ'
        : s === 429 ? 'เรียกเกินโควตา (429) รอสักครู่แล้วลองใหม่'
        : s >= 500 ? 'เซิร์ฟเวอร์ Gemini คิวเต็มชั่วคราว ลองใหม่อีกครั้ง'
        : s === 0 ? 'เชื่อมต่อเครือข่ายไม่สำเร็จ' : 'HTTP ' + s;
      return { ok: false, error: msg };
    }

    function step(mi, ai) {
      if (mi >= models.length || Date.now() - t0 >= GEMINI_BUDGET_MS) return Promise.resolve(fail());
      var model = models[mi];
      return attempt(model).then(function (res) {
        if (res.ok) return res;
        last = res;
        if (res.kind === 'fatal') return fail();
        if (res.status === 400 && res.sentThinking && !geminiNoThinking) { geminiNoThinking = true; return step(mi, ai); }
        if (res.kind === 'transient' && !res.timedOut && ai + 1 < GEMINI_MAX_ATTEMPTS) {
          return geminiSleep(geminiBackoff(ai)).then(function () { return step(mi, ai + 1); });
        }
        return step(mi + 1, 0);
      });
    }
    return step(0, 0);
  }

  function stopPlayAll(sec) {
    PLAY_TOKEN++;
    try { if (W.speechSynthesis) W.speechSynthesis.cancel(); } catch (_) {}
    var root = sec || D;
    root.querySelectorAll('.gen-ex-item.is-speaking').forEach(function (el) { el.classList.remove('is-speaking'); });
    root.querySelectorAll('[data-gen-playall]').forEach(function (b) {
      b.setAttribute('data-playing', '0');
      b.textContent = 'ฟังทุกประโยค';
    });
  }

  function speakText(txt, rateOverride) {
    stopPlayAll();
    var rate = Number(rateOverride) || getSavedTtsRate();
    try {
      if (W.speechSynthesis && typeof W.SpeechSynthesisUtterance === 'function') {
        W.speechSynthesis.cancel();
        var u = new W.SpeechSynthesisUtterance(txt);
        u.lang = 'en-US';
        u.rate = rate;
        W.speechSynthesis.speak(u);
        return;
      }
      if (W.TGAT1_AUDIO && typeof W.TGAT1_AUDIO.speak === 'function') { W.TGAT1_AUDIO.speak(txt); return; }
    } catch (_) {}
  }

  function playAllVisible(sec, btn) {
    if (!sec || !sec.isConnected) return;
    if (btn.getAttribute('data-playing') === '1') { stopPlayAll(sec); return; }
    var rows = Array.prototype.slice.call(sec.querySelectorAll('.gen-ex-item'));
    if (!rows.length) return;
    stopPlayAll(sec);
    var tok = ++PLAY_TOKEN;
    btn.setAttribute('data-playing', '1');
    btn.textContent = 'หยุดฟัง';

    function next(i) {
      if (tok !== PLAY_TOKEN || !sec.isConnected || i >= rows.length) {
        if (tok === PLAY_TOKEN) stopPlayAll(sec);
        return;
      }
      rows.forEach(function (r) { r.classList.remove('is-speaking'); });
      var row = rows[i];
      row.classList.add('is-speaking');
      try { row.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
      var txt = row.getAttribute('data-ex-en') || '';
      var curRate = (sec._genExState && sec._genExState.ttsRate) || getSavedTtsRate();
      if (W.speechSynthesis && typeof W.SpeechSynthesisUtterance === 'function') {
        try {
          W.speechSynthesis.cancel();
          var u = new W.SpeechSynthesisUtterance(txt);
          u.lang = 'en-US';
          u.rate = curRate;
          u.onend = function () { setTimeout(function () { next(i + 1); }, 340); };
          u.onerror = function () { stopPlayAll(sec); };
          W.speechSynthesis.speak(u);
        } catch (_) { stopPlayAll(sec); }
      } else {
        speakText(txt, curRate);
        stopPlayAll(sec);
      }
    }
    next(0);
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
    var fs = matchForms(word);
    fs.sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < fs.length; i++) {
      var re = new RegExp('(^|[^A-Za-z])(' + flexQuoteRegex(fs[i]) + ')(?=$|[^A-Za-z])', 'i');
      if (re.test(sentence)) return sentence.replace(re, '$1________');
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

  var VIEW_LIMIT = 10;
  var CAT_LABELS = {
    all: 'ทั้งหมด',
    daily: 'ชีวิตประจำวัน',
    exam: 'ห้องสอบ TGAT1',
    idiom: 'สำนวน/คู่คำ'
  };

  function defaultExState() {
    return {
      offset: 0,
      showAll: false,
      catFilter: 'all',
      hideThai: false,
      revealed: {},
      clozeMode: false,
      clozeAns: {},
      ttsRate: getSavedTtsRate()
    };
  }

  function selectDisplayItems(items, catFilter) {
    if (!Array.isArray(items) || !items.length) return [];
    var fresh = items.filter(function (x) { return !x.onCard; });
    var base = fresh.length >= VIEW_LIMIT ? fresh : items;
    if (catFilter && catFilter !== 'all') {
      var byCat = base.filter(function (x) { return x.cat === catFilter; });
      return byCat.length ? byCat : items.filter(function (x) { return x.cat === catFilter; });
    }
    return base;
  }

  function countByCategory(rawItems) {
    var base = selectDisplayItems(rawItems, 'all');
    var c = { all: base.length, daily: 0, exam: 0, idiom: 0 };
    base.forEach(function (x) {
      if (x && c[x.cat] !== undefined) c[x.cat]++;
    });
    return c;
  }

  function hasPendingRichLoads() {
    var needVocab = !getVocabWordsArray().length && typeof W.studioEnsureVocab === 'function';
    var needSenses = !W.__TGAT1_SENSES && W.TGAT1LazySenses && typeof W.TGAT1LazySenses.ensure === 'function';
    var needVault = !getVaultStringPool().length && typeof W.VLT_ensureBank === 'function';
    return Boolean(needVocab || needSenses || needVault);
  }

  function buildClozeItemForRow(sentence, word, posCode, rowIdx) {
    if (W.TGAT1CoreLogic && typeof W.TGAT1CoreLogic.buildClozeOptions === 'function') {
      return W.TGAT1CoreLogic.buildClozeOptions({
        sentence: sentence,
        word: word,
        forms: matchForms(word),
        vocabPool: getVocabWordsArray(),
        pos: posCode,
        seed: rowIdx
      });
    }
    var masked = maskWordInSentence(sentence, word);
    return { masked: masked, answerText: word, options: [word, 'consider', 'maintain', 'approach'], answerIndex: 0 };
  }

  function renderExampleItemsHtml(sec, word, rawItems, state, opts) {
    var st = state || defaultExState();
    var items = selectDisplayItems(rawItems, st.catFilter);
    var total = items.length;
    var hideWrite = Boolean((opts && opts.hideWrite) || (sec && sec.getAttribute('data-gen-nowrite') === '1'));
    var richDone = Boolean((opts && opts.richDone) || (sec && sec._genRichDone) || !hasPendingRichLoads());
    var meta = lookupMeta(word) || lookupPhraseMeta(word);
    var posCode = (sec && sec.getAttribute('data-gen-pos')) || normPos(meta && meta.pos);
    var fallbackGloss = (meta && meta.th) ? ('ความหมายคำหลัก: ' + String(meta.th).split(/[;；]/)[0].trim()) : 'แตะปุ่ม AI หรือคลังศัพท์เพื่อดูคำแปลเสริม';

    var slice;
    if (st.showAll || total <= VIEW_LIMIT) {
      slice = items.slice();
    } else {
      slice = [];
      for (var i = 0; i < VIEW_LIMIT; i++) {
        slice.push(items[(st.offset + i) % total]);
      }
    }

    var clozeDone = 0, clozeOk = 0;
    var emptyMsg = richDone
      ? 'ยังไม่มีประโยคในหมวดนี้ — เลือกหมวด “ทั้งหมด” หรือกด “สร้างประโยคเพิ่มด้วย AI” ได้เลย'
      : 'กำลังค้นหาประโยคตัวอย่างเพิ่มเติม…';

    var listHtml = slice.length
      ? slice.map(function (it, idx) {
          var numStr = String(idx + 1).padStart(2, '0');
          var sKey = normSentKey(it.en);
          var catName = CAT_LABELS[it.cat] || 'บริบททั่วไป';
          var tagLabel = it.onCard ? 'ประโยคหลัก' : (it.tag || '');
          var metaText = numStr + ' · ' + catName + (tagLabel && tagLabel.indexOf(catName) < 0 ? ' · ' + tagLabel : '');
          var thaiText = it.th || fallbackGloss;

          if (st.clozeMode) {
            var cz = buildClozeItemForRow(it.en, word, posCode, idx);
            var picked = st.clozeAns && st.clozeAns[sKey] !== undefined ? st.clozeAns[sKey] : -1;
            var locked = picked >= 0;
            if (locked) {
              clozeDone++;
              if (picked === cz.answerIndex) clozeOk++;
            }
            var enLine = locked
              ? '<p class="gen-ex-en" lang="en">' + highlightWord(it.en, word) + '</p>'
              : '<p class="gen-ex-en" lang="en">' + esc(cz.masked).replace('________', '<span class="gen-blank">________</span>') + '</p>';
            var optsHtml = '<div class="gen-cloze-opts">' + cz.options.map(function (opt, oi) {
              var cls = 'gen-cloze-opt';
              var badge = '';
              if (locked) {
                if (oi === cz.answerIndex) { cls += ' is-ok'; badge = '✓ '; }
                else if (oi === picked) { cls += ' is-bad'; badge = '✕ '; }
              }
              return '<button type="button" class="' + cls + '" data-gen-cpick="' + oi + '" data-gen-ckey="' + esc(sKey) + '" data-gen-cans="' + cz.answerIndex + '"' + (locked ? ' disabled' : '') + '>' + badge + esc(opt) + '</button>';
            }).join('') + '</div>';
            var feedbackHtml = locked
              ? '<p class="gen-ex-th">' + (picked === cz.answerIndex ? '✓ ถูกต้อง · ' : '✕ คำที่ถูกคือ “' + esc(cz.answerText) + '” · ') + esc(thaiText) + '</p>'
              : '';
            return '<li class="gen-ex-item is-cloze" data-ex-en="' + esc(it.en) + '">' +
              '<div class="gen-ex-body">' +
                '<div class="gen-ex-meta">' + esc(metaText) + '</div>' +
                enLine +
                optsHtml +
                feedbackHtml +
              '</div>' +
              '<div class="gen-ex-acts">' +
                '<button type="button" class="gen-ex-spk" data-gen-speak="' + esc(it.en) + '" aria-label="ฟังประโยคที่ ' + (idx + 1) + '" title="ฟังเสียง">🔊</button>' +
              '</div>' +
            '</li>';
          }

          var isRevealed = !st.hideThai || Boolean(st.revealed && st.revealed[sKey]);
          var thaiBlock = st.hideThai
            ? (isRevealed
                ? '<button type="button" class="gen-th-reveal is-open" data-gen-reveal="' + esc(sKey) + '" aria-expanded="true">' + esc(thaiText) + ' <span class="gen-th-toggle-hint">ซ่อน</span></button>'
                : '<button type="button" class="gen-th-reveal" data-gen-reveal="' + esc(sKey) + '" aria-expanded="false">แตะเพื่อเฉลยคำแปลไทย</button>')
            : (it.th ? '<p class="gen-ex-th">' + esc(it.th) + '</p>' : '');

          return '<li class="gen-ex-item" data-ex-en="' + esc(it.en) + '">' +
            '<div class="gen-ex-body">' +
              '<div class="gen-ex-meta">' + esc(metaText) + '</div>' +
              '<p class="gen-ex-en" lang="en">' + highlightWord(it.en, word) + '</p>' +
              thaiBlock +
            '</div>' +
            '<div class="gen-ex-acts">' +
              '<button type="button" class="gen-ex-spk" data-gen-speak="' + esc(it.en) + '" aria-label="ฟังประโยคที่ ' + (idx + 1) + '" title="ฟังเสียง">🔊</button>' +
              (hideWrite ? '' : '<button type="button" class="gen-ex-adapt" data-gen-adapt="' + esc(it.en) + '" title="นำไปดัดแปลงเป็นประโยคของฉัน">นำไปปรับแต่ง</button>') +
            '</div>' +
          '</li>';
        }).join('')
      : '<li class="gen-ex-empty">' + emptyMsg + '</li>';

    return {
      html: listHtml,
      shownCount: slice.length,
      total: total,
      items: items,
      richDone: richDone,
      catCounts: countByCategory(rawItems),
      clozeDone: clozeDone,
      clozeOk: clozeOk
    };
  }

  function renderCatTabsHtml(catCounts, activeCat) {
    var tabs = ['all', 'daily', 'exam', 'idiom'];
    return tabs.map(function (c) {
      var active = (activeCat || 'all') === c;
      var cnt = catCounts ? (catCounts[c] || 0) : 0;
      return '<button type="button" role="tab" aria-selected="' + (active ? 'true' : 'false') + '" class="gen-cat-tab' + (active ? ' is-active' : '') + '" data-gen-cat="' + c + '">' +
        esc(CAT_LABELS[c]) + ' <span class="gen-cat-n">' + cnt + '</span></button>';
    }).join('');
  }

  function refreshExamplesDOM(sec, opts) {
    if (!sec || !sec.isConnected) return;
    var word = sec.getAttribute('data-gen-word') || '';
    var already = sec._genShownOnCard || {};
    var rawItems = collectExamples(word, already);
    var state = sec._genExState || defaultExState();
    if (opts && opts.catFilter) {
      state.catFilter = opts.catFilter;
      state.offset = 0;
      state.showAll = false;
    }
    var items = selectDisplayItems(rawItems, state.catFilter);
    if (opts && opts.shuffle) {
      if (items.length > VIEW_LIMIT) {
        state.offset = (state.offset + VIEW_LIMIT) % items.length;
        state.showAll = false;
      } else if (items.length > 1) {
        state.offset = (state.offset + 1) % items.length;
      }
    }
    if (opts && typeof opts.showAll === 'boolean') state.showAll = opts.showAll;
    if (opts && typeof opts.hideThai === 'boolean') {
      state.hideThai = opts.hideThai;
      if (opts.hideThai) state.revealed = {};
    }
    if (opts && typeof opts.clozeMode === 'boolean') state.clozeMode = opts.clozeMode;
    if (opts && opts.resetCloze) state.clozeAns = {};
    if (opts && opts.ttsRate) state.ttsRate = opts.ttsRate;
    if (opts && opts.resetOffset) state.offset = 0;
    sec._genExState = state;
    sec._genExamples = items;

    var res = renderExampleItemsHtml(sec, word, rawItems, state);
    var ul = sec.querySelector('.gen-ex-list');
    if (ul) ul.innerHTML = res.html;
    var tabsEl = sec.querySelector('.gen-cat-tabs');
    if (tabsEl) tabsEl.innerHTML = renderCatTabsHtml(res.catCounts, state.catFilter);

    var meta = sec.querySelector('.gen-ex-count');
    if (meta) {
      meta.textContent = res.total
        ? ('แสดง ' + res.shownCount + ' จาก ' + res.total + ' ประโยค')
        : (res.richDone ? 'ยังไม่มีประโยคในหมวดนี้' : 'กำลังค้นหาประโยคตัวอย่าง…');
    }
    var clozeStatus = sec.querySelector('.gen-cloze-bar');
    if (clozeStatus) {
      if (state.clozeMode) {
        clozeStatus.hidden = false;
        clozeStatus.innerHTML =
          '<span>โหมดทายคำจากประโยค · ตอบแล้ว <b>' + res.clozeDone + '/' + res.shownCount + '</b> · ถูก <b>' + res.clozeOk + '</b></span>' +
          '<button type="button" class="gen-frame" data-gen-cloze-reset="1">เริ่มทายใหม่</button>';
      } else {
        clozeStatus.hidden = true;
        clozeStatus.innerHTML = '';
      }
    }
    var maskBtn = sec.querySelector('[data-gen-mask-th]');
    if (maskBtn) {
      maskBtn.classList.toggle('is-active', Boolean(state.hideThai));
      maskBtn.setAttribute('aria-pressed', state.hideThai ? 'true' : 'false');
      maskBtn.textContent = state.hideThai ? 'เปิดคำแปล' : 'ซ่อนคำแปล';
    }
    var clozeBtn = sec.querySelector('[data-gen-cloze-mode]');
    if (clozeBtn) {
      clozeBtn.classList.toggle('is-active', Boolean(state.clozeMode));
      clozeBtn.setAttribute('aria-pressed', state.clozeMode ? 'true' : 'false');
      clozeBtn.textContent = state.clozeMode ? 'โหมดอ่านปกติ' : 'ทายคำ (Cloze)';
    }
    var rateBtn = sec.querySelector('[data-gen-rate]');
    if (rateBtn) {
      var isSlow = state.ttsRate <= 0.8;
      rateBtn.classList.toggle('is-active', isSlow);
      rateBtn.setAttribute('aria-pressed', isSlow ? 'true' : 'false');
      rateBtn.textContent = isSlow ? '0.75x ช้า' : '1.0x ปกติ';
    }
    var moreBtn = sec.querySelector('[data-gen-showall]');
    if (moreBtn) {
      if (res.total > VIEW_LIMIT) {
        moreBtn.hidden = false;
        moreBtn.textContent = state.showAll ? 'ย่อเหลือ ' + VIEW_LIMIT + ' ประโยค' : 'ดูทั้งหมด (' + res.total + ' ประโยค)';
      } else {
        moreBtn.hidden = true;
      }
    }
    var shufBtn = sec.querySelector('[data-gen-shuffle]');
    if (shufBtn) {
      shufBtn.hidden = res.total <= 1;
      shufBtn.textContent = res.total > VIEW_LIMIT ? 'สุ่มชุด 10 ประโยคอื่น' : 'สุ่มเรียงใหม่';
    }
    var playBtn = sec.querySelector('[data-gen-playall]');
    if (playBtn) {
      playBtn.hidden = res.total <= 1;
    }
    var exNote = sec.querySelector('.gen-ex-note');
    if (exNote && opts && opts.note != null) exNote.textContent = opts.note;
  }

  function box(word, alreadyShownKeys, opts) {
    opts = opts || {};
    var compact = Boolean(opts.compact);
    var hideWrite = Boolean(opts.hideWrite);
    var meta = lookupMeta(word) || lookupPhraseMeta(word);
    var posCode = normPos(meta && meta.pos);
    var frames = buildFrames(word, posCode);
    var list = (load()[cleanTerm(word).toLowerCase()] || load()[word.toLowerCase()] || []);
    var savedAll = totalSavedCount();
    var hasKey = Boolean(getGeminiKey());
    var initState = defaultExState();
    var rawExamples = collectExamples(word, alreadyShownKeys || {});
    var initial = renderExampleItemsHtml(null, word, rawExamples, initState, { hideWrite: hideWrite });
    var inputId = 'genIn_' + (++GEN_UID);
    var isSlow = initState.ttsRate <= 0.8;

    var frameBtns = frames.map(function (f) {
      return '<button type="button" class="gen-frame" data-gen-tpl="' + esc(f.tpl) + '">' + esc(f.label) + '</button>';
    }).join('');

    var writeStatus = list.length
      ? ('✓ แต่งแล้ว ' + list.length + ' ประโยค')
      : 'ไม่บังคับ · อ่านประโยคด้านบนแทนได้';

    var heading = compact ? 'อ่านประโยคช่วยจำ (10 ประโยค)' : 'ขั้นที่ 1 · อ่านประโยคช่วยจำ (10 ประโยค)';
    var countText = initial.total
      ? ('แสดง ' + initial.shownCount + ' จาก ' + initial.total + ' ประโยค')
      : (initial.richDone ? 'ยังไม่มีประโยคเพิ่มเติมในเครื่อง' : 'กำลังโหลดประโยคตัวอย่าง…');

    var writeSection = hideWrite ? '' : (
      '<details class="gen-write-fold"' + (list.length ? ' open' : '') + '>' +
        '<summary class="gen-write-sum">' +
          '<span class="gen-write-title">' + (compact ? 'ลองแต่งเอง 1 ประโยค' : 'ขั้นที่ 2 · ลองแต่งเอง 1 ประโยค') + '</span>' +
          '<span class="gen-write-status">' + esc(writeStatus) + '</span>' +
        '</summary>' +
        '<div class="gen-write-body">' +
          '<p class="gen-guide">' + esc(posGuideText(posCode)) + '</p>' +
          '<div class="gen-frames" aria-label="โครงประโยคช่วยแต่ง">' + frameBtns + '</div>' +
          '<div class="gen-row">' +
            '<label class="gen-sr" for="' + inputId + '">ประโยคของฉัน</label>' +
            '<input id="' + inputId + '" class="gen-in" type="text" lang="en" autocomplete="off" autocapitalize="sentences" spellcheck="true" maxlength="180" placeholder="กด “นำไปปรับแต่ง” จากประโยคด้านบน หรือพิมพ์ประโยคที่ใช้คำว่า ' + esc(word) + '...">' +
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
        '</div>' +
      '</details>'
    );

    return '<section class="gen gen-v2' + (compact ? ' gen-compact' : '') + '" data-gen-word="' + esc(word) + '" data-gen-pos="' + esc(posCode) + '"' + (hideWrite ? ' data-gen-nowrite="1"' : '') + '>' +
      '<div class="gen-read">' +
        '<div class="gen-top">' +
          '<div>' +
            '<h2 class="gen-h">' + heading + '</h2>' +
            '<p class="gen-sub"><span class="gen-ex-count">' + countText + '</span> · ฝึกอ่าน ฟังเสียง หรือทายคำในบริบทจริง</p>' +
          '</div>' +
          (!compact && savedAll > 0 ? '<button type="button" class="gen-bank-btn" data-gen-bank="1">สมุดประโยคของฉัน (' + savedAll + ')</button>' : '') +
        '</div>' +
        '<div class="gen-cat-tabs" role="tablist" aria-label="กรองตามหมวดบริบท">' + renderCatTabsHtml(initial.catCounts, 'all') + '</div>' +
        '<div class="gen-drill-bar" aria-label="เครื่องมือฝึกอ่าน">' +
          '<button type="button" class="gen-frame" data-gen-mask-th="1" aria-pressed="false">ซ่อนคำแปล</button>' +
          '<button type="button" class="gen-frame" data-gen-cloze-mode="1" aria-pressed="false">ทายคำ (Cloze)</button>' +
          '<button type="button" class="gen-frame" data-gen-playall="1" data-playing="0"' + (initial.total > 1 ? '' : ' hidden') + '>ฟังทุกประโยค</button>' +
          '<button type="button" class="gen-frame' + (isSlow ? ' is-active' : '') + '" data-gen-rate="1" aria-pressed="' + (isSlow ? 'true' : 'false') + '">' + (isSlow ? '0.75x ช้า' : '1.0x ปกติ') + '</button>' +
        '</div>' +
        '<div class="gen-cloze-bar" hidden role="status" aria-live="polite"></div>' +
        '<ul class="gen-ex-list" aria-live="polite">' + initial.html + '</ul>' +
        '<div class="gen-ex-bar">' +
          '<button type="button" class="gen-frame" data-gen-shuffle="1"' + (initial.total > 1 ? '' : ' hidden') + '>' + (initial.total > VIEW_LIMIT ? 'สุ่มชุด 10 ประโยคอื่น' : 'สุ่มเรียงใหม่') + '</button>' +
          '<button type="button" class="gen-frame" data-gen-showall="1"' + (initial.total > VIEW_LIMIT ? '' : ' hidden') + '>ดูทั้งหมด (' + initial.total + ' ประโยค)</button>' +
          '<button type="button" class="gen-frame" data-gen-ai-ex="1">สร้างประโยคเพิ่มด้วย AI' + (hasKey ? '' : ' (ตั้งคีย์ฟรี)') + '</button>' +
        '</div>' +
        '<div class="gen-ex-note" role="status" aria-live="polite"></div>' +
      '</div>' +
      writeSection +
    '</section>';
  }

  function ensureRichData(sec) {
    if (!sec || !sec.isConnected) return;
    var jobs = [];
    if (!getVocabWordsArray().length && typeof W.studioEnsureVocab === 'function') {
      jobs.push(W.studioEnsureVocab().catch(function () {}));
    }
    if (!W.__TGAT1_SENSES && W.TGAT1LazySenses && typeof W.TGAT1LazySenses.ensure === 'function') {
      jobs.push(W.TGAT1LazySenses.ensure().catch(function () {}));
    }
    if (!getVaultStringPool().length && typeof W.VLT_ensureBank === 'function') {
      jobs.push(W.VLT_ensureBank().catch(function () {}));
    }
    if (!jobs.length) {
      sec._genRichDone = true;
      return;
    }
    Promise.all(jobs).then(function () {
      if (!sec.isConnected) return;
      sec._genRichDone = true;
      VOCAB_IDX_CACHE = { len: -1, map: {} };
      SENSE_POS_CACHE = { len: -1, map: null };
      CORPUS_IDX_CACHE = { sig: '', corpus: [], inv: null };
      VAULT_STR_CACHE = { sig: '', list: null };
      BANK_EX_CACHE = {};
      refreshExamplesDOM(sec);
    });
  }

  function mountReader(container, word, opts) {
    if (!container || !word) return null;
    if (container.querySelector('.gen')) return container.querySelector('.gen');
    opts = opts || {};
    var shownOnCard = {};
    if (Array.isArray(opts.shown)) {
      opts.shown.forEach(function (s) {
        var nk = normSentKey(s);
        if (nk) shownOnCard[nk] = true;
      });
    } else if (opts.shown && typeof opts.shown === 'object') {
      shownOnCard = opts.shown;
    }
    var tmp = D.createElement('div');
    tmp.innerHTML = box(word, shownOnCard, opts);
    var el = tmp.firstChild;
    if (!el) return null;
    el._genShownOnCard = shownOnCard;
    el._genExState = defaultExState();
    if (opts.insertBefore && opts.insertBefore.parentNode === container) {
      container.insertBefore(el, opts.insertBefore);
    } else {
      container.appendChild(el);
    }
    ensureRichData(el);
    return el;
  }

  function decorate() {
    var h = D.querySelector('#app h1.lh-word');
    if (!h) return;
    var card = h.parentElement;
    if (!card || card.querySelector('.gen')) return;
    var word = (h.childNodes[0] && h.childNodes[0].nodeValue || h.textContent).trim();
    if (!word || word.length > 60) return;

    var shownOnCard = {};
    card.querySelectorAll('.lh-example .lh-en').forEach(function (el) {
      var nk = normSentKey(el.textContent || '');
      if (nk) shownOnCard[nk] = true;
    });

    var actions = card.querySelector('.lh-actions');
    mountReader(card, word, { shown: shownOnCard, insertBefore: actions });
  }

  function syncKeyUI(sec) {
    if (!sec || !sec.isConnected) return;
    var hasKey = Boolean(getGeminiKey());
    var aiBtn = sec.querySelector('[data-gen-ai]');
    if (aiBtn) aiBtn.textContent = '✨ ให้ Gemini ตรวจ & อธิบายไทย' + (hasKey ? '' : ' (ตั้งคีย์ฟรี)');
    var aiExBtn = sec.querySelector('[data-gen-ai-ex]');
    if (aiExBtn) aiExBtn.textContent = 'สร้างประโยคเพิ่มด้วย AI' + (hasKey ? '' : ' (ตั้งคีย์ฟรี)');
    var sum = sec.querySelector('.gen-key-fold > summary');
    if (sum) sum.textContent = '⚙️ คีย์ Gemini ฟรี ' + (hasKey ? '(บันทึกแล้ว)' : '');
    var row = sec.querySelector('.gen-key-row');
    if (row) {
      var clr = row.querySelector('[data-gen-key-clear]');
      if (hasKey && !clr) {
        var b = D.createElement('button');
        b.type = 'button';
        b.className = 'st-btn ghost small';
        b.setAttribute('data-gen-key-clear', '1');
        b.textContent = 'ลบคีย์';
        row.appendChild(b);
      } else if (!hasKey && clr) {
        clr.remove();
      }
    }
  }

  function syncBankCount(sec) {
    if (!sec || !sec.isConnected) return;
    var n = totalSavedCount();
    var top = sec.querySelector('.gen-top');
    if (!top) return;
    var btn = top.querySelector('.gen-bank-btn');
    if (n > 0) {
      if (!btn) {
        btn = D.createElement('button');
        btn.type = 'button';
        btn.className = 'gen-bank-btn';
        btn.setAttribute('data-gen-bank', '1');
        top.appendChild(btn);
      }
      btn.textContent = 'สมุดประโยคของฉัน (' + n + ')';
    } else if (btn) {
      btn.remove();
    }
  }

  function commitSentence(s, w, v, fbS, inpS, notePrefix) {
    var o = load(), k = w.toLowerCase();
    o[k] = (o[k] || []).concat([v]).slice(-10);
    save(o);
    if (!s || !s.isConnected) return;
    fbS.className = 'gen-fb is-ok';
    fbS.innerHTML = esc((notePrefix ? notePrefix + ' · ' : '') + 'บันทึกแล้ว! เก็บไว้ใน “สมุดประโยคของฉัน” เรียบร้อย');
    inpS.value = '';
    var writeBody = s.querySelector('.gen-write-body') || s;
    var ul = writeBody.querySelector('.gen-list');
    if (!ul) { ul = D.createElement('ul'); ul.className = 'gen-list'; writeBody.appendChild(ul); }
    var li = D.createElement('li');
    li.lang = 'en';
    li.innerHTML = '<span>' + esc(v) + '</span><button type="button" class="gen-mini-spk" data-gen-speak="' + esc(v) + '" aria-label="ฟังเสียงประโยคนี้">🔊</button>';
    ul.appendChild(li);
    var stEl = s.querySelector('.gen-write-status');
    if (stEl) stEl.textContent = '✓ แต่งแล้ว ' + o[k].length + ' ประโยค';
    syncBankCount(s);
    refreshExamplesDOM(s);
  }

  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;

    var catTab = t.closest('[data-gen-cat]');
    if (catTab) {
      e.preventDefault();
      var secCat = catTab.closest('.gen');
      if (!secCat) return;
      stopPlayAll(secCat);
      refreshExamplesDOM(secCat, { catFilter: catTab.getAttribute('data-gen-cat') || 'all', note: '' });
      return;
    }

    var maskBtn = t.closest('[data-gen-mask-th]');
    if (maskBtn) {
      e.preventDefault();
      var secMk = maskBtn.closest('.gen');
      if (!secMk) return;
      var curMask = Boolean(secMk._genExState && secMk._genExState.hideThai);
      refreshExamplesDOM(secMk, {
        hideThai: !curMask,
        note: !curMask ? 'ซ่อนคำแปลไทยแล้ว · ลองอ่านภาษาอังกฤษก่อนแล้วแตะที่แต่ละประโยคเพื่อเฉลย' : ''
      });
      return;
    }

    var revBtn = t.closest('[data-gen-reveal]');
    if (revBtn) {
      e.preventDefault();
      var secRv = revBtn.closest('.gen');
      if (!secRv) return;
      var stRv = secRv._genExState || defaultExState();
      stRv.revealed = stRv.revealed || {};
      var rk = revBtn.getAttribute('data-gen-reveal') || '';
      if (rk) stRv.revealed[rk] = !stRv.revealed[rk];
      secRv._genExState = stRv;
      refreshExamplesDOM(secRv);
      return;
    }

    var rateBtn = t.closest('[data-gen-rate]');
    if (rateBtn) {
      e.preventDefault();
      var secRt = rateBtn.closest('.gen');
      if (!secRt) return;
      var curRate = (secRt._genExState && secRt._genExState.ttsRate) || getSavedTtsRate();
      var nextRate = curRate <= 0.8 ? 0.96 : 0.72;
      setSavedTtsRate(nextRate);
      refreshExamplesDOM(secRt, {
        ttsRate: nextRate,
        note: nextRate <= 0.8 ? 'ปรับเสียงอ่านเป็นความเร็วช้าชัด (0.75x) แล้ว' : 'ปรับเสียงอ่านกลับเป็นความเร็วปกติ (1.0x) แล้ว'
      });
      return;
    }

    var clozeModeBtn = t.closest('[data-gen-cloze-mode]');
    if (clozeModeBtn) {
      e.preventDefault();
      var secCz = clozeModeBtn.closest('.gen');
      if (!secCz) return;
      stopPlayAll(secCz);
      var curCz = Boolean(secCz._genExState && secCz._genExState.clozeMode);
      refreshExamplesDOM(secCz, {
        clozeMode: !curCz,
        note: !curCz ? 'เลือกคำที่หายไปในแต่ละประโยคเพื่อฝึกจับบริบทจริง' : ''
      });
      return;
    }

    var clozeResetBtn = t.closest('[data-gen-cloze-reset]');
    if (clozeResetBtn) {
      e.preventDefault();
      var secCr = clozeResetBtn.closest('.gen');
      if (secCr) refreshExamplesDOM(secCr, { resetCloze: true, note: 'รีเซ็ตแบบฝึกเติมคำแล้ว ลองทายใหม่อีกรอบได้เลย' });
      return;
    }

    var clozePickBtn = t.closest('[data-gen-cpick]');
    if (clozePickBtn && !clozePickBtn.disabled) {
      e.preventDefault();
      var secCp = clozePickBtn.closest('.gen');
      if (!secCp) return;
      var stCp = secCp._genExState || defaultExState();
      stCp.clozeAns = stCp.clozeAns || {};
      var cKey = clozePickBtn.getAttribute('data-gen-ckey') || '';
      var pickedIdx = parseInt(clozePickBtn.getAttribute('data-gen-cpick'), 10);
      if (cKey && Number.isFinite(pickedIdx) && stCp.clozeAns[cKey] === undefined) {
        stCp.clozeAns[cKey] = pickedIdx;
        secCp._genExState = stCp;
        refreshExamplesDOM(secCp);
      }
      return;
    }

    var shufBtn = t.closest('[data-gen-shuffle]');
    if (shufBtn) {
      e.preventDefault();
      var secSh = shufBtn.closest('.gen');
      if (!secSh) return;
      stopPlayAll(secSh);
      var curCatSh = (secSh._genExState && secSh._genExState.catFilter) || 'all';
      var pool = selectDisplayItems(collectExamples(secSh.getAttribute('data-gen-word') || '', secSh._genShownOnCard || {}), curCatSh);
      var note = pool.length <= VIEW_LIMIT
        ? 'แสดงครบ ' + pool.length + ' ประโยคแล้ว · กด “สร้างประโยคเพิ่มด้วย AI” เพื่อเพิ่มชุดใหม่ได้'
        : '';
      refreshExamplesDOM(secSh, { shuffle: true, note: note });
      return;
    }

    var allBtn = t.closest('[data-gen-showall]');
    if (allBtn) {
      e.preventDefault();
      var secAll = allBtn.closest('.gen');
      if (!secAll) return;
      stopPlayAll(secAll);
      var curAll = Boolean(secAll._genExState && secAll._genExState.showAll);
      refreshExamplesDOM(secAll, { showAll: !curAll, note: '' });
      return;
    }

    var playAllBtn = t.closest('[data-gen-playall]');
    if (playAllBtn) {
      e.preventDefault();
      var secP = playAllBtn.closest('.gen');
      if (secP) playAllVisible(secP, playAllBtn);
      return;
    }

    var adaptBtn = t.closest('[data-gen-adapt]');
    if (adaptBtn) {
      e.preventDefault();
      var secAd = adaptBtn.closest('.gen');
      if (!secAd) return;
      var fold = secAd.querySelector('.gen-write-fold');
      if (fold) fold.open = true;
      var inpAd = secAd.querySelector('.gen-in');
      var fbAd = secAd.querySelector('.gen-fb');
      if (inpAd) { inpAd.value = adaptBtn.getAttribute('data-gen-adapt') || ''; inpAd.focus(); }
      if (fbAd) { fbAd.className = 'gen-fb is-tip'; fbAd.textContent = 'ยกประโยคจริงมาให้แล้ว ลองเปลี่ยนประธานหรือรายละเอียดให้เป็นเรื่องของคุณเอง แล้วกดตรวจ & บันทึกนะ'; }
      return;
    }

    var aiExBtn = t.closest('[data-gen-ai-ex]');
    if (aiExBtn) {
      e.preventDefault();
      if (aiExBtn.disabled) return;
      var secAx = aiExBtn.closest('.gen');
      if (!secAx) return;
      var noteAx = secAx.querySelector('.gen-ex-note');
      if (!getGeminiKey()) {
        var wFold = secAx.querySelector('.gen-write-fold');
        if (wFold) wFold.open = true;
        var kFold = secAx.querySelector('.gen-key-fold');
        if (kFold) kFold.open = true;
        if (noteAx) {
          noteAx.textContent = wFold
            ? 'ยังไม่ได้ใส่คีย์ Gemini ฟรี — วางรหัส AIza... ในช่อง ⚙️ ด้านล่าง 1 ครั้ง แล้วกดสร้างประโยคเพิ่มได้เลย'
            : 'ยังไม่ได้ใส่คีย์ Gemini ฟรี — ตั้งคีย์ฟรีได้ที่หน้า “ตั้งค่า” แล้วกลับมากดได้เลย';
        }
        return;
      }
      var wAx = secAx.getAttribute('data-gen-word') || '';
      var metaAx = lookupMeta(wAx) || lookupPhraseMeta(wAx);
      var existing = collectExamples(wAx, secAx._genShownOnCard || {}).map(function (x) { return x.en; });
      aiExBtn.disabled = true;
      if (noteAx) noteAx.textContent = 'กำลังสร้างประโยคตัวอย่างใหม่ 5 ประโยคด้วย AI…';
      fetchMoreExamplesGemini(wAx, metaAx && metaAx.th, existing).then(function (res) {
        aiExBtn.disabled = false;
        if (!secAx.isConnected) return;
        if (!res.ok) {
          if (noteAx) noteAx.textContent = 'สร้างประโยคเพิ่มไม่สำเร็จ (' + (res.error || 'ลองใหม่อีกครั้ง') + ')';
          return;
        }
        var loAx = cleanTerm(wAx).toLowerCase();
        AI_EX_CACHE[loAx] = res.items.concat(AI_EX_CACHE[loAx] || []).slice(0, 20);
        saveAiExamplesCache();
        refreshExamplesDOM(secAx, { resetOffset: true, showAll: false, catFilter: 'all', note: 'เพิ่มประโยคใหม่แล้ว ' + res.items.length + ' ประโยค (บันทึกไว้ในเครื่องถาวรแล้ว)' });
      }, function () {
        aiExBtn.disabled = false;
        if (secAx.isConnected && noteAx) noteAx.textContent = 'สร้างประโยคเพิ่มไม่สำเร็จ ลองใหม่อีกครั้ง';
      });
      return;
    }

    var fBtn = t.closest('[data-gen-tpl]');
    if (fBtn) {
      e.preventDefault();
      var sec = fBtn.closest('.gen');
      var foldF = sec && sec.querySelector('.gen-write-fold');
      if (foldF) foldF.open = true;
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

    var forceSave = t.closest('[data-gen-force-save]');
    if (forceSave) {
      e.preventDefault();
      var secF = forceSave.closest('.gen');
      if (!secF || !secF.isConnected) return;
      var wF = secF.getAttribute('data-gen-word');
      var inpF = secF.querySelector('.gen-in');
      var fbF = secF.querySelector('.gen-fb');
      var vF = (forceSave.getAttribute('data-gen-force-save') || (inpF && inpF.value) || '').trim();
      if (!vF || !wF) return;
      commitSentence(secF, wF, vF, fbF, inpF, 'บันทึกโดยข้ามคำเตือน');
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
      syncKeyUI(secK);
      if (fbK) { fbK.className = 'gen-fb is-ok'; fbK.textContent = 'เก็บคีย์ Gemini ไว้ในเครื่องนี้แล้ว (กดปุ่ม ✨ ให้ Gemini ตรวจได้เลย)'; }
      return;
    }

    var keyClear = t.closest('[data-gen-key-clear]');
    if (keyClear) {
      e.preventDefault();
      setGeminiKey('');
      var secC = keyClear.closest('.gen');
      var fbC = secC && secC.querySelector('.gen-fb');
      syncKeyUI(secC);
      if (fbC) { fbC.className = 'gen-fb is-tip'; fbC.textContent = 'ลบคีย์ Gemini ออกจากเครื่องนี้แล้ว'; }
      return;
    }

    var aiBtn = t.closest('[data-gen-ai]');
    if (aiBtn) {
      e.preventDefault();
      if (aiBtn.disabled) return;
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
      aiBtn.disabled = true;
      fbG.className = 'gen-fb is-tip';
      fbG.textContent = 'กำลังให้ Gemini ตรวจแกรมม่าและความเป็นธรรมชาติ…';
      checkOnlineGemini(wG, vG).then(function (res) {
        aiBtn.disabled = false;
        if (!secG.isConnected) return;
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
      }, function () {
        aiBtn.disabled = false;
        if (secG.isConnected) { fbG.className = 'gen-fb is-tip'; fbG.textContent = 'ตรวจด้วย Gemini ไม่สำเร็จ ลองใหม่อีกครั้ง'; }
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
    if (spk) {
      e.preventDefault();
      var secSpk = spk.closest('.gen');
      var rSpk = (secSpk && secSpk._genExState && secSpk._genExState.ttsRate) || getSavedTtsRate();
      speakText(spk.getAttribute('data-gen-speak') || '', rSpk);
      return;
    }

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
      if (!s || saveBtn.disabled || s.dataset.genBusy === '1') return;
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
      s.dataset.genBusy = '1';
      saveBtn.disabled = true;
      fbS.className = 'gen-fb is-tip';
      fbS.textContent = 'กำลังตรวจแกรมม่าออนไลน์…';
      checkOnlineLT(v).then(function (lt) {
        s.dataset.genBusy = '0';
        saveBtn.disabled = false;
        if (!s.isConnected) return;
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
          '</ul>' +
          '<div class="gen-fix-row"><button type="button" class="gen-frame" data-gen-force-save="' + esc(v) + '">บันทึกทั้งแบบนี้เลย</button></div>';
      }, function () {
        s.dataset.genBusy = '0';
        saveBtn.disabled = false;
        if (s.isConnected) commitSentence(s, w, v, fbS, inpS, 'โหมดออฟไลน์');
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
    if (typeof W.addEventListener === 'function') W.addEventListener('tgat1:nav', function () { stopPlayAll(); });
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
    fetchMoreExamplesGemini: fetchMoreExamplesGemini,
    collectExamples: collectExamples,
    highlightWord: highlightWord,
    mountReader: mountReader,
    applyLTReplacement: applyLTReplacement,
    buildFrames: buildFrames,
    maskWordInSentence: maskWordInSentence,
    openBank: function () { openSentenceBank('bank'); },
    startQuiz: function () { openSentenceBank('quiz'); },
  });

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
