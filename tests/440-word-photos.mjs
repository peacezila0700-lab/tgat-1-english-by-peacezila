/**
 * 440-word-photos.mjs — online photos for everyday words (v53.3), with Wikipedia mocked.
 * Online + listed word → photo shown, 3D picture hidden, source link outside the card.
 * Photo fails to load → 3D picture stays. Offline → no request, 3D picture stays.
 * Run: node tests/440-word-photos.mjs
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const results = []; const check = (n, ok, d = '') => { results.push({ ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  — ' + d : ''}`); };
const b = await chromium.launch();
async function run(label, opts) {
  const ctx = await b.newContext({ viewport: { width: 1194, height: 834 }, offline: false });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  let calls = 0;
  await p.route('https://en.wikipedia.org/**', r => { calls++; r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ type: 'standard', thumbnail: { source: 'https://upload.wikimedia.org/t/320px-x.png' }, content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Bicycle' } } }) }); });
  await p.route('https://upload.wikimedia.org/**', r => opts.badImage ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ status: 200, contentType: 'image/png', body: fs.readFileSync('icon-192.png') }));
  await p.goto(BASE + '/index.html'); await p.waitForTimeout(1300);
  if (opts.offline) await ctx.setOffline(true);
  await p.evaluate(() => { localStorage.removeItem('tgat1_photo_cache_v1'); studioNavNow('vocab'); V15_startNew(); STUDIO_FLASH.pool[STUDIO_FLASH.index] = 'bicycle'; V15_render(); });
  await p.waitForTimeout(1200);
  const r = await p.evaluate(() => ({ photo: !!document.querySelector('.wph.on img'), pic3d: (() => { const e = document.querySelector('.wp-img'); return e ? getComputedStyle(e).display !== 'none' : false; })(), link: !!document.querySelector('.ap-row a.wph-src'), linkInCard: !!document.querySelector('.st-flash a') }));
  await ctx.close(); return { r, calls, errs };
}
let x = await run('online', {});
check('online: the photo shows on the flashcard', x.r.photo, JSON.stringify(x.r));
check('online: the 3D picture steps aside', !x.r.pic3d);
check('source link sits outside the tappable card', x.r.link && !x.r.linkInCard);
x = await run('bad image', { badImage: true });
check('broken photo: the 3D picture stays and no source link', !x.r.photo && x.r.pic3d && !x.r.link, JSON.stringify(x.r));
x = await run('offline', { offline: true });
check('offline: no request to Wikipedia and the 3D picture stays', x.calls === 0 && !x.r.photo && x.r.pic3d, `calls=${x.calls} ${JSON.stringify(x.r)}`);
check('no page errors', x.errs.length === 0, x.errs.slice(0, 2).join(' | '));
await b.close();
const fail = results.filter(r => !r.ok).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
