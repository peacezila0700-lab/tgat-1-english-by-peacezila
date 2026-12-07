/* v51 · Home (all three skins share one structure; each skin styles it with its own tokens)
   Why: the old home showed the same zero stats three times, a large hero without a button, and
   the real next step as a small card. Research (NN/g hierarchy, Brilliant/Duolingo/Speak homes):
   one dominant next step, a short "today" list, quiet ways into each exam area, honest empty states.
   Layout variants (chosen by the owner): focus | path | coach — localStorage tgat1_home_v1.variant */
(function(){'use strict';
var W=window,D=document,H=D.documentElement,KEY='tgat1_home_v1';
if(W.TGAT1Home)return;
function cfg(){var d={variant:'coach',count:true};try{var x=JSON.parse(localStorage.getItem(KEY)||'{}');if(x&&typeof x==='object'){if(/^(focus|path|coach)$/.test(x.variant))d.variant=x.variant;if(x.count===false)d.count=false}}catch(e){}return d}
function setCfg(p){var c=cfg();for(var k in p)c[k]=p[k];try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}H.setAttribute('data-hm',c.variant);render(true)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fn(n){var f=W[n];if(typeof f!=='function')return undefined;try{return f.apply(null,[].slice.call(arguments,1))}catch(e){return undefined}}
function page(){try{return STUDIO_PAGE}catch(e){return ''}} /* global `let` from app.js */
function profile(){try{return STUDIO_PROFILE||{}}catch(e){return {}}}
function num(n){return Number(n||0).toLocaleString('th-TH')}

/* ---------- small inline icons: one family, 1.75 stroke, 20px (no emoji) */
var IC={
  check:'<path d="M5 12.5l4.2 4.2L19 7"/>',
  cards:'<rect x="3.5" y="6" width="13" height="14" rx="2.5"/><path d="M8 3.5h10a2.5 2.5 0 0 1 2.5 2.5v11"/>',
  sheet:'<rect x="4" y="3" width="16" height="18" rx="2.5"/><circle cx="9" cy="8.5" r="1.6"/><circle cx="9" cy="13" r="1.6"/><circle cx="9" cy="17.5" r="1.6"/><path d="M13 8.5h4M13 13h4M13 17.5h4"/>',
  read:'<path d="M3 5.5c3-1.3 6-1.3 9 .5 3-1.8 6-1.8 9-.5V19c-3-1.3-6-1.3-9 .5-3-1.8-6-1.8-9-.5z"/><path d="M12 6v13.5"/>',
  gram:'<path d="M5 19V6.5A2.5 2.5 0 0 1 7.5 4H19v13H7.5A2.5 2.5 0 0 0 5 19.5 2.5 2.5 0 0 0 7.5 22H19"/><path d="M9 8.5h6M9 12h4"/>',
  talk:'<path d="M4 5h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3.5V15H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M20 9.5h.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H20V20l-3-2.5"/>',
  chev:'<path d="M9 6l6 6-6 6"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  flame:'<path d="M12 21c-4 0-7-2.8-7-6.6 0-3 2-5 3.6-6.8.4 1.7 1.4 2.8 2.6 3.2C11 7.6 12.4 5 15 3c.2 3 1.8 4.6 3 6.6.7 1.2 1 2.5 1 3.8C19 18.2 16 21 12 21z"/>'
};
function ic(n,cls){return '<svg class="hm-ic'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+(IC[n]||'')+'</svg>'}

/* ---------- data */
function data(){
  var pl={},na={};try{pl=W.TGAT1Hub&&W.TGAT1Hub.plan()||{}}catch(e){}try{na=W.TGAT1Hub&&W.TGAT1Hub.nextAction()||{}}catch(e){}
  var P=W.TGAT1_PATH_DATA||{},coreChs=P.chapters||[],coreTotal=coreChs.length||36;
  var V=W.TGAT1HubV57||null;
  var chs=(V&&typeof V.getAllChapters==='function')?V.getAllChapters(W):coreChs;
  var total=chs.length||coreTotal;
  var u=Math.max(1,Math.min(total,+na.u||1));
  var tasks=[],done=new Set();try{tasks=W.TGAT1Plan.tasks()||[];done=W.TGAT1Plan.doneForToday()}catch(e){}
  var due=(fn('studioDueWords')||[]).length,mocks=fn('studioMockHistory')||[],parts=fn('studioPartStats')||[];
  var prof=profile(),exam=pl.exam||prof.examDate||P.examDefault||'';
  var coreDone=Math.max(0,coreTotal-(pl.remainCh==null?coreTotal:+pl.remainCh));
  var labDone=0;
  try{if(V&&typeof V.getState==='function'){var ld=V.getState().labDone||V.getState().boosterDone||{};labDone=Object.keys(ld).filter(function(k){return ld[k]&&ld[k].done}).length}}catch(e){}
  var chDone=coreDone+labDone;
  var words=0;try{words=(STUDIO_DATA.words||[]).length}catch(e){}
  var rSeen=Object.create(null),rCount=0;
  function addRead(arr){if(!Array.isArray(arr))return;for(var i=0;i<arr.length;i++){var p=arr[i];if(!p||!p.text||!Array.isArray(p.items)||!p.items.length)continue;var pid=p.id||('r_'+rCount+'_'+i);if(!rSeen[pid]){rSeen[pid]=1;rCount++}}}
  addRead((W.TGAT1_READING||{}).passages);
  addRead((W.TGAT1_EXAM_PACK_V56||{}).realPassages);
  var curMeta=(V&&typeof V.getChapterByCoreUnit==='function')?V.getChapterByCoreUnit(+na.u||1,W):null;
  var displayU=curMeta?curMeta.n:u;
  return {pl:pl,na:na,chs:chs,total:total,coreTotal:coreTotal,u:displayU,coreU:u,ch:curMeta||chs[displayU-1]||{},tasks:tasks,done:done,due:due,mocks:mocks,parts:parts,
    target:Number(prof.target)||75,exam:exam,daysLeft:pl.daysLeft,chDone:chDone,coreDone:coreDone,labDone:labDone,streak:fn('studioStreak')||0,words:words,
    reading:rCount};
}

/* ---------- greeting + countdown: warm personal top strip */
function greet(d){
  var hc=W.TGAT1HumanCraft;
  var g=hc&&hc.getHumanGreeting?hc.getHumanGreeting(profile(),d.daysLeft):{headline:'สวัสดี',sub:'วันนี้พร้อมแค่ไหนก็ฝึกเท่านั้น'};
  var cLine='';
  if(cfg().count&&d.daysLeft!=null){
    var dt=fn('studioThaiDate',String(d.exam).slice(0,10))||'';
    cLine='<p class="hc-count">'+(d.daysLeft>0?'อีก <b>'+d.daysLeft+'</b> วันสอบ TGAT1':'วันนี้วันสอบ TGAT1')+(dt?' <span>· '+esc(dt)+'</span>':'')+'</p>';
  }
  return '<div class="hc-greet">'+cLine+'<p class="hc-greet-h">'+esc(g.headline)+'</p><p class="hc-greet-s">'+esc(g.sub)+'</p></div>';
}

/* ---------- first-time 30-second welcome card (non-blocking, hides once named or started) */
function welcomeCard(d){
  var p=profile();
  if((p.name&&String(p.name).trim())||d.chDone>0||d.mocks.length>0)return '';
  return '<section class="hc-welcome" aria-label="ตั้งชื่อเล่นและเป้าหมาย">' +
    '<h2>เพิ่งเริ่มใช้ครั้งแรกใช่ไหม?</h2>' +
    '<p>ตั้งชื่อเล่นกับคะแนนที่อยากได้ไว้สั้นๆ จะได้ทักทายและช่วยกะระยะถูก (ข้ามได้เลยถ้ายังไม่รีบ)</p>' +
    '<div class="hc-welcome-row">' +
      '<input id="hcWelcomeName" class="st-input" maxlength="30" placeholder="ชื่อเล่น เช่น มิ้นท์ / เจ">' +
      '<input id="hcWelcomeTarget" class="st-input hc-w-num" type="number" min="50" max="99" value="'+esc(d.target||75)+'" aria-label="เป้าคะแนน TGAT1">' +
      '<button type="button" class="st-btn small" data-hc-welcome-save="1">บันทึก</button>' +
    '</div>' +
  '</section>';
}

/* ---------- World 1-5 completion milestone celebration */
function milestoneBanner(d){
  var hc=W.TGAT1HumanCraft;
  if(!hc||typeof hc.getCompletedWorldMilestones!=='function')return '';
  var hubSt=null;try{hubSt=JSON.parse(localStorage.getItem('tgat1_learning_hub_v1')||'{}')}catch(_){}
  var labDone={};try{if(W.TGAT1HubV57&&W.TGAT1HubV57.getState)labDone=W.TGAT1HubV57.getState().labDone||{}}catch(_){}
  var doneWorlds=hc.getCompletedWorldMilestones(hubSt,labDone,W).filter(function(w){return !hc.isMilestoneDismissed(w.id)});
  if(!doneWorlds.length)return '';
  var w=doneWorlds[doneWorlds.length-1];
  return '<section class="hc-milestone" data-world="'+esc(w.id)+'" aria-label="ผ่านครบ '+esc(w.name)+'">' +
    '<div><b>จบครบ '+esc(w.name)+' แล้ว!</b><p>'+esc(w.cheer)+'</p></div>' +
    '<button type="button" class="st-btn ghost small" data-hc-dismiss-world="'+esc(w.id)+'">รับทราบ</button>' +
  '</section>';
}

/* ---------- low-energy & personal study shortcuts */
function quickHumanRow(){
  var hc=W.TGAT1HumanCraft;
  if(!hc)return '';
  var nbCnt=hc.listNotebook?hc.listNotebook().length:0;
  return '<div class="hc-quick-row">' +
    '<button type="button" class="hc-quick-btn" data-act="call" data-fn="TGAT1HumanCraft.startGentleFive"><b>วันเหนื่อย · ขอ 5 นาทีพอ</b><small>ทวนศัพท์เบาๆ 5 ข้อ ไม่จับเวลา</small></button>' +
    '<button type="button" class="hc-quick-btn" data-act="call" data-fn="TGAT1HumanCraft.openNotebook"><b>สมุดจดของฉัน'+(nbCnt?' ('+nbCnt+')':'')+'</b><small>คำที่ปักหมุดและโน้ตที่จดไว้เอง</small></button>' +
  '</div>';
}

/* ---------- the one next step */
function next(d){
  var na=d.na,ch=d.ch,u=d.u,k=na.k,kick='บทที่ '+u+' จาก '+d.total+(ch.worldShort?' · '+ch.worldShort:''),title=ch.title||'เริ่มเรียน',meta=ch.en||'',btn='เริ่มบทที่ '+u;
  if(k==='step'&&na.step==='assess'){meta='แบบทดสอบท้ายบท · ทำให้ผ่านแล้วไปบทถัดไป';btn='ทำแบบทดสอบท้ายบท'}
  else if(k==='step'){meta=(ch.en?ch.en+' · ':'')+'แบ่งเรียนได้ รอบละ 10–15 นาที';if(d.chDone||u>1)btn='เริ่มบทที่ '+u}
  else if(k==='resume'){kick='ค้างไว้';meta='ทำต่อจากข้อที่หยุดไว้ ความคืบหน้าบันทึกอยู่แล้ว';btn='ทำต่อ'}
  else if(k==='remed'){meta='ทบทวนจุดที่พลาดสั้น ๆ แล้วสอบท้ายบทอีกครั้ง';btn='ทบทวนบทที่ '+u}
  else if(k==='mock'){kick='วันสอบจำลอง';title='ข้อสอบจำลองเต็มชุด';meta='60 ข้อ 60 นาที เหมือนวันจริง';btn='เริ่มข้อสอบจำลอง'}
  else if(k==='day'){kick='วันทบทวน';title='ทบทวนตามแผน';meta='รวมจุดที่เคยพลาดและคำศัพท์ที่ถึงรอบ';btn='เริ่มทบทวน'}
  else if(k==='wait'){kick='วันนี้ครบตามแผนแล้ว';title='พักได้ หรือฝึกเพิ่มเบา ๆ';meta='พรุ่งนี้มีกิจกรรมถัดไปรออยู่';btn='ฝึกเพิ่ม'}
  else if(k==='finished'){kick='เรียนครบเส้นทางแล้ว';title='รักษาระดับไว้';meta='ทบทวนศัพท์และทำข้อสอบจำลองเป็นระยะ';btn='ทบทวน'}
  else if(k==='complete-unit'){meta='บทนี้เสร็จแล้ว ไปบทถัดไปได้เลย';btn='ไปบทถัดไป'}
  var pct=Math.round(d.chDone/d.total*100);
  return '<article class="hm-next" aria-labelledby="hmNextT"><p class="hm-k">'+esc(kick)+'</p><h1 class="hm-next-t" id="hmNextT">'+esc(title)+'</h1><p class="hm-next-m">'+esc(meta)+'</p>'+
    '<div class="hm-prog" role="img" aria-label="ผ่านแล้ว '+d.chDone+' จาก '+d.total+' บท"><span class="hm-bar"><i style="width:'+Math.max(pct,1)+'%"></i></span><span class="hm-prog-l">ผ่านแล้ว '+d.chDone+'/'+d.total+' บท</span></div>'+
    '<button type="button" class="hm-cta" data-hm-go="continue">'+esc(btn)+'</button>'+
    '<button type="button" class="hm-skip" data-hm-nav="hub">ดูแผนที่ครบ '+d.total+' บท (5 หมวดทักษะ) →</button>'+
    (k==='step'&&na.step!=='assess'&&!ch.dyn?'<button type="button" class="hm-skip" data-hm-skip="'+d.coreU+'">รู้เรื่องนี้แล้ว? สอบข้ามบทได้เลย</button>':'')+'</article>';
}
/* ---------- today: answer-sheet bubbles (the app's signature: TGAT1 is a paper exam) */
function today(d){
  if(!d.tasks.length)return '';
  var n=d.tasks.filter(function(t){return d.done.has(t.id)}).length;
  var rows=d.tasks.map(function(t){var ok=d.done.has(t.id);
    return '<li class="hm-task'+(ok?' is-done':'')+'"><button type="button" class="hm-bub" role="checkbox" aria-checked="'+ok+'" aria-label="'+esc(t.title)+(ok?' ทำแล้ว':' ยังไม่ได้ทำ')+'" data-hm-toggle="'+esc(t.id)+'">'+(ok?ic('check'):'')+'</button>'+
      '<button type="button" class="hm-task-b" data-hm-task="'+esc(t.id)+'"><b>'+esc(t.title)+'</b><small>'+esc(t.desc)+(t.minutes?' · '+t.minutes+' นาที':'')+'</small></button></li>'}).join('');
  return '<section class="hm-sec hm-today" aria-labelledby="hmTodayH"><h2 id="hmTodayH">วันนี้ <span>'+n+' จาก '+d.tasks.length+'</span></h2><ul class="hm-tasks">'+rows+'</ul></section>';
}
/* ---------- ways into each area: quiet rows, real status text, no zero-stat tiles */
function areas(d){
  var m=d.mocks.length,rows=[
    ['vocab','cards','คำศัพท์',d.due?'ถึงรอบทวน '+num(d.due)+' คำ':num(d.words||4217)+' คำ พร้อมโจทย์ฝึกจากบริบท'],
    ['exam','sheet','ข้อสอบจำลอง',m?'ทำแล้ว '+m+' จาก 20 ชุด · ล่าสุด '+d.mocks[0].score+' คะแนน':'20 ชุดเต็ม (60 ข้อ 60 นาที) + คู่มือห้องสอบ'],
    ['reading','read','ฝึกอ่าน',d.reading?d.reading+' บทความเต็ม พร้อมคำถามจับใจความ':'บทอ่านพร้อมคำถาม'],
    ['grammar','gram','ไวยากรณ์','20 หัวข้อหลัก พร้อมแบบฝึกเติมบทความ'],
    ['speaking','talk','Speaking & สนทนา','บทสนทนาครบชุด 80 สำนวน และเสียงอ่าน'],
    ['replyrush','talk','Reply Rush','เกมตอบบทสนทนา 10 ข้อ ฝึกคิดให้ไว']];
  return '<section class="hm-sec hm-areas" aria-labelledby="hmAreasH"><h2 id="hmAreasH">ฝึกแยกส่วน</h2><div class="hm-area-list">'+rows.map(function(r){
    return '<button type="button" class="hm-area hm-a-'+r[0]+'" data-hm-nav="'+r[0]+'"><span class="hm-tile" aria-hidden="true">'+ic(r[1],'hm-area-i')+'</span><span><b>'+r[2]+'</b><small>'+esc(r[3])+'</small></span>'+ic('chev','hm-chev')+'</button>'}).join('')+'</div></section>';
}
/* ---------- score: honest empty state, then latest score against the target */
function score(d){
  var m=d.mocks;
  if(!m.length)return '<section class="hm-sec hm-score" aria-labelledby="hmScoreH"><h2 id="hmScoreH">คะแนนจำลอง</h2><p class="hm-empty">ยังไม่มีคะแนน ลองทำชุดจำลองแรกหลังเรียนไปสัก 3–4 บท จะเห็นชัดเลยว่าอยู่ตรงไหนเทียบกับเป้า '+d.target+' คะแนน</p></section>';
  var last=m.slice(0,5).reverse(),best=Math.max.apply(null,m.map(function(x){return x.score}));
  var bars=last.map(function(x){return '<i style="height:'+Math.max(4,x.score)+'%" title="'+x.score+'"></i>'}).join('');
  return '<section class="hm-sec hm-score" aria-labelledby="hmScoreH"><h2 id="hmScoreH">คะแนนจำลอง</h2><div class="hm-score-row"><p><b>'+m[0].score+'</b><span>ล่าสุด จากเต็ม 100</span></p><p><b>'+d.target+'</b><span>เป้าหมาย</span></p><p><b>'+best+'</b><span>ดีที่สุด</span></p><div class="hm-spark" aria-hidden="true"><span class="hm-goal" style="bottom:'+d.target+'%"></span>'+bars+'</div></div></section>';
}
/* ---------- path variant: the chapters around the current one */
function path(d){
  var from=Math.max(1,d.u-1),to=Math.min(d.total,from+4),out='';
  for(var n=from;n<=to;n++){var c=d.chs[n-1]||{},st=n<d.u?'done':n===d.u?'now':'next';
    out+='<li class="hm-node is-'+st+'"><span class="hm-dot" aria-hidden="true">'+(st==='done'?ic('check'):st==='next'?ic('lock'):'')+'</span><span><small>บทที่ '+n+'</small><b>'+esc(c.title||'')+'</b></span></li>'}
  return '<section class="hm-sec hm-path" aria-labelledby="hmPathH"><h2 id="hmPathH">เส้นทาง '+d.total+' บท</h2><ol class="hm-nodes">'+out+'</ol><button type="button" class="hm-link" data-hm-nav="hub">ดูทั้งเส้นทาง</button></section>';
}
/* ---------- coach variant: the five parts of the real exam (hide cold empty bars on 0 attempts) */
function parts(d){
  var any=d.parts.some(function(p){return p.total>0});
  if(!any){
    return '<section class="hm-sec hm-parts" aria-labelledby="hmPartsH"><h2 id="hmPartsH">ความแม่นยำตามส่วนของข้อสอบ</h2><p class="hm-empty">พอลองทำข้อสอบจำลองหรือฝึกแยกส่วนครั้งแรก กราฟความแม่นยำทั้ง 5 พาร์ทจะขึ้นให้ดูตรงนี้อัตโนมัติ</p></section>';
  }
  var map={qr:'ถาม–ตอบสั้น',short:'บทสนทนาสั้น',long:'บทสนทนายาว',tc:'เติมบทความ',rc:'อ่านจับใจความ'},cnt={qr:10,short:10,long:10,tc:15,rc:15};
  var rows=d.parts.map(function(p){
    var a=p.acc;return '<li><span class="hm-part-n"><b>'+esc(map[p.id]||p.name)+'</b><small>'+cnt[p.id]+' ข้อในข้อสอบ</small></span><span class="hm-bar"><i style="width:'+(a==null?0:a)+'%"></i></span><span class="hm-part-v">'+(a==null?'—':a+'%')+'</span></li>'}).join('');
  return '<section class="hm-sec hm-parts" aria-labelledby="hmPartsH"><h2 id="hmPartsH">ความแม่นยำตามส่วนของข้อสอบ</h2><ul class="hm-part-list">'+rows+'</ul></section>';
}

function html(){
  var d=data(),v=cfg().variant,body;
  var head=greet(d)+milestoneBanner(d);
  var topA=head+next(d)+welcomeCard(d)+quickHumanRow();
  if(v==='path')body='<div class="hm-col hm-col-a">'+topA+path(d)+'</div><div class="hm-col hm-col-b">'+today(d)+areas(d)+'</div>';
  else if(v==='coach')body='<div class="hm-col hm-col-a">'+topA+today(d)+'</div><div class="hm-col hm-col-b">'+parts(d)+score(d)+areas(d)+'</div>';
  else body='<div class="hm-col hm-col-a">'+topA+today(d)+'</div><div class="hm-col hm-col-b">'+areas(d)+score(d)+'</div>';
  return body;
}
/* a quiz, flashcard, notebook, playbook, or gentle-5 run started while page is still 'home' must not be overwritten */
function busy(){try{if(typeof VLT_RUN!=='undefined'&&VLT_RUN)return true}catch(e){}try{if(D.querySelector('#app > .hc-g5, #app > .hc-nb, #app > .hc-pb'))return true}catch(e){}try{if(typeof Q!=='undefined'&&Q&&D.querySelector('#app > :not(.hm) .opt, #app > .opt, #app .vault-view'))return true}catch(e){}return false}
function render(force){
  var app=D.getElementById('app');if(!app)return;
  var old=app.querySelector(':scope > .hm');
  var onHome=page()==='home'&&!busy();if(onHome)H.setAttribute('data-hm-home','');else H.removeAttribute('data-hm-home');
  if(!onHome){if(old)old.remove();app.classList.remove('hm-on');return}
  if(old&&!force)return;
  var s=old||D.createElement('section');s.className='hm';s.setAttribute('data-variant',cfg().variant);s.setAttribute('aria-label','หน้าแรก');
  s.innerHTML=html();if(!old)app.insertBefore(s,app.firstChild);app.classList.add('hm-on');
}
/* ---------- events */
D.addEventListener('click',function(e){
  var t=e.target.closest&&e.target.closest('[data-hm-go],[data-hm-nav],[data-hm-task],[data-hm-toggle],[data-hm-skip]');if(!t||!t.closest('.hm'))return;e.preventDefault();
  if(t.hasAttribute('data-hm-skip')){try{W.TGAT1Hub.testOut(+t.getAttribute('data-hm-skip'))}catch(_){}return}
  if(t.hasAttribute('data-hm-go')){try{W.TGAT1Hub.continue()}catch(_){fn('studioNav','hub')}return}
  if(t.hasAttribute('data-hm-nav')){var to=t.getAttribute('data-hm-nav');if(to==='speaking'){if(W.TGAT1SpeakingTrainer){W.TGAT1SpeakingTrainer.open();return}fn('studioNav','exam');return}if(to==='replyrush'){fn('studioNav','game');if(W.TGAT1ReplyRush)setTimeout(function(){W.TGAT1ReplyRush.start()},0);return}fn('studioNav',to);return}
  var id=t.getAttribute('data-hm-task')||t.getAttribute('data-hm-toggle'),task=null;try{task=(W.TGAT1Plan.tasks()||[]).filter(function(x){return x.id===id})[0]}catch(_){}
  if(t.hasAttribute('data-hm-toggle')){try{W.TGAT1Plan.toggle(id)}catch(_){}render(true);return}
  if(task){try{W.TGAT1Plan.start(task.kind,task.cat)}catch(_){}}
});
function boot(){
  H.setAttribute('data-hm',cfg().variant);
  if(typeof W.TGAT1_addHomeHook==='function')W.TGAT1_addHomeHook(function(){render(true)});
  if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on)W.TGAT1RenderBus.on(function(){render(false)});
  render(true);
}
W.TGAT1Home=Object.freeze({render:function(){render(true)},get:cfg,set:setCfg});
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
})();
