/* ============================================================================
 * core/grammar-reading-engine.js — TGAT1 English Studio Core Domain Module
 * Grammar Clinic, Reading Trainer, Unified Vocab Progress, Learning Intelligence & Explanations
 * Extracted via Strangler Fig (Wave 2) for clean domain separation.
 * ============================================================================ */

/* ===== 19 · 13-learning-modules.js ===== */
// v30 completion layer: expanded Grammar Clinic + persistent Reading error review + unified learning log
(function(){
'use strict';
const GKEY='tgat1_studio_grammar_clinic_v1', RKEY='tgat1_studio_reading_trainer_v1';
/* v48.29.0: ข้อมูล Reading Trainer มีได้ 2 รูปแบบในเครื่องผู้ใช้จริง
     (ก) {practiced:{R1:true, R2:true}}     <- รูปแบบที่ตัวอ่านปัจจุบันคาดหวัง
     (ข) [{id:'R1',ok:true,at:...}, ...]    <- รูปแบบที่เคยถูกเขียนไว้
   เดิมอ่านแบบ (ก) อย่างเดียว -> ผู้ใช้ที่ข้อมูลเป็น (ข) เห็น "ชุดที่เคยฝึก 0/7"
   ทั้งที่เคยฝึกครบแล้ว ฟังก์ชันนี้แปลงให้อ่านได้ทั้งสองแบบโดยไม่ต้องย้ายข้อมูลเดิม */
function studioReadingDoneIds(){
  try{
    const raw=JSON.parse(localStorage.getItem(RKEY)||'null');
    if(Array.isArray(raw))return [...new Set(raw.filter(x=>x&&x.id).map(x=>String(x.id)))];
    if(raw&&typeof raw==='object'&&raw.practiced&&typeof raw.practiced==='object')
      return Object.keys(raw.practiced).filter(k=>raw.practiced[k]);
    return [];
  }catch(_){return []}
}
function studioReadingDoneCount(){return studioReadingDoneIds().length}
window.studioReadingDoneIds=studioReadingDoneIds;
window.studioReadingDoneCount=studioReadingDoneCount;
const grammar=[
{t:'Tenses',rule:'ดู time marker และความสัมพันธ์ของเหตุการณ์ก่อนเลือกรูปกริยา',ex:'By the time we arrived, the film had started.',th:'เมื่อเราไปถึง หนังเริ่มไปก่อนแล้ว จึงใช้ past perfect กับเหตุการณ์ที่เกิดก่อน',qs:[['She usually ___ to school by bus.',['go','goes','is going','went'],1,'usually บอกกิจวัตร และประธาน she เป็นเอกพจน์ จึงใช้ goes'],['I ___ this book twice so far.',['read','am reading','have read','had read'],2,'so far เชื่อมผลถึงปัจจุบัน จึงใช้ present perfect'],['By the time the guests arrived, we ___ dinner.',['finish','finished','have finished','had finished'],3,'การทำอาหารเสร็จก่อนแขกมาถึงในอดีต ใช้ past perfect']]},
{t:'Subject–Verb Agreement',rule:'หาประธานหลัก ไม่ให้คำนามที่คั่นกลางหลอก',ex:'The list of items is on the desk.',th:'ประธานคือ list ไม่ใช่ items',qs:[['Each of the students ___ a locker.',['have','has','are having','were'],1,'Each เป็นประธานเอกพจน์'],['The quality of these products ___ improved.',['have','are','has','were'],2,'ประธานหลักคือ quality'],['Neither the teacher nor the students ___ ready.',['is','was','are','has'],2,'เมื่อ neither…nor เชื่อมประธานต่างจำนวน กริยามักสอดคล้องกับประธานที่อยู่ใกล้ที่สุดคือ students']]},
{t:'Conditionals',rule:'ดูความจริง สมมติที่เป็นไปได้ หรือสมมติย้อนอดีต',ex:'If I had known, I would have called.',th:'สมมติสวนอดีต: If + past perfect, would have + V3',qs:[['If water reaches 100°C, it ___.',['boil','boils','boiled','would boil'],1,'zero conditional (ความจริงทางวิทยาศาสตร์) ใช้ present simple ทั้งสองส่วน: reaches … boils'],['If it rains tomorrow, we ___ indoors.',['stay','stayed','will stay','would stay'],2,'first conditional: If + present, will + V1'],['If she had studied, she ___ the test.',['passes','will pass','would pass','would have passed'],3,'third conditional ใช้ would have + V3']]},
{t:'Passive Voice',rule:'กรรม/ผู้ถูกกระทำเป็นจุดเน้น ใช้ be + V3 และเลือก tense ให้ตรง',ex:'The bridge was built in 1990.',th:'สะพานถูกสร้างในอดีต',qs:[['The emails ___ every morning.',['send','are sent','sent','is sending'],1,'ประธาน emails ถูกส่งเป็นกิจวัตร ใช้ present simple passive'],['The report ___ yesterday.',['publishes','is published','was published','has publish'],2,'yesterday บอกอดีต ใช้ was + V3'],['The room is being ___.',['clean','cleaned','cleaning','cleans'],1,'present continuous passive = is being + V3']]},
{t:'Relative Clauses',rule:'เลือก relative pronoun ตามหน้าที่และสิ่งที่อ้างถึง',ex:'The student who won the prize is my friend.',th:'who ใช้แทนคนและทำหน้าที่ประธาน',qs:[['The woman ___ called you is my aunt.',['which','whose','who','where'],2,'who แทนคนและเป็นประธานของ called'],['This is the book ___ I bought yesterday.',['who','that','where','whose'],1,'that ใช้แทนสิ่งของใน defining clause'],['The artist ___ work was displayed won an award.',['who','whom','whose','which'],2,'whose แสดงความเป็นเจ้าของ: ผลงานของศิลปิน']]},
{t:'Conjunctions & Contrast',rule:'although/even though + clause; despite/in spite of + noun หรือ V-ing',ex:'Although it was raining, we continued.',th:'although ตามด้วยประโยคที่มีประธานและกริยา',qs:[['___ the heavy rain, the match continued.',['Although','Despite','Because','However'],1,'despite ตามด้วย noun phrase คือ the heavy rain'],['___ she was tired, she finished the task.',['Despite','In spite','Although','However'],2,'although ตามด้วยประโยค she was tired'],['The plan is expensive. ___, it may save time.',['Despite','Although','However','Because'],2,'however เชื่อมความขัดแย้งระหว่างประโยค']]},
{t:'Gerund & Infinitive',rule:'จำรูปกริยาที่ตามหลัง verb แต่ละคำเป็นกลุ่มคำ',ex:'avoid making mistakes / decide to leave',th:'avoid ตามด้วย V-ing; decide ตามด้วย to-infinitive',qs:[['They decided ___ early.',['leave','leaving','to leave','left'],2,'decide ตามด้วย to + V1'],['Please avoid ___ personal information.',['share','to share','sharing','shared'],2,'avoid ตามด้วย V-ing'],['She suggested ___ a short break.',['take','to take','taking','took'],2,'suggest ตามด้วย V-ing']]},
{t:'Articles & Quantifiers',rule:'พิจารณาคำนามนับได้/นับไม่ได้ และความเฉพาะเจาะจง',ex:'an honest person / many books / much information',th:'honest ขึ้นต้นเสียงสระ; information นับไม่ได้',qs:[['There isn’t ___ information in the file.',['many','much','a few','several'],1,'information เป็นคำนามนับไม่ได้ ใช้ much'],['She bought ___ umbrella.',['a','an','many','no article'],1,'umbrella ขึ้นต้นด้วยเสียงสระ ใช้ an'],['Only ___ students passed; just three.',['a little','much','a few','little'],2,'students นับได้พหูพจน์ ใช้ a few']]}
];

// Additional practice tier: two extra questions per topic (40 questions total across 8 topics).
grammar[0].qs.push(
 ['They ___ in Bangkok since 2021.',['live','lived','have lived','are living'],2,'since ระบุจุดเริ่มต้นที่ต่อเนื่องถึงปัจจุบัน ใช้ present perfect'],
 ['At 9 p.m. last night, I ___ for my exam.',['study','studied','was studying','have studied'],2,'เหตุการณ์กำลังดำเนินอยู่ ณ เวลาหนึ่งในอดีต ใช้ past continuous']);
grammar[1].qs.push(
 ['A number of applicants ___ waiting outside.',['is','are','was','has'],1,'a number of + plural noun ใช้กริยาพหูพจน์'],
 ['The number of applicants ___ increased.',['have','are','has','were'],2,'the number of เป็นประธานเอกพจน์']);
grammar[2].qs.push(
 ['If I ___ more time, I would learn another language.',['have','had','will have','am having'],1,'second conditional: If + past simple, would + V1'],
 ['Unless you hurry, you ___ the train.',['miss','missed','will miss','would have missed'],2,'unless มีความหมายว่า if not; first conditional ใช้ will ในผลลัพธ์']);
grammar[3].qs.push(
 ['The documents ___ by the manager tomorrow.',['will review','will be reviewed','reviewed','are reviewing'],1,'อนาคต passive ใช้ will be + V3'],
 ['Someone has stolen my bicycle. My bicycle ___.',['has stolen','has been stolen','was stealing','is stealing'],1,'present perfect passive = has/have been + V3']);
grammar[4].qs.push(
 ['The restaurant ___ we had dinner was crowded.',['who','whose','where','which'],2,'where ใช้แทนสถานที่และทำหน้าที่บอกสถานที่ในอนุประโยค'],
 ['My brother, ___ lives in Chiang Mai, is a doctor.',['which','who','whose','whom'],1,'who ใช้แทนคนใน non-defining relative clause']);
grammar[5].qs.push(
 ['He was tired, ___ he continued working.',['because','so','but','unless'],2,'but เชื่อมใจความที่ขัดแย้งกัน'],
 ['You can borrow my notes ___ you return them tomorrow.',['as long as','although','despite','whereas'],0,'as long as แปลว่า ตราบใดที่/โดยมีเงื่อนไขว่า']);
grammar[6].qs.push(
 ['She is interested in ___ abroad.',['study','to study','studying','studied'],2,'หลัง preposition in ใช้ gerund (V-ing)'],
 ['I hope ___ you again soon.',['see','seeing','to see','saw'],2,'hope ตามด้วย to-infinitive']);
grammar[7].qs.push(
 ['There are ___ chairs for everyone.',['enough','much','little','any'],0,'enough ใช้บอกว่ามีจำนวนเพียงพอ และวางหน้าคำนามพหูพจน์ได้'],
 ['We have very ___ time, so let’s begin.',['few','many','little','several'],2,'time ในความหมายเวลาเป็นคำนามนับไม่ได้ ใช้ little']);

let gStateRaw={};try{gStateRaw=JSON.parse(localStorage.getItem(GKEY)||'{}')}catch(e){(window.TGAT1_ERR||Object)(e,'app')};
let rStateRaw={};try{rStateRaw=JSON.parse(localStorage.getItem(RKEY)||'{}')}catch(e){(window.TGAT1_ERR||Object)(e,'app')};
let gState=window.TGAT1LearningStateGuard
  ?window.TGAT1LearningStateGuard.normalizeGrammarState(gStateRaw,grammar)
  :{total:0,correct:0,done:0,topics:{},history:[]};
let rState=window.TGAT1LearningStateGuard
  ?window.TGAT1LearningStateGuard.normalizeReadingState(rStateRaw,VLT_BANK)
  :{questions:{},questionHistory:[],history:[],practiced:{}};
let gRun=null,rRun=null;
// Public read-only bridges for quality layers; keep the canonical runtime state in this module.
window.STG_getCurrentQuestion=()=>{try{const run=gRun,q=run&&grammar?.[run.topic]?.qs?.[run.index];return q?{topic:run.topic,index:run.index,topicTitle:grammar[run.topic].t,prompt:q[0],options:q[1],answer:q[2],explanation:q[3]}:null}catch(_){return null}};
window.STR_getCurrentQuestion=()=>{try{const run=rRun,q=run&&run.qs?.[run.index];return q?{passage:run.i,index:run.index,topic:q.topic,prompt:q.prompt,context:q.context||run.context||'',options:q.options,answer:q.answer,explanation:q.explanation||q.hint||'',id:q.id}:null}catch(_){return null}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){(window.TGAT1_ERR||Object)(e,'app')}};
function recordLearningActivity(entry){try{const k='tgat1_studio_learning_activity_v1',a=JSON.parse(localStorage.getItem(k)||'[]');a.push(entry);if(a.length>5000)a.splice(0,a.length-5000);localStorage.setItem(k,JSON.stringify(a))}catch(e){(window.TGAT1_ERR||Object)(e,'app')}}
let gTab='core',rTab='passages',rTimer=null,rStartAt=0;
function stopReadingTimer(){if(rTimer){clearInterval(rTimer);rTimer=null}}
function startReadingTimer(){stopReadingTimer();rStartAt=Date.now();rTimer=setInterval(()=>{const el=document.getElementById('strTimerVal');if(!el){stopReadingTimer();return}const sec=Math.floor((Date.now()-rStartAt)/1000);const m=Math.floor(sec/60),s=sec%60;el.textContent=m+':'+(s<10?'0':'')+s;el.classList.toggle('is-warn',sec>=75&&sec<90);el.classList.toggle('is-over',sec>=90)},1000)}
if(typeof window.addEventListener==='function')window.addEventListener('tgat1:nav',stopReadingTimer);

window.STG_setTab=tab=>{gTab=tab||'core';renderGrammar()};
function renderGrammar(){
 STUDIO_PAGE='grammar';studioUpdateChrome('grammar');const app=document.getElementById('app');
 const done=gState.done||0,acc=gState.total?Math.round(gState.correct/gState.total*100):0;
 const latest=new Map();(gState.history||[]).forEach(h=>{const k=h.topic+':'+h.question;const prev=latest.get(k);if(!prev||(h.at||0)>=(prev.at||0))latest.set(k,h)});
 const review=[...latest.values()].filter(h=>!h.correct).sort((a,b)=>(b.at||0)-(a.at||0));
 const gm=window.TGAT1GrammarMastery;
 const tcCount=gm?gm.passages().length:0;
 const se=window.TGAT1_STRUCTURE_EXTRA;
 const extraCount=(se&&Array.isArray(se.items)&&se.items.length)||588;
 const extraFams=(se&&Array.isArray(se.families)&&se.families.length)||27;
 const tabs=[
   ['core','บทเรียน 3 ขั้น + ฝึกหลัก (8 หัวข้อ)'],
   ['tc','ย่อหน้า Text Completion ('+tcCount+' บท)'],
   ['extra','คลังเสริม '+extraFams+' หัวข้อ ('+extraCount+' ข้อ)'],
   ['review','ข้อที่ต้องทบทวน ('+review.length+')']
 ];
 let bodyHtml='';
  if(gTab==='core'){
    bodyHtml=`<div class="st-grid two u-mt-14">${grammar.map((x,i)=>`<article class="st-card gm-topic-card"><div class="st-eyebrow">TOPIC ${i+1} · ${x.qs.length} ข้อฝึก</div><h2 class="u-h-sm">${esc(x.t)}</h2><p class="st-subtitle">${esc(x.rule)}</p><div class="st-alert" style="margin:10px 0"><b>${esc(x.ex)}</b><br>${esc(x.th)}</div>${gm?gm.renderBridgeHtml(x.t,{collapsible:true}):''}<div class="st-inline u-mt-10"><button class="st-btn" ${__act('STG_start',i)}>ฝึกหัวข้อนี้ ${x.qs.length} ข้อ</button><button type="button" class="st-btn secondary small" ${__act('TGAT1_CORPUS_DRILL.startTopic',x.t,15)}>🔗 โจทย์คลังศัพท์ &amp; คำเชื่อมหัวข้อนี้</button><span class="st-tag">${gState.topics?.[i]?.total||0} ข้อ · ${gState.topics?.[i]?.total?Math.round(gState.topics[i].correct/gState.topics[i].total*100):0}%</span></div></article>`).join('')}</div>`;
  }else if(gTab==='tc'){
    bodyHtml=`<div class="u-mt-14">${gm?gm.renderTextCompletionListHtml():'<div class="st-card"><p class="st-subtitle">กำลังโหลดชุด Text Completion…</p></div>'}</div>`;
  }else if(gTab==='extra'){
    bodyHtml=`<div class="u-mt-14">${gm?gm.renderTargetedDrillsHtml():''}<div id="geMountSlot" class="u-mt-14"></div></div>`;
  }else{
    bodyHtml=`<div class="st-card u-mt-14"><div class="st-section-head"><div><h2>ข้อ Grammar ที่ต้องทบทวน</h2><p>แสดงข้อที่คำตอบล่าสุดยังผิด โดยรวมประวัติซ้ำของข้อเดียวกัน</p></div><span class="st-tag">${review.length} ข้อ</span></div>${review.map((h,i)=>`<div class="st-row" data-stg-wrong-extra="${i>=20?'1':'0'}" style="${i>=20?'display:none':''}"><div><b>${esc(grammar[h.topic]?.t||'Grammar')} · ข้อ ${h.question+1}</b><small>${esc(h.prompt)} · ตอบล่าสุดยังไม่ถูก</small></div><button class="st-btn secondary small" ${__act('STG_review',h.topic,h.question)}>ดูเฉลย</button></div>`).join('')||'<p class="st-subtitle">ยังไม่มีข้อที่ต้องทบทวน</p>'}${review.length>20?`<button class="st-btn secondary small" type="button" data-total="${review.length}" data-expanded="false" data-act="call" data-fn="STG_toggleWrongQueue" data-pass="el">ดูทั้งหมด ${review.length} ข้อ</button>`:''}</div>`;
  }
  app.innerHTML=`<div class="st-section-head"><div><div class="st-eyebrow">GRAMMAR CLINIC · บทเรียน 3 ขั้น + TEXT COMPLETION + คลังเสริม</div><h1 class="st-title">Grammar Clinic</h1><p class="st-subtitle">เชื่อมจากกฎง่าย → จุดหลอกข้อสอบจริง TGAT1 → สูตรตัดตัวเลือก 3 ขั้น พร้อมฝึกเติมคำในย่อหน้าจริง</p></div><div class="st-inline"><button type="button" class="st-btn secondary small" ${__act('TGAT1_CORPUS_DRILL.startTopic','Connectors & Sentence Structure',15)}>🔗 ฝึกโจทย์คำเชื่อม &amp; โครงสร้าง (15 ข้อ)</button><button type="button" class="st-btn secondary small" ${__act('TGAT1_CORPUS_DRILL.startTopic','Word Form & Modifiers',15)}>⚡ ฝึกโจทย์รูปคำ &amp; คู่สับสน (15 ข้อ)</button></div></div>
  <div class="st-grid three"><div class="st-card st-kpi"><div class="st-kpi-label">ตอบแล้ว</div><div class="st-kpi-value">${gState.total||0}</div><div class="st-kpi-foot">ข้อ</div></div><div class="st-card st-kpi"><div class="st-kpi-label">ความแม่นยำ</div><div class="st-kpi-value">${acc}%</div><div class="st-kpi-foot">จากประวัติทั้งหมด</div></div><div class="st-card st-kpi"><div class="st-kpi-label">หัวข้อที่ฝึก</div><div class="st-kpi-value">${done}/8</div><div class="st-kpi-foot">มีผลการฝึกแล้ว</div></div></div>
  <div class="gm-subtabs" role="tablist" aria-label="หมวดย่อย Grammar Clinic">${tabs.map(([k,lbl])=>`<button type="button" role="tab" class="gm-subtab${gTab===k?' is-active':''}" aria-selected="${gTab===k?'true':'false'}" ${__act('STG_setTab',k)}>${esc(lbl)}</button>`).join('')}</div>
  ${bodyHtml}`;
  if(window.TGAT1DecorateSecondary)window.TGAT1DecorateSecondary('grammar',{
    title:'Grammar Clinic',desc:'เรียนกฎ 3 ขั้น เทียบง่ายกับข้อสอบจริง TGAT1 และฝึกเติมคำในย่อหน้า',
    eyebrow:'UNDERSTAND · BRIDGE · MASTER',icon:'Aa',
    chips:()=>{const v=[...app.querySelectorAll(':scope > .st-grid .st-kpi-value')].map(x=>x.textContent.trim());return [`8 หัวข้อหลัก + ${tcCount} ย่อหน้า TC`,`คลังเสริม ${extraCount} ข้อ`,`${v[0]||'0'} ANSWERED`]},
    progress:()=>{const v=[...app.querySelectorAll(':scope > .st-grid .st-kpi-value')].map(x=>x.textContent.trim());const n=Number(v[2]?.split('/')[0]||0);return Math.max(0,Math.min(100,n/8*100))},
    cta:{label:'ฝึกคลังเสริม '+extraFams+' หัวข้อ →',run:()=>STG_setTab('extra')}
  });
}
window.STG_toggleWrongQueue=btn=>{const card=btn.closest('.st-card');if(!card)return;const expand=btn.dataset.expanded!=='true';card.querySelectorAll('[data-stg-wrong-extra="1"]').forEach(el=>{el.style.display=expand?'':'none'});btn.dataset.expanded=expand?'true':'false';btn.textContent=expand?'แสดงน้อยลง':`ดูทั้งหมด ${btn.dataset.total} ข้อ`};
window.STG_review=(topic,index)=>{const t=grammar[topic],q=t&&t.qs[index];if(!q)return;const app=document.getElementById('app');const h=(gState.history||[]).filter(x=>x.topic===topic&&x.question===index).sort((a,b)=>(b.at||0)-(a.at||0));app.innerHTML=`<div class="st-section-head"><div><div class="st-eyebrow">GRAMMAR ANSWER REVIEW</div><h1 class="st-title">${esc(t.t)} · ข้อ ${index+1}</h1></div><button class="st-btn ghost" data-act="call" data-fn="renderGrammarBack">กลับ</button></div><div class="st-card"><h2>${esc(q[0])}</h2>${q[1].map((o,j)=>`<div class="st-row"><span>${String.fromCharCode(65+j)}. ${esc(o)}</span>${j===q[2]?'<span class="st-tag green">เฉลย</span>':''}</div>`).join('')}<div class="st-alert u-mt-12"><b>หลักการ</b><br>${esc(q[3])}</div><p class="st-subtitle">ทำแล้ว ${h.length} ครั้ง · ตอบถูก ${h.filter(x=>x.correct).length} · ตอบผิด ${h.filter(x=>!x.correct).length}</p></div>`};
window.STG_start=i=>{const idx=Number.isInteger(Number(i))&&grammar[Number(i)]?Number(i):0;if(!grammar[idx]){renderGrammar();return}gRun={topic:idx,index:0,correct:0,selected:null,locked:false};STG_renderQ()};
function STG_renderQ(){const t=grammar[gRun.topic],q=t.qs[gRun.index],app=document.getElementById('app'),gm=window.TGAT1GrammarMastery;STUDIO_PAGE='grammar';studioUpdateChrome('grammar');app.innerHTML=`<div class="st-section-head"><div><div class="st-eyebrow">GRAMMAR CLINIC · ${esc(t.t)}</div><h1 class="st-title">ข้อ ${gRun.index+1}/${t.qs.length}</h1></div><button class="st-btn ghost" data-act="call" data-fn="renderGrammarBack">ออกจากแบบฝึก</button></div><div class="st-card"><p class="st-subtitle">${esc(t.rule)}</p><h2 style="font-size:21px;margin:18px 0" lang="en">${esc(q[0])}</h2>${q[1].map((o,j)=>{const cls=gRun.locked&&j===q[2]?' st-opt-ok':(gRun.locked&&j===gRun.selected?' st-opt-bad':'');return `<button class="st-action-card st-opt-btn${cls}" ${gRun.locked?'disabled':''} ${__act('STG_answer',j)}><b>${String.fromCharCode(65+j)}. ${esc(o)}</b></button>`}).join('')}${gRun.locked?`<div class="st-alert u-mt-14"><b>${gRun.selected===q[2]?'✓ ถูกต้อง':'✕ ยังไม่ถูก'}</b><br>${esc(q[3])}</div>${gm?gm.renderBridgeHtml(t.t,{collapsible:true,hideCheck:true}):''}`:''}</div>${gRun.locked?`<div class="lh-next-dock"><span class="lh-next-dock-msg ${gRun.selected===q[2]?'is-ok':'is-bad'}">${gRun.selected===q[2]?'✓ ถูกต้อง!':'✗ เฉลย: '+String.fromCharCode(65+q[2])}</span><button class="st-btn" data-act="call" data-fn="STG_next">${gRun.index===grammar[gRun.topic].qs.length-1?'ดูผลหัวข้อนี้':'ข้อต่อไป'} →</button></div>`:''}`}
window.STG_answer=j=>{if(!gRun||gRun.locked)return;const q=grammar[gRun.topic].qs[gRun.index];gRun.selected=j;gRun.locked=true;const ok=j===q[2];gRun.correct+=ok?1:0;gState.total=(gState.total||0)+1;gState.correct=(gState.correct||0)+(ok?1:0);gState.topics=gState.topics||{};gState.topics[gRun.topic]=gState.topics[gRun.topic]||{total:0,correct:0};gState.topics[gRun.topic].total++;gState.topics[gRun.topic].correct+=ok?1:0;gState.history=gState.history||[];gState.history.push({at:Date.now(),topic:gRun.topic,question:gRun.index,prompt:q[0],selected:j,answer:q[2],correct:ok,explanation:q[3]});if(gState.history.length>3000)gState.history=gState.history.slice(-3000);recordLearningActivity({at:Date.now(),module:'grammar',topic:grammar[gRun.topic].t,question:gRun.index,correct:ok});save(GKEY,gState);STG_renderQ()};
window.STG_next=()=>{if(gRun.index<grammar[gRun.topic].qs.length-1){gRun.index++;gRun.locked=false;gRun.selected=null;STG_renderQ()}else{gState.done=Object.keys(gState.topics||{}).length;save(GKEY,gState);const t=grammar[gRun.topic],score=gRun.correct;document.getElementById('app').innerHTML=`<div class="st-card"><div class="st-eyebrow">TOPIC COMPLETE</div><h1 class="st-title">${esc(t.t)}</h1><div class="st-kpi-value">${score}/${t.qs.length}</div><p class="st-subtitle">${score===t.qs.length?'ยอดเยี่ยม!':score>=Math.ceil(t.qs.length*.7)?'ทำได้ดี ทบทวนข้อที่พลาดอีกครั้ง':'กลับไปอ่านกฎและตัวอย่าง แล้วลองใหม่อีกครั้ง'}</p><button class="st-btn" data-act="call" data-fn="renderGrammarBack">กลับ Grammar Clinic</button></div>`;gRun=null}};
window.renderGrammarBack=()=>{gRun=null;renderGrammar()};

function splitPassageBlocks(text){
  const raw=String(text||'').replace(/\r\n?/g,'\n').trim();
  if(!raw)return [];
  const rawBlocks=raw.split(/\n{2,}/).map(b=>b.trim()).filter(Boolean);
  const blocks=[];
  let idx=0;
  const splitSents=line=>{
    const protectedText=line.replace(/([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})|(\b(?:Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|No|Fig|Jan|Feb|Mar|Apr|Aug|Sep|Sept|Oct|Nov|Dec|a\.m|p\.m)\.)|(\d+\.\d+)/gi,m=>m.replace(/\./g,'\u2024'));
    const parts=protectedText.match(/[^.!?]+[.!?]+["')\]]*(?=\s|$)|[^.!?]+$/g)||[protectedText];
    return parts.map(s=>s.replace(/\u2024/g,'.').trim()).filter(Boolean);
  };
  rawBlocks.forEach(blk=>{
    const lines=blk.split(/\n+/).map(l=>l.trim()).filter(Boolean);
    const isMetaBlock=lines.length>1&&(lines.some(l=>/^(?:From|To|Subject|Date|Sent|Message\s*\d+|Venue|Time|Location|Fee|Note|Admission|Dear\b|Best regards|Sincerely|Warm regards)/i.test(l))||lines.every(l=>l.length<95));
    if(isMetaBlock){
      lines.forEach(ln=>{
        const isHdr=/^(?:From|To|Subject|Date|Sent|Message\s*\d+|Venue|Time|Location|Fee|Admission)\s*[:—-]/i.test(ln);
        const sents=isHdr?[ln]:splitSents(ln);
        blocks.push({meta:isHdr,sents:sents.map(t=>({idx:idx++,text:t}))});
      });
    }else{
      const joined=lines.join(' ');
      const sents=splitSents(joined);
      blocks.push({meta:false,sents:sents.map(t=>({idx:idx++,text:t}))});
    }
  });
  return blocks;
}
function splitPassageSentences(text){
  return splitPassageBlocks(text).flatMap(b=>b.sents.map(s=>s.text));
}
function findEvidenceIdx(sents,q){
  if(!sents.length||!q)return new Set();
  const stop=new Set(['about','after','again','against','almost','also','although','always','among','another','because','before','being','between','could','does','doing','during','each','either','every','first','found','from','have','having','into','just','like','made','make','many','more','most','much','must','never','only','other','over','same','should','since','some','still','such','than','that','their','them','then','there','these','they','this','those','through','under','very','want','were','what','when','where','which','while','with','without','would','your','passage','writer','author','main','purpose','according','closest','meaning','refers','suggest','imply','attitude','best','email','office','international','affairs','coordinator']);
  const src=((q.options&&q.options[q.answer])||'')+' '+(q.explanation||q.why||'')+' '+(q.hint||'')+' '+(q.prompt||'');
  const toks=[...new Set((src.toLowerCase().match(/[a-z]{4,}/g)||[]).filter(w=>!stop.has(w)))];
  if(!toks.length)return new Set();
  let best=-1,bestScore=0;
  sents.forEach((s,idx)=>{
    if(/^(?:From|To|Subject|Date|Sent|Dear\b|Best regards|Sincerely|Warm regards|Coordinator,|Kind regards)/i.test(s.trim()))return;
    if(s.trim().length<24&&!/\d/.test(s))return;
    const low=s.toLowerCase();
    let sc=0;
    toks.forEach(tk=>{if(low.includes(tk))sc++});
    if(sc>bestScore){bestScore=sc;best=idx}
  });
  return bestScore>=1?new Set([best]):new Set();
}
function buildReadingPassages(){
  const pool=(VLT_BANK||[]).filter(q=>q.category==='rc');
  const groups=new Map();
  pool.forEach(q=>{const k=String(q.context||'').trim()?'PASSAGE::'+String(q.context).trim():'QUESTION::'+String(q.id||groups.size);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q)});
  const passages=[...groups.entries()].map(([ctx,qs])=>({ctx,qs,isExtended:false,isRealLength:false,genre:'Reading Bank',title:qs[0]?.topic||'Reading passage'}));
  const ext=(window.TGAT1_READING&&Array.isArray(window.TGAT1_READING.passages))?window.TGAT1_READING.passages:[];
  ext.forEach(p=>{
    const wc=String(p.text||'').split(/\s+/).filter(Boolean).length;
    const isReal=!!(p.realLength||p.functional||wc>=220);
    const mapped=(p.items||[]).map(it=>({
      id:it.id,category:'rc',topic:p.title,context:p.text,prompt:it.prompt,options:it.options,answer:it.answer,
      explanation:it.why||'',hint:it.hint||'',qType:it.type||'rc.detail',isExtended:true
    }));
    passages.push({ctx:'EXT::'+p.id,qs:mapped,isExtended:true,isRealLength:isReal,format:p.format||'',genre:p.genre||'Extended Reading',title:p.title,wordCount:wc,id:p.id});
  });
  window.__readingPassages=passages;
  return passages;
}
window.STR_setTab=tab=>{rState._userPickedTab=true;rTab=tab||'extended';renderReading()};
window.STR_toggleSent=idx=>{if(!rRun)return;rRun.hl=rRun.hl||{};const k=String(idx);if(rRun.hl[k])delete rRun.hl[k];else rRun.hl[k]=1;STR_renderQ(true)};
window.STR_clearHl=()=>{if(!rRun)return;rRun.hl={};STR_renderQ(true)};
window.STR_toggleMobilePane=()=>{if(!rRun)return;rRun.paneOpen=!rRun.paneOpen;STR_renderQ(true)};
window.STR_toggleSepia=()=>{rState.sepia=!rState.sepia;save(RKEY,rState);if(rRun)STR_renderQ(true)};

function renderReading(){
  stopReadingTimer();
  if(!VLT_BANK.length){VLT_ensureBank().then(()=>{if(STUDIO_PAGE==='reading')renderReading()}).catch(e=>studioToast(e.message));return;}
  STUDIO_PAGE='reading';studioUpdateChrome('reading');const app=document.getElementById('app');
  const strategies=STUDIO_DATA.reading||[];
  const passages=buildReadingPassages();
  const bankList=passages.map((p,i)=>({p,i})).filter(x=>!x.p.isExtended);
  const realList=passages.map((p,i)=>({p,i})).filter(x=>x.p.isExtended&&x.p.isRealLength);
  const extList=passages.map((p,i)=>({p,i})).filter(x=>x.p.isExtended&&!x.p.isRealLength);
  const labSets=(window.TGAT1ReadingPlus&&typeof window.TGAT1ReadingPlus.sets==='function')?window.TGAT1ReadingPlus.sets():[];
  const labQ=labSets.reduce((a,x)=>a+(x.questions?x.questions.length:0),0);
  const totalQ=passages.reduce((a,p)=>a+p.qs.length,0)+labQ;
  const practiced=rState.practiced||{};
  const wrongItems=Object.values(rState.questions||{}).filter(x=>(x.wrongCount||0)>0).sort((a,b)=>(b.lastAt||0)-(a.lastAt||0));
  if(rTab==='passages'&&!rState._userPickedTab){rTab=realList.length?'real':'extended';}
  const tabs=[
    ...(realList.length?[['real','ข้อสอบจริง 250–400 คำ & อีเมล/ประกาศ ('+realList.length+')']]:[]),
    ['extended','บทอ่านเชิงลึก ('+extList.length+')'],
    ...(labSets.length?[['lab','Reading Lab ('+labSets.length+')']]:[]),
    ['passages','คลังข้อสอบอ่าน ('+bankList.length+')'],
    ['strategies','กลยุทธ์ ('+strategies.length+')'],
    ['wrong','ข้อผิด ('+wrongItems.length+')']
  ];
  let tabBody='';
  if(rTab==='real'){
    tabBody=`<div class="st-card u-mt-14"><div class="st-eyebrow">REAL-EXAM LENGTH · 250–400 WORDS & FUNCTIONAL TEXTS</div><p class="st-subtitle">บทอ่านความยาวระดับข้อสอบ TGAT1 จริง (3–5 ย่อหน้า) รวมทั้งอีเมล ประกาศ รีวิว โฆษณา และตารางข้อมูล เพื่อฝึกความอึดและจับใจความไวภายใต้เวลา 60 นาที</p></div><div class="st-grid two u-mt-12">${realList.map(({p,i})=>`<article class="st-card"><div class="st-eyebrow">${esc(p.genre)}${p.format?' · '+esc(p.format):''} · ${p.wordCount} คำ · ${p.qs.length} ข้อ</div><h3 class="u-h-xs" lang="en">${esc(p.title)}</h3><p class="st-subtitle">${practiced[i]?'✓ เคยฝึกแล้ว':'ยังไม่เคยฝึก'} · แบ่ง 2 ฝั่ง + แตะไฮไลต์หลักฐาน + จับจังหวะ</p><button class="st-btn" ${__act('STR_start',i)}>เริ่มอ่านและทำโจทย์ →</button></article>`).join('')}</div>`;
  }else if(rTab==='extended'){
    tabBody=`<div class="st-card u-mt-14"><div class="st-eyebrow">EXTENDED READING · HIGHER-ORDER THINKING</div><p class="st-subtitle">${extList.length} บทอ่านเชิงลึก 150–200 คำ ครบทุกแนว (วิทย์ สิ่งแวดล้อม สุขภาพ เทคโนโลยี ฯลฯ) เน้นข้ออนุมาน ทัศนคติ และจุดประสงค์ผู้เขียน</p></div><div class="st-grid two u-mt-12">${extList.map(({p,i})=>`<article class="st-card"><div class="st-eyebrow">${esc(p.genre)} · ${p.wordCount||165} คำ · ${p.qs.length} ข้อ</div><h3 class="u-h-xs" lang="en">${esc(p.title)}</h3><p class="st-subtitle">${practiced[i]?'✓ เคยฝึกแล้ว':'ยังไม่เคยฝึก'} · มีคำใบ้ + เฉลยละเอียด + ไฮไลต์หลักฐานอัตโนมัติ</p><button class="st-btn" ${__act('STR_start',i)}>ฝึกบทอ่านเชิงลึก →</button></article>`).join('')}</div>`;
  }else if(rTab==='lab'){
    tabBody=`<div class="st-card u-mt-14"><div class="st-eyebrow">READING LAB · TEXT COMPLETION & BLUEPRINT PRACTICE</div><p class="st-subtitle">${labSets.length} ชุดฝึกเฉพาะทาง (Text Completion + Reading Comprehension) พร้อมปุ่มปรับขนาดตัวอักษรบทอ่าน</p></div><div class="st-grid two u-mt-12">${labSets.map(x=>{const s=window.TGAT1ReadingPlus.stateFor(x.id);const pct=s.attempts?s.lastPercent:0;return `<article class="st-card"><div class="st-eyebrow">${x.kind==='text-completion'?'TEXT COMPLETION':'READING LAB'} · ${x.wordCount} คำ · ${x.questions.length} ข้อ</div><h3 class="u-h-xs" lang="en">${esc(x.title)}</h3><p class="st-subtitle">${esc(x.topic)} · ${s.attempts?'ล่าสุด '+pct+'%':'ยังไม่เคยฝึก'}</p><button class="st-btn" ${__act('TGAT1ReadingPlus.start',x.id)}>เริ่มชุดฝึก →</button></article>`;}).join('')}</div>`;
  }else if(rTab==='passages'){
    tabBody=`<div class="st-grid two u-mt-14">${bankList.map(({p,i},ord)=>`<article class="st-card"><div class="st-eyebrow">PASSAGE ${ord+1} · ${p.qs.length} คำถาม</div><h3 class="u-h-xs">${esc(p.title)}</h3><p class="st-subtitle">${practiced[i]?'✓ เคยฝึกแล้ว':'ยังไม่เคยฝึก'} · โหมดแบ่ง 2 ฝั่ง + ไฮไลต์ประโยคหลักฐาน</p><button class="st-btn" ${__act('STR_start',i)}>เริ่มอ่านและทำโจทย์ →</button></article>`).join('')}</div>`;
  }else if(rTab==='strategies'){
    tabBody=`<div class="st-grid two u-mt-14">${strategies.map(x=>`<article class="st-card"><b>${esc(x.term)}</b><p style="margin:7px 0 0;color:var(--st-muted);line-height:1.65">${esc(x.meaning)}</p><div class="st-alert u-mt-10">${esc(x.strategy)}</div><div class="st-inline u-mt-10"><button type="button" class="st-btn secondary small" ${__act('TGAT1_CORPUS_DRILL.startTopic','Reading: '+x.term,12)}>🎯 ฝึกโจทย์คลังศัพท์/ตัวเชื่อมจากกลยุทธ์นี้</button></div></article>`).join('')}</div>`;
  }else{
    tabBody=`<div class="st-card u-mt-14"><b>ข้อที่เคยตอบผิด: ${wrongItems.length}</b><p class="st-subtitle">รวมข้อที่เคยผิดแม้ภายหลังจะตอบถูกแล้ว เพื่อให้ย้อนทบทวนประวัติและเฉลยได้</p>${wrongItems.map((x,i)=>`<div class="st-row" data-str-wrong-extra="${i>=20?'1':'0'}" style="${i>=20?'display:none':''}"><div><b>${esc(x.topic||x.id)}</b><small>${esc(x.prompt||'')} · ${x.lastResult==='correct'?'ล่าสุดตอบถูกแล้ว':'คำตอบล่าสุดยังผิด'} · ผิดสะสม ${x.wrongCount||0} ครั้ง</small></div><button class="st-btn secondary small" ${__act('STR_review',x.id)}>ดูเฉลย</button></div>`).join('')||'<p class="st-subtitle">ยังไม่มีข้อที่เคยตอบผิด</p>'}${wrongItems.length>20?`<button class="st-btn secondary small" type="button" data-total="${wrongItems.length}" data-expanded="false" data-act="call" data-fn="STR_toggleWrongQueue" data-pass="el">ดูทั้งหมด ${wrongItems.length} ข้อ</button>`:''}</div>`;
  }
  app.innerHTML=`<div class="st-section-head"><div><div class="st-eyebrow">READING TRAINER · SPLIT-VIEW + EVIDENCE HIGHLIGHTER</div><h1 class="st-title">Reading Trainer</h1><p class="st-subtitle">อ่านบทความฝั่งซ้าย ตอบคำถามฝั่งขวา แตะไฮไลต์ประโยคหลักฐาน พร้อมจับจังหวะ 90 วิ/ข้อ</p></div><div class="st-inline"><button type="button" class="st-btn secondary small" ${__act('TGAT1_CORPUS_DRILL.startTopic','Reading Polysemy in Context',15)}>💡 ฝึกโจทย์คำหลายความหมายในบริบทการอ่าน</button><button type="button" class="st-btn secondary small" ${__act('TGAT1_CORPUS_DRILL.startTopic','Reading Signals & Connectors',15)}>🧭 ฝึกโจทย์คำเชื่อม &amp; Reading Signals</button></div></div>
  <div class="st-grid three"><div class="st-card st-kpi"><div class="st-kpi-label">บทอ่านทั้งหมด</div><div class="st-kpi-value">${passages.length+labSets.length}</div><div class="st-kpi-foot">ข้อสอบจริง ${realList.length} · เชิงลึก ${extList.length} · คลังอ่าน ${bankList.length} + Lab ${labSets.length}</div></div><div class="st-card st-kpi"><div class="st-kpi-label">โจทย์อ่านทั้งหมด</div><div class="st-kpi-value">${totalQ}</div><div class="st-kpi-foot">ข้อ</div></div><div class="st-card st-kpi"><div class="st-kpi-label">กลยุทธ์อ่าน</div><div class="st-kpi-value">${strategies.length}</div><div class="st-kpi-foot">รายการ</div></div></div>
  <div class="gm-subtabs" role="tablist" aria-label="หมวดย่อย Reading Trainer">${tabs.map(([k,lbl])=>`<button type="button" role="tab" class="gm-subtab${rTab===k?' is-active':''}" aria-selected="${rTab===k?'true':'false'}" ${__act('STR_setTab',k)}>${esc(lbl)}</button>`).join('')}</div>
  ${tabBody}`;
}
window.STR_toggleWrongQueue=btn=>{const card=btn.closest('.st-card');if(!card)return;const expand=btn.dataset.expanded!=='true';card.querySelectorAll('[data-str-wrong-extra="1"]').forEach(el=>{el.style.display=expand?'':'none'});btn.dataset.expanded=expand?'true':'false';btn.textContent=expand?'แสดงน้อยลง':`ดูทั้งหมด ${btn.dataset.total} ข้อ`};
window.STR_start=i=>{if(!VLT_BANK.length&&typeof VLT_ensureBank==='function'){VLT_ensureBank().then(()=>window.STR_start(i)).catch(e=>studioToast(e.message));return}const passages=(Array.isArray(window.__readingPassages)&&window.__readingPassages.length)?window.__readingPassages:buildReadingPassages();const idx=Number.isInteger(Number(i))&&passages[Number(i)]?Number(i):0;if(!passages[idx]){renderReading();return}const entry=passages[idx];const qs=Array.isArray(entry)?entry[1]:entry.qs;const context=Array.isArray(entry)?entry[0]:entry.ctx;rRun={i:idx,context,title:entry.title||'',genre:entry.genre||'',qs,index:0,answers:[],locked:false,hl:{},paneOpen:true};STR_renderQ()};
function STR_renderQ(keepTimer){
  const q=rRun.qs[rRun.index],app=document.getElementById('app');
  STUDIO_PAGE='reading';studioUpdateChrome('reading');
  if(!keepTimer)startReadingTimer();
  const blocks=splitPassageBlocks(q.context||'');
  const sents=blocks.flatMap(b=>b.sents.map(s=>s.text));
  const evSet=rRun.locked?findEvidenceIdx(sents,q):new Set();
  const hlCount=Object.keys(rRun.hl||{}).length;
  const elapsed=rStartAt?Math.floor((Date.now()-rStartAt)/1000):0;
  const mm=Math.floor(elapsed/60),ss=elapsed%60;
  const passageHtml=blocks.length
    ?blocks.map(b=>{
      const inner=b.sents.map(s=>{
        const isUser=!!(rRun.hl&&rRun.hl[String(s.idx)]);
        const isEv=evSet.has(s.idx);
        const cls='rt-sent'+(isUser?' is-hl':'')+(isEv?' is-evidence':'');
        return `<span class="${cls}" role="button" tabindex="0" ${__act('STR_toggleSent',s.idx)}>${esc(s.text)}</span>`;
      }).join(' ');
      return b.meta?`<div class="rt-meta-ln">${inner}</div>`:`<p class="v60-para">${inner}</p>`;
    }).join('')
    :'ไม่มีข้อความบทอ่านในข้อมูลข้อนี้';
  const rPicked=rRun.answers[rRun.index];
  const rOk=rPicked===q.answer;
  const rExpPanel=rRun.locked&&typeof VLT_explainPanel==='function'?VLT_explainPanel({...q,category:'rc',userAnswer:rPicked}):'';
  const rFbHtml=rRun.locked
    ?(rExpPanel?`<div class="st-alert u-mt-14"><b>${rOk?'✓ ถูกต้อง!':'✕ ยังไม่ถูก'}</b></div>${rExpPanel}`:`<div class="st-alert u-mt-14"><b>${rOk?'✓ ถูกต้อง':'✕ ยังไม่ถูก'}</b><br>${esc(typeof VLT_learningExplanation==='function'?VLT_learningExplanation(q):(q.explanation||q.hint||''))}</div>`)
    :'';
  app.innerHTML=`<div class="st-section-head"><div><div class="st-eyebrow">${esc(rRun.genre||'READING PASSAGE')} · QUESTION ${rRun.index+1}/${rRun.qs.length}${q.qType?' · '+esc(String(q.qType).replace('rc.','')):''}</div><h1 class="st-title">${esc(q.topic||rRun.title||'Reading comprehension')}</h1></div><div class="rt-head-tools"><span class="rt-timer" id="strTimerVal" title="เป้าหมาย TGAT1: ไม่เกิน 1:30 ต่อข้อ">${mm}:${ss<10?'0':''}${ss}</span><button class="st-btn ghost small" data-act="call" data-fn="renderReadingBack">ออก</button></div></div>
  <div class="rt-split">
    <section class="st-card rt-passage-pane${rRun.paneOpen?'':' is-collapsed'}${rState.sepia?' is-sepia':''}">
      <div class="rt-pane-head">
        <div><div class="st-eyebrow">PASSAGE · แตะประโยคเพื่อไฮไลต์หลักฐาน</div></div>
        <div class="rt-pane-btns">
          <button type="button" class="st-btn ghost small" data-act="call" data-fn="STR_toggleSepia">${rState.sepia?'กระดาษปกติ':'ถนอมสายตา'}</button>
          ${hlCount?`<button type="button" class="st-btn ghost small" data-act="call" data-fn="STR_clearHl">ล้างไฮไลต์ (${hlCount})</button>`:''}
          <button type="button" class="st-btn ghost small rt-mobile-toggle" data-act="call" data-fn="STR_toggleMobilePane">${rRun.paneOpen?'พับบทอ่าน':'เปิดบทอ่าน'}</button>
        </div>
      </div>
      <div class="rt-passage-body" lang="en">${passageHtml}</div>
      ${evSet.size?'<p class="rt-ev-note">✓ ไฮไลต์กรอบเขียว = ประโยคที่สอดคล้องกับคำอธิบายเฉลย</p>':''}
    </section>
    <section class="st-card rt-q-pane">
      <div class="st-eyebrow">QUESTION ${rRun.index+1} / ${rRun.qs.length}</div>
      <h2 style="font-size:19px;margin:8px 0 15px" lang="en">${esc(q.prompt)}</h2>
      ${!rRun.locked&&q.hint?`<p class="st-subtitle" style="margin:-6px 0 10px">💡 คำใบ้: ${esc(q.hint)}</p>`:''}
      ${q.options.map((o,j)=>{const cls=rRun.locked&&j===q.answer?' st-opt-ok':(rRun.locked&&j===rPicked?' st-opt-bad':'');return `<button class="st-action-card st-opt-btn${cls}" ${rRun.locked?'disabled':''} ${__act('STR_answer',j)}><b>${String.fromCharCode(65+j)}. <span lang="en">${esc(o)}</span></b></button>`}).join('')}
      ${rFbHtml}
    </section>
  </div>${rRun.locked?`<div class="lh-next-dock"><span class="lh-next-dock-msg ${rOk?'is-ok':'is-bad'}">${rOk?'✓ ถูกต้อง!':'✗ เฉลย: '+String.fromCharCode(65+q.answer)}</span><button class="st-btn" data-act="call" data-fn="STR_next">${rRun.index===rRun.qs.length-1?'สรุปผล':'ข้อต่อไป'} →</button></div>`:''}`;
}
window.STR_answer=j=>{if(!rRun||rRun.locked)return;const q=rRun.qs[rRun.index],ok=j===q.answer,id=String(q.id||('reading-'+rRun.i+'-'+rRun.index));rRun.answers[rRun.index]=j;rRun.locked=true;stopReadingTimer();rState.questions=rState.questions||{};const prev=rState.questions[id]||{};rState.questions[id]={id,topic:q.topic||'',prompt:q.prompt||'',context:q.context||rRun.context||'',options:q.options||[],answer:q.answer,explanation:typeof VLT_learningExplanation==='function'?VLT_learningExplanation(q):(q.explanation||q.hint||''),lastAnswer:j,correctCount:(prev.correctCount||0)+(ok?1:0),wrongCount:(prev.wrongCount||0)+(ok?0:1),attempts:(prev.attempts||0)+1,lastAt:Date.now(),lastResult:ok?'correct':'wrong'};rState.questionHistory=rState.questionHistory||[];rState.questionHistory.push({id,at:Date.now(),selected:j,answer:q.answer,correct:ok,passage:rRun.i});recordLearningActivity({at:Date.now(),module:'reading',topic:q.topic||'Reading',questionId:id,correct:ok});if(rState.questionHistory.length>3000)rState.questionHistory=rState.questionHistory.slice(-3000);save(RKEY,rState);STR_renderQ(true)};
window.STR_review=id=>{const x=(rState.questions||{})[id];if(!x)return;const canonical=(VLT_BANK||[]).find(q=>q.id===id);if(canonical&&typeof VLT_learningExplanation==='function')x.explanation=VLT_learningExplanation(canonical);const app=document.getElementById('app');app.innerHTML=`<div class="st-section-head"><div><div class="st-eyebrow">READING ERROR REVIEW</div><h1 class="st-title">ทบทวนข้อที่เคยผิด</h1></div><button class="st-btn ghost" data-act="call" data-fn="renderReadingBack">กลับ</button></div><div class="st-card"><h2>${esc(x.topic||x.id)}</h2><p style="white-space:pre-wrap;line-height:1.8">${esc(x.context)}</p><h3>${esc(x.prompt)}</h3>${(x.options||[]).map((o,i)=>`<div class="st-row"><span>${String.fromCharCode(65+i)}. ${esc(o)}</span>${i===x.answer?'<span class="st-tag green">เฉลย</span>':''}${i===x.lastAnswer&&i!==x.answer?'<span class="st-tag">คำตอบล่าสุด</span>':''}</div>`).join('')}<div class="st-alert u-mt-12"><b>คำอธิบายเฉพาะข้อ</b><br>${esc(x.explanation||'ไม่มีคำอธิบายในข้อมูลต้นทาง')}</div>${typeof VLT_explainPanel==='function'?VLT_explainPanel({...x,category:'rc'}):''}<p class="st-subtitle">ทำทั้งหมด ${x.attempts||0} ครั้ง · ตอบถูก ${x.correctCount||0} · ตอบผิด ${x.wrongCount||0}</p></div>`};
window.STR_next=()=>{if(rRun.index<rRun.qs.length-1){rRun.index++;rRun.locked=false;STR_renderQ()}else{stopReadingTimer();const score=rRun.qs.reduce((n,q,i)=>n+(rRun.answers[i]===q.answer?1:0),0);rState.practiced=rState.practiced||{};rState.practiced[rRun.i]=true;rState.history=rState.history||[];rState.history.push({at:Date.now(),passage:rRun.i,score,total:rRun.qs.length});save(RKEY,rState);document.getElementById('app').innerHTML=`${TG_summary({kicker:'ผลการอ่าน',score:score,total:rRun.qs.length,pct:Math.round(score/rRun.qs.length*100),msg:'เปิดดูคำอธิบายได้จากการย้อนทำชุดนี้',actions:'<button class="st-btn" data-act="call" data-fn="renderReadingBack">กลับ Reading Trainer</button>'})}`;rRun=null}};
window.renderReadingBack=()=>{stopReadingTimer();rRun=null;renderReading()};
const oldRender=studioRender;studioRender=function(){if(STUDIO_PAGE==='grammar'){renderGrammar();return}if(STUDIO_PAGE==='reading'){renderReading();return}return oldRender.apply(this,arguments)};
window.TGAT1_addGameHook(function(){const head=[...document.querySelectorAll('.st-section-head h2')].find(x=>x.textContent.includes('เกมฝึกข้อสอบ'));if(head){const next=head.parentElement.parentElement.nextElementSibling;const grid=next?.matches?.('.st-grid')?next:next?.querySelector?.('.st-grid');if(grid&&!grid.querySelector('[data-v30="grammar"]'))grid.insertAdjacentHTML('beforeend',`<button class="st-action-card" data-v30="grammar" data-act="call" data-fn="studioNav" data-args="[&quot;grammar&quot;]"><span class="st-icon-box" data-icon="book"></span><span><b>Grammar Clinic</b><small>8 หัวข้อหลัก · 40 ข้อ พร้อมเฉลย</small></span></button><button class="st-action-card" data-v30="reading" data-act="call" data-fn="studioNav" data-args="[&quot;reading&quot;]"><span class="st-icon-box" data-icon="library"></span><span><b>Reading Trainer</b><small>กลยุทธ์อ่าน + passage + คำถามจากคลัง</small></span></button>`);}});
// Add routes to chrome breadcrumbs and direct access; no external data is fabricated.
})();


/* ===== 20 · 14-unified-vocab-progress.js ===== */
/* v29: mirror legacy vocabulary-game outcomes into the shared SRS record. */
(function(){
  'use strict';
  const originalRecordWord = window.recordWord;
  if (typeof originalRecordWord === 'function') {
    window.recordWord = function(index, correct) {
      const result = originalRecordWord.apply(this, arguments);
      try {
        if (!Number.isInteger(index) || !V[index] || !Array.isArray(V[index])) return result;
        const rawWord = String(V[index][0] || '').trim();
        if (!rawWord || typeof STUDIO_VSTATE !== 'object') return result;
        STUDIO_VSTATE.items = STUDIO_VSTATE.items || {};
        STUDIO_VSTATE.activity = Array.isArray(STUDIO_VSTATE.activity) ? STUDIO_VSTATE.activity : [];
        const canonical = new Map((STUDIO_DATA.words || []).map(x => [String(x.w).toLocaleLowerCase(), x.w]));
        const word = canonical.get(rawWord.toLocaleLowerCase()) || rawWord;
        const now = Date.now();
        const legacyStats = (S.st || {})[rawWord] || [0, 0, 0];
        const legacyMemory = (S.memory || {})[rawWord] || {};
        const old = STUDIO_VSTATE.items[word] || {};
        const status = !!correct && Number(legacyStats[0] || 0) >= 3 && Number(legacyStats[2]) === 1 ? 'known' : 'learning';
        const interval = Math.max(0, Number(legacyMemory.interval) || 0);
        const due = Number(legacyMemory.due || (S.reviewAt || {})[rawWord] || (correct ? now + interval * 86400000 : now));
        let source = 'legacy-vocabulary-game';
        try {
          const q = Q && Q.qs && Q.qs[Q.i];
          if (q && q.k) source = String(q.k);
          else if (Q && Q.mode) source = String(Q.mode);
        } catch(e){(window.TGAT1_ERR||Object)(e,'app')}
        STUDIO_VSTATE.items[word] = {
          ...old, status, reps: (Number(old.reps) || 0) + 1,
          interval, due, last: now, lastGrade: correct ? 'good' : 'again',
          reviewCount: (Number(old.reviewCount) || 0) + 1, lastSource: source
        };
        STUDIO_VSTATE.activity.push({word, correct: !!correct, source, at: now});
        if (STUDIO_VSTATE.activity.length > 3000) STUDIO_VSTATE.activity = STUDIO_VSTATE.activity.slice(-3000);
        studioSaveVState();
      } catch (e) {
        console.warn('Vocabulary progress bridge could not mirror a result:', e);
      }
      return result;
    };
  }

  // Matching already records correct pairs. Add the missing wrong-pair record as well.
  if (typeof window.mt === 'function') {
    window.mt = function(side, index) {
      const q = Q.qs[Q.i];
      if (Q.ans !== null || q.dn.includes(index)) return;
      if (!q.sel || q.sel[0] === side) {
        q.sel = [side, index];
        quiz();
        return;
      }
      if (q.sel[1] === index) {
        q.dn.push(index);
        q.sel = null;
        window.recordWord(index, true);
        if (typeof gameTone === 'function') gameTone(true);
        save();
        if (q.dn.length === q.L.length) return fin(q.ms <= 2);
      } else {
        const wrongIndex = q.sel[0] === 'l' ? q.sel[1] : index;
        q.ms++;
        window.recordWord(wrongIndex, false);
        if (typeof gameTone === 'function') gameTone(false);
        if (typeof toast === 'function') toast('คู่นี้ยังไม่ตรง ลองดูความหมายหลักอีกครั้ง');
        q.sel = null;
      }
      quiz();
    };
  }
})();


/* ===== 21 · 15-learning-intelligence.js ===== */
/* TGAT1 English Studio v32.3 — Adaptive practice and learning evidence. */
(function(){
  'use strict';
  const CATS=[
    {id:'qr',name:'Question–Response'},
    {id:'short',name:'Short Conversation'},
    {id:'long',name:'Long Conversation'},
    {id:'tc',name:'Text Completion'},
    {id:'rc',name:'Reading Comprehension'}
  ];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const shuffle=a=>typeof VLT_shuffle==='function'?VLT_shuffle(a.slice()):a.slice().__fy();
  function analyze(bank,state){
    bank=Array.isArray(bank)?bank:[];state=state||{};
    const rows={};CATS.forEach(c=>rows[c.id]={...c,correct:0,total:0,wrong:0,accuracy:null,risk:0});
    (Array.isArray(state.history)?state.history:[]).forEach(h=>{
      (Array.isArray(h&&h.categories)?h.categories:[]).forEach(c=>{
        if(!rows[c.cat])return;
        rows[c.cat].correct+=Math.max(0,Number(c.score)||0);
        rows[c.cat].total+=Math.max(0,Number(c.total)||0);
      });
    });
    const byId=new Map(bank.map(q=>[q.id,q]));
    Object.entries(state.missed||{}).forEach(([id,count])=>{
      const q=byId.get(id);if(q&&rows[q.category])rows[q.category].wrong+=Math.max(0,Number(count)||0);
    });
    const list=Object.values(rows).map(x=>{
      x.accuracy=x.total?Math.round(x.correct/x.total*100):null;
      const errorRisk=x.accuracy===null?0:(100-x.accuracy);
      x.risk=clamp((x.accuracy===null?0:errorRisk*.7)+Math.min(30,x.wrong*3),0,100);
      return x;
    }).sort((a,b)=>b.risk-a.risk || b.wrong-a.wrong || ((a.accuracy??100)-(b.accuracy??100)));
    const tested=list.reduce((n,x)=>n+x.total,0);
    const wrongTotal=list.reduce((n,x)=>n+x.wrong,0);
    const confidence=tested>=60?'มีข้อมูลพอสำหรับแนวโน้มเบื้องต้น':tested>=20?'เริ่มเห็นแนวโน้ม แต่ข้อมูลยังจำกัด':'ข้อมูลยังน้อย ใช้ข้อผิดสะสมเป็นสัญญาณเบื้องต้น';
    return {categories:list,weakest:(tested||wrongTotal)?list[0]:null,tested,wrongTotal,confidence,hasEvidence:!!(tested||wrongTotal)};
  }
  function buildQuestions(bank,state,limit=20){
    bank=Array.isArray(bank)?bank:[];state=state||{};limit=clamp(Math.floor(Number(limit)||20),5,30);
    const analysis=analyze(bank,state),chosen=[],ids=new Set();
    const add=q=>{if(q&&!ids.has(q.id)&&chosen.length<limit){ids.add(q.id);chosen.push({...q,userAnswer:null});}};
    const byId=new Map(bank.map(q=>[q.id,q]));
    const wrong=Object.entries(state.missed||{}).map(([id,n])=>({q:byId.get(id),n:Number(n)||0})).filter(x=>x.q);
    wrong.sort((a,b)=>b.n-a.n);
    const weakId=analysis.weakest&&analysis.weakest.id;
    const weakWrong=wrong.filter(x=>!weakId||x.q.category===weakId);
    const otherWrong=wrong.filter(x=>weakId&&x.q.category!==weakId);
    shuffle(weakWrong).slice(0,Math.min(8,Math.ceil(limit*.4))).forEach(x=>add(x.q));
    shuffle(otherWrong).slice(0,Math.min(4,Math.floor(limit*.2))).forEach(x=>add(x.q));
    const pools={};CATS.forEach(c=>pools[c.id]=shuffle(bank.filter(q=>q.category===c.id&&!ids.has(q.id))));
    if(weakId){
      while(chosen.length<Math.min(limit,14)&&pools[weakId].length)add(pools[weakId].shift());
    }
    let cursor=0;
    while(chosen.length<limit){
      const ordered=analysis.categories.map(x=>x.id);
      let added=false;
      for(let n=0;n<ordered.length;n++){
        const id=ordered[(cursor+n)%ordered.length];
        if(pools[id]&&pools[id].length){add(pools[id].shift());added=true;if(chosen.length>=limit)break;}
      }
      cursor=(cursor+1)%ordered.length;
      if(!added)break;
    }
    return {questions:chosen,analysis,target:weakId||null};
  }
  function timeStats(){
    // Prefer the existing per-question active-tab timing history; fall back to full-mock duration only.
    try{
      const raw=JSON.parse(localStorage.getItem('tgat1_v19_exam_timing_history_v1')||'[]');
      const rows=(Array.isArray(raw)?raw:[]).filter(h=>h&&Number(h.totalMs)>0&&Number(h.visited)>0).slice(-10);
      if(rows.length){
        const totalMs=rows.reduce((n,h)=>n+Math.max(0,Number(h.totalMs)||0),0);
        const visited=rows.reduce((n,h)=>n+Math.max(0,Number(h.visited)||0),0);
        const byCategory={};CATS.forEach(c=>{
          let ms=0,count=0;
          rows.forEach(h=>{const x=h.byCategory&&h.byCategory[c.id];if(x){ms+=Math.max(0,Number(x.totalMs)||0);count+=Math.max(0,Number(x.visited)||0);}});
          if(count)byCategory[c.id]={name:c.name,avgMs:ms/count,visited:count};
        });
        const slowest=Object.values(byCategory).sort((a,b)=>b.avgMs-a.avgMs)[0]||null;
        return {runs:rows.length,totalMs,visited,secPerQuestion:totalMs/visited/1000,byCategory,slowest,source:'เวลาที่หน้าเว็บแสดงอยู่จริง'};
      }
    }catch(e){(window.TGAT1_ERR||Object)(e,'app')}
    const history=typeof studioMockHistory==='function'?studioMockHistory():[];
    const values=history.map(h=>Number(h.durationMs)).filter(n=>Number.isFinite(n)&&n>0).slice(-10);
    if(!values.length)return null;
    const avg=values.reduce((a,b)=>a+b,0)/values.length;
    return {runs:values.length,avgMs:avg,secPerQuestion:avg/60000,source:'ระยะเวลารวมของชุดสอบ 60 ข้อ'};
  }
  function esc(s){return typeof studioEsc==='function'?studioEsc(String(s??'')):String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function cardHtml(){
    const a=analyze(typeof VLT_BANK!=='undefined'?VLT_BANK:[],typeof VLT_STATE!=='undefined'?VLT_STATE:{});
    const t=timeStats(), weak=a.weakest;
    const top=a.categories.filter(x=>x.total||x.wrong).slice(0,3);
    const rows=top.length?top.map(x=>`<div class="tg-ai-row"><div><b>${esc(x.name)}</b><small>${x.total?`${x.correct}/${x.total} ถูก · ${x.accuracy}%`:'ยังไม่มีผลสอบแยกหมวด'} · เคยผิด ${x.wrong}</small></div><strong>${x.risk.toFixed(0)}</strong></div>`).join(''):'<p class="tg-ai-muted">ยังไม่มีประวัติพอสำหรับวิเคราะห์จุดอ่อน เริ่มชุดฝึกเพื่อสร้างข้อมูลก่อน</p>';
    const time=t?`เวลาเฉลี่ย ${t.secPerQuestion.toFixed(1)} วินาที/ข้อ · ${t.runs} ชุดล่าสุด · ${t.source}${t.slowest?` · ใช้เวลามากสุด: ${t.slowest.name}`:''}`:'ยังไม่มีข้อมูลเวลาจากชุดสอบจำลอง';
    return `<section class="tg-ai-card" id="tgAdaptiveCard"><div class="tg-ai-head"><div><div class="st-eyebrow">ADAPTIVE LEARNING</div><h2>แผนฝึกปรับตามผลจริง</h2><p>จัดชุดฝึกจากหมวดที่ผลสอบยังอ่อนและข้อที่เคยตอบผิด ไม่ใช่การทำนายคะแนนสอบจริง</p></div><span class="tg-ai-tag">${a.hasEvidence?'PERSONALIZED':'DIAGNOSTIC'}</span></div><div class="tg-ai-summary"><b>${weak?`จุดที่ควรโฟกัส: ${esc(weak.name)}`:'เริ่มจากชุดวัดพื้นฐาน'}</b><small>${esc(a.confidence)} · ${a.tested} คำตอบในสถิติรายหมวด · ${a.wrongTotal} คะแนนผิดสะสมในคลัง</small></div><div class="tg-ai-rows">${rows}</div><div class="tg-ai-time">⏱ ${time}</div><div class="tg-ai-actions"><button class="st-btn" type="button" data-act="call" data-fn="TGAT1Adaptive.start">เริ่มชุดฝึกปรับเฉพาะบุคคล 20 ข้อ →</button></div><small class="tg-ai-disclaimer">ระบบใช้เฉพาะผลฝึกที่บันทึกในอุปกรณ์นี้ หากข้อมูลยังน้อยจะแสดงเป็นการวัดพื้นฐาน ไม่คาดการณ์คะแนน TGAT1</small></section>`;
  }
  function decorate(){
    const app=document.getElementById('app');if(!app||!document.getElementById('studio-content')&& !app.isConnected)return;
    const old=app.querySelector('#tgAdaptiveCard');if(old)old.remove();
    const html=cardHtml();
    if(STUDIO_PAGE==='home'){
      const anchor=app.querySelector('.st9-actions')||app.querySelector('.st9-section')||app.firstElementChild;
      if(anchor)anchor.insertAdjacentHTML('afterend',html);else app.insertAdjacentHTML('beforeend',html);
    }else if(STUDIO_PAGE==='analytics') app.insertAdjacentHTML('beforeend',html);
  }
  function start(){
    if(typeof VLT_BANK==='undefined'||!Array.isArray(VLT_BANK)||!VLT_BANK.length){if(typeof VLT_toast==='function')VLT_toast('ยังไม่พบคลังข้อสอบ');return false;}
    const state=typeof VLT_STATE!=='undefined'?VLT_STATE:{};
    const result=buildQuestions(VLT_BANK,state,20);
    if(!result.questions.length){if(typeof VLT_toast==='function')VLT_toast('ยังสร้างชุดฝึกไม่ได้');return false;}
    const category=result.target&&CATS.find(c=>c.id===result.target);
    const label=category?'Adaptive · โฟกัส '+category.name:'Diagnostic · วัดพื้นฐาน 5 ทักษะ';
    VLT_begin({mode:'practice',label,qs:result.questions,index:0,answers:{},score:0,combo:0,reviewOn:true,adaptiveMeta:{target:result.target,createdAt:Date.now(),questionIds:result.questions.map(q=>q.id)}});
    return true;
  }
  window.TGAT1AdaptiveCore={analyze,buildQuestions,timeStats};
  window.TGAT1Adaptive={start,analyze,buildQuestions,refresh:decorate};
  if(typeof window.studioHome==='function')window.TGAT1_addHomeHook(function(){decorate();});
  if(typeof window.studioAnalytics==='function')window.TGAT1_addAnalyticsHook(function(){decorate();});
  if(typeof window.VLT_finish==='function'){
    const original=window.VLT_finish;
    window.VLT_finish=function(){
      const run=typeof VLT_RUN!=='undefined'?VLT_RUN:null,meta=run&&run.adaptiveMeta?run.adaptiveMeta:null;
      const result=original.apply(this,arguments);
      if(meta&&typeof VLT_STATE!=='undefined'&&Array.isArray(VLT_STATE.history)){ 
        const h=VLT_STATE.history[VLT_STATE.history.length-1];
        if(h&&h.mode==='practice'&&Array.isArray(run.qs)){
          const cats={};
          run.qs.forEach(q=>{const x=cats[q.category]||(cats[q.category]={cat:q.category,total:0,score:0});x.total++;if(run.answers[q.id]===q.answer)x.score++;});
          h.categories=Object.values(cats);h.adaptive=true;h.adaptiveTarget=meta.target||null;
          if(typeof VLT_save==='function')VLT_save();
        }
      }
      return result;
    };
  }
  // Keep time analysis honest: it uses completed timed mock sessions only.
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',decorate,{once:true});else decorate();
})();


/* ===== 22 · 16-learning-explanations.js ===== */
/* TGAT1 English Studio v32.3 — Contextual hints and evidence-based Reading review. */
(function(){
  'use strict';
  const safe=(x)=>String(x==null?'':x);
  function blankTarget(q){
    const m=safe(q&&q.prompt).match(/blank\s*\((\d+)\)/i);
    if(!m)return null;
    const n=m[1],ctx=safe(q.context);
    const sentence=ctx.match(new RegExp('[^.!?\\n]*(?:\\('+n+'\\)\\s*_+)[^.!?\\n]*[.!?]?','i'));
    const line=sentence?sentence[0].trim():(ctx.split(/\n/).find(x=>x.includes('('+n+')'))||'').slice(0,220);
    return {n,line};
  }
  function hint(q){
    if(!q)return 'อ่านโจทย์และบริบทก่อน แล้วระบุว่าคำถามต้องการข้อมูลชนิดใด';
    const p=safe(q.prompt),low=p.toLowerCase(),cat=q.category;
    if(cat==='qr'){
      if(/how often/.test(low))return 'How often ถามความถี่ ลองมองหาคำบอกความถี่ เช่น every, once, twice, usually หรือ per week';
      if(/how long/.test(low))return 'How long ถามระยะเวลา ให้แยก duration ออกจากเวลาเริ่มต้นหรือความถี่';
      if(/what time|when\b/.test(low))return 'คำถามนี้ต้องการเวลา/วันที่ ให้แยกคำตอบที่บอกเวลาออกจากสถานที่ เหตุผล หรือความถี่';
      if(/where\b/.test(low))return 'Where ต้องการตำแหน่งหรือสถานที่ มองหาคำบอกตำแหน่งหรือจุดนัดพบ';
      if(/why\b/.test(low))return 'Why ต้องการเหตุผล ลองหาคำตอบที่อธิบายสาเหตุหรือจุดประสงค์ ไม่ใช่เพียงบอกเหตุการณ์';
      if(/would you mind|could you|can you|would you please/.test(low))return 'เป็นคำขอร้องสุภาพ ให้ดูว่าผู้พูดขอให้ทำอะไร แล้วเลือกการตอบรับ/ปฏิเสธที่สอดคล้องกับการกระทำนั้น';
      if(/thank you|thanks/.test(low))return 'คำถามเกี่ยวกับการขอบคุณ ให้เลือกคำตอบที่รับคำขอบคุณอย่างเป็นธรรมชาติและเหมาะกับสถานการณ์';
      if(/sorry|apolog/.test(low))return 'พิจารณาว่าผู้พูดกำลังขอโทษเรื่องใด และอีกฝ่ายควรตอบรับคำขอโทษอย่างไร';
      return 'จับเจตนาของคำถามก่อน แล้วตรวจว่าคำตอบตอบประเด็นเดียวกัน ไม่ใช่แค่เป็นประโยคภาษาอังกฤษที่ถูกไวยากรณ์';
    }
    if(cat==='tc'){
      const b=blankTarget(q);
      return (b?`ช่องว่าง (${b.n}) อยู่ในประโยค: ${b.line.replace(/_+/g,'[ช่องว่าง]')}. `:'')+'ตรวจชนิดคำที่ต้องใช้ รูปกริยา คำเชื่อม และคำที่มักใช้ร่วมกัน โดยอ่านทั้งประโยคก่อนและหลังช่องว่าง';
    }
    if(cat==='short'||cat==='long'){
      const b=blankTarget(q);
      if(b)return `ช่องว่าง (${b.n}) ต้องเชื่อมคำพูดรอบข้าง ลองอ่านบรรทัดก่อนหน้าและหลังช่องว่าง แล้วดูว่าผู้พูดกำลังขอ เสนอ ปฏิเสธ หรือให้ข้อมูลอะไร`;
      return 'อ่านบทสนทนาทั้งช่วงและสังเกตความสัมพันธ์ของผู้พูด คำตอบควรสอดคล้องกับสิ่งที่พูดก่อนหน้าและสิ่งที่จะเกิดขึ้นต่อไป';
    }
    if(cat==='rc'){
      if(/not\b|except\b|false\b|incorrect\b/i.test(low))return 'โจทย์ถามหาข้อยกเว้นหรือข้อความที่ไม่ถูกต้อง อย่าเลือกข้อความที่บทอ่านยืนยันอยู่แล้ว';
      if(/mainly about|main idea|central idea/i.test(low))return 'หาแนวคิดที่ครอบคลุมทั้งบท ไม่เลือกเพียงตัวอย่าง รายละเอียด หรือประเด็นย่อยหนึ่งย่อหน้า';
      if(/purpose|why did the author|intention/i.test(low))return 'มองเจตนาของผู้เขียนจากการเลือกข้อมูลและน้ำเสียง ไม่สรุปจากประโยคเดียว';
      if(/infer|inferred|follows logically/i.test(low))return 'การอนุมานต้องมีหลักฐานรองรับจากบทอ่าน เลือกข้อสรุปที่พอดีกับข้อมูล ไม่ก้าวไกลเกินข้อความ';
      const quoted=p.match(/[‘'\"]([^’'\"]+)[’'\"]/);
      if(quoted)return `ค้นหาคำว่า “${quoted[1]}” ในบทอ่าน แล้วอ่านประโยคก่อนและหลังเพื่อหาความหมายตามบริบท`;
      return 'หาประโยคที่เกี่ยวข้องกับ keyword ในคำถาม แล้วเทียบความหมายกับตัวเลือก โดยระวัง paraphrase และคำที่กล่าวเกินหลักฐาน';
    }
    return 'อ่านโจทย์และบริบทให้ครบ แล้วเลือกหลักฐานที่สนับสนุนคำตอบ';
  }
  window.VLT_hintText=hint;
  window.TGAT1LearningExplain={hint,reading:q=>{
    const x={...(q||{}),category:'rc'};
    if(typeof window.VLT_explainPanel==='function')return window.VLT_explainPanel(x);
    const esc=typeof window.VLT_escape==='function'?window.VLT_escape:s=>safe(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    return `<div class="st-alert"><b>คำอธิบาย</b><br>${esc(x.explanation||x.hint||'ยังไม่มีคำอธิบายเฉพาะข้อในข้อมูลต้นทาง')}</div>`;
  }};
})();


/* ===== 23 · 18-page-visual-system.js ===== */
/* v32.6.0 — consistent visual language for Vocabulary, Exam and Reading.
   Presentation-only layer: existing learning engines, data and action handlers remain authoritative. */
(function(){
  'use strict';
  if(window.__TGAT1_PAGE_VISUAL_V330__)return;
  window.__TGAT1_PAGE_VISUAL_V330__=true;
  const app=()=>document.getElementById('app');
  const esc=x=>typeof studioEsc==='function'?studioEsc(x):String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function hero(type,title,desc,eyebrow,chips,icon,progress,action){
    const el=document.createElement('section');
    el.className='module-hero module-hero-'+type;
    el.innerHTML=`<div class="module-hero-copy"><div class="module-eyebrow"><i></i>${esc(eyebrow)}</div><h1>${esc(title)}</h1><p>${esc(desc)}</p><div class="module-chips">${chips.map(x=>`<span>${esc(x)}</span>`).join('')}</div>${action?'<div class="module-hero-actions"></div>':''}</div><div class="module-hero-art" aria-hidden="true"><div class="module-art-orbit module-orbit-a"></div><div class="module-art-orbit module-orbit-b"></div><div class="module-art-ring" style="--module-progress:${Math.max(0,Math.min(100,progress||0))}%"><div class="module-art-core"><span>${icon}</span><small>${Math.round(progress||0)}%</small></div></div><div class="module-art-spark spark-a">✦</div><div class="module-art-spark spark-b">✧</div><div class="module-art-label">FOCUS · PRACTICE · GROW</div></div>`;
    if(action){action.classList.add('module-hero-action');el.querySelector('.module-hero-actions').appendChild(action);}
    return el;
  }
  function decorate(type){
    const root=app();if(!root)return;
    root.dataset.studioModule=type;
    const old=root.querySelector(':scope > .st-section-head');
    if(!old||old.dataset.moduleDecorated===type)return;
    old.dataset.moduleDecorated=type;
    const title=old.querySelector('h1')?.textContent?.trim()||({vocab:'คลังคำศัพท์',exam:'ศูนย์สอบ TGAT1',reading:'Reading Trainer'}[type]);
    const desc=old.querySelector('.st-subtitle')?.textContent?.trim()||old.querySelector('p')?.textContent?.trim()||'';
    const eyebrow=old.querySelector('.st-eyebrow')?.textContent?.trim()||'TGAT1 ENGLISH STUDIO';
    let action=null;
    const actionHost=old.querySelector('.st-inline');
    if(actionHost)action=actionHost.querySelector('button')||null;
    if(!action)action=old.querySelector(':scope > .st-btn, :scope > .st-tag')||null;
    let chips=[],icon='✦',progress=0,cta=null;
    if(type==='vocab'){
      const words=STUDIO_DATA?.words?.length||0,phrases=STUDIO_DATA?.phrases?.length||0,due=typeof studioDueWords==='function'?studioDueWords().length:0,learned=typeof studioWordLearned==='function'?studioWordLearned():0;
      chips=[`${words.toLocaleString()} WORDS`,`${phrases.toLocaleString()} PHRASES`,`${due.toLocaleString()} DUE FOR REVIEW`];icon='Aa';progress=words?learned/words*100:0;
      if(!action){cta=document.createElement('button');cta.type='button';cta.className='st-btn';cta.textContent='เริ่ม Flashcards →';cta.onclick=()=>studioStartFlashcards();action=cta;}
    }else if(type==='exam'){
      const done=typeof studioCompleted==='function'?studioCompleted():0,total=typeof VLT_BANK!=='undefined'?VLT_BANK.length:1200;
      chips=[`${total.toLocaleString()} PRACTICE QUESTIONS`,'20 FULL MOCK SETS','60 MIN · 60 QUESTIONS'];icon='◎';progress=done/20*100;
      if(!action){cta=document.createElement('button');cta.type='button';cta.className='st-btn';cta.textContent='เลือกชุดสอบ →';cta.onclick=()=>studioShowSets();action=cta;}
    }else{
      const kpiGrid=root.querySelector(':scope > .st-grid');
      const stats=kpiGrid?kpiGrid.querySelectorAll('.st-kpi-value'):[];
      const pArr=Array.isArray(window.__readingPassages)?window.__readingPassages:[];
      const extPass=(window.TGAT1_READING&&Array.isArray(window.TGAT1_READING.passages))?window.TGAT1_READING.passages:[];
      const realPass=(window.TGAT1_EXAM_PACK_V56&&Array.isArray(window.TGAT1_EXAM_PACK_V56.realPassages))?window.TGAT1_EXAM_PACK_V56.realPassages:[];
      const fallbackPassages=pArr.length||(extPass.length+realPass.length);
      const fallbackQuestions=pArr.length?pArr.reduce((a,p)=>a+((p&&p.qs&&p.qs.length)||(p&&p.items&&p.items.length)||0),0):(extPass.concat(realPass).reduce((a,p)=>a+((p&&p.items&&p.items.length)||0),0));
      const fallbackStrat=(window.STUDIO_DATA&&Array.isArray(window.STUDIO_DATA.reading))?window.STUDIO_DATA.reading.length:20;
      const passageTxt=(stats[0]?.textContent?.trim()||String(fallbackPassages||0));
      const qTxt=(stats[1]?.textContent?.trim()||String(fallbackQuestions||0));
      const stratTxt=(stats[2]?.textContent?.trim()||String(fallbackStrat||20));
      chips=[`${stratTxt} READING STRATEGIES`,`${passageTxt} PASSAGES`,`${qTxt} QUESTIONS`];
      let done=0;try{done=studioReadingDoneCount()}catch(e){(window.TGAT1_ERR||Object)(e,'app')}const total=Math.max(1,Number(passageTxt.replace(/[^0-9]/g,''))||fallbackPassages||1);icon='¶';progress=done/total*100;
      if(!action){cta=document.createElement('button');cta.type='button';cta.className='st-btn';cta.textContent='เริ่มอ่านบทแรก →';cta.onclick=()=>{if(window.__readingPassages?.length)STR_start(0);};action=cta;}
    }
    const h=hero(type,title,desc,eyebrow,chips,icon,progress,action);
    old.replaceWith(h);
    const grids=root.querySelectorAll(':scope > .st-grid');
    grids.forEach((g,i)=>g.classList.add('module-grid-'+Math.min(i+1,4)));
    root.querySelectorAll(':scope > .st-card').forEach((c,i)=>c.classList.add('module-card-'+Math.min(i+1,4)));
    root.querySelectorAll('.st-section-head').forEach((h,i)=>h.classList.add('module-section-head'));
    root.querySelectorAll('.st-word').forEach((w,i)=>w.style.setProperty('--word-index',Math.min(i,12)));
    if(type==='exam'){
      const cards=root.querySelectorAll('.st-main-grid>.st-card');
      cards.forEach((c,i)=>c.classList.add(i===0?'exam-full-mock':'exam-skill-panel'));
      const rows=root.querySelectorAll('.exam-skill-panel .st-row');rows.forEach((r,i)=>r.style.setProperty('--skill-index',Math.min(i,5)));
    }
    if(type==='reading'){
      const grids2=root.querySelectorAll('.st-grid');
      if(grids2[1])grids2[1].classList.add('reading-strategy-grid');
      if(grids2[grids2.length-1])grids2[grids2.length-1].classList.add('reading-passage-grid');
      root.querySelectorAll('.reading-strategy-grid>.st-card').forEach((c,i)=>c.style.setProperty('--reading-index',Math.min(i,7)));
      root.querySelectorAll('.reading-passage-grid>.st-card').forEach((c,i)=>c.style.setProperty('--passage-index',Math.min(i,11)));
    }
  }
  const oldVocab=window.studioVocabulary;
  if(typeof oldVocab==='function')window.studioVocabulary=function(){oldVocab.apply(this,arguments);decorate('vocab')};
  const oldExam=window.studioExam;
  if(typeof oldExam==='function')window.studioExam=function(){oldExam.apply(this,arguments);decorate('exam')};
  // Reading Trainer is declared inside its feature module; observe its completed render without replacing its engine.
  const watchRoot=app();
  if(watchRoot&&window.TGAT1RenderBus&&window.TGAT1RenderBus.on){window.TGAT1RenderBus.on(()=>{const crumb=document.getElementById('studioCrumb');if(crumb?.textContent==='READING TRAINER'&&watchRoot.querySelector(':scope > .st-section-head h1')?.textContent?.trim()==='Reading Trainer')decorate('reading')});}
  const oldChrome=window.studioUpdateChrome;
  if(typeof oldChrome==='function')window.studioUpdateChrome=function(page){oldChrome.apply(this,arguments);if(page==='reading'){const c=document.getElementById('studioCrumb'),t=document.getElementById('studioTitle');if(c)c.textContent='READING TRAINER';if(t)t.textContent='Reading Trainer'}};
  const oldQuestion=window.STR_renderQ;
  if(typeof oldQuestion==='function')window.STR_renderQ=function(){oldQuestion.apply(this,arguments);const root=app();if(root)root.dataset.studioModule='reading-run'};
  const oldReview=window.STR_review;
  if(typeof oldReview==='function')window.STR_review=function(){oldReview.apply(this,arguments);const root=app();if(root)root.dataset.studioModule='reading-review'};

  const rootQuery=selector=>[...(app()?.querySelectorAll(selector)||[])].map(x=>x.textContent.trim());
  // Extend the shared visual system to the remaining learner-facing destinations.
  function decorateSecondary(type,meta){
    const root=app();if(!root)return;
    root.dataset.studioModule=type;
    const old=root.querySelector(':scope > .st-section-head');
    if(!old||old.dataset.moduleDecorated===type)return;
    old.dataset.moduleDecorated=type;
    const title=old.querySelector('h1')?.textContent?.trim()||meta.title;
    const desc=old.querySelector('.st-subtitle')?.textContent?.trim()||meta.desc;
    const eyebrow=old.querySelector('.st-eyebrow')?.textContent?.trim()||meta.eyebrow;
    let action=old.querySelector('button.st-btn,button.st-btn.secondary,button.st-btn.ghost')||null;
    let chips=meta.chips(),progress=meta.progress(),icon=meta.icon;
    if(!action&&meta.cta){
      action=document.createElement('button');action.type='button';action.className='st-btn';
      action.textContent=meta.cta.label;action.addEventListener('click',meta.cta.run);
    }
    const h=hero(type,title,desc,eyebrow,chips,icon,progress,action);
    old.replaceWith(h);
    root.querySelectorAll(':scope > .st-grid').forEach((g,i)=>g.classList.add('module-grid-'+Math.min(i+1,4)));
    root.querySelectorAll(':scope > .st-card').forEach((c,i)=>c.classList.add('module-card-'+Math.min(i+1,4)));
    root.querySelectorAll(':scope > .st-section-head').forEach((h,i)=>h.classList.add('module-section-head'));
    root.querySelectorAll('.st-action-card').forEach((c,i)=>c.style.setProperty('--action-index',Math.min(i,11)));
  }
  window.TGAT1DecorateSecondary=decorateSecondary;
  if(typeof window.TGAT1_addGameHook==='function')window.TGAT1_addGameHook(function(){
    decorateSecondary('game',{
      title:'Game Center',desc:'เลือกภารกิจและเกมที่เหมาะกับเวลาของวันนี้',
      eyebrow:'PLAY · PRACTICE · LEVEL UP',icon:'✦',
      chips:()=>[`${studioXP().toLocaleString()} XP`,`LEVEL ${typeof studioLevel==='function'?studioLevel():1}`,'DAILY MISSIONS'],
      progress:()=>{const l=S?.cur||'S';return Math.max(0,Math.min(100,pg(l)/Math.max(1,tot(l))*100))},
      cta:{label:'เริ่มภารกิจ TGAT1 →',run:()=>VLT_startDaily()}
    });
  });
  if(typeof window.studioAnalytics==='function')window.TGAT1_addAnalyticsHook(function(){
    decorateSecondary('analytics',{
      title:'Learning Analytics',desc:'ติดตามพัฒนาการจากผลฝึกที่บันทึกไว้จริง',
      eyebrow:'MEASURE · REFLECT · IMPROVE',icon:'↗',
      chips:()=>[`${Number(VLT_STATE?.answered)||0} ANSWERED`,`${studioCompleted()}/20 MOCK SETS`,` ${Object.keys(VLT_STATE?.missed||{}).length} REVIEW ITEMS`],
      progress:()=>Number.isFinite(studioAccuracy())?Math.max(0,Math.min(100,studioAccuracy())):0,
      cta:{label:'กลับไปฝึกข้อสอบ →',run:()=>studioNav('exam')}
    });
  });
  const oldProfilePage=window.studioProfile;
  if(typeof oldProfilePage==='function')window.studioProfile=function(){
    oldProfilePage.apply(this,arguments);
    const root=app();if(!root)return;
    root.dataset.studioModule='profile';
    const card=root.querySelector(':scope > .st-profile-hero');
    if(card)card.classList.add('module-profile-hero');
  };
  if(typeof window.TGAT1_addSettingsHook==='function')window.TGAT1_addSettingsHook(function(){
    const root=app();if(!root)return;
    root.dataset.studioModule='settings';
    root.querySelectorAll(':scope > .st-main-grid > .st-card').forEach((c,i)=>c.classList.add('module-settings-card-'+i));
  });
})();


/* ===== 24 · 21-question-explanations.js ===== */
/* TGAT1 English Studio v35.0.0 — per-question hints and explanations.
   All generated guidance is derived from each item's prompt, context, current answer and
   original rationale. It does not alter the question, options, answer index or scoring.
   The authored question bank remains compact; guidance is rendered on demand.
*/
(function(){
  'use strict';
  const text=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
  const sentences=v=>String(v||'').replace(/\r/g,'').split(/(?<=[.!?])\s+|\n+/).map(text).filter(Boolean);
  function excerpt(v,max=180){const s=text(v);return s.length<=max?s:s.slice(0,max-1).trimEnd()+'…'}
  function blankInfo(q){
    const m=text(q&&q.prompt).match(/blank\s*\((\d+)\)/i);if(!m)return {number:'',line:''};
    const n=m[1],ctx=String(q.context||'');
    const line=ctx.match(new RegExp('[^.!?\\n]*(?:\\('+n+'\\)\\s*_+)[^.!?\\n]*[.!?]?','i'));
    return {number:n,line:text(line&&line[0]||ctx.split(/\n/).find(x=>x.includes('('+n+')'))||'')};
  }
  function questionType(q){
    const p=text(q&&q.prompt).toLowerCase();
    if(/mainly about|main idea|central idea/.test(p))return 'ใจความหลัก';
    if(/infer|inferred|follows logically/.test(p))return 'ข้อสรุปที่อนุมานได้';
    if(/purpose|why did the author|intention/.test(p))return 'เจตนาของผู้เขียน';
    if(/closest in meaning|word .* meaning|the word/.test(p))return 'ความหมายของคำตามบริบท';
    if(/\bnot\b|\bexcept\b|\bfalse\b|\bincorrect\b/.test(p))return 'ข้อยกเว้นหรือข้อความที่ไม่ถูกต้อง';
    if(/\bwhen\b|what time|date/.test(p))return 'เวลา/ช่วงเวลา';
    if(/\bwhere\b|which place|location/.test(p))return 'สถานที่/ตำแหน่ง';
    if(/\bwho\b|whose\b/.test(p))return 'บุคคล/ผู้เกี่ยวข้อง';
    if(/\bwhy\b|reason/.test(p))return 'เหตุผล';
    if(/how many|how much|number|amount/.test(p))return 'จำนวน/ปริมาณ';
    if(/how long|duration/.test(p))return 'ระยะเวลา';
    if(/how often|frequency/.test(p))return 'ความถี่';
    if(/what did|what does|what is|which/.test(p))return 'รายละเอียดที่โจทย์ถาม';
    return 'ความเชื่อมโยงของข้อมูล';
  }
  function dialogueAnchor(ctx,prompt,ans){
    const lines=String(ctx||'').split(/\n+/).map(text).filter(Boolean);
    const target=String(prompt||'').match(/blank\s*\((\d+)\)/i);
    const marker=target?new RegExp('\\('+target[1]+'\\)\\s*_+'):/\(\d+\)\s*_+/;
    const a=text(ans).toLowerCase().replace(/[.!?]+$/,'');
    if(target){const idx=lines.findIndex(x=>marker.test(x));if(idx>=0)return lines.slice(Math.max(0,idx-1),Math.min(lines.length,idx+2)).join(' ');}
    if(a.length>=3){const hit=lines.find(x=>x.toLowerCase().includes(a));if(hit)return hit;}
    const terms=new Set((text(prompt).toLowerCase().match(/[a-z]{4,}/g)||[]).filter(x=>!['what','when','where','which','does','did','best','complete','sentence','conversation','blank'].includes(x)));
    let best='',score=0;for(const line of lines){const n=[...terms].filter(k=>line.toLowerCase().includes(k)).length;if(n>score){score=n;best=line;}}
    return best||lines[0]||'';
  }
  function readingEvidence(q){
    const all=sentences(q&&q.context),p=text(q&&q.prompt),low=p.toLowerCase();
    if(/what did .* do first|what happened first|first action/i.test(p))return all.find(x=>/^first\b/i.test(x))||all.find(x=>/first[, ]/i.test(x))||all[0]||'';
    if(/why did .* check|why .* review|why .* monitor|results over time/i.test(p))return all.find(x=>/(checked|check|reviewed|monitored).*(results|progress|outcome)|results.*(over time|several)/i.test(x))||all.find(x=>/over several|over time/i.test(x))||'';
    if(/closest in meaning|word .* meaning|the word/i.test(p)){
      const m=p.match(/[‘']([^’']+)[’']|word\s+[“"]([^”"]+)[”"]/i),target=m&&(m[1]||m[2]);
      if(target){const found=all.find(x=>x.toLowerCase().includes(target.toLowerCase()));if(found){if(found.length>115){const at=Math.max(0,found.toLowerCase().indexOf(target.toLowerCase())-45);return (at>0?'…':'')+found.slice(at,at+115);}return found;}}
    }
    if(/infer|inferred|follows logically/i.test(low)){const a=all.filter(x=>/however|challenge|still had|plans to|plan to|adjust|rather than|although|despite/i.test(x));return a.slice(-2).join(' ')||all.slice(-2).join(' ');}
    if(/mainly about|main idea|central idea/i.test(low))return [all[0],...all.slice(-2)].filter(Boolean).join(' ');
    const terms=new Set((low.match(/[a-z]{4,}/g)||[]).filter(x=>!['what','where','when','which','that','from','with','does','did','have','been','about','passage','group','people','they','their','this','there','word','closest','meaning'].includes(x)));
    let best='',score=0;for(const line of all){const n=[...terms].filter(k=>line.toLowerCase().includes(k)).length;if(n>score){score=n;best=line;}}
    return best||all[0]||'';
  }
  function redactHintAnswer(value,q){
    let out=String(value||'');const answer=text(q&&q.options&&q.options[q.answer]);
    if(answer.length>=4)out=out.replace(new RegExp(answer.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),'[ข้อมูลที่ต้องค้นในบทอ่าน]');
    return out;
  }
  function hint(q){
    if(!q)return 'อ่านโจทย์และบริบทก่อน แล้วระบุว่าคำถามต้องการข้อมูลชนิดใด';
    const cat=q.category,p=text(q.prompt),low=p.toLowerCase(),topic=text(q.topic);let out='';
    if(cat==='tc'){
      const b=blankInfo(q),line=b.line.replace(/_+/g,'[ช่องว่าง]');
      out=`ในเรื่อง «${topic||'บริบทของโจทย์'}» ช่องว่าง (${b.number||'ที่ระบุในโจทย์'}) อยู่ในบริบท «${excerpt(line||q.context,175)}» ให้ตรวจคำก่อน–หลังช่องว่างว่าต้องการชนิดคำ รูปคำ หรือความสัมพันธ์แบบใด แล้วค่อยพิจารณาความหมายของทั้งประโยค`;
    }else if(cat==='rc'){
      const typ=questionType(q);let advice='';
      if(typ==='ใจความหลัก')advice='เก็บประเด็นที่บทอ่านกล่าวซ้ำหรือเชื่อมกันหลายช่วง แล้วตัดตัวเลือกที่เป็นเพียงรายละเอียดเดียว';
      else if(typ==='ข้อสรุปที่อนุมานได้')advice='ใช้ข้อมูลมากกว่าหนึ่งจุดประกอบกัน และอย่าสรุปเกินสิ่งที่หลักฐานในบทอ่านรองรับ';
      else if(typ==='ความหมายของคำตามบริบท')advice='ดูคำแวดล้อมและหน้าที่ของคำในประโยค ไม่ยึดคำแปลที่จำได้จากบริบทอื่น';
      else if(typ==='ข้อยกเว้นหรือข้อความที่ไม่ถูกต้อง')advice='ตรวจแต่ละตัวเลือกเทียบกับข้อความจริงในบทอ่าน แล้วระวังคำปฏิเสธในโจทย์';
      else if(typ==='เจตนาของผู้เขียน')advice='พิจารณาว่าผู้เขียนยกข้อมูลและตัวอย่างมาเพื่อทำอะไร ไม่อนุมานจากประโยคเดียว';
      else advice='ค้นหาย่อหน้าที่เกี่ยวข้องโดยใช้คำสำคัญหรือคำพ้อง แล้วเทียบความหมาย ไม่ใช่แค่คำที่หน้าตาคล้ายกัน';
      out=`ข้อนี้ถามเรื่อง${typ}ในบทอ่าน «${excerpt(topic||'ประเด็นของบทอ่าน',90)}»; ${advice}. อ่านประโยคก่อนและหลังจุดที่พบข้อมูลเพื่อยืนยันบริบท`;
    }else if(cat==='qr'){
      let fn='จุดประสงค์ของคำถาม';
      if(/would you mind|could you|can you|would you please/.test(low))fn='คำขอร้องหรือการขอความช่วยเหลือ';
      else if(/why don’t we|what do you think|how about/.test(low))fn='การเสนอความคิดหรือขอความคิดเห็น';
      else if(/sorry|apolog/.test(low))fn='การขอโทษ';else if(/thank/.test(low))fn='การขอบคุณ';else if(/congrat/.test(low))fn='การแสดงความยินดี';else if(/how often/.test(low))fn='ความถี่';else if(/how long/.test(low))fn='ระยะเวลา';else if(/what time|\bwhen\b/.test(low))fn='เวลา';else if(/\bwhere\b/.test(low))fn='สถานที่';else if(/\bwhy\b/.test(low))fn='เหตุผล';else if(/\bwho\b/.test(low))fn='บุคคล';
      out=`อ่านข้อความ «${excerpt(p,115)}» แล้วระบุหน้าที่ของประโยคว่าเป็น${fn}; จากนั้นเลือกคำตอบที่ทำหน้าที่สื่อสารต่อเนื่องกัน และตัดตัวเลือกที่ตอบคนละประเด็น`;
    }else if(cat==='short'||cat==='long'){
      const b=blankInfo(q),anchor=dialogueAnchor(q.context,p);
      if(b.number)out=`ช่องว่าง (${b.number}) ในบทสนทนาเรื่อง «${topic}» ต้องต่อกับคำพูดรอบข้าง «${excerpt(anchor,150)}» ให้ดูเจตนา น้ำเสียง และลำดับเหตุการณ์ของผู้พูดทั้งก่อนและหลังช่องว่าง`;
      else out=`โจทย์ «${excerpt(p,100)}» อยู่ในบทสนทนาเรื่อง «${topic}»; ใช้ช่วง «${excerpt(anchor,140)}» เพื่อเช็กว่าใครกำลังพูด ต้องการข้อมูลอะไร และคำตอบควรต่อบทสนทนาอย่างไร`;
    }else out=`เริ่มจากโจทย์ «${excerpt(p,115)}» แล้วแยกสิ่งที่คำถามต้องการออกจากรายละเอียดประกอบ ตรวจว่าตัวเลือกสอดคล้องกับบริบท «${excerpt(topic,65)}» และไม่ตอบคนละประเด็น`;
    return redactHintAnswer(out,q);
  }
  function explain(q){
    if(!q)return '';
    // v46: show the item's own explanation in full. The v12 wrapper below cut it to 165 characters and
    // added a generic template, which hid the distractor analysis of 993/1,200 items. It is kept only as a
    // fallback for items that have no written explanation.
    {const own=text(q.explanation||q.exp);if(own)return own;}
    const cat=q.category,p=text(q.prompt),opts=q.options||q.o||[],answerIndex=Number.isInteger(q.answer)?q.answer:q.a,ans=text(opts[answerIndex]),base=excerpt(q.explanation||q.exp,165);
    if(!cat)return `คำตอบคือ “${ans}” เพราะ ${base||'อิงตามเหตุผลที่แนบกับข้อสอบต้นทาง'}`;
    if(cat==='tc'){
      const b=blankInfo(q);return `ในเรื่อง «${text(q.topic)}» ช่องว่าง (${b.number||'ที่โจทย์ระบุ'}) อยู่ในประโยค «${excerpt(b.line.replace(/_+/g,'[ช่องว่าง]')||q.context,105)}» คำตอบคือ “${ans}” เพราะ ${base} เมื่อนำคำตอบแทนลงไป ให้อ่านประโยคเต็มและตรวจว่าชนิดคำ โครงสร้าง และความหมายเชื่อมกับข้อความข้างเคียงได้ครบ`;
    }
    if(cat==='rc'){
      const evidence=excerpt(readingEvidence(q),120),typ=questionType(q);return `ในบทอ่านเรื่อง «${text(q.topic)}» โจทย์ถามเรื่อง${typ} («${excerpt(p,75)}») หลักฐานที่เกี่ยวข้องคือ «${evidence}» คำตอบคือ “${ans}” เพราะ ${base} ให้ยึดข้อความในบทอ่านและขอบเขตของคำถาม ไม่เติมข้อเท็จจริงจากภายนอก`;
    }
    if(cat==='qr')return `คำถาม «${excerpt(p,85)}» ต้องการการตอบสนองที่ตรงกับหน้าที่ทางภาษา คำตอบคือ “${ans}” เพราะ ${base} เมื่อลองอ่านคำถามกับคำตอบต่อกัน ต้องได้บทสนทนาที่ตอบประเด็นเดียวกัน`;
    if(cat==='short'||cat==='long'){
      const anchor=excerpt(dialogueAnchor(q.context,p,ans),100);return `บริบทของบทสนทนาเรื่อง «${text(q.topic)}» คือ «${anchor}» คำตอบคือ “${ans}” เพราะ ${base} อ่านต่อเนื่องกับคำพูดก่อนหน้าและหลังช่องว่าง เพื่อเช็กเจตนา น้ำเสียง และลำดับข้อมูล`;
    }
    return `คำตอบคือ “${ans}” เพราะ ${base} พิจารณารายละเอียดในบริบท «${excerpt(q.topic,55)}» แล้วเทียบกับสิ่งที่โจทย์ถามโดยตรง`;
  }
  window.TGAT1QuestionGuidance=Object.freeze({hint,explain,blankInfo,dialogueAnchor,readingEvidence,questionType,evidence:window.TGAT1V12Evidence});
  window.TGAT1QuestionExplanations=window.TGAT1QuestionGuidance;
  window.VLT_hintText=hint;
  window.VLT_learningExplanation=explain;
})();
