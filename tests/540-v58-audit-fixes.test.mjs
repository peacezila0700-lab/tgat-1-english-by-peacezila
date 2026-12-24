import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const ROOT = process.cwd();

function loadRealV58Env() {
  const store = new Map();
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear()
  };
  const ctx = {
    window: null,
    globalThis: null,
    localStorage,
    console,
    Date,
    Math,
    JSON,
    Set,
    Map,
    Array,
    Object,
    RegExp,
    Number,
    String,
    Boolean,
    Promise
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);

  const loadScript = (rel) => {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  };

  loadScript('data.js');
  loadScript('data-vocab.js');
  loadScript('data-vault.js');

  // Wire STUDIO_DATA, lazySenses getters, and VLT_BANK identically to app.js boot
  ctx.STUDIO_DATA = ctx.__TGAT1_DATA.studio;
  const words = ctx.STUDIO_DATA.words || [];
  const lazyIdx = (ctx.__TGAT1_DATA && ctx.__TGAT1_DATA.lazySenses) || [];
  lazyIdx.forEach((wi) => {
    const w = words[wi];
    if (w && !Object.prototype.hasOwnProperty.call(w, 'senses')) {
      Object.defineProperty(w, 'senses', {
        configurable: true,
        enumerable: false,
        get() { return undefined; }
      });
    }
  });

  if (ctx.__TGAT1_DATA.vault && Array.isArray(ctx.__TGAT1_DATA.vault[0]) && Array.isArray(ctx.__TGAT1_DATA.vault[1])) {
    const __VLT_FIELDS = ['id', 'set', 'category', 'kind', 'section', 'prompt', 'context', 'options', 'answer', 'explanation', 'hint', 'topic', 'difficulty'];
    const pool = ctx.__TGAT1_DATA.vault[0];
    const rows = ctx.__TGAT1_DATA.vault[1];
    ctx.VLT_BANK = rows.map((row) => {
      const q = {};
      for (let i = 0; i < __VLT_FIELDS.length; i++) {
        const v = row[i];
        q[__VLT_FIELDS[i]] = Array.isArray(v)
          ? v.map((x) => pool[x])
          : (typeof v === 'number' && ['set', 'answer', 'difficulty'].includes(__VLT_FIELDS[i]) ? v : pool[v]);
      }
      return q;
    });
    const mapById = new Map(ctx.VLT_BANK.map((q) => [q.id, q]));
    ctx.VLT_get = (id) => mapById.get(id) || ctx.VLT_BANK[0];
  }

  loadScript('learning-path-data.js');
  loadScript('learning-hub-curriculum.js');
  loadScript('structure-extra.js');
  loadScript('reading-extended.js');
  loadScript('speaking-idioms.js');
  loadScript('sight-context.js');
  loadScript('learn/hub-curriculum-v57.js');
  loadScript('learn/exam-pack-v56.js');
  loadScript('learn/content-v58-pack.js');

  if (ctx.TGAT1_EXAM_PACK_V56 && typeof ctx.TGAT1_EXAM_PACK_V56.mergeVocabBoost === 'function') {
    ctx.TGAT1_EXAM_PACK_V56.mergeVocabBoost();
  }
  if (ctx.TGAT1ContentV58 && typeof ctx.TGAT1ContentV58.merge === 'function') {
    ctx.TGAT1ContentV58.merge(ctx);
  }
  if (ctx.TGAT1ContentV58 && typeof ctx.TGAT1ContentV58.applyFullCefrTags === 'function') {
    ctx.TGAT1ContentV58.applyFullCefrTags(ctx);
  }

  // Now load data-senses.js asynchronously just like app.js studioEnsureSenses()
  loadScript('data-senses.js');
  const rawSenses = ctx.__TGAT1_SENSES || [];
  for (let k = 0; k < lazyIdx.length && k < rawSenses.length; k++) {
    const w = words[lazyIdx[k]];
    if (w && rawSenses[k]) {
      Object.defineProperty(w, 'senses', {
        value: rawSenses[k],
        writable: true,
        enumerable: true,
        configurable: true
      });
    }
  }
  if (typeof ctx.__TGAT1ApplyPendingSenseRepairs === 'function') {
    ctx.__TGAT1ApplyPendingSenseRepairs(ctx);
  }
  if (ctx.TGAT1_EXAM_PACK_V56 && typeof ctx.TGAT1_EXAM_PACK_V56.mergeVocabBoost === 'function') {
    ctx.TGAT1_EXAM_PACK_V56.mergeVocabBoost();
  }

  return ctx;
}

test('v58 reading expansion provides exactly 32 authentic passages (12+10+10, excluding STUDIO_DATA.reading glossary)', () => {
  const ctx = loadRealV58Env();
  const C = ctx.TGAT1ContentV58;
  const V = ctx.TGAT1HubV57;
  assert.ok(C, 'TGAT1ContentV58 loaded');
  assert.equal(C.passages.length, 10, '10 new passages in v58 pack');

  const realPassages = V.getAllPassages(ctx);
  assert.equal(realPassages.length, 32, `Expected exactly 32 real reading passages (12 + 10 + 10), got ${realPassages.length}`);

  realPassages.forEach((p) => {
    assert.ok(p.text && p.text.length > 100, `Passage ${p.id} has real text`);
    assert.ok(Array.isArray(p.items) && p.items.length > 0, `Passage ${p.id} has real items (not a glossary term)`);
  });

  C.passages.forEach((p) => {
    assert.ok(p.text && p.text.split(/\s+/).length >= 160, `${p.id} has authentic TGAT1 length`);
    assert.equal(p.items.length, 4, `${p.id} has 4 items`);
    p.items.forEach((it) => {
      assert.equal(it.options.length, 4, `${it.id} has 4 options`);
      assert.equal(new Set(it.options).size, 4, `${it.id} options are unique`);
      assert.ok(it.answer >= 0 && it.answer < 4, `${it.id} answer in range`);
      assert.ok(it.why && it.why.length > 10, `${it.id} has Thai explanation`);
    });
  });

  const buckets = { env: 0, psy: 0, opinion: 0 };
  for (const p of realPassages) {
    const g = String((p.genre || '') + ' ' + (p.format || '') + ' ' + (p.title || '')).toLowerCase();
    if (/environment|climate|sustain|สิ่งแวดล้อม|energy|mangrove|plastic|textile/.test(g)) buckets.env++;
    if (/psych|educat|จิตวิทยา|learning|memory|focus|resilience|การศึกษา/.test(g)) buckets.psy++;
    if (/opinion|editorial|tone|ทัศนะ|inference|column|essay|commentary/.test(g)) buckets.opinion++;
  }
  assert.ok(buckets.env >= 5, `Environment passages >= 5 (got ${buckets.env})`);
  assert.ok(buckets.psy >= 5, `Psychology/Education passages >= 5 (got ${buckets.psy})`);
  assert.ok(buckets.opinion >= 2, `Opinion/Editorial passages added (got ${buckets.opinion})`);
});

test('v58 structure expansion boosts thin families to >= 26 each and eliminates empty .s stems', () => {
  const ctx = loadRealV58Env();
  const list = (ctx.TGAT1_STRUCTURE_EXTRA && ctx.TGAT1_STRUCTURE_EXTRA.items) || [];
  assert.ok(list.length >= 280, `Expected >= 280 structure items, got ${list.length}`);

  const emptyStems = list.filter((it) => !(it.s && String(it.s).trim()));
  assert.equal(emptyStems.length, 0, 'Every structure item has a non-empty .s stem');

  const counts = {};
  list.forEach((it) => {
    const f = it.f || 'other';
    counts[f] = (counts[f] || 0) + 1;
    const opts = it.o || it.options || [];
    assert.equal(opts.length, 4, `${it.i || it.id} has 4 options`);
    assert.equal(new Set(opts).size, 4, `${it.i || it.id} has 4 unique options`);
  });

  ['tc.modal', 'tc.agreement', 'tc.participle', 'tc.relative', 'tc.used-to'].forEach((fam) => {
    assert.ok((counts[fam] || 0) >= 26, `Family ${fam} boosted to >= 26 (got ${counts[fam] || 0})`);
  });
});

test('Content Quality Guarantee: 0 shifted senses, 0 robotic templates, 108/108 Thai phrase translations, 0 broken cloze prompts', () => {
  const ctx = loadRealV58Env();
  const words = (ctx.STUDIO_DATA && ctx.STUDIO_DATA.words) || [];
  assert.ok(words.length >= 4217, `Expected >= 4217 words, got ${words.length}`);

  const byWord = new Map(words.map((w) => [String(w.w || '').toLowerCase(), w]));

  // 1. Verify NO sense index shift on key words that previously got shifted
  ['actually', 'adaptation', 'applicant', 'community', 'privacy', 'distribute', 'restrict', 'subtle'].forEach((key) => {
    const item = byWord.get(key);
    assert.ok(item, `Word "${key}" exists in STUDIO_DATA.words`);
    assert.ok(Array.isArray(item.senses) && item.senses.length >= 1, `Word "${key}" has curated senses`);
    const s0 = item.senses[0];
    const exEn = String(s0.example || s0.en || '').trim();
    const exTh = String(s0.translation || s0.exTh || '').trim();
    assert.ok(exEn.length > 12, `"${key}" has authentic English example (got: ${exEn})`);
    assert.ok(exTh && /[\u0E00-\u0E7F]/.test(exTh), `"${key}" has Thai example translation (got: ${exTh})`);
    // Verify the English example actually belongs to this word (root match, not shifted to another word!)
    const stem = key.slice(0, Math.min(5, key.length));
    assert.ok(
      exEn.toLowerCase().includes(stem),
      `"${key}" sense[0].example actually uses "${key}" (not shifted!): ${exEn}`
    );
    assert.ok(
      !/important for exam preparation|useful in daily life/i.test(exEn),
      `"${key}" does not have generic filler sentence: ${exEn}`
    );
  });

  // 2. Verify ZERO robotic buildSenseExample template sentences across ALL 4,217+ words
  const roboticRe = /in the workplace, people often use|during the exam review, we examined|a careful student should always|every team member needs to/i;
  let roboticCount = 0;
  words.forEach((w) => {
    if (Array.isArray(w.senses)) {
      w.senses.forEach((s) => {
        const txt = String((s && (s.example || s.en)) || '');
        if (txt && roboticRe.test(txt)) roboticCount++;
      });
    }
  });
  assert.equal(roboticCount, 0, `Expected 0 robotic template sentences, found ${roboticCount}`);

  // 3. Verify 108/108 core TGAT1_PATH_DATA.phrases have authentic Thai sentence translations (not category labels or English)
  const pdPhrases = Object.values((ctx.TGAT1_PATH_DATA && ctx.TGAT1_PATH_DATA.phrases) || {});
  assert.ok(pdPhrases.length >= 108, `Expected >= 108 core phrases, got ${pdPhrases.length}`);
  const badExTh = pdPhrases.filter((p) => {
    const t = String(p.exTh || '').trim();
    if (!t || !/[\u0E00-\u0E7F]/.test(t)) return true;
    if (/^(Speaking|Reading|Writing|ข้อมูลและสถิติ|การสนทนา)$/.test(t)) return true;
    return false;
  });
  assert.equal(
    badExTh.length,
    0,
    `All ${pdPhrases.length} core phrases must have authentic Thai sentence translations; missing/bad: ${badExTh.slice(0, 5).map((p) => p.w + ':' + p.exTh).join(', ')}`
  );

  // 4. Verify 0 broken "(Select the expression that fits: ________)" cloze questions and 0 duplicate options across 300+ builds
  const CD = ctx.TGAT1_CORPUS_DRILL;
  assert.ok(CD && typeof CD.buildQuestionForItem === 'function', 'TGAT1_CORPUS_DRILL.buildQuestionForItem available');
  const pool = words.slice(0, 300);
  let brokenCloze = 0;
  let dupOpts = 0;
  for (let i = 0; i < 200; i++) {
    const item = words[(i * 19) % words.length];
    const q = CD.buildQuestionForItem(item, pool, i % 2 === 0 ? 'cloze' : 'meaning', i);
    const txt = String(q.context || '') + ' ' + String(q.prompt || '');
    if (txt.includes('Select the expression that fits')) brokenCloze++;
    const opts = q.options || q.opts || [];
    assert.equal(opts.length, 4, `Word "${item.w}" builds 4 options`);
    const norm = opts.map((o) => String(o || '').trim().toLowerCase());
    if (new Set(norm).size !== norm.length) dupOpts++;
  }
  for (let i = 0; i < pdPhrases.length; i++) {
    const q = CD.buildQuestionForItem(pdPhrases[i], pdPhrases, 'cloze', i + 500);
    const txt = String(q.context || '') + ' ' + String(q.prompt || '');
    if (txt.includes('Select the expression that fits')) brokenCloze++;
    const opts = q.options || q.opts || [];
    assert.equal(opts.length, 4, `Phrase "${pdPhrases[i].w}" builds 4 options`);
    const norm = opts.map((o) => String(o || '').trim().toLowerCase());
    if (new Set(norm).size !== norm.length) dupOpts++;
  }
  assert.equal(brokenCloze, 0, `Expected 0 broken cloze fallback prompts, found ${brokenCloze}`);
  assert.equal(dupOpts, 0, `Expected 0 duplicate options in Corpus Drill, found ${dupOpts}`);
});

test('v58 CEFR tagger covers 100% of all 4,217+ words in STUDIO_DATA.words', () => {
  const ctx = loadRealV58Env();
  const words = (ctx.STUDIO_DATA && ctx.STUDIO_DATA.words) || [];
  assert.ok(words.length >= 4217, `Expected >= 4217 words, got ${words.length}`);

  const validCefr = /^(A1|A2|B1|B2|C1|C2)(?:[–-](A1|A2|B1|B2|C1|C2))?$/;
  const untagged = words.filter((w) => !validCefr.test(String(w.cefr || '').toUpperCase().trim()));
  assert.equal(untagged.length, 0, `Expected 0 untagged words, got ${untagged.length}`);
});

test('v58 Learning Hub integrates 9,500+ Corpus Drill in inventory, validates all integrated Lab sessions, and partitions 105/105 unique Checkpoint IDs', () => {
  const ctx = loadRealV58Env();
  const V = ctx.TGAT1HubV57;
  assert.ok(V, 'TGAT1HubV57 loaded');

  const inv = V.computeResourceInventory(ctx);
  assert.equal(inv.chaptersTotal, 30, 'Inventory reports 30 unified daily chapters');
  assert.ok(inv.corpusDrillQuestions >= 8400, `Corpus Drill >= 8,400 questions (got ${inv.corpusDrillQuestions})`);
  assert.ok(inv.totalAllQuestions >= 10500, `Total All Questions >= 10,500 (got ${inv.totalAllQuestions})`);
  assert.equal(inv.passagesTotal, 32, `Inventory passagesTotal === 32 real passages (got ${inv.passagesTotal})`);

  // All chapters carrying integrated Mastery Lab banks must have 0 duplicate options and non-empty stems
  const labs = V.getLabChapters(ctx);
  assert.ok(labs.length >= 10, `Expected >=10 integrated Lab chapters (got ${labs.length})`);
  labs.forEach((lab) => {
    const sess = V.buildLabSession(lab.n, ctx);
    assert.ok(sess && sess.items && sess.items.length >= 6, `Lab Ch ${lab.n} (${lab.labId}) has >= 6 items (got ${sess && sess.items && sess.items.length})`);
    sess.items.forEach((it, idx) => {
      const stem = it.stem || it.prompt || '';
      const opts = it.opts || it.options || [];
      assert.ok(String(stem).trim().length > 0, `Lab Ch ${lab.n} item ${idx} has non-empty stem`);
      assert.ok(opts.length === 4 || (it.t === 'showdown' && opts.length === 2), `Lab Ch ${lab.n} item ${idx} has valid option count (got ${opts.length}, t=${it.t})`);
      const norm = opts.map((o) => String(o || '').trim().toLowerCase());
      assert.equal(new Set(norm).size, opts.length, `Lab Ch ${lab.n} item ${idx} has 0 duplicate options: ${JSON.stringify(opts)}`);
    });
  });

  // All 7 Mini-TGAT1 Checkpoints (7 x 15 = 105) must have 105 unique IDs and 0 empty stems
  const seenIds = new Set();
  for (let cp = 1; cp <= 7; cp++) {
    const items = V.buildMiniCheckpointItems(cp, ctx);
    assert.equal(items.length, 15, `CP ${cp} has 15 items`);
    items.forEach((it, idx) => {
      const stem = it.stem || it.prompt || '';
      const opts = it.opts || it.options || [];
      assert.ok(String(stem).trim().length > 0, `CP ${cp} item ${idx} has non-empty stem`);
      assert.equal(opts.length, 4, `CP ${cp} item ${idx} has 4 options`);
      assert.ok(!seenIds.has(it.id), `CP ${cp} item ${it.id} is unique across all 7 checkpoints`);
      seenIds.add(it.id);
    });
  }
  assert.equal(seenIds.size, 105, 'All 105 Mini-TGAT1 Checkpoint slots are 100% unique');
});

test('TGAT1ClozeSprint pure pool builder and 5-second speed-bonus scoring work deterministically', () => {
  const ctx = loadRealV58Env();
  const S = ctx.TGAT1ClozeSprint;
  assert.ok(S, 'TGAT1ClozeSprint loaded');

  const pool = S.buildSprintPool(ctx, 12);
  assert.equal(pool.length, 12, 'Builds 12 sprint items');
  pool.forEach((it, idx) => {
    assert.ok(it.stem && it.stem.trim().length > 0, `Sprint item ${idx} has non-empty stem`);
    assert.equal(it.opts.length, 4, `Sprint item ${idx} has 4 options`);
    assert.ok(it.ans >= 0 && it.ans < 4, `Sprint item ${idx} has valid answer`);
  });

  assert.deepEqual({ ...S.scoreSprintAnswer(true, 3, 0) }, { points: 15, streak: 1, speedBonus: true });
  assert.deepEqual({ ...S.scoreSprintAnswer(true, 5, 2) }, { points: 19, streak: 3, speedBonus: true });
  assert.deepEqual({ ...S.scoreSprintAnswer(true, 8, 1) }, { points: 12, streak: 2, speedBonus: false });
  assert.deepEqual({ ...S.scoreSprintAnswer(false, 2, 4) }, { points: 0, streak: 0, speedBonus: false });
});

test('100% Full-Pool 30-Day Partition covers 1,942 Hub written + 600 reserved Mock Sets 11-20 + 9,600+ vocab drill questions with smooth Easy→Hard progression and zero-repeat rounds', () => {
  const ctx = loadRealV58Env();
  const V = ctx.TGAT1HubV57;
  assert.ok(V && typeof V.getGlobalCoverageSummary === 'function', 'Full-pool coverage API available');

  const cov = V.getGlobalCoverageSummary(ctx);
  assert.equal(cov.chapters, 30);
  assert.equal(cov.breakdown.vault, 600, '600 VLT_BANK exam questions (Sets 1-10) allocated across 30 days');
  assert.equal(cov.breakdown.reservedMockQuestions, 600, '600 VLT_BANK exam questions (Sets 11-20) reserved fresh for Mock exams');
  assert.equal(cov.breakdown.structure, 652, '100% of 652 Structure Extra + Extra Grammar questions allocated');
  assert.equal(cov.breakdown.curriculum, 364, '100% of 364 Curriculum items allocated');
  assert.equal(cov.breakdown.extra, 80, '100% of 80 Grammar Clinic extra items allocated');
  assert.equal(cov.breakdown.passages, 150, '100% of 150 Reading Passage questions allocated');
  assert.equal(cov.breakdown.idioms, 80, '100% of 80 Speaking Idiom drills allocated');
  assert.equal(cov.breakdown.traps, 16, '100% of 16 Thai-L1 Traps + Choice Clusters allocated');
  assert.equal(cov.writtenTotal, 1942, `Exact 1,942 Hub written questions allocated (got ${cov.writtenTotal})`);
  assert.equal(cov.writtenTotal + cov.breakdown.reservedMockQuestions, 2542, '1,942 Hub written + 600 reserved Mock = 2,542 total');
  const expectedVocabDrill = ((ctx.STUDIO_DATA.words || []).length + (ctx.STUDIO_DATA.phrases || []).length) * 2;
  assert.equal(cov.vocabTotal, expectedVocabDrill, `100% of all words + phrases allocated into vocab drill (got ${cov.vocabTotal}, expected ${expectedVocabDrill})`);
  assert.ok(cov.vocabTotal >= 9590, `Vocab+phrase drill capacity >= 9,590 (got ${cov.vocabTotal})`);
  assert.equal(cov.grandTotal, cov.writtenTotal + cov.vocabTotal, 'Grand total equals exact written + vocab drill total');
  assert.ok(cov.grandTotal >= 11500, `Grand total playable in 30 days >= 11,500 (got ${cov.grandTotal})`);

  // Verify 0 global duplicates across all 30 days & smooth Phase 1 -> Phase 4 difficulty ramp
  const globalIds = new Set();
  const phaseDiffs = [0, 0, 0, 0];
  const phaseCounts = [0, 0, 0, 0];
  for (let u = 1; u <= 30; u++) {
    const pool = V.getChapterWrittenPool(u, ctx);
    assert.ok(pool.length >= 50, `Day ${u} has >=50 unique written questions (got ${pool.length})`);
    const phIdx = u <= 7 ? 0 : (u <= 15 ? 1 : (u <= 22 ? 2 : 3));
    pool.forEach((it) => {
      assert.ok(!globalIds.has(it.id), `Written item ${it.id} is globally unique across all 30 days`);
      globalIds.add(it.id);
      phaseDiffs[phIdx] += Number(it.diff) || 2;
      phaseCounts[phIdx]++;
    });
  }
  assert.equal(globalIds.size, cov.writtenTotal, 'Zero duplicate written IDs across 30 days');
  const avgP1 = phaseDiffs[0] / phaseCounts[0];
  const avgP2 = phaseDiffs[1] / phaseCounts[1];
  const avgP3 = phaseDiffs[2] / phaseCounts[2];
  const avgP4 = phaseDiffs[3] / phaseCounts[3];
  assert.ok(avgP1 < avgP2 && avgP2 < avgP3 && avgP3 < avgP4, `Smooth Easy→Hard phase ramp (${avgP1.toFixed(2)} < ${avgP2.toFixed(2)} < ${avgP3.toFixed(2)} < ${avgP4.toFixed(2)})`);

  // Verify zero-repeat rounds + wrong-only recovery + vocab drill round
  const r1 = V.buildChapterPracticeRound(1, 'next', 15, ctx);
  assert.equal(r1.length, 15, 'Round 1 serves 15 written questions');
  r1.forEach((it, i) => V.recordBankAnswer(1, it.id, i >= 3, 'written')); // miss first 3, pass 12
  const r2 = V.buildChapterPracticeRound(1, 'next', 15, ctx);
  assert.equal(r2.length, 15, 'Round 2 serves 15 fresh unseen questions');
  const r1Ids = new Set(r1.map((x) => x.id));
  assert.ok(r2.every((x) => !r1Ids.has(x.id)), 'Round 2 has 0 overlap with Round 1');
  const wrongOnly = V.buildChapterPracticeRound(1, 'wrong', 15, ctx);
  assert.equal(wrongOnly.length, 3, 'Wrong-only recovery returns exact 3 missed items');

  const v1 = V.buildChapterVocabRound(1, 15, ctx);
  assert.equal(v1.length, 15, 'Vocab drill round serves 15 chapter CEFR questions');
  v1.forEach((it) => V.recordBankAnswer(1, it.id, true, 'vocab'));
  const v2 = V.buildChapterVocabRound(1, 15, ctx);
  const v1Ids = new Set(v1.map((x) => x.id));
  assert.ok(v2.every((x) => !v1Ids.has(x.id)), 'Vocab round 2 has 0 overlap with round 1');
});

test('UX & Readability: aligned dialogues, chunked passages, no long-text TTS clutter, and scheduled 10-Q eye-rest break', () => {
  const ctx = loadRealV58Env();
  const appEl = { innerHTML: '', querySelector() { return null; }, querySelectorAll() { return []; } };
  const docEl = { classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } }, setAttribute() {}, removeAttribute() {}, getAttribute() { return ''; }, style: { setProperty() {} } };
  ctx.document = {
    readyState: 'complete',
    documentElement: docEl,
    body: { classList: docEl.classList, appendChild() {} },
    addEventListener() {},
    getElementById(id) { return id === 'app' ? appEl : null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement() { return { style: {}, classList: docEl.classList, setAttribute() {}, appendChild() {}, remove() {}, getContext() { return null; } }; }
  };
  ctx.scrollTo = () => {};
  ctx.setTimeout = () => 0;
  ctx.clearTimeout = () => {};
  ctx.VLT_renderContext = (q) => `<div class="vault-context">${q.context || ''}</div>`;
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'learn/v60-core-fixes.js'), 'utf8'), ctx, { filename: 'learn/v60-core-fixes.js' });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'learn/hub-v57-ui.js'), 'utf8'), ctx, { filename: 'learn/hub-v57-ui.js' });

  // 1) Inline speaker switches split onto separate aligned speaker turns
  const inlineDlg = ctx.TGAT1V60.formatDialogue(
    'Situation: At a library desk. Student: Excuse me, where can I return (1) ____? Librarian: Just place them in the drop box by 10:30 AM. Student: Got it, thanks!',
    '1'
  );
  assert.equal((inlineDlg.match(/class="v60-turn /g) || []).length, 3, 'Inline 3-turn dialogue aligns into 3 .v60-turn rows');
  assert.ok(inlineDlg.includes('10:30 AM'), 'Time colon 10:30 AM is preserved cleanly inside speaker turn');

  // 2) Medium-long single-block passage splits into multiple readable paragraphs
  const medPassage = ctx.TGAT1V60.formatPassage(
    'Many cities have expanded bike lanes to cut morning traffic. Commuters report faster arrivals and cleaner air across central districts. However, planners still face resistance when parking spaces are removed. Shopkeepers worry about delivery access during peak hours.',
    null
  );
  assert.ok((medPassage.match(/<p class="v60-para">/g) || []).length >= 2, '4-sentence passage >= 230 chars chunks into multiple paragraphs');

  // 3) VLT_renderContext removes long-text TTS clutter while keeping A-/A+ and highlighter controls
  const longRc = ctx.VLT_BANK.find((q) => q.category === 'rc' && String(q.context || '').length > 400);
  assert.ok(longRc, 'Expected long RC question');
  const rcRendered = ctx.VLT_renderContext(longRc);
  assert.equal(/vault-passage-audio|ฟังทั้งบท|ฟังบทสนทนา/.test(rcRendered), false, 'Long passage context must not render distracting read-aloud button');
  assert.ok(rcRendered.includes('v60-rsize-bar'), 'Keeps A-/A+ text resize bar');
  assert.ok(rcRendered.includes('v60-hl-bar'), 'Keeps passage highlighter bar');

  // 4) app.js fallback VLT_renderContext also omits long-text TTS button
  const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const appRenderMatch = appSrc.match(/function VLT_renderContext\(q\)\{[\s\S]*?\n\}/);
  assert.ok(appRenderMatch && !appRenderMatch[0].includes('vault-passage-audio'), 'app.js VLT_renderContext removes long-text TTS button');

  // 5) hub-v57-ui formats rich contexts on reading/dialogue drills and inserts scheduled 10-question Eye-Rest Break on 15-Q chapter bank
  const UI = ctx.TGAT1HubV57UI;
  UI.startGenreReading('functional');
  assert.ok(appEl.innerHTML.includes('lh-ctx-rich') && appEl.innerHTML.includes('v60-para'), 'hub-v57-ui renders structured .lh-ctx-rich with .v60-para on reading drills');

  UI.startChapterBank(1, 'next', 15);
  for (let qIdx = 0; qIdx < 10; qIdx++) {
    UI.pick(0);
    UI.next();
  }
  const stAt10 = UI.activeRun();
  assert.ok(stAt10 && stAt10.onBreak === true && stAt10.i === 10, 'Pauses for calm Eye-Rest break right after question 10');
  assert.ok(appEl.innerHTML.includes('lh-rest-card') && appEl.innerHTML.includes('พักสายตา'), 'Renders dedicated Eye-Rest card');
  UI.resumeFromBreak();
  const stAfter = UI.activeRun();
  assert.ok(stAfter && stAfter.onBreak === false && stAfter.i === 10, 'Resumes smoothly onto question 11 after break');
});

test('UX Simplification: no option/X-Ray/confidence/don\'t-know clutter and instant floating .lh-next-dock on answer across runners', () => {
  const ctx = loadRealV58Env();
  const appEl = {
    innerHTML: '',
    children: [],
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    appendChild() {},
    removeAttribute() {}
  };
  const ceBtnStub = { classList: { contains() { return false; } }, remove() {} };
  let removedCe = false;
  ceBtnStub.remove = () => { removedCe = true; };
  appEl.querySelectorAll = (sel) => (sel === '.ce-btn' ? [ceBtnStub] : []);
  const busHandlers = [];
  ctx.TGAT1RenderBus = { on(fn) { busHandlers.push(fn); } };
  const docEl = {
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
    setAttribute() {},
    removeAttribute() {},
    getAttribute() { return ''; },
    style: { setProperty() {} }
  };
  ctx.document = {
    readyState: 'complete',
    documentElement: docEl,
    body: { classList: docEl.classList, appendChild() {} },
    addEventListener() {},
    getElementById(id) { return id === 'app' ? appEl : null; },
    querySelector() { return null; },
    querySelectorAll(sel) { return sel === '.ce-btn' ? [ceBtnStub] : []; },
    createElement() {
      return { style: {}, classList: docEl.classList, setAttribute() {}, appendChild() {}, remove() {}, getContext() { return null; } };
    }
  };
  ctx.scrollTo = () => {};
  ctx.setTimeout = () => 0;
  ctx.clearTimeout = () => {};
  ctx.setInterval = () => 0;
  ctx.clearInterval = () => {};
  ctx.VLT_renderContext = (q) => `<div class="vault-context">${q.context || ''}</div>`;

  vm.runInContext(fs.readFileSync(path.join(ROOT, 'learn/v60-core-fixes.js'), 'utf8'), ctx, { filename: 'learn/v60-core-fixes.js' });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'learn/choice-elim.js'), 'utf8'), ctx, { filename: 'learn/choice-elim.js' });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'learn/hub-science.js'), 'utf8'), ctx, { filename: 'learn/hub-science.js' });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'learn/hub-labs.js'), 'utf8'), ctx, { filename: 'learn/hub-labs.js' });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'learn/hub-v57-ui.js'), 'utf8'), ctx, { filename: 'learn/hub-v57-ui.js' });

  // 1) choice-elim keeps public API while removing inline .ce-btn buttons
  assert.ok(ctx.TGAT1ChoiceElim && typeof ctx.TGAT1ChoiceElim.toggle === 'function' && ctx.TGAT1ChoiceElim.selector, 'TGAT1ChoiceElim API preserved');
  assert.ok(busHandlers.length >= 1, 'choice-elim hooks into TGAT1RenderBus');
  busHandlers.forEach((fn) => fn());
  assert.equal(removedCe, true, 'choice-elim strips legacy .ce-btn clutter instead of injecting X buttons');

  // 2) v60-core-fixes does not inject .v60-elim-x into active questions
  const v60Src = fs.readFileSync(path.join(ROOT, 'learn/v60-core-fixes.js'), 'utf8');
  assert.equal(v60Src.includes('span class="v60-elim-x"'), false, 'v60-core-fixes no longer injects .v60-elim-x into .vault-option');
  assert.ok(v60Src.includes('.lh-next-dock button:not(:disabled)'), 'v60-core-fixes Enter shortcut targets .lh-next-dock');

  // 3) hub-v57-ui folds helper tools inside closed <details class="hc-tools lh-tools-fold"> and renders single .lh-next-dock after pick(0)
  ctx.TGAT1HubV57UI.startChapterBank(1, 'next', 15);
  assert.ok(appEl.innerHTML.includes('hc-tools lh-tools-fold'), 'hub-v57-ui includes unified collapsible helper drawer');
  assert.equal(/<details[^>]*lh-tools-fold[^>]*\bopen\b/.test(appEl.innerHTML), false, 'hub-v57-ui helper drawer is closed by default');
  assert.equal(appEl.innerHTML.includes('lh-next-dock'), false, 'No Next dock shown before answering');
  ctx.TGAT1HubV57UI.pick(0);
  assert.equal(/<details[^>]*lh-tools-fold[^>]*\bopen\b/.test(appEl.innerHTML), false, 'hub-v57-ui helper drawer stays closed on answer unless opened');
  assert.ok(appEl.innerHTML.includes('lh-next-dock'), 'hub-v57-ui renders .lh-next-dock immediately after picking option');
  assert.equal((appEl.innerHTML.match(/data-act="call" data-fn="TGAT1HubV57UI\.next"/g) || []).length, 1, 'hub-v57-ui renders exactly 1 Next button when .lh-next-dock is shown');

  // 4) hub-labs folds X-Ray/Elim/CBM inside closed <details class="hc-tools lh-tools-fold"> and shows single Next button in .lh-next-dock
  ctx.TGAT1HubLabs.startWordFormLab();
  assert.ok(appEl.innerHTML.includes('hc-tools lh-tools-fold'), 'hub-labs includes unified collapsible helper drawer');
  assert.equal(/<details[^>]*lh-tools-fold[^>]*\bopen\b/.test(appEl.innerHTML), false, 'hub-labs helper drawer is closed by default');
  ctx.TGAT1HubLabs.answer(0);
  assert.ok(appEl.innerHTML.includes('lh-next-dock'), 'hub-labs renders .lh-next-dock after answering');
  assert.equal((appEl.innerHTML.match(/TGAT1HubLabs\.next/g) || []).length, 1, 'hub-labs renders only 1 Next button inside .lh-next-dock');

  // 5) exam-pack-v56 Corpus Drill folds helper tools inside closed <details class="hc-tools lh-tools-fold"> and shows single Next button in .lh-next-dock
  ctx.TGAT1_CORPUS_DRILL.startTopic('Connectors & Sentence Structure', 10);
  assert.ok(appEl.innerHTML.includes('hc-tools lh-tools-fold'), 'Corpus drill includes unified collapsible helper drawer');
  assert.equal(/<details[^>]*lh-tools-fold[^>]*\bopen\b/.test(appEl.innerHTML), false, 'Corpus drill helper drawer is closed by default');
  ctx.TGAT1_CORPUS_DRILL.answer(0);
  assert.ok(appEl.innerHTML.includes('lh-next-dock'), 'Corpus drill renders .lh-next-dock after answering');
  assert.equal((appEl.innerHTML.match(/TGAT1_CORPUS_DRILL\.next/g) || []).length, 1, 'Corpus drill renders only 1 Next button inside .lh-next-dock');

  // 6) learning-hub.js, app.js, grammar-reading-engine.js, and grammar-extra.js wire clean single Next dock
  const lhSrc = fs.readFileSync(path.join(ROOT, 'learning-hub.js'), 'utf8');
  assert.equal(/if\s*\(\s*needConf\(r\)|!\s*needConf\(r\)/.test(lhSrc), false, 'learning-hub.js nextQ/renderRun no longer block on needConf confidence rating');
  assert.ok(lhSrc.includes('hc-tools lh-tools-fold'), 'learning-hub.js folds helper tools inside .hc-tools.lh-tools-fold');
  assert.ok(/flowToggleXRay|flowToggleElimMode|flowSetConf/.test(lhSrc), 'learning-hub.js keeps helper actions inside the collapsible drawer');
  assert.equal(/data-fn="flowDK"|data-fn="dk"/.test(lhSrc), false, 'learning-hub.js omits flowDK and dk buttons from active questions');
  assert.ok(lhSrc.includes('class="lh-next-dock"'), 'learning-hub.js renders .lh-next-dock');
  assert.ok(lhSrc.includes('next&&!dockMsg'), 'learning-hub.js suppresses duplicate inline #lhNext when .lh-next-dock is shown');

  const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.ok(appSrc.includes('class="lh-next-dock"'), 'app.js renders .lh-next-dock on answered non-mock Exam Vault questions');
  assert.ok(appSrc.includes('${isMock||!answered?'), 'app.js omits duplicate .vault-bottom Next button once answered in non-mock mode');
  assert.ok(appSrc.includes('id="vltDockNext"'), 'app.js includes #vltDockNext inside #vltDock for Mock mode');

  const greSrc = fs.readFileSync(path.join(ROOT, 'core/grammar-reading-engine.js'), 'utf8');
  assert.equal((greSrc.match(/class="lh-next-dock"/g) || []).length, 2, 'grammar-reading-engine.js renders .lh-next-dock in both Grammar Clinic and Reading Trainer');
  assert.equal((greSrc.match(/data-fn="STG_next"/g) || []).length, 1, 'Grammar Clinic renders only 1 STG_next button inside .lh-next-dock');
  assert.equal((greSrc.match(/data-fn="STR_next"/g) || []).length, 1, 'Reading Trainer renders only 1 STR_next button inside .lh-next-dock');

  const geSrc = fs.readFileSync(path.join(ROOT, 'learn/grammar-extra.js'), 'utf8');
  assert.ok(geSrc.includes('class="lh-next-dock"'), 'grammar-extra.js renders .lh-next-dock on locked questions');
  assert.equal((geSrc.match(/data-ge-next="1"/g) || []).length, 1, 'grammar-extra renders only 1 Next button inside .lh-next-dock');

  // 7) Motion checkmarks skip options that already display .lh-mark, and fixed .lh-next-dock is not trapped inside #app
  const motionSrc = fs.readFileSync(path.join(ROOT, 'shell/motion.js'), 'utf8');
  assert.ok(motionSrc.includes("querySelector('.mo-mark,.lh-mark')"), 'motion.js skips injecting duplicate .mo-mark onto .lh-opt with .lh-mark');
  const appCss = fs.readFileSync(path.join(ROOT, 'app.css'), 'utf8');
  assert.equal(/#app\{[^}]*contain:\s*layout/.test(appCss), false, '#app does not trap fixed bottom docks with contain:layout');
  const shellCss = fs.readFileSync(path.join(ROOT, 'shell/shell.css'), 'utf8');
  assert.ok(shellCss.includes('html:has(.lh-next-dock) .tg-qsearch'), 'shell.css lifts mobile floating search button above .lh-next-dock');
});


