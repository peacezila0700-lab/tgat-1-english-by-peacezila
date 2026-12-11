/* v52.1 tap a word in a reading passage to see its meaning (owner-approved, 2 Dec 2026).
   Works on passages and dialogues (exam practice, Reading Trainer, Learning Hub reading). Looks the word up in the
   app's own 4,017-word bank (data-vocab.js, loaded on demand) with simple English endings handled
   (plural, -ed, -ing, -er/-est, -ly, possessive) and two-word phrases tried first (e.g. "look after").
   No DOM wrapping: the tapped word is found from the tap position, so passages stay untouched.
   Off during a timed mock exam, like the real paper test. */
(function(){
'use strict';
var D=document,W=window;
var ZONES='#app .st-card > p[style*="pre-wrap"],.lh-ctx,.lh-en,.lh-p-read,.lh-stem,.cc-ctx p,.vault-context,.vault-prompt,.v60-say,.v60-para,.v60-read-body,.v60-read-hd,.st-reading-passage,.st-passage,.st-reading-context,.v382-passage-panel,.lh-passage,.lh-reading,.st-conversation,.st-dialogue';
var MAP=null,loading=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function words(){try{if(typeof STUDIO_DATA!=='undefined'&&STUDIO_DATA&&Array.isArray(STUDIO_DATA.words))return STUDIO_DATA.words}catch(e){}var d=W.__TGAT1_DATA;return d&&d.studio&&d.studio.words||[]}
function build(){var m=new Map();words().forEach(function(x){if(x&&x.w){var k=String(x.w).toLowerCase();if(!m.has(k))m.set(k,x)}});return m}
function ready(){
  if(MAP&&W.__vocabLoaded)return Promise.resolve(MAP);
  if(loading)return loading;
  var p=(typeof W.studioEnsureVocab==='function')?W.studioEnsureVocab():Promise.resolve();
  loading=Promise.resolve(p).catch(function(){}).then(function(){MAP=build();loading=null;return MAP});
  return loading;
}
function forms(w){
  w=w.toLowerCase().replace(/[’']s$/,'').replace(/[’']$/,'');var out=[w],add=function(x){if(x&&x.length>1&&out.indexOf(x)<0)out.push(x)};
  if(/ies$/.test(w))add(w.slice(0,-3)+'y');if(/es$/.test(w))add(w.slice(0,-2));if(/s$/.test(w))add(w.slice(0,-1));
  if(/ied$/.test(w))add(w.slice(0,-3)+'y');if(/ed$/.test(w)){add(w.slice(0,-2));add(w.slice(0,-1));if(/([b-df-hj-np-tv-z])\1ed$/.test(w))add(w.slice(0,-3))}
  if(/ing$/.test(w)){add(w.slice(0,-3));add(w.slice(0,-3)+'e');if(/([b-df-hj-np-tv-z])\1ing$/.test(w))add(w.slice(0,-4))}
  if(/ier$|iest$/.test(w))add(w.replace(/ier$|iest$/,'y'));if(/er$/.test(w)){add(w.slice(0,-2));add(w.slice(0,-1))}if(/est$/.test(w)){add(w.slice(0,-3));add(w.slice(0,-2))}
  if(/ily$/.test(w))add(w.slice(0,-3)+'y');if(/ly$/.test(w))add(w.slice(0,-2));
  return out;
}
function lookup(m,word,next){
  if(next){var two=(word+' '+next).toLowerCase();if(m.has(two))return {hit:m.get(two),phrase:true};var f2=forms(word);for(var j=0;j<f2.length;j++){var k2=f2[j]+' '+next.toLowerCase();if(m.has(k2))return {hit:m.get(k2),phrase:true}}}
  var f=forms(word);for(var i=0;i<f.length;i++)if(m.has(f[i]))return {hit:m.get(f[i])};return null;
}
function caret(x,y){
  if(D.caretPositionFromPoint){var p=D.caretPositionFromPoint(x,y);return p?{node:p.offsetNode,off:p.offset}:null}
  if(D.caretRangeFromPoint){var r=D.caretRangeFromPoint(x,y);return r?{node:r.startContainer,off:r.startOffset}:null}
  return null;
}
var WORD=/[A-Za-z’'-]/;
function wordAt(node,off){
  if(!node||node.nodeType!==3)return null;var t=node.nodeValue,s=off,e=off;
  while(s>0&&WORD.test(t[s-1]))s--;while(e<t.length&&WORD.test(t[e]))e++;
  var w=t.slice(s,e).replace(/^[-'’]+|[-'’]+$/g,'');if(!/[A-Za-z]{2,}/.test(w))return null;
  s=t.indexOf(w,s);e=s+w.length;
  var rest=t.slice(e).match(/^\s+([A-Za-z]+)/);
  return {w:w,s:s,e:e,next:rest?rest[1]:''};
}
function inMock(){try{return typeof VLT_RUN!=='undefined'&&VLT_RUN&&VLT_RUN.mode==='mock'}catch(e){return false}}
var pop=null,hl=null;
function close(){if(pop){pop.remove();pop=null}if(hl&&W.CSS&&CSS.highlights){CSS.highlights.delete('tg-word')}hl=null}
function show(range,info,word){
  close();
  if(W.CSS&&CSS.highlights&&W.Highlight){hl=new Highlight(range);CSS.highlights.set('tg-word',hl)}
  var r=range.getBoundingClientRect();
  pop=D.createElement('div');pop.className='wt-pop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','ความหมายของคำว่า '+word);
  var x=info&&info.hit;
  var head=x?x.w:word;
  pop.innerHTML='<div class="wt-top"><b class="wt-w" lang="en">'+esc(head)+'</b>'+(x&&x.ipa?'<span class="wt-ipa">'+esc(x.ipa)+'</span>':'')+
    '<button type="button" class="wt-x" aria-label="ปิด">×</button></div>'+
    (x?'<p class="wt-th">'+esc(x.th)+'</p><p class="wt-meta">'+esc([x.pos,x.level?('ระดับ '+x.level):''].filter(Boolean).join(' · '))+(head.toLowerCase()!==word.toLowerCase()&&!info.phrase?' · รูปเดิมของ <i lang="en">'+esc(word)+'</i>':'')+'</p>'
      :'<p class="wt-th wt-none">ยังไม่มีคำนี้ในคลังคำศัพท์ของแอป</p>')+
    '<div class="wt-acts"><button type="button" class="wt-say" data-tgat-audio-text="'+esc(head)+'"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>ฟังเสียง</button>'+
    (x?'<button type="button" class="wt-queue" data-wt-queue="'+esc(head)+'">+ เก็บเข้าคิวทวนพรุ่งนี้</button>':'')+'</div>';
  D.body.appendChild(pop);
  var pw=pop.offsetWidth,ph=pop.offsetHeight,vw=W.innerWidth,vh=W.innerHeight;
  var left=Math.min(Math.max(12,r.left+r.width/2-pw/2),vw-pw-12);
  var above=r.top-ph-12,below=r.bottom+12;
  var top=(above>=14)?above:(below+ph<=vh-96?below:Math.max(12,Math.min(vh-ph-12,below)));
  pop.style.left=left+'px';pop.style.top=top+'px';pop.style.transformOrigin=(r.left+r.width/2-left)+'px '+(top>r.top?'0':'100%');
  try{if(W.TGAT1Shell&&pop.animate&&!(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches)){var s=W.TGAT1Shell.springs.snappy;pop.animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'none'}],{duration:s.ms,easing:s.easing})}}catch(e){}
}
D.addEventListener('click',function(e){
  if(pop&&pop.contains(e.target)){
    if(e.target.closest('.wt-x')){close();return}
    var qb=e.target.closest('[data-wt-queue]');
    if(qb){
      var wq=qb.getAttribute('data-wt-queue');
      try{
        if(W.TGAT1V59&&typeof W.TGAT1V59.syncHubMistakeToFlashcard==='function'){W.TGAT1V59.syncHubMistakeToFlashcard(wq,localStorage)}
        else if(typeof STUDIO_VSTATE!=='undefined'&&STUDIO_VSTATE&&STUDIO_VSTATE.items){
          STUDIO_VSTATE.items[wq]={status:'again',reps:1,interval:1,due:Date.now()+86400000,last:Date.now()};
          if(typeof studioSaveVState==='function')studioSaveVState();
        }
      }catch(_){}
      qb.textContent='✓ เก็บเข้าคิวทวนแล้ว';qb.disabled=true;
      return;
    }
    return;
  }
  var zone=e.target.closest&&e.target.closest(ZONES);
  if(!zone||e.target.closest('button,a,input,select,textarea,.vault-pill,[role=button]')||inMock()){if(pop)close();return}
  var sel=W.getSelection&&W.getSelection();if(sel&&!sel.isCollapsed&&String(sel).trim().length>1)return;
  var c=caret(e.clientX,e.clientY);if(!c)return;var hit=wordAt(c.node,c.off);if(!hit){close();return}
  var range=D.createRange();range.setStart(c.node,hit.s);range.setEnd(c.node,hit.e);
  var rr=range.getBoundingClientRect();if(e.clientX<rr.left-6||e.clientX>rr.right+6||e.clientY<rr.top-6||e.clientY>rr.bottom+6){close();return}
  ready().then(function(m){show(range,lookup(m,hit.w,hit.next),hit.w)});
});
D.addEventListener('keydown',function(e){if(e.key==='Escape'&&pop)close()});
W.addEventListener('scroll',function(){if(pop)close()},{passive:true});
/* a one-line hint above each passage, once per screen */
function hint(){var app=D.getElementById('app');if(!app||inMock())return;var z=app.querySelector(ZONES);if(!z||z.previousElementSibling&&z.previousElementSibling.classList.contains('wt-hint'))return;if(z.closest('.wt-hinted'))return;
  var h=D.createElement('p');h.className='wt-hint';h.textContent='แตะคำภาษาอังกฤษที่ไม่รู้ เพื่อดูความหมายและฟังเสียง';z.parentNode.insertBefore(h,z);z.parentNode.classList.add('wt-hinted')}
var pend=false;function run(){if(pend)return;pend=true;(W.requestAnimationFrame||setTimeout)(function(){pend=false;try{hint()}catch(e){}})}
function start(){var app=D.getElementById('app'),lastFirst=app&&app.firstChild;if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(function(){var a=D.getElementById('app');if(pop&&(!D.body.contains(pop)||(a&&a.firstChild!==lastFirst))){close()}if(a)lastFirst=a.firstChild;run()})}W.addEventListener('tgat1:nav',function(){if(pop)close()});run()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
W.TGAT1WordTap=Object.freeze({lookup:function(w,n){return ready().then(function(m){return lookup(m,w,n)})},close:close});
})();
