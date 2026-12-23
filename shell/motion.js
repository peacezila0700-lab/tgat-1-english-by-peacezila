/* v61 iOS-grade Tactile Motion Suite (0 extra MutationObservers, GPU transform/opacity/SVG only).
   Respects prefers-reduced-motion, data-cz-fx="off", and data-motion="off".
   Covers all 20 micro-animations + directional question & view transitions:
   - Result & goal ring ease-out fill + odometer numbers + progress bars
   - Animated SVG checkmark/cross stroke-draw on graded options
   - Directional question slide-in (next/prev) + FLIP card->page zoom
   - Smooth <details> accordion expand + Tap-a-Word popover morph + Bottom-sheet rubber-band
   - 3D perspective flashcard flip + Audio waveform bars while speaking
   - Floating "+XP / +1 ✓" micro-pops + Combo flame escalation (3x/5x/10x)
   - Sliding glass pill on segmented tabs (.ios-seg, .gm-subtabs, .gen-cat-tabs)
   - Urgent 5-minute timer heartbeat + Milestone sheen & streak flame */
(function(){
'use strict';
var D=document,W=window,H=D.documentElement;
function ok(){if(H.getAttribute('data-cz-fx')==='off'||H.getAttribute('data-motion')==='off')return false;return !(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches&&H.getAttribute('data-motion')!=='full')}
function spr(n){try{return W.TGAT1Shell.springs[n]}catch(e){return {ms:420,easing:'cubic-bezier(.2,.8,.2,1)'}}}
var done=new WeakSet();

/* ---------- 1. result ring & weekly goal ring (#18) ---------- */
function ring(sum){
  if(done.has(sum))return;done.add(sum);
  var sc=sum.querySelector('.tg-sum-score');if(!sc)return;
  var m=/^(\d+)\s*\/\s*(\d+)$/.exec(sc.textContent.replace(/\s+/g,''));if(!m)return;
  var got=+m[1],tot=+m[2]||1,pct=Math.max(0,Math.min(1,got/tot));
  var R=62,C=2*Math.PI*R;
  var wrap=D.createElement('div');wrap.className='mo-ring'+(pct>=.8?' is-high':pct>=.5?' is-mid':'');
  wrap.innerHTML='<svg viewBox="0 0 148 148" width="148" height="148" aria-hidden="true" focusable="false"><circle class="mo-track" cx="74" cy="74" r="'+R+'"/><circle class="mo-fill" cx="74" cy="74" r="'+R+'" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-pct)).toFixed(1)+'"/></svg>';
  sc.parentNode.insertBefore(wrap,sc);wrap.appendChild(sc);
  if(!ok())return;
  var fill=wrap.querySelector('.mo-fill'),g=spr('gentle');
  fill.animate([{strokeDashoffset:C},{strokeDashoffset:C*(1-pct)}],{duration:Math.max(g.ms,880),easing:g.easing,fill:'backwards',delay:100});
  var num=sc.firstChild;if(num&&num.nodeType===3)count(num,got,880,100);
  var pc=sum.querySelector('.tg-sum-pct');if(pc&&pc.animate)pc.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:spr('snappy').ms,easing:spr('snappy').easing,delay:650,fill:'backwards'});
}
function goalRings(root){
  root.querySelectorAll('.v60-ring-fg').forEach(function(el){
    if(done.has(el)||!el.animate)return;done.add(el);
    var da=parseFloat(el.getAttribute('stroke-dasharray')||'0');
    var df=parseFloat(el.getAttribute('stroke-dashoffset')||'0');
    if(!(da>0))return;
    el.animate([{strokeDashoffset:da},{strokeDashoffset:df}],{duration:760,easing:spr('gentle').easing,delay:80,fill:'backwards'});
  });
}
function count(node,to,ms,delay){
  var fmt=function(v){return to>=1000?Math.round(v).toLocaleString('en-US'):String(Math.round(v))};
  var t0=null;node.nodeValue=fmt(0);
  setTimeout(function(){W.requestAnimationFrame(function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);node.nodeValue=fmt(to*e);if(k<1)W.requestAnimationFrame(step)})},delay||0);
}

/* ---------- 2. rolling odometer numbers (#17) + bars (#18) ---------- */
var NUM='.st-kpi-value,.v15-kpi b,.ex-stat strong,.v14-kpi b,.tgat19-kpi b,.hm-num,.pf-stat b,.ge-score,.rr-big,.hc-stat-strip b';
function numbers(root){
  root.querySelectorAll(NUM).forEach(function(el){
    if(done.has(el))return;done.add(el);if(el.children.length)return;
    var t=el.textContent.trim();if(!/^\d{1,3}(,\d{3})*$|^\d{1,6}$/.test(t))return;
    var v=+t.replace(/,/g,'');if(v<2)return;
    var n=el.firstChild;if(n&&n.nodeType===3)count(n,v,620,50);
  });
}
function bars(root){
  root.querySelectorAll('[style*="width"]').forEach(function(el){
    if(done.has(el)||!el.animate)return;done.add(el);var p=el.parentElement;if(!p||el.children.length)return;
    if(!/%/.test(el.style.width))return;var ph=p.getBoundingClientRect().height;if(ph>18||ph<2)return;var w=parseFloat(el.style.width);if(!(w>0))return;
    el.style.transformOrigin='left center';var g=spr('gentle');
    el.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:Math.max(g.ms,680),easing:g.easing,delay:70,fill:'backwards'});
  });
}

/* ---------- 3. animated SVG checkmark / cross (#2) + floating +XP (#11) + combo flame (#10) ---------- */
var combo=0,lastClickPt=null;
function spawnFloat(txt,isGood,pt){
  if(!ok())return;
  var el=D.createElement('span');el.className='mo-float'+(isGood?' is-ok':' is-combo');el.textContent=txt;
  var x=(pt&&pt.x)?Math.min(W.innerWidth-60,Math.max(40,pt.x)):Math.round(W.innerWidth/2);
  var y=(pt&&pt.y)?Math.max(56,pt.y-18):Math.round(W.innerHeight*0.42);
  el.style.left=x+'px';el.style.top=y+'px';
  D.body.appendChild(el);
  if(el.animate){
    var a=el.animate([{opacity:0,transform:'translate(-50%,8px) scale(.82)'},{opacity:1,transform:'translate(-50%,-12px) scale(1.04)',offset:.28},{opacity:0,transform:'translate(-50%,-36px) scale(.96)'}],{duration:720,easing:'cubic-bezier(.16,1,.3,1)'});
    a.onfinish=function(){el.remove()};
  }else setTimeout(function(){el.remove()},740);
}
function showCombo(n){
  if(!ok()||n<3)return;
  var b=D.getElementById('moComboPill');
  if(!b){b=D.createElement('div');b.id='moComboPill';b.className='mo-combo';b.setAttribute('aria-hidden','true');D.body.appendChild(b)}
  var tier=n>=10?'is-max':(n>=5?'is-hot':'is-warm');
  b.className='mo-combo '+tier;
  b.textContent=(n>=10?'⚡ ':'🔥 ')+n+' ข้อติด!';
  if(b.animate){
    b.animate([{opacity:0,transform:'translate(-50%,-10px) scale(.75)'},{opacity:1,transform:'translate(-50%,0) scale(1.06)',offset:.22},{opacity:1,transform:'translate(-50%,0) scale(1)',offset:.78},{opacity:0,transform:'translate(-50%,-8px) scale(.94)'}],{duration:1450,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'});
  }
}
function injectCheckSvg(el,isOk){
  if(done.has(el)||el.querySelector('.mo-mark,.lh-mark'))return;done.add(el);
  var s=D.createElement('span');s.className='mo-mark '+(isOk?'is-ok':'is-bad');s.setAttribute('aria-hidden','true');
  s.innerHTML=isOk
    ?'<svg viewBox="0 0 20 20" width="16" height="16"><path class="mo-path" d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>'
    :'<svg viewBox="0 0 20 20" width="16" height="16"><path class="mo-path" d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>';
  el.appendChild(s);
}
var OK_SEL='.lh-opt.ok,.vault-option.ok,.opt.ok,.st-opt-btn.st-opt-ok,.hc-opt.is-ok,.ge-opt.is-correct,.gen-cloze-opt.is-ok,.gm-qcheck-opt.is-ok';
var BAD_SEL='.lh-opt.bad,.vault-option.bad,.opt.bad,.st-opt-btn.st-opt-bad,.hc-opt.is-bad,.ge-opt.is-wrong,.gen-cloze-opt.is-bad,.gm-qcheck-opt.is-bad';
function decorateMarks(root){
  var newlyOk=false,newlyBad=false;
  root.querySelectorAll(OK_SEL).forEach(function(el){if(!done.has(el)){newlyOk=true;injectCheckSvg(el,true)}});
  root.querySelectorAll(BAD_SEL).forEach(function(el){if(!done.has(el)){newlyBad=true;injectCheckSvg(el,false)}});
  if(newlyOk&&!newlyBad&&lastClickPt&&Date.now()-lastClickPt.t<900){
    combo++;
    spawnFloat(combo>=3?'+10 XP · 🔥'+combo:'+10 XP',true,lastClickPt);
    if(combo===3||combo===5||combo===10||(combo>10&&combo%5===0))showCombo(combo);
    lastClickPt=null;
  }else if(newlyBad){
    combo=0;lastClickPt=null;
  }
}

/* ---------- 4. directional question slide-in (#4) ---------- */
var lastStem='',lastStepDir=1;
function questionSlide(root){
  if(!ok())return;
  var card=root.querySelector('.vault-qcard,.lh-q,.ge-card');if(!card||!card.animate)return;
  var stEl=card.querySelector('.vault-prompt,.lh-stem,.ge-stem,.hc-drill-q');
  var sig=stEl?(stEl.textContent||'').trim().slice(0,80):'';
  if(!sig||sig===lastStem)return;
  var hadPrev=!!lastStem;lastStem=sig;
  if(!hadPrev)return;
  var dx=lastStepDir>=0?18:-18;lastStepDir=1;
  card.animate([{opacity:.25,transform:'translateX('+dx+'px)'},{opacity:1,transform:'none'}],{duration:260,easing:spr('snappy').easing});
}

/* ---------- 5. sliding glass pill on segmented tabs (#12) ---------- */
function syncGliders(root){
  root.querySelectorAll('.ios-seg,.gm-subtabs,.gen-cat-tabs').forEach(function(bar){
    var act=bar.querySelector('.is-active,[aria-selected="true"]');if(!act)return;
    bar.classList.add('mo-seg-host');
    var gl=bar.querySelector(':scope > .mo-seg-glider');
    if(!gl){gl=D.createElement('span');gl.className='mo-seg-glider';gl.setAttribute('aria-hidden','true');bar.insertBefore(gl,bar.firstChild)}
    var br=bar.getBoundingClientRect(),ar=act.getBoundingClientRect();
    if(!ar.width||!br.width)return;
    var x=ar.left-br.left+bar.scrollLeft,y=ar.top-br.top+bar.scrollTop;
    gl.style.width=ar.width+'px';gl.style.height=ar.height+'px';
    gl.style.transform='translate3d('+x.toFixed(1)+'px,'+y.toFixed(1)+'px,0)';
  });
}

/* ---------- 6. urgent timer heartbeat (#19) + milestone sheen (#20) ---------- */
function checkTimersAndSheen(root){
  root.querySelectorAll('.vlt-timer,.rt-timer').forEach(function(t){
    var m=/\b0?([0-4]):[0-5]\d\b/.exec(t.textContent||'');
    t.classList.toggle('mo-timer-urgent',!!m||t.classList.contains('is-over'));
  });
  root.querySelectorAll('.hc-milestone,.v60-goal-card').forEach(function(c){
    if(done.has(c))return;done.add(c);
    if(ok())c.classList.add('mo-sheen');
  });
  root.querySelectorAll('#studioStreak,.hc-streak,.hm-streak').forEach(function(s){
    if(ok())s.classList.add('mo-flame');
  });
}

/* ---------- 7. audio waveform bars while speaking (#9) ---------- */
var spkBtn=null,spkTimer=0;
function stopWave(){if(spkBtn){spkBtn.classList.remove('mo-speaking');var w=spkBtn.querySelector('.mo-wave');if(w)w.remove();spkBtn=null}clearTimeout(spkTimer)}
function startWave(btn){
  if(!ok()||!btn)return;stopWave();spkBtn=btn;btn.classList.add('mo-speaking');
  var w=D.createElement('span');w.className='mo-wave';w.setAttribute('aria-hidden','true');w.innerHTML='<i></i><i></i><i></i>';
  btn.appendChild(w);
  var poll=function(){
    try{if(W.speechSynthesis&&W.speechSynthesis.speaking){spkTimer=setTimeout(poll,220);return}}catch(_){}
    stopWave();
  };
  spkTimer=setTimeout(poll,420);
}

/* ---------- 8. floating page title ---------- */
var pill=null,io=null,watched=null;
function titleWatch(){
  var app=D.getElementById('app');if(!app||!W.IntersectionObserver)return;
  var h=app.querySelector(':scope > :not(.hm) h1, :scope > h1');if(H.hasAttribute('data-hm-home'))h=null;
  if(h===watched)return;watched=h;if(io)io.disconnect();hidePill();
  if(!h||!(h.textContent||'').trim())return;
  io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.boundingClientRect.bottom<0&&!en.isIntersecting)showPill(h);else hidePill()})},{threshold:0});
  io.observe(h);
}
function showPill(h){
  if(H.hasAttribute('data-dock-hide'))return;
  if(!pill){pill=D.createElement('button');pill.type='button';pill.className='mo-title tg-glass';pill.addEventListener('click',function(){W.scrollTo({top:0,behavior:ok()?'smooth':'instant'})});D.body.appendChild(pill)}
  var txt=h.textContent.trim().replace(/\s+/g,' ');if(txt.length>42)txt=txt.slice(0,40)+'…';
  pill.textContent=txt;pill.setAttribute('aria-label','กลับขึ้นบนสุด: '+txt);
  if(pill.classList.contains('on'))return;pill.classList.add('on');
  if(ok()&&pill.animate){var s=spr('snappy');pill.animate([{opacity:0,transform:'translate(-50%,-14px) scale(.92)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:s.ms,easing:s.easing})}
}
function hidePill(){if(pill&&pill.classList.contains('on'))pill.classList.remove('on')}

/* ---------- 9. card -> page FLIP zoom ---------- */
var ZOOM='.hm-cta,.hm-row,.hm-tile,.hm-next,.rr-feature .st-btn,.vault-mode,.ex-card .st-btn';
function pg(){try{return typeof STUDIO_PAGE!=='undefined'?STUDIO_PAGE:''}catch(e){return ''}}
var from=null;
D.addEventListener('click',function(e){
  var t=e.target;if(!t||!t.closest)return;
  /* record click coords for floating +XP & prev/next direction */
  var opt=t.closest('.lh-opt,.vault-option,.opt,.st-opt-btn,.hc-opt,.ge-opt,.gen-cloze-opt,.gm-qcheck-opt');
  if(opt)lastClickPt={x:e.clientX,y:e.clientY,t:Date.now()};
  var navBtn=t.closest('button');
  if(navBtn){
    var lbl=(navBtn.textContent||'').trim();
    if(/ย้อน|ก่อนหน้า|←/.test(lbl))lastStepDir=-1;
    else if(/ถัดไป|ต่อไป|→/.test(lbl))lastStepDir=1;
  }
  /* #7 3D perspective flashcard flip */
  var fl=t.closest('.st-flash');
  if(fl&&ok()&&fl.animate&&!t.closest('button')){
    fl.animate([{transform:'perspective(900px) rotateY(0deg) scale(1)'},{transform:'perspective(900px) rotateY(14deg) scale(.985)',offset:.45},{transform:'perspective(900px) rotateY(0deg) scale(1)'}],{duration:320,easing:spr('snappy').easing});
  }
  /* #9 audio waveform on TTS click */
  var spk=t.closest('.ap-say,.gen-ex-spk,.wt-say,.gen-spk,.gen-mini-spk');
  if(spk)startWave(spk);
  /* #11 floating +1 on flashcard known */
  var flMark=t.closest('[data-act="call"][data-fn="studioFlashMark"]');
  if(flMark&&/known|จำได้/.test((flMark.getAttribute('data-arg')||'')+(flMark.textContent||''))){
    spawnFloat('+1 คำ ✓',true,{x:e.clientX,y:e.clientY});
  }
  /* #12 glider re-sync after tab click */
  if(t.closest('.ios-seg-btn,.gm-subtab,.gen-cat-tab')){setTimeout(function(){var app=D.getElementById('app');if(app)syncGliders(app)},16)}
  /* FLIP zoom capture */
  var c=t.closest(ZOOM);if(!c||c.closest('.tg-dockwrap'))return;
  var card=c.closest('.hm-next,.hm-row,.hm-tile,.st-card,.ex-card,.rr-feature')||c;
  from={r:card.getBoundingClientRect(),t:Date.now(),p:pg(),run:!!D.querySelector('.vault-view')};
},true);

/* #6 smooth accordion expand on <details> */
D.addEventListener('toggle',function(e){
  var det=e.target;if(!det||det.tagName!=='DETAILS'||!det.open||!ok())return;
  var kids=Array.prototype.slice.call(det.children).filter(function(c){return c.tagName!=='SUMMARY'});
  kids.forEach(function(k){
    if(k.animate)k.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:220,easing:spr('snappy').easing});
  });
},true);

function zoomIn(){
  if(!from||Date.now()-from.t>900){from=null;return}
  var app=D.getElementById('app');var target=app&&app.querySelector(':scope > .st-card, :scope > .lh-card, :scope > section, :scope > .vault-view, :scope > div');
  var changed=pg()!==from.p||(!from.run&&!!D.querySelector('#app > .vault-view'));if(!changed)return;
  var f=from;from=null;if(!target||!ok()||!target.animate)return;
  var r=target.getBoundingClientRect();if(!r.width||r.top>W.innerHeight)return;
  var sx=f.r.width/r.width,sy=Math.min(f.r.height/Math.max(r.height,1),1),dx=f.r.left-r.left,dy=f.r.top-r.top;
  var s=spr('smooth');target.style.transformOrigin='0 0';
  target.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+Math.max(sy,.35)+')',opacity:.35},{transform:'none',opacity:1}],{duration:s.ms,easing:s.easing});
}

/* #13 bottom sheet rubber-band + #14 tap-a-word popover morph */
var lastPop=null,lastChatOpen=false;
function onBody(){
  if(!ok())return;
  var pop=D.querySelector('.wt-pop');
  if(pop&&pop!==lastPop&&pop.animate){
    lastPop=pop;
    pop.animate([{opacity:0,transform:'scale(.9) translateY(8px)'},{opacity:1,transform:'none'}],{duration:220,easing:spr('snappy').easing});
  }else if(!pop)lastPop=null;
  var chat=D.getElementById('askAiDrawer');
  var open=!!(chat&&!chat.hidden);
  if(open&&!lastChatOpen&&chat.animate){
    chat.animate([{opacity:0,transform:'translateY(18px) scale(.95)'},{opacity:1,transform:'none'}],{duration:280,easing:spr('bouncy').easing});
  }
  lastChatOpen=open;
}

/* ---------- wiring (0 extra MutationObservers) ---------- */
var pend=false;
function run(){if(pend)return;pend=true;W.requestAnimationFrame(function(){pend=false;var app=D.getElementById('app');if(!app)return;
  try{app.querySelectorAll('.tg-sum').forEach(ring)}catch(e){}
  if(ok()){
    try{numbers(app)}catch(e){}
    try{bars(app)}catch(e){}
    try{goalRings(app)}catch(e){}
    try{decorateMarks(app)}catch(e){}
    try{questionSlide(app)}catch(e){}
    try{checkTimersAndSheen(app)}catch(e){}
  }
  try{syncGliders(app)}catch(e){}
  try{titleWatch()}catch(e){}
})}
function start(){var app=D.getElementById('app');if(!app)return;
  if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){
    W.TGAT1RenderBus.on(function(){if(from)zoomIn();run()});
    if(W.TGAT1RenderBus.onBody)W.TGAT1RenderBus.onBody(onBody);
  }else if(W.MutationObserver){
    new MutationObserver(function(ms){var top=false;for(var i=0;i<ms.length;i++){if(ms[i].target===app&&ms[i].addedNodes.length){top=true;break}}if(top)zoomIn();run()}).observe(app,{childList:true,subtree:true});
  }
  W.addEventListener('resize',function(){var a=D.getElementById('app');if(a)syncGliders(a)},{passive:true});
  run();
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
W.TGAT1Motion=Object.freeze({spawnFloat:spawnFloat,syncGliders:function(){var a=D.getElementById('app');if(a)syncGliders(a)},resetCombo:function(){combo=0}});
})();
