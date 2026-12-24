import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const ROOT = process.cwd();

function loadPhase2Env() {
  const store = new Map();
  const localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear()
  };
  const appEl = {
    innerHTML: '',
    textContent: '',
    style: {},
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute() {},
    removeAttribute() {},
    getAttribute() { return ''; },
    appendChild() {},
    insertBefore() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {}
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
    remove() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {}
  });
  const docEl = noopEl();
  const byId = new Map([['app', appEl]]);
  const document = {
    readyState: 'complete',
    documentElement: docEl,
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
  loadScript('learn/hub-curriculum-v57.js');
  loadScript('learning-hub.js');
  loadScript('learn/hub-minigames-30d.js');

  return { ctx, MG: ctx.TGAT1HubMiniGames, H: ctx.TGAT1Hub, V: ctx.TGAT1HubV57, appEl, store };
}

test('Phase 2: 18-Game Unified Catalog & 30-Day Game Playlist cover all games with zero consecutive repeats', () => {
  const { ctx, MG } = loadPhase2Env();
  assert.ok(MG, 'TGAT1HubMiniGames loaded');
  assert.equal(MG.GAME_CATALOG.length, 18, 'Unified catalog contains 4 new + 14 existing = 18 games');
  assert.equal(MG.GAME_CATALOG.filter((g) => g.isNew).length, 4, '4 built-in TGAT1 mini-games');
  assert.equal(MG.GAME_CATALOG.filter((g) => !g.isNew).length, 14, '14 bound existing games');

  const seenFeatured = new Set();
  let prev0 = '', prev1 = '';
  for (let d = 1; d <= 30; d++) {
    const plan = MG.getDayGamePlan(d, ctx);
    assert.equal(plan.minutes, 25, `Day ${d} Game Block allocates 25 minutes`);
    assert.equal(plan.featured.length, 3, `Day ${d} recommends 3 featured games`);
    assert.equal(new Set(plan.featured.map((g) => g.id)).size, 3, `Day ${d} featured games are distinct`);
    assert.notEqual(plan.featured[0].id, prev0, `Day ${d} slot 1 does not repeat Day ${d - 1}`);
    assert.notEqual(plan.featured[1].id, prev1, `Day ${d} slot 2 does not repeat Day ${d - 1}`);
    prev0 = plan.featured[0].id;
    prev1 = plan.featured[1].id;
    assert.ok(
      plan.featured.some((g) => g.id === 'active-vocab-forge' || g.id === 'dialogue-director' || g.id === 'pos-surgeon' || g.id === 'paraphrase-hunter'),
      `Day ${d} includes core active-skill game`
    );
    plan.featured.forEach((g) => seenFeatured.add(g.id));
  }
  for (const newId of ['dialogue-director', 'pos-surgeon', 'paraphrase-hunter', 'active-vocab-forge']) {
    assert.ok(seenFeatured.has(newId), `New game ${newId} is featured in the 30-day schedule`);
  }
  assert.equal(seenFeatured.size, 18, `Playlist rotates across all 18 games (got ${seenFeatured.size}/18 featured)`);

  // Check tier ramp S -> A -> B -> C
  assert.equal(MG.getDayGamePlan(1, ctx).vocabTier, 'S');
  assert.equal(MG.getDayGamePlan(8, ctx).vocabTier, 'A');
  assert.equal(MG.getDayGamePlan(18, ctx).vocabTier, 'B');
  assert.equal(MG.getDayGamePlan(28, ctx).vocabTier, 'C');
});

test('Phase 2: All 4 new mini-games build valid, Easy->Hard CEFR-gated rounds on Days 1, 20, and 28', () => {
  const { ctx, MG } = loadPhase2Env();
  const gameIds = ['dialogue-director', 'pos-surgeon', 'paraphrase-hunter', 'active-vocab-forge'];

  for (const dayNo of [1, 20, 28]) {
    for (const gid of gameIds) {
      const targetLen = gid === 'paraphrase-hunter' ? 8 : 10;
      const items = MG.buildMiniGameItems(gid, dayNo, targetLen, ctx, { seed: 42 + dayNo });
      assert.ok(items.length >= 6, `${gid} Day ${dayNo} generates >= 6 valid rounds (got ${items.length})`);
      items.forEach((it, idx) => {
        assert.ok(String(it.prompt || '').trim().length > 0, `${gid} D${dayNo}#${idx} has non-empty prompt`);
        assert.ok(String(it.why || '').trim().length > 0, `${gid} D${dayNo}#${idx} has non-empty Thai explanation`);
        if (it.mode === 'chunks') {
          assert.ok(Array.isArray(it.chunks) && it.chunks.length >= 3, `${gid} D${dayNo}#${idx} has >=3 chunks`);
        } else {
          assert.equal(it.opts.length, 4, `${gid} D${dayNo}#${idx} has 4 options`);
          assert.equal(new Set(it.opts.map((o) => String(o).trim().toLowerCase())).size, 4, `${gid} D${dayNo}#${idx} has 4 unique options`);
          assert.ok(it.ans >= 0 && it.ans < 4, `${gid} D${dayNo}#${idx} has valid answer index`);
        }
      });

      if (gid === 'active-vocab-forge') {
        assert.ok(items.some((x) => x.mode === 'mcq'), `active-vocab-forge D${dayNo} includes MCQ active production`);
        assert.ok(items.some((x) => x.mode === 'chunks'), `active-vocab-forge D${dayNo} includes chunk assembly`);
      }
    }
  }

  // Easy -> Hard vocab gating on active-vocab-forge: Day 1 (Tier S) = A1/A2 only, Day 28 (Tier C) = B1+
  const d1Vocab = MG.buildMiniGameItems('active-vocab-forge', 1, 10, ctx, { seed: 99 });
  assert.ok(
    d1Vocab.every((it) => !it.cefr || /^(A1|A2)/.test(it.cefr)),
    `Day 1 Tier S stays strictly A1/A2 (got: ${d1Vocab.map((x) => x.cefr).join(',')})`
  );
  const d28Vocab = MG.buildMiniGameItems('active-vocab-forge', 28, 10, ctx, { seed: 99 });
  assert.ok(
    d28Vocab.some((it) => /^(B1|B2|C1)/.test(it.cefr || '')),
    `Day 28 Tier C serves B1+ vocabulary (got: ${d28Vocab.map((x) => x.cefr).join(',')})`
  );
});

test('Phase 2: Stealth Spiral Weaving v2 silently injects missed words/concepts and settles after 2 hits', () => {
  const { ctx, MG, H } = loadPhase2Env();
  const a1WordObj = (ctx.STUDIO_DATA.words || []).find((w) => w && w.cefr === 'A1' && /^[a-z]{4,}$/i.test(w.w));
  const missedWord = a1WordObj ? a1WordObj.w.toLowerCase() : 'water';

  H.__test.weaveAdd('tc.word-form', 1, true);
  H.__test.weaveAdd('w:' + missedWord, 1, true);

  const avfDay2 = MG.buildMiniGameItems('active-vocab-forge', 2, 10, ctx, { seed: 7 });
  const wovenWordItem = avfDay2.find((it) => it._weaveKey === 'w:' + missedWord);
  assert.ok(wovenWordItem, `Missed word "${missedWord}" from Day 1 is silently woven into Day 2 active-vocab-forge`);
  assert.equal(/ทบทวน|ซ่อม/.test(wovenWordItem.tag + ' ' + wovenWordItem.prompt), false, 'Zero visible review/remediation badge');

  // Verify 2 hits via settleStealthHit delete the word from weave pool
  H.settleStealthHit(missedWord, true);
  assert.ok(H.state().weave['w:' + missedWord], 'Still in weave queue after 1 hit');
  H.settleStealthHit(missedWord, true);
  assert.equal(H.state().weave['w:' + missedWord], undefined, 'Removed from weave queue after 2 consecutive hits');

  // Concept miss woven silently into pos-surgeon Day 2
  const psDay2 = MG.buildMiniGameItems('pos-surgeon', 2, 10, ctx, { seed: 11 });
  const wovenConceptItem = psDay2.find((it) => it._weaveKey === 'tc.word-form');
  assert.ok(wovenConceptItem, 'Missed concept tc.word-form is silently woven into Day 2 pos-surgeon');
  assert.equal(/ทบทวน|ซ่อม/.test(wovenConceptItem.tag + ' ' + wovenConceptItem.prompt), false, 'No visible remediation label on concept weave');
});

test('Phase 2: Runner UI keeps closed helper drawer, single .lh-next-dock, tracks Day progress & return banner', () => {
  const { ctx, MG, H, appEl } = loadPhase2Env();

  for (const gid of ['dialogue-director', 'pos-surgeon', 'paraphrase-hunter', 'active-vocab-forge']) {
    MG.startGame(gid, { dayNo: 1, fromHub: true, seed: 55 });
    const run = MG._getRun();
    assert.ok(run && run.items.length >= 6, `${gid} run started`);
    assert.equal(appEl.innerHTML.includes('lh-next-dock'), false, `${gid} shows no Next dock before answering`);

    const first = run.items[0];
    if (first.mode === 'mcq') {
      assert.match(appEl.innerHTML, /<details class="hc-tools lh-tools-fold(?:\s|")/, `${gid} renders unified collapsible helper drawer`);
      assert.equal(/<details[^>]*lh-tools-fold[^>]*\bopen\b/.test(appEl.innerHTML), false, `${gid} helper drawer closed by default`);
      MG.pick(first.ans);
    } else {
      const poolLen = run.chunkPool.length;
      for (let k = 0; k < poolLen; k++) MG.pickChunk(0);
      MG.checkChunks();
    }
    assert.ok(appEl.innerHTML.includes('lh-next-dock'), `${gid} renders .lh-next-dock after answer`);
    assert.equal((appEl.innerHTML.match(/TGAT1HubMiniGames\.next/g) || []).length, 1, `${gid} renders exactly 1 Next button`);

    // Play remaining items quickly to complete the game
    while (MG._getRun()) {
      const cur = MG._getRun();
      const it = cur.items[cur.i];
      if (!cur.answers[cur.i]) {
        if (it.mode === 'mcq') MG.pick(it.ans);
        else {
          const n = cur.chunkPool.length;
          for (let k = 0; k < n; k++) MG.pickChunk(0);
          MG.checkChunks();
        }
      }
      MG.next();
    }
  }

  const prog = MG.resolveDayProgress(1);
  assert.ok(prog.completed && prog.playsToday >= 4, `Day 1 game block marked completed (plays=${prog.playsToday})`);
  const arenaHtml = MG.renderDayGameArenaHtml(1, { embedded: true });
  assert.ok(arenaHtml.includes('data-day-games="1"') && arenaHtml.includes('เล่นครบช่วงเกมวันนี้แล้ว'), 'Arena renders completed state');

  // External game return banner arm & clear
  assert.equal(H.armReturnBanner(3), 3);
  assert.equal(H.state().returnDay, 3);
  assert.equal(H.state().returnTo, true);
  H.returnFromGame();
  assert.equal(H.state().returnDay, 0);
  assert.equal(H.state().returnTo, false);
});

test('Phase 2: Strict guardrails (0 MutationObserver, 0 inline handlers, 0 alert, wired in index.html & sw.js)', () => {
  const src = fs.readFileSync(path.join(ROOT, 'learn/hub-minigames-30d.js'), 'utf8');
  assert.equal(/new\s+(?:W\.|window\.)?MutationObserver\b/.test(src), false, '0 MutationObserver');
  assert.equal(/\bon(click|change|input|keydown|submit)\s*=\s*["']/i.test(src), false, '0 inline on*= handlers');
  assert.equal(/\bwindow\.alert\s*\(/.test(src), false, '0 window.alert calls');

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('./learn/hub-minigames-30d.js'), 'index.html loads hub-minigames-30d.js');

  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const matches = sw.match(/\.\/learn\/hub-minigames-30d\.js/g) || [];
  assert.ok(matches.length >= 2, 'sw.js caches hub-minigames-30d.js in both APP_SHELL and CORE');
});
