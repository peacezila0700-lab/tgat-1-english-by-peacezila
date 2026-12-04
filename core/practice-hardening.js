/* ============================================================================
 * core/practice-hardening.js — TGAT1 English Studio Core Domain Module
 * Language Practice Upgrade, Functional Fixes, Error Notebook, Learning System v36 & Hardening
 * Extracted via Strangler Fig (Wave 2) for clean domain separation.
 * ============================================================================ */

/* ===== 25 · 22-language-practice-upgrade.js ===== */
/* TGAT1 English Studio v37.8.0 — vocabulary translation, sentence levels and universal English audio controls.
   Existing Flashcards, SRS and learner progress are preserved. */
(function () {
  'use strict';

  const LEVELS = {
    S: { label: 'พื้นฐาน', short: 'พื้นฐาน' },
    A: { label: 'ง่าย', short: 'ง่าย' },
    B: { label: 'กลาง', short: 'กลาง' },
    C: { label: 'ยาก', short: 'ยาก' }
  };
  const LEVEL_KEYS = ['S', 'A', 'B', 'C'];
  let vocabPracticeLevel = 'all';

  const esc = value => typeof studioEsc === 'function'
    ? studioEsc(String(value == null ? '' : value))
    : String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const norm = value => String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const wordsOf = value => String(value || '').match(/[A-Za-z]+(?:['’][A-Za-z]+)?/g) || [];
  const thaiMeaning = item => {
    if (!item) return '';
    const senses = Array.isArray(item.senses) ? item.senses : [];
    const primary = senses.find(s => s && (s.primary === true || s.primary === 1 || s.primary === 'true')) || senses[0];
    return String(primary && primary.meaning || item.th || '').split(/[;；]/)[0].trim();
  };
  const levelForWord = value => {
    const level = String(value || '').toUpperCase();
    return level === 'C' ? 'C' : level === 'B' ? 'B' : 'A';
  };

  const RECENT_SENTENCE_KEY = 'tgat1_studio_recent_sentence_practice_v1';
  const recentSentenceIds = (() => { try { const x = JSON.parse(localStorage.getItem(RECENT_SENTENCE_KEY) || '[]'); return Array.isArray(x) ? x : []; } catch (_) { return []; } })();
  function pickFreshSentence(rows, count) {
    const pool = rows.slice();
    const fresh = pool.filter(row => !recentSentenceIds.includes(row.id));
    const base = (fresh.length >= count ? fresh : pool).__fy().slice(0, count);
    base.forEach(row => { const id = String(row.id); const i = recentSentenceIds.indexOf(id); if (i >= 0) recentSentenceIds.splice(i, 1); recentSentenceIds.push(id); });
    try { localStorage.setItem(RECENT_SENTENCE_KEY, JSON.stringify(recentSentenceIds.slice(-60))); } catch(_){(window.TGAT1_ERR||Object)(_,'app')}
    return base;
  }

  function usageNote(item) {
    const pos = String(item && item.pos || '').toLowerCase();
    const notes = [];
    if (item && item.note) notes.push('หมายเหตุ: ' + item.note);
    if (/\bn\b|noun/.test(pos)) notes.push('คำนาม (noun): ใช้เป็นประธานหรือกรรมของประโยค; คำนามนับได้เอกพจน์มักต้องมี a/an/the หรือคำแสดงความเป็นเจ้าของนำหน้า');
    if (/\bv\b|verb/.test(pos)) notes.push('คำกริยา (verb): วางหลังประธานและเปลี่ยนรูปตาม tense/ประธาน; ตรวจด้วยว่าคำนี้ต้องมีกรรมตามหลังหรือไม่');
    if (/adj|adjective/.test(pos)) notes.push('คำคุณศัพท์ (adjective): ใช้ขยายนาม มักวางหน้าคำนาม หรือวางหลัง be, seem, become');
    if (/adv|adverb/.test(pos)) notes.push('คำกริยาวิเศษณ์ (adverb): ใช้ขยายกริยา คำคุณศัพท์ หรือทั้งประโยค; ตำแหน่งขึ้นอยู่กับชนิดของ adverb');
    if (/prep|preposition/.test(pos)) notes.push('คำบุพบท (preposition): ตามด้วยคำนาม สรรพนาม หรือ gerund (-ing) ตามรูปแบบของคำ');
    if (/conj|conjunction/.test(pos)) notes.push('คำเชื่อม (conjunction): ใช้เชื่อมคำ วลี หรืออนุประโยค; ตรวจโครงสร้างไวยากรณ์ทั้งสองฝั่ง');
    if (/phr|phrase|idiom/.test(pos)) notes.push('วลี/สำนวน: ควรจำเป็นกลุ่มคำและใช้ตามบริบท ไม่แปลแยกทีละคำ; ตรวจคำที่ตามหลังและบุพบทที่ใช้คู่กัน');
    if (!notes.length) notes.push('ดูชนิดคำและบริบทของประโยคประกอบก่อนเลือกความหมาย; คำเดียวกันอาจใช้ได้มากกว่าหนึ่งหน้าที่');
    return notes;
  }

  function buildSentenceBank() {
    const map = new Map();
    const add = (en, th, source) => {
      en = String(en || '').trim();
      th = String(th || '').trim();
      if (!en || !/[A-Za-z]/.test(en)) return;
      const key = norm(en);
      const old = map.get(key);
      if (!old) map.set(key, { en, th, source: source || 'คลังตัวอย่าง' });
      else if (!old.th && th) old.th = th;
    };

    (Array.isArray(SENT) ? SENT : []).forEach(row => add(row && row[0], row && row[1], 'ประโยคพื้นฐาน'));
    const data = typeof STUDIO_DATA !== 'undefined' ? STUDIO_DATA : {};
    Object.entries(data.examples || {}).forEach(([word, rows]) => {
      (Array.isArray(rows) ? rows : [rows]).forEach(en => add(en, '', 'ตัวอย่างคำศัพท์: ' + word));
    });
    (Array.isArray(data.words) ? data.words : []).forEach(item => {
      (Array.isArray(item.senses) ? item.senses : []).forEach(sense => {
        add(sense && sense.example, sense && sense.translation, 'ตัวอย่างตามบริบท: ' + item.w);
      });
    });
    if (typeof EX !== 'undefined' && EX && typeof EX === 'object') {
      Object.entries(EX).forEach(([index, sentence]) => {
        const word = typeof V !== 'undefined' && V[Number(index)] ? V[Number(index)][0] : '';
        add(sentence, '', word ? 'ตัวอย่างคำศัพท์: ' + word : 'คลังตัวอย่างเดิม');
      });
    }
    return Array.from(map.values()).map((row, index) => ({ ...row, id: 'sentence-' + (index + 1) }));
  }

  function sentenceScore(sentence) {
    const text = String(sentence || '');
    const tokens = wordsOf(text);
    const connectors = (text.match(/\b(?:although|whereas|unless|despite|therefore|however|which|whose|while|because|nevertheless|moreover|consequently|provided|if|when|where|since|even though|rather than|in order to|as a result|on the other hand)\b/gi) || []).length;
    const clauseMarkers = (text.match(/\b(?:who|whom|that|which|whose|where|when|because|although|if|while|unless|since)\b/gi) || []).length;
    const punctuation = (text.match(/[,;:]|—|\(|\)/g) || []).length;
    const longWords = tokens.filter(word => word.length >= 9).length;
    const passiveOrModal = (text.match(/\b(?:has been|have been|had been|was being|were being|would have|could have|might have|should have)\b/gi) || []).length;
    return tokens.length + connectors * 3.2 + clauseMarkers * 1.3 + punctuation * 1.15 + longWords * 0.65 + passiveOrModal * 2.5;
  }

  function assignDifficulty(rows) {
    const sorted = rows.slice().sort((a, b) => sentenceScore(a.en) - sentenceScore(b.en) || a.en.localeCompare(b.en));
    const n = sorted.length;
    return sorted.map((row, index) => ({
      ...row,
      level: LEVEL_KEYS[Math.min(3, Math.floor(index * 4 / Math.max(1, n)))],
      score: sentenceScore(row.en)
    }));
  }

  // v40.6.7: built on first use (not at boot) so the heavy per-word `senses` data can stay lazy.
  let __sentenceBanks = null;
  const sentenceBanks = () => {
    if (__sentenceBanks) return __sentenceBanks;
    const all = buildSentenceBank();
    // Rank the complete sentence corpus once so the same sentence keeps the same tier
    // whether it appears in translation practice or sentence-order practice.
    const ranked = assignDifficulty(all);
    const order = ranked.filter(row => {
      const count = wordsOf(row.en).length;
      return count >= 3 && count <= 12;
    });
    const translate = ranked.filter(row => row.th && wordsOf(row.en).length >= 3);
    return (__sentenceBanks = { all, ranked, order, translate });
  };
  const byLevel = (rows, level) => rows.filter(row => row.level === level);
  const sentenceAudit = () => ({
    sentenceCount: sentenceBanks().all.length,
    translatedSentenceCount: sentenceBanks().translate.length,
    orderableSentenceCount: sentenceBanks().order.length,
    translateByLevel: Object.fromEntries(LEVEL_KEYS.map(level => [level, byLevel(sentenceBanks().translate, level).length])),
    orderByLevel: Object.fromEntries(LEVEL_KEYS.map(level => [level, byLevel(sentenceBanks().order, level).length])),
    difficultyMethod: 'rank quartiles using sentence length, conjunctions, clause markers, punctuation and complex verb patterns; heuristic tiers, not CEFR-certified'
  });
  Object.defineProperty(window, 'TGAT1_SENTENCE_CONTENT_AUDIT', { configurable: true, enumerable: true, get: sentenceAudit });

  function audioButton(text, extraClass) {
    if (window.__TGAT_UNIFIED_AUDIO_V40) return '';
    const value = String(text || '').trim();
    if (!value || !/[A-Za-z]/.test(value)) return '';
    return `<button type="button" class="st-audio-play ${extraClass || ''}" data-studio-audio="${encodeURIComponent(value)}" aria-label="เล่นเสียง: ${esc(value.slice(0, 80))}" title="ฟังเสียงภาษาอังกฤษ">🔊</button>`;
  }

  function playAudio(text) {
    const value = String(text || '').trim();
    if (!value) return;
    try {
      if (!tgat1SpeechSpeak(value, { rate: 0.9 })) {
        if (typeof studioToast === 'function') studioToast('เบราว์เซอร์นี้ไม่รองรับเสียงอ่านภาษาอังกฤษ');
      }
    } catch (error) {
      if (typeof studioToast === 'function') studioToast('เล่นเสียงไม่สำเร็จ กรุณาตรวจสอบการรองรับเสียงของเบราว์เซอร์');
    }
  }

  document.addEventListener('click', event => {
    const button = event.target && event.target.closest ? event.target.closest('[data-studio-audio]') : null;
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    let text = '';
    try { text = decodeURIComponent(button.getAttribute('data-studio-audio') || ''); } catch(_){(window.TGAT1_ERR||Object)(_,'app')}
    playAudio(text);
  }, true);

  function domAudioButton(text, className) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'st-audio-play ' + (className || '');
    button.textContent = '🔊';
    button.setAttribute('aria-label', 'เล่นเสียง: ' + String(text || '').slice(0, 80));
    button.title = 'ฟังเสียงภาษาอังกฤษ';
    button.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      playAudio(text);
    });
    return button;
  }

  function hasEnglishSentence(text) {
    const words = wordsOf(text);
    return words.length >= 2 && !/[\u0E00-\u0E7F]/.test(String(text || ''));
  }

  function appendAudioAfter(element, text, className) {
    if (!element) return;
    const target = element.closest && element.closest('button') ? element.closest('button') : element;
    if (target.dataset.studioAudioReady === '1') return;
    target.dataset.studioAudioReady = '1';
    const sentences = String(text || '').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [String(text || '')];
    const usable = sentences.map(part => part.trim()).filter(part => hasEnglishSentence(part));
    if (usable.length > 1) {
      const group = document.createElement('div');
      group.className = 'st-audio-sentence-list';
      usable.forEach((sentence, index) => {
        const item = document.createElement('span');
        item.className = 'st-audio-sentence-item';
        item.appendChild(document.createTextNode(`ประโยค ${index + 1}`));
        item.appendChild(domAudioButton(sentence, className || 'st-audio-inline'));
        group.appendChild(item);
      });
      target.insertAdjacentElement('afterend', group);
    } else {
      target.insertAdjacentElement('afterend', domAudioButton(usable[0] || text, className || 'st-audio-inline'));
    }
  }

  function enhanceAudio(root) {
    if (window.__TGAT_UNIFIED_AUDIO_V40) return;
    if (!root || !root.querySelectorAll) return;

    root.querySelectorAll('.st-word').forEach(card => {
      if (card.dataset.studioAudioWrapped === '1' || card.closest('.st-audio-word-row')) return;
      const bold = card.querySelector('b');
      const text = bold ? bold.textContent.trim() : (card.textContent || '').trim().split('\n')[0];
      if (!text || !/[A-Za-z]/.test(text)) return;
      const parent = card.parentNode;
      if (!parent) return;
      const row = document.createElement('div');
      row.className = 'st-audio-word-row';
      parent.insertBefore(row, card);
      row.appendChild(card);
      row.appendChild(domAudioButton(text, 'st-audio-word-button'));
      card.dataset.studioAudioWrapped = '1';
    });

    root.querySelectorAll('#studioModal .st-title, .st-modal-box .st-title').forEach(title => {
      const text = title.textContent.trim();
      if (/[A-Za-z]/.test(text)) appendAudioAfter(title, text, 'st-audio-inline');
    });

    root.querySelectorAll('.st-poly-example, .v15-flash-detail span').forEach(example => {
      const text = example.textContent.trim();
      if (hasEnglishSentence(text)) appendAudioAfter(example, text, 'st-audio-inline');
    });

    root.querySelectorAll('.qp').forEach(prompt => {
      if (prompt.querySelector('.st-audio-play, .say')) return;
      const text = prompt.textContent.trim();
      if (hasEnglishSentence(text)) appendAudioAfter(prompt, text, 'st-audio-inline');
    });

    root.querySelectorAll('#studioModal .st-subtitle, .xe, .v15-flash-detail p, .st-card p, .st-language-example-en, .st-language-example-th').forEach(paragraph => {
      if (paragraph.querySelector('.st-audio-play, .say')) return;
      const text = paragraph.textContent.trim();
      if (hasEnglishSentence(text)) appendAudioAfter(paragraph, text, 'st-audio-inline');
    });

    // English-only answer choices also receive their own speaker control.
    root.querySelectorAll('.opt').forEach(option => {
      if (option.dataset.studioAudioWrapped === '1') return;
      const text = option.textContent.trim();
      if (!wordsOf(text).length || /[\u0E00-\u0E7F]/.test(text)) return;
      const parent = option.parentNode;
      if (!parent) return;
      const row = document.createElement('div');
      row.className = 'st-opt-audio-row';
      parent.insertBefore(row, option);
      row.appendChild(option);
      row.appendChild(domAudioButton(text, 'st-audio-option'));
      option.dataset.studioAudioWrapped = '1';
    });

    // Reading Trainer uses action-card buttons for its passage answer choices.
    root.querySelectorAll('.st-card').forEach(card => {
      const eyebrow = card.querySelector('.st-eyebrow');
      if (!eyebrow || eyebrow.textContent.trim().toUpperCase() !== 'QUESTION') return;
      card.querySelectorAll('.st-action-card b').forEach(label => {
        if (label.dataset.studioAudioReady === '1') return;
        const text = label.textContent.trim().replace(/^[A-E]\.\s*/, '');
        if (wordsOf(text).length < 3 || /[\u0E00-\u0E7F]/.test(text)) return;
        const target = label.closest('button') || label;
        if (target.dataset.studioAudioReady === '1') return;
        target.dataset.studioAudioReady = '1';
        target.insertAdjacentElement('afterend', domAudioButton(text, 'st-audio-inline'));
      });
    });

    root.querySelectorAll('.st-flash-word').forEach(wordNode => {
      const current = wordNode.textContent.trim();
      if (/[A-Za-z]/.test(current)) appendAudioAfter(wordNode, current, 'st-audio-inline');
      else {
        const card = wordNode.closest('.st-flash');
        const label = card && card.querySelector('.st-eyebrow');
        if (card && !card.querySelector('.st-audio-play') && label && typeof STUDIO_FLASH !== 'undefined' && STUDIO_FLASH) {
          const key = STUDIO_FLASH.pool && STUDIO_FLASH.pool[STUDIO_FLASH.index];
          const item = (STUDIO_DATA.words || []).find(row => row.w === key);
          if (item) card.appendChild(domAudioButton(item.w, 'st-audio-inline'));
        }
      }
    });

    root.querySelectorAll('.v15-flash-detail strong').forEach(node => {
      const text = node.textContent.trim();
      if (/[A-Za-z]/.test(text)) appendAudioAfter(node, text, 'st-audio-inline');
    });
  }

  function currentExamples(item) {
    const results = [];
    const seen = new Set();
    const add = (en, th, source) => {
      en = String(en || '').trim();
      if (!en || !/[A-Za-z]/.test(en) || seen.has(norm(en))) return;
      seen.add(norm(en));
      results.push({ en, th: String(th || '').trim(), source: source || 'คลังตัวอย่าง' });
    };
    (Array.isArray(item.senses) ? item.senses : []).forEach(sense => add(sense.example, sense.translation, 'ความหมายตามบริบท'));
    const keyed = STUDIO_DATA.examples && STUDIO_DATA.examples[item.w];
    (Array.isArray(keyed) ? keyed : keyed ? [keyed] : []).forEach(en => add(en, '', 'ตัวอย่างในคลังคำศัพท์'));
    const escaped = String(item.w || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
    if (escaped.length >= 3 && !/^(?:the|and|for|with|from|that|this|have|your|about|into)$/i.test(item.w)) {
      const re = new RegExp('(^|[^A-Za-z])' + escaped + '([^A-Za-z]|$)', 'i');
      sentenceBanks().all.forEach(row => { if (re.test(row.en)) add(row.en, row.th, 'ประโยคที่พบคำนี้ในคลังตัวอย่าง'); });
    }
    return results.slice(0, 3);
  }

  function usageHTML(item) {
    const notes = usageNote(item);
    const examples = currentExamples(item);
    const collocations = [];
    (Array.isArray(item.collocations) ? item.collocations : []).forEach(value => {
      if (String(value || '').trim() && !collocations.includes(String(value).trim())) collocations.push(String(value).trim());
    });
    (Array.isArray(STUDIO_DATA.phrases) ? STUDIO_DATA.phrases : []).forEach(phrase => {
      const phraseText = String(phrase && phrase.w || '');
      if (phraseText && norm(phraseText) !== norm(item.w) && new RegExp('(^|[^A-Za-z])' + String(item.w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+') + '([^A-Za-z]|$)', 'i').test(phraseText) && phrase.th) {
        if (!collocations.includes(phraseText)) collocations.push(phraseText + ' — ' + phrase.th);
      }
    });
    return `<section class="st-language-enrichment">${item.ipa ? `<div class="st-language-section"><b>การออกเสียง (IPA)</b><p>${esc(item.ipa)}</p></div>` : ''}<div class="st-language-section"><b>วิธีใช้คำนี้</b>${notes.map(note => `<p>${esc(note)}</p>`).join('')}</div><div class="st-language-section"><b>ตัวอย่างประโยคและคำแปล</b>${examples.length ? examples.map(row => `<div class="st-language-example"><div class="st-language-example-en">${esc(row.en)} ${audioButton(row.en, 'st-audio-inline')}</div><div class="st-language-example-th">${row.th ? esc(row.th) : '<span class="st-muted-note">ในแหล่งข้อมูลยังไม่มีคำแปลไทยของประโยคนี้</span>'}</div><small>${esc(row.source)}</small></div>`).join('') : '<p class="st-muted-note">ยังไม่มีตัวอย่างประโยคที่ยืนยันได้สำหรับคำนี้ในคลังข้อมูล จึงไม่สร้างประโยคหรือคำแปลขึ้นมาเอง</p>'}</div>${collocations.length ? `<div class="st-language-section"><b>วลีที่ใช้ร่วมกัน / Collocations</b><p>${collocations.slice(0, 8).map(esc).join(' · ')}</p></div>` : ''}</section>`;
  }

  function addUsageToModal(item) {
    const box = document.querySelector('#studioModal .st-modal-box');
    if (!box || box.querySelector('.st-language-enrichment')) return;
    const actionRow = Array.from(box.querySelectorAll('.st-inline')).find(row => row.querySelector('button[onclick*="studioMarkWord"]'));
    const holder = document.createElement('div');
    holder.innerHTML = usageHTML(item);
    if (actionRow) box.insertBefore(holder.firstElementChild, actionRow);
    else box.appendChild(holder.firstElementChild);
  }

  if(typeof window.TGAT1_addVocabularyHook==='function')window.TGAT1_addVocabularyHook(function () {
    const app = document.getElementById('app');
    if (!app) return;
    if (!app.querySelector('.st-vocab-translation-panel')) {
      const panel = document.createElement('section');
      panel.className = 'st-card st-vocab-translation-panel';
      panel.innerHTML = `<div class="st-eyebrow">VOCABULARY TRANSLATION LAB</div><h2>ฝึกแปลคำศัพท์</h2><p>ฝึกทั้งอังกฤษ → ไทย และไทย → อังกฤษ พร้อมระดับความยาก และเฉลยที่แสดงตัวอย่างเมื่อมีข้อมูลในคลัง</p><div class="st-vocab-levels">${[['all','ทุกระดับ'],['A','ง่าย'],['B','กลาง'],['C','ยาก']].map(([value,label]) => `<button type="button" class="st-tab ${vocabPracticeLevel === value ? 'active' : ''}" ${__act('studioVocabTranslationLevel',String(value))}>${label}</button>`).join('')}</div><div class="st-vocab-translate-actions"><button type="button" class="st-btn" data-act="call" data-fn="studioStartVocabTranslation" data-args="[&quot;en-th&quot;]">English → Thai</button><button type="button" class="st-btn secondary" data-act="call" data-fn="studioStartVocabTranslation" data-args="[&quot;th-en&quot;]">Thai → English</button></div><small>โหมดนี้เพิ่มจากระบบเดิม ไม่กระทบ Flashcards, SRS, คำโปรด หรือประวัติการเรียน</small>`;
      const stats = app.querySelector('.st-grid.four');
      const head = app.querySelector('.st-section-head');
      if (stats) stats.insertAdjacentElement('afterend', panel);
      else if (head) head.insertAdjacentElement('afterend', panel);
      else app.insertAdjacentElement('afterbegin', panel);
    }
    enhanceAudio(app);
  });

  window.studioVocabTranslationLevel = function (level) {
    vocabPracticeLevel = ['all', 'A', 'B', 'C'].includes(level) ? level : 'all';
    studioVocabulary();
  };

  function vocabFeedback(item, direction) {
    const examples = currentExamples(item);
    const meaning = thaiMeaning(item);
    const htmlExamples = examples.length ? examples.map(row => `<div class="st-language-example"><div class="st-language-example-en">${esc(row.en)} ${audioButton(row.en, 'st-audio-inline')}</div><div class="st-language-example-th">${row.th ? esc(row.th) : '<span class="st-muted-note">ยังไม่มีคำแปลไทยในข้อมูลต้นทาง</span>'}</div></div>`).join('') : '<p class="st-muted-note">ยังไม่มีตัวอย่างประโยคที่ยืนยันได้สำหรับคำนี้ในคลังข้อมูล</p>';
    return `<div class="st-language-feedback"><div class="st-language-word">${esc(item.w)} ${audioButton(item.w, 'st-audio-inline')}</div><div><b>คำแปล:</b> ${esc(meaning)}</div><div><b>ชนิดคำ:</b> ${esc(item.pos || 'ไม่ระบุ')} · <b>ระดับ:</b> ${esc(item.level || 'ไม่ระบุ')}</div><div class="st-language-usage"><b>วิธีใช้</b>${usageNote(item).map(esc).join('<br>')}</div><div><b>ตัวอย่างประโยค</b>${htmlExamples}</div></div>`;
  }

  window.studioStartVocabTranslation = function (direction) {
    direction = direction === 'th-en' ? 'th-en' : 'en-th';
    const all = (STUDIO_DATA.words || []).filter(item => item && item.w && thaiMeaning(item));
    const pool = all.filter(item => vocabPracticeLevel === 'all' || levelForWord(item.level) === vocabPracticeLevel);
    const questions = [];
    if (pool.length < 4) {
      if (typeof studioToast === 'function') studioToast('ระดับคำศัพท์นี้มีข้อมูลไม่พอสำหรับสร้างชุดฝึก ระบบจะไม่ดึงคำจากระดับอื่นมาปะปน');
      return;
    }
    const sourcePool = pool;
    const candidates = sourcePool.slice().__fy();
    for (const item of candidates) {
      const correct = direction === 'en-th' ? thaiMeaning(item) : item.w;
      const distractors = [];
      const seen = new Set([norm(correct)]);
      for (const other of sourcePool.slice().__fy()) {
        if (other.w === item.w) continue;
        const option = direction === 'en-th' ? thaiMeaning(other) : other.w;
        const key = norm(option);
        if (option && !seen.has(key)) { seen.add(key); distractors.push(option); }
        if (distractors.length >= 3) break;
      }
      if (distractors.length < 3) continue;
      const options = [correct, ...distractors].__fy();
      const idx = vi(item.w);
      questions.push({
        k: `แปลคำศัพท์ · ${LEVELS[levelForWord(item.level)].label}`,
        p: direction === 'en-th' ? `${esc(item.w)} ${audioButton(item.w)}` : esc(thaiMeaning(item)),
        s: direction === 'en-th' ? 'เลือกคำแปลภาษาไทยที่ตรงกับคำศัพท์' : 'เลือกคำศัพท์ภาษาอังกฤษที่ตรงกับความหมาย',
        o: options, a: options.indexOf(correct), i: idx, w: item.w, id: `vocab-translation-${item.w}`,
        xs: vocabFeedback(item, direction),
        level: levelForWord(item.level)
      });
      if (questions.length >= 12) break;
    }
    if (questions.length < 4) {
      if (typeof studioToast === 'function') studioToast('ข้อมูลคำศัพท์ในระดับนี้ยังไม่พอสำหรับสร้างชุดฝึก');
      return;
    }
    window.STUDIO_GAME_RETURN = true;
    STUDIO_SESSION_FINISHED = false;
    Q = { mode: 'game', qs: questions, i: 0, ok: 0, xp: 0, combo: 0, max: 0, ans: null, res: { A: [0, 0], B: [0, 0], C: [0, 0] }, miss: [], d: 0, run: 0, again: `studioStartVocabTranslation('${direction}')` };
    quiz();
  };

  function sentenceExplanation(row, level, type) {
    return `<div class="st-language-feedback"><div class="st-language-section"><b>${type === 'tr' ? 'เฉลยการแปลประโยค' : 'ประโยคที่เรียงถูกต้อง'} · ระดับ${LEVELS[level].label}</b><p class="st-language-example-en">${esc(row.en)} ${audioButton(row.en, 'st-audio-inline')}</p>${row.th ? `<p class="st-language-example-th">${esc(row.th)}</p>` : ''}<small>ระดับจำแนกโดยพิจารณาความยาวประโยค คำเชื่อม อนุประโยค เครื่องหมายวรรคตอน และรูปแบบกริยา</small></div></div>`;
  }

  window.studioStartSentenceGame = function (type) {
    if(!window.TGAT1LazySenses.loaded){window.TGAT1LazySenses.ensure().then(()=>window.studioStartSentenceGame(type)).catch(e=>studioToast('โหลดตัวอย่างประโยคไม่สำเร็จ'));return;}
    type = type === 'build' ? 'build' : 'tr';
    const level = LEVEL_KEYS.includes(S.cur) ? S.cur : 'S';
    const source = type === 'tr' ? sentenceBanks().translate : sentenceBanks().order;
    const pool = byLevel(source, level);
    if (pool.length < 4) {
      if (typeof studioToast === 'function') studioToast(`ระดับ${LEVELS[level].label}มีโจทย์ไม่พอ ระบบจะไม่ปะปนข้อสอบระดับอื่น`);
      return;
    }
    const selected = pickFreshSentence(pool, type === 'tr' ? 10 : 8);
    const questions = selected.map(row => {
      if (type === 'build') {
        const q = mkBuild([row.en, row.th || 'เรียงคำให้เป็นประโยคที่ถูกต้อง']);
        if (!q) return null;
        q.k = `เรียงประโยค · ${LEVELS[level].label}`;
        q.p = row.th ? esc(row.th) : 'เรียงคำภาษาอังกฤษให้เป็นประโยคที่ถูกต้อง';
        q.s = 'แตะคำเพื่อเรียงประโยค · ฟังเสียงรายคำได้ และตรวจประโยคก่อนดูเฉลย';
        q.level = level;
        q.id = row.id;
        q.sentenceText = row.en;
        q.xs = sentenceExplanation(row, level, 'build');
        return q;
      }
      const correct = row.th;
      const distractors = [];
      const seen = new Set([norm(correct)]);
      for (const other of pool.slice().__fy()) {
        if (other.id === row.id) continue;
        const key = norm(other.th);
        if (other.th && !seen.has(key)) { seen.add(key); distractors.push(other.th); }
        if (distractors.length >= 3) break;
      }
      if (distractors.length < 3) return null;
      const options = [correct, ...distractors].__fy();
      return {
        k: `แปลประโยค · ${LEVELS[level].label}`,
        p: `${esc(row.en)} ${audioButton(row.en)}`,
        cls: ' s', s: 'เลือกคำแปลภาษาไทยที่ตรงกับความหมายของประโยค',
        o: options, a: options.indexOf(correct), i: -1,
        w: wordsOf(row.en)[0] || 'sentence', sent: row.en, id: row.id,
        level, xs: sentenceExplanation(row, level, 'tr')
      };
    }).filter(Boolean);
    if (questions.length < 4) {
      if (typeof studioToast === 'function') studioToast('สร้างชุดโจทย์ไม่สำเร็จ ข้อมูลระดับนี้ยังไม่เพียงพอ');
      return;
    }
    window.STUDIO_GAME_RETURN = true;
    STUDIO_SESSION_FINISHED = false;
    Q = { mode: 'game', qs: questions, i: 0, ok: 0, xp: 0, combo: 0, max: 0, ans: null, res: { A: [0, 0], B: [0, 0], C: [0, 0] }, miss: [], d: 0, run: 0, again: `studioStartSentenceGame('${type}')` };
    quiz();
  };

  // Replace the old sentence-game pool selection with a four-tier, inspectable sentence bank.
  const previousPlay = play;
  play = function (game) {
    if (game === 'tr' || game === 'build') return window.studioStartSentenceGame(game);
    return previousPlay.apply(this, arguments);
  };

  // Keep the existing Game Center level selector; add a dedicated, visible sentence-practice area.
  if(typeof window.TGAT1_addGameHook==='function')window.TGAT1_addGameHook(function () {
    const app = document.getElementById('app');
    if (!app || app.querySelector('.st-sentence-practice-panel')) return;
    const level = LEVEL_KEYS.includes(S.cur) ? S.cur : 'S';
    const trCounts = window.TGAT1_SENTENCE_CONTENT_AUDIT.translateByLevel;
    const buildCounts = window.TGAT1_SENTENCE_CONTENT_AUDIT.orderByLevel;
    const panel = document.createElement('section');
    panel.className = 'st-card st-sentence-practice-panel';
    panel.innerHTML = `<div class="st-eyebrow">SENTENCE PRACTICE LAB</div><h2>ฝึกแปลประโยคและเรียงประโยค</h2><p>เลือกความยากแยกจากเกมคำศัพท์ · แต่ละระดับใช้คลังประโยคคนละช่วงตามความซับซ้อน</p><div class="st-vocab-levels">${LEVEL_KEYS.map(key => `<button type="button" class="st-tab ${level === key ? 'active' : ''}" ${__act('studioGameLevel',String(key))}>${LEVELS[key].label}</button>`).join('')}</div><div class="st-sentence-counts"><span>แปลประโยค ${trCounts[level]} ข้อในคลัง</span><span>เรียงประโยค ${buildCounts[level]} ข้อในคลัง</span></div><div class="st-vocab-translate-actions"><button type="button" class="st-btn" data-act="call" data-fn="studioStartSentenceGame" data-args="[&quot;tr&quot;]">💬 เริ่มแปลประโยค</button><button type="button" class="st-btn secondary" data-act="call" data-fn="studioStartSentenceGame" data-args="[&quot;build&quot;]">🧩 เริ่มเรียงประโยค</button></div><small>ระบบจัดระดับโดยพิจารณาความยาว คำเชื่อม อนุประโยค วรรคตอน และโครงสร้างกริยา เป็นการจัดระดับอัตโนมัติ ไม่ใช่การรับรองระดับ CEFR รายประโยค</small>`;
    app.appendChild(panel);
    enhanceAudio(app);
  });

  // Add usage guidance and audio to the original vocabulary details without replacing Flashcards.
  const previousWordDetail = studioWordDetail;
  studioWordDetail = function (index) {
    const result = previousWordDetail.apply(this, arguments);
    const item = STUDIO_DATA.words[index];
    const modalBox = document.querySelector('#studioModal .st-modal-box');
    if (item) {
      addUsageToModal(item);
      if (modalBox && window.TGAT1GrammarMastery && typeof window.TGAT1GrammarMastery.renderWordLinksHtml === 'function' && !modalBox.querySelector('.gm-wlinks')) {
        const linksHtml = window.TGAT1GrammarMastery.renderWordLinksHtml(item.w);
        if (linksHtml) {
          const holder = document.createElement('div');
          holder.innerHTML = linksHtml;
          const divider = modalBox.querySelector('.st-divider');
          if (divider) modalBox.insertBefore(holder.firstElementChild, divider);
          else modalBox.appendChild(holder.firstElementChild);
        }
      }
      if (modalBox && window.TGAT1Generate && typeof window.TGAT1Generate.mountReader === 'function') {
        const shownModal = Array.isArray(item.senses) ? item.senses.map(s => s && s.example).filter(Boolean) : [];
        const divider = modalBox.querySelector('.st-divider');
        window.TGAT1Generate.mountReader(modalBox, item.w, { compact: true, shown: shownModal, insertBefore: divider });
      }
    }
    enhanceAudio(document.getElementById('studioModal') || document);
    return result;
  };
  const previousPhraseDetail = studioPhraseDetail;
  studioPhraseDetail = function () {
    const index = Number(arguments[0]);
    const result = previousPhraseDetail.apply(this, arguments);
    const phrase = STUDIO_DATA.phrases[index];
    const box = document.querySelector('#studioModal .st-modal-box');
    if (phrase && box && !box.querySelector('.st-language-enrichment')) {
      const section = document.createElement('section');
      section.className = 'st-language-enrichment';
      section.innerHTML = `<div class="st-language-section"><b>วิธีใช้วลีนี้</b><p>ควรจำวลีนี้เป็นกลุ่มคำเดียวกัน ไม่แปลแยกทีละคำ และสังเกตบริบทกับคำที่มักใช้ร่วมกัน</p>${phrase.type ? `<p>ประเภท: ${esc(phrase.type)}</p>` : ''}</div>`;
      const divider = box.querySelector('.st-divider');
      if (divider) box.insertBefore(section, divider);
      else box.appendChild(section);
    }
    if (phrase && box && window.TGAT1Generate && typeof window.TGAT1Generate.mountReader === 'function') {
      const divider = box.querySelector('.st-divider');
      const shownPh = phrase.example || phrase.ex ? [phrase.example || phrase.ex] : [];
      window.TGAT1Generate.mountReader(box, phrase.w, { compact: true, shown: shownPh, insertBefore: divider });
    }
    enhanceAudio(document.getElementById('studioModal') || document);
    return result;
  };

  // The original Flashcards and SRS renderers remain in place; only add the missing learning support.
  if (typeof studioRenderFlash === 'function') {
    const oldRenderFlash = studioRenderFlash;
    studioRenderFlash = function () {
      const result = oldRenderFlash.apply(this, arguments);
      const app = document.getElementById('app');
      if (STUDIO_FLASH && app) {
        const key = STUDIO_FLASH.pool && STUDIO_FLASH.pool[STUDIO_FLASH.index];
        const item = (window.TGAT1_wordByKey ? window.TGAT1_wordByKey(key) : STUDIO_DATA.words.find(row => row.w === key));
        if (item && STUDIO_FLASH_REVEALED) {
          const card = app.querySelector('.st-card');
          if (card && !card.querySelector('.st-language-enrichment')) {
            const holder = document.createElement('div');
            holder.innerHTML = usageHTML(item);
            card.appendChild(holder.firstElementChild);
          }
        }
      }
      enhanceAudio(app);
      return result;
    };
  }

  if (typeof window.V15_render === 'function') {
    const oldV15Render = window.V15_render;
    window.V15_render = function () {
      const result = oldV15Render.apply(this, arguments);
      const app = document.getElementById('app');
      if (typeof STUDIO_FLASH !== 'undefined' && STUDIO_FLASH && app && STUDIO_FLASH_REVEALED) {
        const key = STUDIO_FLASH.pool && STUDIO_FLASH.pool[STUDIO_FLASH.index];
        const item = (window.TGAT1_wordByKey ? window.TGAT1_wordByKey(key) : STUDIO_DATA.words.find(row => row.w === key));
        const detail = app.querySelector('.v15-flash-detail');
        if (item && detail) {
          if (!detail.querySelector('.st-language-enrichment')) {
            const holder = document.createElement('div');
            holder.innerHTML = usageHTML(item);
            detail.appendChild(holder.firstElementChild);
          }
          if (window.TGAT1Generate && typeof window.TGAT1Generate.mountReader === 'function') {
            const shownFlash = Array.isArray(item.senses) ? item.senses.slice(0, 3).map(s => s && s.example).filter(Boolean) : [];
            window.TGAT1Generate.mountReader(detail, item.w, { compact: true, hideWrite: true, shown: shownFlash });
          }
        }
      }
      enhanceAudio(app);
      return result;
    };
  }

  // Give each English token in sentence-order exercises its own pronunciation control.
  const oldXbody = xbody;
  xbody = function (question) {
    if (question && question.t === 'build' && Q && Q.ans === null) {
      const audioToken = token => audioButton(token, 'st-audio-token');
      const selected = question.use.map(index => `<span class="st-sentence-token"><button class="tk" type="button" ${__act('bdu',index)}>${esc(question.tk[index])}</button>${audioToken(question.tk[index])}</span>`).join('');
      const remaining = question.tk.map((token, index) => `<span class="st-sentence-token"><button class="tk${question.use.includes(index) ? ' used' : ''}" type="button" ${__act('bd',index)}>${esc(token)}</button>${audioToken(token)}</span>`).join('');
      return `<div class="ans">${selected || '<span class="mute">แตะคำด้านล่างเพื่อเรียง</span>'}</div><div class="tks st-sentence-token-list">${remaining}</div><button class="btn" data-act="call" data-fn="bdc">ตรวจคำตอบ</button><button class="btn alt" data-act="call" data-fn="bdh">💡 ใบ้คำแรก</button>`;
    }
    return oldXbody.apply(this, arguments);
  };

  // Audio for every visible vocabulary headword, example sentence and English passage paragraph.
  function observeAudio() {
    const app = document.getElementById('app');
    if (app && !app.dataset.studioAudioObserver) {
      app.dataset.studioAudioObserver = '1';
      if (window.TGAT1RenderBus && window.TGAT1RenderBus.on) {
        window.TGAT1RenderBus.on(() => enhanceAudio(document.getElementById('app')));
      }
    }
    const body = document.body;
    if (body && !body.dataset.studioAudioObserver) {
      body.dataset.studioAudioObserver = '1';
      if (window.TGAT1RenderBus && window.TGAT1RenderBus.onBody) {
        window.TGAT1RenderBus.onBody(() => {
          const modal = document.getElementById('studioModal');
          if (modal) enhanceAudio(modal);
        });
      }
    }
  }
  observeAudio();
  enhanceAudio(document);

  // Expose a compact audit surface for release tests and support troubleshooting.
  window.TGAT1_LANGUAGE_PRACTICE = {
    version: '37.8.0',
    get sentenceBank() { return sentenceBanks().all.length; },
    get translatedSentences() { return sentenceBanks().translate.length; },
    get orderableSentences() { return sentenceBanks().order.length; },
    playAudio,
    getWordExamples: word => {
      const item = (STUDIO_DATA.words || []).find(row => norm(row.w) === norm(word));
      return item ? currentExamples(item) : [];
    }
  };
})();


/* ===== 26 · 23-functional-quality-fixes.js ===== */
/* TGAT1 English Studio v37.8.0 — functional quality, anti-repeat and unified learning history.
   Preserves existing Flashcards/SRS and adds only missing persistence/quality guards. */
(function(){
  'use strict';
  const RECENT_KEY='tgat1_studio_recent_practice_v1';
  const ERROR_KEY='tgat1_studio_error_notebook_v2';
  const MAX_RECENT=80;
  const MAX_ERRORS=500;
  const safeLoad=(key, fallback)=>{try{const v=JSON.parse(localStorage.getItem(key)||'null');return v==null?fallback:v}catch(_){return fallback}};
  const safeSave=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(_){return false}};
  const norm=v=>String(v||'').trim().toLowerCase().replace(/\s+/g,' ');
  const recent=safeLoad(RECENT_KEY,[]);
  const errors=safeLoad(ERROR_KEY,[]);
  const recentIds=Array.isArray(recent)?recent:[];
  const errorRows=Array.isArray(errors)?errors:[];
  window.STUDIO_FUNCTIONAL_QA={version:'37.8.0'};

  function remember(id){
    if(!id)return;
    const next=recentIds.filter(x=>x!==id); next.push(id);
    recentIds.splice(0,recentIds.length,...next.slice(-MAX_RECENT));
    safeSave(RECENT_KEY,recentIds);
  }
  function isRecent(id){return !!id&&recentIds.includes(id)}
  window.STUDIO_IS_RECENT_QUESTION=isRecent;
  window.STUDIO_REMEMBER_QUESTION=remember;
  function rememberQuestion(q){if(q&&q.id)remember(String(q.id));}
  function addError(row){
    if(!row||!row.id)return;
    // v47: bounded rows (localStorage is ~5 MB on iPhone): long passages are cut, the full item stays in the bank
    row={...row};['context','prompt','explanation'].forEach(k=>{if(typeof row[k]==='string'&&row[k].length>(k==='context'?400:500))row[k]=row[k].slice(0,k==='context'?400:500)+'…'});
    const key=String(row.id);
    const idx=errorRows.findIndex(x=>String(x.id)===key&&x.module===row.module);
    if(idx>=0){
      errorRows[idx]={...errorRows[idx],...row,wrongCount:(Number(errorRows[idx].wrongCount)||0)+1,lastAt:Date.now()};
      const updated=errorRows.splice(idx,1)[0]; errorRows.push(updated);
    }else errorRows.push({...row,wrongCount:1,lastAt:Date.now()});
    if(errorRows.length>MAX_ERRORS)errorRows.splice(0,errorRows.length-MAX_ERRORS);
    safeSave(ERROR_KEY,errorRows);
  }
  window.STUDIO_ERROR_NOTEBOOK={
    list:()=>errorRows.slice().reverse(),
    clear:()=>{errorRows.splice(0,errorRows.length);safeSave(ERROR_KEY,errorRows)},
    count:()=>errorRows.length
  };

  // Prevent immediate repeats in the existing English Daily question modes.
  function freshPool(pool, limit){
    const arr=Array.isArray(pool)?pool.slice():[];
    const fresh=arr.filter(q=>!isRecent(q&&q.id));
    const chosen=(fresh.length>=limit?fresh:arr).__fy().slice(0,limit);
    chosen.forEach(rememberQuestion);
    return chosen;
  }
  if(typeof window.VLT_mixPool==='function'){
    window.VLT_mixPool=function(n){return freshPool(typeof VLT_BANK!=='undefined'?VLT_BANK:[],n)};
  }
  if(typeof window.VLT_dailyPool==='function'){
    const oldDaily=window.VLT_dailyPool;
    window.VLT_dailyPool=function(){
      const pool=oldDaily.apply(this,arguments)||[];
      const fresh=pool.filter(q=>!isRecent(q&&q.id));
      const chosen=(fresh.length>=pool.length?fresh:pool).slice().__fy();
      chosen.forEach(rememberQuestion); return chosen;
    };
  }
  if(typeof window.VLT_startCategory==='function'){
    const oldCategory=window.VLT_startCategory;
    window.VLT_startCategory=function(cat){
      const all=(typeof VLT_BANK!=='undefined'?VLT_BANK:[]).filter(q=>q.category===cat);
      const fresh=all.filter(q=>!isRecent(q.id));
      const qs=(fresh.length>=10?fresh:all).__fy().slice(0,10);
      qs.forEach(rememberQuestion);
      VLT_begin({mode:'practice',label:((typeof VLT_CATS!=='undefined'&&VLT_CATS.find(x=>x[0]===cat))||[cat,cat])[1],qs:qs.map(q=>({...q,userAnswer:null})),index:0,answers:{},score:0,combo:0,reviewOn:false});
    };
  }
  if(typeof window.VLT_startReview==='function'){
    const oldReview=window.VLT_startReview;
    window.VLT_startReview=function(){
      const ids=Object.keys((typeof VLT_STATE!=='undefined'&&VLT_STATE.missed)||{}).filter(id=>VLT_STATE.missed[id]>0);
      if(!ids.length){VLT_toast('ยังไม่มีข้อที่ตอบผิด ลองทำชุดฝึกก่อนนะ');return;}
      const all=ids.map(VLT_get).filter(Boolean);
      const fresh=all.filter(q=>!isRecent(q.id));
      const qs=(fresh.length?fresh:all).__fy().slice(0,20);
      qs.forEach(rememberQuestion);
      VLT_begin({mode:'practice',label:'แก้มือข้อที่เคยผิด',qs:qs.map(q=>({...q,userAnswer:null})),index:0,answers:{},score:0,combo:0,reviewOn:true});
    };
  }

  // Record translation/sentence games that do not have a legacy vocabulary index.
  const oldAns=typeof ans==='function'?ans:window.ans;
  if(typeof oldAns==='function'){
    window.ans=function(j){
      const q=typeof Q!=='undefined'&&Q&&Q.qs&&Q.qs[Q.i];
      const before=q&&q.ans;
      oldAns.apply(this,arguments);
      try{
        if(!q||q._functionalRecorded||Q.ans===null)return;
        const correct=j===q.a;
        const isSentence=!!q.sentenceText||/^แปลประโยค|^เรียงประโยค/.test(String(q.k||''));
        const isTranslation=/^แปลคำศัพท์/.test(String(q.k||''));
        if(!isSentence&&!isTranslation)return;
        // Legacy-index vocabulary questions are already mirrored by the existing progress bridge.
        const hasLegacyIndex=Number.isInteger(q.i)&&q.i>=0&&typeof V!=='undefined'&&Array.isArray(V[q.i]);
        if(isTranslation&&!hasLegacyIndex || isSentence){
          const id=String(q.id||q.sentenceId||q.w||('practice-'+Q.i));
          addError({id,module:isSentence?'sentence':'vocabulary-translation',prompt:String(q.p||''),answer:correct?String(q.o&&q.o[q.a]||''):String(q.o&&q.o[q.a]||''),selected:String(q.o&&q.o[j]||''),correct,level:String(q.level||''),text:String(q.sentenceText||q.w||''),at:Date.now()});
          q._functionalRecorded=true;
        }
      }catch(_){(window.TGAT1_ERR||Object)(_,'app')}
    };
  }

  // Unified Error Notebook UI is rendered by 24-final-functional-content-fixes.js.
  function escapeHTML(v){return String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

  // Add audio controls to English text blocks that the previous selector missed.
  function addBlockAudio(root){
    if (window.__TGAT_UNIFIED_AUDIO_V40) return;
    if(!root||!root.querySelectorAll)return;
    const selectors=[
      '.vault-question','.vault-context','.vault-option','.vault-passage',
      '.st-reading-passage','.st-reading-context','.st-question-text','.st-conversation',
      '.st-passage','.st-dialogue','.st-lesson-example','.st-example-en'
    ];
    root.querySelectorAll(selectors.join(',')).forEach(el=>{
      if(el.dataset.studioBlockAudio==='1')return;
      const text=String(el.textContent||'').trim();
      const words=text.match(/[A-Za-z]+(?:[\'’][A-Za-z]+)?/g)||[];
      if(words.length<2||/[\u0E00-\u0E7F]/.test(text))return;
      // Do not add a second speaker to an element already containing one.
      if(el.querySelector('.st-audio-play,.say')){el.dataset.studioBlockAudio='1';return;}
      const target=el.closest('button')||el;
      if(target.querySelector && target.querySelector('.st-audio-play,.say')){target.dataset.studioBlockAudio='1';return;}
      const b=document.createElement('button');b.type='button';b.className='st-audio-play st-audio-block';b.textContent='🔊';b.title='ฟังเสียงภาษาอังกฤษ';b.setAttribute('aria-label','เล่นเสียง: '+text.slice(0,80));
      b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();tgat1SpeechSpeak(text,{rate:.9})});
      target.insertAdjacentElement('afterend',b);target.dataset.studioBlockAudio='1';
    });
  }
  function audioSweep(){
    addBlockAudio(document.getElementById('app'));addBlockAudio(document.getElementById('studioModal'));addBlockAudio(document.body);
  }
  audioSweep();
  const target=document.body;
  if(target&&!target.dataset.studioFunctionalObserver){
    target.dataset.studioFunctionalObserver='1';
    const runBlk=()=>{addBlockAudio(document.getElementById('app'));addBlockAudio(document.getElementById('studioModal'));};
    if(window.TGAT1RenderBus&&window.TGAT1RenderBus.onBody)window.TGAT1RenderBus.onBody(runBlk);
  }

  // Make the practice audit inspectable in the console/tests.
  window.TGAT1_FUNCTIONAL_AUDIT={
    recentPracticeCount:()=>recentIds.length,
    errorCount:()=>errorRows.length,
    duplicateRecentPolicy:'avoid immediate repeat where an unseen pool is available; falls back only when the pool is exhausted',
    audioSelectorCount:11,
    version:'37.8.0'
  };
})();


/* ===== 27 · 24-final-functional-content-fixes.js ===== */
/* TGAT1 English Studio v37.8.0 — final functional/content fixes only.
 * No new learning modules. Fixes existing modules named in the audit:
 * audio coverage, unified error history, grammar/reading page chrome,
 * picture game imagery, and practice-level duplicate-template avoidance.
 */
(function(){
  'use strict';
  const esc0=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const isEnglish=s=>{const t=String(s||'').trim();return /[A-Za-z]/.test(t)&&((t.match(/[A-Za-z]/g)||[]).length>=Math.max(3,(t.match(/\S/g)||[]).length*.25));};
  const sayText=t=>{tgat1SpeechSpeak(String(t),{rate:.9})};

  // 1) Audio: add sibling speaker controls to existing answer buttons, never nest buttons.
  function addSiblingAudio(root){
    if(window.__TGAT_UNIFIED_AUDIO_V40) return;
    if(!root) return;
    const selectors=[
      '#app .vault-qcard .vault-option','#app .vault-qcard .option','#app .vault-qcard .choice','#app .vault-qcard .answer',
      '#app .st-action-card','#app .st-card button:not(.st-audio-play):not(.st-btn):not(.st-tab):not(.tk):not(.lt)',
      '#app .vault-prompt','#app .vault-qcard .vault-context','#app .st-card h2','#app .st-card h3',
      '#app .grammar-choice','#app .grammar-option'
    ];
    root.querySelectorAll(selectors.join(',')).forEach(el=>{
      if(el.dataset.studioSiblingAudio==='1') return;
      const text=(el.innerText||el.textContent||'').trim();
      if(!isEnglish(text) || text.length<2 || text.length>500) return;
      // Avoid adding audio to navigation/action controls.
      if(/^(เริ่ม|ถัดไป|ต่อไป|ดูผล|ออก|กลับ|ปิด|ตรวจ|เฉลย|ทบทวน|เลือก|ระดับ|ไปข้อ|ภาพรวม)/.test(text)) return;
      const target=el.closest('button')||el;
      if(target.dataset.studioSiblingAudio==='1') return;
      // v23 may already have placed a block-level speaker immediately after this target.
      // Keep exactly one audio control per English block; never create a sibling duplicate.
      const next=target.nextElementSibling;
      if(next && next.classList && next.classList.contains('st-audio-play')){
        target.dataset.studioSiblingAudio='1';
        return;
      }
      const b=document.createElement('button');
      b.type='button'; b.className='st-audio-play st-audio-sibling'; b.textContent='🔊'; b.title='ฟังเสียงภาษาอังกฤษ';
      b.setAttribute('aria-label','ฟังเสียง: '+text.slice(0,100));
      b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();sayText(text)});
      target.insertAdjacentElement('afterend',b);
      target.dataset.studioSiblingAudio='1';
    });
  }

  // 2) Unified error notebook for Grammar, Reading and Exam in addition to existing language practice.
  const ERR_KEY='tgat1_studio_error_notebook_v2';
  try{
    const legacy=JSON.parse(localStorage.getItem('tgat1_studio_error_notebook_v1')||'[]');
    const current=JSON.parse(localStorage.getItem(ERR_KEY)||'[]');
    if(Array.isArray(legacy)&&legacy.length){
      const merged=new Map();
      for(const row of (Array.isArray(current)?current:[])) if(row&&row.id) merged.set(String(row.id)+'|'+String(row.module||''),row);
      for(const row of legacy) if(row&&row.id){const key=String(row.id)+'|'+String(row.module||'');if(!merged.has(key))merged.set(key,row);}
      localStorage.setItem(ERR_KEY,JSON.stringify([...merged.values()].slice(-5000)));
    }
  }catch(_){(window.TGAT1_ERR||Object)(_,'app')}
  function loadErrors(){try{const rows=JSON.parse(localStorage.getItem(ERR_KEY)||'[]');return Array.isArray(rows)?rows:[]}catch(_){return[]}}
  function saveErrors(a){try{a.sort((x,y)=>(Number(x.at)||0)-(Number(y.at)||0));localStorage.setItem(ERR_KEY,JSON.stringify(a.slice(-600)))}catch(_){(window.TGAT1_ERR||Object)(_,'app')}
  }
  function addError(row){
    if(!row||!row.id)return;
    // v47: bounded rows (localStorage is ~5 MB on iPhone): long passages are cut, the full item stays in the bank
    row={...row};['context','prompt','explanation'].forEach(k=>{if(typeof row[k]==='string'&&row[k].length>(k==='context'?400:500))row[k]=row[k].slice(0,k==='context'?400:500)+'…'});
    const a=loadErrors(); const id=String(row.id); const module=String(row.module||''); const old=a.find(x=>String(x.id)===id&&String(x.module||'')===module);
    if(old){old.at=Date.now();old.attempts=(old.attempts||0)+1;old.wrongCount=(old.wrongCount||0)+(row.correct?0:1);old.correctCount=(old.correctCount||0)+(row.correct?1:0);old.lastResult=row.correct?'correct':'wrong';old.selected=row.selected;}
    else a.push({...row,attempts:1,wrongCount:row.correct?0:1,correctCount:row.correct?1:0,lastResult:row.correct?'correct':'wrong'});
    saveErrors(a);
  }
  window.STUDIO_RECORD_ERROR=function(row){addError(row)};

  if(typeof window.STG_answer==='function'&&!window.STG_answer.__v352){
    const old=window.STG_answer;
    const wrapped=function(j){
      try{const q=typeof window.STG_getCurrentQuestion==='function'?window.STG_getCurrentQuestion():null;if(q)addError({id:'grammar-'+q.topic+'-'+q.index,module:'grammar',topic:q.topicTitle,prompt:q.prompt,selected:q.options?.[j],answer:q.options?.[q.answer],correct:j===q.answer,explanation:q.explanation,at:Date.now()});}catch(_){(window.TGAT1_ERR||Object)(_,'app')}
      return old.apply(this,arguments);
    }; wrapped.__v352=true; window.STG_answer=wrapped;
  }
  if(typeof window.STR_answer==='function'&&!window.STR_answer.__v352){
    const old=window.STR_answer;
    const wrapped=function(j){
      try{const q=typeof window.STR_getCurrentQuestion==='function'?window.STR_getCurrentQuestion():null;if(q)addError({id:'reading-'+String(q.id||q.passage+'-'+q.index),module:'reading',topic:q.topic,prompt:q.prompt,selected:q.options?.[j],answer:q.options?.[q.answer],correct:j===q.answer,context:q.context,explanation:q.explanation,at:Date.now()});}catch(_){(window.TGAT1_ERR||Object)(_,'app')}
      return old.apply(this,arguments);
    }; wrapped.__v352=true; window.STR_answer=wrapped;
  }
  if(typeof window.VLT_answer==='function'&&!window.VLT_answer.__v352Error){
    const old=window.VLT_answer;
    const wrapped=function(j){
      try{const run=typeof VLT_RUN!=='undefined'?VLT_RUN:null;const q=run&&run.qs?.[run.index];if(q)addError({id:'exam-'+String(q.id),module:'exam',topic:q.topic,prompt:q.prompt,selected:q.options?.[j],answer:q.options?.[q.answer],correct:j===q.answer,context:q.context,explanation:q.explanation||q.hint,at:Date.now()});}catch(_){(window.TGAT1_ERR||Object)(_,'app')}
      return old.apply(this,arguments);
    }; wrapped.__v352Error=true; window.VLT_answer=wrapped;
  }

  // 3) Reading/Grammar chrome: enforce correct title whenever those existing pages render.
  const chromeTitles={reading:['READING TRAINER','Reading Trainer'],grammar:['GRAMMAR CLINIC','Grammar Clinic']};
  function fixChrome(){
    const p=typeof STUDIO_PAGE!=='undefined'?STUDIO_PAGE:null;
    if(chromeTitles[p]){const [c,t]=chromeTitles[p];const a=document.getElementById('studioCrumb'),b=document.getElementById('studioTitle');if(a&&a.textContent!==c)a.textContent=c;if(b&&b.textContent!==t)b.textContent=t;}
  }

  // 4) Existing TGAT practice pools: suppress repeated question templates when alternatives exist.
  function uniqTemplatePool(arr){
    const out=[],seen=new Set();
    for(const q of (Array.isArray(arr)?arr:[])){const sig=templateSig(q);if(sig&&!seen.has(sig)){seen.add(sig);out.push(q)}else if(!sig)out.push(q)}
    return out;
  }
  if(typeof VLT_mixPool==='function'&&!VLT_mixPool.__v352Unique){
    const old=VLT_mixPool; const fn=function(n){const raw=old.apply(this,arguments)||[];const unique=uniqTemplatePool(raw);return unique.slice(0,n);};fn.__v352Unique=true;window.VLT_mixPool=fn;
  }
  if(typeof VLT_dailyPool==='function'&&!VLT_dailyPool.__v352Unique){
    const old=VLT_dailyPool; const fn=function(){const raw=old.apply(this,arguments);return uniqTemplatePool(raw).slice(0,10)};fn.__v352Unique=true;window.VLT_dailyPool=fn;
  }
  if(typeof VLT_startCategory==='function'&&!VLT_startCategory.__v352Unique){
    const old=VLT_startCategory; const fn=function(cat){const all=(typeof VLT_BANK!=='undefined'?VLT_BANK:[]).filter(q=>q.category===cat);const fresh=typeof window.STUDIO_IS_RECENT_QUESTION==='function'?all.filter(q=>!window.STUDIO_IS_RECENT_QUESTION(q.id)):all;const base=fresh.length>=10?fresh:all;const pool=uniqTemplatePool(base);const qs=VLT_shuffle(pool).slice(0,10);qs.forEach(q=>{if(typeof window.STUDIO_REMEMBER_QUESTION==='function')window.STUDIO_REMEMBER_QUESTION(q)});if(typeof VLT_begin==='function')return VLT_begin({mode:'practice',label:VLT_CATS.find(x=>x[0]===cat)?.[1]||cat,qs:qs.map(q=>({...q,userAnswer:null})),index:0,answers:{},score:0,combo:0,reviewOn:false});return old.apply(this,arguments)};fn.__v352Unique=true;window.VLT_startCategory=fn;
  }
  // 5) Picture Game: use bundled offline illustrations first. Never show the answer word below the clue.
  const oldMkPic=window.mkPic;
  if(typeof oldMkPic==='function'&&!oldMkPic.__v404OfflinePic){
    const fn=function(i){
      const q=oldMkPic(i);
      const w=(typeof V!=='undefined'&&V?.[i]?.[0])||q?.w||'';
      const bank=window.STUDIO_PICTURE_BANK;
      if(bank&&bank.has(w))q.p=bank.render(w);
      return q;
    };
    fn.__v404OfflinePic=true;window.mkPic=fn;
  }
  const oldPlay=window.play;
  if(typeof oldPlay==='function'&&!oldPlay.__v404OfflinePic){
    const fn=function(g){
      const result=oldPlay.apply(this,arguments);
      if(g==='pic'){
        try{
          const bank=window.STUDIO_PICTURE_BANK;
          if(bank&&typeof Q!=='undefined'&&Q&&Array.isArray(Q.qs)){
            Q.qs.forEach(q=>{if(q&&bank.has(q.w))q.p=bank.render(q.w)});
            if(typeof quiz==='function')quiz();
          }
        }catch(_){(window.TGAT1_ERR||Object)(_,'app')}
      }
      return result;
    };
    fn.__v404OfflinePic=true;window.play=fn;
  }

  // 6) Improve the existing Error Notebook display to include all four modules now tracked.
  function renderErrorNotebook(){
    const app=document.getElementById('app'); if(!app||(typeof STUDIO_PAGE==='undefined'||STUDIO_PAGE!=='analytics'))return;
    const rows=loadErrors().filter(x=>x&&typeof x==='object'&&!Array.isArray(x)&&Number(x.wrongCount)>0).sort((a,b)=>(Number(b.at)||Number(b.lastAt)||0)-(Number(a.at)||Number(a.lastAt)||0)).slice(0,80);
    const label={grammar:'Grammar',reading:'Reading',exam:'Exam',sentence:'Sentence', 'vocabulary-translation':'Vocabulary','learning-hub':'Learning Hub'};
    const safeCount=value=>{const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(1000000,Math.floor(n))):0};
    const html=`<div class="st-eyebrow">ERROR NOTEBOOK</div><h2 class="u-h-sm">สมุดข้อผิดรวมทุกโมดูล</h2><p class="st-subtitle">Vocabulary · Sentence · Grammar · Reading · Exam</p>${rows.length?rows.map((r,i)=>{const moduleName=label[r.module]||String(r.module||'ไม่ระบุโมดูล');return `<div class="st-row"><div><b>${i+1}. ${esc0(r.prompt||r.text||r.id)}</b><small>${esc0(moduleName)} · ผิด ${safeCount(r.wrongCount)} ครั้ง · ทำแล้ว ${safeCount(r.attempts)} ครั้ง</small></div><span class="st-tag ${(r.lastResult==='correct')?'':'gold'}">${r.lastResult==='correct'?'ล่าสุดถูก':'ควรทบทวน'}</span></div>`}).join(''):`<div class="st-empty">ยังไม่มีข้อผิดที่บันทึกไว้</div>`}`;
    const hash=JSON.stringify(rows.map(r=>[r.id,r.module,r.wrongCount,r.attempts,r.lastResult,r.at,r.lastAt]));
    let section=app.querySelector('.st-error-notebook-v352');
    /* v48.38.3 — เดิมการ์ดนี้ขึ้นเฉพาะตอน "ไม่มีข้อผิด" ซึ่งซ้ำกับสมุดข้อผิดหลักที่บอกเรื่องเดียวกัน
       ตอนนี้ให้แสดงเฉพาะเมื่อมีข้อผิดจริงจากโมดูลอื่น (Vocabulary/Grammar/Reading) ที่สมุดหลักไม่ครอบคลุม */
    if(!rows.length){if(section)section.remove();return;}
    if(!section){section=document.createElement('section');section.className='st-card st-error-notebook-v352';app.appendChild(section);}
    if(section.dataset.renderHash!==hash){section.innerHTML=html;section.dataset.renderHash=hash;}
  }

  let sweepQueued=false;
  function sweep(){if(sweepQueued)return;sweepQueued=true;requestAnimationFrame(()=>{sweepQueued=false;addSiblingAudio(document.getElementById('app'));addSiblingAudio(document.getElementById('studioModal'));fixChrome();renderErrorNotebook();});}
  sweep();
  if(window.TGAT1RenderBus&&window.TGAT1RenderBus.onBody)window.TGAT1RenderBus.onBody(sweep);
  window.addEventListener('studio:navigate',sweep);
  setTimeout(sweep,300);setTimeout(sweep,1000);
})();


/* ===== 28 · 25-learning-system-v36.js ===== */
/* TGAT1 English Studio v36.0.1 — learning quality + learning loop + reliability layer.
   Keeps the canonical question bank/scoring untouched. Improves practice selection, feedback,
   next-step coaching, content evidence, and runtime health without replacing existing engines. */
(function(){
  'use strict';
  const VERSION='36.1.0';
  const QUALITY_KEY='tgat1_studio_content_quality_v1';
  const COACH_KEY='tgat1_studio_learning_coach_v1';
  const RECENT_KEY='tgat1_studio_recent_practice_v1';
  const safeLoad=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?f:v}catch(_){return f}};
  const safeSave=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
  const text=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
  const esc=v=>typeof window.VLT_escape==='function'?window.VLT_escape(String(v??'')):text(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const canonicalBank=()=>Array.isArray(window.VLT_BANK)?window.VLT_BANK:[];
  const canonicalState=()=>window.VLT_STATE&&typeof window.VLT_STATE==='object'?window.VLT_STATE:{};
  const canonicalRun=()=>window.VLT_RUN&&typeof window.VLT_RUN==='object'?window.VLT_RUN:null;
  const normalizeRaw=s=>text(s).toLowerCase()
    .replace(/[“”‘’"']/g,'')
    .replace(/\b\d+(?:[/:.-]\d+)*\b/g,'#')
    .replace(/\b(?:q|item|question)[-_ ]?\d+\b/gi,'#')
    .replace(/\s+/g,' ');
  // v40.6.7: normalize() is pure, and the audit calls it on the same strings repeatedly -> memoize (bounded).
  const __normCache=new Map();
  const normalize=s=>{const k=typeof s==='string'?s:String(s==null?'':s);let v=__normCache.get(k);if(v===undefined){v=normalizeRaw(k);if(__normCache.size>30000)__normCache.clear();__normCache.set(k,v)}return v};
  function templateSig(q){
    if(!q)return '';
    const stem=normalize(q.prompt||q.p),ctx=normalize(q.context||'');
    return [q.category||'',stem,ctx].join('¦');
  }
  function exactSig(q){
    if(!q)return '';
    return [q.category||'',normalize(q.prompt||q.p),normalize(q.context||''),(q.options||q.o||[]).map(normalize).join('|'),String(q.answer??q.a??'')].join('¦');
  }
  let __auditMemo=null;
  function auditBank(bank){
    if(bank===undefined){const cb=canonicalBank();if(__auditMemo&&__auditMemo.bank===cb&&__auditMemo.len===cb.length)return __auditMemo.value;const v=auditBankCompute(cb);__auditMemo={bank:cb,len:cb.length,value:v};return v}
    return auditBankCompute(bank);
  }
  function auditBankCompute(bank){
    const exact=new Map(),templates=new Map();let missingExplanation=0,missingOptions=0,badAnswer=0;
    for(const q of bank){
      const e=exactSig(q),t=templateSig(q);
      if(e){if(!exact.has(e))exact.set(e,[]);exact.get(e).push(q.id)}
      if(t){if(!templates.has(t))templates.set(t,[]);templates.get(t).push(q.id)}
      if(!text(q.explanation||q.exp))missingExplanation++;
      const opts=q.options||q.o; if(!Array.isArray(opts)||opts.length!==4)missingOptions++;
      const a=Number(q.answer??q.a); if(!Number.isInteger(a)||a<0||a>=4)badAnswer++;
    }
    const exactGroups=[...exact.values()].filter(x=>x.length>1),templateGroups=[...templates.values()].filter(x=>x.length>1);
    return {
      version:VERSION,bankSize:bank.length,exactDuplicateGroups:exactGroups.length,
      exactDuplicateItems:exactGroups.reduce((n,x)=>n+x.length,0),templateLikeGroups:templateGroups.length,
      templateLikeItems:templateGroups.reduce((n,x)=>n+x.length,0),missingExplanation,missingOptions,badAnswer,
      explanationCoverage:bank.length?Math.round((bank.length-missingExplanation)/bank.length*100):0,
      qualityStatus:(!missingExplanation&&!missingOptions&&!badAnswer)?'PASS':'REVIEW',
      sampleTemplateGroups:templateGroups.slice(0,12)
    };
  }
  function qualityPool(bank,limit,opts={}){
    const n=Math.max(1,Number(limit)||10),recent=new Set(Array.isArray(opts.recent)?opts.recent:[]),seen=new Set(),out=[];
    const source=Array.isArray(bank)?bank.slice():[];
    const score=q=>{
      let s=0;
      if(text(q.explanation||q.exp))s+=30;
      if(Array.isArray(q.options)&&q.options.length===4)s+=20;
      if(!recent.has(q.id))s+=20;
      if(Number(q.difficulty)===2)s+=3;
      if(Number(q.difficulty)===3)s+=2;
      s+=Math.random()*8;
      return s;
    };
    source.sort((a,b)=>score(b)-score(a));
    for(const q of source){
      if(out.length>=n)break;
      const sig=templateSig(q); if(sig&&seen.has(sig))continue;
      if(sig)seen.add(sig); out.push({...q,userAnswer:null});
    }
    if(out.length<n){
      for(const q of source){if(out.length>=n)break;if(!out.some(x=>x.id===q.id))out.push({...q,userAnswer:null})}
    }
    return out;
  }
  function recordCoach(entry){
    const a=safeLoad(COACH_KEY,[]);a.push({...entry,at:entry.at||Date.now()});if(a.length>2000)a.splice(0,a.length-2000);safeSave(COACH_KEY,a);
  }
  function getRecent(){return safeLoad(RECENT_KEY,[]).slice(-80)}
  function weakCategory(){
    const s=canonicalState(),counts={};
    for(const h of (Array.isArray(s.history)?s.history:[]))for(const c of (Array.isArray(h.categories)?h.categories:[])){
      const r=counts[c.cat]||(counts[c.cat]={total:0,score:0});r.total+=Number(c.total)||0;r.score+=Number(c.score)||0;
    }
    const missed=s.missed||{};for(const [id,n] of Object.entries(missed)){const q=canonicalBank().find(x=>String(x.id)===String(id));if(q){const r=counts[q.category]||(counts[q.category]={total:0,score:0});r.wrong=(r.wrong||0)+(Number(n)||0)}}
    return Object.entries(counts).map(([id,x])=>({id,...x,acc:x.total?x.score/x.total*100:null,risk:(x.wrong||0)*3+(x.acc==null?0:100-x.acc)})).sort((a,b)=>b.risk-a.risk)[0]||null;
  }
  function nextStepHtml(q,ok){
    const cat=q&&q.category||'practice';
    const labels={qr:'Question–Response',short:'Short Conversation',long:'Long Conversation',tc:'Text Completion',rc:'Reading Comprehension'};
    if(ok)return `<div class="tg36-coach tg36-good"><div><b>จุดนี้ผ่านแล้ว</b><span>ลองทำข้อถัดไปโดยไม่รีบดูเฉลย เพื่อให้ความรู้ถูกเรียกใช้จากความจำ</span></div></div>`;
    const focus=labels[cat]||cat;
    return `<div class="tg36-coach tg36-focus"><div><b>แก้จุดนี้ต่ออีก 3 ข้อ</b><span>โฟกัส ${esc(focus)} และหลีกเลี่ยง template เดิม เพื่อให้เกิดการฝึกแบบ retrieval practice</span></div><button type="button" class="st-btn small" ${__act('TGAT1LearningCoach.startMicro',cat)}>ฝึกต่อ 3 ข้อ →</button></div>`;
  }
  function decorateVlt(){
    const app=document.getElementById('app'),r=canonicalRun();if(!app||!r||r.mode==='mock'||r.mode==='sprint')return;
    const q=r.qs&&r.qs[r.index],ans=q&&r.answers&&r.answers[q.id];if(!q||!Number.isInteger(ans))return;
    if([...app.querySelectorAll('.tg36-coach-wrap[data-q]')].some(el=>el.dataset.q===String(q.id)))return;
    const feedback=app.querySelector('.vault-feedback');if(!feedback)return;
    const ok=ans===q.answer;
    const node=document.createElement('div');node.className='tg36-coach-wrap';node.dataset.q=String(q.id);node.innerHTML=nextStepHtml(q,ok);
    feedback.insertAdjacentElement('afterend',node);
    recordCoach({module:'exam-practice',questionId:q.id,category:q.category,correct:ok});
  }
  function decorateGrammar(){
    if(typeof window.STG_getCurrentQuestion!=='function')return;
    const q=window.STG_getCurrentQuestion(),app=document.getElementById('app');if(!q||!app)return;
    const answered=app.querySelector('.st-alert');if(!answered||app.querySelector('.tg36-coach'))return;
    const ok=answered.textContent.includes('ถูกต้อง');const node=document.createElement('div');node.className='tg36-coach-wrap';node.innerHTML=nextStepHtml({category:'grammar',id:'grammar-'+q.topic+'-'+q.index},ok);answered.insertAdjacentElement('afterend',node);
    recordCoach({module:'grammar',questionId:q.topic+'-'+q.index,category:'grammar',correct:ok});
  }
  function decorateReading(){
    if(typeof window.STR_getCurrentQuestion!=='function')return;
    const q=window.STR_getCurrentQuestion(),app=document.getElementById('app');if(!q||!app)return;
    const alert=app.querySelector('.st-alert');if(!alert||app.querySelector('.tg36-coach'))return;
    const ok=alert.textContent.includes('ถูกต้อง');const node=document.createElement('div');node.className='tg36-coach-wrap';node.innerHTML=nextStepHtml({category:'rc',id:q.id},ok);alert.insertAdjacentElement('afterend',node);
    recordCoach({module:'reading',questionId:q.id,category:'rc',correct:ok});
  }
  function startMicro(category){
    const pool=canonicalBank().filter(q=>q.category===category);if(!pool.length){if(typeof VLT_toast==='function')VLT_toast('ยังไม่มีคลังฝึกสำหรับทักษะนี้');return false;}
    const qs=qualityPool(pool,3,{recent:getRecent()});
    if(qs.length<1)return false;
    qs.forEach(q=>{if(typeof window.STUDIO_REMEMBER_QUESTION==='function')window.STUDIO_REMEMBER_QUESTION(q)});
    if(typeof VLT_begin==='function')VLT_begin({mode:'practice',label:'Micro Practice · '+category,qs,index:0,answers:{},score:0,combo:0,reviewOn:true,coachMeta:{category,createdAt:Date.now()}});
    return true;
  }
  function decorateHome(){
    const app=document.getElementById('app');if(!app||typeof STUDIO_PAGE==='undefined'||STUDIO_PAGE!=='home'||!app.querySelector('.dash-hero')||app.querySelector('#tg36CoachPlan'))return;
    const weak=weakCategory(),due=canonicalState().missed?Object.keys(canonicalState().missed).length:0;
    const bankAudit=auditBank();
    const html=`<section class="tg36-plan st-card" id="tg36CoachPlan"><div class="tg36-plan-head"><div><div class="st-eyebrow">PERSONAL COACH</div><h2>วันนี้ควรเรียนอะไร</h2><p>แอปเลือกงานถัดไปจากข้อผิดและความเสี่ยงที่บันทึกจริง ไม่ทำนายคะแนนสอบ</p></div><span class="tg36-status">${bankAudit.qualityStatus==='PASS'?'CONTENT CHECK PASS':'CONTENT REVIEW'}</span></div><div class="tg36-plan-grid"><div><b>${weak?'โฟกัส: '+esc(weak.id):'เริ่มจาก Diagnostic'}</b><small>${weak?(weak.acc==null?'ยังมีข้อมูลไม่พอ':Math.round(weak.acc)+'% accuracy · risk '+Math.round(weak.risk)):'สร้างข้อมูลจากการทำข้อฝึก 10–20 ข้อแรก'}</small></div><div><b>${due} รายการในคลังข้อผิด</b><small>ใช้เป็นสัญญาณสำหรับการทบทวน ไม่ใช่คะแนนสอบ</small></div><button type="button" class="st-btn" ${weak?__act('TGAT1LearningCoach.startMicro',weak.id):__act('TGAT1Adaptive.start')}>${weak?'ฝึกจุดอ่อน 3 ข้อ':'เริ่มชุดวัดพื้นฐาน 20 ข้อ'} →</button></div></section>`;
    const anchor=app.querySelector('.st9-actions')||app.querySelector('.st9-section')||app.firstElementChild;if(anchor)anchor.insertAdjacentHTML('afterend',html);else app.insertAdjacentHTML('beforeend',html);
  }
  function decorateAnalytics(){
    const app=document.getElementById('app');if(!app||typeof STUDIO_PAGE==='undefined'||STUDIO_PAGE!=='analytics')return;
    const old=app.querySelector('#tg36ContentEvidence');if(old)return;
    const a=auditBank(),coach=safeLoad(COACH_KEY,[]),recentWrong=coach.filter(x=>x.correct===false).slice(-10).reverse();
    const html=`<section class="st-card tg36-evidence" id="tg36ContentEvidence"><div class="st-eyebrow">LEARNING QUALITY</div><h2>คุณภาพเนื้อหาและวงจรการเรียน</h2><div class="tg36-metrics"><div><b>${a.bankSize.toLocaleString()}</b><small>ข้อในคลัง</small></div><div><b>${a.explanationCoverage}%</b><small>มีคำอธิบาย</small></div><div><b>${a.templateLikeGroups}</b><small>กลุ่ม template-like</small></div><div><b>${recentWrong.length}</b><small>ข้อผิดล่าสุด</small></div></div><p class="st-subtitle">Exact duplicate: ${a.exactDuplicateGroups} กลุ่ม · ตัวเลือก/คำตอบผิดโครงสร้าง: ${a.missingOptions+a.badAnswer} รายการ · ระบบจะหลีกเลี่ยง template ซ้ำในโหมดฝึกเมื่อมีทางเลือก</p>${recentWrong.length?`<div class="tg36-recent-wrong"><b>ข้อผิดล่าสุด</b>${recentWrong.slice(0,5).map(x=>`<div><span>${esc(x.category||x.module)}</span><small>${esc(x.questionId||'')} · ${x.correct?'ผ่าน':'ควรทบทวน'}</small></div>`).join('')}</div>`:''}</section>`;
    app.insertAdjacentHTML('beforeend',html);
  }
  function decorate(){decorateVlt();decorateGrammar();decorateReading();decorateHome();decorateAnalytics();}
  // Highest-quality practice pool: one item per normalized template before fallback.
  if(typeof VLT_mixPool==='function')window.VLT_mixPool=function(n){const q=qualityPool(canonicalBank(),n,{recent:getRecent()});q.forEach(x=>window.STUDIO_REMEMBER_QUESTION?.(x));return q};
  if(typeof VLT_dailyPool==='function')window.VLT_dailyPool=function(){
    const out=[];for(const c of (typeof VLT_CATS!=='undefined'?VLT_CATS:[])){const pool=canonicalBank().filter(q=>q.category===c[0]);out.push(...qualityPool(pool,2,{recent:getRecent()}));}return qualityPool(out,10,{recent:getRecent()});
  };
  if(typeof VLT_startCategory==='function')window.VLT_startCategory=function(cat){const pool=canonicalBank().filter(q=>q.category===cat);const qs=qualityPool(pool,10,{recent:getRecent()});qs.forEach(x=>window.STUDIO_REMEMBER_QUESTION?.(x));if(typeof VLT_begin==='function')VLT_begin({mode:'practice',label:(typeof VLT_CATS!=='undefined'&&VLT_CATS.find(x=>x[0]===cat)?.[1])||cat,qs,index:0,answers:{},score:0,combo:0,reviewOn:false,coachMeta:{category:cat,createdAt:Date.now()}})};
  window.TGAT1ContentQuality=Object.freeze({version:VERSION,audit:auditBank,templateSig,qualityPool});
  window.TGAT1LearningCoach={version:VERSION,startMicro,decorate,weakCategory,record:recordCoach};
  window.TGAT1RuntimeHealth={version:VERSION,check:()=>({online:navigator.onLine,bankSize:canonicalBank().length,stateReady:!!window.VLT_STATE,runActive:!!window.VLT_RUN,swControlled:!!(navigator.serviceWorker&&navigator.serviceWorker.controller)})};
  // Global runtime error telemetry is local-only and capped; it never sends data off-device.
  window.addEventListener('error',e=>{try{const a=safeLoad('tgat1_studio_runtime_errors_v1',[]);a.push({at:Date.now(),message:text(e.message||'Unknown error'),source:text(e.filename||'').slice(-120),line:Number(e.lineno)||0});if(a.length>100)a.splice(0,a.length-100);safeSave('tgat1_studio_runtime_errors_v1',a)}catch(_){(window.TGAT1_ERR||Object)(_,'app')} });
  window.addEventListener('unhandledrejection',e=>{try{const a=safeLoad('tgat1_studio_runtime_errors_v1',[]);a.push({at:Date.now(),message:text(e.reason?.message||e.reason||'Unhandled rejection')});if(a.length>100)a.splice(0,a.length-100);safeSave('tgat1_studio_runtime_errors_v1',a)}catch(_){(window.TGAT1_ERR||Object)(_,'app')} });
  let queued=false;function sweep(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;decorate()})}
  if(window.TGAT1RenderBus&&window.TGAT1RenderBus.onBody)window.TGAT1RenderBus.onBody(sweep);window.addEventListener('studio:navigate',sweep);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',sweep,{once:true});else sweep();
})();


/* ===== 29 · 26-deep-quality-v36-1.js ===== */
/* TGAT1 English Studio v36.1.0 — deep QA + measurable learning analytics.
   Read-only audit layer: never rewrites the canonical question bank or scoring rules. */
(function(){
  'use strict';
  const VERSION='36.1.0';
  const BANK=()=>Array.isArray(window.VLT_BANK)?window.VLT_BANK:[];
  const clean=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
  const norm=v=>clean(v).toLowerCase().replace(/[“”‘’"']/g,'').replace(/\s+/g,' ');
  const safe=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?f:v}catch(_){return f}};
  const esc=v=>typeof window.VLT_escape==='function'?window.VLT_escape(String(v??'')):clean(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function deepAudit(bank=BANK()){
    const pos=[0,0,0,0], dupOpt=[], shortPrompt=[], missingCtx=[];
    const difficulty={unknown:0,1:0,2:0,3:0,4:0,5:0};
    const category={};
    for(const q of bank){
      const a=Number(q.answer??q.a),opts=q.options||q.o||[];
      if(Number.isInteger(a)&&a>=0&&a<4)pos[a]++;
      const unique=new Set((Array.isArray(opts)?opts:[]).map(norm).filter(Boolean));
      if(Array.isArray(opts)&&opts.length===4&&unique.size<4)dupOpt.push(q.id);
      const p=clean(q.prompt||q.p); if(p.length<18)shortPrompt.push(q.id);
      if((q.category==='rc'||q.category==='long'||q.category==='short')&&!clean(q.context||'') )missingCtx.push(q.id);
      const d=Number(q.difficulty);difficulty[Number.isInteger(d)&&d>=1&&d<=5?d:'unknown']++;
      const c=q.category||'unknown';category[c]=(category[c]||0)+1;
    }
    const max=Math.max(...pos),min=Math.min(...pos),spread=bank.length?Math.round((max-min)/bank.length*1000)/10:0;
    return {version:VERSION,bankSize:bank.length,answerPosition:{A:pos[0],B:pos[1],C:pos[2],D:pos[3]},answerPositionSpreadPct:spread,duplicateOptions:dupOpt.length,duplicateOptionIds:dupOpt.slice(0,30),shortPrompts:shortPrompt.length,shortPromptIds:shortPrompt.slice(0,30),missingContext:missingCtx.length,missingContextIds:missingCtx.slice(0,30),difficulty,category};
  }

  function learningSnapshot(){
    const s=window.VLT_STATE&&typeof window.VLT_STATE==='object'?window.VLT_STATE:{};
    const rows={};
    for(const h of (Array.isArray(s.history)?s.history:[])) for(const c of (Array.isArray(h.categories)?h.categories:[])){
      const r=rows[c.cat]||(rows[c.cat]={total:0,correct:0});r.total+=Number(c.total)||0;r.correct+=Number(c.score)||0;
    }
    const grammar=safe('tgat1_studio_grammar_clinic_v1',{}),reading=safe('tgat1_studio_reading_trainer_v1',{});
    const gtopics=Object.entries(grammar.topics||{}).map(([id,v])=>({id,total:Number(v.total)||0,correct:Number(v.correct)||0,accuracy:v.total?Math.round(v.correct/v.total*100):0})).sort((a,b)=>a.accuracy-b.accuracy);
    const rwrong=Object.values(reading.questions||{}).filter(x=>(x.wrongCount||0)>0).sort((a,b)=>(b.wrongCount||0)-(a.wrongCount||0)).slice(0,8);
    const v=safe('tgat1_studio_vocab_progress_v1',{}),items=Object.values(v.items||{});
    return {vlt:Object.entries(rows).map(([id,x])=>({id,total:x.total,accuracy:x.total?Math.round(x.correct/x.total*100):0})).sort((a,b)=>a.accuracy-b.accuracy),grammar:gtopics,readingWrong:rwrong,vocab:{tracked:items.length,due:items.filter(x=>Number(x.due)<=Date.now()).length,known:items.filter(x=>x.status==='known').length}};
  }

  function storageHealth(){
    let bytes=0,keys=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k)continue;keys++;try{bytes+=k.length+(localStorage.getItem(k)||'').length}catch(_){(window.TGAT1_ERR||Object)(_,'app')} }
    let quota=null,usage=null;try{if(navigator.storage&&navigator.storage.estimate){navigator.storage.estimate().then(x=>{window.__TGAT1_STORAGE_ESTIMATE=x;});}}catch(_){(window.TGAT1_ERR||Object)(_,'app')}
    const est=window.__TGAT1_STORAGE_ESTIMATE;if(est){quota=est.quota||null;usage=est.usage||null;}
    return {keys,approxBytes:bytes,quotaBytes:quota,usageBytes:usage};
  }

  function runtimeHealth(){
    const errs=safe('tgat1_studio_runtime_errors_v1',[]);
    return {online:navigator.onLine,serviceWorker:'serviceWorker' in navigator,controlled:!!(navigator.serviceWorker&&navigator.serviceWorker.controller),errors:Array.isArray(errs)?errs.length:0,bank: BANK().length};
  }

  function startErrorReview(category){
    const bank=BANK(),s=window.VLT_STATE||{},missed=s.missed||{};
    const pool=bank.filter(q=>q.category===category && Number(missed[q.id])>0).slice(0,6);
    if(!pool.length){if(typeof window.VLT_toast==='function')window.VLT_toast('ยังไม่มีข้อผิดในหมวดนี้');return false;}
    if(typeof window.VLT_begin!=='function')return false;
    VLT_begin({mode:'practice',label:'Error Review · '+category,qs:pool.map(q=>({...q,userAnswer:null})),index:0,answers:{},score:0,combo:0,reviewOn:true,coachMeta:{source:'error-notebook',category,createdAt:Date.now()}});
    return true;
  }

  function panel(){
    const a=deepAudit(),l=learningSnapshot(),r=runtimeHealth(),st=storageHealth();
    const vlt=l.vlt.map(x=>`<div class="tg361-row"><b>${esc(x.id)}</b><span>${x.total} คำตอบ · ${x.accuracy}%</span></div>`).join('')||'<p class="st-subtitle">ยังไม่มีสถิติแยกหมวด</p>';
    const gram=l.grammar.slice(0,8).map(x=>`<div class="tg361-row"><b>${esc(x.id)}</b><span>${x.total} ข้อ · ${x.accuracy}%</span></div>`).join('')||'<p class="st-subtitle">ยังไม่มีสถิติ Grammar</p>';
    const wrong=l.readingWrong.map(x=>`<div class="tg361-row"><b>${esc(x.topic||x.id)}</b><span>ผิด ${x.wrongCount||0} ครั้ง</span></div>`).join('')||'<p class="st-subtitle">ยังไม่มีข้อ Reading ที่ผิดซ้ำ</p>';
    return `<section class="st-card tg361-panel" id="tg361DeepQA"><div class="st-eyebrow">DEEP QA</div><h2>ตรวจคุณภาพและพัฒนาการ</h2><div class="tg361-grid"><div><b>${a.bankSize.toLocaleString()}</b><small>ข้อในคลัง</small></div><div><b>${a.duplicateOptions}</b><small>ตัวเลือกซ้ำในข้อเดียว</small></div><div><b>${a.shortPrompts}</b><small>โจทย์สั้นผิดปกติ</small></div><div><b>${a.answerPositionSpreadPct}%</b><small>ความต่าง A–D สูงสุด</small></div></div><div class="tg361-cols"><div><h3>ผลตามทักษะ</h3>${vlt}</div><div><h3>Grammar</h3>${gram}</div><div><h3>Reading ที่ควรทบทวน</h3>${wrong}</div></div><div class="tg361-health"><span>Runtime errors: <b>${r.errors}</b></span><span>SW: <b>${r.controlled?'controlled':'not controlled'}</b></span><span>Storage keys: <b>${st.keys}</b></span><span>Vocabulary: <b>${l.vocab.due} due · ${l.vocab.known} known</b></span></div><p class="st-subtitle">ตัวเลขนี้เป็นหลักฐานจากข้อมูลที่บันทึกในเครื่อง ไม่ใช่การคาดการณ์คะแนนสอบจริง · ข้อที่ระบบตั้งธงเป็น “review” ยังต้องตรวจโดยคนก่อนแก้เนื้อหา</p></section>`;
  }

  function decorate(){
    const app=document.getElementById('app');if(!app||typeof STUDIO_PAGE==='undefined'||STUDIO_PAGE!=='analytics')return;
    const old=app.querySelector('#tg361DeepQA');if(old)old.remove();app.insertAdjacentHTML('beforeend',panel());
  }

  window.TGAT1DeepQuality=Object.freeze({version:VERSION,audit:deepAudit,learningSnapshot,storageHealth,runtimeHealth,startErrorReview});
  window.addEventListener('studio:navigate',()=>requestAnimationFrame(decorate));
  if(typeof window.studioAnalytics==='function')window.TGAT1_addAnalyticsHook(function(){requestAnimationFrame(decorate)});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',decorate,{once:true});else decorate();
})();


/* ===== 30 · 27-production-hardening-v36-2.js ===== */
/* TGAT1 English Studio v37.8.0 — production hardening.
   Conservative runtime layer: validates state, improves accessibility/reliability,
   and turns quality signals into actionable review queues without rewriting content. */
(function(){
  'use strict';
  const VERSION='37.8.0';
  const KEYS={runtime:'tgat1_studio_runtime_errors_v1',health:'tgat1_production_health_v1'};
  const clean=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
  const esc=v=>typeof window.VLT_escape==='function'?window.VLT_escape(String(v??'')):clean(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safe=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?f:v}catch(_){return f}};
  const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}};

  function stateIntegrity(){
    const checks=[];
    const s=window.VLT_STATE;
    checks.push({name:'VLT_STATE',ok:!!s&&typeof s==='object'});
    checks.push({name:'VLT_BANK',ok:Array.isArray(window.VLT_BANK)&&window.VLT_BANK.length>0});
    checks.push({name:'VLT_RUN',ok:!window.VLT_RUN||typeof window.VLT_RUN==='object'});
    const rawKeys=['tgat1_studio_grammar_clinic_v1','tgat1_studio_reading_trainer_v1','tgat1_studio_vocab_progress_v1'];
    for(const k of rawKeys){
      try{const raw=localStorage.getItem(k); if(raw!==null) JSON.parse(raw); checks.push({name:k,ok:true});}
      catch(_){checks.push({name:k,ok:false});}
    }
    return {ok:checks.every(x=>x.ok),checks};
  }

  function accessibilityAudit(root=document){
    const bad=[];
    root.querySelectorAll('button,a,[role="button"],input,select,textarea').forEach(el=>{
      if(el.disabled||el.getAttribute('aria-hidden')==='true')return;
      const name=clean(el.getAttribute('aria-label')||el.getAttribute('title')||el.textContent||el.getAttribute('placeholder'));
      if(!name)bad.push({tag:el.tagName.toLowerCase(),id:el.id||'',className:clean(el.className).slice(0,80)});
    });
    const ids=new Map(),dupes=[];
    root.querySelectorAll('[id]').forEach(el=>{const id=el.id;if(ids.has(id))dupes.push(id);else ids.set(id,1)});
    root.querySelectorAll('button button,a button,button a').forEach(el=>bad.push({tag:'nested-interactive',html:el.outerHTML.slice(0,180)}));
    return {unnamedInteractive:bad.slice(0,50),unnamedCount:bad.length,duplicateIds:[...new Set(dupes)],duplicateIdCount:new Set(dupes).size};
  }

  function mobileAudit(){
    const w=window.innerWidth||0;
    const small=w>0&&w<=480;
    const overflow=[];
    document.querySelectorAll('body *').forEach(el=>{if(el.scrollWidth>el.clientWidth+2&&el.clientWidth>0)overflow.push({tag:el.tagName.toLowerCase(),id:el.id||'',className:clean(el.className).slice(0,70),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth})});
    return {viewport:w,smallViewport:small,horizontalOverflow:overflow.slice(0,30),overflowCount:overflow.length};
  }

  function performanceSnapshot(){
    const nav=performance.getEntriesByType('navigation')[0];
    return {domContentLoaded:nav?Math.round(nav.domContentLoadedEventEnd):null,load:nav?Math.round(nav.loadEventEnd):null,transferSize:nav?nav.transferSize:null,resources:performance.getEntriesByType('resource').length};
  }

  function reviewQueue(limit=100){
    const bank=Array.isArray(window.VLT_BANK)?window.VLT_BANK:[];
    const flagged=[];
    const norm=v=>clean(v).toLowerCase().replace(/[“”‘’"']/g,'').replace(/\s+/g,' ');
    for(const q of bank){
      const opts=Array.isArray(q.options||q.o)?(q.options||q.o):[];
      const reasons=[];
      if(opts.length!==4)reasons.push('options-count');
      if(new Set(opts.map(norm).filter(Boolean)).size<opts.filter(Boolean).length)reasons.push('duplicate-options');
      const a=Number(q.answer??q.a);if(!Number.isInteger(a)||a<0||a>=4)reasons.push('answer-index');
      if(clean(q.prompt||q.p).length<18)reasons.push('short-prompt');
      if(['rc','long','short'].includes(q.category)&&!clean(q.context).length)reasons.push('missing-context');
      if(!clean(q.explanation||q.explain||q.exp).length)reasons.push('missing-explanation');
      if(reasons.length)flagged.push({id:q.id||'',category:q.category||'unknown',reasons,prompt:clean(q.prompt||q.p).slice(0,140)});
      if(flagged.length>=limit)break;
    }
    return flagged;
  }

  function runtimeGuard(){
    const existing=safe(KEYS.runtime,[]);
    const arr=Array.isArray(existing)?existing:[];
    const push=(type,error)=>{
      const row={at:new Date().toISOString(),type,message:clean(error&&error.message||error).slice(0,500),url:location.href};
      const next=arr.concat(row).slice(-100);write(KEYS.runtime,next);
    };
    window.addEventListener('error',e=>push('error',e.error||e.message));
    window.addEventListener('unhandledrejection',e=>push('unhandledrejection',e.reason));
  }

  function onlineUX(){
    const update=()=>{
      let el=document.getElementById('tg362NetworkStatus');
      if(!el){el=document.createElement('div');el.id='tg362NetworkStatus';el.className='tg362-network';el.setAttribute('role','status');el.setAttribute('aria-live','polite');document.body.appendChild(el)}
      el.textContent=navigator.onLine?'ออนไลน์':'ออฟไลน์ · ใช้ข้อมูลที่เก็บในเครื่อง';
      el.dataset.offline=navigator.onLine?'false':'true';
    };
    window.addEventListener('online',update);window.addEventListener('offline',update);update();
  }

  function productionPanel(){
    if(typeof STUDIO_PAGE==='undefined'||STUDIO_PAGE!=='analytics')return;
    const app=document.getElementById('app');if(!app)return;
    const old=app.querySelector('#tg362Production');if(old)old.remove();
    const si=stateIntegrity(),aa=accessibilityAudit(),ma=mobileAudit(),ps=performanceSnapshot(),rq=reviewQueue();
    const checks=si.checks.map(x=>`<div class="tg362-check"><span>${x.ok?'✓':'!'}</span><b>${esc(x.name)}</b></div>`).join('');
    const flags=rq.slice(0,8).map(x=>`<div class="tg362-flag"><b>${esc(x.id||'no-id')}</b><span>${esc(x.reasons.join(', '))}</span></div>`).join('')||'<p class="st-subtitle">ไม่พบธงโครงสร้างจาก automatic audit</p>';
    app.insertAdjacentHTML('beforeend',`<section class="st-card tg362-panel" id="tg362Production"><div class="st-eyebrow">PRODUCTION HARDENING</div><h2>ความพร้อมก่อนใช้งานจริง</h2><div class="tg362-metrics"><div><b>${si.ok?'PASS':'CHECK'}</b><small>State integrity</small></div><div><b>${aa.unnamedCount}</b><small>interactive ไม่มีชื่อ</small></div><div><b>${aa.duplicateIdCount}</b><small>duplicate IDs</small></div><div><b>${ma.overflowCount}</b><small>overflow nodes</small></div><div><b>${rq.length}</b><small>content review flags</small></div><div><b>${ps.load??'—'} ms</b><small>page load timing</small></div></div><div class="tg362-cols"><div><h3>State checks</h3>${checks}</div><div><h3>Content review queue</h3>${flags}</div></div><div class="tg362-foot">ข้อมูลนี้เป็น automatic QA ไม่ใช่การตัดสินความถูกต้องทางวิชาการของโจทย์ · ก่อนแก้เนื้อหาต้อง human-review รายข้อ</div></section>`);
  }

  function schedule(){requestAnimationFrame(()=>requestAnimationFrame(productionPanel));}
  runtimeGuard();
  window.TGAT1ProductionHardening=Object.freeze({version:VERSION,stateIntegrity,accessibilityAudit,mobileAudit,performanceSnapshot,reviewQueue});
  window.addEventListener('studio:navigate',schedule);
  window.addEventListener('resize',()=>{clearTimeout(window.__tg362Resize);window.__tg362Resize=setTimeout(schedule,180)});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{onlineUX();schedule()},{once:true});else{onlineUX();schedule();}
})();


/* ===== 31 · 28-complete-learning-hardening-v36-3.js ===== */
/* TGAT1 English Studio v36.3.0 — complete learning hardening.
   Adds evidence-driven QA, adaptive-effectiveness metrics, SRS calibration,
   error-loop actions, safe option randomization, migration diagnostics,
   and non-destructive content review queues. */
(function(){
  'use strict';
  const VERSION='36.3.0';
  const REVIEW_KEY='tgat1_studio_content_review_v1';
  const clean=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
  const norm=v=>clean(v).toLocaleLowerCase().replace(/[“”‘’"']/g,'').replace(/\s+/g,' ');
  const esc=v=>typeof window.VLT_escape==='function'?window.VLT_escape(String(v??'')):clean(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safe=(k,f)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?f:v}catch(_){return f}};
  const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
  const bank=()=>Array.isArray(window.VLT_BANK)?window.VLT_BANK:[];

  function shuffleOptions(q){
    const opts=Array.isArray(q.options||q.o)?(q.options||q.o):[];
    const a=Number(q.answer??q.a);
    if(opts.length!==4 || !Number.isInteger(a) || a<0 || a>=opts.length)return {...q,userAnswer:null};
    const pairs=opts.map((text,i)=>({text,correct:i===a}));
    for(let i=pairs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pairs[i],pairs[j]]=[pairs[j],pairs[i]];}
    return {...q,options:pairs.map(x=>x.text),answer:pairs.findIndex(x=>x.correct),userAnswer:null};
  }
  function safePracticeStart(qs,label,extra={}){
    const ready=qs.map(shuffleOptions);
    if(typeof window.VLT_begin!=='function')return false;
    window.VLT_begin({mode:'practice',label,qs:ready,index:0,answers:{},score:0,combo:0,reviewOn:false,...extra});
    return true;
  }

  // Prevent answer-position learning in practice mode too; mock mode already randomizes.
  window.VLT_startCategory=function(cat){
    const pool=bank().filter(q=>q.category===cat);
    const qs=typeof window.VLT_shuffle==='function'?window.VLT_shuffle(pool).slice(0,10):pool.slice(0,10);
    const label=(typeof VLT_CATS!=='undefined'?VLT_CATS:[]).find(x=>x[0]===cat)?.[1]||cat;
    safePracticeStart(qs,label);
  };
  window.VLT_startQuick=function(){
    const qs=typeof window.VLT_mixPool==='function'?window.VLT_mixPool(10):bank().slice(0,10);
    safePracticeStart(qs,'สุ่ม 10 ข้อ');
  };
  window.VLT_startDaily=function(){
    const qs=typeof window.VLT_dailyPool==='function'?window.VLT_dailyPool():bank().slice(0,10);
    safePracticeStart(qs,'ภารกิจประจำวัน',{mode:'daily'});
  };

  function contentReviewQueue(limit=200){
    const out=[];
    const exact=new Map(),template=new Map();
    for(const q of bank()){
      const prompt=norm(q.prompt||q.p),ctx=norm(q.context||''),opts=Array.isArray(q.options||q.o)?(q.options||q.o):[];
      const a=Number(q.answer??q.a), reasons=[];
      if(!q.id)reasons.push('missing-id');
      if(opts.length!==4)reasons.push('options-count');
      if(new Set(opts.map(norm).filter(Boolean)).size<opts.filter(Boolean).length)reasons.push('duplicate-options');
      if(!Number.isInteger(a)||a<0||a>=opts.length)reasons.push('answer-index');
      if(prompt.length<18)reasons.push('short-prompt');
      if(['rc','long','short'].includes(q.category)&&!ctx)reasons.push('missing-context');
      if(!clean(q.explanation||q.explain||q.exp))reasons.push('missing-explanation');
      const sig=prompt+'|'+ctx;
      if(sig.length>10){
        const arr=template.get(sig)||[];arr.push(q.id);template.set(sig,arr);
      }
      if(prompt){const exactSig=prompt+'|'+ctx;const arr=exact.get(exactSig)||[];arr.push(q.id);exact.set(exactSig,arr);}
      if(reasons.length)out.push({id:q.id||'',category:q.category||'unknown',reasons,prompt:clean(q.prompt||q.p).slice(0,150)});
    }
    for(const [sig,ids] of template)if(ids.length>1){for(const id of ids){const row=out.find(x=>x.id===id);if(row&&!row.reasons.includes('template-reuse'))row.reasons.push('template-reuse');}}
    for(const [sig,ids] of exact)if(ids.length>1){for(const id of ids){const row=out.find(x=>x.id===id);if(row&&!row.reasons.includes('exact-prompt-duplicate'))row.reasons.push('exact-prompt-duplicate');}}
    const review=safe(REVIEW_KEY,{});
    return out.slice(0,limit).map(x=>({...x,reviewed:!!review[x.id]}));
  }

  function answerDistribution(){
    const counts=[0,0,0,0]; for(const q of bank()){const a=Number(q.answer??q.a);if(Number.isInteger(a)&&a>=0&&a<4)counts[a]++;}
    const total=counts.reduce((a,b)=>a+b,0),expected=total/4;
    return {A:counts[0],B:counts[1],C:counts[2],D:counts[3],total,expected,spread:total?Math.round((Math.max(...counts)-Math.min(...counts))/total*1000)/10:0};
  }

  function difficultyProfile(){
    const s=window.VLT_STATE||{},miss=s.missed||{},rows={};
    for(const q of bank()){
      const m=Number(miss[q.id]||0), r=Number((s.mastered||{})[q.id]||0);
      const score=m/(m+r+1);
      const bucket=score>=.67?'hard':score>=.34?'medium':'easy';
      const c=q.category||'unknown';
      rows[c] ||= {category:c,total:0,hard:0,medium:0,easy:0,attempted:0,missed:0};
      rows[c].total++; if(m||r)rows[c].attempted++; rows[c].missed+=m; rows[c][bucket]++;
    }
    return Object.values(rows).map(x=>({...x,errorRate:x.attempted?Math.round(x.missed/(x.missed+x.attempted)*100):null}));
  }

  function adaptiveEffectiveness(){
    const s=window.VLT_STATE||{}, hs=Array.isArray(s.history)?s.history:[], by={};
    for(const h of hs){for(const c of (Array.isArray(h.categories)?h.categories:[])){const id=c.cat;if(!by[id])by[id]=[];by[id].push({at:h.at,total:Number(c.total)||0,score:Number(c.score)||0});}}
    const rows=[];
    for(const [id,a] of Object.entries(by)){const valid=a.filter(x=>x.total>0);if(valid.length<2)continue;const split=Math.max(1,Math.floor(valid.length/2)),old=valid.slice(0,split),recent=valid.slice(split);const acc=g=>{const t=g.reduce((n,x)=>n+x.total,0),s=g.reduce((n,x)=>n+x.score,0);return t?s/t*100:null};const before=acc(old),after=acc(recent);rows.push({id,sessions:valid.length,before:before==null?null:Math.round(before),after:after==null?null:Math.round(after),delta:before!=null&&after!=null?Math.round(after-before):null});}
    return rows.sort((a,b)=>(b.delta??-999)-(a.delta??-999));
  }

  function srsCalibration(){
    const v=safe('tgat1_studio_vocab_progress_v1',{}),log=Array.isArray(v.reviewLog)?v.reviewLog:[];
    const grades={again:0,hard:0,good:0,easy:0};let sum=0,count=0;
    for(const x of log){if(grades[x.grade]!=null)grades[x.grade]++;if(Number.isFinite(Number(x.intervalDays))){sum+=Number(x.intervalDays);count++;}}
    const reviewed=Object.values(v.items||{}).filter(x=>Number(x.reviewCount)>0);
    const due=reviewed.filter(x=>Number(x.due)<=Date.now()).length;
    const known=reviewed.filter(x=>x.status==='known').length;
    return {reviews:log.length,grades,avgIntervalDays:count?Math.round(sum/count*100)/100:0,due,known,reviewed:reviewed.length};
  }

  function errorLoop(){
    const rows=Array.isArray(safe('tgat1_studio_error_notebook_v2',[]))?safe('tgat1_studio_error_notebook_v2',[]):[];
    const pending=rows.filter(x=>(Number(x.wrongCount)||0)>0).length;
    return {total:rows.length,pending,top:rows.slice().sort((a,b)=>(b.wrongCount||0)-(a.wrongCount||0)).slice(0,10)};
  }

  function migrationDiagnostics(){
    const s=window.VLT_STATE||{}, checks=[];
    checks.push(['VLT_STATE',!!s&&typeof s==='object']);
    checks.push(['history-array',Array.isArray(s.history)]);
    checks.push(['missed-object',!!s.missed&&typeof s.missed==='object'&&!Array.isArray(s.missed)]);
    checks.push(['mastered-object',!!s.mastered&&typeof s.mastered==='object'&&!Array.isArray(s.mastered)]);
    checks.push(['bank-linked',bank().length>0]);
    let orphan=0;for(const id of Object.keys(s.missed||{}))if(!bank().some(q=>q.id===id))orphan++;
    return {ok:checks.every(x=>x[1])&&orphan===0,checks,orphanMissed:orphan};
  }

  function markReviewed(id){const r=safe(REVIEW_KEY,{});r[id]={at:Date.now()};write(REVIEW_KEY,r);return true;}
  function startReview(ids){
    const qs=ids.map(id=>bank().find(q=>q.id===id)).filter(Boolean);
    if(!qs.length){if(typeof window.VLT_toast==='function')window.VLT_toast('ยังไม่มีรายการให้ตรวจ');return false;}
    return safePracticeStart(qs,'Content Review · Human QA',{reviewOn:true,coachMeta:{source:'content-review',createdAt:Date.now()}});
  }
  function startErrorLoop(category){
    if(window.TGAT1DeepQuality&&typeof window.TGAT1DeepQuality.startErrorReview==='function')return window.TGAT1DeepQuality.startErrorReview(category);
    const s=window.VLT_STATE||{},miss=s.missed||{};const qs=bank().filter(q=>q.category===category&&Number(miss[q.id])>0).slice(0,6);return startReview(qs.map(q=>q.id));
  }

  function audit(){
    const dist=answerDistribution(),queue=contentReviewQueue(),srs=srsCalibration(),loop=errorLoop(),mig=migrationDiagnostics();
    return {version:VERSION,bankSize:bank().length,answerDistribution:dist,difficulty:difficultyProfile(),adaptiveEffectiveness:adaptiveEffectiveness(),srs, errorLoop:loop,migration:mig,reviewQueue:queue};
  }

  function panel(){
    if(typeof STUDIO_PAGE==='undefined'||STUDIO_PAGE!=='analytics')return;
    const app=document.getElementById('app');if(!app)return;
    const old=app.querySelector('#tg363Complete');if(old)old.remove();
    const a=audit(),d=a.answerDistribution,s=a.srs,m=a.migration;
    const adaptive=a.adaptiveEffectiveness.map(x=>`<div class="tg363-row"><b>${esc(x.id)}</b><span>${x.before??'—'}% → ${x.after??'—'}% ${x.delta==null?'':`(${x.delta>=0?'+':''}${x.delta} pp)`}</span></div>`).join('')||'<p class="st-subtitle">ยังมีข้อมูลไม่พอสำหรับวัดผล adaptive</p>';
    const diff=a.difficulty.map(x=>`<div class="tg363-row"><b>${esc(x.category)}</b><span>hard ${x.hard} · medium ${x.medium} · easy ${x.easy}</span></div>`).join('');
    const flags=a.reviewQueue.filter(x=>!x.reviewed).slice(0,10).map(x=>`<div class="tg363-flag"><b>${esc(x.id||'no-id')}</b><span>${esc(x.reasons.join(', '))}</span></div>`).join('')||'<p class="st-subtitle">ไม่มีรายการใหม่จาก automatic QA</p>';
    app.insertAdjacentHTML('beforeend',`<section class="st-card tg363-panel" id="tg363Complete"><div class="st-eyebrow">COMPLETE LEARNING HARDENING</div><h2>คุณภาพการเรียนรู้และความพร้อมใช้งาน</h2><div class="tg363-metrics"><div><b>${a.bankSize.toLocaleString()}</b><small>ข้อในคลัง</small></div><div><b>${d.A}/${d.B}/${d.C}/${d.D}</b><small>A · B · C · D</small></div><div><b>${d.spread}%</b><small>answer-position spread</small></div><div><b>${a.reviewQueue.filter(x=>!x.reviewed).length}</b><small>รายการต้อง human-review</small></div><div><b>${s.due}</b><small>ศัพท์ถึงกำหนด</small></div><div><b>${m.ok?'PASS':'CHECK'}</b><small>migration integrity</small></div></div><div class="tg363-cols"><div><h3>Adaptive effectiveness</h3>${adaptive}</div><div><h3>Difficulty signal จากประวัติ</h3>${diff}</div><div><h3>SRS calibration</h3><p class="st-subtitle">ทบทวน ${s.reviews} ครั้ง · เฉลี่ย ${s.avgIntervalDays} วัน · due ${s.due} · known ${s.known}</p><p class="st-subtitle">Again ${s.grades.again} · Hard ${s.grades.hard} · Good ${s.grades.good} · Easy ${s.grades.easy}</p></div></div><div class="tg363-actions"><button class="st-btn secondary small" data-act="call" data-fn="TGAT1CompleteLearning.startWeakReview">ทบทวนข้อผิดตามทักษะ</button></div><p class="st-subtitle">ตัวเลขนี้เป็นสัญญาณจากการใช้งานของคุณในเครื่องนี้ เพื่อจัดลำดับการทบทวน</p></section>`);
  }

  function startTopReview(){const ids=contentReviewQueue(12).filter(x=>!x.reviewed).map(x=>x.id);return startReview(ids);}
  function startWeakReview(){
    const d=difficultyProfile().sort((a,b)=>(b.errorRate??-1)-(a.errorRate??-1))[0];
    if(!d){if(typeof window.VLT_toast==='function')window.VLT_toast('ยังไม่มีข้อมูลข้อผิด');return false;}
    return startErrorLoop(d.category);
  }

  window.TGAT1CompleteLearning=Object.freeze({version:VERSION,audit,contentReviewQueue,answerDistribution,difficultyProfile,adaptiveEffectiveness,srsCalibration,errorLoop,migrationDiagnostics,markReviewed,startReview,startTopReview,startWeakReview});
  window.addEventListener('studio:navigate',()=>requestAnimationFrame(()=>requestAnimationFrame(panel)));
  window.addEventListener('error',e=>{const arr=safe('tgat1_studio_runtime_errors_v1',[]);if(Array.isArray(arr)){arr.push({at:new Date().toISOString(),type:'error-v363',message:clean(e.error?.message||e.message).slice(0,500)});write('tgat1_studio_runtime_errors_v1',arr.slice(-100));}});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(panel,0),{once:true});else setTimeout(panel,0);
})();


/* ===== 32 · 30-v37-8-deep-audit.js ===== */
/* TGAT1 English Studio v37.8.0 — deep QA, retention evidence and learning analytics.
 * Read-only analytics layer: does not alter question scoring, SRS intervals, or stored answers.
 */
(function(){
  'use strict';
  const VERSION='37.8.0';
  const esc=s=>typeof window.studioEsc==='function'?window.studioEsc(String(s??'')):String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>String(s??'').normalize('NFKC').toLocaleLowerCase('en-US').replace(/\s+/g,' ').trim();
  const CATS=[['qr','Question–Response'],['short','Short Conversation'],['long','Long Conversation'],['tc','Text Completion'],['rc','Reading Comprehension']];

  function bank(){return typeof VLT_BANK!=='undefined'&&Array.isArray(VLT_BANK)?VLT_BANK:[]}
  function questionAudit(){
    const rows=bank(), ids=new Set(), full=new Map(), prompt=new Map(), answer=[0,0,0,0], diff={1:0,2:0,3:0};
    let structural=0;
    rows.forEach(q=>{
      if(!q.id||ids.has(q.id)||!String(q.prompt||'').trim()||!Array.isArray(q.options)||q.options.length!==4||new Set(q.options.map(norm)).size!==4||!Number.isInteger(q.answer)||q.answer<0||q.answer>3||!String(q.explanation||'').trim()) structural++;
      ids.add(q.id);
      const sig=[norm(q.context),norm(q.prompt),q.options.map(norm).sort().join('|'),norm(q.options[q.answer])].join('@@'); full.set(sig,(full.get(sig)||0)+1);
      const p=norm(q.prompt);prompt.set(p,(prompt.get(p)||0)+1);
      if(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4)answer[q.answer]++;
      if(diff[q.difficulty]!=null)diff[q.difficulty]++;
    });
    const exactDuplicateItems=[...full.values()].reduce((n,v)=>n+Math.max(0,v-1),0);
    const repeatedPromptGroups=[...prompt.values()].filter(v=>v>1).length;
    const repeatedPromptItems=[...prompt.values()].reduce((n,v)=>n+(v>1?v:0),0);
    const category={};CATS.forEach(([id,name])=>category[id]={name,total:rows.filter(q=>q.category===id).length,answer:[0,0,0,0]});
    rows.forEach(q=>{if(category[q.category]&&Number.isInteger(q.answer))category[q.category].answer[q.answer]++});
    return {version:VERSION,total:rows.length,uniqueIds:ids.size,structural,exactDuplicateItems,repeatedPromptGroups,repeatedPromptItems,answerDistribution:answer,difficultyDistribution:diff,category};
  }

  function srsAudit(){
    let state={};try{state=JSON.parse(localStorage.getItem('tgat1_studio_vocab_progress_v1')||'{}')}catch(_){state={}};
    const log=Array.isArray(state.reviewLog)?state.reviewLog:[];
    const grades={again:0,hard:0,good:0,easy:0};log.forEach(x=>{if(grades[x.grade]!=null)grades[x.grade]++});
    const graded=log.length,successful=grades.good+grades.easy;
    const intervals=log.map(x=>Number(x.intervalDays)).filter(Number.isFinite);
    const avgInterval=intervals.length?intervals.reduce((a,b)=>a+b,0)/intervals.length:0;
    return {graded,grades,successRate:graded?Math.round(successful/graded*100):null,againRate:graded?Math.round(grades.again/graded*100):null,avgIntervalDays:Math.round(avgInterval*100)/100,trackedWords:Object.keys(state.items||{}).length};
  }

  function grammarAudit(){
    let s={};try{s=JSON.parse(localStorage.getItem('tgat1_studio_grammar_clinic_v1')||'{}')}catch(_){s={}};
    const topics=s.topics&&typeof s.topics==='object'?s.topics:{};
    const rows=Object.entries(topics).map(([id,x])=>({id,total:Number(x.total)||0,correct:Number(x.correct)||0,accuracy:(Number(x.total)||0)?Math.round((Number(x.correct)||0)/(Number(x.total)||1)*100):null}));
    return {total:Number(s.total)||0,correct:Number(s.correct)||0,accuracy:Number(s.total)?Math.round((Number(s.correct)||0)/(Number(s.total)||1)*100):null,topics:rows};
  }

  function readingAudit(){
    let s={};try{s=JSON.parse(localStorage.getItem('tgat1_studio_reading_trainer_v1')||'{}')}catch(_){s={}};
    const qs=s.questions&&typeof s.questions==='object'?Object.values(s.questions):[];
    const attempted=qs.reduce((n,x)=>n+(Number(x.attempts)||0),0),correct=qs.reduce((n,x)=>n+(Number(x.correctCount)||0),0),wrong=qs.reduce((n,x)=>n+(Number(x.wrongCount)||0),0);
    return {attempted,correct,wrong,accuracy:attempted?Math.round(correct/attempted*100):null,questionRecords:qs.length,passagesPracticed:Object.keys(s.practiced||{}).length};
  }

  function render(){
    const app=document.getElementById('app');
    if(!app||typeof studioAnalytics!=='function')return;
    if(app.querySelector('#tgDeepAuditCard'))app.querySelector('#tgDeepAuditCard').remove();
    const q=questionAudit(),s=srsAudit(),g=grammarAudit(),r=readingAudit();
    const answerSpread=Math.max(...q.answerDistribution)-Math.min(...q.answerDistribution);
    const qRows=CATS.map(([id,name])=>{const x=q.category[id];return `<div class="v14-row"><span>${esc(name)}</span><b>${x.total} ข้อ · A/B/C/D = ${x.answer.join('/')}</b></div>`}).join('');
    const card=`<section class="v14-wrap" id="tgDeepAuditCard"><div class="v14-card"><div class="st-eyebrow">DEEP QUALITY AUDIT</div><h2 class="st-title u-fs-21">ตรวจระบบเชิงลึก</h2><p class="v14-muted">แยกโครงสร้างที่พิสูจน์ได้ออกจากตัวชี้วัดที่ต้องใช้การตรวจเนื้อหาโดยมนุษย์</p><div class="v14-grid"><div class="v14-kpi"><b>${q.total.toLocaleString()}</b><small>ข้อสอบ</small></div><div class="v14-kpi"><b>${q.structural}</b><small>โครงสร้างผิด</small></div><div class="v14-kpi"><b>${q.exactDuplicateItems}</b><small>โจทย์+บริบทซ้ำจริง</small></div><div class="v14-kpi"><b>${q.repeatedPromptGroups}</b><small>prompt template ซ้ำ</small></div></div><div class="v14-row"><span>การกระจายเฉลย A/B/C/D</span><b>${q.answerDistribution.join(' / ')} · spread ${answerSpread}</b></div><div class="v14-row"><span>ระดับความยาก 1/2/3</span><b>${q.difficultyDistribution[1]} / ${q.difficultyDistribution[2]} / ${q.difficultyDistribution[3]}</b></div>${qRows}<p class="v14-muted">Prompt ที่ซ้ำไม่ถือเป็นข้อซ้ำโดยอัตโนมัติ เพราะบริบทและตัวเลือกอาจต่างกัน; การตัดสินคุณภาพเชิงวิชาการยังต้องตรวจเนื้อหา</p></div>
    <div class="v14-card"><div class="st-eyebrow">LEARNING EVIDENCE</div><h2 class="st-title u-fs-21">หลักฐานการเรียนรู้</h2><div class="v14-grid"><div class="v14-kpi"><b>${s.graded}</b><small>SRS reviews</small></div><div class="v14-kpi"><b>${s.successRate==null?'—':s.successRate+'%'}</b><small>Good/Easy rate</small></div><div class="v14-kpi"><b>${g.accuracy==null?'—':g.accuracy+'%'}</b><small>Grammar accuracy</small></div><div class="v14-kpi"><b>${r.accuracy==null?'—':r.accuracy+'%'}</b><small>Reading accuracy</small></div></div><div class="v14-row"><span>SRS Again rate</span><b>${s.againRate==null?'—':s.againRate+'%'}</b></div><div class="v14-row"><span>SRS average interval</span><b>${s.graded?s.avgIntervalDays+' วัน':'—'}</b></div><div class="v14-row"><span>Grammar</span><b>${g.total} ข้อ · ${g.correct} ถูก · ${g.accuracy==null?'—':g.accuracy+'%'}</b></div><div class="v14-row"><span>Reading</span><b>${r.attempted} ครั้ง · ${r.correct} ถูก · ${r.accuracy==null?'—':r.accuracy+'%'}</b></div><p class="v14-muted">ค่าเหล่านี้เป็นข้อมูลจากอุปกรณ์นี้เท่านั้น ไม่ใช่การรับรองผลสอบ TGAT1 หรือการคาดการณ์คะแนนจริง</p></div></section>`;
    app.insertAdjacentHTML('beforeend',card);
  }

  window.TGAT1_DEEP_AUDIT={version:VERSION,questionAudit,srsAudit,grammarAudit,readingAudit,refresh:render};
  if(typeof window.studioAnalytics==='function')window.TGAT1_addAnalyticsHook(function(){render()});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(typeof STUDIO_PAGE!=='undefined'&&STUDIO_PAGE==='analytics')render()},{once:true});
})();
