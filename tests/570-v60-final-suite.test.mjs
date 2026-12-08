import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function loadV60Env() {
  const storage = new Map();
  const docEl = {
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
    setAttribute() {},
    removeAttribute() {},
    getAttribute() { return ''; },
    style: { setProperty() {}, removeProperty() {} },
    dataset: {}
  };
  const doc = {
    readyState: 'complete',
    documentElement: docEl,
    body: { classList: docEl.classList, appendChild() {} },
    addEventListener() {},
    getElementById() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement() {
      return {
        style: {},
        classList: docEl.classList,
        setAttribute() {},
        appendChild() {},
        remove() {},
        getContext() { return null; }
      };
    }
  };
  const win = {
    document: doc,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k)
    },
    addEventListener() {},
    scrollTo() {},
    setTimeout() { return 0; },
    clearTimeout() {},
    requestAnimationFrame() { return 0; },
    matchMedia: () => ({ matches: false }),
    innerWidth: 390
  };
  const ctx = {
    window: win,
    document: doc,
    localStorage: win.localStorage,
    setTimeout: win.setTimeout,
    clearTimeout: win.clearTimeout,
    console,
    Date,
    Math,
    JSON,
    Map,
    Set,
    Array,
    Object,
    String,
    Number,
    RegExp,
    Error
  };
  ctx.globalThis = win;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data-vault.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'learn/v60-core-fixes.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'learn/v60-study-ui.js'), 'utf8'), ctx);
  const FIELDS = ['id', 'set', 'category', 'kind', 'section', 'prompt', 'context', 'options', 'answer', 'explanation', 'hint', 'topic', 'difficulty'];
  const raw = win.__TGAT1_DATA.vault;
  const pool = raw[0];
  const questions = raw[1].map((row) => {
    const q = {};
    for (let i = 0; i < FIELDS.length; i++) {
      const v = row[i];
      q[FIELDS[i]] = Array.isArray(v) ? v.map((x) => pool[x]) : (typeof v === 'number' && ['set', 'answer', 'difficulty'].includes(FIELDS[i]) ? v : pool[v]);
    }
    return q;
  });
  return { win, ctx, questions };
}

test('v60 sliceShortConv extracts ONLY the asked exchange from real 3-blank Short Conversations', () => {
  const { win, questions } = loadV60Env();
  const V60 = win.TGAT1V60;
  assert.ok(V60 && typeof V60.sliceShortConv === 'function');

  const multiBlankShorts = questions.filter(
    (q) => q.category === 'short' && ((String(q.context || '').match(/\(\d+\)\s*_+/g) || []).length >= 2)
  );
  assert.ok(multiBlankShorts.length >= 20, 'Expected >= 20 multi-blank short conversations in vault');

  let slicedCount = 0;
  for (const q of multiBlankShorts.slice(0, 40)) {
    const res = V60.sliceShortConv(q.context, q.prompt);
    assert.equal(res.sliced, true, `Expected question ${q.id} to be sliced`);
    assert.ok(res.blankNum, `Expected blankNum for ${q.id}`);
    assert.ok(res.focused.includes(`(${res.blankNum})`), `Focused slice must keep target blank (${res.blankNum})`);
    const blanksInFocus = res.focused.match(/\(\d+\)\s*_+/g) || [];
    assert.equal(blanksInFocus.length, 1, `Focused slice for ${q.id} should only have 1 blank, got ${blanksInFocus.length}`);
    assert.ok(res.focused.length < res.full.length, `Focused text must be shorter than full 3-conv dump for ${q.id}`);
    slicedCount++;
  }
  assert.equal(slicedCount, 40);
});

test('v60 explainQuestion highlights user wrong pick FIRST with specific non-boilerplate reasons', () => {
  const { win, questions } = loadV60Env();
  const V60 = win.TGAT1V60;

  const sampleCats = ['short', 'tc', 'qr', 'rc'];
  for (const cat of sampleCats) {
    const q = questions.find((item) => item.category === cat && Array.isArray(item.options) && item.options.length === 4);
    assert.ok(q, `Expected question in category ${cat}`);
    const wrongIdx = (q.answer + 1) % 4;
    const html = V60.explainQuestion(q, wrongIdx);

    assert.ok(html.includes('v60-explain'), `Expected v60-explain wrapper for ${cat}`);
    assert.ok(html.includes('v60-exp-picked'), `Expected user wrong pick highlight block for ${cat}`);
    assert.ok(html.includes('v60-exp-right'), `Expected right answer explanation block for ${cat}`);
    assert.ok(
      html.indexOf('v60-exp-picked') < html.indexOf('v60-exp-right'),
      `User wrong-pick diagnosis must appear BEFORE the correct-answer summary (${cat})`
    );
    assert.ok(
      !html.includes('ไม่เชื่อมกับบริบทเท่าคำตอบที่ถูก'),
      `Must NOT emit generic copy-paste filler (${cat})`
    );
  }
});

test('v60 diagnoseGrammarWrong detects key TGAT1 Text Completion grammar patterns', () => {
  const { win } = loadV60Env();
  const diag = win.TGAT1V60.diagnoseGrammarWrong;

  const r1 = diag({ context: 'The report has ____ by the committee already.', options: ['been submitted', 'submit'], answer: 0 }, 'submit');
  assert.ok(r1 && /has|have|V\.3|กริยาช่อง 3/i.test(r1), `Expected perfect tense diagnosis, got: ${r1}`);

  const r2 = diag({ context: '____ the heavy rain, the outdoor event continued.', options: ['Despite', 'Although'], answer: 0 }, 'Although');
  assert.ok(r2 && /Although|ประโยค|คำนาม/i.test(r2), `Expected Despite vs Although diagnosis, got: ${r2}`);

  const r3 = diag({ context: 'Students should ____ their notes before the exam.', options: ['review', 'reviewing'], answer: 0 }, 'reviewing');
  assert.ok(r3 && /modal|V\.inf|ไม่ผัน/i.test(r3), `Expected modal + V.inf diagnosis, got: ${r3}`);

  const r4 = diag({ context: 'She is interested in ____ abroad next summer.', options: ['studying', 'study'], answer: 0 }, 'study');
  assert.ok(r4 && /V-ing|บุพบท/i.test(r4), `Expected preposition + V-ing diagnosis, got: ${r4}`);
});

test('v60 Study Labs ship 24 Confusable Pairs, 5 Transition groups, and syllable stress highlighter', () => {
  const { win } = loadV60Env();
  const Labs = win.TGAT1V60Labs;
  assert.ok(Labs, 'Expected window.TGAT1V60Labs');
  assert.equal(Labs.confusables.length, 24);
  assert.equal(Labs.transitions.length, 5);
  assert.ok(Labs.confusables.every((c) => c.a && c.b && c.aTh && c.bTh && c.q && c.ans && c.why));
  const stress = Labs.stressHighlight('development');
  assert.ok(stress.includes('v60-stress'), `Expected stress markup, got: ${stress}`);
});

test('v60 files respect strict guardrails (0 MutationObservers, 0 inline handlers, 0 unsolicited alerts)', () => {
  const coreSrc = fs.readFileSync(path.join(ROOT, 'learn/v60-core-fixes.js'), 'utf8');
  const uiSrc = fs.readFileSync(path.join(ROOT, 'learn/v60-study-ui.js'), 'utf8');
  for (const [name, src] of [['v60-core-fixes.js', coreSrc], ['v60-study-ui.js', uiSrc]]) {
    assert.equal(/new\s+MutationObserver\b/.test(src), false, `${name} must not create MutationObservers`);
    assert.equal(/\son(?:click|change|input|keydown|submit)\s*=/i.test(src), false, `${name} must not use inline on*= handlers`);
    assert.equal(/\b(?:window\.)?alert\s*\(/.test(src), false, `${name} must not call window.alert`);
    assert.equal(/มีเวอร์ชันใหม่|อัปเดตตอนนี้|ไม่พบเสียงอังกฤษ|เตือนสำรองข้อมูล/.test(src), false, `${name} must not include excluded notifications`);
  }
});

test('Ask AI ultra-light Gemma 3 free models use noSystem protocol, slim prompts, and free web grounding', async () => {
  const calls = [];
  const store = new Map([['tgat1_gemini_key_v1', 'TEST_KEY'], ['tgat1_gemini_model_v1', 'gemma-3-4b-it']]);
  const doc = {
    readyState: 'complete',
    body: { appendChild() {}, innerText: '' },
    documentElement: {},
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {},
    createElement: () => ({ id: '', className: '', innerHTML: '', hidden: true, setAttribute() {}, querySelector: () => null }),
  };
  const win = {
    document: doc,
    location: { protocol: 'https:', hash: '#vocab' },
    navigator: { onLine: true },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    STUDIO_DATA: { words: [{ w: 'adapt', th: 'ปรับตัว', pos: 'v.', ex: 'Animals adapt to climate.' }], phrases: [] },
    setTimeout, clearTimeout, Date,
    fetch: async (url, init) => {
      calls.push({ url: String(url), body: init && init.body ? JSON.parse(init.body) : null });
      if (String(url).includes('dictionaryapi.dev')) {
        return {
          ok: true,
          status: 200,
          json: async () => ([{ word: 'resilient', meanings: [{ partOfSpeech: 'adjective', definitions: [{ definition: 'able to recover quickly from difficulties' }] }] }]),
        };
      }
      if (String(url).includes('wikipedia.org')) {
        return { ok: false, status: 404, json: async () => ({}) };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'คำแปล: ปรับตัว' }] } }] }),
      };
    },
  };
  win.window = win;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learn/ask-ai.js'), 'utf8'), win, { filename: 'learn/ask-ai.js' });
  const ai = win.TGAT1AskAI;

  // 1) Models list includes ultra-light free Gemma 3 models
  const ids = ai.models.map((m) => m.id);
  assert.ok(ids.includes('gemini-3.1-flash-lite') && ids.includes('gemma-3-4b-it') && ids.includes('gemma-3-12b-it'), `Missing free light models: ${ids.join(',')}`);

  // 2) Gemma 3 omits systemInstruction & thinkingConfig, merges instructions into first user turn
  const res = await ai.ask('adapt แปลว่าอะไร', null, null, true);
  assert.equal(res.ok, true);
  assert.equal(res.model, 'gemma-3-4b-it');
  const gemCall = calls.find((c) => c.url.includes('gemma-3-4b-it'));
  assert.ok(gemCall, 'Expected request to gemma-3-4b-it');
  assert.equal(gemCall.body.systemInstruction, undefined, 'Gemma 3 must omit systemInstruction');
  assert.equal(gemCall.body.generationConfig.thinkingConfig, undefined, 'Gemma 3 must omit thinkingConfig');
  assert.ok(gemCall.body.contents[0].parts[0].text.includes('[คำสั่งผู้ช่วย]'), 'Gemma 3 must prepend system instruction');
  assert.ok(gemCall.body.contents[0].parts[0].text.length < 1500, `Expected slim prompt (<1500 chars), got ${gemCall.body.contents[0].parts[0].text.length}`);

  // 3) Local dictionary lookup returns instant app meaning (0ms)
  const localHit = ai.lookupLocal('adapt แปลว่าอะไร');
  assert.ok(localHit.includes('ปรับตัว'), `Expected local vocab hit, got: ${localHit}`);

  // 4) Free live web grounding fetches dictionaryapi.dev cleanly
  const webHit = await ai.lookupWeb('resilient แปลว่าอะไร');
  assert.equal(webHit.source, 'web');
  assert.ok(webHit.text.includes('recover quickly'), `Expected dictionaryapi.dev grounding, got: ${webHit.text}`);
});

test('v61 Shell builds symmetrical centered dock, standalone #tgQuickSearch beside Ask AI, and Focus Mode toggle', () => {
  const attrs = new Map();
  const appended = [];
  const docListeners = {};
  const byId = new Map();
  function makeEl(tag) {
    const el = {
      tagName: tag.toUpperCase(),
      id: '',
      className: '',
      innerHTML: '',
      hidden: false,
      style: { setProperty() {}, removeProperty() {} },
      attrs: new Map(),
      classList: {
        _s: new Set(),
        add(c) { this._s.add(c); },
        remove(c) { this._s.delete(c); },
        contains(c) { return this._s.has(c); },
        toggle(c, f) { if (f === undefined) { this._s.has(c) ? this._s.delete(c) : this._s.add(c); } else if (f) this._s.add(c); else this._s.delete(c); }
      },
      setAttribute(k, v) { this.attrs.set(k, String(v)); if (k === 'id') this.id = String(v); },
      getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; },
      removeAttribute(k) { this.attrs.delete(k); },
      hasAttribute(k) { return this.attrs.has(k); },
      appendChild(c) { if (c && c.id) byId.set(c.id, c); appended.push(c); return c; },
      closest(sel) {
        if (sel.includes('#tgQuickSearch') && this.id === 'tgQuickSearch') return this;
        return null;
      },
      querySelector() { return null; }
    };
    return el;
  }
  const docEl = {
    style: { setProperty() {}, removeProperty() {} },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    removeAttribute(k) { attrs.delete(k); },
    hasAttribute(k) { return attrs.has(k); }
  };
  let searchOpened = 0;
  const doc = {
    readyState: 'complete',
    documentElement: docEl,
    body: {
      appendChild(el) { if (el && el.id) byId.set(el.id, el); appended.push(el); return el; }
    },
    createElement: makeEl,
    getElementById: (id) => byId.get(id) || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener(ev, fn) { (docListeners[ev] = docListeners[ev] || []).push(fn); }
  };
  const win = {
    document: doc,
    CSS: { supports: () => true },
    matchMedia: () => ({ matches: false }),
    scrollTo() {},
    addEventListener() {},
    setTimeout: (fn) => { fn(); return 0; },
    requestAnimationFrame: (fn) => { fn(); return 0; },
    studioSearchOpen() { searchOpened++; },
    studioNav() {},
    TGIC: (n) => `<svg data-ic="${n}"></svg>`
  };
  win.window = win;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'shell/shell.js'), 'utf8'), win, { filename: 'shell/shell.js' });

  const dock = byId.get('tgDock');
  const qs = byId.get('tgQuickSearch');
  assert.ok(dock, 'Expected #tgDock to be mounted');
  assert.ok(qs, 'Expected standalone #tgQuickSearch to be mounted');
  assert.equal(dock.innerHTML.includes('tg-dock-search'), false, '#tgDock must not include asymmetrical .tg-dock-search');
  assert.equal(qs.getAttribute('data-dk'), 'search', '#tgQuickSearch must carry data-dk="search"');

  // Clicking #tgQuickSearch triggers studioSearchOpen()
  for (const fn of (docListeners.click || [])) fn({ target: qs, detail: 1 });
  assert.equal(searchOpened, 1, 'Clicking #tgQuickSearch must open global search');

  // Focus Mode hides/restores #tgDock via data-dock-hide
  assert.equal(win.TGAT1Shell.isFocus(), false);
  win.TGAT1Shell.setFocus(true);
  assert.equal(win.TGAT1Shell.isFocus(), true);
  assert.equal(docEl.hasAttribute('data-dock-hide'), true, 'Focus Mode must set data-dock-hide');
  win.TGAT1Shell.toggleFocus();
  assert.equal(win.TGAT1Shell.isFocus(), false);
  assert.equal(docEl.hasAttribute('data-dock-hide'), false, 'Exiting Focus Mode must clear data-dock-hide');
});

test('v61 Motion Suite & v62 Android Tablet CSS classes & bundle size contract hold', () => {
  const bundle = fs.readFileSync(path.join(ROOT, 'bundle.css'), 'utf8');
  const motionSrc = fs.readFileSync(path.join(ROOT, 'shell/motion.js'), 'utf8');
  const shellSrc = fs.readFileSync(path.join(ROOT, 'shell/shell.js'), 'utf8');
  const soundSrc = fs.readFileSync(path.join(ROOT, 'shell/sounds.js'), 'utf8');
  assert.ok(Buffer.byteLength(bundle, 'utf8') <= 530_000, 'bundle.css must remain <= 530,000 bytes');
  for (const cls of ['.tg-qsearch', '.tg-qfocus', '.mo-mark', '.mo-path', '.mo-float', '.mo-combo', '.mo-seg-glider', '.mo-wave', '.mo-timer-urgent', '.mo-sheen', '.mo-flame', '.mo-skel', '.askai-dots', '.v60-sw-stamp', '.askai-toolbtn', '.askai-img-preview', '.v60-spell-row', '.v60-guide-bar']) {
    assert.ok(bundle.includes(cls), `bundle.css missing ${cls}`);
  }
  for (const [name, src] of [['shell/motion.js', motionSrc], ['shell/shell.js', shellSrc], ['shell/sounds.js', soundSrc]]) {
    assert.equal(/\son(?:click|change|input|keydown|submit)\s*=/i.test(src), false, `${name} must not use inline handlers`);
    assert.equal(/\b(?:window\.)?alert\s*\(/.test(src), false, `${name} must not call alert`);
  }
});

test('v62 Shell mounts 1-tap #tgFocusBtn and toggles Focus Mode + aria-pressed', () => {
  const attrs = new Map();
  const docListeners = {};
  const byId = new Map();
  function makeEl(tag) {
    return {
      tagName: tag.toUpperCase(),
      id: '',
      className: '',
      innerHTML: '',
      hidden: false,
      style: { setProperty() {}, removeProperty() {} },
      attrs: new Map(),
      classList: {
        _s: new Set(),
        add(c) { this._s.add(c); },
        remove(c) { this._s.delete(c); },
        contains(c) { return this._s.has(c); },
        toggle(c, f) { if (f === undefined) { this._s.has(c) ? this._s.delete(c) : this._s.add(c); } else if (f) this._s.add(c); else this._s.delete(c); }
      },
      setAttribute(k, v) { this.attrs.set(k, String(v)); if (k === 'id') this.id = String(v); },
      getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; },
      removeAttribute(k) { this.attrs.delete(k); },
      hasAttribute(k) { return this.attrs.has(k); },
      appendChild(c) { if (c && c.id) byId.set(c.id, c); return c; },
      closest(sel) {
        if (sel.includes('#tgFocusBtn') && this.id === 'tgFocusBtn') return this;
        if (sel.includes('[data-dk]') && this.attrs.has('data-dk')) return this;
        return null;
      },
      querySelector() { return null; }
    };
  }
  const docEl = {
    style: { setProperty() {}, removeProperty() {} },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    removeAttribute(k) { attrs.delete(k); },
    hasAttribute(k) { return attrs.has(k); }
  };
  const doc = {
    readyState: 'complete',
    documentElement: docEl,
    body: { appendChild(el) { if (el && el.id) byId.set(el.id, el); return el; } },
    createElement: makeEl,
    getElementById: (id) => byId.get(id) || null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener(ev, fn) { (docListeners[ev] = docListeners[ev] || []).push(fn); }
  };
  const win = {
    document: doc,
    CSS: { supports: () => true },
    matchMedia: () => ({ matches: false }),
    scrollTo() {},
    addEventListener() {},
    setTimeout: (fn) => { fn(); return 0; },
    requestAnimationFrame: (fn) => { fn(); return 0; },
    TGIC: (n) => `<svg data-ic="${n}"></svg>`
  };
  win.window = win;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'shell/shell.js'), 'utf8'), win, { filename: 'shell/shell.js' });

  const qf = byId.get('tgFocusBtn');
  assert.ok(qf, 'Expected standalone #tgFocusBtn to be mounted');
  assert.equal(qf.getAttribute('data-dk'), 'focus');
  for (const fn of (docListeners.click || [])) fn({ target: qf, detail: 1 });
  assert.equal(win.TGAT1Shell.isFocus(), true, 'Clicking #tgFocusBtn must enable Focus Mode');
  assert.equal(qf.getAttribute('aria-pressed'), 'true');
  assert.equal(qf.classList.contains('is-active'), true);
  assert.equal(typeof win.TGAT1Shell.closeOverlays, 'function');
});

test('v62 Ask AI routes photo attachments to vision models with inlineData and grounds TGAT1 idioms locally at 0ms', async () => {
  const calls = [];
  const store = new Map([['tgat1_gemini_key_v1', 'TEST_KEY'], ['tgat1_gemini_model_v1', 'gemma-3-4b-it']]);
  const doc = {
    readyState: 'complete',
    body: { appendChild() {}, innerText: '' },
    documentElement: {},
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {},
    createElement: () => ({ id: '', className: '', innerHTML: '', hidden: true, setAttribute() {}, querySelector: () => null }),
  };
  const win = {
    document: doc,
    location: { protocol: 'https:', hash: '#exam' },
    navigator: { onLine: true },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    TGAT1_IDIOMS: { entries: [{ idiom: 'take a rain check', th: 'ขอเลื่อนนัดไปคราวหน้า', ex: 'Can I take a rain check on dinner?' }] },
    setTimeout, clearTimeout, Date,
    fetch: async (url, init) => {
      calls.push({ url: String(url), body: init && init.body ? JSON.parse(init.body) : null });
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'ข้อนี้ตอบ B เพราะ…' }] } }] }),
      };
    },
  };
  win.window = win;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learn/ask-ai.js'), 'utf8'), win, { filename: 'learn/ask-ai.js' });
  const ai = win.TGAT1AskAI;

  // 1) Local 0ms idiom lookup
  const idmHit = ai.lookupLocal('take a rain check แปลว่าอะไร');
  assert.ok(idmHit.includes('ขอเลื่อนนัด'), `Expected local idiom match, got: ${idmHit}`);

  // 2) Photo attachment bypasses text-only gemma-3-4b-it and includes inlineData
  const res = await ai.ask('ช่วยเฉลยข้อนี้ในรูป', null, null, true, {
    image: { mimeType: 'image/jpeg', data: 'AAAA', dataUrl: 'data:image/jpeg;base64,AAAA' }
  });
  assert.equal(res.ok, true);
  assert.notEqual(res.model, 'gemma-3-4b-it', 'Vision requests must route away from text-only gemma-3-4b-it');
  const reqCall = calls[0];
  assert.ok(reqCall && reqCall.body.contents[0].parts.some((p) => p.inlineData && p.inlineData.data === 'AAAA'), 'Request must include inlineData payload');
});

test('v62 Fuzzy Spelling editDist, TCAS Score Predictor, storageStats, and Android haptic SFX work cleanly', () => {
  const { win } = loadV60Env();
  const Labs = win.TGAT1V60Labs;

  // Fuzzy Levenshtein edit distance
  assert.equal(Labs.editDist('adapt', 'ADAPT'), 0);
  assert.equal(Labs.editDist('develop', 'devlop'), 1);
  assert.equal(Labs.editDist('receive', 'recieve'), 2);

  // TCAS Score Predictor
  const pred = Labs.computeTcasPrediction();
  assert.ok(pred.score >= 20 && pred.score <= 98);
  assert.ok(pred.lo <= pred.score && pred.hi >= pred.score);
  assert.ok(typeof pred.weakest === 'string' && pred.weakest.length > 0);

  // Storage stats
  const mem = Labs.storageStats();
  assert.ok(typeof mem.kb === 'number' && typeof mem.pct === 'number');

  // Android haptics + sound engine
  const vibs = [];
  const sWin = {
    document: { readyState: 'complete', addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], documentElement: { getAttribute: () => null } },
    navigator: { vibrate: (p) => { vibs.push(p); return true; } },
    localStorage: { getItem: () => null },
    addEventListener() {},
  };
  sWin.window = sWin;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'shell/sounds.js'), 'utf8'), sWin, { filename: 'shell/sounds.js' });
  assert.ok(sWin.TGAT1Sound && typeof sWin.TGAT1Sound.play === 'function');
  sWin.TGAT1Sound.play('ok');
  sWin.TGAT1Sound.play('bad');
  assert.equal(vibs.length, 2, 'Expected Android haptic vibrate calls for ok and bad feedback');
});



