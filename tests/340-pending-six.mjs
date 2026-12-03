/**
 * 340-pending-six.mjs — เทสต์ 6 ข้อค้างจาก audit v48.38.4 (เป้า: v48.38.6)
 *
 * แต่ละข้อมี "ตัวเลขที่วัดได้" ไม่ใช่ความรู้สึก:
 *  1) แถบเครื่องมือในหน้าแรก: ต้องเป็นปุ่มขนาดกะทัดรัด ไม่ใช่กล่องเต็มความกว้าง
 *  2) ปุ่ม 🔊 ในบทอ่าน: ต้องมีปุ่มฟังระดับบทอ่าน ≤1 อัน และปุ่มในประโยคยาวต้องมีข้อความกำกับ
 *     (เดิมมี 9 อันในบทความเดียว ซ้อนกันเป็นคู่ "🔊 🔊")
 *  3) หัวเรื่อง: ต้องไม่ตัดกลางคำ
 *  4) ถ้อยคำโน้ตคะแนน: ต้องไม่พูดถึง "60 ข้อ" ปนกับคะแนนเต็ม 100
 *  5) __VLT_RUN__: อ่านได้ เขียนไม่ได้
 *  6) qa/check.mjs ต้องไม่ใช้สคริปต์ออฟไลน์หลอก
 *
 * วิธีรัน: node qa/sweep/340-pending-six.mjs
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const QA_DIR = process.env.TGAT1_QA_DIR || path.resolve(__dirname, '..', '..', 'qa');
const SHOTS_DIR = process.env.TGAT1_SHOTS_DIR || path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS_DIR, { recursive: true });
const results = [];
const check = (name, ok, detail) => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

/* ---------------------------------------------------------------- 6) ไฟล์ QA */
{
  const checkPath = path.join(QA_DIR, 'check.mjs');
  if (fs.existsSync(checkPath)) {
    const checkSrc = fs.readFileSync(checkPath, 'utf8');
    check('6) qa/check.mjs ไม่เรียก 26-offline.mjs (สคริปต์หลอก)', !/26-offline/.test(checkSrc),
      /26-offline/.test(checkSrc) ? 'ยังพบ 26-offline.mjs' : 'ใช้ 300-offline-real.mjs');
    check('6) ไฟล์สคริปต์หลอกถูกลบแล้ว', !fs.existsSync(path.join(QA_DIR, 'sweep', '26-offline.mjs')));
  } else {
    console.log(`SKIP  6) ไม่พบชุด QA ภายนอก (${checkPath}) — ตั้งค่า TGAT1_QA_DIR เพื่อตรวจข้อนี้`);
  }
}

const br = await chromium.launch({ args: ['--no-sandbox'] });

/* ---------------------------------------------------------------- 1) แถบหน้าแรก */
{
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(BASE + '/index.html?nosw=1', { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  const m = await p.evaluate(() => {
    const w = document.getElementById('lhHomeMore');
    if (!w) return { found: false };
    const r = w.getBoundingClientRect(), cs = getComputedStyle(w);
    const b = w.querySelector('button');
    const rb = b.getBoundingClientRect();
    const parent = w.parentElement;
    return {
      found: true,
      w: Math.round(r.width), h: Math.round(r.height),
      bg: cs.backgroundColor, borderW: parseFloat(cs.borderTopWidth),
      btnW: Math.round(rb.width), btnH: Math.round(rb.height),
      parentW: Math.round(parent.getBoundingClientRect().width),
      fullBleed: Math.abs(Math.round(r.width) - Math.round(parent.getBoundingClientRect().width)) < 8,
    };
  });
  check('1) พบแถบ "เครื่องมืออื่น ๆ"', m.found === true, JSON.stringify(m));
  if (m.found) {
    check('1) ไม่ใช่กล่องเต็มความกว้าง (ไม่ใช่แถบขาวว่าง)', m.fullBleed === false, `w=${m.w} parent=${m.parentW}`);
    check('1) เป็นปุ่มกะทัดรัด ≤ 300px', m.btnW <= 300, `btnW=${m.btnW}`);
    check('1) ความสูงกะทัดรัด ≤ 56px', m.h <= 56, `h=${m.h}`);
  }
  await p.screenshot({ path: path.join(SHOTS_DIR, '340-item1.png') });
  await ctx.close();
}

/* ---------------------------------------------------------------- 2) ปุ่มเสียงในบทอ่าน */
{
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(BASE + '/index.html?nosw=1', { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  await p.evaluate(() => {
    const qs = VLT_BANK.filter(q => q.set === 1).map(q => ({ ...q, userAnswer: null }));
    VLT_begin({ mode: 'mock', setNo: 1, qs, index: 20, answers: {}, score: 0, deadline: Date.now() + 3600000, reviewOn: false });
  });
  await p.waitForTimeout(1800);
  const m = await p.evaluate(() => {
    const ctxEl = document.querySelector('.vault-context');
    const inCtx = ctxEl ? [...ctxEl.querySelectorAll('.st-audio-play,.st-audio-sibling,.vault-passage-audio')] : [];
    // ปุ่มที่ติดกันเป็นคู่ (🔊 ตามด้วย 🔊) = ซ้อนกัน
    const doubled = inCtx.filter(b => {
      const prev = b.previousElementSibling;
      return prev && prev.classList && prev.classList.contains('st-audio-play');
    }).length;
    return {
      total: inCtx.length,
      doubled,
      texted: inCtx.filter(b => (b.textContent || '').trim() !== '🔊').length,
      position: inCtx.slice(0, 5).map(b => getComputedStyle(b).position),
    };
  });
  check('2) บทอ่านมีปุ่มฟังระดับบทอ่านพอดี 1 อัน', m.total === 1, `total=${m.total}`);
  check('2) ไม่มีปุ่ม 🔊 ซ้อนติดกันเป็นคู่', m.doubled === 0, `doubled=${m.doubled}`);
  check('2) ปุ่มบทอ่านมีข้อความกำกับ (ไม่ใช่ 🔊 ลอย ๆ)', m.texted >= 1, `texted=${m.texted}`);
  await p.screenshot({ path: path.join(SHOTS_DIR, '340-item2.png') });
  await ctx.close();
}

/* ---------------------------------------------------------------- 3) หัวเรื่องตัดกลางคำ */
{
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(BASE + '/index.html?nosw=1', { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  const out = [];
  for (const page of ['home', 'exam', 'analytics']) {
    await p.evaluate(x => studioNav(x), page);
    await p.waitForTimeout(1300);
    out.push(await p.evaluate(pg => {
      const els = [...document.querySelectorAll('#app h1, #app h2, #app .ex-title, #app .st-title')].slice(0, 3);
      return els.map(el => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const lines = Math.round(r.height / (parseFloat(cs.lineHeight) || 1));
        return { pg, text: (el.innerText || '').replace(/\n/g, ' / ').slice(0, 44), wrap: cs.overflowWrap, wordBreak: cs.wordBreak, lines };
      });
    }, page));
  }
  const flat = out.flat();
  const bad = flat.filter(x => x.wrap === 'anywhere' || x.wordBreak === 'break-all');
  check('3) หัวเรื่องไม่ใช้ overflow-wrap:anywhere (ตัดกลางคำ)', bad.length === 0, JSON.stringify(bad));
  await ctx.close();
}

/* ---------------------------------------------------------------- 4) ถ้อยคำโน้ตคะแนน */
{
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(BASE + '/index.html?nosw=1', { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  await p.evaluate(() => studioNav('exam'));
  await p.waitForTimeout(1500);
  // เปิด modal "ส่งข้อสอบ" เพื่ออ่านโน้ตคะแนน
  await p.evaluate(() => {
    const qs = VLT_BANK.filter(q => q.set === 1).map(q => ({ ...q, userAnswer: null }));
    VLT_begin({ mode: 'mock', setNo: 1, qs, index: 0, answers: {}, score: 0, deadline: Date.now() + 3600000, reviewOn: false });
  });
  await p.waitForTimeout(1200);
  await p.evaluate(() => VLT_submitMock());
  await p.waitForTimeout(800);
  const texts = await p.evaluate(() => [...document.querySelectorAll('#app *, #studioModal *')]
    .filter(e => e.children.length === 0 && /100|60 ข้อ|คะแนน/.test(e.textContent || ''))
    .map(e => (e.textContent || '').trim()).filter(t => t.length > 6 && t.length < 220));
  const wrong = texts.filter(t => /100/.test(t) && /60\s*ข้อ/.test(t) && !/Speaking|Reading|50/.test(t));
  check('4) ไม่มีข้อความที่ผูก "100 คะแนน" กับ "60 ข้อ" แบบกำกวม', wrong.length === 0, JSON.stringify(wrong.slice(0, 3)));
  const good = texts.filter(t => /100/.test(t) && /(Speaking|Reading|50)/.test(t));
  check('4) มีข้อความอธิบาย "คะแนนเต็ม 100 (Speaking 50 + Reading 50)"', good.length > 0, JSON.stringify(good.slice(0, 2)));
  await ctx.close();
}

/* ---------------------------------------------------------------- 5) __VLT_RUN__ getter */
{
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(BASE + '/index.html?nosw=1', { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  const m = await p.evaluate(() => {
    const has = Object.prototype.hasOwnProperty.call(window, '__VLT_RUN__');
    let readable = false, writable = true;
    try {
      const before = window.__VLT_RUN__;
      window.__VLT_RUN__ = { fake: true };
      const after = window.__VLT_RUN__;
      writable = after !== before && after && after.fake === true;
      const d = Object.getOwnPropertyDescriptor(window, '__VLT_RUN__');
      writable = !!(d && d.set);
      readable = before === null || typeof before === 'object';
    } catch (e) { readable = false; }
    return { has, readable, hasSetter: writable };
  });
  check('5) window.__VLT_RUN__ ถูกประกาศไว้ (QC อ่านได้)', m.has === true, JSON.stringify(m));
  check('5) __VLT_RUN__ อ่านค่าได้', m.readable === true, JSON.stringify(m));
  check('5) __VLT_RUN__ เขียนไม่ได้ (ไม่มี setter)', m.hasSetter === false, JSON.stringify(m));
  await ctx.close();
}

await br.close();
const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
if (failed.length) { console.log('FAILED:\n' + failed.map(f => ' - ' + f.name + (f.detail ? ' — ' + f.detail : '')).join('\n')); process.exit(1); }
