/**
 * 370-audit-regression.mjs — Permanent regression guard for the v48.40.5 8-Axis Audit fixes:
 *   C1: engdaily_vault_v1 preserves missedMeta, xpDay.ids, completedSets.rawCorrect/rawTotal,
 *       and history metadata across Reload AND v3 Backup/Restore
 *   C2: Sentence Builder "ตรวจคำตอบ" button is visible (contrast >= 4.5:1) across all 4 themes
 *   C3: Vocab Game explanation (.xm, .xe) is crisp & readable (>= 4.5:1) in Midnight Navy Dark Mode
 *   H1: Reading (.v382-answer) & Exam (.vault-option) answered choices stay opacity:1 & >= 4.5:1 in all 4 themes
 *   H2: data-motion="off" eliminates animation-delay immediately (0ms opacity:1, filter:none)
 *   H3: Zero 0px-padding bordered wrapper boxes in Reading & Games
 *   H4: Mobile Home (390x844) WORD POWER gauge number (.dash-gauge-inner > strong) >= 24px in all 4 themes
 *   H5: VLT_finish() on 60-question Mock Exam writes to localStorage <= 3 times (not 61 times)
 *   M1-M4, L1: Word modal .st-poly-index, Midnight primary .st-btn, Spell button gap, desktop text >= 11px
 *
 * Run: node tests/370-audit-regression.mjs [baseUrl]
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://127.0.0.1:8099';
const THEMES = ['daylight', 'midnight', 'noir', 'matcha'];

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}

const contrastHelperSrc = `
function parseRGBA(str){
  const m=(str||'').match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([0-9.]+))?\\)/);
  if(!m)return{r:0,g:0,b:0,a:0};
  return{r:+m[1],g:+m[2],b:+m[3],a:m[4]===undefined?1:+m[4]};
}
function blend(fg,bg){
  const a=fg.a+bg.a*(1-fg.a);
  if(a===0)return{r:255,g:255,b:255,a:1};
  return{r:Math.round((fg.r*fg.a+bg.r*bg.a*(1-fg.a))/a),g:Math.round((fg.g*fg.a+bg.g*bg.a*(1-fg.a))/a),b:Math.round((fg.b*fg.a+bg.b*bg.a*(1-fg.a))/a),a};
}
function relLum({r,g,b}){
  const f=c=>{c/=255;return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4)};
  return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b);
}
function contrast(c1,c2){const l1=relLum(c1),l2=relLum(c2);return Number(((Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05)).toFixed(2))}
function effectiveBg(el){
  const layers=[];let cur=el;
  while(cur&&cur.nodeType===1){
    const cs=getComputedStyle(cur);const bgCol=parseRGBA(cs.backgroundColor);const bgImg=cs.backgroundImage||'';
    if(bgCol.a>0){layers.push(bgCol);if(bgCol.a>=0.99)break;}
    else if(/gradient/.test(bgImg)){
      const stops=[...bgImg.matchAll(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([0-9.]+))?\\)/g)].map(m=>({r:+m[1],g:+m[2],b:+m[3],a:m[4]===undefined?1:+m[4]})).filter(c=>c.a>0.2);
      if(stops.length){
        const avg={r:Math.round(stops.reduce((s,c)=>s+c.r,0)/stops.length),g:Math.round(stops.reduce((s,c)=>s+c.g,0)/stops.length),b:Math.round(stops.reduce((s,c)=>s+c.b,0)/stops.length),a:Math.min(1,stops.reduce((s,c)=>s+c.a,0)/stops.length)};
        layers.push(avg);if(avg.a>=0.95)break;
      }
    }
    cur=cur.parentElement;
  }
  layers.reverse();let acc={r:255,g:255,b:255,a:1};
  for(const l of layers)acc=blend(l,acc);
  return acc;
}
function elContrast(el){
  if(!el)return 0;
  const cs=getComputedStyle(el);const fgRaw=parseRGBA(cs.color);
  let op=1,cur=el;while(cur&&cur.nodeType===1){op*=parseFloat(getComputedStyle(cur).opacity||'1');cur=cur.parentElement;}
  const bg=effectiveBg(el);const fgEff=blend({r:fgRaw.r,g:fgRaw.g,b:fgRaw.b,a:fgRaw.a*op},bg);
  return contrast(fgEff,bg);
}
`;

const browser = await chromium.launch({ headless: true });
const pageErrors = [];

try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  page.on('pageerror', e => pageErrors.push(e.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });

  // --- C1 & H5: Mock Set 1 finish writes <= 3 times, and reload + v3 backup restore preserves missedMeta/xpDay.ids/rawCorrect/history ---
  const mockRes = await page.evaluate(async () => {
    localStorage.clear();
    await VLT_ensureBank();
    VLT_startMock(1);
    const qs = window.VLT_RUN.qs;
    for (let i = 0; i < qs.length; i++) {
      const q = qs[i];
      if (i < 58) window.VLT_RUN.answers[q.id] = i < 42 ? q.answer : (q.answer + 1) % 4;
      // Leave last 2 unanswered to test unanswered snapshot too!
    }
    let saveWrites = 0;
    const origSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, v) {
      if (k === 'engdaily_vault_v1') saveWrites++;
      return origSetItem.apply(this, arguments);
    };
    VLT_finish(false);
    Storage.prototype.setItem = origSetItem;

    const before = JSON.parse(localStorage.getItem('engdaily_vault_v1') || '{}');
    const env = await window.TGAT1Safety.buildEnvelope();
    return {
      saveWrites,
      beforeMissedCount: Object.keys(before.missed || {}).length,
      beforeMetaCount: Object.keys(before.missedMeta || {}).length,
      beforeXpDayCount: Object.keys(before.xpDay?.ids || {}).length,
      beforeRawCorrect: before.completedSets?.[1]?.rawCorrect,
      beforeRawTotal: before.completedSets?.[1]?.rawTotal,
      beforeHistRaw: before.history?.[before.history.length - 1]?.rawScore,
      env
    };
  });
  check('H5: Mock 60Q finish writes engdaily_vault_v1 <= 3 times (not 61)', mockRes.saveWrites <= 3, `writes=${mockRes.saveWrites}`);
  check('C1 (pre-reload): missed=18, missedMeta=18 (incl. unanswered), xpDay.ids=58',
    mockRes.beforeMissedCount === 18 && mockRes.beforeMetaCount === 18 && mockRes.beforeXpDayCount === 58,
    `missed=${mockRes.beforeMissedCount}, meta=${mockRes.beforeMetaCount}, xpDay=${mockRes.beforeXpDayCount}`);

  await page.reload({ waitUntil: 'networkidle' });
  const afterReload = await page.evaluate(async () => {
    const boot = JSON.parse(localStorage.getItem('engdaily_vault_v1') || '{}');
    await VLT_ensureBank();
    const postLazy = JSON.parse(localStorage.getItem('engdaily_vault_v1') || '{}');
    return {
      bootMeta: Object.keys(boot.missedMeta || {}).length,
      bootXpDay: Object.keys(boot.xpDay?.ids || {}).length,
      postMeta: Object.keys(postLazy.missedMeta || {}).length,
      postXpDay: Object.keys(postLazy.xpDay?.ids || {}).length,
      rawCorrect: postLazy.completedSets?.[1]?.rawCorrect,
      rawTotal: postLazy.completedSets?.[1]?.rawTotal,
      histRaw: postLazy.history?.[postLazy.history.length - 1]?.rawScore
    };
  });
  check('C1 (after reload + lazy bank): missedMeta, xpDay.ids, rawCorrect/rawTotal & history.rawScore preserved 100%',
    afterReload.postMeta === 18 && afterReload.postXpDay === 58 && afterReload.rawCorrect === 42 && afterReload.rawTotal === 60 && afterReload.histRaw === 42,
    JSON.stringify(afterReload));

  // Restore from v3 backup envelope after wiping storage
  await page.evaluate(async (env) => {
    localStorage.clear();
    await window.TGAT1Safety.applyPayload(env);
  }, mockRes.env);
  await page.reload({ waitUntil: 'networkidle' });
  const afterRestore = await page.evaluate(async () => {
    await VLT_ensureBank();
    const v = JSON.parse(localStorage.getItem('engdaily_vault_v1') || '{}');
    return {
      meta: Object.keys(v.missedMeta || {}).length,
      xpDay: Object.keys(v.xpDay?.ids || {}).length,
      rawCorrect: v.completedSets?.[1]?.rawCorrect
    };
  });
  check('C1 (after v3 backup restore + reload): missedMeta=18, xpDay=58, rawCorrect=42',
    afterRestore.meta === 18 && afterRestore.xpDay === 58 && afterRestore.rawCorrect === 42,
    JSON.stringify(afterRestore));

  // --- H2: data-motion="off" renders Analytics & Profile cards at opacity=1 & filter=none IMMEDIATELY ---
  await page.evaluate(() => { TGAT1Prefs.setAnimSpeed('0s'); });
  const motionInstant = await page.evaluate(() => {
    studioNav('analytics');
    const cards = [...document.querySelectorAll('#app .st-card, #app .st-kpi')];
    const minOpacity = cards.length ? Math.min(...cards.map(c => parseFloat(getComputedStyle(c).opacity))) : 0;
    const anyBlur = cards.some(c => /blur\(/.test(getComputedStyle(c).filter || ''));
    return { count: cards.length, minOpacity, anyBlur };
  });
  check('H2: data-motion="off" shows all cards immediately (opacity=1, no blur)',
    motionInstant.count >= 4 && motionInstant.minOpacity >= 0.99 && !motionInstant.anyBlur,
    JSON.stringify(motionInstant));

  // --- C2, H1, H3 across ALL 4 themes ---
  let c2Min = 99, h1Min = 99, zeroPads = [];
  for (const t of THEMES) {
    await page.evaluate((theme) => TGAT1Prefs.setTheme(theme), t);

    // C2 + H3: Sentence Builder
    const sb = await page.evaluate(async (src) => {
      eval(src);
      window.Q = null; window.VLT_RUN = null;
      studioStartSentenceGame('build');
      await new Promise(r => setTimeout(r, 80));
      const btn = [...document.querySelectorAll('#app button.btn')].find(b => /ตรวจคำตอบ/.test(b.textContent));
      const zp = [...document.querySelectorAll('.studio-content > *')].filter(el => {
        const cs = getComputedStyle(el);
        return (parseFloat(cs.borderTopWidth) || 0) >= 1 && (parseFloat(cs.paddingTop) || 0) === 0 && (parseFloat(cs.paddingLeft) || 0) === 0;
      }).map(el => el.className);
      return { ratio: elContrast(btn), zp };
    }, contrastHelperSrc);
    c2Min = Math.min(c2Min, sb.ratio);
    if (sb.zp.length) zeroPads.push(`${t}/build:${sb.zp.join(',')}`);

    // H1 + H3: Reading answered
    const rd = await page.evaluate(async (src) => {
      eval(src);
      window.Q = null; window.VLT_RUN = null;
      studioNav('reading');
      await new Promise(r => setTimeout(r, 80));
      document.querySelector('.v382-reading-grid button')?.click();
      await new Promise(r => setTimeout(r, 120));
      document.querySelector('.v382-answer')?.click();
      await new Promise(r => setTimeout(r, 80));
      const okEl = document.querySelector('.v382-answer.is-correct b');
      const badEl = document.querySelector('.v382-answer.is-wrong b');
      const okOp = parseFloat(getComputedStyle(document.querySelector('.v382-answer.is-correct')).opacity);
      const zp = [...document.querySelectorAll('.studio-content > *')].filter(el => {
        const cs = getComputedStyle(el);
        return (parseFloat(cs.borderTopWidth) || 0) >= 1 && (parseFloat(cs.paddingTop) || 0) === 0 && (parseFloat(cs.paddingLeft) || 0) === 0;
      }).map(el => el.className);
      return { okRatio: elContrast(okEl), badRatio: badEl ? elContrast(badEl) : 99, okOp, zp };
    }, contrastHelperSrc);
    h1Min = Math.min(h1Min, rd.okRatio, rd.badRatio);
    if (rd.zp.length) zeroPads.push(`${t}/reading:${rd.zp.join(',')}`);

    // H1: Exam answered
    const ex = await page.evaluate(async (src) => {
      eval(src);
      window.Q = null; window.VLT_RUN = null;
      await VLT_ensureBank();
      VLT_startCategory('qr');
      await new Promise(r => setTimeout(r, 100));
      const q = window.VLT_RUN.qs[0];
      VLT_answer((q.answer + 1) % 4);
      await new Promise(r => setTimeout(r, 80));
      const okSpan = document.querySelector('.vault-option.correct span:not(.letter)');
      const badSpan = document.querySelector('.vault-option.wrong span:not(.letter)');
      const okLet = document.querySelector('.vault-option.correct .letter');
      return { okRatio: elContrast(okSpan), badRatio: elContrast(badSpan), letRatio: elContrast(okLet) };
    }, contrastHelperSrc);
    h1Min = Math.min(h1Min, ex.okRatio, ex.badRatio, ex.letRatio);
  }
  check('C2: Sentence Builder "ตรวจคำตอบ" contrast >= 4.5:1 across all 4 themes', c2Min >= 4.5, `minRatio=${c2Min}`);
  check('H1: Reading & Exam answered options contrast >= 4.5:1 across all 4 themes', h1Min >= 4.5, `minRatio=${h1Min}`);
  check('H3: Zero 0px-padding bordered boxes in Reading & Sentence Builder', zeroPads.length === 0, zeroPads.join('; '));

  // --- C3, M1, M2, M4, L1 in Midnight Navy Dark Mode ---
  await page.evaluate(() => TGAT1Prefs.setTheme('midnight'));
  const darkChecks = await page.evaluate(async (src) => {
    eval(src);
    window.Q = null; window.VLT_RUN = null;
    await studioEnsureVocab();
    studioRunVocabGame('translate');
    await new Promise(r => setTimeout(r, 100));
    document.querySelector('#app .opt')?.click();
    await new Promise(r => setTimeout(r, 100));
    const xmRatio = elContrast(document.querySelector('#app .xm p'));
    const xeEl = document.querySelector('#app .xe > div') || document.querySelector('#app .xe');
    const xeRatio = xeEl ? elContrast(xeEl) : 99;

    // Spell game gap (M4)
    window.Q = null;
    studioRunVocabGame('spell');
    await new Promise(r => setTimeout(r, 100));
    const spellBtns = [...document.querySelectorAll('#app button.btn')];
    const spellGap = spellBtns.length >= 2 ? Math.round(spellBtns[1].getBoundingClientRect().top - spellBtns[0].getBoundingClientRect().bottom) : 0;

    // Word detail modal .st-poly-index (M1)
    window.Q = null;
    studioNav('vocab');
    await new Promise(r => setTimeout(r, 100));
    const idx = STUDIO_DATA.words.findIndex(w => Array.isArray(w.senses) && w.senses.length > 0);
    studioWordDetail(idx);
    await new Promise(r => setTimeout(r, 100));
    const polyRatio = elContrast(document.querySelector('.st-poly-index'));
    studioCloseModal();

    // Midnight primary .st-btn (M2) + XP font size (L1)
    studioNav('hub');
    await new Promise(r => setTimeout(r, 100));
    const ctaSmall = document.querySelector('#app .st-btn.lh-cta small');
    const ctaSmallRatio = ctaSmall ? elContrast(ctaSmall) : 99;
    const xpFs = parseFloat(getComputedStyle(document.querySelector('#studioXP')).fontSize);
    return { xmRatio, xeRatio, spellGap, polyRatio, ctaSmallRatio, xpFs };
  }, contrastHelperSrc);

  check('C3: Midnight Vocab Game .xm & .xe explanation contrast >= 4.5:1', darkChecks.xmRatio >= 4.5 && darkChecks.xeRatio >= 4.5, `xm=${darkChecks.xmRatio}, xe=${darkChecks.xeRatio}`);
  check('M1: Midnight Word Modal .st-poly-index contrast >= 4.5:1', darkChecks.polyRatio >= 4.5, `poly=${darkChecks.polyRatio}`);
  check('M2: Midnight Hub .st-btn.lh-cta small contrast >= 4.5:1', darkChecks.ctaSmallRatio >= 4.5, `ctaSmall=${darkChecks.ctaSmallRatio}`);
  check('M4: Spell game stacked buttons have vertical gap >= 8px', darkChecks.spellGap >= 8, `gap=${darkChecks.spellGap}px`);
  check('L1: Topbar #studioXP font-size >= 11px', darkChecks.xpFs >= 11, `fs=${darkChecks.xpFs}px`);
  await ctx.close();

  // --- H4: Mobile Home (390x844) WORD POWER gauge number >= 24px across all 4 themes ---
  const ctxM = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pageM = await ctxM.newPage();
  pageM.on('pageerror', e => pageErrors.push(e.message));
  await pageM.goto(BASE, { waitUntil: 'networkidle' });
  let minGaugeFs = 999;
  for (const t of THEMES) {
    await pageM.evaluate((theme) => { TGAT1Prefs.setTheme(theme); TGAT1Prefs.setAnimSpeed('0s'); studioNav('home'); }, t);
    await pageM.waitForTimeout(80);
    const fs = await pageM.evaluate(() => {
      const el = document.querySelector('.dash-gauge-inner > strong');
      return el ? parseFloat(getComputedStyle(el).fontSize) : 0;
    });
    minGaugeFs = Math.min(minGaugeFs, fs);
  }
  check('H4: Mobile Home WORD POWER gauge strong >= 24px across all 4 themes', minGaugeFs >= 24, `minFs=${minGaugeFs}px`);
  await ctxM.close();

  check('Zero pageerrors throughout 370-audit-regression', pageErrors.length === 0, pageErrors.join(' | '));
} finally {
  await browser.close();
}

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
if (failed.length) process.exit(1);
