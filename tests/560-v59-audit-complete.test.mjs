import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();

function makeMockDocument() {
  const mkClassList = () => ({ add() {}, remove() {}, toggle() {}, contains() { return false; } });
  return {
    readyState: 'complete',
    addEventListener() {},
    getElementById() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement() { return { style: {}, setAttribute() {}, appendChild() {}, classList: mkClassList() }; },
    head: { appendChild() {} },
    body: { appendChild() {}, style: {}, classList: mkClassList() },
    documentElement: { setAttribute() {}, getAttribute() { return null; }, dataset: {}, style: { setProperty() {} }, classList: mkClassList() },
  };
}

function createSandbox() {
  const storageMap = new Map();
  const localStorage = {
    getItem(k) { return storageMap.has(k) ? storageMap.get(k) : null; },
    setItem(k, v) { storageMap.set(k, String(v)); },
    removeItem(k) { storageMap.delete(k); },
    clear() { storageMap.clear(); },
  };
  const win = {
    localStorage,
    document: makeMockDocument(),
    addEventListener() {},
    removeEventListener() {},
    setTimeout(fn) { return 0; },
    clearTimeout() {},
    console,
    Date,
    Math,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Map,
    Set,
    Promise,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    encodeURIComponent,
    decodeURIComponent,
    TGAT1_addVocabularyPreHook() {},
    TGAT1_addVocabularyPostHook() {},
    TGAT1_addVocabularyHook() {},
    TGAT1_addHomeHook() {},
    TGAT1_addAnalyticsHook() {},
    TGAT1_addExamHook() {},
    TGAT1_addReadingHook() {},
    studioVTab() {},
    studioVocabTab() {},
    studioUpdateChrome() {},
    studioNav() {},
    studioRender() {},
    studioOpenModal() {},
    STUDIO_PAGE: 'home',
    STUDIO_VTAB: 'words',
    STUDIO_VPAGE: 0,
    STUDIO_VQUERY: '',
    TGAT1_VERSION: { app: 'v58.0.0' },
    navigator: { userAgent: '' },
    location: { hash: '', pathname: '/', search: '' },
    innerWidth: 390,
    innerHeight: 844,
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    dispatchEvent() {},
    CustomEvent: function CustomEvent(type, init) { this.type = type; this.detail = init && init.detail; },
  };
  win.window = win;
  win.self = win;
  win.globalThis = win;
  const ctx = vm.createContext(win);
  function load(relPath) {
    const code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    vm.runInContext(code, ctx, { filename: relPath });
  }
  return { ctx, win, load, localStorage };
}

test('v59 content pack: 100% of phrases and speaking idioms have Thai example translations', () => {
  const { ctx, win, load } = createSandbox();
  load('data.js');
  win.STUDIO_DATA = win.__TGAT1_DATA.studio;
  win.STUDIO_DATA.words = win.STUDIO_DATA.words || [];
  const calCode = fs.readFileSync(path.join(ROOT, 'core/content-audio-lab.js'), 'utf8').split('\n').slice(0, 249).join('\n');
  vm.runInContext(calCode, ctx, { filename: 'core/content-audio-lab.js#content' });
  load('speaking-idioms.js');
  load('learn/grammar-mastery.js');
  load('structure-extra.js');
  load('learn/word-pics-data.js');
  load('learn/content-v58-pack.js');
  load('learn/v59-polish-pack.js');

  const phrases = win.STUDIO_DATA.phrases;
  assert.ok(phrases.length >= 660, `Expected >= 660 phrases, got ${phrases.length}`);
  const missingPhrases = phrases.filter((p) => {
    const th = String(p.exampleTh || p.exTh || p.translation || '').trim();
    return !th || !/[\u0E00-\u0E7F]/.test(th);
  });
  assert.equal(
    missingPhrases.length,
    0,
    `Phrases missing Thai example translation: ${missingPhrases.slice(0, 10).map((x) => x.w || x.p).join(', ')}`
  );

  const idioms = win.TGAT1_IDIOMS.entries;
  assert.equal(idioms.length, 80, 'Expected 80 speaking idioms');
  const missingIdioms = idioms.filter((e) => {
    const qTh = String((e.ex && e.ex.qTh) || e.exTh || '').trim();
    return !qTh || !/[\u0E00-\u0E7F]/.test(qTh);
  });
  assert.equal(
    missingIdioms.length,
    0,
    `Idioms missing Thai dialogue translation: ${missingIdioms.slice(0, 10).map((e) => e.id).join(', ')}`
  );
});

test('v59 content pack: 18 TC passages, >=26 items in all 7 formerly-thin grammar families, and >=255 valid word pics', () => {
  const { win, load } = createSandbox();
  load('data.js');
  win.STUDIO_DATA = win.__TGAT1_DATA.studio;
  win.STUDIO_DATA.words = win.STUDIO_DATA.words || [];
  load('speaking-idioms.js');
  load('learn/grammar-mastery.js');
  load('structure-extra.js');
  load('learn/word-pics-data.js');
  load('learn/v59-polish-pack.js');

  const passages = win.TGAT1GrammarMastery.passages();
  assert.equal(passages.length, 18, `Expected 18 TC passages, got ${passages.length}`);
  for (const p of passages) {
    assert.ok(Array.isArray(p.blanks) && p.blanks.length >= 4, `Passage ${p.id} should have >=4 blanks`);
    if (String(p.id).startsWith('tc-v59-')) {
      assert.equal(p.blanks.length, 5, `v59 passage ${p.id} should have exactly 5 blanks`);
    }
    for (const b of p.blanks) {
      assert.ok(Array.isArray(b.opts) && b.opts.length === 4, `Passage ${p.id} blank ${b.n} needs 4 opts`);
      assert.ok(b.ans >= 0 && b.ans < 4, `Passage ${p.id} blank ${b.n} invalid ans ${b.ans}`);
      assert.ok(/[\u0E00-\u0E7F]/.test(String(b.why || '')), `Passage ${p.id} blank ${b.n} needs Thai explanation`);
    }
  }

  const thinFamilies = [
    'tc.perfect-cont',
    'tc.future-perfect',
    'tc.causative',
    'tc.result-clause',
    'tc.correlative',
    'tc.wish',
    'tc.noun-clause',
  ];
  assert.ok(win.TGAT1_STRUCTURE_EXTRA.items.length >= 530, `Expected >=530 extra grammar items, got ${win.TGAT1_STRUCTURE_EXTRA.items.length}`);
  for (const fam of thinFamilies) {
    const list = win.TGAT1_STRUCTURE_EXTRA.byFamily[fam] || [];
    assert.ok(list.length >= 26, `Family ${fam} should have >=26 items, got ${list.length}`);
  }

  const pics = win.TGAT1_WORD_PICS;
  const keys = Object.keys(pics);
  assert.ok(keys.length >= 255, `Expected >=255 word pics, got ${keys.length}`);
  for (const w of keys) {
    const code = pics[w];
    const fp = path.join(ROOT, 'pics', `${code}.webp`);
    assert.ok(fs.existsSync(fp), `Missing word-pic asset pics/${code}.webp for "${w}"`);
  }
});

test('v59 pure logic: scoreDiagnostic, computeWeaknessSummary, and syncHubMistakeToFlashcard', () => {
  const { win, load, localStorage } = createSandbox();
  load('data.js');
  win.STUDIO_DATA = win.__TGAT1_DATA.studio;
  load('learn/grammar-mastery.js');
  load('structure-extra.js');
  load('learn/v59-polish-pack.js');

  const api = win.TGAT1V59;
  assert.ok(api, 'TGAT1V59 global must exist');
  const qs = api.diagnosticQuestions();
  assert.equal(qs.length, 15, 'Diagnostic must have 15 questions');

  // 1) Low score -> World 1
  const wrongAll = new Array(15).fill(99);
  const lowRes = api.scoreDiagnostic(wrongAll);
  assert.equal(lowRes.correct, 0);
  assert.equal(lowRes.recommendedWorld, 1);

  // 2) Perfect score -> World 5
  const rightAll = qs.map((q) => q.ans);
  const highRes = api.scoreDiagnostic(rightAll);
  assert.equal(highRes.correct, 15);
  assert.equal(highRes.pct, 100);
  assert.equal(highRes.recommendedWorld, 5);

  // 3) Weak Speaking only -> World 2
  const weakSpeak = qs.map((q) => (q.part === 'speaking' ? (q.ans + 1) % 4 : q.ans));
  const spRes = api.scoreDiagnostic(weakSpeak);
  assert.equal(spRes.weakestPart.id, 'speaking');
  assert.equal(spRes.recommendedWorld, 2);

  // 4) Weak TC only -> World 3
  const weakTc = qs.map((q) => (q.part === 'tc' ? (q.ans + 1) % 4 : q.ans));
  const tcRes = api.scoreDiagnostic(weakTc);
  assert.equal(tcRes.weakestPart.id, 'tc');
  assert.equal(tcRes.recommendedWorld, 3);

  // 5) Cross-mock weakness summary
  const mockBank = [
    { id: 'q1', category: 'tc' },
    { id: 'q2', category: 'tc' },
    { id: 'q3', category: 'rc' },
    { id: 'q4', category: 'short' },
  ];
  const mockState = {
    missed: { q1: 3, q2: 2, q3: 1 },
    history: [
      { byCat: { tc: { ok: 2, total: 10 }, rc: { ok: 6, total: 10 }, short: { ok: 9, total: 10 } } },
    ],
  };
  const weak = api.computeWeaknessSummary(mockState, mockBank);
  assert.equal(weak.hasData, true);
  assert.equal(weak.topWeak.length, 2);
  assert.equal(weak.topWeak[0].id, 'tc');
  assert.equal(weak.topWeak[0].missedHits, 5);
  assert.equal(weak.topWeak[1].id, 'rc');

  // 6) Hub -> Flashcard auto-sync
  const ok = api.syncHubMistakeToFlashcard('resilient', localStorage);
  assert.equal(ok, true);
  const saved = JSON.parse(localStorage.getItem('tgat1_studio_vocab_progress_v1'));
  assert.ok(saved && saved.items && saved.items.resilient);
  assert.equal(saved.items.resilient.status, 'again');
  assert.equal(saved.items.resilient.fromHub, true);
  assert.equal(saved.items.resilient.interval, 0);
  assert.ok(saved.items.resilient.due <= Date.now());
});

test('v59 wiring & copy hygiene guards', () => {
  const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const hubSrc = fs.readFileSync(path.join(ROOT, 'learning-hub.js'), 'utf8');
  const moreGamesSrc = fs.readFileSync(path.join(ROOT, 'games/more-games.js'), 'utf8');
  const customSrc = fs.readFileSync(path.join(ROOT, 'custom/custom.js'), 'utf8');
  const v57Src = fs.readFileSync(path.join(ROOT, 'learn/hub-curriculum-v57.js'), 'utf8');

  assert.match(moreGamesSrc, /openDaily:\s*startDaily/, 'more-games.js must alias openDaily');
  assert.match(moreGamesSrc, /openClozeClimb:\s*startClimb/, 'more-games.js must alias openClozeClimb');
  assert.doesNotMatch(appSrc, /TGAT1ClozeSprint\.start"[^>]*data-args="\[60\]"/, 'app.js must not pass [60] to ClozeSprint');
  assert.doesNotMatch(hubSrc, /TGAT1ClozeSprint\.start"[^>]*data-args="\[60\]"/, 'learning-hub.js must not pass [60] to ClozeSprint');
  assert.match(appSrc, /TGAT1WordSprint\.start/, 'app.js Game Hub must expose Word Sprint');
  assert.doesNotMatch(customSrc, /ผู้ช่วย AI/, 'custom.js must use พี่ติว instead of ผู้ช่วย AI');
  assert.doesNotMatch(customSrc, /#FAF6EE|#141820|#000\b/, 'custom.js must not display raw hex codes in UI notes');
  assert.doesNotMatch(v57Src, /['"`]Morph:/, 'hub-curriculum-v57.js must not display internal Morph: labels');
});

test('v60 Background Color Studio, expanded 3D word pics, and tap/render optimizations', () => {
  const customSrc = fs.readFileSync(path.join(ROOT, 'custom/custom.js'), 'utf8');
  const picsSrc = fs.readFileSync(path.join(ROOT, 'learn/word-pics.js'), 'utf8');
  const shellSrc = fs.readFileSync(path.join(ROOT, 'shell/shell.js'), 'utf8');
  const motionSrc = fs.readFileSync(path.join(ROOT, 'shell/motion.js'), 'utf8');
  const learnCss = fs.readFileSync(path.join(ROOT, 'learn/learn.css'), 'utf8');

  // Background color studio controls & CSS tokens
  assert.match(customSrc, /BG_TONES/, 'custom.js defines BG_TONES palette presets');
  assert.match(customSrc, /data-cz-bgcolor/, 'custom.js exposes free color picker input');
  assert.match(customSrc, /cardTint/, 'custom.js supports cardTint customization');
  assert.match(customSrc, /auraStrength/, 'custom.js supports auraStrength customization');
  assert.match(customSrc, /ansWatching/, 'custom.js lazily initializes answer observers');
  assert.match(learnCss, /html\[data-cz-bg\]/, 'learn.css styles custom background color attribute');
  assert.match(learnCss, /touch-action:manipulation/, 'learn.css eliminates mobile double-tap zoom delay');

  // Expanded 3D illustrations to vocab grid & detail modal via shared RenderBus
  assert.match(picsSrc, /\.st-word/, 'word-pics.js decorates vocabulary grid cards');
  assert.match(picsSrc, /wp-mini/, 'word-pics.js renders mini 3D thumbnails on vocab cards');
  assert.match(picsSrc, /TGAT1RenderBus\.onBody/, 'word-pics.js hooks RenderBus body events for modals');

  // Tap & render optimizations without removing animations
  assert.doesNotMatch(shellSrc, /void\s+el\.offsetWidth/, 'shell.js avoids forced layout reflow on dock tap');
  assert.match(shellSrc, /TGAT1RenderBus\.on/, 'shell.js uses shared TGAT1RenderBus');
  assert.match(motionSrc, /TGAT1RenderBus\.on/, 'motion.js uses shared TGAT1RenderBus');
});

