/**
 * 460-hub-delegation.mjs — Automated test for CSP-safe Event Delegation
 * (index.html, premium.js, and all 79 migrated handlers in learning-hub.js).
 *
 * Usage: node tests/460-hub-delegation.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
}

// 1) Verify 0 inline handlers in learning-hub.js
const hubSrc = fs.readFileSync(path.join(ROOT, 'learning-hub.js'), 'utf8');
const hubInline = hubSrc.match(/\bon(click|change|input|keydown|keyup|submit)\s*=\s*["']/gi) || [];
check('1) learning-hub.js มี inline on*= เป็น 0 จุด', hubInline.length === 0, `found=${hubInline.length}`);

// 2) Verify every hubAct('method', ...) / data-fn="method" in learning-hub.js matches an exported method on TGAT1Hub
const usedFns = new Set();
for (const m of hubSrc.matchAll(/hubAct\('([a-zA-Z0-9_]+)'/g)) usedFns.add(m[1]);
for (const m of hubSrc.matchAll(/data-fn="([a-zA-Z0-9_]+)"/g)) usedFns.add(m[1]);

// Extract exported keys from W.TGAT1Hub=Object.freeze({...})
const exportMatch = hubSrc.match(/W\.TGAT1Hub\s*=\s*Object\.freeze\(\{([\s\S]*?)\}\);\s*install\(\);/);
const exportBlock = exportMatch ? exportMatch[1] : '';
const missingFns = [...usedFns].filter(fn => {
  const re = new RegExp(`(?:^|[,\\s{])${fn}\\s*(?::|\\(|,|\\})`);
  return !re.test(exportBlock);
});
check(
  `2) ทุกชื่อเมธอดใน learning-hub.js (${usedFns.size} เมธอด) มีอยู่จริงใน TGAT1Hub`,
  usedFns.size >= 30 && missingFns.length === 0,
  missingFns.length ? `missing=${missingFns.join(',')}` : `checked=${usedFns.size}`
);

// 3) Simulate real DOM event dispatch through shell/delegate.js
const listeners = {};
const calls = [];
const mockDoc = {
  addEventListener(type, fn) { (listeners[type] ||= []).push(fn); },
};
const mockWin = {
  document: mockDoc,
  studioNav: (p) => calls.push(['studioNav', p]),
  studioSearchOpen: () => calls.push(['studioSearchOpen']),
  studioMobileMore: (el) => calls.push(['studioMobileMore', el.tagName]),
  studioMobileMoreClose: () => calls.push(['studioMobileMoreClose']),
  studioExportAll: () => calls.push(['studioExportAll']),
  TGAT1FX: { setMotion: (v) => calls.push(['setMotion', v]) },
  TGAT1VocabularyLab: { openTerm: (w) => calls.push(['openTerm', w]) },
  TGAT1Hub: Object.freeze({
    open: () => calls.push(['hub.open']),
    step: (n, k) => calls.push(['hub.step', n, typeof n, k, typeof k]),
    say: (t) => calls.push(['hub.say', t]),
    readPick: (id, j) => calls.push(['hub.readPick', id, j, typeof j]),
    type: (v) => calls.push(['hub.type', v]),
    typedCheck: (v) => calls.push(['hub.typedCheck', v]),
  }),
};
mockWin.window = mockWin;
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'shell/delegate.js'), 'utf8'), mockWin, { filename: 'shell/delegate.js' });

function makeEl(attrs, extra = {}) {
  return {
    tagName: extra.tagName || 'BUTTON',
    disabled: !!extra.disabled,
    value: extra.value ?? '',
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; },
    closest(sel) {
      const m = sel.match(/^\[([^\]]+)\]$/);
      if (m && Object.prototype.hasOwnProperty.call(attrs, m[1])) return this;
      return null;
    },
  };
}
function fire(type, el, extraEv = {}) {
  let prevented = false;
  const ev = { target: el, preventDefault() { prevented = true; }, ...extraEv };
  for (const fn of listeners[type] || []) fn(ev);
  return prevented;
}

// Test nav + close-more + A preventDefault
const prevA = fire('click', makeEl({ 'data-act': 'nav', 'data-arg': 'reading', 'data-close-more': '1' }, { tagName: 'A' }));
check('3) nav action เรียก studioNav + studioMobileMoreClose + preventDefault บน <a>',
  prevA && JSON.stringify(calls.slice(-2)) === JSON.stringify([['studioNav', 'reading'], ['studioMobileMoreClose']]));

// Test hub zero-arg, typed multi-arg, and quotes in say()
fire('click', makeEl({ 'data-act': 'hub', 'data-fn': 'open' }));
fire('click', makeEl({ 'data-act': 'hub', 'data-fn': 'step', 'data-args': JSON.stringify([3, 'assess']) }));
fire('click', makeEl({ 'data-act': 'hub', 'data-fn': 'say', 'data-args': JSON.stringify(["It's a \"deal\"!"]) }));
fire('click', makeEl({ 'data-act': 'hub', 'data-fn': 'readPick', 'data-args': JSON.stringify(['RX-01-1', 2]) }));
check('4) hub action รักษาชนิดข้อมูล (number/string) และเครื่องหมายคำพูดได้แม่นยำ',
  JSON.stringify(calls.slice(-4)) === JSON.stringify([
    ['hub.open'],
    ['hub.step', 3, 'number', 'assess', 'string'],
    ['hub.say', "It's a \"deal\"!"],
    ['hub.readPick', 'RX-01-1', 2, 'number'],
  ]));

// Test prototype pollution guard (toString / constructor must NOT execute)
const beforeProto = calls.length;
fire('click', makeEl({ 'data-act': 'hub', 'data-fn': 'toString' }));
fire('click', makeEl({ 'data-act': 'hub', 'data-fn': 'constructor' }));
check('5) ป้องกัน prototype-chain call (toString / constructor ถูกบล็อก)', calls.length === beforeProto);

// Test disabled button ignored
const beforeDis = calls.length;
fire('click', makeEl({ 'data-act': 'hub', 'data-fn': 'open' }, { disabled: true }));
check('6) ปุ่ม disabled ไม่ถูกยิงซ้ำ', calls.length === beforeDis);

// Test input & keydown Enter vs non-Enter
fire('input', makeEl({ 'data-input-act': 'hub-type' }, { tagName: 'INPUT', value: 'hello' }));
const prevOther = fire('keydown', makeEl({ 'data-key-act': 'hub-typed-enter' }, { tagName: 'INPUT', value: 'hello' }), { key: 'a' });
const prevEnter = fire('keydown', makeEl({ 'data-key-act': 'hub-typed-enter' }, { tagName: 'INPUT', value: 'hello' }), { key: 'Enter' });
check('7) hub-type และ hub-typed-enter ทำงานเฉพาะปุ่ม Enter พร้อม preventDefault',
  !prevOther && prevEnter && JSON.stringify(calls.slice(-2)) === JSON.stringify([['hub.type', 'hello'], ['hub.typedCheck', 'hello']]));

// Test export-all, vocab-open-term, fx-motion
fire('click', makeEl({ 'data-act': 'export-all' }));
fire('click', makeEl({ 'data-act': 'vocab-open-term', 'data-arg': 'abide by' }));
fire('click', makeEl({ 'data-act': 'fx-motion', 'data-arg': 'calm' }));
check('8) export-all, vocab-open-term และ fx-motion ทำงานครบ',
  JSON.stringify(calls.slice(-3)) === JSON.stringify([['studioExportAll'], ['openTerm', 'abide by'], ['setMotion', 'calm']]));


// 9) Test app.js 'call' action (nested dot-path, data-pass, data-prevent, prototype block, submit)
mockWin.studioSaveProfile = (ev) => calls.push(['saveProfile', !!ev]);
mockWin.say = (t) => calls.push(['say', t]);
mockWin.TGAT1PhrasePlus = { category: (c) => calls.push(['phraseCat', c]), filter: (v) => calls.push(['phraseFilter', v]) };
mockWin.STG_toggleWrongQueue = (el) => calls.push(['stgToggle', el.tagName]);
mockDoc.getElementById = (id) => ({
  click: () => calls.push(['clickId', id]),
  scrollIntoView: (opt) => calls.push(['scrollId', id, opt.block]),
});
mockWin.studioFlashFlip = () => calls.push(['flashFlip']);
mockWin.V15_checkRecall = () => calls.push(['v15Recall']);

fire('click', makeEl({ 'data-act': 'call', 'data-fn': 'TGAT1PhrasePlus.category', 'data-args': JSON.stringify(['Idioms']) }));
fire('input', makeEl({ 'data-input-act': 'call', 'data-fn': 'TGAT1PhrasePlus.filter', 'data-pass': 'val' }, { tagName: 'INPUT', value: 'turn up' }));
fire('click', makeEl({ 'data-act': 'call', 'data-fn': 'STG_toggleWrongQueue', 'data-pass': 'el' }));
fire('click', makeEl({ 'data-act': 'call', 'data-fn': 'say', 'data-pass': 't', 'data-t': 'hello' }));
fire('submit', makeEl({ 'data-submit-act': 'call', 'data-fn': 'studioSaveProfile', 'data-pass': 'ev' }, { tagName: 'FORM' }));
check('9) app.js call action (dot-path, val, el, t, submit) ทำงานครบทุกโหมด',
  JSON.stringify(calls.slice(-5)) === JSON.stringify([
    ['phraseCat', 'Idioms'], ['phraseFilter', 'turn up'], ['stgToggle', 'BUTTON'], ['say', 'hello'], ['saveProfile', true]
  ]));

// 10) Test click-id, scroll-id, flash-flip-key, v15-recall-enter, and nested prototype block
const beforeProto2 = calls.length;
fire('click', makeEl({ 'data-act': 'call', 'data-fn': 'TGAT1PhrasePlus.constructor' }));
fire('click', makeEl({ 'data-act': 'call', 'data-fn': '__proto__.toString' }));
const protoBlocked = calls.length === beforeProto2;
fire('click', makeEl({ 'data-act': 'click-id', 'data-arg': 'studioImportFile' }));
const prevScroll = fire('click', makeEl({ 'data-act': 'scroll-id', 'data-arg': 'today-plan' }));
const prevSpace = fire('keydown', makeEl({ 'data-key-act': 'flash-flip-key' }), { key: ' ' });
fire('keydown', makeEl({ 'data-key-act': 'v15-recall-enter' }), { key: 'Enter' });
check('10) click-id, scroll-id, keydown shortcuts และ prototype-block ทำงานถูกต้อง',
  protoBlocked && prevScroll && prevSpace && JSON.stringify(calls.slice(-4)) === JSON.stringify([
    ['clickId', 'studioImportFile'], ['scrollId', 'today-plan', 'start'], ['flashFlip'], ['v15Recall']
  ]));


// 11) Unit test learn/word-photos.js HTTPS + domain allowlist against XSS/poisoned cache
const wpWin = {
  document: { readyState: 'complete', getElementById: () => null, addEventListener: () => {} },
  navigator: { onLine: false },
  addEventListener: () => {},
  URL,
  setTimeout: (fn) => fn(),
};
wpWin.window = wpWin;
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learn/word-photos.js'), 'utf8'), wpWin, { filename: 'learn/word-photos.js' });
const wp = wpWin.TGAT1WordPhotos;
const wpOk =
  wp._safeImgUrl('https://upload.wikimedia.org/wikipedia/commons/a/ab/Cat.jpg') === 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Cat.jpg' &&
  wp._safeImgUrl('javascript:alert(1)') === '' &&
  wp._safeImgUrl('http://upload.wikimedia.org/x.jpg') === '' &&
  wp._safeImgUrl('https://evil.example/x.jpg') === '' &&
  wp._safePageUrl('https://en.wikipedia.org/wiki/Cat') === 'https://en.wikipedia.org/wiki/Cat' &&
  wp._safePageUrl('https://en.m.wikipedia.org/wiki/Cat') === 'https://en.m.wikipedia.org/wiki/Cat' &&
  wp._safePageUrl('javascript:alert(1)') === '' &&
  wp._safePageUrl('https://wikipedia.org.evil.com/wiki/Cat') === '';
check('11) learn/word-photos.js URL guard บล็อก javascript:/http:/โดเมนปลอม และอนุญาต Wikimedia/Wikipedia', wpOk);

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
if (failed.length) process.exit(1);
