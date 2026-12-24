import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const ROOT = process.cwd();

function loadPhase3Env() {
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
    dataset: {},
    hidden: true,
    style: {},
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute() {},
    removeAttribute() {},
    getAttribute() { return ''; },
    appendChild() {},
    insertBefore() {},
    remove() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {}
  });
  const appEl = noopEl();
  const byId = new Map([['app', appEl], ['studioCrumb', noopEl()], ['studioTitle', noopEl()]]);
  const document = {
    readyState: 'complete',
    documentElement: noopEl(),
    body: noopEl(),
    head: noopEl(),
    getElementById(id) { return byId.get(id) || null; },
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
    STUDIO_PAGE: 'hub',
    STUDIO_VSTATE: { items: {} },
    studioSaveVState: () => {},
    studioCloseModal: () => {},
    studioNav: (p) => { ctx.STUDIO_PAGE = p; },
    studioUpdateChrome: () => {},
    studioToast: () => {},
    say: () => {},
    setTimeout: () => 0,
    clearTimeout: () => {},
    setInterval: () => 0,
    clearInterval: () => {},
    scrollTo: () => {},
    performance: { now: () => 1000 },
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
  loadScript('learn/speaking-30d-pack.js');
  loadScript('learn/hub-curriculum-v57.js');
  loadScript('learn/speaking-trainer.js');
  loadScript('learning-hub.js');
  loadScript('learn/hub-minigames-30d.js');

  return {
    ctx,
    P: ctx.TGAT1Speaking30D,
    ST: ctx.TGAT1SpeakingTrainer,
    V: ctx.TGAT1HubV57,
    H: ctx.TGAT1Hub,
    MG: ctx.TGAT1HubMiniGames,
    appEl
  };
}

test('Phase 3: Speaking 50% pack integrity (10 decoder rules, 12 5-blank dialogues, 36 situational, 24 collocations)', () => {
  const { P } = loadPhase3Env();
  assert.ok(P, 'TGAT1Speaking30D loaded');
  assert.equal(P.RESPONSE_DECODER_RULES.length, 10, '10 golden Thai Speaking decoder rules');
  P.RESPONSE_DECODER_RULES.forEach((r) => {
    assert.ok(r.title && r.trap && r.fix && r.sampleQ && r.rightReply && r.wrongReply && r.why, `Rule ${r.id} complete`);
  });

  assert.equal(P.LONG_DIALOGUES.length, 12, '12 complete 5-blank Long Conversations');
  const seenIds = new Set();
  P.LONG_DIALOGUES.forEach((d) => {
    assert.equal(d.blanks.length, 5, `${d.id} has 5 blanks`);
    for (let k = 1; k <= 5; k++) {
      assert.ok(d.script.includes(`(${k}) ____`), `${d.id} script contains (${k}) ____`);
    }
    d.blanks.forEach((bl) => {
      assert.ok(!seenIds.has(bl.id), `Unique id ${bl.id}`);
      seenIds.add(bl.id);
      assert.ok(String(bl.afterClue || '').trim().length > 5, `${bl.id} has afterClue`);
      assert.ok(String(bl.why || '').trim().length > 5, `${bl.id} has Thai why`);
      assert.equal(bl.opts.length, 4, `${bl.id} has 4 options`);
      assert.equal(new Set(bl.opts.map((o) => o.trim().toLowerCase())).size, 4, `${bl.id} options are unique`);
      assert.ok(bl.ans >= 0 && bl.ans < 4, `${bl.id} valid ans`);
    });
  });

  assert.equal(P.SITUATIONAL_ITEMS.length, 36, '36 situational & trap items');
  assert.equal(P.ACTIVE_COLLOC_ITEMS.length, 24, '24 active collocation items');
  assert.equal(P.allItems.length, 120, 'Total 120 new Speaking 50% items');

  for (const tier of ['S', 'A', 'B', 'C']) {
    assert.equal(P.LONG_DIALOGUES.filter((d) => d.tier === tier).length, 3, `3 long dialogues in Tier ${tier}`);
    assert.equal(P.SITUATIONAL_ITEMS.filter((x) => x.tier === tier).length, 9, `9 situational items in Tier ${tier}`);
    assert.equal(P.ACTIVE_COLLOC_ITEMS.filter((x) => x.tier === tier).length, 6, `6 collocation items in Tier ${tier}`);
  }

  P.SITUATIONAL_ITEMS.concat(P.ACTIVE_COLLOC_ITEMS).forEach((it) => {
    assert.ok(!seenIds.has(it.id), `Unique id ${it.id}`);
    seenIds.add(it.id);
    assert.equal(it.opts.length, 4, `${it.id} has 4 options`);
    assert.equal(new Set(it.opts.map((o) => o.trim().toLowerCase())).size, 4, `${it.id} unique options`);
    assert.ok(it.ans >= 0 && it.ans < 4, `${it.id} valid ans`);
    assert.ok(it.dayTarget >= 1 && it.dayTarget <= 30, `${it.id} dayTarget in 1..30`);
  });
  assert.equal(seenIds.size, 120, 'All 120 IDs globally unique');

  const drawer0 = P.renderDecoderDrawerHtml(0);
  const drawer1 = P.renderDecoderDrawerHtml(1);
  assert.ok(drawer0.includes('10 กฎทอง') && drawer1.includes('3 กฎทองประจำวันที่ 1'), 'Decoder drawer renders full & daily views');
});

test('Phase 3: Full 30-day partition holds 2,062 unique written items (600 Mock Sets 11-20 reserved fresh) with monotonic phase ramp & Lab integration', () => {
  const { ctx, V } = loadPhase3Env();
  const inv = V.computeResourceInventory(ctx);
  assert.equal(inv.speaking30dItems, 120, 'Inventory reports 120 Speaking30D items');

  const cov = V.getGlobalCoverageSummary(ctx);
  assert.equal(cov.breakdown.reservedMockQuestions, 600, 'Reserves 600 Qs (Mock Sets 11-20) fresh outside Learning Hub');
  assert.equal(cov.breakdown.reservedMockSets, 10, 'Reserves 10 full 60-min mock sets');
  assert.equal(cov.writtenTotal, 2062, `2,662 - 600 reserved = 2,062 written questions (got ${cov.writtenTotal})`);
  assert.equal(cov.breakdown.speaking30d, 120, 'Breakdown tracks 120 speaking30d items');

  const reservedIds = new Set((ctx.VLT_BANK || []).filter((q) => Number(q.set) >= 11).map((q) => String(q.id)));
  const ids = new Set();
  const pDiff = [0, 0, 0, 0];
  const pCnt = [0, 0, 0, 0];
  for (let u = 1; u <= 30; u++) {
    const pool = V.getChapterWrittenPool(u, ctx);
    assert.ok(pool.filter((x) => x.part === 'speaking').length >= 8, `Day ${u} has >= 8 Speaking Qs`);
    const pi = u <= 7 ? 0 : (u <= 15 ? 1 : (u <= 22 ? 2 : 3));
    pool.forEach((it) => {
      assert.ok(!reservedIds.has(String(it.id)), `No reserved Mock Set 11-20 leaked on Day ${u}: ${it.id}`);
      assert.ok(!ids.has(it.id), `No duplicate id ${it.id}`);
      ids.add(it.id);
      pDiff[pi] += Number(it.diff) || 2;
      pCnt[pi]++;
    });
  }
  assert.equal(ids.size, 2062, 'All 2,062 written IDs are globally unique');
  const avgs = pDiff.map((s, i) => s / pCnt[i]);
  assert.ok(avgs[0] < avgs[1] && avgs[1] < avgs[2] && avgs[2] < avgs[3], `Monotonic ramp (${avgs.map((x) => x.toFixed(2)).join(' < ')})`);

  for (const dayNo of [1, 11, 27]) {
    const lab = V.buildLabSession(dayNo, ctx);
    assert.ok(lab && lab.items.some((it) => it.source === 'speaking30d'), `Speaking Day ${dayNo} lab includes speaking30d items`);
  }
});

test('Phase 3: Upgraded TGAT1SpeakingTrainer has 7 modes, Tier gating, closed helper drawer, elimMode, single .lh-next-dock & Stealth Weave', () => {
  const { ST, H, appEl } = loadPhase3Env();
  assert.equal(ST.modes.length, 7, 'Speaking Trainer ships 7 modes (5 existing + situational + long30)');
  assert.ok(ST.modes.some((m) => m.id === 'situational') && ST.modes.some((m) => m.id === 'long30'));

  ST.open();
  assert.ok(appEl.innerHTML.includes('data-spk30-decoder="0"'), 'Speaking Trainer hub mounts 10-rule decoder drawer');

  ST.startForDay(1, 'situational');
  assert.ok(appEl.innerHTML.includes('hc-tools lh-tools-fold'), 'Closed helper drawer rendered');
  assert.equal(/<details[^>]*lh-tools-fold[^>]*\bopen\b/.test(appEl.innerHTML), false, 'Helper drawer closed by default');
  assert.equal(appEl.innerHTML.includes('lh-next-dock'), false, 'No Next dock before answer');

  // Verify Tier S gating on Day 1
  const sitD1 = ST.buildSituationalPool('S');
  assert.equal(sitD1.length, 12);
  assert.ok(sitD1.every((q) => q.diff === 1), 'Day 1 Tier S situational pool strictly serves diff=1');

  // elimMode toggles .lh-opt-elim without locking
  ST.toggleElimMode();
  ST.answer(0);
  assert.ok(appEl.innerHTML.includes('lh-opt-elim'), 'elimMode applies .lh-opt-elim strikethrough');
  assert.equal(appEl.innerHTML.includes('lh-next-dock'), false, 'elimMode does not lock question');
  ST.toggleElimMode();

  // Answering locks & shows single .lh-next-dock and records stealth miss on wrong answer
  const wrongIdx = 0;
  // Trigger several answers until we record at least one miss or just test directly via long30
  ST.answer(wrongIdx);
  assert.ok(appEl.innerHTML.includes('lh-next-dock'), 'Renders .lh-next-dock after answering');
  assert.equal((appEl.innerHTML.match(/TGAT1SpeakingTrainer\.next/g) || []).length, 1, 'Exactly 1 Next button inside .lh-next-dock');

  const longPool = ST.buildLong30Pool('B');
  assert.equal(longPool.length, 10, 'long30 returns 2 complete 5-blank dialogues (10 items)');
  assert.ok(longPool.every((q) => q.hint && q.hint.length > 5), 'Every long30 blank carries afterClue hint');

  // Trigger a guaranteed miss in situational mode to verify Stealth Weave wiring
  ST.startForDay(2, 'situational');
  const pool2 = ST.buildSituationalPool('S');
  for (let i = 0; i < 4; i++) {
    ST.answer(0);
    ST.next();
  }
  assert.ok(Object.keys(H.state().weave || {}).length >= 1, 'Wrong answers in Speaking Trainer feed Stealth Spiral Weaving v2');
  assert.ok(pool2.length === 12);
});

test('Phase 3: Mini-game enrichment, .lh-opt-elim in bundle.css <= 530KB, sw.js & strict guardrails', () => {
  const { ctx, MG } = loadPhase3Env();
  const dd = MG.buildMiniGameItems('dialogue-director', 1, 10, ctx, { seed: 12 });
  assert.ok(dd.some((it) => it.id.startsWith('dd:s30:')), 'Dialogue Director blends Speaking30D situational items');
  const avf = MG.buildMiniGameItems('active-vocab-forge', 1, 10, ctx, { seed: 12 });
  assert.ok(avf.every((it) => !it.cefr || /^(A1|A2)/.test(it.cefr)), 'Day 1 Tier S Active Vocab Forge remains strictly A1/A2');

  const bundle = fs.readFileSync(path.join(ROOT, 'bundle.css'), 'utf8');
  assert.ok(bundle.includes('.lh-opt-elim'), 'bundle.css includes .lh-opt-elim');
  assert.ok(Buffer.byteLength(bundle, 'utf8') <= 530_000, `bundle.css <= 530,000 bytes (got ${Buffer.byteLength(bundle, 'utf8')})`);

  const packSrc = fs.readFileSync(path.join(ROOT, 'learn/speaking-30d-pack.js'), 'utf8');
  assert.equal(/new\s+(?:W\.|window\.)?MutationObserver\b/.test(packSrc), false, '0 MutationObserver');
  assert.equal(/\bon(click|change|input|keydown|submit)\s*=\s*["']/i.test(packSrc), false, '0 inline handlers');
  assert.equal(/\bwindow\.alert\s*\(/.test(packSrc), false, '0 window.alert');

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('./learn/speaking-30d-pack.js'), 'index.html loads speaking-30d-pack.js');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok((sw.match(/\.\/learn\/speaking-30d-pack\.js/g) || []).length >= 2, 'sw.js caches speaking-30d-pack.js in APP_SHELL and CORE');
});
