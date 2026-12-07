/**
 * 490-refactor-guard.mjs — Wave 0 Characterization Safety Net & Architecture Guardrails
 *
 * Verifies zero-regression public API contracts, core runtime behaviors, and
 * structural hygiene invariants using Node's built-in node:test runner.
 *
 * Run: node --test tests/490-refactor-guard.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function makeDomSandbox() {
  const store = new Map();
  const listeners = new Map();
  const rafQueue = [];

  const makeEl = (tag = 'div', id = '') => ({
    tagName: tag.toUpperCase(),
    id,
    hidden: false,
    innerHTML: '',
    textContent: '',
    className: '',
    dataset: {},
    style: { setProperty() {}, removeProperty() {}, getPropertyValue() { return ''; } },
    children: [],
    childNodes: [],
    firstChild: null,
    parentNode: null,
    nextSibling: null,
    attributes: new Map(),
    matches() { return false; },
    classList: {
      _s: new Set(),
      add(...c) { c.forEach(x => this._s.add(x)); },
      remove(...c) { c.forEach(x => this._s.delete(x)); },
      toggle(c, f) { if (f === undefined) { this._s.has(c) ? this._s.delete(c) : this._s.add(c); } else if (f) this._s.add(c); else this._s.delete(c); },
      contains(c) { return this._s.has(c); },
    },
    getAttribute(k) { return this.attributes.has(k) ? this.attributes.get(k) : null; },
    setAttribute(k, v) { this.attributes.set(k, String(v)); },
    removeAttribute(k) { this.attributes.delete(k); },
    hasAttribute(k) { return this.attributes.has(k); },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    closest() { return null; },
    appendChild(c) { return c; },
    removeChild(c) { return c; },
    insertBefore(c) { return c; },
    insertAdjacentHTML() {},
    insertAdjacentElement(_p, e) { return e; },
    remove() {},
    addEventListener() {},
    removeEventListener() {},
    focus() {},
    scrollIntoView() {},
    getBoundingClientRect() { return { top: 0, left: 0, width: 100, height: 40, bottom: 40, right: 100 }; },
  });

  const appEl = makeEl('div', 'app');
  const elsById = new Map([
    ['app', appEl],
    ['studioTitle', makeEl('div', 'studioTitle')],
    ['studioCrumb', makeEl('b', 'studioCrumb')],
    ['studioXP', makeEl('b', 'studioXP')],
    ['studioAvatar', makeEl('button', 'studioAvatar')],
    ['studioStreak', makeEl('span', 'studioStreak')],
    ['studioStreakN', makeEl('b', 'studioStreakN')],
    ['studioGoal', makeEl('span', 'studioGoal')],
    ['studioGoalN', makeEl('b', 'studioGoalN')],
    ['studioOffline', makeEl('span', 'studioOffline')],
  ]);

  const observers = [];
  class MockMutationObserver {
    constructor(cb) {
      this.cb = cb;
      this.targets = [];
      observers.push(this);
    }
    observe(target, opts) { this.targets.push({ target, opts }); }
    disconnect() { this.targets.length = 0; }
    trigger(records = []) { this.cb(records, this); }
  }

  const document = {
    readyState: 'complete',
    documentElement: makeEl('html'),
    head: makeEl('head'),
    body: makeEl('body'),
    title: 'TGAT1 English Studio',
    getElementById(id) { return elsById.get(id) || null; },
    querySelector(sel) {
      if (sel === '#app') return appEl;
      return null;
    },
    querySelectorAll() { return []; },
    createElement(tag) { return makeEl(tag); },
    createDocumentFragment() { return makeEl('fragment'); },
    createTextNode(t) { return { nodeType: 3, textContent: t }; },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const list = listeners.get(type);
      if (list) {
        const i = list.indexOf(fn);
        if (i >= 0) list.splice(i, 1);
      }
    },
    dispatchEvent() { return true; },
  };

  const localStorage = {
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) { store.set(String(k), String(v)); },
    removeItem(k) { store.delete(String(k)); },
    clear() { store.clear(); },
    key(i) { return Array.from(store.keys())[i] ?? null; },
    get length() { return store.size; },
  };

  const ctx = {
    console,
    Math, Date, JSON, Array, Object, String, Number, Boolean, RegExp, Map, Set, WeakMap, WeakSet, Promise, Error, TypeError, RangeError, Symbol, Proxy, Reflect,
    parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, URL, URLSearchParams,
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: () => 1,
    clearInterval: () => {},
    requestAnimationFrame(cb) { rafQueue.push(cb); return rafQueue.length; },
    cancelAnimationFrame() {},
    document,
    localStorage,
    sessionStorage: localStorage,
    navigator: { onLine: true, userAgent: 'node-test', clipboard: { writeText: () => Promise.resolve() } },
    location: { href: 'http://localhost:3000/', origin: 'http://localhost:3000', pathname: '/', search: '', hash: '' },
    history: { pushState() {}, replaceState() {} },
    MutationObserver: MockMutationObserver,
    CustomEvent: class CustomEvent { constructor(t, o) { this.type = t; this.detail = o?.detail; } },
    Event: class Event { constructor(t) { this.type = t; } },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener(type, fn) {
      if (!listeners.has('w:' + type)) listeners.set('w:' + type, []);
      listeners.get('w:' + type).push(fn);
    },
    removeEventListener() {},
    dispatchEvent() { return true; },
    scrollTo() {},
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    speechSynthesis: null,
  };
  ctx.window = ctx;
  ctx.self = ctx;
  ctx.globalThis = ctx;
  ctx.__test = {
    observers,
    rafQueue,
    flushRaf() {
      const q = rafQueue.splice(0, rafQueue.length);
      q.forEach(fn => fn(Date.now()));
    },
  };
  return ctx;
}

function loadScripts(ctx, relPaths) {
  for (const rel of relPaths) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInNewContext(code, ctx, { filename: rel });
  }
}

/* ----------------------------------------------------------------
   1. RenderBus coalescing & CorePlatform contract
   ---------------------------------------------------------------- */
test('TGAT1RenderBus coalesces bursts into a single rAF flush', () => {
  const ctx = makeDomSandbox();
  loadScripts(ctx, ['shell/render-bus.js', 'shell/core-platform.js']);
  assert.ok(ctx.TGAT1RenderBus, 'TGAT1RenderBus exported');
  assert.ok(ctx.TGAT1 && ctx.TGAT1.storage && ctx.TGAT1.hooks && ctx.TGAT1.errors, 'TGAT1 core namespace exported');

  let calls = 0;
  const fn = () => { calls++; };
  ctx.TGAT1RenderBus.on(fn);
  assert.equal(ctx.TGAT1RenderBus.count(), 1);

  // Trigger 5 bursts before next frame
  for (let i = 0; i < 5; i++) ctx.TGAT1RenderBus.flush();
  assert.equal(calls, 0, 'deferred until rAF');
  ctx.__test.flushRaf();
  assert.equal(calls, 1, 'coalesced into exactly 1 callback invocation');

  ctx.TGAT1RenderBus.off(fn);
  assert.equal(ctx.TGAT1RenderBus.count(), 0);

  // Verify unified document.body rAF-coalesced channel
  let bodyCalls = 0;
  const bfn = () => { bodyCalls++; };
  ctx.TGAT1RenderBus.onBody(bfn);
  assert.equal(ctx.TGAT1RenderBus.bodyCount(), 1);
  for (let i = 0; i < 4; i++) ctx.TGAT1RenderBus.flushBody();
  assert.equal(bodyCalls, 0, 'body channel deferred until rAF');
  ctx.__test.flushRaf();
  assert.equal(bodyCalls, 1, 'body channel coalesced into 1 flush');
  assert.equal(ctx.TGAT1RenderBus.stats().liveObservers, 2, 'at most 2 shared observers');
  ctx.TGAT1RenderBus.offBody(bfn);
  assert.equal(ctx.TGAT1RenderBus.bodyCount(), 0);
});

test('TGAT1Storage & TGAT1Hooks round-trip cleanly', () => {
  const ctx = makeDomSandbox();
  loadScripts(ctx, ['shell/core-platform.js']);
  assert.equal(ctx.TGAT1Storage.setJSON('tgat1_test_key', { ok: 42 }), true);
  assert.deepEqual(ctx.TGAT1Storage.getJSON('tgat1_test_key', null), { ok: 42 });
  assert.equal(ctx.TGAT1Storage.audit().keyCount, 1);
  assert.equal(ctx.TGAT1Storage.remove('tgat1_test_key'), true);

  let seen = null;
  const h = p => { seen = p; };
  ctx.TGAT1Hooks.on('test:ev', h);
  assert.equal(ctx.TGAT1Hooks.emit('test:ev', { x: 7 }), 1);
  assert.deepEqual(seen, { x: 7 });
  ctx.TGAT1Hooks.off('test:ev', h);
});

/* ----------------------------------------------------------------
   2. Public API & Data Characterization (Zero-Regression Lock)
   ---------------------------------------------------------------- */
test('Core app modules load cleanly and expose full public API surface', () => {
  const ctx = makeDomSandbox();
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  // Load scripts in exact index.html defer order up through learning-hub + grammar modules
  const deferScripts = [...html.matchAll(/<script[^>]*src="\.\/([^"]+)"[^>]*>/g)]
    .map(m => m[1])
    .filter(s => !s.includes('skin-boot.js'));

  // Filter to core + data + app + hub + learn modules (all must boot cleanly without throwing)
  const coreOrder = deferScripts.filter(s =>
    s.startsWith('shell/') ||
    s === 'data.js' ||
    s === 'learning-hub-curriculum.js' ||
    s === 'learning-path-data.js' ||
    s === 'learning-hub-data.js' ||
    s.startsWith('core/') ||
    s === 'app.js' ||
    s === 'speaking-idioms.js' ||
    s === 'reading-extended.js' ||
    s === 'structure-extra.js' ||
    s === 'sight-context.js' ||
    s === 'learning-hub.js' ||
    s === 'learn/fsrs.js' ||
    s === 'learn/grammar-mastery.js' ||
    s === 'learn/grammar-extra.js'
  );

  loadScripts(ctx, coreOrder);
  // Also load lazy data chunks to validate cross-links & senses
  loadScripts(ctx, ['data-vocab.js', 'data-vault.js', 'data-senses.js']);

  const requiredFns = [
    'studioNav', 'studioHome', 'studioVocabulary', 'studioWordDetail',
    'studioExam', 'studioGame', 'studioAnalytics', 'studioSettings', 'studioProfile',
    'studioExportAll', 'studioImportAll', 'studioToast', 'studioTheme', 'studioSayWord',
    'studioSearchOpen', 'studioRunVocabGame', 'studioStartFlashcards',
    'VLT_startQuick', 'VLT_startDaily', 'VLT_startSprint', 'VLT_startReview',
    'STG_setTab', 'STG_start', 'STG_answer', 'STG_next', 'STG_review',
    'STR_setTab', 'STR_start', 'STR_answer', 'STR_next', 'STR_toggleSent', 'STR_clearHl', 'STR_toggleMobilePane',
  ];
  for (const name of requiredFns) {
    assert.equal(typeof ctx[name], 'function', `window.${name} must remain a callable function`);
  }

  // Learning Hub public surface & full data audit
  assert.ok(ctx.TGAT1Hub && typeof ctx.TGAT1Hub.open === 'function', 'TGAT1Hub.open exists');
  assert.equal(typeof ctx.TGAT1Hub.lesson, 'function', 'TGAT1Hub.lesson exists');
  assert.equal(typeof ctx.TGAT1Hub.openUnit, 'function', 'TGAT1Hub.openUnit exists');
  assert.equal(typeof ctx.TGAT1Hub.reading, 'function', 'TGAT1Hub.reading exists');
  assert.equal(ctx.TGAT1Hub.readingList().length, 12, 'TGAT1Hub.readingList exposes all 12 extended passages');
  const idiomRes = ctx.TGAT1Hub.idiomBank();
  assert.equal(idiomRes.ready, true, 'TGAT1Hub.idiomBank ready');
  assert.equal(idiomRes.problems.length, 0, 'TGAT1Hub.idiomBank has 0 problems');
  const auditRes = ctx.TGAT1Hub.audit();
  assert.equal(auditRes.chapters, 36, 'TGAT1Hub.audit sees 36 chapters');
  assert.equal(auditRes.problems.length, 0, 'TGAT1Hub.audit has 0 problems');

  // Grammar Mastery & Extra contracts
  assert.equal(ctx.TGAT1GrammarMastery.guides().length, 20, '20 3-tier grammar guides');
  assert.equal(ctx.TGAT1GrammarMastery.drills().length, 60, '60 targeted grammar drills');
  assert.equal(ctx.TGAT1GrammarMastery.passages().length, 8, '8 Text Completion passages');
  assert.equal(ctx.TGAT1GrammarExtra.count(), 460, '460 extra grammar items');
  assert.ok(ctx.TGAT1GrammarMastery.lookupWordLinks('affect').confused.length >= 1, 'confused cross-link works');
  assert.ok(ctx.TGAT1GrammarMastery.lookupWordLinks('analysis').family, 'word-family cross-link works');

  // Senses integrity
  assert.equal(ctx.__TGAT1_SENSES.length, ctx.__TGAT1_DATA.lazySenses.length, 'senses aligned with lazySenses');
});

/* ----------------------------------------------------------------
   3. Permanent Architecture Quality Guardrails (Wave 5)
   ---------------------------------------------------------------- */
test('Permanent architecture guardrails stay within post-refactor budgets', () => {
  const walk = (d, ext, acc = []) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name === '.git' || e.name === 'tests' || e.name === 'tools') continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p, ext, acc);
      else if (e.name.endsWith(ext)) acc.push(p);
    }
    return acc;
  };

  const jsFiles = walk(ROOT, '.js');
  let obsCount = 0;
  for (const f of jsFiles) {
    const s = fs.readFileSync(f, 'utf8');
    obsCount += (s.match(/\bnew\s+(?:W\.|window\.)?MutationObserver\b/g) || []).length;
  }

  const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const appLines = appSrc.split('\n').length;
  const appInlineStyles = (appSrc.match(/style="[^"]+"/g) || []).length;

  const coreModules = [
    'core/stability-srs.js',
    'core/grammar-reading-engine.js',
    'core/practice-hardening.js',
    'core/content-audio-lab.js',
  ];
  const INLINE_EV_RE = /\bon(click|change|input|keydown|keyup|keypress|submit|toggle|error|load|focus|blur|mouseover|mouseout|mousedown|mouseup|touchstart)\s*=\s*["']/gi;
  let coreInlineStyles = appInlineStyles;
  for (const rel of coreModules) {
    const s = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const lines = s.split('\n').length;
    assert.ok(lines <= 1700, `${rel} (${lines} lines) within modular ceiling (<=1700)`);
    assert.equal((s.match(INLINE_EV_RE) || []).length, 0, `${rel} has 0 inline on*= handlers`);
    coreInlineStyles += (s.match(/style="[^"]+"/g) || []).length;
  }

  const hubSrc = fs.readFileSync(path.join(ROOT, 'learning-hub.js'), 'utf8');
  const hubInlineStyles = (hubSrc.match(/style="[^"]+"/g) || []).length;
  const hubLongPureCode = hubSrc.split('\n').filter(l => l.length > 200 && !/<[a-z]/i.test(l)).length;
  for (const layer of ['LAYER 1:', 'LAYER 2:', 'LAYER 3:', 'LAYER 4:']) {
    assert.ok(hubSrc.includes(layer), `learning-hub.js contains ${layer} banner`);
  }

  const bundleCss = fs.readFileSync(path.join(ROOT, 'bundle.css'), 'utf8');
  const bundleBytes = Buffer.byteLength(bundleCss, 'utf8');
  assert.equal((bundleCss.match(/\{/g) || []).length, (bundleCss.match(/\}/g) || []).length, 'bundle.css braces balanced');
  assert.ok(!/:not\s+\(/.test(bundleCss), 'bundle.css preserves :not(...) selectors');

  // Studio 3-tone light palette integrity (Daylight Paper, Noir Minimal, Matcha Focus)
  for (const tone of ['daylight', 'noir', 'matcha']) {
    assert.ok(bundleCss.includes(`html:not([data-skin])[data-ui-theme="${tone}"]`), `bundle.css defines Studio shell tone "${tone}"`);
    assert.ok(bundleCss.includes(`html:not([data-skin])[data-ui-theme="${tone}"] .hm`), `bundle.css defines Studio home tone "${tone}"`);
    assert.ok(bundleCss.includes(`:root[data-ui-theme="${tone}"]`), `bundle.css defines root tokens for "${tone}"`);
  }

  // Tightened Wave 5 ceilings (down from 41 observers, 7696 app.js lines, 202 inline styles, 88 long hub lines)
  assert.ok(obsCount <= 25, `MutationObserver count (${obsCount}) within Wave 5 ceiling (<=25)`);
  assert.ok(appLines <= 2500, `app.js line count (${appLines}) within Wave 5 ceiling (<=2500)`);
  assert.ok(appInlineStyles <= 60, `app.js inline styles (${appInlineStyles}) within Wave 5 ceiling (<=60)`);
  assert.ok(coreInlineStyles <= 105, `total app+core inline styles (${coreInlineStyles}) within Wave 5 ceiling (<=105)`);
  assert.ok(hubInlineStyles <= 3, `learning-hub.js inline styles (${hubInlineStyles}) within Wave 5 ceiling (<=3)`);
  assert.ok(hubLongPureCode <= 40, `learning-hub.js long pure-code lines (${hubLongPureCode}) within Wave 5 ceiling (<=40)`);
  assert.ok(bundleBytes <= 530_000, `bundle.css size (${bundleBytes}) within Wave 5/6 ceiling (<=530KB)`);
});
