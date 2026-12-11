/* v62 Real UI & Game SFX + Android Haptic Feedback (0 extra MutationObservers).
   - Plays Kenney WAV SFX (ok/bad/done/tap) with crisp Web Audio chime fallback + escalating combo chime.
   - Enabled by default for tactile game/quiz enjoyment; respects customization center sound='off'.
   - Fires subtle Android vibration (navigator.vibrate) on answer/combo/tap when enabled. */
(function(){
'use strict';
var D=document,W=window,H=D.documentElement,AC=null,BUF={},LOADING=null,NAMES=['ok','bad','done','tap'],VOL={ok:.5,bad:.45,done:.48,tap:.22},VOL_KEY='tgat1_sfx_vol_v1';
function getVolume(){
  try{
    var v=parseFloat(localStorage.getItem(VOL_KEY));
    if(Number.isFinite(v))return Math.max(0,Math.min(1,v));
  }catch(e){}
  return 0.7;
}
function setVolume(v){
  var n=Math.max(0,Math.min(1,Number(v)));
  if(!Number.isFinite(n))n=0.7;
  try{localStorage.setItem(VOL_KEY,String(Math.round(n*100)/100))}catch(e){}
  return n;
}
function enabled(){
  try{
    if(getVolume()<=0)return false;
    var raw=localStorage.getItem('tgat1_custom_v1');
    if(!raw)return true;
    var c=JSON.parse(raw);
    return c.sound!=='off';
  }catch(e){return true}
}
function hapticsOK(){return enabled()&&H.getAttribute('data-cz-fx')!=='off'&&typeof navigator!=='undefined'&&typeof navigator.vibrate==='function'}
function vibrate(pat){if(!hapticsOK())return false;try{return navigator.vibrate(pat)}catch(e){return false}}
function ctx(){if(!AC){var C=W.AudioContext||W.webkitAudioContext;if(!C)return null;AC=new C()}return AC}
function load(){
  if(LOADING)return LOADING;var c=ctx();if(!c)return Promise.resolve();
  LOADING=Promise.all(NAMES.map(function(n){return fetch('./sounds/'+n+'.wav').then(function(r){return r.arrayBuffer()}).then(function(b){return new Promise(function(res){c.decodeAudioData(b,function(d){BUF[n]=d;res()},function(){res()})})}).catch(function(){})}));
  return LOADING;
}
function synth(name){
  var c=ctx();if(!c)return false;
  var mv=getVolume();if(mv<=0)return false;
  try{
    if(c.state==='suspended')c.resume();
    var now=c.currentTime;
    var seq=name==='combo'?[[587,.0,.09],[784,.07,.11],[1046,.15,.16]]:
            name==='ok'?[[660,.0,.08],[880,.06,.11]]:
            name==='bad'?[[240,.0,.13]]:
            name==='done'?[[523,.0,.09],[659,.08,.09],[784,.16,.18]]:
            [[520,.0,.03]];
    seq.forEach(function(n){
      var o=c.createOscillator(),g=c.createGain();
      o.type=name==='bad'?'triangle':'sine';
      o.frequency.setValueAtTime(n[0],now+n[1]);
      g.gain.setValueAtTime(0.0001,now+n[1]);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001,(name==='tap'?0.05:0.14)*mv),now+n[1]+0.012);
      g.gain.exponentialRampToValueAtTime(0.0001,now+n[1]+n[2]);
      o.connect(g);g.connect(c.destination);
      o.start(now+n[1]);o.stop(now+n[1]+n[2]+0.02);
    });
    return true;
  }catch(e){return false}
}
function play(name){
  if(!enabled())return false;
  var mv=getVolume();
  if(name==='combo'){vibrate([16,28,26]);return synth('combo')}
  if(name==='ok')vibrate([16]);
  else if(name==='bad')vibrate([36]);
  else if(name==='done')vibrate([18,30,22]);
  else if(name==='tap')vibrate([8]);
  var c=ctx();
  if(!c||!BUF[name]){load();return synth(name)}
  try{
    if(c.state==='suspended')c.resume();
    var s=c.createBufferSource(),g=c.createGain();
    g.gain.value=(VOL[name]||.48)*mv;s.buffer=BUF[name];s.connect(g);g.connect(c.destination);s.start();
    return true;
  }catch(e){return synth(name)}
}
function unlock(){var c=ctx();if(c&&c.state==='suspended')c.resume();load();D.removeEventListener('pointerdown',unlock,true)}
D.addEventListener('pointerdown',unlock,true);
D.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#tgDock [data-dk],#tgQuickSearch,#tgFocusBtn'))play('tap')},true);

/* Auto-trigger SFX + haptics on graded answers, combos, and result screens */
var seen=new WeakSet(),streak=0,lastSoundAt=0;
var OK_SEL='.lh-opt.ok,.vault-option.ok,.opt.ok,.st-opt-btn.st-opt-ok,.hc-opt.is-ok,.ge-opt.is-correct,.gen-cloze-opt.is-ok,.gm-qcheck-opt.is-ok';
var BAD_SEL='.lh-opt.bad,.vault-option.bad,.opt.bad,.st-opt-btn.st-opt-bad,.hc-opt.is-bad,.ge-opt.is-wrong,.gen-cloze-opt.is-bad,.gm-qcheck-opt.is-bad';
function checkRender(){
  var app=D.getElementById('app');if(!app)return;
  var gotOk=false,gotBad=false;
  app.querySelectorAll(OK_SEL).forEach(function(el){if(!seen.has(el)){seen.add(el);gotOk=true}});
  app.querySelectorAll(BAD_SEL).forEach(function(el){if(!seen.has(el)){seen.add(el);gotBad=true}});
  var now=Date.now();
  if(gotOk&&!gotBad&&now-lastSoundAt>180){
    lastSoundAt=now;streak++;
    play(streak>=3&&(streak===3||streak===5||streak%5===0)?'combo':'ok');
  }else if(gotBad&&now-lastSoundAt>180){
    lastSoundAt=now;streak=0;play('bad');
  }
  var s=app.querySelector('.tg-sum,.rr-end');
  if(s&&!seen.has(s)){seen.add(s);streak=0;setTimeout(function(){play('done')},240)}
}
function watch(){
  if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(checkRender)}
  else{var app=D.getElementById('app');if(app&&W.MutationObserver)new MutationObserver(checkRender).observe(app,{childList:true,subtree:true})}
  checkRender();
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',watch);else watch();
W.TGAT1Sound=Object.freeze({play:play,vibrate:vibrate,getVolume:getVolume,setVolume:setVolume,ready:function(){return load()}});
})();
