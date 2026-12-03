"""v50: apply reviewed item fixes to the question data that ships with 103.
Input:  content/v50_item_fixes.json — list of {"id", "set": {q?, ctx?, o?, a?, why?}, "reason", "source"}
        (curated from the independent audit in qa/audit/findings_*.json; only verified fixes go here)
Targets (patched in place, deterministic, idempotent):
  data-vault.js        1,200 mock-bank items (string-table format: [strings, rows]; new strings are appended)
  structure-extra.js   460 structure items   (window.TGAT1_STRUCTURE_EXTRA={...};  fields i/s/o/a/w)
  reading-extended.js  60 reading items      (window.TGAT1_READING={...};  fields id/prompt/options/answer/why)
Every change is logged to qa/changes_v50.jsonl (id, field, old, new, reason, source, time).
Usage: python3 tools/apply_v50_item_fixes.py [--check]"""
import json, os, re, sys, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHECK = '--check' in sys.argv
FIX = json.load(open(os.path.join(ROOT, 'content', 'v50_item_fixes.json'), encoding='utf-8'))
LOG = os.path.join(ROOT, 'qa', 'changes_v50.jsonl')
now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).strftime('%Y-%m-%d %H:%M')
logs = []
def log(i, f, old, new, r, s): logs.append({'id': i, 'field': f, 'old': old, 'new': new, 'reason': r, 'source': s, 'time': now})
def split_assign(path, var):
    s = open(path, encoding='utf-8').read(); k = s.index(var + '='); j = s.rindex(';')
    return s[:k + len(var) + 1], json.loads(s[k + len(var) + 1:j]), s[j:]
byid = {f['id']: f for f in FIX}
done = set()
# ---- bank
P = os.path.join(ROOT, 'data-vault.js'); pre, V, post = split_assign(P, 'window.__TGAT1_DATA.vault')
S, rows = V[0], V[1]
sidx = {}
for k, t in enumerate(S): sidx.setdefault(t, k) if isinstance(t, str) else None
def enc(t):
    if t in sidx: return sidx[t]
    S.append(t); sidx[t] = len(S) - 1; return sidx[t]
dec = lambda x: S[x] if isinstance(x, int) else x
FIELD = {'q': 5, 'ctx': 6, 'o': 7, 'a': 8, 'why': 9}
for r in rows:
    iid = dec(r[0]); f = byid.get(iid)
    if not f: continue
    for k, v in f['set'].items():
        if k == 'ctx_replace':
            old = dec(r[6]); new = old.replace(v[0], v[1])
            if new != old: log(iid, 'ctx', v[0], v[1], f['reason'], f.get('source', '')); r[6] = enc(new)
            continue
        n = FIELD[k]
        old = r[n] if k == 'a' else ([dec(x) for x in r[n]] if k == 'o' else dec(r[n]))
        if old == v: continue
        log(iid, k, old, v, f['reason'], f.get('source', ''))
        r[n] = v if k == 'a' else ([enc(x) for x in v] if k == 'o' else enc(v))
    done.add(iid)
if not CHECK: open(P, 'w', encoding='utf-8').write(pre + json.dumps([S, rows], ensure_ascii=False, separators=(',', ':')) + post)
# ---- structure extra (object literals, one per line → patched by tools/patch_structure.js)
import subprocess
res = json.loads(subprocess.check_output(['node', os.path.join(ROOT, 'tools', 'patch_structure.js'), os.path.join(ROOT, 'content', 'v50_item_fixes.json'), 'check' if CHECK else 'write']).decode('utf-8'))
for r in res:
    if r.get('seen'): done.add(r['id']); continue
    f = byid[r['id']]; log(r['id'], r['field'], r['old'], r['new'], f['reason'], f.get('source', ''))
# ---- reading extended
P3 = os.path.join(ROOT, 'reading-extended.js'); pre3, RX, post3 = split_assign(P3, 'window.TGAT1_READING')
M3 = {'q': 'prompt', 'o': 'options', 'a': 'answer', 'why': 'why'}
for p in RX['passages']:
    for it in p['items']:
        f = byid.get(it['id'])
        if not f: continue
        for k, v in f['set'].items():
            kk = M3[k]
            if it.get(kk) == v: continue
            log(it['id'], k, it.get(kk), v, f['reason'], f.get('source', '')); it[kk] = v
        done.add(it['id'])
if not CHECK: open(P3, 'w', encoding='utf-8').write(pre3 + json.dumps(RX, ensure_ascii=False, separators=(',', ':')) + post3)
missing = [i for i in byid if i not in done]
bad = [f['id'] for f in FIX if 'a' in f['set'] and 'o' in f['set'] and not 0 <= f['set']['a'] < len(f['set']['o'])]
if missing or bad: print('missing ids', missing, 'bad keys', bad); sys.exit(1)
if not CHECK and logs:
    with open(LOG, 'a', encoding='utf-8') as fh:
        for l in logs: fh.write(json.dumps(l, ensure_ascii=False) + '\n')
print(('check: ' if CHECK else '') + f'{len(byid)} fixes, {len(logs)} field changes')
