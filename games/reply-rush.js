/* v51 · Reply Rush — a short game for the conversation half of TGAT1 (Question–Response).
   Design from the research (qa/V51-RESEARCH): accuracy before speed (Kahoot "accuracy" mode;
   informative feedback d≈0.99 vs bare rewards), a combo that grows only with correct answers,
   a small capped speed bonus, a wrong answer faster than 1.5 s breaks the combo (guessing costs),
   every miss shows the right reply and why, and results feed the normal review queue (VLT_record).
   Juice is tied to success only (CHI '24): pop on correct, combo meter, count-up, confetti at ≥80%.
   Keyboard: A–D or 1–4 to answer, Enter for next. Respects reduced motion / effects off. */
(function(){'use strict';
var W=window,D=document;if(W.TGAT1ReplyRush)return;
var N=10,BEST='tgat1_replyrush_best_v1',S=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function app(){return D.getElementById('app')}
function calm(){return (W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches)||D.documentElement.getAttribute('data-cz-fx')==='off'}
function best(){try{return +localStorage.getItem(BEST)||0}catch(e){return 0}}
function setBest(v){try{localStorage.setItem(BEST,String(v))}catch(e){}}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function bank(){try{return VLT_BANK}catch(e){return []}}
function missed(){try{return VLT_STATE.missed||{}}catch(e){return {}}}
function isZen(){try{return JSON.parse(localStorage.getItem('tgat1_zen_game_v1')||'false')===true}catch(e){return false}}
function gameLvl(){try{return JSON.parse(localStorage.getItem('tgat1_game_lvl_v1')||'"all"')||'all'}catch(e){return 'all'}}
function pick(){
  var qr=bank().filter(function(q){return q.category==='qr'&&q.options&&q.options.length===4});
  var lv=gameLvl(),dMap={A:1,B:2,C:3};
  if(dMap[lv]){var lf=qr.filter(function(q){return q.difficulty===dMap[lv]});if(lf.length>=4)qr=lf}
  var miss=missed(),m=shuffle(qr.filter(function(q){return miss[q.id]})),rest=shuffle(qr.filter(function(q){return !miss[q.id]}));
  return m.slice(0,3).concat(rest).slice(0,N);
}
function firstSentence(t){t=String(t||'');var m=t.match(/^[\s\S]{12,220}?[.!?。](\s|$)/);return (m?m[0]:t.slice(0,220)).trim()}
function L(i){return 'ABCD'[i]}

function start(){
  var go=function(){var qs=pick();if(qs.length<4){if(W.VLT_toast)VLT_toast('ยังโหลดข้อสอบไม่เสร็จ ลองใหม่อีกครั้ง');return}
    S={qs:qs,i:0,score:0,combo:0,bestCombo:0,correct:0,answers:[],t0:0,locked:false,warned:false,zen:isZen()};render()};
  if(!bank().length&&typeof W.VLT_ensureBank==='function'){W.VLT_ensureBank().then(go).catch(function(){if(W.VLT_toast)VLT_toast('โหลดข้อสอบไม่สำเร็จ')});}else go();
}
function header(){
  var segs=S.qs.map(function(q,i){var a=S.answers[i];return '<i class="'+(a==null?(i===S.i?'is-now':''):(a.ok?'is-ok':'is-bad'))+'"></i>'}).join('');
  var hot=S.combo>=5?' is-hot':S.combo>=3?' is-warm':'';
  return '<div class="rr-top"><button type="button" class="rr-quit" data-rr="quit">ออก</button>'+
    '<div class="rr-meta"><span class="rr-n">ข้อ '+(S.i+1)+' จาก '+S.qs.length+(S.zen?' · 🌿 Zen':'')+'</span>'+
    '<span class="rr-combo'+hot+'" aria-live="polite">'+(S.combo>=2?'ต่อเนื่อง ×'+S.combo:(S.zen?'โหมดสบาย ไม่หักคอมโบไว':'ตอบถูกต่อกันเพื่อเพิ่มคอมโบ'))+'</span>'+
    '<span class="rr-score"><b id="rrScore">'+S.score+'</b> คะแนน</span></div></div><div class="rr-segs" aria-hidden="true">'+segs+'</div>';
}
function render(){
  var a=app();if(!a||!S)return;var q=S.qs[S.i],ans=S.answers[S.i];
  var opts=q.options.map(function(o,i){var cls='opt rr-opt';
    if(ans){if(i===q.answer)cls+=' is-correct';else if(i===ans.pick)cls+=' is-wrong';else cls+=' is-dim'}
    return '<button type="button" class="'+cls+'" data-rr-pick="'+i+'"'+(ans?' disabled':'')+'><span class="rr-l">'+L(i)+'</span><span class="rr-t" lang="en">'+esc(o)+'</span></button>'}).join('');
  var fb='';
  if(ans){var why=firstSentence(q.explanation||q.hint||'');
    fb='<div class="rr-fb '+(ans.ok?'is-ok':'is-bad')+'" role="status"><b>'+(ans.ok?(ans.gain>100?'ถูก · ไว +'+ans.gain:'ถูก +'+ans.gain):'ยังไม่ใช่ · คำตอบคือ '+L(q.answer))+'</b>'+
      (why?'<p>'+esc(why)+'</p>':'')+(ans.fast&&!ans.ok&&!S.zen?'<p class="rr-note">ตอบเร็วเกินไปจนคอมโบหลุด อ่านคำถามให้จบก่อนเลือก</p>':'')+
      '<button type="button" class="st-btn rr-next" data-rr="next">'+(S.i<S.qs.length-1?'ข้อต่อไป':'ดูผล')+'</button></div>';}
  var ctx=q.context?'<p class="rr-ctx" lang="en">'+esc(q.context)+'</p>':'';
  a.innerHTML='<section class="rr" aria-label="Reply Rush">'+header()+
    '<article class="rr-card'+(ans?' has-fb':'')+'"><p class="rr-k">เลือกคำตอบที่ฟังเป็นธรรมชาติที่สุด</p>'+ctx+'<h1 class="rr-q" lang="en">'+esc(q.prompt)+'</h1><div class="rr-body"><div class="rr-opts">'+opts+'</div>'+fb+'</div></article></section>';
  if(!ans)S.t0=performance.now();
  var f=a.querySelector(ans?'.rr-next':'.rr-opt');if(f&&!ans&&S.i===0){}else if(f)f.focus({preventScroll:true});
}
function pickAns(i){
  if(!S||S.answers[S.i]||S.locked)return;var q=S.qs[S.i],ok=i===q.answer,dt=(performance.now()-S.t0)/1000,fast=!S.zen&&dt<1.5;
  var gain=0;if(ok){gain=S.zen?100:(100+Math.max(0,Math.round(20*Math.min(1,(12-dt)/8))));S.combo++;S.correct++;S.bestCombo=Math.max(S.bestCombo,S.combo)}else{if(!S.zen)S.combo=0}
  S.score+=gain;S.answers[S.i]={pick:i,ok:ok,gain:gain,fast:fast,dt:dt};
  try{if(typeof W.VLT_record==='function')VLT_record(q,ok)}catch(e){}
  render();
  var a=app(),el=a&&a.querySelector('.rr-opt.'+(ok?'is-correct':'is-wrong'));
  if(el&&!calm()){el.classList.add(ok?'rr-pop':'rr-shake')}
  if(ok&&!calm()){var sc=a.querySelector('.rr-score');if(sc){sc.classList.remove('rr-bump');void sc.offsetWidth;sc.classList.add('rr-bump')}}
}
function next(){if(!S||!S.answers[S.i])return;if(S.i<S.qs.length-1){S.i++;render()}else finish()}
function finish(){
  var a=app();if(!a)return;var b=best(),isBest=S.score>b;if(isBest)setBest(S.score);
  try{if(W.TGAT1V65Labs&&typeof W.TGAT1V65Labs.recordGameRun==='function')W.TGAT1V65Labs.recordGameRun('ReplyRush',S.score)}catch(e){}
  var acc=Math.round(S.correct/S.qs.length*100);
  var miss=S.qs.map(function(q,i){return {q:q,a:S.answers[i]}}).filter(function(x){return x.a&&!x.a.ok});
  var list=miss.length?'<h2 class="rr-h">ข้อที่พลาด ('+miss.length+')</h2><ol class="rr-miss">'+miss.map(function(x){var q=x.q;
    return '<li><p class="rr-mq" lang="en">'+esc(q.prompt)+'</p><p><span class="rr-tag is-bad">คุณเลือก</span> <span lang="en">'+esc(q.options[x.a.pick])+'</span></p><p><span class="rr-tag is-ok">ที่ถูก</span> <span lang="en">'+esc(q.options[q.answer])+'</span></p><p class="rr-why">'+esc(firstSentence(q.explanation||''))+'</p></li>'}).join('')+'</ol>':'<p class="rr-allok">ถูกครบทุกข้อ ลองรอบใหม่เพื่อเจอชุดคำถามอื่น</p>';
  a.innerHTML='<section class="rr rr-end" aria-label="ผล Reply Rush"><article class="rr-card rr-result">'+
    '<p class="rr-k">Reply Rush · ผลรอบนี้'+(S.zen?' · 🌿 Zen Mode':'')+'</p><p class="rr-big"><b id="rrFinal">0</b> คะแนน</p>'+
    '<div class="rr-stats"><p><b>'+S.correct+'/'+S.qs.length+'</b><span>ตอบถูก ('+acc+'%)</span></p><p><b>×'+S.bestCombo+'</b><span>คอมโบสูงสุด</span></p><p><b>'+Math.max(b,S.score)+'</b><span>'+(isBest?'สถิติใหม่ของคุณ':'สถิติดีที่สุด')+'</span></p></div>'+
    '<div class="rr-actions"><button type="button" class="st-btn rr-again" data-rr="again">เล่นอีกรอบ</button><button type="button" class="st-btn ghost" data-rr="quit">กลับ Game Center</button></div></article>'+
    '<section class="rr-card rr-review">'+list+'<p class="rr-mini">ข้อที่พลาดถูกเพิ่มเข้า “ทบทวนข้อที่ผิด” ในศูนย์สอบแล้ว</p></section></section>';
  var el=D.getElementById('rrFinal');
  if(el){if(calm())el.textContent=S.score;else{var t0=performance.now(),dur=700,to=S.score;(function step(t){var k=Math.min(1,(t-t0)/dur);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)})(t0)}}
  if(acc>=80&&W.TGAT1FX&&D.documentElement.getAttribute('data-cz-confetti')!=='off'){try{W.TGAT1FX.confetti()}catch(e){}}
  var again=a.querySelector('.rr-again');if(again)again.focus({preventScroll:true});
  S=null;
}
D.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('[data-rr],[data-rr-pick]');if(!t)return;
  if(t.hasAttribute('data-rr-pick')){pickAns(+t.getAttribute('data-rr-pick'));return}
  var k=t.getAttribute('data-rr');if(k==='next')next();else if(k==='again')start();else if(k==='quit'){S=null;if(typeof W.studioNav==='function')W.studioNav('game')}else if(k==='start')start();
});
D.addEventListener('keydown',function(e){
  if(!S||!D.querySelector('#app .rr'))return;if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  var k=e.key.toUpperCase(),i='ABCD'.indexOf(k);if(i<0&&/^[1-4]$/.test(k))i=+k-1;
  if(i>=0&&!S.answers[S.i]){e.preventDefault();pickAns(i)}else if(e.key==='Enter'&&S.answers[S.i]){e.preventDefault();next()}
});
/* entry card at the top of Game Center: the one featured game */
function feature(){
  var a=app();if(!a||a.querySelector('.rr-feature:not(.mg-card),.rr'))return;var p='';try{p=STUDIO_PAGE}catch(e){}if(p!=='game')return;
  var b=best();
  var el=D.createElement('section');el.className='rr-feature';el.setAttribute('aria-labelledby','rrFeatH');el.setAttribute('data-gc-sec','exam');
  el.innerHTML='<div class="rr-feature-copy"><p class="rr-k">เกมใหม่ · ฝึกครึ่งแรกของข้อสอบ</p><h2 id="rrFeatH">Reply Rush</h2><p>10 คำถามแบบ Question–Response เลือกคำตอบที่ฟังเป็นธรรมชาติที่สุด ตอบถูกต่อกันได้คอมโบ ตอบมั่วเร็ว ๆ คอมโบหลุด ทุกข้อที่พลาดมีเฉลยพร้อมเหตุผล</p>'+(b?'<p class="rr-mini">สถิติดีที่สุดของคุณ '+b+' คะแนน</p>':'')+'</div><button type="button" class="st-btn rr-play" data-rr="start">เล่น Reply Rush</button>';
  var examSec=a.querySelector('[data-gc-sec="exam"]');
  if(examSec&&examSec.parentNode===a)examSec.insertBefore(el,examSec.firstChild);
  else{var anchor=a.querySelector('#gcCatBar,.module-hero');if(anchor&&anchor.parentNode===a)a.insertBefore(el,anchor.nextSibling);else a.insertBefore(el,a.firstChild)}
  var active=a.querySelector('#gcCatBar .is-active');
  if(active&&typeof W.studioGameFilter==='function')W.studioGameFilter(active.getAttribute('data-gc-tab')||'exam');
}
if(typeof W.TGAT1_addGameHook==='function')W.TGAT1_addGameHook(function(){setTimeout(feature,0)});
function boot(){
  W.addEventListener('tgat1:nav',function(){if(S)S=null});
  if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(function(){if(!S)feature()})}
  else{var a=app();if(a&&W.MutationObserver)new MutationObserver(function(){if(!S)feature()}).observe(a,{childList:true})}
}
W.TGAT1ReplyRush=Object.freeze({start:start});
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
})();
