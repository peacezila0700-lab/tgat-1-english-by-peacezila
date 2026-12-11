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

test('Conversation turn-by-turn formatting, editorial reading paragraphs, and clean CSS bundle integrity', () => {
  const { win, questions } = loadV60Env();
  const V60 = win.TGAT1V60;
  assert.equal(typeof V60.formatDialogue, 'function');
  assert.equal(typeof V60.formatPassage, 'function');

  // 1) Long conversation renders separate speaker-by-speaker turns and highlights ONLY the asked blank
  const longQ = questions.find((q) => q.category === 'long' && /\(2\)/.test(q.prompt));
  assert.ok(longQ, 'Expected long conversation question for blank (2)');
  const dlgHtml = V60.formatDialogue(longQ.context, V60.extractTargetBlank(longQ.prompt));
  assert.ok(dlgHtml.includes('v60-dlg'), 'Expected .v60-dlg wrapper');
  assert.ok((dlgHtml.match(/class="v60-turn /g) || []).length >= 6, 'Expected individual .v60-turn rows for each speaker turn');
  assert.ok(dlgHtml.includes('is-s1') && dlgHtml.includes('is-s2'), 'Expected alternating speaker styling');
  assert.ok(dlgHtml.includes('v60-blank is-target">(2)'), 'Expected asked blank (2) to be highlighted as target');
  assert.ok(dlgHtml.includes('v60-blank">(1) ____</span>'), 'Expected non-target blank (1) to stay muted');

  // 2) Dense Reading Comprehension passage splits into multiple readable editorial paragraphs
  const rcQ = questions.find((q) => q.category === 'rc' && String(q.context || '').length > 600);
  assert.ok(rcQ, 'Expected long Reading Comprehension passage');
  const rcHtml = V60.formatPassage(rcQ.context, null);
  assert.ok(rcHtml.includes('v60-read-body'), 'Expected .v60-read-body container');
  assert.ok((rcHtml.match(/<p class="v60-para">/g) || []).length >= 2, 'Expected long brick passage to split into >= 2 readable paragraphs');

  // 3) bundle.css stays <= 530,000 bytes, uses centered reading flow, and has ZERO unbalanced selector parens
  const bundle = fs.readFileSync(path.join(ROOT, 'bundle.css'), 'utf8');
  assert.ok(Buffer.byteLength(bundle, 'utf8') <= 530_000, 'bundle.css must remain <= 530,000 bytes');
  for (const cls of ['.v60-read-flow', '.v60-dlg', '.v60-turn', '.v60-spk', '.v60-blank.is-target', '.v60-para']) {
    assert.ok(bundle.includes(cls), `bundle.css missing ${cls}`);
  }
  assert.equal(bundle.includes('.v60-split-ready'), false, 'Old cramped 2-column .v60-split-ready must be removed');
  const sels = [...bundle.matchAll(/(?:^|[{}])([^{}@;]+)\{/g)].map((m) => m[1]);
  const badParen = sels.filter((s) => {
    let d = 0;
    for (const ch of s) { if (ch === '(') d++; else if (ch === ')') { d--; if (d < 0) return true; } }
    return d !== 0;
  });
  assert.equal(badParen.length, 0, `Found unbalanced-paren selectors in bundle.css: ${badParen.slice(0, 3).join(' | ')}`);
});

test('v64 In-App 20-Item Upgrade: Chapter 1 rebalance, Gemma 3 429 fallback, autopilot guard, and reading/exam UX', async () => {
  // 1) Chapter 1 gentle onboarding rebalance (still 36 chapters)
  const lpWin = {};
  lpWin.window = lpWin;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learning-path-data.js'), 'utf8'), lpWin, { filename: 'learning-path-data.js' });
  const lp = lpWin.TGAT1_PATH_DATA;
  assert.ok(lp && Array.isArray(lp.chapters) && lp.chapters.length === 36, 'Expected 36 chapters intact');
  const ch1 = lp.chapters[0];
  assert.ok(ch1.words.length <= 16, `Chapter 1 words should be <= 16, got ${ch1.words.length}`);
  assert.equal(ch1.practice.r.length, 4, 'Chapter 1 reading practice should start gently with 4 blanks');
  assert.equal(ch1.practice.s.includes('S06-Q004'), false, 'Chapter 1 must not include difficulty-3 S06-Q004');

  // 2) Ask AI defaults to gemma-3-12b-it in real https browser & auto-falls back to Gemma 3 on Gemini 429
  const calls = [];
  const store = new Map([['tgat1_gemini_key_v1', 'TEST_KEY']]);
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
  const aiWin = {
    document: doc,
    location: { protocol: 'https:', hash: '#exam' },
    navigator: { onLine: true },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    setTimeout: (fn) => { fn(); return 0; }, clearTimeout: () => {}, Date,
    fetch: async (url) => {
      const u = String(url);
      calls.push(u);
      if (u.includes('gemini-')) {
        return { ok: false, status: 429, json: async () => ({ error: { message: 'RESOURCE_EXHAUSTED' } }) };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'คำตอบจาก Gemma 3 12B' }] } }] }),
      };
    },
  };
  aiWin.window = aiWin;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learn/ask-ai.js'), 'utf8'), aiWin, { filename: 'learn/ask-ai.js' });
  assert.equal(aiWin.TGAT1AskAI.getModel(), 'gemma-3-12b-it', 'Real https browser default model must be gemma-3-12b-it');
  // Even if user manually picked gemini-3.1-flash-lite and hits 429, auto-fallback reaches gemma-3-12b-it
  aiWin.TGAT1AskAI.setModel('gemini-3.1-flash-lite');
  const res = await aiWin.TGAT1AskAI.ask('คำว่า resilient แปลว่าอะไรในบริบทข่าวนี้', null, null, true);
  assert.equal(res.ok, true, '429 on Gemini models must auto-fallback to Gemma 3');
  assert.equal(res.model, 'gemma-3-12b-it');
  assert.ok(calls.some((u) => u.includes('gemma-3-12b-it')), 'Expected automatic fallback call to gemma-3-12b-it');

  // 3) Silent background AI autopilot is OFF by default when !force (prevents hidden quota drain)
  const agWin = {
    document: doc,
    localStorage: { getItem: (k) => (k === 'tgat1_gemini_key_v1' ? 'TEST_KEY' : null), setItem() {} },
    navigator: { onLine: true },
    TGAT1HubScience: { getAutopilotState: () => ({ enabled: true, observedTotal: 10, lastAiSyncAt: 0, lastAiSyncMilestone: 0 }) },
    TGAT1AskAI: { hasKey: () => true, ask: async () => { throw new Error('Should not call network when autopilot is manual_only'); } },
    fetch: async () => { throw new Error('Should not call network when autopilot is manual_only'); },
  };
  agWin.window = agWin;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learn/ai-agent-core.js'), 'utf8'), agWin, { filename: 'learn/ai-agent-core.js' });
  const autoRes = await agWin.TGAT1AIAgent.maybeRunSilentAutopilot(agWin, false);
  assert.equal(autoRes && autoRes.skipped, 'manual_only', 'Silent autopilot must skip network unless opted in or forced');

  // 4) High-contrast speaker badges, filled TC blanks, RC keyword spotlight, collapsible distractors, concrete hints & A-/A+ zoom
  const { win, questions } = loadV60Env();
  const V60 = win.TGAT1V60;
  const dlg = V60.formatDialogue('Anna: Hi!\nBen: What do you think about (1) ____?', '1', { '1': 'the plan' });
  assert.ok(dlg.includes('v60-spk is-spk0') && dlg.includes('v60-spk is-spk1'), 'Expected high-contrast speaker badges is-spk0 / is-spk1');
  assert.ok(dlg.includes('v60-blank is-filled') && dlg.includes('the plan'), 'Expected answered blank to fill inline');

  const rcSpot = V60.extractRcSpotTerms('What does the word "resilient" in paragraph 1 mean?');
  assert.deepEqual(Array.from(rcSpot), ['resilient']);
  const spotted = V60.formatPassage('Cities must become resilient to climate change.', null, {}, rcSpot);
  assert.ok(spotted.includes('<mark class="v60-kw-spot">resilient</mark>'), 'Expected RC keyword spotlight mark');

  const qSample = questions.find((q) => q.category === 'tc' && q.options && q.options.length === 4);
  const hint = V60.buildConcreteHint(qSample);
  assert.ok(hint && hint.length > 12, 'Expected concrete non-empty hint');
  const expHtml = V60.explainQuestion(qSample, (qSample.answer + 1) % 4);
  assert.ok(expHtml.includes('v60-exp-others'), 'Expected collapsible secondary distractor explanation');

  assert.equal(V60.stepReadSize(1), 'lg');
  assert.equal(V60.stepReadSize(-1), 'md');

  // 5) Detached Ask AI FAB + v64 CSS classes present in bundle.css with zero dark-mode leaks
  const bundle = fs.readFileSync(path.join(ROOT, 'bundle.css'), 'utf8');
  for (const cls of ['.v60-spk.is-spk0', '.v60-spk.is-spk1', '.v60-blank.is-filled', 'mark.v60-kw-spot', '.v60-qstrip', '.v60-elim-x', '.v60-struck', '.v60-tier.is-easy', '.v60-mid-rest', '.v60-exp-others', '.askai-quota-cta']) {
    assert.ok(bundle.includes(cls), `bundle.css missing v64 class ${cls}`);
  }
  assert.equal(bundle.includes('html[data-dock-hide] .askai-fab'), false, 'Ask AI FAB must be detached from bottom dock-hide');
});

test('v65 86-Item Upgrade: Ch.2-6 smooth ramp, Curriculum/Exam/Vocab/Games modules, SFX volume, Ask AI Cat 8 & strict guardrails', () => {
  // 1) Chapters 1-6 gradual onboarding ramp (36 chapters intact)
  const lpWin = {};
  lpWin.window = lpWin;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learning-path-data.js'), 'utf8'), lpWin, { filename: 'learning-path-data.js' });
  const chs = lpWin.TGAT1_PATH_DATA.chapters;
  assert.equal(chs.length, 36);
  assert.deepEqual(Array.from(chs.slice(0, 6), (c) => c.words.length), [14, 16, 18, 20, 22, 24]);

  // 2) Both v65 modules obey strict guardrails (0 MutationObservers, 0 inline handlers, 0 window.alert)
  for (const rel of ['learn/v65-curriculum-exam.js', 'learn/v65-vocab-games-labs.js']) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(/new\s+MutationObserver\b/.test(src), false, `${rel} must not add MutationObservers`);
    assert.equal(/\son(?:click|change|input|keydown|submit)\s*=/i.test(src), false, `${rel} must not use inline on*= handlers`);
    assert.equal(/\b(?:window\.)?alert\s*\(/.test(src), false, `${rel} must not call window.alert`);
  }

  // 3) Load both v65 modules in sandbox and test core functions
  const store = new Map();
  const attrs = new Map();
  const docEl = {
    setAttribute(k, v) { attrs.set(k, String(v)); },
    removeAttribute(k) { attrs.delete(k); },
    getAttribute(k) { return attrs.get(k) || ''; },
    style: { setProperty() {} }
  };
  const doc = {
    readyState: 'complete',
    documentElement: docEl,
    body: { appendChild() {} },
    addEventListener() {},
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    createElement: () => ({ id: '', className: '', innerHTML: '', setAttribute() {}, appendChild() {}, remove() {}, querySelector: () => null })
  };
  const win = {
    document: doc,
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k)
    },
    STUDIO_DATA: {
      words: [
        { w: 'address', pos: 'v.', th: 'จัดการปัญหา / ที่อยู่', ex: 'We must address climate change.' },
        { w: 'solar', pos: 'adj.', th: 'เกี่ยวกับพลังงานแสงอาทิตย์', ex: 'Solar panels save energy.' }
      ]
    },
    addEventListener() {},
    setTimeout() { return 0; },
    clearTimeout() {},
    Date, Math, JSON, Array, Object, String, Number, RegExp, Error, Set
  };
  win.window = win;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learn/v65-curriculum-exam.js'), 'utf8'), win, { filename: 'learn/v65-curriculum-exam.js' });
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learn/v65-vocab-games-labs.js'), 'utf8'), win, { filename: 'learn/v65-vocab-games-labs.js' });

  const V65 = win.TGAT1V65;
  const Labs = win.TGAT1V65Labs;
  assert.ok(V65 && Labs);
  assert.equal(V65.isSepiaOn(), false, 'Warm Sepia must be OFF by default');
  assert.equal(V65.toggleSepia(true), true);
  assert.equal(attrs.get('data-sepia'), '1');
  assert.equal(V65.toggleSepia(false), false);
  assert.equal(V65.detectFormality('Would you mind helping me, sir?').includes('ทางการ'), true);
  assert.equal(V65.detectFormality('Hey dude, wanna hang out?').includes('กันเอง'), true);
  assert.ok(V65.renderDoDontHtml('conn').includes('DESPITE'));

  assert.equal(Object.keys(Labs.polysemy).length >= 15, true);
  assert.equal(Labs.tenses.length, 12);
  const ranked = Labs.searchVocabRanked('จัดการ', { pos: 'v' });
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].w, 'address');
  assert.equal(Labs.toggleBookmark('S01-Q001'), true);
  assert.equal(Labs.toggleZenMode(), true);

  // 4) Independent SFX volume in sounds.js
  const sStore = new Map();
  const sWin = {
    document: doc,
    localStorage: { getItem: (k) => sStore.get(k) || null, setItem: (k, v) => sStore.set(k, String(v)) },
    navigator: {},
    addEventListener() {}
  };
  sWin.window = sWin;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'shell/sounds.js'), 'utf8'), sWin, { filename: 'shell/sounds.js' });
  assert.equal(sWin.TGAT1Sound.getVolume(), 0.7);
  sWin.TGAT1Sound.setVolume(0.35);
  assert.equal(sWin.TGAT1Sound.getVolume(), 0.35);

  // 5) Ask AI Category 8 APIs: side-panel dock, per-model quota label, notes, FAB reset
  const aiStore = new Map([['tgat1_gemini_key_v1', 'TEST_KEY']]);
  const aiWin = {
    document: doc,
    location: { protocol: 'https:' },
    navigator: { onLine: true },
    localStorage: { getItem: (k) => aiStore.get(k) || null, setItem: (k, v) => aiStore.set(k, String(v)), removeItem: (k) => aiStore.delete(k) },
    setTimeout() { return 0; }, clearTimeout() {}, Date
  };
  aiWin.window = aiWin;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learn/ask-ai.js'), 'utf8'), aiWin, { filename: 'learn/ask-ai.js' });
  assert.equal(aiWin.TGAT1AskAI.isSideDockOn(), false);
  aiWin.TGAT1AskAI.setSideDock(true);
  assert.equal(aiWin.TGAT1AskAI.isSideDockOn(), true);
  assert.ok(aiWin.TGAT1AskAI.formatModelQuotaLabel('gemma-3-12b-it').includes('14,400'));
  assert.equal(typeof aiWin.TGAT1AskAI.resetFabPosition, 'function');
  assert.equal(typeof aiWin.TGAT1AskAI.getSavedNotes, 'function');

  // 6) v65 CSS classes compiled into bundle.css cleanly under 530KB
  const bundle = fs.readFileSync(path.join(ROOT, 'bundle.css'), 'utf8');
  assert.ok(Buffer.byteLength(bundle, 'utf8') <= 530_000);
  for (const cls of ['html[data-sepia="1"]', 'mark.v65-neg-trap', '.v65-pnum', '.v65-doc-email', '.v65-tl-svg', '.askai-messenger.is-sidedock', '.v65-drawer', '.v65-tile', '.v65-crop-rect']) {
    assert.ok(bundle.includes(cls), `bundle.css missing ${cls}`);
  }
});

test('v65.1 smooth 36-chapter difficulty curve, clean UI guard, labs & Ask AI upgrades', () => {
  const dataCtx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data-vault.js'), 'utf8'), dataCtx, { filename: 'data-vault.js' });
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learning-path-data.js'), 'utf8'), dataCtx, { filename: 'learning-path-data.js' });
  const rawVault = dataCtx.window.__TGAT1_DATA && dataCtx.window.__TGAT1_DATA.vault;
  assert.ok(rawVault && Array.isArray(rawVault[0]) && Array.isArray(rawVault[1]), 'Expected packed data-vault.js payload');
  const pool = rawVault[0];
  const bankMap = new Map(rawVault[1].map((row) => [pool[row[0]], { id: pool[row[0]], difficulty: row[12] }]));
  assert.equal(bankMap.size, 1200, 'Expected all 1200 questions unpacked');
  const chAvg = (chNo) => {
    const ch = dataCtx.window.TGAT1_PATH_DATA.chapters[chNo - 1];
    const items = Object.values(ch.practice).flat();
    const diffs = items
      .map((it) => bankMap.get(typeof it === 'string' ? it : (it && it.id)))
      .filter(Boolean)
      .map((q) => q.difficulty);
    return {
      avg: diffs.reduce((a, b) => a + b, 0) / diffs.length,
      d3: diffs.filter((d) => d === 3).length
    };
  };
  const c1 = chAvg(1), c6 = chAvg(6), c20 = chAvg(20), c36 = chAvg(36);
  assert.equal(c1.d3, 0, 'Chapter 1 must have 0 hard diff-3 items');
  assert.equal(c6.d3, 0, 'Chapter 6 must have 0 hard diff-3 items');
  assert.ok(c1.avg < c20.avg && c20.avg < c36.avg, `Expected smooth curve: Ch1=${c1.avg.toFixed(2)} < Ch20=${c20.avg.toFixed(2)} < Ch36=${c36.avg.toFixed(2)}`);

  const store = new Map();
  const sStore = new Map();
  let appendedTags = [];
  let appMode = 'vocab';
  const appEl = {
    querySelector(sel) {
      if (appMode === 'lesson' && sel.includes('.lh-top')) return { className: 'lh-top' };
      if (appMode === 'hubOverview' && sel.includes('.lh-main')) return { className: 'lh-main' };
      return null;
    },
    querySelectorAll() { return []; },
    appendChild(el) { appendedTags.push(el.tagName + ':' + (el.className || '')); return el; }
  };
  const doc = {
    readyState: 'complete',
    documentElement: { setAttribute() {}, removeAttribute() {}, style: { setProperty() {} } },
    body: { appendChild() {} },
    addEventListener() {},
    getElementById(id) { return id === 'app' ? appEl : null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement(tag) {
      return { tagName: String(tag || 'div').toUpperCase(), className: '', innerHTML: '', setAttribute() {}, classList: { add() {}, toggle() {}, remove() {} }, style: {}, appendChild() {}, remove() {}, querySelector() { return null; } };
    }
  };
  let rawDue = Array.from({ length: 40 }, (_, i) => 'w' + i);
  const win = {
    document: doc,
    location: { protocol: 'https:' },
    navigator: { onLine: true },
    STUDIO_PAGE: 'vocab',
    STUDIO_DATA: { words: [{ w: 'address', pos: 'v', th: 'จัดการปัญหา', cat: 'ทั่วไป', level: 'B', ipa: 'əˈdres' }] },
    STUDIO_VSTATE: { items: {} },
    studioDueWords: () => rawDue.slice(),
    localStorage: {
      getItem: (k) => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
      get length() { return store.size; },
      key: (i) => Array.from(store.keys())[i] || null
    },
    sessionStorage: {
      getItem: (k) => sStore.has(k) ? sStore.get(k) : null,
      setItem: (k, v) => sStore.set(k, String(v)),
      removeItem: (k) => sStore.delete(k)
    },
    addEventListener() {},
    setTimeout() { return 0; }, clearTimeout() {}, setInterval() { return 0; }, clearInterval() {}, Date
  };
  win.window = win;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learn/v65-curriculum-exam.js'), 'utf8'), win, { filename: 'learn/v65-curriculum-exam.js' });
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learn/v65-vocab-games-labs.js'), 'utf8'), win, { filename: 'learn/v65-vocab-games-labs.js' });
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learn/ask-ai.js'), 'utf8'), win, { filename: 'learn/ask-ai.js' });

  const Labs = win.TGAT1V65Labs;
  const V65 = win.TGAT1V65;
  const AI = win.TGAT1AskAI;

  // Clean UI guard: NEVER inject .v65-hub-bar inside an active lesson (.lh-top), ONLY append collapsed <details> on hub overview
  win.STUDIO_PAGE = 'hub';
  appMode = 'lesson';
  appendedTags = [];
  V65.onRender();
  assert.equal(appendedTags.some((t) => t.includes('v65-hub-bar')), false, 'Active lesson must stay spotless with zero .v65-hub-bar injection');
  appMode = 'hubOverview';
  appendedTags = [];
  V65.onRender();
  assert.equal(appendedTags.some((t) => t.startsWith('DETAILS:') && t.includes('v65-hub-bar')), true, 'Hub overview should append closed-by-default <details class="v65-drawer v65-hub-bar"> at bottom');

  assert.equal(Labs.errorItems.length, 36, 'Error Spotting must have 36 items');
  assert.ok(Object.keys(Labs.phrasalGroups).length >= 8, 'Phrasal Lab must cover 8 root verbs');
  assert.ok(Labs.unscrambleItems.length >= 10, 'Sentence Unscramble must have 10 sentences');
  assert.equal(win.studioDueWords().length, 25, 'Default daily SRS cap of 25 must enforce on studioDueWords()');
  const d3 = Labs.bumpDaily3('vocab', 10);
  assert.equal(d3.vocab, true, 'Daily3 vocab task must auto-check at 10');
  assert.equal(Labs.syncVocabToSRS('address', true), true, 'Game vocab answer must sync to SRS');
  assert.equal(Labs.recordGameRun('ReplyRush', 950).length, 1);

  assert.equal(typeof V65.startAlternateChapterPractice, 'function');
  assert.equal(typeof V65.openBubbleSheetOverview, 'function');
  assert.equal(typeof V65.openBlindReviewModal, 'function');
  assert.equal(typeof V65.openSkimScanDrill, 'function');
  assert.ok(V65.detectSpeakingFunction('Would you mind helping me?').includes('Request'));

  assert.equal(AI.getReplyDepth(), 'short');
  assert.equal(AI.setReplyDepth('detail'), 'detail');
  assert.equal(AI.getReplyDepth(), 'detail');
  assert.equal(typeof AI.exportSavedNotesTxt, 'function');
  assert.equal(typeof AI.loadSessionChat, 'function');

  for (const rel of ['learn/v65-curriculum-exam.js', 'learn/v65-vocab-games-labs.js']) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(/new\s+MutationObserver\b/.test(src), false, `${rel} must not use MutationObserver`);
    assert.equal(/\bon(?:click|change|input|submit)=/i.test(src), false, `${rel} must not use inline handlers`);
    assert.equal(/\b(?:window\.)?alert\s*\(/.test(src), false, `${rel} must not use window.alert`);
  }
});




