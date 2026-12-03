/**
 * 000-static-contract.mjs — zero-dependency static contract guard (Node.js only)
 *
 * ตรวจความสมบูรณ์ของบันเดิลก่อนปล่อยเวอร์ชัน โดยไม่ต้องลง Playwright:
 *  1) JavaScript / MJS syntax check ทุกไฟล์ในโปรเจกต์
 *  2) Version parity: sw.js, app.js (TGAT1_VERSION), index.html, manifest.webmanifest
 *  3) Service Worker coverage:
 *     - ทุกไฟล์ CSS/JS/manifest/icon ที่ index.html โหลดต้องอยู่ใน sw.js
 *     - dynamic lazy chunks (data-vault.js, data-vocab.js, data-senses.js) ต้องอยู่ใน sw.js
 *     - ทุก path ใน APP_SHELL / CORE / LAZY_CHUNKS ต้องมีไฟล์อยู่จริงบนดิสก์
 *     - CORE ต้องเป็น subset ของ APP_SHELL
 *  4) HTML integrity: ไม่มี id ซ้ำ, ไม่มีลิงก์ไฟล์หาย, เมนู Learning Hub ไม่ค้างข้อความ "70 หน่วย"
 *  5) Data sanity: คลังข้อสอบ 1,200 ข้อ, คลังคำศัพท์ 4,017 คำ, เส้นทางเรียน 36 บท
 *
 * วิธีรัน: node tests/000-static-contract.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
}

function walkScripts(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === 'shots') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkScripts(full, acc);
    else if (/\.(js|mjs)$/.test(ent.name)) acc.push(full);
  }
  return acc.sort();
}

/* ---------------------------------------------------------------- 1) Syntax check */
{
  const files = walkScripts(ROOT);
  const bad = [];
  for (const f of files) {
    try {
      execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
    } catch (e) {
      bad.push(`${path.relative(ROOT, f)}: ${String(e.stderr || e.message).trim().slice(0, 140)}`);
    }
  }
  check(`1) JS/MJS syntax check (${files.length} files)`, bad.length === 0, bad.join(' | '));
}

/* ---------------------------------------------------------------- 2) Version parity */
const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const htmlSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));

const swVerMatch = swSrc.match(/const\s+APP_VERSION\s*=\s*['"]v?([^'"]+)['"]/);
const swVer = swVerMatch ? swVerMatch[1] : null;

const appVerMatch = appSrc.match(/window\.TGAT1_VERSION\s*=\s*Object\.freeze\(\{([^}]+)\}\)/);
const appObjSrc = appVerMatch ? `{${appVerMatch[1]}}` : null;
const appVerObj = appObjSrc ? vm.runInNewContext(`(${appObjSrc})`) : null;

const htmlMetaVer = (htmlSrc.match(/<meta\s+name=["']tgat1-version["']\s+content=["']([^"']+)["']/i) || [])[1] || null;
const htmlAppNameVer = (htmlSrc.match(/<meta\s+name=["']application-name["']\s+content=["'][^"']*v(\d+\.\d+\.\d+)["']/i) || [])[1] || null;
const manifestVer = typeof manifest.version === 'string' ? manifest.version.replace(/^v/, '') : null;

check('2) sw.js APP_VERSION ระบุเวอร์ชันชัดเจน', !!swVer, `sw.js=${swVer}`);
check(
  '2) app.js TGAT1_VERSION.app / content ตรงกับ sw.js',
  !!appVerObj && appVerObj.app === swVer && appVerObj.content === swVer,
  `app=${appVerObj && appVerObj.app}, content=${appVerObj && appVerObj.content}, sw=${swVer}`
);
check(
  '2) app.js TGAT1_VERSION.cache ตรงกับ sw.js CACHE_NAME',
  !!appVerObj && appVerObj.cache === `tgat1-studio-v${swVer}`,
  `cache=${appVerObj && appVerObj.cache}`
);
check(
  '2) index.html meta[name="tgat1-version"] & application-name ตรงกับ sw.js',
  htmlMetaVer === swVer && htmlAppNameVer === swVer,
  `meta=${htmlMetaVer}, appName=${htmlAppNameVer}, sw=${swVer}`
);
check(
  '2) manifest.webmanifest version ตรงกับ sw.js',
  manifestVer === swVer,
  `manifest=${manifest.version}, sw=v${swVer}`
);

/* ---------------------------------------------------------------- 3) SW asset coverage */
function extractSwArray(src, varName) {
  const re = new RegExp(`const\\s+${varName}\\s*=\\s*(\\[[\\s\\S]*?\\]);`);
  const m = src.match(re);
  if (!m) return null;
  return vm.runInNewContext(m[1]);
}

const appShell = extractSwArray(swSrc, 'APP_SHELL') || [];
const core = extractSwArray(swSrc, 'CORE') || [];
const lazyChunks = extractSwArray(swSrc, 'LAZY_CHUNKS') || [];
const allSwEntries = [...new Set([...appShell, ...core, ...lazyChunks])];
const norm = p => p.replace(/^\.\//, '');

const swSet = new Set(allSwEntries.map(norm));
const shellSet = new Set(appShell.map(norm));

const missingOnDisk = allSwEntries.filter(p => p !== './' && !fs.existsSync(path.join(ROOT, norm(p))));
check('3) ทุกไฟล์ใน sw.js (APP_SHELL/CORE/LAZY_CHUNKS) มีตัวตนจริงบนดิสก์', missingOnDisk.length === 0, missingOnDisk.join(', '));

const coreNotInShell = core.filter(p => !shellSet.has(norm(p)));
check('3) CORE เป็น subset ของ APP_SHELL', coreNotInShell.length === 0, coreNotInShell.join(', '));

const htmlRefs = [];
const refRe = /(?:src|href)\s*=\s*["']([^"']+)["']/g;
let rm;
while ((rm = refRe.exec(htmlSrc))) {
  const raw = rm[1];
  if (/^(#|https?:|mailto:|javascript:|data:)/.test(raw)) continue;
  const clean = raw.split(/[?#]/)[0];
  if (clean) htmlRefs.push(norm(clean));
}
const uniqueHtmlRefs = [...new Set(htmlRefs)];
const htmlMissingInSw = uniqueHtmlRefs.filter(r => !swSet.has(r));
check('3) ทุกไฟล์ที่ index.html อ้างถึงอยู่ใน sw.js แล้ว', htmlMissingInSw.length === 0, htmlMissingInSw.join(', '));

const requiredLazy = ['data-vault.js', 'data-vocab.js', 'data-senses.js'];
const lazyMissingInSw = requiredLazy.filter(r => !swSet.has(r));
check('3) dynamic data chunks (vault/vocab/senses) อยู่ใน sw.js ครบ', lazyMissingInSw.length === 0, lazyMissingInSw.join(', '));

/* ---------------------------------------------------------------- 4) HTML integrity */
{
  const idRe = /\bid\s*=\s*["']([^"']+)["']/g;
  const counts = new Map();
  let im;
  while ((im = idRe.exec(htmlSrc))) counts.set(im[1], (counts.get(im[1]) || 0) + 1);
  const dupIds = [...counts.entries()].filter(([, c]) => c > 1).map(([id, c]) => `${id}(${c})`);
  check('4) index.html ไม่มี id ซ้ำ', dupIds.length === 0, dupIds.join(', '));

  const brokenHtmlRefs = uniqueHtmlRefs.filter(r => !fs.existsSync(path.join(ROOT, r)));
  check('4) index.html ไม่มีลิงก์ไฟล์หาย', brokenHtmlRefs.length === 0, brokenHtmlRefs.join(', '));

  check('4) เมนู Learning Hub ไม่ค้างข้อความเก่า "70 หน่วย"', !/เส้นทางเรียน\s*70\s*หน่วย/.test(htmlSrc));
}

/* ---------------------------------------------------------------- 5) Data sanity */
{
  const ctx = { window: {} };
  ctx.window = ctx;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data-vocab.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data-vault.js'), 'utf8'), ctx);
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'learning-path-data.js'), 'utf8'), ctx);

  const qCount = ctx.__TGAT1_DATA?.vault?.[1]?.length ?? 0;
  const wCount = ctx.__TGAT1_DATA?.studio?.words?.length ?? 0;
  const cCount = ctx.TGAT1_PATH_DATA?.chapters?.length ?? 0;
  const vocabLoaded = ctx.__vocabLoaded === true;

  check('5) data-vault.js มีข้อสอบครบ 1,200 ข้อ', qCount === 1200, `count=${qCount}`);
  check('5) data-vocab.js โหลดครบ 4,017 คำ พร้อม flag __vocabLoaded', vocabLoaded && wCount === 4017, `loaded=${vocabLoaded}, words=${wCount}`);
  check('5) learning-path-data.js มีเส้นทางเรียน 36 บท', cCount === 36, `chapters=${cCount}`);
}

/* ---------------------------------------------------------------- 6) CSS hygiene */
{
  const cssFiles = ['tokens.css', 'app.css', 'learning-hub.css', 'premium.css', 'ui-refresh.css', 'themes.css', 'fonts/fonts.css'];
  const brokenRoot = [];
  const emptyRules = [];
  const dupFonts = [];
  const unbalanced = [];
  for (const rel of cssFiles) {
    const s = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const opens = (s.match(/\{/g) || []).length;
    const closes = (s.match(/\}/g) || []).length;
    if (opens !== closes) unbalanced.push(`${rel}(${opens}/${closes})`);
    const lines = s.split('\n');
    lines.forEach((l, idx) => {
      if (/(?:html|body)\s+[^,{]*:root\b/.test(l)) brokenRoot.push(`${rel}:${idx + 1}`);
      const fm = l.match(/font-family\s*:([^;{}]+)/i);
      if (fm) {
        const parts = fm[1].split(',').map(p => p.trim().replace(/^["']|["']$/g, '').toLowerCase());
        const dups = parts.filter((p, i) => parts.indexOf(p) !== i);
        if (dups.length) dupFonts.push(`${rel}:${idx + 1}(${dups.join(',')})`);
      }
    });
    const empties = s.match(/[^{};]*\{\s*\}/g) || [];
    if (empties.length) emptyRules.push(`${rel}(${empties.length})`);
  }
  check('6) CSS ทุกไฟล์มีวงเล็บปีกกาสมดุล', unbalanced.length === 0, unbalanced.join(', '));
  check('6) ไม่มี selector :root ที่เป็นไปไม่ได้ (html/body ... :root)', brokenRoot.length === 0, brokenRoot.join(', '));
  check('6) ไม่มี empty ruleset ({}) ค้างใน CSS', emptyRules.length === 0, emptyRules.join(', '));
  check('6) ไม่มีชื่อฟอนต์ซ้ำในประกาศ font-family เดียวกัน', dupFonts.length === 0, dupFonts.join(', '));

  const tokensSrc = fs.readFileSync(path.join(ROOT, 'tokens.css'), 'utf8');
  check('6) tokens.css ประกาศลำดับชั้น @layer base, priority;', /@layer\s+base\s*,\s*priority\s*;/.test(tokensSrc));

  let importantCount = 0;
  const perFileImp = [];
  for (const rel of cssFiles) {
    const raw = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const noComments = raw.replace(/\/\*[\s\S]*?\*\//g, '');
    const hits = (noComments.match(/!\s*important\b/gi) || []).length;
    importantCount += hits;
    if (hits > 0) perFileImp.push(`${rel}:${hits}`);
  }
  check('6) เพดาน !important จริงทั้งโปรเจกต์ไม่เกิน 12 จุด (เฉพาะ a11y/utility)', importantCount <= 12, `total=${importantCount} (${perFileImp.join(', ')})`);
}


/* ---------------------------------------------------------------- 7) Anti-regression guards (CSS @media, SW CORE, AI security/prompt, Mistake Box, README) */
{
  // 7a) No broken @media queries missing space after and/or/not across ALL CSS files
  const walkCss = (dir, acc = []) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === 'node_modules' || ent.name === '.git') continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walkCss(full, acc);
      else if (ent.name.endsWith('.css')) acc.push(full);
    }
    return acc;
  };
  const brokenMedia = [];
  for (const f of walkCss(ROOT)) {
    const raw = fs.readFileSync(f, 'utf8');
    const re = /@media[^{]+/g;
    let m;
    while ((m = re.exec(raw))) {
      if (/\b(and|or|not)\(/.test(m[0])) {
        const line = raw.slice(0, m.index).split('\n').length;
        brokenMedia.push(`${path.relative(ROOT, f)}:${line}`);
      }
    }
  }
  check('7) ไม่มี @media ที่ขาดช่องว่างหลัง and/or/not ในทุกไฟล์ CSS', brokenMedia.length === 0, brokenMedia.join(', '));

  // 7b) SW CORE must not include decorative ./pics/*.webp (keep them optional in APP_SHELL)
  const picsInCore = core.filter(x => /^\.\/pics\//.test(x));
  check('7) sw.js CORE ไม่มีไฟล์รูปเสริม ./pics/*.webp ที่ทำให้ install ล่มง่าย', picsInCore.length === 0, `picsInCore=${picsInCore.length}`);

  // 7c) AI Tutor security & prompt hygiene in learning-hub.js
  const hubSrc = fs.readFileSync(path.join(ROOT, 'learning-hub.js'), 'utf8');
  const hasSystemPrompt = /const\s+AI_SYSTEM_PROMPT\s*=/.test(hubSrc);
  const noRetiredClaude = !/claude-3-5-haiku-latest/.test(hubSrc);
  const noTypoPrompt = !/ที่ถูกถูก/.test(hubSrc);
  const noPlainKeyInDom = !/id="aiKey"[^>]*value="\$\{esc\(c\.key/.test(hubSrc);
  check(
    '7) learning-hub.js แยก AI_SYSTEM_PROMPT, ไม่มีโมเดลที่ปลดระวาง, ไม่ echo API key ลง DOM',
    hasSystemPrompt && noRetiredClaude && noTypoPrompt && noPlainKeyInDom,
    `sys=${hasSystemPrompt}, noRetired=${noRetiredClaude}, noTypo=${noTypoPrompt}, noPlainKey=${noPlainKeyInDom}`
  );

  // 7d) Mistake Box preserves icon (.mb-ic) on in-place update
  const mbSrc = fs.readFileSync(path.join(ROOT, 'learn/mistake-box.js'), 'utf8');
  const mbKeepsIcon = /var\s+html\s*=\s*'<span class="mb-ic"/.test(mbSrc);
  check('7) learn/mistake-box.js คงไอคอน .mb-ic ไว้เมื่ออัปเดตตัวเลขหน้าแรก', mbKeepsIcon);

  // 7e) README.md version parity with sw.js
  const readmeSrc = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  const readmeVer = (readmeSrc.match(/เวอร์ชันปัจจุบัน:\s*v?(\d+\.\d+\.\d+)/) || [])[1] || null;
  check('7) README.md ระบุเวอร์ชันตรงกับ sw.js', readmeVer === swVer, `readme=${readmeVer}, sw=${swVer}`);
}


/* ---------------------------------------------------------------- 8) Phase 2 guards (CSS bundle sync + CSP inline-handler lock) */
{
  // 8a) bundle.css matches the 17 source CSS files
  let bundleOk = false, bundleDetail = '';
  try {
    bundleDetail = execFileSync(process.execPath, [path.join(ROOT, 'tools/build_bundle_css.mjs'), '--check'], { encoding: 'utf8' }).trim();
    bundleOk = true;
  } catch (e) {
    bundleDetail = String(e.stderr || e.message).trim().slice(0, 140);
  }
  check('8) bundle.css ซิงก์ตรงกับไฟล์ CSS ต้นฉบับครบ 17 ไฟล์', bundleOk, bundleDetail);

  // 8b) index.html has 0 inline <script> and 0 inline on*= handlers
  const inlineScriptsHtml = (htmlSrc.match(/<script(?![^>]*\bsrc=)[^>]*>/gi) || []).length;
  const inlineEventsHtml = (htmlSrc.match(/\bon(click|change|input|keydown|keyup|submit)\s*=\s*["\']/gi) || []).length;
  check('8) index.html ไม่มี inline <script> และไม่มี inline on*= เหลืออยู่', inlineScriptsHtml === 0 && inlineEventsHtml === 0, `scripts=${inlineScriptsHtml}, events=${inlineEventsHtml}`);

  // 8c) premium.js has 0 inline on*= handlers
  const premSrc = fs.readFileSync(path.join(ROOT, 'premium.js'), 'utf8');
  const inlineEventsPrem = (premSrc.match(/\bon(click|change|input|keydown|keyup|submit)\s*=\s*["\']/gi) || []).length;
  check('8) premium.js ไม่มี inline on*= เหลืออยู่', inlineEventsPrem === 0, `events=${inlineEventsPrem}`);

  // 8d) Inline handler ceiling on legacy app.js (<=276) & learning-hub.js (<=79) so new code must use TGAT1Delegate
  const hubSrc2 = fs.readFileSync(path.join(ROOT, 'learning-hub.js'), 'utf8');
  const appEv = (appSrc.match(/\bon(click|change|input|keydown|keyup|submit)\s*=\s*["\']/gi) || []).length;
  const hubEv = (hubSrc2.match(/\bon(click|change|input|keydown|keyup|submit)\s*=\s*["\']/gi) || []).length;
  check('8) app.js และ learning-hub.js ไม่มี inline on*= เหลืออยู่ (0/0)', appEv === 0 && hubEv === 0, `app.js=${appEv}, learning-hub.js=${hubEv}`);
  const strictCsp = /script-src\s+'self'\s*;/.test(htmlSrc) && !/script-src[^;]*'unsafe-inline'/.test(htmlSrc);
  check("8) CSP ใน index.html ใช้ script-src 'self' โดยไม่มี 'unsafe-inline'", strictCsp);
}


/* ---------------------------------------------------------------- 9) v53.5 hardening guards (SW media Cache-First, no dup CSS, word-photos URL guard, generate rAF, manifest wide check) */
{
  const hasMediaCacheFirst = /\(\?:woff2\|webp\|png\|wav\)/.test(swSrc) && /if\s*\(cached\)\s*return\s+cached/.test(swSrc);
  const dupCssInSw = allSwEntries.filter(x => /^\.\/(tokens|app|learning-hub|premium|ui-refresh|themes)\.css$/.test(x));
  check('9) sw.js ใช้ Cache-First กับสื่อคงที่ (.woff2/.webp/.png/.wav) และไม่แคช CSS แยกซ้ำกับ bundle.css',
    hasMediaCacheFirst && dupCssInSw.length === 0,
    `cacheFirst=${hasMediaCacheFirst}, dupCss=${dupCssInSw.length}`);

  const wpSrc = fs.readFileSync(path.join(ROOT, 'learn/word-photos.js'), 'utf8');
  const hasWpGuard = /function\s+safeImgUrl/.test(wpSrc) && /upload\.wikimedia\.org/.test(wpSrc) && /function\s+safePageUrl/.test(wpSrc);
  check('9) learn/word-photos.js ตรวจ HTTPS + โดเมน Wikipedia/Wikimedia ก่อนใส่ DOM', hasWpGuard);

  const genSrc = fs.readFileSync(path.join(ROOT, 'learn/generate.js'), 'utf8');
  const hasGenRaf = /requestAnimationFrame/.test(genSrc);
  check('9) learn/generate.js ครอบ MutationObserver ด้วย requestAnimationFrame debounce', hasGenRaf);

  const badWideShots = (manifest.screenshots || []).filter(sc => {
    if (sc.form_factor !== 'wide') return false;
    const [w, h] = String(sc.sizes || '0x0').split('x').map(Number);
    return !(w > h);
  });
  check('9) manifest.webmanifest ไม่มี screenshot form_factor="wide" ที่เป็นแนวตั้ง', badWideShots.length === 0, `bad=${badWideShots.length}`);

  const coldSrc = fs.readFileSync(path.join(ROOT, 'tests/350-offline-coldboot.mjs'), 'utf8');
  check('9) tests/350-offline-coldboot.mjs ตรวจ /bundle.css แทนไฟล์ CSS แยกเดิม', /'\/bundle\.css'/.test(coldSrc) && !/'\/tokens\.css'/.test(coldSrc));
}

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} PASS`);
if (failed.length) {
  console.log('FAILED:\n' + failed.map(f => ` - ${f.name}${f.detail ? ' — ' + f.detail : ''}`).join('\n'));
  process.exit(1);
}
