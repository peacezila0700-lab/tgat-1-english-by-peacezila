/* v52.1 quiet iOS-style motion (owner-approved, 2 Dec 2026). One thing moves at a time, nothing loops,
   transform/opacity only, all off under reduced motion and when the customization center turns effects off.
   1. Result screens: the score fills a ring and counts up (Quick Play, Sprint, mock, category practice).
   2. Big numbers count up once when a page opens; progress bars fill from the left.
   3. A small floating title appears at the top once the page title scrolls away (tap = back to top).
   4. Tapping a card on the home screen "opens" the next page from that card (FLIP zoom, spring). */
(function(){
'use strict';
var D=document,W=window,H=D.documentElement;
function ok(){if(H.getAttribute('data-cz-fx')==='off'||H.getAttribute('data-motion')==='off')return false;return !(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches&&H.getAttribute('data-motion')!=='full')}
function spr(n){try{return W.TGAT1Shell.springs[n]}catch(e){return {ms:500,easing:'cubic-bezier(.2,.8,.2,1)'}}}
var done=new WeakSet();

/* ---------- 1. result ring ---------- */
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
  fill.animate([{strokeDashoffset:C},{strokeDashoffset:C*(1-pct)}],{duration:Math.max(g.ms,900),easing:g.easing,fill:'backwards',delay:120});
  var num=sc.firstChild;if(num&&num.nodeType===3)count(num,got,900,120);
  var pc=sum.querySelector('.tg-sum-pct');if(pc&&pc.animate)pc.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:spr('snappy').ms,easing:spr('snappy').easing,delay:700,fill:'backwards'});
}
function count(node,to,ms,delay){
  var fmt=function(v){return to>=1000?Math.round(v).toLocaleString('en-US'):String(Math.round(v))};
  var t0=null;node.nodeValue=fmt(0);
  setTimeout(function(){W.requestAnimationFrame(function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);node.nodeValue=fmt(to*e);if(k<1)W.requestAnimationFrame(step)})},delay||0);
}
/* ---------- 2. numbers + bars on page open ---------- */
var NUM='.st-kpi-value,.v15-kpi b,.ex-stat strong,.v14-kpi b,.tgat19-kpi b';
function numbers(root){
  root.querySelectorAll(NUM).forEach(function(el){if(done.has(el))return;done.add(el);if(el.children.length)return;var t=el.textContent.trim();if(!/^\d{1,3}(,\d{3})*$|^\d{1,6}$/.test(t))return;var v=+t.replace(/,/g,'');if(v<2)return;
    var n=el.firstChild;if(n&&n.nodeType===3)count(n,v,650,60)});
}
function bars(root){
  root.querySelectorAll('[style*="width"]').forEach(function(el){
    if(done.has(el))return;done.add(el);var p=el.parentElement;if(!p||el.children.length)return;
    if(!/%/.test(el.style.width))return;var ph=p.getBoundingClientRect().height;if(ph>16||ph<2)return;var w=parseFloat(el.style.width);if(!(w>0))return;
    el.style.transformOrigin='left center';var g=spr('gentle');el.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:Math.max(g.ms,700),easing:g.easing,delay:80,fill:'backwards'});
  });
}
/* ---------- 3. floating page title ---------- */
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
/* ---------- 4. card → page zoom ---------- */
var ZOOM='.hm-cta,.hm-row,.hm-tile,.hm-next,.rr-feature .st-btn,.vault-mode,.ex-card .st-btn';
function pg(){try{return typeof STUDIO_PAGE!=='undefined'?STUDIO_PAGE:''}catch(e){return ''}}
var from=null;
D.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest(ZOOM);if(!c||c.closest('.tg-dockwrap'))return;var card=c.closest('.hm-next,.hm-row,.hm-tile,.st-card,.ex-card,.rr-feature')||c;from={r:card.getBoundingClientRect(),t:Date.now(),p:pg(),run:!!D.querySelector('.vault-view')}},true);
function zoomIn(){
  if(!from||Date.now()-from.t>900){from=null;return}
  var app=D.getElementById('app');var target=app&&app.querySelector(':scope > .st-card, :scope > .lh-card, :scope > section, :scope > .vault-view, :scope > div');
  var changed=pg()!==from.p||(!from.run&&!!D.querySelector('#app > .vault-view'));if(!changed)return;
  var f=from;from=null;if(!target||!ok()||!target.animate)return;
  var r=target.getBoundingClientRect();if(!r.width||r.top>W.innerHeight)return;
  var sx=f.r.width/r.width,sy=Math.min(f.r.height/Math.max(r.height,1),1),dx=f.r.left-r.left,dy=f.r.top-r.top;
  var s=spr('smooth');
  target.style.transformOrigin='0 0';
  target.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+Math.max(sy,.35)+')',opacity:.35},{transform:'none',opacity:1}],{duration:s.ms,easing:s.easing});
}
/* ---------- wiring ---------- */
var pend=false;
function run(){if(pend)return;pend=true;W.requestAnimationFrame(function(){pend=false;var app=D.getElementById('app');if(!app)return;
  try{app.querySelectorAll('.tg-sum').forEach(ring)}catch(e){}
  if(ok()){try{numbers(app)}catch(e){}try{bars(app)}catch(e){}}
  try{titleWatch()}catch(e){}
})}
function start(){var app=D.getElementById('app');if(!app)return;
  if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(function(){if(from)zoomIn();run()})}
  else if(W.MutationObserver){new MutationObserver(function(ms){var top=false;for(var i=0;i<ms.length;i++){if(ms[i].target===app&&ms[i].addedNodes.length){top=true;break}}if(top)zoomIn();run()}).observe(app,{childList:true,subtree:true})}
  run()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
})();
