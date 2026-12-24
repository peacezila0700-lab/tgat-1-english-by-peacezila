/* ============================================================================
   TGAT1 English Studio — Human Craft Module (v58.1)
   Pure, decoupled, CSP-safe human-crafted study companions:
   - 50 Chapter Tutor Memory Hooks ("ทริคจำพี่ติว")
   - Time-of-day & nickname-aware greetings + varied answer feedback
   - Personal Notes & Bookmarks ("สมุดจดของฉัน")
   - 5-Minute Gentle Review ("วันเหนื่อย · ขอ 5 นาทีพอ")
   - Exam Day Playbook ("คู่มือเอาตัวรอดในห้องสอบจริง")
   - TTS Speed (0.85x / 1.0x / 1.15x) & Accent (US / UK) controller
   - World 1–5 Milestone Celebration & Honest Maker's Note
   - Distractor length-balance ranker
   ============================================================================ */
(function (root) {
  'use strict';
  var W = (typeof window !== 'undefined') ? window : (root || {});
  var D = (typeof document !== 'undefined') ? document : null;

  var NOTES_KEY = 'tgat1_human_notes_v1';
  var TTS_KEY = 'tgat1_tts_prefs_v1';
  var MILESTONE_SEEN_KEY = 'tgat1_world_seen_v1';

  /* ------------------------------------------------------------ safe storage */
  function readJson(key, fallback) {
    try {
      if (!W.localStorage) return fallback;
      var raw = W.localStorage.getItem(key);
      if (!raw) return fallback;
      var obj = JSON.parse(raw);
      return (obj && typeof obj === 'object') ? obj : fallback;
    } catch (_) {
      return fallback;
    }
  }
  function writeJson(key, val) {
    try {
      if (W.localStorage) W.localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (_) {
      return false;
    }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ------------------------------------------------------------ 1. 28 Chapter Tutor Hooks (4 Phases × 7) */
  var CHAPTER_HOOKS = Object.freeze({
    1: 'ประโยคยาวแค่ไหน ให้ขีดเส้นใต้กริยาแท้ก่อนเสมอ ถ้าประโยคยังไม่มีกริยาแท้ ห้ามเลือก V-ing หรือ to V.1 เด็ดขาด',
    2: 'อย่าเพิ่งแปลทั้งประโยค ให้มอง 2 คำหน้า–หลังช่องว่างก่อน: "the ___ of" ใส่ Noun (-tion/-ment), "very ___" ใส่ Adj (-ive/-ous) ตัดได้ทันที 2 ช้อยส์',
    3: 'นามนับไม่ได้ที่ออกบ่อยคือ information, advice, equipment, research (ห้ามเติม s) · ส่วน -ed คือคนรู้สึก, -ing คือสิ่งนั้นน่า...',
    4: 'in เดือนปี · on วัน/วันที่ · at เวลาเป๊ะ — และจำ 3 กับดักแปลไทย: discuss ไม่มี about · marry ไม่มี with · borrow (ยืมมา) vs lend (ให้ยืม)',
    5: 'Present Simple คือกิจวัตร/ตารางเวลา · "used to + V.1" = เคยทำในอดีต แต่ "be/get used to + V-ing" = ชินกับสิ่งนั้นแล้ว อย่าสลับกัน',
    6: 'เจอ "A of B" ให้ตัด "of B" ทิ้งในใจแล้วดูกริยาตาม A เสมอ · หลัง Modal (would/could/should/must) ใช้ V.1 ล้วนไม่ผันและไม่ใส่ to',
    7: 'ประกาศ/อีเมล/โฆษณาให้ทำก่อนในพาร์ท Reading: กวาดตาหาตัวเลข วันที่ ข้อยกเว้น (except/unless) และช่องทางติดต่อ จบไวใน 4 นาที',
    8: 'since + จุดเริ่ม, for + ช่วงเวลา → Present Perfect · หลังคำบอกเวลาอนาคต (when, before, until, as soon as) ห้ามใส่ will เด็ดขาด',
    9: 'ประธานเป็น "สิ่งของ/นโยบาย/รายงาน" มักทำกริยาเองไม่ได้ ให้เล็ง Passive (be + V.3) ก่อน และเช็กว่าหลังช่องไม่มีกรรมตรง',
    10: 'เห็น than นึกถึงขั้นกว่า ห้ามซ้อน "more better" · กลุ่มติด V-ing ที่ออกทุกปี: enjoy, avoid, suggest, consider และหลัง Preposition (รวม look forward to!)',
    11: 'Noun Clause (what/that/whether + S + V) เป็นก้อนคำนามก้อนเดียว · ข้อ Pronoun Reference (it/they/this/such) ให้ย้อนอ่านแค่ 1–2 ประโยคก่อนหน้า',
    12: 'หน้าช่องมีจุลภาค (,) ห้ามใช้ that · หลังช่องเป็นนามเจ้าของ (___ proposal) ใส่ whose · ประโยคยาวขึ้นต้นด้วย V-ing/V.3 เช็กประธานหลังคอมม่าว่าทำเองหรือถูกทำ',
    13: 'เจอ "Would you mind...?" ถ้ายินดีให้ตอบเชิงปฏิเสธว่า "Not at all / Of course not" อย่าเผลอตอบ Yes! และอ่านท่อนหลังช่องว่างในบทสนทนาเสมอ',
    14: 'ผ่า Text Completion ไวใน 5 วิ: เช็ก POS → เช็ก SVA/Tense → เช็ก Active/Passive → ค่อยแปลความหมายเฉพาะ 2 ช้อยส์ที่เหลือ',
    15: 'จับคู่คำเชื่อมให้ตรงคู่ (both...and, either...or) · unless = if...not ห้ามปฏิเสธซ้ำ · If-Clause ห้ามใส่ will ในฝั่ง If เด็ดขาด',
    16: 'Although + ประโยค (S+V) · Despite + คำนาม/V-ing (ห้ามมี of!) · However ต้องมีเครื่องหมายวรรคตอนคั่น — คำเชื่อมตัวเดียวช่วยได้ทั้ง 3 พาร์ท',
    17: 'ไม่รู้จักศัพท์ในข้อสอบอย่าตกใจ ให้อ่านประโยคหน้า–หลังหาคำเชื่อมเทียบ (but = ตรงข้าม, such as = ตัวอย่าง) และจำ Collocation อย่าง make a decision, heavy rain',
    18: 'เวลา 4 ช้อยส์ดูคล้ายกัน ให้แยกขั้วบวก/ลบก่อน เช่น surge (+) vs plummet/dwindle (-) ตัดได้ทันที 2–3 ข้อแม้ไม่รู้ทุกคำ',
    19: 'คำง่ายที่ออกความหมายรองบ่อย: address (แก้ปัญหา), measure (มาตรการ), conduct (ดำเนินการ) · สำนวนสั้นต้องจำขาด: Tell me about it (จริงที่สุด), Beats me (ไม่รู้เลย)',
    20: 'บทความวิทย์และสิ่งแวดล้อมเดินตามโครง ปัญหา → สาเหตุ → ผลกระทบ → ทางแก้ · เรียงประโยคให้หาตัวเปิด (ไม่มี this/they/however) กับตัวปิดก่อนเสมอ',
    21: 'บทความจิตวิทยา/เทคฯ มักเทียบ 2 กลุ่ม ระวังช้อยส์สลับกลุ่ม · จำ 4 ตัวหลอกคนไทย: discuss ไม่มี about · despite ไม่มี of · although ห้ามคู่ but · suggest + V-ing',
    22: 'ข้อสอบจริงแทบไม่ลอกคำจากบทความตรงๆ แต่จะเปลี่ยนคำ (Paraphrase) เช่น "cut down on" เป็น "reduce" ให้เทียบความหมายไม่ใช่หน้าตาคำ',
    23: 'ข้อ Tone & Attitude ให้ดูคำคุณศัพท์/กริยาวิเศษณ์ของคนเขียน: ชมด้วยเตือนด้วย = cautious, ไม่เชื่อ = skeptical, ชี้ปัญหา = concerned',
    24: 'ฝึกถามว่า "ช้อยส์นี้ผิดเพราะอะไร" (ผิดชนิดคำ / ผิดกริยา / ผิดโทน / ข้อมูลสุดโต่งอย่าง always, never, only) จะตัดช้อยส์ไวขึ้นเกือบเท่าตัว',
    25: 'เวลาเหลือ 2 ช้อยส์สูสีกัน ให้ถามตัวเองว่า "คำไหนตรงกับหลักฐานในประโยคเป๊ะที่สุดโดยไม่ต้องเดาเพิ่ม" แล้วเชื่อมือแรกของตัวเอง',
    26: 'บทสนทนายาว 5 ช่องว่างให้อ่านบริบทหัว–ท้ายก่อนเสมอ เช็กความสัมพันธ์ผู้พูด (เพื่อน vs หัวหน้า) เพื่อเลือกระดับความสุภาพให้พอดี',
    27: 'ในห้องสอบจริง 60 ข้อ 60 นาที: ตั้งเป้าจบ Speaking 30 ข้อใน 22 นาที เพื่อเหลือเวลาหายใจให้ Cloze กับ Reading 35 นาทีเต็ม',
    28: 'ในห้องสอบจริง 60 ข้อ 60 นาที: ตั้งเป้าจบ Speaking 30 ข้อใน 22 นาที เพื่อเหลือเวลาหายใจให้ Cloze กับ Reading 35 นาทีเต็ม แล้วทวนอีก 3 นาที',
    29: 'วันซ่อมจุดอ่อนส่วนตัวไม่ต้องอ่านเรื่องใหม่ ให้ไล่เก็บเฉพาะสมุดข้อผิด ศัพท์ที่ยังลังเล และข้อที่เคยมั่นใจแต่ตอบผิดให้แม่น 100%',
    30: 'วันไฟนอลบอสทำเสมือนสอบจริง 60 ข้อ 60 นาที จับเวลาจริง ไม่เปิดเฉลยระหว่างทำ จบแล้วดูคะแนนรายพาร์ทและภูมิใจกับแผน 30 วันนี้ได้เลย'
  });

  function getChapterHook(chapterNo) {
    var n = Math.max(1, Math.min(30, Number(chapterNo) || 1));
    return CHAPTER_HOOKS[n] || CHAPTER_HOOKS[1];
  }

  /* ------------------------------------------------------------ 2. 4 Phase Themes & Milestones */
  var WORLD_THEMES = Object.freeze({
    w1: { id: 'w1', num: 1, name: 'เฟส 1 · ปูฐานโครงสร้างและ Question–Response', accent: '#2563eb', cheer: 'ผ่านครบเฟส 1 (วันที่ 1–7) แล้ว! ฐานโครงสร้างประโยคกับ Question–Response แน่นขึ้นเยอะ พร้อมลุยเฟส 2 ต่อได้เลย' },
    w2: { id: 'w2', num: 2, name: 'เฟส 2 · Speaking 50% และไวยากรณ์ Cloze', accent: '#0d9488', cheer: 'เก็บครบเฟส 2 (วันที่ 8–15) แล้ว! ทั้ง Speaking ครึ่งสนามและไวยากรณ์ Cloze อยู่ในมือแล้วนะ' },
    w3: { id: 'w3', num: 3, name: 'เฟส 3 · คำเชื่อม ศัพท์ใช้จริง และ Reading', accent: '#d97706', cheer: 'ครบเฟส 3 (วันที่ 16–22) แล้ว! ตอนนี้ทั้งคำเชื่อม ศัพท์ความหมายรอง และบทความจริงทุกแนวไม่น่ากลัวแล้ว' },
    w4: { id: 'w4', num: 4, name: 'เฟส 4 · ปราบกับดัก ซ่อมจุดอ่อน และสนามสอบจริง', accent: '#e11d48', cheer: 'สุดยอดมาก! ลุยครบทั้ง 4 เฟส 30 วันแล้ว พร้อมเข้าห้องสอบ TGAT1 จริงอย่างมั่นใจเลย' }
  });

  function getCompletedWorldMilestones(hubState, labDone, env) {
    var E = env || W;
    var v57 = E.TGAT1HubV57;
    if (!v57 || typeof v57.getAllChapters !== 'function') return [];
    var units = (hubState && hubState.units) || {};
    var v57St = (typeof v57.getState === 'function') ? v57.getState() : {};
    var chDone = v57St.chapterDone || {};
    var labs = labDone || v57St.labDone || {};
    var all = v57.getAllChapters(E);
    var completed = [];
    ['w1', 'w2', 'w3', 'w4'].forEach(function (wid) {
      var list = all.filter(function (c) { return c.worldId === wid; });
      if (!list.length) return;
      var doneCount = list.filter(function (c) {
        if (chDone[String(c.n)] && chDone[String(c.n)].done) return true;
        if (labs[String(c.n)] && labs[String(c.n)].done) return true;
        return Boolean(c.coreUnit && units[c.coreUnit] && units[c.coreUnit].st === 'done');
      }).length;
      if (doneCount === list.length) {
        completed.push(WORLD_THEMES[wid]);
      }
    });
    return completed;
  }

  function isMilestoneDismissed(wid) {
    var seen = readJson(MILESTONE_SEEN_KEY, {});
    return Boolean(seen[wid]);
  }
  function dismissMilestone(wid) {
    var seen = readJson(MILESTONE_SEEN_KEY, {});
    seen[wid] = Date.now();
    writeJson(MILESTONE_SEEN_KEY, seen);
  }

  /* ------------------------------------------------------------ 3. Time-of-day Greeting & Human Feedback */
  function getHumanGreeting(profile, daysLeft, hourOverride) {
    var h = (typeof hourOverride === 'number' && !isNaN(hourOverride)) ? hourOverride : new Date().getHours();
    var name = (profile && profile.name) ? String(profile.name).trim() : '';
    var sal;
    if (h >= 5 && h < 11) sal = 'อรุณสวัสดิ์';
    else if (h >= 11 && h < 16) sal = 'สวัสดีตอนบ่าย';
    else if (h >= 16 && h < 21) sal = 'สวัสดีตอนเย็น';
    else sal = 'ยังซ้อมอยู่เหรอ';

    var headline = name ? (sal + ' ' + name) : sal;
    var sub;
    if (h >= 22 || h < 5) {
      sub = 'ดึกแล้วเก็บแค่รอบสั้นๆ 5–10 นาทีแล้วพักผ่อนนะ สมองจำได้ดีตอนได้นอนพอ';
    } else if (typeof daysLeft === 'number' && daysLeft <= 7) {
      sub = 'โค้งสุดท้ายแล้ว ทวนเฉพาะจุดที่เคยผิดกับคำที่ยังลังเลก็พอ ใจเย็นๆ นะ';
    } else if (typeof daysLeft === 'number' && daysLeft <= 30) {
      sub = 'เหลืออีก ' + daysLeft + ' วัน เน้นเก็บวันละนิดให้สม่ำเสมอ คะแนนขยับแน่นอน';
    } else if (h >= 5 && h < 11) {
      sub = 'สมองตอนเช้ากำลังโล่ง ลองเก็บสักบทหรือทวนศัพท์ 5 นาทีก่อนเริ่มวันไหม';
    } else {
      sub = 'วันนี้พร้อมแค่ไหนก็ฝึกเท่านั้น จะลุยเต็มบทหรือเก็บ 5 นาทีสั้นๆ ก็ได้หมด';
    }
    return { headline: headline, sub: sub, period: h < 11 ? 'morning' : h < 16 ? 'afternoon' : h < 21 ? 'evening' : 'night' };
  }

  var OK_FAST = [
    'คมมาก ตอบไวและแม่นเลย',
    'เป๊ะ! มองจุดออกสอบขาดเลยข้อนี้',
    'ดีมาก จับจังหวะได้เร็วมาก'
  ];
  var OK_STREAK = [
    'ติดเครื่องแล้ว! ถูกติดกัน {s} ข้อรวด',
    'กำลังมือขึ้นเลย ถูกต่อเนื่อง {s} ข้อแล้ว',
    'นิ่งมาก ถูกติดกัน {s} ข้อแล้วนะ'
  ];
  var OK_CALM = [
    'ถูกต้องครับ ค่อยๆ อ่านแล้วชัวร์แบบนี้ดีแล้ว',
    'แม่นมาก เก็บจุดนี้เข้าคลังได้เลย',
    'ใช่เลย ข้อนี้ไม่หลงทาง',
    'ดีเลย จับคำใบ้ตรงจุดเป๊ะ'
  ];
  var MISS_CALM = [
    'ไม่เป็นไร ข้อนี้หลอกเก่งเหมือนกัน ดูจุดสังเกตด้านล่างนะ',
    'เกือบได้แล้ว เก็บจุดนี้ไว้เจอรอบหน้าจะได้ไม่พลาดซ้ำ',
    'ข้อนี้คนพลาดกันเยอะ มาดูจุดตัดช้อยส์กันทีละนิด',
    'พลาดตอนนี้ดีกว่าพลาดในห้องสอบจริง จดทริคไว้เลย'
  ];

  function pickHumanFeedback(opts) {
    var o = opts || {};
    var seed = Math.abs(Number(o.seed != null ? o.seed : Date.now())) | 0;
    if (o.ok) {
      if ((o.streak | 0) >= 3) {
        return OK_STREAK[seed % OK_STREAK.length].replace('{s}', String(o.streak | 0));
      }
      if (typeof o.elapsedSec === 'number' && o.elapsedSec > 0 && o.elapsedSec <= 8) {
        return OK_FAST[seed % OK_FAST.length];
      }
      return OK_CALM[seed % OK_CALM.length];
    }
    return MISS_CALM[seed % MISS_CALM.length];
  }

  /* ------------------------------------------------------------ 4. Distractor Length-Balance Ranker */
  function rankDistractorsByLength(targetText, candidates) {
    var tgtLen = String(targetText || '').trim().length;
    if (!Array.isArray(candidates)) return [];
    return candidates.slice().sort(function (a, b) {
      var la = String(typeof a === 'string' ? a : (a && (a.text || a.th || a.w)) || '').trim().length;
      var lb = String(typeof b === 'string' ? b : (b && (b.text || b.th || b.w)) || '').trim().length;
      return Math.abs(la - tgtLen) - Math.abs(lb - tgtLen);
    });
  }

  /* ------------------------------------------------------------ 5. Personal Notes & Bookmarks */
  function loadNotesStore() {
    var s = readJson(NOTES_KEY, { items: {} });
    if (!s.items || typeof s.items !== 'object') s.items = {};
    return s;
  }
  function saveNotesStore(s) {
    return writeJson(NOTES_KEY, s);
  }
  function normKey(key) {
    return String(key || '').trim().toLowerCase().slice(0, 120);
  }
  function getNote(key) {
    var k = normKey(key);
    if (!k) return '';
    var entry = loadNotesStore().items[k];
    return (entry && entry.note) ? String(entry.note) : '';
  }
  function isBookmarked(key) {
    var k = normKey(key);
    if (!k) return false;
    var entry = loadNotesStore().items[k];
    return Boolean(entry && entry.pinned);
  }
  function setNote(key, text, meta) {
    var k = normKey(key);
    if (!k) return null;
    var s = loadNotesStore();
    var clean = String(text || '').trim().slice(0, 400);
    var prev = s.items[k] || {};
    var next = {
      key: k,
      label: (meta && meta.label) || prev.label || key,
      sub: (meta && meta.sub) || prev.sub || '',
      kind: (meta && meta.kind) || prev.kind || 'word',
      note: clean,
      pinned: Boolean(prev.pinned),
      updatedAt: Date.now()
    };
    if (!next.note && !next.pinned) delete s.items[k];
    else s.items[k] = next;
    saveNotesStore(s);
    return s.items[k] || null;
  }
  function toggleBookmark(key, meta) {
    var k = normKey(key);
    if (!k) return false;
    var s = loadNotesStore();
    var prev = s.items[k] || {};
    var pinned = !prev.pinned;
    var next = {
      key: k,
      label: (meta && meta.label) || prev.label || key,
      sub: (meta && meta.sub) || prev.sub || '',
      kind: (meta && meta.kind) || prev.kind || 'word',
      note: prev.note || '',
      pinned: pinned,
      updatedAt: Date.now()
    };
    if (!next.note && !next.pinned) delete s.items[k];
    else s.items[k] = next;
    saveNotesStore(s);
    return pinned;
  }
  function listNotebook() {
    var items = loadNotesStore().items;
    return Object.keys(items).map(function (k) { return items[k]; })
      .filter(function (x) { return x && (x.pinned || x.note); })
      .sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
  }

  function renderWordNoteBox(key, label, sub, kind) {
    var k = normKey(key);
    var note = getNote(k);
    var pinned = isBookmarked(k);
    return '<div class="hc-note" data-hc-note-wrap="' + esc(k) + '">' +
      '<div class="hc-note-head">' +
        '<b>สมุดจดส่วนตัว</b>' +
        '<button type="button" class="hc-pin-btn' + (pinned ? ' is-on' : '') + '" data-hc-pin="' + esc(k) + '" data-hc-label="' + esc(label || key) + '" data-hc-sub="' + esc(sub || '') + '" data-hc-kind="' + esc(kind || 'word') + '">' +
          (pinned ? 'บันทึกไว้แล้ว' : 'ปักหมุดคำนี้') +
        '</button>' +
      '</div>' +
      '<textarea class="hc-note-in" rows="2" placeholder="จดวิธีจำของตัวเอง หรือประโยคที่เคยเจอคำนี้…" data-hc-note-in="' + esc(k) + '" data-hc-label="' + esc(label || key) + '" data-hc-sub="' + esc(sub || '') + '" data-hc-kind="' + esc(kind || 'word') + '">' + esc(note) + '</textarea>' +
      '<div class="hc-note-foot">' +
        '<span class="hc-note-status" data-hc-note-status="' + esc(k) + '">' + (note ? 'บันทึกไว้ในเครื่องนี้แล้ว' : 'พิมพ์แล้วกดบันทึกได้เลย') + '</span>' +
        '<button type="button" class="st-btn small" data-hc-note-save="' + esc(k) + '">บันทึกโน้ต</button>' +
      '</div>' +
    '</div>';
  }

  function openNotebook() {
    if (!D) return;
    var app = D.getElementById('app');
    if (!app) return;
    var list = listNotebook();
    var html = '<section class="st-card hc-nb">' +
      '<div class="hc-bar">' +
        '<button type="button" class="st-btn small" data-act="nav" data-arg="home">← กลับหน้าแรก</button>' +
        '<span class="hc-muted">' + list.length + ' รายการ</span>' +
      '</div>' +
      '<h2 class="hc-h2">สมุดจดของฉัน</h2>' +
      '<p class="hc-sub">คำศัพท์ วลี และโน้ตที่คุณปักหมุดหรือจดวิธีจำไว้เอง เก็บไว้ทวนก่อนสอบได้ทันที</p>';
    if (!list.length) {
      html += '<div class="hc-empty">' +
        '<p>ยังไม่มีรายการที่จดไว้เลย</p>' +
        '<p class="hc-muted">เวลาเปิดดูคำศัพท์หรือวลีไหนแล้วอยากจำแม่นๆ แตะ "ปักหมุดคำนี้" หรือพิมพ์โน้ตสั้นๆ ไว้ได้เลย จะมารวมอยู่ที่หน้านี้ทั้งหมด</p>' +
        '<button type="button" class="st-btn primary" data-act="nav" data-arg="vocab">ไปเปิดดูคลังคำศัพท์</button>' +
      '</div>';
    } else {
      html += '<div class="hc-list">' + list.map(function (item) {
        return '<div class="hc-row">' +
          '<div class="hc-row-main">' +
            '<div class="hc-row-top">' +
              '<strong lang="en">' + esc(item.label) + '</strong>' +
              (item.pinned ? '<span class="hc-tag">ปักหมุด</span>' : '') +
            '</div>' +
            (item.sub ? '<div class="hc-row-sub">' + esc(item.sub) + '</div>' : '') +
            (item.note ? '<div class="hc-row-note">โน้ต: ' + esc(item.note) + '</div>' : '') +
          '</div>' +
          '<button type="button" class="st-btn small" data-hc-speak="' + esc(item.label) + '" aria-label="ฟังเสียง ' + esc(item.label) + '">ฟัง</button>' +
        '</div>';
      }).join('') + '</div>';
    }
    html += '</section>';
    app.innerHTML = html;
    if (W.scrollTo) W.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------ 6. TTS Speed & Accent Controller */
  var ALLOWED_RATES = [0.85, 1.0, 1.15];
  var ALLOWED_ACCENTS = ['en-US', 'en-GB'];

  function getSpeechPrefs() {
    var p = readJson(TTS_KEY, {});
    var rate = ALLOWED_RATES.indexOf(Number(p.rate)) >= 0 ? Number(p.rate) : 1.0;
    var accent = ALLOWED_ACCENTS.indexOf(p.accent) >= 0 ? p.accent : 'en-US';
    return { rate: rate, accent: accent };
  }
  function setSpeechRate(rate) {
    var p = getSpeechPrefs();
    if (ALLOWED_RATES.indexOf(Number(rate)) >= 0) p.rate = Number(rate);
    writeJson(TTS_KEY, p);
    return p;
  }
  function setSpeechAccent(accent) {
    var p = getSpeechPrefs();
    if (ALLOWED_ACCENTS.indexOf(accent) >= 0) p.accent = accent;
    writeJson(TTS_KEY, p);
    return p;
  }
  function speak(text) {
    var s = String(text || '').trim();
    if (!s || !W.speechSynthesis || typeof W.SpeechSynthesisUtterance !== 'function') return false;
    try {
      var prefs = getSpeechPrefs();
      W.speechSynthesis.cancel();
      var u = new W.SpeechSynthesisUtterance(s);
      u.lang = prefs.accent;
      u.rate = prefs.rate;
      var voices = (typeof W.speechSynthesis.getVoices === 'function') ? W.speechSynthesis.getVoices() : [];
      var match = voices.find(function (v) { return v && v.lang && v.lang.toLowerCase() === prefs.accent.toLowerCase(); });
      if (match) u.voice = match;
      W.speechSynthesis.speak(u);
      return true;
    } catch (_) {
      return false;
    }
  }
  function renderTtsBar(text) {
    var p = getSpeechPrefs();
    return '<div class="hc-tts" role="group" aria-label="ควบคุมเสียงอ่าน">' +
      '<button type="button" class="st-btn small" data-hc-speak="' + esc(text) + '">ฟังเสียง</button>' +
      '<span class="hc-tts-grp">' +
        ALLOWED_RATES.map(function (r) {
          var on = Math.abs(p.rate - r) < 0.01;
          return '<button type="button" class="hc-seg' + (on ? ' is-on' : '') + '" data-hc-rate="' + r + '" data-hc-say="' + esc(text) + '">' + (r === 1 ? '1x' : r + 'x') + '</button>';
        }).join('') +
      '</span>' +
      '<span class="hc-tts-grp">' +
        '<button type="button" class="hc-seg' + (p.accent === 'en-US' ? ' is-on' : '') + '" data-hc-accent="en-US" data-hc-say="' + esc(text) + '">US</button>' +
        '<button type="button" class="hc-seg' + (p.accent === 'en-GB' ? ' is-on' : '') + '" data-hc-accent="en-GB" data-hc-say="' + esc(text) + '">UK</button>' +
      '</span>' +
    '</div>';
  }

  /* ------------------------------------------------------------ 7. Exam Day Playbook */
  var EXAM_PLAYBOOK = Object.freeze([
    {
      id: 'split',
      title: '1. แบ่งเวลา 60 นาทีให้หายใจทัน',
      lead: 'ข้อสอบ TGAT1 มี 60 ข้อ ให้เวลา 60 นาที — เฉลี่ยข้อละ 1 นาที แต่แต่ละพาร์ทกินเวลาไม่เท่ากัน',
      points: [
        'Speaking 30 ข้อแรก (Question–Response + Short/Long Conv): พยายามจบให้ได้ใน 20–22 นาที จะได้มีเวลาตุนไว้ให้พาร์ทอ่าน',
        'Text Completion 15 ข้อ: ตั้งเป้า 15 นาที — ข้อที่ดูโครงสร้างออกใน 5 วิให้รีบเก็บ ข้อที่ต้องแปลทั้งย่อหน้าค่อยวนกลับมา',
        'Reading Comprehension 15 ข้อ: เหลือ 20 นาทีเต็ม และกัน 3 นาทีสุดท้ายไว้ตรวจเลขข้อกระดาษคำตอบ'
      ]
    },
    {
      id: 'order',
      title: '2. ลำดับทำข้อสอบที่เซฟคะแนนที่สุด',
      lead: 'ไม่ต้องฝืนทำเรียงจากข้อ 1 ไป 60 ถ้าเจอข้อชวนตัน ให้ข้ามแบบมีระบบ',
      points: [
        'เปิดฉากด้วย Speaking 30 ข้อเพื่อวอร์มสมองและโกยคะแนนก้อนแรกให้ไวที่สุด',
        'พอเข้า Reading ให้หยิบบทความสั้นแบบประกาศ อีเมล หรือโฆษณาทำก่อน เก็บแต้มชัวร์ใน 4 นาทีแล้วค่อยลุยบทความยาว',
        'ข้อไหนอ่านคำถาม 2 รอบแล้วยังลังเล ให้วงเลขข้อในกระดาษคำถาม เลือกคำตอบที่ดีที่สุดไว้ก่อนแล้วเดินต่อ ห้ามจมเกิน 90 วินาที'
      ]
    },
    {
      id: 'bubble',
      title: '3. กันฝนกระดาษคำตอบเลื่อนข้อ',
      lead: 'ทุกปีมีคนทำถูกแต่ฝนผิดช่องเพราะรอฝนรวดเดียวตอนใกล้หมดเวลา',
      points: [
        'ฝนทีละหน้าหรือทีละพาร์ท (ทุก 10 ข้อ) พร้อมเช็กเลขข้อหัวแถวกับกระดาษคำถามทุกครั้ง',
        'ถ้าข้ามข้อ ให้ขีดเส้นเบาๆ หน้าข้อในกระดาษคำถามและเว้นบรรทัดให้ตรงเลขข้อชัดเจน',
        'อย่าเปลี่ยนคำตอบตอน 2 นาทีสุดท้ายถ้าไม่มีหลักฐานใหม่จากโจทย์ — สถิติชี้ว่าคำตอบแรกถูกบ่อยกว่าตอนลน'
      ]
    },
    {
      id: 'last5',
      title: '4. กฎ 5 นาทีสุดท้ายก่อนหมดเวลา',
      lead: 'TGAT1 ไม่มีหักคะแนนข้อผิด ห้ามปล่อยกระดาษคำตอบว่างแม้แต่ข้อเดียว',
      points: [
        'พอเหลือ 5 นาที ให้กวาดตาดูว่ามีข้อไหนยังไม่ได้ฝน ตัดช้อยส์ที่ผิดชัด (คำสุดโต่ง/ผิดชนิดคำ) แล้วตัดสินใจทันที',
        'เหลือ 2 นาทีสุดท้ายหยุดอ่านบทความใหม่ แล้วเช็กเลขข้อ ชื่อ-รหัส และความเข้มของรอยดินสอ 2B แทน'
      ]
    }
  ]);

  function openPlaybook() {
    if (!D) return;
    var app = D.getElementById('app');
    if (!app) return;
    var html = '<section class="st-card hc-pb">' +
      '<div class="hc-bar">' +
        '<button type="button" class="st-btn small" data-act="nav" data-arg="exam">← กลับศูนย์สอบ</button>' +
        '<button type="button" class="st-btn small" data-act="nav" data-arg="hub">ไปหน้าเรียน</button>' +
      '</div>' +
      '<h2 class="hc-h2">คู่มือเอาตัวรอดในห้องสอบจริง</h2>' +
      '<p class="hc-sub">สรุปสั้นๆ สำหรับวันสอบ TGAT1 อ่านทวนก่อนเข้าห้องสอบ 3 นาทีช่วยให้ไม่ลนและคุมเวลาอยู่</p>' +
      EXAM_PLAYBOOK.map(function (sec) {
        return '<div class="hc-pb-sec">' +
          '<h3>' + esc(sec.title) + '</h3>' +
          '<p class="hc-pb-lead">' + esc(sec.lead) + '</p>' +
          '<ul>' + sec.points.map(function (pt) { return '<li>' + esc(pt) + '</li>'; }).join('') + '</ul>' +
        '</div>';
      }).join('') +
      '<div class="hc-pb-foot">' +
        '<button type="button" class="st-btn primary" data-act="call" data-fn="VLT_startQuick">ลองจับจังหวะไว 10 ข้อเลย</button>' +
      '</div>' +
    '</section>';
    app.innerHTML = html;
    if (W.scrollTo) W.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------ 8. 5-Minute Gentle Review ("วันเหนื่อย · ขอ 5 นาทีพอ") */
  var gentleRun = null;

  function buildGentleFiveItems(env) {
    var E = env || W;
    var pool = [];
    var pd = E.TGAT1_PATH_DATA || {};
    var wordsObj = pd.words || {};
    var allWords = Object.keys(wordsObj).map(function (k) { return wordsObj[k]; }).filter(function (x) { return x && x.w && x.th; });
    if (allWords.length < 5 && E.STUDIO_DATA && Array.isArray(E.STUDIO_DATA.words)) {
      allWords = E.STUDIO_DATA.words.filter(function (x) { return x && x.w && x.th; });
    }

    // Prefer due words or notebook words first
    var dueKeys = [];
    try {
      if (typeof E.studioDueWords === 'function') dueKeys = (E.studioDueWords() || []).slice(0, 5);
    } catch (_) {}
    var nb = listNotebook().map(function (x) { return x.label; }).slice(0, 5);
    var prefer = dueKeys.concat(nb);
    var used = Object.create(null);

    function addWordItem(item) {
      if (!item || !item.w || !item.th) return;
      var lw = String(item.w).toLowerCase();
      if (used[lw]) return;
      used[lw] = 1;
      var distractors = rankDistractorsByLength(item.th, allWords.filter(function (x) {
        return x && x.w && x.th && String(x.w).toLowerCase() !== lw && x.th !== item.th;
      })).slice(0, 12);
      // Deterministic gentle pick of 3 close-length distractors
      var picked = [];
      for (var i = 0; i < distractors.length && picked.length < 3; i += 2) {
        picked.push(distractors[i].th);
      }
      for (var j = 1; j < distractors.length && picked.length < 3; j += 2) {
        if (picked.indexOf(distractors[j].th) < 0) picked.push(distractors[j].th);
      }
      if (picked.length < 3) return;
      var opts = [item.th].concat(picked);
      var rot = (lw.charCodeAt(0) + pool.length) % opts.length;
      opts = opts.slice(rot).concat(opts.slice(0, rot));
      var ans = opts.indexOf(item.th);
      pool.push({
        w: item.w,
        pos: item.pos || '',
        th: item.th,
        ex: item.ex || '',
        exTh: item.exTh || '',
        opts: opts,
        ans: ans
      });
    }

    prefer.forEach(function (k) {
      if (pool.length >= 5) return;
      var found = wordsObj[k] || allWords.find(function (x) { return String(x.w).toLowerCase() === String(k).toLowerCase(); });
      if (found) addWordItem(found);
    });

    // Fill remaining up to 5 with varied approachable words
    var step = Math.max(1, Math.floor(allWords.length / 17));
    var start = (new Date().getDate() * 7) % Math.max(1, allWords.length);
    for (var idx = 0; idx < allWords.length && pool.length < 5; idx++) {
      addWordItem(allWords[(start + idx * step) % allWords.length]);
    }
    return pool.slice(0, 5);
  }

  function renderGentleFive() {
    if (!D || !gentleRun) return;
    var app = D.getElementById('app');
    if (!app) return;
    if (gentleRun.i >= gentleRun.items.length) {
      var sc = gentleRun.ok;
      var tt = gentleRun.items.length;
      app.innerHTML = '<section class="st-card hc-g5">' +
        '<h2 class="hc-h2">ครบ 5 ข้อสบายๆ แล้ววันนี้</h2>' +
        '<p class="hc-sub">ทำได้ ' + sc + '/' + tt + ' ข้อ — วันไหนเหนื่อยแค่เข้ามาทวนเท่านี้ก็ถือว่ารักษาจังหวะไว้ได้แล้วนะ</p>' +
        '<div class="hc-g5-list">' + gentleRun.items.map(function (it) {
          return '<div class="hc-row"><div class="hc-row-main"><strong lang="en">' + esc(it.w) + '</strong><div class="hc-row-sub">' + esc(it.th) + '</div></div>' +
            '<button type="button" class="st-btn small" data-hc-speak="' + esc(it.w) + '">ฟัง</button></div>';
        }).join('') + '</div>' +
        '<div class="hc-pb-foot">' +
          '<button type="button" class="st-btn primary" data-act="nav" data-arg="home">กลับหน้าแรกไปพักผ่อน</button>' +
          '<button type="button" class="st-btn" data-hc-g5-again="1">ขออีก 5 คำเบาๆ</button>' +
        '</div>' +
      '</section>';
      return;
    }

    var q = gentleRun.items[gentleRun.i];
    var picked = gentleRun.picked;
    var answered = picked !== null;
    app.innerHTML = '<section class="st-card hc-g5">' +
      '<div class="hc-bar">' +
        '<button type="button" class="st-btn secondary small" data-act="nav" data-arg="home">← ออก</button>' +
        '<span class="hc-muted">โหมดเบาๆ 5 นาที · ข้อ ' + (gentleRun.i + 1) + '/' + gentleRun.items.length + '</span>' +
      '</div>' +
      '<div class="hc-g5-word">' +
        '<h2 lang="en">' + esc(q.w) + '</h2>' +
        (q.pos ? '<span class="hc-muted">' + esc(q.pos) + '</span>' : '') +
        '<button type="button" class="st-btn secondary small" data-hc-speak="' + esc(q.w) + '">ฟังเสียง</button>' +
      '</div>' +
      (q.ex ? '<p class="hc-g5-ex" lang="en">' + esc(q.ex) + '</p>' : '') +
      '<div class="hc-g5-opts">' +
        q.opts.map(function (opt, idx) {
          var cls = 'hc-opt';
          if (answered) {
            if (idx === q.ans) cls += ' is-ok';
            else if (idx === picked) cls += ' is-bad';
          }
          return '<button type="button" class="' + cls + '" data-hc-g5-pick="' + idx + '"' + (answered ? ' disabled' : '') + '>' + esc(opt) + '</button>';
        }).join('') +
      '</div>' +
      (answered ? (
        '<div class="hc-g5-fb">' +
          '<b>' + esc(pickHumanFeedback({ ok: picked === q.ans, streak: gentleRun.streak, seed: gentleRun.i + gentleRun.ok })) + '</b>' +
          (q.exTh ? '<p>' + esc(q.exTh) + '</p>' : '') +
          '<button type="button" class="st-btn primary" data-hc-g5-next="1">' + (gentleRun.i + 1 < gentleRun.items.length ? 'ข้อถัดไป' : 'ดูสรุป 5 คำ') + '</button>' +
        '</div>'
      ) : '') +
    '</section>';
  }

  function startGentleFive() {
    var items = buildGentleFiveItems(W);
    if (!items.length) {
      if (typeof W.studioToast === 'function') W.studioToast('กำลังโหลดคลังคำศัพท์ ลองใหม่อีกครั้งนะ');
      return false;
    }
    gentleRun = { items: items, i: 0, ok: 0, streak: 0, picked: null };
    renderGentleFive();
    if (W.scrollTo) W.scrollTo(0, 0);
    return true;
  }

  /* ------------------------------------------------------------ 9. Maker's Note / Honest About */
  function renderMakerNoteHtml() {
    return '<div class="hc-maker">' +
      '<h3>จากคนทำแอป &amp; ข้อมูลชุดข้อสอบ</h3>' +
      '<p>แอปนี้ตั้งใจทำขึ้นให้เพื่อนๆ ที่เตรียมสอบ TGAT1 ได้ฝึกครบทั้งคำศัพท์ บทสนทนา ไวยากรณ์ และการอ่านแบบจับเวลาได้เองทุกวัน ไม่ว่าจะใช้ออนไลน์หรือออฟไลน์</p>' +
      '<p class="hc-muted">ชุดข้อสอบ บทสนทนา และบทอ่านทั้งหมดในแอปนี้เป็นโจทย์ฝึกที่เรียบเรียงขึ้นตามแนวข้อสอบ TGAT1 ไม่ใช่ข้อสอบจริงย้อนหลังหรือเอกสารจากหน่วยงานทางการ ข้อมูลความคืบหน้าและสมุดจดทั้งหมดเก็บไว้ในเครื่องของคุณเท่านั้น</p>' +
    '</div>';
  }

  /* ------------------------------------------------------------ 10. Delegated Event Wiring (CSP-Safe) */
  if (D && typeof D.addEventListener === 'function') {
    D.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;

      var pinBtn = t.closest('[data-hc-pin]');
      if (pinBtn) {
        e.preventDefault();
        var pk = pinBtn.getAttribute('data-hc-pin');
        var on = toggleBookmark(pk, {
          label: pinBtn.getAttribute('data-hc-label') || pk,
          sub: pinBtn.getAttribute('data-hc-sub') || '',
          kind: pinBtn.getAttribute('data-hc-kind') || 'word'
        });
        pinBtn.classList.toggle('is-on', on);
        pinBtn.textContent = on ? 'บันทึกไว้แล้ว' : 'ปักหมุดคำนี้';
        if (typeof W.studioToast === 'function') W.studioToast(on ? 'ปักหมุดเข้าสมุดจดแล้ว' : 'นำออกจากหมุดแล้ว');
        return;
      }

      var saveBtn = t.closest('[data-hc-note-save]');
      if (saveBtn) {
        e.preventDefault();
        var sk = saveBtn.getAttribute('data-hc-note-save');
        var wrap = saveBtn.closest('[data-hc-note-wrap]');
        var ta = wrap ? wrap.querySelector('[data-hc-note-in]') : null;
        var st = wrap ? wrap.querySelector('[data-hc-note-status]') : null;
        if (ta) {
          setNote(sk, ta.value, {
            label: ta.getAttribute('data-hc-label') || sk,
            sub: ta.getAttribute('data-hc-sub') || '',
            kind: ta.getAttribute('data-hc-kind') || 'word'
          });
          if (st) st.textContent = ta.value.trim() ? 'บันทึกโน้ตลงสมุดจดแล้ว' : 'ล้างโน้ตแล้ว';
          if (typeof W.studioToast === 'function') W.studioToast('บันทึกโน้ตแล้ว');
        }
        return;
      }

      var spkBtn = t.closest('[data-hc-speak]');
      if (spkBtn) {
        e.preventDefault();
        speak(spkBtn.getAttribute('data-hc-speak'));
        return;
      }

      var rateBtn = t.closest('[data-hc-rate]');
      if (rateBtn) {
        e.preventDefault();
        var r = Number(rateBtn.getAttribute('data-hc-rate'));
        setSpeechRate(r);
        var grp = rateBtn.parentElement;
        if (grp) {
          Array.prototype.forEach.call(grp.querySelectorAll('[data-hc-rate]'), function (b) {
            b.classList.toggle('is-on', Number(b.getAttribute('data-hc-rate')) === r);
          });
        }
        var sayTxt = rateBtn.getAttribute('data-hc-say');
        if (sayTxt) speak(sayTxt);
        return;
      }

      var accBtn = t.closest('[data-hc-accent]');
      if (accBtn) {
        e.preventDefault();
        var a = accBtn.getAttribute('data-hc-accent');
        setSpeechAccent(a);
        var agrp = accBtn.parentElement;
        if (agrp) {
          Array.prototype.forEach.call(agrp.querySelectorAll('[data-hc-accent]'), function (b) {
            b.classList.toggle('is-on', b.getAttribute('data-hc-accent') === a);
          });
        }
        var sayTxt2 = accBtn.getAttribute('data-hc-say');
        if (sayTxt2) speak(sayTxt2);
        return;
      }

      var g5Pick = t.closest('[data-hc-g5-pick]');
      if (g5Pick && gentleRun && gentleRun.picked === null) {
        e.preventDefault();
        var idx = Number(g5Pick.getAttribute('data-hc-g5-pick'));
        gentleRun.picked = idx;
        var cur = gentleRun.items[gentleRun.i];
        if (cur && idx === cur.ans) {
          gentleRun.ok += 1;
          gentleRun.streak += 1;
        } else {
          gentleRun.streak = 0;
        }
        renderGentleFive();
        return;
      }

      if (t.closest('[data-hc-g5-next]') && gentleRun) {
        e.preventDefault();
        gentleRun.i += 1;
        gentleRun.picked = null;
        renderGentleFive();
        return;
      }

      if (t.closest('[data-hc-g5-again]')) {
        e.preventDefault();
        startGentleFive();
        return;
      }

      var msBtn = t.closest('[data-hc-dismiss-world]');
      if (msBtn) {
        e.preventDefault();
        var wid = msBtn.getAttribute('data-hc-dismiss-world');
        dismissMilestone(wid);
        var card = msBtn.closest('.hc-milestone');
        if (card) card.remove();
        return;
      }

      if (t.closest('[data-hc-welcome-save]')) {
        e.preventDefault();
        var wCard = t.closest('.hc-welcome');
        var nIn = wCard ? wCard.querySelector('#hcWelcomeName') : null;
        var tIn = wCard ? wCard.querySelector('#hcWelcomeTarget') : null;
        var nv = nIn ? nIn.value.trim().slice(0, 30) : '';
        var tv = tIn ? Number(tIn.value) : NaN;
        if (typeof W.studioQuickSetProfile === 'function') {
          W.studioQuickSetProfile(nv, tv);
        } else if (W.STUDIO_PROFILE && typeof W.STUDIO_PROFILE === 'object') {
          if (nv) W.STUDIO_PROFILE.name = nv;
          if (tv >= 50 && tv <= 99) W.STUDIO_PROFILE.target = tv;
          try { if (W.localStorage) W.localStorage.setItem('tgat1_english_studio_v1', JSON.stringify(W.STUDIO_PROFILE)); } catch (_) {}
          if (W.TGAT1Home && typeof W.TGAT1Home.render === 'function') W.TGAT1Home.render();
        }
        if (typeof W.studioToast === 'function') W.studioToast('บันทึกเรียบร้อย เริ่มลุยกันเลย');
        return;
      }
    });
  }

  var api = Object.freeze({
    CHAPTER_HOOKS: CHAPTER_HOOKS,
    WORLD_THEMES: WORLD_THEMES,
    EXAM_PLAYBOOK: EXAM_PLAYBOOK,
    getChapterHook: getChapterHook,
    getCompletedWorldMilestones: getCompletedWorldMilestones,
    isMilestoneDismissed: isMilestoneDismissed,
    dismissMilestone: dismissMilestone,
    getHumanGreeting: getHumanGreeting,
    pickHumanFeedback: pickHumanFeedback,
    rankDistractorsByLength: rankDistractorsByLength,
    getNote: getNote,
    setNote: setNote,
    toggleBookmark: toggleBookmark,
    isBookmarked: isBookmarked,
    listNotebook: listNotebook,
    renderWordNoteBox: renderWordNoteBox,
    openNotebook: openNotebook,
    getSpeechPrefs: getSpeechPrefs,
    setSpeechRate: setSpeechRate,
    setSpeechAccent: setSpeechAccent,
    speak: speak,
    renderTtsBar: renderTtsBar,
    openPlaybook: openPlaybook,
    buildGentleFiveItems: buildGentleFiveItems,
    startGentleFive: startGentleFive,
    renderMakerNoteHtml: renderMakerNoteHtml
  });

  if (W) W.TGAT1HumanCraft = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
