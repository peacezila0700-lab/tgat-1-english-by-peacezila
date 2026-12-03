/* v52.1 pictures for concrete words (owner chose Microsoft Fluent Emoji 3D, MIT licence).
   Shown on vocabulary flashcards and on Learning Hub word cards; decorative (alt=""), the word is always in text. */
(function(){
'use strict';
var D=document,W=window;
function pic(w){var m=W.TGAT1_WORD_PICS;if(!m||!w)return null;w=String(w).trim().toLowerCase();return m[w]||null}
function img(code){var i=D.createElement('img');i.className='wp-img';i.src='./pics/'+code+'.webp';i.alt='';i.width=88;i.height=88;i.decoding='async';i.setAttribute('aria-hidden','true');i.draggable=false;return i}
function put(host,before,w){
  var code=pic(w),cur=host.querySelector(':scope > .wp-img');
  if(!code){if(cur)cur.remove();return}
  if(cur&&cur.getAttribute('src')==='./pics/'+code+'.webp')return;
  if(cur)cur.remove();host.insertBefore(img(code),before||host.firstChild);
}
function decorate(){
  var app=D.getElementById('app');if(!app)return;
  app.querySelectorAll('.st-flash').forEach(function(f){
    var card=f.closest('.st-card')||f.parentElement,inner=f.firstElementChild||f;
    var d=card&&card.querySelector('.v15-flash-detail strong'),wEl=f.querySelector('.st-flash-word');
    var w=d?d.textContent:(wEl&&!wEl.querySelector('.st-flash-th')?wEl.textContent:'');put(inner,inner.firstChild,w)});
  app.querySelectorAll('h1.lh-word').forEach(function(h){put(h.parentElement,h,h.textContent.replace(/\s+/g,' ').trim())});
}
var pend=false;function run(){if(pend)return;pend=true;(W.requestAnimationFrame||setTimeout)(function(){pend=false;try{decorate()}catch(e){}})}
function start(){var app=D.getElementById('app');if(app&&W.MutationObserver)new MutationObserver(run).observe(app,{childList:true,subtree:true});run()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
W.TGAT1WordPics=Object.freeze({of:pic});
})();
