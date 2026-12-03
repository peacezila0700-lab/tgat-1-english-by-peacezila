/**
 * 332-exit-label.mjs — regression test: ปุ่ม "✕ ออก" ต้องอ่านออกเต็มคำและแตะถนัด
 *
 * บั๊กที่เทสต์นี้จับ (v48.38.4): .vault-back อยู่ใน flex row ของ .vault-head ที่มี <h1> ยาว
 *   → ปุ่มถูกบีบเหลือ ~52px แล้ว @media(max-width:480px){button{overflow-wrap:anywhere}}
 *   → ตัดคำเป็นรายตัวอักษร ("ออ" / "ก")
 *
 * วิธีรัน: node qa/sweep/332-exit-label.mjs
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
const check = (name, ok, detail) => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

const br = await chromium.launch({ args: ['--no-sandbox'] });

for (const vp of [{ width: 390, height: 844, tag: '390px' }, { width: 800, height: 900, tag: '800px' }]) {
  const ctx = await br.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.width < 500, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(BASE + '/index.html?nosw=1', { waitUntil: 'load' });
  await p.waitForTimeout(4500);
  await p.evaluate(() => studioNav('exam'));
  await p.waitForTimeout(1200);
  // เข้าหน้า quiz ตรง ๆ (ไม่ผ่าน guard — เทสต์นี้สนใจ layout ไม่ใช่ flow)
  await p.evaluate(() => {
    const qs = VLT_BANK.filter(q => q.set === 1).map(q => ({ ...q, userAnswer: null }));
    VLT_begin({ mode: 'mock', setNo: 1, qs, index: 0, answers: {}, score: 0, deadline: Date.now() + 3600000, reviewOn: false });
  });
  await p.waitForTimeout(1500);

  const m = await p.evaluate(() => {
    const b = document.querySelector('.vault-back');
    if (!b) return { found: false };
    const r = b.getBoundingClientRect();
    const h1 = document.querySelector('.vault-title');
    const cs = getComputedStyle(b);
    return {
      found: true,
      text: (b.innerText || '').trim(),
      // ไอคอนถูกแทนด้วย <svg class="tg-ic"> โดย icons.js (ไม่ได้เป็นตัวอักษร ✕ ใน DOM)
      // นี่คือการออกแบบเดิมของโปรเจกต์ ไม่ใช่บั๊ก — สิ่งที่ต้องรับประกันคือคำว่า "ออก" อยู่ครบและไม่ถูกตัด
      hasIcon: !!b.querySelector('svg.tg-ic'),
      ariaLabel: b.getAttribute('aria-label') || '',
      w: Math.round(r.width), h: Math.round(r.height),
      whiteSpace: cs.whiteSpace, overflowWrap: cs.overflowWrap, flexShrink: cs.flexShrink,
      h1W: h1 ? Math.round(h1.getBoundingClientRect().width) : -1,
      viewportW: window.innerWidth,
    };
  });

  check(`[${vp.tag}] พบปุ่ม .vault-back ในหน้า quiz`, m.found);
  if (m.found) {
    check(`[${vp.tag}] ข้อความปุ่มคือ "ออก" ครบคำ (ไม่แตกเป็นตัวอักษร)`, m.text === 'ออก', JSON.stringify(m.text));
    check(`[${vp.tag}] มีไอคอน ✕ (svg) อยู่ในปุ่ม`, m.hasIcon === true);
    check(`[${vp.tag}] มี aria-label อธิบายการทำงาน`, /ออก/.test(m.ariaLabel), m.ariaLabel);
    check(`[${vp.tag}] กว้าง ≥96px`, m.w >= 96, `w=${m.w}px`);
    check(`[${vp.tag}] สูง ≥44px (แตะถนัด)`, m.h >= 44, `h=${m.h}px`);
    check(`[${vp.tag}] ไม่มี overflow-wrap:anywhere`, m.overflowWrap !== 'anywhere', `overflow-wrap=${m.overflowWrap}`);
    check(`[${vp.tag}] ไม่ล้นจอ`, m.w <= m.viewportW, `w=${m.w} / vw=${m.viewportW}`);
  }
  await p.screenshot({ path: path.join(SHOTS_DIR, `332-exit-${vp.width}.png`) });
  await ctx.close();
}

await br.close();
const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
if (failed.length) { console.log('FAILED:\n' + failed.map(f => ' - ' + f.name + ' — ' + f.detail).join('\n')); process.exit(1); }
