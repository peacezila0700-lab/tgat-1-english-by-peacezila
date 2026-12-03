/**
 * 390-dock.mjs — floating dock (v52): every destination reachable on tablet and phone, no persistent
 * "current page" colour, old menus hidden, dock never covers the exam's own submit bar.
 * Run: node tests/390-dock.mjs
 */
import { chromium } from 'playwright';
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const results = []; const check = (n, ok, d = '') => { results.push({ ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  — ' + d : ''}`); };
const PAGES = ['home', 'hub', 'grammar', 'vocab', 'exam', 'reading', 'game', 'analytics', 'profile', 'settings'];
const b = await chromium.launch();
for (const [tag, vp] of [['tablet', { width: 1194, height: 834 }], ['phone', { width: 390, height: 844 }]]) {
  for (const skin of ['103', '101']) {
    const ctx = await b.newContext({ viewport: vp });
    await ctx.addInitScript(sk => { try { if (sk !== '103') localStorage.setItem('tgat1_skin_v1', sk); } catch (e) {} }, skin);
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '/index.html'); await p.waitForTimeout(1600);
    const L = `[${tag} ${skin}]`;
    check(`${L} dock present`, await p.isVisible('#tgDock .tg-dock'));
    check(`${L} old menus hidden`, await p.evaluate(() => [...document.querySelectorAll('.studio-header,.studio-mobile-nav,#skTop,#skNav')].every(e => e.offsetParent === null)));
    const reached = [], colours = new Set();
    for (const pg of PAGES) {
      let btn = p.locator(`#tgDock .tg-dock [data-dk="${pg}"]`);
      if (!(await btn.isVisible())) { await p.click('#tgDock [data-dk="more"]'); await p.waitForTimeout(150); btn = p.locator(`#tgDockMore [data-dk="${pg}"]`); }
      await btn.click(); await p.waitForTimeout(450);
      if (await p.evaluate(() => STUDIO_PAGE) === pg) reached.push(pg);
      colours.add(await p.evaluate(() => [...document.querySelectorAll('#tgDock .tg-dock .tg-dk')].filter(e => e.offsetParent).map(e => getComputedStyle(e).backgroundColor + getComputedStyle(e).color).join('|')));
    }
    check(`${L} all 10 destinations reachable`, reached.length === PAGES.length, PAGES.filter(x => !reached.includes(x)).join(','));
    check(`${L} no "you are here" colour (dock looks the same on every page)`, colours.size === 1, `${colours.size} variants`);
    await p.evaluate(async () => { studioNavNow('exam'); await VLT_ensureBank(); const qs = VLT_BANK.filter(q => q.set === 1).map(q => ({ ...q, userAnswer: null })); VLT_begin({ mode: 'mock', setNo: 1, qs, index: 0, answers: {}, score: 0, deadline: Date.now() + 3600000, reviewOn: false }); }); await p.waitForTimeout(1200);
    const hid = await p.evaluate(() => document.documentElement.hasAttribute('data-dock-hide') && !!document.querySelector('.vlt-dock.is-on'));
    check(`${L} dock steps aside during an exam run`, hid);
    await p.evaluate(() => studioNav('game')); await p.waitForTimeout(400);
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && /^ยืนยัน/.test(b.textContent.trim())); if (b) b.click(); }); await p.waitForTimeout(900);
    const back = await p.evaluate(() => ({ bar: !!document.querySelector('.vlt-dock.is-on'), hide: document.documentElement.hasAttribute('data-dock-hide'), dock: getComputedStyle(document.getElementById('tgDock')).visibility }));
    check(`${L} after leaving the mock: submit bar gone, dock back`, !back.bar && !back.hide && back.dock === 'visible', JSON.stringify(back));
    check(`${L} no page errors`, errs.length === 0, errs.slice(0, 2).join(' | '));
    await ctx.close();
  }
}
await b.close();
const fail = results.filter(r => !r.ok).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
