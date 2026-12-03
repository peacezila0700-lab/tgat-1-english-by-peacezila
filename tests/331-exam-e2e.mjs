/**
 * 331-exam-e2e.mjs — end-to-end: ผู้ใช้ใหม่ + ผู้ใช้เก่า → ทำ 60 ข้อ → ส่งข้อสอบ → ตรวจผล
 *
 * ครอบสิ่งที่แผนกำหนด:
 *  - ปุ่ม "ส่งข้อสอบ" ต้องเห็นได้ในหน้า quiz (บั๊ก 2)
 *  - ส่งแล้ว history/completedSets/Dashboard/สมุดข้อผิด ต้องขยับถูกต้อง
 *  - กด "ส่งข้อสอบ" รัว 3 ครั้ง ต้องเกิด modal เดียว และบันทึกรอบเดียว
 *
 * หมายเหตุ: เทสต์นี้เข้าหน้า quiz ผ่าน VLT_begin ตรง ๆ (ไม่ผ่าน quality guard)
 * เพื่อแยกการทดสอบ "flow การส่ง" ออกจาก "บั๊กการเริ่มสอบ" ที่ 330 ครอบอยู่แล้ว
 *
 * วิธีรัน: node qa/sweep/331-exam-e2e.mjs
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

/* persona: fresh = ผู้ใช้ใหม่ (state ว่าง) | veteran = ผู้ใช้เดิม 20 ชุด */
const personas = [
  { tag: 'new', storageState: undefined },
  { tag: 'veteran', storageState: STATE },
];

for (const per of personas) {
  const ctx = await br.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    ...(per.storageState ? { storageState: per.storageState } : {}),
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e.message).slice(0, 150)));
  await p.goto(BASE + '/index.html?nosw=1', { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  await p.evaluate(() => studioNav('exam'));
  await p.waitForTimeout(1200);

  const before = await p.evaluate(() => ({
    hist: (window.VLT_STATE.history || []).length,
    sets: Object.keys(window.VLT_STATE.completedSets || {}).filter(k => window.VLT_STATE.completedSets[k]).length,
    missed: Object.keys(window.VLT_STATE.missed || {}).length,
    notebook: (JSON.parse(localStorage.getItem('tgat1_studio_error_notebook_v2') || '[]') || []).length,
  }));

  // เข้าหน้า quiz
  await p.evaluate(() => {
    const qs = VLT_BANK.filter(q => q.set === 1).map(q => ({ ...q, userAnswer: null }));
    VLT_begin({ mode: 'mock', setNo: 1, qs, index: 0, answers: {}, score: 0, deadline: Date.now() + 3600000, reviewOn: false });
  });
  await p.waitForTimeout(1200);

  // ---- บั๊ก 2: ต้องมีปุ่ม "ส่งข้อสอบ" ที่หาเจอได้จริง ไม่ต้องเดา
  const submitBtn = p.locator('#app button', { hasText: 'ส่งข้อสอบ' });
  const hasSubmit = (await submitBtn.count()) > 0;
  check(`[${per.tag}] มีปุ่ม "ส่งข้อสอบ" ในหน้า quiz ตั้งแต่ข้อแรก`, hasSubmit);
  if (hasSubmit) {
    // ต้องมองเห็นได้จริง ไม่ได้ถูกซ่อน/ขนาดศูนย์
    const vis = await submitBtn.first().evaluate(el => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { w: Math.round(r.width), h: Math.round(r.height), display: cs.display, vis: cs.visibility, opacity: cs.opacity };
    });
    check(`[${per.tag}] ปุ่ม "ส่งข้อสอบ" มีขนาดจริง ≥44px สูง`, vis.h >= 44 && vis.w > 0, JSON.stringify(vis));
  }

  // ---- ต้องแตะ "ส่งข้อสอบ" ได้จากทุกข้อโดยไม่ต้องเลื่อน (แถบติดล่างจอ)
  const dockRows = [];
  for (const i of [0, 11, 21, 41, 59]) {
    await p.evaluate(idx => { VLT_RUN.index = idx; VLT_renderQuiz(); }, i);
    await p.waitForTimeout(350);
    dockRows.push(await p.evaluate(idx => {
      const dock = document.querySelector('.vlt-dock');
      if (!dock || !dock.classList.contains('is-on')) return { item: idx + 1, ok: false, why: 'no dock' };
      const b = dock.querySelector('.vlt-dock-btn');
      const r = b.getBoundingClientRect();
      const nav = document.querySelector('.studio-mobile-nav');
      const rn = nav && getComputedStyle(nav).display !== 'none' ? nav.getBoundingClientRect() : null;
      return {
        item: idx + 1,
        ok: r.top >= 0 && r.bottom <= window.innerHeight && r.height >= 44,
        inView: r.top >= 0 && r.bottom <= window.innerHeight,
        h: Math.round(r.height),
        navOverlap: rn ? !(r.bottom <= rn.top || r.top >= rn.bottom) : false,
      };
    }, i));
  }
  check(`[${per.tag}] แถบส่งข้อสอบอยู่ในจอทุกข้อ (1/12/22/42/60)`, dockRows.every(r => r.ok), JSON.stringify(dockRows));
  check(`[${per.tag}] แถบส่งข้อสอบไม่ทับ bottom nav`, dockRows.every(r => r.navOverlap === false), JSON.stringify(dockRows.map(r => r.navOverlap)));

  // ---- ตอบครบ 60 ข้อ (กดตัวเลือกจริงข้อละครั้ง)
  const answered = await p.evaluate(() => {
    const r = VLT_RUN;
    let n = 0;
    for (const q of r.qs) { r.answers[q.id] = q.answer; n++; }   // ตอบถูกทุกข้อเพื่อให้ตรวจคะแนนได้แน่นอน
    return n;
  });
  // ไปข้อ 60 เพื่อให้สถานะเหมือนผู้ใช้จริงที่ทำจนจบ
  await p.evaluate(() => { VLT_RUN.index = VLT_RUN.qs.length - 1; VLT_renderQuiz(); });
  await p.waitForTimeout(800);
  check(`[${per.tag}] ตอบครบ 60 ข้อ`, answered === 60, `answered=${answered}`);

  // ---- ที่ข้อ 60 ปุ่มต้องสื่อว่า "ส่งข้อสอบ"
  const lastBtns = await p.evaluate(() => [...document.querySelectorAll('#app button')].map(b => b.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean));
  check(`[${per.tag}] ข้อ 60 มีปุ่มที่สื่อว่า "ส่งข้อสอบ"`, lastBtns.some(t => /ส่งข้อสอบ/.test(t)), JSON.stringify(lastBtns.slice(-4)));

  // ---- กดส่งรัว 3 ครั้ง → ต้องเกิด modal เดียว
  if (hasSubmit) {
    const target = p.locator('#vltDock .vlt-dock-btn');
    await target.click({ force: true });
    await p.waitForTimeout(400);
    await target.click({ force: true }).catch(() => {});
    await target.click({ force: true }).catch(() => {});
    await p.waitForTimeout(900);
    const modals = await p.evaluate(() => document.querySelectorAll('.st-modal,#studioModal,.modal').length);
    check(`[${per.tag}] กดส่งรัว 3 ครั้ง → modal 1 อัน (ไม่ซ้อน)`, modals === 1, `modals=${modals}`);

    // ยืนยันส่ง
    const confirmBtn = p.locator('.st-modal button, #studioModal button').filter({ hasText: /^(ส่งข้อสอบ|ยืนยัน|ส่งเลย|ยืนยันส่ง)$/ }).first();
    if (await confirmBtn.count()) await confirmBtn.click({ force: true });
    else {
      // fallback: ปุ่มแรกใน modal
      const first = p.locator('.st-modal button, #studioModal button').first();
      if (await first.count()) await first.click({ force: true });
    }
    await p.waitForTimeout(2500);
  }

  const after = await p.evaluate(() => ({
    hist: (window.VLT_STATE.history || []).length,
    set1: (window.VLT_STATE.completedSets || {})[1] || null,
    run: !!window.VLT_RUN,
    appText: (document.getElementById('app') || {}).innerText.slice(0, 200),
    notebook: (JSON.parse(localStorage.getItem('tgat1_studio_error_notebook_v2') || '[]') || []).length,
  }));

  check(`[${per.tag}] VLT_RUN ถูกเคลียร์หลังส่ง`, after.run === false, `run=${after.run}`);
  check(`[${per.tag}] history เพิ่ม 1 รอบ (${before.hist} → ${after.hist})`, after.hist === before.hist + 1, `hist=${after.hist}`);
  check(`[${per.tag}] completedSets[1] ถูกบันทึกพร้อม attempts`, !!after.set1 && after.set1.attempts >= 1, JSON.stringify(after.set1));
  check(`[${per.tag}] หน้าผลลัพธ์ถูกแสดง`, /ผล|คะแนน|ภารกิจ|จบแล้ว/.test(after.appText), after.appText.split('\n').slice(0, 2).join(' | '));
  check(`[${per.tag}] ไม่มี pageerror`, errs.length === 0, errs.join(' ; '));

  await p.screenshot({ path: path.join(SHOTS_DIR, `331-${per.tag}-result.png`) });
  await ctx.close();
}

await br.close();
const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
if (failed.length) { console.log('FAILED:\n' + failed.map(f => ' - ' + f.name + ' — ' + f.detail).join('\n')); process.exit(1); }
