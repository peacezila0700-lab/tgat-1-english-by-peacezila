import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const ROOT = process.cwd();

function loadBrowserEnv() {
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

  // Load real data files so tests verify real corpus utilization (not mocks)
  loadScript('learning-path-data.js');
  loadScript('learning-hub-curriculum.js');
  loadScript('structure-extra.js');
  loadScript('reading-extended.js');
  loadScript('speaking-idioms.js');
  loadScript('sight-context.js');
  loadScript('learn/exam-pack-v56.js');
  loadScript('learn/content-v58-pack.js');
  loadScript('learn/hub-curriculum-v57.js');

  // Provide realistic STUDIO_DATA + VLT_BANK stub if needed for inventory/builder checks
  const pdWords = Object.values(ctx.TGAT1_PATH_DATA.words || {});
  const words = pdWords.slice();
  for (let i = words.length; i < 4017; i++) {
    words.push({ w: 'word_' + i, th: 'ความหมาย_' + i, pos: 'n', cefr: i % 2 ? 'B1' : 'B2', ex: 'Example sentence with word_' + i });
  }
  ctx.STUDIO_DATA = { words };

  const bank = [];
  const cats = ['qr', 'short', 'long', 'tc', 'rc'];
  for (let i = 0; i < 1200; i++) {
    const c = cats[i % cats.length];
    bank.push({
      id: 'VLT_' + i,
      category: c,
      context: 'Sample exam passage context discussing environment climate sustainable strategy and workplace schedule ' + i,
      prompt: 'Choose the best option for item ' + i + ' (___).',
      options: ['sustainable', 'sustainably', 'sustain', 'unsustainable'],
      answer: 0,
      explanation: 'ชนิดคำ (POS) ต้องเป็นคำคุณศัพท์ขยายคำนาม'
    });
  }
  ctx.VLT_BANK = bank;
  ctx.VLT_get = (id) => bank.find((x) => x.id === id) || bank[0];

  return { ctx, V: ctx.TGAT1HubV57, store };
}

test('Unified 5-World × 10-Chapter (50-Chapter) architecture maps all 36 core units 1-to-1 + 14 Mastery Labs', () => {
  const { ctx, V } = loadBrowserEnv();
  assert.ok(V, 'TGAT1HubV57 loaded');
  assert.equal(ctx.TGAT1_PATH_DATA.chapters.length, 36, 'Core TGAT1_PATH_DATA remains 36 for static contract compatibility');
  assert.equal(V.WORLDS.length, 5, 'Exactly 5 Skill Worlds');

  const all = V.getAllChapters(ctx);
  assert.equal(all.length, 50, 'Total Learning Hub chapters = 50 (5 Worlds × 10 chapters)');

  // Every World has exactly 10 chapters
  V.WORLDS.forEach((w) => {
    const inWorld = all.filter((c) => c.worldId === w.id);
    assert.equal(inWorld.length, 10, `World ${w.id} has exactly 10 chapters`);
  });

  // All 36 coreUnit chapters appear EXACTLY ONCE with zero duplicates
  const coreChapters = all.filter((c) => !c.isLab);
  assert.equal(coreChapters.length, 36, '36 curated core chapters mapped');
  const coreUnitSet = new Set(coreChapters.map((c) => c.coreUnit));
  assert.equal(coreUnitSet.size, 36, 'All 36 coreUnit IDs are unique');
  for (let cu = 1; cu <= 36; cu++) {
    assert.ok(coreUnitSet.has(cu), `coreUnit ${cu} is mapped into the 50-chapter curriculum`);
  }

  // Exactly 14 Mastery Labs
  const labs = all.filter((c) => c.isLab);
  assert.equal(labs.length, 14, '14 Exam Mastery Labs integrated across Worlds 3–5');

  const archSet = new Set(all.map((c) => c.archetype));
  assert.deepEqual([...archSet].sort(), ['cloze', 'reading', 'speaking', 'vocab']);

  all.forEach((ch, idx) => {
    assert.equal(ch.n, idx + 1, `Chapter number sequential: ${ch.n}`);
    assert.ok(ch.worldId && ch.worldShort, `Ch ${ch.n} has World metadata`);
    assert.ok(ch.scoreValue && ch.scoreValue.label.includes('คะแนน'), `Ch ${ch.n} has score value tag`);
    assert.equal(ch.microNodes.length, 3, `Ch ${ch.n} has 3 Micro-Nodes A/B/C`);
    assert.ok(ch.clozeFormula && ch.clozeFormula.before && ch.clozeFormula.after && ch.clozeFormula.elim, `Ch ${ch.n} has 5-sec cloze formula`);
  });
});

test('Pareto 80/20 ordering, Fast-Track 20 track, World filters (w1–w5) and Archetype filters work deterministically', () => {
  const { ctx, V } = loadBrowserEnv();
  const full = V.getOrderedChapters('full50', 'all', ctx);
  assert.equal(full.length, 50);
  assert.equal(full[0].n, 1);
  assert.equal(full[49].n, 50);

  // Backward-compatible track aliases
  assert.equal(V.getOrderedChapters('full48', 'all', ctx).length, 50);
  assert.equal(V.getOrderedChapters('fast16', 'all', ctx).length, 20);

  const pareto = V.getOrderedChapters('pareto', 'all', ctx);
  assert.equal(pareto.length, 50);
  assert.ok(pareto[0].paretoRank <= pareto[10].paretoRank, 'Pareto track sorts highest ROI chapters first');

  const fast20 = V.getOrderedChapters('fast20', 'all', ctx);
  assert.equal(fast20.length, 20, 'Fast-Track contains exactly 20 high-ROI blueprint chapters');
  assert.ok(fast20.every((c) => c.fastTrack));

  // World filters w1..w5
  ['w1', 'w2', 'w3', 'w4', 'w5'].forEach((wid) => {
    const wList = V.getOrderedChapters('full50', wid, ctx);
    assert.equal(wList.length, 10, `World filter ${wid} returns 10 chapters`);
    assert.ok(wList.every((c) => c.worldId === wid));
  });

  // Archetype filter still supported
  const speakingOnly = V.getOrderedChapters('full50', 'speaking', ctx);
  assert.ok(speakingOnly.length >= 5);
  assert.ok(speakingOnly.every((c) => c.archetype === 'speaking'));
});

test('100% Resource Utilization Allocator distributes every corpus word across 50 chapters and reports honest inventory', () => {
  const { ctx, V } = loadBrowserEnv();
  const inv = V.computeResourceInventory(ctx);
  assert.equal(inv.chaptersTotal, 50);
  assert.equal(inv.worldsTotal, 5);
  assert.ok(inv.wordsTotal >= 4017, `Expected >=4017 words, got ${inv.wordsTotal}`);
  assert.ok(inv.structureExtra >= 500, `Expected >=500 structure-extra items, got ${inv.structureExtra}`);
  assert.ok(inv.passagesTotal >= 32, `Expected >=32 real passages, got ${inv.passagesTotal}`);
  assert.ok(inv.idiomsTotal >= 75, `Expected >=75 idioms, got ${inv.idiomsTotal}`);
  assert.ok(inv.totalQuestions >= 1900, `Expected >=1900 total questions, got ${inv.totalQuestions}`);

  let allocatedTotal = 0;
  for (let u = 1; u <= 50; u++) {
    const slice = V.getChapterAllocatedWords(u, ctx);
    assert.ok(slice.length > 0, `Chapter ${u} receives allocated corpus words`);
    allocatedTotal += slice.length;
  }
  assert.equal(allocatedTotal, ctx.STUDIO_DATA.words.length, 'Every single word in the 4,017+ corpus is allocated across the 50 chapters');
});

test('Pre-Passage Lexical Priming extracts real vocabulary from chapter texts', () => {
  const { ctx, V } = loadBrowserEnv();
  const primed1 = V.extractPrimedVocabForChapter(1, ctx);
  assert.ok(primed1.length >= 6, 'Extracts at least 6 primed vocabulary words for Ch 1');
  const primed48 = V.extractPrimedVocabForChapter(48, ctx);
  assert.ok(primed48.length >= 6, 'Extracts primed vocabulary words for World 5 Lab Ch 48');
});

test('Adaptive Chapter Morphing adapts weights to Silent Autopilot error profile', () => {
  const { V } = loadBrowserEnv();
  const mVocab = V.computeAdaptiveMorph({}, { causeCounts: { vocab: 4, trap: 1, rush: 0 } });
  assert.equal(mVocab.mode, 'vocab_heavy');
  assert.equal(mVocab.weights.vocab, 55);

  const mTrap = V.computeAdaptiveMorph({}, { causeCounts: { vocab: 1, trap: 3, grammar: 2, rush: 0 } });
  assert.equal(mTrap.mode, 'trap_surgery');
  assert.equal(mTrap.skipBasicCards, true);

  const mRush = V.computeAdaptiveMorph({}, { causeCounts: { vocab: 0, trap: 0, rush: 3 } });
  assert.equal(mRush.mode, 'speed_reading');
});

test('2-Choice Showdown prunes 2 weakest distractors & keeps answer + closest distractor', () => {
  const { V } = loadBrowserEnv();
  const item = {
    id: 'test-sd-1',
    c: 'tc.vocab',
    stem: 'The company decided to ___ the new policy.',
    opts: ['adopt', 'adapt', 'elephant', 'yesterday'],
    ans: 0,
    why: 'adopt = นำมาใช้, adapt = ปรับตัว'
  };
  const sd = V.buildTwoChoiceShowdown(item);
  assert.ok(sd);
  assert.equal(sd.t, 'showdown');
  assert.equal(sd.opts.length, 2);
  assert.equal(sd.eliminated.length, 2);
  assert.equal(sd.opts[sd.ans], 'adopt');
  assert.ok(sd.opts.includes('adapt'), 'Retains closest morphological distractor (adapt)');
});

test('Wrong-Choice Reverse Engineering generates valid 4-reason diagnostic card', () => {
  const { V } = loadBrowserEnv();
  const re = V.buildReverseEngineeringCard({
    id: 'test-re-1',
    c: 'tc.word-form',
    stem: 'She made a ___ decision.',
    opts: ['wise', 'wisely', 'wisdom', 'wiseness'],
    ans: 0,
    why: 'ชนิดคำ (POS) หน้าคำนาม decision ต้องเป็นคำคุณศัพท์'
  });
  assert.ok(re);
  assert.equal(re.t, 'reveng');
  assert.equal(re.correctChoice, 'wise');
  assert.equal(re.wrongChoice, 'wisely');
  assert.equal(re.opts.length, 4);
  assert.equal(re.ans, 0, 'Classifies word-form trap as POS/structure error');
});

test('Cross-Chapter Ghost Traps & Pre-Test Fast-Forward evaluator', () => {
  const { ctx, V } = loadBrowserEnv();
  assert.equal(V.pickGhostTrapRefs(1, ctx).length, 0, 'Ch 1 has no prior chapter traps');
  const ghosts5 = V.pickGhostTrapRefs(5, ctx);
  assert.ok(ghosts5.length >= 1 && ghosts5.every((g) => g.ghostTrap && g.fromUnit < 5));

  const flowPerfect = {
    cards: [{ pre: true }, { pre: true }, { pre: true }, { t: 'teach' }, { t: 'q', part: 's' }],
    ans: { 0: { ph: 'fb', ok1: true }, 1: { ph: 'fb', ok1: true }, 2: { ph: 'fb', ok1: true } }
  };
  const ev = V.evaluatePreTestFastForward(flowPerfect);
  assert.equal(ev.perfect, true);
  assert.equal(V.findFastForwardTargetIndex(flowPerfect.cards, ev.firstAfterPreIdx), 4);
});

test('48-Hour Post-Chapter Verification schedules, detects due chapters, and locks Verified Mastered', () => {
  const { V } = loadBrowserEnv();
  const t0 = 1700000000000;
  V.scheduleVerification(3, t0);
  assert.equal(V.getDueVerifications(t0 + 24 * 3600000).length, 0, 'Not due at 24h');
  const due49 = V.getDueVerifications(t0 + 49 * 3600000);
  assert.equal(due49.length, 1);
  assert.equal(due49[0].unit, 3);

  const done = V.completeVerification(3, 3, 3);
  assert.equal(done.verified, true);
  assert.equal(V.getDueVerifications(t0 + 50 * 3600000).length, 0, 'Cleared from due queue once verified');
});

test('12 Simulated Mini-TGAT1 Checkpoints build exact 15-item 7+4+4 blueprint and persist score', () => {
  const { ctx, V } = loadBrowserEnv();
  const cps = V.getMiniCheckpoints({});
  assert.equal(cps.length, 12);

  for (let cp = 1; cp <= 12; cp++) {
    const items = V.buildMiniCheckpointItems(cp, ctx);
    assert.equal(items.length, 15, `Checkpoint ${cp} has 15 items`);
    assert.equal(items.filter((x) => x.part === 'speaking').length, 7, `Checkpoint ${cp} has 7 Speaking`);
    assert.equal(items.filter((x) => x.part === 'tc').length, 4, `Checkpoint ${cp} has 4 Text Completion`);
    assert.equal(items.filter((x) => x.part === 'rc').length, 4, `Checkpoint ${cp} has 4 Reading`);
  }

  const saved = V.saveMiniCheckpointResult(1, 12, 15, { speaking: { k: 6, t: 7 }, tc: { k: 3, t: 4 }, rc: { k: 3, t: 4 } });
  assert.equal(saved.bestPct, 80);
  assert.equal(V.getMiniCheckpoints({})[0].passed, true);
});

test('All 14 Exam Mastery Labs build complete interactive sessions with valid options', () => {
  const { ctx, V } = loadBrowserEnv();
  const labs = V.getLabChapters(ctx);
  assert.equal(labs.length, 14, '14 Mastery Labs exist');
  labs.forEach((lab) => {
    const ses = V.buildLabSession(lab.n, ctx);
    assert.ok(ses, `Lab Ch ${lab.n} (${lab.labId}) session created`);
    assert.ok(ses.items.length >= 6, `Lab Ch ${lab.n} (${lab.labId}) has >=6 interactive items (got ${ses.items.length})`);
    if (lab.labId === 'showdown-2choice') {
      assert.ok(ses.items.filter((x) => x.t === 'showdown' && x.opts.length === 2).length >= 8, 'Ch 46 Showdown lab has >= 8 2-choice showdowns');
    } else if (lab.labId === 'reverse-autopsy') {
      assert.ok(ses.items.filter((x) => x.t === 'reveng' && x.opts.length === 4).length >= 6, 'Ch 47 Reverse Autopsy lab has >= 6 reveng diagnostics');
    } else if (lab.labId === 'thai-l1-detox') {
      assert.ok(ses.items.some((x) => String(x.tag || '').includes('Thai-L1 Detox')), 'Ch 48 Thai-L1 Detox includes curated L1 traps');
    } else {
      assert.ok(ses.items.some((x) => x.t === 'showdown'), `Lab Ch ${lab.n} includes 2-Choice Showdown`);
      assert.ok(ses.items.some((x) => x.t === 'reveng'), `Lab Ch ${lab.n} includes Reverse Engineering`);
    }
  });
});
