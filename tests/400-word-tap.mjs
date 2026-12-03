/**
 * 400-word-tap.mjs — tapping an English word in a passage shows its Thai meaning (v52.1).
 * Checks: Reading Trainer passage, practice dialogue, word endings (plural/-ed/-ing), phrase lookup,
 * popover closes, and nothing opens during a timed mock exam.
 * Run: node tests/400-word-tap.mjs
 */
import { chromium } from 'playwright';
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const results = []; const check = (n, ok, d = '') => { results.push({ ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  — ' + d : ''}`); };
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 800 }, hasTouch: true });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + '/index.html'); await p.waitForTimeout(1500);
// tap the first word in the zone that is in the bank and at least 5 letters
async function tapFirstKnown(zoneSel) {
  const pt = await p.evaluate(async zs => {
    const z = document.querySelector(zs); if (!z) return null;
    await studioEnsureVocab();
    const bank = new Set(STUDIO_DATA.words.map(x => String(x.w).toLowerCase()));
    const tw = document.createTreeWalker(z, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) {
      const n = tw.currentNode; if (n.parentElement.closest('button')) continue;
      const re = /[A-Za-z]{5,}/g; let m;
      while ((m = re.exec(n.nodeValue))) {
        if (!bank.has(m[0].toLowerCase())) continue;
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const b0 = r.getBoundingClientRect(); if (!b0.width) continue;
        window.scrollBy(0, b0.top - innerHeight / 2); await new Promise(res => setTimeout(res, 250));
        const b = r.getBoundingClientRect();
        return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: m[0] };
      }
    }
    return null;
  }, zoneSel);
  if (!pt) return null;
  await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(500);
  const pop = await p.evaluate(() => { const e = document.querySelector('.wt-pop'); return e ? { w: e.querySelector('.wt-w').textContent, th: (e.querySelector('.wt-th') || {}).textContent || '' } : null; });
  return { ...pt, pop };
}
await p.evaluate(() => { studioNavNow('reading'); STR_start(0); }); await p.waitForTimeout(900);
const zone = await p.evaluate(() => document.querySelector('#app .st-card > p[style*="pre-wrap"]') ? '#app .st-card > p[style*="pre-wrap"]' : null);
check('Reading Trainer passage is a tap zone', !!zone, zone || 'none');
if (zone) {
  const r = await tapFirstKnown(zone);
  check('tapping a word opens its Thai meaning', r && r.pop && /[฀-๿]/.test(r.pop.th), r ? `${r.w} → ${r.pop && r.pop.th}` : 'no word');
  check('hint line shown above the passage', await p.isVisible('.wt-hint'));
  await p.click('.wt-x'); await p.waitForTimeout(200);
  check('close button closes the popover', !(await p.$('.wt-pop')));
}
const forms = await p.evaluate(async () => { const L = (w, n) => TGAT1WordTap.lookup(w, n).then(r => r && r.hit ? r.hit.w : null);
  return { volunteers: await L('volunteers'), studied: await L('studied'), planning: await L('planning'), lookAfter: await L('look', 'after') }; });
check('plural / -ed / -ing are matched to the base word', forms.volunteers === 'volunteer' && forms.studied === 'study' && forms.planning === 'plan', JSON.stringify(forms));
check('two-word phrase tried first', !!forms.lookAfter && / /.test(forms.lookAfter), String(forms.lookAfter));
for (let i = 0; i < 8; i++) { await p.evaluate(() => { VLT_RUN = null; studioNavNow('exam'); VLT_startQuick(); }); await p.waitForTimeout(700); if (await p.$('.vault-context')) break; }
const q = await tapFirstKnown('.vault-context');
check('practice dialogue/passage words are tappable', q && q.pop && q.pop.th, q ? `${q.w} → ${q.pop && q.pop.th}` : 'no passage in this item');
await p.evaluate(async () => { VLT_RUN = null; studioNavNow('exam'); await VLT_ensureBank(); const qs = VLT_BANK.filter(q => q.set === 1).map(q => ({ ...q, userAnswer: null })); VLT_begin({ mode: 'mock', setNo: 1, qs, index: 20, answers: {}, score: 0, deadline: Date.now() + 3600000, reviewOn: false }); });
await p.waitForTimeout(900);
const m = await tapFirstKnown('.vault-context');
check('no meanings during a timed mock exam', !m || !m.pop, m ? JSON.stringify(m.pop) : 'no passage');
const tg = await p.evaluate(() => { const d = document.createElement('div'); d.textContent = 'Have you checked the checklist?'; document.body.appendChild(d); try { TGICORIZE.decorate(d); } catch (e) {} const t = d.textContent; d.remove(); return t; });
check('English words such as "checked" are never turned into icons', tg === 'Have you checked the checklist?', tg);
check('no page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
await b.close();
const fail = results.filter(r => !r.ok).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
