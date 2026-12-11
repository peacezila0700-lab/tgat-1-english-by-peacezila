/* v56 customization center: iOS segmented Settings (Appearance, Reading & FX, AI Helper, Backup & Data)
   + True OLED Dark mode (data-oled="1") + Gemini free-tier model & key config.
   Stored in localStorage "tgat1_custom_v1" + existing keys (TGAT1Skin, TGAT1Prefs, TGAT1FX).
   Zero inline handlers; uses TGAT1RenderBus instead of adding extra MutationObservers. */
(function(){
'use strict';
var D=document,W=window,H=D.documentElement,KEY='tgat1_custom_v1';
var DEF={fontPx:17,density:'normal',mode:'light',accent:'theme',bgTone:'theme',bgCustom:'',cardTint:'default',auraStrength:'normal',fx:'on',ambient:'on',cardStagger:'on',buttonShimmer:'on',dockBloom:'on',progressPulse:'on',pageSpring:'on',confetti:'on',sound:'off',haptics:'off',fsrs:'on',readable:false,contrast:false,solid:false,big:false,dockStyle:'liquid',dockAlpha:22,dockFade:false};
var FX_KEYS=['ambient','cardStagger','buttonShimmer','dockBloom','progressPulse','pageSpring','confetti'];
var LIGHT_THEMES=['daylight','cream','sepia','lavender','noir','matcha'];
var ACCENTS=[['theme','ตามธีม'],['blue','Blue'],['teal','Academic Teal'],['indigo','Indigo'],['sage','Sage'],['amber','Amber'],['coral','Coral']];
var BG_TONES=[
  {id:'theme',label:'ตามธีม',hex:'',dark:false},
  {id:'ivory',label:'ครีมกระดาษ',hex:'#F7F3E8',dark:false},
  {id:'sakura',label:'ชมพูซากุระ',hex:'#FBF0F4',dark:false},
  {id:'sky',label:'ฟ้าหมอกเช้า',hex:'#EEF5FC',dark:false},
  {id:'mint',label:'เขียวมัทฉะอ่อน',hex:'#EDF6F0',dark:false},
  {id:'oat',label:'เบจโอ๊ตมีล',hex:'#F2ECE1',dark:false},
  {id:'lilac',label:'ม่วงลาเวนเดอร์',hex:'#F3EFFB',dark:false},
  {id:'peach',label:'พีชพาสเทล',hex:'#FDF2EC',dark:false},
  {id:'nord',label:'กรมท่า Nord',hex:'#161D2A',dark:true},
  {id:'forest',label:'เขียวมรกตมืด',hex:'#101C16',dark:true},
  {id:'plum',label:'ม่วงรัตติกาล',hex:'#1B1626',dark:true},
  {id:'espresso',label:'น้ำตาลเอสเพรสโซ',hex:'#1D1815',dark:true}
];
var activeTab='theme',swapSeq=0,syncing=false;

function isDarkHex(hex){
  var m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(String(hex||'').trim());
  if(!m)return false;
  var r=parseInt(m[1],16),g=parseInt(m[2],16),b=parseInt(m[3],16);
  return (0.299*r+0.587*g+0.114*b)<118;
}
function load(){var o={};try{o=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}var p={};for(var k in DEF)p[k]=(o[k]===undefined?DEF[k]:o[k]);
  if(o.fontPx===undefined){try{var pr=W.TGAT1Prefs&&W.TGAT1Prefs.get();if(pr&&pr.fontSize)p.fontPx=+pr.fontSize}catch(e){}}
  if(o.mode===undefined){try{var pr2=W.TGAT1Prefs&&W.TGAT1Prefs.get();if(pr2&&pr2.theme==='midnight')p.mode='dark';else if(pr2&&pr2.theme==='slate')p.mode='slate';else if(pr2&&pr2.theme==='dark-matcha')p.mode='dark-matcha'}catch(e){}}
  p.fontPx=Math.max(14,Math.min(24,Math.round(+p.fontPx||17)));
  if(['theme','blue','teal','indigo','sage','amber','coral'].indexOf(p.accent)<0)p.accent='theme';
  if(!BG_TONES.some(function(x){return x.id===p.bgTone})&&p.bgTone!=='custom')p.bgTone='theme';
  p.bgCustom=/^#[0-9a-f]{6}$/i.test(String(p.bgCustom||''))?String(p.bgCustom).toLowerCase():'';
  if(['default','pure','tinted','glass'].indexOf(p.cardTint)<0)p.cardTint='default';
  if(['off','soft','normal','vivid'].indexOf(p.auraStrength)<0)p.auraStrength='normal';
  if(['liquid','soft','solid'].indexOf(p.dockStyle)<0)p.dockStyle='liquid';
  var da=Number(p.dockAlpha);p.dockAlpha=Math.max(8,Math.min(75,Math.round(isFinite(da)?da:22)));
  p.dockFade=!!p.dockFade;
  return p}
function save(p){try{localStorage.setItem(KEY,JSON.stringify(p))}catch(e){}}
var MQ=W.matchMedia?W.matchMedia('(prefers-color-scheme: dark)'):null;
function wantDark(p){return p.mode==='dark'||p.mode==='slate'||p.mode==='dark-matcha'||p.mode==='oled'||(p.mode==='system'&&MQ&&MQ.matches)}
function attr(n,on,v){if(on)H.setAttribute(n,v===undefined?'1':v);else H.removeAttribute(n)}
function swapThemeFast(fn){
  var seq=++swapSeq;
  H.setAttribute('data-theme-swap','1');
  try{fn()}finally{
    var clear=function(){if(seq===swapSeq)H.removeAttribute('data-theme-swap')};
    if(W.requestAnimationFrame)W.requestAnimationFrame(function(){if(seq===swapSeq)W.requestAnimationFrame(clear)});
    else setTimeout(clear,16);
  }
}
function resolveBgHex(p){
  if(p.bgTone==='custom'&&/^#[0-9a-f]{6}$/i.test(p.bgCustom))return p.bgCustom;
  var found=BG_TONES.filter(function(x){return x.id===p.bgTone})[0];
  return (found&&found.hex)||'';
}
function apply(p){
  H.style.setProperty('--p-font-size',p.fontPx+'px');H.style.setProperty('--cz-fs',p.fontPx+'px');attr('data-cz-fs',p.fontPx!==17,String(p.fontPx));
  attr('data-cz-density',p.density!=='normal',p.density);attr('data-cz-readable',!!p.readable);attr('data-cz-contrast',!!p.contrast);attr('data-cz-solid',!!p.solid);attr('data-cz-big',!!p.big);
  attr('data-cz-accent',p.accent&&p.accent!=='theme',p.accent);
  var bgHex=resolveBgHex(p);
  if(bgHex){
    H.setAttribute('data-cz-bg',p.bgTone);
    H.style.setProperty('--cz-bg-hex',bgHex);
    H.style.setProperty('--tg-wall-base',bgHex);
    H.style.setProperty('--ui-bg',bgHex);
    H.style.setProperty('--c-bg',bgHex);
    H.style.setProperty('--tp-paper',bgHex);
  }else{
    H.removeAttribute('data-cz-bg');
    var rm=function(k){if(H.style&&H.style.removeProperty)H.style.removeProperty(k);else if(H.style&&H.style.setProperty)H.style.setProperty(k,'')};
    rm('--cz-bg-hex');rm('--tg-wall-base');rm('--ui-bg');rm('--c-bg');rm('--tp-paper');
  }
  attr('data-cz-card',p.cardTint&&p.cardTint!=='default',p.cardTint);
  attr('data-cz-aura',p.auraStrength&&p.auraStrength!=='normal',p.auraStrength);
  var offAll=(p.fx==='off'||p.auraStrength==='off');
  attr('data-cz-fx',p.fx==='off','off');
  attr('data-cz-ambient',true,(offAll||p.ambient==='off')?'off':'on');
  attr('data-cz-stagger',true,(p.fx==='off'||p.cardStagger==='off')?'off':'on');
  attr('data-cz-shimmer',true,(p.fx==='off'||p.buttonShimmer==='off')?'off':'on');
  attr('data-cz-bloom',true,(p.fx==='off'||p.dockBloom==='off')?'off':'on');
  attr('data-cz-prog',true,(p.fx==='off'||p.progressPulse==='off')?'off':'on');
  attr('data-cz-pagespring',true,(p.fx==='off'||p.pageSpring==='off')?'off':'on');
  attr('data-cz-confetti',p.fx==='off'||p.confetti==='off','off');
  attr('data-oled',p.mode==='oled','1');
  attr('data-dock-style',true,p.dockStyle||'liquid');
  attr('data-dock-fade',!!p.dockFade);
  H.style.setProperty('--tg-dock-alpha',(Math.max(8,Math.min(75,+p.dockAlpha||22))/100).toFixed(2));
  if(!syncing){
    try{var pr=W.TGAT1Prefs&&W.TGAT1Prefs.get();if(pr){var dark=wantDark(p);var light=(function(){try{var l=localStorage.getItem('tgat1_custom_light_theme');return LIGHT_THEMES.indexOf(l)>=0?l:'daylight'}catch(e){return 'daylight'}})();var targetTheme=dark?(p.mode==='dark-matcha'?'dark-matcha':(p.mode==='slate'?'slate':'midnight')):light;if(pr.theme!==targetTheme){syncing=true;try{W.TGAT1Prefs.setTheme(targetTheme)}finally{syncing=false}}}}catch(e){syncing=false}
  }
  try{if(W.TGAT1FX&&p.fx==='off'&&W.TGAT1FX.motion()!=='off')W.TGAT1FX.setMotion('off');if(W.TGAT1Prefs&&p.fx==='off'){var pr3=W.TGAT1Prefs.get();if(pr3.animSpeed!=='0s')W.TGAT1Prefs.setAnimSpeed('0s')}}catch(e){}
}
var P=load();apply(P);
if(MQ&&MQ.addEventListener)MQ.addEventListener('change',function(){if(P.mode==='system'){swapThemeFast(function(){apply(P)});syncUi()}});
function set(k,v){
  P[k]=v;
  if(k==='bgTone'){
    var bt=BG_TONES.filter(function(x){return x.id===v})[0];
    if(bt&&bt.hex){
      if(bt.dark&&!wantDark(P))P.mode='slate';
      else if(!bt.dark&&wantDark(P))P.mode='light';
    }
  }
  if(FX_KEYS.indexOf(k)>=0&&v==='on'&&P.fx==='off'){P.fx='on';v='on'}
  if(P.fx==='on'){try{if(W.TGAT1FX&&W.TGAT1FX.motion()==='off')W.TGAT1FX.setMotion('');if(W.TGAT1Prefs&&W.TGAT1Prefs.get().animSpeed==='0s')W.TGAT1Prefs.setAnimSpeed('0.25s')}catch(e){}}
  if(k==='fontPx'){try{if(W.TGAT1Prefs&&[15,17,19].indexOf(+v)>=0)W.TGAT1Prefs.setFontSize(+v)}catch(e){}}
  if(k==='sound'||k==='haptics')watchAnswers();
  save(P);
  if(k==='mode'||k==='accent'||k==='bgTone'||k==='bgCustom'||k==='cardTint'){swapThemeFast(function(){apply(P)})}else{apply(P)}
  syncUi();
}
function setAllFx(on){
  var v=on?'on':'off';
  P.fx=v;
  for(var i=0;i<FX_KEYS.length;i++)P[FX_KEYS[i]]=v;
  try{
    if(W.TGAT1FX)W.TGAT1FX.setMotion(on?'full':'off');
    if(W.TGAT1Prefs)W.TGAT1Prefs.setAnimSpeed(on?'0.25s':'0s');
  }catch(e){}
  save(P);apply(P);syncUi();
}

/* ---- sound + haptics on answer (WebAudio tones, no files) ---- */
var AC=null;function tone(ok){if(P.sound!=='on')return;try{if(W.TGAT1Sound&&W.TGAT1Sound.play(ok?'ok':'bad'))return}catch(e){}try{AC=AC||new (W.AudioContext||W.webkitAudioContext)();var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.connect(g);g.connect(AC.destination);
  if(ok){o.frequency.setValueAtTime(660,t);o.frequency.setValueAtTime(880,t+.08)}else{o.frequency.setValueAtTime(240,t);o.frequency.setValueAtTime(200,t+.1)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.start(t);o.stop(t+.24)}catch(e){}}
function buzz(ok){if(P.haptics!=='on'||!navigator.vibrate)return;try{navigator.vibrate(ok?12:[18,40,18])}catch(e){}}
var OKC=/(^|\s)(ok|correct|is-correct|good)(\s|$)/,BADC=/(^|\s)(bad|wrong|is-wrong|no)(\s|$)/,last=0,ansWatching=false;
function watchAnswers(){if(ansWatching||(P.sound!=='on'&&P.haptics!=='on'))return;var app=D.getElementById('app');if(!app||!W.MutationObserver)return;ansWatching=true;new MutationObserver(function(ms){if(P.sound!=='on'&&P.haptics!=='on')return;var ok=null;
  for(var i=0;i<ms.length;i++){var m=ms[i],e=m.target;if(m.type!=='attributes'||!e.classList)continue;if(!e.matches('.lh-opt,.vault-option,.opt,.qopt,.lh-fb'))continue;var c=e.className,o=m.oldValue||'';
    if(OKC.test(c)&&!OKC.test(o))ok=ok===null?true:ok;else if(BADC.test(c)&&!BADC.test(o))ok=false}
  if(ok!==null&&Date.now()-last>250){last=Date.now();tone(ok);buzz(ok)}}).observe(app,{subtree:true,attributes:true,attributeFilter:['class'],attributeOldValue:true});
  new MutationObserver(function(ms){if(P.sound!=='on'&&P.haptics!=='on')return;for(var i=0;i<ms.length;i++){var ad=ms[i].addedNodes;for(var j=0;j<ad.length;j++){var n=ad[j];if(!n.querySelector)continue;var fb=n.matches&&n.matches('.lh-fb')?n:n.querySelector('.lh-fb');if(fb&&Date.now()-last>250){last=Date.now();var g=fb.classList.contains('good');tone(g);buzz(g);return}}}}).observe(app,{childList:true,subtree:true})}

/* ---- panel ---- */
function chip(k,v,label){return '<button type="button" class="cz-chip" data-cz="'+k+'" data-v="'+v+'" aria-pressed="'+(String(P[k])===String(v))+'">'+label+'</button>'}
function sw(k,label,desc){return '<label class="cz-sw"><span><b>'+label+'</b>'+(desc?'<br><small>'+desc+'</small>':'')+'</span><input type="checkbox" data-cz-sw="'+k+'" '+((P[k]===true||P[k]==='on')?'checked':'')+'></label>'}

function getGemKey(){try{return (localStorage.getItem('tgat1_gemini_key_v1')||'').trim()}catch(e){return ''}}
function setGemKey(v){try{var k=String(v||'').trim();if(k)localStorage.setItem('tgat1_gemini_key_v1',k);else localStorage.removeItem('tgat1_gemini_key_v1')}catch(e){}}
var gemTestBusy=false;
function gemModelList(){try{if(W.TGAT1AskAI&&W.TGAT1AskAI.models&&W.TGAT1AskAI.models.length)return W.TGAT1AskAI.models}catch(e){}
  return [{id:'gemini-3.1-flash-lite',label:'Gemini 3.1 Flash-Lite (เร็วมาก · ฟรี 500/วัน)'},{id:'gemini-3.5-flash-lite',label:'Gemini 3.5 Flash-Lite (เร็วมาก · ฟรี 500/วัน)'},{id:'gemma-3-12b-it',label:'Gemma 3 12B (แนะนำ · ไทยลื่น · ฟรี 14,400/วัน)'},{id:'gemma-3-27b-it',label:'Gemma 3 27B (ละเอียด+อ่านภาพ · ฟรี 14,400/วัน)'},{id:'gemma-3-4b-it',label:'Gemma 3 4B (เบาสุด · ฟรี 14,400 ครั้ง/วัน)'},{id:'gemini-3.8-flash',label:'Gemini 3.8 Flash (คิดลึก · ฟรี 20/วัน)'},{id:'gemini-4-hydrogen',label:'Gemini 4 Hydrogen (คิดลึก · ฟรี 20/วัน)'}]}
function getGemModel(){var list=gemModelList();try{if(W.TGAT1AskAI&&typeof W.TGAT1AskAI.getModel==='function')return W.TGAT1AskAI.getModel();var m=(localStorage.getItem('tgat1_gemini_model_v1')||'').trim();if(m&&list.some(function(x){return x.id===m}))return m}catch(e){}return list[0].id}
function setGemModel(v){try{localStorage.setItem('tgat1_gemini_model_v1',String(v||gemModelList()[0].id))}catch(e){}}

function geminiSection(){
  var has=!!getGemKey(),m=getGemModel(),mods=gemModelList();
  return '<div class="cz-sec cz-sec-wide" id="czGemSection"><b>พี่ติวประจำแอป (เชื่อมต่อ Google AI Studio · ฟรี)</b>'+
    '<p class="cz-note" style="margin:4px 0 10px">'+(has?'✓ บันทึกคีย์ไว้ในเครื่องนี้แล้ว · เลือกโมเดลเบาพิเศษ (Gemma 3 4B/12B ฟรี 14,400 ครั้ง/วัน หรือ Flash-Lite ปิดโหมดคิดวน) เพื่อตอบไวที่สุด + ค้นดิก/เว็บฟรีเสริมให้แม่นยำ':'วางคีย์ Google AI Studio Free (AIza... หรือ AQ...) ครั้งเดียวที่นี่ รองรับโมเดลเบาสุดอย่าง Gemma 3 4B/12B (ฟรี 14,400 ครั้ง/วัน) และ Flash-Lite (เก็บเฉพาะในเครื่องนี้)')+'</p>'+
    '<label class="cz-field-lbl" for="czGemModelSel">เลือกรูปแบบการตอบ (สลับได้ทันทีในหน้าต่างแชทด้วย)</label>'+
    '<div class="cz-row" style="margin-bottom:10px"><select id="czGemModelSel" class="askai-sel" data-cz-gem-model="1" aria-label="เลือกโมเดล Gemini">'+mods.map(function(x){return '<option value="'+x.id+'"'+(m===x.id?' selected':'')+'>'+x.label+'</option>'}).join('')+'</select></div>'+
    '<label class="cz-field-lbl" for="czGemKeyIn">API Key จาก Google AI Studio</label>'+
    '<div class="cz-row" style="gap:6px"><input type="password" class="askai-in" id="czGemKeyIn" autocomplete="off" placeholder="'+(has?'วางคีย์ใหม่เพื่อเปลี่ยน (ของเดิมยังอยู่)':'วางคีย์ AIza... หรือ AQ... ที่นี่')+'" style="flex:1;min-width:160px">'+
    '<button type="button" class="cz-chip" data-cz-gem-save="1">บันทึกคีย์</button>'+
    (has?'<button type="button" class="cz-chip" data-cz-gem-test="1">ทดสอบ</button><button type="button" class="cz-chip" data-cz-gem-clear="1">ลบคีย์</button>':'')+
    '</div><p class="cz-note" id="czGemStatus" aria-live="polite" style="margin-top:8px"></p></div>';
}

function curLightTheme(){
  try{var pr=W.TGAT1Prefs&&W.TGAT1Prefs.get();if(pr&&LIGHT_THEMES.indexOf(pr.theme)>=0)return pr.theme}catch(e){}
  try{var s=localStorage.getItem('tgat1_custom_light_theme');if(s&&LIGHT_THEMES.indexOf(s)>=0)return s}catch(e){}
  return 'daylight';
}

var QUICK_PRESETS=[
  {id:'daylight',label:'Daylight',sub:'กระดาษขาวใส',mode:'light',light:'daylight',swatch:'cz-sw-day'},
  {id:'cream',label:'Cream',sub:'ถนอมสายตา',mode:'light',light:'cream',swatch:'cz-sw-cream'},
  {id:'matcha',label:'Matcha',sub:'เขียวสบายตา',mode:'light',light:'matcha',swatch:'cz-sw-matcha'},
  {id:'slate',label:'Slate',sub:'มืดนุ่มอ่านดึก',mode:'slate',light:null,swatch:'cz-sw-slate'},
  {id:'oled',label:'OLED',sub:'ดำสนิทประหยัดจอ',mode:'oled',light:null,swatch:'cz-sw-oled'}
];
function activePresetId(){
  if(P.bgTone&&P.bgTone!=='theme')return '';
  if(P.mode==='oled')return 'oled';
  if(P.mode==='slate')return 'slate';
  if(P.mode==='light'){var l=curLightTheme();if(l==='cream'||l==='matcha'||l==='daylight')return l}
  return '';
}
function quickPresetsHtml(){
  var curId=activePresetId();
  return '<div class="cz-sec cz-sec-wide"><b>เลือกโทนการอ่านด่วน (แตะครั้งเดียว)</b><div class="cz-presets">'+QUICK_PRESETS.map(function(pr){
    return '<button type="button" class="cz-preset" data-cz-preset="'+pr.id+'" aria-pressed="'+(curId===pr.id)+'"><i class="cz-dot '+pr.swatch+'" aria-hidden="true"></i><b>'+pr.label+'</b><small>'+pr.sub+'</small></button>';
  }).join('')+'</div></div>';
}

function bgStudioHtml(){
  var curHex=resolveBgHex(P)||(wantDark(P)?'#161b22':'#f5f6f8');
  return '<div class="cz-sec cz-sec-wide" id="czBgStudio"><b>ปรับสีพื้นหลัง &amp; โทนการ์ดตามใจชอบ</b>'+
    '<div class="cz-bg-swatches" role="group" aria-label="เลือกสีพื้นหลัง">'+
      BG_TONES.map(function(b){
        var on=(P.bgTone===b.id);
        var swStyle=b.hex?' style="--sw:'+b.hex+'"':'';
        return '<button type="button" class="cz-bg-btn" data-cz="bgTone" data-v="'+b.id+'" aria-pressed="'+on+'"><i class="cz-bg-dot'+(b.id==='theme'?' is-auto':'')+'"'+swStyle+' aria-hidden="true"></i><span>'+b.label+'</span></button>';
      }).join('')+
      '<label class="cz-bg-btn cz-bg-picker'+(P.bgTone==='custom'?' is-custom':'')+'" aria-label="เลือกสีพื้นหลังอิสระ"><input type="color" id="czBgColorIn" data-cz-bgcolor="1" value="'+curHex+'"><i class="cz-bg-dot is-rainbow" aria-hidden="true"></i><span>กำหนดสีเอง</span></label>'+
    '</div>'+
    '<div class="cz-subrow"><span class="cz-sublbl">พื้นผิวการ์ด:</span><div class="cz-row">'+
      chip('cardTint','default','มาตรฐาน')+
      chip('cardTint','pure','ขาว/ดำคมชัด')+
      chip('cardTint','tinted','ย้อมสีตามพื้นหลัง')+
      chip('cardTint','glass','โปร่งแสงละมุน')+
    '</div></div>'+
    '<div class="cz-subrow"><span class="cz-sublbl">แสงออร่าพื้นหลัง:</span><div class="cz-row">'+
      chip('auraStrength','off','ปิดเรียบ')+
      chip('auraStrength','soft','บางเบา')+
      chip('auraStrength','normal','สมดุล')+
      chip('auraStrength','vivid','สดใส')+
    '</div></div>'+
    '<div class="cz-subrow"><span class="cz-sublbl">สูตรธีมส่วนตัว:</span><div class="cz-row">'+
      '<button type="button" class="cz-chip" data-cz-save-mytheme="1">★ บันทึกโทนของฉัน</button>'+
      (hasSavedMyTheme()?'<button type="button" class="cz-chip" data-cz-load-mytheme="1">ใช้โทนที่บันทึกไว้</button>':'')+
    '</div></div>'+
  '</div>';
}

function hasSavedMyTheme(){try{return !!localStorage.getItem('tgat1_my_custom_theme_v1')}catch(e){return false}}
function colourThemes(){var cur=curLightTheme();var darkNow=(P.mode==='dark'||P.mode==='slate'||P.mode==='dark-matcha'||P.mode==='oled');var T=[['daylight','Daylight Paper'],['cream','Apple Books Cream'],['sepia','Sepia Cream'],['lavender','Soft Lavender'],['noir','Noir Minimal'],['matcha','Matcha Focus']];
  return '<div class="cz-sec"><b>โทนสีสว่าง &amp; สีเน้นปุ่ม</b><div class="cz-row">'+T.map(function(t){return '<button type="button" class="cz-chip" data-cz-light="'+t[0]+'" aria-pressed="'+(!darkNow&&cur===t[0])+'">'+t[1]+'</button>'}).join('')+'</div><b style="margin-top:12px">สีเน้นปุ่มและแถบหลัก</b><div class="cz-row">'+ACCENTS.map(function(a){return '<button type="button" class="cz-chip" data-cz="accent" data-v="'+a[0]+'" data-cz-acc="'+a[0]+'" aria-pressed="'+(P.accent===a[0])+'">'+a[1]+'</button>'}).join('')+'</div><p class="cz-note">แนะนำโทนกระดาษครีมอุ่นสำหรับอ่านบทความยาวๆ หรือเลือกสีเน้นที่สบายตาที่สุด</p></div>'}

function segTabsHtml(){
  var tabs=[['theme','หน้าตา & ธีม'],['read','การอ่าน & เสียง'],['ai','พี่ติว'],['data','สำรอง']];
  return '<div class="ios-seg cz-seg" role="tablist" aria-label="หมวดตั้งค่า">'+tabs.map(function(t){
    var on=activeTab===t[0];
    return '<button type="button" role="tab" class="ios-seg-btn'+(on?' is-active':'')+'" aria-selected="'+on+'" data-cz-tab="'+t[0]+'">'+t[1]+'</button>';
  }).join('')+'</div>';
}

function html(){
  var skin=(W.TGAT1Skin&&W.TGAT1Skin.pickerHtml)?W.TGAT1Skin.pickerHtml():'';
  var curMot='';try{curMot=W.TGAT1FX.motion()}catch(e){}
  return '<section class="st-card cz-panel" id="czPanel" aria-labelledby="czH">'+
    '<div class="cz-head"><div><h2 id="czH" class="st-title" style="font-size:22px">ตั้งค่าและการปรับแต่ง</h2><p class="st-subtitle">ทุกค่าจำไว้ในเครื่องนี้ เปลี่ยนเมื่อไรก็ได้ ข้อมูลการเรียนไม่หาย</p></div></div>'+
    segTabsHtml()+
    '<div class="cz-pane" data-cz-pane="theme"'+(activeTab==='theme'?'':' hidden')+'>'+
      '<div class="cz-grid">'+
        quickPresetsHtml()+
        bgStudioHtml()+
        '<div class="cz-sec"><b>ขนาดตัวอักษร: <span id="czFsV">'+P.fontPx+'</span> px</b><div class="cz-range"><span aria-hidden="true" style="font-size:13px">ก</span><input type="range" min="14" max="24" step="1" value="'+P.fontPx+'" data-cz-range="fontPx" aria-label="ขนาดตัวอักษร"><span aria-hidden="true" style="font-size:22px">ก</span></div><div class="cz-prev">ตัวอย่าง: The library lends small packets of seeds to its members. · ห้องสมุดให้ยืมเมล็ดพันธุ์</div></div>'+
        '<div class="cz-sec"><b>ความหนาแน่นของหน้าจอ</b><div class="cz-row">'+chip('density','compact','กระชับ (เลื่อนน้อย)')+chip('density','normal','ปกติ')+chip('density','comfy','โปร่ง')+'</div></div>'+
      '</div>'+
      '<details class="hc-tools" style="margin-top:12px"><summary>ปรับแต่งโหมดสี สีเน้น สกิน และแถบแท็บล่างเพิ่มเติม</summary><div class="cz-grid" style="margin-top:10px">'+
        skin+
        '<div class="cz-sec"><b>โหมดสีละเอียด</b><div class="cz-row">'+chip('mode','light','สว่าง')+chip('mode','slate','มืดนุ่ม (Slate)')+chip('mode','dark','มืด (Midnight)')+chip('mode','dark-matcha','มืด Matcha')+chip('mode','oled','ดำ OLED')+chip('mode','system','ตามเครื่อง')+'</div><p class="cz-note">มืดนุ่มลดแสงตัดจัดตอนอ่านดึก · ดำ OLED ใช้พื้นดำสนิท · มืด Matcha โทนธรรมชาติสบายตา</p></div>'+
        colourThemes()+
        '<div class="cz-sec cz-sec-wide" id="czDockSection"><b>แถบแท็บล่าง (Liquid Glass)</b>'+
          '<div class="cz-row" style="margin-bottom:10px">'+chip('dockStyle','liquid','ใสไร้ขอบ')+chip('dockStyle','soft','กระจกฝ้ามีขอบ')+chip('dockStyle','solid','ทึบคมชัด')+'</div>'+
          '<label class="cz-field-lbl" for="czDkAlphaRange">ความเข้มกระจก: <span id="czDkAlphaV">'+P.dockAlpha+'</span>%</label>'+
          '<div class="cz-range" style="margin-bottom:6px"><span aria-hidden="true" style="font-size:12px;opacity:.75">ใสสุด</span><input id="czDkAlphaRange" type="range" min="8" max="75" step="1" value="'+P.dockAlpha+'" data-cz-range="dockAlpha" aria-label="ความเข้มกระจกแถบแท็บล่าง"><span aria-hidden="true" style="font-size:12px;opacity:.75">เข้ม</span></div>'+
          sw('dockFade','แผ่นเบลอขอบล่างจอ','เพิ่มแถบเบลอไล่ระดับใต้แท็บล่าง (ปิดไว้เพื่อให้เห็นเนื้อหากลืนเต็มตา)')+
        '</div>'+
      '</div></details>'+
      '<div class="cz-row" style="margin-top:12px"><button type="button" class="cz-chip" data-cz-reset="1">คืนค่าเริ่มต้นทั้งหมด</button></div>'+
    '</div>'+
    '<div class="cz-pane" data-cz-pane="read"'+(activeTab==='read'?'':' hidden')+'>'+
      '<div class="cz-grid">'+
        '<div class="cz-sec cz-sec-wide" id="czFxSection"><b>เอฟเฟกต์แอนิเมชัน (เปิด–ปิดทีละตัวได้)</b>'+
          sw('fx','แอนิเมชันหลักทั้งหมด','ปิดทีเดียวทุกเอฟเฟกต์ หรือเปิดไว้เพื่อไล่เลือกปิดทีละตัวด้านล่าง')+
          '<div class="cz-row" style="margin:6px 0 10px">'+
            ['full','calm'].map(function(v){return '<button type="button" class="cz-chip" data-cz-motion="'+v+'" aria-pressed="'+(curMot===v&&P.fx!=='off')+'">'+(v==='full'?'เต็มที่':'นุ่มนวล')+'</button>'}).join('')+
            '<button type="button" class="cz-chip" data-cz-fxall="on">เปิดครบทุกตัว</button>'+
            '<button type="button" class="cz-chip" data-cz-fxall="off">ปิดลูกเล่นทั้งหมด</button>'+
          '</div>'+
          '<div class="cz-fx-grid">'+
            sw('ambient','ออร่าพื้นหลังละมุน','แสงไล่เฉดพื้นหลังและออร่าบนการ์ดขยับช้าๆ สบายตา')+
            sw('cardStagger','การ์ดลอยเรียงตัวเมื่อเปิดหน้า','การ์ดค่อยๆ เลื่อนขึ้นทีละใบเวลาสลับหน้าหรือเริ่มบท')+
            sw('buttonShimmer','แสงพาดผ่านปุ่มสำคัญ','แถบแสงอ่อนๆ วิ่งผ่านปุ่มเริ่มเรียน และยกตัวเบาๆ เมื่อชี้')+
            sw('dockBloom','แสงกระจกบนแถบแท็บล่าง','ประกายแสงแผ่ใต้ปลายนิ้วและไอคอนลอยเบาๆ ตอนแตะ')+
            sw('progressPulse','แถบความคืบหน้าไหลนุ่ม','คลื่นแสงอ่อนๆ วิ่งผ่านแถบเปอร์เซ็นต์และหลอดความคืบหน้า')+
            sw('pageSpring','สปริงเปลี่ยนหน้าและเด้งเวลาแตะ','หน้าจอเลื่อนเข้าด้วยสปริงนุ่มและปุ่มย่อ–เด้งตอนกด')+
            sw('confetti','พลุฉลองเมื่อทำคะแนนได้ดี','โปรยพลุสีสันเมื่อสอบผ่านหรือจบบทได้คะแนนสูง')+
          '</div>'+
        '</div>'+
        '<div class="cz-sec"><b>เสียงและการสั่น</b>'+
          sw('sound','เสียงตอนตอบถูก/ผิด','เสียงสั้น ๆ เบา ๆ')+
          sw('haptics','สั่นเบา ๆ ตอนตอบ','เฉพาะมือถือที่รองรับ')+
        '</div>'+
        '<div class="cz-sec"><b>การอ่านและทบทวนศัพท์</b>'+sw('readable','โหมดอ่านง่าย','ตัวอักษรไทยแบบมีหัว ระยะบรรทัดและตัวอักษรกว้างขึ้น')+sw('contrast','เพิ่มความคมของตัวอักษร')+sw('solid','ปิดพื้นหลังโปร่งแสง/เบลอ','ช่วยให้เครื่องเก่าลื่นขึ้น')+sw('big','ปุ่มใหญ่ขึ้น','กดง่ายบนมือถือ/แท็บเล็ต')+sw('fsrs','ทบทวนศัพท์อัจฉริยะ (FSRS)','คำนวณรอบทบทวนแม่นยำขึ้น ลดจำนวนรอบซ้ำโดยไม่ลืม')+'</div>'+
      '</div>'+
    '</div>'+
    '<div class="cz-pane" data-cz-pane="ai"'+(activeTab==='ai'?'':' hidden')+'>'+
      '<div class="cz-grid">'+geminiSection()+'</div>'+
    '</div>'+
    '<div class="cz-pane" data-cz-pane="data"'+(activeTab==='data'?'':' hidden')+'>'+
      '<p class="cz-note" style="margin:4px 0 0">จัดการสำรองข้อมูล ส่งออก/นำเข้าไฟล์ .json หรือรีเซ็ตสถิติได้ด้านล่าง</p>'+
    '</div>'+
  '</section>';
}

function foldSafetyCard(app){
  var card=D.getElementById('tgatSafetyCard');
  if(!card||card.closest('.st-adv-health'))return;
  var det=D.createElement('details');
  det.className='st-adv-health';
  det.id='tgatAdvHealth';
  var sum=D.createElement('summary');
  sum.textContent='เครื่องมือขั้นสูงและตรวจสุขภาพระบบ (สำหรับนักพัฒนา)';
  det.appendChild(sum);
  if(card.parentNode)card.parentNode.insertBefore(det,card);
  det.appendChild(card);
}

function syncSettingsVisibility(){
  var app=D.getElementById('app');if(!app||cur()!=='settings')return;
  foldSafetyCard(app);
  var showData=(activeTab==='data');
  var hero=app.querySelector('.pf-hero');
  if(hero)hero.hidden=true;
  var groups=app.querySelectorAll(':scope > .se-group');
  groups.forEach(function(g,idx){
    /* index 0 is the legacy duplicate Display dropdown — keep hidden because #czPanel handles themes cleanly */
    if(idx===0)g.hidden=true;
    else g.hidden=!showData;
  });
  var adv=D.getElementById('tgatAdvHealth');
  if(adv)adv.hidden=!showData;
}

function syncUi(){
  var panel=D.getElementById('czPanel');
  if(!panel)return;
  var darkMode=(P.mode==='dark'||P.mode==='slate'||P.mode==='dark-matcha'||P.mode==='oled');
  var light=curLightTheme();
  var mot='';try{mot=W.TGAT1FX&&W.TGAT1FX.motion?W.TGAT1FX.motion():''}catch(e){}
  panel.querySelectorAll('[data-cz]').forEach(function(b){
    var k=b.getAttribute('data-cz'),v=b.getAttribute('data-v');
    b.setAttribute('aria-pressed',String(String(P[k])===String(v)));
  });
  var cpWrap=panel.querySelector('.cz-bg-picker');
  if(cpWrap)cpWrap.classList.toggle('is-custom',P.bgTone==='custom');
  var cpIn=D.getElementById('czBgColorIn');
  if(cpIn&&P.bgCustom)cpIn.value=P.bgCustom;
  var pid=activePresetId();
  panel.querySelectorAll('[data-cz-preset]').forEach(function(b){
    b.setAttribute('aria-pressed',String(b.getAttribute('data-cz-preset')===pid));
  });
  panel.querySelectorAll('[data-cz-light]').forEach(function(b){
    var t=b.getAttribute('data-cz-light');
    b.setAttribute('aria-pressed',String(!darkMode&&light===t));
  });
  panel.querySelectorAll('[data-cz-motion]').forEach(function(b){
    var v=b.getAttribute('data-cz-motion');
    b.setAttribute('aria-pressed',String(P.fx!=='off'&&mot===v));
  });
  panel.querySelectorAll('[data-cz-sw]').forEach(function(inp){
    var k=inp.getAttribute('data-cz-sw');
    inp.checked=(typeof DEF[k]==='boolean')?!!P[k]:(P[k]==='on');
  });
  var fsR=panel.querySelector('[data-cz-range="fontPx"]');if(fsR)fsR.value=String(P.fontPx);
  var fsV=D.getElementById('czFsV');if(fsV)fsV.textContent=String(P.fontPx);
  var dkR=panel.querySelector('[data-cz-range="dockAlpha"]');if(dkR)dkR.value=String(P.dockAlpha);
  var dkV=D.getElementById('czDkAlphaV');if(dkV)dkV.textContent=String(P.dockAlpha);
  if(W.TGAT1Skin&&W.TGAT1Skin.get){
    var sk=W.TGAT1Skin.get();
    panel.querySelectorAll('.sk-choice[data-sk-set]').forEach(function(b){
      b.setAttribute('aria-checked',String(b.getAttribute('data-sk-set')===sk));
    });
  }
}

function setTab(tab){
  if(['theme','read','ai','data'].indexOf(tab)<0)tab='theme';
  activeTab=tab;
  var panel=D.getElementById('czPanel');
  if(panel){
    panel.querySelectorAll('[data-cz-tab]').forEach(function(b){
      var on=b.getAttribute('data-cz-tab')===tab;
      b.classList.toggle('is-active',on);
      b.setAttribute('aria-selected',String(on));
    });
    panel.querySelectorAll('[data-cz-pane]').forEach(function(p){
      p.hidden=(p.getAttribute('data-cz-pane')!==tab);
    });
  }
  syncSettingsVisibility();
}

function refresh(){var el=D.getElementById('czPanel');if(el){var y=W.scrollY;el.outerHTML=html();syncSettingsVisibility();W.scrollTo(0,y)}}
function cur(){try{return typeof STUDIO_PAGE!=='undefined'?STUDIO_PAGE:''}catch(e){return ''}}
function hook(){
  var app=D.getElementById('app');if(!app||cur()!=='settings')return;
  if(!D.getElementById('czPanel')){
    var old=app.querySelector('.sk-picker');if(old)old.remove();
    var d=D.createElement('div');d.innerHTML=html();
    app.insertBefore(d.firstChild,app.firstChild);
  }
  syncSettingsVisibility();
}

D.addEventListener('click',function(e){
  var tb=e.target&&e.target.closest?e.target.closest('[data-cz-tab]'):null;
  if(tb){setTab(tb.getAttribute('data-cz-tab'));return}
  var b=e.target&&e.target.closest?e.target.closest('[data-cz],[data-cz-light],[data-cz-preset],[data-cz-motion],[data-cz-fxall],[data-cz-reset]'):null;
  if(!b)return;
  if(b.hasAttribute('data-cz-preset')){
    var pid=b.getAttribute('data-cz-preset');
    var pr=QUICK_PRESETS.filter(function(x){return x.id===pid})[0];
    if(pr){
      if(pr.light){try{localStorage.setItem('tgat1_custom_light_theme',pr.light)}catch(_){}}
      swapThemeFast(function(){
        P.mode=pr.mode;P.bgTone='theme';save(P);syncing=true;
        try{
          apply(P);
          if(pr.light&&W.TGAT1Prefs&&W.TGAT1Prefs.setTheme)W.TGAT1Prefs.setTheme(pr.light);
          else if(!pr.light&&W.TGAT1Prefs&&W.TGAT1Prefs.setTheme)W.TGAT1Prefs.setTheme(pr.mode==='slate'?'slate':'midnight');
        }catch(_){}finally{syncing=false}
      });
      syncUi();
    }
    return;
  }
  if(b.hasAttribute('data-cz'))set(b.getAttribute('data-cz'),b.getAttribute('data-v'));
  else if(b.hasAttribute('data-cz-light')){
    var t=b.getAttribute('data-cz-light');
    try{localStorage.setItem('tgat1_custom_light_theme',t)}catch(_){}
    swapThemeFast(function(){
      P.mode='light';P.bgTone='theme';save(P);
      syncing=true;
      try{
        apply(P);
        if(W.TGAT1Prefs&&W.TGAT1Prefs.setTheme)W.TGAT1Prefs.setTheme(t);
        if(W.TGAT1Skin&&W.TGAT1Skin.get&&W.TGAT1Skin.get()==='101')W.TGAT1Skin.set('103');
      }catch(_){}finally{syncing=false}
    });
    syncUi();
  }
  else if(b.hasAttribute('data-cz-motion')){
    var mv=b.getAttribute('data-cz-motion');
    try{W.TGAT1FX.setMotion(mv);W.TGAT1Prefs.setAnimSpeed(mv==='calm'?'0.1s':'0.25s')}catch(_){}
    if(P.fx==='off')set('fx','on');else syncUi();
  }
  else if(b.hasAttribute('data-cz-fxall')){setAllFx(b.getAttribute('data-cz-fxall')==='on')}
  else if(b.hasAttribute('data-cz-reset')){
    swapThemeFast(function(){
      P=JSON.parse(JSON.stringify(DEF));save(P);
      syncing=true;
      try{
        localStorage.removeItem('tgat1_custom_light_theme');
        if(W.TGAT1FX)W.TGAT1FX.setMotion('');
        if(W.TGAT1Prefs){W.TGAT1Prefs.setAnimSpeed('0.25s');W.TGAT1Prefs.setFontSize(17);W.TGAT1Prefs.setTheme('daylight')}
        if(W.TGAT1Skin&&W.TGAT1Skin.get&&W.TGAT1Skin.get()!=='103')W.TGAT1Skin.set('103');
      }catch(_){}finally{syncing=false}
      apply(P);
    });
    syncUi();
  }
  else if(b.hasAttribute('data-cz-save-mytheme')){
    try{localStorage.setItem('tgat1_my_custom_theme_v1',JSON.stringify({mode:P.mode,accent:P.accent,bgTone:P.bgTone,bgCustom:P.bgCustom,cardTint:P.cardTint,auraStrength:P.auraStrength,light:curLightTheme()}))}catch(_){}
    refresh();
  }
  else if(b.hasAttribute('data-cz-load-mytheme')){
    try{
      var saved=JSON.parse(localStorage.getItem('tgat1_my_custom_theme_v1')||'null');
      if(saved){
        swapThemeFast(function(){
          P.mode=saved.mode||'light';P.accent=saved.accent||'theme';P.bgTone=saved.bgTone||'theme';
          P.bgCustom=saved.bgCustom||'';P.cardTint=saved.cardTint||'default';P.auraStrength=saved.auraStrength||'normal';
          if(saved.light)try{localStorage.setItem('tgat1_custom_light_theme',saved.light)}catch(_){}
          save(P);apply(P);
        });
        syncUi();
      }
    }catch(_){}
  }
});

D.addEventListener('click',function(e){var t=e.target&&e.target.closest?e.target:null;if(!t)return;
  if(t.closest('[data-cz-gem-save]')){e.preventDefault();var inp=D.getElementById('czGemKeyIn'),st=D.getElementById('czGemStatus'),v=inp?inp.value.trim():'';if(!v){if(st)st.textContent='วางคีย์ AIza... หรือ AQ... ก่อนกดบันทึกนะ';return}setGemKey(v);refresh();var st2=D.getElementById('czGemStatus');if(st2)st2.textContent='✓ บันทึกคีย์ไว้ในเครื่องนี้แล้ว พร้อมใช้งานทุกหน้า!';return}
  if(t.closest('[data-cz-gem-clear]')){e.preventDefault();setGemKey('');refresh();var st3=D.getElementById('czGemStatus');if(st3)st3.textContent='ลบคีย์ออกจากเครื่องนี้แล้ว';return}
  if(t.closest('[data-cz-gem-test]')){e.preventDefault();if(gemTestBusy)return;var st4=D.getElementById('czGemStatus');if(!W.TGAT1AskAI||!W.TGAT1AskAI.ask){if(st4)st4.textContent='✕ โมดูล AI ยังไม่โหลด ลองรีเฟรชหน้านี้';return}
    gemTestBusy=true;if(st4)st4.textContent='กำลังทดสอบเชื่อมต่อ Gemini… (สูงสุด 1 นาที)';
    var doneTest=function(){gemTestBusy=false;var b=D.querySelector('[data-cz-gem-test]');if(b)b.disabled=false};
    var btnT=t.closest('[data-cz-gem-test]');if(btnT)btnT.disabled=true;
    W.TGAT1AskAI.ask('ตอบสั้นๆ ภาษาไทยว่า พร้อมติว TGAT1 แล้ว',null,null,true).then(function(r){var st5=D.getElementById('czGemStatus');if(st5)st5.textContent=r.ok?('✓ เชื่อมต่อสำเร็จ ('+r.model+'): '+r.text.slice(0,60)):('✕ เชื่อมต่อไม่สำเร็จ: '+(r.error||'ลองตรวจคีย์อีกครั้ง')+(r.detail?' · '+String(r.detail).slice(0,140):''));doneTest()},function(){var st6=D.getElementById('czGemStatus');if(st6)st6.textContent='✕ เชื่อมต่อไม่สำเร็จ: เกิดข้อผิดพลาดภายใน';doneTest()});return}
});

D.addEventListener('change',function(e){var t=e.target;if(t&&t.hasAttribute&&t.hasAttribute('data-cz-gem-model')){setGemModel(t.value);return}if(t.hasAttribute&&t.hasAttribute('data-cz-sw')){var k=t.getAttribute('data-cz-sw');set(k,typeof DEF[k]==='boolean'?t.checked:(t.checked?'on':'off'))}});
D.addEventListener('input',function(e){var t=e.target;if(t&&t.hasAttribute&&t.hasAttribute('data-cz-bgcolor')){var hx=String(t.value||'').toLowerCase();if(/^#[0-9a-f]{6}$/i.test(hx)){P.bgCustom=hx;P.bgTone='custom';if(isDarkHex(hx)&&!wantDark(P))P.mode='slate';else if(!isDarkHex(hx)&&wantDark(P))P.mode='light';save(P);swapThemeFast(function(){apply(P)});syncUi()}return}var r=t.getAttribute&&t.getAttribute('data-cz-range');if(r==='fontPx'){P.fontPx=+t.value;save(P);apply(P);var v=D.getElementById('czFsV');if(v)v.textContent=t.value}else if(r==='dockAlpha'){P.dockAlpha=Math.max(8,Math.min(75,Math.round(+t.value||22)));save(P);apply(P);var dv=D.getElementById('czDkAlphaV');if(dv)dv.textContent=String(P.dockAlpha)}});

var pend=false;function onMut(){if(pend)return;pend=true;(W.requestAnimationFrame||setTimeout)(function(){pend=false;hook()})}
function syncMode(mode,lightTheme){
  if(syncing)return;
  syncing=true;
  try{
    if(lightTheme&&LIGHT_THEMES.indexOf(lightTheme)>=0){try{localStorage.setItem('tgat1_custom_light_theme',lightTheme)}catch(_){}}
    if(mode==='dark'||mode==='slate'||mode==='dark-matcha'||mode==='oled'||mode==='light'||mode==='system'){P.mode=mode;save(P);swapThemeFast(function(){apply(P)})}
    syncUi();
  }finally{syncing=false}
}
function openTab(tab){
  activeTab=(['theme','read','ai','data'].indexOf(tab)>=0)?tab:'theme';
  try{if(typeof W.studioNavNow==='function')W.studioNavNow('settings');else if(typeof W.studioNav==='function')W.studioNav('settings')}catch(e){}
  setTimeout(function(){hook();setTab(activeTab)},60);
}
function start(){apply(P);if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(onMut)}watchAnswers();hook()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',start);else start();
W.TGAT1Custom=Object.freeze({get:function(){return JSON.parse(JSON.stringify(P))},set:set,syncMode:syncMode,openTab:openTab,open:function(){openTab('theme')}});
})();
