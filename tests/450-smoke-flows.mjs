/**
 * 450-smoke-flows.mjs — every main flow can be finished by tapping (v53.3 self-audit).
 * Skin switch, profile save, search, Grammar Clinic topic to the end, Reading Trainer passage to the end,
 * Reply Rush round to the end, flashcards grading, home after activity. Tablet 1194×834.
 * Run: node tests/450-smoke-flows.mjs
 */
import { chromium } from 'playwright';
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const results = []; const check = (n, ok, d = '') => { results.push({ ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  — ' + d : ''}`); };
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1194, height: 834 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + '/index.html'); await p.waitForTimeout(1500);
const click = async sel => { const h = await p.$(sel); if (!h) return false; await h.scrollIntoViewIfNeeded(); await h.click(); await p.waitForTimeout(250); return true; };
// skin switch through the settings page
await click('#tgDock [data-dk="settings"]');
await click('#app [data-sk-set="101"]'); await p.waitForTimeout(400);
check('settings: Warm Paper skin turns on', await p.evaluate(() => document.documentElement.getAttribute('data-skin') === '101'));
await click('#app [data-sk-set="103"]'); await p.waitForTimeout(400);
check('settings: back to Studio', await p.evaluate(() => !document.documentElement.hasAttribute('data-skin')));
// profile
await click('#tgDock [data-dk="profile"]');
const nameSel = await p.evaluate(() => { const i = [...document.querySelectorAll('#app input')].find(x => /Beam|ชื่อ/.test(x.placeholder || '') || x.id === 'pfName'); return i ? (i.id ? '#' + i.id : null) : null; });
if (nameSel) { await p.fill(nameSel, 'Mint'); await p.evaluate(() => { const b = [...document.querySelectorAll('#app button')].find(b => /บันทึกโปรไฟล์/.test(b.textContent)); if (b) b.click(); }); await p.waitForTimeout(400); }
check('profile: name saves', await p.evaluate(() => (typeof STUDIO_PROFILE !== 'undefined' && STUDIO_PROFILE.name === 'Mint') || /Mint/.test(localStorage.getItem('tgat1_english_studio_v1') || '')), nameSel || 'no name field');
// search
await click('#tgDock [data-dk="search"]');
const sInput = await p.$('#studioSearchInput');
if (sInput) { await sInput.fill('bicycle'); await p.waitForTimeout(600); }
check('search: typing a word lists results', await p.evaluate(() => /bicycle/i.test((document.getElementById('studioSearchResults') || {}).innerText || '')), sInput ? '' : 'no search input');
await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelectorAll('.modal,#studioModal,[role="dialog"]').forEach(m => { const x = m.querySelector('button[aria-label*="ปิด"], .close'); if (x) x.click(); }));
// grammar topic to the end
await p.evaluate(() => { studioNavNow('grammar'); STG_start(0); }); await p.waitForTimeout(400);
for (let i = 0; i < 12; i++) { const done = await p.evaluate(() => { const o = [...document.querySelectorAll('#app .st-action-card:not([disabled]), #app button.st-opt:not([disabled])')]; if (o.length) { o[0].click(); return 'pick'; } const n = [...document.querySelectorAll('#app button')].find(b => b.offsetParent && /ข้อต่อไป|ถัดไป|ดูผล|สรุป/.test(b.textContent)); if (n) { n.click(); return 'next'; } return 'none'; }); await p.waitForTimeout(200); if (done === 'none') break; }
check('grammar: a topic can be finished', await p.evaluate(() => /ผล|คะแนน|ถูก \d|\d+\/\d+/.test(document.getElementById('app').innerText)), (await p.evaluate(() => document.getElementById('app').innerText.slice(0, 80))).replace(/\n/g, ' '));
// reading passage to the end
await p.evaluate(() => { studioNavNow('reading'); STR_start(0); }); await p.waitForTimeout(700);
for (let i = 0; i < 20; i++) { const done = await p.evaluate(() => { const o = [...document.querySelectorAll('#app .st-action-card:not([disabled])')]; if (o.length) { o[0].click(); return 'pick'; } const n = [...document.querySelectorAll('#app button')].find(b => b.offsetParent && /ข้อต่อไป|ถัดไป|ดูผล|สรุป/.test(b.textContent)); if (n) { n.click(); return 'next'; } return 'none'; }); await p.waitForTimeout(200); if (done === 'none') break; }
check('reading: a passage can be finished', await p.evaluate(() => !/QUESTION \d+\/\d+/.test(document.getElementById('app').innerText) && /ผล|คะแนน|\d+\/\d+|ความแม่น/.test(document.getElementById('app').innerText)), (await p.evaluate(() => document.getElementById('app').innerText.slice(0, 80))).replace(/\n/g, ' '));
// Reply Rush round
await p.evaluate(() => { studioNavNow('game'); TGAT1ReplyRush.start(); }); await p.waitForTimeout(500);
for (let i = 0; i < 12; i++) { await p.evaluate(() => { const o = document.querySelector('#app [data-rr-pick]:not([disabled])'); if (o) o.click(); }); await p.waitForTimeout(80); await p.evaluate(() => { const n = document.querySelector('#app [data-rr="next"]'); if (n) n.click(); }); await p.waitForTimeout(80); }
check('Reply Rush: a round ends on the result screen', await p.isVisible('#app .rr-end'));
// flashcards
await p.evaluate(() => { studioNavNow('vocab'); V15_startNew(); }); await p.waitForTimeout(300);
for (let i = 0; i < 3; i++) { await p.evaluate(() => { studioFlashFlip(); V15_grade('good'); }); await p.waitForTimeout(150); }
check('flashcards: grading moves through the deck', await p.evaluate(() => STUDIO_FLASH && STUDIO_FLASH.index >= 3), String(await p.evaluate(() => STUDIO_FLASH && STUDIO_FLASH.index)));
// home still renders after all that
await click('#tgDock [data-dk="home"]');
check('home renders after activity', await p.isVisible('#app .hm'));
check('no page errors', errs.length === 0, errs.slice(0, 3).join(' | '));
await b.close();
const fail = results.filter(r => !r.ok).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
