/* v53.2 mistake box with spaced review (owner-approved item 1, 2 Dec 2026).
   Every practice/exam item answered wrong comes back for review after 1 day, then 3 days, then 7 days.
   A right answer on the due day moves it up a step; a wrong answer sends it back to "tomorrow". After the 7-day
   review it leaves the box. Built on top of the existing exam bank (VLT_record / VLT_begin); the old "แก้มือข้อที่เคยผิด"
   list keeps working as before. Storage: localStorage tgat1_mistakebox_v1 (included in backups).
   Home: a row in "วันนี้" shows how many are due today. Mock exams are recorded too (it is where mistakes matter most). */
(function(){
'use strict';
var D=document,W=window,KEY='tgat1_mistakebox_v1',DAY=86400000,STEPS=[1,3,7];
function today0(t){var d=new Date(t||Date.now());d.setHours(0,0,0,0);return d.getTime()}
function load(){try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.items&&typeof s.items==='object')return s}catch(e){}return {v:1,items:{},seeded:false,done:0}}
var S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function seed(){ // first run: every item already marked wrong in the old list is due today
  if(S.seeded)return;S.seeded=true;
  try{var m=(typeof VLT_STATE!=='undefined'&&VLT_STATE&&VLT_STATE.missed)||{};Object.keys(m).forEach(function(id){if(m[id]>0&&!S.items[id])S.items[id]={st:0,due:today0(),seen:Date.now()}})}catch(e){}
  save();
}
function isValidSnap(sn){return !!(sn&&typeof sn==='object'&&Array.isArray(sn.options)&&sn.options.length>=2&&(sn.prompt||sn.q))}
function normalizeSnap(id,sn){
  if(!isValidSnap(sn))return null;
  return {
    id:String(sn.id||id),
    category:sn.category||sn.cat||'Grammar',
    section:sn.section||'Practice',
    kind:sn.kind||'grammar',
    prompt:String(sn.prompt||sn.q||''),
    context:String(sn.context||''),
    options:sn.options.slice(),
    answer:Number.isInteger(sn.answer)?sn.answer:0,
    explanation:String(sn.explanation||''),
    topic:String(sn.topic||'ทบทวน')
  };
}
function pruneGhosts(){
  var hasBank=typeof VLT_BANK!=='undefined'&&Array.isArray(VLT_BANK)&&VLT_BANK.length>0;
  var changed=false;
  Object.keys(S.items).forEach(function(id){
    var it=S.items[id];
    if(!it||typeof it!=='object'){delete S.items[id];changed=true;return}
    if(it.q&&!it.q.prompt&&it.q.q){it.q.prompt=String(it.q.q);changed=true}
    if(isValidSnap(it.q))return;
    var inBank=false;
    if(hasBank){try{inBank=!!VLT_get(id)}catch(e){}}
    else if(!/^(ge:|gc:|rt:|SE\d)/i.test(id)){inBank=true}
    if(!inBank){delete S.items[id];changed=true}
  });
  if(changed)save();
}
function onAnswer(q,ok,snap){
  if(!q||!q.id)return;var it=S.items[q.id],now=Date.now();
  var normSnap=normalizeSnap(q.id,snap||((Array.isArray(q.options)&&(q.prompt||q.q))?q:null));
  if(!ok){S.items[q.id]={st:0,due:today0(now)+STEPS[0]*DAY,seen:now,miss:((it&&it.miss)||0)+1};if(normSnap)S.items[q.id].q=normSnap;else if(it&&it.q)S.items[q.id].q=it.q;save();return}
  if(!it||it.due>now)return; // a right answer before the due day does not move it
  var st=it.st+1;
  if(st>=STEPS.length){delete S.items[q.id];S.done=(S.done||0)+1}else{it.st=st;it.due=today0(now)+STEPS[st]*DAY;it.seen=now}
  save();
}
function due(){var now=Date.now();return Object.keys(S.items).filter(function(id){return S.items[id].due<=now})}
function stats(){var all=Object.keys(S.items),d=due();var tomorrow=all.filter(function(id){var x=S.items[id].due;return x>Date.now()&&x<=today0()+2*DAY}).length;return {due:d.length,total:all.length,tomorrow:tomorrow,cleared:S.done||0}}
function start(){
  var go=function(){pruneGhosts();var ids=due();if(!ids.length){homeRow();try{VLT_toast('วันนี้ไม่มีข้อที่ต้องทบทวน')}catch(e){}return}
    ids.sort(function(a,b){return S.items[a].due-S.items[b].due});
    var qs=ids.map(function(id){var q=null;try{q=VLT_get(id)}catch(e){}return q||(S.items[id]&&S.items[id].q)||null}).filter(Boolean).slice(0,15);
    if(!qs.length){pruneGhosts();homeRow();try{VLT_toast('วันนี้ไม่มีข้อที่ต้องทบทวน')}catch(e){}return}
    try{if(typeof studioNavNow==='function'&&STUDIO_PAGE!=='exam')studioNavNow('exam')}catch(e){}
    VLT_begin({mode:'practice',label:'ทบทวนข้อที่เคยผิด (ถึงกำหนดวันนี้)',qs:qs.map(function(q){var c={};for(var k in q)c[k]=q[k];c.userAnswer=null;return c}),index:0,answers:{},score:0,combo:0,reviewOn:true});
  };
  if(typeof VLT_BANK!=='undefined'&&VLT_BANK.length)go();else if(typeof VLT_ensureBank==='function')VLT_ensureBank().then(go);
}
/* hook: every recorded answer in the exam bank */
function hook(){
  var f=W.VLT_record;if(typeof f!=='function'||f.__mb)return false;
  var w=function(q,ok){var r=f.apply(this,arguments);try{onAnswer(q,!!ok)}catch(e){}return r};w.__mb=1;W.VLT_record=w;return true;
}
/* Reading Trainer and Grammar Clinic keep their own question lists; their misses join the box too (with a copy of the
   question, since those items are not in the exam bank) */
function readingHook(){var f=W.STR_answer;if(typeof f!=='function'||f.__mb)return;
  var w=function(){var r=f.apply(this,arguments);try{var st=JSON.parse(localStorage.getItem('tgat1_studio_reading_trainer_v1')||'{}');var h=(st.questionHistory||[]).slice(-1)[0];
    if(h&&Date.now()-h.at<3000){var x=(st.questions||{})[h.id];if(x&&x.options&&x.options.length){var inBank=false;try{inBank=!!VLT_get(h.id)}catch(e){}var id=inBank?h.id:'rt:'+h.id;if(inBank){onAnswer({id:id},!!h.correct);return r}
      onAnswer({id:id},!!h.correct,{id:id,category:'rc',section:'Reading',kind:'reading',prompt:x.prompt,context:x.context||'',options:x.options,answer:x.answer,explanation:x.explanation||'',topic:x.topic||'Reading Trainer'})}}}catch(e){}return r};
  w.__mb=1;W.STR_answer=w}
function grammarHook(){var f=W.STG_answer;if(typeof f!=='function'||f.__mb)return;
  var w=function(j){var r=f.apply(this,arguments);try{var st=JSON.parse(localStorage.getItem('tgat1_studio_grammar_clinic_v1')||'{}');var h=(st.history||[]).slice(-1)[0];
    if(h&&Date.now()-h.at<3000){var cur=(typeof W.STG_getCurrentQuestion==='function'?W.STG_getCurrentQuestion():null);
      var opts=(cur&&Array.isArray(cur.options)&&cur.options.length>=2)?cur.options.slice():[].slice.call(D.querySelectorAll('#app .st-action-card')).map(function(b){return b.textContent.replace(/^\s*[A-D][.)]\s*/,'').replace(/\s+/g,' ').trim()}).filter(Boolean);
      if(opts.length>=2){var id='gc:'+h.topic+':'+h.question;
        onAnswer({id:id},!!h.correct,{id:id,category:'Grammar',section:'Grammar Clinic',kind:'grammar',prompt:h.prompt,options:opts,answer:h.answer,explanation:h.explanation||'',topic:(cur&&cur.topicTitle)||'ทบทวนแกรมมาร์'})}}}catch(e){}return r};
  w.__mb=1;W.STG_answer=w}
/* home row */
function homeRow(){
  var hm=D.querySelector('#app > .hm');if(!hm)return;var s=stats(),old=hm.querySelector('.mb-row');
  if(!s.due){if(old)old.remove();return}
  var label='ทบทวนข้อที่เคยผิด',sub=s.due+' ข้อถึงกำหนดวันนี้ · ทบทวนวันที่ 1, 3, 7 แล้วจำได้ยาว';
  if(old&&old.getAttribute('data-n')===String(s.due))return;
  var html='<span class="mb-ic" aria-hidden="true">'+(typeof W.TGIC==='function'?W.TGIC('repeat'):'')+'</span><button type="button" class="hm-task-b mb-go"><b>'+label+'</b><small>'+sub+'</small></button><span class="mb-n" aria-hidden="true">'+s.due+'</span>';
  if(old){old.innerHTML=html;old.setAttribute('data-n',s.due);return}
  var li=D.createElement('li');li.className='hm-task mb-row';li.setAttribute('data-n',s.due);li.innerHTML=html;
  var ul=hm.querySelector('.hm-today .hm-tasks');
  if(ul){ul.insertBefore(li,ul.firstChild)}
  else{var sec=D.createElement('section');sec.className='hm-sec hm-today mb-sec';sec.innerHTML='<h2>ทบทวน</h2><ul class="hm-tasks"></ul>';sec.querySelector('ul').appendChild(li);var nx=hm.querySelector('.hm-next');if(nx&&nx.parentNode)nx.parentNode.insertBefore(sec,nx.nextSibling);else hm.appendChild(sec)}
}
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.mb-go');if(!b)return;e.preventDefault();start()});
var pend=false;function run(){if(pend)return;pend=true;(W.requestAnimationFrame||setTimeout)(function(){pend=false;try{homeRow()}catch(e){}})}
function boot(){hook();readingHook();grammarHook();seed();pruneGhosts();if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(run)}else{var app=D.getElementById('app');if(app&&W.MutationObserver)new MutationObserver(run).observe(app,{childList:true,subtree:true})}run()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
W.TGAT1MistakeBox=Object.freeze({stats:stats,due:due,start:start,_prune:pruneGhosts,_state:function(){return JSON.parse(JSON.stringify(S))},_answer:onAnswer});
})();
