/**
 * build_bundle_css.mjs — bundles the 17 app stylesheets into ./bundle.css
 * in exact cascade order (keeping ./fonts/fonts.css separate so font URLs stay crisp).
 *
 * Usage:
 *   node tools/build_bundle_css.mjs          # builds ./bundle.css
 *   node tools/build_bundle_css.mjs --check  # exits 1 if ./bundle.css is out of sync
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

export const CSS_SOURCES = [
  'tokens.css',
  'app.css',
  'learning-hub.css',
  'premium.css',
  'ui-refresh.css',
  'themes.css',
  'layout/layout.css',
  'custom/custom.css',
  'a11y-fixes.css',
  'skins/skin.css',
  'skins/skin-101.dark.css',
  'skins/skin-101.css',
  'home/home.css',
  'polish/polish.css',
  'games/games.css',
  'learn/learn.css',
  'shell/shell.css',
];

export function minifyCss(css) {
  // Preserve strings and url(...) verbatim while stripping comments and redundant whitespace
  const tokens = [];
  const re = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^)]*\)|\/\*[\s\S]*?\*\/)/g;
  let last = 0;
  let m;
  while ((m = re.exec(css))) {
    if (m.index > last) tokens.push({ raw: false, text: css.slice(last, m.index) });
    const tok = m[0];
    if (!tok.startsWith('/*')) tokens.push({ raw: true, text: tok });
    last = re.lastIndex;
  }
  if (last < css.length) tokens.push({ raw: false, text: css.slice(last) });

  const out = tokens.map(t => {
    if (t.raw) return t.text;
    return t.text
      .replace(/\s+/g, ' ')
      .replace(/\s*\{\s*/g, '{')
      .replace(/\s*\}\s*/g, '}')
      .replace(/\s*;\s*/g, ';')
      .replace(/:\s+(?=[^;}])/g, ':')
      .replace(/,\s+/g, ',')
      .replace(/\s*>\s*/g, '>')
      .replace(/\s+!important/gi, '!important')
      .replace(/([:,\s(])0(\.\d+)/g, '$1$2')
      .replace(/:0(?:px|em|rem)([;}])/g, ':0$1')
      .replace(/(\s)0(?:px|em|rem)(?=\s|;|})/g, '$10')
      .replace(/\(\s+/g, '(')
      .replace(/\s+\)/g, ')')
      .replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3\b/gi, '#$1$2$3')
      .replace(/(^|[;{])(border|outline):none([;}])/g, '$1$2:0$3')
      .replace(/\bfont-weight:bold([;}])/g, 'font-weight:700$1')
      .replace(/\bfont-weight:normal([;}])/g, 'font-weight:400$1')
      .replace(/rgba\(0,0,0,0\)/g, 'transparent')
      .replace(/\b(margin|padding|border-radius):([0-9a-z.%-]+) \2 \2 \2([;}])/gi, '$1:$2$3')
      .replace(/\b(margin|padding|border-radius):([0-9a-z.%-]+) ([0-9a-z.%-]+) \2 \3([;}])/gi, '$1:$2 $3$4')
      .replace(/\b(margin|padding):([0-9a-z.%-]+) \2([;}])/gi, '$1:$2$3')
      .replace(/@media\s+\(/g, '@media(')
      .replace(/@supports\s+\(/g, '@supports(')
      .replace(/\s*~\s*/g, '~')
      .replace(/:white([;}])/g, ':#fff$1')
      .replace(/:black([;}])/g, ':#000$1')
      .replace(/([:, ])(\d)00ms\b/g, '$1.$2s')
      .replace(/\brgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)/g, (_m, r, g, b) => {
        const ri = +r, gi = +g, bi = +b;
        if (ri > 255 || gi > 255 || bi > 255) return _m;
        const hx = n => n.toString(16).padStart(2, '0');
        const h = hx(ri) + hx(gi) + hx(bi);
        return (h[0] === h[1] && h[2] === h[3] && h[4] === h[5]) ? ('#' + h[0] + h[2] + h[4]) : ('#' + h);
      })
      .replace(/\brgba\(\s*(\d+%?)\s*,\s*(\d+%?)\s*,\s*(\d+%?)\s*,\s*([^)]+)\)/g, 'rgb($1 $2 $3/$4)')
      .replace(/\b(rgb|hsl|oklch|oklab|lab|lch)\(([^()]+?)\s*\/\s*([^()]+)\)/g, '$1($2/$3)')
      .replace(/\brgb\((\d{1,3}) (\d{1,3}) (\d{1,3})\/(0|1|0?\.\d+)\)/g, (_m, r, g, b, a) => {
        const ri = +r, gi = +g, bi = +b, af = parseFloat(a);
        if (ri > 255 || gi > 255 || bi > 255 || isNaN(af) || af < 0 || af > 1) return _m;
        const ai = Math.round(af * 255);
        if (ai === 0 && ri === 0 && gi === 0 && bi === 0) return 'transparent';
        const hx = n => n.toString(16).padStart(2, '0');
        const h = hx(ri) + hx(gi) + hx(bi) + (ai === 255 ? '' : hx(ai));
        if (h.length === 6 && h[0] === h[1] && h[2] === h[3] && h[4] === h[5]) return '#' + h[0] + h[2] + h[4];
        if (h.length === 8 && h[0] === h[1] && h[2] === h[3] && h[4] === h[5] && h[6] === h[7]) return '#' + h[0] + h[2] + h[4] + h[6];
        return '#' + h;
      })
      .replace(/;}/g, '}');
  }).join('');

  // Losslessly merge consecutive identical flat rulesets and adjacent identical @media blocks
  let merged = out;
  for (let pass = 0; pass < 4; pass++) {
    const next = merged
      .replace(/(^|[{}])([^{}@;]+)\{([^{}]+)\}\2\{([^{}]+)\}/g, '$1$2{$3;$4}')
      .replace(/(@media[^{]+)\{((?:[^{}]|\{[^{}]*\})*)\}\1\{((?:[^{}]|\{[^{}]*\})*)\}/g, '$1{$2$3}');
    if (next === merged) break;
    merged = next;
  }

  // Lossless intra-block dedupe
  const dedupedBlocks = merged
    .replace(/\{([^{}]+)\}/g, (_m, body) => {
      const decls = body.split(';').filter(Boolean);
      const seen = new Set();
      const kept = [];
      for (let i = decls.length - 1; i >= 0; i--) {
        const d = decls[i];
        if (!seen.has(d)) {
          seen.add(d);
          kept.push(d);
        }
      }
      kept.reverse();
      return '{' + kept.join(';') + '}';
    })
    .replace(/;}/g, '}')
    .trim();

  // Lossless same-selector dead-override dedupe inside a block list (top-level or @layer)
  function dedupeScope(scopeCss) {
    const items = [];
    let i = 0, n = scopeCss.length;
    while (i < n) {
      let start = i;
      let depth = 0;
      let inStr = null;
      while (i < n) {
        const ch = scopeCss[i];
        if (inStr) {
          if (ch === '\\') { i += 2; continue; }
          if (ch === inStr) inStr = null;
        } else if (ch === '"' || ch === "'") {
          inStr = ch;
        } else if (ch === '{') {
          depth++;
        } else if (ch === '}') {
          depth--;
          if (depth === 0) { i++; break; }
        } else if (ch === ';' && depth === 0) {
          i++; break;
        }
        i++;
      }
      const chunk = scopeCss.slice(start, i).trim();
      if (!chunk) continue;
      if ((chunk.startsWith('@layer ') || chunk.startsWith('@media')) && chunk.includes('{') && chunk.endsWith('}')) {
        const b = chunk.indexOf('{');
        const head = chunk.slice(0, b + 1);
        const inner = chunk.slice(b + 1, -1);
        items.push({ raw: head + dedupeScope(inner) + '}', flat: false });
      } else if (!chunk.startsWith('@') && chunk.includes('{') && chunk.endsWith('}') && chunk.indexOf('{') === chunk.lastIndexOf('{')) {
        const b = chunk.indexOf('{');
        const sel = chunk.slice(0, b).trim();
        const body = chunk.slice(b + 1, -1);
        items.push({ flat: true, sel, body, raw: chunk });
      } else {
        items.push({ raw: chunk, flat: false });
      }
    }
    const covered = new Map();
    const outItems = new Array(items.length);
    for (let k = items.length - 1; k >= 0; k--) {
      const it = items[k];
      if (!it.flat) { outItems[k] = it.raw; continue; }
      let map = covered.get(it.sel);
      if (!map) { map = new Map(); covered.set(it.sel, map); }
      const decls = it.body.split(';').filter(Boolean);
      const kept = [];
      for (let d = decls.length - 1; d >= 0; d--) {
        const rawDecl = decls[d];
        const ci = rawDecl.indexOf(':');
        if (ci <= 0) { kept.push(rawDecl); continue; }
        const prop = rawDecl.slice(0, ci);
        const val = rawDecl.slice(ci + 1);
        const isImp = val.endsWith('!important');
        const later = map.get(prop);
        // Only drop if unconditionally overridden later by a safe standard value with >= priority
        if (later && (!isImp || later.isImp) && !later.maybeFallback) continue;
        kept.push(rawDecl);
        const maybeFallback = /color-mix\(|dvh|svh|lvh|-webkit-|env\(/i.test(val);
        if (!later || (isImp && !later.isImp)) {
          map.set(prop, { isImp, maybeFallback });
        }
      }
      if (!kept.length) { outItems[k] = ''; continue; }
      kept.reverse();
      outItems[k] = { flat: true, sel: it.sel, body: kept.join(';') };
    }
    // Cascade-safe merge of duplicate selectors when no intervening rule touches the same property family
    const propFamily = (decl) => {
      const ci = decl.indexOf(':');
      const p = (ci > 0 ? decl.slice(0, ci) : decl).trim().toLowerCase();
      if (p.startsWith('--')) return p;
      if (p === 'top' || p === 'right' || p === 'bottom' || p === 'left' || p === 'inset') return 'inset';
      if (p === 'all') return '*';
      const dash = p.indexOf('-');
      return dash > 0 ? p.slice(0, dash) : p;
    };
    const famsOf = (body) => {
      const s = new Set();
      for (const d of body.split(';')) if (d) s.add(propFamily(d));
      return s;
    };
    const isNoCascadeAt = (s) => /^@(?:keyframes|-webkit-keyframes|font-face|property)\b/.test(s);
    for (let k = 0; k < outItems.length; k++) {
      const a = outItems[k];
      if (!a || typeof a !== 'object') continue;
      const aFams = famsOf(a.body);
      let fwdBlocked = aFams.has('*');
      let targetIdx = -1;
      for (let m = k + 1; m < outItems.length; m++) {
        const b = outItems[m];
        if (!b) continue;
        if (typeof b === 'string') {
          if (isNoCascadeAt(b)) continue;
          break;
        }
        if (b.sel === a.sel) {
          if (!fwdBlocked) { targetIdx = m; break; }
          // Check backward merge: can b move into a if none of b's families appear between k and m?
          const bFams = famsOf(b.body);
          let backOk = !bFams.has('*');
          for (let x = k + 1; x < m && backOk; x++) {
            const mid = outItems[x];
            if (!mid || typeof mid === 'string') continue;
            for (const f of famsOf(mid.body)) { if (f === '*' || bFams.has(f)) { backOk = false; break; } }
          }
          if (backOk) {
            a.body = a.body + ';' + b.body;
            outItems[m] = '';
          }
          break;
        }
        if (!fwdBlocked) {
          for (const f of famsOf(b.body)) {
            if (f === '*' || aFams.has(f)) { fwdBlocked = true; break; }
          }
        }
      }
      if (targetIdx > k) {
        outItems[targetIdx].body = a.body + ';' + outItems[targetIdx].body;
        outItems[k] = '';
      }
    }
    // Consolidate repeated @media(prefers-reduced-motion:reduce) blocks within the same scope
    const PRM = '@media(prefers-reduced-motion:reduce){';
    const prmIndices = [];
    for (let k = 0; k < outItems.length; k++) {
      if (typeof outItems[k] === 'string' && outItems[k].startsWith(PRM) && outItems[k].endsWith('}')) {
        prmIndices.push(k);
      }
    }
    if (prmIndices.length > 1) {
      const mergedInner = prmIndices.map(i => outItems[i].slice(PRM.length, -1)).join('');
      const lastIdx = prmIndices[prmIndices.length - 1];
      for (let p = 0; p < prmIndices.length - 1; p++) outItems[prmIndices[p]] = '';
      outItems[lastIdx] = PRM + dedupeScope(mergedInner) + '}';
    }
    // Losslessly merge adjacent flat rules with identical declaration body (safe when neither uses vendor/pseudo-element fallbacks)
    const VENDOR_PSEUDO = /::?-(?:webkit|moz|ms)-|::backdrop|::placeholder|::part\(/i;
    const finalParts = [];
    for (let k = 0; k < outItems.length; k++) {
      const cur = outItems[k];
      if (!cur) continue;
      if (typeof cur === 'string') { finalParts.push(cur); continue; }
      const prev = finalParts.length ? finalParts[finalParts.length - 1] : null;
      if (prev && typeof prev === 'object' && prev.body === cur.body && !VENDOR_PSEUDO.test(prev.sel) && !VENDOR_PSEUDO.test(cur.sel)) {
        prev.sel = prev.sel + ',' + cur.sel;
      } else {
        finalParts.push(cur);
      }
    }
    return finalParts.map(x => typeof x === 'string' ? x : (x.sel + '{' + x.body + '}')).join('');
  }

  let finalCss = dedupeScope(dedupedBlocks);
  for (let pass = 0; pass < 3; pass++) {
    const next = finalCss
      .replace(/(^|[{}])([^{}@;]+)\{([^{}]+)\}\2\{([^{}]+)\}/g, '$1$2{$3;$4}')
      .replace(/(@media[^{]+)\{((?:[^{}]|\{[^{}]*\})*)\}\1\{((?:[^{}]|\{[^{}]*\})*)\}/g, '$1{$2$3}');
    if (next === finalCss) break;
    finalCss = next;
  }
  return finalCss;
}

export function buildBundleCss() {
  const parts = [];
  for (const rel of CSS_SOURCES) {
    let css = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    // Normalize relative ../fonts/ paths (e.g. custom/custom.css) for root-level bundle.css
    if (rel.includes('/')) {
      css = css.replace(/url\((['"]?)\.\.\/fonts\//g, 'url($1./fonts/');
    }
    const min = minifyCss(css);
    if (min) parts.push(min);
  }
  const combined = minifyCss(parts.join(''));
  return '/* bundle.css */\n' + combined + '\n';
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const outPath = path.join(ROOT, 'bundle.css');
  const next = buildBundleCss();
  if (process.argv.includes('--check')) {
    const cur = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : '';
    if (cur !== next) {
      console.error('FAIL: bundle.css is out of sync with source CSS files. Run: node tools/build_bundle_css.mjs');
      process.exit(1);
    }
    console.log(`PASS: bundle.css matches ${CSS_SOURCES.length} source files (${next.length.toLocaleString()} bytes)`);
  } else {
    fs.writeFileSync(outPath, next, 'utf8');
    console.log(`Built bundle.css from ${CSS_SOURCES.length} files (${next.length.toLocaleString()} bytes)`);
  }
}
