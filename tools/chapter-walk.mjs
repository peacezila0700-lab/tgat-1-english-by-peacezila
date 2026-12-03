// Dev helper: walk a full Learning Hub chapter, answering correctly, screenshotting the first of each step kind.
import { chromium } from 'playwright';
const out=process.argv[2]||'/tmp/ch';const skin=process.argv[3]||'103';
import fs from 'node:fs';fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1194,height:834}});
await ctx.addInitScript(s=>{if(s==='101')localStorage.setItem('tgat1_skin_v1','101')},skin);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8766/index.html');await p.waitForTimeout(1500);
await p.evaluate(()=>{studioNavNow('hub');TGAT1Hub.continue()});await p.waitForTimeout(500);
const seen=new Set();let steps=0,stuck=0,last='';
for(let i=0;i<260;i++){
  const st=await p.evaluate(()=>{const c=document.querySelector('#app .lh-card,#app .lh-q,#app .st-card.lh-flow,#app .lh-flow');const cls=c?[...c.classList].filter(x=>/^lh-/.test(x)).join('.'):'none';
    const kind=(document.querySelector('#app .lh-match')?'match':document.querySelector('#app .lh-field input,#app input.lh-input,#app .lh-type input')?'type':document.querySelector('#app .lh-opt')?'mcq':document.querySelector('#app .tg-sum,#app .lay-hubres')?'result':cls)+'|'+(document.querySelector('#app .lh-top, #app .st-eyebrow')||{}).textContent;
    return {kind:kind.slice(0,80),txt:(document.getElementById('app').innerText||'').slice(0,60),page:STUDIO_PAGE}});
  const key=st.kind.split('|')[0]+'|'+(st.kind.split('|')[1]||'').replace(/[0-9/ ]+/g,'').slice(0,30);
  if(!seen.has(key)){seen.add(key);await p.screenshot({path:`${out}/${String(seen.size).padStart(2,'0')}-${key.replace(/[^a-z0-9ก-๙]/gi,'_').slice(0,40)}.png`})}
  // act: answer correctly if a question is open, else press next
  const did=await p.evaluate(async()=>{
    const sleep=ms=>new Promise(r=>setTimeout(r,ms));
    if(document.querySelector('#app .lh-opt.sel')){const cf=document.querySelector('#app [onclick^="TGAT1Hub.conf"]:not(.on):not([aria-pressed="true"])');const nq=document.querySelector('#app [onclick="TGAT1Hub.next()"]');
      if(cf&&!window.__conf){window.__conf=1;cf.click();await sleep(40);return 'conf'}window.__conf=0;if(nq){nq.click();await sleep(60);return 'nextq'}}
    const opts=[...document.querySelectorAll('#app .lh-opt:not([disabled])')];
    if(opts.length){let ok=opts.find(o=>o.dataset.ok==='1'||o.getAttribute('data-correct')==='1');
      if(!ok){try{const a=TGAT1Hub._debugAnswer&&TGAT1Hub._debugAnswer();if(a!=null)ok=opts[a]}catch(e){}}
      (ok||opts[0]).click();await sleep(60);return 'answer'}
    const dk=document.querySelector('#app .lh-dk:not([disabled])');const inp=document.querySelector('#app input[type=text]:not([disabled]),#app textarea:not([disabled])');
    if(inp&&!inp.value){const t=document.getElementById('app').innerText;const m=/ขึ้นต้นด้วย\s*“(.)”\s*·\s*(\d+)/.exec(t);
      if(m){await studioEnsureVocab();const lines=t.split('\n').map(x=>x.trim()).filter(Boolean);const cand=STUDIO_DATA.words.filter(w=>w.w[0].toLowerCase()===m[1].toLowerCase()&&w.w.length===+m[2]&&lines.some(l=>l===w.th||l.includes(w.th)||w.th.includes(l)&&l.length>3));
        if(cand.length){inp.value=cand[0].w;inp.dispatchEvent(new Event('input',{bubbles:true}));const sb=[...document.querySelectorAll('#app button')].find(b=>/ตรวจ/.test(b.textContent));if(sb){sb.click();await sleep(80);return 'typed:'+cand[0].w}}}
      if(dk){dk.click();await sleep(60);return 'dontknow'}}
    if(inp&&!inp.value){inp.value='test';inp.dispatchEvent(new Event('input',{bubbles:true}));const sb=[...document.querySelectorAll('#app button')].find(b=>/ตรวจ|ส่ง|check/i.test(b.textContent));if(sb){sb.click();await sleep(60);return 'type'}}
    if(/แตะคำเรียงให้เป็นประโยค/.test(document.getElementById('app').innerText)&&!window.__built){const lines=document.getElementById('app').innerText.split('\n').map(x=>x.trim()).filter(Boolean);
      const S=window.__TGAT1_SENSES||[];let ex=null;for(const arr of S){for(const z of (arr||[])){if(z&&z.translation&&lines.includes(z.translation.trim())){ex=z.example;break}}if(ex)break}
      if(ex){const toks=ex.replace(/[.,!?]/g,'').split(/\s+/);for(const t of toks){const b=[...document.querySelectorAll('#app button:not([disabled])')].find(b=>b.textContent.trim().toLowerCase()===t.toLowerCase()&&!b.classList.contains('lh-used'));if(b){b.click();await sleep(20)}}
        const sb=[...document.querySelectorAll('#app button')].find(b=>/ตรวจ/.test(b.textContent));if(sb){sb.click();await sleep(80);return 'built'}}
      const dk2=document.querySelector('#app .lh-dk:not([disabled])');if(dk2){dk2.click();await sleep(60);return 'dontknow-build'}}
    const cols=[...document.querySelectorAll('#app .lh-match-col')];
    if(cols.length===2){await studioEnsureVocab();const en=[...cols[0].querySelectorAll('button:not([disabled])')],th=[...cols[1].querySelectorAll('button:not([disabled])')];
      if(en.length){const e=en[0];const w=STUDIO_DATA.words.find(x=>x.w===e.textContent.trim());const t=th.find(b=>w&&(b.textContent.trim()===w.th||w.th.startsWith(b.textContent.trim())||b.textContent.trim().startsWith(w.th)))||th[0];e.click();await sleep(30);t.click();await sleep(60);return 'match'}}
    const nx=document.querySelector('#app .ax-next:not(.ax-hidden)')||document.getElementById('lhNext');if(nx){nx.click();await sleep(60);return 'next'}
    const any=[...document.querySelectorAll('#app .lh-actions button, #app .st-btn')].find(b=>b.offsetParent&&/ต่อ|ถัดไป|เริ่ม|ไป/.test(b.textContent));if(any){any.click();await sleep(60);return 'btn:'+any.textContent.trim().slice(0,20)}
    return 'none'});
  steps++;if(did==='none'||st.txt===last&&did!=='answer'){stuck++;if(stuck>4)break}else stuck=0;last=st.txt;
}
console.log('steps',steps,'kinds',seen.size,'errors',errs.slice(0,3));console.log([...seen].join('\n'));
await p.waitForTimeout(1500);await p.screenshot({path:out+'/zz-final.png'});await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(300);await p.screenshot({path:out+'/zz-final-top.png'});
console.log('final:',await p.evaluate(()=>document.getElementById('app').innerText.slice(0,300)));
await b.close();
