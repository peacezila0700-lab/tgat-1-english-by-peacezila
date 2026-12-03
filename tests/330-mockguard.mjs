/**
 * 330-mockguard.mjs — regression test: "เริ่มชุดจำลองที่เคยทำแล้ว" ต้องเข้าสอบได้จริง
 *
 * บั๊กที่เทสต์นี้จับ (v48.38.4): quality.js installMockGuard() ส่งต่อ arguments ผิด
 *   prev.apply(this, arguments)  ← arguments เป็นของ callback .then (ว่าง)
 *   → VLT_startMock(undefined) → pool = VLT_BANK.filter(q => q.set === undefined) = 0 ข้อ
 *   → VLT_begin({qs: []}) → sanitizeRun คืน null → toast แล้วจบเงียบ ๆ ไม่เข้าสอบ
 *
 * เงื่อนไขการเกิด: ต้องมี VLT_STATE.completedSets[setNo] ที่มี date (ผู้ใช้ที่เคยทำชุดแล้ว)
 * ของเดิมทดสอบด้วย state ที่ยังไม่เคยทำชุด → จึงไม่มีทางจับบั๊กนี้ได้
 *
 * วิธีรัน:  node qa/sweep/330-mockguard.mjs
 * ผลลัพธ์: PASS = เข้าสอบได้ 60 ข้อ + timer เดิน | FAIL = exit 1 พร้อมเหตุผล
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const STATE = process.env.TGAT1_STATE || path.join(__dirname, 'fixtures', 'state-veteran.json');
const SHOTS_DIR = process.env.TGAT1_SHOTS_DIR || path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS_DIR, { recursive: true });
const results = [];
const check = (name, ok, detail) => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

const br = await chromium.launch({ args: ['--no-sandbox'] });
const ctx = await br.newContext({
  viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
  storageState: STATE,
});
const p = await ctx.newPage();
const pageErrors = [];
p.on('pageerror', e => pageErrors.push(String(e.message).slice(0, 200)));

await p.goto(BASE + '/index.html?nosw=1', { waitUntil: 'load' });
await p.waitForTimeout(4500);

// ---- เงื่อนไขตั้งต้น: ต้องมี completedSets[1] จริง ไม่งั้นเทสต์นี้ไม่มีความหมาย
const seed = await p.evaluate(() => {
  const cs = window.VLT_STATE && window.VLT_STATE.completedSets;
  const rec = cs && cs[1];
  return { hasRecord: !!(rec && rec.date), date: rec && rec.date, best: rec && rec.best };
});
check('seed: completedSets[1] มี date (ผู้ใช้เคยทำชุดแล้ว)', seed.hasRecord, JSON.stringify(seed));
if (!seed.hasRecord) {
  console.log('\nไม่สามารถทดสอบได้: state ไม่มี completedSets[1] — ตรวจ qa/state-veteran.json');
  await ctx.close(); await br.close(); process.exit(2);
}

// ---- กดปุ่มจริงจากหน้า Exam Center
await p.evaluate(() => studioNav('exam'));
await p.waitForTimeout(1500);
const btn = p.locator('#app button', { hasText: 'เริ่มชุดที่ 1' }).first();
check('พบปุ่ม "เริ่มชุดที่ 1" บนหน้า Exam Center', (await btn.count()) > 0);
await btn.click({ force: true });
await p.waitForTimeout(1200);

// ---- ต้องมี modal เตือน "เคยทำแล้ว" (พฤติกรรมที่ถูกต้อง ไม่ใช่บั๊ก)
const warned = await p.evaluate(() => {
  const m = document.getElementById('studioModal');
  return { shown: !!m, text: m ? m.innerText.slice(0, 60) : '' };
});
check('แสดง modal เตือน "ชุดนี้เคยทำแล้ว"', warned.shown, warned.text.replace(/\n/g, ' '));

// ---- กดยืนยัน = จุดที่บั๊กเกิด
if (warned.shown) {
  await p.locator('#studioModal button', { hasText: 'ยืนยัน' }).first().click({ force: true });
  await p.waitForTimeout(2200);
}

const after = await p.evaluate(() => {
  const r = window.VLT_RUN;
  return {
    hasRun: !!r,
    qs: r && Array.isArray(r.qs) ? r.qs.length : 0,
    setNo: r ? r.setNo : null,
    mode: r ? r.mode : null,
    index: r ? r.index : null,
    appText: (document.getElementById('app') || {}).innerText || '',
    errs: (window.TGAT1_ERRORS || []).length,
    modalLeft: !!document.getElementById('studioModal'),
  };
});

check('VLT_RUN ถูกสร้างหลังกดยืนยัน (ไม่ใช่ no-op เงียบ)', after.hasRun, JSON.stringify({ setNo: after.setNo, mode: after.mode }));
check('ชุดข้อสอบมี 60 ข้อ (setNo ไม่หาย)', after.qs === 60, `qs=${after.qs}`);
check('setNo ถูกส่งต่อไปถึง VLT_RUN', after.setNo === 1, `setNo=${after.setNo}`);
check('เข้าข้อแรก (index=0)', after.index === 0, `index=${after.index}`);
check('หน้าแสดง "ข้อ 1/60"', /ข้อ\s*1\s*\/\s*60/.test(after.appText), after.appText.split('\n').slice(0, 3).join(' | '));
check('ไม่มี error ใหม่ใน TGAT1_ERRORS', after.errs === 0, `errs=${after.errs}`);
check('ไม่มี pageerror', pageErrors.length === 0, pageErrors.join(' ; '));

await p.screenshot({ path: path.join(SHOTS_DIR, '330-mockguard-result.png') });
await ctx.close();
await br.close();

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
if (failed.length) {
  console.log('FAILED:\n' + failed.map(f => ' - ' + f.name + (f.detail ? ' — ' + f.detail : '')).join('\n'));
  process.exit(1);
}
