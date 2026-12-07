import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const logic = require('../learn/studio-core-logic.js');

test('filterSprintPool drops long reading passages and keeps short qr/tc reflex items', () => {
  const shortQr = { id: 'q1', category: 'qr', context: 'A: Mind if I sit here? B: ______' };
  const shortTc = { id: 'q2', category: 'tc', context: 'She decided ______ earlier than usual.' };
  const longRc = { id: 'q3', category: 'rc', context: 'Paragraph '.repeat(45) };
  const longTc = { id: 'q4', category: 'tc', context: 'Word '.repeat(65) };

  const mixed = Array.from({ length: 12 }, (_, i) =>
    i % 2 === 0 ? { ...shortQr, id: 'qr' + i } : { ...shortTc, id: 'tc' + i }
  ).concat([longRc, longTc]);

  const out = logic.filterSprintPool(mixed);
  assert.equal(out.length, 12);
  assert.ok(out.every((q) => q.category !== 'rc' && q.context.length <= 240));
});

test('computeMockPacing tracks Speaking vs Reading parts and pace alerts', () => {
  const ahead = logic.computeMockPacing({
    answered: 15,
    total: 60,
    elapsedSec: 600,
    totalSec: 3600,
    currentIdx: 14,
    currentCat: 'qr'
  });
  assert.equal(ahead.partLabel, 'Part I Speaking');
  assert.equal(ahead.paceStatus, 'ahead');
  assert.equal(ahead.pct, 25);

  const behind = logic.computeMockPacing({
    answered: 31,
    total: 60,
    elapsedSec: 2700,
    totalSec: 3600,
    currentIdx: 35,
    currentCat: 'rc'
  });
  assert.equal(behind.partLabel, 'Part II Reading');
  assert.equal(behind.paceStatus, 'behind');
});

test('formatIslandClock formats MM:SS and escalates danger/warn thresholds', () => {
  assert.deepEqual(logic.formatIslandClock(1500, false), { text: '25:00', tone: 'normal', sec: 1500 });
  assert.equal(logic.formatIslandClock(240, false).tone, 'warn');
  assert.equal(logic.formatIslandClock(45, false).tone, 'danger');
  assert.equal(logic.formatIslandClock(25, true).tone, 'warn');
  assert.equal(logic.formatIslandClock(10, true).tone, 'danger');
});

test('simulateTgatScore accurately weights 50% Speaking + 50% Reading out of 100', () => {
  const s = logic.simulateTgatScore({ speakCorrect: 24, readCorrect: 18, targetScore: 80 });
  assert.equal(s.speakPts, 40);
  assert.equal(s.readPts, 30);
  assert.equal(s.total, 70);
  assert.equal(s.gap, 10);
  assert.equal(s.reached, false);
  assert.ok(s.neededQ >= 6);
});

test('buildCramPlan prioritizes missed questions and weakest TGAT1 part', () => {
  const plan = logic.buildCramPlan({
    missedCount: 14,
    dueCount: 22,
    daysLeft: 6,
    partStats: [
      { key: 'qr', label: 'Speaking', acc: 72, total: 20 },
      { key: 'rc', label: 'Reading', acc: 54, total: 15 }
    ]
  });
  assert.equal(plan[0].action, 'vault-missed');
  assert.ok(plan[1].title.includes('Reading'));
});

test('pickPosMatchedDistractors prefers matching suffix/POS profile', () => {
  const item = { w: 'carefully', pos: 'adv' };
  const all = [
    { w: 'quickly', pos: 'adv' },
    { w: 'silently', pos: 'adv' },
    { w: 'clearly', pos: 'adv' },
    { w: 'apple', pos: 'noun' },
    { w: 'decision', pos: 'noun' }
  ];
  const picked = logic.pickPosMatchedDistractors(item, all, 'adv', 3);
  assert.equal(picked.length, 3);
  assert.ok(picked.every((x) => x.w.endsWith('ly')));
});

test('buildPicPool combines inline emoji items and TGAT1_WORD_PICS WebP entries', () => {
  const words = [{ w: 'abandon' }, { w: 'zebra' }, { w: 'happy' }];
  const pool = logic.buildPicPool(words, { happy: '😊' }, { abandon: 'v101' });
  assert.equal(pool.length, 2);
  assert.equal(pool[0].picCode, 'v101');
  assert.equal(pool[1].emoji, '😊');
});

test('TGAT1_STRUCTURE_EXTRA + exam-pack-v56 yields 588 items across 27 tc/qr/rc families', () => {
  const ctx = { window: { addEventListener: () => {} }, document: { addEventListener: () => {} } };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.resolve('structure-extra.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.resolve('learn/exam-pack-v56.js'), 'utf8'), ctx);
  const bank = ctx.window.TGAT1_STRUCTURE_EXTRA;
  assert.ok(bank);
  assert.equal(bank.items.length, 588);
  assert.equal(Object.keys(bank.byFamily).length, 27);
  assert.ok(Object.keys(bank.byFamily).some((k) => k.startsWith('qr.')));
  assert.ok(Object.keys(bank.byFamily).some((k) => k.startsWith('rc.')));
});

test('pickArticle handles vowel sounds, silent-h, acronyms, and consonant-sound u/eu', () => {
  assert.equal(logic.pickArticle('hour'), 'an');
  assert.equal(logic.pickArticle('honest answer'), 'an');
  assert.equal(logic.pickArticle('AI-powered system'), 'an');
  assert.equal(logic.pickArticle('abrupt change'), 'an');
  assert.equal(logic.pickArticle('university campus'), 'a');
  assert.equal(logic.pickArticle('useful method'), 'a');
  assert.equal(logic.pickArticle('European standard'), 'a');
  assert.equal(logic.pickArticle('practical plan'), 'a');
});

test('classifyExampleCategory routes daily, exam, and idiom sentences deterministically', () => {
  assert.equal(logic.classifyExampleCategory({ en: 'The university committee announced a new academic policy.', tag: 'คลังข้อสอบ TGAT1' }), 'exam');
  assert.equal(logic.classifyExampleCategory({ en: 'You can rely on her whenever things get tough.', tag: 'คู่คำที่พบบ่อย' }), 'idiom');
  assert.equal(logic.classifyExampleCategory({ en: 'My roommate made coffee before our morning walk.', tag: 'ตัวอย่างในชีวิตประจำวัน' }), 'daily');
});

test('synthesizeMemorySentences guarantees >=10 bilingual sentences & >=2 per category across ALL vocab entries', () => {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.resolve('data-vocab.js'), 'utf8'), ctx);
  const words = (ctx.window.__TGAT1_DATA && ctx.window.__TGAT1_DATA.studio && ctx.window.__TGAT1_DATA.studio.words) || [];
  assert.ok(words.length > 3500, 'Expected full vocab corpus to load');

  let checked = 0;
  for (const w of words) {
    const existing = w.ex
      ? [{ en: w.ex, th: w.exTh || '', tag: 'ตัวอย่างจากการ์ดคำศัพท์', onCard: true }]
      : [];
    const out = logic.synthesizeMemorySentences({
      word: w.w,
      pos: w.pos,
      th: w.th,
      collocations: w.collocations || [],
      synonyms: w.synonymsV12 || [],
      existing,
      targetCount: 10
    });
    assert.ok(out.length >= 10, `Word "${w.w}" only got ${out.length} sentences`);
    const cats = { daily: 0, exam: 0, idiom: 0 };
    for (const s of out) {
      assert.ok(s.en && s.en.length >= 10, `Short/empty en for "${w.w}"`);
      assert.ok(!/undefined|null|NaN/.test(s.en), `Broken token in en for "${w.w}": ${s.en}`);
      assert.ok(s.th && s.th.length >= 4 && !/undefined|null/.test(s.th), `Broken th for "${w.w}": ${s.th}`);
      assert.ok(cats[s.cat] !== undefined, `Unknown cat "${s.cat}" for "${w.w}"`);
      cats[s.cat]++;
    }
    assert.ok(cats.daily >= 2 && cats.exam >= 2 && cats.idiom >= 2,
      `Imbalanced categories for "${w.w}": ${JSON.stringify(cats)}`);
    checked++;
  }
  assert.equal(checked, words.length);
});

test('buildClozeOptions masks target word cleanly and creates 4 unique POS-matched options deterministically', () => {
  const vocabPool = [
    { w: 'abolish', pos: 'v' },
    { w: 'maintain', pos: 'v' },
    { w: 'consider', pos: 'v' },
    { w: 'expand', pos: 'v' },
    { w: 'reduce', pos: 'v' },
    { w: 'policy', pos: 'n' }
  ];
  const res1 = logic.buildClozeOptions({
    sentence: 'The committee decided to abolish outdated fees before next semester.',
    word: 'abolish',
    forms: ['abolish', 'abolishes', 'abolished', 'abolishing'],
    vocabPool,
    pos: 'v',
    seed: 2
  });
  const res2 = logic.buildClozeOptions({
    sentence: 'The committee decided to abolish outdated fees before next semester.',
    word: 'abolish',
    forms: ['abolish', 'abolishes', 'abolished', 'abolishing'],
    vocabPool,
    pos: 'v',
    seed: 2
  });
  assert.deepEqual(res1, res2);
  assert.ok(res1.masked.includes('________'));
  assert.ok(!res1.masked.toLowerCase().includes('abolish'));
  assert.equal(res1.options.length, 4);
  assert.equal(new Set(res1.options.map((x) => x.toLowerCase())).size, 4);
  assert.equal(res1.options[res1.answerIndex], res1.answerText);
  assert.equal(res1.answerText, 'abolish');
});

test('A1_B2_BRIDGE_PACK, full-corpus polysemy upgrade, and TGAT1_CORPUS_DRILL cover 720+ bridge items and 9,500+ TGAT1 questions', () => {
  const ctx = { window: { addEventListener: () => {} }, document: { addEventListener: () => {} } };
  ctx.window.window = ctx.window;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.resolve('data.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.resolve('data-vocab.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.resolve('data-senses.js'), 'utf8'), ctx);
  ctx.window.STUDIO_DATA = ctx.window.__TGAT1_DATA.studio;
  vm.runInContext(fs.readFileSync(path.resolve('learn/exam-pack-v56.js'), 'utf8'), ctx);

  const pack = ctx.window.TGAT1_EXAM_PACK_V56;
  assert.ok(pack && Array.isArray(pack.bridgePack));
  assert.ok(pack.bridgePack.length >= 250, `Expected >=250 curated bridge items, got ${pack.bridgePack.length}`);
  assert.ok(pack.confusedPairs.length >= 34, `Expected >=34 confused pairs, got ${pack.confusedPairs.length}`);

  pack.mergeVocabBoost();
  const words = ctx.window.STUDIO_DATA.words;
  const phrases = ctx.window.STUDIO_DATA.phrases;
  const bridgeWords = words.filter((x) => x && x.bridgeCore);
  assert.ok(bridgeWords.length >= 700, `Expected >=700 bridgeCore items, got ${bridgeWords.length}`);

  const multiSenseWords = words.filter((x) => x && Array.isArray(x.senses) && x.senses.length >= 2);
  const clarityWords = words.filter((x) => x && x.clarityNote && x.clarityNote.length >= 15);
  assert.ok(multiSenseWords.length >= 380, `Expected >=380 authentic multi-sense words, got ${multiSenseWords.length}`);
  assert.ok(clarityWords.length >= 1300, `Expected >=1300 clarityNote words, got ${clarityWords.length}`);

  for (const w of bridgeWords) {
    assert.ok(w.clarityNote && w.clarityNote.length >= 15, `Missing clarityNote for "${w.w}"`);
    assert.ok(Array.isArray(w.senses) && w.senses.length >= 1, `Expected >=1 authentic sense for "${w.w}"`);
    assert.ok(['polysemy', 'nuance', 'phrasal', 'frame'].includes(w.bridgeGroup), `Invalid bridgeGroup for "${w.w}"`);
  }

  const drill = ctx.window.TGAT1_CORPUS_DRILL;
  assert.ok(drill && typeof drill.stats === 'function' && typeof drill.buildQuestionForItem === 'function');
  const stats = drill.stats();
  assert.ok(stats.totalQuestionsCapacity >= 9500, `Expected >=9500 question capacity, got ${stats.totalQuestionsCapacity}`);

  const sampleWord = words.find((x) => x.w === 'subject') || bridgeWords[0];
  const samplePhrase = phrases.find((x) => /in light of/i.test(x.w)) || phrases[0];
  const qCloze = drill.buildQuestionForItem(sampleWord, 'cloze', 3);
  const qMeaning = drill.buildQuestionForItem(samplePhrase, 'meaning', 5);

  assert.equal(qCloze.kind, 'cloze');
  assert.equal(qCloze.options.length, 4);
  assert.equal(new Set(qCloze.options.map((x) => String(x).toLowerCase())).size, 4);
  assert.ok(qCloze.context.includes('________'));
  assert.equal(qCloze.options[qCloze.answer], sampleWord.w);

  assert.equal(qMeaning.kind, 'meaning');
  assert.equal(qMeaning.options.length, 4);
  assert.equal(qMeaning.optionMeta.length, 4);
  assert.ok(qMeaning.answer >= 0 && qMeaning.answer < 4);
});

test('6. Cross-System Linkage: Learning Hub 36 Chapters, Mini-Games (V/EX), Word Sprint 7 Modes & Speaking Phrasal Mode', () => {
  const doc = {
    readyState: 'complete',
    documentElement: { getAttribute: () => '' },
    getElementById: () => null,
    querySelector: () => null,
    addEventListener: () => {}
  };
  const win = {
    document: doc,
    V: [['book', 'หนังสือ', 'n', 'S']],
    addEventListener: () => {},
    localStorage: { getItem: () => null, setItem: () => {} }
  };
  win.window = win;
  const ctx = win;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.resolve('data.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.resolve('data-vocab.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.resolve('data-senses.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.resolve('learning-path-data.js'), 'utf8'), ctx);
  ctx.STUDIO_DATA = ctx.__TGAT1_DATA.studio;
  vm.runInContext(fs.readFileSync(path.resolve('learn/exam-pack-v56.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.resolve('games/word-sprint.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.resolve('learn/speaking-trainer.js'), 'utf8'), ctx);

  ctx.TGAT1_EXAM_PACK_V56.mergeVocabBoost();

  // 1. Legacy mini-game array V synced with full words + phrases (deduplicated)
  assert.ok(ctx.V.length >= 4500, `Expected legacy V array >= 4500 items, got ${ctx.V.length}`);

  // 2. All 36 chapters in TGAT1_PATH_DATA linked with bridgeByCat & linkedPhrases
  const pd = ctx.TGAT1_PATH_DATA;
  assert.ok(pd && Array.isArray(pd.chapters) && pd.chapters.length === 36);
  for (let i = 0; i < 36; i++) {
    const ch = pd.chapters[i];
    assert.ok(ch.bridgeByCat && ch.bridgeByCat.polysemy.length >= 4, `Chapter ${i + 1} missing polysemy bridge words`);
    assert.ok(ch.bridgeByCat.phrasal.length >= 4, `Chapter ${i + 1} missing phrasal bridge words`);
    assert.ok(ch.bridgeByCat.frame.length >= 3, `Chapter ${i + 1} missing connector/frame bridge words`);
    assert.ok(Array.isArray(ch.linkedPhrases) && ch.linkedPhrases.length >= 8, `Chapter ${i + 1} missing linkedPhrases`);
  }

  // 3. Chapter Corpus box & drill builder
  const drill = ctx.TGAT1_CORPUS_DRILL;
  const ch1 = drill.getChapterCorpus(1);
  assert.ok(ch1.all.length >= 25, `Expected chapter 1 corpus >= 25 items, got ${ch1.all.length}`);
  const boxHtml = drill.renderChapterHubBox(1);
  assert.ok(boxHtml.includes('data-chapter-corpus-box="1"') && boxHtml.includes('TGAT1_CORPUS_DRILL.startChapter'));

  // 4. Word Sprint 7 categorized modes & expanded pool
  const ws = ctx.TGAT1WordSprint;
  assert.ok(ws && Array.isArray(ws.modes) && ws.modes.includes('bridge') && ws.modes.includes('phrasal') && ws.modes.includes('conn'));
  assert.ok(ws.poolCount() >= 500, `Expected WordSprint poolCount >= 500, got ${ws.poolCount()}`);

  // 5. Speaking Trainer 5th mode (Phrasal Verbs & Conversational Frames)
  const spk = ctx.TGAT1SpeakingTrainer;
  assert.ok(spk && spk.modes.some((m) => m.id === 'phrasal'));
  const phrQs = spk.buildPhrasalFramePool();
  assert.equal(phrQs.length, 12);
  assert.equal(phrQs[0].options.length, 4);
});

test('7. Hub Optimizer: 3-Phase CEFR Ladder, 4-Stage Mastery Depth, Fuzzy Detector, Pre-Check, Boss Reviews & Weak-Point Router', () => {
  const store = {};
  const win = {
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    STUDIO_VSTATE: { items: {} },
    studioSaveVState: () => {},
    addEventListener: () => {}
  };
  win.window = win;
  vm.createContext(win);
  vm.runInContext(fs.readFileSync(path.resolve('learn/hub-optimizer.js'), 'utf8'), win);
  const opt = win.TGAT1HubOpt;
  assert.ok(opt);

  // 1) 3-Phase CEFR Difficulty Ladder
  assert.equal(opt.getChapterPhase(1).phase, 1);
  assert.equal(opt.getChapterPhase(12).cefr, 'A1–A2+');
  assert.equal(opt.getChapterPhase(13).phase, 2);
  assert.equal(opt.getChapterPhase(24).cefr, 'B1');
  assert.equal(opt.getChapterPhase(25).phase, 3);
  assert.equal(opt.getChapterPhase(36).cefr, 'B1+–B2');

  // 2) 4-Stage Mastery Depth transitions (Nation's Receptive -> Productive)
  const hubWords = {
    book: { n: 1, k: 0, iv: 0 },
    charge: { n: 2, k: 1, iv: 1 },
    subject: { n: 3, k: 2, iv: 3 },
    address: { n: 5, k: 5, iv: 7 }
  };
  assert.equal(opt.getWordMasteryStage('unseen', hubWords, {}, {}).stage, 0);
  assert.equal(opt.getWordMasteryStage('book', hubWords, {}, {}).stage, 1);
  assert.equal(opt.getWordMasteryStage('charge', hubWords, {}, {}).stage, 2);
  assert.equal(opt.getWordMasteryStage('subject', hubWords, {}, {}).stage, 3);
  assert.equal(opt.getWordMasteryStage('address', hubWords, {}, {}).stage, 4);

  // Adaptive question specs match mastery stage
  assert.equal(opt.pickAdaptiveQuestionSpec('book', 1, { hubWords, vItems: {}, fuzzyMap: {} }).kind, 'meaning');
  assert.equal(opt.pickAdaptiveQuestionSpec('charge', 2, { hubWords, vItems: {}, fuzzyMap: {} }).senseIdx, 1);
  assert.equal(opt.pickAdaptiveQuestionSpec('subject', 2, { hubWords, vItems: {}, fuzzyMap: {} }).kind, 'cloze');
  assert.equal(opt.pickAdaptiveQuestionSpec('address', 3, { hubWords, vItems: {}, fuzzyMap: {} }).hardTrap, true);

  // 3) Fuzzy ("คุ้นแต่ไม่ชัวร์") Detector & Clarity Pass clearing
  opt.markFuzzy('address', 'สับสนความหมาย verb กับ noun');
  assert.equal(opt.isFuzzy('address'), true);
  assert.equal(opt.getWordMasteryStage('address', hubWords, {}).stage, 1); // drops to stage 1 while fuzzy
  const pass1 = opt.recordClarityPass('address', false);
  assert.equal(pass1.cleared, false);
  assert.equal(pass1.remaining, 1);
  const pass2 = opt.recordClarityPass('address', false);
  assert.equal(pass2.cleared, true);
  assert.equal(opt.isFuzzy('address'), false);

  // 4) 15-Second Pre-Check persistence & SRS sync
  let syncedCalls = [];
  win.TGAT1Hub = {
    syncExternalResult: (p) => { syncedCalls.push(p); return true; }
  };
  const savedPre = opt.saveChapterPreCheck(1, ['book', 'charge'], ['subject']);
  assert.deepEqual(Array.from(savedPre.known), ['book', 'charge']);
  assert.deepEqual(Array.from(savedPre.fuzzy), ['subject']);
  assert.equal(opt.isFuzzy('subject'), true);
  assert.equal(win.STUDIO_VSTATE.items.book.status, 'known');
  assert.equal(syncedCalls.length, 2);
  assert.equal(syncedCalls[0].prechecked, true);

  // 5) 6 Milestone Spiral Boss Reviews
  const blocksBefore = opt.getBossBlocks({ unit: 6, units: { 1: { st: 'done' }, 2: { st: 'done' }, 3: { st: 'done' } } });
  assert.equal(blocksBefore.length, 6);
  assert.equal(blocksBefore[0].recommended, true);
  const bFail = opt.saveBossResult(1, 12, 20);
  assert.equal(bFail.passed, false);
  assert.equal(bFail.bestPct, 60);
  const bPass = opt.saveBossResult(1, 16, 20);
  assert.equal(bPass.passed, true);
  assert.equal(bPass.bestPct, 80);

  // 6) Adaptive Weak-Point Auto-Router
  const routeConn = opt.computeWeakPointRoute({
    unit: 5,
    errors: { e1: { c: 'tc.connector', wrong: 4, type: 'misconception' } },
    concepts: {}
  }, 0);
  assert.equal(routeConn.priority, 'weak-connector');
  assert.equal(routeConn.args[0], 'frame');

  const routeFuzzy = opt.computeWeakPointRoute({ unit: 5, errors: {}, concepts: {} }, 4);
  assert.equal(routeFuzzy.priority, 'fuzzy');
  assert.equal(routeFuzzy.fn, 'TGAT1_CORPUS_DRILL.startFuzzy');

  // 7) Memoized Corpus Index Cache returns identical reference on repeated calls
  const sampleW = [
    { w: 'book', cefr: 'A1', bridgeCore: true, bridgeGroup: 'polysemy' },
    { w: 'subject', cefr: 'B2', bridgeCore: true, bridgeGroup: 'polysemy' }
  ];
  const sampleP = [{ w: 'in light of', type: 'connector' }];
  const idx1 = opt.getCorpusIndex(sampleW, sampleP);
  const idx2 = opt.getCorpusIndex(sampleW, sampleP);
  assert.strictEqual(idx1, idx2);
  assert.equal(idx1.phasePoly[1][0].w, 'book');
  assert.equal(idx1.phasePoly[3][0].w, 'subject');
});

test('8. Two-Way Sync, Phase-Progressive Chapters, Clarity Drill & Boss Review Integration', () => {
  const store = {};
  const doc = {
    readyState: 'complete',
    documentElement: { getAttribute: () => '' },
    body: { classList: { toggle: () => {}, remove: () => {}, add: () => {} }, appendChild: () => {} },
    getElementById: () => null,
    querySelector: () => null,
    addEventListener: () => {}
  };
  const win = {
    document: doc,
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    STUDIO_VSTATE: { items: {} },
    studioSaveVState: () => {},
    studioCloseModal: () => {},
    setTimeout: () => 0,
    clearTimeout: () => {},
    console,
    addEventListener: () => {}
  };
  win.window = win;
  vm.createContext(win);
  vm.runInContext('Array.prototype.__fy=function(){const a=this.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;};', win);
  vm.runInContext(fs.readFileSync(path.resolve('data.js'), 'utf8'), win);
  vm.runInContext(fs.readFileSync(path.resolve('data-vocab.js'), 'utf8'), win);
  vm.runInContext(fs.readFileSync(path.resolve('data-senses.js'), 'utf8'), win);
  win.VLT_BANK = [{ id: 'q1', set: 1, category: 'tc.vocab', stem: 'The team ____ the deadline.', options: ['met', 'did', 'took', 'got'], answer: 0, explain: 'meet a deadline' }];
  win.VLT_ensureBank = () => Promise.resolve(win.VLT_BANK);
  vm.runInContext(fs.readFileSync(path.resolve('learning-hub-curriculum.js'), 'utf8'), win);
  vm.runInContext(fs.readFileSync(path.resolve('learning-path-data.js'), 'utf8'), win);
  vm.runInContext(fs.readFileSync(path.resolve('learning-hub-data.js'), 'utf8'), win);
  win.STUDIO_DATA = win.__TGAT1_DATA.studio;
  vm.runInContext(fs.readFileSync(path.resolve('learn/hub-optimizer.js'), 'utf8'), win);
  vm.runInContext(fs.readFileSync(path.resolve('learn/exam-pack-v56.js'), 'utf8'), win);
  vm.runInContext(fs.readFileSync(path.resolve('learning-hub.js'), 'utf8'), win);

  win.TGAT1_EXAM_PACK_V56.mergeVocabBoost();

  // Phase tags stamped on all 36 chapters
  assert.equal(win.TGAT1_PATH_DATA.chapters[0].phase, 1);
  assert.equal(win.TGAT1_PATH_DATA.chapters[14].phase, 2);
  assert.equal(win.TGAT1_PATH_DATA.chapters[30].phase, 3);

  // Two-way sync from external drills updates Learning Hub state, stats, words & errors
  const before = win.TGAT1Hub.state();
  win.TGAT1Hub.syncExternalResult({
    word: 'subject',
    ok: false,
    category: 'tc.vocab',
    selected: 'book',
    answer: 'subject',
    why: 'ในบริบทนี้ subject แปลว่า ขึ้นอยู่กับ/ภายใต้',
    source: 'corpus-drill'
  });
  const after = win.TGAT1Hub.state();
  assert.equal(after.stats.answered, before.stats.answered + 1);
  assert.ok(after.words.subject && after.words.subject.n >= 1);
  assert.ok(Object.keys(after.errors).some((k) => k.includes('subject')));

  // Boss Review & Clarity Drill APIs exposed and runnable
  const drill = win.TGAT1_CORPUS_DRILL;
  assert.equal(typeof drill.startFuzzy, 'function');
  assert.equal(typeof drill.startBoss, 'function');
  assert.equal(typeof drill.toggleFuzzyCurrent, 'function');
  assert.equal(typeof drill.clearFuzzyCurrent, 'function');

  // buildLesson embeds bridge cards into Part 2 without breaking wordCoverage
  const cov = win.TGAT1Hub.wordCoverage();
  assert.equal(cov.failing.length, 0);
  const cards = win.TGAT1Hub.lessonCards(1);
  assert.ok(cards.length >= 25, `Expected chapter 1 lesson cards >= 25, got ${cards.length}`);
  assert.ok(cards.some((c) => c.bridge === true), 'Expected embedded A1-B2 bridge cards in Lesson Part 2');
});




