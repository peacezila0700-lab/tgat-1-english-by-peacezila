(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.TGAT1CoreLogic = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function clamp(n, lo, hi) {
    var v = Number(n);
    if (!Number.isFinite(v)) return lo;
    return v < lo ? lo : v > hi ? hi : v;
  }

  /**
   * Filter Vault items for 90s Sprint so students get rapid-fire QR / TC reflex questions
   * rather than multi-paragraph 350-word Reading passages.
   */
  function filterSprintPool(bank) {
    var list = Array.isArray(bank) ? bank : [];
    var fast = list.filter(function (q) {
      if (!q || typeof q !== 'object') return false;
      var cat = String(q.category || q.part || '').toLowerCase();
      var ctx = String(q.context || q.passage || '').trim();
      var isFastCat = cat === 'qr' || cat === 'tc' || cat === 'speaking' || cat === 'grammar' || cat === 'vocab';
      return isFastCat && ctx.length <= 240;
    });
    if (fast.length >= 10) return fast;

    var shortAny = list.filter(function (q) {
      if (!q || typeof q !== 'object') return false;
      var cat = String(q.category || q.part || '').toLowerCase();
      var ctx = String(q.context || q.passage || '').trim();
      return cat !== 'rc' && cat !== 'reading' && ctx.length <= 240;
    });
    if (shortAny.length >= 10) return shortAny;

    return list.slice();
  }

  /**
   * Compute live pacing metrics for 60-question TGAT1 Mock Exam.
   * Part I Speaking (Q1-30) budget = 25 min (1500s)
   * Part II Reading (Q31-60) budget = 35 min (2100s)
   */
  function computeMockPacing(opts) {
    var o = opts || {};
    var total = Math.max(1, Number(o.total) || 60);
    var answered = clamp(Number(o.answered) || 0, 0, total);
    var totalSec = Math.max(60, Number(o.totalSec) || 3600);
    var elapsedSec = clamp(Number(o.elapsedSec) || 0, 0, totalSec);
    var currentIdx = clamp(Number(o.currentIdx) || 0, 0, total - 1);
    var cat = String(o.currentCat || '').toLowerCase();

    var isReading = cat === 'rc' || cat === 'reading' || currentIdx >= Math.floor(total / 2);
    var partLabel = isReading ? 'Part II Reading' : 'Part I Speaking';
    var pct = Math.round((answered / total) * 100);
    var expectedByNow = Math.min(total, Math.round((elapsedSec / totalSec) * total));
    var deltaQ = answered - expectedByNow;

    var paceStatus = 'on-track';
    var paceLabel = 'ตรงจังหวะ';
    if (elapsedSec >= 60) {
      if (deltaQ >= 2) {
        paceStatus = 'ahead';
        paceLabel = 'เร็วกว่าเป้า +' + deltaQ + ' ข้อ';
      } else if (deltaQ <= -3) {
        paceStatus = 'behind';
        paceLabel = 'ช้ากว่าเป้า ' + Math.abs(deltaQ) + ' ข้อ';
      }
    }

    var leftSec = Math.max(0, totalSec - elapsedSec);
    var leftQ = Math.max(1, total - answered);
    var secPerLeftQ = Math.round(leftSec / leftQ);

    return {
      pct: pct,
      answered: answered,
      total: total,
      leftSec: leftSec,
      expectedByNow: expectedByNow,
      deltaQ: deltaQ,
      paceStatus: paceStatus,
      paceLabel: paceLabel,
      partLabel: partLabel,
      secPerLeftQ: secPerLeftQ
    };
  }

  /**
   * Format countdown or elapsed timer and determine visual tone for Dynamic Island.
   */
  function formatIslandClock(sec, isShortSprint) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    var text = String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
    var tone = 'normal';
    if (isShortSprint) {
      if (s <= 15) tone = 'danger';
      else if (s <= 30) tone = 'warn';
    } else {
      if (s <= 60) tone = 'danger';
      else if (s <= 300) tone = 'warn';
    }
    return { text: text, tone: tone, sec: s };
  }

  /**
   * Simulate official TGAT1 100-point score from Speaking (30 Qs) & Reading (30 Qs).
   */
  function simulateTgatScore(opts) {
    var o = opts || {};
    var speakCorrect = clamp(Math.round(Number(o.speakCorrect) || 0), 0, 30);
    var readCorrect = clamp(Math.round(Number(o.readCorrect) || 0), 0, 30);
    var targetScore = clamp(Math.round(Number(o.targetScore) || 75), 0, 100);

    var speakPts = Math.round(((speakCorrect / 30) * 50) * 10) / 10;
    var readPts = Math.round(((readCorrect / 30) * 50) * 10) / 10;
    var total = Math.round((speakCorrect / 30) * 50 + (readCorrect / 30) * 50);
    var gap = Math.max(0, targetScore - total);
    var neededQ = gap > 0 ? Math.ceil((gap / 100) * 60) : 0;

    return {
      speakCorrect: speakCorrect,
      readCorrect: readCorrect,
      speakPts: speakPts,
      readPts: readPts,
      total: total,
      targetScore: targetScore,
      gap: gap,
      neededQ: neededQ,
      reached: total >= targetScore
    };
  }

  /**
   * Build prioritized 7-day cram plan based on mistakes, SRS backlog, and part accuracies.
   */
  function buildCramPlan(opts) {
    var o = opts || {};
    var dueCount = Math.max(0, Number(o.dueCount) || 0);
    var missedCount = Math.max(0, Number(o.missedCount) || 0);
    var daysLeft = Math.max(1, Number(o.daysLeft) || 7);
    var partStats = Array.isArray(o.partStats) ? o.partStats.slice() : [];
    var plan = [];

    if (missedCount > 0) {
      plan.push({
        priority: 1,
        tag: 'แก้จุดอ่อนเร่งด่วน',
        title: 'ล้างคลังข้อผิดสะสม ' + missedCount + ' ข้อ',
        detail: 'ทำซ้ำข้อที่เคยพลาดให้เหลือ 0 ก่อนจำลองสอบรอบถัดไป เพื่อลดการเสียคะแนนซ้ำจุดเดิม',
        action: 'vault-missed'
      });
    }

    var validParts = partStats.filter(function (p) {
      return p && Number(p.total) > 0 && Number.isFinite(Number(p.acc));
    });
    validParts.sort(function (a, b) {
      return Number(a.acc) - Number(b.acc);
    });
    if (validParts.length > 0 && Number(validParts[0].acc) < 80) {
      var w = validParts[0];
      plan.push({
        priority: 2,
        tag: 'พาร์ตที่ต้องเร่ง',
        title: 'เจาะลึก ' + String(w.label || w.key || 'พาร์ตอ่อน') + ' (ความแม่นยำ ' + Math.round(Number(w.acc)) + '%)',
        detail: 'ฝึกทีละ 10 ข้อแบบอ่านคำอธิบายละเอียดทุกข้อเพื่อดันความแม่นยำให้เกิน 80%',
        action: String(w.route || 'exam')
      });
    }

    if (dueCount > 0) {
      var batch = Math.min(dueCount, daysLeft <= 7 ? 35 : 25);
      plan.push({
        priority: 3,
        tag: 'ทบทวนคำศัพท์',
        title: 'เคลียร์ศัพท์ค้างทบทวน ' + batch + ' คำ (จาก ' + dueCount + ' คำ)',
        detail: 'ใช้ Flashcard + พิมพ์ทวนความจำเพื่อไม่ให้ลืมศัพท์ความถี่สูงก่อนวันสอบ',
        action: 'flashcard'
      });
    }

    plan.push({
      priority: 4,
      tag: 'จำลองสนามสอบ',
      title: daysLeft <= 14 ? 'Mock 60 นาทีจับเวลาจริง (สัปดาห์ละ 2 รอบ)' : 'ฝึก 90s Sprint วันละ 1 รอบ',
      detail: 'ฝึกคุมเวลา 25 นาทีสำหรับ Speaking และ 35 นาทีสำหรับ Reading ไม่ให้ค้างข้อใดเกิน 90 วินาที',
      action: 'exam'
    });

    return plan.slice(0, 4);
  }

  function inferMorphSuffix(word) {
    var s = String(word || '').toLowerCase().trim();
    if (/ly$/.test(s)) return 'adv';
    if (/(tion|sion|ment|ness|ity|ance|ence)$/.test(s)) return 'noun';
    if (/(ous|ful|less|ive|able|ible|al|ic)$/.test(s)) return 'adj';
    if (/(ize|ise|ate|ify|en)$/.test(s)) return 'verb';
    return 'other';
  }

  /**
   * Pick plausible distractors matching part-of-speech / suffix profile so answers
   * cannot be guessed trivially by grammar ending alone.
   */
  function pickPosMatchedDistractors(item, all, targetPos, count) {
    var targetWord = String((item && item.w) || '').toLowerCase().trim();
    var need = Math.max(1, Number(count) || 3);
    var wantPos = String(targetPos || (item && item.pos) || '').toLowerCase();
    var wantSuffix = inferMorphSuffix(targetWord);

    var candidates = (Array.isArray(all) ? all : []).filter(function (x) {
      return x && x.w && String(x.w).toLowerCase().trim() !== targetWord;
    });

    function scoreCandidate(c) {
      var w = String(c.w || '').toLowerCase().trim();
      var pos = String(c.pos || '').toLowerCase();
      var score = 0;
      if (wantPos && pos && pos.indexOf(wantPos) >= 0) score += 4;
      if (wantSuffix !== 'other' && inferMorphSuffix(w) === wantSuffix) score += 3;
      if (Math.abs(w.length - targetWord.length) <= 3) score += 1;
      return score;
    }

    var sorted = candidates.slice().sort(function (a, b) {
      return scoreCandidate(b) - scoreCandidate(a);
    });

    var picked = [];
    var seen = Object.create(null);
    for (var i = 0; i < sorted.length && picked.length < need; i++) {
      var key = String(sorted[i].w).toLowerCase().trim();
      if (seen[key]) continue;
      seen[key] = true;
      picked.push(sorted[i]);
    }
    return picked;
  }

  /**
   * Combine inline emoji map and generated WebP illustration map into a unified Picture Quiz pool.
   */
  function buildPicPool(words, emojiMap, picsMap) {
    var list = Array.isArray(words) ? words : [];
    var em = emojiMap && typeof emojiMap === 'object' ? emojiMap : {};
    var pm = picsMap && typeof picsMap === 'object' ? picsMap : {};
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item || !item.w) continue;
      var w = String(item.w);
      var picCode = pm[w] ? String(pm[w]) : '';
      var emoji = em[w] ? String(em[w]) : '';
      if (picCode || emoji) {
        out.push({ idx: i, w: w, picCode: picCode, emoji: emoji });
      }
    }
    return out;
  }

  function pickArticle(phrase) {
    var w = String(phrase || '').trim();
    if (!w) return 'a';
    var lo = w.toLowerCase();
    if (/^(hour|honest|honor|honour|heir|herb)/.test(lo)) return 'an';
    if (/^(ai\b|ai-|mba\b|ngo\b|hr\b|it\b|sms\b|fbi\b|x-ray)/.test(lo)) return 'an';
    if (/^(uni|use|user|usual|util|eu|one\b|once\b|uk\b|us\b|u\.s\.)/.test(lo)) return 'a';
    return /^[aeiou]/.test(lo) ? 'an' : 'a';
  }

  function cleanThaiGloss(th) {
    var raw = String(th || '').replace(/\s+/g, ' ').trim();
    if (!raw) return '';
    var first = raw.split(/[;；]/)[0].trim();
    if (first.length > 44) first = first.split(/[\/,]/)[0].trim();
    return first || raw.slice(0, 44);
  }

  function hashWord(str) {
    var s = String(str || '').toLowerCase();
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function capitalizeFirst(s) {
    var t = String(s || '').trim();
    if (!t) return '';
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function normSentKeyCore(s) {
    return String(s || '').replace(/[\u2018\u2019\u2032]/g, "'").toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  /**
   * Classify an example sentence into one of three reading-practice contexts:
   * - 'idiom': idioms, speaking dialogues, fixed phrases, collocations
   * - 'exam': TGAT1 mock exam, reading passages, formal/academic prose
   * - 'daily': everyday conversation, school, personal life
   */
  function classifyExampleCategory(item) {
    if (item && (item.cat === 'daily' || item.cat === 'exam' || item.cat === 'idiom')) {
      return item.cat;
    }
    var tag = String((item && item.tag) || '');
    var en = String((item && item.en) || '');
    if (/สำนวน|Speaking|วลี|คู่คำ|Collocation|Idiom|บทสนทนา/i.test(tag)) return 'idiom';
    if (/ข้อสอบ|TGAT1|บทอ่าน|โครงสร้าง|วิชาการ|Learning Hub|passage|article/i.test(tag)) return 'exam';
    if (/—|\b(?:Hey|Hi|Sure|Thanks|Sorry|Let's|Don't worry)\b/i.test(en) && /!|\?/.test(en)) return 'idiom';
    if (/\b(researchers|survey|according to|policy|report|study|committee|government|economic|significant|therefore|however|consequently|moreover|evidence|data)\b/i.test(en)) {
      return 'exam';
    }
    return 'daily';
  }

  function detectSubPos(word, rawPos) {
    var w = String(word || '').trim();
    var lo = w.toLowerCase();
    var p = String(rawPos || '').toLowerCase();
    var tokens = lo.split(/\s+/).filter(Boolean);

    if (/^be\s+/.test(lo)) return 'be-phrase';
    if (p.indexOf('phr') >= 0 && p.indexOf('phrase') < 0) {
      if (/\bto$/.test(lo)) return /(feel free|be able|be likely|be supposed|be willing|be ready|be eager|be about)\s+to$/.test(lo) ? 'phrv-to-verb' : 'phrv-prep';
      if (/\b(by|from|with|for|of|into|at|about|after|against|upon|onto|toward|towards|through|over|under|as)$/.test(lo)) return 'phrv-prep';
      return 'phrv-intrans';
    }
    if (p.indexOf('phrase') >= 0 || tokens.length >= 2) {
      if (/^(according to|because of|due to|owing to|instead of|in spite of|regardless of|thanks to|apart from|prior to|contrary to|in addition to|as well as|along with|together with|with regard to|in terms of|in favor of|in charge of|in front of|in case of)$/.test(lo)) {
        return 'prep-phrase';
      }
      if (/^(above all|as a consequence|as a result|in addition|in contrast|by contrast|on the other hand|for instance|for example|in fact|in general|in particular|in short|in summary|in other words|at least|at most|at first|at last|after all|all in all|by the way|first of all|even so|of course|so far|as usual|on average|in advance|in time|on time|at once|right away|no longer|sooner or later)$/.test(lo)) {
        return 'discourse-phrase';
      }
      if (/^(as long as|as soon as|even though|even if|now that|so that|provided that|as if|in order that|rather than)$/.test(lo)) {
        return 'conj-phrase';
      }
      if (/\b(by|from|with|for|of|into|at|about|to)$/.test(lo) && p.indexOf('n') < 0) {
        return 'phrv-prep';
      }
      if (p === 'n' || /\bn\b/.test(p)) return 'n';
      if (p === 'adj' || /\badj\b/.test(p)) return 'adj';
      if (/^(make|take|get|give|have|keep|pay|play|put|set|show|bring|carry|come|go|do|hold|leave|turn|find|draw|build|reach|solve|address|achieve|avoid|face|meet|raise|reduce|save|spend|waste|gain|lose|run|break|catch|check|follow|handle|improve|manage|offer|provide|share|support|use|work)\s+/.test(lo)) {
        return 'verb-phrase';
      }
      if (p.indexOf('phr') >= 0) return 'phrv-intrans';
      return 'general-phrase';
    }
    if (/\bconj\b/.test(p)) return 'conj';
    if (/\bprep\b/.test(p)) return 'prep';
    if (/\bdet\b/.test(p)) return 'det';
    if (/\bpron\b/.test(p)) return 'pron';
    if (/\binterj\b/.test(p)) return 'interj';
    if (/\badv\b|adverb/.test(p)) {
      if (/^(accordingly|additionally|actually|apparently|arguably|anyway|consequently|furthermore|however|meanwhile|moreover|nevertheless|nonetheless|otherwise|similarly|therefore|thus|ultimately|overall|fortunately|unfortunately|surprisingly|interestingly|honestly|frankly|clearly|obviously|naturally|personally|basically|essentially|undoubtedly)$/.test(lo)) {
        return 'adv-sent';
      }
      if (/ly$/.test(lo)) return 'adv-manner';
      return 'adv-place-time';
    }
    if (/\badj\b|adjective/.test(p)) return 'adj';
    if (/\bv\b|verb/.test(p)) {
      if (/^(agree|apologize|appear|arise|arrive|belong|bloom|collapse|collide|compete|complain|comply|concentrate|consent|consist|cooperate|collaborate|cope|correspond|decay|decline|depend|deteriorate|differ|disagree|disappear|emerge|escape|evolve|exist|expire|fade|fail|fall|flee|flourish|fluctuate|function|graduate|grow|happen|hesitate|interact|intervene|last|laugh|lean|listen|live|matter|migrate|occur|operate|originate|participate|pause|persist|prevail|proceed|prosper|react|recover|rely|remain|reside|resign|respond|rest|result|retire|return|rise|seem|shrink|sit|sleep|smile|speak|stand|stay|struggle|succeed|suffer|survive|talk|thrive|travel|vanish|vary|wait|walk|work|yield)$/.test(lo)) {
        return 'v-intr';
      }
      return 'v';
    }
    if (/\bn\b|noun/.test(p)) return 'n';
    return 'gen';
  }

  function cleanCollocText(raw) {
    if (!raw) return '';
    if (typeof raw === 'string') return raw.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    if (typeof raw === 'object') {
      var s = raw.en || raw.phrase || raw.text || raw.w || '';
      return String(s).replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    }
    return '';
  }

  function cleanSynText(raw) {
    if (!raw) return '';
    if (typeof raw === 'string') return raw.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    if (typeof raw === 'object') return String(raw.w || raw.en || raw.word || '').trim();
    return '';
  }

  /**
   * Build 12 natural, grammatical, bilingual reading-practice candidates across
   * 'daily', 'exam', and 'idiom' contexts, then top up any word's existing real
   * sentences to at least targetCount (default 10) while guaranteeing every context
   * tab has usable items.
   */
  function synthesizeMemorySentences(opts) {
    var o = opts || {};
    var w = String(o.word || '').trim();
    if (!w) return [];
    var targetCount = Math.max(1, Number(o.targetCount) || 10);
    var sub = detectSubPos(w, o.pos);
    var gloss = cleanThaiGloss(o.th) || w;
    var art = pickArticle(w);
    var capW = capitalizeFirst(w);
    var seed = hashWord(w);

    var collocs = (Array.isArray(o.collocations) ? o.collocations : []).map(cleanCollocText).filter(function (c) {
      return c && c.length >= 4 && c.length <= 48 && c.toLowerCase().indexOf(w.toLowerCase()) >= 0;
    });
    var syns = (Array.isArray(o.synonyms) ? o.synonyms : []).map(cleanSynText).filter(function (s) {
      return s && s.toLowerCase() !== w.toLowerCase() && /^[a-z][a-z\s'-]{1,28}$/i.test(s);
    });

    var candidates = [];
    function pushCand(en, th, cat, tag) {
      candidates.push({ en: en, th: th, cat: cat, tag: tag, synthesized: true });
    }

    // Optional real-collocation & synonym bridge sentences first for 'idiom'
    if (collocs[0]) {
      pushCand(
        'In everyday English, people often say "' + collocs[0] + '" to sound natural.',
        'ในภาษาอังกฤษชีวิตประจำวัน มักใช้กลุ่มคำว่า "' + collocs[0] + '" (' + gloss + ') ให้ฟังเป็นธรรมชาติ',
        'idiom',
        'คู่คำใช้บ่อย (Collocation)'
      );
    }
    if (collocs[1]) {
      pushCand(
        'The exam passage used the phrase "' + collocs[1] + '" right before the main conclusion.',
        'บทความในข้อสอบใช้กลุ่มคำ "' + collocs[1] + '" (' + gloss + ') ก่อนสรุปประเด็นสำคัญ',
        'exam',
        'คู่คำแนวข้อสอบ TGAT1'
      );
    }
    if (syns[0]) {
      pushCand(
        '"Can I use ' + w + ' here?" — "Yes, it works much like ' + syns[0] + ' in this context."',
        '"ตรงนี้ใช้คำว่า ' + w + ' (' + gloss + ') ได้ไหม?" — "ได้เลย ในบริบทนี้สื่อความหมายใกล้เคียงกับ ' + syns[0] + '"',
        'idiom',
        'เทียบคำพ้อง (Synonym)'
      );
    }

    if (sub === 'n') {
      pushCand('My classmates and I talked about this ' + w + ' during lunch break today.', 'เพื่อนร่วมห้องกับฉันคุยกันเรื่อง ' + gloss + ' ระหว่างพักกลางวันวันนี้', 'daily', 'ชีวิตประจำวัน · ชวนคุย');
      pushCand('Our teacher gave a simple example of ' + w + ' so everyone could follow along.', 'คุณครูยกตัวอย่างง่ายๆ ของ ' + gloss + ' เพื่อให้ทุกคนตามทัน', 'daily', 'ชีวิตประจำวัน · ห้องเรียน');
      pushCand('Paying closer attention to ' + w + ' made my daily routine much easier.', 'การใส่ใจเรื่อง ' + gloss + ' มากขึ้นทำให้กิจวัตรประจำวันของฉันง่ายขึ้นเยอะ', 'daily', 'ชีวิตประจำวัน · กิจวัตร');
      pushCand('Before making a final choice, my family always discusses ' + w + ' together.', 'ก่อนตัดสินใจขั้นสุดท้าย ครอบครัวของฉันมักคุยเรื่อง ' + gloss + ' ด้วยกันเสมอ', 'daily', 'ชีวิตประจำวัน · ครอบครัว');

      pushCand('According to the annual report, ' + w + ' plays a central role in long-term planning.', 'ตามรายงานประจำปี ' + gloss + ' มีบทบาทสำคัญมากต่อการวางแผนระยะยาว', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('Researchers examined how ' + w + ' affects young learners across urban schools.', 'นักวิจัยศึกษาว่า ' + gloss + ' ส่งผลต่อผู้เรียนรุ่นใหม่ในโรงเรียนเขตเมืองอย่างไร', 'exam', 'แนวข้อสอบ TGAT1 · งานวิจัย');
      pushCand('The committee highlighted the importance of ' + w + ' in its latest policy update.', 'คณะกรรมการเน้นย้ำความสำคัญของ ' + gloss + ' ในประกาศนโยบายฉบับล่าสุด', 'exam', 'แนวข้อสอบ TGAT1 · ประกาศทางการ');
      pushCand('In the reading passage, the author connects ' + w + ' directly to public trust.', 'ในบทอ่าน ผู้เขียนเชื่อมโยงเรื่อง ' + gloss + ' เข้ากับความเชื่อมั่นของสาธารณะโดยตรง', 'exam', 'แนวข้อสอบ TGAT1 · จับใจความ');

      pushCand('"Have you heard much about this ' + w + '?" — "Yes, it came up in our club meeting."', '"เธอได้ยินเรื่อง ' + gloss + ' นี้บ้างไหม?" — "ได้ยินสิ เพิ่งพูดถึงกันในประชุมชมรมเลย"', 'idiom', 'บทสนทนา Speaking');
      pushCand('When it comes to ' + w + ', small details often make the biggest difference.', 'เมื่อพูดถึงเรื่อง ' + gloss + ' รายละเอียดเล็กๆ มักสร้างความต่างได้มากที่สุด', 'idiom', 'สำนวนเชื่อมประเด็น');
      pushCand('From start to finish, the speaker kept bringing the focus back to ' + w + '.', 'ตั้งแต่ต้นจนจบ ผู้พูดดึงประเด็นกลับมาที่เรื่อง ' + gloss + ' อยู่เสมอ', 'idiom', 'คู่คำและโครงสร้างประโยค');
      pushCand('It takes time and patience to build a solid understanding of ' + w + '.', 'ต้องอาศัยเวลาและความอดทนเพื่อสร้างความเข้าใจที่แน่นหนาเกี่ยวกับ ' + gloss, 'idiom', 'สำนวนฝึกจำบริบท');
    } else if (sub === 'v') {
      pushCand('Our team discussed a practical way to ' + w + ' it before the weekend.', 'ทีมของเราคุยกันเรื่องวิธีที่ทำได้จริงในการ' + gloss + 'เรื่องนี้ก่อนสุดสัปดาห์', 'daily', 'ชีวิตประจำวัน · ทำงานกลุ่ม');
      pushCand('My older sister showed me how to ' + w + ' this step by step without stress.', 'พี่สาวสอนวิธี' + gloss + 'เรื่องนี้ทีละขั้นให้ฉันโดยไม่ต้องเครียด', 'daily', 'ชีวิตประจำวัน · ครอบครัว');
      pushCand('Before making any promises, we should carefully ' + w + ' the main issue together.', 'ก่อนจะรับปากอะไร พวกเราควรร่วมกัน' + gloss + 'ประเด็นหลักอย่างรอบคอบ', 'daily', 'ชีวิตประจำวัน · วางแผน');
      pushCand('I wrote down a short checklist so I could ' + w + ' everything smoothly.', 'ฉันจดเช็กลิสต์สั้นๆ ไว้เพื่อให้สามารถ' + gloss + 'ทุกอย่างได้อย่างราบรื่น', 'daily', 'ชีวิตประจำวัน · กิจวัตร');

      pushCand('The committee voted to ' + w + ' the outdated rule before the new semester began.', 'คณะกรรมการลงมติให้' + gloss + 'กฎที่ล้าสมัยก่อนเปิดภาคเรียนใหม่', 'exam', 'แนวข้อสอบ TGAT1 · ประกาศทางการ');
      pushCand('Experts recommend that local schools ' + w + ' this issue before expanding the program.', 'ผู้เชี่ยวชาญแนะนำให้โรงเรียนในท้องถิ่น' + gloss + 'ประเด็นนี้ก่อนขยายโครงการ', 'exam', 'แนวข้อสอบ TGAT1 · วิชาการ');
      pushCand('In the second paragraph, the author argues that cities should ' + w + ' unnecessary barriers.', 'ในย่อหน้าที่สอง ผู้เขียนเสนอว่าเมืองต่างๆ ควร' + gloss + 'อุปสรรคที่ไม่จำเป็น', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('The survey explains why many organizations struggle to ' + w + ' the problem under tight deadlines.', 'ผลสำรวจอธิบายว่าทำไมหลายองค์กรจึง' + gloss + 'ปัญหานี้ได้ยากภายใต้เส้นตายที่กระชั้นชิด', 'exam', 'แนวข้อสอบ TGAT1 · ข้อมูลสถิติ');

      pushCand('"Should we ' + w + ' it right away?" — "Definitely, the sooner we act, the better."', '"เราควร' + gloss + 'เรื่องนี้เลยไหม?" — "แน่นอน ยิ่งลงมือเร็วยิ่งดี"', 'idiom', 'บทสนทนา Speaking');
      pushCand('It is much easier to ' + w + ' the situation once everyone shares the same facts.', 'การ' + gloss + 'สถานการณ์จะง่ายขึ้นมากเมื่อทุกคนเห็นข้อมูลชุดเดียวกัน', 'idiom', 'โครงสร้าง It is + adj + to V');
      pushCand('Rather than waiting until the last minute, they chose to ' + w + ' the matter ahead of schedule.', 'แทนที่จะรอจนนาทีสุดท้าย พวกเขาเลือกที่จะ' + gloss + 'เรื่องนี้ล่วงหน้าก่อนกำหนด', 'idiom', 'สำนวนเปรียบเทียบทางเลือก');
      pushCand('No matter how complex the task looks, breaking it down helps you ' + w + ' it effectively.', 'ไม่ว่างานจะดูซับซ้อนแค่ไหน การแบ่งเป็นข้อย่อยจะช่วยให้คุณ' + gloss + 'มันได้อย่างมีประสิทธิภาพ', 'idiom', 'สำนวนเตือนความจำ');
    } else if (sub === 'v-intr') {
      pushCand('I try to ' + w + ' steadily every week so that I stay on top of my goals.', 'ฉันพยายาม' + gloss + 'อย่างสม่ำเสมอทุกสัปดาห์เพื่อให้ทำตามเป้าหมายได้ทัน', 'daily', 'ชีวิตประจำวัน · ตั้งเป้า');
      pushCand('My older sister showed me how to ' + w + ' calmly even under pressure.', 'พี่สาวสอนวิธี' + gloss + 'อย่างใจเย็นให้ฉันแม้จะอยู่ภายใต้ความกดดัน', 'daily', 'ชีวิตประจำวัน · ครอบครัว');
      pushCand('Before the group project starts, we should ' + w + ' together with a clear plan.', 'ก่อนเริ่มโครงงานกลุ่ม พวกเราควร' + gloss + 'ร่วมกันด้วยแผนที่ชัดเจน', 'daily', 'ชีวิตประจำวัน · ทำงานกลุ่ม');
      pushCand('On weekends, I usually take extra time to ' + w + ' at my own pace.', 'ช่วงสุดสัปดาห์ ฉันมักให้เวลาตัวเองได้' + gloss + 'ตามจังหวะที่ถนัด', 'daily', 'ชีวิตประจำวัน · วันหยุด');

      pushCand('The new guidelines encourage local schools to ' + w + ' more effectively.', 'แนวทางใหม่ส่งเสริมให้โรงเรียนในท้องถิ่น' + gloss + 'ได้อย่างมีประสิทธิภาพมากขึ้น', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('Experts expect small businesses to ' + w + ' once digital costs drop.', 'ผู้เชี่ยวชาญคาดว่าธุรกิจขนาดเล็กจะ' + gloss + 'เมื่อต้นทุนดิจิทัลลดลง', 'exam', 'แนวข้อสอบ TGAT1 · วิชาการ');
      pushCand('In the second paragraph, the manager explained why the trend continued to ' + w + '.', 'ในย่อหน้าที่สอง ผู้จัดการอธิบายว่าทำไมแนวโน้มนี้ยังคง' + gloss, 'exam', 'แนวข้อสอบ TGAT1 · จับใจความ');
      pushCand('The survey explains why many teams fail to ' + w + ' under tight deadlines.', 'ผลสำรวจอธิบายว่าทำไมหลายทีมจึงไม่สามารถ' + gloss + 'ได้ทันภายใต้เส้นตายที่กระชั้นชิด', 'exam', 'แนวข้อสอบ TGAT1 · ข้อมูลสถิติ');

      pushCand('"Should we ' + w + ' right away?" — "Definitely, the sooner we start, the better."', '"เราควร' + gloss + 'เลยไหม?" — "แน่นอน ยิ่งเริ่มเร็วยิ่งดี"', 'idiom', 'บทสนทนา Speaking');
      pushCand('It is much easier to ' + w + ' once you have a clear checklist in front of you.', 'การ' + gloss + 'จะง่ายขึ้นมากเมื่อคุณมีเช็กลิสต์ที่ชัดเจนอยู่ตรงหน้า', 'idiom', 'โครงสร้าง It is + adj + to V');
      pushCand('Rather than waiting until the last minute, they chose to ' + w + ' ahead of schedule.', 'แทนที่จะรอจนนาทีสุดท้าย พวกเขาเลือกที่จะ' + gloss + 'ล่วงหน้าก่อนกำหนด', 'idiom', 'สำนวนเปรียบเทียบทางเลือก');
      pushCand('No matter how busy the week gets, make sure to ' + w + ' properly.', 'ไม่ว่าสัปดาห์นี้จะยุ่งแค่ไหน อย่าลืม' + gloss + 'ให้เรียบร้อย', 'idiom', 'สำนวนเตือนความจำ');
    } else if (sub === 'adj') {
      pushCand('Our study group came up with ' + art + ' ' + w + ' plan for the science fair.', 'กลุ่มติวของเราคิดแผนที่' + gloss + 'สำหรับงานสัปดาห์วิทยาศาสตร์ได้แล้ว', 'daily', 'ชีวิตประจำวัน · ห้องเรียน');
      pushCand('At first glance, the new schedule looked very ' + w + ' to everyone in class.', 'มองเผินๆ ตารางเรียนใหม่ดู' + gloss + 'มากสำหรับทุกคนในห้อง', 'daily', 'ชีวิตประจำวัน · ความคิดเห็น');
      pushCand('My friend gave me ' + art + ' ' + w + ' tip that saved me an hour of work.', 'เพื่อนให้เคล็ดลับที่' + gloss + 'ซึ่งช่วยประหยัดเวลาทำงานของฉันไปได้ตั้งชั่วโมง', 'daily', 'ชีวิตประจำวัน · เพื่อน');
      pushCand('Even on a tiring day, keeping things ' + w + ' helps me stay focused.', 'แม้ในวันที่เหนื่อย การจัดการสิ่งต่างๆ ให้' + gloss + 'ช่วยให้ฉันมีสมาธิ', 'daily', 'ชีวิตประจำวัน · กิจวัตร');

      pushCand('The researchers observed ' + art + ' ' + w + ' trend in the five-year dataset.', 'นักวิจัยสังเกตเห็นแนวโน้มที่' + gloss + 'ในชุดข้อมูลระยะเวลา 5 ปี', 'exam', 'แนวข้อสอบ TGAT1 · งานวิจัย');
      pushCand('According to the article, ' + art + ' ' + w + ' approach reduces unnecessary errors.', 'ตามบทความ แนวทางที่' + gloss + 'ช่วยลดความผิดพลาดที่ไม่จำเป็นได้', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('Although the proposal sounded ' + w + ', the board requested additional evidence.', 'แม้ข้อเสนอจะฟังดู' + gloss + ' แต่คณะกรรมการยังขอหลักฐานเพิ่มเติม', 'exam', 'แนวข้อสอบ TGAT1 · คำเชื่อมขัดแย้ง');
      pushCand('The report concluded that the difference between the two groups remained ' + w + '.', 'รายงานสรุปว่าความแตกต่างระหว่างสองกลุ่มยังคง' + gloss, 'exam', 'แนวข้อสอบ TGAT1 · สรุปผล');

      pushCand('"What did you think of the presentation?" — "Honestly, it was surprisingly ' + w + '."', '"เธอคิดยังไงกับงานนำเสนอ?" — "พูดตรงๆ เลยนะ มัน' + gloss + 'เกินคาดมาก"', 'idiom', 'บทสนทนา Speaking');
      pushCand('What makes this design stand out is how ' + w + ' it feels in real use.', 'สิ่งที่ทำให้งานออกแบบนี้โดดเด่นคือความรู้สึกที่' + gloss + 'เมื่อใช้งานจริง', 'idiom', 'โครงสร้างขยายความ');
      pushCand('In short, choosing ' + art + ' ' + w + ' option pays off in the long run.', 'พูดสั้นๆ คือการเลือกทางเลือกที่' + gloss + 'ย่อมคุ้มค่าในระยะยาว', 'idiom', 'สำนวนคุ้มค่าในระยะยาว');
      pushCand('Few people expected such ' + art + ' ' + w + ' outcome from a single meeting.', 'น้อยคนนักจะคาดคิดว่าจะได้ผลลัพธ์ที่' + gloss + 'ขนาดนี้จากการประชุมเพียงครั้งเดียว', 'idiom', 'โครงสร้าง such a/an + adj + N');
    } else if (sub === 'adv-sent') {
      pushCand(capW + ', I forgot to bring my notebook to the morning review session.', gloss + ' ฉันลืมเอาสมุดจดมาเข้าคลาสทบทวนตอนเช้า', 'daily', 'ชีวิตประจำวัน · เล่าเรื่อง');
      pushCand('We planned to study at the library; ' + w + ', it closed early for repairs.', 'เราตั้งใจจะไปอ่านหนังสือที่ห้องสมุด ' + gloss + ' ห้องสมุดปิดเร็วเพื่อซ่อมแซม', 'daily', 'ชีวิตประจำวัน · ปรับแผน');
      pushCand(capW + ', practicing for twenty minutes every evening works better than cramming.', gloss + ' การฝึกวันละยี่สิบนาทีทุกเย็นได้ผลดีกว่าการอ่านอัดก่อนสอบ', 'daily', 'ชีวิตประจำวัน · การเรียน');
      pushCand('My teammates finished their slides early, and ' + w + ', we had time to rehearse.', 'เพื่อนร่วมทีมทำสไลด์เสร็จเร็ว และ' + gloss + ' พวกเราจึงมีเวลาซ้อมพูด', 'daily', 'ชีวิตประจำวัน · ทำงานกลุ่ม');

      pushCand('Energy costs rose sharply this year; ' + w + ', factories reviewed their budgets.', 'ต้นทุนพลังงานพุ่งสูงขึ้นในปีนี้ ' + gloss + ' โรงงานต่างๆ จึงทบทวนงบประมาณ', 'exam', 'แนวข้อสอบ TGAT1 · ตัวเชื่อมประโยค');
      pushCand(capW + ', the study suggests that sleep quality shapes memory retention.', gloss + ' งานวิจัยชี้ว่าคุณภาพการนอนมีผลต่อการจดจำข้อมูล', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('The pilot program reduced waste; ' + w + ', customer satisfaction also increased.', 'โครงการนำร่องช่วยลดขยะ และ' + gloss + ' ความพึงพอใจของลูกค้าก็เพิ่มขึ้นด้วย', 'exam', 'แนวข้อสอบ TGAT1 · เติมบทความ');
      pushCand(capW + ', both surveys reached the same conclusion despite different sample sizes.', gloss + ' แบบสำรวจทั้งสองชุดได้ข้อสรุปเดียวกันแม้ขนาดกลุ่มตัวอย่างจะต่างกัน', 'exam', 'แนวข้อสอบ TGAT1 · วิเคราะห์ข้อมูล');

      pushCand('"Are we still meeting at five?" — "' + capW + ', let us make it five-thirty instead."', '"เรายังเจอกันห้าโมงใช่ไหม?" — "' + gloss + ' เลื่อนเป็นห้าโมงครึ่งแทนดีกว่า"', 'idiom', 'บทสนทนา Speaking');
      pushCand('At first the rule looked strict; ' + w + ', it turned out to protect everyone.', 'ตอนแรกกฎดูเข้มงวดมาก ' + gloss + ' กลับกลายเป็นว่าช่วยปกป้องทุกคน', 'idiom', 'สำนวนเล่าความพลิกผัน');
      pushCand(capW + ', taking a short break clears your head before tackling harder questions.', gloss + ' การพักสั้นๆ ช่วยให้สมองโล่งก่อนลุยข้อสอบที่ยากขึ้น', 'idiom', 'สำนวนแนะนำเทคนิค');
      pushCand('The idea sounded simple on paper; ' + w + ', putting it into practice took teamwork.', 'ไอเดียฟังดูง่ายในกระดาษ ' + gloss + ' แต่พอทำจริงต้องอาศัยการทำงานเป็นทีม', 'idiom', 'คู่คำ on paper / in practice');
    } else if (sub === 'adv-manner') {
      pushCand('The weather changed ' + w + ' just as we walked out of the school gate.', 'อากาศเปลี่ยนไป' + gloss + 'ตอนที่พวกเรากำลังเดินออกจากประตูโรงเรียนพอดี', 'daily', 'ชีวิตประจำวัน · เหตุการณ์');
      pushCand('My tutor explained the grammar pattern ' + w + ' until every step clicked.', 'ติวเตอร์อธิบายโครงสร้างไวยากรณ์' + gloss + 'จนทุกขั้นตอนกระจ่างชัด', 'daily', 'ชีวิตประจำวัน · การเรียน');
      pushCand('She responded ' + w + ' when her friend asked for help before the deadline.', 'เธอตอบกลับ' + gloss + 'เมื่อเพื่อนขอความช่วยเหลือก่อนถึงกำหนดส่ง', 'daily', 'ชีวิตประจำวัน · เพื่อน');
      pushCand('After checking the timetable, we adjusted our travel route ' + w + '.', 'หลังตรวจตารางเวลา พวกเราปรับเส้นทางเดินทาง' + gloss, 'daily', 'ชีวิตประจำวัน · การเดินทาง');

      pushCand('The report noted that consumer habits shifted ' + w + ' over the past decade.', 'รายงานระบุว่าพฤติกรรมผู้บริโภคเปลี่ยนแปลงไป' + gloss + 'ตลอดทศวรรษที่ผ่านมา', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('Public transport usage grew ' + w + ' after the city launched discounted passes.', 'การใช้ขนส่งสาธารณะเพิ่มขึ้น' + gloss + 'หลังจากเมืองออกบัตรโดยสารลดราคา', 'exam', 'แนวข้อสอบ TGAT1 · ข้อมูลแนวโน้ม');
      pushCand('The article argues that schools must respond ' + w + ' to new digital tools.', 'บทความชี้ว่าโรงเรียนต้องรับมือกับเครื่องมือดิจิทัลใหม่ๆ ' + gloss, 'exam', 'แนวข้อสอบ TGAT1 · วิชาการ');
      pushCand('Both teams completed the evaluation ' + w + ' while keeping accuracy high.', 'ทั้งสองทีมประเมินผลเสร็จสิ้น' + gloss + 'โดยยังคงความแม่นยำไว้สูง', 'exam', 'แนวข้อสอบ TGAT1 · โครงสร้างประโยค');

      pushCand('"Did the meeting end on time?" — "Yes, the chair wrapped it up ' + w + '."', '"การประชุมเลิกตรงเวลาไหม?" — "ตรงเลย ประธานสรุปจบ' + gloss + '"', 'idiom', 'บทสนทนา Speaking');
      pushCand('When things move ' + w + ', staying calm helps you avoid careless mistakes.', 'เมื่อสถานการณ์ดำเนินไป' + gloss + ' การตั้งสติช่วยให้ไม่พลาดแบบไม่ตั้งใจ', 'idiom', 'สำนวนรับมือสถานการณ์');
      pushCand('To make a strong impression, handle every request ' + w + ' from the start.', 'หากอยากสร้างความประทับใจ จงจัดการทุกคำขอ' + gloss + 'ตั้งแต่แรก', 'idiom', 'คู่คำ make an impression');
      pushCand('Once you notice how the parts connect, everything falls into place ' + w + '.', 'พอสังเกตเห็นความเชื่อมโยง ทุกอย่างก็ลงตัว' + gloss, 'idiom', 'สำนวน fall into place');
    } else if (sub === 'adv-place-time') {
      pushCand('My cousin is planning to study ' + w + ' after finishing high school.', 'ลูกพี่ลูกน้องของฉันวางแผนจะไปเรียน' + gloss + 'หลังจบมัธยมปลาย', 'daily', 'ชีวิตประจำวัน · วางแผน');
      pushCand('We talked about going ' + w + ' during the school break if tickets are affordable.', 'พวกเราคุยกันว่าจะไป' + gloss + 'ช่วงปิดเทอมถ้าค่าตั๋วไม่แพงเกินไป', 'daily', 'ชีวิตประจำวัน · ท่องเที่ยว');
      pushCand('Staying in touch with friends who live ' + w + ' is easy with video calls.', 'การติดต่อกับเพื่อนที่อยู่' + gloss + 'เป็นเรื่องง่ายมากด้วยวิดีโอคอล', 'daily', 'ชีวิตประจำวัน · การสื่อสาร');
      pushCand('Whenever I read news from ' + w + ', I jot down useful English expressions.', 'เวลาฉันอ่านข่าวจาก' + gloss + ' ฉันมักจดสำนวนภาษาอังกฤษที่มีประโยชน์เก็บไว้', 'daily', 'ชีวิตประจำวัน · ฝึกภาษา');

      pushCand('Many graduates seek work experience ' + w + ' to broaden their global outlook.', 'บัณฑิตจำนวนมากหาประสบการณ์ทำงาน' + gloss + 'เพื่อเปิดมุมมองระดับสากล', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('According to the survey, demand for online courses grew both locally and ' + w + '.', 'ตามผลสำรวจ ความต้องการคอร์สออนไลน์เติบโตทั้งในประเทศและ' + gloss, 'exam', 'แนวข้อสอบ TGAT1 · สถิติ');
      pushCand('The university expanded its scholarship program for students heading ' + w + '.', 'มหาวิทยาลัยขยายโครงการทุนการศึกษาสำหรับนักศึกษาที่เดินทางไป' + gloss, 'exam', 'แนวข้อสอบ TGAT1 · ประกาศทางการ');
      pushCand('Cultural exchange projects allow young researchers to collaborate ' + w + '.', 'โครงการแลกเปลี่ยนวัฒนธรรมเปิดโอกาสให้นักวิจัยรุ่นใหม่ร่วมมือกัน' + gloss, 'exam', 'แนวข้อสอบ TGAT1 · วิชาการ');

      pushCand('"Have you ever traveled ' + w + '?" — "Not yet, but it is at the top of my wish list."', '"เธอเคยเดินทางไป' + gloss + 'ไหม?" — "ยังไม่เคยเลย แต่เป็นอันดับหนึ่งในลิสต์ที่อยากทำ"', 'idiom', 'บทสนทนา Speaking');
      pushCand('Living ' + w + ' even for a few months can change the way you see the world.', 'การใช้ชีวิต' + gloss + 'แม้เพียงไม่กี่เดือนก็เปลี่ยนมุมมองต่อโลกของคุณได้', 'idiom', 'สำนวนเปิดมุมมอง');
      pushCand('Whether you stay close to home or head ' + w + ', good English opens doors.', 'ไม่ว่าคุณจะอยู่ใกล้บ้านหรือไป' + gloss + ' ภาษาอังกฤษที่ดีช่วยเปิดโอกาสเสมอ', 'idiom', 'สำนวน open doors');
      pushCand('Before setting off ' + w + ', double-check your documents and emergency contacts.', 'ก่อนออกเดินทางไป' + gloss + ' อย่าลืมตรวจเอกสารและเบอร์ติดต่อฉุกเฉินให้ครบ', 'idiom', 'กริยาวลี set off');
    } else if (sub === 'phrv-to-verb') {
      pushCand(capW + ' ask a question whenever a grammar rule feels unclear.', gloss + 'ถามคำถามได้เสมอเมื่อกฎไวยากรณ์ข้อไหนยังไม่ชัดเจน', 'daily', 'ชีวิตประจำวัน · ห้องเรียน');
      pushCand('Please ' + w + ' share your notes with anyone who missed class today.', 'เชิญ' + gloss + 'แบ่งปันโน้ตให้เพื่อนที่ขาดเรียนวันนี้ได้เลย', 'daily', 'ชีวิตประจำวัน · น้ำใจ');
      pushCand('If you finish early, ' + w + ' review the vocabulary flashcards on your phone.', 'ถ้าทำเสร็จเร็ว ' + gloss + 'ทบทวนแฟลชการ์ดคำศัพท์ในมือถือได้เลย', 'daily', 'ชีวิตประจำวัน · ฝึกศัพท์');
      pushCand('My host family told me to ' + w + ' make myself at home during the weekend.', 'ครอบครัวโฮสต์บอกให้ฉัน' + gloss + 'ทำตัวตามสบายได้เลยช่วงสุดสัปดาห์', 'daily', 'ชีวิตประจำวัน · ต้อนรับ');

      pushCand('Applicants should ' + w + ' contact the admissions office for further details.', 'ผู้สมัครสามารถ' + gloss + 'ติดต่อฝ่ายรับสมัครเพื่อสอบถามรายละเอียดเพิ่มเติมได้', 'exam', 'แนวข้อสอบ TGAT1 · ประกาศทางการ');
      pushCand('In the closing email line, the coordinator wrote, "' + capW + ' reach out anytime."', 'ในบรรทัดปิดท้ายอีเมล ผู้ประสานงานเขียนว่า "' + gloss + 'ติดต่อมาได้ตลอดเวลา"', 'exam', 'แนวข้อสอบ TGAT1 · อีเมลทางการ');
      pushCand('Visitors may ' + w + ' explore the exhibition hall at their own pace.', 'ผู้เข้าชมสามารถ' + gloss + 'เดินชมห้องนิทรรศการตามจังหวะของตัวเองได้', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('The FAQ notice reminds readers to ' + w + ' submit suggestions through the portal.', 'ประกาศคำถามที่พบบ่อยย้ำให้ผู้อ่าน' + gloss + 'ส่งข้อเสนอแนะผ่านพอร์ทัลได้', 'exam', 'แนวข้อสอบ TGAT1 · ข้อมูลบริการ');

      pushCand('"Mind if I join your table?" — "Not at all, ' + w + ' pull up a chair!"', '"ขอฉันนั่งด้วยคนได้ไหม?" — "ได้เลย ' + gloss + 'ลากเก้าอี้มานั่งเลย!"', 'idiom', 'บทสนทนา Speaking');
      pushCand('If anything seems confusing, ' + w + ' speak up right away.', 'ถ้ามีตรงไหนชวนงง ' + gloss + 'พูดถามขึ้นมาได้ทันทีเลย', 'idiom', 'บทสนทนาโต้ตอบไว');
      pushCand('Whenever you need a fresh pair of eyes on your essay, ' + w + ' send it over.', 'เมื่อไรที่อยากให้ช่วยตรวจเรียงความ ' + gloss + 'ส่งมาได้เลยนะ', 'idiom', 'สำนวน a fresh pair of eyes');
      pushCand(capW + ' take a short break before jumping into the next practice set.', gloss + 'พักสั้นๆ ก่อนลุยข้อสอบชุดถัดไปได้เลย', 'idiom', 'สำนวนให้กำลังใจ');
    } else if (sub === 'phrv-prep') {
      pushCand('Everyone in the dormitory must ' + w + ' the quiet hours after ten o\'clock.', 'ทุกคนในหอพักต้อง' + gloss + 'เวลาห้ามส่งเสียงดังหลังสี่ทุ่ม', 'daily', 'ชีวิตประจำวัน · กฎระเบียบ');
      pushCand('My teammates learned how to ' + w + ' unexpected changes during the event.', 'เพื่อนร่วมทีมของฉันเรียนรู้วิธี' + gloss + 'การเปลี่ยนแปลงกะทันหันระหว่างจัดงาน', 'daily', 'ชีวิตประจำวัน · การแก้ปัญหา');
      pushCand('Before signing up, make sure you can ' + w + ' every requirement on the list.', 'ก่อนลงทะเบียน ตรวจให้แน่ใจว่าคุณสามารถ' + gloss + 'เงื่อนไขทุกข้อในรายการได้', 'daily', 'ชีวิตประจำวัน · การสมัคร');
      pushCand('Talking with a mentor helped me ' + w + ' the pressure before exam week.', 'การคุยกับรุ่นพี่ช่วยให้ฉัน' + gloss + 'ความกดดันก่อนสัปดาห์สอบได้', 'daily', 'ชีวิตประจำวัน · เตรียมสอบ');

      pushCand('All participating schools are expected to ' + w + ' the updated safety policy.', 'โรงเรียนที่เข้าร่วมทุกแห่งต้อง' + gloss + 'นโยบายความปลอดภัยฉบับปรับปรุง', 'exam', 'แนวข้อสอบ TGAT1 · ประกาศทางการ');
      pushCand('The passage explains how major challenges can ' + w + ' poor communication.', 'บทอ่านอธิบายว่าปัญหาใหญ่มัก' + gloss + 'การสื่อสารที่ขาดประสิทธิภาพได้อย่างไร', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('According to the report, younger consumers tend to ' + w + ' eco-friendly options.', 'ตามรายงาน ผู้บริโภครุ่นใหม่มีแนวโน้ม' + gloss + 'ทางเลือกที่เป็นมิตรต่อสิ่งแวดล้อม', 'exam', 'แนวข้อสอบ TGAT1 · งานวิจัย');
      pushCand('In formal writing, verbs that ' + w + ' clear evidence strengthen the argument.', 'ในการเขียนเชิงวิชาการ การเชื่อมโยงที่' + gloss + 'หลักฐานชัดเจนช่วยให้น้ำหนักเหตุผลดีขึ้น', 'exam', 'แนวข้อสอบ TGAT1 · วิชาการ');

      pushCand('"What is the best way to ' + w + ' this issue?" — "Take it one step at a time."', '"วิธีที่ดีที่สุดในการ' + gloss + 'เรื่องนี้คืออะไร?" — "ค่อยๆ จัดการทีละขั้น"', 'idiom', 'บทสนทนา Speaking');
      pushCand('When you ' + w + ' a promise, people know they can count on you.', 'เมื่อคุณ' + gloss + 'คำสัญญา คนรอบข้างจะรู้ว่าพึ่งพาคุณได้', 'idiom', 'สำนวน count on');
      pushCand('In the long run, it pays to ' + w + ' proven principles rather than shortcuts.', 'ในระยะยาว การ' + gloss + 'หลักการที่พิสูจน์แล้วคุ้มค่ากว่าการหาทางลัด', 'idiom', 'สำนวน in the long run');
      pushCand('Sometimes the best ideas ' + w + ' simple everyday observations.', 'บางครั้งไอเดียที่ดีที่สุดก็' + gloss + 'การสังเกตสิ่งเล็กๆ ในชีวิตประจำวัน', 'idiom', 'สำนวนบริบทสร้างสรรค์');
    } else if (sub === 'phrv-intrans') {
      pushCand('Even after graduation, my close friends and I still ' + w + ' every month.', 'แม้จะเรียนจบแล้ว ฉันกับเพื่อนสนิทก็ยัง' + gloss + 'ทุกเดือน', 'daily', 'ชีวิตประจำวัน · เพื่อน');
      pushCand('I was glad to see the full exam timetable finally ' + w + ' this morning.', 'ฉันดีใจที่เห็นตารางสอบฉบับเต็ม' + gloss + 'ในที่สุดเมื่อเช้านี้', 'daily', 'ชีวิตประจำวัน · การเรียน');
      pushCand('Whenever I feel stuck on a difficult question, I remind myself not to ' + w + '.', 'เวลาเจอโจทย์ยากแล้วติดขัด ฉันจะเตือนตัวเองว่าต้องจำบริบทของ ' + gloss + ' ให้แม่น', 'daily', 'ชีวิตประจำวัน · กำลังใจ');
      pushCand('Let us ' + w + ' right after the workshop so we can trade study notes.', 'เดี๋ยวหลังเวิร์กชอปจบเรามา' + gloss + 'กันนะ จะได้แลกสรุปติวกัน', 'daily', 'ชีวิตประจำวัน · หลังเลิกเรียน');

      pushCand('The full survey findings will ' + w + ' in next month\'s education journal.', 'ผลการสำรวจฉบับเต็มจะ' + gloss + 'ในวารสารการศึกษาเดือนหน้า', 'exam', 'แนวข้อสอบ TGAT1 · ข่าววิชาการ');
      pushCand('The author notes how traditional values still ' + w + ' in modern communities.', 'ผู้เขียนชี้ให้เห็นว่าค่านิยมดั้งเดิมยังคง' + gloss + 'ในชุมชนยุคใหม่', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('Participants were encouraged to ' + w + ' once the training program concluded.', 'ผู้เข้าร่วมได้รับการสนับสนุนให้' + gloss + 'หลังจากโครงการอบรมสิ้นสุดลง', 'exam', 'แนวข้อสอบ TGAT1 · ประกาศทางการ');
      pushCand('In the interview, the director explained how the new initiative will ' + w + '.', 'ในการสัมภาษณ์ ผู้อำนวยการอธิบายว่าโครงการใหม่จะ' + gloss + 'อย่างไร', 'exam', 'แนวข้อสอบ TGAT1 · บทสัมภาษณ์');

      pushCand('"Do not forget to ' + w + ' when you get to university!" — "Promise, I will text you."', '"อย่าลืม' + gloss + 'ตอนเข้ามหาวิทยาลัยนะ!" — "สัญญาเลย เดี๋ยวทักไปหา"', 'idiom', 'บทสนทนา Speaking');
      pushCand('Sooner or later, the truth tends to ' + w + ' in any close-knit group.', 'ไม่ช้าก็เร็ว ความจริงมัก' + gloss + 'ในกลุ่มที่สนิทกันเสมอ', 'idiom', 'สำนวน sooner or later');
      pushCand('It is always worth making the effort to ' + w + ' with mentors who inspire you.', 'คุ้มค่าเสมอที่จะพยายาม' + gloss + 'กับคนที่เป็นแรงบันดาลใจให้คุณ', 'idiom', 'สำนวน worth making the effort');
      pushCand('Once the final results ' + w + ', we can plan our next study milestone together.', 'พอผลลัพธ์สุดท้าย' + gloss + ' พวกเราก็วางแผนเป้าหมายการเรียนขั้นต่อไปด้วยกันได้', 'idiom', 'กริยาวลีใช้จริง');
    } else if (sub === 'be-phrase') {
      var tail = w.replace(/^be\s+/i, '');
      pushCand('My coach reminded us that steady practice can ' + w + ' better exam confidence.', 'โค้ชย้ำกับพวกเราว่าการฝึกสม่ำเสมอสามารถ' + gloss + 'ความมั่นใจในห้องสอบได้', 'daily', 'ชีวิตประจำวัน · เตรียมสอบ');
      pushCand('In our class debate, neither side wanted to ' + w + ' for the delay.', 'ในการโต้วาทีของห้อง ไม่มีฝ่ายไหนอยาก' + gloss + 'สำหรับความล่าช้า', 'daily', 'ชีวิตประจำวัน · ห้องเรียน');
      pushCand('Daily sleep habits are closely ' + tail + ' how fast we recall vocabulary.', 'พฤติกรรมการนอนประจำวัน' + gloss + 'ความเร็วในการนึกคำศัพท์ของเราอย่างใกล้ชิด', 'daily', 'ชีวิตประจำวัน · สุขภาพ');
      pushCand('Before jumping to conclusions, check whether poor planning is ' + tail + '.', 'ก่อนด่วนสรุป ลองเช็กดูว่าการวางแผนที่ไม่รอบคอบ' + gloss + 'หรือไม่', 'daily', 'ชีวิตประจำวัน · คิดวิเคราะห์');

      pushCand('According to the medical study, high stress levels can ' + w + ' lower focus.', 'ตามงานวิจัยทางการแพทย์ ความเครียดระดับสูงสามารถ' + gloss + 'สมาธิที่ลดลงได้', 'exam', 'แนวข้อสอบ TGAT1 · งานวิจัย');
      pushCand('The article argues that outdated infrastructure is partly ' + tail + ' for the traffic.', 'บทความชี้ว่าโครงสร้างพื้นฐานที่ล้าสมัยมีส่วน' + gloss + 'ต่อปัญหาจราจร', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('Economists found that regional growth is strongly ' + tail + ' digital literacy.', 'นักเศรษฐศาสตร์พบว่าการเติบโตในภูมิภาค' + gloss + 'ทักษะดิจิทัลอย่างมาก', 'exam', 'แนวข้อสอบ TGAT1 · เศรษฐกิจ');
      pushCand('The committee clarified who would ' + w + ' if the safety standards were ignored.', 'คณะกรรมการชี้แจงว่าใครจะต้อง' + gloss + 'หากละเลยมาตรฐานความปลอดภัย', 'exam', 'แนวข้อสอบ TGAT1 · รายงานทางการ');

      pushCand('"Who is ' + tail + ' for the broken projector?" — "Nobody; the bulb just wore out."', '"ใคร' + gloss + 'ที่โปรเจกเตอร์เสีย?" — "ไม่มีใครหรอก หลอดไฟมันแค่หมดอายุ"', 'idiom', 'บทสนทนา Speaking');
      pushCand('In many TGAT1 cloze items, remembering the exact pattern "' + w + '" earns quick points.', 'ในข้อสอบเติมบทความ TGAT1 การจำรูปโครงสร้าง "' + w + '" (' + gloss + ') ช่วยเก็บคะแนนได้ไว', 'idiom', 'เทคนิคจำโครงสร้าง');
      pushCand('Rarely is a single factor ' + tail + ' when a complex system slows down.', 'น้อยครั้งมากที่ปัจจัยเดียวจะ' + gloss + 'เมื่อระบบซับซ้อนทำงานช้าลง', 'idiom', 'โครงสร้างผกผัน Rarely is...');
      pushCand('Good habits and steady results are almost always ' + tail + ' each other.', 'นิสัยที่ดีและผลลัพธ์ที่สม่ำเสมอมัก' + gloss + 'กันและกันเสมอ', 'idiom', 'คู่คำแสดงความสัมพันธ์');
    } else if (sub === 'prep-phrase') {
      pushCand(capW + ' the weather forecast, we should bring umbrellas to school tomorrow.', gloss + 'พยากรณ์อากาศ พรุ่งนี้เราควรพกร่มไปโรงเรียน', 'daily', 'ชีวิตประจำวัน · เตรียมตัว');
      pushCand('We moved the picnic indoors ' + w + ' the sudden afternoon thunderstorm.', 'พวกเราย้ายงานปิกนิกเข้ามาในอาคาร' + gloss + 'พายุฝนฟ้าคะนองช่วงบ่าย', 'daily', 'ชีวิตประจำวัน · เหตุผล');
      pushCand(capW + ' my English teacher, reading ten short examples beats memorizing bare lists.', gloss + 'ครูภาษาอังกฤษของฉัน การอ่านตัวอย่างสั้นๆ 10 ประโยคดีกว่าท่องคำศัพท์ลอยๆ', 'daily', 'ชีวิตประจำวัน · การเรียน');
      pushCand('She brought snacks ' + w + ' extra practice sheets for the whole study group.', 'เธอเอาขนมมา' + gloss + 'ชีตแบบฝึกหัดเพิ่มเติมสำหรับกลุ่มติวทั้งกลุ่ม', 'daily', 'ชีวิตประจำวัน · เพื่อน');

      pushCand(capW + ' the 2026 education survey, more students now review vocabulary on mobile apps.', gloss + 'ผลสำรวจการศึกษาปี 2026 นักเรียนจำนวนมากขึ้นทบทวนคำศัพท์ผ่านแอปมือถือ', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('The museum extended its opening hours ' + w + ' strong visitor demand.', 'พิพิธภัณฑ์ขยายเวลาเปิดทำการ' + gloss + 'ความต้องการของผู้เข้าชมที่สูงขึ้น', 'exam', 'แนวข้อสอบ TGAT1 · ข่าวประกาศ');
      pushCand('Online platforms offer flexibility ' + w + ' instant feedback for self-learners.', 'แพลตฟอร์มออนไลน์มอบความยืดหยุ่น' + gloss + 'ผลตอบกลับทันทีสำหรับผู้เรียนด้วยตนเอง', 'exam', 'แนวข้อสอบ TGAT1 · เติมบทความ');
      pushCand(capW + ' recent data, renewable energy investment reached a five-year high.', gloss + 'ข้อมูลล่าสุด การลงทุนด้านพลังงานหมุนเวียนแตะระดับสูงสุดในรอบ 5 ปี', 'exam', 'แนวข้อสอบ TGAT1 · ข้อมูลสถิติ');

      pushCand('"Why was the train delayed?" — "' + capW + ' the announcement, a signal is being fixed."', '"ทำไมรถไฟดีเลย์ล่ะ?" — "' + gloss + 'ประกาศ กำลังซ่อมระบบสัญญาณอยู่"', 'idiom', 'บทสนทนา Speaking');
      pushCand('Notice that "' + w + '" is followed by a noun phrase, not a full subject-verb clause.', 'ข้อสังเกต: "' + w + '" (' + gloss + ') ตามด้วยคำนามหรือนามวลี ไม่ใช่ประโยคเต็ม', 'idiom', 'กฎคู่คำออกสอบบ่อย');
      pushCand('We finished the presentation ahead of time ' + w + ' everyone\'s clear roles.', 'พวกเราทำสไลด์เสร็จก่อนกำหนด' + gloss + 'การแบ่งหน้าที่ที่ชัดเจนของทุกคน', 'idiom', 'สำนวนทำงานเป็นทีม');
      pushCand(capW + ' popular belief, short daily sessions outperform marathon weekend cramming.', gloss + 'ความเชื่อทั่วไป การฝึกสั้นๆ ทุกวันได้ผลดีกว่าการโหมอ่านเฉพาะเสาร์อาทิตย์', 'idiom', 'สำนวน contrary/according to belief');
    } else if (sub === 'discourse-phrase') {
      pushCand(capW + ', remember to get a full night\'s sleep before the exam morning.', gloss + ' อย่าลืมนอนหลับให้เต็มอิ่มก่อนเช้าวันสอบนะ', 'daily', 'ชีวิตประจำวัน · เตรียมสอบ');
      pushCand('I try to review vocabulary for ' + w + ' ten minutes before bed.', 'ฉันพยายามทบทวนคำศัพท์ให้ได้ในบริบท "' + gloss + '" อย่างน้อยสิบนาทีก่อนนอน', 'daily', 'ชีวิตประจำวัน · กิจวัตร');
      pushCand('Our trip ran slightly behind schedule; ' + w + ', we still caught the last train.', 'ทริปของเราช้ากว่าแผนเล็กน้อย ' + gloss + ' เราก็ยังขึ้นรถไฟขบวนสุดท้ายทัน', 'daily', 'ชีวิตประจำวัน · การเดินทาง');
      pushCand('Good notes help a lot, and ' + w + ', practicing aloud builds real fluency.', 'โน้ตที่ดีช่วยได้มาก และ' + gloss + ' การฝึกอ่านออกเสียงช่วยสร้างความคล่องจริง', 'daily', 'ชีวิตประจำวัน · เทคนิคเรียน');

      pushCand(capW + ', the study emphasizes that fair access to libraries boosts literacy rates.', gloss + ' งานวิจัยเน้นย้ำว่าการเข้าถึงห้องสมุดอย่างเท่าเทียมช่วยยกระดับการอ่านออกเขียนได้', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('Traffic congestion worsened; ' + w + ', the city introduced dedicated bus lanes.', 'การจราจรติดขัดหนักขึ้น ' + gloss + ' เมืองจึงจัดทำช่องทางเดินรถเมล์โดยเฉพาะ', 'exam', 'แนวข้อสอบ TGAT1 · เติมบทความ');
      pushCand('The proposal cuts costs; ' + w + ', it requires upfront staff training.', 'ข้อเสนอนี้ช่วยลดต้นทุน ' + gloss + ' แต่ก็ต้องมีการอบรมพนักงานล่วงหน้า', 'exam', 'แนวข้อสอบ TGAT1 · ตัวเชื่อมความหมาย');
      pushCand(capW + ', clear structure matters just as much as advanced vocabulary in TGAT1.', gloss + ' โครงสร้างประโยคที่ชัดเจนสำคัญไม่แพ้คำศัพท์ระดับสูงในข้อสอบ TGAT1', 'exam', 'แนวข้อสอบ TGAT1 · จับใจความ');

      pushCand('"Any last tip for tomorrow?" — "' + capW + ', trust your preparation and stay calm."', '"มีคำแนะนำสุดท้ายสำหรับพรุ่งนี้ไหม?" — "' + gloss + ' เชื่อมั่นในการเตรียมตัวแล้วทำใจให้สบาย"', 'idiom', 'บทสนทนา Speaking');
      pushCand('When scanning a long passage, markers like "' + w + '" signal the writer\'s main point.', 'เวลาสแกนบทอ่านยาวๆ คำเชื่อมอย่าง "' + w + '" (' + gloss + ') เป็นสัญญาณบอกจุดสำคัญของผู้เขียน', 'idiom', 'เทคนิคอ่านไว TGAT1');
      pushCand('Learning takes patience; ' + w + ', every small step adds up over a semester.', 'การเรียนรู้ต้องใจเย็น ' + gloss + ' ทุกก้าวเล็กๆ จะสะสมเห็นผลตลอดหนึ่งเทอม', 'idiom', 'สำนวน add up');
      pushCand(capW + ', consistency turns difficult English passages into familiar territory.', gloss + ' ความสม่ำเสมอจะเปลี่ยนบทความภาษาอังกฤษยากๆ ให้กลายเป็นเรื่องคุ้นเคย', 'idiom', 'สำนวนสร้างกำลังใจ');
    } else if (sub === 'verb-phrase') {
      pushCand('Our student council met today to ' + w + ' before the next semester begins.', 'สภานักเรียนประชุมกันวันนี้เพื่อ' + gloss + 'ก่อนเปิดเทอมหน้า', 'daily', 'ชีวิตประจำวัน · โรงเรียน');
      pushCand('My friends and I always try to ' + w + ' calmly instead of arguing.', 'ฉันกับเพื่อนพยายาม' + gloss + 'อย่างใจเย็นแทนการโต้เถียงกันเสมอ', 'daily', 'ชีวิตประจำวัน · เพื่อน');
      pushCand('Learning how to ' + w + ' early saves a great deal of stress later.', 'การเรียนรู้วิธี' + gloss + 'ตั้งแต่เนิ่นๆ ช่วยลดความเครียดภายหลังได้มาก', 'daily', 'ชีวิตประจำวัน · ทักษะชีวิต');
      pushCand('Our teacher asked each group to ' + w + ' during the afternoon workshop.', 'คุณครูขอให้แต่ละกลุ่มช่วยกัน' + gloss + 'ระหว่างเวิร์กชอปช่วงบ่าย', 'daily', 'ชีวิตประจำวัน · ห้องเรียน');

      pushCand('City planners launched a new committee to ' + w + ' across busy districts.', 'นักวางผังเมืองตั้งคณะทำงานชุดใหม่เพื่อ' + gloss + 'ในย่านที่พลุกพล่าน', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('The editorial argues that leaders must ' + w + ' with transparent data.', 'บทบรรณาธิการชี้ว่าผู้นำต้อง' + gloss + 'ด้วยข้อมูลที่โปร่งใส', 'exam', 'แนวข้อสอบ TGAT1 · บทความแสดงความเห็น');
      pushCand('Several organizations collaborated to ' + w + ' within a six-month timeframe.', 'หลายองค์กรร่วมมือกันเพื่อ' + gloss + 'ภายในกรอบเวลาหกเดือน', 'exam', 'แนวข้อสอบ TGAT1 · รายงานข่าว');
      pushCand('According to the passage, failing to ' + w + ' promptly can double recovery costs.', 'ตามบทอ่าน การไม่รีบ' + gloss + 'อย่างทันท่วงทีอาจทำให้ค่าใช้จ่ายฟื้นฟูเพิ่มขึ้นเป็นสองเท่า', 'exam', 'แนวข้อสอบ TGAT1 · จับใจความ');

      pushCand('"How should we ' + w + '?" — "Let us gather the facts first and decide together."', '"พวกเราควร' + gloss + 'ยังไงดี?" — "รวบรวมข้อมูลก่อนแล้วค่อยตัดสินใจร่วมกัน"', 'idiom', 'บทสนทนา Speaking');
      pushCand('It takes both courage and clear communication to ' + w + ' effectively.', 'ต้องใช้ทั้งความกล้าและการสื่อสารที่ชัดเจนในการ' + gloss + 'ให้ได้ผล', 'idiom', 'โครงสร้าง It takes ... to V');
      pushCand('The best time to ' + w + ' is before a small snag turns into a major setback.', 'เวลาที่ดีที่สุดในการ' + gloss + 'คือก่อนที่ปัญหาเล็กจะบานปลายเป็นอุปสรรคใหญ่', 'idiom', 'สำนวนบริบทจริง');
      pushCand('By working as a team, they managed to ' + w + ' well ahead of schedule.', 'ด้วยการทำงานเป็นทีม พวกเขาสามารถ' + gloss + 'เสร็จล่วงหน้าก่อนกำหนด', 'idiom', 'คู่คำ ahead of schedule');
    } else if (sub === 'conj' || sub === 'conj-phrase') {
      pushCand('You can borrow my grammar notes ' + w + ' you return them before Friday.', 'เธอยืมชีตแกรมมาร์ของฉันได้ ' + gloss + 'เธอคืนก่อนวันศุกร์นะ', 'daily', 'ชีวิตประจำวัน · เงื่อนไข');
      pushCand('We stayed focused during the review session ' + w + ' the room was noisy.', 'พวกเรายังตั้งใจทบทวนต่อ ' + gloss + 'ห้องจะค่อนข้างเสียงดัง', 'daily', 'ชีวิตประจำวัน · ห้องเรียน');
      pushCand(capW + ' we practiced every day, reading long English paragraphs felt much easier.', gloss + 'พวกเราฝึกทุกวัน การอ่านย่อหน้าภาษาอังกฤษยาวๆ เลยรู้สึกง่ายขึ้นเยอะ', 'daily', 'ชีวิตประจำวัน · ฝึกฝน');
      pushCand('I listen to English audio on the bus ' + w + ' I want to sharpen my ear.', 'ฉันฟังเสียงภาษาอังกฤษบนรถเมล์ ' + gloss + 'ฉันอยากฝึกหูให้คุ้นเคย', 'daily', 'ชีวิตประจำวัน · การเดินทาง');

      pushCand('The project can expand nationwide ' + w + ' local funding remains stable.', 'โครงการนี้ขยายได้ทั่วประเทศ ' + gloss + 'งบประมาณท้องถิ่นยังคงเสถียร', 'exam', 'แนวข้อสอบ TGAT1 · เติมคำเชื่อม');
      pushCand('Researchers continued collecting data ' + w + ' the initial results looked promising.', 'นักวิจัยเก็บข้อมูลต่อไป ' + gloss + 'ผลลัพธ์เบื้องต้นจะดูดีมากแล้ว', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('In text completion items, the connector "' + w + '" links two clauses logically.', 'ในข้อสอบเติมบทความ คำเชื่อม "' + w + '" (' + gloss + ') ใช้เชื่อมประโยคสองส่วนให้สัมพันธ์กันอย่างมีเหตุผล', 'exam', 'แนวข้อสอบ TGAT1 · หลักไวยากรณ์');
      pushCand('Public libraries remain vital ' + w + ' digital books have become widespread.', 'ห้องสมุดสาธารณะยังคงสำคัญ ' + gloss + 'หนังสือดิจิทัลจะแพร่หลายแล้วก็ตาม', 'exam', 'แนวข้อสอบ TGAT1 · วิชาการ');

      pushCand('"Can we finish on time?" — "Yes, ' + w + ' everyone sticks to the plan."', '"เราจะทำเสร็จทันเวลาไหม?" — "ทันสิ ' + gloss + 'ทุกคนทำตามแผน"', 'idiom', 'บทสนทนา Speaking');
      pushCand('Remember to check the clause relationship before choosing "' + w + '" in a cloze test.', 'อย่าลืมเช็กความสัมพันธ์ของประโยคหน้า-หลังก่อนเลือก "' + w + '" (' + gloss + ') ในข้อสอบ Cloze', 'idiom', 'เทคนิคข้อสอบ Cloze');
      pushCand('Good habits stick ' + w + ' you keep them simple and repeatable.', 'นิสัยที่ดีจะอยู่ติดตัว ' + gloss + 'คุณทำให้มันเรียบง่ายและทำซ้ำได้ทุกวัน', 'idiom', 'สำนวนฝึกจำ');
      pushCand('Double-check whether "' + w + '" introduces cause, contrast, time, or condition.', 'สังเกตเสมอว่า "' + w + '" (' + gloss + ') เชื่อมเหตุผล ความขัดแย้ง เวลา หรือเงื่อนไข', 'idiom', 'หลักจำคำเชื่อม');
    } else if (sub === 'prep') {
      pushCand('The study café is right ' + w + ' the main library entrance.', 'คาเฟ่อ่านหนังสืออยู่ตรงตำแหน่ง "' + gloss + '" ทางเข้าห้องสมุดหลักเลย', 'daily', 'ชีวิตประจำวัน · บอกตำแหน่ง');
      pushCand('We scheduled a quick group check-in ' + w + ' the afternoon lecture.', 'พวกเรานัดเช็กงานกลุ่มสั้นๆ ในช่วง "' + gloss + '" คาบเรียนตอนบ่าย', 'daily', 'ชีวิตประจำวัน · เวลาและกิจกรรม');
      pushCand('Please place your answer sheet ' + w + ' the desk when the bell rings.', 'กรุณาวางกระดาษคำตอบไว้ในตำแหน่ง "' + gloss + '" โต๊ะเมื่อสัญญาณกริ่งดัง', 'daily', 'ชีวิตประจำวัน · ห้องเรียน');
      pushCand('My notes are organized neatly ' + w + ' topic so I can revise fast.', 'โน้ตของฉันจัดเรียงอย่างเป็นระเบียบโดยใช้ "' + w + '" (' + gloss + ') แยกตามหัวข้อเพื่อทวนได้ไว', 'daily', 'ชีวิตประจำวัน · จัดระเบียบ');

      pushCand('The chart compares literacy scores ' + w + ' five different age groups.', 'แผนภูมิเปรียบเทียบคะแนนการอ่านโดยใช้ความสัมพันธ์ "' + gloss + '" ห้าช่วงอายุที่ต่างกัน', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่านกราฟ');
      pushCand('All changes must be submitted ' + w + ' the official portal before Monday.', 'การเปลี่ยนแปลงทั้งหมดต้องส่งผ่านความสัมพันธ์ "' + gloss + '" พอร์ทัลทางการก่อนวันจันทร์', 'exam', 'แนวข้อสอบ TGAT1 · ประกาศทางการ');
      pushCand('In TGAT1 grammar, the preposition "' + w + '" always takes a noun or gerund.', 'ในไวยากรณ์ TGAT1 คำบุพบท "' + w + '" (' + gloss + ') จะตามด้วยคำนามหรือกริยาเติม -ing เสมอ', 'exam', 'แนวข้อสอบ TGAT1 · หลักไวยากรณ์');
      pushCand('The passage traces how trade routes expanded ' + w + ' coastal cities.', 'บทอ่านไล่เรียงว่าเส้นทางการค้าขยายตัวในบริบท "' + gloss + '" เมืองชายฝั่งอย่างไร', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');

      pushCand('"Where did you leave the keys?" — "Check ' + w + ' the front counter."', '"เธอวางกุญแจไว้ตรงไหน?" — "ลองดูแถว ' + gloss + ' เคาน์เตอร์ด้านหน้าสิ"', 'idiom', 'บทสนทนา Speaking');
      pushCand('Pair "' + w + '" with the noun right after it as one chunk when reading fast.', 'จับคู่ "' + w + '" (' + gloss + ') กับคำนามที่ตามหลังเป็นก้อนเดียวกันเวลาฝึกอ่านเร็ว', 'idiom', 'เทคนิคอ่านเป็นกลุ่มคำ');
      pushCand('Small prepositions like "' + w + '" often decide the exact meaning of a phrasal verb.', 'บุพบทสั้นๆ อย่าง "' + w + '" (' + gloss + ') มักเป็นตัวกำหนดความหมายของกริยาวลี', 'idiom', 'จุดสังเกตคู่คำ');
      pushCand('Reading "' + w + '" inside complete phrases helps you choose it instinctively.', 'การอ่าน "' + w + '" (' + gloss + ') ในกลุ่มคำเต็มช่วยให้เลือกใช้ได้อย่างเป็นธรรมชาติ', 'idiom', 'เทคนิคฝึกจำบริบท');
    } else {
      // general-phrase / det / pron / interj / gen
      pushCand('In daily conversation, you will often hear "' + w + '" when people share ideas.', 'ในบทสนทนาประจำวัน คุณจะได้ยินคำว่า "' + w + '" (' + gloss + ') บ่อยเวลาผู้คนแลกเปลี่ยนความคิดเห็น', 'daily', 'ชีวิตประจำวัน · สนทนา');
      pushCand('My English teacher wrote "' + w + '" on the board to show how naturally it fits in context.', 'ครูภาษาอังกฤษเขียน "' + w + '" (' + gloss + ') บนกระดานเพื่อแสดงให้เห็นวิธีใช้ให้เป็นธรรมชาติในบริบท', 'daily', 'ชีวิตประจำวัน · ห้องเรียน');
      pushCand('Reading "' + w + '" aloud three times helps connect its sound with the meaning.', 'การอ่านออกเสียง "' + w + '" (' + gloss + ') สามรอบช่วยเชื่อมเสียงเข้ากับความหมายได้ดี', 'daily', 'ชีวิตประจำวัน · ฝึกอ่านออกเสียง');
      pushCand('I spotted "' + w + '" in a short news clip while riding the train home.', 'ฉันสังเกตเห็น "' + w + '" (' + gloss + ') ในคลิปข่าวสั้นระหว่างนั่งรถไฟกลับบ้าน', 'daily', 'ชีวิตประจำวัน · สื่อจริง');

      pushCand('In TGAT1 reading passages, "' + w + '" frequently signals key information for a question.', 'ในบทอ่าน TGAT1 คำ/วลี "' + w + '" (' + gloss + ') มักเป็นจุดชี้ข้อมูลสำคัญของคำถาม', 'exam', 'แนวข้อสอบ TGAT1 · บทอ่าน');
      pushCand('Pay attention to how "' + w + '" shapes the tone and logic of the surrounding sentence.', 'สังเกตว่า "' + w + '" (' + gloss + ') กำหนดน้ำเสียงและตรรกะของประโยครอบข้างอย่างไร', 'exam', 'แนวข้อสอบ TGAT1 · วิเคราะห์บริบท');
      pushCand('Understanding "' + w + '" saves precious seconds during timed text completion.', 'การเข้าใจ "' + w + '" (' + gloss + ') อย่างแม่นยำช่วยประหยัดเวลาในพาร์ตเติมบทความที่จับเวลา', 'exam', 'แนวข้อสอบ TGAT1 · เติมบทความ');
      pushCand('Exam writers often test "' + w + '" alongside close distractors in multiple-choice items.', 'ผู้ออกข้อสอบมักทดสอบ "' + w + '" (' + gloss + ') คู่กับตัวลวงที่ความหมายใกล้เคียงกัน', 'exam', 'แนวข้อสอบ TGAT1 · ตัดตัวลวง');

      pushCand('"Wait, what does \'' + w + '\' mean again?" — "Think of it as ' + gloss + '."', '"เดี๋ยวนะ คำว่า \'' + w + '\' แปลว่าอะไรนะ?" — "จำง่ายๆ ว่าคือ ' + gloss + '"', 'idiom', 'บทสนทนา Speaking');
      pushCand('Treat "' + w + '" as a single memory chunk rather than translating word by word.', 'จำ "' + w + '" (' + gloss + ') ยกชุดเป็นก้อนความหมายเดียว แทนที่จะแปลแยกทีละคำ', 'idiom', 'เทคนิคจำวลีเป็นก้อน');
      pushCand('Linking "' + w + '" to a personal memory makes it stick much longer before exam day.', 'การผูก "' + w + '" (' + gloss + ') เข้ากับเรื่องใกล้ตัวช่วยให้จำได้นานขึ้นจนถึงวันสอบ', 'idiom', 'เทคนิคจำระยะยาว');
      pushCand('Reviewing "' + w + '" across everyday and exam contexts prevents blind spots.', 'การทวน "' + w + '" (' + gloss + ') ทั้งในบริบทชีวิตประจำวันและห้องสอบช่วยปิดจุดบอดได้ดี', 'idiom', 'สรุปการนำไปใช้');
    }

    // Rotate within each category deterministically by word hash so consecutive words feel varied
    var byCat = { daily: [], exam: [], idiom: [] };
    candidates.forEach(function (c) {
      if (byCat[c.cat]) byCat[c.cat].push(c);
    });
    ['daily', 'exam', 'idiom'].forEach(function (cat) {
      var arr = byCat[cat];
      if (arr.length > 1) {
        var shift = seed % arr.length;
        byCat[cat] = arr.slice(shift).concat(arr.slice(0, shift));
      }
    });

    // Interleave balanced round-robin: daily, exam, idiom
    var balanced = [];
    var maxLen = Math.max(byCat.daily.length, byCat.exam.length, byCat.idiom.length);
    for (var i = 0; i < maxLen; i++) {
      if (byCat.daily[i]) balanced.push(byCat.daily[i]);
      if (byCat.exam[i]) balanced.push(byCat.exam[i]);
      if (byCat.idiom[i]) balanced.push(byCat.idiom[i]);
    }

    var existing = Array.isArray(o.existing) ? o.existing : [];
    var seen = Object.create(null);
    var catCounts = { daily: 0, exam: 0, idiom: 0 };
    var out = [];

    for (var ei = 0; ei < existing.length; ei++) {
      var ex = existing[ei];
      if (!ex || !ex.en) continue;
      var nk = normSentKeyCore(ex.en);
      if (!nk || seen[nk]) continue;
      seen[nk] = 1;
      var catE = classifyExampleCategory(ex);
      catCounts[catE] = (catCounts[catE] || 0) + 1;
      out.push({
        en: ex.en,
        th: ex.th || '',
        tag: ex.tag || '',
        cat: catE,
        onCard: Boolean(ex.onCard),
        synthesized: Boolean(ex.synthesized)
      });
    }

    // First ensure every category has at least 2 items (if available) and total >= targetCount
    function addCand(c) {
      var nk = normSentKeyCore(c.en);
      if (!nk || seen[nk]) return false;
      seen[nk] = 1;
      catCounts[c.cat] = (catCounts[c.cat] || 0) + 1;
      out.push(c);
      return true;
    }

    for (var ci = 0; ci < balanced.length; ci++) {
      var c = balanced[ci];
      var needTotal = out.length < targetCount;
      var needCat = (catCounts[c.cat] || 0) < 2;
      if (needTotal || needCat) {
        addCand(c);
      }
    }

    return out;
  }

  /**
   * Build deterministic 4-choice Cloze quiz item for a single memory sentence.
   */
  function buildClozeOptions(opts) {
    var o = opts || {};
    var sentence = String(o.sentence || '');
    var word = String(o.word || '').trim();
    var formsList = Array.isArray(o.forms) && o.forms.length ? o.forms.slice() : [word];
    var vocabPool = Array.isArray(o.vocabPool) ? o.vocabPool : [];
    var targetPos = String(o.pos || '');
    var idxSeed = Number(o.seed) || 0;

    formsList.sort(function (a, b) { return String(b).length - String(a).length; });
    var matchedForm = word;
    var masked = sentence;
    for (var i = 0; i < formsList.length; i++) {
      var f = String(formsList[i] || '').trim();
      if (!f) continue;
      var escF = f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['\\u2018\\u2019]");
      var re = new RegExp('(^|[^A-Za-z])(' + escF + ')(?=$|[^A-Za-z])', 'i');
      var m = re.exec(sentence);
      if (m) {
        matchedForm = m[2];
        masked = sentence.slice(0, m.index) + m[1] + '________' + sentence.slice(m.index + m[0].length);
        break;
      }
    }

    var pKey = /\badj\b/.test(targetPos) ? 'adj' : /\badv\b/.test(targetPos) ? 'adv' : /\bv\b/.test(targetPos) ? 'v' : (/\bn\b/.test(targetPos) ? 'n' : '');
    var strictPool = pKey
      ? vocabPool.filter(function (x) {
          if (!x || !x.w || !x.pos) return false;
          var xp = String(x.pos).toLowerCase();
          if (pKey === 'v') return /\bv\b/.test(xp) && xp.indexOf('adv') < 0 && xp.indexOf('phr') < 0;
          if (pKey === 'adj') return /\badj\b/.test(xp);
          if (pKey === 'adv') return /\badv\b/.test(xp);
          if (pKey === 'n') return /\bn\b/.test(xp);
          return true;
        })
      : vocabPool;
    var activePool = strictPool.length >= 12 ? strictPool : vocabPool;
    var baseDist = pickPosMatchedDistractors({ w: word, pos: targetPos }, activePool, targetPos, 18);
    var h = hashWord(word + ':' + idxSeed + ':' + sentence.slice(0, 24));
    var chosen = [];
    var seen = Object.create(null);
    seen[word.toLowerCase()] = 1;
    seen[matchedForm.toLowerCase()] = 1;

    if (baseDist.length) {
      var start = h % baseDist.length;
      for (var k = 0; k < baseDist.length && chosen.length < 3; k++) {
        var cand = String(baseDist[(start + k) % baseDist.length].w || '').trim();
        var clo = cand.toLowerCase();
        if (!cand || seen[clo]) continue;
        seen[clo] = 1;
        chosen.push(cand);
      }
    }

    var fallbackBank = {
      adj: ['practical', 'relevant', 'consistent', 'essential', 'effective', 'accurate'],
      v: ['consider', 'maintain', 'develop', 'improve', 'support', 'require'],
      adv: ['gradually', 'carefully', 'regularly', 'clearly', 'directly', 'effectively'],
      n: ['approach', 'strategy', 'evidence', 'progress', 'decision', 'standard']
    };
    var fbs = fallbackBank[pKey || 'n'];
    for (var fi = 0; fi < fbs.length && chosen.length < 3; fi++) {
      var fb = fbs[(h + fi) % fbs.length];
      if (!seen[fb.toLowerCase()]) {
        seen[fb.toLowerCase()] = 1;
        chosen.push(fb);
      }
    }

    // Match initial capitalization if the matched token started a sentence
    var capAns = /^[A-Z]/.test(matchedForm) && !/^[A-Z]{2,}/.test(matchedForm);
    var optsArr = [matchedForm].concat(chosen.map(function (c) {
      return capAns ? capitalizeFirst(c) : c;
    }));

    // Deterministic Fisher-Yates shuffle
    var rng = (h ^ 0x9e3779b9) >>> 0;
    for (var si = optsArr.length - 1; si > 0; si--) {
      rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
      var sj = rng % (si + 1);
      var tmp = optsArr[si];
      optsArr[si] = optsArr[sj];
      optsArr[sj] = tmp;
    }

    return {
      masked: masked,
      answerText: matchedForm,
      options: optsArr,
      answerIndex: optsArr.indexOf(matchedForm)
    };
  }

  return Object.freeze({
    filterSprintPool: filterSprintPool,
    computeMockPacing: computeMockPacing,
    formatIslandClock: formatIslandClock,
    simulateTgatScore: simulateTgatScore,
    buildCramPlan: buildCramPlan,
    pickPosMatchedDistractors: pickPosMatchedDistractors,
    buildPicPool: buildPicPool,
    pickArticle: pickArticle,
    classifyExampleCategory: classifyExampleCategory,
    synthesizeMemorySentences: synthesizeMemorySentences,
    buildClozeOptions: buildClozeOptions
  });
});
