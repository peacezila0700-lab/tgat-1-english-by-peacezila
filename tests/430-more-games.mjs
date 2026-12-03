/**
 * 430-more-games.mjs — TGAT ประจำวัน and Cloze Climb (v53.2).
 * Daily: same 10 questions for the whole day (2 per part), first finish is scored once, replays are not.
 * Climb: right = up a rung, wrong = down a rung (never below 0), reaching the top ends the round, misses are recorded.
 * Run: node tests/430-more-games.mjs
 */
import { chromium } from 'playwright';
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const results = []; const check = (n, ok, d = '') => { results.push({ ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  — ' + d : ''}`); };
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + '/index.html'); await p.waitForTimeout(1500);
await p.evaluate(() => studioNavNow('game')); await p.waitForTimeout(600);
check('Game Center shows both new game cards', (await p.$$('#app .mg-card')).length === 2);
const set = await p.evaluate(async () => { await VLT_ensureBank(); return { a: TGAT1MoreGames.dailySet('2026-12-03'), b: TGAT1MoreGames.dailySet('2026-12-03'), c: TGAT1MoreGames.dailySet('2026-12-04') }; });
const cats = await p.evaluate(ids => { const c = {}; ids.forEach(id => { const q = VLT_get(id); c[q.category] = (c[q.category] || 0) + 1; }); return c; }, set.a);
check('daily set is the same all day and changes the next day', JSON.stringify(set.a) === JSON.stringify(set.b) && JSON.stringify(set.a) !== JSON.stringify(set.c));
check('daily set has 10 questions, 2 from each of the 5 parts', set.a.length === 10 && Object.values(cats).every(n => n === 2) && Object.keys(cats).length === 5, JSON.stringify(cats));
await p.click('#app [data-mg="daily"]'); await p.waitForTimeout(800);
const r1 = await p.evaluate(() => ({ label: VLT_RUN && VLT_RUN.label, n: VLT_RUN && VLT_RUN.qs.length, vis: !!document.querySelector('#app .vault-view') }));
check('starting it opens a visible 10-question practice', r1.n === 10 && r1.vis && /ประจำวัน/.test(r1.label), JSON.stringify(r1));
await p.evaluate(() => { const r = VLT_RUN; r.qs.forEach((q, i) => { r.answers[q.id] = i < 6 ? q.answer : (q.answer + 1) % 4; }); VLT_finish(); });
await p.waitForTimeout(600);
let info = await p.evaluate(() => TGAT1MoreGames.dailyInfo());
check('first finish of the day is saved with its score', info.done && info.today.correct === 6 && info.streak === 1, JSON.stringify(info));
await p.evaluate(() => { TGAT1MoreGames.daily(); }); await p.waitForTimeout(500);
await p.evaluate(() => { const r = VLT_RUN; r.qs.forEach(q => { r.answers[q.id] = q.answer; }); VLT_finish(); }); await p.waitForTimeout(400);
info = await p.evaluate(() => TGAT1MoreGames.dailyInfo());
check('a replay does not overwrite the day\'s score', info.today.correct === 6);
// Cloze Climb
await p.evaluate(() => { VLT_RUN = null; TGAT1MoreGames.climb(); }); await p.waitForTimeout(700);
check('Cloze Climb opens with a passage and a highlighted blank', await p.isVisible('#app .cc .cc-blank'));
const rungAfter = [];
for (let k = 0; k < 10; k++) {
  const done = await p.evaluate(async k => {
    if (!document.querySelector('#app [data-cc-pick]')) return 'end';
    const ans = TGAT1MoreGames._climbAnswer();
    const pick = k === 0 ? (ans + 1) % 4 : ans;
    document.querySelector(`#app [data-cc-pick="${pick}"]`).click();
    const rung = document.querySelector('#app .cc .rr-score b').textContent;
    document.querySelector('#app [data-cc="next"]').click();
    return rung;
  }, k);
  if (done === 'end') break; rungAfter.push(done);
}
check('a wrong answer at the bottom stays at rung 0, right answers climb one rung each', rungAfter[0] === 'ขั้น 0' && rungAfter[1] === 'ขั้น 1' && rungAfter[2] === 'ขั้น 2', rungAfter.join(' > '));
check('reaching the top ends the round with a result', await p.isVisible('#app .cc.rr-end'), rungAfter.slice(-2).join(' > '));
check('the miss went into the mistake box', await p.evaluate(() => TGAT1MistakeBox._state() && Object.keys(TGAT1MistakeBox._state().items).length >= 1));
check('daily progress is part of the backup allowlist', await p.evaluate(() => TGAT1DataGuards.isImportableLocalKey('tgat1_daily_v1')));
check('no page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
await b.close();
const fail = results.filter(r => !r.ok).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
