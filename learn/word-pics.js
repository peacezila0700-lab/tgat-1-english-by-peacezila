/* v52.1 pictures for concrete words (owner chose Microsoft Fluent Emoji 3D, MIT licence).
   Shown on vocabulary flashcards and on Learning Hub word cards; decorative (alt=""), the word is always in text. */
(function(){
'use strict';
var D=document,W=window;
function pic(w){var m=W.TGAT1_WORD_PICS;if(!m||!w)return null;w=String(w).trim().toLowerCase();return m[w]||null}
function img(code,cls){var i=D.createElement('img');i.className=cls||'wp-img';i.src='./pics/'+code+'.webp';i.alt='';i.width=cls?32:88;i.height=cls?32:88;i.decoding='async';i.loading='lazy';i.setAttribute('aria-hidden','true');i.draggable=false;return i}
function put(host,before,w,cls){
  if(!host)return;
  var sel=':scope > .'+(cls||'wp-img').split(' ')[0];
  var code=pic(w),cur=host.querySelector(sel);
  if(!code){if(cur)cur.remove();return}
  if(cur&&cur.getAttribute('src')==='./pics/'+code+'.webp')return;
  if(cur)cur.remove();host.insertBefore(img(code,cls),before||host.firstChild);
}
function decorate(){
  var app=D.getElementById('app');if(!app)return;
  app.querySelectorAll('.st-flash').forEach(function(f){
    var card=f.closest('.st-card')||f.parentElement,inner=f.firstElementChild||f;
    var d=card&&card.querySelector('.v15-flash-detail strong'),wEl=f.querySelector('.st-flash-word');
    var w=d?d.textContent:(wEl&&!wEl.querySelector('.st-flash-th')?wEl.textContent:'');put(inner,inner.firstChild,w)});
  app.querySelectorAll('h1.lh-word').forEach(function(h){put(h.parentElement,h,h.textContent.replace(/\s+/g,' ').trim())});
  app.querySelectorAll('.hc-g5-word h2,.ws-word').forEach(function(h){put(h.parentElement,h,h.textContent.replace(/\s+/g,' ').trim())});
  app.querySelectorAll('.st-word').forEach(function(btn){
    var b=btn.querySelector('b');if(!b)return;
    var w=b.textContent.replace(/[♥★]/g,'').trim();
    put(btn,btn.firstChild,w,'wp-mini');
  });
  var modal=D.querySelector('#studioModal .st-modal-box, .st-modal .st-modal-box');
  if(modal){
    var tEl=modal.querySelector('.st-title.u-fs-28');
    if(tEl)put(tEl.parentElement,tEl,tEl.textContent.trim());
  }
}
var pend=false;function run(){if(pend)return;pend=true;(W.requestAnimationFrame||setTimeout)(function(){pend=false;try{decorate()}catch(e){}})}
function start(){if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(run);if(W.TGAT1RenderBus.onBody)W.TGAT1RenderBus.onBody(run)}run()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
W.TGAT1WordPics=Object.freeze({of:pic,decorate:decorate});
})();
