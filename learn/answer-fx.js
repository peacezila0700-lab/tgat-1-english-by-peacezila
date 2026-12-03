/* v51.1 · Answer feedback you can read in one glance (Learning Hub practice questions)
   Owner's request: on a tablet the four options + explanation pushed "next" below the fold, and it took
   effort to see what was right or wrong. Now, after answering:
   1. the answer is written INTO the blank of the sentence — green if right; if wrong, the chosen word is
      struck through in red and the correct word slides in beside it;
   2. the words in the sentence that decide the answer (quoted in the explanation) get an underline;
   3. options that played no part fold away, the per-option reasons fold into "ดูเหตุผลตัวเลือกอื่น",
      and a "ไปต่อ" button sits right under the sentence.
   Motion is short (≤300 ms), runs once, and is skipped with reduced motion / effects off. */
(function(){'use strict';
var W=window,D=document;if(W.TGAT1AnswerFx)return;
var BLANK=/_{2,}|…{1,}(?=\s|$)/;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function optText(b){var o=b&&b.querySelector('.lh-o');return o?o.textContent.trim():''}
function reEsc(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
/* phrases the explanation quotes: “…”, "…", ‘…’ — only English, 1–6 words */
function clues(why,exclude){
  var out=[],re=/[“"‘']([A-Za-z][A-Za-z’' .,-]{0,48}?)[”"’']/g,m;
  while((m=re.exec(why))){var p=m[1].trim().replace(/[.,]$/,'');if(!p||p.split(/\s+/).length>6)continue;
    if(exclude.some(function(x){return x&&x.toLowerCase()===p.toLowerCase()}))continue;if(out.indexOf(p)<0)out.push(p)}
  var runs=why.match(/[A-Za-z][A-Za-z’']*(?:\s+[A-Za-z][A-Za-z’']*){0,3}/g)||[];
  runs.forEach(function(r){r=r.trim();if(r.length<3||/^(V\d|S|V|O|C|ed|ing|es|s)$/i.test(r))return;
    if(exclude.some(function(x){return x&&x.toLowerCase()===r.toLowerCase()}))return;if(out.indexOf(r)<0)out.push(r)});
  return out.sort(function(a,b){return b.length-a.length});
}
function markClues(html,list){
  var done=[];
  list.forEach(function(p){var lp=p.toLowerCase();if(done.some(function(d){return d.indexOf(lp)>=0}))return;
    var re=new RegExp('(^|[^A-Za-z>])('+reEsc(esc(p))+')(?![A-Za-z])','i');
    if(done.length<2&&re.test(html)){html=html.replace(re,'$1<mark class="ax-clue">$2</mark>');done.push(lp)}});
  return html;
}
function decorate(){
  var app=D.getElementById('app');if(!app)return;
  var stem=app.querySelector('h2.lh-stem');if(!stem)return;
  var fb=app.querySelector('.lh-fb'),hint=app.querySelector('.lh-hint');var phase=fb?'fb':hint?'hint':'q';
  if(stem.getAttribute('data-ax')===phase)return;stem.setAttribute('data-ax',phase);if(phase==='q')return;
  var raw=stem.getAttribute('data-ax-raw');if(raw==null){raw=stem.textContent;stem.setAttribute('data-ax-raw',raw)}
  var okB=app.querySelector('.lh-opts .lh-opt.ok'),badBs=[].slice.call(app.querySelectorAll('.lh-opts .lh-opt.bad'));
  var ok=optText(okB),bad=badBs.length?optText(badBs[badBs.length-1]):'';
  var html=esc(raw),hasBlank=BLANK.test(raw);
  if(hasBlank){
    var fill,good=fb&&fb.classList.contains('good');
    if(phase==='hint')fill='<span class="ax-fill is-bad"><s>'+esc(bad)+'</s><span class="ax-q" aria-hidden="true">?</span></span>';
    else if(good)fill='<span class="ax-fill is-ok">'+esc(ok)+'</span>';
    else if(bad)fill='<span class="ax-fill is-bad"><s>'+esc(bad)+'</s></span> <span class="ax-fill is-ok ax-late">'+esc(ok)+'</span>';
    else fill='<span class="ax-fill is-ok ax-late">'+esc(ok)+'</span>';
    html=html.replace(BLANK,fill);
  }
  else if(phase==='fb'&&ok&&ok.length<40){
    var wre=function(t){return new RegExp('(^|[^A-Za-z>])('+reEsc(esc(t))+')(?![A-Za-z])')};
    if(wre(ok).test(html)){html=html.replace(wre(ok),'$1<span class="ax-fill is-ok">$2</span>');hasBlank=true;
      if(bad&&bad!==ok&&wre(bad).test(html))html=html.replace(wre(bad),'$1<span class="ax-fill is-bad"><s>$2</s></span>')}
  }
  if(phase==='fb'){
    var wp=fb.querySelector('p'),why=wp?wp.textContent:'';html=markClues(html,clues(why,[ok,bad]));
    /* fold the options that played no part, and the long per-option reasons */
    var opts=app.querySelector('.lh-opts');if(opts){opts.classList.add('ax-done');if(hasBlank)opts.classList.add('ax-compact')}
    var ul=fb.querySelector('ul');if(ul&&!ul.closest('details')){var d=D.createElement('details');d.className='ax-more';d.innerHTML='<summary>ดูเหตุผลตัวเลือกอื่น</summary>';ul.parentNode.insertBefore(d,ul);d.appendChild(ul)}
    /* "ไปต่อ" right under the sentence */
    var real=D.getElementById('lhNext');
    if(real&&!app.querySelector('.ax-next')){var b=D.createElement('button');b.type='button';b.className='st-btn ax-next';b.textContent=(real.textContent||'ไปต่อ').replace(/\s*→\s*$/,'');
      b.addEventListener('click',function(){real.click()});real.classList.add('ax-hidden');var row=D.createElement('div');row.className='ax-row';
      var vb=fb.querySelector('b'),vt=vb?vb.textContent.trim():'';var cls=fb.classList.contains('good')?'is-ok':fb.classList.contains('bad')?'is-bad':'is-mid';
      row.innerHTML='<span class="ax-verdict '+cls+'">'+esc(vt)+'</span>';row.appendChild(b);stem.insertAdjacentElement('afterend',row)}
  }
  stem.innerHTML=html;
}
var raf=0;function q(){if(!raf)raf=requestAnimationFrame(function(){raf=0;decorate()})}
function boot(){var app=D.getElementById('app');decorate();if(app&&W.MutationObserver)new MutationObserver(q).observe(app,{childList:true,subtree:true})}
W.TGAT1AnswerFx=Object.freeze({decorate:decorate});
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
})();
