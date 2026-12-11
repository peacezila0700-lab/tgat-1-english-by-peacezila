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
      .replace(/(^|[;{])background:(?:transparent|none)([;}])/g, '$1background:0 0$2')
      .replace(/(^|[;{])flex:0 0 auto([;}])/g, '$1flex:none$2')
      .replace(/(^|[;{])flex:1 1 auto([;}])/g, '$1flex:auto$2')
      .replace(/([{,])from\{/g, '$10%{')
      .replace(/([},])100%\{/g, '$1to{')
      .replace(/\bfont-weight:bold([;}])/g, 'font-weight:700$1')
      .replace(/\bfont-weight:normal([;}])/g, 'font-weight:400$1')
      .replace(/rgba\(0,0,0,0\)/g, 'transparent')
      .replace(/\b(margin|padding|border-radius):([0-9a-z.%-]+) \2 \2 \2([;}])/gi, '$1:$2$3')
      .replace(/\b(margin|padding|border-radius):([0-9a-z.%-]+) ([0-9a-z.%-]+) \2 \3([;}])/gi, '$1:$2 $3$4')
      .replace(/\b(margin|padding):([0-9a-z.%-]+) ([0-9a-z.%-]+) ([0-9a-z.%-]+) \3([;}])/gi, '$1:$2 $3 $4$5')
      .replace(/\b(margin|padding):([0-9a-z.%-]+) \2([;}])/gi, '$1:$2$3')
      .replace(/@media\s+\(/g, '@media(')
      .replace(/@supports\s+\(/g, '@supports(')
      .replace(/\s*~\s*/g, '~')
      .replace(/:white([;}])/g, ':#fff$1')
      .replace(/:black([;}])/g, ':#000$1')
      .replace(/([:, ])(\d)00ms\b/g, '$1.$2s')
      .replace(/([:, ])([1-9])([1-9])0ms\b/g, '$1.$2$3s')
      .replace(/([:, ])([1-9])000ms\b/g, '$1$2s')
      .replace(/([:, ])(\d+)\.0+(px|rem|em|%|s|deg)\b/g, '$1$2$3')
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
        let sel = chunk.slice(0, b).trim()
          .replace(/\s*\+\s*/g, '+')
          .replace(/\[((?!data-ui-theme\b)[a-zA-Z0-9_-]+)="([a-zA-Z_][a-zA-Z0-9_-]*)"\]/g, '[$1=$2]');
        const compactSel = (s) => {
          if (!s.includes(',') || s.includes('(') || s.includes('::') || s.includes('data-ui-theme')) return s;
          const parts = s.split(',');
          const groups = new Map();
          const rest = [];
          const PFX = /^((?::root|html)\[data-theme=dark\](?:\[data-oled="1"\])?(?: #app)? |html\[data-skin="101"\](?:\[data-theme=dark\])?(?: #app)? |html\[data-dock(?:-hide)?\](?: #app)? |html\[data-cz-fx=off\] |#app |\.studio-mobile-nav |\.studio-topbar |\.st-modal )/;
          for (const p of parts) {
            const pm = p.match(PFX);
            if (pm) {
              const tail = p.slice(pm[1].length);
              if (tail && !/[()#]/.test(tail)) {
                const clsCount = (tail.match(/\./g) || []).length + (tail.match(/:/g) || []).length + (tail.match(/\[/g) || []).length;
                const tagCount = (tail.match(/(?:^|[ >+~])[a-zA-Z]/g) || []).length;
                const key = pm[1] + '|' + clsCount + ':' + tagCount;
                let arr = groups.get(key);
                if (!arr) { arr = { pfx: pm[1], tails: [] }; groups.set(key, arr); }
                arr.tails.push(tail);
                continue;
              }
            }
            rest.push(p);
          }
          const rebuilt = [...rest];
          for (const g of groups.values()) {
            if (g.tails.length >= 2) rebuilt.push(g.pfx + ':is(' + g.tails.join(',') + ')');
            else rebuilt.push(g.pfx + g.tails[0]);
          }
          const cand = rebuilt.join(',');
          return cand.length < s.length ? cand : s;
        };
        const DEAD_LEGACY = /^(?:(?::root|html)\[data-theme=dark\](?:\[data-oled="1"\])?(?: #app)? |html\[data-skin="101"\](?:\[data-theme=dark\])?(?: #app)? |html\[data-cz-fx=off\] |body |#app )?(?:\.studio-mobile-nav|\.mobile-more-menu|\.studio-topbar|\.studio-header)(?:[\s.:>+~]|$)/;
        if (!sel.includes('(') && !sel.includes('data-ui-theme') && !sel.includes('data-dock')) {
          const keptParts = sel.split(',').filter(p => !DEAD_LEGACY.test(p.trim()));
          if (!keptParts.length) continue;
          sel = keptParts.join(',');
        }
        sel = compactSel(sel);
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
        const SHORTHAND_LONG = {
          padding: ['padding-top', 'padding-right', 'padding-bottom', 'padding-left'],
          margin: ['margin-top', 'margin-right', 'margin-bottom', 'margin-left'],
          border: ['border-width', 'border-style', 'border-color', 'border-top', 'border-right', 'border-bottom', 'border-left'],
          background: ['background-color', 'background-image', 'background-position', 'background-size', 'background-repeat'],
          inset: ['top', 'right', 'bottom', 'left']
        };
        if (!later || (isImp && !later.isImp)) {
          map.set(prop, { isImp, maybeFallback });
        }
        if (SHORTHAND_LONG[prop]) {
          for (const lh of SHORTHAND_LONG[prop]) {
            const lhLater = map.get(lh);
            if (!lhLater || (isImp && !lhLater.isImp)) map.set(lh, { isImp, maybeFallback });
          }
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
    const atFamsCache = new Map();
    const atFams = (s) => {
      if (isNoCascadeAt(s)) return new Set();
      let c = atFamsCache.get(s);
      if (c) return c;
      c = new Set();
      if (/^@(?:media|supports)\b/.test(s)) {
        const re = /\{([^{}]+)\}/g;
        let m;
        while ((m = re.exec(s))) {
          for (const d of m[1].split(';')) if (d) c.add(propFamily(d));
        }
      } else {
        c.add('*');
      }
      atFamsCache.set(s, c);
      return c;
    };
    const intersects = (aSet, bSet) => {
      if (aSet.has('*') || bSet.has('*')) return true;
      for (const f of bSet) if (aSet.has(f)) return true;
      return false;
    };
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
          if (!fwdBlocked && intersects(aFams, atFams(b))) fwdBlocked = true;
          continue;
        }
        if (b.sel === a.sel) {
          if (!fwdBlocked) { targetIdx = m; break; }
          // Check backward merge: can b move into a if none of b's families appear between k and m?
          const bFams = famsOf(b.body);
          let backOk = !bFams.has('*');
          for (let x = k + 1; x < m && backOk; x++) {
            const mid = outItems[x];
            if (!mid) continue;
            const midFams = typeof mid === 'string' ? atFams(mid) : famsOf(mid.body);
            if (intersects(bFams, midFams)) { backOk = false; break; }
          }
          if (backOk) {
            a.body = a.body + ';' + b.body;
            outItems[m] = '';
          }
          break;
        }
        if (!fwdBlocked && intersects(aFams, famsOf(b.body))) fwdBlocked = true;
      }
      if (targetIdx > k) {
        outItems[targetIdx].body = a.body + ';' + outItems[targetIdx].body;
        outItems[k] = '';
      }
    }
    // Consolidate repeated @media(prefers-reduced-motion:reduce) and @media print blocks within the same scope
    for (const PREF of ['@media(prefers-reduced-motion:reduce){', '@media print{']) {
      const idxs = [];
      for (let k = 0; k < outItems.length; k++) {
        if (typeof outItems[k] === 'string' && outItems[k].startsWith(PREF) && outItems[k].endsWith('}')) {
          idxs.push(k);
        }
      }
      if (idxs.length > 1) {
        const mergedInner = idxs.map(i => outItems[i].slice(PREF.length, -1)).join('');
        const lastIdx = idxs[idxs.length - 1];
        for (let p = 0; p < idxs.length - 1; p++) outItems[idxs[p]] = '';
        outItems[lastIdx] = PREF + dedupeScope(mergedInner) + '}';
      }
    }
    // Cascade-safe merge of identical @media(...) blocks when no intervening rule touches the earlier block's property families
    for (let k = 0; k < outItems.length; k++) {
      const a = outItems[k];
      if (typeof a !== 'string' || !a.startsWith('@media') || !a.endsWith('}')) continue;
      const ab = a.indexOf('{');
      if (ab < 0) continue;
      const head = a.slice(0, ab + 1);
      const aFams = atFams(a);
      if (aFams.has('*')) continue;
      let targetIdx = -1;
      for (let m = k + 1; m < outItems.length; m++) {
        const b = outItems[m];
        if (!b) continue;
        if (typeof b === 'string' && b.startsWith(head) && b.endsWith('}')) {
          targetIdx = m;
          break;
        }
        const mFams = typeof b === 'string' ? atFams(b) : famsOf(b.body);
        if (intersects(aFams, mFams)) break;
      }
      if (targetIdx > k) {
        const b = outItems[targetIdx];
        const mergedInner = a.slice(ab + 1, -1) + b.slice(head.length, -1);
        outItems[targetIdx] = head + dedupeScope(mergedInner) + '}';
        outItems[k] = '';
      }
    }
    // Losslessly merge flat rules with identical declaration body when cascade-safe (no intervening rule touches the same property family)
    const VENDOR_PSEUDO = /::?-(?:webkit|moz|ms)-|::backdrop|::placeholder|::part\(/i;
    const finalParts = [];
    for (let k = 0; k < outItems.length; k++) {
      const cur = outItems[k];
      if (!cur) continue;
      if (typeof cur === 'string') { finalParts.push(cur); continue; }
      const curSafe = !VENDOR_PSEUDO.test(cur.sel);
      const curFams = curSafe ? famsOf(cur.body) : null;
      let mergedInto = null;
      if (curSafe && !curFams.has('*')) {
        for (let p = finalParts.length - 1; p >= 0; p--) {
          const prev = finalParts[p];
          if (typeof prev === 'string') {
            if (intersects(curFams, atFams(prev))) break;
            continue;
          }
          if (prev.body === cur.body && !VENDOR_PSEUDO.test(prev.sel)) {
            mergedInto = prev;
            break;
          }
          if (intersects(curFams, famsOf(prev.body))) break;
        }
      }
      if (mergedInto) {
        mergedInto.sel = mergedInto.sel + ',' + cur.sel;
      } else {
        finalParts.push(cur);
      }
    }
    return finalParts.map(x => {
      if (typeof x === 'string') return x;
      let s = x.sel;
      if (s.includes(',') && !s.includes('(') && !s.includes('::') && !s.includes('data-ui-theme')) {
        const parts = s.split(',');
        const groups = new Map();
        const rest = [];
        const PFX = /^((?::root|html)\[data-theme=dark\](?:\[data-oled="1"\])?(?: #app)? |html\[data-skin="101"\](?:\[data-theme=dark\])?(?: #app)? |html\[data-dock(?:-hide)?\](?: #app)? |html\[data-cz-fx=off\] |#app |\.studio-mobile-nav |\.studio-topbar |\.st-modal )/;
        for (const p of parts) {
          const pm = p.match(PFX);
          if (pm) {
            const tail = p.slice(pm[1].length);
            if (tail && !/[()#]/.test(tail)) {
              const clsCount = (tail.match(/\./g) || []).length + (tail.match(/:/g) || []).length + (tail.match(/\[/g) || []).length;
              const key = pm[1] + '|' + clsCount + ':' + (tail.match(/(?:^|[ >+~])[a-zA-Z]/g) || []).length;
              let arr = groups.get(key);
              if (!arr) { arr = { pfx: pm[1], tails: [] }; groups.set(key, arr); }
              arr.tails.push(tail);
              continue;
            }
          }
          rest.push(p);
        }
        const rebuilt = [...rest];
        for (const g of groups.values()) {
          if (g.tails.length >= 2) rebuilt.push(g.pfx + ':is(' + g.tails.join(',') + ')');
          else rebuilt.push(g.pfx + g.tails[0]);
        }
        const cand = rebuilt.join(',');
        if (cand.length < s.length) s = cand;
      }
      return s + '{' + x.body + '}';
    }).join('');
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
