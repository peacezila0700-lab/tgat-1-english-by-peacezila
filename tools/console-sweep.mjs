// Launch audit helper: every page × skin × theme × viewport; collects console errors/warnings, page errors,
// failed requests and horizontal overflow. node tools/console-sweep.mjs
import { chromium } from 'playwright';
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const PAGES = ['home','hub','grammar','vocab','exam','reading','game','analytics','profile','settings'];
const EXTRA = [["lesson", "studioNavNow('hub');TGAT1Hub.continue();for(let i=0;i<20;i++){const n=document.getElementById('lhNext');if(n)n.click()}"],["flash","studioNavNow('vocab');V15_startNew();studioFlashFlip()"],["recall","studioNavNow('vocab');(window.V15_startRecall||function(){})()"],["quick","studioNavNow('exam');VLT_startQuick()"],["sprint","studioNavNow('exam');VLT_startSprint()"],["review","studioNavNow('exam');(window.VLT_startReview||function(){})()"],["reading-q","studioNavNow('reading');STR_start(0)"],["grammar-q","studioNavNow('grammar');STG_start(0)"],["replyrush","studioNavNow('game');TGAT1ReplyRush.start()"],["search","studioSearchOpen()"]];
const b = await chromium.launch(); const rows = [];
for (const [vw, vh] of [[1194, 834], [1280, 800], [390, 844]]) for (const skin of ['103', '101']) for (const theme of ['light', 'dark']) {
  const ctx = await b.newContext({ viewport: { width: vw, height: vh }, hasTouch: vw < 1300 });
  await ctx.addInitScript(([s]) => { if (s === '101') localStorage.setItem('tgat1_skin_v1', '101'); }, [skin]);
  const p = await ctx.newPage(); const log = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') log.push(m.type() + ': ' + m.text().slice(0, 160)); });
  p.on('pageerror', e => log.push('PAGEERROR: ' + e.message));
  p.on('requestfailed', r => log.push('REQFAIL: ' + r.url().replace(BASE, '') + ' ' + (r.failure() || {}).errorText));
  p.on('response', r => { if (r.status() >= 400) log.push('HTTP ' + r.status() + ' ' + r.url().replace(BASE, '')); });
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(1400);
  if (theme === 'dark') await p.evaluate(() => TGAT1Prefs.setTheme('dark'));
  const over = [];
  for (const pg of PAGES.map(x => [x, `studioNavNow('${x}')`]).concat(EXTRA)) {
    await p.evaluate(js => { try { VLT_RUN = null; Q = null; if (window.VLT_stopTimer) VLT_stopTimer(); } catch (e) {} document.querySelectorAll('.modal,#studioModal').forEach(m => m.remove()); try { eval(js); } catch (e) { console.error('SWEEP ' + e.message); } }, pg[1]);
    await p.waitForTimeout(350);
    const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (o > 2) over.push(pg[0] + ':' + o);
  }
  rows.push({ vw, skin, theme, log: [...new Set(log)], over });
  await ctx.close();
}
await b.close();
for (const r of rows) console.log(`${r.vw} ${r.skin} ${r.theme}: ${r.log.length} msgs, overflow ${r.over.join(',') || 'none'}${r.log.length ? '\n   ' + r.log.slice(0, 8).join('\n   ') : ''}`);
