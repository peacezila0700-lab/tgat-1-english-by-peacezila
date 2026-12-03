"""Collect verified fixes from qa/audit/findings_*.json (+ review_v103_edits.json regressions) into content/v50_item_fixes.json.
Every finding was re-read by the maintainer before inclusion; EXCLUDE lists findings that were rejected after review."""
import json, os, glob
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXCLUDE = set()
PREFER_REVIEW = {'S03-Q010'}   # revert to the earlier key: the later edit added a length cue and left the explanation quoting the old key
merged, order = {}, []
for f in sorted(glob.glob(os.path.join(ROOT, 'qa', 'audit', 'findings_*.json'))) + glob.glob(os.path.join(ROOT, 'qa', 'audit', 'review_v103_edits.json')):
    tag = os.path.basename(f)[:-5]
    for x in json.load(open(f, encoding='utf-8')):
        if x.get('verdict') and x['verdict'] != 'regression': continue
        fx = {k: v for k, v in (x.get('fix') or {}).items() if k in ('q', 'o', 'a', 'why')}
        if not fx or x['id'] in EXCLUDE: continue
        rec = {'id': x['id'], 'set': fx, 'reason': (x.get('problem') or x.get('verdict')) + ': ' + x.get('detail', ''), 'source': f'independent audit 2 Dec 2026 ({tag})'}
        if x['id'] not in merged: merged[x['id']] = rec; order.append(x['id']); continue
        old = merged[x['id']]; is_review = tag.startswith('review')
        if is_review and x['id'] in PREFER_REVIEW: merged[x['id']] = rec; continue
        if is_review:   # findings win field by field; review only fills fields the findings did not touch
            for k, v in fx.items(): old['set'].setdefault(k, v)
            old['reason'] += ' | ' + rec['reason']; old['source'] += ' + ' + tag
        else:
            old['set'].update(fx); old['reason'] += ' | ' + rec['reason']
# maintainer fix: S07-Q044's passage gave a false science claim (trees cool streets because they absorb CO2)
V44 = 'Trees reduce street temperatures (7) ____ they absorb carbon dioxide, the report notes.'
N44 = 'Trees reduce street temperatures (7) ____ they shade roads and pavements, the report notes.'
manual = [{'id': i, 'set': {'ctx_replace': [V44, N44]}, 'reason': 'other: passage stated a false cause (CO2 uptake) for cooler streets; changed to shade', 'source': 'maintainer review 2 Dec 2026'} for i in ['S07-Q038', 'S07-Q039', 'S07-Q040', 'S07-Q041', 'S07-Q042', 'S07-Q043', 'S07-Q044', 'S07-Q045']]
manual[6]['set']['why'] = 'ช่อง (7) ต้องการคำเชื่อมบอกเหตุตามด้วยประโยคสมบูรณ์ (because they shade roads and pavements = เพราะต้นไม้ให้ร่มเงาถนนและทางเท้า) ส่วน despite เป็นบุพบทที่ต้องตามด้วยคำนาม regardless ต้องใช้คู่กับ of และบอกว่าไม่สนใจเงื่อนไข และ whereas บอกความขัดแย้งซึ่งไม่เข้ากับเหตุและผลในประโยค'
out = [merged[i] for i in order]
manual += json.load(open(os.path.join(ROOT, 'content', 'v50_manual_fixes.json'), encoding='utf-8'))
for m in manual:
    if m['id'] in merged: merged[m['id']]['set'].update(m['set']); merged[m['id']]['reason'] += ' | ' + m['reason']
    else: out.append(m)
json.dump(out, open(os.path.join(ROOT, 'content', 'v50_item_fixes.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'fixes')
