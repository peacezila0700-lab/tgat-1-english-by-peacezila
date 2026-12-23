/* v54.0.0 Grammar Extra Practice — connects the 460-item TGAT1_STRUCTURE_EXTRA bank
   into Grammar Clinic as an optional extra drill (sets of 10 by grammar family),
   without altering the original 8-topic / 24-question Grammar Clinic.
   Records misses directly into TGAT1MistakeBox and saves per-item mastery locally. */
(function () {
  'use strict';
  var W = window, D = document;
  var STORE_KEY = 'tgat1_grammar_extra_v1';

  var FAMILY_LABELS = {
    'tc.tense': 'Tense & Aspect',
    'tc.agreement': 'Subject–Verb Agreement',
    'tc.passive': 'Passive Voice',
    'tc.conditional': 'If-Clauses / Conditionals',
    'tc.connector': 'Connectors & Transitions',
    'tc.relative': 'Relative Clauses',
    'tc.gerund-inf': 'Gerund vs Infinitive',
    'tc.participle': 'Participle Clauses',
    'tc.word-form': 'Word Form (POS)',
    'tc.modal': 'Modal Verbs',
    'tc.compare': 'Comparison',
    'tc.article-quant': 'Articles & Quantifiers',
    'tc.preposition': 'Prepositions',
    'tc.structure': 'Sentence Structure',
    'tc.used-to': 'Used to / Be used to',
    'tc.perfect-cont': 'Perfect Continuous',
    'tc.future-perfect': 'Future Perfect',
    'tc.causative': 'Causative (have/get)',
    'tc.result-clause': 'So…that / Such…that',
    'tc.correlative': 'Correlative Conjunctions',
    'tc.wish': 'Wish / If only',
    'tc.noun-clause': 'Noun Clauses',
    'qr.opinion': 'Speaking · Opinion',
    'qr.suggest': 'Speaking · Suggestion',
    'rc.reference': 'Reading · Reference',
    'rc.inference': 'Reading · Inference',
    'rc.paraphrase': 'Reading · Paraphrase',
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function getBank() {
    var se = W.TGAT1_STRUCTURE_EXTRA;
    if (!se || !Array.isArray(se.items) || !se.items.length) return null;
    return se;
  }

  function loadState() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (raw && typeof raw === 'object' && raw.done && typeof raw.done === 'object') return raw;
    } catch (_) {}
    return { done: {}, right: 0, total: 0 };
  }

  function saveState(st) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(st)); } catch (_) {}
  }

  function familyLabel(f) {
    return FAMILY_LABELS[f] || f;
  }

  var RUN = null;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function startDrill(family, count) {
    var bank = getBank();
    if (!bank) return false;
    var pool = family === 'all'
      ? bank.items.slice()
      : (bank.byFamily && bank.byFamily[family] ? bank.byFamily[family].slice() : bank.items.filter(function (x) { return x.f === family; }));
    if (!pool.length) return false;

    var st = loadState();
    // Prioritise unseen or previously missed items
    pool.sort(function (a, b) {
      var sa = st.done[a.i];
      var sb = st.done[b.i];
      var pa = !sa ? 0 : (sa === 'wrong' ? 1 : 2);
      var pb = !sb ? 0 : (sb === 'wrong' ? 1 : 2);
      return pa - pb;
    });
    var take = Math.min(count || 10, pool.length);
    var head = shuffle(pool.slice(0, Math.min(pool.length, take * 2))).slice(0, take);

    RUN = {
      family: family,
      label: family === 'all' ? 'คละทุกหัวข้อเสริม' : familyLabel(family),
      items: head,
      index: 0,
      selected: -1,
      locked: false,
      showHint: false,
      score: 0,
    };
    renderRun();
    return true;
  }

  function renderRun() {
    var app = D.getElementById('app');
    if (!app || !RUN) return;
    if (RUN.index >= RUN.items.length) {
      renderSummary(app);
      return;
    }
    var item = RUN.items[RUN.index];
    var opts = item.options || item.o || [];
    var ans = typeof item.answer === 'number' ? item.answer : item.a;
    var ctx = item.ctx || item.s || '';
    var exp = item.explanation || item.w || '';
    var hint = item.hint || item.h || '';
    var letters = ['A', 'B', 'C', 'D'];

    var optsHtml = opts.map(function (o, idx) {
      var cls = 'ge-opt';
      if (RUN.locked) {
        if (idx === ans) cls += ' is-correct';
        else if (idx === RUN.selected) cls += ' is-wrong';
      }
      return '<button type="button" class="' + cls + '" data-ge-pick="' + idx + '"' + (RUN.locked ? ' disabled' : '') + '>' +
        '<span class="ge-letter">' + (letters[idx] || (idx + 1)) + '</span>' +
        '<span>' + esc(o) + '</span></button>';
    }).join('');

    app.innerHTML =
      '<div class="st-section-head">' +
        '<div>' +
          '<div class="st-eyebrow">GRAMMAR EXTRA BANK · ' + esc(RUN.label) + '</div>' +
          '<h1 class="st-title">ข้อ ' + (RUN.index + 1) + ' / ' + RUN.items.length + '</h1>' +
        '</div>' +
        '<button type="button" class="st-btn ghost" data-ge-exit="1">กลับหน้า Grammar Clinic</button>' +
      '</div>' +
      '<div class="st-card ge-runner">' +
        '<div class="ge-meta">' +
          '<span class="st-tag blue">' + esc(familyLabel(item.f)) + '</span>' +
          '<span class="st-tag">' + esc(item.i) + '</span>' +
          (hint && !RUN.locked ? '<button type="button" class="st-btn ghost ge-hint-btn" data-ge-hint="1">' + (RUN.showHint ? 'ซ่อนคำใบ้' : 'ดูคำใบ้') + '</button>' : '') +
        '</div>' +
        (item.prompt ? '<p class="st-subtitle" style="margin:6px 0 8px">' + esc(item.prompt) + '</p>' : '') +
        '<div class="ge-stem">' + esc(ctx) + '</div>' +
        (RUN.showHint && hint && !RUN.locked ? '<div class="st-alert ge-hint"><b>คำใบ้:</b> ' + esc(hint) + '</div>' : '') +
        '<div class="ge-opts">' + optsHtml + '</div>' +
        (RUN.locked
          ? '<div class="st-alert ge-exp ' + (RUN.selected === ans ? 'is-ok' : 'is-bad') + '">' +
              '<b>' + (RUN.selected === ans ? '✓ ถูกต้อง' : '✕ ยังไม่ถูก · เฉลย ' + (letters[ans] || (ans + 1))) + '</b><br>' +
              esc(exp) +
            '</div>'
          : '') +
      '</div>' +
      (RUN.locked
        ? '<div class="lh-next-dock">' +
            '<span class="lh-next-dock-msg ' + (RUN.selected === ans ? 'is-ok' : 'is-bad') + '">' +
              (RUN.selected === ans ? '✓ ถูกต้อง!' : '✗ เฉลย: ' + (letters[ans] || (ans + 1))) +
            '</span>' +
            '<button type="button" class="st-btn" data-ge-next="1">' +
              (RUN.index === RUN.items.length - 1 ? 'ดูสรุปคะแนน' : 'ข้อถัดไป →') +
            '</button>' +
          '</div>'
        : '');
  }

  function renderSummary(app) {
    var total = RUN.items.length;
    var pct = Math.round((RUN.score / Math.max(1, total)) * 100);
    var fam = RUN.family;
    var lbl = RUN.label;
    RUN = null;
    app.innerHTML =
      '<div class="st-section-head">' +
        '<div><div class="st-eyebrow">GRAMMAR EXTRA · SUMMARY</div><h1 class="st-title">จบชุดฝึก ' + esc(lbl) + '</h1></div>' +
        '<button type="button" class="st-btn ghost" data-ge-exit="1">กลับหน้า Grammar Clinic</button>' +
      '</div>' +
      '<div class="st-card ge-summary">' +
        '<div class="ge-score">' + pct + '%</div>' +
        '<p class="st-subtitle">ตอบถูก ' + Math.round((pct / 100) * total) + ' จาก ' + total + ' ข้อ · ข้อที่ตอบผิดถูกเก็บเข้าคลังข้อผิด (Mistake Box) ให้อัตโนมัติแล้ว</p>' +
        '<div class="ge-actions">' +
          '<button type="button" class="st-btn" data-ge-start="' + esc(fam) + '">ฝึกชุดใหม่อีก 10 ข้อ</button>' +
          '<button type="button" class="st-btn ghost" data-ge-exit="1">กลับหน้า Grammar Clinic</button>' +
        '</div>' +
      '</div>';
  }

  function answer(idx) {
    if (!RUN || RUN.locked) return;
    var item = RUN.items[RUN.index];
    var ans = typeof item.answer === 'number' ? item.answer : item.a;
    var ok = idx === ans;
    RUN.selected = idx;
    RUN.locked = true;
    if (ok) RUN.score++;

    var st = loadState();
    st.done[item.i] = ok ? 'ok' : 'wrong';
    st.total = (st.total || 0) + 1;
    if (ok) st.right = (st.right || 0) + 1;
    saveState(st);

    try {
      if (W.TGAT1MistakeBox && typeof W.TGAT1MistakeBox._answer === 'function') {
        var mbId = 'ge:' + item.i;
        var stem = (item.prompt ? item.prompt + '\n' : '') + (item.ctx || item.s || '');
        var snap = {
          id: mbId,
          category: item.f || 'Grammar',
          section: 'Grammar Extra',
          kind: 'grammar',
          prompt: stem,
          context: '',
          options: (item.options || item.o || []).slice(),
          answer: ans,
          explanation: item.explanation || item.w || '',
          topic: familyLabel(item.f),
        };
        W.TGAT1MistakeBox._answer({ id: mbId }, ok, snap);
      }
    } catch (_) {}

    renderRun();
  }

  function buildCard() {
    var bank = getBank();
    if (!bank) return null;
    var st = loadState();
    var mastered = Object.keys(st.done || {}).filter(function (k) { return st.done[k] === 'ok'; }).length;

    var allFams = Array.isArray(bank.families) ? bank.families : [];
    var groups = [
      { title: 'Grammar & Text Completion (22 หัวข้อ)', list: allFams.filter(function (f) { return f.indexOf('tc.') === 0; }) },
      { title: 'Speaking · ตอบโต้ & เสนอแนะ', list: allFams.filter(function (f) { return f.indexOf('qr.') === 0; }) },
      { title: 'Reading · Reference / Inference / Paraphrase', list: allFams.filter(function (f) { return f.indexOf('rc.') === 0; }) }
    ];
    var sec = D.createElement('section');
    sec.className = 'st-card ge-card';
    sec.id = 'geBankCard';

    function renderGroup(g) {
      if (!g.list.length) return '';
      var chips = g.list.map(function (f) {
        var cnt = bank.countFamily ? bank.countFamily(f) : ((bank.byFamily && bank.byFamily[f] && bank.byFamily[f].length) || 0);
        return '<button type="button" class="ge-chip" data-ge-start="' + esc(f) + '">' +
          '<span>' + esc(familyLabel(f)) + '</span><small>' + cnt + '</small></button>';
      }).join('');
      return '<div class="ge-group u-mt-12"><div class="st-eyebrow" style="margin-bottom:8px">' + esc(g.title) + '</div><div class="ge-chips">' + chips + '</div></div>';
    }

    sec.innerHTML =
      '<div class="ge-head">' +
        '<div>' +
          '<div class="st-eyebrow">EXTRA PRACTICE BANK · ' + bank.items.length + ' QUESTIONS</div>' +
          '<h2 class="ge-title">คลังโจทย์เสริม ' + allFams.length + ' หัวข้อ (' + bank.items.length + ' ข้อ)</h2>' +
          '<p class="st-subtitle">ฝึกเจาะทีละหัวข้อ ชุดละ 10 ข้อ ครบทั้ง Grammar, Speaking และ Reading พร้อมคำใบ้ เฉลยละเอียด และเก็บข้อผิดเข้า Mistake Box (ทำถูกแล้ว ' + mastered + '/' + bank.items.length + ' ข้อ)</p>' +
        '</div>' +
        '<button type="button" class="st-btn" data-ge-start="all">สุ่มฝึก 10 ข้อทันที</button>' +
      '</div>' +
      groups.map(renderGroup).join('');
    return sec;
  }

  function isGrammarHome(app) {
    try {
      if (typeof W.STUDIO_PAGE !== 'undefined' && W.STUDIO_PAGE !== 'grammar') return false;
      if (W.TGAT1GrammarMastery && W.TGAT1GrammarMastery.isActive && W.TGAT1GrammarMastery.isActive()) return false;
    } catch (_) {}
    if (!app || RUN) return false;
    var slot = D.getElementById('geMountSlot');
    if (slot) return true;
    var eyebrow = app.querySelector('.st-eyebrow');
    if (!eyebrow) return false;
    return /GRAMMAR CLINIC/i.test(eyebrow.textContent || '') && !/ข้อ\s+\d+\/\d+/.test((app.querySelector('.st-title') || {}).textContent || '');
  }

  var lazyLoading = false;
  function mount() {
    var app = D.getElementById('app');
    if (!app || D.getElementById('geBankCard')) return;
    if (!isGrammarHome(app)) return;
    if (!getBank()) {
      if (!lazyLoading && W.TGAT1LazyData && W.TGAT1LazyData.ensureStructureExtra) {
        lazyLoading = true;
        W.TGAT1LazyData.ensureStructureExtra().then(function () { lazyLoading = false; mount(); }, function () { lazyLoading = false; });
      }
      return;
    }
    var card = buildCard();
    var slot = D.getElementById('geMountSlot');
    if (card) {
      if (slot) slot.appendChild(card);
      else app.appendChild(card);
    }
  }

  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;

    var startBtn = t.closest('[data-ge-start]');
    if (startBtn) {
      e.preventDefault();
      startDrill(startBtn.getAttribute('data-ge-start') || 'all', 10);
      return;
    }
    var pickBtn = t.closest('[data-ge-pick]');
    if (pickBtn) {
      e.preventDefault();
      answer(parseInt(pickBtn.getAttribute('data-ge-pick'), 10));
      return;
    }
    if (t.closest('[data-ge-hint]')) {
      e.preventDefault();
      if (RUN) { RUN.showHint = !RUN.showHint; renderRun(); }
      return;
    }
    if (t.closest('[data-ge-next]')) {
      e.preventDefault();
      if (RUN) {
        RUN.index++;
        RUN.selected = -1;
        RUN.locked = false;
        RUN.showHint = false;
        renderRun();
      }
      return;
    }
    if (t.closest('[data-ge-exit]')) {
      e.preventDefault();
      RUN = null;
      if (typeof W.renderGrammarBack === 'function') W.renderGrammarBack();
      else if (typeof W.renderGrammar === 'function') W.renderGrammar();
      setTimeout(mount, 40);
    }
  });

  function boot() {
    if (typeof W.addEventListener === 'function') {
      W.addEventListener('tgat1:nav', function () {
        if (RUN) RUN = null;
      });
    }
    mount();
    if (W.TGAT1RenderBus && W.TGAT1RenderBus.on) {
      W.TGAT1RenderBus.on(function () { if (!RUN) mount(); });
    } else {
      var app = D.getElementById('app');
      if (app && W.MutationObserver) {
        var scheduled = false;
        new MutationObserver(function () {
          if (scheduled || RUN) return;
          scheduled = true;
          setTimeout(function () { scheduled = false; mount(); }, 60);
        }).observe(app, { childList: true });
      }
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  W.TGAT1GrammarExtra = Object.freeze({
    start: startDrill,
    families: function () { var b = getBank(); return b ? b.families.slice() : []; },
    count: function () { var b = getBank(); return b ? b.items.length : 0; },
    stats: loadState,
  });
})();
