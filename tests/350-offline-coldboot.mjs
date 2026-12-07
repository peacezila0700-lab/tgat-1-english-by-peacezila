/**
 * 350-offline-coldboot.mjs — real cold-boot Service Worker offline test
 *
 * จำลองสถานการณ์จริงที่เคยพังใน v48.38.6:
 *  1) เปิดเว็บแบบออนไลน์ "เพียง 1 ครั้ง" (ไม่รีเฟรชซ้ำ)
 *  2) รอจน Service Worker ติดตั้ง (install + activate) และแคช LAZY_CHUNKS เสร็จ
 *  3) ตัดเน็ตทันที (setOffline(true)) แล้วรีโหลดหน้าใหม่
 *  4) ตรวจว่า:
 *     - ไม่มี request ไฟล์แอปที่ล้มเหลว (tokens.css, ui-refresh.css, themes.css, icons/icons.js, ui-nav.js ครบ)
 *     - ไอคอน (TGIC) และเมนูนำทาง (ui-nav.js) ทำงานได้จริงตอนออฟไลน์
 *     - เข้า Vocabulary Center ตอนออฟไลน์ → โหลดคลังคำศัพท์ครบ 4,017 คำ (data-vocab.js)
 *     - เข้า Exam Center ตอนออฟไลน์ → โหลดคลังข้อสอบครบ 1,200 ข้อ และเริ่มชุดที่ 1 ได้ 60 ข้อ (data-vault.js)
 *     - แคชเก่า (tgat1-studio-v48.38.6) ถูกลบสะอาดหลัง SW เวอร์ชันใหม่ activate
 *
 * วิธีรัน: node tests/350-offline-coldboot.mjs
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const SHOTS_DIR = process.env.TGAT1_SHOTS_DIR || path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS_DIR, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

const br = await chromium.launch({ args: ['--no-sandbox'] });
const ctx = await br.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  serviceWorkers: 'allow',
});
const p = await ctx.newPage();

// Seed แคชเก่าก่อนโหลด เพื่อทดสอบว่า activate ล้างแคชเก่าทิ้งจริง
await p.addInitScript(() => {
  if (!sessionStorage.getItem('__seeded_old_cache')) {
    sessionStorage.setItem('__seeded_old_cache', '1');
    if (typeof caches !== 'undefined') {
      caches.open('tgat1-studio-v48.18.0-stale').catch(() => {});
    }
  }
});

const onlineErrors = [];
p.on('pageerror', e => onlineErrors.push(String(e.message).slice(0, 160)));

// ---- ขั้นที่ 1: เปิดออนไลน์เพียง 1 ครั้ง (ห้าม ?nosw=1 และห้าม reload ซ้ำตอนออนไลน์)
await p.goto(BASE + '/index.html', { waitUntil: 'load' });
await p.waitForFunction(async () => {
  if (!('serviceWorker' in navigator)) return false;
  const reg = await navigator.serviceWorker.ready;
  return !!(reg && reg.active && reg.active.state === 'activated');
}, { timeout: 20000 });
// รอเล็กน้อยให้ LAZY_CHUNKS (Promise.allSettled ใน install) เสร็จสมบูรณ์
await p.waitForTimeout(1000);

const cacheInfo = await p.evaluate(async () => {
  const keys = await caches.keys();
  const activeKey = keys.find(k => k.startsWith('tgat1-studio-') && !k.includes('stale')) || null;
  let urls = [];
  if (activeKey) {
    const c = await caches.open(activeKey);
    urls = (await c.keys()).map(r => new URL(r.url).pathname);
  }
  return {
    keys,
    activeKey,
    staleRemoved: !keys.includes('tgat1-studio-v48.18.0-stale'),
    urls,
  };
});

check('1) SW ติดตั้งและเปิดแคช tgat1-studio-* สำเร็จ', !!cacheInfo.activeKey, `cache=${cacheInfo.activeKey}`);
check('2) SW ล้างแคชเวอร์ชันเก่าทิ้งตอน activate', cacheInfo.staleRemoved, JSON.stringify(cacheInfo.keys));

const requiredInCache = [
  '/bundle.css',
  '/fonts/fonts.css',
  '/shell/delegate.js',
  '/icons/icons.js',
  '/ui-nav.js',
  '/data-vault.js',
  '/data-vocab.js',
];
const missingCached = requiredInCache.filter(u => !cacheInfo.urls.some(x => x.endsWith(u)));
check('3) ไฟล์สำคัญทั้ง 7 ตัวถูก precache ครบตั้งแต่เปิดครั้งแรก', missingCached.length === 0, missingCached.join(', '));

// ---- ขั้นที่ 2: ตัดเน็ตทันที (ไม่ reload ตอนออนไลน์) แล้วรีโหลดหน้าใหม่ขณะออฟไลน์
const offlineFailed = [];
const offlineErrors = [];
p.on('requestfailed', req => {
  offlineFailed.push(`${req.url()} (${req.failure()?.errorText || 'failed'})`);
});
p.on('pageerror', e => offlineErrors.push(String(e.message).slice(0, 160)));

await ctx.setOffline(true);
await p.reload({ waitUntil: 'load', timeout: 20000 });
await p.waitForTimeout(2500);

const shellState = await p.evaluate(() => {
  const sheets = [...document.styleSheets].map(s => s.href || '').filter(Boolean);
  const rootStyle = getComputedStyle(document.documentElement);
  return {
    controlled: !!(navigator.serviceWorker && navigator.serviceWorker.controller),
    sheetCount: sheets.length,
    hasBundle: sheets.some(h => h.includes('bundle.css')),
    hasFonts: sheets.some(h => h.includes('fonts/fonts.css')),
    hasTGIC: typeof window.TGIC === 'function',
    svgIcons: document.querySelectorAll('svg.tg-ic').length,
    hasAppText: ((document.getElementById('app') || {}).innerText || '').trim().length > 40,
    fontVar: rootStyle.getPropertyValue('--font-sans') || rootStyle.fontFamily,
  };
});

check('4) โหลดหน้าใหม่ออฟไลน์สำเร็จภายใต้ SW controller', shellState.controlled && shellState.hasAppText, JSON.stringify(shellState));
check('5) ไม่มี request ไฟล์แอปที่ล้มเหลวตอนออฟไลน์', offlineFailed.length === 0, offlineFailed.join(' | '));
check('6) โหลด CSS ครบ (bundle.css + fonts.css)', shellState.hasBundle && shellState.hasFonts, `sheets=${shellState.sheetCount}`);
check('7) icons/icons.js โหลดและวาด SVG icon ได้ตอนออฟไลน์', shellState.hasTGIC && shellState.svgIcons > 0, `svg=${shellState.svgIcons}`);

// ทดสอบ ui-nav.js ตอนออฟไลน์ (เปิดเมนูมือถือ)
const navWorked = await p.evaluate(() => {
  const btn = document.getElementById('studioHamburger');
  const sheet = document.getElementById('studioMobileSheet');
  if (!btn || !sheet) return false;
  btn.click();
  const opened = !sheet.hidden;
  const close = document.getElementById('studioMobileSheetClose');
  if (close) close.click();
  return opened;
});
check('8) ui-nav.js ทำงานได้ตอนออฟไลน์ (เปิด/ปิดเมนูมือถือ)', navWorked);

// ---- ขั้นที่ 3: เข้า Vocabulary Center ตอนออฟไลน์ (ต้องโหลด data-vocab.js ครบ >= 4,017 คำ)
await p.evaluate(() => studioNav('vocab'));
await p.waitForFunction(() => window.__vocabLoaded === true && (window.__TGAT1_DATA?.studio?.words?.length || 0) >= 4017, { timeout: 15000 }).catch(() => {});
await p.waitForTimeout(800);
const vocabOffline = await p.evaluate(() => ({
  loaded: window.__vocabLoaded === true,
  words: window.__TGAT1_DATA?.studio?.words?.length || 0,
  text: ((document.getElementById('app') || {}).innerText || '').slice(0, 120),
}));
check('9) Vocabulary Center โหลดครบ 4,017+ คำตอนออฟไลน์', vocabOffline.loaded && vocabOffline.words >= 4017, JSON.stringify(vocabOffline));

// ---- ขั้นที่ 4: เข้า Exam Center ตอนออฟไลน์ (ต้องโหลด data-vault.js ครบ 1,200 ข้อ + เริ่มชุด 1 ได้ 60 ข้อ)
await p.evaluate(() => studioNav('exam'));
await p.waitForFunction(() => window.TGAT1LazyVault && window.TGAT1LazyVault.count === 1200, { timeout: 15000 }).catch(() => {});
await p.evaluate(() => { if (typeof VLT_startMock === 'function') VLT_startMock(1); });
await p.waitForTimeout(1200);
const examOffline = await p.evaluate(() => ({
  bankCount: window.TGAT1LazyVault ? window.TGAT1LazyVault.count : 0,
  runQs: window.VLT_RUN && Array.isArray(window.VLT_RUN.qs) ? window.VLT_RUN.qs.length : 0,
  setNo: window.VLT_RUN ? window.VLT_RUN.setNo : null,
}));
check('10) Exam Center โหลดครบ 1,200 ข้อและเริ่มชุดที่ 1 (60 ข้อ) ตอนออฟไลน์ได้', examOffline.bankCount === 1200 && examOffline.runQs === 60, JSON.stringify(examOffline));

check('11) ไม่มี pageerror ระหว่างใช้งานออฟไลน์', offlineErrors.length === 0 && onlineErrors.length === 0, [...onlineErrors, ...offlineErrors].join(' ; '));

await p.screenshot({ path: path.join(SHOTS_DIR, '350-offline-coldboot.png') });
await ctx.close();
await br.close();

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
if (failed.length) {
  console.log('FAILED:\n' + failed.map(f => ` - ${f.name}${f.detail ? ' — ' + f.detail : ''}`).join('\n'));
  process.exit(1);
}
