"""Remove CSS rules that only target a removed skin (html[data-skin="102"]). Selector lists that mix skins keep
their other selectors. Brace-aware, handles @media/@supports/@layer blocks. Usage: strip_skin_rules.py 102 file..."""
import re,sys
skin=sys.argv[1];files=sys.argv[2:]
pat=re.compile(r'\[data-skin="%s"\]'%skin)
negpat=re.compile(r':not\(\[data-skin="%s"\]\)'%skin)
def split_sel(sel):
    out,depth,cur=[],0,''
    for ch in sel:
        if ch in '([':depth+=1
        elif ch in ')]':depth-=1
        if ch==',' and depth==0:out.append(cur);cur=''
        else:cur+=ch
    out.append(cur);return out
def process(css):
    res,i,n=[],0,len(css)
    while i<n:
        # comments
        if css.startswith('/*',i):
            j=css.find('*/',i+2);j=n if j<0 else j+2;res.append(css[i:j]);i=j;continue
        if css[i] in ' \t\r\n}':res.append(css[i]);i+=1;continue
        j=i;
        while j<n and css[j] not in '{;':
            if css.startswith('/*',j):j=css.find('*/',j+2)+2;continue
            j+=1
        if j>=n:res.append(css[i:]);break
        if css[j]==';':res.append(css[i:j+1]);i=j+1;continue
        head=css[i:j];depth=1;k=j+1
        while k<n and depth:
            if css.startswith('/*',k):k=css.find('*/',k+2)+2;continue
            if css[k]=='{':depth+=1
            elif css[k]=='}':depth-=1
            k+=1
        body=css[j+1:k-1]
        if head.strip().startswith('@'):
            if re.match(r'@(media|supports|layer|container)',head.strip()):
                inner=process(body)
                if inner.strip():res.append(head+'{'+inner+'}')
            else:res.append(css[i:k])
        else:
            # ":not([data-skin=X])" only excluded the removed skin: drop that fragment, keep the selector
            sels=[negpat.sub('',x) for x in split_sel(head)];keep=[x for x in sels if not pat.search(x)]
            if keep:res.append(','.join(keep)+'{'+body+'}')
        i=k
    return ''.join(res)
for f in files:
    s=open(f).read();t=process(s);t=re.sub(r'\n{3,}','\n\n',t)
    open(f,'w').write(t);print(f,len(pat.findall(s)),'->',len(pat.findall(t)),len(s)-len(t),'bytes removed',len(negpat.findall(s)),'negations simplified')
