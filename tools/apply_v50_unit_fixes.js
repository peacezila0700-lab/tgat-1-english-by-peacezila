// v51: apply reviewed fixes to Learning Hub lesson units (learning-hub-curriculum.js, hand-authored JS literals).
// Input content/v51_unit_fixes.json [{unit, path, old, new, reason, source}] — "old"/"new" are decoded strings.
// Each "old" must appear exactly once in the file as a quoted JS string literal; it is replaced in the same quote style,
// then the whole curriculum is re-evaluated and the value at units[unit-1].<path> must equal "new".
// Logs to qa/changes_v50.jsonl. Usage: node tools/apply_v50_unit_fixes.js [--check]
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), P = path.join(ROOT, 'learning-hub-curriculum.js');
const CHECK = process.argv.includes('--check');
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'v51_unit_fixes.json'), 'utf8'));
const now = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
function enc(s, q) { return q + s.replace(/\\/g, '\\\\').replace(new RegExp(q, 'g'), '\\' + q).replace(/\n/g, '\\n') + q; }
function load(src) { const c = {}; c.window = c; vm.createContext(c); vm.runInContext(src, c); return c.TGAT1_HUB_CURRICULUM; }
function at(obj, p) { return p.split(/\.|\[|\]/).filter(Boolean).reduce((o, k) => o == null ? o : o[/^\d+$/.test(k) ? +k : k], obj); }
let src = fs.readFileSync(P, 'utf8'); const logs = [], skipped = [];
for (const f of FIX) {
  const cands = ["'", '"', '`'].map(q => enc(f.old, q)).filter(c => src.split(c).length === 2);
  if (cands.length !== 1) { skipped.push(`${f.unit} ${f.path}: old found ${cands.length ? 'in several quote styles' : 'nowhere (or more than once)'}`); continue; }
  const q = cands[0][0], before = src;
  src = src.replace(cands[0], () => enc(f.new, q));
  const cur = at(load(src).units[f.unit - 1], f.path);
  if (cur !== f.new) { src = before; skipped.push(`${f.unit} ${f.path}: replaced text is not at that path (got ${JSON.stringify(cur).slice(0, 60)})`); continue; }
  logs.push({ id: 'unit' + f.unit + ':' + f.path, field: f.path, old: f.old, new: f.new, reason: f.reason, source: f.source, time: now });
}
if (!CHECK) {
  fs.writeFileSync(P, src);
  if (logs.length) fs.appendFileSync(path.join(ROOT, 'qa', 'changes_v50.jsonl'), logs.map(l => JSON.stringify(l)).join('\n') + '\n');
}
console.log(`${CHECK ? 'check: ' : ''}${logs.length} unit fixes applied, ${skipped.length} skipped`);
skipped.forEach(s => console.log('  skip', s));
