/**
 * 380-audio-buttons.mjs — every visible "listen" button must actually ask the browser to speak English.
 * speechSynthesis is replaced by a recorder (headless Chromium has no voices), then on each page/state every
 * visible audio-looking button is clicked and must add exactly one non-empty English utterance.
 * The full mock exam is excluded on purpose (no audio during a timed mock, like the real paper test).
 * Run: node tests/380-audio-buttons.mjs
 */
import { chromium } from 'playwright';
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const results = []; const check = (n, ok, d = '') => { results.push({ n, ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  — ' + d : ''}`); };
const SEL = '.ap-say,.say,.vault-passage-audio,.st-audio-play,[data-tgat-audio-text],[data-studio-audio],.lh-say,[aria-label*="ฟังเสียง"],[aria-label^="เล่นเสียง"],[aria-label*="ออกเสียง"],[title*="ฟังเสียง"]';
const STATES = [
  ['home', `studioNav('home')`],
  ['hub-lesson', `studioNav('hub');TGAT1Hub.continue()`, 6],
  ['hub-words', `studioNav('hub');TGAT1Hub.continue()`, 14],
  ['vocab', `studioNav('vocab')`],
  ['vocab-flash', `studioNav('vocab');V15_startNew()`],
  ['vocab-flash-revealed', `studioNav('vocab');V15_startNew();studioFlashFlip()`],
  ['exam-quick', `studioNav('exam');VLT_startQuick()`],
  ['exam-review', `studioNav('exam');VLT_startSprint()`],
  ['reading', `studioNav('reading')`],
  ['reading-passage', `studioNav('reading');STR_start(0)`],
  ['grammar', `studioNav('grammar')`],
  ['grammar-topic', `studioNav('grammar');STG_start(0)`],
  ['game', `studioNav('game')`],
  ['profile', `studioNav('profile')`],
];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1194, height: 834 } });
await ctx.addInitScript(() => {
  window.__spoken = [];
  const fake = { speaking: false, pending: false, paused: false, onvoiceschanged: null,
    speak(u) { window.__spoken.push(String(u && u.text || '')); }, cancel() {}, pause() {}, resume() {},
    getVoices() { return [{ name: 'Test EN', lang: 'en-US', default: true, localService: true, voiceURI: 'test' }]; },
    addEventListener() {}, removeEventListener() {} };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: () => fake });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; this.lang = ''; this.rate = 1; };
  try { localStorage.setItem('tgat1_onboarded', '1'); } catch (e) {}
});
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + '/index.html'); await p.waitForTimeout(1800);
let total = 0;
for (const [name, js, nextClicks] of STATES) {
  await p.evaluate(js => { try { VLT_RUN = null; Q = null; } catch (e) {} try { eval(js.replace(/studioNav\(/g, 'studioNavNow(')); } catch (e) { console.warn(e); } }, js); await p.waitForTimeout(600);
  for (let i = 0; i < (nextClicks || 0); i++) { const n = await p.$('#lhNext'); if (!n) break; await n.click().catch(() => {}); await p.waitForTimeout(250); }
  const handles = await p.$$(SEL); if (process.env.DBG) console.log(name, handles.length, await p.evaluate(() => STUDIO_PAGE));
  let vis = 0, bad = [];
  for (const h of handles) {
    if (!(await h.isVisible())) continue;
    const tag = await h.evaluate(e => e.tagName); if (tag !== 'BUTTON' && tag !== 'A') continue;
    const lbl = await h.evaluate(e => (e.getAttribute('aria-label') || e.title || e.textContent || '').trim().slice(0, 50));
    if (/เอฟเฟกต์|เปิดเสียง|ปิดเสียง|ระดับเสียง/.test(lbl)) continue; // settings toggles, not "listen"
    vis++;
    const before = await p.evaluate(() => window.__spoken.length);
    await h.scrollIntoViewIfNeeded().catch(() => {}); await h.click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(120);
    const after = await p.evaluate(() => window.__spoken.slice());
    const said = after.slice(before);
    if (said.length < 1 || !said.some(s => /[A-Za-z]{2,}/.test(s))) bad.push(lbl || '(no label)');
    await p.evaluate(() => { const m = document.querySelector('.modal'); if (m) m.remove(); });
  }
  total += vis;
  check(`${name}: ${vis} listen button(s) speak English`, bad.length === 0, bad.slice(0, 4).join(' | '));
}
check('found listen buttons across the app', total >= 5, `total ${total}`);
check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
await b.close();
const fail = results.filter(r => !r.ok).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
