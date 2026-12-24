/* TGAT1 English Studio · Speaking & Conversation Drill Trainer + Real-Length Stamina Mock Exam
   - Covers the 50% Speaking half of TGAT1: Question–Response, Short Conv (complete dialogues),
     Long Conv (complete 5-blank dialogues), and Idioms & Polite Tone (80 idioms from TGAT1_IDIOMS).
   - Launches Real-Length Stamina Mock Exam (60 Qs / 60 mins) combining Vault QR+Short+Long+TC (45 Qs)
     with 3 real-length 250–350-word passages (15 RC Qs) from TGAT1_EXAM_PACK_V56.realPassages.
   - Zero MutationObserver, zero inline on*= handlers, full XSS escaping, keyboard A–D/1–4/Enter. */
(function (W, D) {
  'use strict';
  if (W.TGAT1SpeakingTrainer) return;

  var MODES = [
    { id: 'qr', label: 'Question–Response', sub: 'ตอบโต้ฉับไว · 12 ข้อ', desc: 'ฝึกเลือกคำตอบที่สุภาพ ตรงบริบท และเป็นธรรมชาติ (คลังหลัก + โจทย์แนะ/ความเห็น)' },
    { id: 'short', label: 'Short Conversation', sub: 'บทสนทนาสั้น · 3 บทครบชุด', desc: 'ฝึกบทสนทนาสั้นต่อเนื่องทั้งบท (3–4 ช่องว่าง) ไม่ตัดแยกประโยค' },
    { id: 'long', label: 'Long Conversation', sub: 'บทสนทนายาว · 2 บทครบชุด', desc: 'ฝึกบทสนทนายาว 5 ช่องว่างต่อบท ฝึกจับโทน น้ำเสียง และการต่อบทต่อเนื่อง' },
    { id: 'idioms', label: 'Idioms & Polite Tone', sub: 'สำนวน & มารยาท · 12 ข้อ', desc: 'ฝึกเลือกสำนวนภาษาพูดที่ออกสอบ TGAT1 บ่อย พร้อมความหมายและปุ่มฟังเสียง' },
    { id: 'phrasal', label: 'Phrasal Verbs & Frames', sub: 'กริยาวลี & โครงสร้างพูด · 12 ข้อ', desc: 'ฝึกกริยาวลีและโครงสร้างประโยคพูด A1–B2 ที่ออกสอบพาร์ตสนทนา TGAT1 บ่อยที่สุด' },
    { id: 'situational', label: 'Situational & Traps', sub: 'สถานการณ์ & กับดักโทน · 12 ข้อ', desc: 'ฝึกสถานการณ์จำลอง ปฏิเสธอ้อม Would you mind คำถามเชิงลบ และน้ำเสียงประชด' },
    { id: 'long30', label: 'Long Conv 5-Blank Coach', sub: 'บทสนทนายาวชี้คำใบ้ · 2 บท 10 ข้อ', desc: 'ฝึกบทสนทนายาว 5 ช่องว่างพร้อมชี้ประโยคถัดไปที่เป็นตัวเฉลยคำตอบ' }
  ];

  var RUN = null;
  var ACTIVE_TAB = 'qr';
  var KEY_BOUND = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function shuffleOpts(q) {
    if (!q || !Array.isArray(q.options) || q.options.length !== 4) return q;
    var pairs = q.options.map(function (t, i) { return { t: t, ok: i === q.answer }; });
    pairs = shuffle(pairs);
    return Object.assign({}, q, {
      options: pairs.map(function (x) { return x.t; }),
      answer: pairs.findIndex(function (x) { return x.ok; })
    });
  }

  function ensureBank(cb) {
    var bank = (typeof VLT_BANK !== 'undefined' && Array.isArray(VLT_BANK)) ? VLT_BANK : [];
    if (bank.length) { cb(bank); return; }
    if (typeof W.VLT_ensureBank === 'function') {
      W.VLT_ensureBank().then(function () {
        cb((typeof VLT_BANK !== 'undefined' && Array.isArray(VLT_BANK)) ? VLT_BANK : []);
      }).catch(function (e) {
        if (typeof W.studioToast === 'function') W.studioToast((e && e.message) || 'โหลดคลังข้อสอบไม่สำเร็จ');
      });
    } else {
      cb([]);
    }
  }

  function setPageChrome(crumb, title) {
    try { if (typeof STUDIO_PAGE !== 'undefined') STUDIO_PAGE = 'exam'; } catch (_) {}
    if (typeof W.studioUpdateChrome === 'function') {
      try { W.studioUpdateChrome('exam'); } catch (_) {}
    }
    var c = D.getElementById('studioCrumb');
    var t = D.getElementById('studioTitle');
    if (c && crumb) c.textContent = crumb;
    if (t && title) t.textContent = title;
  }

  var SHADOW_TIMER = null;
  var SHADOW_ACTIVE = false;
  var TTS_RATE = 1;

  function stopShadowing() {
    SHADOW_ACTIVE = false;
    if (SHADOW_TIMER) { clearTimeout(SHADOW_TIMER); SHADOW_TIMER = null; }
    try { if (W.speechSynthesis) W.speechSynthesis.cancel(); } catch (_) {}
    D.querySelectorAll('.v60-sh-line.is-live').forEach(function (el) { el.classList.remove('is-live'); });
    var btn = D.getElementById('spkShadowBtn');
    if (btn) btn.textContent = '🗣️ ฝึกพูดตาม (Shadowing)';
  }

  function formatDialogue(ctx, prompt, cat) {
    if (!ctx) return '';
    var V60 = W.TGAT1V60;
    var sliced = (cat === 'short' && V60 && typeof V60.sliceShortConv === 'function')
      ? V60.sliceShortConv(ctx, prompt)
      : { focused: ctx, full: ctx, sliced: false };
    var targetBlank = (V60 && typeof V60.extractTargetBlank === 'function')
      ? V60.extractTargetBlank(prompt)
      : null;
    var renderTurns = (V60 && typeof V60.formatDialogue === 'function')
      ? function (txt) { return V60.formatDialogue(txt, targetBlank); }
      : function (txt) {
          return String(txt || '').split(/\n+/).filter(Boolean).map(function (ln, idx) {
            return '<div class="v60-sh-line" data-sh-idx="' + idx + '">' +
              esc(ln).replace(/\((\d+)\)\s*_+/g, '<b class="vault-pill">($1) ____</b>') +
            '</div>';
          }).join('');
        };
    var body = renderTurns(sliced.focused || ctx);
    if (sliced.sliced) {
      body += '<details class="v60-full-ctx"><summary>ดูบทสนทนาเต็มทั้ง 3 ช่วง</summary><div class="v60-full-body">' +
        renderTurns(sliced.full) +
      '</div></details>';
    }
    return body;
  }

  function groupDialogues(bank, cat) {
    var map = new Map();
    bank.forEach(function (q) {
      if (q.category !== cat || !q.context) return;
      var k = String(q.context).trim();
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(q);
    });
    var groups = [];
    map.forEach(function (qs, ctx) {
      var sorted = qs.slice().sort(function (a, b) {
        var na = Number((String(a.id || '').match(/(\d+)$/) || [])[1] || 0);
        var nb = Number((String(b.id || '').match(/(\d+)$/) || [])[1] || 0);
        return na - nb;
      });
      groups.push({ ctx: ctx, qs: sorted });
    });
    return groups;
  }

  function buildQrPool(bank) {
    var pool = [];
    bank.forEach(function (q) {
      if (q.category === 'qr') {
        pool.push({
          id: q.id, category: 'qr', topic: q.topic || 'Question–Response',
          context: q.context || '', prompt: q.prompt || '',
          options: q.options, answer: q.answer,
          explanation: q.explanation || '', hint: q.hint || '',
          speakText: (q.context ? q.context + ' ' : '') + (q.prompt || '')
        });
      }
    });
    var se = W.TGAT1_STRUCTURE_EXTRA;
    if (se && Array.isArray(se.items)) {
      se.items.forEach(function (it) {
        if (it.f === 'qr.suggest' || it.f === 'qr.opinion') {
          pool.push({
            id: it.i, category: 'qr',
            topic: it.f === 'qr.suggest' ? 'Making Suggestions' : 'Expressing Opinions',
            context: it.ctx || '', prompt: it.prompt || it.p || '',
            options: it.options || it.o, answer: it.answer != null ? it.answer : it.a,
            explanation: it.explanation || it.w || '', hint: it.hint || it.h || '',
            speakText: it.prompt || it.p || ''
          });
        }
      });
    }
    return shuffle(pool).slice(0, 12).map(shuffleOpts);
  }

  function buildConvPool(bank, cat, countGroups) {
    var groups = groupDialogues(bank, cat);
    if (cat === 'long' && W.TGAT1Speaking30D && Array.isArray(W.TGAT1Speaking30D.LONG_DIALOGUES)) {
      W.TGAT1Speaking30D.LONG_DIALOGUES.forEach(function (dlg) {
        if (!dlg || !dlg.script || !Array.isArray(dlg.blanks) || dlg.blanks.length < 2) return;
        groups.push({
          ctx: dlg.script,
          qs: dlg.blanks.map(function (bl) {
            return {
              id: bl.id, category: 'long', topic: dlg.title, register: dlg.register,
              prompt: bl.prompt, options: bl.opts, answer: bl.ans,
              explanation: bl.why || '', hint: bl.afterClue || bl.hint || ''
            };
          })
        });
      });
    }
    groups = shuffle(groups);
    var picked = [];
    for (var i = 0; i < groups.length && picked.length < countGroups; i++) {
      if (groups[i].qs.length >= 2) picked.push(groups[i]);
    }
    var out = [];
    picked.forEach(function (g, gi) {
      g.qs.forEach(function (q) {
        out.push(shuffleOpts({
          id: q.id, category: cat,
          topic: (cat === 'short' ? 'Short Conversation #' : 'Long Conversation #') + (gi + 1) + (q.topic ? ' · ' + q.topic : ''),
          register: q.register || '',
          context: g.ctx, prompt: q.prompt || 'เลือกข้อความที่เหมาะกับช่องว่างที่สุด',
          options: q.options, answer: q.answer,
          explanation: q.explanation || '', hint: q.hint || '',
          speakText: g.ctx.replace(/\(\d+\)\s*_+/g, 'blank')
        }));
      });
    });
    return out;
  }

  function buildSituationalPool(maxTier) {
    var P = W.TGAT1Speaking30D;
    if (!P || typeof P.getItemsUpToTier !== 'function') return [];
    var sits = P.getItemsUpToTier(maxTier || 'C', 'situational') || [];
    var cols = P.getItemsUpToTier(maxTier || 'C', 'colloc') || [];
    var combined = shuffle(sits).slice(0, 8).concat(shuffle(cols).slice(0, 4));
    if (combined.length < 12) {
      var seen = {};
      combined.forEach(function (x) { seen[x.id] = 1; });
      shuffle(sits.concat(cols)).forEach(function (x) {
        if (combined.length < 12 && x && !seen[x.id]) { seen[x.id] = 1; combined.push(x); }
      });
    }
    return shuffle(combined).slice(0, 12).map(function (it) {
      return shuffleOpts({
        id: it.id, category: 'qr', c: it.c || 'qr.social',
        topic: it.tag || 'Situational & Traps',
        register: it.register || '',
        targetWord: it.targetWord || '',
        diff: Number(it.diff) || 1,
        context: it.ctx || '',
        prompt: it.stem || '',
        options: (it.opts || []).slice(),
        answer: Number(it.ans) || 0,
        explanation: it.why || '',
        hint: it.hint || '',
        speakText: it.stem || ''
      });
    });
  }

  function buildLong30Pool(maxTier) {
    var P = W.TGAT1Speaking30D;
    if (!P || typeof P.getDialoguesUpToTier !== 'function') return [];
    var dlgs = shuffle(P.getDialoguesUpToTier(maxTier || 'C') || []).slice(0, 2);
    var out = [];
    dlgs.forEach(function (dlg, di) {
      (dlg.blanks || []).forEach(function (bl) {
        out.push(shuffleOpts({
          id: bl.id, category: 'long', c: 'conv.long',
          topic: 'Long Conv #' + (di + 1) + ' · ' + dlg.title,
          register: dlg.register || '',
          diff: Number(dlg.diff) || 1,
          context: dlg.script,
          prompt: bl.prompt,
          options: (bl.opts || []).slice(),
          answer: Number(bl.ans) || 0,
          explanation: (bl.afterClue ? bl.afterClue + ' — ' : '') + (bl.why || ''),
          hint: bl.afterClue || bl.hint || '',
          speakText: dlg.script.replace(/\(\d+\)\s*_+/g, 'blank')
        }));
      });
    });
    return out;
  }

  function buildIdiomPool() {
    var entries = (W.TGAT1_IDIOMS && Array.isArray(W.TGAT1_IDIOMS.entries)) ? W.TGAT1_IDIOMS.entries : [];
    var valid = entries.filter(function (e) { return e && e.ex && e.ex.q && e.ex.a && e.idiom; });
    if (valid.length < 4) return [];
    var chosen = shuffle(valid).slice(0, 12);
    return chosen.map(function (e, idx) {
      var others = shuffle(valid.filter(function (o) { return o.id !== e.id && o.fn !== e.fn; }));
      if (others.length < 3) others = shuffle(valid.filter(function (o) { return o.id !== e.id; }));
      var dist = others.slice(0, 3).map(function (o) { return o.ex.a; });
      var toneLabel = /(?:would you|could you|apolog|polite|excuse|formal|may i|appreciate|pleasure|mind if)/i.test((e.idiom || '') + ' ' + (e.ex.a || ''))
        ? 'สุภาพ / ทางการ'
        : 'กันเอง / ใช้คุยกับเพื่อน';
      return shuffleOpts({
        id: 'SPK-IDM-' + (idx + 1) + '-' + e.id,
        category: 'qr',
        topic: 'Speaking Idiom · ' + e.idiom,
        register: toneLabel,
        context: 'A: “' + e.ex.q + '”\nB: ____',
        prompt: 'เลือกคำตอบที่มีสำนวนและน้ำเสียงเหมาะสมกับสถานการณ์นี้มากที่สุด',
        options: [e.ex.a].concat(dist),
        answer: 0,
        hint: 'ความหมายสำนวนเป้าหมาย: ' + e.th,
        explanation: '“' + e.idiom + '” = ' + e.th + ' (' + toneLabel + ') · ตัวอย่างเต็ม: ' + e.resp + ' (' + (e.respTh || '') + ')',
        speakText: e.ex.q
      });
    });
  }

  function buildPhrasalFramePool() {
    if (W.TGAT1_EXAM_PACK_V56 && typeof W.TGAT1_EXAM_PACK_V56.mergeVocabBoost === 'function') {
      W.TGAT1_EXAM_PACK_V56.mergeVocabBoost();
    }
    var studio = (W.__TGAT1_DATA && W.__TGAT1_DATA.studio) || W.STUDIO_DATA || {};
    var words = Array.isArray(studio.words) ? studio.words : [];
    var cands = words.filter(function (w) {
      return w && w.bridgeCore && (w.bridgeGroup === 'phrasal' || w.bridgeGroup === 'frame');
    });
    if (cands.length < 4 && W.TGAT1_EXAM_PACK_V56 && Array.isArray(W.TGAT1_EXAM_PACK_V56.bridgePack)) {
      cands = W.TGAT1_EXAM_PACK_V56.bridgePack.filter(function (b) {
        return b && (b.group === 'phrasal' || b.group === 'frame');
      });
    }
    if (cands.length < 4) return [];
    var chosen = shuffle(cands).slice(0, 12);
    var drill = W.TGAT1_CORPUS_DRILL;
    return chosen.map(function (it, idx) {
      if (drill && typeof drill.buildQuestionForItem === 'function') {
        var bq = drill.buildQuestionForItem(it, cands, idx % 2 === 0 ? 'cloze' : 'meaning', idx + 17);
        return {
          id: 'SPK-PHR-' + (idx + 1),
          category: 'qr',
          topic: 'Phrasal Verb / Frame · ' + it.w,
          context: bq.context,
          prompt: bq.prompt,
          options: bq.options,
          answer: bq.answer,
          hint: bq.contextTh || it.th,
          explanation: bq.clarityNote,
          speakText: bq.fullSentence || bq.context
        };
      }
      var others = shuffle(cands.filter(function (x) { return x.w !== it.w; })).slice(0, 3).map(function (x) { return x.w; });
      var s0 = (it.senses && it.senses[0]) || {};
      return shuffleOpts({
        id: 'SPK-PHR-' + (idx + 1),
        category: 'qr',
        topic: 'Phrasal Verb / Frame · ' + it.w,
        context: s0.example || ('We need to ' + it.w + ' before the deadline.'),
        prompt: 'เลือกกริยาวลีหรือโครงสร้างที่ตรงกับความหมาย: ' + (it.th || ''),
        options: [it.w].concat(others),
        answer: 0,
        hint: s0.translation || it.th || '',
        explanation: it.clarityNote || (it.w + ' = ' + it.th),
        speakText: s0.example || it.w
      });
    });
  }

  function bindKeys() {
    if (KEY_BOUND) return;
    KEY_BOUND = true;
    D.addEventListener('keydown', function (e) {
      if (!RUN) return;
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (D.getElementById('studioModal')) return;
      var k = e.key;
      if (!RUN.locked) {
        var idx = -1;
        if (k === '1' || k === 'a' || k === 'A') idx = 0;
        else if (k === '2' || k === 'b' || k === 'B') idx = 1;
        else if (k === '3' || k === 'c' || k === 'C') idx = 2;
        else if (k === '4' || k === 'd' || k === 'D') idx = 3;
        if (idx >= 0) { e.preventDefault(); answer(idx); }
      } else if (k === 'Enter' || k === ' ') {
        e.preventDefault();
        next();
      }
    });
  }

  function renderHub(tab) {
    RUN = null;
    ACTIVE_TAB = tab || ACTIVE_TAB || 'qr';
    setPageChrome('SPEAKING DRILL', 'Speaking & Conversation Trainer');
    var app = D.getElementById('app');
    if (!app) return;
    var idiomsCount = (W.TGAT1_IDIOMS && Array.isArray(W.TGAT1_IDIOMS.entries)) ? W.TGAT1_IDIOMS.entries.length : 0;
    var realCount = (W.TGAT1_EXAM_PACK_V56 && Array.isArray(W.TGAT1_EXAM_PACK_V56.realPassages)) ? W.TGAT1_EXAM_PACK_V56.realPassages.length : 0;
    var active = MODES.find(function (m) { return m.id === ACTIVE_TAB; }) || MODES[0];

    app.innerHTML =
      '<div class="st-section-head u-mt-0">' +
        '<div><div class="st-eyebrow">TGAT1 PART 1 · SPEAKING SKILL (50%)</div>' +
        '<h1 class="st-title">Speaking &amp; Conversation Trainer</h1>' +
        '<p class="st-subtitle">ฝึกพาร์ตการสื่อสาร 30 ข้อ (50 คะแนน) แยกตามรูปแบบข้อสอบจริง พร้อมปุ่มฟังเสียงและคลังสำนวน ' + idiomsCount + ' สำนวน</p></div>' +
        '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="exam">← ศูนย์สอบ</button>' +
      '</div>' +
      '<div class="ios-seg" role="tablist" aria-label="โหมดฝึก Speaking">' +
        MODES.map(function (m) {
          var on = m.id === ACTIVE_TAB;
          return '<button type="button" role="tab" class="ios-seg-btn' + (on ? ' is-active' : '') + '" aria-selected="' + (on ? 'true' : 'false') + '" data-act="call" data-fn="TGAT1SpeakingTrainer.selectTab" data-args="[&quot;' + m.id + '&quot;]">' + esc(m.label) + '</button>';
        }).join('') +
      '</div>' +
      '<div class="st-card u-mt-14">' +
        '<div class="st-eyebrow">' + esc(active.sub) + '</div>' +
        '<h2 class="u-h-sm-tight">' + esc(active.label) + '</h2>' +
        '<p class="st-subtitle">' + esc(active.desc) + '</p>' +
        '<div class="st-inline u-mt-14">' +
          '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1SpeakingTrainer.start" data-args="[&quot;' + active.id + '&quot;]">เริ่มฝึกโหมดนี้ →</button>' +
          '<button type="button" class="st-btn secondary" data-act="call" data-fn="TGAT1SpeakingTrainer.startStaminaMock">Mock ความอึดสนามจริง (บทอ่านยาว ' + realCount + ' บท)</button>' +
        '</div>' +
      '</div>' +
      '<div class="st-grid two u-mt-14">' +
        MODES.map(function (m) {
          return '<article class="st-card">' +
            '<div class="st-eyebrow">' + esc(m.sub) + '</div>' +
            '<h3 class="u-h-xs">' + esc(m.label) + '</h3>' +
            '<p class="st-subtitle">' + esc(m.desc) + '</p>' +
            '<button type="button" class="st-btn secondary small" data-act="call" data-fn="TGAT1SpeakingTrainer.start" data-args="[&quot;' + m.id + '&quot;]">เริ่มฝึก →</button>' +
          '</article>';
        }).join('') +
      '</div>' +
      (W.TGAT1Speaking30D ? W.TGAT1Speaking30D.renderDecoderDrawerHtml(0) : '');
  }

  function renderRun() {
    if (!RUN) return;
    var app = D.getElementById('app');
    if (!app) return;
    var q = RUN.qs[RUN.index];
    if (!q) { renderSummary(); return; }
    var pct = Math.round(((RUN.index + (RUN.locked ? 1 : 0)) / RUN.qs.length) * 100);
    var modeMeta = MODES.find(function (m) { return m.id === RUN.mode; }) || MODES[0];
    var userAns = RUN.answers[RUN.index];
    var canSpeak = typeof W.say === 'function' && q.speakText;

    var hideDialogue = Boolean(q.context && RUN.audioOnly && !RUN.audioRevealed && !RUN.locked && (RUN.mode === 'qr' || RUN.mode === 'short' || RUN.mode === 'long' || RUN.mode === 'long30'));
    var contextBlock = q.context
      ? (hideDialogue
          ? '<div class="vault-context st-audio-blind">' +
              '<b>🎧 โหมดฟังเสียงอย่างเดียว</b>' +
              '<p class="st-subtitle u-mt-4">กดฟังบทสนทนาแล้วเลือกคำตอบโดยยังไม่อ่านสคริปต์ (หรือกดเปิดดูสคริปต์ได้ทุกเมื่อ)</p>' +
              '<div class="st-inline u-mt-10">' +
                (canSpeak ? '<button type="button" class="st-btn small" data-act="call" data-fn="TGAT1SpeakingTrainer.speakCurrent">🔊 เล่นเสียงบทสนทนา</button>' : '') +
                '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1SpeakingTrainer.revealDialogue">👁 เปิดดูบทสนทนา</button>' +
              '</div>' +
            '</div>'
          : '<div class="vault-context" lang="en">' + formatDialogue(q.context, q.prompt, q.category) + '</div>')
      : '';
    var blindToggleBtn = (q.context && (RUN.mode === 'qr' || RUN.mode === 'short' || RUN.mode === 'long' || RUN.mode === 'long30'))
      ? '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1SpeakingTrainer.toggleAudioOnly">' + (RUN.audioOnly ? '👁 แสดงบทพูดปกติ' : '🎧 โหมดฟังอย่างเดียว') + '</button>'
      : '';
    var shadowBtn = (q.context && (RUN.mode === 'short' || RUN.mode === 'long' || RUN.mode === 'long30'))
      ? '<button type="button" id="spkShadowBtn" class="st-btn ghost small" data-act="call" data-fn="TGAT1SpeakingTrainer.toggleShadowing">🗣️ ฝึกพูดตาม (Shadowing)</button>'
      : '';
    var speedBar = canSpeak
      ? '<div class="v60-spd-bar" role="group" aria-label="ความเร็วเสียงอ่าน">' +
          [0.8, 1, 1.15].map(function (sp) {
            return '<button type="button" class="v60-spd-btn' + (TTS_RATE === sp ? ' is-active' : '') + '" data-act="call" data-fn="TGAT1SpeakingTrainer.setSpeed" data-args="[' + sp + ']">' + sp + '×</button>';
          }).join('') +
        '</div>'
      : '';
    var regBadge = q.register ? '<span class="st-tag">' + esc(q.register) + '</span>' : '';
    var deepExplain = (RUN.locked && W.TGAT1V60 && typeof W.TGAT1V60.explainQuestion === 'function')
      ? W.TGAT1V60.explainQuestion(q, userAns)
      : '<div class="st-alert u-mt-14"><b>' + (userAns === q.answer ? '✓ ถูกต้อง' : '✕ ยังไม่ถูก') + '</b><br>' +
          esc(q.explanation || q.hint || 'คำตอบที่ถูกคือข้อ ' + String.fromCharCode(65 + q.answer)) +
        '</div>';
    var elimList = Array.isArray(RUN.elim) ? RUN.elim : [];
    var toolsFold = !RUN.locked
      ? '<details class="hc-tools lh-tools-fold u-mt-10"' + (RUN.toolsOpen ? ' open' : '') + '>' +
          '<summary>ตัวช่วยทำข้อสอบ (ตัดช้อยส์ · ดูคำใบ้ / ประโยคถัดไป)</summary>' +
          '<div class="hc-tools-body"><div class="st-inline">' +
            '<button type="button" class="st-btn ' + (RUN.elimMode ? 'secondary' : 'ghost') + ' small" data-act="call" data-fn="TGAT1SpeakingTrainer.toggleElimMode">' + (RUN.elimMode ? '✓ ปิดโหมดตัดช้อยส์' : '✕ ตัดช้อยส์') + '</button>' +
            (q.hint ? '<button type="button" class="st-btn ' + (RUN.showHint ? 'secondary' : 'ghost') + ' small" data-act="call" data-fn="TGAT1SpeakingTrainer.toggleHint">' + (RUN.showHint ? 'ซ่อนคำใบ้' : '💡 ดูคำใบ้ / ประโยคถัดไป') + '</button>' : '') +
          '</div></div></details>'
      : '';
    var exitBtn = RUN.fromDay > 0
      ? '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1Hub.returnFromGame">← กลับวันที่ ' + RUN.fromDay + '</button>'
      : '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1SpeakingTrainer.open">ออก</button>';

    app.innerHTML =
      '<div class="st-section-head u-mt-0">' +
        '<div><div class="st-eyebrow">' + esc(modeMeta.label) + (RUN.fromDay > 0 ? (' · วันที่ ' + RUN.fromDay + '/30') : '') + ' · ข้อ ' + (RUN.index + 1) + '/' + RUN.qs.length + '</div>' +
        '<h1 class="st-title">' + esc(q.topic || modeMeta.label) + '</h1></div>' +
        '<div class="st-inline">' +
          regBadge +
          '<span class="st-tag blue">ถูก ' + RUN.score + '/' + (RUN.index + (RUN.locked ? 1 : 0)) + '</span>' +
          (RUN.combo >= 2 ? '<span class="st-tag gold">🔥 คอมโบ ' + RUN.combo + '</span>' : '') +
          exitBtn +
        '</div>' +
      '</div>' +
      '<div class="st-progress"><i style="width:' + Math.max(4, pct) + '%"></i></div>' +
      '<div class="st-card u-mt-14">' +
        contextBlock +
        '<div class="st-inline u-mt-10">' +
          (canSpeak ? '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1SpeakingTrainer.speakCurrent">🔊 ฟังเสียง</button>' : '') +
          speedBar +
          shadowBtn +
          blindToggleBtn +
        '</div>' +
        (RUN.showHint && !RUN.locked && q.hint ? '<div class="st-alert u-mt-10">' + esc(q.hint) + '</div>' : '') +
        '<h2 class="u-h-sm-tight u-mt-12" lang="en">' + esc(q.prompt) + '</h2>' +
        '<div class="u-mt-12">' +
          q.options.map(function (opt, idx) {
            var cls = 'st-action-card st-opt-btn';
            if (!RUN.locked && elimList.indexOf(idx) >= 0) cls += ' lh-opt-elim';
            if (RUN.locked) {
              if (idx === q.answer) cls += ' st-opt-ok';
              else if (idx === userAns) cls += ' st-opt-bad';
            }
            return '<button type="button" class="' + cls + '"' + (RUN.locked ? ' disabled' : '') +
              ' data-act="call" data-fn="TGAT1SpeakingTrainer.answer" data-args="[' + idx + ']">' +
              '<b>' + String.fromCharCode(65 + idx) + '. <span lang="en">' + esc(opt) + '</span></b></button>';
          }).join('') +
        '</div>' +
        toolsFold +
        (RUN.locked ? '<div class="u-mt-14">' + deepExplain + '</div>' : '') +
      '</div>' +
      (RUN.locked
        ? '<div class="lh-next-dock"><button type="button" class="st-btn" data-act="call" data-fn="TGAT1SpeakingTrainer.next">' +
            (RUN.index === RUN.qs.length - 1 ? 'สรุปผล' : 'ข้อต่อไป') + ' →</button></div>'
        : '');
  }

  function renderSummary() {
    if (!RUN) return;
    var app = D.getElementById('app');
    if (!app) return;
    var total = RUN.qs.length || 1;
    var pct = Math.round((RUN.score / total) * 100);
    var modeId = RUN.mode;
    var fromDay = RUN.fromDay || 0;
    var missed = RUN.qs.filter(function (q, i) { return RUN.answers[i] !== q.answer; });
    var msg = pct >= 85 ? 'เฉียบมาก! จับโทนและมารยาทการสื่อสารได้แม่นยำ' : pct >= 60 ? 'กำลังดีเลย ลองทวนข้อที่พลาดด้านล่างเพื่อเก็บคะแนนเต็ม' : 'เก็บข้อที่พลาดไว้ทบทวน แล้วลองซ้อมอีกสักรอบนะ';
    var actions =
      (fromDay > 0 ? '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1Hub.returnFromGame">← กลับวันที่ ' + fromDay + '</button>' : '') +
      '<button type="button" class="st-btn' + (fromDay > 0 ? ' secondary' : '') + '" data-act="call" data-fn="TGAT1SpeakingTrainer.start" data-args="[&quot;' + modeId + '&quot;]">ฝึกโหมดนี้รอบใหม่</button>' +
      '<button type="button" class="st-btn secondary" data-act="call" data-fn="TGAT1SpeakingTrainer.open">เปลี่ยนโหมด Speaking</button>' +
      '<button type="button" class="st-btn ghost" data-act="nav" data-arg="exam">กลับศูนย์สอบ</button>';

    var headHtml = (typeof W.TG_summary === 'function')
      ? W.TG_summary({ kicker: 'SPEAKING DRILL RESULT', score: RUN.score, total: total, pct: pct, msg: msg, actions: actions })
      : '<div class="st-card"><h1>' + RUN.score + '/' + total + ' (' + pct + '%)</h1><p>' + esc(msg) + '</p><div class="st-inline">' + actions + '</div></div>';

    var reviewHtml = missed.length
      ? '<div class="st-card u-mt-14"><div class="st-eyebrow">ทบทวนข้อที่พลาด (' + missed.length + ' ข้อ)</div>' +
          missed.map(function (q) {
            return '<div class="st-row"><div><b>' + esc(q.prompt) + '</b><small>เฉลย: ' + esc(q.options[q.answer]) + (q.explanation ? ' — ' + esc(q.explanation) : '') + '</small></div></div>';
          }).join('') +
        '</div>'
      : '';

    RUN = null;
    app.innerHTML = headHtml + reviewHtml;
  }

  function start(mode, opts) {
    bindKeys();
    ACTIVE_TAB = mode || 'qr';
    var fromDay = (opts && Number(opts.fromDay)) || 0;
    var maxTier = (opts && opts.maxTier) || 'C';
    if (ACTIVE_TAB === 'idioms' || ACTIVE_TAB === 'phrasal' || ACTIVE_TAB === 'situational' || ACTIVE_TAB === 'long30') {
      var qs = ACTIVE_TAB === 'idioms' ? buildIdiomPool()
        : ACTIVE_TAB === 'phrasal' ? buildPhrasalFramePool()
        : ACTIVE_TAB === 'situational' ? buildSituationalPool(maxTier)
        : buildLong30Pool(maxTier);
      if (!qs.length) {
        if (typeof W.studioToast === 'function') W.studioToast('ไม่พบคลังโจทย์ Speaking ในโหมดนี้');
        return;
      }
      var modeMeta = MODES.find(function (m) { return m.id === ACTIVE_TAB; }) || MODES[0];
      RUN = { mode: ACTIVE_TAB, qs: qs, index: 0, answers: [], score: 0, combo: 0, locked: false, showHint: false, elimMode: false, elim: [], toolsOpen: false, fromDay: fromDay, audioOnly: false, audioRevealed: false };
      setPageChrome('SPEAKING DRILL', modeMeta.label);
      renderRun();
      return;
    }
    ensureBank(function (bank) {
      var qs = ACTIVE_TAB === 'qr'
        ? buildQrPool(bank)
        : ACTIVE_TAB === 'short'
          ? buildConvPool(bank, 'short', 3)
          : buildConvPool(bank, 'long', 2);
      if (!qs.length) {
        if (typeof W.studioToast === 'function') W.studioToast('ยังไม่มีโจทย์ในโหมดนี้');
        return;
      }
      RUN = { mode: ACTIVE_TAB, qs: qs, index: 0, answers: [], score: 0, combo: 0, locked: false, showHint: false, elimMode: false, elim: [], toolsOpen: false, fromDay: fromDay, audioOnly: false, audioRevealed: false };
      setPageChrome('SPEAKING DRILL', (MODES.find(function (m) { return m.id === ACTIVE_TAB; }) || MODES[0]).label);
      renderRun();
    });
  }

  function startForDay(dayNo, mode) {
    var d = Math.max(1, Math.min(30, Number(dayNo) || 1));
    var V = W.TGAT1HubV57;
    var meta = (V && typeof V.getChapterMeta === 'function') ? V.getChapterMeta(d, W) : null;
    var tier = (meta && meta.vocabTier) || (d <= 5 ? 'S' : (d <= 10 ? 'A' : (d <= 24 ? 'B' : 'C')));
    try {
      if (W.TGAT1Hub && typeof W.TGAT1Hub.armReturnBanner === 'function') W.TGAT1Hub.armReturnBanner(d);
    } catch (_) {}
    start(mode || 'situational', { fromDay: d, maxTier: tier });
  }

  function answer(idx) {
    if (!RUN || RUN.locked) return;
    var q = RUN.qs[RUN.index];
    if (!q) return;
    if (RUN.elimMode) {
      if (!Array.isArray(RUN.elim)) RUN.elim = [];
      var pos = RUN.elim.indexOf(idx);
      if (pos >= 0) RUN.elim.splice(pos, 1);
      else RUN.elim.push(idx);
      RUN.toolsOpen = true;
      renderRun();
      return;
    }
    var ok = idx === q.answer;
    RUN.answers[RUN.index] = idx;
    RUN.locked = true;
    if (ok) { RUN.score++; RUN.combo++; } else { RUN.combo = 0; }
    try {
      if (typeof W.recordLearningActivity === 'function') {
        W.recordLearningActivity({ at: Date.now(), module: 'speaking', topic: q.topic || 'Speaking', questionId: q.id, correct: ok });
      }
      if (typeof W.VLT_record === 'function' && /^S\d+-Q\d+/.test(String(q.id || ''))) {
        W.VLT_record(q, ok, true);
      }
      if (W.TGAT1Hub && typeof W.TGAT1Hub.syncExternalResult === 'function') {
        W.TGAT1Hub.syncExternalResult({
          word: q.targetWord || '',
          ok: ok,
          category: q.c || q.category || 'qr.social',
          selected: (q.options && q.options[idx]) || '',
          answer: (q.options && q.options[q.answer]) || '',
          why: q.explanation || '',
          source: 'speaking-trainer:' + RUN.mode
        });
      }
      if (!ok && W.TGAT1Hub && typeof W.TGAT1Hub.recordStealthMiss === 'function') {
        W.TGAT1Hub.recordStealthMiss(q.c || q.category || 'qr.social', false, q.targetWord || '');
      }
    } catch (_) {}
    renderRun();
  }

  function next() {
    if (!RUN || !RUN.locked) return;
    stopShadowing();
    if (RUN.index < RUN.qs.length - 1) {
      RUN.index++;
      RUN.locked = false;
      RUN.showHint = false;
      RUN.elimMode = false;
      RUN.elim = [];
      RUN.toolsOpen = false;
      RUN.audioRevealed = false;
      renderRun();
    } else {
      renderSummary();
    }
  }

  function setSpeed(rate) {
    TTS_RATE = Number(rate) || 1;
    try {
      if (W.TGAT1HumanCraft && typeof W.TGAT1HumanCraft.setTtsPref === 'function') {
        W.TGAT1HumanCraft.setTtsPref('rate', TTS_RATE);
      }
    } catch (_) {}
    renderRun();
  }

  function speakLineWithRate(text, onDone) {
    try {
      if (W.speechSynthesis && typeof W.SpeechSynthesisUtterance === 'function') {
        W.speechSynthesis.cancel();
        var u = new W.SpeechSynthesisUtterance(String(text || '').replace(/^[A-Za-z.\s]+:\s*/, '').replace(/\(\d+\)\s*_+/g, 'blank'));
        u.lang = 'en-US';
        u.rate = TTS_RATE;
        u.onend = function () { if (onDone) onDone(); };
        u.onerror = function () { if (onDone) onDone(); };
        W.speechSynthesis.speak(u);
        return;
      }
      if (typeof W.say === 'function') W.say(text);
    } catch (_) {}
    if (onDone) setTimeout(onDone, 1800);
  }

  function toggleShadowing() {
    if (SHADOW_ACTIVE) { stopShadowing(); return; }
    if (!RUN) return;
    var lines = Array.from(D.querySelectorAll('#app .v60-sh-line'));
    if (!lines.length) return;
    SHADOW_ACTIVE = true;
    var btn = D.getElementById('spkShadowBtn');
    if (btn) btn.textContent = '⏹ หยุด Shadowing';
    var step = function (idx) {
      if (!SHADOW_ACTIVE || idx >= lines.length) { stopShadowing(); return; }
      lines.forEach(function (el, i) { el.classList.toggle('is-live', i === idx); });
      var txt = (lines[idx].textContent || '').trim();
      speakLineWithRate(txt, function () {
        if (!SHADOW_ACTIVE) return;
        SHADOW_TIMER = setTimeout(function () { step(idx + 1); }, 2400);
      });
    };
    step(0);
  }

  function speakCurrent() {
    if (!RUN) return;
    var q = RUN.qs[RUN.index];
    if (!q) return;
    var txt = q.speakText;
    if (q.category === 'short' && W.TGAT1V60 && typeof W.TGAT1V60.sliceShortConv === 'function') {
      txt = W.TGAT1V60.sliceShortConv(q.context, q.prompt).focused.replace(/\(\d+\)\s*_+/g, 'blank');
    }
    if (txt) speakLineWithRate(txt);
  }

  function toggleHint() {
    if (!RUN || RUN.locked) return;
    RUN.showHint = !RUN.showHint;
    RUN.toolsOpen = true;
    renderRun();
  }

  function toggleElimMode() {
    if (!RUN || RUN.locked) return;
    RUN.elimMode = !RUN.elimMode;
    RUN.toolsOpen = true;
    renderRun();
  }

  function toggleAudioOnly() {
    if (!RUN) return;
    RUN.audioOnly = !RUN.audioOnly;
    RUN.audioRevealed = false;
    renderRun();
  }

  function revealDialogue() {
    if (!RUN) return;
    RUN.audioRevealed = true;
    renderRun();
  }

  /* ---- Real-Length Stamina Mock Exam (60 Qs / 60 mins) ----
     Combines 45 Qs (10 QR + 10 Short + 10 Long + 15 TC) from a Vault set
     with 15 Real-Length Reading Qs drawn from 3 randomly selected 250–350-word passages! */
  function buildStaminaMockQuestions(bank) {
    var setNo = 1 + Math.floor(Math.random() * 20);
    var partOrder = { qr: 0, short: 1, long: 2, tc: 3 };
    var first45 = bank
      .filter(function (q) { return q.set === setNo && partOrder[q.category] != null; })
      .sort(function (a, b) {
        return partOrder[a.category] - partOrder[b.category] ||
          Number((String(a.id || '').match(/Q(\d+)$/) || [])[1] || 0) -
          Number((String(b.id || '').match(/Q(\d+)$/) || [])[1] || 0);
      })
      .map(function (q) { return Object.assign({}, shuffleOpts(q), { userAnswer: null }); });

    var realPack = (W.TGAT1_EXAM_PACK_V56 && Array.isArray(W.TGAT1_EXAM_PACK_V56.realPassages))
      ? W.TGAT1_EXAM_PACK_V56.realPassages
      : [];
    var longPassages = realPack.filter(function (p) { return p && Array.isArray(p.items) && p.items.length >= 5; });
    var picked3 = shuffle(longPassages).slice(0, 3);
    var rc15 = [];
    picked3.forEach(function (p) {
      p.items.slice(0, 5).forEach(function (it) {
        rc15.push(Object.assign({}, shuffleOpts({
          id: it.id,
          set: 'Stamina',
          category: 'rc',
          topic: p.title + (p.format ? ' (' + p.format + ')' : ''),
          context: p.text,
          prompt: it.prompt,
          options: it.options,
          answer: it.answer,
          explanation: it.why || '',
          hint: it.hint || ''
        }), { userAnswer: null }));
      });
    });

    if (rc15.length < 15) {
      var fallbackRc = bank.filter(function (q) { return q.set === setNo && q.category === 'rc'; })
        .slice(0, 15 - rc15.length)
        .map(function (q) { return Object.assign({}, shuffleOpts(q), { userAnswer: null }); });
      rc15 = rc15.concat(fallbackRc);
    }

    return first45.concat(rc15);
  }

  function startStaminaMock() {
    ensureBank(function (bank) {
      if (!bank.length || typeof W.VLT_begin !== 'function') {
        if (typeof W.studioToast === 'function') W.studioToast('กำลังโหลดคลังข้อสอบ ลองกดอีกครั้ง');
        return;
      }
      var qs = buildStaminaMockQuestions(bank);
      if (qs.length < 60) {
        if (typeof W.studioToast === 'function') W.studioToast('ข้อมูลโจทย์ไม่ครบ 60 ข้อ');
        return;
      }
      setPageChrome('STAMINA MOCK', 'Mock ความอึดสนามจริง (บทอ่านยาว)');
      W.VLT_begin({
        mode: 'mock',
        setNo: 'Stamina',
        label: 'Mock ความอึดสนามจริง (บทอ่านยาว 250–350 คำ)',
        qs: qs,
        index: 0,
        answers: {},
        started: Date.now(),
        deadline: Date.now() + 3600000,
        seconds: 3600,
        score: 0,
        combo: 0,
        reviewOn: false
      });
    });
  }

  /* Intercept VLT_startMock('Stamina') from the post-exam retry button cleanly */
  var origStartMock = W.VLT_startMock;
  if (typeof origStartMock === 'function') {
    W.VLT_startMock = function (setNo) {
      if (setNo === 'Stamina') { startStaminaMock(); return; }
      return origStartMock.apply(this, arguments);
    };
  }

  W.TGAT1SpeakingTrainer = Object.freeze({
    open: function (tab) { stopShadowing(); renderHub(tab); },
    selectTab: function (tab) { stopShadowing(); renderHub(tab); },
    start: start,
    startForDay: startForDay,
    answer: answer,
    next: next,
    speakCurrent: speakCurrent,
    setSpeed: setSpeed,
    toggleShadowing: toggleShadowing,
    toggleHint: toggleHint,
    toggleElimMode: toggleElimMode,
    toggleAudioOnly: toggleAudioOnly,
    revealDialogue: revealDialogue,
    startStaminaMock: startStaminaMock,
    buildStaminaMockQuestions: buildStaminaMockQuestions,
    buildIdiomPool: buildIdiomPool,
    buildPhrasalFramePool: buildPhrasalFramePool,
    buildSituationalPool: buildSituationalPool,
    buildLong30Pool: buildLong30Pool,
    modes: MODES
  });
})(typeof window !== 'undefined' ? window : this, typeof document !== 'undefined' ? document : null);
