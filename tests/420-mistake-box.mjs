/**
 * 420-mistake-box.mjs — wrong answers come back after 1, 3 and 7 days (v53.2).
 * Uses a shifted clock inside the page; checks the home row, the review session and the backup key.
 * Run: node tests/420-mistake-box.mjs
 */
import { chromium } from 'playwright';
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const results = []; const check = (n, ok, d = '') => { results.push({ ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  — ' + d : ''}`); };
const DAY = 86400000;
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
await ctx.addInitScript(() => { const real = Date.now.bind(Date); window.__shift = Number(sessionStorage.getItem('__shift') || 0); Date.now = () => real() + window.__shift; });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + '/index.html'); await p.waitForTimeout(1500);
const shift = async d => { await p.evaluate(ms => { sessionStorage.setItem('__shift', String(ms)); }, d * DAY); await p.reload(); await p.waitForTimeout(1300); };
const id = await p.evaluate(async () => { await VLT_ensureBank(); const q = VLT_BANK.find(x => x.category === 'qr'); VLT_record(q, false); return q.id; });
let st = await p.evaluate(() => TGAT1MistakeBox._state());
check('a wrong answer goes into the box at step 0', st.items[Object.keys(st.items).find(k => k === Object.keys(st.items)[0])] && st.items[Object.keys(st.items)[0]].st === 0 && Object.keys(st.items).length >= 1, JSON.stringify(st.items).slice(0, 120));
const id0 = await p.evaluate(() => { return Object.keys(TGAT1MistakeBox._state().items).find(k => k); });
check('not due on the same day', (await p.evaluate(() => TGAT1MistakeBox.stats().due)) === 0);
await shift(1);
check('due the next day', (await p.evaluate(() => TGAT1MistakeBox.stats().due)) >= 1);
check('home shows the review row with the count', await p.isVisible('#app .hm .mb-row'), await p.evaluate(() => (document.querySelector('.mb-row') || {}).textContent || 'none'));
await p.click('#app .hm .mb-go'); await p.waitForTimeout(800);
const run = await p.evaluate(() => ({ label: VLT_RUN && VLT_RUN.label, n: VLT_RUN && VLT_RUN.qs.length, page: STUDIO_PAGE, visible: !!document.querySelector('#app .vault-view') }));
check('tapping it starts a review session that is visible', run.label && /ทบทวน/.test(run.label) && run.n >= 1 && run.visible && run.page === 'exam', JSON.stringify(run));
await p.evaluate(qid => { VLT_RUN = null; VLT_record(VLT_get(qid), true); }, id0);
st = await p.evaluate(() => TGAT1MistakeBox._state());
check('right on the due day: moves to step 1 (back in 3 days)', st.items[id0] && st.items[id0].st === 1);
await shift(2);
check('not due 1 day later', (await p.evaluate(qid => TGAT1MistakeBox.due().includes(qid), id0)) === false);
await shift(4);
check('due 3 days later', await p.evaluate(qid => TGAT1MistakeBox.due().includes(qid), id0));
await p.evaluate(qid => VLT_record(VLT_get(qid), false), id0);
st = await p.evaluate(() => TGAT1MistakeBox._state());
check('wrong again: back to step 0, tomorrow', st.items[id0] && st.items[id0].st === 0);
await shift(5); await p.evaluate(qid => VLT_record(VLT_get(qid), true), id0);
await shift(8); await p.evaluate(qid => VLT_record(VLT_get(qid), true), id0);
await shift(15); await p.evaluate(qid => VLT_record(VLT_get(qid), true), id0);
st = await p.evaluate(() => TGAT1MistakeBox._state());
check('after the 1 → 3 → 7 day reviews it leaves the box', !st.items[id0] && st.done >= 1, JSON.stringify(st.items[id0] || 'gone'));
// Reading Trainer and Grammar Clinic misses also come back
await p.evaluate(() => { studioNavNow('grammar'); STG_start(0); }); await p.waitForTimeout(300);
await p.evaluate(() => { const btns = [...document.querySelectorAll('#app .st-action-card')]; btns[btns.length - 1].click(); });
await p.waitForTimeout(200);
await p.evaluate(() => { studioNavNow('reading'); STR_start(0); }); await p.waitForTimeout(500);
await p.evaluate(() => { const btns = [...document.querySelectorAll('#app .st-action-card')]; btns[btns.length - 1].click(); });
await p.waitForTimeout(300);
st = await p.evaluate(() => TGAT1MistakeBox._state());
const extra = Object.keys(st.items).filter(k => /^(gc|rt):/.test(k) || (k !== id0 && st.items[k].seen > Date.now() - 60000));
check('a wrong Grammar Clinic or Reading Trainer answer joins the box with its question', extra.length >= 1 && extra.every(k => /^S\d/.test(k) || (st.items[k].q && st.items[k].q.options.length >= 2)), extra.join(', ') || 'none (last option may have been right)');
await shift(30);
await p.evaluate(() => TGAT1MistakeBox.start()); await p.waitForTimeout(800);
const rv = await p.evaluate(() => ({ n: VLT_RUN && VLT_RUN.qs.length, ids: VLT_RUN && VLT_RUN.qs.map(q => q.id), vis: !!document.querySelector('#app .vault-view .vault-option, #app .vault-view .opt') }));
check('the review session includes them and shows their options', rv.n >= extra.length && extra.every(k => rv.ids.includes(k)) && rv.vis, JSON.stringify(rv));
check('box is part of the backup allowlist', await p.evaluate(() => !!(window.TGAT1DataGuards && TGAT1DataGuards.isImportableLocalKey('tgat1_mistakebox_v1'))));
check('no page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
await b.close();
const fail = results.filter(r => !r.ok).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
