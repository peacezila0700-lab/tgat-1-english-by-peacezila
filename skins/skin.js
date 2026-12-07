/* TGAT1 skins: 103 = Studio (default), 101 = Warm Paper.
   Only presentation changes: every page, lesson, game, score and setting is the same 103 code underneath,
   so switching skins never touches the learner's data.
   Storage: localStorage "tgat1_skin_v1" = "101" (absent = 103). */
(function(){
'use strict';
var D=document,W=window,KEY='tgat1_skin_v1',H=D.documentElement;
var SKINS=[{id:'103',name:'Studio',desc:'ขาวสะอาด เรียบ อ่านสบาย (ค่าเริ่มต้น)'},{id:'101',name:'Warm Paper',desc:'โทนกระดาษครีม ปุ่มน้ำตาลนูน เรียบง่าย'}];
function get(){try{var s=localStorage.getItem(KEY);return s==='101'?s:'103'}catch(e){return '103'}}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function cur(){try{return typeof STUDIO_PAGE!=='undefined'?STUDIO_PAGE:'home'}catch(e){return 'home'}}
function go(p){try{if(typeof W.studioNav==='function')W.studioNav(p)}catch(e){}}

/* ---------------- chrome: top bar + bottom nav for Warm Paper (101) */
var NAV=[['learn.html','hub','เรียน'],['vocab.html','vocab','คำศัพท์'],['quiz.html','exam','สนามสอบ'],['arcade.html','game','อาร์เคด'],['profile.html','profile','โปรไฟล์']];
var PAGE_OF={hub:'hub',vocab:'vocab',exam:'exam',game:'game',profile:'profile'};
function dark(){return H.getAttribute('data-theme')==='dark'}
function chrome(){
  var id=get();var t=D.getElementById('skTop'),n=D.getElementById('skNav');
  if(id==='103'){if(t)t.remove();if(n)n.remove();return}
  var top='<header class="topbar"><a class="brand" href="#" data-sk-home="1">TGAT1 English Studio</a>'+
    '<button type="button" class="btn alt sk-menu" data-sk-menu="1" aria-label="เปิดเมนูทั้งหมด">☰ เมนู</button></header>';
  var nav='<nav class="nav" aria-label="เมนูหลัก">'+NAV.map(function(x){return '<a href="'+x[0]+'" data-sk-nav="'+x[1]+'">'+x[2]+'</a>'}).join('')+'</nav>';
  if(!t){t=D.createElement('div');t.id='skTop';D.body.insertBefore(t,D.body.firstChild)}
  if(!n){n=D.createElement('div');n.id='skNav';D.body.appendChild(n)}
  t.className='skx sk-top';t.innerHTML=top;n.className='skx sk-navwrap';n.innerHTML=nav;active();
}
function active(){var p=cur();D.querySelectorAll('#skNav a').forEach(function(a){var on=a.getAttribute('data-sk-nav')===PAGE_OF[p];a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})}
D.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('[data-sk-nav],[data-sk-home],[data-sk-theme],[data-sk-menu],[data-sk-set],[data-sk-warm],[data-sk-go]');if(!a)return;
  if(a.hasAttribute('data-sk-nav')){e.preventDefault();go(a.getAttribute('data-sk-nav'))}
  else if(a.hasAttribute('data-sk-home')){e.preventDefault();go('home')}
  else if(a.hasAttribute('data-sk-theme')){try{var lt=localStorage.getItem('tgat1_custom_light_theme')||'daylight';W.TGAT1Prefs.setTheme(dark()?lt:'midnight')}catch(_){}chrome()}
  else if(a.hasAttribute('data-sk-menu')){var h=D.getElementById('studioHamburger');if(h)h.click()}
  else if(a.hasAttribute('data-sk-set')){set(a.getAttribute('data-sk-set'))}
  else if(a.hasAttribute('data-sk-go')){e.preventDefault();try{W.TGAT1Hub.continue()}catch(_){go('hub')}}
  else if(a.hasAttribute('data-sk-warm')){warmPick(a)}
},true);

/* ---------------- home slot (Warm Paper fallback home when TGAT1Home absent) */
var WARM=null;
function warmItem(){
  if(WARM)return WARM;var C=W.TGAT1_HUB_CURRICULUM;if(!C||!C.items)return null;
  var qr=C.items.filter(function(r){return /^Q: /.test(r[3])&&!r[4]});if(!qr.length)return null;
  var d=new Date(),k=(d.getFullYear()*372+d.getMonth()*31+d.getDate())%qr.length;var r=qr[k];
  WARM={stem:r[3],opts:r[5],ans:r[6],why:r[8]};return WARM;
}
function warmPick(b){
  var w=warmItem();if(!w)return;var box=b.closest('.sk-warm');if(!box||box.getAttribute('data-done'))return;box.setAttribute('data-done','1');
  var i=+b.getAttribute('data-sk-warm'),ok=i===w.ans;
  box.querySelectorAll('[data-sk-warm]').forEach(function(x){var j=+x.getAttribute('data-sk-warm');x.classList.add('is-done');if(j===w.ans)x.classList.add('sk-ok');else if(j===i)x.classList.add('sk-bad');x.setAttribute('aria-disabled','true')});
  var fb=box.querySelector('#fb');if(!fb)return;fb.setAttribute('data-state',ok?'ok':'bad');
  fb.innerHTML='<b>'+(ok?'ถูกต้อง!':'ยังไม่ถูก')+'</b><p>'+esc(w.why)+'</p>';
}
function homeHtml(){
  var na={};try{na=W.TGAT1Hub.nextAction()||{}}catch(e){}
  var chs=(W.TGAT1_PATH_DATA&&W.TGAT1_PATH_DATA.chapters)||[],total=chs.length||36;
  var u=Math.max(1,Math.min(total,+na.u||1));
  var w=warmItem();
  var warm=w?'<p>'+esc(w.stem)+'</p>'+w.opts.map(function(o,i){return '<button type="button" class="btn alt qopt" data-sk-warm="'+i+'">'+esc(o)+'</button>'}).join('')+'<div id="fb"></div>':'<p>ยังโหลดคำถามไม่เสร็จ</p>';
  return '<div class="sk-main"><section class="hero"><div class="card"><h1>เริ่มแบบไม่หลงทาง</h1><p>กดปุ่มเดียวแล้วไปด่านต่อทันที</p><a class="btn" href="#" data-sk-go="1">ลุยด่านต่อไป</a><p id="compact">ความคืบหน้า: บทที่ '+u+'/'+total+'</p></div><div class="card sk-warm"><h3>อุ่นเครื่อง 1 ข้อ</h3><div id="warm">'+warm+'</div></div></section></div>';
}
function decorate(){
  var id=get(),app=D.getElementById('app');if(!app)return;
  var old=app.querySelector(':scope > .sk-home');
  if(id==='103'||W.TGAT1Home||cur()!=='home'||!app.querySelector('.dash-home')){if(old)old.remove();app.classList.remove('sk-has-home');}
  else if(!old){var s=D.createElement('div');s.className='skx sk-home';s.innerHTML=homeHtml();app.insertBefore(s,app.firstChild);app.classList.add('sk-has-home')}
  var g=app.querySelector(':scope > .sk-arcade');
  if(id!=='103'&&cur()==='game'&&app.querySelector(':scope > .qt')){
    var chip=app.querySelector('.qt .chip'),combo=chip?chip.textContent.trim():'0';
    var html='<div class="card sk-gamehead"><h1>อาร์เคดคำศัพท์</h1><p>คอมโบ '+esc(combo)+'</p></div>';
    if(!g){g=D.createElement('div');g.className='skx sk-arcade';g.setAttribute('data-page','arcade');app.insertBefore(g,app.firstChild)}
    if(g.innerHTML!==html)g.innerHTML=html;
  }else if(g)g.remove();
  active();
}

/* ---------------- settings: skin picker */
function pickerHtml(){var c=get();return '<section class="st-card sk-picker" aria-labelledby="skPickH"><h2 id="skPickH" class="st-title" style="font-size:20px">หน้าตาแอป (สกิน)</h2><p class="st-subtitle">เปลี่ยนได้ตลอด ข้อมูลการเรียนทั้งหมดอยู่ครบ</p><div class="sk-choices" role="radiogroup" aria-label="เลือกสกิน">'+
  SKINS.map(function(s){return '<button type="button" role="radio" aria-checked="'+(s.id===c)+'" class="sk-choice sk-c'+s.id+'" data-sk-set="'+s.id+'"><span class="sk-sw" aria-hidden="true"><i></i><i></i><i></i></span><b>'+s.name+'</b><small>'+s.desc+'</small></button>'}).join('')+'</div></section>'}
function settingsHook(){var app=D.getElementById('app');if(W.TGAT1Custom||!app||cur()!=='settings'||app.querySelector('.sk-picker'))return;var d=D.createElement('div');d.innerHTML=pickerHtml();app.insertBefore(d.firstChild,app.firstChild)}
function set(id){
  id=id==='101'?id:'103';try{if(id==='103')localStorage.removeItem(KEY);else localStorage.setItem(KEY,id)}catch(e){}
  H.setAttribute('data-theme-swap','1');
  if(id==='103')H.removeAttribute('data-skin');else H.setAttribute('data-skin',id);
  void H.offsetHeight;
  (W.requestAnimationFrame||setTimeout)(function(){H.removeAttribute('data-theme-swap')},16);
  chrome();
  var p=cur();
  if(p==='settings'&&W.TGAT1Custom){
    D.querySelectorAll('.sk-choice[data-sk-set]').forEach(function(b){b.setAttribute('aria-checked',String(b.getAttribute('data-sk-set')===id))});
    decorate();
  }else{
    go(p);setTimeout(function(){decorate();var pk=D.querySelector('.sk-picker');if(pk){pk.outerHTML=pickerHtml()}else settingsHook()},0);
  }
}
var pending=false;
function onMut(){if(pending)return;pending=true;(W.requestAnimationFrame||setTimeout)(function(){pending=false;decorate();settingsHook()})}
function start(){chrome();if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(onMut)}else{var app=D.getElementById('app');if(app&&W.MutationObserver)new MutationObserver(onMut).observe(app,{childList:true,subtree:true})}
  var uc=W.studioUpdateChrome;if(typeof uc==='function'&&!uc.__sk){var w=function(){var r=uc.apply(this,arguments);onMut();return r};w.__sk=1;W.studioUpdateChrome=w}
  decorate();}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
W.TGAT1Skin=Object.freeze({get:get,set:set,list:function(){return SKINS.slice()},pickerHtml:pickerHtml});
})();
