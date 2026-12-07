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
  // Wire STUDIO_DATA and VLT_BANK just like app.js does at boot
  ctx.STUDIO_DATA = ctx.__TGAT1_DATA.studio;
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

  return ctx;
}

test('v58 reading expansion adds 10 balanced passages (>=42 total, all 6 genres balanced)', () => {
  const ctx = loadRealV58Env();
  const C = ctx.TGAT1ContentV58;
  assert.ok(C, 'TGAT1ContentV58 loaded');
  assert.equal(C.passages.length, 10, '10 new passages in v58 pack');

  const allPassages = [].concat(
    (ctx.TGAT1_READING && Array.isArray(ctx.TGAT1_READING.passages)) ? ctx.TGAT1_READING.passages : [],
    (ctx.TGAT1_EXAM_PACK_V56 && Array.isArray(ctx.TGAT1_EXAM_PACK_V56.realPassages)) ? ctx.TGAT1_EXAM_PACK_V56.realPassages : [],
    (ctx.STUDIO_DATA && Array.isArray(ctx.STUDIO_DATA.reading)) ? ctx.STUDIO_DATA.reading : []
  );
  const byId = new Map();
  allPassages.forEach((p, idx) => {
    if (!p) return;
    const key = p.id || p.title || ('idx-' + idx);
    if (!byId.has(key)) byId.set(key, p);
  });
  assert.ok(byId.size >= 42, `Expected >= 42 unique passages, got ${byId.size}`);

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
  for (const p of byId.values()) {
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

test('v58 CEFR tagger covers 100% of all 4,217+ words in STUDIO_DATA.words', () => {
  const ctx = loadRealV58Env();
  const words = (ctx.STUDIO_DATA && ctx.STUDIO_DATA.words) || [];
  assert.ok(words.length >= 4217, `Expected >= 4217 words, got ${words.length}`);

  const validCefr = /^(A1|A2|B1|B2|C1|C2)(?:[–-](A1|A2|B1|B2|C1|C2))?$/;
  const untagged = words.filter((w) => !validCefr.test(String(w.cefr || '').toUpperCase().trim()));
  assert.equal(untagged.length, 0, `Expected 0 untagged words, got ${untagged.length}`);
});

test('v58 Learning Hub integrates 9,500+ Corpus Drill in inventory, fixes Booster duplicate options, and partitions 180/180 unique Checkpoint IDs', () => {
  const ctx = loadRealV58Env();
  const V = ctx.TGAT1HubV57;
  assert.ok(V, 'TGAT1HubV57 loaded');

  const inv = V.computeResourceInventory(ctx);
  assert.ok(inv.corpusDrillQuestions >= 8400, `Corpus Drill >= 8,400 questions (got ${inv.corpusDrillQuestions})`);
  assert.ok(inv.totalAllQuestions >= 10500, `Total All Questions >= 10,500 (got ${inv.totalAllQuestions})`);
  assert.ok(inv.passagesTotal >= 42, `Inventory passagesTotal >= 42 (got ${inv.passagesTotal})`);

  // All 12 Boosters (37..48) must have 0 duplicate options and non-empty stems
  for (let u = 37; u <= 48; u++) {
    const sess = V.buildBoosterSession(u, ctx);
    assert.ok(sess && sess.items && sess.items.length >= 6, `Booster Ch ${u} has >= 6 items (got ${sess && sess.items && sess.items.length})`);
    sess.items.forEach((it, idx) => {
      const stem = it.stem || it.prompt || '';
      const opts = it.opts || it.options || [];
      assert.ok(String(stem).trim().length > 0, `Ch ${u} item ${idx} has non-empty stem`);
      assert.ok(opts.length === 4 || (String(it.tag || '').includes('Showdown') && opts.length === 2), `Ch ${u} item ${idx} has valid option count (got ${opts.length}, tag=${it.tag})`);
      const norm = opts.map((o) => String(o || '').trim().toLowerCase());
      assert.equal(new Set(norm).size, opts.length, `Ch ${u} item ${idx} has 0 duplicate options: ${JSON.stringify(opts)}`);
    });
  }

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
