/* v65.1.0 · Vocabulary, Flashcards, Grammar Labs, Mini-Games, Daily Quests & Backup Engine
   - Strictly 0 MutationObservers (hooks TGAT1RenderBus + delegated events).
   - Strictly 0 inline on*= handlers, 0 window.alert, CSP-safe & XSS-escaped.
   - Upgrades: Real Flashcard Undo (#2), Real Reverse Flashcard (#3), Real SRS Cap (#4),
     Auto-ticking Daily3 (#6), 36-item Error Spotting (#10), 80-Idiom Match (#11),
     Real Cat/Level/IPA/Example Vocab Explorer (#12/#22), Phrasal Lab (#13),
     Word Formation (#14), Syn/Ant Exam Drill (#15), Grammar Decision Tree (#16),
     Connector Trap Drill (#17), Named/Rename/Delete Custom Word Lists + Word-Tap save (#33/#34),
     Sentence Unscramble Game (#35), Game Level Picker (#36), Game→SRS Sync (#37),
     Silent Bedtime Flash (#38), Personal Best Last-5 History (#39), Audio Loop Source Picker (#40),
     Weak-Words Audio Dictation (#41), Backup Preview + Merge/Replace Import (#48). */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.TGAT1V65Labs) return;

  var K = {
    lists: 'tgat1_wordlists_v1',
    srsCap: 'tgat1_srs_cap_v1',
    flashRev: 'tgat1_flash_rev_v1',
    bookmarks: 'tgat1_bookmarks_v1',
    daily3: 'tgat1_daily3_v1',
    zen: 'tgat1_zen_game_v1',
    freeze: 'tgat1_streak_freeze_v1',
    gameWords: 'tgat1_game_words_v1',
    gameLvl: 'tgat1_game_lvl_v1',
    gameHist: 'tgat1_game_hist_v1'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(msg) {
    try {
      if (typeof W.studioToast === 'function') return W.studioToast(msg);
      if (typeof W.VLT_toast === 'function') return W.VLT_toast(msg);
    } catch (_) {}
  }
  function lsGet(k, fb) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (_) { return fb; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  function getWords() {
    var sd = (typeof STUDIO_DATA !== 'undefined' && STUDIO_DATA) || (W.__TGAT1_DATA && W.__TGAT1_DATA.studio);
    return (sd && Array.isArray(sd.words)) ? sd.words : [];
  }
  function getState() { try { return (typeof VLT_STATE !== 'undefined' && VLT_STATE) ? VLT_STATE : null; } catch (_) { return null; } }
  function getBank() { try { return (typeof VLT_BANK !== 'undefined' && Array.isArray(VLT_BANK)) ? VLT_BANK : []; } catch (_) { return []; } }

  function getWordExample(item) {
    if (!item) return '';
    if (item.ex) return String(item.ex);
    if (item.example) return String(item.example);
    try {
      var senses = W.TGAT1_SENSES || (W.__TGAT1_DATA && W.__TGAT1_DATA.senses);
      var ent = senses && (senses[item.w] || senses[String(item.w || '').toLowerCase()]);
      if (Array.isArray(ent) && ent[0] && (ent[0].ex || ent[0].en)) return String(ent[0].ex || ent[0].en);
      if (ent && typeof ent === 'object' && (ent.ex || ent.example)) return String(ent.ex || ent.example);
    } catch (_) {}
    return '';
  }

  /* #37 Sync any vocab word outcome back into STUDIO_VSTATE SRS */
  function syncVocabToSRS(word, ok) {
    try {
      if (!word || !W.STUDIO_VSTATE || !W.STUDIO_VSTATE.items) return false;
      var old = W.STUDIO_VSTATE.items[word] || { reps: 0 };
      W.STUDIO_VSTATE.items[word] = {
        status: ok ? 'known' : 'again',
        reps: (Number(old.reps) || 0) + 1,
        interval: ok ? Math.min(30, Math.max(2, (Number(old.interval) || 1) * 2)) : 0,
        due: ok ? (Date.now() + 3 * 86400000) : Date.now(),
        last: Date.now()
      };
      if (typeof W.studioSaveVState === 'function') W.studioSaveVState();
      return true;
    } catch (_) { return false; }
  }

  /* #4 Real Daily SRS Review Cap enforcement */
  function installSRSCapHook() {
    if (typeof W.studioDueWords === 'function' && !W.studioDueWords.__v65Capped) {
      var orig = W.studioDueWords;
      var wrapped = function () {
        var list = orig.apply(this, arguments);
        if (!Array.isArray(list)) return list;
        var cap = Number(lsGet(K.srsCap, 25));
        if (cap > 0 && list.length > cap) return list.slice(0, cap);
        return list;
      };
      wrapped.__v65Capped = true;
      wrapped.__v65Orig = orig;
      W.studioDueWords = wrapped;
    }
  }

  function openModal(title, html) {
    closeModal();
    var ov = D.createElement('div');
    ov.id = 'v65LabModal';
    ov.className = 'v65-modal-ov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML =
      '<div class="v65-modal-card">' +
        '<div class="v65-modal-hd"><strong>' + esc(title) + '</strong>' +
          '<button type="button" class="v65-xbtn" data-v65l-close="1" aria-label="ปิด">✕</button>' +
        '</div>' +
        '<div class="v65-modal-bd">' + html + '</div>' +
      '</div>';
    D.body.appendChild(ov);
    return ov;
  }
  function closeModal() {
    var old = D.getElementById('v65LabModal');
    if (old) old.remove();
    stopAudioLoop();
  }

  /* =====================================================================
     Polysemy Trap Dictionary + Collocations & Word Families
     ===================================================================== */
  var POLYSEMY = {
    address: ['ที่อยู่ (n.)', 'จัดการ/แก้ไขปัญหา (v. — ออก TGAT1 บ่อยมาก!)', 'กล่าวสุนทรพจน์ (v.)'],
    charge: ['คิดค่าบริการ (v.)', 'ข้อกล่าวหา (n.)', 'รับผิดชอบ (in charge of)', 'ชาร์จแบต (v.)'],
    run: ['วิ่ง (v.)', 'บริหาร/ดำเนินกิจการ (v. — run a business)', 'หมดลง (run out of)'],
    bear: ['หมี (n.)', 'ทน/แบกรับ (v. — can\'t bear)', 'ให้กำเนิด/ออกผล (v.)'],
    conduct: ['ดำเนินการ/จัดทำวิจัย (v. — conduct a survey)', 'ความประพฤติ (n.)'],
    issue: ['ประเด็น/ปัญหา (n.)', 'ออกเอกสาร/ประกาศ (v. — issue a ticket)', 'ฉบับ (นิตยสาร)'],
    state: ['รัฐ/ประเทศ (n.)', 'สภาพ/สถานะ (n.)', 'ระบุ/กล่าวอย่างเป็นทางการ (v.)'],
    account: ['บัญชี (n.)', 'คำอธิบาย/รายงาน (n.)', 'คิดเป็นสัดส่วน (account for)'],
    appreciate: ['ซาบซึ้ง/ขอบคุณ (v.)', 'เห็นคุณค่า (v.)', 'มูลค่าเพิ่มขึ้น (v. เศรษฐศาสตร์)'],
    reserve: ['จองล่วงหน้า (v.)', 'สำรองไว้ (n./v.)', 'เขตอนุรักษ์ (nature reserve)'],
    subject: ['วิชา (n.)', 'หัวข้อ/ผู้ถูกทดลอง (n.)', 'ขึ้นอยู่กับ/อาจได้รับผล (subject to)'],
    critical: ['สำคัญยิ่งยวด (adj.)', 'วิพากษ์วิจารณ์ (adj.)', 'วิกฤต (critical condition)'],
    novel: ['นวนิยาย (n.)', 'แปลกใหม่ไม่เคยมีมาก่อน (adj. — ออกบ่อยใน Reading!)'],
    current: ['ปัจจุบัน (adj.)', 'กระแสน้ำ/กระแสไฟฟ้า (n.)'],
    project: ['โครงการ (n.)', 'คาดการณ์/ฉายภาพ (v. — projected to rise)'],
    figure: ['ตัวเลข/สถิติ (n.)', 'บุคคลสำคัญ (n.)', 'คิดออก/เข้าใจ (figure out)']
  };

  var COLLOCATIONS = {
    decision: { fam: 'decide (v) · decision (n) · decisive (adj)', col: ['make a decision', 'reach a decision'] },
    effort: { fam: 'effort (n) · effortless (adj)', col: ['make an effort', 'put effort into'] },
    research: { fam: 'research (n/v) · researcher (n)', col: ['conduct research', 'carry out research'] },
    responsibility: { fam: 'respond (v) · responsible (adj) · responsibility (n)', col: ['take responsibility', 'bear responsibility'] },
    advantage: { fam: 'advantage (n) · advantageous (adj)', col: ['take advantage of', 'gain an advantage'] },
    attention: { fam: 'attend (v) · attentive (adj) · attention (n)', col: ['pay attention to', 'draw attention'] },
    impact: { fam: 'impact (n/v) · impactful (adj)', col: ['have an impact on', 'significant impact'] },
    increase: { fam: 'increase (v/n) · increasingly (adv)', col: ['sharp increase', 'increase dramatically'] },
    measure: { fam: 'measure (v/n) · measurement (n)', col: ['take measures', 'preventive measures'] },
    solution: { fam: 'solve (v) · solution (n)', col: ['find a solution', 'effective solution'] },
    environment: { fam: 'environment (n) · environmental (adj)', col: ['protect the environment', 'environmental impact'] },
    improve: { fam: 'improve (v) · improvement (n)', col: ['significantly improve', 'room for improvement'] }
  };

  /* =====================================================================
     #12, #22, #33, #34 Smart Ranked Vocab Browser (Real Cat/Level/IPA/Ex) + Custom Lists
     ===================================================================== */
  var vocabState = { q: '', pos: 'all', cat: 'all', level: 'all', freq: false, list: '', limit: 60 };
  var searchTimer = 0;

  function getWordLists() {
    var cur = lsGet(K.lists, null);
    if (cur && typeof cur === 'object') return cur;
    var init = { 'ศัพท์เตรียมสอบ': [], 'คำที่ชอบลืม': [] };
    lsSet(K.lists, init);
    return init;
  }
  function createWordList(rawName) {
    var lists = getWordLists();
    var name = String(rawName || '').trim().slice(0, 32) || ('ชุดคำ #' + (Object.keys(lists).length + 1));
    if (!lists[name]) lists[name] = [];
    lsSet(K.lists, lists);
    toast('สร้างชุดคำ "' + name + '" แล้ว ✓');
    return name;
  }
  function renameWordList(oldName, newName) {
    var lists = getWordLists();
    var clean = String(newName || '').trim().slice(0, 32);
    if (!oldName || !clean || !lists[oldName] || clean === oldName) return false;
    lists[clean] = lists[oldName];
    delete lists[oldName];
    lsSet(K.lists, lists);
    if (vocabState.list === oldName) vocabState.list = clean;
    toast('เปลี่ยนชื่อชุดคำเป็น "' + clean + '" แล้ว ✓');
    return true;
  }
  function deleteWordList(name) {
    var lists = getWordLists();
    if (!lists[name] || Object.keys(lists).length <= 1) {
      toast('ต้องมีชุดคำอย่างน้อย 1 ชุด');
      return false;
    }
    delete lists[name];
    lsSet(K.lists, lists);
    if (vocabState.list === name) vocabState.list = '';
    toast('ลบชุดคำ "' + name + '" แล้ว');
    return true;
  }
  function addWordToList(listName, word) {
    var lists = getWordLists();
    var target = listName || Object.keys(lists)[0] || 'ศัพท์เตรียมสอบ';
    lists[target] = Array.isArray(lists[target]) ? lists[target] : [];
    if (lists[target].indexOf(word) < 0) lists[target].push(word);
    lsSet(K.lists, lists);
    toast('เพิ่ม "' + word + '" เข้าชุด ' + target + ' แล้ว ✓');
  }

  function getDistinctCats() {
    var words = getWords();
    var counts = {};
    for (var i = 0; i < words.length; i++) {
      var c = words[i] && words[i].cat;
      if (c) counts[c] = (counts[c] || 0) + 1;
    }
    return Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 10);
  }

  function searchVocabRanked(q, opts) {
    var words = getWords();
    var o = opts || {};
    var query = String(q || '').trim().toLowerCase();
    var lists = o.list ? (getWordLists()[o.list] || []) : null;
    var scored = [];
    for (var i = 0; i < words.length; i++) {
      var item = words[i];
      if (!item || !item.w) continue;
      if (lists && lists.indexOf(item.w) < 0) continue;
      if (o.pos && o.pos !== 'all') {
        var p = String(item.pos || '').toLowerCase();
        if (o.pos === 'n' && !/\bn\b|noun/.test(p)) continue;
        if (o.pos === 'v' && !/\bv\b|verb/.test(p)) continue;
        if (o.pos === 'adj' && !/adj/.test(p)) continue;
        if (o.pos === 'adv' && !/adv/.test(p)) continue;
      }
      if (o.level && o.level !== 'all') {
        if (String(item.level || '').toUpperCase() !== String(o.level).toUpperCase()) continue;
      }
      if (o.cat && o.cat !== 'all') {
        if (String(item.cat || '') !== o.cat) continue;
      }
      if (o.freq && i > 850 && String(item.level || '').toUpperCase() !== 'B') continue;

      var rank = 10;
      if (query) {
        var wl = String(item.w).toLowerCase();
        var th = String(item.th || '').toLowerCase();
        if (wl === query || th === query) rank = 100;
        else if (wl.indexOf(query) === 0 || th.indexOf(query) === 0) rank = 80;
        else if (wl.indexOf(query) >= 0) rank = 60;
        else if (th.indexOf(query) >= 0) rank = 50;
        else continue;
      }
      scored.push({ item: item, rank: rank });
    }
    if (query) scored.sort(function (a, b) { return b.rank - a.rank; });
    return scored.map(function (x) { return x.item; });
  }

  function openSmartVocabExplorer() {
    var lists = Object.keys(getWordLists());
    var cats = getDistinctCats();
    openModal('🔎 คลังศัพท์อัจฉริยะ (หมวดจริง · ระดับ A/B/C · IPA · ตัวอย่างประโยค · ชุดคำส่วนตัว)',
      '<div class="v65-vexp">' +
        '<input type="search" id="v65VocabQ" class="v65-in" placeholder="พิมพ์คำอังกฤษ หรือ ภาษาไทย (เช่น สิ่งแวดล้อม, address)..." value="' + esc(vocabState.q) + '"/>' +
        '<div class="v65-flt-row">' +
          [['all', 'ทุกชนิดคำ'], ['n', 'n.'], ['v', 'v.'], ['adj', 'adj.'], ['adv', 'adv.']].map(function (x) {
            return '<button type="button" class="v65-ch-flt' + (vocabState.pos === x[0] ? ' is-on' : '') + '" data-v65l-pos="' + x[0] + '">' + x[1] + '</button>';
          }).join('') +
          [['all', 'ทุกระดับ'], ['A', 'ระดับ A (ง่าย)'], ['B', 'ระดับ B (กลาง)'], ['C', 'ระดับ C (โหด)']].map(function (x) {
            return '<button type="button" class="v65-ch-flt' + (vocabState.level === x[0] ? ' is-on' : '') + '" data-v65l-lvl="' + x[0] + '">' + x[1] + '</button>';
          }).join('') +
          '<button type="button" class="v65-ch-flt' + (vocabState.freq ? ' is-on' : '') + '" data-v65l-freq="1">⭐ ออกสอบบ่อย</button>' +
        '</div>' +
        (cats.length ? '<div class="v65-flt-row">' +
          '<button type="button" class="v65-ch-flt' + (vocabState.cat === 'all' ? ' is-on' : '') + '" data-v65l-cat="all">ทุกหมวด</button>' +
          cats.map(function (c) {
            return '<button type="button" class="v65-ch-flt' + (vocabState.cat === c ? ' is-on' : '') + '" data-v65l-cat="' + esc(c) + '">' + esc(c) + '</button>';
          }).join('') +
        '</div>' : '') +
        '<div class="v65-flt-row">' +
          '<button type="button" class="v65-ch-flt' + (!vocabState.list ? ' is-on' : '') + '" data-v65l-list="">ทุกคลัง</button>' +
          lists.map(function (ln) {
            var n = (getWordLists()[ln] || []).length;
            return '<button type="button" class="v65-ch-flt' + (vocabState.list === ln ? ' is-on' : '') + '" data-v65l-list="' + esc(ln) + '">📁 ' + esc(ln) + ' (' + n + ')</button>';
          }).join('') +
        '</div>' +
        '<div class="v65-row">' +
          '<input type="text" id="v65NewListName" class="v65-in" placeholder="ตั้งชื่อชุดคำใหม่ หรือชื่อใหม่สำหรับเปลี่ยนชื่อ..." maxlength="32"/>' +
          '<button type="button" class="v65-mini-btn is-pri" data-v65l-newlist="1">+ สร้างชุดคำ</button>' +
          (vocabState.list ? '<button type="button" class="v65-mini-btn" data-v65l-renlist="' + esc(vocabState.list) + '">✏️ เปลี่ยนชื่อ</button>' +
            '<button type="button" class="v65-mini-btn" data-v65l-dellist="' + esc(vocabState.list) + '">🗑️ ลบชุดนี้</button>' : '') +
        '</div>' +
        '<div id="v65VocabList" class="v65-vlist"></div>' +
      '</div>');
    renderVocabResults();
  }

  function renderVocabResults() {
    var box = D.getElementById('v65VocabList');
    if (!box) return;
    var res = searchVocabRanked(vocabState.q, vocabState);
    var slice = res.slice(0, vocabState.limit);
    if (!slice.length) {
      box.innerHTML = '<p class="v65-muted">ไม่พบคำศัพท์ที่ตรงเงื่อนไข ลองล้างตัวกรองหรือค้นคำอื่น</p>';
      return;
    }
    var targetList = vocabState.list || Object.keys(getWordLists())[0] || 'ศัพท์เตรียมสอบ';
    box.innerHTML = '<div class="v65-muted">พบ ' + res.length + ' คำ (แสดง ' + slice.length + ' คำ)</div>' +
      slice.map(function (w) {
        var lw = String(w.w).toLowerCase();
        var poly = POLYSEMY[lw];
        var col = COLLOCATIONS[lw];
        var ex = getWordExample(w);
        return '<div class="v65-vrow">' +
          '<div class="v65-vrow-top"><b>' + esc(w.w) + '</b>' +
            (w.ipa ? ' <span class="v65-muted">/' + esc(String(w.ipa).replace(/^\/|\/$/g, '')) + '/</span>' : '') +
            ' <span class="v65-tag">' + esc(w.pos || '') + (w.level ? ' · ' + esc(w.level) : '') + '</span>' +
            '<span class="v65-vth">' + esc(w.th || '') + '</span>' +
            '<button type="button" class="v65-mini-btn" data-v65l-addw="' + esc(w.w) + '" data-v65l-listname="' + esc(targetList) + '">+ เก็บ</button>' +
          '</div>' +
          (ex ? '<div class="v65-muted">💬 ' + esc(ex) + '</div>' : '') +
          (poly ? '<div class="v65-poly-alert">⚠️ หลายความหมาย (ระวังโดนหลอก): ' + esc(poly.join(' · ')) + '</div>' : '') +
          (col ? '<div class="v65-col-note">🔗 คู่คำ: ' + esc(col.col.join(' / ')) + ' · ตระกูลคำ: ' + esc(col.fam) + '</div>' : '') +
        '</div>';
      }).join('') +
      (res.length > slice.length ? '<button type="button" class="st-btn" data-v65l-more="1">แสดงเพิ่มอีก 60 คำ (เหลือ ' + (res.length - slice.length) + ')</button>' : '');
  }

  /* =====================================================================
     #40 Hands-Free Audio Vocab Loop with Source Picker + #38 Silent Bedtime Flash
     + #41 Weak-Words Audio Dictation Drill
     ===================================================================== */
  var loopTimer = 0, loopActive = false, loopIdx = 0, loopPool = [], loopSource = 'first60';
  function stopAudioLoop() {
    loopActive = false;
    if (loopTimer) { clearTimeout(loopTimer); loopTimer = 0; }
    try { if (W.speechSynthesis) W.speechSynthesis.cancel(); } catch (_) {}
  }
  function buildLoopPool(src) {
    var all = getWords();
    if (src === 'due' && typeof W.studioDueWords === 'function') {
      var dKeys = W.studioDueWords() || [];
      var dMap = {}; dKeys.forEach(function (k) { dMap[k] = 1; });
      var dueW = all.filter(function (x) { return dMap[x.w]; });
      if (dueW.length) return dueW.slice(0, 60);
    }
    if (src && src.indexOf('list:') === 0) {
      var ln = src.slice(5);
      var arr = getWordLists()[ln] || [];
      var found = all.filter(function (x) { return arr.indexOf(x.w) >= 0; });
      if (found.length) return found;
    }
    if (src === 'lvlA' || src === 'lvlB' || src === 'lvlC') {
      var lv = src.slice(3);
      var lf = all.filter(function (x) { return String(x.level || '').toUpperCase() === lv; });
      if (lf.length) return shuffle(lf).slice(0, 60);
    }
    return all.length ? all.slice(0, 60) : [{ w: 'address', th: 'จัดการปัญหา / ที่อยู่' }, { w: 'sustain', th: 'รักษาให้ยั่งยืน' }];
  }
  function openAudioLoop(src) {
    if (src) loopSource = src;
    loopPool = buildLoopPool(loopSource);
    loopIdx = 0;
    var lists = Object.keys(getWordLists());
    openModal('🎧 โหมดฟังคำศัพท์ต่อเนื่อง (เลือกแหล่งคำได้)',
      '<div class="v65-loop-box">' +
        '<div class="v65-row">' +
          '<label class="v65-muted">แหล่งคำศัพท์:</label>' +
          '<select id="v65LoopSrc" class="v65-in">' +
            '<option value="first60"' + (loopSource === 'first60' ? ' selected' : '') + '>60 คำหลักเริ่มต้น</option>' +
            '<option value="due"' + (loopSource === 'due' ? ' selected' : '') + '>ศัพท์รอทวน (SRS Due)</option>' +
            '<option value="lvlA"' + (loopSource === 'lvlA' ? ' selected' : '') + '>สุ่ม 60 คำ ระดับ A (ง่าย)</option>' +
            '<option value="lvlB"' + (loopSource === 'lvlB' ? ' selected' : '') + '>สุ่ม 60 คำ ระดับ B (กลาง)</option>' +
            '<option value="lvlC"' + (loopSource === 'lvlC' ? ' selected' : '') + '>สุ่ม 60 คำ ระดับ C (โหด)</option>' +
            lists.map(function (ln) {
              var val = 'list:' + ln;
              return '<option value="' + esc(val) + '"' + (loopSource === val ? ' selected' : '') + '>📁 ชุดส่วนตัว: ' + esc(ln) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<p class="v65-muted">พร้อมเล่น ' + loopPool.length + ' คำ · ฟังคำอังกฤษ → เว้นจังหวะนึกตาม → ฟังคำแปลไทยอัตโนมัติ</p>' +
        '<div id="v65LoopNow" class="v65-loop-now">กดเริ่มเพื่อฟังคำแรก</div>' +
        '<div class="v65-row">' +
          '<button type="button" class="st-btn primary" data-v65l-loop="start">▶ เริ่มฟังต่อเนื่อง</button>' +
          '<button type="button" class="st-btn" data-v65l-loop="stop">⏹ หยุด</button>' +
        '</div>' +
      '</div>');
  }
  function stepAudioLoop() {
    if (!loopActive || !loopPool.length) return;
    var item = loopPool[loopIdx % loopPool.length];
    var box = D.getElementById('v65LoopNow');
    if (box) box.innerHTML = '<div class="v65-loop-en">' + esc(item.w) + '</div><div class="v65-muted">' + esc(item.th || '') + '</div>';
    if (!W.speechSynthesis) { loopTimer = setTimeout(function () { loopIdx++; stepAudioLoop(); }, 3000); return; }
    W.speechSynthesis.cancel();
    var u1 = new SpeechSynthesisUtterance(item.w);
    u1.lang = 'en-US';
    u1.onend = function () {
      if (!loopActive) return;
      loopTimer = setTimeout(function () {
        if (!loopActive) return;
        var u2 = new SpeechSynthesisUtterance(String(item.th || '').split(/[,;/]/)[0]);
        u2.lang = 'th-TH';
        u2.onend = function () {
          if (!loopActive) return;
          loopIdx++;
          loopTimer = setTimeout(stepAudioLoop, 1200);
        };
        W.speechSynthesis.speak(u2);
      }, 1100);
    };
    W.speechSynthesis.speak(u1);
  }

  /* #38 3-Minute Silent Bedtime Flash */
  var bedState = { list: [], idx: 0, rev: false };
  function openBedtimeFlash() {
    var all = getWords();
    var vItems = (W.STUDIO_VSTATE && W.STUDIO_VSTATE.items) || {};
    var recentKeys = Object.keys(vItems).sort(function (a, b) {
      return (vItems[b].last || 0) - (vItems[a].last || 0);
    }).slice(0, 10);
    var picked = all.filter(function (x) { return recentKeys.indexOf(x.w) >= 0; });
    if (picked.length < 10) {
      picked = picked.concat(shuffle(all.filter(function (x) { return recentKeys.indexOf(x.w) < 0; })).slice(0, 10 - picked.length));
    }
    if (!picked.length) picked = [{ w: 'address', pos: 'v', th: 'จัดการปัญหา' }, { w: 'maintain', pos: 'v', th: 'รักษาไว้' }];
    bedState = { list: picked.slice(0, 10), idx: 0, rev: false };
    renderBedtimeFlash();
  }
  function renderBedtimeFlash() {
    if (bedState.idx >= bedState.list.length) {
      openModal('🌙 จบทวนก่อนนอนครบ 10 คำแล้ว',
        '<div class="v65-pl-res"><div class="v65-pl-sc">ฝันดีนะ! 🌙</div>' +
        '<p class="v65-muted">สมองจะจัดเก็บคำที่ทบทวนเงียบๆ ก่อนนอนเข้าสู่ความจำระยะยาวได้ดีที่สุด</p>' +
        '<button type="button" class="st-btn primary" data-v65l-close="1">ปิดหน้าต่าง</button></div>');
      return;
    }
    var cur = bedState.list[bedState.idx];
    openModal('🌙 ทวนเงียบก่อนนอน (' + (bedState.idx + 1) + '/' + bedState.list.length + ' · ปิดเสียงเอฟเฟกต์)',
      '<div class="v65-pl-box">' +
        '<div class="v65-loop-en">' + esc(cur.w) + '</div>' +
        '<div class="v65-muted">' + esc(cur.pos || '') + (cur.ipa ? ' · /' + esc(String(cur.ipa).replace(/^\/|\/$/g, '')) + '/' : '') + '</div>' +
        (bedState.rev
          ? '<div class="v65-exp-box"><b>' + esc(cur.th || '') + '</b>' + (getWordExample(cur) ? '<div class="v65-muted">' + esc(getWordExample(cur)) + '</div>' : '') + '</div>' +
            '<div class="v65-row">' +
              '<button type="button" class="st-btn" data-v65l-bed-mark="0">ทวนอีกรอบวันพรุ่งนี้</button>' +
              '<button type="button" class="st-btn primary" data-v65l-bed-mark="1">จำได้แล้ว →</button>' +
            '</div>'
          : '<button type="button" class="st-btn primary" data-v65l-bed-rev="1">แตะดูคำแปล</button>') +
      '</div>');
  }

  /* #41 Weak-Words Audio Dictation Drill */
  var dictState = { list: [], idx: 0, score: 0, fb: '' };
  function speakWordEn(word) {
    try {
      if (!W.speechSynthesis) return toast('เบราว์เซอร์ไม่รองรับเสียงอ่าน');
      W.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(word);
      u.lang = 'en-US';
      u.rate = 0.9;
      W.speechSynthesis.speak(u);
    } catch (_) {}
  }
  function openWeakDictation() {
    var all = getWords();
    var lists = getWordLists();
    var customW = [];
    Object.keys(lists).forEach(function (k) { customW = customW.concat(lists[k] || []); });
    var vItems = (W.STUDIO_VSTATE && W.STUDIO_VSTATE.items) || {};
    var weakW = Object.keys(vItems).filter(function (k) { return vItems[k] && vItems[k].status === 'again'; });
    var poolKeys = customW.concat(weakW);
    var picked = all.filter(function (x) { return poolKeys.indexOf(x.w) >= 0; });
    if (picked.length < 8) picked = picked.concat(shuffle(all).slice(0, 8 - picked.length));
    if (!picked.length) picked = [{ w: 'environment', th: 'สิ่งแวดล้อม' }, { w: 'schedule', th: 'ตารางเวลา' }];
    dictState = { list: shuffle(picked).slice(0, 8), idx: 0, score: 0, fb: '' };
    renderWeakDictation();
  }
  function renderWeakDictation() {
    if (dictState.idx >= dictState.list.length) {
      recordGameRun('Dictation', dictState.score * 10);
      openModal('🎙️ จบฝึกฟังแล้วสะกดคำ (Weak-Words Dictation)',
        '<div class="v65-pl-res"><div class="v65-pl-sc">' + dictState.score + ' / ' + dictState.list.length + '</div>' +
        '<button type="button" class="st-btn primary" data-v65l-dict-open="1">ฝึกอีกรอบ</button></div>');
      return;
    }
    var cur = dictState.list[dictState.idx];
    openModal('🎙️ ฟังเสียงแล้วสะกดคำ (' + (dictState.idx + 1) + '/' + dictState.list.length + ')',
      '<div class="v65-pl-box">' +
        '<p class="v65-muted">คำใบ้ความหมาย: <b>' + esc(cur.th || '') + '</b> (' + cur.w.length + ' ตัวอักษร)</p>' +
        '<div class="v65-row">' +
          '<button type="button" class="st-btn" data-v65l-dict-say="1">🔊 ฟังเสียงคำนี้</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-dict-hint="1">💡 ใบ้ทีละตัว</button>' +
        '</div>' +
        '<div class="v65-row">' +
          '<input type="text" id="v65DictIn" class="v65-in" autocomplete="off" spellcheck="false" placeholder="พิมพ์คำภาษาอังกฤษที่ได้ยิน..." data-ans="' + esc(cur.w) + '"/>' +
          '<button type="button" class="st-btn primary" data-v65l-dict-check="1">ตรวจคำ</button>' +
        '</div>' +
        (dictState.fb ? '<div class="v65-exp-box">' + dictState.fb + '</div>' : '') +
      '</div>');
    speakWordEn(cur.w);
  }

  /* =====================================================================
     #10 Expanded 36-Item Error Spotting Drill
     ===================================================================== */
  var ERROR_ITEMS = [
    { parts: ['The number of', 'international students', 'have increased', 'since last year.'], err: 2, fix: 'has increased (ประธานคือ The number = เอกพจน์)' },
    { parts: ['Despite', 'it rained heavily,', 'the outdoor concert', 'went on as planned.'], err: 1, fix: 'the heavy rain (หลัง Despite ต้องเป็น Noun Phrase ไม่ใช่ประโยค)' },
    { parts: ['She looks forward', 'to meet', 'her new colleagues', 'next Monday.'], err: 1, fix: 'to meeting (look forward to ตามด้วย V-ing)' },
    { parts: ['Neither the manager', 'nor the employees', 'was informed', 'about the delay.'], err: 2, fix: 'were informed (Neither...nor ผันตามประธานตัวหลัง employees)' },
    { parts: ['The documentary', 'about deep-sea life', 'was so bored', 'that he fell asleep.'], err: 2, fix: 'was so boring (สารคดีน่าเบื่อ ใช้ -ing ไม่ใช่ -ed)' },
    { parts: ['If I knew', 'about the traffic jam,', 'I would have left', 'an hour earlier.'], err: 0, fix: 'If I had known (If-Clause แบบที่ 3 คู่กับ would have + V3)' },
    { parts: ['Each of the participants', 'were given', 'a certificate', 'after the workshop.'], err: 1, fix: 'was given (Each of + นามพหูพจน์ ใช้กริยาเอกพจน์เสมอ)' },
    { parts: ['The teacher suggested', 'us to review', 'the vocabulary list', 'before Friday.'], err: 1, fix: 'that we review / reviewing (suggest ไม่ตามด้วยกรรม + to V)' },
    { parts: ['Not only he won', 'the gold medal,', 'but he also broke', 'the national record.'], err: 0, fix: 'Not only did he win (ขึ้นต้นด้วย Not only ต้องกลับรูปกริยาช่วย Inversion)' },
    { parts: ['The company decided', 'to postpone', 'to launch', 'its new smartphone.'], err: 2, fix: 'launching (postpone ตามด้วย V-ing เสมอ)' },
    { parts: ['Everyone in the lab', 'have to wear', 'safety goggles', 'at all times.'], err: 1, fix: 'has to wear (Everyone เป็นประธานเอกพจน์)' },
    { parts: ['Because of', 'the flights were delayed,', 'many tourists missed', 'their connecting trains.'], err: 0, fix: 'Because (ตามด้วยประโยค S+V ต้องใช้ Because ไม่ใช่ Because of)' },
    { parts: ['This is the restaurant', 'which we celebrated', 'my sister\'s graduation', 'last month.'], err: 1, fix: 'where we celebrated / in which (สถานที่ที่เกิดเหตุการณ์ ใช้ where)' },
    { parts: ['He is used', 'to wake up', 'at five o\'clock', 'every weekday morning.'], err: 1, fix: 'to waking up (be used to = เคยชิน ตามด้วย V-ing)' },
    { parts: ['Although the test', 'was extremely difficult,', 'but most students', 'managed to pass.'], err: 2, fix: 'most students (ห้ามใช้ Although คู่กับ but ในประโยคเดียวกัน)' },
    { parts: ['A large amount of', 'plastic bottles', 'are recycled', 'in this facility.'], err: 0, fix: 'A large number of (bottles นับได้พหูพจน์ ใช้ number ไม่ใช่ amount)' },
    { parts: ['The report', 'writing by', 'the research team', 'was published yesterday.'], err: 1, fix: 'written by (รายงานถูกเขียน → Reduced Passive ใช้ V3)' },
    { parts: ['She speaks English', 'much more fluent', 'than anyone else', 'in her department.'], err: 1, fix: 'much more fluently (ขยายกริยา speaks ต้องใช้ Adverb)' },
    { parts: ['I would rather', 'staying at home', 'than go out', 'in this storm.'], err: 1, fix: 'stay at home (would rather + V.inf)' },
    { parts: ['Hardly had', 'the lecture started', 'than the power', 'went out suddenly.'], err: 2, fix: 'when the power (Hardly...when ไม่ใช่ than)' },
    { parts: ['The manager made', 'all interns', 'to attend', 'the orientation session.'], err: 2, fix: 'attend (make + กรรม + V.inf ไม่มี to)' },
    { parts: ['Neither of the', 'two proposals', 'seem practical', 'for our current budget.'], err: 2, fix: 'seems practical (Neither of ใช้กริยาเอกพจน์ในการสอบทางการ)' },
    { parts: ['By the time', 'the ambulance arrived,', 'the injured cyclist', 'already left the scene.'], err: 3, fix: 'had already left (เหตุเกิดก่อนในอดีตใช้ Past Perfect)' },
    { parts: ['We should avoid', 'to use', 'single-use plastics', 'whenever possible.'], err: 1, fix: 'using (avoid ตามด้วย V-ing เสมอ)' },
    { parts: ['It is essential', 'that every applicant', 'submits their form', 'before noon.'], err: 2, fix: 'submit (Subjunctive หลัง It is essential that ใช้ V.inf ไม่เติม s)' },
    { parts: ['The news about', 'the sudden closure', 'were shocking', 'to all employees.'], err: 2, fix: 'was shocking (news เป็นคำนามนับไม่ได้ ใช้กริยาเอกพจน์)' },
    { parts: ['She has been working', 'in this hospital', 'since five years', 'without taking leave.'], err: 2, fix: 'for five years (ระยะเวลา 5 ปี ใช้ for ไม่ใช่ since)' },
    { parts: ['The movie was', 'such interesting', 'that we watched it', 'twice in one weekend.'], err: 1, fix: 'so interesting (ไม่มีคำนามตามหลัง ใช้ so + adj)' },
    { parts: ['Walking down', 'the crowded street,', 'her wallet', 'was stolen suddenly.'], err: 2, fix: 'she had her wallet stolen (Dangling Modifier ประธานต้องเป็นคนเดิน)' },
    { parts: ['Most of the', 'equipments in', 'the chemistry lab', 'were replaced recently.'], err: 1, fix: 'equipment in (equipment นับไม่ได้ ห้ามเติม s)' },
    { parts: ['He denied', 'to steal', 'the confidential files', 'from the server.'], err: 1, fix: 'stealing (deny ตามด้วย V-ing เสมอ)' },
    { parts: ['The more you', 'practice reading,', 'more faster you', 'will understand passages.'], err: 2, fix: 'the faster you (โครงสร้าง The more..., the + ขั้นกว่า ห้ามซ้อน more + -er)' },
    { parts: ['My colleague,', 'that lives nearby,', 'offered to drive me', 'to the airport.'], err: 1, fix: 'who lives nearby (Non-defining Relative Clause หลังคอมม่า ห้ามใช้ that)' },
    { parts: ['During I was', 'preparing dinner,', 'my friend called', 'with great news.'], err: 0, fix: 'While I was (During ตามด้วยคำนาม ส่วน While ตามด้วยประโยค)' },
    { parts: ['Not only the price', 'but also the quality', 'are important', 'to modern consumers.'], err: 2, fix: 'is important (Not only...but also ผันตามประธานตัวหลัง quality)' },
    { parts: ['She stopped', 'to smoke', 'three years ago', 'for her health.'], err: 1, fix: 'smoking (stop + V-ing = เลิกทำ, ส่วน stop to V = หยุดเพื่อไปทำ)' }
  ];
  var errState = { list: [], idx: 0, score: 0, picked: -1 };
  function openErrorSpotting() {
    errState = { list: shuffle(ERROR_ITEMS).slice(0, 12), idx: 0, score: 0, picked: -1 };
    renderErrorSpotting();
  }
  function renderErrorSpotting() {
    if (errState.idx >= errState.list.length) {
      recordGameRun('ErrorSpotting', errState.score * 10);
      openModal('🔎 จบแบบฝึกจับผิดแกรมมาร์ (คลัง ' + ERROR_ITEMS.length + ' ข้อ)',
        '<div class="v65-pl-res"><div class="v65-pl-sc">' + errState.score + ' / ' + errState.list.length + '</div>' +
        '<p class="v65-muted">สุ่มรอบใหม่จะได้ข้อไม่ซ้ำจากคลัง ' + ERROR_ITEMS.length + ' ประโยคออกสอบบ่อย TGAT1</p>' +
        '<button type="button" class="st-btn primary" data-v65l-err-restart="1">สุ่ม 12 ข้อชุดใหม่</button></div>');
      return;
    }
    var it = errState.list[errState.idx];
    var done = errState.picked >= 0;
    openModal('🔎 Error Spotting (' + (errState.idx + 1) + '/' + errState.list.length + ' · คลัง ' + ERROR_ITEMS.length + ' ข้อ)',
      '<p class="v65-muted">แตะส่วนที่ผิดหลักไวยากรณ์ (A–D):</p>' +
      '<div class="v65-err-sent">' +
        it.parts.map(function (p, i) {
          var cls = 'v65-err-seg';
          if (done && i === it.err) cls += ' is-ok';
          else if (done && i === errState.picked && i !== it.err) cls += ' is-bad';
          return '<button type="button" class="' + cls + '" data-v65l-err-pick="' + i + '" ' + (done ? 'disabled' : '') + '>' +
            '<b>(' + String.fromCharCode(65 + i) + ')</b> ' + esc(p) + '</button>';
        }).join(' ') +
      '</div>' +
      (done ? '<div class="v65-exp-box"><b>คำอธิบาย:</b> ' + esc(it.fix) + '</div>' +
        '<button type="button" class="st-btn primary" data-v65l-err-next="1">ข้อถัดไป →</button>' : ''));
  }

  /* =====================================================================
     #13 Phrasal Verbs Lab (Grouped by Root Verb + Drill)
     ===================================================================== */
  var PHRASAL_GROUPS = {
    take: [
      ['take off', 'ถอดออก / เครื่องบินขึ้น / ประสบความสำเร็จเร็ว'],
      ['take over', 'เข้ามารับช่วงต่อ / ยึดกิจการ'],
      ['take up', 'เริ่มงานอดิเรกใหม่ / ใช้พื้นที่หรือเวลา'],
      ['take after', 'หน้าตาหรือนิสัยเหมือนพ่อแม่']
    ],
    get: [
      ['get over', 'หายป่วย / ทำใจผ่านเรื่องร้ายไปได้'],
      ['get along with', 'เข้ากันได้ดีกับ'],
      ['get rid of', 'กำจัดทิ้ง'],
      ['get through', 'ผ่านพ้น / ติดต่อทางโทรศัพท์ได้']
    ],
    put: [
      ['put off', 'เลื่อนออกไป (postpone)'],
      ['put up with', 'อดทนกับ (tolerate)'],
      ['put out', 'ดับไฟ'],
      ['put aside', 'เก็บออม / วางพักไว้ก่อน']
    ],
    give: [
      ['give up', 'ยอมแพ้ / เลิกทำ'],
      ['give in', 'ยอมจำนน / ยอมตาม'],
      ['give away', 'แจกฟรี / เผลอเปิดเผยความลับ'],
      ['give out', 'แจกจ่าย / หมดลง']
    ],
    look: [
      ['look into', 'ตรวจสอบ / สืบสวน (investigate)'],
      ['look up to', 'เคารพนับถือ'],
      ['look down on', 'ดูถูก'],
      ['look forward to', 'ตั้งตารอ (+ V-ing)']
    ],
    turn: [
      ['turn down', 'ปฏิเสธ (ข้อเสนอ) / หรี่เสียง'],
      ['turn out', 'ปรากฏว่า / กลายเป็นว่า'],
      ['turn up', 'โผล่มา / ปรากฏตัว'],
      ['turn into', 'เปลี่ยนกลายเป็น']
    ],
    break: [
      ['break down', 'เครื่องเสีย / ร้องไห้สติแตก'],
      ['break out', 'ปะทุขึ้น (โรคระบาด/ไฟไหม้/สงคราม)'],
      ['break into', 'บุกรุกเข้าไป'],
      ['break up', 'เลิกรา / แยกย้าย']
    ],
    bring: [
      ['bring up', 'เลี้ยงดู / หยิบยกหัวข้อขึ้นมาพูด'],
      ['bring about', 'ก่อให้เกิด (cause)'],
      ['bring back', 'นำกลับมา / ทำให้นึกถึง'],
      ['bring down', 'ลดลง (ราคา/ต้นทุน)']
    ]
  };
  function openPhrasalLab(rootVerb) {
    var roots = Object.keys(PHRASAL_GROUPS);
    var cur = PHRASAL_GROUPS[rootVerb] ? rootVerb : roots[0];
    openModal('🔗 คลังกริยาวลีแยกตามคำกริยาแม่ (Phrasal Verbs Lab)',
      '<div class="v65-flt-row">' +
        roots.map(function (r) {
          return '<button type="button" class="v65-ch-flt' + (r === cur ? ' is-on' : '') + '" data-v65l-pv-root="' + r + '">' + r.toUpperCase() + '</button>';
        }).join('') +
      '</div>' +
      '<div class="v65-vlist">' +
        PHRASAL_GROUPS[cur].map(function (p) {
          return '<div class="v65-vrow"><div class="v65-vrow-top"><b>' + esc(p[0]) + '</b><span class="v65-vth">' + esc(p[1]) + '</span></div></div>';
        }).join('') +
      '</div>' +
      '<div class="v65-row">' +
        '<button type="button" class="st-btn primary" data-v65l-pv-drill="1">⚡ ฝึกทาย Phrasal Verbs 10 ข้อ</button>' +
      '</div>');
  }
  function startPhrasalDrill() {
    var flat = [];
    Object.keys(PHRASAL_GROUPS).forEach(function (r) {
      PHRASAL_GROUPS[r].forEach(function (p) { flat.push(p); });
    });
    var picked = shuffle(flat).slice(0, 10);
    var qs = picked.map(function (p) {
      var wrongs = shuffle(flat.filter(function (x) { return x[0] !== p[0]; })).slice(0, 3).map(function (x) { return x[1]; });
      var opts = shuffle([p[1]].concat(wrongs));
      return { q: 'กริยาวลี "' + p[0] + '" หมายความว่าอะไร?', opts: opts, a: opts.indexOf(p[1]), word: p[0] };
    });
    startQuickDrill('🔗 Phrasal Verbs Drill (10 ข้อ)', qs);
  }

  /* =====================================================================
     #14 Word Formation & Suffix Drill + #15 Exam-Level Syn/Ant Drill
     + #16 Interactive Grammar Decision Tree + #17 Connector Trap Drill
     ===================================================================== */
  var WORD_FORM_QS = [
    { q: 'The committee reached a final ____ after three hours. (decide)', opts: ['decide', 'decision', 'decisive', 'decisively'], a: 1 },
    { q: 'Solar panels are an ____ friendly way to generate power. (environment)', opts: ['environment', 'environmental', 'environmentally', 'environments'], a: 2 },
    { q: 'Good time management will ____ improve your exam score. (significant)', opts: ['significant', 'significance', 'significantly', 'signify'], a: 2 },
    { q: 'The new policy aims to ____ carbon emissions by 30%. (reduction)', opts: ['reduce', 'reduction', 'reducible', 'reduced'], a: 0 },
    { q: 'Her presentation was clear, concise, and highly ____. (persuade)', opts: ['persuade', 'persuasion', 'persuasive', 'persuasively'], a: 2 },
    { q: 'We appreciate your active ____ in the community project. (participate)', opts: ['participate', 'participant', 'participation', 'participating'], a: 2 },
    { q: 'The software update brought a noticeable ____ in speed. (improve)', opts: ['improve', 'improvement', 'improved', 'improving'], a: 1 },
    { q: 'Students must take full ____ for their own learning. (responsible)', opts: ['respond', 'responsible', 'responsibly', 'responsibility'], a: 3 },
    { q: 'The museum displays several ____ rare artifacts. (extreme)', opts: ['extreme', 'extremely', 'extremity', 'extremes'], a: 1 },
    { q: 'The survey provides ____ evidence supporting early intervention. (rely)', opts: ['rely', 'reliance', 'reliable', 'reliably'], a: 2 },
    { q: 'Clean drinking water is a basic human ____. (necessary)', opts: ['necessary', 'necessarily', 'necessity', 'necessitate'], a: 2 },
    { q: 'The team worked ____ to meet the tight deadline. (efficient)', opts: ['efficient', 'efficiency', 'efficiently', 'effect'], a: 2 }
  ];

  var CONNECTOR_TRAP_QS = [
    { q: '____ the severe drought, farmers still harvested enough rice. (ตามด้วยคำนาม)', opts: ['Although', 'Despite', 'Even though', 'Whereas'], a: 1 },
    { q: 'The event was canceled ____ the heavy storm. (ตามด้วยคำนาม)', opts: ['because', 'since', 'because of', 'as'], a: 2 },
    { q: 'Please stay quiet ____ the exam is in progress. (ตามด้วยประโยค S+V)', opts: ['during', 'while', 'despite', 'due to'], a: 1 },
    { q: 'He stayed calm ____ the entire emergency. (ตามด้วยคำนาม)', opts: ['while', 'during', 'although', 'unless'], a: 1 },
    { q: 'It was ____ a compelling book that I finished it in one night.', opts: ['so', 'such', 'very', 'too'], a: 1 },
    { q: 'The lecture was ____ informative that everyone took detailed notes.', opts: ['such', 'so', 'too', 'enough'], a: 1 },
    { q: 'You won\'t improve ____ you practice consistently every week.', opts: ['if', 'unless', 'because', 'despite'], a: 1 },
    { q: 'Save your work frequently; ____, you might lose it in a power cut.', opts: ['therefore', 'moreover', 'otherwise', 'however'], a: 2 },
    { q: 'She packed a jacket ____ it gets chilly in the mountains.', opts: ['in case', 'so that', 'despite', 'due to'], a: 0 },
    { q: 'The café is cozy. ____, its coffee is reasonably priced.', opts: ['However', 'Nevertheless', 'Furthermore', 'Otherwise'], a: 2 },
    { q: '____ he had little experience, he handled the client professionally.', opts: ['Despite', 'In spite of', 'Although', 'Because of'], a: 2 },
    { q: 'Sales grew rapidly ____ the successful online campaign.', opts: ['because', 'due to', 'although', 'while'], a: 1 }
  ];

  function openWordFormDrill() {
    startQuickDrill('🧬 Word Formation & Suffixes (12 ข้อ)', shuffle(WORD_FORM_QS));
  }
  function openConnectorTrapDrill() {
    startQuickDrill('🧭 Connector Trap Drill (จับกับดักคำเชื่อม 12 ข้อ)', shuffle(CONNECTOR_TRAP_QS));
  }

  /* #15 Exam-Level Synonym & Antonym Drill */
  var SYN_ANT_FALLBACK = [
    { w: 'mitigate', th: 'บรรเทา/ลดความรุนแรง', syn: 'alleviate', ant: 'aggravate' },
    { w: 'abundant', th: 'อุดมสมบูรณ์/มากมาย', syn: 'plentiful', ant: 'scarce' },
    { w: 'mandatory', th: 'จำเป็นต้องทำ/บังคับ', syn: 'compulsory', ant: 'optional' },
    { w: 'feasible', th: 'เป็นไปได้ในทางปฏิบัติ', syn: 'viable', ant: 'impractical' },
    { w: 'reluctant', th: 'ลังเล/ไม่เต็มใจ', syn: 'hesitant', ant: 'eager' },
    { w: 'substantial', th: 'มาก/มีนัยสำคัญ', syn: 'considerable', ant: 'negligible' },
    { w: 'obsolete', th: 'ล้าสมัย/เลิกใช้แล้ว', syn: 'outdated', ant: 'modern' },
    { w: 'fluctuate', th: 'ผันผวน/ขึ้นลง', syn: 'vary', ant: 'stabilize' },
    { w: 'vulnerable', th: 'เปราะบาง/เสี่ยงต่ออันตราย', syn: 'susceptible', ant: 'resilient' },
    { w: 'enhance', th: 'ยกระดับ/เพิ่มประสิทธิภาพ', syn: 'improve', ant: 'diminish' }
  ];
  function openSynAntDrill() {
    var pack = W.TGAT1_EXAM_PACK_V56 && Array.isArray(W.TGAT1_EXAM_PACK_V56.vocabBoost) ? W.TGAT1_EXAM_PACK_V56.vocabBoost : [];
    var items = pack.filter(function (x) { return x && x.w && x.syn && x.syn.length && x.ant && x.ant.length; }).map(function (x) {
      return { w: x.w, th: x.th || '', syn: x.syn[0], ant: x.ant[0] };
    });
    if (items.length < 8) items = items.concat(SYN_ANT_FALLBACK);
    var picked = shuffle(items).slice(0, 10);
    var allChoices = items.map(function (x) { return x.syn; }).concat(items.map(function (x) { return x.ant; }));
    var qs = picked.map(function (it, idx) {
      var askAnt = idx % 2 === 1;
      var ans = askAnt ? it.ant : it.syn;
      var wrongs = shuffle(allChoices.filter(function (c) { return c && c !== ans && c !== it.w; })).slice(0, 3);
      var opts = shuffle([ans].concat(wrongs));
      return {
        q: (askAnt ? 'ข้อใดมีความหมายตรงข้าม (OPPOSITE) กับ "' : 'ข้อใดมีความหมายใกล้เคียง (CLOSEST) กับ "') + it.w + '" (' + it.th + ')?',
        opts: opts,
        a: opts.indexOf(ans),
        word: it.w
      };
    });
    startQuickDrill('⚖️ Synonym & Antonym ระดับข้อสอบ (10 ข้อ)', qs);
  }

  /* #16 Interactive Grammar Decision Tree */
  var DT_NODES = {
    start: {
      q: 'ช่องว่างในข้อสอบ Text Completion อยู่ตำแหน่งไหนของประโยค?',
      opts: [
        { label: 'หน้าคำนาม หรือหลัง a / an / the', to: 'nounPos' },
        { label: 'เชื่อม 2 ส่วนเข้าด้วยกัน (มีคอมม่าหรือ 2 ประโยค)', to: 'connPos' },
        { label: 'ตำแหน่งคำกริยา (หลังประธาน)', to: 'verbPos' },
        { label: 'หลังบุพบท (in / on / for / to / of)', to: 'prepPos' }
      ]
    },
    nounPos: {
      q: 'หน้าช่องว่างมี a/an/the หรือ Adjective อยู่ใช่ไหม?',
      opts: [
        { label: 'มี Noun ตามหลังช่องว่าง → เลือก Adjective', to: 'resAdj' },
        { label: 'ไม่มี Noun ตามหลัง (จบด้วยกริยา/บุพบท) → เลือก Noun', to: 'resNoun' }
      ]
    },
    connPos: {
      q: 'หลังช่องว่างเป็น "ประโยคครบ (S+V)" หรือ "แค่วลีคำนาม (Noun Phrase)"?',
      opts: [
        { label: 'เป็นประโยค (S+V) → although / because / while / whereas', to: 'resClause' },
        { label: 'เป็นคำนาม/V-ing → despite / because of / due to / during', to: 'resPhrase' }
      ]
    },
    verbPos: {
      q: 'เช็ก 3 ด่าน: ประธานเอก/พหูพจน์ → เวลา (Tense) → ทำเองหรือถูกทำ (Voice)',
      opts: [
        { label: 'ประธานเป็นผู้ถูกกระทำ (เช่น The report...) → Passive (be + V3)', to: 'resPassive' },
        { label: 'ประธานทำเอง → ดูคำบอกเวลา (since/for, yesterday, every day)', to: 'resActive' }
      ]
    },
    prepPos: {
      q: 'หลังบุพบท (เช่น look forward to, interested in, avoid, despite) ต้องตามด้วยอะไร?',
      opts: [
        { label: 'ตามด้วยคำนาม หรือ V-ing เสมอ!', to: 'resPrep' }
      ]
    },
    resAdj: { leaf: '✅ ตอบ Adjective! (ลงท้าย -ful, -ive, -al, -ous, -able) เช่น a significant impact' },
    resNoun: { leaf: '✅ ตอบ Noun! (ลงท้าย -tion, -ment, -ity, -ness, -ance) เช่น make a decision' },
    resClause: { leaf: '✅ ใช้คำเชื่อมประโยค: Although / Even though / Because / While / Whereas (+ S + V)' },
    resPhrase: { leaf: '✅ ใช้บุพบทเชื่อมวลี: Despite / In spite of / Because of / Due to / During (+ Noun / V-ing)' },
    resPassive: { leaf: '✅ ตอบ Passive Voice: is/are/was/were/has been + V3 (เช็กพจน์ประธานให้ตรงด้วย!)' },
    resActive: { leaf: '✅ ตอบ Active Voice: เช็กคำบอกเวลา (yesterday→V2, since/for→have/has V3, by+อนาคต→will have V3)' },
    resPrep: { leaf: '✅ หลัง Preposition ใช้ Noun หรือ Gerund (V-ing) เสมอ เช่น look forward to meeting' }
  };
  function openDecisionTree(nodeId) {
    var node = DT_NODES[nodeId] || DT_NODES.start;
    openModal('🌳 แผนผังตัดสินใจแกรมมาร์ (Grammar Decision Tree)',
      '<div class="v65-pl-box">' +
        (node.leaf
          ? '<div class="v65-exp-box"><b>' + esc(node.leaf) + '</b></div>' +
            '<div class="v65-row"><button type="button" class="st-btn primary" data-v65l-dt="start">↩️ เริ่มวิเคราะห์ใหม่</button></div>'
          : '<p class="v65-pl-q">' + esc(node.q) + '</p><div class="v65-pl-opts">' +
              node.opts.map(function (o) {
                return '<button type="button" class="v65-opt-btn" data-v65l-dt="' + esc(o.to) + '">' + esc(o.label) + '</button>';
              }).join('') +
            '</div>' +
            (nodeId && nodeId !== 'start' ? '<button type="button" class="v65-mini-btn" data-v65l-dt="start">← กลับจุดเริ่มต้น</button>' : '')) +
      '</div>');
  }

  /* Interactive 12-Tense SVG Visual Timeline */
  var TENSES = [
    { id: 'ps', name: 'Present Simple', col: 1, row: 0, form: 'S + V1 (s/es)', sig: 'always, usually, every day', ex: 'Water boils at 100°C.' },
    { id: 'pc', name: 'Present Continuous', col: 1, row: 1, form: 'S + is/am/are + V-ing', sig: 'now, at the moment, currently', ex: 'She is preparing her presentation now.' },
    { id: 'pp', name: 'Present Perfect', col: 1, row: 2, form: 'S + has/have + V3', sig: 'since, for, already, yet, recently', ex: 'They have lived here since 2020.' },
    { id: 'ppc', name: 'Present Perfect Cont.', col: 1, row: 3, form: 'S + has/have been + V-ing', sig: 'for 2 hours, all morning', ex: 'I have been studying all morning.' },
    { id: 'pas', name: 'Past Simple', col: 0, row: 0, form: 'S + V2', sig: 'yesterday, ago, in 2019, last week', ex: 'We visited Phuket last summer.' },
    { id: 'pac', name: 'Past Continuous', col: 0, row: 1, form: 'S + was/were + V-ing', sig: 'while, at 8 p.m. yesterday', ex: 'He was driving when it started to rain.' },
    { id: 'pap', name: 'Past Perfect', col: 0, row: 2, form: 'S + had + V3', sig: 'before, after, by the time + V2', ex: 'The train had left before we arrived.' },
    { id: 'papc', name: 'Past Perfect Cont.', col: 0, row: 3, form: 'S + had been + V-ing', sig: 'for + duration + before V2', ex: 'She had been waiting for an hour before he came.' },
    { id: 'fs', name: 'Future Simple', col: 2, row: 0, form: 'S + will + V.inf', sig: 'tomorrow, soon, next year', ex: 'I will send you the file tonight.' },
    { id: 'fc', name: 'Future Continuous', col: 2, row: 1, form: 'S + will be + V-ing', sig: 'at this time tomorrow', ex: 'This time tomorrow we will be flying.' },
    { id: 'fp', name: 'Future Perfect', col: 2, row: 2, form: 'S + will have + V3', sig: 'by next month, by 2030', ex: 'By Friday, I will have finished the report.' },
    { id: 'fpc', name: 'Future Perfect Cont.', col: 2, row: 3, form: 'S + will have been + V-ing', sig: 'by next year ... for 5 years', ex: 'By June, he will have been working here for 5 years.' }
  ];
  function openTenseTimeline(selectedId) {
    var cur = TENSES.find(function (t) { return t.id === selectedId; }) || TENSES[2];
    var svg =
      '<svg class="v65-tl-svg" viewBox="0 0 360 110" role="img" aria-label="เส้นเวลา 12 Tenses">' +
        '<line x1="20" y1="58" x2="340" y2="58" stroke="var(--c-line-2,#94a3b8)" stroke-width="3"/>' +
        '<text x="58" y="20" font-size="11" font-weight="700" fill="currentColor" text-anchor="middle">อดีต (PAST)</text>' +
        '<text x="180" y="20" font-size="11" font-weight="700" fill="var(--c-primary,#2563eb)" text-anchor="middle">ปัจจุบัน (NOW)</text>' +
        '<text x="302" y="20" font-size="11" font-weight="700" fill="currentColor" text-anchor="middle">อนาคต (FUTURE)</text>' +
        '<circle cx="60" cy="58" r="' + (cur.col === 0 ? 10 : 6) + '" fill="' + (cur.col === 0 ? 'var(--c-primary,#2563eb)' : '#94a3b8') + '"/>' +
        '<circle cx="180" cy="58" r="' + (cur.col === 1 ? 10 : 6) + '" fill="' + (cur.col === 1 ? 'var(--c-primary,#2563eb)' : '#94a3b8') + '"/>' +
        '<circle cx="300" cy="58" r="' + (cur.col === 2 ? 10 : 6) + '" fill="' + (cur.col === 2 ? 'var(--c-primary,#2563eb)' : '#94a3b8') + '"/>' +
        (cur.row >= 2 ? '<path d="M ' + (cur.col === 0 ? 30 : cur.col === 1 ? 70 : 190) + ' 58 Q ' + (cur.col === 0 ? 45 : cur.col === 1 ? 125 : 245) + ' 26 ' + (cur.col === 0 ? 60 : cur.col === 1 ? 180 : 300) + ' 58" fill="none" stroke="var(--c-primary,#2563eb)" stroke-width="2.5" stroke-dasharray="4 3"/>' : '') +
        '<text x="180" y="96" font-size="11.5" font-weight="700" fill="var(--c-primary,#2563eb)" text-anchor="middle">' + esc(cur.name) + ' · ' + esc(cur.form) + '</text>' +
      '</svg>';
    openModal('⏱️ เส้นเวลา 12 Tenses (Interactive Visual Timeline)',
      svg +
      '<div class="v65-tl-card">' +
        '<div><b>โครงสร้าง:</b> <code>' + esc(cur.form) + '</code></div>' +
        '<div><b>คำบอกเวลาออกสอบบ่อย:</b> ' + esc(cur.sig) + '</div>' +
        '<div><b>ตัวอย่าง:</b> <em>' + esc(cur.ex) + '</em></div>' +
      '</div>' +
      '<div class="v65-tl-grid">' +
        TENSES.map(function (t) {
          return '<button type="button" class="v65-ch-flt' + (t.id === cur.id ? ' is-on' : '') + '" data-v65l-tense="' + t.id + '">' + esc(t.name) + '</button>';
        }).join('') +
      '</div>');
  }

  /* Quick 10-Q Prepositions & Transitions Drills */
  var PREP_QS = [
    { q: 'The meeting starts ____ 9:30 a.m.', opts: ['in', 'on', 'at', 'by'], a: 2 },
    { q: 'She is interested ____ environmental science.', opts: ['on', 'at', 'in', 'with'], a: 2 },
    { q: 'We are responsible ____ organizing the event.', opts: ['for', 'to', 'of', 'with'], a: 0 },
    { q: 'The library is closed ____ Sundays.', opts: ['in', 'on', 'at', 'for'], a: 1 },
    { q: 'The flight was delayed due ____ bad weather.', opts: ['of', 'for', 'to', 'by'], a: 2 },
    { q: 'He apologized ____ being late.', opts: ['for', 'to', 'about', 'at'], a: 0 },
    { q: 'This jacket is similar ____ mine.', opts: ['with', 'from', 'to', 'as'], a: 2 },
    { q: 'Success depends ____ consistent practice.', opts: ['in', 'on', 'at', 'for'], a: 1 },
    { q: 'She graduated ____ Chulalongkorn University.', opts: ['of', 'from', 'at', 'in'], a: 1 },
    { q: 'Please submit your form ____ Friday.', opts: ['until', 'by', 'in', 'at'], a: 1 }
  ];
  var TRANS_QS = [
    { q: '____ the high cost, many people still buy electric cars.', opts: ['Although', 'Despite', 'Because', 'However'], a: 1 },
    { q: 'He studied hard; ____, he passed with flying colors.', opts: ['therefore', 'however', 'despite', 'whereas'], a: 0 },
    { q: 'Take an umbrella ____ it rains later.', opts: ['in case', 'so that', 'despite', 'therefore'], a: 0 },
    { q: 'She loves coffee, ____ her sister prefers tea.', opts: ['therefore', 'whereas', 'because', 'moreover'], a: 1 },
    { q: 'The policy cuts waste. ____, it saves money for households.', opts: ['However', 'Nevertheless', 'Moreover', 'Otherwise'], a: 2 },
    { q: '____ it was midnight, the street was still crowded.', opts: ['Despite', 'Although', 'Because of', 'Therefore'], a: 1 },
    { q: 'Hurry up; ____, we will miss the last train.', opts: ['moreover', 'otherwise', 'similarly', 'consequently'], a: 1 },
    { q: 'Sales dropped ____ the economic slowdown.', opts: ['because', 'because of', 'although', 'however'], a: 1 },
    { q: 'He speaks softly ____ wake the baby.', opts: ['so as not to', 'in order that', 'despite', 'because of'], a: 0 },
    { q: 'The prototype worked; ____, mass production will take a year.', opts: ['furthermore', 'however', 'therefore', 'for instance'], a: 1 }
  ];
  var qDrill = { title: '', list: [], idx: 0, score: 0, missed: [] };
  function startQuickDrill(title, list) {
    qDrill = { title: title, list: list.slice(), idx: 0, score: 0, missed: [] };
    renderQuickDrill();
  }
  function renderQuickDrill() {
    if (qDrill.idx >= qDrill.list.length) {
      recordGameWords(qDrill.score);
      recordGameRun(qDrill.title.slice(0, 18), qDrill.score * 10);
      openModal('✓ จบ ' + qDrill.title,
        '<div class="v65-pl-res"><div class="v65-pl-sc">' + qDrill.score + ' / ' + qDrill.list.length + '</div>' +
        '<div class="v65-row">' +
          (qDrill.missed.length ? '<button type="button" class="st-btn primary" data-v65l-retry-missed="1">🔁 ทวนเฉพาะ ' + qDrill.missed.length + ' ข้อที่พลาด</button>' : '') +
          '<button type="button" class="st-btn" data-v65l-close="1">ปิด</button>' +
        '</div></div>');
      return;
    }
    var item = qDrill.list[qDrill.idx];
    var zen = isZenMode();
    openModal(qDrill.title + ' (' + (qDrill.idx + 1) + '/' + qDrill.list.length + ')' + (zen ? ' · 🌿 Zen' : ''),
      '<div class="v65-pl-box"><p class="v65-pl-q">' + esc(item.q) + '</p>' +
        '<div class="v65-pl-opts">' +
          item.opts.map(function (o, i) {
            return '<button type="button" class="v65-opt-btn" data-v65l-qd-ans="' + i + '">' + esc(o) + '</button>';
          }).join('') +
        '</div>' +
      '</div>');
  }

  /* =====================================================================
     #11 80-Idiom Match + #35 Sentence Unscramble Mini-Game + #36 Level Picker + #39 Last-5 History
     ===================================================================== */
  var IDIOM_PAIRS = [
    ['piece of cake', 'ง่ายมาก'], ['under the weather', 'รู้สึกไม่สบาย'],
    ['break a leg', 'ขอให้โชคดี'], ['call it a day', 'พอแค่นี้สำหรับวันนี้'],
    ['once in a blue moon', 'นานๆ ครั้ง'], ['hit the sack', 'เข้านอน'],
    ['on the same page', 'เข้าใจตรงกัน'], ['cost an arm and a leg', 'แพงมาก']
  ];
  function getIdiomPool() {
    if (W.TGAT1_IDIOMS && Array.isArray(W.TGAT1_IDIOMS.entries) && W.TGAT1_IDIOMS.entries.length >= 10) {
      return W.TGAT1_IDIOMS.entries.map(function (e) { return [e.idiom, e.th]; });
    }
    return IDIOM_PAIRS;
  }
  function startIdiomMatch() {
    var pool = getIdiomPool();
    var picked = shuffle(pool).slice(0, 10);
    var qs = picked.map(function (pair) {
      var wrongs = shuffle(pool.filter(function (x) { return x[0] !== pair[0]; })).slice(0, 3).map(function (x) { return x[1]; });
      var opts = shuffle([pair[1]].concat(wrongs));
      return { q: 'สำนวน "' + pair[0] + '" หมายความว่าอะไร?', opts: opts, a: opts.indexOf(pair[1]) };
    });
    startQuickDrill('🎯 Idiom Match (สุ่มจากคลัง ' + pool.length + ' สำนวน)', qs);
  }
  function startConnectorDash() {
    startQuickDrill('⚡ Connector Dash (เกมเลือกคำเชื่อมไว)', shuffle(TRANS_QS).slice(0, 8));
  }

  /* #35 New Mini-Game: Sentence Unscramble */
  var UNSCRAMBLE_ITEMS = [
    { tokens: ['Despite', 'the heavy rain,', 'the concert', 'went on', 'as planned.'], th: 'แม้ฝนจะตกหนัก คอนเสิร์ตก็ดำเนินต่อไปตามแผน' },
    { tokens: ['She', 'looks forward', 'to meeting', 'her new team', 'next Monday.'], th: 'เธอตั้งตารอที่จะพบทีมใหม่วันจันทร์หน้า' },
    { tokens: ['Not only', 'did he pass,', 'but he also', 'got the highest', 'score.'], th: 'เขาไม่เพียงสอบผ่าน แต่ยังได้คะแนนสูงสุดด้วย' },
    { tokens: ['If I had known', 'about the traffic,', 'I would have', 'left', 'earlier.'], th: 'ถ้าฉันรู้เรื่องรถติด ฉันคงออกมาเร็วกว่านี้' },
    { tokens: ['The report', 'written by', 'the research team', 'was published', 'yesterday.'], th: 'รายงานที่เขียนโดยทีมวิจัยถูกตีพิมพ์เมื่อวานนี้' },
    { tokens: ['Neither', 'the manager', 'nor the staff', 'were informed', 'about the change.'], th: 'ทั้งผู้จัดการและพนักงานไม่ได้รับแจ้งเรื่องการเปลี่ยนแปลง' },
    { tokens: ['It is', 'essential', 'that every student', 'submit the form', 'on time.'], th: 'เป็นสิ่งจำเป็นที่นักเรียนทุกคนต้องส่งแบบฟอร์มให้ตรงเวลา' },
    { tokens: ['The more', 'you practice,', 'the faster', 'you will', 'understand passages.'], th: 'ยิ่งคุณฝึกมากเท่าไหร่ คุณก็จะเข้าใจบทความได้เร็วขึ้นเท่านั้น' },
    { tokens: ['Take', 'an umbrella', 'in case', 'it rains', 'this afternoon.'], th: 'พกร่มไปด้วยเผื่อว่าฝนตกบ่ายนี้' },
    { tokens: ['By the time', 'we arrived,', 'the train', 'had already', 'left the station.'], th: 'ตอนที่พวกเราไปถึง รถไฟก็ออกจากสถานีไปแล้ว' }
  ];
  var unsState = { list: [], idx: 0, picked: [], pool: [], score: 0, checked: false };
  function startSentenceUnscramble() {
    unsState = { list: shuffle(UNSCRAMBLE_ITEMS).slice(0, 6), idx: 0, picked: [], pool: [], score: 0, checked: false };
    loadUnscrambleItem();
  }
  function loadUnscrambleItem() {
    if (unsState.idx >= unsState.list.length) {
      recordGameRun('Unscramble', unsState.score * 20);
      openModal('🧩 จบเกมเรียงประโยค (Sentence Unscramble)',
        '<div class="v65-pl-res"><div class="v65-pl-sc">' + unsState.score + ' / ' + unsState.list.length + '</div>' +
        '<p class="v65-muted">ฝึกโครงสร้างประโยค Inversion · Despite · If-Clause · Reduced Passive</p>' +
        '<button type="button" class="st-btn primary" data-v65l-uns-start="1">เล่นอีกรอบ</button></div>');
      return;
    }
    var cur = unsState.list[unsState.idx];
    unsState.picked = [];
    unsState.pool = shuffle(cur.tokens.map(function (t, i) { return { id: i, text: t }; }));
    unsState.checked = false;
    renderUnscramble();
  }
  function renderUnscramble() {
    var cur = unsState.list[unsState.idx];
    var target = cur.tokens.join(' ');
    var built = unsState.picked.map(function (x) { return x.text; }).join(' ');
    var isOk = unsState.checked && built === target;
    openModal('🧩 เรียงประโยค Sentence Unscramble (' + (unsState.idx + 1) + '/' + unsState.list.length + ')',
      '<div class="v65-pl-box">' +
        '<p class="v65-muted">ความหมาย: ' + esc(cur.th) + '</p>' +
        '<div class="v65-exp-box">' +
          (unsState.picked.length
            ? unsState.picked.map(function (x, i) {
                return '<button type="button" class="v65-tile is-picked" data-v65l-uns-unpick="' + i + '">' + esc(x.text) + '</button>';
              }).join(' ')
            : '<span class="v65-muted">แตะการ์ดคำด้านล่างเพื่อเรียงเป็นประโยคที่ถูกต้อง</span>') +
        '</div>' +
        '<div class="v65-row">' +
          unsState.pool.map(function (x, i) {
            return '<button type="button" class="v65-tile" data-v65l-uns-pick="' + i + '">' + esc(x.text) + '</button>';
          }).join('') +
        '</div>' +
        (unsState.checked
          ? '<div class="v65-exp-box"><b>' + (isOk ? '✓ ถูกต้องเป๊ะ!' : '✕ เฉลยที่ถูก: ' + esc(target)) + '</b></div>' +
            '<button type="button" class="st-btn primary" data-v65l-uns-next="1">ข้อถัดไป →</button>'
          : '<div class="v65-row">' +
              '<button type="button" class="st-btn primary" data-v65l-uns-check="1"' + (unsState.pool.length ? ' disabled' : '') + '>ตรวจประโยค</button>' +
              '<button type="button" class="st-btn" data-v65l-uns-reset="1">ล้างเรียงใหม่</button>' +
            '</div>') +
      '</div>');
  }

  /* #36 Difficulty Level + #39 Personal Best Last-5-Runs History */
  function getGameLevel() { return lsGet(K.gameLvl, 'all'); }
  function setGameLevel(lv) { lsSet(K.gameLvl, lv); return lv; }
  function getGameHistory() { return lsGet(K.gameHist, {}); }
  function recordGameRun(game, score) {
    var hist = getGameHistory();
    var arr = Array.isArray(hist[game]) ? hist[game] : [];
    arr.unshift({ score: Number(score) || 0, at: Date.now() });
    hist[game] = arr.slice(0, 5);
    lsSet(K.gameHist, hist);
    return hist[game];
  }

  function isZenMode() { return lsGet(K.zen, false) === true; }
  function toggleZenMode() {
    var next = !isZenMode();
    lsSet(K.zen, next);
    toast(next ? 'เปิด Zen Mode (เล่นเกมแบบไม่เร่งเวลา) 🌿' : 'ปิด Zen Mode (จับเวลาปกติ)');
    return next;
  }
  function recordGameWords(n) {
    var cur = Number(lsGet(K.gameWords, 0)) || 0;
    lsSet(K.gameWords, cur + (Number(n) || 0));
  }
  function getStreakFreezeInfo() {
    var weekKey = Math.floor(Date.now() / (7 * 86400000));
    var f = lsGet(K.freeze, { week: weekKey, left: 1 });
    if (f.week !== weekKey) { f = { week: weekKey, left: 1 }; lsSet(K.freeze, f); }
    return f;
  }
  function useStreakFreeze() {
    var f = getStreakFreezeInfo();
    if (f.left <= 0) return toast('สัปดาห์นี้ใช้ Streak Freeze ไปแล้ว (รีเซ็ตสัปดาห์หน้า)');
    f.left -= 1;
    lsSet(K.freeze, f);
    toast('เปิดใช้ Streak Freeze ปกป้องสตรีควันนี้แล้ว 🧊');
    return f;
  }

  /* #6 Auto-ticking Daily 3-Task Checklist */
  function getDaily3() {
    var td = todayStr();
    var d = lsGet(K.daily3, null);
    if (!d || d.day !== td) {
      d = { day: td, vocab: false, conv: false, fix: false, vocabN: 0, convN: 0, fixN: 0 };
      lsSet(K.daily3, d);
    }
    return d;
  }
  function toggleDaily3(field) {
    var d = getDaily3();
    d[field] = !d[field];
    lsSet(K.daily3, d);
    return d;
  }
  function bumpDaily3(kind, amount) {
    var d = getDaily3();
    var inc = Number(amount) || 1;
    if (kind === 'vocab') {
      d.vocabN = (d.vocabN || 0) + inc;
      if (d.vocabN >= 10 && !d.vocab) { d.vocab = true; toast('✓ ภารกิจวันนี้: ทวนศัพท์ครบ 10 คำแล้ว!'); }
    } else if (kind === 'conv') {
      d.convN = (d.convN || 0) + inc;
      if (d.convN >= 5 && !d.conv) { d.conv = true; toast('✓ ภารกิจวันนี้: ฝึกบทสนทนาครบ 5 ข้อแล้ว!'); }
    } else if (kind === 'fix') {
      d.fixN = (d.fixN || 0) + inc;
      if (d.fixN >= 3 && !d.fix) { d.fix = true; toast('✓ ภารกิจวันนี้: ซ่อมจุดอ่อนครบ 3 ข้อแล้ว!'); }
    }
    lsSet(K.daily3, d);
    return d;
  }

  /* Question Bookmarks */
  function getBookmarks() { return lsGet(K.bookmarks, []); }
  function toggleBookmark(qid) {
    var list = getBookmarks();
    var idx = list.indexOf(qid);
    if (idx >= 0) list.splice(idx, 1);
    else list.unshift(qid);
    lsSet(K.bookmarks, list.slice(0, 120));
    toast(idx >= 0 ? 'นำออกจากรายการคั่นหน้าแล้ว' : 'บันทึกข้อสอบลงรายการคั่นหน้าแล้ว 🔖');
    return idx < 0;
  }
  function openBookmarks() {
    var ids = getBookmarks();
    var bank = getBank();
    openModal('🔖 ข้อสอบที่คั่นหน้าไว้ (' + ids.length + ' ข้อ)',
      ids.length
        ? '<div class="v65-vlist">' + ids.map(function (id) {
            var q = bank.find(function (x) { return x && x.id === id; });
            return '<div class="v65-vrow"><div class="v65-vrow-top"><b>' + esc(id) + '</b>' +
              '<span>' + esc(q ? String(q.question || q.prompt || '').slice(0, 80) : 'ข้อสอบที่บันทึกไว้') + '</span>' +
              '<button type="button" class="v65-mini-btn" data-v65l-unbm="' + esc(id) + '">ลบ</button></div></div>';
          }).join('') + '</div>'
        : '<p class="v65-muted">ยังไม่มีข้อสอบที่คั่นหน้า กดปุ่ม 🔖 ในหน้าข้อสอบเพื่อเก็บไว้ทบทวนภายหลัง</p>');
  }

  /* Mistake Box Root-Cause Tabs + Repeat-Miss Sort + 2-Day Graduation */
  function openMistakeBoxPro(tab) {
    var st = getState();
    var bank = getBank();
    var curTab = tab || 'all';
    var missed = (st && st.missed) || {};
    var rows = Object.keys(missed).map(function (id) {
      var raw = missed[id];
      var count = (raw && typeof raw === 'object' ? (raw.count || 1) : (typeof raw === 'number' ? raw : 1));
      var grad = (raw && typeof raw === 'object' ? (raw.grad || 0) : 0);
      var q = bank.find(function (x) { return x && x.id === id; });
      var cat = q ? q.category : 'other';
      var cause = cat === 'tc' ? 'grammar' : (cat === 'rc' ? 'reading' : ((cat === 'qr' || cat === 'short' || cat === 'long') ? 'speaking' : 'vocab'));
      return { id: id, count: count, grad: grad, q: q, cause: cause };
    }).sort(function (a, b) { return b.count - a.count; });
    var filtered = curTab === 'all' ? rows : rows.filter(function (r) { return r.cause === curTab; });
    openModal('🧰 กล่องซ่อมจุดอ่อน (จัดกลุ่มสาเหตุ & จบการซ่อม 2 วัน)',
      '<div class="v65-flt-row">' +
        [['all', 'ทั้งหมด'], ['vocab', 'ศัพท์'], ['grammar', 'แกรมมาร์'], ['reading', 'การอ่าน'], ['speaking', 'บทสนทนา']].map(function (t) {
          return '<button type="button" class="v65-ch-flt' + (curTab === t[0] ? ' is-on' : '') + '" data-v65l-mb-tab="' + t[0] + '">' + t[1] + '</button>';
        }).join('') +
      '</div>' +
      (filtered.length
        ? '<div class="v65-vlist">' + filtered.slice(0, 30).map(function (r) {
            return '<div class="v65-vrow"><div class="v65-vrow-top">' +
              '<b>' + esc(r.id) + '</b> <span class="v65-tag">พลาดซ้ำ ' + r.count + ' ครั้ง</span>' +
              '<span class="v65-tag">ซ่อมผ่าน ' + r.grad + '/2 วัน</span>' +
              '<button type="button" class="v65-mini-btn" data-v65l-mb-pass="' + esc(r.id) + '">✓ ซ่อมผ่านวันนี้</button>' +
            '</div><div class="v65-muted">' + esc(r.q ? String(r.q.question || '').slice(0, 95) : '') + '</div></div>';
          }).join('') + '</div>'
        : '<p class="v65-muted">ไม่มีข้อผิดค้างในหมวดนี้ ยอดเยี่ยมมาก!</p>'));
  }

  /* =====================================================================
     #48 Enhanced Backup Center (Preview Counts + Merge vs Replace Import)
     ===================================================================== */
  var pendingBackupObj = null;
  function getBackupSummary() {
    var vCount = (W.STUDIO_VSTATE && W.STUDIO_VSTATE.items) ? Object.keys(W.STUDIO_VSTATE.items).length : 0;
    var lists = getWordLists();
    var listW = Object.keys(lists).reduce(function (s, k) { return s + (lists[k] ? lists[k].length : 0); }, 0);
    var chats = lsGet('tgat1_askai_saved_v1', []);
    var notes = lsGet('tgat1_askai_notes_v1', []);
    var bms = getBookmarks();
    var keyCount = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && /^tgat1_|^studio_|^vlt_/i.test(k) && k !== 'tgat1_gemini_key_v1') keyCount++;
      }
    } catch (_) {}
    return { vocab: vCount, listWords: listW, chats: Array.isArray(chats) ? chats.length : 0, notes: Array.isArray(notes) ? notes.length : 0, bookmarks: bms.length, keys: keyCount };
  }
  function openBackupCenter() {
    var s = getBackupSummary();
    openModal('💾 ศูนย์สำรองและกู้คืนข้อมูล (Backup Center)',
      '<div class="v65-vlist">' +
        '<div class="v65-vrow"><b>ข้อมูลที่จะถูกสำรอง (ไม่รวม API Key ส่วนตัว):</b>' +
          '<div class="v65-muted">• ศัพท์ที่เรียน/SRS: ' + s.vocab + ' คำ · ศัพท์ในชุดส่วนตัว: ' + s.listWords + ' คำ</div>' +
          '<div class="v65-muted">• ข้อสอบคั่นหน้า: ' + s.bookmarks + ' ข้อ · แชทพี่ติวที่เก็บไว้: ' + s.chats + ' แชท · โน้ตพี่ติว: ' + s.notes + ' โน้ต</div>' +
          '<div class="v65-muted">• รายการข้อมูลทั้งหมด: ' + s.keys + ' รายการ</div>' +
        '</div>' +
      '</div>' +
      '<div class="v65-row">' +
        '<button type="button" class="st-btn primary" data-v65l-export="1">⬇️ ดาวน์โหลดไฟล์สำรอง (.json)</button>' +
        '<label class="st-btn v65-file-lbl">⬆️ เลือกไฟล์เพื่อนำเข้า<input type="file" accept="application/json" data-v65l-import="1" hidden/></label>' +
      '</div>');
  }
  function exportFullBackup() {
    try {
      var dump = {};
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && /^tgat1_|^studio_|^vlt_/i.test(key) && key !== 'tgat1_gemini_key_v1') {
          dump[key] = localStorage.getItem(key);
        }
      }
      var payload = { app: 'TGAT1-Full-Backup', version: '65.1.0', exportedAt: new Date().toISOString(), keys: dump };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = D.createElement('a');
      a.href = url;
      a.download = 'tgat1-backup-' + todayStr() + '.json';
      D.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      toast('สำรองข้อมูลทั้งหมด ' + Object.keys(dump).length + ' รายการแล้ว ✓ (ไม่รวมคีย์ส่วนตัว)');
    } catch (_) { toast('ส่งออกไฟล์สำรองไม่สำเร็จ'); }
  }
  function applyBackupImport(obj, mode) {
    if (!obj || obj.app !== 'TGAT1-Full-Backup' || !obj.keys) return false;
    Object.keys(obj.keys).forEach(function (k) {
      if (!/^tgat1_|^studio_|^vlt_/i.test(k) || k === 'tgat1_gemini_key_v1') return;
      if (mode === 'merge') {
        try {
          var existing = localStorage.getItem(k);
          if (existing) {
            var cur = JSON.parse(existing);
            var inc = JSON.parse(String(obj.keys[k]));
            if (Array.isArray(cur) && Array.isArray(inc)) {
              var mergedArr = cur.concat(inc);
              var seenIds = {};
              var dedup = mergedArr.filter(function (x) {
                var id = (x && typeof x === 'object') ? (x.id || JSON.stringify(x)) : String(x);
                if (seenIds[id]) return false;
                seenIds[id] = 1;
                return true;
              });
              localStorage.setItem(k, JSON.stringify(dedup));
              return;
            }
            if (cur && inc && typeof cur === 'object' && typeof inc === 'object' && !Array.isArray(cur)) {
              localStorage.setItem(k, JSON.stringify(Object.assign({}, cur, inc)));
              return;
            }
          }
        } catch (_) {}
      }
      localStorage.setItem(k, String(obj.keys[k]));
    });
    return true;
  }
  function importFullBackup(file) {
    if (!file) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var obj = JSON.parse(String(rd.result || '{}'));
        if (!obj || obj.app !== 'TGAT1-Full-Backup' || !obj.keys) return toast('ไฟล์สำรองไม่ถูกต้อง');
        pendingBackupObj = obj;
        var count = Object.keys(obj.keys).length;
        openModal('⬆️ ยืนยันการนำเข้าไฟล์สำรอง (' + count + ' รายการ)',
          '<p class="v65-muted">ไฟล์สร้างเมื่อ: ' + esc(obj.exportedAt || '-') + '</p>' +
          '<p class="v65-muted">เลือกวิธีนำเข้า:</p>' +
          '<div class="v65-row">' +
            '<button type="button" class="st-btn primary" data-v65l-imp-do="merge">🔀 ผสานข้อมูล (Merge · ไม่ทับของเดิม)</button>' +
            '<button type="button" class="st-btn" data-v65l-imp-do="replace">♻️ แทนที่ทั้งหมด (Replace)</button>' +
          '</div>');
      } catch (_) { toast('อ่านไฟล์สำรองไม่สำเร็จ'); }
    };
    rd.readAsText(file);
  }

  /* =====================================================================
     #2 Real Flashcard Undo + #3 Real Reverse Flashcard Mode
     ===================================================================== */
  var lastFlashSnap = null;
  function captureFlashSnapshot() {
    try {
      if (typeof STUDIO_FLASH === 'undefined' || !STUDIO_FLASH || !Array.isArray(STUDIO_FLASH.pool)) return;
      var idx = STUDIO_FLASH.index;
      var word = STUDIO_FLASH.pool[idx];
      if (!word) return;
      var prevItem = (W.STUDIO_VSTATE && W.STUDIO_VSTATE.items && W.STUDIO_VSTATE.items[word])
        ? JSON.parse(JSON.stringify(W.STUDIO_VSTATE.items[word]))
        : null;
      lastFlashSnap = { word: word, index: idx, prevItem: prevItem };
    } catch (_) {}
  }
  function undoLastFlashcard() {
    if (!lastFlashSnap) {
      toast('ยังไม่มีการ์ดที่เพิ่งประเมินให้ย้อนกลับ');
      return false;
    }
    try {
      var snap = lastFlashSnap;
      lastFlashSnap = null;
      if (W.STUDIO_VSTATE && W.STUDIO_VSTATE.items) {
        if (snap.prevItem) W.STUDIO_VSTATE.items[snap.word] = snap.prevItem;
        else delete W.STUDIO_VSTATE.items[snap.word];
        if (typeof W.studioSaveVState === 'function') W.studioSaveVState();
      }
      if (typeof STUDIO_FLASH !== 'undefined' && STUDIO_FLASH && Array.isArray(STUDIO_FLASH.pool)) {
        STUDIO_FLASH.index = Math.max(0, Math.min(snap.index, STUDIO_FLASH.pool.length - 1));
        if (typeof W.studioRenderFlash === 'function') W.studioRenderFlash();
      }
      toast('ย้อนกลับการ์ด "' + snap.word + '" เรียบร้อยแล้ว ↩️');
      return true;
    } catch (_) { return false; }
  }

  /* =====================================================================
     Screen Enhancers (0 MutationObservers — TGAT1RenderBus)
     ===================================================================== */
  function enhanceVocabScreen(root) {
    if (W.STUDIO_PAGE !== 'vocab') return;
    var fword = root.querySelector('.st-flash-word');
    var fcard = fword && fword.closest('.st-flash');
    var inFlash = Boolean(fcard);

    /* Never dump a giant toolbar on top of active Flashcard session — keep only a subtle inline foot strip */
    var oldBar = root.querySelector('.v65-vocab-bar');
    if (inFlash) {
      if (oldBar) oldBar.remove();
      var cardWrap = fcard.closest('.st-card');
      if (cardWrap && !cardWrap.querySelector('.v65-flash-foot')) {
        var rev = lsGet(K.flashRev, false);
        var foot = D.createElement('div');
        foot.className = 'v65-flash-foot v65-row';
        foot.innerHTML =
          '<button type="button" class="v65-mini-btn" data-v65l-undo="1">↩️ Undo การ์ดล่าสุด</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-rev="1">🔄 ไทย→EN: ' + (rev ? 'เปิด' : 'ปิด') + '</button>';
        cardWrap.appendChild(foot);
      }
    } else if (!oldBar) {
      var cap = lsGet(K.srsCap, 25);
      var rev2 = lsGet(K.flashRev, false);
      var bar = D.createElement('details');
      bar.className = 'v65-drawer v65-vocab-bar';
      bar.innerHTML =
        '<summary class="v65-drawer-sum">เครื่องมือศัพท์เสริม (ค้นศัพท์อัจฉริยะ · ฟังต่อเนื่อง · Dictation · ทวนก่อนนอน · เพดาน SRS)</summary>' +
        '<div class="v65-drawer-body"><div class="v65-row">' +
          '<button type="button" class="v65-mini-btn is-pri" data-v65l-vexp="1">🔎 ค้นศัพท์อัจฉริยะ (หมวด · ระดับ · IPA · ชุดคำ)</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-loop-open="1">🎧 ฟังศัพท์ต่อเนื่อง</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-dict-open="1">🎙️ ฟังแล้วสะกด (Dictation)</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-bed-open="1">🌙 ทวนเงียบก่อนนอน</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-rev="1">🔄 แฟลชการ์ดกลับด้าน (ไทย→EN): ' + (rev2 ? 'เปิด' : 'ปิด') + '</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-cap="1">🎯 เพดานทวน/วัน: ' + (cap === 0 ? 'ไม่จำกัด' : cap + ' คำ') + '</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-undo="1">↩️ Undo การ์ดล่าสุด</button>' +
        '</div></div>';
      root.appendChild(bar);
    }

    /* #3 Real Reverse Flashcard Mode + Polysemy/Collocation injection */
    if (fcard && !fcard.querySelector('.v65-flash-extra')) {
      var isThaiShowing = Boolean(fword.querySelector('.st-flash-th'));
      var w = isThaiShowing ? '' : (fword.textContent || '').trim().toLowerCase();
      if (!w && typeof STUDIO_FLASH !== 'undefined' && STUDIO_FLASH && STUDIO_FLASH.pool) {
        w = String(STUDIO_FLASH.pool[STUDIO_FLASH.index] || '').toLowerCase();
      }
      var poly = POLYSEMY[w], col = COLLOCATIONS[w];
      if (poly || col) {
        var ex = D.createElement('div');
        ex.className = 'v65-flash-extra';
        ex.innerHTML =
          (poly ? '<div class="v65-poly-alert">⚠️ หลายความหมาย: ' + esc(poly.join(' · ')) + '</div>' : '') +
          (col ? '<div class="v65-col-note">🔗 ' + esc(col.col.join(' · ')) + '</div>' : '');
        fcard.appendChild(ex);
      }
      if (lsGet(K.flashRev, false) && !isThaiShowing && w) {
        var found = getWords().find(function (x) { return x && String(x.w).toLowerCase() === w; });
        if (found && found.th) {
          fcard.classList.add('v65-flash-rev');
          var revBox = D.createElement('div');
          revBox.className = 'v65-rev-cue';
          revBox.innerHTML = '<div class="v65-tag">🔄 โหมดกลับด้าน (ไทย → อังกฤษ)</div>' +
            '<div class="st-flash-th">' + esc(found.th) + '</div>' +
            '<button type="button" class="v65-mini-btn" data-v65l-rev-show="1">👁️ เฉลยคำอังกฤษ</button>';
          fcard.insertBefore(revBox, fcard.firstChild);
        }
      }
    }
  }

  function enhanceGrammarScreen(root) {
    if (W.STUDIO_PAGE !== 'grammar' && W.STUDIO_PAGE !== 'analytics') return;
    if (root.querySelector('.v65-gm-labs') || root.querySelector('.vault-qcard')) return;
    var parts = typeof W.studioPartStats === 'function' ? W.studioPartStats().filter(function (p) { return p.total > 0; }).sort(function (a, b) { return a.acc - b.acc; }).slice(0, 3) : [];
    var bar = D.createElement('details');
    bar.className = 'v65-drawer v65-gm-labs';
    bar.innerHTML =
      '<summary class="v65-drawer-sum">ห้องแล็บแกรมมาร์ &amp; ซ่อมจุดอ่อน (12 Tenses · ผังตัดสินใจ · Error 36 ข้อ · Phrasal · Word Form · Syn/Ant)</summary>' +
      '<div class="v65-drawer-body">' +
        '<div class="v65-row">' +
          '<button type="button" class="v65-mini-btn is-pri" data-v65l-timeline="1">⏱️ เส้นเวลา 12 Tenses</button>' +
          '<button type="button" class="v65-mini-btn is-pri" data-v65l-dt-open="1">🌳 ผังตัดสินใจแกรมมาร์</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-err="1">🔎 Error Spotting (36 ข้อ)</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-pv-open="1">🔗 Phrasal Verbs Lab</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-wf-open="1">🧬 Word Formation</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-syn-open="1">⚖️ Syn/Ant ข้อสอบ</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-ctrap="1">🧭 กับดักคำเชื่อม</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-prep="1">⚡ บุพบท 10 ข้อ</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-trans="1">⚡ คำเชื่อม 10 ข้อ</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-mb="1">🧰 กล่องซ่อมจุดอ่อน</button>' +
          '<button type="button" class="v65-mini-btn" data-v65l-bm="1">🔖 ข้อสอบที่คั่นหน้า</button>' +
        '</div>' +
        '<div class="v65-weak-sum"><b>📌 สรุป 3 จุดที่ควรซ่อมสัปดาห์นี้:</b> ' +
          (parts.length
            ? parts.map(function (p, i) { return (i + 1) + '. ' + esc(p.name) + ' (' + p.acc + '%)'; }).join(' · ')
            : 'ลองทำแบบฝึกหัดหรือ Mock Exam อย่างน้อย 1 ชุด เพื่อสรุป 3 จุดอ่อนหลักอัตโนมัติ') +
        '</div>' +
      '</div>';
    root.appendChild(bar);
  }

  function enhanceGameScreen(root) {
    if (W.STUDIO_PAGE !== 'game') return;
    var inActiveGame = Boolean(root.querySelector('.rr, .ws, .cc'));
    var oldHub = root.querySelector('.v65-game-hub');
    if (inActiveGame) {
      if (oldHub) oldHub.remove();
    } else if (!oldHub) {
      var d3 = getDaily3();
      var frz = getStreakFreezeInfo();
      var gw = Number(lsGet(K.gameWords, 0)) || 0;
      var lvl = getGameLevel();
      var hist = getGameHistory();
      var histSummary = Object.keys(hist).slice(0, 3).map(function (g) {
        var scores = (hist[g] || []).map(function (r) { return r.score; }).join(' → ');
        return g + ': ' + scores;
      }).join(' · ');
      var vol = (W.TGAT1Sound && typeof W.TGAT1Sound.getVolume === 'function') ? Math.round(W.TGAT1Sound.getVolume() * 100) : 70;
      var box = D.createElement('details');
      box.className = 'v65-drawer v65-game-hub';
      box.innerHTML =
        '<summary class="v65-drawer-sum">เกมเสริม &amp; ภารกิจรายวัน (Idiom 80 · เรียงประโยค · Zen Mode · ระดับ A/B/C)</summary>' +
        '<div class="v65-drawer-body">' +
          '<div class="v65-res-hd"><span class="v65-tag">🧊 Freeze ' + frz.left + '/สัปดาห์ · เสริมศัพท์แล้ว ' + gw + ' คำ</span></div>' +
          '<div class="v65-row">' +
            '<button type="button" class="v65-mini-btn is-pri" data-v65l-idiom-game="1">🎯 Idiom Match (80 สำนวน)</button>' +
            '<button type="button" class="v65-mini-btn is-pri" data-v65l-uns-start="1">🧩 เรียงประโยค Unscramble</button>' +
            '<button type="button" class="v65-mini-btn" data-v65l-conn-game="1">⚡ Connector Dash</button>' +
            '<button type="button" class="v65-mini-btn" data-v65l-bed-open="1">🌙 ทวนก่อนนอน 3 นาที</button>' +
            '<button type="button" class="v65-mini-btn" data-v65l-zen="1">🌿 Zen Mode: ' + (isZenMode() ? 'เปิด' : 'ปิด') + '</button>' +
            '<button type="button" class="v65-mini-btn" data-v65l-freeze="1">🧊 Streak Freeze</button>' +
          '</div>' +
          '<div class="v65-flt-row">' +
            '<span class="v65-muted">ระดับเกม:</span>' +
            [['all', 'ผสมทุกระดับ'], ['A', 'ง่าย A'], ['B', 'กลาง B'], ['C', 'โหด C']].map(function (x) {
              return '<button type="button" class="v65-ch-flt' + (lvl === x[0] ? ' is-on' : '') + '" data-v65l-glvl="' + x[0] + '">' + x[1] + '</button>';
            }).join('') +
          '</div>' +
          (histSummary ? '<div class="v65-muted">📈 สถิติ 5 รอบล่าสุด: ' + esc(histSummary) + '</div>' : '') +
          '<div class="v65-daily3">' +
            '<label><input type="checkbox" data-v65l-d3="vocab"' + (d3.vocab ? ' checked' : '') + '/> ศัพท์ 10 คำ (' + Math.min(10, d3.vocabN || 0) + '/10)</label>' +
            '<label><input type="checkbox" data-v65l-d3="conv"' + (d3.conv ? ' checked' : '') + '/> บทสนทนา 5 ข้อ (' + Math.min(5, d3.convN || 0) + '/5)</label>' +
            '<label><input type="checkbox" data-v65l-d3="fix"' + (d3.fix ? ' checked' : '') + '/> ซ่อมจุดอ่อน 3 ข้อ (' + Math.min(3, d3.fixN || 0) + '/3)</label>' +
            '<label class="v65-sfx-lbl">🔊 เสียงเอฟเฟกต์ <input type="range" min="0" max="100" value="' + vol + '" data-v65l-sfx="1"/> <span id="v65SfxVal">' + vol + '%</span></label>' +
          '</div>' +
        '</div>';
      root.appendChild(box);
    }

    /* Sentence Starters bar inside Sentence Studio */
    var sentInp = root.querySelector('textarea:not(#askAiInput)');
    if (sentInp && sentInp.parentNode && !sentInp.parentNode.querySelector('.v65-starters')) {
      var stBar = D.createElement('div');
      stBar.className = 'v65-starters';
      var starters = ['Although ..., ', 'Despite ..., ', 'In order to ..., ', 'Not only ..., ', 'It is essential that '];
      stBar.innerHTML = '<span class="v65-muted">โครงประโยคตั้งต้น:</span>' +
        starters.map(function (s) { return '<button type="button" class="v65-mini-btn" data-v65l-starter="' + esc(s) + '">' + esc(s) + '</button>'; }).join('');
      sentInp.parentNode.insertBefore(stBar, sentInp);
    }

    /* Letter-by-letter hint button in spelling inputs */
    var spellRow = root.querySelector('.v60-spell-row');
    if (spellRow && !spellRow.querySelector('[data-v65l-letter-hint]')) {
      var hb = D.createElement('button');
      hb.type = 'button';
      hb.className = 'v65-mini-btn';
      hb.setAttribute('data-v65l-letter-hint', '1');
      hb.textContent = '💡 ใบ้ตัวอักษร';
      spellRow.appendChild(hb);
    }

    /* Word Pics context sentence enhancer */
    var picCard = root.querySelector('.wp-card, .word-pic-card');
    if (picCard && !picCard.querySelector('.v65-pic-ctx')) {
      var wMatch = (picCard.getAttribute('data-word') || ((picCard.querySelector('h2,h3,b') || {}).textContent || '')).trim().toLowerCase();
      var found = getWords().find(function (x) { return x && String(x.w).toLowerCase() === wMatch; });
      var exTxt = getWordExample(found);
      if (exTxt) {
        var pc = D.createElement('div');
        pc.className = 'v65-pic-ctx v65-muted';
        pc.textContent = 'ตัวอย่างในประโยค: ' + exTxt;
        picCard.appendChild(pc);
      }
    }
  }

  /* #34 Inject Custom Word-List selector inside Word-Tap Popup (.wt-pop) */
  function enhanceWordTapPopup() {
    var pop = D.querySelector('.wt-pop');
    if (!pop || pop.querySelector('.v65-wt-save')) return;
    var wordEl = pop.querySelector('strong, b, h3, .wt-w');
    var word = (wordEl && wordEl.textContent || '').trim().replace(/[^A-Za-z'-]/g, '');
    if (!word) {
      var aria = pop.getAttribute('aria-label') || '';
      var m = aria.match(/([A-Za-z][A-Za-z'-]{1,28})/);
      word = m ? m[1] : '';
    }
    if (!word) return;
    var lists = Object.keys(getWordLists());
    var bar = D.createElement('div');
    bar.className = 'v65-wt-save v65-row';
    bar.innerHTML =
      '<select class="v65-in" id="v65WtListSel">' +
        lists.map(function (ln) { return '<option value="' + esc(ln) + '">' + esc(ln) + '</option>'; }).join('') +
      '</select>' +
      '<button type="button" class="v65-mini-btn is-pri" data-v65l-wt-save="' + esc(word) + '">+ เก็บคำ</button>';
    pop.appendChild(bar);
  }

  /* #48 Clean Collapsible Backup Center on Profile & Settings + SFX Volume */
  function enhanceBackupAndAudio(root) {
    if (W.STUDIO_PAGE !== 'profile' && W.STUDIO_PAGE !== 'settings') return;
    if (root.querySelector('.v65-backup-bar')) return;
    var vol = (W.TGAT1Sound && typeof W.TGAT1Sound.getVolume === 'function') ? Math.round(W.TGAT1Sound.getVolume() * 100) : 70;
    var box = D.createElement('details');
    box.className = 'v65-drawer v65-backup-bar';
    box.innerHTML =
      '<summary class="v65-drawer-sum">💾 สำรองข้อมูล (Export / Merge-Replace) &amp; เสียงเอฟเฟกต์</summary>' +
      '<div class="v65-drawer-body"><div class="v65-row">' +
        '<button type="button" class="v65-mini-btn is-pri" data-v65l-bcenter="1">💾 เปิดศูนย์สำรองข้อมูล</button>' +
        '<button type="button" class="v65-mini-btn" data-v65l-export="1">⬇️ ส่งออกด่วน (.json)</button>' +
        '<label class="v65-mini-btn v65-file-lbl">⬆️ นำเข้า (.json)<input type="file" accept="application/json" data-v65l-import="1" hidden/></label>' +
        '<label class="v65-sfx-lbl">🔊 เสียงเอฟเฟกต์ <input type="range" min="0" max="100" value="' + vol + '" data-v65l-sfx="1"/> <span>' + vol + '%</span></label>' +
      '</div></div>';
    root.appendChild(box);
  }

  /* Bookmark button injected onto quiz cards */
  function enhanceQuizBookmark(root) {
    var tools = root.querySelector('.v65-qtools');
    if (!tools || tools.querySelector('[data-v65l-bm-cur]')) return;
    var run = W.__VLT_RUN__ || (typeof VLT_RUN !== 'undefined' ? VLT_RUN : null);
    var q = run && run.qs && run.qs[run.index];
    if (!q) return;
    var isBm = getBookmarks().indexOf(q.id) >= 0;
    var btn = D.createElement('button');
    btn.type = 'button';
    btn.className = 'v65-mini-btn';
    btn.setAttribute('data-v65l-bm-cur', q.id);
    btn.textContent = isBm ? '🔖 คั่นหน้าแล้ว' : '🔖 คั่นหน้าข้อนี้';
    tools.insertBefore(btn, tools.firstChild);
  }

  function onRender() {
    installSRSCapHook();
    var app = D.getElementById('app');
    if (!app) return;
    enhanceVocabScreen(app);
    enhanceGrammarScreen(app);
    enhanceGameScreen(app);
    enhanceBackupAndAudio(app);
    enhanceQuizBookmark(app);
  }

  /* Graceful Media Fallback for broken images/audio */
  D.addEventListener('error', function (e) {
    var el = e.target;
    if (!el || !el.tagName) return;
    if (el.tagName === 'IMG' && !el.getAttribute('data-v65-fb')) {
      el.setAttribute('data-v65-fb', '1');
      el.alt = el.alt || 'ไม่สามารถโหลดภาพได้ขณะออฟไลน์';
      el.classList.add('v65-img-fb');
    } else if (el.tagName === 'AUDIO' && !el.getAttribute('data-v65-fb')) {
      el.setAttribute('data-v65-fb', '1');
      toast('โหลดไฟล์เสียงไม่สำเร็จ — ระบบพร้อมใช้เสียงสังเคราะห์แทน');
    }
  }, true);

  /* Capture phase click for Flashcard Undo (#2) & Daily3 auto-tick (#6) & Word-Tap enhance (#34) */
  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest('[data-fn="studioFlashMark"]')) {
      captureFlashSnapshot();
      bumpDaily3('vocab', 1);
    }
    if (t.closest('[data-rr-pick]') || t.closest('.vault-option')) {
      bumpDaily3('conv', 1);
    }
    setTimeout(enhanceWordTapPopup, 60);
  }, true);

  /* Delegated input/change handlers */
  D.addEventListener('input', function (e) {
    var t = e.target;
    if (!t) return;
    if (t.id === 'v65VocabQ') {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        vocabState.q = t.value;
        vocabState.limit = 60;
        renderVocabResults();
      }, 160);
      return;
    }
    if (t.hasAttribute && t.hasAttribute('data-v65l-sfx')) {
      var pct = Math.max(0, Math.min(100, Number(t.value) || 0));
      if (W.TGAT1Sound && typeof W.TGAT1Sound.setVolume === 'function') W.TGAT1Sound.setVolume(pct / 100);
      var lbl = t.nextElementSibling;
      if (lbl) lbl.textContent = pct + '%';
    }
  });

  D.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !t.hasAttribute) return;
    if (t.id === 'v65LoopSrc') {
      stopAudioLoop();
      openAudioLoop(t.value);
      return;
    }
    if (t.hasAttribute('data-v65l-d3')) {
      toggleDaily3(t.getAttribute('data-v65l-d3'));
      return;
    }
    if (t.hasAttribute('data-v65l-import') && t.files && t.files[0]) {
      importFullBackup(t.files[0]);
      t.value = '';
    }
  });

  /* Delegated click handler (0 inline on*=) */
  D.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest('[data-v65l-close]') || t.id === 'v65LabModal') { closeModal(); return; }
    if (t.closest('[data-v65l-vexp]')) { openSmartVocabExplorer(); return; }
    var posB = t.closest('[data-v65l-pos]');
    if (posB) { vocabState.pos = posB.getAttribute('data-v65l-pos'); vocabState.limit = 60; openSmartVocabExplorer(); return; }
    var lvlB = t.closest('[data-v65l-lvl]');
    if (lvlB) { vocabState.level = lvlB.getAttribute('data-v65l-lvl'); vocabState.limit = 60; openSmartVocabExplorer(); return; }
    var catB = t.closest('[data-v65l-cat]');
    if (catB) { vocabState.cat = catB.getAttribute('data-v65l-cat'); vocabState.limit = 60; openSmartVocabExplorer(); return; }
    if (t.closest('[data-v65l-freq]')) { vocabState.freq = !vocabState.freq; vocabState.limit = 60; openSmartVocabExplorer(); return; }
    var listB = t.closest('[data-v65l-list]');
    if (listB) { vocabState.list = listB.getAttribute('data-v65l-list'); vocabState.limit = 60; openSmartVocabExplorer(); return; }
    if (t.closest('[data-v65l-more]')) { vocabState.limit += 60; renderVocabResults(); return; }
    var addW = t.closest('[data-v65l-addw]');
    if (addW) { addWordToList(addW.getAttribute('data-v65l-listname') || 'ศัพท์เตรียมสอบ', addW.getAttribute('data-v65l-addw')); return; }
    var wtSave = t.closest('[data-v65l-wt-save]');
    if (wtSave) {
      var sel = D.getElementById('v65WtListSel');
      addWordToList(sel ? sel.value : 'ศัพท์เตรียมสอบ', wtSave.getAttribute('data-v65l-wt-save'));
      return;
    }
    if (t.closest('[data-v65l-newlist]')) {
      var inp = D.getElementById('v65NewListName');
      createWordList(inp ? inp.value : '');
      openSmartVocabExplorer();
      return;
    }
    var renB = t.closest('[data-v65l-renlist]');
    if (renB) {
      var rin = D.getElementById('v65NewListName');
      if (rin && rin.value.trim()) { renameWordList(renB.getAttribute('data-v65l-renlist'), rin.value.trim()); openSmartVocabExplorer(); }
      else toast('พิมพ์ชื่อใหม่ในช่องด้านบนก่อนกดเปลี่ยนชื่อ');
      return;
    }
    var delB = t.closest('[data-v65l-dellist]');
    if (delB) { deleteWordList(delB.getAttribute('data-v65l-dellist')); openSmartVocabExplorer(); return; }

    if (t.closest('[data-v65l-loop-open]')) { openAudioLoop(); return; }
    var lp = t.closest('[data-v65l-loop]');
    if (lp) {
      if (lp.getAttribute('data-v65l-loop') === 'start') { loopActive = true; stepAudioLoop(); }
      else stopAudioLoop();
      return;
    }
    if (t.closest('[data-v65l-bed-open]')) { openBedtimeFlash(); return; }
    if (t.closest('[data-v65l-bed-rev]')) { bedState.rev = true; renderBedtimeFlash(); return; }
    var bedM = t.closest('[data-v65l-bed-mark]');
    if (bedM) {
      var curB = bedState.list[bedState.idx];
      if (curB) syncVocabToSRS(curB.w, bedM.getAttribute('data-v65l-bed-mark') === '1');
      bumpDaily3('vocab', 1);
      bedState.idx++; bedState.rev = false;
      renderBedtimeFlash();
      return;
    }
    if (t.closest('[data-v65l-dict-open]')) { openWeakDictation(); return; }
    if (t.closest('[data-v65l-dict-say]')) { var cD = dictState.list[dictState.idx]; if (cD) speakWordEn(cD.w); return; }
    if (t.closest('[data-v65l-dict-hint]')) {
      var di = D.getElementById('v65DictIn');
      var ans = di && di.getAttribute('data-ans');
      if (di && ans) { di.value = ans.slice(0, Math.min(ans.length, (di.value || '').length + 1)); di.focus(); }
      return;
    }
    if (t.closest('[data-v65l-dict-check]')) {
      var di2 = D.getElementById('v65DictIn');
      var curD = dictState.list[dictState.idx];
      if (di2 && curD) {
        var okD = di2.value.trim().toLowerCase() === String(curD.w).toLowerCase();
        syncVocabToSRS(curD.w, okD);
        if (okD) { dictState.score++; dictState.fb = '✓ ถูกต้อง! "' + esc(curD.w) + '"'; }
        else dictState.fb = '✕ คำที่ถูกคือ "' + esc(curD.w) + '"';
        dictState.idx++;
        setTimeout(function () { dictState.fb = ''; renderWeakDictation(); }, 750);
        renderWeakDictation();
      }
      return;
    }

    if (t.closest('[data-v65l-rev]')) {
      var nr = !lsGet(K.flashRev, false);
      lsSet(K.flashRev, nr);
      t.closest('[data-v65l-rev]').textContent = '🔄 แฟลชการ์ดกลับด้าน (ไทย→EN): ' + (nr ? 'เปิด' : 'ปิด');
      toast(nr ? 'สลับแฟลชการ์ดเป็น ไทย → อังกฤษ แล้ว' : 'สลับแฟลชการ์ดเป็น อังกฤษ → ไทย แล้ว');
      if (typeof W.studioRenderFlash === 'function' && D.querySelector('#app .st-flash')) W.studioRenderFlash();
      return;
    }
    if (t.closest('[data-v65l-rev-show]')) {
      e.stopPropagation();
      var fw = D.querySelector('#app .st-flash-word');
      if (fw) fw.classList.add('is-revealed');
      t.closest('[data-v65l-rev-show]').remove();
      return;
    }
    if (t.closest('[data-v65l-cap]')) {
      var opts = [15, 25, 40, 0];
      var cur = lsGet(K.srsCap, 25);
      var next = opts[(opts.indexOf(cur) + 1) % opts.length];
      lsSet(K.srsCap, next);
      t.closest('[data-v65l-cap]').textContent = '🎯 เพดานทวน/วัน: ' + (next === 0 ? 'ไม่จำกัด' : next + ' คำ');
      toast(next === 0 ? 'ปลดเพดานทวนศัพท์รายวันแล้ว' : 'ตั้งเพดานทวนศัพท์สูงสุด ' + next + ' คำ/วันแล้ว ✓');
      return;
    }
    if (t.closest('[data-v65l-undo]')) { undoLastFlashcard(); return; }

    if (t.closest('[data-v65l-timeline]')) { openTenseTimeline(); return; }
    var tBtn = t.closest('[data-v65l-tense]');
    if (tBtn) { openTenseTimeline(tBtn.getAttribute('data-v65l-tense')); return; }
    if (t.closest('[data-v65l-dt-open]')) { openDecisionTree('start'); return; }
    var dtB = t.closest('[data-v65l-dt]');
    if (dtB) { openDecisionTree(dtB.getAttribute('data-v65l-dt')); return; }
    if (t.closest('[data-v65l-pv-open]')) { openPhrasalLab(); return; }
    var pvR = t.closest('[data-v65l-pv-root]');
    if (pvR) { openPhrasalLab(pvR.getAttribute('data-v65l-pv-root')); return; }
    if (t.closest('[data-v65l-pv-drill]')) { startPhrasalDrill(); return; }
    if (t.closest('[data-v65l-wf-open]')) { openWordFormDrill(); return; }
    if (t.closest('[data-v65l-syn-open]')) { openSynAntDrill(); return; }
    if (t.closest('[data-v65l-ctrap]')) { openConnectorTrapDrill(); return; }

    if (t.closest('[data-v65l-err]') || t.closest('[data-v65l-err-restart]')) { openErrorSpotting(); return; }
    var ePick = t.closest('[data-v65l-err-pick]');
    if (ePick) {
      var pick = Number(ePick.getAttribute('data-v65l-err-pick'));
      errState.picked = pick;
      if (pick === errState.list[errState.idx].err) errState.score++;
      renderErrorSpotting();
      return;
    }
    if (t.closest('[data-v65l-err-next]')) { errState.idx++; errState.picked = -1; renderErrorSpotting(); return; }
    if (t.closest('[data-v65l-prep]')) { startQuickDrill('⚡ บุพบทออกสอบบ่อย 10 ข้อ', PREP_QS); return; }
    if (t.closest('[data-v65l-trans]')) { startQuickDrill('⚡ คำเชื่อมออกสอบบ่อย 10 ข้อ', TRANS_QS); return; }
    if (t.closest('[data-v65l-idiom-game]')) { startIdiomMatch(); return; }
    if (t.closest('[data-v65l-conn-game]')) { startConnectorDash(); return; }
    if (t.closest('[data-v65l-uns-start]')) { startSentenceUnscramble(); return; }
    var upk = t.closest('[data-v65l-uns-pick]');
    if (upk) {
      var ui = Number(upk.getAttribute('data-v65l-uns-pick'));
      var tok = unsState.pool.splice(ui, 1)[0];
      if (tok) unsState.picked.push(tok);
      renderUnscramble();
      return;
    }
    var uun = t.closest('[data-v65l-uns-unpick]');
    if (uun) {
      var uui = Number(uun.getAttribute('data-v65l-uns-unpick'));
      var tok2 = unsState.picked.splice(uui, 1)[0];
      if (tok2) unsState.pool.push(tok2);
      renderUnscramble();
      return;
    }
    if (t.closest('[data-v65l-uns-reset]')) {
      unsState.pool = unsState.pool.concat(unsState.picked);
      unsState.picked = [];
      renderUnscramble();
      return;
    }
    if (t.closest('[data-v65l-uns-check]')) {
      var targetS = unsState.list[unsState.idx].tokens.join(' ');
      var builtS = unsState.picked.map(function (x) { return x.text; }).join(' ');
      unsState.checked = true;
      if (builtS === targetS) unsState.score++;
      renderUnscramble();
      return;
    }
    if (t.closest('[data-v65l-uns-next]')) { unsState.idx++; loadUnscrambleItem(); return; }

    var glvl = t.closest('[data-v65l-glvl]');
    if (glvl) {
      var nl = setGameLevel(glvl.getAttribute('data-v65l-glvl'));
      D.querySelectorAll('[data-v65l-glvl]').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-v65l-glvl') === nl); });
      toast('ตั้งระดับความยากเกมเป็น: ' + (nl === 'all' ? 'ผสมทุกระดับ' : 'ระดับ ' + nl) + ' ✓');
      return;
    }

    var qdA = t.closest('[data-v65l-qd-ans]');
    if (qdA) {
      var p = Number(qdA.getAttribute('data-v65l-qd-ans'));
      var curQ = qDrill.list[qDrill.idx];
      var isOk = p === curQ.a;
      if (isOk) qDrill.score++;
      else qDrill.missed.push(curQ);
      if (curQ && curQ.word) syncVocabToSRS(curQ.word, isOk);
      qDrill.idx++;
      renderQuickDrill();
      return;
    }
    if (t.closest('[data-v65l-retry-missed]')) { startQuickDrill('🔁 ทวนข้อที่พลาด', qDrill.missed); return; }
    if (t.closest('[data-v65l-mb]')) { openMistakeBoxPro('all'); return; }
    var mbTab = t.closest('[data-v65l-mb-tab]');
    if (mbTab) { openMistakeBoxPro(mbTab.getAttribute('data-v65l-mb-tab')); return; }
    var mbPass = t.closest('[data-v65l-mb-pass]');
    if (mbPass) {
      var id = mbPass.getAttribute('data-v65l-mb-pass');
      var st = getState();
      if (st && st.missed && st.missed[id]) {
        var prev = st.missed[id];
        var nextG = (prev && typeof prev === 'object' ? (prev.grad || 0) : 0) + 1;
        if (nextG >= 2) { delete st.missed[id]; toast('จบการซ่อม 2/2 วัน — ปลดข้อนี้จากกล่องซ่อมแล้ว 🎉'); }
        else { st.missed[id] = { count: prev.count || 1, grad: nextG, at: Date.now() }; toast('ซ่อมผ่าน 1/2 วัน — มาทวนอีก 1 วันจะปลดออก'); }
        bumpDaily3('fix', 1);
        if (typeof W.VLT_save === 'function') W.VLT_save();
        openMistakeBoxPro('all');
      }
      return;
    }
    if (t.closest('[data-v65l-bm]')) { openBookmarks(); return; }
    var bmCur = t.closest('[data-v65l-bm-cur]');
    if (bmCur) {
      var added = toggleBookmark(bmCur.getAttribute('data-v65l-bm-cur'));
      bmCur.textContent = added ? '🔖 คั่นหน้าแล้ว' : '🔖 คั่นหน้าข้อนี้';
      return;
    }
    var unbm = t.closest('[data-v65l-unbm]');
    if (unbm) { toggleBookmark(unbm.getAttribute('data-v65l-unbm')); openBookmarks(); return; }
    if (t.closest('[data-v65l-zen]')) {
      var z = toggleZenMode();
      t.closest('[data-v65l-zen]').textContent = '🌿 Zen Mode: ' + (z ? 'เปิด' : 'ปิด');
      return;
    }
    if (t.closest('[data-v65l-freeze]')) { useStreakFreeze(); return; }
    var stBtn = t.closest('[data-v65l-starter]');
    if (stBtn) {
      var ta = D.querySelector('#app textarea:not(#askAiInput)');
      if (ta) { ta.value = stBtn.getAttribute('data-v65l-starter') + ta.value; ta.focus(); }
      return;
    }
    if (t.closest('[data-v65l-letter-hint]')) {
      var inp = D.querySelector('.v60-spell-row input');
      var ans = (inp && inp.getAttribute('data-ans')) || ((D.querySelector('.st-flash-word') || {}).textContent || '').trim();
      if (inp && ans) {
        var nextLen = Math.min(ans.length, (inp.value || '').length + 1);
        inp.value = ans.slice(0, nextLen);
        inp.focus();
      } else toast('แตะที่ช่องพิมพ์แล้วลองสะกดคำ');
      return;
    }
    if (t.closest('[data-v65l-bcenter]')) { openBackupCenter(); return; }
    if (t.closest('[data-v65l-export]')) { exportFullBackup(); return; }
    var impDo = t.closest('[data-v65l-imp-do]');
    if (impDo && pendingBackupObj) {
      var okImp = applyBackupImport(pendingBackupObj, impDo.getAttribute('data-v65l-imp-do'));
      pendingBackupObj = null;
      closeModal();
      if (okImp) {
        toast('นำเข้าข้อมูลสำเร็จ ✓ กำลังรีเฟรชหน้า...');
        setTimeout(function () { W.location.reload(); }, 800);
      }
    }
  });

  function boot() {
    installSRSCapHook();
    if (W.TGAT1RenderBus && W.TGAT1RenderBus.on) W.TGAT1RenderBus.on(onRender);
    onRender();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  W.TGAT1V65Labs = Object.freeze({
    version: '65.1.0',
    polysemy: POLYSEMY,
    collocations: COLLOCATIONS,
    tenses: TENSES,
    errorItems: ERROR_ITEMS,
    phrasalGroups: PHRASAL_GROUPS,
    unscrambleItems: UNSCRAMBLE_ITEMS,
    searchVocabRanked: searchVocabRanked,
    openSmartVocabExplorer: openSmartVocabExplorer,
    createWordList: createWordList,
    renameWordList: renameWordList,
    deleteWordList: deleteWordList,
    addWordToList: addWordToList,
    openAudioLoop: openAudioLoop,
    openBedtimeFlash: openBedtimeFlash,
    openWeakDictation: openWeakDictation,
    openErrorSpotting: openErrorSpotting,
    openTenseTimeline: openTenseTimeline,
    openPhrasalLab: openPhrasalLab,
    openWordFormDrill: openWordFormDrill,
    openSynAntDrill: openSynAntDrill,
    openDecisionTree: openDecisionTree,
    openConnectorTrapDrill: openConnectorTrapDrill,
    startIdiomMatch: startIdiomMatch,
    startConnectorDash: startConnectorDash,
    startSentenceUnscramble: startSentenceUnscramble,
    openMistakeBoxPro: openMistakeBoxPro,
    toggleBookmark: toggleBookmark,
    openBookmarks: openBookmarks,
    toggleZenMode: toggleZenMode,
    isZenMode: isZenMode,
    getGameLevel: getGameLevel,
    setGameLevel: setGameLevel,
    recordGameRun: recordGameRun,
    getGameHistory: getGameHistory,
    syncVocabToSRS: syncVocabToSRS,
    undoLastFlashcard: undoLastFlashcard,
    installSRSCapHook: installSRSCapHook,
    getDaily3: getDaily3,
    bumpDaily3: bumpDaily3,
    useStreakFreeze: useStreakFreeze,
    openBackupCenter: openBackupCenter,
    applyBackupImport: applyBackupImport,
    exportFullBackup: exportFullBackup,
    onRender: onRender
  });
})();
