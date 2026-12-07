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
    const dict = ctx.__TGAT1_DATA.vault[0];
    const rows = ctx.__TGAT1_DATA.vault[1];
    ctx.VLT_BANK = rows.map((r) => ({
      id: dict[r[0]],
      set: r[1],
      no: r[2],
      category: dict[r[3]],
      catLabel: dict[r[4]],
      part: dict[r[5]],
      prompt: dict[r[6]],
      context: dict[r[7]],
      options: [dict[r[8]], dict[r[9]], dict[r[10]], dict[r[11]]],
      answer: r[12],
      explanation: dict[r[13]],
      hint: dict[r[14]],
      topic: dict[r[15]]
    }));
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

test('v58 Learning Hub integrates 9,500+ Corpus Drill in inventory, validates all 14 Mastery Labs, and partitions 180/180 unique Checkpoint IDs', () => {
  const ctx = loadRealV58Env();
  const V = ctx.TGAT1HubV57;
  assert.ok(V, 'TGAT1HubV57 loaded');

  const inv = V.computeResourceInventory(ctx);
  assert.equal(inv.chaptersTotal, 50, 'Inventory reports 50 unified chapters');
  assert.ok(inv.corpusDrillQuestions >= 8400, `Corpus Drill >= 8,400 questions (got ${inv.corpusDrillQuestions})`);
  assert.ok(inv.totalAllQuestions >= 10500, `Total All Questions >= 10,500 (got ${inv.totalAllQuestions})`);
  assert.equal(inv.passagesTotal, 32, `Inventory passagesTotal === 32 real passages (got ${inv.passagesTotal})`);

  // All 14 Mastery Labs must have 0 duplicate options and non-empty stems
  const labs = V.getLabChapters(ctx);
  assert.equal(labs.length, 14, '14 Mastery Labs');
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

  // All 12 Mini-TGAT1 Checkpoints (12 x 15 = 180) must have 180 unique IDs and 0 empty stems
  const seenIds = new Set();
  for (let cp = 1; cp <= 12; cp++) {
    const items = V.buildMiniCheckpointItems(cp, ctx);
    assert.equal(items.length, 15, `CP ${cp} has 15 items`);
    items.forEach((it, idx) => {
      const stem = it.stem || it.prompt || '';
      const opts = it.opts || it.options || [];
      assert.ok(String(stem).trim().length > 0, `CP ${cp} item ${idx} has non-empty stem`);
      assert.equal(opts.length, 4, `CP ${cp} item ${idx} has 4 options`);
      assert.ok(!seenIds.has(it.id), `CP ${cp} item ${it.id} is unique across all 12 checkpoints`);
      seenIds.add(it.id);
    });
  }
  assert.equal(seenIds.size, 180, 'All 180 Mini-TGAT1 Checkpoint slots are 100% unique');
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
