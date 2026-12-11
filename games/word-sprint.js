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
  var base=(pack&&Array.isArray(pack.vocabBoost))?pack.vocabBoost.slice():[];
  var seen={};
  base.forEach(function(x){if(x&&x.w)seen[String(x.w).toLowerCase()]=1});
  var studio=(W.__TGAT1_DATA&&W.__TGAT1_DATA.studio)||W.STUDIO_DATA;
  if(studio&&Array.isArray(studio.words)){
    var synMap=studio.synonyms||{};
    var antMap=studio.antonyms||{};
    studio.words.forEach(function(w){
      if(!w||!w.w||seen[String(w.w).toLowerCase()])return;
      var rawSyn=w.synonyms||synMap[w.w]||[];
      var rawAnt=w.antonyms||antMap[w.w]||[];
      var syn=Array.isArray(rawSyn)?rawSyn.filter(Boolean):[];
      var ant=Array.isArray(rawAnt)?rawAnt.filter(Boolean):[];
      if(syn.length>=1||w.bridgeCore){
        seen[String(w.w).toLowerCase()]=1;
        base.push({
          w:w.w,
          th:w.th||'',
          pos:w.pos||'n',
          syn:syn.length?syn:[w.w],
          ant:ant,
          fam:w.family||null,
          col:w.collocations||[],
          bridgeCore:!!w.bridgeCore,
          bridgeGroup:w.bridgeGroup||''
        });
      }
    });
  }
  return base;
}

function corpusSubpool(kind){
  if(packEnsure)packEnsure();
  var studio=(W.__TGAT1_DATA&&W.__TGAT1_DATA.studio)||W.STUDIO_DATA||{};
  var words=Array.isArray(studio.words)?studio.words:[];
  var phrases=Array.isArray(studio.phrases)?studio.phrases:[];
  if(kind==='bridge'){
    return words.filter(function(w){return w&&w.bridgeCore&&(w.bridgeGroup==='polysemy'||w.bridgeGroup==='nuance')});
  }
  if(kind==='phrasal'){
    var pWords=words.filter(function(w){return w&&w.bridgeCore&&w.bridgeGroup==='phrasal'});
    return pWords.concat(phrases.filter(function(p){return p&&/phrasal|idiom/i.test(p.type||p.cat||'')}));
  }
  if(kind==='conn'){
    var fWords=words.filter(function(w){return w&&w.bridgeCore&&w.bridgeGroup==='frame'});
    return fWords.concat(phrases.filter(function(p){return p&&/connector|conj|prep|frame|collocation/i.test(p.type||p.cat||'')}));
  }
  return words.filter(function(w){return w&&w.bridgeCore});
}

function packEnsure(){
  try{
    if(W.TGAT1_EXAM_PACK_V56&&typeof W.TGAT1_EXAM_PACK_V56.mergeVocabBoost==='function'){
      W.TGAT1_EXAM_PACK_V56.mergeVocabBoost();
    }
  }catch(_){}
}

function makeCorpusQ(item,allPool,tagLabel,qFormat){
  var drill=W.TGAT1_CORPUS_DRILL;
  if(drill&&typeof drill.buildQuestionForItem==='function'){
    var built=drill.buildQuestionForItem(item,allPool,qFormat||'cloze',Math.floor(Math.random()*97)+1);
    if(built&&Array.isArray(built.options)&&built.options.length===4){
      return {
        type:tagLabel,
        tag:tagLabel,
        word:item.w,
        meaning:item.th||'',
        prompt:built.kind==='cloze'?(built.context+' — Fill in the blank:'):(built.context+' — What does "'+item.w+'" mean here?'),
        hint:built.contextTh?('บริบท: '+built.contextTh):'',
        options:built.options,
        answer:built.answer,
        explain:built.clarityNote||('คำตอบที่ถูกคือ "'+built.options[built.answer]+'"')
      };
    }
  }
  return null;
}

function fmtCol(col){
  return Array.isArray(col)?col.join(' · '):String(col||'');
}

function parseForms(item){
  var out=[],seen={};
  if(item&&item.fam&&typeof item.fam==='object'){
    ['n','v','adj','adv'].forEach(function(pos){
      var w=String(item.fam[pos]||'').trim();
      if(w&&w!=='—'&&w!=='-'&&!seen[w.toLowerCase()]){
        seen[w.toLowerCase()]=1;
        out.push({word:w,pos:pos});
      }
    });
  }
  if(!out.length&&item&&item.forms){
    String(item.forms).split('/').forEach(function(part){
      var m=/^(.+?)\s*\(([^)]+)\)$/.exec(part.trim());
      if(m)out.push({word:m[1].trim(),pos:m[2].trim().toLowerCase()});
    });
  }
  return out;
}

function makeSynQ(item,all){
  var correct=item.syn[Math.floor(Math.random()*item.syn.length)];
  var lg=W.TGAT1CoreLogic;
  var rawPool=(lg&&typeof lg.pickPosMatchedDistractors==='function')
    ? lg.pickPosMatchedDistractors({w:correct},all,'',5)
    : shuffle(all.filter(function(x){return x.w!==item.w}));
  var distractors=rawPool.filter(function(x){return x.w!==item.w}).slice(0,3).map(function(x){
    return x.syn&&x.syn.length?x.syn[0]:x.w;
  });
  var choices=shuffle([correct].concat(distractors));
  var colTxt=fmtCol(item.col);
  return {
    type:'Synonym',
    tag:'คำพ้องความหมาย (Synonym)',
    word:item.w,
    meaning:item.th,
    prompt:'Which word is closest in meaning to "'+item.w+'"?',
    hint:colTxt?'วลีที่พบบ่อย: '+colTxt:'',
    options:choices,
    answer:choices.indexOf(correct),
    explain:'"'+item.w+'" ('+item.th+') มีความหมายใกล้เคียงกับ "'+correct+'"'+(item.ant&&item.ant.length?' · ตรงข้าม: '+item.ant.join(', '):'')+(colTxt?' · Collocation: '+colTxt:'')
  };
}

function makeAntQ(item,all){
  if(!item.ant||!item.ant.length)return makeSynQ(item,all);
  var correct=item.ant[Math.floor(Math.random()*item.ant.length)];
  var lg=W.TGAT1CoreLogic;
  var candPool=all.filter(function(x){return x.w!==item.w&&x.syn&&x.syn.length});
  var picked=(lg&&typeof lg.pickPosMatchedDistractors==='function')
    ? lg.pickPosMatchedDistractors({w:correct},candPool,'',5)
    : shuffle(candPool);
  var distractors=picked.filter(function(x){return x.w!==item.w}).slice(0,3).map(function(x){return x.syn[0]});
  var choices=shuffle([correct].concat(distractors));
  var colTxt=fmtCol(item.col);
  return {
    type:'Antonym',
    tag:'คำตรงข้าม (Antonym)',
    word:item.w,
    meaning:item.th,
    prompt:'Which word is OPPOSITE in meaning to "'+item.w+'"?',
    hint:colTxt?'บริบทที่พบบ่อย: '+colTxt:'',
    options:choices,
    answer:choices.indexOf(correct),
    explain:'"'+item.w+'" ('+item.th+') มีความหมายตรงข้ามกับ "'+correct+'" (คำพ้อง: '+item.syn.join(', ')+')'
  };
}

function makeWordFormQ(item,all){
  var forms=parseForms(item);
  if(forms.length<3)return null;
  var tplByPos={
    n:[
      'Complete the sentence ("'+item.w+'"): "The ______ was discussed in detail at the meeting."',
      'Complete the sentence ("'+item.w+'"): "We observed a clear ______ after collecting the data."',
      'Complete the sentence ("'+item.w+'"): "Proper ______ helps prevent unnecessary delays."'
    ],
    v:[
      'Complete the sentence ("'+item.w+'"): "The committee plans to ______ the procedure next month."',
      'Complete the sentence ("'+item.w+'"): "Good leaders learn how to ______ resources fairly."',
      'Complete the sentence ("'+item.w+'"): "We need to ______ this issue before submitting the report."'
    ],
    adj:[
      'Complete the sentence ("'+item.w+'"): "This is a very ______ method for first-year students."',
      'Complete the sentence ("'+item.w+'"): "The manager proposed an ______ plan to cut expenses."',
      'Complete the sentence ("'+item.w+'"): "Their schedule remains remarkably ______ during finals."'
    ],
    adv:[
      'Complete the sentence ("'+item.w+'"): "The new software performs ______ under heavy traffic."',
      'Complete the sentence ("'+item.w+'"): "Conditions changed ______ over the past five years."',
      'Complete the sentence ("'+item.w+'"): "Please state your expectations ______ at the start."'
    ]
  };
  var validPos=Object.keys(tplByPos).filter(function(pos){return forms.some(function(f){return f.pos===pos})});
  if(!validPos.length)return null;
  var pickPos=validPos[Math.floor(Math.random()*validPos.length)];
  var tplList=tplByPos[pickPos];
  var pickPrompt=tplList[Math.floor(Math.random()*tplList.length)];
  var target=forms.find(function(f){return f.pos===pickPos});
  var others=forms.filter(function(f){return f.word!==target.word}).map(function(f){return f.word});
  if(others.length<3&&item.syn&&item.syn.length){
    for(var si=0;si<item.syn.length&&others.length<3;si++){
      if(others.indexOf(item.syn[si])<0&&item.syn[si]!==target.word)others.push(item.syn[si]);
    }
  }
  if(others.length<3&&Array.isArray(all)){
    var extra=shuffle(all.filter(function(x){return x.w!==item.w})).slice(0,3);
    for(var ei=0;ei<extra.length&&others.length<3;ei++){
      if(others.indexOf(extra[ei].w)<0&&extra[ei].w!==target.word)others.push(extra[ei].w);
    }
  }
  var choices=shuffle([target.word].concat(others.slice(0,3)));
  var famSummary=forms.map(function(f){return f.pos+'. '+f.word}).join(' / ');
  return {
    type:'Word Form',
    tag:'รูปคำ (Word Family · POS)',
    word:item.w,
    meaning:item.th,
    prompt:pickPrompt,
    hint:'วิเคราะห์ตำแหน่งในประโยค (tense / a,an,the / adj / -ly) · ตระกูลคำ: '+item.th,
    options:choices,
    answer:choices.indexOf(target.word),
    explain:'ตอบ "'+target.word+'" ('+pickPos+'.) · ตระกูลคำครบชุด: '+famSummary
  };
}

function buildQuestions(mode){
  packEnsure();
  if(mode==='bridge'||mode==='phrasal'||mode==='conn'){
    var cPool=corpusSubpool(mode);
    if(cPool.length>=4){
      var pickedC=shuffle(cPool).slice(0,16);
      var cQs=[];
      var tagMap={
        bridge:'⚡ พื้นฐานปราบเซียน A1–B2 (Polysemy & Nuance)',
        phrasal:'กริยาวลี & สำนวนออกสอบ (Phrasal Verbs & Idioms)',
        conn:'คำเชื่อม & โครงสร้างประโยค (Connectors & Frames)'
      };
      for(var ci=0;ci<pickedC.length&&cQs.length<12;ci++){
        var fmt=(mode==='conn')?'cloze':(ci%2===0?'cloze':'meaning');
        var cq=makeCorpusQ(pickedC[ci],cPool,tagMap[mode],fmt);
        if(cq&&cq.options.length===4&&cq.answer>=0)cQs.push(cq);
      }
      if(cQs.length)return cQs;
    }
  }
  var all=pool();
  if(!all.length)return [];
  var picked=shuffle(all).slice(0,16);
  var qs=[];
  for(var i=0;i<picked.length&&qs.length<12;i++){
    var it=picked[i],q=null;
    if(mode==='syn')q=makeSynQ(it,all);
    else if(mode==='wf')q=makeWordFormQ(it,all)||makeSynQ(it,all);
    else if(mode==='ant')q=makeAntQ(it,all);
    else{
      var r=i%3;
      if(r===0)q=makeSynQ(it,all);
      else if(r===1)q=makeWordFormQ(it,all)||makeAntQ(it,all);
      else q=makeAntQ(it,all);
    }
    if(q&&q.options.length===4&&q.answer>=0)qs.push(q);
  }
  return qs;
}

var MODE_LABELS={
  mix:'คละทุกแนว (12 ข้อ)',
  bridge:'⚡ พื้นฐานปราบเซียน A1–B2',
  phrasal:'กริยาวลี & สำนวน',
  conn:'คำเชื่อม & โครงสร้าง',
  syn:'Synonym Match',
  wf:'Word Form (POS)',
  ant:'Antonym & Contrast'
};

function isZen(){try{return JSON.parse(localStorage.getItem('tgat1_zen_game_v1')||'false')===true}catch(e){return false}}
function gameLvl(){try{return JSON.parse(localStorage.getItem('tgat1_game_lvl_v1')||'"all"')||'all'}catch(e){return 'all'}}

function start(mode){
  var m=MODE_LABELS[mode]?mode:'mix';
  var qs=buildQuestions(m);
  if(!qs.length){try{if(W.studioToast)W.studioToast('กำลังโหลดคลังคำศัพท์ TGAT1')}catch(e){}return}
  S={mode:m,qs:qs,i:0,score:0,combo:0,maxCombo:0,startedAt:Date.now(),ans:[],zen:isZen(),lvl:gameLvl()};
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
  var modeBtns=['mix','bridge','phrasal','conn','syn','wf','ant'].map(function(k){
    return '<button type="button" class="ws-mode-btn'+(S.mode===k?' is-on':'')+'" data-ws-mode="'+k+'">'+MODE_LABELS[k]+'</button>';
  }).join('');
  a.innerHTML='<section class="rr ws" aria-label="Synonym & Word-Form Sprint">'+
    '<div class="rr-top"><button type="button" class="rr-quit" data-ws="quit">ออก</button>'+
    '<div class="rr-meta"><span class="rr-n">ข้อ '+(S.i+1)+'/'+S.qs.length+(S.zen?' · 🌿 Zen':'')+(S.lvl&&S.lvl!=='all'?' · ระดับ '+esc(S.lvl):'')+'</span><span class="rr-combo">คอมโบ '+S.combo+'x</span><span class="rr-score"><b>'+S.score+'</b> คะแนน</span></div></div>'+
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
  else if(!S.zen){S.combo=0}
  try{
    if(W.STUDIO_VSTATE&&W.STUDIO_VSTATE.items&&q&&q.word){
      var old=W.STUDIO_VSTATE.items[q.word]||{reps:0};
      W.STUDIO_VSTATE.items[q.word]={
        status:ok?'known':'again',
        reps:(Number(old.reps)||0)+1,
        interval:ok?3:0,
        due:ok?(Date.now()+3*86400000):Date.now(),
        last:Date.now()
      };
      if(typeof W.studioSaveVState==='function')W.studioSaveVState();
    }
    if(W.TGAT1Hub&&typeof W.TGAT1Hub.syncExternalResult==='function'&&q){
      W.TGAT1Hub.syncExternalResult({
        word:q.word,
        ok:ok,
        category:S.mode==='conn'?'tc.connector':(S.mode==='wf'?'tc.word-form':(S.mode==='phrasal'?'qr.idiom':'tc.vocab')),
        topic:q.tag,
        prompt:q.prompt,
        selected:q.options[idx]||'',
        answer:q.options[q.answer]||'',
        why:q.explain||'',
        source:'word-sprint'
      });
    }
  }catch(_){}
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
  try{if(W.TGAT1V65Labs&&typeof W.TGAT1V65Labs.recordGameRun==='function')W.TGAT1V65Labs.recordGameRun('WordSprint',S.score)}catch(_){}
  var miss=S.qs.map(function(q,idx){return {q:q,a:S.ans[idx]}}).filter(function(x){return x.a&&!x.a.ok});
  a.innerHTML='<section class="rr rr-end ws" aria-label="สรุปผล Word Sprint">'+
    '<article class="rr-card rr-result"><p class="rr-k">Word-Form &amp; Synonym Sprint · '+esc(MODE_LABELS[S.mode])+(S.zen?' · 🌿 Zen Mode':'')+'</p>'+
    '<p class="rr-big"><b>'+ok+'/'+total+'</b></p>'+
    '<div class="rr-stats"><p><b>'+S.score+'</b><span>คะแนน (สูงสุด '+best.high+')</span></p><p><b>'+S.maxCombo+'x</b><span>คอมโบสูงสุด</span></p><p><b>'+(S.zen?'สบายๆ':sec+' วิ')+'</b><span>'+(S.zen?'โหมด Zen':'เวลาที่ใช้')+'</span></p></div>'+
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
  card.setAttribute('data-gc-sec','vocab');
  card.innerHTML='<div class="rr-feature-copy"><p class="rr-k">ศัพท์ วลี &amp; คำเชื่อม TGAT1 · 7 โหมดสปรินต์</p><h2>Vocab, Phrasal &amp; Connector Sprint</h2><p>ฝึกจับคู่ Synonym · Antonym · รูปคำ (POS) · พื้นฐานปราบเซียน A1–B2 · กริยาวลี · คำเชื่อม 12 ข้อรวด'+(best.high?' · สถิติสูงสุด '+best.high+' คะแนน':'')+'</p></div>'+
    '<div class="st-inline"><button type="button" class="st-btn" data-ws="start">เริ่มคละหมวด</button><button type="button" class="st-btn secondary small" data-ws-mode="bridge">⚡ พื้นฐาน A1–B2</button><button type="button" class="st-btn secondary small" data-ws-mode="phrasal">🔗 กริยาวลี</button><button type="button" class="st-btn secondary small" data-ws-mode="conn">🧭 คำเชื่อม</button></div>';
  var vocabSec=a.querySelector('[data-gc-sec="vocab"]');
  if(vocabSec&&vocabSec.parentNode===a)vocabSec.insertBefore(card,vocabSec.firstChild);
  else{
    var anchor=a.querySelector('#gcCatBar,.rr-feature,.st-hero');
    if(anchor&&anchor.parentNode===a)a.insertBefore(card,anchor.nextSibling);
    else a.insertBefore(card,a.firstChild);
  }
  var active=a.querySelector('#gcCatBar .is-active');
  if(active&&typeof W.studioGameFilter==='function')W.studioGameFilter(active.getAttribute('data-gc-tab')||'exam');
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

W.TGAT1WordSprint=Object.freeze({
  start:start,
  open:start,
  modes:Object.keys(MODE_LABELS),
  poolCount:function(){return pool().length}
});
})();
