/* v53.2 real UI sounds (owner-approved item 7): Kenney "Interface Sounds" (CC0, sounds/LICENSE-kenney-interface-sounds.txt),
   resampled to 22 kHz mono WAV, 42 KB in total, precached for offline use.
   ok = right answer, bad = wrong answer (a soft low "bong", not an alarm), done = result screen, tap = dock.
   Follows the customization center's sound switch (data in tgat1_custom_v1 → P.sound); custom.js calls play() and falls
   back to its old tones if a file cannot play. Unlocked on the first touch (iOS/Android rule). */
(function(){
'use strict';
var D=document,W=window,AC=null,BUF={},LOADING=null,NAMES=['ok','bad','done','tap'],VOL={ok:.55,bad:.5,done:.5,tap:.25};
function enabled(){try{var c=JSON.parse(localStorage.getItem('tgat1_custom_v1')||'{}');return c.sound==='on'}catch(e){return false}}
function ctx(){if(!AC){var C=W.AudioContext||W.webkitAudioContext;if(!C)return null;AC=new C()}return AC}
function load(){
  if(LOADING)return LOADING;var c=ctx();if(!c)return Promise.resolve();
  LOADING=Promise.all(NAMES.map(function(n){return fetch('./sounds/'+n+'.wav').then(function(r){return r.arrayBuffer()}).then(function(b){return new Promise(function(res){c.decodeAudioData(b,function(d){BUF[n]=d;res()},function(){res()})})}).catch(function(){})}));
  return LOADING;
}
function play(name){
  if(!enabled())return false;var c=ctx();if(!c||!BUF[name]){load();return false}
  try{if(c.state==='suspended')c.resume();var s=c.createBufferSource(),g=c.createGain();g.gain.value=VOL[name]||.5;s.buffer=BUF[name];s.connect(g);g.connect(c.destination);s.start();return true}catch(e){return false}
}
function unlock(){var c=ctx();if(c&&c.state==='suspended')c.resume();load();D.removeEventListener('pointerdown',unlock,true)}
D.addEventListener('pointerdown',unlock,true);
D.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#tgDock [data-dk]'))play('tap')},true);
/* result screen */
var seen=new WeakSet();
function checkDone(){var app=D.getElementById('app');if(!app)return;var s=app.querySelector('.tg-sum,.rr-end');if(s&&!seen.has(s)){seen.add(s);setTimeout(function(){play('done')},250)}}
function watch(){if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(checkDone)}else{var app=D.getElementById('app');if(app&&W.MutationObserver)new MutationObserver(checkDone).observe(app,{childList:true,subtree:true})}checkDone()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',watch);else watch();
W.TGAT1Sound=Object.freeze({play:play,ready:function(){return load()}});
})();
