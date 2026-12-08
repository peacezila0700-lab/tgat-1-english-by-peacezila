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
