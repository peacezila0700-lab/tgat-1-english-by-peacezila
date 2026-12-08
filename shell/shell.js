/* v52 app shell, iOS-style (see qa/V51-RESEARCH + Apple research report, Dec 2026).
   1. Spring tokens: Apple's duration + bounce model sampled into CSS linear() (--spring-snappy/smooth/bouncy/gentle + -dur).
   2. Floating dock: one glass capsule at the bottom centre replaces the 103 top bar, the 101/102 top bar + tab bar
      and the old phone tab bar. No "you are here" highlight: a tap squishes the button, then the page changes.
   3. Press physics on tappable things (scale down on touch, spring back on release; cancelled when the finger scrolls).
   4. Page change: the new page settles in with a short spring (transform/opacity only).
   Presentation only; every button calls the same studioNav() the old menus called. Respects reduced motion and the
   customization center's effects switch. */
(function(){
'use strict';
var D=document,W=window,H=D.documentElement;

/* ---------- 1. springs ---------- */
function springToLinear(duration,bounce,points){
  points=points||40;var w=2*Math.PI/duration,z=1-bounce;
  function x(t){if(z<1){var wd=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*t)*(Math.cos(wd*t)+(z/Math.sqrt(1-z*z))*Math.sin(wd*t))}return 1-Math.exp(-w*t)*(1+w*t)}
  var settle=duration;for(var t=0,calm=0;t<5;t+=1/120){calm=Math.abs(1-x(t))<1e-3?calm+1/120:0;if(calm>=0.1){settle=t;break}}
  var pts=[];for(var i=0;i<=points;i++)pts.push(+x(settle*i/points).toFixed(4));
  return {easing:'linear('+pts.join(', ')+')',ms:Math.round(settle*1000)};
}
var SPR={};
(function(){var ok=W.CSS&&CSS.supports&&CSS.supports('animation-timing-function','linear(0, 1)');
  [['snappy',.35,.15],['smooth',.5,0],['bouncy',.5,.3],['gentle',.6,0],['squish',.45,.45]].forEach(function(s){
    var r=ok?springToLinear(s[1],s[2]):{easing:s[2]>0?'cubic-bezier(.34,1.4,.64,1)':'cubic-bezier(.2,.8,.2,1)',ms:Math.round(s[1]*1000)};
    SPR[s[0]]=r;H.style.setProperty('--spring-'+s[0],r.easing);H.style.setProperty('--spring-'+s[0]+'-dur',r.ms+'ms')})})();
function motionOK(){if(H.getAttribute('data-cz-fx')==='off'||H.getAttribute('data-motion')==='off')return false;
  return !(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches&&H.getAttribute('data-motion')!=='full')}

/* ---------- 2. dock (symmetrical center) + standalone quick-search beside Ask AI ---------- */
function ic(n){try{if(typeof W.TGIC==='function')return W.TGIC(n,'tg-dock-ic')}catch(e){}return ''}
var ITEMS=[
  ['home','house','หน้าแรก'],['hub','graduation-cap','เรียน'],['grammar','notebook-pen','แกรมมาร์'],['vocab','book','คำศัพท์'],['exam','clipboard-list','ข้อสอบ'],
  ['reading','newspaper','อ่าน'],['game','gamepad-2','เกม'],['analytics','bar-chart-3','สถิติ'],
  '|',['profile','user','โปรไฟล์'],['settings','settings','ตั้งค่า']];
var PAGE_ORDER={home:0,hub:1,grammar:2,vocab:3,exam:4,reading:5,game:6,analytics:7,profile:8,settings:9};
var PHONE_MAIN={home:1,hub:1,vocab:1,exam:1,game:1};
function btn(x,extra){return '<button type="button" class="tg-dk'+(extra||'')+'" data-dk="'+x[0]+'" aria-label="'+x[2]+'">'+ic(x[1])+'<span class="tg-dk-l">'+x[2]+'</span></button>'}
function build(){
  if(D.getElementById('tgDock'))return;
  var wrap=D.createElement('div');wrap.id='tgDock';wrap.className='tg-dockwrap';
  var main=ITEMS.map(function(x){if(x==='|')return '<span class="tg-dk-sep" aria-hidden="true"></span>';return btn(x,PHONE_MAIN[x[0]]?'':' tg-dk-wide')}).join('');
  var more=ITEMS.filter(function(x){return x!=='|'&&!PHONE_MAIN[x[0]]}).map(function(x){return btn(x,' tg-dk-row')}).join('');
  wrap.innerHTML='<nav class="tg-dock tg-glass" aria-label="เมนูหลัก">'+main+
    '<button type="button" class="tg-dk tg-dk-more" data-dk="more" aria-label="เมนูเพิ่มเติม" aria-expanded="false" aria-controls="tgDockMore"><span class="tg-dk-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="tg-dk-l">เพิ่มเติม</span></button></nav>'+
    '<div class="tg-dock-more tg-glass" id="tgDockMore" role="group" aria-label="เมนูเพิ่มเติม" hidden>'+more+'</div>';
  D.body.appendChild(wrap);
  /* standalone search magnifier + 1-tap Focus Mode button decoupled from bottom dock — sits neatly beside พี่ติว */
  if(!D.getElementById('tgQuickSearch')){
    var qs=D.createElement('button');qs.type='button';qs.id='tgQuickSearch';qs.className='tg-qsearch tg-glass';
    qs.setAttribute('data-dk','search');qs.setAttribute('aria-label','ค้นหาทั้งแอป (คำศัพท์ วลี บทเรียน บทอ่าน)');
    qs.setAttribute('title','ค้นหาคำศัพท์ / บทเรียน / บทอ่าน (Ctrl+K)');
    qs.innerHTML=ic('search')||'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>';
    D.body.appendChild(qs);
  }
  if(!D.getElementById('tgFocusBtn')){
    var fb=D.createElement('button');fb.type='button';fb.id='tgFocusBtn';fb.className='tg-qfocus tg-glass';
    fb.setAttribute('data-dk','focus');fb.setAttribute('aria-pressed','false');
    fb.setAttribute('aria-label','สลับโหมดโฟกัส (ซ่อน/แสดงแถบเมนูล่าง)');
    fb.setAttribute('title','โหมดโฟกัส: ซ่อน/แสดงแถบเมนูล่าง');
    fb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
    D.body.appendChild(fb);
  }
  var off=D.getElementById('studioOffline');if(off&&!off.closest('.tg-status')){var st=D.createElement('div');st.className='tg-status';st.appendChild(off);D.body.appendChild(st)}
  H.setAttribute('data-dock','1');
}
function moreOpen(open,kb){var m=D.getElementById('tgDockMore'),b=D.querySelector('#tgDock [data-dk="more"]');if(!m||!b)return;
  if(open===undefined)open=m.hidden;m.hidden=!open;b.setAttribute('aria-expanded',String(open));
  if(open&&motionOK())m.animate([{opacity:0,transform:'translateY(12px) scale(.92)'},{opacity:1,transform:'none'}],{duration:SPR.snappy.ms,easing:SPR.snappy.easing});
  if(open&&kb){var f=m.querySelector('button');if(f)f.focus()}}
function curPage(){try{return typeof STUDIO_PAGE!=='undefined'?STUDIO_PAGE:''}catch(e){return ''}}
var lastNavAt=0,lastPage='';
function navDir(fromP,toP){
  var a=PAGE_ORDER[fromP],b=PAGE_ORDER[toP];
  if(typeof a==='number'&&typeof b==='number'&&a!==b)return b>a?1:-1;
  return 0;
}
function settle(dir){
  var app=D.getElementById('app');try{W.scrollTo({top:0,behavior:'instant'})}catch(e){W.scrollTo(0,0)}
  if(!app||!motionOK()||H.getAttribute('data-cz-pagespring')==='off'||!app.animate)return;
  var now=Date.now();if(now-lastNavAt<60)return;lastNavAt=now;
  var dx=dir>0?20:(dir<0?-20:0),dy=dir===0?14:4;
  app.animate([{opacity:0,transform:'translate3d('+dx+'px,'+dy+'px,0) scale(.988)'},{opacity:1,transform:'none'}],{duration:SPR.smooth.ms,easing:SPR.smooth.easing});
}
function closeOverlays(except){
  if(except!=='more')moreOpen(false);
  if(except!=='ai'){try{if(W.TGAT1AskAI&&typeof W.TGAT1AskAI.close==='function')W.TGAT1AskAI.close()}catch(_){}}
  if(except!=='word'){try{var wp=D.querySelector('.wt-pop');if(wp)wp.remove()}catch(_){}}
}
function navigate(p){
  if(p==='focus'){toggleFocus();return}
  if(p==='search'){closeOverlays('search');try{W.studioSearchOpen()}catch(e){}return}
  closeOverlays('nav');
  var before=curPage();
  try{W.studioNav(p)}catch(e){return}
  setTimeout(function(){var now=curPage();if(now!==p)return;if(now!==before)settle(navDir(before,now));else{try{W.scrollTo({top:0,behavior:motionOK()?'smooth':'instant'})}catch(e){W.scrollTo(0,0)}}},0);
}
D.addEventListener('click',function(e){
  if(e.target&&e.target.closest&&e.target.closest('#askAiFab')){closeOverlays('ai');return}
  var b=e.target.closest&&e.target.closest('#tgDock [data-dk], #tgQuickSearch, #tgFocusBtn');
  if(!b){var m=D.getElementById('tgDockMore');if(m&&!m.hidden&&!(e.target.closest&&e.target.closest('#tgDockMore')))moreOpen(false);return}
  var p=b.getAttribute('data-dk');
  if(p==='more'){moreOpen(undefined,e.detail===0);return}
  moreOpen(false);navigate(p);
});
D.addEventListener('keydown',function(e){if(e.key==='Escape'){var m=D.getElementById('tgDockMore');if(m&&!m.hidden){moreOpen(false);var b=D.querySelector('#tgDock [data-dk="more"]');if(b)b.focus()}}});

/* ---------- 3. press physics ---------- */
var PRESS='#tgDock .tg-dk,#tgQuickSearch,#tgFocusBtn,#askAiFab,'+
  'html:not([data-skin]) #app :is(.st-btn,.lh-opt,.vault-option,.opt,.st-opt-btn,.gen-cloze-opt,.gm-qcheck-opt,button.st-card,.module-hero-action,.hm-cta,.hm-row,.hm-tile,.rr-opt,.ax-next,.st-word,.gt,.lh-btn,.hc-opt,.cz-preset,.cz-bg-btn,.cz-chip,.ios-seg-btn,.st-tab,.gm-subtab,.gen-cat-tab),'+
  'html[data-skin] #app :is(.hm-row,.hm-tile,.lh-opt,.rr-opt,.hc-opt,.vault-option,.st-opt-btn)';
var pressed=null;
function down(el,e){
  if(!motionOK()||!el.animate)return;
  var dock=el.classList.contains('tg-dk')||el.id==='tgQuickSearch'||el.id==='tgFocusBtn';
  if(!dock&&H.getAttribute('data-cz-pagespring')==='off')return;
  var sc=dock?.84:(el.offsetWidth>260?.982:.96);
  if(el.classList.contains('tg-dk')&&H.getAttribute('data-cz-bloom')!=='off'){var r=el.getBoundingClientRect();el.style.setProperty('--gx',(e.clientX-r.left)+'px');el.style.setProperty('--gy',(e.clientY-r.top)+'px');el.classList.remove('tg-glow');(W.requestAnimationFrame||setTimeout)(function(){el.classList.add('tg-glow')})}
  var a=el.animate([{transform:'scale(1)'},{transform:'scale('+sc+')'}],{duration:dock?115:85,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
  pressed={el:el,a:a,x:e.clientX,y:e.clientY,sc:sc,dock:dock};
}
function up(cancel){
  var p=pressed;if(!p)return;pressed=null;
  var s=p.dock?SPR.squish:SPR.bouncy;
  var from=p.a.effect&&p.a.effect.getComputedTiming?(1-(1-p.sc)*(p.a.effect.getComputedTiming().progress||1)):p.sc;
  p.a.cancel();
  var r=p.el.animate([{transform:'scale('+from+')'},{transform:'scale(1)'}],{duration:cancel?SPR.smooth.ms:s.ms,easing:cancel?SPR.smooth.easing:s.easing});
  r.onfinish=function(){p.el.classList.remove('tg-glow')};
}
D.addEventListener('pointerdown',function(e){if(e.button>0)return;var el=e.target.closest&&e.target.closest(PRESS);if(!el||el.disabled||el.getAttribute('aria-disabled')==='true')return;if(pressed)up(true);down(el,e)},{passive:true});
D.addEventListener('pointerup',function(){up(false)},{passive:true});
D.addEventListener('pointercancel',function(){up(true)},{passive:true});
D.addEventListener('pointermove',function(e){if(pressed&&Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)>10)up(true)},{passive:true});
W.addEventListener('scroll',function(){if(pressed)up(true)},{passive:true});

/* ---------- boot + focus mode + automatic directional route transition ---------- */
var hidden=false,manualFocus=false;
function mockLive(){try{return typeof VLT_RUN!=='undefined'&&!!VLT_RUN&&VLT_RUN.mode==='mock'}catch(e){return false}}
function setFocus(on){manualFocus=!!on;focusSync()}
function toggleFocus(){setFocus(!manualFocus);return manualFocus}
function syncFocusBtn(on){
  var fb=D.getElementById('tgFocusBtn');if(!fb)return;
  fb.classList.toggle('is-active',!!on);
  fb.setAttribute('aria-pressed',on?'true':'false');
  fb.setAttribute('title',on?'ออกจากโหมดโฟกัส (แสดงแถบล่าง)':'โหมดโฟกัส: ซ่อนแถบเมนูล่าง');
}
function focusSync(){var bar=D.querySelector('.vlt-dock.is-on');
  if(bar&&!mockLive()){try{if(typeof W.VLT_dockSync==='function')W.VLT_dockSync();else bar.classList.remove('is-on')}catch(e){bar.classList.remove('is-on')}bar=D.querySelector('.vlt-dock.is-on')}
  var on=!!bar||manualFocus;syncFocusBtn(on);if(on===hidden)return;hidden=on;var w=D.getElementById('tgDock');
  var anim=w&&w.animate&&motionOK();
  if(!on)H.removeAttribute('data-dock-hide');
  if(!anim){if(on)H.setAttribute('data-dock-hide','');return}
  var a=w.animate(on?[{transform:'translate(-50%,0)',opacity:1},{transform:'translate(-50%,140%)',opacity:0}]:[{transform:'translate(-50%,140%)',opacity:0},{transform:'translate(-50%,0)',opacity:1}],{duration:on?240:SPR.snappy.ms,easing:on?'cubic-bezier(.4,0,1,1)':SPR.snappy.easing});
  if(on){w.style.pointerEvents='none';a.onfinish=function(){w.style.pointerEvents='';if(hidden)H.setAttribute('data-dock-hide','')}}}
var fq=false;function focusLater(){if(fq)return;fq=true;(W.requestAnimationFrame||setTimeout)(function(){fq=false;focusSync()})}
function tint(){var p=curPage()||'home';if(H.getAttribute('data-tg-page')!==p){var prev=lastPage||H.getAttribute('data-tg-page')||'';H.setAttribute('data-tg-page',p);if(prev&&prev!==p)settle(navDir(prev,p));lastPage=p}}
function hookDockSync(){var ds=W.VLT_dockSync;if(typeof ds==='function'&&!ds.__tg){var w=function(){var r=ds.apply(this,arguments);focusLater();return r};w.__tg=1;W.VLT_dockSync=w}}
function start(){build();lastPage=curPage()||'home';H.setAttribute('data-tg-page',lastPage);hookDockSync();
  if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(function(){hookDockSync();focusLater()});if(W.TGAT1RenderBus.onBody)W.TGAT1RenderBus.onBody(focusLater)}
  else if(W.MutationObserver){new MutationObserver(focusLater).observe(D.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})}
  focusSync();
  var uc=W.studioUpdateChrome;if(typeof uc==='function'&&!uc.__tg){var w=function(){var r=uc.apply(this,arguments);tint();hookDockSync();focusLater();return r};w.__tg=1;w.__sk=uc.__sk;W.studioUpdateChrome=w}
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
W.TGAT1Shell=Object.freeze({spring:springToLinear,springs:SPR,more:moreOpen,settle:settle,setFocus:setFocus,toggleFocus:toggleFocus,isFocus:function(){return hidden},closeOverlays:closeOverlays});
})();
