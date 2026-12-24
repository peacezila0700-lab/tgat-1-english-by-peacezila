/**
 * 481-askai-context.mjs — Smart Knowledge Digest, Auto Screen Context,
 * Multi-turn Conversation History & Context-Scoped Cache Tests.
 *
 * Run: node --test tests/481-askai-context.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function makeDom({ page = 'exam', title = 'Text Completion · ข้อ 1', stem = 'The manager insisted that the report ___ by Friday.', opts = ['A) submit', 'B) be submitted', 'C) submitting', 'D) submitted'], passage = '' } = {}) {
  const store = new Map([['tgat1_gemini_key_v1', 'TEST-KEY']]);
  const calls = [];
  const listeners = {};
  const feedEl = {
    id: 'askAiFeed',
    innerHTML: '',
    scrollTop: 0,
    scrollHeight: 100,
    querySelectorAll: () => [],
  };
  const subEl = { id: 'askAiSub', textContent: '' };
  const inputEl = { id: 'askAiInput', value: '', focus() {} };

  const makeMockNode = text => ({ innerText: text, textContent: text, hidden: false, closest: () => null });
  let curStem = stem;
  let curOpts = opts;
  let curTitle = title;
  let curPassage = passage;

  const appEl = {
    id: 'app',
    hidden: false,
    querySelector(sel) {
      if (sel.includes('.vault-title') || sel.includes('.st-title')) return makeMockNode(curTitle);
      if (sel.includes('.vault-prompt') || sel.includes('.lh-stem')) return makeMockNode(curStem);
      if (sel.includes('.rt-passage-pane') && curPassage) return makeMockNode(curPassage);
      return null;
    },
    querySelectorAll(sel) {
      if (sel.includes('.vault-option') || sel.includes('.lh-opt')) return curOpts.map(makeMockNode);
      return [];
    },
  };

  const doc = {
    readyState: 'complete',
    body: { appendChild() {}, children: [] },
    getElementById(id) {
      if (id === 'askAiFeed') return feedEl;
      if (id === 'askAiSub') return subEl;
      if (id === 'askAiInput') return inputEl;
      if (id === 'app') return appEl;
      return null;
    },
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: (t, fn) => { (listeners[t] ||= []).push(fn); },
    createElement: tag => ({
      tagName: tag, className: '', id: '', hidden: false, innerHTML: '', textContent: '',
      setAttribute() {}, appendChild() {}, querySelector: () => null,
    }),
  };

  const win = {
    document: doc,
    STUDIO_PAGE: page,
    STUDIO_PROFILE: { target: 80 },
    studioWeakPart: () => ({ name: 'Text Completion', acc: 55 }),
    studioDueWords: () => ['inevitable', 'resilient'],
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
    },
    navigator: { onLine: true },
    AbortController,
    Date,
    Math,
    setTimeout,
    clearTimeout,
    fetch(url, init) {
      const body = JSON.parse(init.body);
      calls.push({ url, body });
      const txt = '1) ตอบ ' + curOpts[1] + ' (Subjunctive)';
      if (/streamGenerateContent/.test(String(url))) {
        const chunk = new TextEncoder().encode('data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: txt }] }, finishReason: 'STOP' }] }) + '\n\n');
        let done = false;
        return Promise.resolve({
          ok: true,
          status: 200,
          body: {
            getReader: () => ({
              read: () => done ? Promise.resolve({ done: true }) : ((done = true), Promise.resolve({ done: false, value: chunk })),
            }),
          },
        });
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          candidates: [{ content: { parts: [{ text: txt }] }, finishReason: 'STOP' }],
        }),
      });
    },
  };
  win.window = win;
  vm.runInNewContext(fs.readFileSync('learn/ask-ai.js', 'utf8'), win, { filename: 'learn/ask-ai.js' });

  return {
    win,
    calls,
    feedEl,
    subEl,
    listeners,
    setQuestion(nextTitle, nextStem, nextOpts) {
      curTitle = nextTitle;
      curStem = nextStem;
      curOpts = nextOpts;
    },
  };
}

const flush = () => new Promise(r => setImmediate(r));

test('Ask AI systemInstruction carries TGAT1 Knowledge Digest + live screen question automatically', async () => {
  const m = makeDom();
  m.win.TGAT1AskAI.open('', false);
  assert.ok(/Text Completion/.test(m.subEl.textContent), 'header subtitle reflects active question topic');
  assert.ok(/data-askai-quick=/.test(m.feedEl.innerHTML), 'empty drawer shows 1-tap contextual quick chips');

  // Click a quick-ask chip (simulate user asking without copy-pasting the question!)
  const qText = 'อธิบายข้อนี้หรือหน้านี้ให้เข้าใจง่ายๆ หน่อย';
  const chip = {
    closest: sel => (sel === '[data-askai-quick]' ? { getAttribute: () => qText } : null),
  };
  (m.listeners.click || []).forEach(fn => fn({ target: chip, preventDefault() {} }));
  await flush(); await flush();

  assert.equal(m.calls.length, 1);
  const sys = m.calls[0].body.systemInstruction.parts[0].text;
  assert.ok(sys.includes('TGAT1 (60 ข้อ'), 'includes TGAT1 60Q structure digest');
  assert.ok(sys.includes('30 วัน') && sys.includes('30 บท') && sys.includes('4,217 คำ'), 'includes Learning Hub & Vocab digest');
  assert.ok(sys.includes('เป้า 80 คะแนน') && sys.includes('Text Completion (55%)'), 'includes learner stats & weak part');
  assert.ok(sys.includes('The manager insisted that the report ___ by Friday.'), 'auto-extracts active stem');
  assert.ok(sys.includes('B) be submitted'), 'auto-extracts active choices');
});

test('Ask AI preserves multi-turn conversation history and avoids cross-question stale cache', async () => {
  const m = makeDom();
  m.win.TGAT1AskAI.open('', false);

  const send = text => {
    const btn = { closest: sel => (sel === '[data-askai-quick]' ? { getAttribute: () => text } : null) };
    (m.listeners.click || []).forEach(fn => fn({ target: btn, preventDefault() {} }));
  };

  // Turn 1 on Question 1
  send('ข้อนี้ตอบอะไร');
  await flush(); await flush();
  assert.equal(m.calls.length, 1);
  assert.equal(m.calls[0].body.contents.length, 1);

  // Turn 2 follow-up on same question includes Q1 + A1 + Q2
  send('แล้วข้อ A ผิดตรงไหน');
  await flush(); await flush();
  assert.equal(m.calls.length, 2);
  const roles = m.calls[1].body.contents.map(c => c.role);
  assert.deepEqual(roles, ['user', 'model', 'user']);
  assert.ok(m.calls[1].body.contents[0].parts[0].text.includes('ข้อนี้ตอบอะไร'));
  assert.ok(m.calls[1].body.contents[1].parts[0].text.includes('Subjunctive'));
  assert.ok(m.calls[1].body.contents[2].parts[0].text.includes('แล้วข้อ A ผิดตรงไหน'));

  // Clear chat and switch to Question 2, asking same phrase "ข้อนี้ตอบอะไร" must NOT hit Q1's cache!
  const clrBtn = { closest: sel => (sel === '[data-askai-clear]' ? {} : null) };
  (m.listeners.click || []).forEach(fn => fn({ target: clrBtn, preventDefault() {} }));
  m.setQuestion('Text Completion · ข้อ 2', 'Had she ___ earlier, we would have caught the train.', ['A) leave', 'B) left', 'C) leaving', 'D) leaves']);

  send('ข้อนี้ตอบอะไร');
  await flush(); await flush();
  assert.equal(m.calls.length, 3, 'context hash changed so Question 2 asks Gemini instead of returning Question 1 cache');
  assert.ok(m.calls[2].body.systemInstruction.parts[0].text.includes('Had she ___ earlier'));
});

test('Customization Center: 7 animations toggle cleanly and theme switches avoid DOM rebuilds', () => {
  const attrs = new Map();
  const listeners = {};
  const store = new Map();
  let outerRebuildCount = 0;
  let swapSeenDuringSetTheme = false;
  const panel = {
    querySelectorAll: () => [],
    querySelector: () => null,
    get outerHTML() { return '<section id="czPanel"></section>'; },
    set outerHTML(_v) { outerRebuildCount++; },
  };
  const doc = {
    readyState: 'complete',
    documentElement: {
      offsetHeight: 800,
      setAttribute(k, v) { attrs.set(k, String(v)); },
      removeAttribute(k) { attrs.delete(k); },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      style: { setProperty() {} },
    },
    getElementById: id => (id === 'czPanel' ? panel : null),
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: (t, fn) => { (listeners[t] ||= []).push(fn); },
    createElement: () => ({ className: '', innerHTML: '', appendChild() {}, setAttribute() {} }),
  };
  let curTheme = 'daylight';
  const win = {
    document: doc,
    scrollY: 0,
    scrollTo() {},
    setTimeout, clearTimeout,
    TGAT1Prefs: {
      get: () => ({ theme: curTheme, fontSize: 17, animSpeed: '0.25s' }),
      setTheme: t => {
        swapSeenDuringSetTheme = attrs.get('data-theme-swap') === '1';
        curTheme = t;
        win.TGAT1Custom.syncMode(t === 'midnight' ? 'dark' : 'light', t);
      },
      setFontSize() {},
      setAnimSpeed() {},
    },
    TGAT1FX: { motion: () => 'full', setMotion() {} },
    TGAT1Skin: { get: () => '103', set() {}, pickerHtml: () => '' },
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
    },
  };
  win.window = win;
  vm.runInNewContext(fs.readFileSync('custom/custom.js', 'utf8'), win, { filename: 'custom/custom.js' });

  // Default: all 7 animations active
  for (const attr of ['data-cz-ambient', 'data-cz-stagger', 'data-cz-shimmer', 'data-cz-bloom', 'data-cz-prog', 'data-cz-pagespring']) {
    assert.equal(attrs.get(attr), 'on', `default ${attr} is on`);
  }
  assert.equal(attrs.has('data-cz-confetti'), false, 'confetti enabled by default');

  // Toggle single animation off cleanly
  win.TGAT1Custom.set('buttonShimmer', 'off');
  assert.equal(attrs.get('data-cz-shimmer'), 'off');
  assert.equal(attrs.get('data-cz-stagger'), 'on');

  // Master fx off disables every single effect attribute
  win.TGAT1Custom.set('fx', 'off');
  for (const attr of ['data-cz-ambient', 'data-cz-stagger', 'data-cz-shimmer', 'data-cz-bloom', 'data-cz-prog', 'data-cz-pagespring', 'data-cz-confetti']) {
    assert.equal(attrs.get(attr), 'off', `${attr} disabled when master fx is off`);
  }

  // Enabling one individual effect auto-enables master fx
  win.TGAT1Custom.set('cardStagger', 'on');
  assert.equal(win.TGAT1Custom.get().fx, 'on');
  assert.equal(attrs.get('data-cz-stagger'), 'on');

  // Quick preset fxall off / on
  const clickAttr = (name, val) => {
    const el = {
      closest: sel => (sel.includes(name) ? el : null),
      hasAttribute: k => k === name,
      getAttribute: k => (k === name ? val : null),
    };
    (listeners.click || []).forEach(fn => fn({ target: el, preventDefault() {} }));
  };
  clickAttr('data-cz-fxall', 'off');
  assert.equal(attrs.get('data-cz-fx'), 'off');
  assert.equal(attrs.get('data-cz-stagger'), 'off');
  clickAttr('data-cz-fxall', 'on');
  assert.equal(attrs.get('data-cz-ambient'), 'on');
  assert.equal(attrs.get('data-cz-shimmer'), 'on');

  // Theme light/dark swaps use swap lock (data-theme-swap="1") and NEVER rebuild #czPanel via outerHTML
  clickAttr('data-cz-light', 'matcha');
  assert.equal(curTheme, 'matcha');
  assert.equal(swapSeenDuringSetTheme, true, 'data-theme-swap="1" active while theme updates');
  win.TGAT1Custom.set('mode', 'oled');
  assert.equal(attrs.get('data-oled'), '1');
  assert.equal(outerRebuildCount, 0, 'zero panel outerHTML rebuilds on theme switches');
});

