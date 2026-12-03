"""Apply vocabulary fixes from content/<file>.json to data-vocab.js (words list), checking the old value first.
Each fix: {"w": word, "field": "th"|"ipa"|..., "old": current value, "new": value, "why": reason}.
Writes one line per change to qa/changes_v50.jsonl. Usage: python3 tools/apply_vocab_fixes.py content/v53_vocab_fixes.json"""
import json,sys,datetime
fixes=json.load(open(sys.argv[1],encoding='utf-8'))
p='data-vocab.js';src=open(p,encoding='utf-8').read()
i=src.find('var V=');j=src.find(';\n  D.studio.words',i)
V=json.loads(src[i+6:j])
by={x['w']:x for x in V['words']}
log=[];done=0
for f in fixes:
    x=by.get(f['w'])
    if not x: print('MISSING',f['w']);continue
    if x.get(f['field'])==f['new']: print('already',f['w']);continue
    if x.get(f['field'])!=f['old']: print('OLD MISMATCH',f['w'],repr(x.get(f['field'])));continue
    x[f['field']]=f['new'];done+=1
    log.append({'id':'vocab:'+f['w'],'field':f['field'],'old':f['old'],'new':f['new'],'why':f.get('why',''),'src':sys.argv[1],'at':datetime.datetime.now().isoformat(timespec='seconds')})
if done:
    out=src[:i+6]+json.dumps(V,ensure_ascii=False,separators=(',',':'))+src[j:]
    open(p,'w',encoding='utf-8').write(out)
    with open('qa/changes_v50.jsonl','a',encoding='utf-8') as fh:
        for l in log: fh.write(json.dumps(l,ensure_ascii=False)+'\n')
print('applied',done)
