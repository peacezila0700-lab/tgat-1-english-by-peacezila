/**
 * 410-data-safety.mjs — a learner's progress survives reloads, the v53 add-ons, and a backup → wipe → restore.
 * 1) make real progress (flashcard grade, plan task, practice answers, Reply Rush best, lesson step)
 * 2) reload twice: every tgat1_* key is still there with the same content
 * 3) export the backup file, wipe storage, import it: the progress keys come back
 * Run: node tests/410-data-safety.mjs
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.TGAT1_BASE || 'http://127.0.0.1:8099';
const results = []; const check = (n, ok, d = '') => { results.push({ ok: !!ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${d ? '  — ' + d : ''}`); };
const VOLATILE = /runtime_errors|health|session|_last|probe|perf|_ts$|boot/i;
const snap = p => p.evaluate(v => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(tgat1_|eng3$|engdaily_vault_v1$)/.test(k) && !new RegExp(v, 'i').test(k)) o[k] = localStorage.getItem(k); } return o; }, VOLATILE.source);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + '/index.html'); await p.waitForTimeout(1500);
// 1) progress
await p.evaluate(async () => {
  studioNavNow('vocab'); V15_startNew(); studioFlashFlip(); V15_grade('good');
  try { const t = (TGAT1Plan.tasks() || [])[0]; if (t) TGAT1Plan.toggle(t.id); } catch (e) {}
  try { localStorage.setItem('tgat1_replyrush_best_v1', JSON.stringify({ best: 1234 })); localStorage.setItem('tgat1_mysentences_v1', JSON.stringify({ resume: ['I updated my resume.'] })); } catch (e) {}
  studioNavNow('hub'); TGAT1Hub.continue(); for (let i = 0; i < 4; i++) { const n = document.getElementById('lhNext'); if (n) n.click(); }
});
await p.waitForTimeout(600);
await p.evaluate(() => { const o = document.querySelector('.lh-opt'); if (o) o.click(); });
await p.waitForTimeout(600);
const s1 = await snap(p);
const keys1 = Object.keys(s1);
check('progress was written to storage', keys1.some(k => /vocab_progress/.test(k)) && keys1.length >= 4, keys1.join(', '));
// 2) reloads
await p.reload(); await p.waitForTimeout(1500); await p.reload(); await p.waitForTimeout(1500);
const s2 = await snap(p);
const lost = keys1.filter(k => !(k in s2));
const changed = keys1.filter(k => k in s2 && s2[k] !== s1[k] && !/hub|plan|stats|coach|prefs|ui_/.test(k));
check('no progress key lost after two reloads', lost.length === 0, lost.join(', '));
check('progress content unchanged after reloads', changed.length === 0, changed.join(', '));
// 3) backup → wipe → restore
const [dl] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => studioExportAll())]);
const file = '/tmp/tgat1-backup-test.json'; await dl.saveAs(file);
const backup = JSON.parse(fs.readFileSync(file, 'utf8'));
const bdata = backup.data || backup.local || {};
check('backup file has the app stamp and the progress keys', backup.app === 'TGAT1 English Studio' && Object.keys(bdata).length >= 4, Object.keys(bdata).length + ' keys');
check('backup includes the learner\'s own sentences and game best (v50+ keys)', 'tgat1_mysentences_v1' in bdata && 'tgat1_replyrush_best_v1' in bdata, Object.keys(bdata).join(', '));
await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(1500);
const wiped = await snap(p);
await p.evaluate(text => { const f = new File([text], 'b.json', { type: 'application/json' }); studioImportAll({ files: [f] }); }, fs.readFileSync(file, 'utf8'));
await p.waitForTimeout(600);
const ok = await p.$('.tg-modal button, #tgConfirmOk, .modal button, [data-confirm="ok"]');
const btns = await p.$$eval('button', bs => bs.filter(b => b.offsetParent && /ยืนยัน|ตกลง|นำเข้า/.test(b.textContent)).map(b => b.textContent.trim()));
await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && /^(ยืนยัน|ตกลง|นำเข้า)/.test(b.textContent.trim())); if (b) b.click(); });
await p.waitForTimeout(1500);
const s3 = await snap(p);
const back = keys1.filter(k => /vocab_progress|replyrush|mysentences|hub|learning/.test(k)).filter(k => !(k in s3));
check('import brings learning progress back after a full wipe', back.length === 0 && Object.keys(s3).length > Object.keys(wiped).length, back.join(', ') || `${Object.keys(s3).length} keys (wiped had ${Object.keys(wiped).length}); confirm buttons: ${btns.join('/')}`);
check('vocabulary progress identical after restore', s3['tgat1_studio_vocab_progress_v1'] === s1['tgat1_studio_vocab_progress_v1'] || JSON.stringify(JSON.parse(s3['tgat1_studio_vocab_progress_v1'] || '{}').items || {}) === JSON.stringify(JSON.parse(s1['tgat1_studio_vocab_progress_v1'] || '{}').items || {}));
check('no page errors', errs.length === 0, errs.slice(0, 2).join(' | '));
await b.close();
const fail = results.filter(r => !r.ok).length; console.log(`\n${results.length - fail}/${results.length} passed`); process.exit(fail ? 1 : 0);
