/* v50 layout helper (see layout.css): folds long explanations on the exam result page and adds a sticky bar
   (summary · missed items · next missed ↓ · open/close all). Presentation only; never touches exam data. */
(function(){
'use strict';
var D=document,W=window;
function topOffset(){var h=0;['.studio-header','.studio-topbar','#skTop .topbar'].forEach(function(s){var e=D.querySelector(s);if(e&&e.offsetParent!==null){var r=e.getBoundingClientRect();if(getComputedStyle(e).position==='sticky'||getComputedStyle(e).position==='fixed')h=Math.max(h,r.bottom)}});D.documentElement.style.setProperty('--lay-top',Math.round(h)+'px');return h}
function smooth(){return !(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches)&&D.documentElement.getAttribute('data-motion')!=='off'}
function go(el){if(!el)return;var y=el.getBoundingClientRect().top+W.scrollY-topOffset()-70;W.scrollTo({top:Math.max(0,y),behavior:smooth()?'smooth':'auto'})}
function result(){
  var view=D.querySelector('#app .vault-view');if(!view)return;var items=view.querySelectorAll('.vault-review');if(!items.length||view.classList.contains('lay-result'))return;
  view.classList.add('lay-result');
  items.forEach(function(it,i){var det=it.querySelector(':scope > .vault-feedback-detail');if(det&&!it.querySelector('.lay-fold')){var d=D.createElement('details');d.className='lay-fold';var s=D.createElement('summary');s.textContent='ดูเหตุผลและตัวเลือกที่ผิด';d.appendChild(s);det.parentNode.insertBefore(d,det);d.appendChild(det)}it.setAttribute('data-lay-i',i)});
  var box=items[0].parentNode;if(box&&!box.classList.contains('lay-review')){box.classList.add('lay-review');var list=D.createElement('div');list.className='lay-list';items.forEach(function(it){list.appendChild(it)});box.appendChild(list)}
  var bar=D.createElement('div');bar.className='lay-bar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','ทางลัดหน้าผลสอบ');
  var h2=box&&box.querySelector('h2'),m=h2&&/\((\d+)\)/.exec(h2.textContent),nMiss=m?+m[1]:items.length;bar.innerHTML='<b>ผลสอบ · ข้อที่พลาด '+nMiss+' ข้อ</b><button type="button" data-lay="top">↑ สรุปคะแนน</button><button type="button" data-lay="review">ข้อที่พลาด</button><button type="button" data-lay="all" aria-pressed="false">เปิดเหตุผลทั้งหมด</button><button type="button" data-lay="next">ข้อพลาดถัดไป ↓</button>';
  var head=view.querySelector(':scope > .vault-head');if(head&&head.nextSibling)view.insertBefore(bar,head.nextSibling);else view.insertBefore(bar,view.firstChild);
}
/* Learning Hub end-of-chapter result: same treatment (folded reasons, 2 columns when wide, bar with next-missed and continue) */
function hubResult(){
  var card=D.querySelector('#app .lh-card');if(!card||card.classList.contains('lay-hubres'))return;var ex=card.querySelectorAll('.lh-errgroup .lh-example');if(!ex.length)return;
  card.classList.add('lay-hubres','lay-result-hub');
  ex.forEach(function(it){it.classList.add('lay-item');var ps=it.querySelectorAll(':scope > p');var why=ps.length>=3?ps[ps.length-1]:null;if(why&&!it.querySelector('.lay-fold')){var d=D.createElement('details');d.className='lay-fold';var s=D.createElement('summary');s.textContent='ดูเหตุผล';d.appendChild(s);why.parentNode.insertBefore(d,why);d.appendChild(why)}});
  var go1=card.querySelector('.lh-actions .st-btn');var bar=D.createElement('div');bar.className='lay-bar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','ทางลัดหน้าผลแบบทดสอบ');
  bar.innerHTML='<b>ข้อที่พลาด '+ex.length+' ข้อ</b><button type="button" data-lay="all" aria-pressed="false">เปิดเหตุผลทั้งหมด</button><button type="button" data-lay="next">ข้อพลาดถัดไป ↓</button>';
  if(go1){var gb=D.createElement('button');gb.type='button';gb.setAttribute('data-lay','go');gb.textContent=(go1.textContent||'').trim()+' →';bar.appendChild(gb)}
  var h=card.querySelector('.lh-h');if(h)card.insertBefore(bar,h);else card.insertBefore(bar,card.firstChild);
}
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.lay-bar [data-lay]');if(!b)return;var k=b.getAttribute('data-lay');var hub=b.closest('.lay-hubres');
  if(hub){var its=[].slice.call(hub.querySelectorAll('.lay-item'));
    if(k==='go'){var g=hub.querySelector('.lh-actions .st-btn');if(g)g.click()}
    else if(k==='all'){var op=b.getAttribute('aria-pressed')!=='true';hub.querySelectorAll('.lay-fold').forEach(function(d){d.open=op});b.setAttribute('aria-pressed',String(op));b.textContent=op?'ปิดเหตุผลทั้งหมด':'เปิดเหตุผลทั้งหมด'}
    else if(k==='next'){var t0=topOffset()+90,nx0=null;for(var q=0;q<its.length;q++){if(its[q].getBoundingClientRect().top>t0+4){nx0=its[q];break}}if(!nx0)nx0=its[0];its.forEach(function(x){x.classList.remove('lay-current')});nx0.classList.add('lay-current');var fd=nx0.querySelector('.lay-fold');if(fd)fd.open=true;go(nx0)}
    return}
  var view=b.closest('.vault-view');if(!view)return;var items=[].slice.call(view.querySelectorAll('.vault-review'));
  if(k==='top')go(view);
  else if(k==='review')go(view.querySelector('.lay-review'));
  else if(k==='all'){var open=b.getAttribute('aria-pressed')!=='true';view.querySelectorAll('.lay-fold').forEach(function(d){d.open=open});b.setAttribute('aria-pressed',String(open));b.textContent=open?'ปิดเหตุผลทั้งหมด':'เปิดเหตุผลทั้งหมด'}
  else if(k==='next'){var t=topOffset()+90,nx=null;for(var i=0;i<items.length;i++){if(items[i].getBoundingClientRect().top>t+4){nx=items[i];break}}if(!nx)nx=items[0];items.forEach(function(x){x.classList.remove('lay-current')});nx.classList.add('lay-current');var f2=nx.querySelector('.lay-fold');if(f2)f2.open=true;go(nx)}
});
var pend=false;function run(){if(pend)return;pend=true;(W.requestAnimationFrame||setTimeout)(function(){pend=false;try{topOffset();result();hubResult()}catch(_){}})}
function start(){if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(run)}else{var app=D.getElementById('app');if(app&&W.MutationObserver)new MutationObserver(run).observe(app,{childList:true,subtree:true})}W.addEventListener('resize',run);run()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
})();
