/* v52 listen buttons where they were missing (found by tests/380-audio-buttons.mjs):
   - vocabulary flashcards (front: the word; after reveal: the word and each English example)
   - typed-recall cards after checking (the correct English word)
   Buttons carry data-tgat-audio-text, so the app's one shared speech handler (app.js, capture phase) plays them;
   no second speech path. The button sits next to the card, never inside the tappable card (no nested controls). */
(function(){
'use strict';
var D=document,W=window;
var SPK='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';
function en(s){return /[A-Za-z]{2,}/.test(String(s||''))}
function btn(text,label,cls){var b=D.createElement('button');b.type='button';b.className='ap-say'+(cls?' '+cls:'');b.setAttribute('data-tgat-audio-text',text);b.setAttribute('aria-label',label);b.title=label;b.innerHTML=SPK+(cls==='ap-say-big'?'<span>ฟังเสียง</span>':'');return b}
function wordNow(card){
  var d=card.querySelector('.v15-flash-detail strong');if(d&&en(d.textContent))return d.textContent.trim();
  var w=card.querySelector('.st-flash-word');if(w&&!w.querySelector('.st-flash-th')&&en(w.textContent))return w.textContent.trim();
  var r=card.querySelector('.v15-recall-result strong');if(r&&en(r.textContent))return r.textContent.trim();
  return '';
}
function decorate(){
  var app=D.getElementById('app');if(!app)return;
  app.querySelectorAll('.st-card').forEach(function(card){
    var flash=card.querySelector(':scope > .st-flash, :scope > .v15-recall-prompt');if(!flash)return;
    var w=wordNow(card),row=card.querySelector(':scope > .ap-row');
    if(!w){if(row)row.remove();return}
    if(row&&row.getAttribute('data-w')===w)return;
    if(row)row.remove();
    row=D.createElement('div');row.className='ap-row';row.setAttribute('data-w',w);row.appendChild(btn(w,'ฟังเสียงคำว่า '+w,'ap-say-big'));
    flash.parentNode.insertBefore(row,flash.nextSibling);
  });
  // English examples under each meaning (revealed flashcard)
  app.querySelectorAll('.v15-flash-detail p > span').forEach(function(sp){
    if(sp.nextElementSibling&&sp.nextElementSibling.classList.contains('ap-say'))return;var t=sp.textContent.trim();if(!en(t)||t.split(/\s+/).length<2)return;
    sp.parentNode.insertBefore(btn(t,'ฟังเสียงประโยคตัวอย่าง'),sp.nextSibling);
  });
}
var pend=false;function run(){if(pend)return;pend=true;(W.requestAnimationFrame||setTimeout)(function(){pend=false;try{decorate()}catch(e){}})}
function start(){var app=D.getElementById('app');if(app&&W.MutationObserver)new MutationObserver(run).observe(app,{childList:true,subtree:true});run()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
})();
