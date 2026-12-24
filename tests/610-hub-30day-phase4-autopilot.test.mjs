import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const ROOT = process.cwd();

function loadAutopilotEnv(overrides = {}) {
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
    style: {},
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute() {},
    getAttribute() { return ''; },
    appendChild() {},
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {}
  });
  const appEl = noopEl();
  const document = {
    getElementById(id) { return id === 'app' ? appEl : null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement: noopEl
  };

  const calls = [];
  let armedReturnDay = 0;
  const hubState = {
    units: { 1: { done: {} }, 2: { done: {} } },
    errors: { e1: { wrong: 2 }, e2: { wrong: 0 } },
    weave: { 'g.sva': { ok: 0 }, 'w:mitigate': { ok: 0 } }
  };

  const metaMap = {
    1: { n: 1, coreUnit: 1, title: 'Speaking Day 1', cefr: 'A1', archetype: 'speaking', concepts: ['qr.social'], labIds: [], obj: ['ทักทายได้'] },
    12: { n: 12, coreUnit: 12, title: 'Long Conv', cefr: 'B1', archetype: 'speaking', concepts: ['qr.long'], labIds: [], obj: ['จับประโยคถัดไป'] },
    17: { n: 17, coreUnit: 17, title: 'Connectors & Discourse', cefr: 'B1+', archetype: 'cloze', discourseSpine: true, concepts: ['g.connect'], labIds: [] },
    19: { n: 19, coreUnit: 19, title: 'Confusable Vocab', cefr: 'B2', archetype: 'vocab', concepts: ['tc.vocab'], labIds: ['choice-cluster'] },
    22: { n: 22, coreUnit: 22, title: 'Reading Detail', cefr: 'B2', archetype: 'reading', concepts: ['rc.detail'], labIds: [] },
    24: { n: 24, coreUnit: 24, title: 'Tense Review', cefr: 'B2', archetype: 'cloze', concepts: ['g.tense'], labIds: [] }
  };

  const defaultMeta = (d) => metaMap[d] || {
    n: d, coreUnit: d, title: `Day ${d}`, cefr: d <= 10 ? 'A2' : (d <= 20 ? 'B1' : 'B2'),
    archetype: d % 4 === 0 ? 'reading' : (d % 3 === 0 ? 'speaking' : 'cloze'),
    concepts: [], labIds: ['lab-' + d]
  };

  const unlockedSet = new Set([1]);
  const passedSet = new Set();

  const ctx = {
    window: null,
    globalThis: null,
    document,
    localStorage,
    console,
    Date,
    Math,
    Object,
    Array,
    Number,
    String,
    Boolean,
    JSON,
    RegExp,
    scrollTo() {},
    VLT_STATE: { missed: { w1: 3, w2: 1, w3: 0 } },
    VLT_startReview() { calls.push(['VLT_startReview']); },
    TGAT1Hub: {
      state: () => hubState,
      startNode: (u, nk) => calls.push(['startNode', u, nk]),
      step: (u, k) => calls.push(['step', u, k]),
      armReturnBanner: (d) => { armedReturnDay = d; calls.push(['armReturnBanner', d]); },
      openCertificate: () => calls.push(['openCertificate'])
    },
    TGAT1HubV57: {
      TOTAL_CHAPTERS: 30,
      getChapterMeta: (d) => defaultMeta(d),
      getNodeDone: () => ({}),
      getChapterBankStats: () => ({ vocabDone: 0, writtenWrong: 0 }),
      isDayUnlocked: (d) => unlockedSet.has(d),
      getDayProgress: (d) => ({
        passed: passedSet.has(d),
        stars: passedSet.has(d) ? 3 : 0,
        bestPct: passedSet.has(d) ? 90 : 0
      })
    },
    TGAT1HubV57UI: {
      startLab: (d) => calls.push(['startLab', d]),
      startChapterBank: (d, m, n) => calls.push(['startChapterBank', d, m, n])
    },
    TGAT1HubMiniGames: {
      getDayGamePlan: (d) => ({
        primary: { id: 'pos-surgeon', short: 'POS Surgeon' },
        featured: [{ id: 'pos-surgeon', short: 'POS Surgeon' }],
        progress: { completed: false, playsToday: 0, targetGames: 2, games: {} }
      }),
      launchForDay: (d, id) => calls.push(['launchForDay', d, id]),
      startGame: (id, opts) => calls.push(['startGame', id, opts])
    },
    TGAT1HubOpt: {
      getFuzzyList: () => [{ w: 'mitigate' }, { w: 'exacerbate' }]
    },
    TGAT1MistakeBox: {
      stats: () => ({ due: 4 }),
      start: () => calls.push(['MistakeBox.start'])
    },
    TGAT1HubScience: {
      computeRoiScoreProjection: () => ({
        topRoi: [{ title: 'Speaking Tone', potentialGain: 12 }]
      })
    },
    TGAT1HumanCraft: {
      getChapterHook: (d) => `Hook for day ${d}`
    },
    TGAT1V65Labs: {
      openTenseTimeline: () => calls.push(['openTenseTimeline']),
      openBedtimeFlash: () => calls.push(['openBedtimeFlash'])
    },
    TGAT1SpeakingTrainer: {
      startForDay: (d, m) => calls.push(['SpeakingTrainer.startForDay', d, m])
    },
    ...overrides
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;

  const code = fs.readFileSync(path.join(ROOT, 'learn/hub-autopilot-30d.js'), 'utf8');
  vm.runInNewContext(code, ctx, { filename: 'learn/hub-autopilot-30d.js' });

  return {
    ctx,
    appEl,
    calls,
    hubState,
    unlockedSet,
    passedSet,
    getArmedReturnDay: () => armedReturnDay,
    AP: ctx.TGAT1HubAutopilot
  };
}

test('4-step autopilot progresses warmup -> learn -> game -> prove -> takeaway -> Day 2', () => {
  const { AP, calls, unlockedSet, passedSet } = loadAutopilotEnv();
  assert.equal(AP.version, '4.0.0');
  assert.equal(AP.getActiveDay(), 1);

  let r = AP.startNext(1);
  assert.deepEqual({ ...r }, { action: 'stage', dayNo: 1, stage: 'warmup' });
  assert.deepEqual(calls.at(-1), ['startNode', 1, 'A']);

  AP.markStageDone(1, 'warmup', 85);
  r = AP.startNext(1);
  assert.deepEqual({ ...r }, { action: 'stage', dayNo: 1, stage: 'learn' });
  assert.deepEqual(calls.at(-1), ['startNode', 1, 'B']);

  AP.markStageDone(1, 'learn', 90);
  r = AP.startNext(1);
  assert.deepEqual({ ...r }, { action: 'stage', dayNo: 1, stage: 'game' });
  assert.deepEqual(calls.at(-1), ['launchForDay', 1, 'pos-surgeon']);

  AP.markStageDone(1, 'game', 80);
  r = AP.startNext(1);
  assert.deepEqual({ ...r }, { action: 'stage', dayNo: 1, stage: 'prove' });
  assert.deepEqual(calls.at(-1), ['startChapterBank', 1, 'next', 15]);

  AP.markStageDone(1, 'prove', 90);
  passedSet.add(1);
  unlockedSet.add(2);
  assert.equal(AP.getActiveDay(), 2);

  r = AP.startNext(1);
  assert.deepEqual({ ...r }, { action: 'takeaway', dayNo: 1 });
  assert.equal(AP.getDayPlan(1).takeawaySeen, true);

  r = AP.startNext(1);
  assert.deepEqual({ ...r }, { action: 'stage', dayNo: 2, stage: 'warmup' });
  assert.deepEqual(calls.at(-1), ['startNode', 2, 'A']);
});

test('getVisualAidForDay maps Days 1..30 to smart topic-matched visual aids', () => {
  const { AP } = loadAutopilotEnv();
  assert.equal(AP.getVisualAidForDay(1).toolId, 'spk-situational');
  assert.equal(AP.getVisualAidForDay(12).toolId, 'spk-long30');
  assert.equal(AP.getVisualAidForDay(17).toolId, 'transitions');
  assert.equal(AP.getVisualAidForDay(19).toolId, 'confusables');
  assert.equal(AP.getVisualAidForDay(22).toolId, 'skim-scan');
  assert.equal(AP.getVisualAidForDay(24).toolId, 'tense-timeline');

  for (let d = 1; d <= 30; d++) {
    const aid = AP.getVisualAidForDay(d);
    assert.ok(aid && typeof aid.toolId === 'string' && aid.label && aid.reason, `Day ${d} visual aid valid`);
  }
});

test('TOOL_GROUPS exposes 4 categories and >= 20 tools; launchTool arms return banner for fullscreen tools', () => {
  const { AP, calls, getArmedReturnDay } = loadAutopilotEnv();
  assert.equal(AP.TOOL_GROUPS.length, 4);
  const totalTools = AP.TOOL_GROUPS.reduce((sum, g) => sum + g.tools.length, 0);
  assert.ok(totalTools >= 20, `expected >= 20 tools, got ${totalTools}`);
  assert.equal(totalTools, 30);

  assert.equal(AP.launchTool(3, 'tense-timeline'), true);
  assert.ok(calls.some((c) => c[0] === 'openTenseTimeline'));
  assert.equal(getArmedReturnDay(), 0, 'non-fullscreen tool does not arm returnDay');

  assert.equal(AP.launchTool(3, 'spk-situational'), true);
  assert.ok(calls.some((c) => c[0] === 'SpeakingTrainer.startForDay' && c[1] === 3 && c[2] === 'situational'));
  assert.equal(getArmedReturnDay(), 3, 'fullscreen tool arms returnDay === 3');

  assert.equal(AP.launchTool(3, 'unknown-tool-id'), false);
});

test('getUnifiedMistakeSummary aggregates all 5 mistake sources and builds topPriorities', () => {
  const { AP } = loadAutopilotEnv();
  const sum = AP.getUnifiedMistakeSummary();
  assert.equal(sum.hubErrors, 1);
  assert.equal(sum.vaultMissed, 2);
  assert.equal(sum.mistakeBoxDue, 4);
  assert.equal(sum.fuzzyWords, 2);
  assert.equal(sum.stealthWeave, 2);
  assert.equal(sum.totalPending, 9);
  assert.equal(sum.topPriorities.length, 3);
  assert.equal(sum.topPriorities[0].rank, 1);
  assert.equal(sum.topPriorities[0].toolId, 'unified-repair');
  assert.match(sum.topPriorities[1].title, /Speaking Tone/);
  assert.match(sum.topPriorities[2].title, /2 คำ/);
});

test('All HTML renderers are CSP-safe (zero inline on*= handlers)', () => {
  const { AP } = loadAutopilotEnv();
  const chunks = [
    AP.renderHubAutopilotBannerHtml(),
    AP.renderUnifiedRadarHtml(1),
    AP.renderDayGuidedRailHtml(1),
    AP.renderAllInOneToolboxHtml(1),
    AP.openDayTakeaway(1)
  ];
  for (const html of chunks) {
    assert.ok(typeof html === 'string' && html.length > 40);
    assert.doesNotMatch(html, /\bon[a-z]+\s*=/i, 'must not contain inline event handlers');
  }
  assert.match(chunks[0], /กดเรียนเลย · วันที่ 1\/30/);
  assert.match(chunks[1], /data-unified-radar="1"/);
  assert.match(chunks[2], /data-guided-rail="1"/);
  assert.match(chunks[3], /data-autopilot-toolbox="1"/);
  assert.match(chunks[4], /data-day-takeaway="1"/);
});

test('Static guardrails: zero MutationObserver/alert, registered in index.html & sw.js, bundle.css budget', () => {
  const apSrc = fs.readFileSync(path.join(ROOT, 'learn/hub-autopilot-30d.js'), 'utf8');
  const apCode = apSrc.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(apCode, /MutationObserver/);
  assert.doesNotMatch(apCode, /\bwindow\.alert\s*\(/);
  assert.doesNotMatch(apCode, /\bon[a-z]+\s*=/i);

  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(indexHtml, /hub-minigames-30d\.js"><\/script><script defer src="\.\/learn\/hub-autopilot-30d\.js">/);

  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const swMatches = swSrc.match(/\.\/learn\/hub-autopilot-30d\.js/g) || [];
  assert.equal(swMatches.length, 2, 'must be registered in both APP_SHELL and CORE');

  const bundleBytes = fs.statSync(path.join(ROOT, 'bundle.css')).size;
  assert.ok(bundleBytes <= 530_000, `bundle.css exceeded budget: ${bundleBytes}`);

  const hubSrc = fs.readFileSync(path.join(ROOT, 'learning-hub.js'), 'utf8');
  assert.match(hubSrc, /TGAT1HubAutopilot\.startNext/);
  assert.match(hubSrc, /renderUnifiedRadarHtml/);
  assert.match(hubSrc, /renderDayGuidedRailHtml/);
  assert.match(hubSrc, /renderAllInOneToolboxHtml/);
  assert.match(hubSrc, /โจทย์ & เครื่องมือทั้งแอป/);

  const v57UiSrc = fs.readFileSync(path.join(ROOT, 'learn/hub-v57-ui.js'), 'utf8');
  assert.match(v57UiSrc, /TGAT1HubAutopilot\.markStageDone/);
  assert.match(v57UiSrc, /TGAT1HubAutopilot\.openDayTakeaway/);

  const mgSrc = fs.readFileSync(path.join(ROOT, 'learn/hub-minigames-30d.js'), 'utf8');
  assert.match(mgSrc, /TGAT1HubAutopilot\.markStageDone\(r\.dayNo, 'game'/);
});
