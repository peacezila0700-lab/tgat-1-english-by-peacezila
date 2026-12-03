/**
 * 360-visual-audit.mjs — 42-state multi-viewport Light & Dark visual/layout regression test
 *
 * ตรวจ 3 ขนาดจอ (390px มือถือ, 800px แท็บเล็ต, 1280px เดสก์ท็อป) × 2 ธีม (light, dark) × 7 หน้าหลัก:
 *   home, hub, vocab, exam, reading, analytics, settings
 *
 * เกณฑ์ผ่าน:
 *  - ไม่มี horizontal overflow (scrollWidth <= innerWidth + 2px) ในทุกหน้า/ทุกขนาดจอ
 *  - ไม่มี pageerror ในทุกหน้า/ทุกธีม
 *  - Dark Mode: ไม่มีการ์ดหลักเป็นพื้นขาวจ้า (#fff/#f9fafc)
 *  - Dark Mode หน้าแรก: แถบ .lh-home-more ต้องโปร่งใส ไม่มีขอบ (ไม่เป็นกล่องเต็มความกว้าง)
 *  - ส่งออก JSON snapshot (ถ้าตั้ง TGAT1_VISUAL_JSON) เพื่อเทียบก่อน/หลังแก้ CSS
 *
 * วิธีรัน: node tests/360-visual-audit.mjs
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const SNAP_OUT = process.env.TGAT1_VISUAL_JSON || '';

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
};

const br = await chromium.launch({ args: ['--no-sandbox'] });
const viewports = [
  { tag: '390', width: 390, height: 844, isMobile: true },
  { tag: '800', width: 800, height: 900, isMobile: false },
  { tag: '1280', width: 1280, height: 800, isMobile: false },
];
const pages = ['home', 'hub', 'vocab', 'exam', 'reading', 'analytics', 'settings'];
const snapshots = {};
const overflows = [];
const whiteFlash = [];
const darkMoreBugs = [];
const pageErrs = [];

for (const theme of ['light', 'dark']) {
  for (const vp of viewports) {
    const ctx = await br.newContext({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.isMobile,
      hasTouch: vp.isMobile,
    });
    const p = await ctx.newPage();
    p.on('pageerror', e => pageErrs.push(`${theme}:${vp.tag}: ${String(e.message).slice(0, 140)}`));

    await p.goto(BASE + '/index.html?nosw=1', { waitUntil: 'load' });
    await p.waitForTimeout(3000);
    await p.evaluate(t => {
      document.documentElement.setAttribute('data-theme', t);
      document.documentElement.setAttribute('data-ui-theme', t);
    }, theme);
    await p.waitForTimeout(300);

    for (const pg of pages) {
      if (pg !== 'home') {
        await p.evaluate(x => studioNav(x), pg);
        await p.waitForTimeout(pg === 'vocab' ? 1400 : 850);
      }
      const data = await p.evaluate(({ pg, theme }) => {
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        const bodyCs = getComputedStyle(document.body);
        const header = document.querySelector('.studio-header');
        const hCs = header ? getComputedStyle(header) : null;
        const card = document.querySelector('#app .st-card, #app .dash-card, #app .lh-card');
        const cCs = card ? getComputedStyle(card) : null;
        const btn = document.querySelector('#app .st-btn');
        const bCs = btn ? getComputedStyle(btn) : null;

        let moreInfo = null;
        if (pg === 'home') {
          const w = document.getElementById('lhHomeMore');
          if (w) {
            const cs = getComputedStyle(w);
            const r = w.getBoundingClientRect();
            moreInfo = { bg: cs.backgroundColor, borderW: parseFloat(cs.borderTopWidth), w: Math.round(r.width), h: Math.round(r.height) };
          }
        }

        const whiteCards = [];
        if (theme === 'dark') {
          const els = [...document.querySelectorAll('#app .st-card, #app .dash-card, #app .lh-card, #app .st-row, #app .v14-kpi, #app .st-modal, #app .lh-home-more')];
          for (const el of els) {
            const r = el.getBoundingClientRect();
            if (r.width < 20 || r.height < 20) continue;
            const bg = getComputedStyle(el).backgroundColor;
            if (bg === 'rgb(255, 255, 255)' || bg === 'rgb(249, 250, 252)') {
              whiteCards.push({ cls: el.className, bg, w: Math.round(r.width), h: Math.round(r.height) });
            }
          }
        }

        return {
          overflow,
          bodyBg: bodyCs.backgroundColor,
          bodyColor: bodyCs.color,
          headerBg: hCs ? hCs.backgroundColor : null,
          headerH: header ? Math.round(header.getBoundingClientRect().height) : null,
          cardBg: cCs ? cCs.backgroundColor : null,
          cardColor: cCs ? cCs.color : null,
          btnBg: bCs ? bCs.backgroundColor : null,
          btnColor: bCs ? bCs.color : null,
          moreInfo,
          whiteCards,
        };
      }, { pg, theme });

      const key = `${theme}:${vp.tag}:${pg}`;
      snapshots[key] = data;
      if (data.overflow > 2) overflows.push(`${key}(+${data.overflow}px)`);
      if (data.whiteCards.length) whiteFlash.push(`${key}(${data.whiteCards.length})`);
      if (theme === 'dark' && data.moreInfo && (data.moreInfo.bg !== 'rgba(0, 0, 0, 0)' || data.moreInfo.borderW > 0)) {
        darkMoreBugs.push(`${key}(bg=${data.moreInfo.bg},border=${data.moreInfo.borderW})`);
      }
    }
    await ctx.close();
  }
}

await br.close();

check('1) ไม่มี horizontal overflow ทั้ง 42 สถานะ (3 ขนาดจอ × 2 ธีม × 7 หน้า)', overflows.length === 0, overflows.join(', '));
check('2) ไม่มี pageerror ในทุกหน้าและทุกธีม', pageErrs.length === 0, pageErrs.join(' ; '));
check('3) Dark Mode ไม่มีการ์ดหลักเป็นพื้นขาวจ้า (#fff/#f9fafc)', whiteFlash.length === 0, whiteFlash.join(', '));
check('4) Dark Mode แถบ .lh-home-more โปร่งใสไร้ขอบทุกขนาดจอ (390/800/1280px)', darkMoreBugs.length === 0, darkMoreBugs.join(', '));

if (SNAP_OUT) {
  fs.mkdirSync(path.dirname(SNAP_OUT), { recursive: true });
  fs.writeFileSync(SNAP_OUT, JSON.stringify({ snapshots }, null, 2));
}

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
if (failed.length) {
  console.log('FAILED:\n' + failed.map(f => ` - ${f.name}${f.detail ? ' — ' + f.detail : ''}`).join('\n'));
  process.exit(1);
}
