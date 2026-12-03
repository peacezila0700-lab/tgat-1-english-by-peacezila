// Dev helper: Xiaomi Pad 6 landscape sweep (Android Chrome, touch). Screenshots + layout checks + timing.
// node tools/xpad.mjs <outdir> [skin 103|101] [dark] [throttle]
import { chromium } from 'playwright';
import fs from 'node:fs';
const [,, out = '/tmp/xp', skin = '103', dark = '', thr = '4'] = process.argv;
fs.mkdirSync(out, { recursive: true });
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8766';
const UA = 'Mozilla/5.0 (Linux; Android 14; 23043RP34G Build/UKQ1.230207.001) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const STATES = [
  ['01-home', `studioNavNow('home')`],
  ['02-hub', `studioNavNow('hub')`],
  ['03-lesson-open', `studioNavNow('hub');TGAT1Hub.continue()`],
  ['04-lesson-q', `studioNavNow('hub');TGAT1Hub.continue();for(let i=0;i<3;i++){const n=document.getElementById('lhNext');if(n)n.click()}`],
  ['05-lesson-wrong', `(()=>{const o=[...document.querySelectorAll('.lh-opt')];const st=document.querySelector('.lh-stem');if(o.length)o[0].click()})()`, 'keep'],
  ['06-lesson-learn', `studioNavNow('hub');TGAT1Hub.continue();for(let i=0;i<14;i++){const n=document.getElementById('lhNext');if(n)n.click()}`],
  ['07-vocab', `studioNavNow('vocab')`],
  ['08-flash', `studioNavNow('vocab');V15_startNew()`],
  ['09-flash-open', `studioFlashFlip()`, 'keep'],
  ['10-exam', `studioNavNow('exam')`],
  ['11-quick', `studioNavNow('exam');VLT_startQuick()`],
  ['12-quick-answered', `(()=>{const o=document.querySelector('#app .vault-option,#app .opt');if(o)o.click()})()`, 'keep'],
  ['13-reading', `studioNavNow('reading')`],
  ['14-reading-passage', `studioNavNow('reading');STR_start(0)`],
  ['15-grammar', `studioNavNow('grammar')`],
  ['16-grammar-topic', `studioNavNow('grammar');STG_start(0)`],
  ['17-game', `studioNavNow('game')`],
  ['18-replyrush', `studioNavNow('game');TGAT1ReplyRush.start()`],
  ['19-analytics', `studioNavNow('analytics')`],
  ['20-profile', `studioNavNow('profile')`],
  ['21-settings', `studioNavNow('settings')`],
  ['22-search', `studioNavNow('home');studioSearchOpen()`],
];
const b = await chromium.launch();
const VW=+(process.env.XPW||1280),VH=+(process.env.XPH||800);
const ctx = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: UA });
await ctx.addInitScript(([sk]) => { try { if (sk === '101') localStorage.setItem('tgat1_skin_v1', sk); } catch (e) {} }, [skin]);
const p = await ctx.newPage();
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
const errs = []; p.on('pageerror', e => errs.push(e.message));
const t0 = Date.now();
await p.goto(BASE + '/index.html');
await p.waitForFunction(() => !document.querySelector('.boot-splash') && typeof studioNavNow === 'function', null, { timeout: 60000 });
const boot = Date.now() - t0;
await p.waitForTimeout(800);
if (dark) await p.evaluate(() => { try { TGAT1Prefs.setTheme('dark'); } catch (e) {} });
await p.evaluate(() => { window.__lt = []; try { new PerformanceObserver(l => l.getEntries().forEach(e => window.__lt.push(Math.round(e.duration)))).observe({ type: 'longtask', buffered: false }); } catch (e) {} });
const rows = [];
for (const [name, js, keep] of STATES) {
  if (!keep) await p.evaluate(() => { try { VLT_RUN = null; Q = null; if (window.VLT_stopTimer) VLT_stopTimer(); } catch (e) {} document.querySelectorAll('.modal,#studioModal,.st-search,.studio-search').forEach(m => m.remove && m.remove()); });
  const ms = await p.evaluate(async js => { const s = performance.now(); try { eval(js); } catch (e) { return 'ERR ' + e.message; } await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return Math.round(performance.now() - s); }, js);
  await p.waitForTimeout(700);
  const info = await p.evaluate(() => {
    const W = innerWidth, over = document.documentElement.scrollWidth - W;
    // text that is too small to read comfortably on an 11" tablet
    let small = 0; const ex = [];
    document.querySelectorAll('#app *').forEach(e => { if (!e.offsetParent || !e.childNodes.length) return; const hasText = [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim().length > 1); if (!hasText) return; const fs = parseFloat(getComputedStyle(e).fontSize) * (parseFloat(getComputedStyle(document.querySelector('#app > :not(.hm)') || document.body).zoom) || 1); if (fs < 12.5) { small++; if (ex.length < 3) ex.push(e.textContent.trim().slice(0, 30) + ' @' + fs.toFixed(1)); } });
    // tap targets under 40px
    let tiny = 0; const tx = [];
    document.querySelectorAll('#app button,#app a,#app [role=button],#app input,#app select').forEach(e => { if (!e.offsetParent) return; const r = e.getBoundingClientRect(); if (r.width && (r.height < 40 || r.width < 40)) { tiny++; if (tx.length < 3) tx.push((e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); } });
    return { over, h: document.documentElement.scrollHeight, small, ex, tiny, tx, page: (typeof STUDIO_PAGE !== 'undefined' ? STUDIO_PAGE : '') };
  });
  await p.screenshot({ path: `${out}/${skin}${dark ? 'd' : ''}-${name}.png` });
  rows.push({ name, ms, ...info });
}
// scroll smoothness with the glass dock over content (frames during a 1.5 s programmatic scroll)
await p.evaluate(() => { studioNavNow('home'); });
const fps = await p.evaluate(async () => { let f = 0, run = true; const loop = () => { f++; if (run) requestAnimationFrame(loop); }; requestAnimationFrame(loop); const H = document.documentElement.scrollHeight; for (let i = 0; i < 30; i++) { scrollTo(0, (H * i) / 30); await new Promise(r => setTimeout(r, 50)); } run = false; return Math.round(f / 1.5); });
const lt = await p.evaluate(() => window.__lt);
const mem = await p.evaluate(() => performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null);
console.log(JSON.stringify({ skin, dark: !!dark, throttle: +thr, bootMs: boot, fpsDuringScroll: fps, longTasks: lt.length, longestTask: Math.max(0, ...lt), heapMB: mem, errors: errs.slice(0, 5) }));
for (const r of rows) console.log(r.name.padEnd(20), String(r.ms).padStart(5) + 'ms', 'page=' + r.page, 'overflow=' + r.over, 'small=' + r.small, r.ex.join(' | '), 'tiny=' + r.tiny, r.tx.join(' | '));
await b.close();
