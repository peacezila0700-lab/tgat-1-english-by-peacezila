/* v53.2 two more games (owner-approved item 8), both built on the 1,200-question exam bank:
   1. TGAT ประจำวัน — the same 10 mixed questions for everyone on a given day (2 per exam part), one scored try a day,
      a day streak, then free practice. Runs in the normal practice screen, so passages, listen buttons, tap-a-word,
      the mistake box and the result ring all work as usual.
   2. Cloze Climb — text-completion ladder: a right answer climbs one rung, a wrong answer slips one rung; reach rung 8
      within 14 questions. Every miss shows the reason and goes to the review queue (VLT_record).
   Storage: tgat1_daily_v1 (included in backups). Keys A–D / 1–4 and Enter work in Cloze Climb. */
(function(){
'use strict';
var D=document,W=window,DKEY='tgat1_daily_v1';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function bank(){try{return VLT_BANK}catch(e){return []}}
function ensure(f){if(bank().length)f();else if(typeof W.VLT_ensureBank==='function')W.VLT_ensureBank().then(f).catch(function(){try{VLT_toast('โหลดข้อสอบไม่สำเร็จ')}catch(e){}})}
function dayKey(t){var d=new Date(t||Date.now());return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function rng(seed){var s=seed>>>0||1;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function hash(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function clone(q){var c={};for(var k in q)c[k]=q[k];c.userAnswer=null;return c}
function calm(){return (W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches)||D.documentElement.getAttribute('data-cz-fx')==='off'}
function nav(p){try{if(typeof studioNavNow==='function')studioNavNow(p);else studioNav(p)}catch(e){}}

/* ---------------- 1. TGAT ประจำวัน ---------------- */
function dload(){try{var s=JSON.parse(localStorage.getItem(DKEY)||'null');if(s&&s.days)return s}catch(e){}return {v:1,days:{}}}
function dsave(s){try{localStorage.setItem(DKEY,JSON.stringify(s))}catch(e){}}
function dailySet(key){
  var r=rng(hash('tgat1-daily-'+key)),out=[];
  ['qr','short','long','tc','rc'].forEach(function(cat){var pool=bank().filter(function(q){return q.category===cat&&q.options&&q.options.length===4});
    var used={};for(var n=0;n<2&&pool.length;){var q=pool[Math.floor(r()*pool.length)];if(used[q.id])continue;used[q.id]=1;out.push(q);n++}});
  return out;
}
function streak(s){var n=0,t=Date.now();if(!s.days[dayKey(t)])t-=86400000;for(;;){if(s.days[dayKey(t)]){n++;t-=86400000}else break}return n}
function dailyInfo(){var s=dload(),k=dayKey();return {done:!!s.days[k],today:s.days[k]||null,streak:streak(s)}}
function startDaily(){ensure(function(){var k=dayKey(),qs=dailySet(k);if(qs.length<6)return;var s=dload(),first=!s.days[k];
  nav('exam');VLT_begin({mode:'practice',label:first?'TGAT ประจำวัน · '+new Date().toLocaleDateString('th-TH',{day:'numeric',month:'short'}):'TGAT ประจำวัน (ฝึกซ้ำ ไม่นับคะแนน)',qs:qs.map(clone),index:0,answers:{},score:0,combo:0,reviewOn:true,tgDaily:first?k:null})})}
(function hookFinish(){var f=W.VLT_finish;if(typeof f!=='function'||f.__daily){if(D.readyState!=='complete')W.addEventListener('load',hookFinish);return}
  var w=function(){try{var r=VLT_RUN;if(r&&r.tgDaily){var ok=r.qs.filter(function(q){return r.answers[q.id]===q.answer}).length;var s=dload();if(!s.days[r.tgDaily]){s.days[r.tgDaily]={correct:ok,total:r.qs.length,at:Date.now()};dsave(s)}}}catch(e){}return f.apply(this,arguments)};
  w.__daily=1;W.VLT_finish=w})();

/* ---------------- 2. Cloze Climb ---------------- */
var TOP=8,MAXQ=14,C=null,launchingClimb=false;
function app(){return D.getElementById('app')}
function startClimb(){ensure(function(){
  var tc=bank().filter(function(q){return q.category==='tc'&&q.context&&q.options&&q.options.length===4});
  for(var i=tc.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=tc[i];tc[i]=tc[j];tc[j]=t}
  C={qs:tc.slice(0,MAXQ),i:0,rung:0,peak:0,ans:[]};launchingClimb=true;nav('game');launchingClimb=false;renderClimb()})}
function ladder(){var h='';for(var r=TOP;r>=1;r--)h+='<i class="cc-rung'+(r<=C.rung?' is-on':'')+(r===C.rung?' is-me':'')+'" aria-hidden="true"></i>';return '<div class="cc-ladder" role="img" aria-label="ขั้นที่ '+C.rung+' จาก '+TOP+'">'+h+'</div>'}
function blankCtx(q){var m=/blank \((\d+)\)/.exec(q.prompt||''),n=m?m[1]:'';var x=esc(q.context);
  return x.replace(/\((\d+)\)\s*_+/g,function(all,k){return k===n?'<mark class="cc-blank">('+k+') ____</mark>':'('+k+') ____'})}
function renderClimb(){
  var a=app();if(!a||!C)return;var q=C.qs[C.i],an=C.ans[C.i];
  var opts=q.options.map(function(o,i){var cls='opt rr-opt';if(an){if(i===q.answer)cls+=' is-correct';else if(i===an.pick)cls+=' is-wrong';else cls+=' is-dim'}
    return '<button type="button" class="'+cls+'" data-cc-pick="'+i+'"'+(an?' disabled':'')+'><span class="rr-l">'+'ABCD'[i]+'</span><span class="rr-t" lang="en">'+esc(o)+'</span></button>'}).join('');
  var fb=an?'<div class="rr-fb '+(an.ok?'is-ok':'is-bad')+'" role="status"><b>'+(an.ok?'ถูก · ขึ้น 1 ขั้น':'ยังไม่ใช่ · ลง 1 ขั้น · คำตอบคือ '+'ABCD'[q.answer])+'</b><p>'+esc(String(q.explanation||'').split(/(?<=[.!?])\s|\n/)[0].slice(0,260))+'</p><button type="button" class="st-btn rr-next" data-cc="next">'+(C.rung>=TOP||C.i>=C.qs.length-1?'ดูผล':'ข้อต่อไป')+'</button></div>':'';
  a.innerHTML='<section class="rr cc" aria-label="Cloze Climb"><div class="rr-top"><button type="button" class="rr-quit" data-cc="quit">ออก</button><div class="rr-meta"><span class="rr-n">ข้อ '+(C.i+1)+' · เหลือ '+(C.qs.length-C.i-1)+' ข้อ</span><span class="rr-combo">ปีนให้ถึงขั้น '+TOP+'</span><span class="rr-score"><b>ขั้น '+C.rung+'</b>/'+TOP+'</span></div></div>'+
    '<div class="cc-wrap">'+ladder()+'<article class="rr-card'+(an?' has-fb':'')+'"><p class="rr-k">เติมคำในช่องที่ไฮไลต์ให้เข้ากับบริบท</p><div class="st-card cc-ctx" data-tgat-audio-v40="1"><p style="white-space:pre-wrap" lang="en" data-tgat-audio-v40="1">'+blankCtx(q)+'</p></div><h1 class="rr-q" lang="en">'+esc(q.prompt)+'</h1><div class="rr-opts">'+opts+'</div>'+fb+'</article></div></section>';
  var f=a.querySelector(an?'.rr-next':null);if(f)f.focus({preventScroll:true});
  if(!an){var m=a.querySelector('.cc-blank');if(m&&m.scrollIntoView)m.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'})}
}
function pickClimb(i){if(!C||C.ans[C.i])return;var q=C.qs[C.i],ok=i===q.answer;C.ans[C.i]={pick:i,ok:ok};C.rung=Math.max(0,Math.min(TOP,C.rung+(ok?1:-1)));C.peak=Math.max(C.peak,C.rung);
  try{if(typeof W.VLT_record==='function')VLT_record(q,ok)}catch(e){}renderClimb();
  var fbx=app().querySelector('.cc .rr-fb');if(fbx&&fbx.scrollIntoView)fbx.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'});
  var el=app().querySelector('.rr-opt.'+(ok?'is-correct':'is-wrong'));if(el&&!calm())el.classList.add(ok?'rr-pop':'rr-shake');
  var me=app().querySelector('.cc-rung.is-me');if(me&&ok&&!calm()&&me.animate){try{var s=W.TGAT1Shell.springs.bouncy;me.animate([{transform:'scaleX(.6)'},{transform:'none'}],{duration:s.ms,easing:s.easing})}catch(e){}}}
function nextClimb(){if(!C||!C.ans[C.i])return;if(C.rung>=TOP||C.i>=C.qs.length-1)endClimb();else{C.i++;renderClimb()}}
function endClimb(){var a=app();if(!a||!C)return;var done=C.ans.filter(Boolean),ok=done.filter(function(x){return x.ok}).length,win=C.rung>=TOP;
  var miss=C.qs.map(function(q,i){return {q:q,a:C.ans[i]}}).filter(function(x){return x.a&&!x.a.ok});
  a.innerHTML='<section class="rr rr-end cc" aria-label="ผล Cloze Climb"><article class="rr-card rr-result"><p class="rr-k">Cloze Climb · ผลรอบนี้</p><p class="rr-big"><b>'+(win?'ถึงยอดแล้ว':'ขั้น '+C.rung+'/'+TOP)+'</b></p>'+
    '<div class="rr-stats"><p><b>'+ok+'/'+done.length+'</b><span>ตอบถูก</span></p><p><b>'+C.peak+'</b><span>ขั้นสูงสุด</span></p><p><b>'+done.length+'</b><span>ข้อที่ใช้</span></p></div>'+
    '<div class="rr-actions"><button type="button" class="st-btn rr-again" data-cc="again">ปีนอีกรอบ</button><button type="button" class="st-btn ghost" data-cc="quit">กลับ Game Center</button></div></article>'+
    (miss.length?'<section class="rr-card rr-review"><h2 class="rr-h">ข้อที่พลาด ('+miss.length+')</h2><ol class="rr-miss">'+miss.map(function(x){var q=x.q;return '<li><p class="rr-mq" lang="en">'+esc(q.prompt)+'</p><p><span class="rr-tag is-bad">คุณเลือก</span> <span lang="en">'+esc(q.options[x.a.pick])+'</span></p><p><span class="rr-tag is-ok">ที่ถูก</span> <span lang="en">'+esc(q.options[q.answer])+'</span></p><p class="rr-why">'+esc(String(q.explanation||'').slice(0,240))+'</p></li>'}).join('')+'</ol><p class="rr-mini">ข้อที่พลาดถูกเพิ่มเข้ากล่องทบทวนแล้ว</p></section>':'')+'</section>';
  if(win&&W.TGAT1FX&&D.documentElement.getAttribute('data-cz-confetti')!=='off'){try{W.TGAT1FX.confetti()}catch(e){}}
  C=null}
D.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cc],[data-cc-pick],[data-mg]');if(!t)return;
  if(t.hasAttribute('data-cc-pick')){pickClimb(+t.getAttribute('data-cc-pick'));return}
  var k=t.getAttribute('data-cc')||t.getAttribute('data-mg');
  if(k==='next')nextClimb();else if(k==='again'||k==='climb')startClimb();else if(k==='quit'){C=null;nav('game')}else if(k==='daily')startDaily()});
D.addEventListener('keydown',function(e){if(!C||!D.querySelector('#app .cc'))return;if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  var k=e.key.toUpperCase(),i='ABCD'.indexOf(k);if(i<0&&/^[1-4]$/.test(k))i=+k-1;if(i>=0&&!C.ans[C.i]){e.preventDefault();pickClimb(i)}else if(e.key==='Enter'&&C.ans[C.i]){e.preventDefault();nextClimb()}});

/* ---------------- Game Center cards ---------------- */
function cards(){
  var a=app();if(!a||C||a.querySelector('.mg-cards,.rr,.cc'))return;var p='';try{p=STUDIO_PAGE}catch(e){}if(p!=='game')return;
  var info=dailyInfo();
  var el=D.createElement('section');el.className='mg-cards';el.setAttribute('aria-label','เกมใหม่');el.setAttribute('data-gc-sec','exam');
  el.innerHTML='<article class="rr-feature mg-card"><div class="rr-feature-copy"><p class="rr-k">ทุกวัน · 10 ข้อ ครบ 5 พาร์ต</p><h2>TGAT ประจำวัน</h2><p>'+(info.done?'วันนี้ทำแล้ว '+info.today.correct+'/'+info.today.total+' ข้อ · พรุ่งนี้มีชุดใหม่ ทำซ้ำได้แต่ไม่นับคะแนน':'ชุดเดียวกันทั้งวัน ข้อละพาร์ตละ 2 ข้อ นับคะแนนครั้งแรกของวัน')+(info.streak?' · ทำต่อเนื่อง '+info.streak+' วัน':'')+'</p></div><button type="button" class="st-btn" data-mg="daily">'+(info.done?'ฝึกชุดวันนี้อีกครั้ง':'เริ่มชุดวันนี้')+'</button></article>'+
    '<article class="rr-feature mg-card"><div class="rr-feature-copy"><p class="rr-k">เติมบทความ · ไต่บันได</p><h2>Cloze Climb</h2><p>ตอบถูกขึ้น 1 ขั้น ผิดลง 1 ขั้น ปีนให้ถึงขั้น '+TOP+' ภายใน '+MAXQ+' ข้อ ทุกข้อที่พลาดมีเหตุผล</p></div><button type="button" class="st-btn" data-mg="climb">เริ่มปีน</button></article>';
  var examSec=a.querySelector('[data-gc-sec="exam"]');
  var rr=examSec&&examSec.querySelector('.rr-feature:not(.mg-card)');
  if(rr&&rr.parentNode===examSec)examSec.insertBefore(el,rr.nextSibling);
  else if(examSec&&examSec.parentNode===a)examSec.insertBefore(el,examSec.firstChild);
  else{var anchor=a.querySelector('#gcCatBar,.rr-feature:not(.mg-card),.module-hero');if(anchor&&anchor.parentNode===a)a.insertBefore(el,anchor.nextSibling);else a.insertBefore(el,a.firstChild)}
  var active=a.querySelector('#gcCatBar .is-active');
  if(active&&typeof W.studioGameFilter==='function')W.studioGameFilter(active.getAttribute('data-gc-tab')||'exam');
}
function boot(){
  W.addEventListener('tgat1:nav',function(){if(!launchingClimb&&C)C=null});
  if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(function(){if(!C)cards()})}
  else{var a=app();if(a&&W.MutationObserver)new MutationObserver(function(){if(!C)setTimeout(cards,0)}).observe(a,{childList:true})}
  cards();
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
W.TGAT1MoreGames=Object.freeze({daily:startDaily,openDaily:startDaily,dailyInfo:dailyInfo,dailySet:function(k){return dailySet(k||dayKey()).map(function(q){return q.id})},climb:startClimb,openClozeClimb:startClimb,_climbAnswer:function(){return C&&!C.ans[C.i]?C.qs[C.i].answer:null}});
})();
