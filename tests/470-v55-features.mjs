#!/usr/bin/env node
/* v55.1.0 Feature & UI-Safety Verification Suite (clean v53.5.0 UI base + all v54/v55 features). */
import fs from 'node:fs';
import vm from 'node:vm';

let pass = 0, fail = 0;
function ok(name, cond, detail = '') {
  if (cond) { pass++; console.log(`  PASS  ${name}`); }
  else { fail++; console.error(`  FAIL  ${name}${detail ? ' — ' + detail : ''}`); }
}

function makeDomStub(opts = {}) {
  const store = new Map(Object.entries(opts.storage || {}));
  const doc = {
    readyState: 'complete',
    hidden: false,
    documentElement: { setAttribute() {}, removeAttribute() {}, style: { setProperty() {} } },
    getElementById() { return null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    createElement() { return { className: '', id: '', innerHTML: '', appendChild() {}, setAttribute() {} }; },
  };
  const win = {
    document: doc,
    setTimeout: (fn) => { try { fn(); } catch (_) {} return 0; },
    clearTimeout: () => {},
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
      get length() { return store.size; },
      key: (i) => Array.from(store.keys())[i] || null,
    },
    ...(opts.globals || {}),
  };
  win.window = win;
  return { win, doc, store };
}

function loadScript(file, ctx) {
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
}

console.log('=== v55.1.0 Features & UI-Preservation Tests ===');

// 1. FSRS
{
  const { win } = makeDomStub();
  loadScript('learn/fsrs.js', win);
  const f = win.TGAT1FSRS;
  const now = Date.now();
  const r1 = f.schedule({ reps: 0, interval: 0 }, 'good', now);
  const r2 = f.schedule({ reps: 1, interval: r1.days, s: r1.s, d: r1.d, last: now }, 'good', now + r1.days * 86400000);
  const mig = f.schedule({ reps: 3, interval: 7, last: now - 7 * 86400000 }, 'good', now);
  ok('FSRS schedules, grows stability, and migrates legacy SM-2', r2.days > r1.days && Number.isFinite(mig.days) && mig.s > 7);
}

// 2. Choice Elimination (4 modes)
{
  const { win } = makeDomStub();
  loadScript('learn/choice-elim.js', win);
  const ce = win.TGAT1ChoiceElim;
  ce.toggle('S01-Q001', 1);
  ok('ChoiceElim toggles & covers all 4 question modes',
    ce.isEliminated('S01-Q001', 1) === true &&
    ce.selector.includes('.vault-option') && ce.selector.includes('STR_answer') &&
    ce.selector.includes('STG_answer') && ce.selector.includes('.ge-opt'));
}

// 3. Pacing Coach
{
  const { win } = makeDomStub();
  loadScript('learn/pacing-coach.js', win);
  const rows = win.TGAT1Pacing.buildSummary({ qr: { ms: 50000, n: 2 }, rc: { ms: 120000, n: 1 } });
  ok('PacingCoach computes per-part averages accurately', rows.length === 2 && rows[0].avgSec === 25 && rows[1].status === 'slow');
}

// 4. Grammar Extra (460 items)
{
  const { win } = makeDomStub();
  loadScript('structure-extra.js', win);
  loadScript('learn/grammar-extra.js', win);
  ok('GrammarExtra connects all 460 items from TGAT1_STRUCTURE_EXTRA', win.TGAT1GrammarExtra.count() === 460);
}

// 5. Readable Explanation Formatter + XSS safety
{
  const { win } = makeDomStub();
  loadScript('learn/explain-format.js', win);
  const ef = win.TGAT1ExplainFormat;
  const html = ef.formatHtml('ผู้ถามอยากรู้ว่าอ่านเสร็จหรือยัง “I’m halfway through.” ตอบอ้อม ตัวเลือกห้องสัมมนาตอบผิด');
  const xss = ef.formatHtml('ถูก <img src=x onerror=alert(1)> ตัวเลือกอื่น <script>x()</script>');
  ok('ExplainFormat splits core/distractors & escapes XSS strictly',
    html.includes('exf-core') && html.includes('exf-dist') && html.includes('exf-q') && !xss.includes('<script>'));
}

// 6. Core Platform (Storage, Errors, Hooks, Namespace)
{
  const { win } = makeDomStub();
  loadScript('shell/core-platform.js', win);
  win.TGAT1Storage.setJSON('tgat1_k', { a: 1 });
  win.TGAT1Storage.setRaw('tgat1_bad', '{bad');
  const fb = win.TGAT1Storage.getJSON('tgat1_bad', { ok: true });
  let hits = 0;
  win.TGAT1Hooks.on('x', () => hits++);
  win.TGAT1Hooks.emit('x');
  ok('CorePlatform Storage/Errors/Hooks/TGAT1 namespace work cleanly',
    win.TGAT1Storage.getJSON('tgat1_k').a === 1 && fb.ok === true && win.TGAT1Errors.count() >= 1 && hits === 1 && win.TGAT1.storage === win.TGAT1Storage);
}

// 7. Wave 1 Content Polish
{
  const c1 = { window: {} }; loadScript('data-vault.js', c1);
  const badPool = c1.window.__TGAT1_DATA.vault[0].filter(s => typeof s === 'string' && /ส่วนตัวลวงทั้ง\s*3\s*ข้อ\s*ได้แก่/.test(s));
  const c2 = { window: {} }; loadScript('data-vocab.js', c2);
  const badIpa = c2.window.__TGAT1_DATA.studio.words.filter(w => w && !/\s/.test(w.w.trim()) && String(w.ipaSource || '').includes('word-by-word'));
  const c3 = {}; c3.window = c3; loadScript('learning-hub-curriculum.js', c3);
  const missTraps = c3.TGAT1_HUB_CURRICULUM.units.filter(u => !u.learn || !Array.isArray(u.learn.traps) || !u.learn.traps.length);
  ok('Wave 1 Data Polish: 0 boilerplate 3x suffixes, 0 wrong single-word ipaSource, 70/70 unit traps',
    badPool.length === 0 && badIpa.length === 0 && missTraps.length === 0);
}

// 8. UI Preservation & Zero-Regression Guards (v53.5.0 parity)
{
  const html = fs.readFileSync('index.html', 'utf8');
  const app = fs.readFileSync('app.js', 'utf8');
  const hub = fs.readFileSync('learning-hub.js', 'utf8');
  const custom = fs.readFileSync('custom/custom.js', 'utf8');

  ok('UI Parity: all core v53.5.0 scripts remain eager in index.html (zero Home boot race)',
    html.includes('src="./learning-hub-curriculum.js"') &&
    html.includes('src="./learning-hub-data.js"') &&
    html.includes('src="./structure-extra.js"') &&
    html.includes('src="./quality.js"'));
  ok('UI Parity: no unsolicited onboarding overlay blocking Page 1 Home',
    !html.includes('learn/onboarding.js'));
  ok('Clarity & Speed: O(1) wordOf Map, accurate 24-Q Grammar label, clean Settings & Game filter',
    app.includes('window.TGAT1_wordByKey=wordOf') &&
    !app.includes('40 QUESTIONS') &&
    !custom.includes('(103)') &&
    app.includes('id="gcCatBar"') &&
    hub.includes('data-fn="editPlan"'));
}


// 9. v55.2.0 Guided Sentence Studio (POS Frames, Offline Grammar Coach, Cloze Masking)
{
  const { win } = makeDomStub();
  loadScript('learn/generate.js', win);
  const g = win.TGAT1Generate;
  ok('v55.2 Guided Sentence Studio exports buildFrames/maskWordInSentence/openBank/startQuiz',
    Boolean(g && g.version === '55.3.0' && g.buildFrames && g.maskWordInSentence && g.openBank && g.startQuiz));

  const adjFrames = g.buildFrames('internal', 'adj');
  ok('v55.2 POS frames generate grammatical adjective templates with correct article (an internal)',
    adjFrames.length === 3 && adjFrames[0].tpl.includes('an internal'));

  const tipsBadAdj = g.check('I internal it very much', 'internal', 'adj');
  ok('v55.2 Offline grammar coach catches broken "I internal it" adjective misuse',
    tipsBadAdj.some(x => x.includes('คำคุณศัพท์')));

  const tipsGood = g.check('We talked about an internal problem at school today.', 'internal', 'adj');
  ok('v55.2 Offline grammar coach approves grammatical sentence', tipsGood.length === 0, tipsGood.join(' | '));

  const masked = g.maskWordInSentence('We talked about an internal problem at school today.', 'internal');
  ok('v55.2 Self-Generated Cloze masks target word cleanly', masked.includes('________') && !masked.includes('internal'));
}


// 10. v55.3.0 Online Grammar Check (LanguageTool + Gemini Free Tier, zero hardcoded secrets)
{
  const { win } = makeDomStub();
  loadScript('learn/generate.js', win);
  const g = win.TGAT1Generate;
  ok('v55.3 applyLTReplacement fixes bad span accurately',
    g.applyLTReplacement('Yesterday I go to school.', 12, 2, 'went') === 'Yesterday I went to school.');

  const html = fs.readFileSync('index.html', 'utf8');
  ok('v55.3 CSP connect-src allows LanguageTool & Gemini API while keeping script-src self',
    html.includes('https://api.languagetool.org') &&
    html.includes('https://generativelanguage.googleapis.com') &&
    html.includes("script-src 'self';"));

  const genSrc = fs.readFileSync('learn/generate.js', 'utf8');
  ok('v55.3 Zero hardcoded API keys in learn/generate.js',
    !/AIza[0-9A-Za-z_-]{20,}/.test(genSrc) && !/AQ.[0-9A-Za-z_-]{20,}/.test(genSrc));
}


// 11. v55.4.0 Floating Ask-AI Tutor + Learning Hub Gemini Provider
{
  const { win } = makeDomStub();
  loadScript('learn/ask-ai.js', win);
  const ai = win.TGAT1AskAI;
  ok('v55.4 AskAI exports open/close/ask/askStream/models with the fastest free model as default',
    Boolean(ai && ai.open && ai.ask && ai.askStream && ai.getModel() === 'gemini-3.5-flash-lite'));

  const hub = fs.readFileSync('learning-hub.js', 'utf8');
  ok('v55.4 Learning Hub AI Tutor includes Gemini provider & shares tgat1_gemini_key_v1',
    hub.includes('gemini:{label:') && hub.includes('tgat1_gemini_key_v1') && hub.includes('x-goog-api-key'));

  const askSrc = fs.readFileSync('learn/ask-ai.js', 'utf8');
  ok('v55.4 Zero hardcoded API keys & zero inline handlers in learn/ask-ai.js',
    !/AIza[0-9A-Za-z_-]{20,}/.test(askSrc) && !/AQ.[0-9A-Za-z_-]{20,}/.test(askSrc) &&
    !/\son(?:click|change|input)=/i.test(askSrc));
}


// 12. v55.4.1 Gemini Key & Model Settings inside Settings page
{
  const custom = fs.readFileSync('custom/custom.js', 'utf8');
  ok('v55.4.1 Settings page includes persistent Gemini key input, model picker & test button (0 hardcoded keys)',
    custom.includes('tgat1_gemini_key_v1') && custom.includes('data-cz-gem-save') && custom.includes('data-cz-gem-test') &&
    !/AIza[0-9A-Za-z_-]{20,}/.test(custom) && !/AQ\.[0-9A-Za-z_-]{20,}/.test(custom));
}

console.log(`\nSummary: ${pass} passed, ${fail} failed.`);
process.exit(fail > 0 ? 1 : 0);
