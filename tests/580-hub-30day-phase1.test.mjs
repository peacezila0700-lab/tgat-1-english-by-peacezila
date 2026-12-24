import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const ROOT = process.cwd();

function loadPhase1Env() {
  const store = new Map();
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear()
  };
  const noopEl = () => ({
    innerHTML: '',
    textContent: '',
    value: '',
    style: {},
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute() {},
    removeAttribute() {},
    getAttribute() { return ''; },
    appendChild() {},
    remove() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {}
  });
  const docEl = noopEl();
  const document = {
    readyState: 'complete',
    documentElement: docEl,
    body: noopEl(),
    head: noopEl(),
    getElementById() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement() { return noopEl(); },
    addEventListener() {}
  };

  const ctx = {
    window: null,
    globalThis: null,
    document,
    localStorage,
    STUDIO_VSTATE: { items: {} },
    studioSaveVState: () => {},
    studioCloseModal: () => {},
    setTimeout: () => 0,
    clearTimeout: () => {},
    setInterval: () => 0,
    clearInterval: () => {},
    scrollTo: () => {},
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
    Promise,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    encodeURIComponent,
    decodeURIComponent,
    addEventListener: () => {}
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(
    'Array.prototype.__fy=function(){const a=this.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;};',
    ctx
  );

  const loadScript = (rel) => {
    vm.runInContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), ctx, { filename: rel });
  };

  loadScript('data.js');
  loadScript('data-vocab.js');
  loadScript('data-senses.js');
  loadScript('data-vault.js');
  ctx.STUDIO_DATA = ctx.__TGAT1_DATA.studio;

  if (ctx.__TGAT1_DATA.vault && Array.isArray(ctx.__TGAT1_DATA.vault[0]) && Array.isArray(ctx.__TGAT1_DATA.vault[1])) {
    const FIELDS = ['id', 'set', 'category', 'kind', 'section', 'prompt', 'context', 'options', 'answer', 'explanation', 'hint', 'topic', 'difficulty'];
    const pool = ctx.__TGAT1_DATA.vault[0];
    ctx.VLT_BANK = ctx.__TGAT1_DATA.vault[1].map((row) => {
      const q = {};
      for (let i = 0; i < FIELDS.length; i++) {
        const v = row[i];
        q[FIELDS[i]] = Array.isArray(v)
          ? v.map((x) => pool[x])
          : (typeof v === 'number' && ['set', 'answer', 'difficulty'].includes(FIELDS[i]) ? v : pool[v]);
      }
      return q;
    });
  }
  ctx.VLT_get = (id) => (ctx.VLT_BANK || []).find((x) => x.id === id) || ctx.VLT_BANK[0];
  ctx.VLT_ensureBank = () => Promise.resolve(ctx.VLT_BANK || []);

  loadScript('learning-hub-curriculum.js');
  loadScript('learning-path-data.js');
  loadScript('learning-hub-data.js');
  loadScript('structure-extra.js');
  loadScript('reading-extended.js');
  loadScript('speaking-idioms.js');
  loadScript('sight-context.js');
  loadScript('learn/hub-optimizer.js');
  loadScript('learn/exam-pack-v56.js');
  loadScript('learn/content-v58-pack.js');
  loadScript('learn/hub-curriculum-v57.js');
  loadScript('learning-hub.js');

  return { ctx, V: ctx.TGAT1HubV57, H: ctx.TGAT1Hub, store };
}

test('Phase 1: 30-Day Blueprint & 2-hour daily pacing retain 100% of resources', () => {
  const { ctx, V } = loadPhase1Env();
  assert.equal(V.TOTAL_CHAPTERS, 30);
  assert.equal(V.PASS_DAY_PCT, 75);

  const all = V.getAllChapters(ctx);
  assert.equal(all.length, 30);

  const phaseCounts = { w1: 0, w2: 0, w3: 0, w4: 0 };
  const bosses = [];
  const coreUnits = new Set();
  const labIds = new Set();

  for (const ch of all) {
    phaseCounts[ch.worldId]++;
    if (ch.isBoss) bosses.push(ch.n);
    assert.equal(ch.dailyMinutes, 120, `Day ${ch.n} plans 120 min/day`);
    assert.equal(ch.dailyBlocks.length, 4, `Day ${ch.n} has 4 daily study blocks`);
    const blockSum = ch.dailyBlocks.reduce((s, b) => s + Number(b.mins || b.minutes || 0), 0);
    assert.equal(blockSum, 120, `Day ${ch.n} dailyBlocks sum to 120 mins (got ${blockSum})`);
    ch.coreUnits.forEach((cu) => coreUnits.add(cu));
    (ch.labIds || []).forEach((id) => labIds.add(id));
  }

  assert.deepEqual(phaseCounts, { w1: 7, w2: 8, w3: 7, w4: 8 });
  assert.deepEqual(bosses, [7, 15, 22, 30]);
  assert.equal(all[28].isRepairDay, true, 'Day 29 is marked as Repair Day');
  assert.equal(coreUnits.size, 36, 'All 36 coreUnits mapped');
  assert.equal(labIds.size, Object.keys(V.LAB_SPECS).length, 'All 14 LAB_SPECS integrated');

  const tierRank = { S: 0, A: 1, B: 2, C: 3 };
  const avgTier = (ids) => {
    const list = all.filter((c) => ids.includes(c.n));
    return list.reduce((s, c) => s + (tierRank[c.vocabTier] ?? 0), 0) / list.length;
  };
  assert.ok(avgTier([1, 2, 3, 4, 5, 6, 7]) < avgTier([23, 24, 25, 26, 27, 28, 29, 30]), 'Vocab tier ramps S→A→B→C from Phase 1 to Phase 4');

  const seenPassages = new Set();
  for (const ch of all) {
    V.getPassagesForChapter(ch.n, ctx).forEach((p) => seenPassages.add(p.id));
  }
  assert.equal(seenPassages.size, 32, 'All 32 unique reading passages covered');
});

test('Phase 1: Sequential Day Unlock & 1-3 Star Rating (>=75% pass, stars never downgrade)', () => {
  const { V } = loadPhase1Env();
  assert.equal(V.isDayUnlocked(1, {}), true, 'Day 1 is always unlocked');
  assert.equal(V.isDayUnlocked(2, {}), false, 'Day 2 starts locked');

  const fail = V.recordDayAttempt(1, 70);
  assert.equal(fail.stars, 0);
  assert.equal(fail.passed, false);
  assert.equal(V.isDayUnlocked(2, {}), false, 'Day 2 stays locked below 75%');

  const p1 = V.recordDayAttempt(1, 75);
  assert.equal(p1.stars, 1);
  assert.equal(p1.passed, true);
  assert.equal(V.isDayUnlocked(2, {}), true, 'Day 2 unlocks at 75%');
  assert.equal(V.isDayUnlocked(3, {}), false, 'Day 3 stays locked until Day 2 passes');

  const p2 = V.recordDayAttempt(1, 85);
  assert.equal(p2.stars, 2);
  const p3 = V.recordDayAttempt(1, 96);
  assert.equal(p3.stars, 3);
  const lowerRetry = V.recordDayAttempt(1, 80);
  assert.equal(lowerRetry.stars, 3, 'Best star rating never downgrades on lower retry');
  assert.equal(V.getDayProgress(1, {}).bestPct, 96);

  // Legacy coreUnit completion unlocks Day 2
  const { V: V2 } = loadPhase1Env();
  assert.equal(V2.isDayUnlocked(2, { 1: { st: 'done' } }), true, 'Legacy completed unit 1 unlocks Day 2');
});

test('Phase 1: Stealth Spiral Weaving v2 resurfaces missed concepts and words in D+1/D+2 without 2*DAY wait', () => {
  const { ctx, H } = loadPhase1Env();
  const sampleWordObj = (ctx.STUDIO_DATA.words || []).find((w) => w && w.w && /^[a-z]+$/i.test(w.w)) || { w: 'important' };
  const sampleWord = String(sampleWordObj.w).toLowerCase();

  // Record a concept miss & a word miss on Day 1
  H.__test.weaveAdd('tc.word-form', 1, true);
  H.__test.weaveAdd('w:' + sampleWord, 1, true);

  // Same-day must NOT immediately repeat newly added items
  const sameDayConcept = H.__test.weaveFor(1);
  const sameDayTotal = Object.values(sameDayConcept).reduce((s, arr) => s + arr.length, 0);
  assert.equal(sameDayTotal, 0, 'Same-day weaveFor(1) skips items just added on Day 1');
  assert.equal(H.__test.weaveWordsFor(1).length, 0, 'Same-day weaveWordsFor(1) skips word just added on Day 1');

  // Next day (Day 2) MUST immediately resurface silently with NO 2*DAY elapsed
  const day2Concept = H.__test.weaveFor(2);
  const day2Items = Object.values(day2Concept).flat();
  assert.ok(day2Items.length >= 1, 'Concept miss on Day 1 resurfaces immediately on Day 2');
  assert.ok(day2Items.every((it) => it.stealth === true), 'Woven items are tagged stealth: true');

  const day2Words = H.__test.weaveWordsFor(2);
  assert.ok(day2Words.some((w) => String(w.w).toLowerCase() === sampleWord), 'Missed word resurfaces on Day 2');

  // Verify settling after 2 correct answers deletes entry; missing again reschedules
  H.__test.weaveSettle('tc.word-form', true);
  assert.ok(H.state().weave['tc.word-form'], 'Still queued after 1 correct');
  H.__test.weaveSettle('tc.word-form', false);
  assert.equal(H.state().weave['tc.word-form'].ok, 0, 'Miss resets streak');
  H.__test.weaveSettle('tc.word-form', true);
  H.__test.weaveSettle('tc.word-form', true);
  assert.equal(H.state().weave['tc.word-form'], undefined, '2 correct answers settle & delete from weave pool');

  // External helper recordStealthMiss + getStealthWeavePool
  H.recordStealthMiss('s.agree', false, sampleWord);
  const pool = H.getStealthWeavePool(2);
  assert.ok(pool && typeof pool === 'object', 'getStealthWeavePool returns pool snapshot');
  assert.ok(H.state().weave['s.agree'], 'recordStealthMiss stores concept miss');
});

test('Phase 1: Streak Freeze starts with 2 shields and bridges up to 2 distinct missed dates', () => {
  const { V } = loadPhase1Env();
  const init = V.getStreakFreezeInfo();
  assert.equal(init.left, 2);
  assert.equal(init.max, 2);

  assert.equal(V.consumeStreakFreeze('2026-12-20'), true);
  assert.equal(V.getStreakFreezeInfo().left, 1);
  // Idempotent on same date
  assert.equal(V.consumeStreakFreeze('2026-12-20'), true);
  assert.equal(V.getStreakFreezeInfo().left, 1);

  assert.equal(V.consumeStreakFreeze('2026-12-22'), true);
  assert.equal(V.getStreakFreezeInfo().left, 0);

  assert.equal(V.consumeStreakFreeze('2026-12-24'), false, 'Cannot consume beyond 2 shields');
});

test('Phase 1: Unified closed-by-default Exam Helper drawer & certificate API across all runners', () => {
  const runners = ['learn/exam-pack-v56.js', 'learn/hub-labs.js', 'learn/hub-v57-ui.js', 'learning-hub.js'];
  for (const rel of runners) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.match(src, /<details class="hc-tools lh-tools-fold(?:\s|")/, `${rel} renders unified <details class="hc-tools lh-tools-fold">`);
    assert.equal(/<details class="hc-tools lh-tools-fold[^"]*"\s+open(?:\s|>)/.test(src), false, `${rel} does not hardcode open on helper drawer`);
  }
  const { H } = loadPhase1Env();
  assert.equal(typeof H.openCertificate, 'function', 'TGAT1Hub.openCertificate is exposed');
});
