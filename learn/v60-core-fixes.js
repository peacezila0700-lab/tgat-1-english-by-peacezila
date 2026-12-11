/* TGAT1 English Studio · v60 Core Fixes & Exam Simulation Suite
   1. Short Conversation Smart Slicer: shows ONLY the asked blank's conversation exchange (not all 3 stacked exchanges).
   2. Deep Point-by-Point Explanation Engine: explains WHY the user's chosen wrong option and EVERY distractor fails specifically (parses real explanation clauses + grammar/structure diagnostics + Thai word glosses — zero generic copy-paste filler).
   3. Game Hub 1-Tap UX Overhaul: persistent difficulty selector (zero tab bounce!), instant 1-tap play for all mini-games (including 375-word Picture Game across every level), High Score badges, and Nemesis Boss Mode (#29).
   4. Exam Simulation Suite: Auto-Resume Mock (#1), Timer Mode 60m/50m/Untimed (#2), Pacing Radar (#3), Review Filter (#4), Passage Highlighter (#5), Split-Pane Reading (#6), Interactive 1-60 Bubble Sheet (#7), Shareable PNG Score Card (#27), and Full Keyboard Shortcuts (#36).
   Zero new MutationObservers, zero inline on*= handlers, zero unsolicited alerts/notifications. */
(function (W, D) {
  'use strict';
  if (W.TGAT1V60) return;

  var RESUME_KEY = 'tgat1_mock_resume_v1';
  var GAME_STAT_KEY = 'tgat1_game_stats_v1';
  var TIMER_PREF_KEY = 'tgat1_exam_timer_mode_v1';
  var REVIEW_FILTER = 'wrong';
  var HL_COLOR = 'yellow';
  var HL_ACTIVE = false;
  var GLOSS_CACHE = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* =========================================================================
     1. SHORT CONVERSATION SMART SLICER
     Extracts ONLY the exchange relevant to blank (N) instead of dumping all 3
     exchanges (1) ____ / (2) ____ / (3) ____ together.
     ========================================================================= */
  function sliceShortConv(ctx, prompt) {
    var raw = String(ctx || '').trim();
    if (!raw) return { focused: '', full: '', sliced: false, blankNum: null };
    var blanks = raw.match(/\(\d+\)\s*_+/g) || [];
    if (blanks.length < 2) {
      return { focused: raw, full: raw, sliced: false, blankNum: null };
    }
    var m = String(prompt || '').match(/\((\d+)\)|blank\s*(\d+)|ช่อง(?:ว่าง)?\s*\(?(\d+)\)?/i);
    var n = m ? (m[1] || m[2] || m[3]) : null;
    if (!n) return { focused: raw, full: raw, sliced: false, blankNum: null };

    var lines = raw.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
    var targetRe = new RegExp('\\(' + n + '\\)\\s*_+');
    var otherBlankRe = /\(\d+\)\s*_+/;
    var idx = -1;
    for (var i = 0; i < lines.length; i++) {
      if (targetRe.test(lines[i])) { idx = i; break; }
    }
    if (idx < 0) return { focused: raw, full: raw, sliced: false, blankNum: n };

    var keep = [];
    // Include speaker turn immediately before the blank (if it is not another unrelated blank)
    if (idx > 0 && !otherBlankRe.test(lines[idx - 1])) {
      keep.push(lines[idx - 1]);
    } else if (idx > 1 && !otherBlankRe.test(lines[idx - 2])) {
      keep.push(lines[idx - 2]);
    }
    // Always include the asked blank line
    keep.push(lines[idx]);
    // Include immediate reply after the blank (if it is not another unrelated blank)
    if (idx + 1 < lines.length && !otherBlankRe.test(lines[idx + 1])) {
      keep.push(lines[idx + 1]);
    } else if (idx === 0 && idx + 2 < lines.length && !otherBlankRe.test(lines[idx + 2])) {
      keep.push(lines[idx + 2]);
    }
    // If we only got 2 lines and the blank is at the very end, grab 1 earlier non-blank line for context
    if (keep.length < 2 && idx > 0) {
      for (var p = idx - 1; p >= 0; p--) {
        if (!otherBlankRe.test(lines[p])) { keep.unshift(lines[p]); break; }
      }
    }
    var focused = keep.join('\n');
    return {
      focused: focused,
      full: raw,
      sliced: focused.length < raw.length,
      blankNum: n
    };
  }

  var READ_SIZE_KEY = 'tgat1_read_size_v1';
  var READ_SIZES = ['sm', 'md', 'lg', 'xl'];

  function getReadSize() {
    try {
      var v = localStorage.getItem(READ_SIZE_KEY);
      if (READ_SIZES.indexOf(v) >= 0) return v;
    } catch (_) {}
    return 'md';
  }
  function applyReadSize(sz) {
    var v = READ_SIZES.indexOf(sz) >= 0 ? sz : 'md';
    try {
      D.documentElement.setAttribute('data-read-size', v);
      localStorage.setItem(READ_SIZE_KEY, v);
    } catch (_) {}
    return v;
  }
  function stepReadSize(delta) {
    var cur = READ_SIZES.indexOf(getReadSize());
    if (cur < 0) cur = 1;
    var next = Math.max(0, Math.min(READ_SIZES.length - 1, cur + (delta >= 0 ? 1 : -1)));
    return applyReadSize(READ_SIZES[next]);
  }

  function extractTargetBlank(prompt) {
    var m = String(prompt || '').match(/\((\d+)\)|blank\s*(\d+)|ช่อง(?:ว่าง)?\s*\(?(\d+)\)?/i);
    return m ? (m[1] || m[2] || m[3]) : null;
  }

  /* #10 Collect user's already-answered blanks for the same TC passage */
  function collectFilledBlanks(q) {
    var map = {};
    try {
      var r = (typeof VLT_RUN !== 'undefined') ? VLT_RUN : null;
      if (!r || !Array.isArray(r.qs) || !r.answers || !q || !q.context) return map;
      var sameCtx = String(q.context).trim();
      for (var i = 0; i < r.qs.length; i++) {
        var item = r.qs[i];
        if (!item || String(item.context || '').trim() !== sameCtx) continue;
        var aIdx = r.answers[item.id];
        if (!Number.isInteger(aIdx) || !item.options || !item.options[aIdx]) continue;
        var bNum = extractTargetBlank(item.prompt);
        if (bNum) map[String(bNum)] = String(item.options[aIdx]).trim();
      }
    } catch (_) {}
    return map;
  }

  /* #11 Detect quoted keywords / pronouns in RC prompts for passage spotlighting */
  function extractRcSpotTerms(prompt) {
    var p = String(prompt || '');
    if (!p) return [];
    var out = [];
    var re = /[“"‘']([A-Za-z][A-Za-z0-9\s'-]{1,28})[”"’']/g;
    var m;
    while ((m = re.exec(p)) !== null) {
      var w = m[1].trim();
      if (w.length >= 2 && out.indexOf(w) < 0) out.push(w);
    }
    return out.slice(0, 3);
  }

  function spotlightTerms(escapedHtml, terms) {
    if (!Array.isArray(terms) || !terms.length) return escapedHtml;
    var parts = escapedHtml.split(/(<[^>]+>)/g);
    var res = terms.map(function (t) {
      return new RegExp('\\b(' + String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\b', 'gi');
    });
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i] || parts[i].charAt(0) === '<') continue;
      for (var k = 0; k < res.length; k++) {
        parts[i] = parts[i].replace(res[k], '<mark class="v60-kw-spot">$1</mark>');
      }
    }
    return parts.join('');
  }

  function highlightBlanks(escapedHtml, targetBlank, filledMap) {
    var fmap = filledMap || {};
    return escapedHtml.replace(/\((\d+)\)\s*_+/g, function (_m, num) {
      var isTarget = targetBlank && String(num) === String(targetBlank);
      var filled = fmap[String(num)];
      if (filled) {
        return '<span class="v60-blank is-filled' + (isTarget ? ' is-target' : '') + '">(' + num + ') ' + esc(filled) + '</span>';
      }
      return isTarget
        ? '<span class="v60-blank is-target">(' + num + ') ＿＿＿＿</span>'
        : '<span class="v60-blank">(' + num + ') ____</span>';
    });
  }

  var DLG_META_RE = /^(?:situation|context|setting|note|tip|example|topic|title)\s*:/i;
  var DLG_SPK_RE = /^([A-Za-z][A-Za-z0-9 .'\-]{0,20}):\s*(.*)$/;

  function normalizeDialogueLines(text) {
    var raw = String(text || '').replace(/\r\n?/g, '\n').trim();
    if (!raw) return [];
    // Split inline speaker switches onto their own lines (preserving times like 10:30 or URLs)
    var splitInline = raw
      .replace(/((?:Situation|Context|Setting)\s*:[^\n]*?[.?!])\s+((?:[A-Z][a-z]{1,14}(?:\s+[A-Z][a-z]{1,10})?|Speaker\s*\d+|Person\s*[A-Z0-9]|[A-Z])\s*:)/g, '$1\n$2')
      .replace(/([.?!'"])\s+((?!Note\s*:|Tip\s*:|Example\s*:|Warning\s*:)(?:[A-Z][a-z]{1,14}(?:\s+[A-Z][a-z]{1,10})?|Speaker\s*\d+|Person\s*[A-Z0-9]|[A-Z])\s*:)/g, '$1\n$2')
      .replace(/(\)\s*_+)\s+((?!Note\s*:|Tip\s*:|Example\s*:|Warning\s*:)(?:[A-Z][a-z]{1,14}(?:\s+[A-Z][a-z]{1,10})?|Speaker\s*\d+|Person\s*[A-Z0-9]|[A-Z])\s*:)/g, '$1\n$2');
    var rawLines = splitInline.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
    var merged = [];
    for (var i = 0; i < rawLines.length; i++) {
      var ln = rawLines[i];
      if (DLG_META_RE.test(ln) || DLG_SPK_RE.test(ln)) {
        merged.push(ln);
      } else if (merged.length && !DLG_META_RE.test(merged[merged.length - 1]) && DLG_SPK_RE.test(merged[merged.length - 1])) {
        merged[merged.length - 1] += ' ' + ln;
      } else {
        merged.push(ln);
      }
    }
    return merged;
  }

  function isDialogueText(text, cat) {
    if (cat === 'short' || cat === 'long') return true;
    var ls = normalizeDialogueLines(text);
    if (ls.length < 2) return false;
    var spk = ls.filter(function (l) { return !DLG_META_RE.test(l) && DLG_SPK_RE.test(l); }).length;
    return spk >= 2;
  }

  function formatDialogueTurns(text, targetBlank, filledMap) {
    var lines = normalizeDialogueLines(text);
    if (!lines.length) return '';
    var speakers = [];
    var idx = 0;
    var rows = lines.map(function (ln) {
      if (/^(?:situation|context|setting)\s*:/i.test(ln)) {
        return '<div class="v60-dlg-sit">' + esc(ln) + '</div>';
      }
      var sm = ln.match(DLG_SPK_RE);
      var spk = sm ? sm[1].trim() : '';
      var say = sm ? sm[2].trim() : ln;
      var sIdx = 0;
      if (spk) {
        sIdx = speakers.indexOf(spk.toLowerCase());
        if (sIdx < 0) { speakers.push(spk.toLowerCase()); sIdx = speakers.length - 1; }
      }
      var hasTarget = !!(targetBlank && new RegExp('\\(' + targetBlank + '\\)\\s*_+').test(say));
      var spkSlot = sIdx % 2;
      var cls = 'v60-turn v60-sh-line ' + (spkSlot === 1 ? 'is-s2' : 'is-s1') + (hasTarget ? ' is-target' : '');
      var row = '<div class="' + cls + '" data-sh-idx="' + (idx++) + '">' +
        (spk ? '<span class="v60-spk is-spk' + spkSlot + '">' + esc(spk) + '</span>' : '') +
        '<span class="v60-say">' + highlightBlanks(esc(say), targetBlank, filledMap) + '</span>' +
      '</div>';
      return row;
    }).join('');
    return '<div class="v60-dlg" lang="en">' + rows + '</div>';
  }

  function formatReadingPassage(text, targetBlank, filledMap, spotTerms) {
    var raw = String(text || '').replace(/\r\n?/g, '\n').trim();
    if (!raw) return '';
    var blocks = raw.split(/\n{2,}/).map(function (b) { return b.trim(); }).filter(Boolean);
    if (blocks.length === 1 && raw.indexOf('\n') >= 0) {
      blocks = raw.split(/\n+/).map(function (b) { return b.trim(); }).filter(Boolean);
    }
    var heading = '';
    if (blocks.length >= 2 && blocks[0].length <= 80 && !/[.?!]$/.test(blocks[0])) {
      heading = '<div class="v60-read-hd" lang="en">' + esc(blocks.shift()) + '</div>';
    }
    var paras = [];
    blocks.forEach(function (blk) {
      if (blk.length < 230) { paras.push(blk); return; }
      var sents = blk.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [blk];
      if (sents.length <= 3) { paras.push(blk); return; }
      var cur = [];
      for (var i = 0; i < sents.length; i++) {
        var s = sents[i].trim();
        if (!s) continue;
        var isShift = i >= 2 && cur.length >= 2 && /^(?:However|Meanwhile|In addition|Furthermore|Moreover|On the other hand|Instead|Although|For example|Finally|As a result|Therefore|Today|Now|Some|Many|Experts|Consumer|The organisers|One organiser|Riders|Only time)\b/i.test(s);
        if (cur.length >= 3 || (sents.length === 4 && cur.length >= 2) || isShift) {
          paras.push(cur.join(' '));
          cur = [s];
        } else {
          cur.push(s);
        }
      }
      if (cur.length) paras.push(cur.join(' '));
    });
    var body = paras.map(function (p) {
      var h = highlightBlanks(esc(p), targetBlank, filledMap);
      if (spotTerms && spotTerms.length) h = spotlightTerms(h, spotTerms);
      return '<p class="v60-para">' + h + '</p>';
    }).join('');
    return heading + '<div class="v60-read-body" lang="en">' + body + '</div>';
  }

  /* #15 Dual-voice dialogue TTS with distinct speaker pitch/voice & natural turn pause */
  var DLG_TTS_SEQ = 0;
  function speakDialogue(rawText) {
    try {
      if (!W.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') return false;
      var seq = ++DLG_TTS_SEQ;
      W.speechSynthesis.cancel();
      D.querySelectorAll('.v60-sh-line.is-live').forEach(function (el) { el.classList.remove('is-live'); });
      var lines = String(rawText || '').split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
      if (!lines.length) return false;
      var voices = (W.speechSynthesis.getVoices && W.speechSynthesis.getVoices()) || [];
      var enVoices = voices.filter(function (v) { return /^en/i.test(v.lang || ''); });
      var vA = enVoices[0] || null;
      var vB = enVoices.find(function (v) { return v !== vA && /male|female|gb|au|us/i.test(v.name || v.lang || ''); }) || enVoices[1] || vA;
      var speakers = [];
      var turns = [];
      lines.forEach(function (ln, idx) {
        if (/^(?:situation|context|setting)\s*:/i.test(ln)) return;
        var sm = ln.match(/^([A-Za-z][A-Za-z0-9 .'\-]{0,20}):\s*(.*)$/);
        var spk = sm ? sm[1].trim().toLowerCase() : '';
        var say = (sm ? sm[2] : ln).replace(/\(\d+\)\s*_+/g, 'blank').trim();
        if (!say) return;
        var slot = 0;
        if (spk) {
          slot = speakers.indexOf(spk);
          if (slot < 0) { speakers.push(spk); slot = speakers.length - 1; }
        }
        turns.push({ idx: idx, slot: slot % 2, text: say });
      });
      if (!turns.length) return false;
      var pos = 0;
      function nextTurn() {
        if (seq !== DLG_TTS_SEQ || pos >= turns.length) {
          D.querySelectorAll('.v60-sh-line.is-live').forEach(function (el) { el.classList.remove('is-live'); });
          return;
        }
        var t = turns[pos++];
        D.querySelectorAll('.v60-sh-line.is-live').forEach(function (el) { el.classList.remove('is-live'); });
        var row = D.querySelector('.v60-sh-line[data-sh-idx="' + t.idx + '"]');
        if (row) row.classList.add('is-live');
        var u = new SpeechSynthesisUtterance(t.text);
        u.lang = 'en-US';
        if (t.slot === 0) { if (vA) u.voice = vA; u.pitch = 1.08; u.rate = 0.96; }
        else { if (vB) u.voice = vB; u.pitch = 0.85; u.rate = 0.98; }
        u.onend = function () { if (seq === DLG_TTS_SEQ) setTimeout(nextTurn, 320); };
        u.onerror = function () { if (seq === DLG_TTS_SEQ) setTimeout(nextTurn, 160); };
        W.speechSynthesis.speak(u);
      }
      nextTurn();
      return true;
    } catch (_) { return false; }
  }

  /* #17 Concrete keyword-extracting hint when static hint is generic */
  function buildConcreteHint(q) {
    if (!q) return '';
    var raw = String(q.hint || '').trim();
    var isGeneric = !raw || raw.length < 18 || /^(?:ลองอ่าน|ดูบริบท|หาข้อมูล|อ่านคำถาม)/.test(raw);
    if (!isGeneric) return raw;
    var ctx = String(q.context || '');
    var pr = String(q.prompt || '');
    var bNum = extractTargetBlank(pr);
    if (bNum && ctx) {
      var re = new RegExp('([A-Za-z0-9’\']+\\s+){0,4}\\(' + bNum + '\\)\\s*_+(\\s+[A-Za-z0-9’\']+){0,4}', 'i');
      var hit = ctx.match(re);
      if (hit && hit[0]) {
        return 'โฟกัสคำหน้า–หลังช่อง (' + bNum + '): “' + hit[0].trim() + '” แล้วเช็กชนิดคำหรือจังหวะตอบรับให้เข้าคู่กัน';
      }
    }
    if (q.category === 'rc' && ctx) {
      var spots = extractRcSpotTerms(pr);
      if (spots.length) {
        return 'จับตาคำที่โจทย์ถาม “' + spots[0] + '” (ไฮไลต์สีฟ้าอ่อนไว้ในบทอ่านแล้ว) แล้วอ่านประโยคก่อนหน้าและถัดไป 1 ประโยค';
      }
      var pToks = optionTokens(pr).slice(0, 3);
      if (pToks.length) {
        return 'สแกนหาคำสำคัญในบทอ่าน: ' + pToks.map(function (w) { return '“' + w + '”'; }).join(', ') + ' แล้วเทียบกับช้อยส์ทีละข้อ';
      }
    }
    if (q.category === 'qr') {
      var pLow = pr.toLowerCase();
      if (/what time|when/.test(pLow)) return 'คำถามถามเวลา/วัน — ตัดช้อยส์ที่ไม่ได้บอกช่วงเวลาออกก่อน';
      if (/how often/.test(pLow)) return 'คำถาม “How often” ถามความถี่ (เช่น once a week / rarely) — ตัดช้อยส์ที่บอกระยะเวลาหรือสถานที่ออก';
      if (/how long/.test(pLow)) return 'คำถาม “How long” ถามระยะเวลา (เช่น for two hours / about 20 minutes)';
      if (/\bwhere\b/.test(pLow)) return 'คำถาม “Where” ถามสถานที่หรือตำแหน่ง — มองหาคำบอกตำแหน่ง/บุพบทสถานที่';
      if (/would you mind/.test(pLow)) return '“Would you mind…?” ตอบอนุญาตใช้ปฏิเสธ (Not at all / No, go ahead)';
    }
    return raw || 'จับคำสำคัญในโจทย์ แล้วตัดตัวเลือกที่ผิดกาล ผิดชนิดคำ หรือผิดประเด็นออกก่อน';
  }

  /* =========================================================================
     2. DEEP, SPECIFIC WRONG-OPTION EXPLANATION ENGINE
     Parses specific distractor clauses from q.explanation, performs real
     grammar/structure diagnostics on TC items, looks up Thai meanings of
     options, and highlights the user's wrong pick FIRST.
     ========================================================================= */
  function getGlossMap() {
    if (GLOSS_CACHE && GLOSS_CACHE.size > 2000) return GLOSS_CACHE;
    var map = new Map();
    try {
      var sd = (typeof STUDIO_DATA !== 'undefined' && STUDIO_DATA) || (W.__TGAT1_DATA && W.__TGAT1_DATA.studio);
      if (sd && Array.isArray(sd.words)) {
        for (var i = 0; i < sd.words.length; i++) {
          var w = sd.words[i];
          if (w && w.w && w.th) {
            var k = String(w.w).toLowerCase().trim();
            if (!map.has(k)) map.set(k, { th: String(w.th).split(';')[0].trim(), pos: w.pos || '' });
          }
        }
      }
      if (sd && Array.isArray(sd.phrases)) {
        for (var j = 0; j < sd.phrases.length; j++) {
          var p = sd.phrases[j];
          if (p && p.w && p.th) {
            var kp = String(p.w).toLowerCase().trim();
            if (!map.has(kp)) map.set(kp, { th: String(p.th).split(';')[0].trim(), pos: p.type || 'phrase' });
          }
        }
      }
    } catch (_) {}
    GLOSS_CACHE = map;
    return map;
  }

  function lookupGloss(text) {
    var m = getGlossMap();
    var clean = String(text || '').toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '').trim();
    if (!clean) return null;
    if (m.has(clean)) return m.get(clean);
    var stem = clean.replace(/(?:ing|ed|es|s|ly)$/, '');
    if (stem.length >= 3 && m.has(stem)) return m.get(stem);
    if (stem.length >= 3 && m.has(stem + 'e')) return m.get(stem + 'e');
    return null;
  }

  function extractExplanationParts(rawExpl) {
    var text = String(rawExpl || '').trim();
    if (!text) return { core: '', clauses: [] };
    var splitRe = /\s+(?=(?:ตัวเลือก|ส่วนตัวลวง|ส่วนข้ออื่น|ส่วนคำว่า|ส่วนอีก\s*\d+|ส่วนรูป|ส่วนโครงสร้าง|ส่วนคำตอบอื่น|ส่วน\s+[A-Za-z“"]|ขณะที่ตัวเลือก|ข้ออื่น))/;
    var m = splitRe.exec(text);
    if (!m || m.index < 12) return { core: text, clauses: [] };
    var core = text.slice(0, m.index).trim();
    var rest = text.slice(m.index).trim();
    var parts = rest.split(/\s+(?=(?:ตัวเลือก|ส่วน(?:ตัวลวง|ข้ออื่น|คำว่า|อีก|รูป|โครงสร้าง|คำตอบอื่น|\s+[A-Za-z“"])|และ\s*(?:ตัวเลือก|“|"|การ|คำว่า)))/);
    var clauses = [];
    for (var i = 0; i < parts.length; i++) {
      var c = parts[i].replace(/^และ\s+/, '').trim();
      if (c.length >= 6) clauses.push(c);
    }
    return { core: core, clauses: clauses };
  }

  function optionTokens(opt) {
    var stop = { the:1, and:1, for:1, that:1, this:1, with:1, have:1, from:1, your:1, are:1, was:1, were:1, will:1, would:1, could:1, should:1, can:1, you:1, she:1, they:1, there:1, here:1, about:1, into:1, some:1, very:1, just:1, only:1, than:1, then:1, when:1, what:1, where:1, which:1, does:1, did:1, not:1 };
    return String(opt || '').toLowerCase().split(/[^a-z]+/).filter(function (w) { return w.length >= 3 && !stop[w]; });
  }

  function scoreClauseMatch(clause, opt) {
    var cLow = clause.toLowerCase();
    var oLow = String(opt || '').toLowerCase().trim();
    if (!oLow) return 0;
    // Direct quoted English match inside Thai explanation
    if (oLow.length >= 3 && cLow.indexOf(oLow) >= 0) return 100;
    var score = 0;
    var toks = optionTokens(opt);
    var map = getGlossMap();
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (cLow.indexOf(t) >= 0) score += 25;
      // Check Thai gloss fragments of this English token inside the Thai clause!
      var g = map.get(t) || lookupGloss(t);
      if (g && g.th) {
        var thWords = g.th.split(/[\/,\s()]+/).filter(function (tw) { return tw.length >= 2 && /[\u0E00-\u0E7F]/.test(tw); });
        for (var k = 0; k < thWords.length; k++) {
          if (clause.indexOf(thWords[k]) >= 0) score += 14;
        }
      }
    }
    // Check quoted English chunks inside clause against option
    var qMatches = clause.match(/[“"]([^”"]{2,60})[”"]/g) || [];
    for (var qm = 0; qm < qMatches.length; qm++) {
      var inner = qMatches[qm].replace(/[“”"]/g, '').toLowerCase().trim();
      if (inner.length >= 3 && oLow.indexOf(inner) >= 0) score += 80;
    }
    return score;
  }

  function mapClausesToWrongOptions(q, clauses) {
    var wrong = [];
    for (var i = 0; i < q.options.length; i++) {
      if (i !== q.answer) wrong.push({ idx: i, opt: q.options[i] });
    }
    var assigned = {};
    var usedClauses = {};
    if (!clauses.length) return assigned;

    // Pass 1: greedy highest-score specific matching
    var pairs = [];
    for (var w = 0; w < wrong.length; w++) {
      for (var c = 0; c < clauses.length; c++) {
        var sc = scoreClauseMatch(clauses[c], wrong[w].opt);
        if (sc >= 14) pairs.push({ wIdx: wrong[w].idx, cIdx: c, sc: sc });
      }
    }
    pairs.sort(function (a, b) { return b.sc - a.sc; });
    for (var p = 0; p < pairs.length; p++) {
      var pr = pairs[p];
      if (assigned[pr.wIdx] || usedClauses[pr.cIdx]) continue;
      assigned[pr.wIdx] = clauses[pr.cIdx];
      usedClauses[pr.cIdx] = true;
    }
    // Pass 2: if a clause explicitly mentions multiple words together (e.g. "ส่วน launch, launching, launches เป็นรูปกริยา...")
    for (var c2 = 0; c2 < clauses.length; c2++) {
      var cl = clauses[c2];
      for (var w2 = 0; w2 < wrong.length; w2++) {
        if (assigned[wrong[w2].idx]) continue;
        var oLow = String(wrong[w2].opt || '').toLowerCase().trim();
        if (oLow.length >= 2 && new RegExp('\\b' + oLow.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(cl)) {
          assigned[wrong[w2].idx] = cl;
        }
      }
    }
    return assigned;
  }

  function diagnoseGrammarWrong(q, opt) {
    var ans = String(q.options[q.answer] || '').trim();
    var o = String(opt || '').trim();
    var oLow = o.toLowerCase(), aLow = ans.toLowerCase();
    var ctx = String(q.context || q.prompt || '');
    var m = String(q.prompt || '').match(/\((\d+)\)|blank\s*(\d+)/i);
    var blankRe = m ? new RegExp('([A-Za-z’\']+\\s+){0,3}\\(' + (m[1] || m[2]) + '\\)\\s*_+(\\s+[A-Za-z’\']+){0,3}', 'i') : /([A-Za-z’']+\s+){0,3}_{3,}(\s+[A-Za-z’']+){0,3}/;
    var win = (ctx.match(blankRe) || [''])[0];
    var parts = win.split(/\(\d+\)\s*_+|_{3,}/);
    var before = String(parts[0] || '').trim().toLowerCase();
    var after = String(parts[1] || '').trim().toLowerCase();
    var prevWord = (before.match(/([a-z’']+)$/) || ['', ''])[1];
    var nextWord = (after.match(/^([a-z’']+)/) || ['', ''])[1];

    // 1) Connector / Preposition vs Conjunction check
    var prepConn = /^(despite|in spite of|because of|due to|owing to|during|instead of|regardless of)$/;
    var clauseConn = /^(although|though|even though|because|since|while|whereas|unless|until|if|when|before|after)$/;
    var advConn = /^(however|therefore|moreover|furthermore|nevertheless|consequently|meanwhile|otherwise)$/;
    if (prepConn.test(oLow) && clauseConn.test(aLow)) {
      return '“' + o + '” เป็นบุพบท (Preposition) ต้องตามด้วยคำนามหรือ V-ing เท่านั้น แต่หลังช่องว่างมีประโยคสมบูรณ์ (ประธาน + กริยา) จึงต้องใช้คำสันธาน “' + ans + '”';
    }
    if (clauseConn.test(oLow) && prepConn.test(aLow)) {
      return '“' + o + '” เป็นคำสันธานที่ต้องตามด้วยประโยค (ประธาน + กริยา) แต่หลังช่องว่างเป็นเพียงกลุ่มคำนาม/V-ing จึงต้องใช้ “' + ans + '”';
    }
    if (advConn.test(oLow) && (clauseConn.test(aLow) || prepConn.test(aLow))) {
      return '“' + o + '” เป็นคำเชื่อมแบบ Adverb (ใช้คั่นประโยคหลังจุดหรือเซมิโคลอน เช่น ; however,) ไม่สามารถเชื่อมอนุประโยคในตำแหน่งนี้แทน “' + ans + '” ได้';
    }

    // 2) Auxiliary / Modal / To-infinitive / Preposition slot diagnostics
    if (/^(have|has|had)$/.test(prevWord)) {
      if (/ing$/.test(oLow)) return 'หลัง “' + prevWord + '” ในรูป Perfect ต้องตามด้วยกริยาช่อง 3 (V.3 = ' + ans + ') ไม่ใช่รูป V-ing (“' + o + '”)';
      if (/(?:s|es)$/.test(oLow) && !/(?:ed|en)$/.test(oLow)) return 'หลัง “' + prevWord + '” ใช้กริยาเติม -s (“' + o + '”) ไม่ได้ ต้องใช้รูป V.3 (“' + ans + '”)';
      return 'หลัง “' + prevWord + '” ต้องใช้กริยาช่อง 3 (V.3) เพื่อสร้าง Perfect Tense คือ “' + ans + '” ส่วน “' + o + '” ไม่ใช่รูป V.3 ที่เข้าโครงสร้าง';
    }
    if (/^(can|could|will|would|shall|should|must|may|might)$/.test(prevWord)) {
      return 'หลังกริยาช่วย Modal “' + prevWord + '” ต้องตามด้วยกริยาช่อง 1 ไม่ผัน (V.inf = “' + ans + '”) ทันที ห้ามผันเป็น “' + o + '”';
    }
    if (prevWord === 'to' && !/ing$/.test(aLow) && (/(?:ed|ing|s)$/.test(oLow))) {
      return 'หลัง “to” ในรูป Infinitive ต้องใช้กริยาไม่ผัน (“' + ans + '”) จึงใช้รูปผัน “' + o + '” ไม่ได้';
    }
    if (/^(by|for|of|in|on|at|with|without|from|about|after|before)$/.test(prevWord) && /ing$/.test(aLow) && !/ing$/.test(oLow)) {
      return 'หลังบุพบท “' + prevWord + '” กริยาต้องเปลี่ยนเป็นรูป Gerund (V-ing = “' + ans + '”) จึงใช้ “' + o + '” ไม่ได้';
    }
    if (/^(is|am|are|was|were|be|been|being)$/.test(prevWord)) {
      if (/ed$/.test(aLow) && /ing$/.test(oLow)) return 'บริบทนี้ประธานเป็นฝ่ายถูกกระทำ (Passive: be + V.3 = “' + ans + '”) ส่วน “' + o + '” เป็นรูป V-ing ที่แปลว่ากำลังกระทำเอง';
      if (/ing$/.test(aLow) && /ed$/.test(oLow)) return 'บริบทนี้ประธานเป็นผู้กระทำเองจึงต้องใช้ V-ing (“' + ans + '”) ส่วน “' + o + '” เป็นรูป V.3/Passive ความหมายกลับด้าน';
      return 'หลัง Verb to be “' + prevWord + '” รูป “' + o + '” ผิดโครงสร้าง (ควรใช้ “' + ans + '” ให้ตรงความหมาย Active/Passive ของประโยค)';
    }

    // 3) Same-root Word Form / POS mismatch (e.g. operate / operation / operational / operationally)
    if (oLow.length >= 4 && aLow.length >= 4 && oLow.slice(0, 4) === aLow.slice(0, 4)) {
      var posOf = function (w) {
        if (/ly$/.test(w)) return 'คำวิเศษณ์ (Adverb -ly ใช้ขยายกริยา/คุณศัพท์)';
        if (/(?:tion|sion|ment|ness|ity|ance|ence|ship|ism)$/.test(w)) return 'คำนาม (Noun)';
        if (/(?:ful|ous|ive|able|ible|al|ic|less|ant|ent)$/.test(w)) return 'คำคุณศัพท์ (Adjective ใช้ขยายคำนาม)';
        if (/ing$/.test(w)) return 'รูป V-ing (Gerund/Participle)';
        if (/ed$/.test(w)) return 'รูปอดีต/V.3 (-ed)';
        if (/(?:s|es)$/.test(w)) return 'รูปผันเติม -s/-es';
        return 'กริยา/รูปฐาน';
      };
      return '“' + o + '” เป็น' + posOf(oLow) + ' ซึ่งวางผิดตำแหน่งไวยากรณ์ในช่องว่างนี้ (ตำแหน่งนี้ต้องการ' + posOf(aLow) + ' คือ “' + ans + '”)';
    }

    // 4) Vocabulary meaning contrast using dictionary gloss
    var gOpt = lookupGloss(o);
    var gAns = lookupGloss(ans);
    if (gOpt && gOpt.th) {
      return '“' + o + '” แปลว่า “' + gOpt.th + '” ซึ่งความหมายไม่เข้ากับประโยคนี้ (บริบทต้องการ “' + ans + '”' + (gAns && gAns.th ? ' = ' + gAns.th : '') + ')';
    }
    return '';
  }

  function diagnoseSpecificReason(q, idx, mappedClause) {
    if (mappedClause) return mappedClause;
    var opt = String(q.options[idx] || '').trim();
    var ans = String(q.options[q.answer] || '').trim();
    var oLow = opt.toLowerCase();

    if (q.category === 'tc') {
      var gDiag = diagnoseGrammarWrong(q, opt);
      if (gDiag) return gDiag;
    }

    if (q.category === 'qr') {
      var pLow = String(q.prompt || '').toLowerCase();
      if (/how often/.test(pLow)) return 'คำถาม “How often” ถามความถี่ (เช่น twice a week) แต่ “' + opt + '” ไม่ได้บอกความถี่';
      if (/how long/.test(pLow)) return 'คำถาม “How long” ถามระยะเวลา (เช่น for two hours) แต่ “' + opt + '” ไม่ได้ตอบระยะเวลา';
      if (/\bwhere\b/.test(pLow)) return 'คำถาม “Where” ถามสถานที่ แต่ “' + opt + '” ไม่ได้ระบุตำแหน่งหรือสถานที่';
      if (/\bwhen\b|what time/.test(pLow)) return 'คำถามนี้ถามวันหรือเวลา แต่ “' + opt + '” ไม่ได้บอกช่วงเวลาที่ตรงคำถาม';
      if (/would you mind/.test(pLow) && /^yes\b/i.test(opt)) return 'คำถาม “Would you mind...?” ถ้าตอบ “Yes” จะแปลว่า “รังเกียจ/ไม่อนุญาต” ซึ่งตรงข้ามกับการตอบรับสุภาพ (ควรตอบ Not at all / Of course not)';
      if (/\bwhy\b/.test(pLow) && !/why don/.test(pLow)) return 'คำถาม “Why” ต้องการเหตุผล แต่ “' + opt + '” ไม่ได้บอกสาเหตุหรือเหตุผลของเรื่องที่ถาม';
    }

    if (q.category === 'rc') {
      var pRc = String(q.prompt || '');
      var isNeg = /\bnot\b|\bexcept\b|\bfalse\b|\bincorrect\b/i.test(pRc);
      var ctxStr = String(q.context || '');
      if (isNeg) {
        var toks = optionTokens(opt);
        var bestSent = '', bestSc = 0;
        ctxStr.split(/(?<=[.!?])\s+/).forEach(function (s) {
          var sl = s.toLowerCase();
          var sc = toks.filter(function (t) { return sl.indexOf(t) >= 0; }).length;
          if (sc > bestSc) { bestSc = sc; bestSent = s; }
        });
        if (bestSent) {
          return 'ข้อนี้ถามหาข้อยกเว้น (NOT / EXCEPT) แต่ตัวเลือกนี้ “ตรงกับบทอ่านจริง” ตามประโยค “' + bestSent.slice(0, 140) + '” จึงห้ามเลือก';
        }
      }
      if (/\b(all|every|always|never|only|must|completely|permanently|guarantee)\b/i.test(oLow)) {
        return '“' + opt + '” ใช้คำเหมารวมสุดโต่ง (เช่น all / always / never / only) ซึ่งเกินจริงกว่าข้อมูลในบทอ่าน';
      }
      // Find whether key words in option contradict or are absent from passage
      var oToks = optionTokens(opt);
      var missing = oToks.filter(function (t) { return ctxStr.toLowerCase().indexOf(t) < 0; }).slice(0, 3);
      if (missing.length) {
        return 'บทอ่านไม่ได้กล่าวถึงหรือยืนยันประเด็น “' + missing.join(', ') + '” ในตัวเลือกนี้ (คำตอบที่ตรงหลักฐานจริงคือ “' + ans + '”)';
      }
      return 'ตัวเลือกนี้หยิบคำจากบทอ่านมาสลับความหมายหรือสรุปผิดประเด็นจากที่โจทย์ถาม (ข้อที่ตรงหลักฐานคือ “' + ans + '”)';
    }

    // Short / Long conversation or vocab/idiom fallback: cite exact turn clue + gloss
    var gOpt = lookupGloss(opt);
    if (gOpt && gOpt.th) {
      return '“' + opt + '” (' + gOpt.th + ') ไม่สอดคล้องกับบทพูดหรือคำตอบรับของคู่สนทนาในช่องว่างนี้ (ต้องใช้ “' + ans + '”)';
    }
    var sliced = sliceShortConv(q.context, q.prompt);
    var lines = String(sliced.focused || q.context || '').split(/\n+/).filter(Boolean);
    var prevLine = '', replyLine = '';
    for (var i = 0; i < lines.length; i++) {
      if (/\(\d+\)\s*_+/.test(lines[i])) {
        if (i > 0) prevLine = lines[i - 1];
        if (lines[i + 1]) replyLine = lines[i + 1];
        break;
      }
    }
    var ansIsQ = /\?\s*$/.test(ans), optIsQ = /\?\s*$/.test(opt);
    var flaw = '';
    if (/\b(not my fault|your fault|blame|don’t blame|don't blame|should have known)\b/i.test(oLow)) {
      flaw = 'เป็นการปัดความรับผิดชอบหรือโยนความผิดให้คู่สนทนา ซึ่งโทนแข็งและเสียมารยาท';
    } else if (/\b(didn’t|didn't|never|wasn’t|wasn't|don’t|don't)\s+(touch|take|do|care|ask|want|need|know|bother)\b/i.test(oLow)) {
      flaw = 'เป็นการปฏิเสธ/แก้ตัวตัดบท ซึ่งไม่เชื่อมกับเจตนาของบทสนทนา';
    } else if (/\b(anyway|whatever|forget it|doesn’t matter|doesn't matter|none of your|never mind)\b/i.test(oLow)) {
      flaw = 'เป็นการเบี่ยงประเด็นหรือพูดตัดบท ไม่ได้ตอบรับเรื่องที่คู่สนทนากำลังคุยอยู่';
    } else if (/\b(sorry|apolog|my bad|forgive)\b/i.test(oLow) && !/\b(sorry|apolog|should have|my bad|excuse)\b/i.test(ans.toLowerCase())) {
      flaw = 'เป็นการขอโทษ ทั้งที่บริบทตอนนี้ไม่ได้กำลังขอโทษหรือยอมรับผิด';
    } else if (/\b(thank|appreciate|grateful)\b/i.test(oLow) && !/\b(thank|appreciate|grateful|kind)\b/i.test(ans.toLowerCase())) {
      flaw = 'เป็นการกล่าวขอบคุณ ทั้งที่บทพูดก่อนหน้ายังไม่ได้มีการช่วยเหลือหรือคำชมที่ต้องขอบคุณ';
    } else if (optIsQ && !ansIsQ) {
      flaw = 'เป็นประโยคคำถาม แต่ตำแหน่งนี้ต้องการประโยคบอกเล่า/คำตอบรับที่ตรงประเด็น';
    } else if (!optIsQ && ansIsQ) {
      flaw = 'เป็นประโยคบอกเล่า แต่จากคำตอบรับของคู่สนทนา ช่องว่างนี้ควรเป็นประโยคคำถาม';
    } else if (/\b(yes|sure|of course|definitely|certainly|great idea)\b/i.test(oLow) && /\b(no|not|can’t|can't|sorry|afraid|unfortunately|busy)\b/i.test(ans.toLowerCase())) {
      flaw = 'เป็นการตอบตกลง/เห็นด้วย ซึ่งทิศทางตรงข้ามกับบริบทที่ควรปฏิเสธหรือแจ้งข้อจำกัด';
    } else if (/\b(no|can’t|can't|won’t|won't|refuse|impossible|too busy)\b/i.test(oLow) && /\b(yes|sure|glad|happy|of course|certainly|love to|sounds good)\b/i.test(ans.toLowerCase())) {
      flaw = 'เป็นการปฏิเสธ ซึ่งทิศทางตรงข้ามกับบริบทที่กำลังตอบรับอย่างสุภาพ';
    } else {
      // Highlight concrete lexical mismatch from the option itself
      var optWords = optionTokens(opt).slice(0, 3);
      if (optWords.length) {
        flaw = 'พูดถึงประเด็น “' + optWords.join(' / ') + '” ซึ่งหลุดจากหัวข้อที่คู่สนทนากำลังสื่อสารกัน';
      } else {
        flaw = 'ความหมายและน้ำเสียงไม่เข้ากับบริบทของบทสนทนานี้';
      }
    }
    if (replyLine) {
      return 'ตัวเลือกนี้' + flaw + ' จึงขัดกับประโยคตอบรับถัดไป (“' + replyLine.slice(0, 110) + '”)';
    }
    if (prevLine) {
      return 'ตัวเลือกนี้' + flaw + ' จึงไม่สอดรับกับสิ่งที่คู่สนทนาเพิ่งพูด (“' + prevLine.slice(0, 110) + '”)';
    }
    return 'ตัวเลือกนี้' + flaw + ' (คำตอบที่ลงตัวกับสถานการณ์จริงคือ “' + ans + '”)';
  }

  function buildDeepExplainHtml(q, userAns) {
    if (!q || !Array.isArray(q.options)) return '';
    var parsed = extractExplanationParts(q.explanation || '');
    var mapped = mapClausesToWrongOptions(q, parsed.clauses);
    var hasUserWrong = Number.isInteger(userAns) && userAns !== q.answer && userAns >= 0 && userAns < q.options.length;
    var ansLetter = 'ABCD'[q.answer] || '';
    var ansText = String(q.options[q.answer] || '');

    var html = '<div class="vault-feedback-detail v60-explain">';

    // 1) If user picked a wrong option, explain THAT exact choice FIRST!
    if (hasUserWrong) {
      var uLetter = 'ABCD'[userAns] || '';
      var uText = String(q.options[userAns] || '');
      var uReason = diagnoseSpecificReason(q, userAns, mapped[userAns]);
      html += '<div class="v60-exp-picked">' +
        '<div class="v60-exp-tag is-bad">✕ ทำไมข้อที่คุณตอบ (' + uLetter + ') ถึงผิด</div>' +
        '<div class="v60-exp-opt" lang="en"><b>' + uLetter + '.</b> ' + esc(uText) + '</div>' +
        '<p class="v60-exp-p">' + esc(uReason) + '</p>' +
      '</div>';
    }

    // 2) Core reason why the correct answer is right
    var coreWhy = parsed.core || (typeof W.TGAT1V12Evidence === 'function' && W.TGAT1V12Evidence(q)
      ? 'คำตอบที่ถูกคือ “' + ansText + '” เพราะสอดคล้องกับหลักฐานช่วง “' + W.TGAT1V12Evidence(q) + '”'
      : 'คำตอบที่ถูกคือ “' + ansText + '”');
    html += '<div class="v60-exp-right">' +
      '<div class="v60-exp-tag is-ok">✓ ทำไมข้อที่ถูก (' + ansLetter + ') ถึงใช่</div>' +
      '<div class="v60-exp-opt" lang="en"><b>' + ansLetter + '.</b> ' + esc(ansText) + '</div>' +
      '<p class="v60-exp-p">' + esc(coreWhy) + '</p>' +
    '</div>';

    // 3) Breakdown of all remaining wrong distractors (skipping the already-highlighted picked one)
    var others = [];
    for (var j = 0; j < q.options.length; j++) {
      if (j === q.answer || (hasUserWrong && j === userAns)) continue;
      others.push({
        letter: 'ABCD'[j] || String(j + 1),
        text: q.options[j],
        why: diagnoseSpecificReason(q, j, mapped[j])
      });
    }
    if (others.length) {
      html += '<details class="v60-exp-others">' +
        '<summary class="v60-exp-tag is-muted">วิเคราะห์ตัวลวงข้ออื่น (' + others.length + ' ข้อ · แตะเพื่อกางดู)</summary>' +
        '<div class="v60-exp-others-body">' +
        others.map(function (o) {
          return '<div class="v60-exp-item"><b lang="en">' + o.letter + '. ' + esc(o.text) + '</b><p>' + esc(o.why) + '</p></div>';
        }).join('') +
        '</div>' +
      '</details>';
    }
    html += '</div>';
    return html;
  }

  /* =========================================================================
     3. GAME HUB OVERHAUL + 1-TAP MINI-GAMES + NEMESIS MODE (#28, #29)
     ========================================================================= */
  function loadGameStats() {
    try { return JSON.parse(localStorage.getItem(GAME_STAT_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function saveGameStat(id, score) {
    try {
      var st = loadGameStats();
      var prev = st[id] || { best: 0, plays: 0 };
      st[id] = { best: Math.max(prev.best || 0, Number(score) || 0), plays: (prev.plays || 0) + 1, lastAt: Date.now() };
      localStorage.setItem(GAME_STAT_KEY, JSON.stringify(st));
    } catch (_) {}
  }

  function startNemesisMode() {
    var bank = (typeof VLT_BANK !== 'undefined' && Array.isArray(VLT_BANK)) ? VLT_BANK : [];
    if (!bank.length && typeof W.VLT_ensureBank === 'function') {
      W.VLT_ensureBank().then(startNemesisMode);
      return;
    }
    var missed = (typeof VLT_STATE !== 'undefined' && VLT_STATE && VLT_STATE.missed) || {};
    var ranked = Object.keys(missed)
      .filter(function (id) { return Number(missed[id]) >= 1; })
      .sort(function (a, b) { return (missed[b] || 0) - (missed[a] || 0); });
    var qs = [];
    for (var i = 0; i < ranked.length && qs.length < 10; i++) {
      var q = bank.find(function (x) { return x.id === ranked[i]; });
      if (q) qs.push(Object.assign({}, q, { userAnswer: null }));
    }
    if (qs.length < 4) {
      // Fallback: pick challenging (difficulty >= 2) questions across all 5 parts so the boss drill always works
      var hard = bank.filter(function (x) { return (x.difficulty || 1) >= 2; });
      var src = hard.length >= 10 ? hard : bank;
      var shuffled = src.slice().sort(function () { return Math.random() - 0.5; });
      for (var k = 0; k < shuffled.length && qs.length < 10; k++) {
        if (!qs.some(function (z) { return z.id === shuffled[k].id; })) {
          qs.push(Object.assign({}, shuffled[k], { userAnswer: null }));
        }
      }
    }
    if (!qs.length || typeof W.VLT_begin !== 'function') return;
    W.VLT_begin({
      mode: 'practice',
      label: 'ด่านบอสข้อผิดซ้ำ (Nemesis 10 ข้อ)',
      qs: qs,
      index: 0,
      answers: {},
      score: 0,
      combo: 0,
      reviewOn: true
    });
  }

  /* #18 Lesson-linked vocab game using exact words from current Learning Hub chapter */
  function getCurrentChapterInfo() {
    var unit = 1;
    try {
      if (W.TGAT1Hub && typeof W.TGAT1Hub.state === 'function') {
        var hs = W.TGAT1Hub.state();
        if (hs && hs.unit) unit = Number(hs.unit) || 1;
      } else {
        var raw = JSON.parse(localStorage.getItem('tgat1_hub_v46') || '{}');
        if (raw && raw.unit) unit = Number(raw.unit) || 1;
      }
    } catch (_) {}
    var chs = (W.TGAT1_PATH_DATA && Array.isArray(W.TGAT1_PATH_DATA.chapters)) ? W.TGAT1_PATH_DATA.chapters : [];
    var ch = chs.find(function (c) { return c.n === unit; }) || chs[0] || null;
    return { unit: ch ? ch.n : unit, title: ch ? ch.title : ('บทที่ ' + unit), words: (ch && Array.isArray(ch.words)) ? ch.words : [] };
  }

  function startChapterVocabGame() {
    var info = getCurrentChapterInfo();
    var launch = function () {
      var list = (typeof V !== 'undefined' && Array.isArray(V)) ? V : [];
      var targetSet = {};
      info.words.forEach(function (w) { targetSet[String(w || '').toLowerCase().trim()] = true; });
      var idxs = [];
      for (var i = 0; i < list.length; i++) {
        var lw = String((list[i] && list[i][0]) || '').toLowerCase().trim();
        if (targetSet[lw]) idxs.push(i);
      }
      if (idxs.length >= 4 && typeof mkMC === 'function' && typeof quiz === 'function') {
        try { if (typeof STUDIO_SESSION_FINISHED !== 'undefined') STUDIO_SESSION_FINISHED = false; } catch (_) {}
        W.STUDIO_GAME_RETURN = true;
        var picked = idxs.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 12);
        var qs = picked.map(function (ix) { return mkMC(ix); }).filter(Boolean);
        if (qs.length) {
          Q = { mode: 'game', qs: qs, i: 0, ok: 0, xp: 0, combo: 0, max: 0, ans: null, res: { A: [0, 0], B: [0, 0], C: [0, 0] }, miss: [], d: 0, run: 0, again: 'TGAT1V60.startChapterVocab()' };
          quiz();
          return;
        }
      }
      if (typeof W.studioRunVocabGame === 'function') W.studioRunVocabGame('match');
    };
    if ((typeof V === 'undefined' || !V.length) && typeof W.studioEnsureVocab === 'function') {
      W.studioEnsureVocab().then(launch).catch(launch);
    } else {
      launch();
    }
  }

  function countPicsForLevel(lv) {
    try {
      var pics = W.TGAT1_WORD_PICS || {};
      var arr = (typeof V !== 'undefined' && Array.isArray(V)) ? V : [];
      var n = 0;
      for (var i = 0; i < arr.length; i++) {
        if (lv !== 'ALL' && arr[i][3] !== lv) continue;
        var w = String(arr[i][0] || '').toLowerCase().trim();
        if (pics[w] || (typeof hasWordPic === 'function' && hasWordPic(arr[i][0]))) n++;
      }
      return n;
    } catch (_) { return 0; }
  }

  function patchGameHub() {
    // 1) Fix play('pic') so it ALWAYS starts on 1 tap using all 375 TGAT1_WORD_PICS words!
    if (typeof W.play === 'function' && !W.play.__v60) {
      var origPlay = W.play;
      W.play = function (g) {
        if (g === 'pic' && typeof V !== 'undefined' && Array.isArray(V) && typeof mkPic === 'function' && typeof quiz === 'function') {
          var pics = W.TGAT1_WORD_PICS || {};
          var lv = (typeof S !== 'undefined' && S && S.cur) ? S.cur : 'S';
          var hasPicAny = function (idx) {
            var w = String((V[idx] && V[idx][0]) || '').toLowerCase().trim();
            return !!(pics[w] || (typeof hasWordPic === 'function' && hasWordPic(V[idx][0])));
          };
          var levelIdxs = [];
          var allPicIdxs = [];
          for (var i = 0; i < V.length; i++) {
            if (!hasPicAny(i)) continue;
            allPicIdxs.push(i);
            if (V[i][3] === lv) levelIdxs.push(i);
          }
          // Prefer current level; smoothly top up from remaining picture words so it NEVER refuses to start
          var pool = levelIdxs.slice().sort(function () { return Math.random() - 0.5; });
          if (pool.length < 10) {
            var rest = allPicIdxs.filter(function (idx) { return levelIdxs.indexOf(idx) < 0; })
              .sort(function () { return Math.random() - 0.5; });
            pool = pool.concat(rest);
          }
          var picked = pool.slice(0, 10);
          if (picked.length >= 4) {
            if (typeof STUDIO_SESSION_FINISHED !== 'undefined') { try { STUDIO_SESSION_FINISHED = false; } catch (_) {} }
            W.STUDIO_GAME_RETURN = true;
            var qs = picked.map(function (idx) { return mkPic(idx); }).filter(Boolean);
            if (qs.length) {
              Q = { mode: 'game', qs: qs, i: 0, ok: 0, xp: 0, combo: 0, max: 0, ans: null, res: { A: [0, 0], B: [0, 0], C: [0, 0] }, miss: [], d: 0, run: 0, again: "play('pic')" };
              quiz();
              return;
            }
          }
        }
        return origPlay.apply(this, arguments);
      };
      W.play.__v60 = true;
    }

    // 2) Fix studioGameLevel so it updates level IN-PLACE without bouncing tabs or losing scroll!
    W.studioGameLevel = function (l) {
      if (['S', 'A', 'B', 'C'].indexOf(l) < 0) return;
      if (typeof S !== 'undefined' && S) {
        S.cur = l;
        if (typeof save === 'function') save();
      }
      var bar = D.getElementById('v60LvBar');
      if (bar) {
        bar.querySelectorAll('[data-v60-lv]').forEach(function (b) {
          var on = b.getAttribute('data-v60-lv') === l;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var labelEl = D.getElementById('v60LvLabel');
        var map = { S: 'พื้นฐาน (S)', A: 'ง่าย (A)', B: 'กลาง (B)', C: 'ยาก (C)' };
        if (labelEl) labelEl.textContent = 'กำลังใช้ระดับ: ' + (map[l] || l) + ' · กดเกมไหนเล่นได้ทันทีใน 1 แตะ';
        var stBtn = D.getElementById('v60StageBtn');
        if (stBtn && typeof pg === 'function' && typeof tot === 'function') {
          stBtn.textContent = 'เรียนด่านระดับ ' + (map[l] || l) + ' (' + pg(l) + '/' + tot(l) + ') →';
        }
        return;
      }
      if (typeof W.studioGame === 'function') W.studioGame();
    };

    // 3) Clean, 1-Tap Game Hub (zero hidden bouncing tabs!)
    if (typeof W.studioGame === 'function' && !W.studioGame.__v60) {
      W.studioGame = function () {
        var app = D.getElementById('app');
        if (!app) return;
        try { if (typeof STUDIO_PAGE !== 'undefined') STUDIO_PAGE = 'game'; } catch (_) {}
        if (typeof W.studioUpdateChrome === 'function') W.studioUpdateChrome('game');
        var curLv = (typeof S !== 'undefined' && S && S.cur) ? S.cur : 'S';
        var lvNames = { S: 'พื้นฐาน', A: 'ง่าย', B: 'กลาง', C: 'ยาก' };
        var stats = loadGameStats();
        var missedCount = 0;
        try {
          var m = (typeof VLT_STATE !== 'undefined' && VLT_STATE && VLT_STATE.missed) || {};
          missedCount = Object.keys(m).filter(function (k) { return Number(m[k]) >= 1; }).length;
        } catch (_) {}
        var xp = (typeof VLT_STATE !== 'undefined' && VLT_STATE && VLT_STATE.xp) || 0;
        var streak = (typeof VLT_STATE !== 'undefined' && VLT_STATE && VLT_STATE.streak) || 0;
        var badges = (typeof VLT_STATE !== 'undefined' && VLT_STATE && Array.isArray(VLT_STATE.badges)) ? VLT_STATE.badges : [];
        var pCur = typeof pg === 'function' ? pg(curLv) : 0;
        var tCur = typeof tot === 'function' ? tot(curLv) : 0;

        var badgeTag = function (id) {
          var s = stats[id];
          return (s && s.best > 0) ? '<em class="v60-best">สูงสุด ' + s.best + '</em>' : '';
        };

        var miniGames = [
          ['pic', '🖼️', 'ทายคำจากรูป', 'ดูภาพ 3 มิติแล้วทายคำศัพท์ (375 คำพร้อมภาพ)'],
          ['match', '🔗', 'จับคู่คำศัพท์', 'จับคู่คำอังกฤษกับคำแปลไทยให้ไว'],
          ['spell', '🔤', 'สะกดคำให้ถูก', 'เรียงตัวอักษรฝึกจำรูปคำ'],
          ['build', '🧩', 'เรียงประโยค', 'เรียงลำดับคำให้ถูกโครงสร้าง'],
          ['tr', '💬', 'แปลประโยคไว', 'อ่านประโยคแล้วเลือกคำแปลที่ตรงที่สุด'],
          ['free', '♾️', 'เล่นยาวไม่จำกัด', 'ฝึกศัพท์ต่อเนื่องแบบไม่หยุด']
        ];

        app.innerHTML =
          '<div class="st-section-head u-mt-0">' +
            '<div><div class="hc-kicker">ฝึกผ่านเกม · แตะครั้งเดียวเล่นได้ทันที</div>' +
            '<h1 class="st-title">ห้องเกมคำศัพท์ &amp; ข้อสอบไว</h1>' +
            '<p class="st-subtitle">⭐ ' + xp.toLocaleString() + ' XP · 🔥 สตรีค ' + streak + ' วัน · แตะเกมที่อยากเล่นได้เลย ไม่ต้องสลับหลายหน้า</p></div>' +
          '</div>' +

          '<section class="st-card v60-game-sec">' +
            '<div class="v60-sec-top">' +
              '<div><h2>มินิเกมคำศัพท์ (กดเล่นได้ทันที)</h2><p id="v60LvLabel" class="st-subtitle">กำลังใช้ระดับ: ' + esc(lvNames[curLv] || curLv) + ' (' + curLv + ') · กดเกมไหนเล่นได้ทันทีใน 1 แตะ</p></div>' +
              '<div class="ios-seg v60-lv-bar" id="v60LvBar" role="group" aria-label="เลือกระดับความยาก">' +
                ['S', 'A', 'B', 'C'].map(function (l) {
                  var on = l === curLv;
                  return '<button type="button" class="ios-seg-btn' + (on ? ' is-active' : '') + '" data-v60-lv="' + l + '" aria-pressed="' + (on ? 'true' : 'false') + '" data-act="call" data-fn="studioGameLevel" data-args="[&quot;' + l + '&quot;]">' + esc(lvNames[l]) + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="st-grid three u-mt-12">' +
              '<button type="button" class="st-action-card v60-gcard v60-boss-card" data-act="call" data-fn="TGAT1V60.startChapterVocab">' +
                '<span class="v60-gemo" aria-hidden="true">🎮</span>' +
                '<span><b>ฝึกศัพท์บทที่ ' + getCurrentChapterInfo().unit + ' (กำลังเรียน)</b><small>ดึงคำศัพท์ตรงจากบท “' + esc(getCurrentChapterInfo().title) + '” มาควิซทันที</small></span>' +
              '</button>' +
              miniGames.map(function (g) {
                return '<button type="button" class="st-action-card v60-gcard" data-act="call" data-fn="studioRunVocabGame" data-args="[&quot;' + g[0] + '&quot;]">' +
                  '<span class="v60-gemo" aria-hidden="true">' + g[1] + '</span>' +
                  '<span><b>' + esc(g[2]) + badgeTag(g[0]) + '</b><small>' + esc(g[3]) + '</small></span>' +
                '</button>';
              }).join('') +
            '</div>' +
            '<div class="st-inline u-mt-12">' +
              '<button type="button" id="v60StageBtn" class="st-btn secondary small" data-act="call" data-fn="startStage" data-args="[&quot;' + curLv + '&quot;]">เรียนด่านระดับ ' + esc(lvNames[curLv]) + ' (' + pCur + '/' + tCur + ') →</button>' +
              '<button type="button" class="st-btn ghost small" data-act="call" data-fn="V15_startRecall">พิมพ์คำศัพท์จากความหมาย (30 คำ)</button>' +
            '</div>' +
          '</section>' +

          '<section class="st-card v60-game-sec u-mt-14">' +
            '<div class="v60-sec-top"><div><h2>เกมสปรินต์ข้อสอบ TGAT1</h2><p class="st-subtitle">ฝึกความเร็ว จังหวะ และการตัดช้อยส์ตามแนวข้อสอบจริง</p></div></div>' +
            '<div class="st-grid three u-mt-12">' +
              '<button type="button" class="st-action-card v60-gcard v60-boss-card" data-act="call" data-fn="TGAT1V60.startNemesis"><span class="v60-gemo" aria-hidden="true">🎯</span><span><b>ด่านบอสข้อผิดซ้ำ (Nemesis)</b><small>' + (missedCount ? 'รวม ' + missedCount + ' ข้อที่เคยพลาดมาปราบให้ขาด' : 'คัดโจทย์ท้าทาย 10 ข้อทุกพาร์ตมาดวลความแม่น') + '</small></span></button>' +
              '<button type="button" class="st-action-card v60-gcard" data-act="call" data-fn="TGAT1ClozeSprint.start" data-args="[12]"><span class="v60-gemo" aria-hidden="true">⚡</span><span><b>5-Second Cloze Sprint</b><small>เติมช่องว่าง 12 ข้อใน 60 วิ ตอบไวได้โบนัส</small></span></button>' +
              '<button type="button" class="st-action-card v60-gcard" data-act="call" data-fn="TGAT1MoreGames.daily"><span class="v60-gemo" aria-hidden="true">📅</span><span><b>TGAT ประจำวัน</b><small>ท้าทาย 10 ข้อครบ 5 พาร์ต เก็บสถิติต่อเนื่อง</small></span></button>' +
              '<button type="button" class="st-action-card v60-gcard" data-act="call" data-fn="TGAT1MoreGames.climb"><span class="v60-gemo" aria-hidden="true">🏔️</span><span><b>Cloze Climb</b><small>ไต่ระดับเติมบทความทีละขั้น ยิ่งสูงยิ่งคม</small></span></button>' +
              '<button type="button" class="st-action-card v60-gcard" data-act="call" data-fn="TGAT1WordSprint.start" data-args="[&quot;mix&quot;]"><span class="v60-gemo" aria-hidden="true">✨</span><span><b>Word Sprint (772 ข้อ)</b><small>Synonym · รูปคำ · กริยาวลี · คำเชื่อม</small></span></button>' +
              '<button type="button" class="st-action-card v60-gcard" data-act="call" data-fn="VLT_startQuick"><span class="v60-gemo" aria-hidden="true">🎲</span><span><b>สุ่มข้อสอบ 10 ข้อ</b><small>สุ่มครบทุกพาร์ต ฝึกจังหวะไวพร้อมเฉลยละเอียด</small></span></button>' +
              '<button type="button" class="st-action-card v60-gcard" data-act="call" data-fn="VLT_startSprint"><span class="v60-gemo" aria-hidden="true">⏱️</span><span><b>สปรินต์ 90 วินาที</b><small>ทำข้อสอบให้ได้มากที่สุดในเวลาจำกัด</small></span></button>' +
              '<button type="button" class="st-action-card v60-gcard" data-act="call" data-fn="VLT_startReview"><span class="v60-gemo" aria-hidden="true">🔁</span><span><b>แก้มือข้อที่เคยผิด</b><small>เจาะเฉพาะข้อสอบที่เคยพลาดในคลัง</small></span></button>' +
              '<button type="button" class="st-action-card v60-gcard" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;bridge&quot;,15,&quot;mixed&quot;]"><span class="v60-gemo" aria-hidden="true">📚</span><span><b>ตะลุยคลังศัพท์ 9,800+ ข้อ</b><small>พื้นฐาน A1–B2 กริยาวลี และคำเชื่อม</small></span></button>' +
            '</div>' +
          '</section>' +

          '<section class="st-card u-mt-14">' +
            '<div class="hc-kicker">เหรียญความสำเร็จ</div>' +
            '<div class="st-inline u-mt-8">' +
              [['first', 'เริ่มต้นแล้ว'], ['100', 'ครบ 100 ข้อ'], ['500', 'ครบ 500 ข้อ'], ['perfect', 'ทำคะแนนเต็ม'], ['sets5', 'ครบ 5 ชุด'], ['sets20', 'ครบ 20 ชุด'], ['streak3', 'ต่อเนื่อง 3 วัน']].map(function (b) {
                return '<span class="st-badge ' + (badges.indexOf(b[0]) >= 0 ? '' : 'locked') + '">' + b[1] + '</span>';
              }).join('') +
            '</div>' +
          '</section>';
      };
      W.studioGame.__v60 = true;
    }
  }

  /* =========================================================================
     4. EXAM SIMULATION SUITE (#1 Auto-Resume, #2 Timer Mode, #3 Pacing Radar,
        #4 Review Filter, #5 Highlighter, #6 Split-Pane, #7 Bubble Sheet,
        #27 PNG Score Card, #36 Keyboard Shortcuts)
     ========================================================================= */
  function getTimerMode() {
    try {
      var v = localStorage.getItem(TIMER_PREF_KEY);
      if (v === '50' || v === 'untimed' || v === '60') return v;
    } catch (_) {}
    return '60';
  }
  function setTimerMode(v) {
    if (['60', '50', 'untimed'].indexOf(v) < 0) return;
    try { localStorage.setItem(TIMER_PREF_KEY, v); } catch (_) {}
    var bar = D.getElementById('v60TimerBar');
    if (bar) {
      bar.querySelectorAll('[data-v60-tm]').forEach(function (b) {
        var on = b.getAttribute('data-v60-tm') === v;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
  }

  function saveMockResume() {
    try {
      var r = (typeof VLT_RUN !== 'undefined') ? VLT_RUN : null;
      if (!r || r.mode !== 'mock' || !Array.isArray(r.qs) || !r.qs.length) return;
      var payload = {
        setNo: r.setNo,
        label: r.label || '',
        index: r.index || 0,
        answers: r.answers || {},
        flagged: r.flagged || {},
        questionTimes: r.questionTimes || {},
        secondsLeft: r.untimed ? null : Math.max(30, Math.ceil(((r.deadline || 0) - Date.now()) / 1000)),
        untimed: !!r.untimed,
        timerMode: r.timerMode || '60',
        qs: r.qs.map(function (q) { return { id: q.id, options: q.options, answer: q.answer }; }),
        savedAt: Date.now()
      };
      localStorage.setItem(RESUME_KEY, JSON.stringify(payload));
    } catch (_) {}
  }
  function clearMockResume() {
    try { localStorage.removeItem(RESUME_KEY); } catch (_) {}
  }
  function loadMockResume() {
    try {
      var raw = localStorage.getItem(RESUME_KEY);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || !Array.isArray(o.qs) || !o.qs.length) return null;
      // Ignore stale drafts older than 7 days
      if (Date.now() - (o.savedAt || 0) > 7 * 86400000) return null;
      return o;
    } catch (_) { return null; }
  }
  function resumeMock() {
    var saved = loadMockResume();
    if (!saved) return;
    var bank = (typeof VLT_BANK !== 'undefined' && Array.isArray(VLT_BANK)) ? VLT_BANK : [];
    if (!bank.length && typeof W.VLT_ensureBank === 'function') {
      W.VLT_ensureBank().then(resumeMock);
      return;
    }
    var byId = new Map();
    bank.forEach(function (q) { byId.set(q.id, q); });
    var qs = [];
    for (var i = 0; i < saved.qs.length; i++) {
      var ref = saved.qs[i];
      var base = byId.get(ref.id);
      if (!base) continue;
      qs.push(Object.assign({}, base, { options: ref.options || base.options, answer: ref.answer, userAnswer: null }));
    }
    if (!qs.length || typeof W.VLT_begin !== 'function') { clearMockResume(); return; }
    var sec = saved.untimed ? 0 : Math.max(30, Number(saved.secondsLeft) || 3600);
    W.VLT_begin({
      mode: 'mock',
      setNo: saved.setNo || 1,
      label: saved.label || ('ชุดที่ ' + (saved.setNo || 1)),
      qs: qs,
      index: Math.min(saved.index || 0, qs.length - 1),
      answers: saved.answers || {},
      flagged: saved.flagged || {},
      questionTimes: saved.questionTimes || {},
      questionStartedAt: Date.now(),
      started: Date.now(),
      deadline: saved.untimed ? (Date.now() + 86400000) : (Date.now() + sec * 1000),
      seconds: sec,
      untimed: !!saved.untimed,
      timerMode: saved.timerMode || '60',
      score: 0,
      combo: 0,
      reviewOn: false
    });
  }

  /* #5 Passage Highlighter: toggleable sentence-tap highlight in passages */
  function toggleHighlighter(color) {
    if (color === 'clear') {
      HL_ACTIVE = false;
      D.querySelectorAll('.v60-hl-y, .v60-hl-b').forEach(function (el) {
        el.classList.remove('v60-hl-y', 'v60-hl-b');
      });
      syncHlBar();
      return;
    }
    if (HL_ACTIVE && HL_COLOR === color) {
      HL_ACTIVE = false;
    } else {
      HL_ACTIVE = true;
      HL_COLOR = color;
    }
    syncHlBar();
  }
  function syncHlBar() {
    D.querySelectorAll('[data-v60-hl]').forEach(function (btn) {
      var c = btn.getAttribute('data-v60-hl');
      var on = HL_ACTIVE && HL_COLOR === c;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    D.documentElement.classList.toggle('v60-hl-mode', HL_ACTIVE);
  }
  function wrapPassageSentences(container) {
    if (!container || container.getAttribute('data-v60-hl-ready') === '1') return;
    container.setAttribute('data-v60-hl-ready', '1');
    // Wrap plain text sentences cleanly in span.v60-sent so tapping any sentence highlights it without touching buttons/pills
    var walker = D.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      if (n.parentElement && n.parentElement.closest('button,summary,.vault-pill,.v60-hl-bar')) continue;
      nodes.push(n);
    }
    nodes.forEach(function (tn) {
      var parts = tn.nodeValue.split(/(?<=[.!?])\s+/);
      if (!parts.length) return;
      var frag = D.createDocumentFragment();
      parts.forEach(function (part, idx) {
        var sp = D.createElement('span');
        sp.className = 'v60-sent';
        sp.textContent = part + (idx < parts.length - 1 ? ' ' : '');
        frag.appendChild(sp);
      });
      if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
    });
  }

  /* #27 Shareable PNG Score Card Export */
  function exportScoreCard() {
    var r = (typeof VLT_RESULT !== 'undefined') ? VLT_RESULT : null;
    if (!r) return;
    try {
      var cv = D.createElement('canvas');
      cv.width = 1080; cv.height = 1350;
      var ctx = cv.getContext('2d');
      var pct = r.total ? Math.round((r.score / r.total) * 100) : 0;

      // Soft warm paper gradient background
      var grad = ctx.createLinearGradient(0, 0, 1080, 1350);
      grad.addColorStop(0, '#F7F5EE');
      grad.addColorStop(1, '#EBF1FA');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1080, 1350);

      // Card container
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(70, 90, 940, 1170, 44);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,23,42,0.08)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Header
      ctx.fillStyle = '#2563EB';
      ctx.font = '700 28px "IBM Plex Sans Thai", sans-serif';
      ctx.fillText('TGAT1 ENGLISH STUDIO · SCORE REPORT', 130, 175);

      var nick = '';
      try { nick = (typeof STUDIO_PROFILE !== 'undefined' && STUDIO_PROFILE && STUDIO_PROFILE.name) || ''; } catch (_) {}
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 50px "IBM Plex Sans Thai", sans-serif';
      ctx.fillText(nick ? ('ผลสอบของ ' + nick) : 'สรุปผลสอบจำลอง TGAT1', 130, 245);

      ctx.fillStyle = '#64748B';
      ctx.font = '500 28px "IBM Plex Sans Thai", sans-serif';
      var dateStr = new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
      ctx.fillText((r.setNo ? 'ชุดที่ ' + r.setNo + ' · ' : '') + dateStr, 130, 295);

      // Score Ring
      var cx = 540, cy = 545, rad = 165;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 26;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, rad, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (pct / 100));
      ctx.strokeStyle = pct >= 80 ? '#10B981' : pct >= 60 ? '#2563EB' : '#F59E0B';
      ctx.lineWidth = 26;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'center';
      ctx.font = '800 108px "IBM Plex Sans Thai", sans-serif';
      ctx.fillText(String(r.score), cx, cy + 20);
      ctx.fillStyle = '#64748B';
      ctx.font = '600 32px "IBM Plex Sans Thai", sans-serif';
      ctx.fillText('เต็ม ' + r.total + ' คะแนน (' + pct + '%)', cx, cy + 72);
      ctx.textAlign = 'left';

      // Part breakdown bars
      var cats = [
        ['qr', 'Question–Response'],
        ['short', 'Short Conversation'],
        ['long', 'Long Conversation'],
        ['tc', 'Text Completion'],
        ['rc', 'Reading Comprehension']
      ];
      var y = 805;
      cats.forEach(function (c) {
        var qs = (r.scored || []).filter(function (q) { return q.category === c[0]; });
        if (!qs.length) return;
        var ok = qs.filter(function (q) { return q.userAnswer === q.answer; }).length;
        var ratio = ok / qs.length;
        ctx.fillStyle = '#0F172A';
        ctx.font = '600 28px "IBM Plex Sans Thai", sans-serif';
        ctx.fillText(c[1], 130, y);
        ctx.textAlign = 'right';
        ctx.fillText(ok + '/' + qs.length, 950, y);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#E2E8F0';
        ctx.beginPath(); ctx.roundRect(130, y + 14, 820, 18, 9); ctx.fill();
        ctx.fillStyle = ratio >= 0.75 ? '#10B981' : ratio >= 0.5 ? '#2563EB' : '#F59E0B';
        ctx.beginPath(); ctx.roundRect(130, y + 14, Math.max(18, 820 * ratio), 18, 9); ctx.fill();
        y += 74;
      });

      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 24px "IBM Plex Sans Thai", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TGAT1 English Studio · ฝึกทุกวัน คะแนนขยับจริง', 540, 1215);

      var a = D.createElement('a');
      a.download = 'tgat1-score-' + r.score + '.png';
      a.href = cv.toDataURL('image/png');
      D.body.appendChild(a);
      a.click();
      a.remove();
    } catch (_) {}
  }

  /* #3 + #4 Review Filter & Pacing Radar */
  function setReviewFilter(f) {
    REVIEW_FILTER = f || 'wrong';
    var bar = D.getElementById('v60RevFilter');
    if (bar) {
      bar.querySelectorAll('[data-v60-rf]').forEach(function (b) {
        var on = b.getAttribute('data-v60-rf') === REVIEW_FILTER;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    var list = D.getElementById('v60RevList');
    if (list) renderFilteredReviewInto(list);
  }

  function renderFilteredReviewInto(host) {
    var r = (typeof VLT_RESULT !== 'undefined') ? VLT_RESULT : null;
    if (!r || !Array.isArray(r.scored)) return;
    var times = r.questionTimes || {};
    var flags = r.flagged || {};
    var items = r.scored.filter(function (q, idx) {
      if (REVIEW_FILTER === 'wrong') return q.userAnswer !== q.answer;
      if (REVIEW_FILTER === 'flagged') return !!(flags[q.id] || flags[idx]);
      if (REVIEW_FILTER === 'slow') return (Number(times[q.id]) || 0) >= 75;
      return true;
    });
    if (!items.length) {
      host.innerHTML = '<p class="st-subtitle u-mt-10">ไม่มีข้อสอบในตัวกรองนี้</p>';
      return;
    }
    host.innerHTML = items.slice(0, 60).map(function (q, i) {
      var ok = q.userAnswer === q.answer;
      var sec = Math.round(Number(times[q.id]) || 0);
      var tBlank = extractTargetBlank(q.prompt);
      var ctxObj = q.category === 'short' ? sliceShortConv(q.context, q.prompt) : { focused: q.context || '', sliced: false };
      var ctxHtml = ctxObj.focused
        ? '<div class="vault-context">' + (isDialogueText(ctxObj.focused, q.category) ? formatDialogueTurns(ctxObj.focused, tBlank) : formatReadingPassage(ctxObj.focused, tBlank)) + '</div>'
        : '';
      return '<div class="vault-review v60-rev-item">' +
        '<div class="st-inline u-between"><b>' + (i + 1) + '. ' + esc(q.prompt) + '</b>' +
        '<span class="st-tag ' + (ok ? 'blue' : '') + '">' + (ok ? '✓ ถูก' : '✕ ผิด') + (sec > 0 ? ' · ' + sec + ' วิ' : '') + '</span></div>' +
        ctxHtml +
        '<p class="vault-muted u-mt-6">คำตอบของคุณ: <b>' + (Number.isInteger(q.userAnswer) ? ('ABCD'[q.userAnswer] + '. ' + esc(q.options[q.userAnswer])) : 'ไม่ได้ตอบ') + '</b></p>' +
        buildDeepExplainHtml(q, q.userAnswer) +
      '</div>';
    }).join('');
  }

  /* =========================================================================
     5. PATCH EXISTING EXAM HOOKS CLEANLY
     ========================================================================= */
  function patchExamEngine() {
    // A) Turn-by-turn Dialogue + Centered Editorial Reading inside VLT_renderContext
    if (typeof W.VLT_renderContext === 'function' && !W.VLT_renderContext.__v60) {
      W.VLT_renderContext = function (q) {
        if (!q || !q.context) return '';
        var isShort = q.category === 'short';
        var isDialogue = isDialogueText(q.context, q.category);
        var targetBlank = extractTargetBlank(q.prompt);
        var filledMap = collectFilledBlanks(q);
        var spotTerms = (!isDialogue && q.category === 'rc') ? extractRcSpotTerms(q.prompt) : [];
        var sliced = isShort ? sliceShortConv(q.context, q.prompt) : { focused: q.context, full: q.context, sliced: false };
        var bodyText = sliced.focused || q.context;
        var htmlText = isDialogue
          ? formatDialogueTurns(bodyText, targetBlank, filledMap)
          : formatReadingPassage(bodyText, targetBlank, filledMap, spotTerms);
        var isReading = !isDialogue && (q.category === 'rc' || q.category === 'tc' || bodyText.length > 220);

        var sizeBar =
          '<div class="v60-rsize-bar" role="group" aria-label="ปรับขนาดตัวอักษรบทอ่าน">' +
            '<button type="button" class="v60-hl-btn" data-v60-rsize="-1" aria-label="ลดขนาดตัวอักษร">A-</button>' +
            '<button type="button" class="v60-hl-btn" data-v60-rsize="1" aria-label="เพิ่มขนาดตัวอักษร">A+</button>' +
          '</div>';
        var topBar = '<div class="v60-ctx-bar">' +
          sizeBar +
          (isReading
            ? '<div class="v60-hl-bar" role="group" aria-label="ปากกาไฮไลต์บทอ่าน">' +
                '<button type="button" class="v60-hl-btn' + (HL_ACTIVE && HL_COLOR === 'yellow' ? ' is-active' : '') + '" data-v60-hl="yellow" aria-pressed="' + (HL_ACTIVE && HL_COLOR === 'yellow') + '" data-act="call" data-fn="TGAT1V60.toggleHl" data-args="[&quot;yellow&quot;]">🖍️ เหลือง</button>' +
                '<button type="button" class="v60-hl-btn' + (HL_ACTIVE && HL_COLOR === 'blue' ? ' is-active' : '') + '" data-v60-hl="blue" aria-pressed="' + (HL_ACTIVE && HL_COLOR === 'blue') + '" data-act="call" data-fn="TGAT1V60.toggleHl" data-args="[&quot;blue&quot;]">🩵 ฟ้า</button>' +
                '<button type="button" class="v60-hl-btn" data-act="call" data-fn="TGAT1V60.toggleHl" data-args="[&quot;clear&quot;]">ล้าง</button>' +
              '</div>'
            : '') +
        '</div>';

        var fullToggle = sliced.sliced
          ? '<details class="v60-full-ctx"><summary>ดูบทสนทนาเต็มทั้ง 3 ช่วง</summary><div class="v60-full-body">' +
              formatDialogueTurns(sliced.full, targetBlank, filledMap) +
            '</div></details>'
          : '';

        return '<div class="vault-context' + (isReading ? ' v60-is-reading' : '') + (isDialogue ? ' v60-is-dialogue' : '') + (isShort ? ' v60-is-short' : '') + '">' + topBar + '<div class="v60-ctx-body">' + htmlText + '</div>' + fullToggle + '</div>';
      };
      W.VLT_renderContext.__v60 = true;
    }

    // B) Replace generic VLT_explainPanel with Deep Point-by-Point Explanation Engine + Concrete Hints (#17)
    if (typeof W.VLT_explainPanel === 'function' && !W.VLT_explainPanel.__v60) {
      W.VLT_explainPanel = function (q) {
        var userAns = null;
        if (q && Number.isInteger(q.userAnswer)) {
          userAns = q.userAnswer;
        } else if (typeof VLT_RUN !== 'undefined' && VLT_RUN && VLT_RUN.answers && q && Number.isInteger(VLT_RUN.answers[q.id])) {
          userAns = VLT_RUN.answers[q.id];
        }
        return buildDeepExplainHtml(q, userAns);
      };
      W.VLT_explainPanel.__v60 = true;
    }
    W.VLT_hintText = buildConcreteHint;

    // B2) #2 Exam Set Difficulty Tier Badges (Sets 1-4 มือใหม่, 5-12 มาตรฐาน, 13-20 เข้มข้น)
    if (typeof W.VLT_showSets === 'function' && !W.VLT_showSets.__v60) {
      var origShowSets = W.VLT_showSets;
      W.VLT_showSets = function () {
        var ret = origShowSets.apply(this, arguments);
        decorateExamSetTiers();
        return ret;
      };
      W.VLT_showSets.__v60 = true;
    }
    if (typeof W.VLT_home === 'function' && !W.VLT_home.__v60) {
      var origVltHome = W.VLT_home;
      W.VLT_home = function () {
        var ret = origVltHome.apply(this, arguments);
        decorateExamSetTiers();
        return ret;
      };
      W.VLT_home.__v60 = true;
    }

    // C) Hook VLT_begin to apply custom Timer Mode (#2) + save initial resume snapshot
    if (typeof W.VLT_begin === 'function' && !W.VLT_begin.__v60) {
      var origBegin = W.VLT_begin;
      W.VLT_begin = function (run) {
        if (run && run.mode === 'mock' && !run.timerMode) {
          var tm = getTimerMode();
          run.timerMode = tm;
          if (tm === '50') {
            run.seconds = 3000;
            run.deadline = Date.now() + 3000000;
          } else if (tm === 'untimed') {
            run.untimed = true;
            run.seconds = 0;
            run.deadline = Date.now() + 86400000;
          }
        }
        var ret = origBegin.apply(this, arguments);
        if (run && run.mode === 'mock') {
          if (run.untimed && typeof W.VLT_stopTimer === 'function') W.VLT_stopTimer();
          saveMockResume();
        }
        return ret;
      };
      W.VLT_begin.__v60 = true;
    }

    // D) Hook VLT_renderQuiz for Auto-Resume + Centered Reading Flow + Top Question Strip (#16) + Strike-through (#9)
    if (typeof W.VLT_renderQuiz === 'function' && !W.VLT_renderQuiz.__v60) {
      var origRenderQuiz = W.VLT_renderQuiz;
      W.VLT_renderQuiz = function () {
        var ret = origRenderQuiz.apply(this, arguments);
        var r = (typeof VLT_RUN !== 'undefined') ? VLT_RUN : null;
        if (r && r.mode === 'mock') {
          saveMockResume();
          if (r.untimed) {
            var cl = D.getElementById('vltClock');
            if (cl) cl.textContent = 'ไม่จับเวลา';
            var dt = D.getElementById('vltDockTime');
            if (dt) dt.textContent = 'ไม่จับเวลา';
          }
        }
        var qcard = D.querySelector('#app .vault-qcard');
        if (qcard) {
          // #16 Top 1-tap horizontal question number strip for multi-question runs
          if (r && Array.isArray(r.qs) && r.qs.length > 1 && !qcard.querySelector('.v60-qstrip')) {
            var strip = D.createElement('div');
            strip.className = 'v60-qstrip';
            strip.setAttribute('role', 'navigation');
            strip.setAttribute('aria-label', 'แถบกระโดดข้ามข้อ');
            strip.innerHTML = r.qs.map(function (item, idx) {
              var done = r.answers && Number.isInteger(r.answers[item.id]);
              var fl = r.flagged && (r.flagged[idx] || r.flagged[item.id]);
              var cur = idx === r.index;
              var cls = 'v60-qs-btn' + (cur ? ' is-cur' : '') + (done ? ' is-done' : '') + (fl ? ' is-flag' : '');
              return '<button type="button" class="' + cls + '" data-v60-jump="' + idx + '" aria-label="ข้อ ' + (idx + 1) + '">' + (idx + 1) + '</button>';
            }).join('');
            qcard.insertBefore(strip, qcard.firstChild);
            var activeBtn = strip.querySelector('.is-cur');
            if (activeBtn && strip.scrollWidth > strip.clientWidth) {
              strip.scrollLeft = Math.max(0, activeBtn.offsetLeft - Math.floor(strip.clientWidth / 2) + Math.floor(activeBtn.offsetWidth / 2));
            }
          }
          // #9 1-tap choice strike-through button on active options
          qcard.querySelectorAll('.vault-option:not(:disabled)').forEach(function (optBtn) {
            if (optBtn.querySelector('.v60-elim-x')) return;
            var x = D.createElement('span');
            x.setAttribute('role', 'button');
            x.setAttribute('tabindex', '0');
            x.className = 'v60-elim-x';
            x.setAttribute('data-v60-elim-opt', '1');
            x.setAttribute('aria-label', 'ขีดฆ่าตัดตัวเลือกนี้ทิ้ง');
            x.setAttribute('title', 'แตะเพื่อตัดช้อยส์นี้ทิ้ง');
            x.textContent = '✕';
            optBtn.appendChild(x);
          });
        }
        // Centered single-column reading & dialogue flow (passage/dialogue on top, choices cleanly below)
        var ctxBox = qcard && qcard.querySelector('.vault-context');
        if (qcard && ctxBox) {
          qcard.classList.add('v60-read-flow');
          if (ctxBox.classList.contains('v60-is-reading')) {
            wrapPassageSentences(ctxBox.querySelector('.v60-ctx-body'));
          }
        }
        // Remove duplicate generic explanation line right above .v60-explain so feedback is crisp & zero-redundancy
        var fb = D.querySelector('#app .vault-feedback');
        if (fb && fb.querySelector('.v60-explain')) {
          var children = fb.children;
          for (var i = 0; i < children.length; i++) {
            var ch = children[i];
            if (ch.classList.contains('u-mt-7') || ch.classList.contains('u-mt-5')) {
              ch.style.display = 'none';
            }
          }
        }
        return ret;
      };
      W.VLT_renderQuiz.__v60 = true;
    }

    // E) #7 Interactive 1-60 Bubble Sheet Modal before submitting mock exam
    if (typeof W.VLT_confirmFinish === 'function' && !W.VLT_confirmFinish.__v60) {
      W.VLT_confirmFinish = function (miss) {
        if (D.getElementById('studioModal')) return;
        var r = (typeof VLT_RUN !== 'undefined') ? VLT_RUN : null;
        var bubbleHtml = '';
        if (r && Array.isArray(r.qs) && r.qs.length) {
          var flaggedCount = 0;
          bubbleHtml = '<div class="v60-bubble-grid" role="group" aria-label="กระดาษคำตอบ 1 ถึง ' + r.qs.length + '">' +
            r.qs.map(function (q, idx) {
              var ans = r.answers && Number.isInteger(r.answers[q.id]);
              var fl = r.flagged && (r.flagged[idx] || r.flagged[q.id]);
              if (fl) flaggedCount++;
              var cls = 'v60-bub' + (ans ? ' is-done' : ' is-blank') + (fl ? ' is-flag' : '') + (idx === r.index ? ' is-cur' : '');
              return '<button type="button" class="' + cls + '" data-v60-jump="' + idx + '" aria-label="ไปข้อ ' + (idx + 1) + (ans ? ' ตอบแล้ว' : ' ยังไม่ตอบ') + '">' + (idx + 1) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="v60-bub-legend">' +
            '<span><i class="is-done"></i> ตอบแล้ว (' + (r.qs.length - miss) + ')</span>' +
            '<span><i class="is-blank"></i> ยังว่าง (' + miss + ')</span>' +
            '<span><i class="is-flag"></i> ปักหมุด (' + flaggedCount + ')</span>' +
          '</div>';
        }
        if (typeof W.studioModal === 'function') {
          W.studioModal(
            '<div class="hc-kicker">ตรวจกระดาษคำตอบก่อนส่ง</div>' +
            '<h2 class="u-h-sm-tight u-mt-4">' + (miss ? 'ยังไม่ได้ตอบ ' + miss + ' ข้อ' : 'ตอบครบทุกข้อแล้ว!') + '</h2>' +
            '<p class="st-subtitle">แตะเลขข้อด้านล่างเพื่อกระโดดกลับไปแก้หรือเก็บข้อที่เว้นไว้ได้ทันที</p>' +
            bubbleHtml +
            '<div class="st-inline u-mt-14">' +
              '<button type="button" class="st-btn" data-act="call" data-fn="VLT_finish">ส่งข้อสอบและดูเฉลย</button>' +
              '<button type="button" class="st-btn secondary" data-act="call" data-fn="studioCloseModal">ทำต่อ</button>' +
            '</div>'
          );
        }
      };
      W.VLT_confirmFinish.__v60 = true;
    }

    // F) Preserve questionTimes & flagged on VLT_finish + clear resume draft
    if (typeof W.VLT_finish === 'function' && !W.VLT_finish.__v60) {
      var origFinish = W.VLT_finish;
      W.VLT_finish = function () {
        var r = (typeof VLT_RUN !== 'undefined') ? VLT_RUN : null;
        var times = r && r.questionTimes ? Object.assign({}, r.questionTimes) : {};
        var flags = r && r.flagged ? Object.assign({}, r.flagged) : {};
        if (r && r.mode === 'mock' && typeof W.VLT_stampCurrentV12 === 'function') {
          try { W.VLT_stampCurrentV12(); times = Object.assign({}, r.questionTimes || {}); } catch (_) {}
        }
        clearMockResume();
        var ret = origFinish.apply(this, arguments);
        if (typeof VLT_RESULT !== 'undefined' && VLT_RESULT) {
          VLT_RESULT.questionTimes = times;
          VLT_RESULT.flagged = flags;
          enrichResultScreen();
        }
        return ret;
      };
      W.VLT_finish.__v60 = true;
    }

    // G) Enhance Exam Center with Auto-Resume Card (#1) + Timer Mode Bar (#2)
    if (typeof W.studioExam === 'function' && !W.studioExam.__v60) {
      var origExam = W.studioExam;
      W.studioExam = function () {
        var ret = origExam.apply(this, arguments);
        var firstCard = D.querySelector('#app .ex-card');
        if (firstCard && !firstCard.querySelector('#v60TimerBar')) {
          var tm = getTimerMode();
          var timerHtml =
            '<div class="v60-timer-wrap">' +
              '<span class="v60-timer-lbl">โหมดจับเวลา:</span>' +
              '<div class="ios-seg v60-timer-seg" id="v60TimerBar" role="group" aria-label="เลือกโหมดเวลาสอบ">' +
                [['60', '60 นาที (จริง)'], ['50', '50 นาที (กดดัน)'], ['untimed', 'ไม่จับเวลา']].map(function (x) {
                  var on = tm === x[0];
                  return '<button type="button" class="ios-seg-btn' + (on ? ' is-active' : '') + '" data-v60-tm="' + x[0] + '" aria-pressed="' + on + '" data-act="call" data-fn="TGAT1V60.setTimerMode" data-args="[&quot;' + x[0] + '&quot;]">' + x[1] + '</button>';
                }).join('') +
              '</div>' +
            '</div>';
          var act = firstCard.querySelector('.ex-actions');
          if (act) act.insertAdjacentHTML('beforebegin', timerHtml);
        }
        var saved = loadMockResume();
        var app = D.getElementById('app');
        if (saved && app && !D.getElementById('v60ResumeCard')) {
          var ansCount = Object.keys(saved.answers || {}).length;
          var cardHtml =
            '<div class="st-card v60-resume-card u-mt-12" id="v60ResumeCard">' +
              '<div><div class="hc-kicker">ข้อสอบที่ทำค้างไว้</div>' +
              '<b>ชุดที่ ' + esc(saved.setNo || 1) + ' · ข้อ ' + ((saved.index || 0) + 1) + '/' + saved.qs.length + ' (ตอบแล้ว ' + ansCount + ' ข้อ)</b></div>' +
              '<div class="st-inline">' +
                '<button type="button" class="st-btn small" data-act="call" data-fn="TGAT1V60.resumeMock">ทำต่อจากเดิม →</button>' +
                '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1V60.discardResume">เริ่มใหม่</button>' +
              '</div>' +
            '</div>';
          var head = app.querySelector('.ex-head');
          if (head) head.insertAdjacentHTML('afterend', cardHtml);
        }
        decorateExamSetTiers();
        return ret;
      };
      W.studioExam.__v60 = true;
    }
  }

  function decorateExamSetTiers() {
    D.querySelectorAll('#app .vault-sets .vault-set').forEach(function (btn) {
      if (btn.querySelector('.v60-tier')) return;
      var m = String(btn.textContent || '').match(/ชุดที่\s*(\d+)/);
      var n = m ? Number(m[1]) : 0;
      if (!n) return;
      var tier = n <= 4
        ? { cls: 'is-easy', label: '🌱 มือใหม่' }
        : n <= 12
          ? { cls: 'is-std', label: '⚡ มาตรฐาน' }
          : { cls: 'is-hard', label: '🔥 เข้มข้น' };
      var tag = D.createElement('span');
      tag.className = 'v60-tier ' + tier.cls;
      tag.textContent = tier.label;
      btn.insertBefore(tag, btn.firstChild);
    });
  }

  function enrichResultScreen() {
    var r = (typeof VLT_RESULT !== 'undefined') ? VLT_RESULT : null;
    var view = D.querySelector('#app .vault-view');
    if (!r || !view || view.querySelector('#v60ResultTools')) return;

    // 1) #3 Pacing Radar + #27 PNG Export Button
    var times = r.questionTimes || {};
    var spTimes = [], rdTimes = [];
    (r.scored || []).forEach(function (q) {
      var t = Number(times[q.id]) || 0;
      if (t <= 0) return;
      if (['qr', 'short', 'long'].indexOf(q.category) >= 0) spTimes.push(t);
      else rdTimes.push(t);
    });
    var avg = function (arr) { return arr.length ? Math.round(arr.reduce(function (a, b) { return a + b; }, 0) / arr.length) : 0; };
    var spAvg = avg(spTimes), rdAvg = avg(rdTimes);

    var pacingHtml = (spAvg || rdAvg)
      ? '<div class="v60-pacing-grid">' +
          '<div class="v60-pace-box"><span>Speaking เฉลี่ย</span><b>' + (spAvg ? spAvg + ' วิ/ข้อ' : '—') + '</b><small>' + (spAvg > 55 ? 'ควรเร่งให้ต่ำกว่า 50 วิ/ข้อ' : 'จังหวะดีเยี่ยม') + '</small></div>' +
          '<div class="v60-pace-box"><span>Reading เฉลี่ย</span><b>' + (rdAvg ? rdAvg + ' วิ/ข้อ' : '—') + '</b><small>' + (rdAvg > 72 ? 'กินเวลาเกินเกณฑ์ ลอง Skimming' : 'คุมเวลาได้ยอดเยี่ยม') + '</small></div>' +
        '</div>'
      : '';

    var toolsHtml =
      '<div class="st-card u-mt-14" id="v60ResultTools">' +
        '<div class="st-inline u-between">' +
          '<div><div class="hc-kicker">วิเคราะห์เวลา &amp; แชร์ผลคะแนน</div><b>สรุปความเร็วและบันทึกภาพผลสอบ</b></div>' +
          '<button type="button" class="st-btn secondary small" data-act="call" data-fn="TGAT1V60.exportScoreCard">📸 บันทึกการ์ดคะแนน (PNG)</button>' +
        '</div>' +
        pacingHtml +
      '</div>';

    var sumEl = view.querySelector('.tg-sum') || view.querySelector('.vault-grid');
    if (sumEl) sumEl.insertAdjacentHTML('afterend', toolsHtml);

    // 2) #4 Interactive Review Filter replacing static wrong list
    var reviewHost = Array.from(view.querySelectorAll('.vault-hero')).find(function (el) {
      return /ทบทวนคำตอบ|ไม่มีข้อที่ผิด/.test(el.textContent || '');
    });
    if (reviewHost && Array.isArray(r.scored) && r.scored.length) {
      var wrongN = r.scored.filter(function (q) { return q.userAnswer !== q.answer; }).length;
      var flagN = r.scored.filter(function (q, idx) { return !!(r.flagged && (r.flagged[q.id] || r.flagged[idx])); }).length;
      var slowN = r.scored.filter(function (q) { return (Number(times[q.id]) || 0) >= 75; }).length;
      REVIEW_FILTER = wrongN > 0 ? 'wrong' : 'all';
      reviewHost.innerHTML =
        '<h2>ตรวจเฉลยละเอียดทุกตัวเลือก</h2>' +
        '<div class="ios-seg u-mt-8" id="v60RevFilter" role="group" aria-label="กรองข้อสอบเพื่อทบทวน">' +
          '<button type="button" class="ios-seg-btn' + (REVIEW_FILTER === 'wrong' ? ' is-active' : '') + '" data-v60-rf="wrong" data-act="call" data-fn="TGAT1V60.setReviewFilter" data-args="[&quot;wrong&quot;]">ข้อผิด (' + wrongN + ')</button>' +
          '<button type="button" class="ios-seg-btn' + (REVIEW_FILTER === 'all' ? ' is-active' : '') + '" data-v60-rf="all" data-act="call" data-fn="TGAT1V60.setReviewFilter" data-args="[&quot;all&quot;]">ทั้งหมด (' + r.scored.length + ')</button>' +
          '<button type="button" class="ios-seg-btn" data-v60-rf="flagged" data-act="call" data-fn="TGAT1V60.setReviewFilter" data-args="[&quot;flagged&quot;]">ปักหมุด (' + flagN + ')</button>' +
          '<button type="button" class="ios-seg-btn" data-v60-rf="slow" data-act="call" data-fn="TGAT1V60.setReviewFilter" data-args="[&quot;slow&quot;]">ใช้เวลานาน (' + slowN + ')</button>' +
        '</div>' +
        '<div id="v60RevList" class="u-mt-12"></div>' +
        (wrongN ? '<button type="button" class="vault-btn gold u-mt-12" data-act="call" data-fn="VLT_retryWrong">🔁 ทำข้อที่ผิดซ้ำทันที</button>' : '');
      renderFilteredReviewInto(D.getElementById('v60RevList'));
    }
  }

  /* =========================================================================
     6. GLOBAL DELEGATED EVENTS: BUBBLE JUMP, STRIKE-THROUGH, TTS, ZOOM, KEYS
     ========================================================================= */
  D.addEventListener('click', function (e) {
    // #9 1-tap Choice Strike-through (capture phase so parent .vault-option does not submit answer)
    var elim = e.target && e.target.closest && e.target.closest('[data-v60-elim-opt]');
    if (elim) {
      e.preventDefault();
      e.stopPropagation();
      var opt = elim.closest('.vault-option');
      if (opt) {
        var struck = opt.classList.toggle('v60-struck');
        elim.setAttribute('aria-pressed', struck ? 'true' : 'false');
      }
      return;
    }
    // #15 Dual-voice dialogue TTS
    var dlgBtn = e.target && e.target.closest && e.target.closest('[data-v60-dlg-tts]');
    if (dlgBtn) {
      e.preventDefault();
      e.stopPropagation();
      speakDialogue(dlgBtn.getAttribute('data-v60-dlg-tts'));
      return;
    }
    // #20 Inline A-/A+ reading font size zoom
    var rsz = e.target && e.target.closest && e.target.closest('[data-v60-rsize]');
    if (rsz) {
      e.preventDefault();
      e.stopPropagation();
      stepReadSize(Number(rsz.getAttribute('data-v60-rsize')) || 1);
      return;
    }
    // Bubble sheet & top question strip 1-60 jump
    var jb = e.target && e.target.closest && e.target.closest('[data-v60-jump]');
    if (jb) {
      var idx = Number(jb.getAttribute('data-v60-jump'));
      if (typeof W.studioCloseModal === 'function') W.studioCloseModal();
      if (typeof W.VLT_goto === 'function' && Number.isFinite(idx)) W.VLT_goto(idx);
      return;
    }
    // Sentence highlighter tap when highlighter tool is active
    if (HL_ACTIVE) {
      var sp = e.target && e.target.closest && e.target.closest('.v60-sent');
      if (sp) {
        e.stopPropagation();
        var cls = HL_COLOR === 'blue' ? 'v60-hl-b' : 'v60-hl-y';
        var other = HL_COLOR === 'blue' ? 'v60-hl-y' : 'v60-hl-b';
        sp.classList.remove(other);
        sp.classList.toggle(cls);
      }
    }
  }, true);

  function openShortcutModal() {
    if (typeof W.studioModal !== 'function') return;
    W.studioModal(
      '<div class="hc-kicker">KEYBOARD SHORTCUTS</div>' +
      '<h2 class="u-h-sm-tight u-mt-4">คีย์ลัดสำหรับคอมพิวเตอร์ &amp; iPad</h2>' +
      '<div class="v60-kbd-list u-mt-12">' +
        '<div><kbd>1</kbd> – <kbd>4</kbd><span>เลือกตัวเลือก A – D ในหน้าข้อสอบ/เกม</span></div>' +
        '<div><kbd>Enter</kbd><span>ไปข้อถัดไป</span></div>' +
        '<div><kbd>Space</kbd><span>พลิกการ์ด Flashcard</span></div>' +
        '<div><kbd>R</kbd><span>ฟังเสียงอ่านซ้ำ</span></div>' +
        '<div><kbd>Esc</kbd><span>ปิดหน้าต่างป๊อปอัป</span></div>' +
        '<div><kbd>?</kbd><span>เปิดตารางคีย์ลัดนี้</span></div>' +
      '</div>'
    );
  }

  D.addEventListener('keydown', function (e) {
    var elim = e.target && e.target.closest && e.target.closest('[data-v60-elim-opt]');
    if (elim && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      e.stopPropagation();
      elim.click();
      return;
    }
    var tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === '?' || (e.shiftKey && e.key === '/')) {
      e.preventDefault();
      openShortcutModal();
      return;
    }
    if (e.key === 'Escape') {
      if (D.getElementById('studioModal') && typeof W.studioCloseModal === 'function') {
        e.preventDefault(); W.studioCloseModal();
      }
      return;
    }
    // Space flips flashcard
    if (e.key === ' ') {
      var fl = D.querySelector('#app .st-flash');
      if (fl && typeof W.studioFlashFlip === 'function') {
        e.preventDefault(); W.studioFlashFlip();
      }
      return;
    }
    // R replays TTS audio
    if (e.key === 'r' || e.key === 'R') {
      var spk = D.querySelector('#studioModal [data-tgat-audio-text], #app .vault-passage-audio, #app [data-tgat-audio-text]');
      if (spk) { e.preventDefault(); spk.click(); }
      return;
    }
    // 1-4 selects choice in Exam Vault or Reading/Hub
    if (/^[1-4]$/.test(e.key)) {
      var idx = Number(e.key) - 1;
      if (typeof VLT_RUN !== 'undefined' && VLT_RUN && typeof W.VLT_answer === 'function') {
        e.preventDefault(); W.VLT_answer(idx); return;
      }
      var opts = D.querySelectorAll('#app .lh-opt:not(:disabled), #app .opt:not(:disabled), #app .st-opt-btn:not(:disabled)');
      if (opts.length >= 4 && opts[idx]) { e.preventDefault(); opts[idx].click(); }
      return;
    }
    // Enter advances to next question
    if (e.key === 'Enter') {
      if (typeof VLT_RUN !== 'undefined' && VLT_RUN && typeof W.VLT_next === 'function') {
        var nextBtn = D.querySelector('#app .vault-bottom .vault-btn:last-child');
        if (nextBtn && !nextBtn.disabled) { e.preventDefault(); W.VLT_next(); }
      }
    }
  });

  function boot() {
    applyReadSize(getReadSize());
    patchExamEngine();
    patchGameHub();
    // Idle background warming of heavy chunks after first paint (#30)
    var warm = function () {
      try {
        if (typeof W.studioEnsureVocab === 'function' && !W.__vocabLoaded) W.studioEnsureVocab().catch(function () {});
      } catch (_) {}
    };
    if (typeof W.requestIdleCallback === 'function') W.requestIdleCallback(warm, { timeout: 3500 });
    else setTimeout(warm, 2200);
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', boot);
  else boot();

  W.TGAT1V60 = Object.freeze({
    sliceShortConv: sliceShortConv,
    formatDialogue: formatDialogueTurns,
    formatPassage: formatReadingPassage,
    extractTargetBlank: extractTargetBlank,
    collectFilledBlanks: collectFilledBlanks,
    extractRcSpotTerms: extractRcSpotTerms,
    explainQuestion: buildDeepExplainHtml,
    buildConcreteHint: buildConcreteHint,
    speakDialogue: speakDialogue,
    stepReadSize: stepReadSize,
    getReadSize: getReadSize,
    decorateExamSetTiers: decorateExamSetTiers,
    diagnoseGrammarWrong: diagnoseGrammarWrong,
    startNemesis: startNemesisMode,
    startChapterVocab: startChapterVocabGame,
    saveGameStat: saveGameStat,
    setTimerMode: setTimerMode,
    getTimerMode: getTimerMode,
    resumeMock: resumeMock,
    discardResume: function () { clearMockResume(); var el = D.getElementById('v60ResumeCard'); if (el) el.remove(); },
    toggleHl: toggleHighlighter,
    setReviewFilter: setReviewFilter,
    exportScoreCard: exportScoreCard,
    openShortcuts: openShortcutModal,
    countPicsForLevel: countPicsForLevel
  });
})(window, document);
