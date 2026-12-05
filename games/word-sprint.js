/* v56 Synonym, Word-Form & Collocation Sprint (TGAT1WordSprint)
   Built on TGAT1_EXAM_PACK_V56.vocabBoost (80 high-frequency TGAT1 exam families).
   Zero inline handlers (CSP-safe), Fisher-Yates choice shuffle, keyboard A-D / 1-4 / Enter,
   and uses TGAT1RenderBus (zero extra MutationObserver). */
(function(){
'use strict';
var D=document,W=window;
var STORE_KEY='tgat1_word_sprint_v1';
var S=null,launching=false;

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function app(){return D.getElementById('app')}
function calm(){return (W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches)||D.documentElement.getAttribute('data-cz-fx')==='off'}
function nav(p){try{if(typeof W.studioNavNow==='function')W.studioNavNow(p);else if(typeof W.studioNav==='function')W.studioNav(p)}catch(e){}}
function shuffle(arr){var a=arr.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function loadBest(){try{return JSON.parse(localStorage.getItem(STORE_KEY)||'{}')||{}}catch(e){return {}}}
function saveBest(o){try{localStorage.setItem(STORE_KEY,JSON.stringify(o))}catch(e){}}

function pool(){
  var pack=W.TGAT1_EXAM_PACK_V56;
  return (pack&&Array.isArray(pack.vocabBoost))?pack.vocabBoost:[];
}

function parseForms(formsStr){
  var out=[];
  String(formsStr||'').split('/').forEach(function(part){
    var p=part.trim();
    var m=/^(.+?)\s*\(([^)]+)\)$/.exec(p);
    if(m)out.push({word:m[1].trim(),pos:m[2].trim().toLowerCase()});
  });
  return out;
}

function makeSynQ(item,all){
  var correct=item.syn[Math.floor(Math.random()*item.syn.length)];
  var distractors=shuffle(all.filter(function(x){return x.w!==item.w})).slice(0,3).map(function(x){
    return x.syn&&x.syn.length?x.syn[0]:x.w;
  });
  var choices=shuffle([correct].concat(distractors));
  return {
    type:'Synonym',
    tag:'คำพ้องความหมาย (Synonym)',
    word:item.w,
    meaning:item.th,
    prompt:'Which word is closest in meaning to "'+item.w+'"?',
    hint:item.col?'วลีที่พบบ่อย: '+item.col:'',
    options:choices,
    answer:choices.indexOf(correct),
    explain:'"'+item.w+'" ('+item.th+') มีความหมายใกล้เคียงกับ "'+correct+'"'+(item.ant&&item.ant.length?' · ตรงข้าม: '+item.ant.join(', '):'')+(item.col?' · Collocation: '+item.col:'')
  };
}

function makeAntQ(item,all){
  if(!item.ant||!item.ant.length)return makeSynQ(item,all);
  var correct=item.ant[Math.floor(Math.random()*item.ant.length)];
  var distractors=shuffle(all.filter(function(x){return x.w!==item.w&&x.syn&&x.syn.length})).slice(0,3).map(function(x){return x.syn[0]});
  var choices=shuffle([correct].concat(distractors));
  return {
    type:'Antonym',
    tag:'คำตรงข้าม (Antonym)',
    word:item.w,
    meaning:item.th,
    prompt:'Which word is OPPOSITE in meaning to "'+item.w+'"?',
    hint:item.col?'บริบทที่พบบ่อย: '+item.col:'',
    options:choices,
    answer:choices.indexOf(correct),
    explain:'"'+item.w+'" ('+item.th+') มีความหมายตรงข้ามกับ "'+correct+'" (คำพ้อง: '+item.syn.join(', ')+')'
  };
}

function makeWordFormQ(item){
  var forms=parseForms(item.forms);
  if(forms.length<3)return null;
  var templates=[
    {pos:'n',prompt:'Choose the NOUN form related to "'+item.w+'" to complete: "The ______ was discussed at the meeting."'},
    {pos:'v',prompt:'Choose the VERB form related to "'+item.w+'" to complete: "The team plans to ______ the system this week."'},
    {pos:'adj',prompt:'Choose the ADJECTIVE form related to "'+item.w+'" to complete: "This is a very ______ approach for students."'},
    {pos:'adv',prompt:'Choose the ADVERB form related to "'+item.w+'" to complete: "The new policy works ______ across all branches."'}
  ];
  var valid=templates.filter(function(t){return forms.some(function(f){return f.pos===t.pos})});
  if(!valid.length)return null;
  var pick=valid[Math.floor(Math.random()*valid.length)];
  var target=forms.find(function(f){return f.pos===pick.pos});
  var others=forms.filter(function(f){return f.word!==target.word}).map(function(f){return f.word});
  if(others.length<3&&item.syn&&item.syn.length)others.push(item.syn[0]);
  var choices=shuffle([target.word].concat(others.slice(0,3)));
  return {
    type:'Word Form',
    tag:'รูปคำ (Word Family · POS)',
    word:item.w,
    meaning:item.th,
    prompt:pick.prompt,
    hint:'ตระกูลคำของ '+item.w+' ('+item.th+')',
    options:choices,
    answer:choices.indexOf(target.word),
    explain:'ตอบ "'+target.word+'" ('+pick.pos+'.) · ตระกูลคำครบชุด: '+item.forms
  };
}

function buildQuestions(mode){
  var all=pool();
  if(!all.length)return [];
  var picked=shuffle(all).slice(0,16);
  var qs=[];
  for(var i=0;i<picked.length&&qs.length<12;i++){
    var it=picked[i],q=null;
    if(mode==='syn')q=makeSynQ(it,all);
    else if(mode==='wf')q=makeWordFormQ(it)||makeSynQ(it,all);
    else if(mode==='ant')q=makeAntQ(it,all);
    else{
      var r=i%3;
      if(r===0)q=makeSynQ(it,all);
      else if(r===1)q=makeWordFormQ(it)||makeAntQ(it,all);
      else q=makeAntQ(it,all);
    }
    if(q&&q.options.length===4&&q.answer>=0)qs.push(q);
  }
  return qs;
}

var MODE_LABELS={mix:'คละทุกแนว (12 ข้อ)',syn:'Synonym Match',wf:'Word Form (POS)',ant:'Antonym & Contrast'};

function start(mode){
  var m=MODE_LABELS[mode]?mode:'mix';
  var qs=buildQuestions(m);
  if(!qs.length){try{if(W.studioToast)W.studioToast('กำลังโหลดคลังคำศัพท์ TGAT1')}catch(e){}return}
  S={mode:m,qs:qs,i:0,score:0,combo:0,maxCombo:0,startedAt:Date.now(),ans:[]};
  launching=true;nav('game');launching=false;
  render();
}

function render(){
  var a=app();if(!a||!S)return;
  var q=S.qs[S.i],an=S.ans[S.i];
  var opts=q.options.map(function(o,idx){
    var cls='opt rr-opt';
    if(an){if(idx===q.answer)cls+=' is-correct';else if(idx===an.pick)cls+=' is-wrong';else cls+=' is-dim'}
    return '<button type="button" class="'+cls+'" data-ws-pick="'+idx+'"'+(an?' disabled':'')+'><span class="rr-l">'+'ABCD'[idx]+'</span><span class="rr-t" lang="en">'+esc(o)+'</span></button>';
  }).join('');
  var fb=an?'<div class="rr-fb '+(an.ok?'is-ok':'is-bad')+'" role="status"><b>'+(an.ok?'ถูกต้อง! +10 คะแนน'+(S.combo>=3?' · คอมโบ '+S.combo+'x':''):'ยังไม่ใช่ · คำตอบคือ '+'ABCD'[q.answer]+' ('+esc(q.options[q.answer])+')')+'</b><p>'+esc(q.explain)+'</p><button type="button" class="st-btn rr-next" data-ws="next">'+(S.i>=S.qs.length-1?'ดูสรุปคะแนน':'ข้อต่อไป')+'</button></div>':'';
  var modeBtns=['mix','syn','wf','ant'].map(function(k){
    return '<button type="button" class="ws-mode-btn'+(S.mode===k?' is-on':'')+'" data-ws-mode="'+k+'">'+MODE_LABELS[k]+'</button>';
  }).join('');
  a.innerHTML='<section class="rr ws" aria-label="Synonym & Word-Form Sprint">'+
    '<div class="rr-top"><button type="button" class="rr-quit" data-ws="quit">ออก</button>'+
    '<div class="rr-meta"><span class="rr-n">ข้อ '+(S.i+1)+'/'+S.qs.length+'</span><span class="rr-combo">คอมโบ '+S.combo+'x</span><span class="rr-score"><b>'+S.score+'</b> คะแนน</span></div></div>'+
    '<div class="ws-modes" role="tablist" aria-label="โหมด Word Sprint">'+modeBtns+'</div>'+
    '<article class="rr-card'+(an?' has-fb':'')+'"><p class="rr-k">'+esc(q.tag)+'</p>'+
    '<h1 class="rr-q" lang="en">'+esc(q.prompt)+'</h1>'+
    (q.hint?'<p class="ws-hint">'+esc(q.hint)+'</p>':'')+
    '<div class="rr-opts">'+opts+'</div>'+fb+'</article></section>';
  if(an){var btn=a.querySelector('.rr-next');if(btn)btn.focus({preventScroll:true})}
}

function pick(idx){
  if(!S||S.ans[S.i])return;
  var q=S.qs[S.i],ok=idx===q.answer;
  S.ans[S.i]={pick:idx,ok:ok};
  if(ok){S.combo++;S.maxCombo=Math.max(S.maxCombo,S.combo);S.score+=10+(S.combo>=3?2:0)}
  else{S.combo=0}
  render();
  var el=app().querySelector('.rr-opt.'+(ok?'is-correct':'is-wrong'));
  if(el&&!calm())el.classList.add(ok?'rr-pop':'rr-shake');
}

function next(){
  if(!S||!S.ans[S.i])return;
  if(S.i>=S.qs.length-1)finish();
  else{S.i++;render()}
}

function finish(){
  var a=app();if(!a||!S)return;
  var ok=S.ans.filter(function(x){return x&&x.ok}).length;
  var total=S.qs.length;
  var sec=Math.max(1,Math.round((Date.now()-S.startedAt)/1000));
  var best=loadBest();
  if(!best.high||S.score>best.high)best.high=S.score;
  best.runs=(best.runs||0)+1;
  saveBest(best);
  var miss=S.qs.map(function(q,idx){return {q:q,a:S.ans[idx]}}).filter(function(x){return x.a&&!x.a.ok});
  a.innerHTML='<section class="rr rr-end ws" aria-label="สรุปผล Word Sprint">'+
    '<article class="rr-card rr-result"><p class="rr-k">Word-Form &amp; Synonym Sprint · '+esc(MODE_LABELS[S.mode])+'</p>'+
    '<p class="rr-big"><b>'+ok+'/'+total+'</b></p>'+
    '<div class="rr-stats"><p><b>'+S.score+'</b><span>คะแนน (สูงสุด '+best.high+')</span></p><p><b>'+S.maxCombo+'x</b><span>คอมโบสูงสุด</span></p><p><b>'+sec+' วิ</b><span>เวลาที่ใช้</span></p></div>'+
    '<div class="rr-actions"><button type="button" class="st-btn rr-again" data-ws="again" data-ws-m="'+esc(S.mode)+'">เล่นอีกรอบ</button><button type="button" class="st-btn ghost" data-ws="quit">กลับ Game Center</button></div></article>'+
    (miss.length?'<section class="rr-card rr-review"><h2 class="rr-h">คำที่พลาดในรอบนี้ ('+miss.length+')</h2><ol class="rr-miss">'+miss.map(function(x){var q=x.q;return '<li><p class="rr-mq" lang="en">'+esc(q.word)+' — '+esc(q.meaning)+'</p><p><span class="rr-tag is-bad">คุณเลือก</span> <span lang="en">'+esc(q.options[x.a.pick])+'</span></p><p><span class="rr-tag is-ok">ที่ถูก</span> <span lang="en">'+esc(q.options[q.answer])+'</span></p><p class="rr-why">'+esc(q.explain)+'</p></li>'}).join('')+'</ol></section>':'')+
    '</section>';
  if(ok>=10&&W.TGAT1FX&&D.documentElement.getAttribute('data-cz-confetti')!=='off'){try{W.TGAT1FX.confetti()}catch(e){}}
  S=null;
}

function injectCard(){
  var a=app();if(!a||S||a.querySelector('[data-ws-card],.rr,.cc,.ws'))return;
  var p='';try{p=STUDIO_PAGE}catch(e){}
  if(p!=='game')return;
  var best=loadBest();
  var card=D.createElement('article');
  card.className='rr-feature mg-card';
  card.setAttribute('data-ws-card','1');
  card.innerHTML='<div class="rr-feature-copy"><p class="rr-k">ศัพท์ออกสอบ TGAT1 · 80 ตระกูลคำ</p><h2>Synonym &amp; Word-Form Sprint</h2><p>ฝึกจับคู่ Synonym · Antonym · รูปคำ (N/V/Adj/Adv) 12 ข้อรวด สลับช้อยส์ทุกครั้ง'+(best.high?' · สถิติสูงสุด '+best.high+' คะแนน':'')+'</p></div><button type="button" class="st-btn" data-ws="start">เริ่มสปรินต์</button>';
  var host=a.querySelector('.mg-cards');
  if(host)host.appendChild(card);
  else{
    var anchor=a.querySelector('.rr-feature,.st-hero');
    if(anchor&&anchor.parentNode===a)a.insertBefore(card,anchor.nextSibling);
    else a.insertBefore(card,a.firstChild);
  }
}

D.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target.closest('[data-ws],[data-ws-pick],[data-ws-mode]'):null;
  if(!t)return;
  if(t.hasAttribute('data-ws-pick')){pick(+t.getAttribute('data-ws-pick'));return}
  if(t.hasAttribute('data-ws-mode')){start(t.getAttribute('data-ws-mode'));return}
  var k=t.getAttribute('data-ws');
  if(k==='start')start('mix');
  else if(k==='again')start(t.getAttribute('data-ws-m')||'mix');
  else if(k==='next')next();
  else if(k==='quit'){S=null;nav('game')}
});

D.addEventListener('keydown',function(e){
  if(!S||!D.querySelector('#app .ws'))return;
  if(e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
  var k=e.key.toUpperCase(),i='ABCD'.indexOf(k);
  if(i<0&&/^[1-4]$/.test(k))i=+k-1;
  if(i>=0&&!S.ans[S.i]){e.preventDefault();pick(i)}
  else if(e.key==='Enter'&&S.ans[S.i]){e.preventDefault();next()}
});

function boot(){
  W.addEventListener('tgat1:nav',function(){if(!launching&&S)S=null});
  if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(function(){if(!S)injectCard()})}
  injectCard();
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();

W.TGAT1WordSprint=Object.freeze({start:start,poolCount:function(){return pool().length}});
})();
