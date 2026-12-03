// v50: apply reviewed fixes to Learning Hub items in learning-hub-curriculum.js (one item array literal per line).
// Input content/v50_hub_fixes.json [{id, set:{q?,o?,a?,hint?,why?,dw?}, reason, source}]; logs to qa/changes_v50.jsonl.
// Usage: node tools/apply_v50_hub_fixes.js [--check]
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), P = path.join(ROOT, 'learning-hub-curriculum.js');
const CHECK = process.argv.includes('--check');
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'v50_hub_fixes.json'), 'utf8'));
const byid = Object.fromEntries(FIX.map(f => [f.id, f]));
const IDX = { q: 3, o: 5, a: 6, hint: 7, why: 8, dw: 9 };
const now = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
const logs = [], done = new Set();
const lines = fs.readFileSync(P, 'utf8').split('\n');
for (let n = 0; n < lines.length; n++) {
  const m = lines[n].match(/^\[(['"])([a-z]+\d+)\1,/); if (!m || !byid[m[2]]) continue;
  const f = byid[m[2]], src = lines[n].replace(/,\s*$/, '');
  const row = vm.runInNewContext('(' + src + ')');
  for (const [k, v] of Object.entries(f.set)) {
    const i = IDX[k]; if (JSON.stringify(row[i]) === JSON.stringify(v)) continue;
    logs.push({ id: f.id, field: k, old: row[i], new: v, reason: f.reason, source: f.source, time: now }); row[i] = v;
  }
  if (!(row[6] >= 0 && row[6] < row[5].length) || row[9].length !== row[5].length) { console.log('bad item', f.id); process.exit(1); }
  lines[n] = JSON.stringify(row) + (/,\s*$/.test(lines[n]) ? ',' : ''); done.add(f.id);
}
const missing = FIX.map(f => f.id).filter(i => !done.has(i));
if (missing.length) { console.log('missing', missing); process.exit(1); }
if (!CHECK) {
  fs.writeFileSync(P, lines.join('\n'));
  if (logs.length) fs.appendFileSync(path.join(ROOT, 'qa', 'changes_v50.jsonl'), logs.map(l => JSON.stringify(l)).join('\n') + '\n');
}
console.log((CHECK ? 'check: ' : '') + `${FIX.length} hub fixes, ${logs.length} field changes`);
