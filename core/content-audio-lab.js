/* ============================================================================
 * core/content-audio-lab.js — TGAT1 English Studio Core Domain Module
 * Phrase Bank, Reading Lab, Unified Audio Service, Offline Pictures, Exam Diversity & Vocab Lab
 * Extracted via Strangler Fig (Wave 2) for clean domain separation.
 * ============================================================================ */

/* ===== 33 · 33-tgat1-content-expansion-v38-2.js ===== */
/* TGAT1 English Studio v38.2.0 — Everyday Expressions + Reading Lab content layer.
   Curated original practice content aligned to the published TGAT1 blueprint.
   Does not replace the original 1,200-question bank or legacy progress stores. */
(function(){
'use strict';
if(window.__TGAT1_V382_INIT__) return;
window.__TGAT1_V382_INIT__=true;
const PACK = window.__TGAT1_DATA.pack;
const esc=window.studioEsc||((s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
const norm=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
const weakExample=s=>/The article discusses .* in detail\.|Researchers .* the evidence before reaching a conclusion\.|The report describes the result as .*\./i.test(String(s||''));
const phraseLookup=new Map((STUDIO_DATA.phrases||[]).map((x,i)=>[norm(x.w),{x,i}]));
let phraseAdded=0,phraseImproved=0,wordAdded=0,wordExamplesImproved=0;
// Merge phrase bank without duplicating existing entries. Repair only missing/template examples.
PACK.phrases.forEach(p=>{
 const found=phraseLookup.get(norm(p.w));
 if(found){
   const x=found.x;
   if(!x.example || weakExample(x.example) || String(x.example).trim().split(/\s+/).length<4){x.example=p.example;phraseImproved++;}
   if(!x.th)x.th=p.th;
   if(!x.type||x.type==='Phrases')x.type=p.type;
   x._studioSearch=[x.w,x.th,x.type,x.context,x.example,x.source].join(' ').toLocaleLowerCase('th-TH');
 }else{
   const x={...p};x._studioSearch=[x.w,x.th,x.type,x.context,x.example,x.source].join(' ').toLocaleLowerCase('th-TH');
   STUDIO_DATA.phrases.push(x);phraseLookup.set(norm(x.w),{x,i:STUDIO_DATA.phrases.length-1});phraseAdded++;
 }
});
// Add missing high-frequency words and replace only known placeholder examples in matching entries.
// v48.40.1: Wrap as idempotent sync so data-vocab.js lazy-load registers pendingSenseRepairs against the real 4,017 words.
let pendingSenseRepairs=[];
function syncV382Words(){
 const words=STUDIO_DATA.words||[];
 const wordLookup=new Map(words.map((x,i)=>[norm(x.w),{x,i}]));
 pendingSenseRepairs=[];
 PACK.words.forEach(p=>{
  const found=wordLookup.get(norm(p.w));
  if(found){
    const x=found.x;pendingSenseRepairs.push({x,p});
    if(STUDIO_DATA.examples&&typeof STUDIO_DATA.examples==='object'&&!Array.isArray(STUDIO_DATA.examples)){
      const old=STUDIO_DATA.examples[x.w];
      if(!Array.isArray(old)||!old.length)STUDIO_DATA.examples[x.w]=[p.senses[0].example];
      else if(old.some(weakExample)){STUDIO_DATA.examples[x.w]=old.map((s,i)=>i===old.findIndex(weakExample)?p.senses[0].example:s);}
    }
    x._studioIndex=found.i;x._studioSearch=[x.w,x.th,x.pos,x.cat,x.level,x.source].join(' ').toLocaleLowerCase('th-TH');
  }
 });
 return pendingSenseRepairs.length;
}
window.__TGAT1SyncV382Words=syncV382Words;
if(window.__vocabLoaded)syncV382Words();
window.__TGAT1ApplyPendingSenseRepairs=function(){
 if(!pendingSenseRepairs.length&&window.__vocabLoaded)syncV382Words();
 if(!pendingSenseRepairs.length)return 0;
 let changed=0;
 pendingSenseRepairs.forEach(({x,p})=>{const senses=Array.isArray(x.senses)?x.senses:[];let target=senses.find(s=>weakExample(s.example)&&(!p.pos||String(s.pos||'').toLowerCase()===String(p.pos).toLowerCase()));if(!target)target=senses.find(s=>weakExample(s.example));if(target){target.example=p.senses[0].example;target.translation=p.senses[0].translation;changed++;}});
 wordExamplesImproved=changed;return changed;
};
// Public content metadata for QA and for other app layers.
const curatedNames=new Set(PACK.phrases.map(x=>norm(x.w)));
const curatedPhraseRows=()=>STUDIO_DATA.phrases.map((x,i)=>({x,i})).filter(({x})=>curatedNames.has(norm(x.w)));
const readingSets=[...PACK.textCompletion,...PACK.readingComprehension];
const STORAGE='tgat1_studio_reading_plus_v382';
let readingState={};try{readingState=JSON.parse(localStorage.getItem(STORAGE)||'{}')||{}}catch(e){readingState={}}

let readingRun=null,phraseRun=null,phraseCategory='All',legacyReading=false;
const categories=['All',...new Set(PACK.phrases.map(x=>x.type))];
function saveReading(){try{localStorage.setItem(STORAGE,JSON.stringify(readingState))}catch(e){(window.TGAT1_ERR||Object)(e,'app')}}
/* v48.29.0 MIGRATION: Reading Trainer เคยบันทึกความคืบหน้าไว้ที่คีย์เก่า
   'tgat1_studio_reading_trainer_v1' (ทั้งแบบ array [{id,ok,at}] และแบบ {practiced:{}})
   แต่หน้าจอ Reading Lab อ่านจากคีย์ใหม่ 'tgat1_studio_reading_plus_v382'
   -> ผู้ใช้ที่เคยฝึกแล้วเห็น "ชุดที่เคยฝึก 0/7" และความแม่นยำ 0%
   ถ้าคีย์ใหม่ยังว่าง ให้ย้ายข้อมูลจากคีย์เก่ามาแปลงเป็นรูปแบบใหม่ (ไม่ลบคีย์เก่า) */
(function migrateLegacyReading(){
  try{
    if(readingState&&Object.keys(readingState).length)return;      /* มีข้อมูลใหม่แล้ว */
    const raw=JSON.parse(localStorage.getItem('tgat1_studio_reading_trainer_v1')||'null');
    if(!raw)return;
    const next={};
    const bump=(n)=>{const id='R'+n;const cur=next[id]||{attempts:0,correct:0,total:0,lastAt:0,lastPercent:0};
      cur.attempts=Math.max(1,cur.attempts);next[id]=cur;};
    if(Array.isArray(raw)){
      for(const row of raw){
        if(!row)continue;
        const m=String(row.id??'').match(/(\d+)/);if(!m)continue;
        const n=Number(m[1]);const id='R'+n;
        const cur=next[id]||{attempts:0,correct:0,total:0,lastAt:0,lastPercent:0};
        cur.attempts+=1;
        cur.total=Math.max(cur.total,5);
        if(row.ok===true)cur.correct+=1;
        cur.lastAt=Math.max(cur.lastAt,Number(row.at)||0);
        cur.lastPercent=Math.round(cur.correct/Math.max(1,cur.total)*100);
        next[id]=cur;
      }
    }else if(typeof raw==='object'&&raw.practiced&&typeof raw.practiced==='object'){
      for(const k of Object.keys(raw.practiced)){if(raw.practiced[k])bump(Number(k))}
    }
    /* ชุดฝึกชุดใหม่ใช้ id รูปแบบ 'R382-TC-01' / 'R382-RC-01' ไม่ใช่ 'R0'..'Rn'
       ผู้ใช้ที่ฝึกชุดเก่ามาแล้วจึงไม่ได้เครดิตเลย แม้จะฝึกเนื้อหาประเภทเดียวกัน
       แปลงตามลำดับ: ชุดเก่าเรียงตามเวลาฝึก -> จับคู่กับชุดใหม่เรียงตามลำดับในคลัง
       ทำเฉพาะเมื่อชุดใหม่ยังไม่มีสถิติของตัวเอง (ไม่ทับข้อมูลจริง) */
    try{
      const sets=[...(window.__TGAT1_DATA?.pack?.textCompletion||[]),
                  ...(window.__TGAT1_DATA?.pack?.readingComprehension||[])];
      const oldIds=Object.keys(next).filter(k=>/^R\d+$/.test(k))
        .sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)));
      if(sets.length&&oldIds.length){
        const untouched=sets.filter(x=>!readingState[x.id]);
        const n=Math.min(oldIds.length,untouched.length);
        for(let i=0;i<n;i++){
          const src=next[oldIds[i]];
          readingState[untouched[i].id]={...src};
        }
      }
    }catch(_){}
    if(Object.keys(next).length){saveReading();}
  }catch(_){}
})();
function stateFor(id){return readingState[id]||{attempts:0,correct:0,total:0,lastAt:0,lastPercent:0};}
function setChrome(page,title,crumb){try{studioUpdateChrome(page)}catch(e){(window.TGAT1_ERR||Object)(e,'app')}if(page==='reading'){const c=document.getElementById('studioCrumb'),t=document.getElementById('studioTitle');if(c)c.textContent=crumb||'READING LAB';if(t)t.textContent=title||'Reading Lab';}}
function progressPercent(id){const s=stateFor(id);return s.attempts?Math.round(s.lastPercent):0;}
function renderPhraseBank(){
 STUDIO_PAGE='vocab';try{studioUpdateChrome('vocab')}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
 const app=document.getElementById('app');if(!app)return;
 const rows=curatedPhraseRows();
 const visible=rows.filter(({x})=>phraseCategory==='All'||x.type===phraseCategory);
 const count=visible.length;
 app.innerHTML=`<div class="v382-page-head"><div><div class="st-eyebrow">EVERYDAY ENGLISH · CONVERSATION CORE</div><h1 class="st-title">Everyday Expressions</h1><p class="st-subtitle">รวมวลีตอบโต้ในชีวิตประจำวัน การขอร้อง การนัดหมาย phrasal verbs คำเชื่อม และ collocations พร้อมตัวอย่างประโยค</p></div><div class="v382-head-actions"><button class="st-btn" data-act="call" data-fn="TGAT1PhrasePlus.start">ฝึกวลี 10 ข้อ →</button><button class="st-btn secondary" data-act="call" data-fn="__APP_ACTS.vocabPhrases">ดูคลังวลีทั้งหมด</button></div></div>
 <div class="v382-stat-row"><div class="st-card st-kpi"><div class="st-kpi-label">วลีชุดเน้น</div><div class="st-kpi-value">${rows.length}</div><div class="st-kpi-foot">รายการคัดเน้นสำหรับบทสนทนาและ Reading</div></div><div class="st-card st-kpi"><div class="st-kpi-label">คำศัพท์หลัก</div><div class="st-kpi-value">${STUDIO_DATA.words.length.toLocaleString()}</div><div class="st-kpi-foot">รวมคำเดิมและคำที่เพิ่มใหม่</div></div><div class="st-card st-kpi"><div class="st-kpi-label">Reading practice</div><div class="st-kpi-value">${PACK.readingComprehension.length+PACK.textCompletion.length}</div><div class="st-kpi-foot">บทอ่านและชุดเติมข้อความ</div></div></div>
 <div class="st-card v382-filter-card"><div class="v382-filter-top"><label for="v382PhraseSearch">ค้นหาวลีหรือคำแปล</label><input id="v382PhraseSearch" class="st-input" type="search" placeholder="เช่น hope not, no worries, หวังว่าจะไม่..." data-input-act="call" data-fn="TGAT1PhrasePlus.filter" data-pass="val"></div><div class="v382-chips">${categories.map(c=>`<button class="v382-chip ${phraseCategory===c?'active':''}" ${__act('TGAT1PhrasePlus.category',c)}>${esc(c==='All'?'ทั้งหมด':c)}</button>`).join('')}</div><div class="v382-result-label"><b id="v382PhraseCount">${count} รายการ</b><span>แตะวลีเพื่อดูคำแปลและตัวอย่าง</span></div><div class="v382-phrase-grid" id="v382PhraseGrid">${visible.map(({x,i})=>`<button class="v382-phrase-item" data-v382-phrase="1" data-search="${esc([x.w,x.th,x.example,x.type].join(' ').toLowerCase())}" ${__act('TGAT1PhrasePlus.detail',i)}><span class="v382-phrase-type">${esc(x.type||'Everyday English')}</span><b>${esc(x.w)}</b><small>${esc(x.th)}</small><em>${esc(x.example||'')}</em></button>`).join('')}</div></div>
 <div class="st-card v382-note"><b>หลักการจำวลี</b><p>อย่าจำเฉพาะคำแปล ให้จำว่าอีกฝ่ายพูดอะไรก่อนหน้า และวลีนี้ใช้ตอบรับ ปฏิเสธ ขออนุญาต ขอโทษ หรือเชื่อมเหตุผลแบบไหน</p><button class="st-btn secondary" data-act="call" data-fn="TGAT1ReadingPlus.open">ไปฝึก Reading ตาม Blueprint →</button></div>`;
}
function detailPhrase(i){const x=STUDIO_DATA.phrases[i];if(!x)return;const content=`<div class="st-eyebrow">${esc(x.type||'Everyday English')}</div><h2 class="st-title">${esc(x.w)}</h2><h3>${esc(x.th)}</h3>${x.ipa?`<p class="v382-detail-ipa"><span lang="en">${esc(x.ipa)}</span><br><small>IPA: ${esc(x.ipaSource||'')} · ออกเสียงจริงในวลีมักลดเสียงคำเล็ก เช่น to, of, a</small></p>`:''}<div class="st-divider"></div><div class="v382-example-label">EXAMPLE IN CONTEXT</div><p class="v382-detail-example">${esc(x.example||x.context||'')}</p><div class="v382-detail-source">${esc(x.source||'TGAT1 Core Expressions')}</div>`;if(typeof studioModal==='function')studioModal(content);else if(typeof studioToast==='function')studioToast(x.w+' — '+x.th)}
function shuffle(a){const r=a.slice();for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r;}
function startPhrasePractice(cat){let pool=curatedPhraseRows().map(o=>o.x).filter(x=>!cat||cat==='All'||x.type===cat);if(pool.length<4)pool=curatedPhraseRows().map(o=>o.x);phraseRun={pool:shuffle(pool).slice(0,10),index:0,correct:0,selected:null,locked:false,options:[]};renderPhraseQuiz();}
function renderPhraseQuiz(){const app=document.getElementById('app');if(!phraseRun){renderPhraseBank();return;}const p=phraseRun.pool[phraseRun.index];const meanings=shuffle([...new Map(curatedPhraseRows().map(({x})=>[x.th,x])).values()].filter(x=>x.w!==p.w&&x.th!==p.th)).slice(0,3);phraseRun.options=shuffle([p,...meanings]);const index=phraseRun.index+1;STUDIO_PAGE='vocab';try{studioUpdateChrome('vocab')}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
 app.innerHTML=`<div class="v382-quiz-head"><div><div class="st-eyebrow">EVERYDAY EXPRESSION DRILL</div><h1 class="st-title">เลือกความหมายที่ตรงที่สุด</h1><p class="st-subtitle">ข้อ ${index}/${phraseRun.pool.length} · ฝึกความหมายจากบริบท</p></div><button class="st-btn ghost" data-act="call" data-fn="TGAT1PhrasePlus.openBank">ออกจากแบบฝึก</button></div><div class="v382-quiz-card st-card"><div class="v382-quiz-progress"><span style="width:${index/phraseRun.pool.length*100}%"></span></div><div class="v382-phrase-label">${esc(p.type)}</div><h2>${esc(p.w)}</h2><p class="st-subtitle">วลีนี้หมายถึงข้อใด?</p><div class="v382-answer-list">${phraseRun.options.map((o,j)=>`<button class="v382-answer" ${phraseRun.locked?'disabled':''} ${__act('TGAT1PhrasePlus.answer',j)}><span>${String.fromCharCode(65+j)}</span><b>${esc(o.th)}</b>${phraseRun.locked&&o.w===p.w?'<i>✓</i>':''}</button>`).join('')}</div>${phraseRun.locked?`<div class="v382-feedback ${phraseRun.options[phraseRun.selected]?.w===p.w?'correct':'wrong'}"><b>${phraseRun.options[phraseRun.selected]?.w===p.w?'ถูกต้อง':'ยังไม่ถูก'}</b><p>${esc(p.example)}</p></div><button class="st-btn" data-act="call" data-fn="TGAT1PhrasePlus.next">${index===phraseRun.pool.length?'ดูผล':'ข้อต่อไป →'}</button>`:''}</div>`;
}
function answerPhrase(j){if(!phraseRun||phraseRun.locked)return;const p=phraseRun.pool[phraseRun.index];phraseRun.selected=j;phraseRun.locked=true;if(phraseRun.options[j]?.w===p.w)phraseRun.correct++;renderPhraseQuiz();}
function nextPhrase(){if(!phraseRun)return;if(phraseRun.index>=phraseRun.pool.length-1){const score=phraseRun.correct,total=phraseRun.pool.length||1;const oldKey='tgat1_studio_everyday_phrase_v382';let stats={attempts:0,correct:0};try{stats=JSON.parse(localStorage.getItem(oldKey)||'null')||stats}catch(e){(window.TGAT1_ERR||Object)(e,'app')}stats.attempts+=total;stats.correct+=score;try{localStorage.setItem(oldKey,JSON.stringify(stats))}catch(e){(window.TGAT1_ERR||Object)(e,'app')}phraseRun=null;document.getElementById('app').innerHTML=`<div class="st-card v382-quiz-result"><div class="st-eyebrow">EVERYDAY ENGLISH · COMPLETE</div><h1 class="st-title">ฝึกวลีเสร็จแล้ว</h1><div class="st-kpi-value">${score}/${total}</div><p class="st-subtitle">${Math.round(score/total*100)}% · แนะนำให้ทวนวลีที่ยังจำสลับกัน แล้วลองทำอีกชุด</p><button class="st-btn" data-act="call" data-fn="TGAT1PhrasePlus.start">ฝึกอีก 10 ข้อ</button><button class="st-btn secondary" data-act="call" data-fn="TGAT1PhrasePlus.openBank">กลับคลังวลี</button></div>`;return;}phraseRun.index++;phraseRun.selected=null;phraseRun.locked=false;renderPhraseQuiz();}
function filterPhrase(q){const search=String(q||'').toLowerCase().trim();let n=0;document.querySelectorAll('[data-v382-phrase="1"]').forEach(el=>{const show=!search||el.dataset.search.includes(search);el.hidden=!show;if(show)n++;});const label=document.getElementById('v382PhraseCount');if(label)label.textContent=n+' รายการ';}
function renderReadingPlus(){legacyReading=false;setChrome('reading','Reading Lab','READING LAB');const app=document.getElementById('app');if(!app)return;const tc=PACK.textCompletion,rc=PACK.readingComprehension;const all=readingSets;const completed=all.filter(x=>stateFor(x.id).attempts>0).length;const overall=all.reduce((s,x)=>s+(stateFor(x.id).lastPercent||0),0)/(all.length||1);app.innerHTML=`<div class="v382-page-head"><div><div class="st-eyebrow">TGAT1 READING LAB · BLUEPRINT-ALIGNED PRACTICE</div><h1 class="st-title">Reading Trainer</h1><p class="st-subtitle">ฝึกอ่านจับใจความ อนุมาน คำศัพท์ในบริบท และเติมข้อความให้สมบูรณ์ ด้วยบทอ่านที่เขียนขึ้นใหม่สำหรับการฝึก</p></div><div class="v382-head-actions"><button class="st-btn secondary" data-act="call" data-fn="TGAT1ReadingPlus.openLegacy">คลัง Reading เดิม 1,200 ข้อ →</button></div></div>
 <div class="v382-stat-row"><div class="st-card st-kpi"><div class="st-kpi-label">ชุดฝึกใหม่</div><div class="st-kpi-value">${all.length}</div><div class="st-kpi-foot">2 Text Completion + ${rc.length} Reading passages</div></div><div class="st-card st-kpi"><div class="st-kpi-label">คำถามใหม่</div><div class="st-kpi-value">${all.reduce((n,x)=>n+x.questions.length,0)}</div><div class="st-kpi-foot">4 ตัวเลือกและคำอธิบายทุกข้อ</div></div><div class="st-card st-kpi"><div class="st-kpi-label">ชุดที่เคยฝึก</div><div class="st-kpi-value">${completed}/${all.length}</div><div class="st-kpi-foot">ความแม่นยำล่าสุดเฉลี่ย ${Math.round(overall)}%</div></div></div>
 <div class="v382-blueprint-note"><div><b>รูปแบบตาม Blueprint ของ myTCAS</b><p>Text Completion: 2 บทความ · 15 ข้อ | Reading Comprehension: 3 บทความ · 15 ข้อ | บทอ่านทั่วไปประมาณ 100–200 คำ</p><small>ชุดฝึกใหม่นี้เป็นโจทย์แต่งขึ้น ไม่ใช่ข้อสอบจริงย้อนหลังหรือการคาดการณ์ข้อสอบที่จะออก</small></div><span class="v382-blueprint-mark">60 MIN<br>60 ITEMS</span></div>
 <div class="st-section-head"><div><h2>01 · Text Completion</h2><p>เลือกคำศัพท์ โครงสร้างประโยค และคำเชื่อมให้เข้ากับความหมายของทั้งย่อหน้า</p></div></div><div class="v382-reading-grid">${tc.map(x=>readingCard(x,'TEXT COMPLETION')).join('')}</div>
 <div class="st-section-head"><div><h2>02 · Reading Comprehension</h2><p>ฝึก main idea, detail, inference, reference words, vocabulary in context และ purpose</p></div></div><div class="v382-reading-grid">${rc.map((x,i)=>readingCard(x,i<3?'BLUEPRINT PRACTICE':'EXTRA PRACTICE')).join('')}</div>
 <div class="st-card v382-strategy-card"><div><div class="st-eyebrow">READING CHECKLIST</div><h2>อ่านอย่างไรให้ตอบจากหลักฐาน</h2><p>แยกใจความหลักออกจากรายละเอียด · หา keyword แล้วกลับไปดูประโยคต้นทาง · อนุมานได้แต่ห้ามเดาเกินข้อความ · ดูคำเชื่อมเพื่อจับเหตุผลและความขัดแย้ง</p></div><div class="v382-strategy-tags">${['Main idea','Detail','Inference','Reference','Vocabulary','Purpose','Text structure'].map(x=>`<span>${x}</span>`).join('')}</div></div>`;}
function readingCard(x,label){const s=stateFor(x.id);const pct=s.attempts?s.lastPercent:0;return `<article class="st-card v382-reading-card"><div class="v382-reading-meta"><span>${esc(label)}</span><span>${x.wordCount} words</span></div><h3>${esc(x.title)}</h3><p class="st-subtitle">${esc(x.topic)} · ${x.questions.length} ข้อ · ${esc(x.level||'')}</p><p class="v382-reading-preview">${esc(x.content.slice(0,174))}…</p><div class="v382-card-progress"><span><i style="width:${pct}%"></i></span><small>${s.attempts?`ล่าสุด ${pct}%`:'ยังไม่เคยฝึก'}</small></div><button class="st-btn" ${__act('TGAT1ReadingPlus.start',x.id)} aria-label="อ่านและทำโจทย์: ${esc(x.title)} (${x.questions.length} ข้อ)">เริ่มอ่านและทำโจทย์ →</button></article>`;}
function formatPassage(content){return esc(content).replace(/\((\d+)\)/g,'<span class="v382-blank">($1)</span>');}
function startReading(id){const item=readingSets.find(x=>x.id===id);if(!item)return;readingRun={item,index:0,correct:0,selected:null,locked:false,answers:[]};renderReadingQuestion();}
/* ===== v48.38.0 · ขนาดตัวอักษรบทอ่าน (3 ระดับ · จำค่าไว้) =====
   ที่มา: หน้าบทอ่านใช้ 14px/22.4px เท่ากับ UI ปกติ ซึ่งอ่านยาว ๆ บนแท็บเล็ตแล้วล้า
   (เว็บอ่านดัง ๆ อย่าง Medium/NYT ให้ผู้ใช้ปรับขนาดได้และจำค่าไว้) — เราทำแบบเดียวกัน
   เก็บในคีย์เดียว 'tgat1_studio_reader_scale_v1' = 0|1|2 (เล็ก/ปกติ/ใหญ่) */
const READER_KEY='tgat1_studio_reader_scale_v1';
const READER_STEPS=[
  {n:'ก',fs:15,lh:1.85,label:'เล็ก'},
  {n:'ก',fs:17,lh:1.9,label:'ปกติ'},
  {n:'ก',fs:19.5,lh:1.95,label:'ใหญ่'}
];
function readerScaleGet(){try{const v=parseInt(localStorage.getItem(READER_KEY),10);return v>=0&&v<=2?v:1}catch(_){return 1}}
function readerScaleSet(v){try{localStorage.setItem(READER_KEY,String(v))}catch(_){}
  applyReaderScale();try{studioToast('ขนาดตัวอักษรบทอ่าน: '+READER_STEPS[v].label)}catch(_){}}
const READER_SEL=['.v382-passage-panel>p','.v382-passage-panel p','.reading-passage','.st-passage',
  '.st-reading-passage','.st-reading-context','.st-reader','.v382-feedback p','.st-reading-body'];
function applyReaderScale(){
  const st=READER_STEPS[readerScaleGet()];
  document.documentElement.style.setProperty('--reader-fs',st.fs+'px');
  document.documentElement.style.setProperty('--reader-lh',String(st.lh));
  document.documentElement.setAttribute('data-reader-scale',String(readerScaleGet()));
  /* ทำไมต้องเขียน inline ด้วย !important:
     app.css ล็อก .v382-passage-panel p ไว้ด้วย clamp(15px,1.5vw,17px)!important ซึ่งชนะ
     กฎสไตล์ชีตอื่นทุกใบ (วัดแล้ว 17px คงที่ไม่ว่าจะเพิ่มกฎที่ไหน) — inline+important คือทางเดียวที่ชนะจริง */
  let n=0;
  try{
    document.querySelectorAll(READER_SEL.join(',')).forEach(el=>{
      el.style.setProperty('font-size',st.fs+'px','important');
      el.style.setProperty('line-height',String(st.lh),'important');
      n++;
    });
  }catch(_){}
  return n;
}
/* หน้าอ่านถูกวาดใหม่ทุกครั้งที่เปลี่ยนข้อ -> เฝ้า DOM แล้วทาใหม่แบบเบา ๆ (rAF เดียว ไม่วนซ้ำ) */
(function(){
  let q=false;
  const run=()=>{q=false;try{applyReaderScale()}catch(_){}};
  const kick=()=>{if(q)return;q=true;requestAnimationFrame(run)};
  try{
    if(window.TGAT1RenderBus&&window.TGAT1RenderBus.on)window.TGAT1RenderBus.on(kick);
    window.addEventListener('tgat1:render',kick);
  }catch(_){}
})();
window.readerScaleSet=readerScaleSet;
function readerScaleBar(){
  const cur=readerScaleGet();
  return `<div class="reader-scale" role="group" aria-label="ขนาดตัวอักษรบทอ่าน">${
    READER_STEPS.map((s,i)=>`<button type="button" class="reader-scale-btn${i===cur?' is-on':''}" data-reader-step="${i}" ${__act('readerScaleSet',i)} aria-pressed="${i===cur}" title="${s.label} ตัวอักษร"><span style="font-size:${11+i*2}px">${s.n}</span></button>`).join('')
  }</div>`;
}
try{ if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',applyReaderScale); else applyReaderScale(); }catch(_){}

function renderReadingQuestion(){if(!readingRun)return;const {item,index,locked,selected}=readingRun;const q=item.questions[index],isTC=item.kind==='text-completion';setChrome('reading',item.title,'READING LAB');const app=document.getElementById('app');app.innerHTML=`<div class="v382-quiz-head"><div><div class="st-eyebrow">${isTC?'TEXT COMPLETION':'READING COMPREHENSION'} · ${esc(item.topic)}</div><h1 class="st-title">${esc(item.title)}</h1><p class="st-subtitle">ข้อ ${index+1}/${item.questions.length} · บทอ่าน ${item.wordCount} คำ</p></div><button class="st-btn ghost" data-act="call" data-fn="TGAT1ReadingPlus.open">ออกจากชุดฝึก</button></div><div class="v382-reading-layout"><article class="st-card v382-passage-panel"><div class="v382-passage-heading"><span>PASSAGE</span><span class="v382-passage-tools">${readerScaleBar()}<span>${item.wordCount} WORDS</span></span></div><p>${formatPassage(item.content)}</p></article><section class="st-card v382-question-panel"><div class="v382-quiz-progress"><span style="width:${(index+1)/item.questions.length*100}%"></span></div><div class="st-eyebrow">QUESTION ${index+1}</div><h2>${esc(q.prompt)}</h2><div class="v382-answer-list">${q.options.map((o,j)=>`<button class="v382-answer ${locked&&j===q.answer?'is-correct':''} ${locked&&j===selected&&j!==q.answer?'is-wrong':''}" ${locked?'disabled':''} ${__act('TGAT1ReadingPlus.answer',j)}><span>${String.fromCharCode(65+j)}</span><b>${esc(o)}</b>${locked&&j===q.answer?'<i>✓</i>':''}</button>`).join('')}</div>${locked?`<div class="v382-feedback ${selected===q.answer?'correct':'wrong'}"><b>${selected===q.answer?'คำตอบถูกต้อง':'คำตอบที่ถูก: '+String.fromCharCode(65+q.answer)}</b><p>${esc(q.explanation)}</p></div><button class="st-btn" data-act="call" data-fn="TGAT1ReadingPlus.next">${index===item.questions.length-1?'ดูผลการฝึก':'ข้อต่อไป →'}</button>`:''}</section></div>`;}
function answerReading(j){if(!readingRun||readingRun.locked)return;const q=readingRun.item.questions[readingRun.index];readingRun.selected=j;readingRun.locked=true;readingRun.answers.push(j);if(j===q.answer)readingRun.correct++;renderReadingQuestion();}
function nextReading(){if(!readingRun)return;const item=readingRun.item;if(readingRun.index<item.questions.length-1){readingRun.index++;readingRun.selected=null;readingRun.locked=false;renderReadingQuestion();return;}const score=readingRun.correct,total=item.questions.length,pct=Math.round(score/total*100),old=stateFor(item.id);readingState[item.id]={attempts:(old.attempts||0)+1,correct:score,total,lastAt:Date.now(),lastPercent:pct};saveReading();readingRun=null;document.getElementById('app').innerHTML=`<div class="st-card v382-quiz-result"><div class="st-eyebrow">READING SESSION COMPLETE</div><h1 class="st-title">${esc(item.title)}</h1><div class="st-kpi-value">${score}/${total}</div><p class="st-subtitle">${pct}% · อ่านคำอธิบายของแต่ละข้อแล้วกลับมาฝึกซ้ำเพื่อเพิ่มความแม่นยำ</p><div class="v382-result-actions"><button class="st-btn" ${__act('TGAT1ReadingPlus.start',item.id)}>ฝึกชุดนี้อีกครั้ง</button><button class="st-btn secondary" data-act="call" data-fn="TGAT1ReadingPlus.open">กลับ Reading Lab</button></div></div>`;}
function openLegacyReading(){legacyReading=true;readingRun=null;STUDIO_PAGE='reading';setChrome('reading','Reading · Original Question Bank','READING BANK');try{studioRender()}catch(e){legacyReading=false;renderReadingPlus();return;}decorateLegacy();}
function decorateLegacy(){if(!legacyReading)return;const head=document.querySelector('.st-section-head');if(head&&!head.querySelector('[data-v382-back]')){const holder=document.createElement('div');holder.className='v382-legacy-return';holder.innerHTML='<button class="st-btn secondary" data-v382-back data-act="call" data-fn="TGAT1ReadingPlus.open">← กลับ Reading Lab ใหม่</button>';head.appendChild(holder);} }
function open(){legacyReading=false;readingRun=null;STUDIO_PAGE='reading';renderReadingPlus();}
// Inject a focused tab into Vocabulary Center without modifying the original tab renderer.
window.TGAT1_addVocabularyPreHook(function(){if(STUDIO_VTAB==='everyday'){renderPhraseBank();return {handled:true,value:undefined};}});
window.TGAT1_addVocabularyHook(function(){const tabs=document.querySelector('.st-tabs');if(tabs&&!tabs.querySelector('[data-v382-everyday]'))tabs.insertAdjacentHTML('beforeend','<button class="st-tab" data-v382-everyday data-act="call" data-fn="studioVTab" data-args="[&quot;everyday&quot;]">Everyday English · '+curatedPhraseRows().length+'</button>');});
const originalVTab=studioVTab;
studioVTab=function(tab){if(tab==='everyday'){STUDIO_VTAB='everyday';STUDIO_VPAGE=0;STUDIO_VQUERY='';phraseCategory='All';renderPhraseBank();return;}originalVTab.apply(this,arguments);};
const previousChrome=studioUpdateChrome;
studioUpdateChrome=function(page){const out=previousChrome.apply(this,arguments);if(page==='reading'){const c=document.getElementById('studioCrumb'),t=document.getElementById('studioTitle');if(c)c.textContent=legacyReading?'READING BANK':'READING LAB';if(t)t.textContent=legacyReading?'Reading · Original Question Bank':'Reading Lab';}return out;};
const previousNav=studioNav;
studioNav=function(page){if(page!=='reading')legacyReading=false;return previousNav.apply(this,arguments);};
const previousRender=studioRender;
studioRender=function(){if(STUDIO_PAGE==='reading'){if(legacyReading){previousRender.apply(this,arguments);decorateLegacy();}else renderReadingPlus();return;}previousRender.apply(this,arguments);};
const originalReadingBack=window.renderReadingBack;
if(typeof originalReadingBack==='function')window.renderReadingBack=function(){const out=originalReadingBack.apply(this,arguments);if(legacyReading)decorateLegacy();return out;};
// Put the two new learning paths directly on the home dashboard for easy discovery.
window.TGAT1_addHomeHook(function(){const app=document.getElementById('app');if(!app||app.querySelector('[data-v382-home-shelf]'))return;const shelf=`<section class="v382-home-shelf" data-v382-home-shelf aria-label="New learning collections"><button type="button" class="v382-home-link v382-home-phrase" data-act="call" data-fn="TGAT1PhrasePlus.openBank"><span class="v382-home-link-icon">Aa</span><span><b>Everyday English</b><small>วลีใช้จริง ${STUDIO_DATA.phrases.length.toLocaleString()} รายการ · collocations และ phrasal verbs</small></span><i>↗</i></button><button type="button" class="v382-home-link v382-home-reading" data-act="call" data-fn="TGAT1ReadingPlus.open"><span class="v382-home-link-icon">¶</span><span><b>Reading Lab</b><small>7 ชุดฝึกใหม่ · 40 คำถามพร้อมเฉลยอธิบาย</small></span><i>↗</i></button></section>`;const quick=app.querySelector('.dash-quick-grid');if(quick)quick.insertAdjacentHTML('afterend',shelf);else app.insertAdjacentHTML('afterbegin',shelf);});
window.TGAT1PhrasePlus={
 openBank:()=>{phraseRun=null;STUDIO_VTAB='everyday';renderPhraseBank();},
 start:(cat)=>startPhrasePractice(cat||'All'),
 category:(cat)=>{phraseCategory=cat;renderPhraseBank();},
 filter:filterPhrase,detail:detailPhrase,answer:answerPhrase,next:nextPhrase
};
window.TGAT1ReadingPlus={open,openLegacy:openLegacyReading,start:startReading,answer:answerReading,next:nextReading};
window.TGAT1_V382_CONTENT_AUDIT=()=>({phrasesAdded:phraseAdded,phrasesImproved:phraseImproved,wordsAdded:wordAdded,wordExamplesImproved,phraseTotal:STUDIO_DATA.phrases.length,wordTotal:STUDIO_DATA.words.length,readingPassages:readingSets.length,readingQuestions:readingSets.reduce((n,x)=>n+x.questions.length,0),readingWordCounts:readingSets.map(x=>({id:x.id,words:x.wordCount,questions:x.questions.length,kind:x.kind})),categories});
// Expose counts in the app shell and update the document release label.
const audit=window.TGAT1_V382_CONTENT_AUDIT();document.documentElement.dataset.contentRelease='38.2.0';
window.dispatchEvent(new CustomEvent('tgat1-content-expanded',{detail:audit}));
})();


/* ===== 34 · 41-content-expansion-v39-5.js ===== */
/* TGAT1 English Studio v39.5.0 — practical content expansion. */
(function(){'use strict';const W=window,D=document;function audit(){const d=W.STUDIO_DATA||{};const words=Array.isArray(d.words)?d.words:[],phr=Array.isArray(d.phrases)?d.phrases:[];const ex=d.examples||{};const wordExamples=words.filter(x=>x&&x.w&&Array.isArray(ex[x.w])&&ex[x.w].some(Boolean)).length;const phraseExamples=phr.filter(x=>x&&x.w&&x.example).length;W.TGAT1_CONTENT_EXPANSION_AUDIT={version:'39.5.0',words:words.length,phrases:phr.length,wordExamples,phraseExamples,allNewExamplesCovered:wordExamples>=words.length&&phraseExamples>=phr.length};}if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',audit,{once:true});else audit();})();


/* ===== 35 · 42-tgat1-v40-content-integrity.js ===== */
/* TGAT1 English Studio v40.6.7 — inspectable content integrity audit. */
(function(){
'use strict';
function run(){
 const d=window.STUDIO_DATA||{};
 const words=Array.isArray(d.words)?d.words:[];
 const phrases=Array.isArray(d.phrases)?d.phrases:Object.entries(d.phrases||{}).map(([w,examples])=>({w,example:Array.isArray(examples)?examples[0]:examples}));
 const examples=d.examples||{};
 const ids=new Set(), duplicateWords=[], missing=[], bad=[], duplicateExamples=[];
 const seenExamples=new Map();
 const placeholderTranslations=[], genericExamples=[], missingThai=[], halfTranslated=[], mixedTranslations=[];
 const thaiRe=/[\u0E00-\u0E7F]/, mixRe=/[\u0E00-\u0E7F][A-Za-z]{2,}|[A-Za-z]{2,}[\u0E00-\u0E7F]/;
 const genericPrefixes=[
  'The article used ','The writer used ','The report mentioned ','Researchers examine how people ',
  'The travelers learned about ','The school provided information about ','The team used ',
  'The article discussed ','The report used ','The writer mentioned ','The lesson introduced '
 ];
 words.forEach(x=>{
   const w=String(x&&x.w||'').trim().toLowerCase();
   if(!w){bad.push('empty');return;}
   if(ids.has(w))duplicateWords.push(w); ids.add(w);
   const ev=examples[x.w]; const ex=Array.isArray(ev)?ev.filter(Boolean):[];
   // A boot-time integrity report must not dereference the lazy `senses` accessor:
   // doing so would download all 3,400 entries and defeat on-demand loading.
   const senseDescriptor=Object.getOwnPropertyDescriptor(x,'senses');
   const senses=senseDescriptor&&Object.prototype.hasOwnProperty.call(senseDescriptor,'value')&&Array.isArray(senseDescriptor.value)?senseDescriptor.value:null;
   const senseEx=!!(senses&&senses.some(s=>s&&s.example));
   if(!ex.length&&!senseEx)missing.push(x.w);
   if(!x.th||!x.pos||!x.cat)bad.push(x.w);
   if(x.th&&!thaiRe.test(x.th))missingThai.push(x.w);
   if(/^[A-Za-z]+ \+ /.test(String(x.th||'')))halfTranslated.push(x.w);
   if(senses)senses.forEach(s=>{
     const e=String(s&&s.example||'').trim(), t=String(s&&s.translation||'').trim();
     if(t.startsWith('ความหมายตามบริบท:'))placeholderTranslations.push(x.w);
     if(mixRe.test(t))mixedTranslations.push(x.w);
     if(genericPrefixes.some(p=>e.startsWith(p)))genericExamples.push(x.w);
     if(e){if(seenExamples.has(e))duplicateExamples.push([seenExamples.get(e),x.w]);else seenExamples.set(e,x.w);}
   });
 });
 const seenP=new Set(),dupP=[];
 phrases.forEach(x=>{const w=String(x&&x.w||'').trim().toLowerCase();if(!w)return;if(seenP.has(w))dupP.push(w);seenP.add(w);if(!x.example)bad.push('phrase:'+w)});
 const singleWordCount=words.filter(x=>/^[A-Za-z]+(?:'[A-Za-z]+)?$/.test(String(x&&x.w||'').trim())).length;
 const multiwordCount=words.length-singleWordCount;
 const report={version:window.TGAT1_VERSION.app,words:words.length,singleWordCount,multiwordCount,phrases:phrases.length,uniqueWords:ids.size,duplicateWords:duplicateWords.length,missingExamples:missing.length,duplicatePhrases:dupP.length,badEntries:bad.length,placeholderTranslationCount:placeholderTranslations.length,missingThaiCount:missingThai.length,halfTranslatedCount:halfTranslated.length,mixedTranslationCount:mixedTranslations.length,genericExampleCount:genericExamples.length,duplicateExampleCount:duplicateExamples.length,wordExampleCoverage:words.length-missing.length,senseAuditDeferred:words.filter(x=>{const d=Object.getOwnPropertyDescriptor(x,'senses');return !!(d&&d.get)}).length};
 window.TGAT1_V40_CONTENT_AUDIT=report;
 window.dispatchEvent(new CustomEvent('tgat1:content-audit',{detail:report}));
 return report;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();


/* ===== 36 · 37-mipad6-runtime-hardening.js ===== */
/* TGAT1 English Studio v39.2.0 — Mi Pad 6 runtime hardening.
   Small, isolated runtime helpers for Android Chrome/PWA viewport and touch behavior.
   Does not replace app state or scoring logic. */
(function(){
  'use strict';
  var root=document.documentElement;
  function updateViewport(){
    var vv=window.visualViewport;
    var h=vv&&vv.height ? vv.height : window.innerHeight;
    if(h>0) root.style.setProperty('--tg-visual-vh', h+'px');
    var keyboardOpen=vv ? (window.innerHeight - vv.height > 140) : false;
    root.classList.toggle('tg-keyboard-open', keyboardOpen);
  }
  updateViewport();
  window.addEventListener('resize', updateViewport, {passive:true});
  window.addEventListener('orientationchange', function(){ setTimeout(updateViewport,180); }, {passive:true});
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', updateViewport, {passive:true});
    window.visualViewport.addEventListener('scroll', updateViewport, {passive:true});
  }
  // Mark the runtime so diagnostics can distinguish the tablet hardening layer.
  window.TGAT1_MIPAD6_RUNTIME={version:'39.2.0', viewport:'visualViewport-aware', touch:'manipulation'};
})();


/* ===== 37 · 41-unified-audio-v40.js ===== */
/* TGAT1 English Studio v40.0.0 — single audio layer.
   One delegated click handler + one debounced DOM sweep. It never inserts audio controls inside buttons. */
(function(){
  'use strict';
  const W=window,D=document;
  if(W.__TGAT_AUDIO_V40_INSTALLED)return;
  W.__TGAT_AUDIO_V40_INSTALLED=true;
  const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
  const hasEnglish=s=>/[A-Za-z]{2,}/.test(String(s||''));
  const splitSentences=s=>(clean(s).match(/[^.!?]+(?:[.!?]+|$)/g)||[]).map(clean).filter(hasEnglish);
  function speak(text){
    const v=clean(text); if(!v)return;
    try{
      return tgat1SpeechSpeak(v,{rate:.9});
    }catch(_){(window.TGAT1_ERR||Object)(_,'app')}
    if(typeof W.studioToast==='function')W.studioToast('เล่นเสียงไม่สำเร็จ');
    return false;
  }
  function button(text){
    const b=D.createElement('button');
    b.type='button'; b.className='st-audio-play st-audio-v40'; b.textContent='🔊';
    b.dataset.tgatAudioText=clean(text); b.title='ฟังภาษาอังกฤษ';
    b.setAttribute('aria-label','ฟังเสียง: '+clean(text).slice(0,120));
    return b;
  }
  const THAI=/[\u0E00-\u0E7F]/g;
  const wordsOf=s=>(s.match(/[A-Za-z][A-Za-z'\u2019-]*/g)||[]);
  const HARD=/\b(although|though|whereas|unless|despite|however|therefore|nevertheless|moreover|furthermore|whom|whose|which|while|whether|so that|provided|unlike|regarding|due to|owing to|in spite of|rather than)\b/i;
  /* Only sentences that are long or structurally hard get a speaker button. */
  function worthy(s){
    const t=clean(s); if(!hasEnglish(t))return false;
    const th=(t.match(THAI)||[]).length, en=(t.match(/[A-Za-z]/g)||[]).length;
    if(th>en*0.3)return false;
    const w=wordsOf(t), n=w.length;
    return n>=6;
  }
  const PASSAGE_SEL='.vault-context,.vault-passage,.v382-passage-panel,.st-passage,.st-reading-passage,.st-reading-context';
  function attach(el){
    if(!el||el.nodeType!==1||el.dataset.tgatAudioV40==='1')return;
    /* v48.38.6 — บทอ่าน: ห้ามมีปุ่มรายประโยคซ้อนกับปุ่มฟังระดับบทความ */
    if(el.matches(PASSAGE_SEL)||el.closest('.vault-context,.v382-passage-panel')){
      if(el.querySelector('.st-audio-play'))return;
    }
    if(el.matches('button,input,textarea,select,.st-audio-play,[data-tgat-audio-text]'))return;
    if(el.closest('button,.st-audio-sentence-list'))return;
    if(el.parentElement&&el.parentElement.closest('[data-tgat-audio-v40="1"]'))return;
    el.dataset.tgatAudioV40='1';
    if(el.querySelector('.st-audio-v40,.st-audio-play'))return;
    const walker=D.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>(n.parentElement&&n.parentElement.closest('button,script,style,.st-audio-play'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    const nodes=[],starts=[];let full='';
    while(walker.nextNode()){const n=walker.currentNode;nodes.push(n);starts.push(full.length);full+=n.nodeValue;}
    if(!hasEnglish(full))return;
    const re=/[^.!?]*[.!?]+["')\]\u201D\u2019]*(?=\s|$)|[^.!?]+$/g;
    const ends=[];let m;
    while((m=re.exec(full))){
      if(!m[0])break;
      const body=m[0].replace(/\s+$/,'');
      if(worthy(body))ends.push({end:m.index+body.length,text:clean(body)});
    }
    for(let k=ends.length-1;k>=0;k--){
      const {end,text}=ends[k];
      let i=nodes.length-1;
      while(i>0&&starts[i]>=end)i--;
      const node=nodes[i],off=end-starts[i];
      if(off<=0||off>node.nodeValue.length||!node.parentNode)continue;
      if(off<node.nodeValue.length)node.splitText(off);
      const b=button(text);b.classList.add('st-audio-s');
      node.parentNode.insertBefore(b,node.nextSibling);
    }
  }
  const selectors=[
    '.st-language-example-en','.st-poly-example','.st-lesson-example','.st-example-en',
    '.v382-passage-panel>p','.v382-question-panel h2','.v382-feedback p','.st-question-text','.st-conversation','.st-dialogue','.st-passage','.st-reading-passage','.st-reading-context',
    '.vault-question',
    /* v48.38.6 — ไม่แทรกปุ่ม 🔊 รายประโยคใน "บทอ่าน" อีก: บทอ่านมีปุ่มฟังระดับบทความอยู่แล้ว
       เดิมบทอ่านเดียวได้ 9 ปุ่ม ซ้อนกันเป็นคู่ ("🔊 🔊") เพราะสองตัวสแกนข้อความทับกัน
       (attach() ของ v40 + addSiblingAudio() ของ v23) — ตอนนี้เหลือปุ่มเดียวต่อบทอ่าน */
    '.vault-passage',
    '.st-card h2','.st-card h3','.st-modal-box h2','.st-modal-box h3',
    '[data-english]','[lang="en"]','.english-text','.sentence','.phrase','.example-sentence'
  ];
  let queued=false;
  function sweep(){
    if(queued)return;queued=true;
    const run=()=>{queued=false;const app=D.getElementById('app');const modal=D.getElementById('studioModal');if(app)app.querySelectorAll(selectors.join(',')).forEach(attach);if(modal)modal.querySelectorAll(selectors.join(',')).forEach(attach)};
    if(W.requestAnimationFrame)W.requestAnimationFrame(run);else setTimeout(run,0);
  }
  D.addEventListener('click',e=>{
    const b=e.target&&e.target.closest&&e.target.closest('[data-tgat-audio-text]');
    if(!b)return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    speak(b.dataset.tgatAudioText||'');
  },true);
  if(W.TGAT1RenderBus&&W.TGAT1RenderBus.onBody)W.TGAT1RenderBus.onBody(sweep);
  if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',sweep,{once:true});else sweep();
  setTimeout(sweep,300);setTimeout(sweep,1000);
  W.TGAT1_AUDIO={version:window.TGAT1_VERSION.app,sentenceLevel:true,speech:'centralized-speech-service/en-US',singleLayer:true,speak:tgat1SpeechSpeak,cancel:tgat1SpeechCancel,available:snd};
  W.TGAT1_FEATURE_AUDIT={version:'40.0.0',requiredHandlers:['VLT_startMock','VLT_startQuick','VLT_startSprint','VLT_startReview','VLT_startDaily','VLT_startCategory','studioRunVocabGame','STG_start','STR_start'],check(){return this.requiredHandlers.reduce((o,k)=>(o[k]=typeof W[k]==='function',o),{})}};
})();


/* ===== 38 · 43-semantic-content-quality-v40-2.js ===== */
/* TGAT1 English Studio v40.6.7 — semantic content quality audit. */
(function(){
  'use strict';
  const badExamplePatterns=[/The example uses/i,/The lesson compared/i,/The writer explained how .*changes the meaning/i,/The teacher introduced/i,/The speaker selected/i,/The editor replaced/i,/In the lesson, the term/i,/The writer chose .*to express the idea/i,/\{clean\}/i,/The report discussed .* in relation to the issue/i,/The report described the situation as/i,/The report discussed several .* during the meeting/i,/The article described the change as .* rather than gradual/i,/The speaker gave an example involving .*\./i,/The report discussed .* and its effects on the community/i,/The article explained why .* matters in this situation/i,/The writer explained the point .* in the report/i];
  const q=(x)=>String(x==null?'':x).trim();
  function audit(){
    const words=Array.isArray(window.STUDIO_DATA&&STUDIO_DATA.words)?STUDIO_DATA.words:[];
    const examples=[];const bad=[];const seen=new Map();
    words.forEach((w,wi)=>(Array.isArray(w.senses)?w.senses:[]).forEach((s,si)=>{
      const en=q(s.example),th=q(s.translation);examples.push(en);
      if(!en||!th)bad.push({wi,si,type:'missing',word:w.w});
      if(badExamplePatterns.some(r=>r.test(en+' '+th)))bad.push({wi,si,type:'generic-or-placeholder',word:w.w});
      const k=en.toLowerCase();if(k){if(seen.has(k))bad.push({wi,si,type:'duplicate-example',word:w.w,with:seen.get(k)});else seen.set(k,w.w);}
      if(/\b(algorithms|assessments|candidates|careers|experiments|medications|treatments|applications|organizations|researchers|students|companies|communities|policies|studies) matters\b/i.test(en))bad.push({wi,si,type:'agreement',word:w.w});
    }));
    const phrases=Array.isArray(STUDIO_DATA&&STUDIO_DATA.phrases)?STUDIO_DATA.phrases:[];
    const pseen=new Set(),pdup=[];phrases.forEach((p,i)=>{const k=q(p.example).toLowerCase();if(k&&pseen.has(k))pdup.push(i);else if(k)pseen.add(k)});
    return {version:window.TGAT1_VERSION.app,words:words.length,senses:examples.length,badExamples:bad.length,duplicatePhraseExamples:pdup.length,uniqueSenseExamples:seen.size,checkedAt:new Date().toISOString()};
  }
  window.TGAT1_SEMANTIC_CONTENT_AUDIT={run:audit};
})();


/* ===== 39 · 45-offline-picture-bank-v40-4.js ===== */
/* TGAT1 English Studio v40.6.7 — offline-first picture clues.
 * Original, locally-rendered SVG illustrations; no third-party fetch and no answer text.
 */
(function(){
  'use strict';
  const MAP={
    hurricane:'storm',typhoon:'storm',earthquake:'quake',tsunami:'wave',flooding:'wave',wildfire:'fire',lightning:'lightning',heatwave:'sun',landslide:'mountain',
    passport:'passport',suitcase:'suitcase',luggage:'suitcase',flight:'plane',departure:'plane',arrival:'plane',platform:'train',transit:'bus',
    clinic:'hospital',pharmacy:'pill',medication:'pill',vaccine:'syringe',vaccination:'syringe',physician:'stethoscope',surgeon:'stethoscope',microscope:'microscope',laboratory:'flask',experiment:'flask',sample:'flask',virus:'virus',bacteria:'virus',pandemic:'mask',epidemic:'mask',insomnia:'sleep',
    recipe:'book',ingredient:'carrot',vegetarian:'salad',vegan:'leaf',harvest:'wheat',crop:'wheat',agriculture:'tractor',livestock:'cow',cuisine:'plate',packaging:'box',
    password:'key',server:'server',database:'database',hardware:'laptop',software:'software',broadband:'wifi',network:'network',device:'phone',media:'television',
    journalist:'newspaper',headline:'newspaper',reporter:'microphone',copyright:'copyright',lawyer:'scales',judge:'gavel',jury:'people',crime:'siren',traffic:'traffic',pedestrian:'person',sidewalk:'person',vehicle:'car',commute:'train',shelter:'house',residence:'house',
    scholarship:'graduation',diploma:'graduation',graduation:'graduation',degree:'graduation',lecture:'teacher',instructor:'teacher',lecturer:'teacher',essay:'document',deadline:'clock',examination:'document',curriculum:'books',tuition:'money',salary:'money',wage:'money',income:'money',budget:'piggy',loan:'bank',savings:'piggy',debt:'card',credit:'card',inflation:'chart-up',recession:'chart-down',deflation:'chart-down',profit:'chart-up',revenue:'chart-up',market:'store',retail:'store',consumer:'cart',customer:'cart',receipt:'receipt',reservation:'calendar',appointment:'calendar',schedule:'calendar',invitation:'envelope',message:'envelope',reminder:'clock',
    climate:'thermometer',atmosphere:'globe',ecosystem:'tree',habitat:'tree',wildlife:'deer',species:'butterfly',mammal:'elephant',reptile:'lizard',amphibian:'frog',predator:'lion',prey:'rabbit',carnivore:'meat',herbivore:'leaf',fossil:'fossil',gene:'dna',evolution:'dna',drought:'cactus',emission:'factory',pollution:'factory',landfill:'trash',recycling:'recycle',compost:'recycle',hydropower:'water',
    symptom:'thermometer',illness:'thermometer',patient:'bed',therapy:'sofa',stress:'brain',anxiety:'brain',loneliness:'person',grief:'heart',aggression:'angry',frustration:'angry',curiosity:'brain',creativity:'palette',motivation:'target',optimism:'sun',pessimism:'cloud',relief:'heart',empathy:'handshake',sympathy:'handshake',cooperation:'handshake',compromise:'handshake',loyalty:'handshake',trust:'handshake',respect:'handshake',forgiveness:'dove',gossip:'speech',argument:'speech',conflict:'speech',compliment:'speech',confidence:'person',ambition:'target',purpose:'target',objective:'target',strategy:'chess',solution:'bulb',innovation:'bulb',algorithm:'calculator',data:'chart',statistic:'chart',survey:'clipboard',trend:'chart-up',risk:'warning',hazard:'warning',threat:'warning',precaution:'warning',evacuation:'running',casualty:'ambulance',accident:'car-crash',emergency:'siren',journey:'map',route:'map',itinerary:'map',destination:'pin',tourism:'beach',sightseeing:'camera',guest:'hotel',fare:'ticket',
    /* Beginner image deck appended by BW in the legacy core. */
    cat:'cat',dog:'dog',bird:'bird',fish:'fish',pig:'piggy',horse:'horse',duck:'duck',monkey:'monkey',rice:'plate',egg:'egg',milk:'milk',water:'water',bread:'bread',apple:'apple',banana:'banana',orange:'orange',chicken:'chicken',coffee:'coffee',cake:'cake',pizza:'pizza',mother:'family',father:'family',baby:'baby',friend:'family',school:'teacher',doctor:'stethoscope',computer:'laptop',bag:'bag',table:'table',chair:'chair',door:'door',flower:'flower',moon:'moon',star:'star',rain:'rain',red:'color-red',blue:'color-blue',green:'color-green',yellow:'color-yellow',black:'color-black',white:'color-white',one:'number-1',two:'number-2',three:'number-3',four:'number-4',five:'number-5',eat:'plate',drink:'milk',run:'running',walk:'person',read:'book',write:'pen',listen:'ear',speak:'speech',love:'heart',go:'arrow-right',come:'arrow-left',buy:'cart',play:'ball',sing:'microphone',swim:'swim',work:'briefcase',hot:'fire',cold:'snow',happy:'happy',sad:'sad',angry:'angry',tired:'sleep',hungry:'plate',beautiful:'flower',fast:'lightning',slow:'turtle',new:'star',hello:'hello','thank you':'thanks',sorry:'apology',goodbye:'goodbye',
    /* Advanced level C: abstract vocabulary represented by consistent visual metaphors. */
    'obstacle course':'maze','outcome-based':'chart-up',subordinate:'people',subordination:'people',aggregate:'chart','capital-intensive':'factory',diversification:'chart',fiscal:'bank','fiscal policy':'bank','growth-oriented':'chart-up','incentive-based':'target','inclusive growth':'people','labor-intensive':'people','opportunity cost':'scales',policyholder:'document','workplace equity':'scales',advocacy:'microphone',autonomy:'person',backlash:'angry',benefactor:'heart',bipartisan:'handshake',bureaucracy:'books',civility:'handshake',cohesion:'network',concession:'handshake',conformity:'people','consensus-building':'handshake',dissent:'speech',equity:'scales',ideology:'brain',inclusiveness:'people',legitimacy:'gavel',marginalization:'person',moderator:'microphone',multilateral:'network',noncompliance:'warning',observance:'clipboard','participatory approach':'people',reconciliation:'handshake','self-regulation':'brain',underrepresentation:'chart',exploitation:'factory',interdependence:'network','resilience-building':'tree','resource-intensive':'factory','sustainability-oriented':'globe',calibrate:'calculator',deprivation:'warning',efficacy:'target',incidence:'chart',relativity:'globe',stabilization:'chart','threshold effect':'chart',trajectory:'chart-up',authenticity:'clipboard',confidentiality:'key',granularity:'microscope','innovation-driven':'bulb',intermediary:'network',proprietary:'key',semantic:'book',semantics:'books',traceable:'network',acknowledge:'clipboard',allocate:'chart',allocation:'chart',analogy:'network',anomaly:'warning',anticipation:'clock',attain:'target',attainment:'graduation',attribute:'tag',bolster:'shield',causality:'domino',cease:'traffic',circumvent:'maze',coherence:'network',coincide:'clock',coincidence:'star',compile:'books',complement:'puzzle',complementary:'puzzle',comprise:'box',concede:'handshake',conceive:'bulb',conception:'brain',conclusive:'stamp',confine:'box',constitute:'people',constrain:'chain',constraint:'warning',consult:'speech',consultation:'speech',contend:'speech',contradict:'speech',contradiction:'speech',contradictory:'speech',converge:'network',conversion:'arrows',convert:'arrows',convey:'envelope',correlate:'network',correlation:'network',correspond:'envelope',curtail:'scissors',denounce:'angry',derivation:'tree',derivative:'chart',derive:'microscope',detect:'microscope',detection:'microscope',determination:'target',diminish:'chart-down',disclose:'envelope',disclosure:'document',distort:'wave',distortion:'wave',eliminate:'trash',elimination:'trash',emerge:'sunrise',emergence:'sunrise',emphasis:'warning',enable:'key',endorse:'clipboard',endorsement:'clipboard',ensure:'shield',entail:'chain',establishment:'bank',estimate:'chart',evaluation:'scales',exaggeration:'microphone',exemplify:'book',facilitate:'gear',facilitation:'gear',fluctuation:'chart',formulate:'clipboard',formulation:'clipboard',foster:'tree',illustration:'picture',implement:'tools',implementation:'tools',implication:'chain',incentivize:'target',interpretation:'book',justification:'scales',justify:'scales',maintenance:'tools',modification:'pen',modify:'pen',monitor:'television',outweigh:'scales',perceive:'eye',perception:'eye',perpetuate:'arrows',prediction:'chart-up',pursue:'target',pursuit:'target',rationalize:'brain',rebuttal:'speech',reinstate:'arrows',retain:'key',retention:'key',revelation:'bulb',specification:'document',synthesize:'flask',transcend:'mountain',underlying:'layers',uphold:'scales',validate:'clipboard',validation:'clipboard',validity:'shield',warrant:'gavel',
    acumen:'brain',allure:'star',ambivalence:'scales',ameliorate:'chart-up',anecdotal:'speech',antagonistic:'angry',antithetical:'arrows',apprehension:'brain',articulate:'microphone',assiduous:'clock',astute:'brain',asymmetrical:'layers',auspicious:'sun',authoritarian:'gavel',autonomous:'person',belligerent:'angry',benevolent:'heart',brevity:'clock',candid:'eye',cathartic:'heart',censure:'gavel',concur:'handshake',conducive:'leaf',conjecture:'brain',conspicuous:'eye',conundrum:'puzzle',corroborate:'clipboard',cursory:'eye',debilitate:'heart',decisive:'target',delineate:'pen',demise:'traffic',deprive:'warning',deter:'warning',detrimental:'warning',diligent:'clipboard',discrepancy:'scales',disdain:'angry',dispel:'sunrise',disseminate:'network',diverge:'arrows',divest:'money',eclectic:'palette',eloquent:'microphone',elusive:'eye',enigma:'puzzle',ephemeral:'flower',equitable:'scales',eradicate:'trash',erratic:'chart',exonerate:'scales',expedite:'lightning',extol:'star',facetious:'happy',fallacy:'warning',feasible:'clipboard',fervent:'fire',fluctuate:'chart-up',futile:'trash',gregarious:'people',hypothetical:'brain',idiosyncratic:'person',impartial:'scales',implicit:'document',incisive:'scissors',incessant:'clock',indifferent:'person',indignant:'angry',inhibit:'warning',innate:'brain',insidious:'warning',intuitive:'bulb',irrefutable:'clipboard',laconic:'speech',laudable:'target',lucid:'bulb',meticulous:'microscope',mitigate:'shield',morose:'sad',mundane:'clock',nuance:'palette',obsolete:'trash',paradox:'brain',pragmatic:'calculator',precipitate:'storm',profound:'layers',prolific:'books',resilient:'tree',scrutinize:'microscope',sporadic:'chart',substantiate:'clipboard',superfluous:'trash',tenacious:'chain',ubiquitous:'network',unprecedented:'warning',vicarious:'book',vindicate:'scales',volatile:'fire',
    /* Additional common concrete vocabulary used by beginner word decks. */
    beef:'meat',vegetable:'salad',fruit:'apple',tea:'coffee',breakfast:'plate',lunch:'plate',dinner:'plate',soup:'plate',noodles:'plate',cheese:'plate',butter:'plate',sugar:'box',salt:'box',juice:'orange',sandwich:'plate','ice cream':'cake',meal:'plate',snack:'carrot',bottle:'box',cup:'coffee',spoon:'plate',fork:'plate',knife:'scissors',honey:'plate',sheep:'cow',goat:'cow',bear:'elephant',tiger:'lion',mouse:'rabbit',snake:'lizard',bicycle:'car',motorcycle:'car',boat:'wave',ship:'wave',taxi:'car',van:'bus',truck:'bus',helicopter:'plane',airplane:'plane',airport:'plane',road:'map',pencil:'pen',notebook:'document',wallet:'card',umbrella:'rain',watch:'clock',glasses:'eye',shoes:'person',shirt:'person',jacket:'suitcase',hat:'person',socks:'person',clothes:'suitcase',dress:'person',head:'person',nose:'person',mouth:'speech',hand:'handshake',leg:'person',foot:'person',arm:'person',hair:'person',tooth:'person',teeth:'person',finger:'person',shoulder:'person',back:'person',stomach:'person',face:'happy',home:'house',park:'tree',library:'books',shop:'store',restaurant:'plate',station:'train',office:'briefcase',classroom:'teacher',garden:'flower',zoo:'deer',supermarket:'store',playground:'person',cook:'plate',study:'books',learn:'graduation',teach:'teacher',open:'arrow-right',close:'chain',see:'eye',hear:'ear',look:'eye',talk:'speech',say:'speech',ask:'speech',answer:'clipboard',give:'handshake',take:'handshake',sit:'chair',stand:'person',smile:'happy',draw:'picture',wash:'water',clean:'water',drive:'car',tall:'person',big:'box',old:'clock',dirty:'trash',good:'happy',bad:'angry',full:'plate',empty:'box',loud:'microphone',quiet:'sleep',early:'sunrise',late:'moon',high:'chart-up',low:'chart-down',long:'clock',strong:'shield',weak:'heart',thirsty:'water',same:'puzzle',different:'arrows',morning:'sunrise',afternoon:'sun',evening:'sun',night:'moon',day:'sun',week:'calendar',month:'calendar',year:'calendar',today:'calendar',tomorrow:'calendar',yesterday:'calendar',
    family:'family',food:'plate',music:'microphone',weather:'storm',city:'map',country:'globe',language:'speech',english:'book',thai:'book',world:'globe',worldwide:'globe',student:'graduation',teacher:'teacher',doctor:'stethoscope',house:'house',home:'house',sun:'sun',book:'book',phone:'phone',computer:'laptop',car:'car',plane:'plane',bus:'bus',train:'train',sport:'ball',football:'ball',basketball:'ball',schoolbag:'bag',internet:'wifi',cloudy:'storm',windy:'storm',sunny:'sun',rainy:'rain',snowy:'snow',goodmorning:'sunrise','good morning':'sunrise','good night':'moon','see you':'goodbye',police:'siren',nurse:'stethoscope',engineer:'tools',chef:'plate',driver:'car',farmer:'tractor',artist:'palette',singer:'microphone',dancer:'person',worker:'briefcase',mathematics:'calculator',science:'microscope',history:'books',art:'palette',expensive:'money',cheap:'money',monday:'calendar',tuesday:'calendar',wednesday:'calendar',thursday:'calendar',friday:'calendar',saturday:'calendar',sunday:'calendar',january:'calendar',february:'calendar',march:'calendar',april:'calendar',may:'calendar',june:'calendar',july:'calendar',august:'calendar',september:'calendar',october:'calendar',november:'calendar',december:'calendar',volleyball:'ball',tennis:'ball',badminton:'ball',swimming:'swim',policeman:'siren','police officer':'siren',nurse:'stethoscope',engineer:'tools',chef:'plate',driver:'car',farmer:'tractor',artist:'palette',singer:'microphone',dancer:'person',music:'microphone'
  };
  const COLORS={blue:'#3B82F6',teal:'#14B8A6',green:'#22C55E',orange:'#F59E0B',red:'#EF4444',purple:'#8B5CF6',navy:'#334155',pink:'#EC4899'};
  const A={
    storm:`<path d="M85 125c-18-28 2-59 31-59 8-29 55-35 73-8 29-7 55 17 48 43 27 8 28 45-2 52H110c-15 0-25-12-25-28Z" fill="#DCEBFF" stroke="#4679C8" stroke-width="7"/><path d="M119 100c-16 23-5 42 16 45m14-52c-16 22-5 40 16 43m15-46c-15 20-7 36 12 40" fill="none" stroke="#4679C8" stroke-width="7" stroke-linecap="round"/>`,
    quake:`<circle cx="160" cy="106" r="67" fill="#BDE6F3" stroke="#3285A5" stroke-width="7"/><path d="M160 41 145 89l22 10-28 38 18 7-8 35" fill="none" stroke="#E65C4B" stroke-width="10" stroke-linejoin="round"/><path d="M70 184h180" stroke="#64748B" stroke-width="8" stroke-linecap="round"/>`,
    wave:`<path d="M54 153c34-48 56-47 84-7 31-62 58-63 91-13 15 23 28 25 41 16v46H54Z" fill="#39A7E8" stroke="#17699B" stroke-width="7"/><path d="M70 165c24-26 41-26 62 0m31-14c22-26 42-24 62 2" fill="none" stroke="#E7F7FF" stroke-width="9" stroke-linecap="round"/><path d="M85 75c28-22 61-22 85 1" fill="none" stroke="#7CC9EF" stroke-width="9" stroke-linecap="round"/>`,
    fire:`<path d="M161 38c7 33-17 39-8 66 7 18 22 18 23-2 24 23 38 48 29 73-8 28-31 42-56 42-35 0-60-24-59-58 1-31 26-52 37-77 6 23 17 31 21 39 15-22 19-49 13-83Z" fill="#F97316" stroke="#C2410C" stroke-width="7"/><path d="M155 125c-17 23-25 39-14 57 8 13 26 14 36 2 12-16 2-39-22-59Z" fill="#FDE68A"/>`,
    lightning:`<path d="M174 35 86 132h56l-12 61 94-111h-58Z" fill="#FACC15" stroke="#B7791F" stroke-width="8" stroke-linejoin="round"/>`,
    sun:`<circle cx="160" cy="110" r="47" fill="#FBBF24" stroke="#D97706" stroke-width="7"/><g stroke="#D97706" stroke-width="9" stroke-linecap="round"><path d="M160 31v23m0 112v23M80 110H56m208 0h-24M103 53 87 37m146 146-16-16m0-114 16-16M87 183l16-16"/></g>`,
    mountain:`<path d="m45 183 75-111 39 54 29-40 87 97Z" fill="#8BB6A2" stroke="#476F66" stroke-width="7" stroke-linejoin="round"/><path d="m120 72 22 33-21-6-19 26 37-7 18 18 23-36 29 38 18-4-57-61-29 40Z" fill="#F8FAFC"/><path d="M45 183h230" stroke="#476F66" stroke-width="8" stroke-linecap="round"/>`,
    passport:`<rect x="91" y="40" width="138" height="166" rx="15" fill="#1E4E8C" stroke="#16345F" stroke-width="8"/><rect x="107" y="56" width="106" height="134" rx="8" fill="#2C68A8"/><circle cx="160" cy="116" r="34" fill="none" stroke="#F6D68A" stroke-width="5"/><path d="M127 116h66m-33-34c-18 18-18 50 0 68m0-68c18 18 18 50 0 68m-29-34c13-11 45-11 58 0" fill="none" stroke="#F6D68A" stroke-width="4"/><path d="M132 169h56" stroke="#F6D68A" stroke-width="4"/>`,
    suitcase:`<rect x="70" y="78" width="180" height="120" rx="18" fill="#F59E0B" stroke="#A65A15" stroke-width="8"/><path d="M125 78V56c0-12 8-19 18-19h34c10 0 18 7 18 19v22" fill="none" stroke="#A65A15" stroke-width="8"/><path d="M160 80v115" stroke="#FFE4A1" stroke-width="8"/><circle cx="107" cy="203" r="8" fill="#475569"/><circle cx="213" cy="203" r="8" fill="#475569"/>`,
    plane:`<path d="M46 120 121 99l29-59c5-10 20-10 24 0l-11 54 59-16 28 14-86 37-15 53-17-4 2-44-60 26Z" fill="#E7F3FF" stroke="#316DA8" stroke-width="8" stroke-linejoin="round"/><circle cx="226" cy="71" r="11" fill="#60A5FA"/>`,
    train:`<rect x="75" y="39" width="170" height="151" rx="24" fill="#60A5FA" stroke="#245A94" stroke-width="8"/><rect x="96" y="61" width="128" height="54" rx="10" fill="#EAF7FF"/><path d="M160 62v52" stroke="#245A94" stroke-width="6"/><rect x="102" y="132" width="116" height="24" rx="8" fill="#1D4E89"/><circle cx="115" cy="190" r="13" fill="#334155"/><circle cx="207" cy="190" r="13" fill="#334155"/><path d="m115 215-14 10m104-10 14 10" stroke="#64748B" stroke-width="7" stroke-linecap="round"/>`,
    bus:`<rect x="55" y="54" width="210" height="130" rx="22" fill="#FBBF24" stroke="#A16207" stroke-width="8"/><rect x="76" y="75" width="168" height="51" rx="9" fill="#DFF4FF"/><path d="M118 76v49m56-49v49m56-49v49" stroke="#A16207" stroke-width="6"/><circle cx="102" cy="188" r="17" fill="#334155"/><circle cx="217" cy="188" r="17" fill="#334155"/><path d="M69 151h178" stroke="#FFF1B8" stroke-width="8"/>`,
    hospital:`<rect x="77" y="66" width="166" height="134" rx="9" fill="#E5F5FF" stroke="#3B82A6" stroke-width="8"/><path d="M125 66V39h70v27" fill="#D7F1FF" stroke="#3B82A6" stroke-width="8"/><path d="M160 81v73m-36-36h72" stroke="#E34C4C" stroke-width="17" stroke-linecap="round"/><rect x="133" y="162" width="54" height="38" fill="#77B6D8"/>`,
    pill:`<g transform="rotate(-34 160 115)"><rect x="88" y="79" width="144" height="72" rx="36" fill="#F8FAFC" stroke="#64748B" stroke-width="7"/><path d="M160 80v70" stroke="#64748B" stroke-width="7"/><path d="M124 80h36v70h-36a35 35 0 0 1 0-70Z" fill="#F59EAB"/></g>`,
    syringe:`<g transform="rotate(-40 160 110)"><rect x="130" y="61" width="62" height="119" rx="7" fill="#D7F0FF" stroke="#3777A8" stroke-width="7"/><path d="M130 112h62m-31-50v50" stroke="#3777A8" stroke-width="6"/><path d="M160 180v35m-30-119h-20m82 0h20" stroke="#64748B" stroke-width="8" stroke-linecap="round"/><path d="M146 80h31m-31 17h31" stroke="#3777A8" stroke-width="4"/></g>`,
    stethoscope:`<path d="M93 56v52c0 43 29 64 67 64s67-21 67-64V56" fill="none" stroke="#256A9B" stroke-width="13" stroke-linecap="round"/><circle cx="93" cy="55" r="14" fill="#60A5FA" stroke="#1E4E7A" stroke-width="6"/><circle cx="227" cy="55" r="14" fill="#60A5FA" stroke="#1E4E7A" stroke-width="6"/><path d="M160 172v17c0 20 38 21 38 0v-11" fill="none" stroke="#256A9B" stroke-width="12" stroke-linecap="round"/><circle cx="198" cy="174" r="16" fill="#BFDBFE" stroke="#256A9B" stroke-width="7"/>`,
    microscope:`<path d="m119 47 40-20 44 75-38 23Z" fill="#8CBAD6" stroke="#385C78" stroke-width="8"/><path d="m183 125 23 30c12 17-1 38-20 38H91" fill="none" stroke="#385C78" stroke-width="13" stroke-linecap="round"/><path d="M112 192h133" stroke="#385C78" stroke-width="12" stroke-linecap="round"/><circle cx="205" cy="101" r="12" fill="#60A5FA" stroke="#385C78" stroke-width="6"/>`,
    flask:`<path d="M128 35h64m-15 0v59l59 95c7 12 0 25-16 25H100c-16 0-23-13-16-25l59-95V35" fill="#E1F6FF" stroke="#3D789B" stroke-width="8" stroke-linejoin="round"/><path d="M111 161h98l27 43H84Z" fill="#38BDF8" opacity=".8"/><circle cx="142" cy="176" r="7" fill="#E0F2FE"/><circle cx="184" cy="190" r="6" fill="#E0F2FE"/>`,
    virus:`<circle cx="160" cy="113" r="50" fill="#A7E3BC" stroke="#347C56" stroke-width="8"/><g stroke="#347C56" stroke-width="8" stroke-linecap="round"><path d="M160 42v20m0 102v20M89 113h20m102 0h20M110 63l15 15m70 70 15 15m0-100-15 15m-70 70-15 15"/></g><g fill="#347C56"><circle cx="143" cy="99" r="7"/><circle cx="178" cy="127" r="7"/><circle cx="157" cy="144" r="6"/></g>`,
    mask:`<path d="M75 82q85-56 170 0v65q-85 57-170 0Z" fill="#BDEBFF" stroke="#377EA8" stroke-width="8"/><path d="M75 96 48 80m197 16 27-16M100 106h120m-120 25h120" stroke="#377EA8" stroke-width="7" stroke-linecap="round"/>`,
    sleep:`<path d="M92 155V76m0 79h145v-45c0-18-12-30-31-30h-50c-20 0-32 12-32 30" fill="#A5C8F4" stroke="#345F97" stroke-width="8" stroke-linejoin="round"/><path d="M92 155v26m145-26v26" stroke="#345F97" stroke-width="10" stroke-linecap="round"/><path d="M190 44h28m-11-12 11 12-11 12" fill="none" stroke="#F59E0B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
    book:`<path d="M65 57q55-18 95 12 40-30 95-12v133q-55-16-95 14-40-30-95-14Z" fill="#F9E8B4" stroke="#9A6B2B" stroke-width="8"/><path d="M160 69v135M91 90q30-8 52 4m-52 22q30-8 52 4m55-26q30-12 52-4m-52 30q30-12 52-4" fill="none" stroke="#777F8B" stroke-width="6" stroke-linecap="round"/>`,
    carrot:`<path d="m116 74 84 13-43 112q-7 18-18 0L92 88Z" fill="#F97316" stroke="#C2410C" stroke-width="7"/><path d="M146 81q-31-41-14-56 28 9 28 44 19-41 45-28 3 29-36 51" fill="#4DAD62" stroke="#287A42" stroke-width="7"/><path d="m116 113 30 10m-14 30 20 8" stroke="#FDBA74" stroke-width="6"/>`,
    salad:`<path d="M65 105q95 130 190 0Z" fill="#A6D7F3" stroke="#397FA4" stroke-width="8"/><path d="M88 101q30-64 62-8 28-62 68 2" fill="#78C77E" stroke="#34854A" stroke-width="7"/><circle cx="125" cy="91" r="13" fill="#F87171"/><circle cx="185" cy="94" r="14" fill="#FBBF24"/>`,
    leaf:`<path d="M82 178C75 74 151 30 244 43c-2 94-55 145-162 135Z" fill="#8ED49B" stroke="#3A985B" stroke-width="8"/><path d="M90 185 211 68M132 145l-5-47m43 6 42-5" fill="none" stroke="#3A985B" stroke-width="8" stroke-linecap="round"/>`,
    wheat:`<path d="M160 206V48m0 34-33-24m33 53 35-26m-35 61-31-24m31 54 35-25" stroke="#A87925" stroke-width="8" stroke-linecap="round"/><g fill="#F3C65C" stroke="#A87925" stroke-width="5"><ellipse cx="133" cy="54" rx="11" ry="21" transform="rotate(-34 133 54)"/><ellipse cx="195" cy="81" rx="11" ry="21" transform="rotate(42 195 81)"/><ellipse cx="130" cy="116" rx="11" ry="21" transform="rotate(-40 130 116)"/><ellipse cx="196" cy="145" rx="11" ry="21" transform="rotate(40 196 145)"/></g>`,
    tractor:`<rect x="67" y="105" width="144" height="66" rx="12" fill="#64B96B" stroke="#287344" stroke-width="8"/><path d="M145 105V66h43l37 39" fill="#89D0F4" stroke="#287344" stroke-width="8"/><circle cx="103" cy="178" r="26" fill="#334155"/><circle cx="204" cy="178" r="18" fill="#334155"/><circle cx="103" cy="178" r="10" fill="#CBD5E1"/><circle cx="204" cy="178" r="7" fill="#CBD5E1"/>`,
    cow:`<path d="M78 83q82-40 164 0v82q-82 42-164 0Z" fill="#F8FAFC" stroke="#475569" stroke-width="8"/><path d="M93 92q34-16 55 7l-15 39q-40 5-48-16Zm92 22q35-28 56-6l-10 40q-41 2-46-34" fill="#334155"/><path d="m91 82-23-28m161 28 24-28" stroke="#475569" stroke-width="9" stroke-linecap="round"/><circle cx="130" cy="143" r="6" fill="#334155"/><circle cx="189" cy="143" r="6" fill="#334155"/>`,
    plate:`<circle cx="160" cy="117" r="79" fill="#F8FAFC" stroke="#94A3B8" stroke-width="9"/><circle cx="160" cy="117" r="55" fill="#DCFCE7" stroke="#94A3B8" stroke-width="5"/><path d="M122 119q34-51 66-5-8 49-48 45Z" fill="#65B96A"/><circle cx="185" cy="95" r="13" fill="#F97373"/><path d="M128 155q35-13 70 0" stroke="#FBBF24" stroke-width="10" stroke-linecap="round"/>`,
    box:`<path d="m77 85 83-43 83 43v93l-83 43-83-43Z" fill="#E8B778" stroke="#98602D" stroke-width="8" stroke-linejoin="round"/><path d="m77 85 83 44 83-44m-83 44v92" fill="none" stroke="#98602D" stroke-width="7"/><path d="M137 58 205 92" stroke="#F8E1B7" stroke-width="12"/>`,
    key:`<circle cx="107" cy="117" r="44" fill="#F7C65E" stroke="#9A6B25" stroke-width="8"/><circle cx="107" cy="117" r="15" fill="#F8FAFC"/><path d="M146 117h106v24h-22v23h-25v-23h-59Z" fill="#F7C65E" stroke="#9A6B25" stroke-width="8" stroke-linejoin="round"/>`,
    server:`<rect x="91" y="34" width="138" height="174" rx="14" fill="#334155" stroke="#0F172A" stroke-width="8"/><g fill="#A5F3FC"><rect x="111" y="56" width="98" height="35" rx="6"/><rect x="111" y="105" width="98" height="35" rx="6"/><rect x="111" y="154" width="98" height="35" rx="6"/></g><g fill="#22C55E"><circle cx="124" cy="73" r="5"/><circle cx="124" cy="122" r="5"/><circle cx="124" cy="171" r="5"/></g>`,
    database:`<ellipse cx="160" cy="58" rx="78" ry="27" fill="#93C5FD" stroke="#326AA3" stroke-width="8"/><path d="M82 58v112c0 16 35 30 78 30s78-14 78-30V58" fill="#60A5FA" stroke="#326AA3" stroke-width="8"/><path d="M82 100c0 16 35 29 78 29s78-13 78-29M82 144c0 16 35 29 78 29s78-13 78-29" fill="none" stroke="#326AA3" stroke-width="7"/>`,
    laptop:`<rect x="85" y="44" width="150" height="113" rx="10" fill="#94C5E8" stroke="#315D7C" stroke-width="8"/><rect x="100" y="59" width="120" height="83" rx="4" fill="#DDF4FF"/><path d="M59 166h202l-18 26H78Z" fill="#64748B" stroke="#334155" stroke-width="8" stroke-linejoin="round"/>`,
    software:`<rect x="83" y="46" width="146" height="134" rx="14" fill="#C4B5FD" stroke="#6941A5" stroke-width="8"/><path d="m125 84-24 29 24 29m70-58 24 29-24 29m-21-64-26 72" fill="none" stroke="#5B21B6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
    wifi:`<path d="M60 91q100-87 200 0M91 124q69-62 138 0m-100 33q31-29 62 0" fill="none" stroke="#3687C5" stroke-width="14" stroke-linecap="round"/><circle cx="160" cy="185" r="12" fill="#3687C5"/>`,
    network:`<g stroke="#3B82F6" stroke-width="9"><path d="M160 109 92 60m68 49 70-49m-70 49-73 86m73-86 73 86"/></g><g fill="#BFDBFE" stroke="#2D63A1" stroke-width="7"><circle cx="160" cy="108" r="25"/><circle cx="92" cy="60" r="22"/><circle cx="230" cy="60" r="22"/><circle cx="87" cy="195" r="22"/><circle cx="233" cy="195" r="22"/></g>`,
    phone:`<rect x="111" y="26" width="98" height="180" rx="20" fill="#334155" stroke="#0F172A" stroke-width="8"/><rect x="123" y="47" width="74" height="132" rx="7" fill="#BFE8FF"/><circle cx="160" cy="191" r="6" fill="#CBD5E1"/><path d="M136 80h48m-48 21h48m-48 21h31" stroke="#4F83B8" stroke-width="6" stroke-linecap="round"/>`,
    television:`<rect x="63" y="48" width="194" height="130" rx="16" fill="#334155" stroke="#0F172A" stroke-width="8"/><rect x="80" y="65" width="160" height="97" rx="7" fill="#BDE7FB"/><path d="M130 179v26m60-26v26m-80 0h100" stroke="#334155" stroke-width="9" stroke-linecap="round"/><path d="M137 94 185 113 137 137Z" fill="#3B82F6"/>`,
    newspaper:`<path d="M67 42h187v166H67Z" fill="#FFFDF5" stroke="#64748B" stroke-width="8"/><path d="M86 64h148v22H86Z" fill="#93B7D7"/><path d="M87 104h64v87H87Zm78 0h69v10h-69Zm0 21h69v8h-69Zm0 20h69v8h-69Zm0 20h56v8h-56Z" fill="#B9C7D4"/><path d="M99 117h40v59h-40Z" fill="#8DB6D6"/>`,
    microphone:`<rect x="137" y="37" width="46" height="104" rx="22" fill="#475569" stroke="#1F2937" stroke-width="7"/><path d="M108 107v15c0 70 104 70 104 0v-15m-52 70v33m-36 0h72" fill="none" stroke="#64748B" stroke-width="9" stroke-linecap="round"/><path d="M145 61h30m-30 21h30m-30 21h30" stroke="#CBD5E1" stroke-width="5"/>`,
    copyright:`<circle cx="160" cy="115" r="73" fill="#E0E7FF" stroke="#5B68A9" stroke-width="8"/><path d="M188 84a42 42 0 1 0 0 62" fill="none" stroke="#5B68A9" stroke-width="12" stroke-linecap="round"/>`,
    scales:`<path d="M160 54v127m-54 0h108m-54-127 0-20" stroke="#475569" stroke-width="9" stroke-linecap="round"/><path d="M84 79h152m-116-1-28 54h56Zm56 0-28 54h56Z" fill="#F7D98B" stroke="#8B6A2A" stroke-width="7"/><path d="M120 181q40 35 80 0" fill="none" stroke="#475569" stroke-width="8"/>`,
    gavel:`<g transform="rotate(-36 160 110)"><rect x="116" y="63" width="105" height="36" rx="8" fill="#737B86" stroke="#71421D" stroke-width="8"/><rect x="154" y="88" width="24" height="101" rx="8" fill="#C68A51" stroke="#71421D" stroke-width="8"/></g><rect x="98" y="184" width="125" height="21" rx="10" fill="#585E67"/>`,
    people:`<circle cx="115" cy="90" r="25" fill="#F1C27D"/><circle cx="205" cy="90" r="25" fill="#D9A06C"/><circle cx="160" cy="72" r="28" fill="#E8B886"/><path d="M70 183q2-60 45-60t45 60m-10 0q2-75 50-75t50 75" fill="#6EA8D8" stroke="#376A98" stroke-width="8"/>`,
    siren:`<path d="M88 164V117q0-70 72-70t72 70v47Z" fill="#E6F4FF" stroke="#3D709F" stroke-width="8"/><rect x="70" y="163" width="180" height="31" rx="12" fill="#64748B"/><path d="M160 20V4m-83 38L64 29m179 13 13-13" stroke="#E35C5C" stroke-width="10" stroke-linecap="round"/><path d="M121 108h78" stroke="#3B82F6" stroke-width="12"/>`,
    traffic:`<rect x="104" y="35" width="112" height="169" rx="23" fill="#334155" stroke="#0F172A" stroke-width="8"/><circle cx="160" cy="73" r="21" fill="#EF4444"/><circle cx="160" cy="120" r="21" fill="#FBBF24"/><circle cx="160" cy="166" r="21" fill="#22C55E"/>`,
    car:`<path d="m68 140 20-50q9-24 35-24h75q28 0 39 25l21 49v45H63v-45Z" fill="#60A5FA" stroke="#245D91" stroke-width="8"/><path d="m103 96-14 39h140l-16-39q-6-17-25-17h-61q-17 0-24 17Z" fill="#DFF5FF"/><circle cx="102" cy="183" r="19" fill="#334155"/><circle cx="215" cy="183" r="19" fill="#334155"/>`,
    house:`<path d="m52 111 108-80 108 80v94H52Z" fill="#F0C58A" stroke="#96612B" stroke-width="8" stroke-linejoin="round"/><path d="m39 112 121-91 121 91" fill="none" stroke="#A65F31" stroke-width="12" stroke-linecap="round"/><rect x="137" y="139" width="47" height="66" fill="#5D646D"/><rect x="76" y="127" width="38" height="34" fill="#BFE8FF" stroke="#5D646D" stroke-width="5"/><rect x="206" y="127" width="38" height="34" fill="#BFE8FF" stroke="#5D646D" stroke-width="5"/>`,
    graduation:`<path d="m44 83 116-48 116 48-116 48Z" fill="#263F73" stroke="#14284C" stroke-width="8"/><path d="M94 108v43q66 48 132 0v-43" fill="#3D5E9E" stroke="#14284C" stroke-width="8"/><path d="M276 82v80" stroke="#D19A36" stroke-width="7"/><circle cx="276" cy="170" r="10" fill="#D19A36"/>`,
    teacher:`<rect x="62" y="43" width="196" height="145" rx="8" fill="#E9F5E9" stroke="#547E60" stroke-width="8"/><path d="M93 80h110m-110 35h138m-138 35h88" stroke="#6B9B78" stroke-width="8" stroke-linecap="round"/><circle cx="220" cy="62" r="19" fill="#F1C27D" stroke="#596069" stroke-width="5"/>`,
    document:`<path d="M92 30h110l37 38v152H92Z" fill="#FCFCF8" stroke="#64748B" stroke-width="8"/><path d="M202 30v42h37" fill="#DCEAF5" stroke="#64748B" stroke-width="7"/><path d="M116 99h95m-95 26h95m-95 26h95m-95 26h64" stroke="#94A3B8" stroke-width="7" stroke-linecap="round"/><path d="m119 70 29-9 27 9" fill="none" stroke="#60A5FA" stroke-width="8"/>`,
    books:`<path d="M74 68h166v47H74Z" fill="#F59E0B" stroke="#98621D" stroke-width="7"/><path d="M57 121h183v49H57Z" fill="#60A5FA" stroke="#315F96" stroke-width="7"/><path d="M83 171h167v42H83Z" fill="#A78BFA" stroke="#61459E" stroke-width="7"/><path d="M100 68v47m65-47v47m-80 6v49m75-49v49m-60 2v42" stroke="#F8FAFC" stroke-width="5"/>`,
    clock:`<circle cx="160" cy="115" r="77" fill="#FFF7DB" stroke="#BA8B31" stroke-width="9"/><path d="M160 62v55l42 25" fill="none" stroke="#745420" stroke-width="10" stroke-linecap="round"/><circle cx="160" cy="115" r="7" fill="#745420"/>`,
    money:`<circle cx="160" cy="114" r="74" fill="#F8D77A" stroke="#A87B25" stroke-width="9"/><path d="M179 74c-9-11-43-10-48 9-9 34 53 18 49 55-3 25-38 29-58 11m38-89v110" fill="none" stroke="#946B1F" stroke-width="9" stroke-linecap="round"/>`,
    piggy:`<path d="M66 127q0-59 93-59 70 0 86 59l18 14-17 20h-29l-15 22h-24l-6-24h-54l-10 24H84l-5-38q-13-4-13-18Z" fill="#F7A9BB" stroke="#A94D6A" stroke-width="8"/><circle cx="202" cy="111" r="7" fill="#7F354C"/><path d="M112 71V55m88 14 10-14" stroke="#A94D6A" stroke-width="8" stroke-linecap="round"/><path d="M127 61h67" stroke="#A94D6A" stroke-width="6"/>`,
    bank:`<path d="m58 94 102-57 102 57Z" fill="#DDE7F4" stroke="#45617C" stroke-width="8"/><path d="M75 103h170v91H75Z" fill="#EEF5FC" stroke="#45617C" stroke-width="8"/><path d="M103 109v76m39-76v76m39-76v76m39-76v76" stroke="#7894AF" stroke-width="12"/><path d="M58 198h204" stroke="#45617C" stroke-width="10" stroke-linecap="round"/>`,
    card:`<rect x="58" y="67" width="204" height="116" rx="17" fill="#5479B8" stroke="#27436F" stroke-width="8"/><path d="M60 102h200" stroke="#DCE8F8" stroke-width="15"/><rect x="84" y="137" width="54" height="23" rx="5" fill="#F1D28B"/><path d="M182 151h48" stroke="#DCE8F8" stroke-width="8" stroke-linecap="round"/>`,
    store:`<path d="M77 91h166v111H77Z" fill="#F6D8A6" stroke="#94642F" stroke-width="8"/><path d="m64 91 21-47h150l21 47Z" fill="#EF7777" stroke="#A84444" stroke-width="8"/><path d="M84 92q0 31 31 31t31-31q0 31 31 31t31-31q0 31 31 31t28-31" fill="#FFE3B6" stroke="#A84444" stroke-width="7"/><rect x="142" y="147" width="41" height="55" fill="#90C6E4" stroke="#94642F" stroke-width="6"/>`,
    cart:`<path d="M63 65h26l22 99h121l24-75H102" fill="none" stroke="#475569" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><circle cx="128" cy="190" r="13" fill="#334155"/><circle cx="213" cy="190" r="13" fill="#334155"/><path d="M116 104h119" stroke="#60A5FA" stroke-width="13" stroke-linecap="round"/>`,
    receipt:`<path d="M91 37h138v174l-21-12-24 12-24-12-23 12-23-12-23 12Z" fill="#FFFEF8" stroke="#64748B" stroke-width="8"/><path d="M117 76h88m-88 26h88m-88 26h54m-54 26h88" stroke="#94A3B8" stroke-width="7" stroke-linecap="round"/>`,
    calendar:`<rect x="67" y="55" width="186" height="147" rx="13" fill="#FFFDF5" stroke="#64748B" stroke-width="8"/><path d="M68 95h184" stroke="#F28A8A" stroke-width="24"/><path d="M111 37v37m98-37v37" stroke="#64748B" stroke-width="11" stroke-linecap="round"/><g fill="#70A1CA"><rect x="96" y="119" width="22" height="19" rx="4"/><rect x="139" y="119" width="22" height="19" rx="4"/><rect x="182" y="119" width="22" height="19" rx="4"/><rect x="96" y="157" width="22" height="19" rx="4"/><rect x="139" y="157" width="22" height="19" rx="4"/><rect x="182" y="157" width="22" height="19" rx="4"/></g>`,
    envelope:`<rect x="52" y="68" width="216" height="126" rx="12" fill="#EAF4FF" stroke="#497AA7" stroke-width="8"/><path d="m60 80 100 79 100-79" fill="none" stroke="#497AA7" stroke-width="8" stroke-linejoin="round"/>`,
    thermometer:`<rect x="140" y="39" width="40" height="123" rx="20" fill="#F8FAFC" stroke="#64748B" stroke-width="8"/><circle cx="160" cy="176" r="37" fill="#EF7777" stroke="#A63F4A" stroke-width="8"/><path d="M160 77v97" stroke="#EF7777" stroke-width="13" stroke-linecap="round"/><path d="M182 66h17m-17 28h17m-17 28h17" stroke="#64748B" stroke-width="5"/>`,
    globe:`<circle cx="160" cy="115" r="77" fill="#BDE8FF" stroke="#2B719A" stroke-width="8"/><path d="M83 115h154m-77-77c-35 36-35 118 0 154m0-154c35 36 35 118 0 154" fill="none" stroke="#2B719A" stroke-width="7"/><path d="M106 78q36-23 55 5l-13 22-35-4Zm74 40 39-15 14 24-28 26-21-9Z" fill="#66B77B"/>`,
    tree:`<path d="M160 178v34" stroke="#4F545C" stroke-width="18"/><path d="M160 33q-46 8-42 57-53 5-35 56 5 31 77 31 74 0 77-35 12-47-37-54-3-48-40-55Z" fill="#79C77A" stroke="#3B8A4A" stroke-width="8"/>`,
    deer:`<path d="M94 102q62-40 125 0v70H94Z" fill="#D89B5B" stroke="#555B64" stroke-width="8"/><path d="M110 103 86 71m-4 4 23-14m97 42 25-34m4 4-27-14" stroke="#555B64" stroke-width="8" stroke-linecap="round"/><circle cx="130" cy="127" r="6" fill="#334155"/><circle cx="185" cy="127" r="6" fill="#334155"/><path d="M111 170v35m92-35v35" stroke="#555B64" stroke-width="10" stroke-linecap="round"/>`,
    butterfly:`<path d="M160 108q-56-91-91-47-30 49 72 76-104 31-71 70 38 38 90-85m0-14q56-91 91-47 30 49-72 76 104 31 71 70-38 38-90-85" fill="#C4B5FD" stroke="#6753A5" stroke-width="8" stroke-linejoin="round"/><path d="M160 76v92" stroke="#475569" stroke-width="10" stroke-linecap="round"/>`,
    elephant:`<path d="M70 126q0-66 86-66t98 63v47h-36v-34h-43v35h-38v-35H98v35H72Z" fill="#9CAFC0" stroke="#526577" stroke-width="8"/><path d="M229 112q27 2 24 47-1 31-25 33" fill="none" stroke="#526577" stroke-width="16" stroke-linecap="round"/><circle cx="203" cy="94" r="6" fill="#334155"/>`,
    lizard:`<path d="M72 142q43-69 94-10 57-38 89 2-29 52-86 23-58 44-97-15Z" fill="#85C97D" stroke="#3E8849" stroke-width="8"/><path d="m111 139-31-43m42 58-17 39m87-55 36-41m-34 58 25 39" stroke="#3E8849" stroke-width="9" stroke-linecap="round"/><circle cx="183" cy="127" r="6" fill="#334155"/>`,
    frog:`<circle cx="120" cy="104" r="34" fill="#7BCB77" stroke="#327D43" stroke-width="8"/><circle cx="200" cy="104" r="34" fill="#7BCB77" stroke="#327D43" stroke-width="8"/><path d="M84 122q-20 70 76 80 95-10 76-80Z" fill="#8DDA82" stroke="#327D43" stroke-width="8"/><circle cx="120" cy="104" r="8" fill="#334155"/><circle cx="200" cy="104" r="8" fill="#334155"/><path d="M130 157q30 21 60 0" fill="none" stroke="#327D43" stroke-width="7" stroke-linecap="round"/>`,
    lion:`<circle cx="160" cy="118" r="76" fill="#D58A31" stroke="#92511D" stroke-width="8"/><circle cx="160" cy="118" r="50" fill="#F5D2A0" stroke="#92511D" stroke-width="7"/><circle cx="143" cy="110" r="6" fill="#334155"/><circle cx="177" cy="110" r="6" fill="#334155"/><path d="M160 125v14m-16 14q16 13 32 0" fill="none" stroke="#92511D" stroke-width="7" stroke-linecap="round"/>`,
    rabbit:`<ellipse cx="160" cy="143" rx="62" ry="54" fill="#E5E6E8" stroke="#818893" stroke-width="8"/><ellipse cx="132" cy="58" rx="21" ry="59" fill="#E5E6E8" stroke="#818893" stroke-width="8" transform="rotate(-13 132 58)"/><ellipse cx="188" cy="58" rx="21" ry="59" fill="#E5E6E8" stroke="#818893" stroke-width="8" transform="rotate(13 188 58)"/><circle cx="140" cy="137" r="6" fill="#334155"/><circle cx="180" cy="137" r="6" fill="#334155"/><circle cx="160" cy="154" r="7" fill="#E88EA4"/>`,
    meat:`<path d="M91 84q34-45 84-24 70-28 74 49 5 76-72 94-85 20-102-45-10-40 16-74Z" fill="#F4A1A1" stroke="#B44D55" stroke-width="8"/><circle cx="180" cy="122" r="26" fill="#FFF1E5" stroke="#B44D55" stroke-width="7"/>`,
    fossil:`<path d="M74 162q22-54 54-20 23 24 42 0 30-37 65 15" fill="none" stroke="#7E8691" stroke-width="13" stroke-linecap="round"/><path d="M96 117v62m31-49v54m34-43v46m36-49v42" stroke="#7E8691" stroke-width="9"/><path d="m78 111 18-16 20 6 9-20 22 14 20-16 17 22 28-2 9 25" fill="none" stroke="#A0A6AE" stroke-width="8" stroke-linejoin="round"/>`,
    dna:`<path d="M111 43q98 30 0 144m98-144q-98 30 0 144" fill="none" stroke="#478AC7" stroke-width="10" stroke-linecap="round"/><path d="M125 64h70m-85 28h100m-100 28h100m-85 28h70m-55 26h40" stroke="#6CB98B" stroke-width="9" stroke-linecap="round"/>`,
    cactus:`<path d="M160 202V62q0-28 25-28t25 28v33h22V78q0-22 19-22t19 22v45q0 23-22 23h-38v56" fill="#78BC72" stroke="#347C45" stroke-width="8" stroke-linejoin="round"/><path d="M160 97h-31V78q0-22-20-22T89 78v49q0 22 22 22h49" fill="#78BC72" stroke="#347C45" stroke-width="8"/><path d="M160 62v130" stroke="#D5F5C7" stroke-width="5" stroke-dasharray="7 10"/>`,
    factory:`<path d="M59 194V110l56 34V95l54 36V78l87-45v161Z" fill="#A9C8DA" stroke="#506E82" stroke-width="8" stroke-linejoin="round"/><path d="M183 80V34h29v31" fill="#94A3B8" stroke="#506E82" stroke-width="8"/><g fill="#E8F4FA"><rect x="82" y="162" width="23" height="22"/><rect x="130" y="162" width="23" height="22"/><rect x="180" y="158" width="23" height="26"/><rect x="221" y="158" width="23" height="26"/></g><circle cx="210" cy="20" r="13" fill="#CBD5E1"/>`,
    trash:`<path d="M91 66h138l-13 143H104Z" fill="#D2DCE5" stroke="#64748B" stroke-width="8"/><path d="M79 66h162M129 48h58" stroke="#64748B" stroke-width="10" stroke-linecap="round"/><path d="M135 96v82m50-82v82" stroke="#94A3B8" stroke-width="9"/>`,
    recycle:`<path d="m145 42 36 0 25 42-19 11-16-27-18 0Zm79 74 18 31-23 41-19-10 15-27-10-17ZM104 190H68l-24-42 19-11 16 27h20Z" fill="#6AC18B" stroke="#348356" stroke-width="7" stroke-linejoin="round"/><path d="m185 86 22 1-9 20m15 60-11 17-14-17M63 138l-6-20 22 2" fill="none" stroke="#348356" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
    water:`<path d="M67 158q38-35 76 0t76 0 47 0v37H67Z" fill="#51B6E8" stroke="#2879A8" stroke-width="7"/><path d="m117 90 43-46 43 46-43 45Z" fill="#AEE8FF" stroke="#2879A8" stroke-width="7"/><path d="M160 135v26m-27-29 27 29 27-29" fill="none" stroke="#2879A8" stroke-width="7" stroke-linecap="round"/>`,
    bed:`<path d="M69 123h182v66H69Z" fill="#8CB8E5" stroke="#416D9B" stroke-width="8"/><path d="M69 111h49q21 0 21 20v25H69Zm70 0h112v45H139Z" fill="#E9F4FF" stroke="#416D9B" stroke-width="7"/><path d="M82 189v22m155-22v22" stroke="#416D9B" stroke-width="10" stroke-linecap="round"/>`,
    sofa:`<path d="M88 106q0-30 30-30h84q30 0 30 30v83H88Z" fill="#BFA2E8" stroke="#7654A7" stroke-width="8"/><path d="M62 119q-18 0-18 27v42h232v-42q0-27-18-27" fill="#D8C8F2" stroke="#7654A7" stroke-width="8"/><path d="M83 188v22m153-22v22" stroke="#7654A7" stroke-width="10" stroke-linecap="round"/>`,
    brain:`<path d="M160 49q-37-35-62 3-34 2-33 42-25 32 4 57-2 43 43 42 18 24 48 2 30 22 48-2 45 1 43-42 29-25 4-57 1-40-34-42-25-38-62-3Z" fill="#E9B5C7" stroke="#A75B76" stroke-width="8"/><path d="M160 48v148m-46-121q-22 25 3 39m-26 37q26-8 39 17m48-93q23 25-3 39m27 37q-26-8-39 17" fill="none" stroke="#A75B76" stroke-width="7" stroke-linecap="round"/>`,
    heart:`<path d="M160 198 72 111C25 61 102 20 160 80c58-60 135-19 88 31Z" fill="#F38AA2" stroke="#A73F5B" stroke-width="8"/><path d="M54 121h53l18-30 26 62 20-33h93" fill="none" stroke="#FFF1F4" stroke-width="8" stroke-linejoin="round"/>`,
    handshake:`<path d="m54 115 52-42 53 35 46-35 61 40-49 72-58-22-43 22Z" fill="#F0C18C" stroke="#616872" stroke-width="8" stroke-linejoin="round"/><path d="m105 111 40 29q15 9 28-4l30-27m-77 48 17 12m18-5 16 10m17-17 13 7" fill="none" stroke="#616872" stroke-width="8" stroke-linecap="round"/>`,
    dove:`<path d="M56 141q62-18 86-75 18 53 73 48l50 24-75 21q-55 36-134-18Z" fill="#F8FAFC" stroke="#718096" stroke-width="8"/><path d="m151 114 32 25-34 4" fill="#CBD5E1" stroke="#718096" stroke-width="6"/><path d="m220 130 24-18" stroke="#D69B34" stroke-width="7" stroke-linecap="round"/>`,
    speech:`<path d="M53 53h140q16 0 16 16v69q0 16-16 16h-57l-35 30v-30H53q-16 0-16-16V69q0-16 16-16Z" fill="#DCEEFF" stroke="#4D7DA7" stroke-width="8"/><path d="M130 95h135q16 0 16 16v57q0 16-16 16h-15v27l-33-27h-87q-16 0-16-16v-57q0-16 16-16Z" fill="#F4E5B8" stroke="#626972" stroke-width="7"/><path d="M65 92h97m-97 22h65m40 14h69m-69 20h48" stroke="#7E9CB8" stroke-width="7" stroke-linecap="round"/>`,
    angry:`<circle cx="160" cy="118" r="72" fill="#F7C7A7" stroke="#727A86" stroke-width="8"/><path d="m114 93 27 10m65-10-27 10" stroke="#50565E" stroke-width="9" stroke-linecap="round"/><path d="M130 159q30-28 60 0" fill="none" stroke="#50565E" stroke-width="9" stroke-linecap="round"/><path d="m94 39 27 20m105-20-27 20" stroke="#EA6969" stroke-width="9" stroke-linecap="round"/>`,
    person:`<circle cx="160" cy="69" r="34" fill="#F0C18C" stroke="#5F666F" stroke-width="7"/><path d="M96 203q0-82 64-82t64 82Z" fill="#6FA7D5" stroke="#3B6B99" stroke-width="8"/>`,
    palette:`<path d="M160 36q-94 0-112 74-18 75 48 101 28 10 39-22 8-26 34-20 34 8 55-11 61-53 1-111-27-11-65-11Z" fill="#F7D69B" stroke="#656D77" stroke-width="8"/><circle cx="111" cy="96" r="11" fill="#EF7777"/><circle cx="160" cy="72" r="11" fill="#60A5FA"/><circle cx="207" cy="91" r="11" fill="#7CBF82"/><circle cx="214" cy="138" r="11" fill="#B38BE4"/>`,
    target:`<circle cx="160" cy="115" r="77" fill="#F7F7F7" stroke="#64748B" stroke-width="8"/><circle cx="160" cy="115" r="49" fill="#F6A1A1" stroke="#A84949" stroke-width="7"/><circle cx="160" cy="115" r="23" fill="#F8F0D1" stroke="#A84949" stroke-width="7"/><path d="m160 115 73-67m-20 0h20v20" stroke="#475569" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
    chess:`<path d="M91 184h138v25H91Z" fill="#585E67" stroke="#363A3F" stroke-width="7"/><path d="M117 183 134 145h52l17 38Z" fill="#F1D7A5" stroke="#585E67" stroke-width="7"/><path d="M142 145V98q-17-22 0-35 20-16 39 0 17 14 0 35v47Z" fill="#F1D7A5" stroke="#585E67" stroke-width="7"/><circle cx="160" cy="46" r="15" fill="#585E67"/>`,
    bulb:`<path d="M160 31q-70 0-70 69 0 34 42 69v23h56v-23q42-35 42-69 0-69-70-69Z" fill="#F8E38A" stroke="#A57B24" stroke-width="8"/><path d="M132 192h56m-50 16h44" stroke="#64748B" stroke-width="8" stroke-linecap="round"/><path d="M160 56v48m-27-26h54" stroke="#C08B1F" stroke-width="7"/>`,
    calculator:`<rect x="91" y="35" width="138" height="174" rx="14" fill="#465569" stroke="#1E293B" stroke-width="8"/><rect x="111" y="53" width="98" height="39" rx="5" fill="#D9F3E2"/><g fill="#CBD5E1"><rect x="111" y="109" width="26" height="22" rx="4"/><rect x="151" y="109" width="26" height="22" rx="4"/><rect x="191" y="109" width="18" height="22" rx="4"/><rect x="111" y="145" width="26" height="22" rx="4"/><rect x="151" y="145" width="26" height="22" rx="4"/><rect x="191" y="145" width="18" height="22" rx="4"/></g>`,
    clipboard:`<rect x="77" y="50" width="166" height="165" rx="12" fill="#FBFCF8" stroke="#64748B" stroke-width="8"/><rect x="128" y="35" width="64" height="30" rx="8" fill="#94A3B8" stroke="#475569" stroke-width="6"/><g stroke="#6C98BD" stroke-width="7" stroke-linecap="round"><path d="M110 104h100m-100 32h100m-100 32h74"/></g><path d="m104 103 8 8 15-18m-23 50 8 8 15-18m-23 50 8 8 15-18" fill="none" stroke="#37A56A" stroke-width="6"/>`,
    warning:`<path d="m160 36 111 166H49Z" fill="#F9D477" stroke="#B57B22" stroke-width="9" stroke-linejoin="round"/><path d="M160 93v51" stroke="#8B5D17" stroke-width="13" stroke-linecap="round"/><circle cx="160" cy="169" r="8" fill="#8B5D17"/>`,
    running:`<circle cx="166" cy="51" r="22" fill="#F0C18C" stroke="#5F666F" stroke-width="6"/><path d="m155 80-34 48 46 24m-46-24-42 18m42-18-7 56m53-32 52 32m-43-57 35-29" fill="none" stroke="#3D83B8" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`,
    ambulance:`<path d="M45 105h151v81H45Z" fill="#F8FAFC" stroke="#64748B" stroke-width="8"/><path d="M196 126h43l31 38v22h-74Z" fill="#F8FAFC" stroke="#64748B" stroke-width="8"/><path d="M155 118v51m-25-25h50" stroke="#E25252" stroke-width="14" stroke-linecap="round"/><circle cx="91" cy="190" r="17" fill="#334155"/><circle cx="221" cy="190" r="17" fill="#334155"/>`,
    'car-crash':`<path d="M67 137 91 92h122l31 45v45H67Z" fill="#E77A7A" stroke="#943C3C" stroke-width="8"/><path d="m111 95-9-40m105 40 13-40" stroke="#E5A32C" stroke-width="10" stroke-linecap="round"/><path d="m160 40 0 26m-24-12 12 18m35-18-12 18" stroke="#E5A32C" stroke-width="8"/><circle cx="105" cy="184" r="17" fill="#334155"/><circle cx="217" cy="184" r="17" fill="#334155"/>`,
    map:`<path d="m65 62 67-24 60 24 63-24v152l-63 24-60-24-67 24Z" fill="#D9F0DB" stroke="#5C8A61" stroke-width="8"/><path d="M132 38v152m60-128v152" stroke="#5C8A61" stroke-width="7"/><path d="M95 155q47-59 89-18t42-43" fill="none" stroke="#E6A84C" stroke-width="9" stroke-dasharray="12 9"/>`,
    pin:`<path d="M160 207s-72-74-72-119a72 72 0 1 1 144 0c0 45-72 119-72 119Z" fill="#F18A8A" stroke="#A94747" stroke-width="8"/><circle cx="160" cy="87" r="26" fill="#FFF7F0" stroke="#A94747" stroke-width="7"/>`,
    beach:`<circle cx="218" cy="66" r="27" fill="#F8CD64"/><path d="M41 161q41-26 82 0t82 0 74 0v44H41Z" fill="#54B5E4" stroke="#2879A8" stroke-width="7"/><path d="M41 162q41-28 82 0" fill="none" stroke="#E0F6FF" stroke-width="9"/><path d="M117 160v-55m0 0q-35-12-37-38 42-8 56 34 18-35 51-27-2 33-40 42" fill="#80BF7C" stroke="#45854F" stroke-width="7"/>`,
    camera:`<rect x="67" y="75" width="186" height="120" rx="17" fill="#475569" stroke="#243244" stroke-width="8"/><path d="M105 75 124 48h66l20 27" fill="#64748B" stroke="#243244" stroke-width="8"/><circle cx="160" cy="133" r="44" fill="#D9F3FF" stroke="#243244" stroke-width="9"/><circle cx="160" cy="133" r="21" fill="#5EA7D0"/><circle cx="222" cy="97" r="8" fill="#F87171"/>`,
    hotel:`<path d="M73 50h174v156H73Z" fill="#E7EFF8" stroke="#526A83" stroke-width="8"/><path d="M160 50v156" stroke="#526A83" stroke-width="7"/><g fill="#91BCE0"><rect x="91" y="72" width="29" height="28"/><rect x="134" y="72" width="18" height="28"/><rect x="185" y="72" width="29" height="28"/><rect x="226" y="72" width="12" height="28"/><rect x="91" y="122" width="29" height="28"/><rect x="134" y="122" width="18" height="28"/><rect x="185" y="122" width="29" height="28"/><rect x="226" y="122" width="12" height="28"/></g><rect x="135" y="164" width="51" height="42" fill="#989FA8"/>`,
    ticket:`<path d="M63 73h194v113H63Z" fill="#F9E6A7" stroke="#98752D" stroke-width="8"/><path d="M109 73v113m108-113v113" stroke="#98752D" stroke-width="6" stroke-dasharray="8 8"/><path d="M135 111h54m-54 27h54" stroke="#98752D" stroke-width="7" stroke-linecap="round"/>`
  };
  Object.assign(A,{
    cat:`<circle cx="160" cy="131" r="58" fill="#F3B77B" stroke="#5C636D" stroke-width="8"/><path d="M110 88 92 38l53 24m65 26 18-50-53 24Z" fill="#F3B77B" stroke="#5C636D" stroke-width="8" stroke-linejoin="round"/><path d="M135 131h3m46 0h3" stroke="#334155" stroke-width="12" stroke-linecap="round"/><path d="M146 151q14 14 28 0" fill="none" stroke="#5C636D" stroke-width="7"/>`,
    dog:`<ellipse cx="160" cy="130" rx="61" ry="57" fill="#8E959E" stroke="#525861" stroke-width="8"/><path d="M111 92q-47-42-47 20 0 37 38 38m107-58q47-42 47 20 0 37-38 38" fill="#626972" stroke="#525861" stroke-width="8"/><circle cx="137" cy="124" r="7" fill="#334155"/><circle cx="183" cy="124" r="7" fill="#334155"/><ellipse cx="160" cy="151" rx="13" ry="9" fill="#334155"/>`,
    bird:`<path d="M62 143q48-75 113-35 48-55 83-12-20 78-109 72-38 37-87-25Z" fill="#67A9D7" stroke="#315F8A" stroke-width="8"/><path d="m134 120 42 25-47 5" fill="#D6EAF6" stroke="#315F8A" stroke-width="6"/><path d="m253 105 33 14-33 13Z" fill="#F2B64C"/><circle cx="208" cy="111" r="6" fill="#23384D"/>`,
    fish:`<ellipse cx="151" cy="120" rx="78" ry="48" fill="#69B7D8" stroke="#2C7598" stroke-width="8"/><path d="m220 120 56-40v80Z" fill="#F1A85D" stroke="#2C7598" stroke-width="8"/><path d="m135 84 30-28 28 30m-58 68 30 29 28-30" fill="#9AD9E9" stroke="#2C7598" stroke-width="6"/><circle cx="112" cy="111" r="7" fill="#243B53"/>`,
    horse:`<path d="M104 199V103l30-56 63 13 23 41-17 91h-27l-5-63h-35l-8 70Z" fill="#767E8A" stroke="#494E55" stroke-width="8" stroke-linejoin="round"/><path d="m134 55-7-27 25 24m44 9 27-24-9 44" fill="#595F68" stroke="#494E55" stroke-width="7"/><circle cx="184" cy="90" r="6" fill="#243B53"/>`,
    duck:`<ellipse cx="151" cy="145" rx="73" ry="45" fill="#F4D66A" stroke="#9A7829" stroke-width="8"/><circle cx="194" cy="88" r="35" fill="#F4D66A" stroke="#9A7829" stroke-width="8"/><path d="m225 88 43 15-43 15Z" fill="#E99A3D"/><circle cx="203" cy="80" r="6" fill="#243B53"/><path d="m113 177-20 20m69-9-4 19" stroke="#9A7829" stroke-width="8" stroke-linecap="round"/>`,
    monkey:`<circle cx="160" cy="121" r="67" fill="#6C747F" stroke="#484D54" stroke-width="8"/><circle cx="94" cy="114" r="24" fill="#D9A47D" stroke="#484D54" stroke-width="7"/><circle cx="226" cy="114" r="24" fill="#D9A47D" stroke="#484D54" stroke-width="7"/><ellipse cx="160" cy="145" rx="42" ry="32" fill="#E9C5A7"/><circle cx="139" cy="112" r="7" fill="#27384A"/><circle cx="181" cy="112" r="7" fill="#27384A"/><path d="M145 158q15 12 30 0" fill="none" stroke="#484D54" stroke-width="6"/>`,
    egg:`<ellipse cx="160" cy="121" rx="58" ry="78" fill="#FFFDF5" stroke="#ADB2B9" stroke-width="8"/><ellipse cx="160" cy="150" rx="31" ry="24" fill="#F6C65B" opacity=".75"/>`,
    milk:`<path d="M112 67h96l-10 140h-76Z" fill="#DDF5FF" stroke="#4D89A7" stroke-width="8"/><path d="M112 67 130 38h61l17 29Z" fill="#A7D9F0" stroke="#4D89A7" stroke-width="8"/><path d="M133 116h55m-55 24h55" stroke="#8BBAD1" stroke-width="7" stroke-linecap="round"/>`,
    water:`<path d="M160 35c-23 40-58 75-58 112a58 58 0 0 0 116 0c0-37-35-72-58-112Z" fill="#66C5EA" stroke="#2C7FA7" stroke-width="8"/><path d="M128 157q24-20 49 0" fill="none" stroke="#E9FAFF" stroke-width="8" stroke-linecap="round"/>`,
    bread:`<path d="M74 122q-5-74 86-76 91 1 86 76v70H74Z" fill="#E8B66D" stroke="#98632D" stroke-width="8"/><path d="M120 78q-19 23-9 54m59-56q-20 22-10 56m58-52q-18 23-9 54" stroke="#F9D9A4" stroke-width="9" stroke-linecap="round"/>`,
    apple:`<path d="M160 73q-50-49-81 0-26 46 16 117 24 37 65 8 41 29 65-8 42-71 16-117-31-49-81 0Z" fill="#EF6969" stroke="#A63E46" stroke-width="8"/><path d="M160 76q-4-31 16-47" fill="none" stroke="#474C53" stroke-width="9" stroke-linecap="round"/><path d="M170 52q31-27 53-4-18 27-53 4Z" fill="#6EBB72" stroke="#3B8D4B" stroke-width="6"/>`,
    banana:`<path d="M83 64q31 111 131 108 42-5 42-37-25 11-43-11-76-1-112-85Z" fill="#F6D35C" stroke="#AB8127" stroke-width="8" stroke-linejoin="round"/><path d="m78 56 21-13m154 92 8 27" stroke="#865D24" stroke-width="10" stroke-linecap="round"/>`,
    orange:`<circle cx="160" cy="123" r="72" fill="#F99B37" stroke="#B9621F" stroke-width="8"/><path d="M160 51q-3-24 17-32m-14 29q28-19 48-1-20 26-50 10Z" fill="#70B56D" stroke="#3C8245" stroke-width="6"/>`,
    chicken:`<path d="M103 90q53-38 108 10 38 35 13 76-28 36-75 8-45-25-62-61-10-21 16-33Z" fill="#F6B5A3" stroke="#707884" stroke-width="8"/><circle cx="196" cy="150" r="26" fill="#FFF4E9" stroke="#707884" stroke-width="7"/><path d="m92 82-22-22m24 44-30 6" stroke="#707884" stroke-width="8" stroke-linecap="round"/>`,
    coffee:`<path d="M82 93h139v85q-69 51-139 0Z" fill="#F8F1E8" stroke="#5E656F" stroke-width="8"/><path d="M221 112h26q30 38-26 50" fill="none" stroke="#5E656F" stroke-width="9"/><path d="M117 72q-19-23 0-42m36 42q-19-23 0-42m36 42q-19-23 0-42" fill="none" stroke="#9BA1AA" stroke-width="7" stroke-linecap="round"/><path d="M95 142h110" stroke="#5C636D" stroke-width="13"/>`,
    cake:`<path d="M74 115h172v80H74Z" fill="#F3B2C7" stroke="#A54C6D" stroke-width="8"/><path d="M74 115q0-50 86-50t86 50" fill="#FFF4F6" stroke="#A54C6D" stroke-width="8"/><path d="M160 34v30m-9-18h18" stroke="#EBAA4A" stroke-width="7"/><circle cx="121" cy="110" r="9" fill="#E86A83"/><circle cx="198" cy="110" r="9" fill="#E86A83"/>`,
    pizza:`<path d="m80 181 79-155 88 155Z" fill="#F2CA69" stroke="#A87532" stroke-width="8"/><path d="m80 181 79-155 14 45-61 121Z" fill="#F8E2A5"/><circle cx="153" cy="98" r="12" fill="#E36A54"/><circle cx="183" cy="140" r="11" fill="#E36A54"/><circle cx="128" cy="157" r="10" fill="#E36A54"/><path d="m123 69 20 13m42 27 15-8" stroke="#6DA85B" stroke-width="8" stroke-linecap="round"/>`,
    family:`<circle cx="105" cy="86" r="25" fill="#E9B785"/><circle cx="215" cy="86" r="25" fill="#8D949D"/><circle cx="160" cy="116" r="25" fill="#F1C38B"/><path d="M57 195q0-74 48-74t48 74m-5 0q0-59 38-59t38 59m-9 0q0-74 48-74t48 74" fill="#6C9FC7" stroke="#416B91" stroke-width="7"/>`,
    baby:`<circle cx="160" cy="126" r="62" fill="#F3C99F" stroke="#747C88" stroke-width="8"/><path d="M106 94q54-69 108 0" fill="#D5A36D" stroke="#747C88" stroke-width="8"/><circle cx="140" cy="126" r="6" fill="#334155"/><circle cx="180" cy="126" r="6" fill="#334155"/><path d="M147 151q13 12 26 0" fill="none" stroke="#747C88" stroke-width="7"/>`,
    bag:`<path d="M91 91h138l16 116H75Z" fill="#8FB6E1" stroke="#416C9E" stroke-width="8"/><path d="M125 93V66q0-31 35-31t35 31v27" fill="none" stroke="#416C9E" stroke-width="10"/><rect x="120" y="130" width="80" height="44" rx="10" fill="#C6DEF4" stroke="#416C9E" stroke-width="6"/>`,
    table:`<path d="M61 87h198v28H61Z" fill="#7C8490" stroke="#4B5058" stroke-width="8"/><path d="M84 115v89m152-89v89" stroke="#4B5058" stroke-width="12" stroke-linecap="round"/>`,
    chair:`<path d="M95 57h130v75H95Z" fill="#88ACD1" stroke="#3F6388" stroke-width="8"/><path d="M89 134h143v30H89Zm16 28v47m110-47v47" fill="#6B8FB5" stroke="#3F6388" stroke-width="8" stroke-linecap="round"/>`,
    door:`<rect x="93" y="31" width="134" height="181" rx="5" fill="#7C8490" stroke="#704825" stroke-width="8"/><circle cx="202" cy="129" r="8" fill="#F3D48B"/><path d="M113 49h93v70h-93Z" fill="#ADB2B9" stroke="#704825" stroke-width="6"/>`,
    flower:`<circle cx="160" cy="118" r="24" fill="#F8D46B" stroke="#A77B28" stroke-width="6"/><g fill="#E98BB7" stroke="#AD507E" stroke-width="6"><ellipse cx="160" cy="65" rx="24" ry="34"/><ellipse cx="160" cy="171" rx="24" ry="34"/><ellipse cx="107" cy="118" rx="34" ry="24"/><ellipse cx="213" cy="118" rx="34" ry="24"/></g><path d="M160 144v67m0-33q-43-28-52 4 32 21 52-4" fill="none" stroke="#45894F" stroke-width="9"/>`,
    moon:`<path d="M198 39q-66 16-77 81-12 65 58 96-94 10-123-68-26-74 42-119 50-34 100 10Z" fill="#F9D56B" stroke="#A77B28" stroke-width="8"/>`,
    star:`<path d="m160 31 29 59 65 9-47 46 11 65-58-31-58 31 11-65-47-46 65-9Z" fill="#F8D45D" stroke="#A77B28" stroke-width="8" stroke-linejoin="round"/>`,
    rain:`<path d="M81 125q-21-52 33-63 20-50 75-22 44-1 49 50 38 10 21 48H81Z" fill="#D6E9F7" stroke="#6A96B7" stroke-width="8"/><path d="m115 164-15 31m65-31-15 31m65-31-15 31" stroke="#48A9E0" stroke-width="11" stroke-linecap="round"/>`,
    snow:`<g stroke="#54A7D7" stroke-width="9" stroke-linecap="round"><path d="M160 37v165m-71-124 142 82m0-82L89 160"/><path d="m160 37-13 17m13-17 13 17m-13 148-13-17m13 17 13-17M89 78l22 3m-22-3 7 22m124 60-22-3m22 3-7-22m-124 0 22-3m-22 3 7-22m124-3-22 3m22-3-7-22"/></g>`,
    happy:`<circle cx="160" cy="119" r="75" fill="#F9D26D" stroke="#A77B28" stroke-width="8"/><circle cx="133" cy="104" r="7" fill="#334155"/><circle cx="187" cy="104" r="7" fill="#334155"/><path d="M125 143q35 45 70 0" fill="none" stroke="#8D5C20" stroke-width="9" stroke-linecap="round"/>`,
    sad:`<circle cx="160" cy="119" r="75" fill="#B9D8ED" stroke="#477A9C" stroke-width="8"/><circle cx="133" cy="104" r="7" fill="#334155"/><circle cx="187" cy="104" r="7" fill="#334155"/><path d="M125 166q35-45 70 0" fill="none" stroke="#477A9C" stroke-width="9" stroke-linecap="round"/><path d="M204 126q18 16 0 32" fill="none" stroke="#4AA7DA" stroke-width="7"/>`,
    turtle:`<ellipse cx="160" cy="128" rx="73" ry="55" fill="#75BB77" stroke="#367C45" stroke-width="8"/><path d="M105 111q55-73 110 0v34q-55 64-110 0Z" fill="#4E915B" stroke="#2F6840" stroke-width="8"/><circle cx="241" cy="119" r="22" fill="#8DCE83" stroke="#367C45" stroke-width="7"/><circle cx="246" cy="113" r="5" fill="#243B32"/><path d="M111 166 92 189m104-23 16 24m-78-116-5-25m62 25 8-25" stroke="#367C45" stroke-width="11" stroke-linecap="round"/>`,
    ear:`<path d="M178 196q-68 5-76-70-8-80 55-100 69-21 94 46 16 45-21 77-22 20-20 36-1 17-32 11Z" fill="#F0BE9F" stroke="#717984" stroke-width="8"/><path d="M184 157q-24-14-19-42 6-30 32-20 19 9 5 31-11 14-6 30" fill="none" stroke="#717984" stroke-width="9" stroke-linecap="round"/>`,
    pen:`<g transform="rotate(38 160 115)"><rect x="132" y="42" width="56" height="135" rx="9" fill="#60A5FA" stroke="#2E5F98" stroke-width="8"/><path d="M132 62h56m-56 85h56" stroke="#DDEEFF" stroke-width="7"/><path d="m132 177 28 42 28-42Z" fill="#64748B" stroke="#2E5F98" stroke-width="7"/></g>`,
    ball:`<circle cx="160" cy="118" r="75" fill="#F7F7F7" stroke="#64748B" stroke-width="8"/><path d="M160 43q-28 32-12 54 24 16 40-5 23-24 47-10m-150 65q42-5 53-36 3-26-20-44m47 126q-17-39-3-58 21-26 55-16" fill="none" stroke="#4D83B5" stroke-width="8" stroke-linecap="round"/>`,
    briefcase:`<rect x="69" y="84" width="182" height="120" rx="13" fill="#737B86" stroke="#42474E" stroke-width="8"/><path d="M122 84V62q0-16 18-16h40q18 0 18 16v22" fill="none" stroke="#42474E" stroke-width="9"/><path d="M69 130h182m-106-7h30v22h-30Z" fill="#EBC58F" stroke="#42474E" stroke-width="7"/>`,
    'arrow-right':`<path d="M55 121h190m-72-67 72 67-72 67" fill="none" stroke="#3E83C1" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`,
    'arrow-left':`<path d="M265 121H75m72-67-72 67 72 67" fill="none" stroke="#3E83C1" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`,
    swim:`<path d="M46 162q37-35 74 0t74 0 80 0v39H46Z" fill="#58B6E7" stroke="#2879A8" stroke-width="7"/><circle cx="164" cy="68" r="24" fill="#F0C18C" stroke="#5F666F" stroke-width="6"/><path d="m150 96-43 39 51 13 45-28m-43-24 44 18" fill="none" stroke="#3B83B6" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`,
    hello:`<path d="M54 59h146q16 0 16 16v76q0 16-16 16h-63l-31 25v-25H54q-16 0-16-16V75q0-16 16-16Z" fill="#DDEEFF" stroke="#4C7FA9" stroke-width="8"/><path d="M82 108h86" stroke="#4C7FA9" stroke-width="8" stroke-linecap="round"/><path d="M117 143v-35" stroke="#4C7FA9" stroke-width="8" stroke-linecap="round"/>`,
    thanks:`<path d="M103 181q-34-34-34-83 0-23 22-23 18 0 25 18l5-38q4-24 25-20 19 4 15 26l-4 39 17-26q14-20 31-8 15 12 2 31l-24 42q-16 37-53 42Z" fill="#F0C18C" stroke="#606771" stroke-width="8"/><path d="M195 54q26-29 53-4 28 30-52 81-80-51-52-81 27-25 51 4Z" fill="#E987A5" stroke="#A64E6C" stroke-width="7"/>`,
    apology:`<path d="M160 42q-70 0-70 67 0 39 42 61v26h56v-26q42-22 42-61 0-67-70-67Z" fill="#E9D4B7" stroke="#69707B" stroke-width="8"/><path d="M130 109h60m-60 25h60" stroke="#69707B" stroke-width="8" stroke-linecap="round"/><path d="M147 161q13 12 26 0" fill="none" stroke="#69707B" stroke-width="6"/>`,
    goodbye:`<path d="M80 144q-11-60 44-60 35 0 37 37 3-39 36-37 49 0 43 57-3 36-81 77-77-38-79-74Z" fill="#C7DDF1" stroke="#517EA7" stroke-width="8"/><path d="M133 98q22 19 0 39m54-39q-22 19 0 39" fill="none" stroke="#517EA7" stroke-width="8" stroke-linecap="round"/>`,
    maze:`<rect x="65" y="44" width="190" height="156" rx="8" fill="#F7E7C2" stroke="#5E656E" stroke-width="8"/><path d="M97 74h46v31h-22v40h42v-18h33v41h26m-125-3H96v-21m67-88h54v29h-27v37m-66 47h-22" fill="none" stroke="#5E656E" stroke-width="9" stroke-linejoin="round"/>`,
    shield:`<path d="M160 31q46 27 88 26v66q-4 63-88 99-84-36-88-99V57q42 1 88-26Z" fill="#9BC7E8" stroke="#3F6C90" stroke-width="8"/><path d="m122 123 25 25 52-59" fill="none" stroke="#2F855A" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`,
    puzzle:`<path d="M66 65h65q-8 29 19 30 26 0 17-30h87v66q-30-8-30 18 0 25 30 17v66h-71q8-30-18-30-27 0-19 30H66v-71q29 8 29-18 0-25-29-17Z" fill="#A7CBE9" stroke="#416D96" stroke-width="8" stroke-linejoin="round"/>`,
    stamp:`<path d="M115 65q0-32 45-32t45 32v42h-90Z" fill="#A5B8CB" stroke="#52677A" stroke-width="8"/><rect x="92" y="108" width="136" height="47" rx="8" fill="#64748B" stroke="#334155" stroke-width="8"/><rect x="61" y="169" width="198" height="38" rx="8" fill="#F9E6A7" stroke="#986E29" stroke-width="8"/><path d="m121 188 22 10 48-22" fill="none" stroke="#348A5A" stroke-width="8" stroke-linecap="round"/>`,
    chain:`<g fill="none" stroke="#6488A8" stroke-width="18"><rect x="67" y="81" width="105" height="64" rx="32" transform="rotate(-25 119 113)"/><rect x="148" y="93" width="105" height="64" rx="32" transform="rotate(-25 200 125)"/></g>`,
    arrows:`<path d="M78 89h137m-42-42 42 42-42 42M242 157H105m42-42-42 42 42 42" fill="none" stroke="#4B8DBD" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`,
    scissors:`<circle cx="102" cy="160" r="28" fill="none" stroke="#64748B" stroke-width="9"/><circle cx="102" cy="81" r="28" fill="none" stroke="#64748B" stroke-width="9"/><path d="m124 96 124 91m-124-18 124-91" stroke="#64748B" stroke-width="10" stroke-linecap="round"/>`,
    eye:`<path d="M43 120q117-115 234 0-117 115-234 0Z" fill="#D8EDFA" stroke="#477B9B" stroke-width="8"/><circle cx="160" cy="120" r="43" fill="#6AA3C6" stroke="#477B9B" stroke-width="8"/><circle cx="160" cy="120" r="18" fill="#263F57"/>`,
    gear:`<circle cx="160" cy="120" r="53" fill="#BDD5E8" stroke="#456E8D" stroke-width="9"/><circle cx="160" cy="120" r="20" fill="#F8FAFC" stroke="#456E8D" stroke-width="8"/><path d="M160 38v25m0 115v25M78 120h25m115 0h25M102 62l18 18m80 80 18 18m0-116-18 18m-80 80-18 18" stroke="#456E8D" stroke-width="14" stroke-linecap="round"/>`,
    picture:`<rect x="57" y="40" width="206" height="160" rx="11" fill="#EAF5FF" stroke="#547F9F" stroke-width="8"/><circle cx="210" cy="81" r="17" fill="#F5C75F"/><path d="m75 178 54-58 38 35 37-43 42 66Z" fill="#81BD86" stroke="#4E8958" stroke-width="7" stroke-linejoin="round"/>`,
    tag:`<path d="M65 60h111l79 79-85 85-105-105Z" fill="#F5D9A2" stroke="#626972" stroke-width="8" stroke-linejoin="round"/><circle cx="112" cy="106" r="12" fill="#F8FAFC" stroke="#626972" stroke-width="7"/>`,
    domino:`<rect x="83" y="55" width="69" height="137" rx="8" transform="rotate(-14 83 55)" fill="#EAF3FC" stroke="#496E91" stroke-width="8"/><rect x="170" y="55" width="69" height="137" rx="8" transform="rotate(14 170 55)" fill="#F4DEAA" stroke="#5E656F" stroke-width="8"/><path d="M111 128h27m44 0h27" stroke="#496E91" stroke-width="7"/>`,
    sunrise:`<path d="M55 178h210" stroke="#64748B" stroke-width="8" stroke-linecap="round"/><path d="M91 178a69 69 0 0 1 138 0" fill="#F7CF68" stroke="#B17B2C" stroke-width="8"/><path d="M160 37v24m-77 9 17 17m120-17-17 17" stroke="#D89B3B" stroke-width="9" stroke-linecap="round"/>`,
    chart:`<path d="M63 196h194" stroke="#64748B" stroke-width="8"/><rect x="88" y="125" width="34" height="71" rx="6" fill="#7DB6DF"/><rect x="145" y="89" width="34" height="107" rx="6" fill="#74BE8A"/><rect x="202" y="53" width="34" height="143" rx="6" fill="#F1BC64"/>`,
    tools:`<path d="M75 82q25-44 68-15l-29 29 34 34-20 20-34-34-30 29q-29-44 11-63Zm78 69 18-18 82 82-18 18Z" fill="#94A3B8" stroke="#475569" stroke-width="8" stroke-linejoin="round"/>`,
    layers:`<path d="m160 43 104 48-104 48L56 91Z" fill="#A8CCE8" stroke="#4D7797" stroke-width="8"/><path d="m56 125 104 48 104-48m-208 35 104 48 104-48" fill="none" stroke="#4D7797" stroke-width="8" stroke-linejoin="round"/>`
  });
  for(let n=1;n<=5;n++)A['number-'+n]=`<circle cx="160" cy="120" r="72" fill="#EAF2FB" stroke="#4C78A6" stroke-width="8"/><text x="160" y="154" text-anchor="middle" font-size="104" font-weight="800" fill="#315D8A">${n}</text>`;
  const swatches={'color-red':'#EF4444','color-blue':'#3B82F6','color-green':'#22C55E','color-yellow':'#FACC15','color-black':'#1F2937','color-white':'#FFFFFF'};
  for(const [k,c] of Object.entries(swatches))A[k]=`<rect x="70" y="40" width="180" height="160" rx="25" fill="${c}" stroke="#64748B" stroke-width="8"/><path d="M91 65h45" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="10" stroke-linecap="round"/>`;
  A.chart=A.chart||`<path d="M63 196h194" stroke="#64748B" stroke-width="8"/><rect x="88" y="125" width="34" height="71" rx="6" fill="#7DB6DF"/><rect x="145" y="89" width="34" height="107" rx="6" fill="#74BE8A"/><rect x="202" y="53" width="34" height="143" rx="6" fill="#F1BC64"/>`;
  A.cloud=A.cloud||`<path d="M92 172h132a40 40 0 0 0 6-79 54 54 0 0 0-102-10 46 46 0 0 0-36 89Z" fill="#CBD5E1" stroke="#64748B" stroke-width="8" stroke-linejoin="round"/>`;
  A.tools=A.tools||`<path d="M75 82q25-44 68-15l-29 29 34 34-20 20-34-34-30 29q-29-44 11-63Zm78 69 18-18 82 82-18 18Z" fill="#94A3B8" stroke="#475569" stroke-width="8" stroke-linejoin="round"/>`;
  const EXTRA={
    chartUp:`<path d="M67 188h190" stroke="#64748B" stroke-width="8"/><path d="m83 163 42-44 36 20 69-76" fill="none" stroke="#22A06B" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M207 63h23v24" fill="none" stroke="#22A06B" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
    chartDown:`<path d="M67 188h190" stroke="#64748B" stroke-width="8"/><path d="m83 74 42 44 36-20 69 76" fill="none" stroke="#D65B5B" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M207 174h23v-24" fill="none" stroke="#D65B5B" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`
  };
  function svg(type,label){
    let art=A[type];if(type==='chart-up')art=EXTRA.chartUp;if(type==='chart-down')art=EXTRA.chartDown;
    if(!art)art=A.document;
    const bg={blue:'#EEF6FF',teal:'#E8FAF5',green:'#EDF8ED',orange:'#FFF5E3',red:'#FFF0EF',purple:'#F4F0FF',navy:'#EEF2F7',pink:'#FFF0F5'};
    const color=type==='wave'||type==='water'||type==='plane'||type==='train'||type==='laptop'?'blue':type==='fire'||type==='warning'||type==='siren'?'orange':type==='heart'||type==='angry'||type==='pill'?'pink':type==='tree'||type==='leaf'||type==='recycle'||type==='frog'?'green':type==='graduation'||type==='book'||type==='books'?'purple':'teal';
    return `<div class="st-picture-stage" role="img" aria-label="ภาพประกอบคำศัพท์"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240" aria-hidden="true"><defs><linearGradient id="pg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${bg[color]||'#EEF6FF'}"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient></defs><rect x="8" y="8" width="304" height="224" rx="28" fill="url(#pg)"/><circle cx="267" cy="46" r="13" fill="${COLORS[color]||COLORS.teal}" opacity=".13"/><circle cx="48" cy="197" r="20" fill="${COLORS[color]||COLORS.teal}" opacity=".1"/>${art}</svg></div>`;
  }
  const keys=Object.keys(MAP);
  try{if(typeof E==='object'&&E)keys.forEach(k=>{if(!E[k])E[k]='🖼️'});}catch(_){(window.TGAT1_ERR||Object)(_,'app')}
  window.STUDIO_PICTURE_BANK={
    version:window.TGAT1_VERSION.app,
    has(word){return Object.prototype.hasOwnProperty.call(MAP,String(word||'').trim().toLowerCase());},
    render(word){const key=String(word||'').trim().toLowerCase();return svg(MAP[key]||'document',key);},
    words(){return keys.slice();},
    count:keys.length,
    typeFor(word){return MAP[String(word||'').trim().toLowerCase()]||'document';},
    missingTypes:[...new Set(Object.values(MAP))].filter(t=>!A[t]&&t!=='chart-up'&&t!=='chart-down')
  };
})();


/* ===== 40 · 46-exam-diversity-v40-4.js ===== */
/* TGAT1 English Studio v40.6.7 — category-balanced exam selection and passage variety. */
(function(){
  'use strict';
  /* One consolidated selection policy. It does not create new questions; it only chooses/order existing ones. */
  const ORDER=['qr','short','long','tc','rc'];
  const shuffle=a=>{const x=(Array.isArray(a)?a:[]).slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
  const norm=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
  const catKey=q=>{const raw=norm(q&&(q.category||q.cat||q.section||q.type));const key=raw.replace(/[^a-z]/g,'');if(key==='qr'||key.startsWith('quick'))return'qr';if(key.includes('short'))return'short';if(key.includes('long'))return'long';if(key==='tc'||key.includes('textcompletion'))return'tc';if(key==='rc'||key.includes('reading'))return'rc';return raw;};
  const contextKey=q=>norm(q&&q.context)||('standalone:'+norm(q&&q.prompt));
  const promptKey=q=>norm(q&&q.prompt);
  function scoreCandidate(q,lastContext,lastPrompt,usedContexts,usedPrompts){
    const c=contextKey(q),p=promptKey(q);
    return (c!==lastContext?8:0)+(p!==lastPrompt?5:0)+(!usedContexts.has(c)?4:0)+(!usedPrompts.has(p)?2:0)+Math.random();
  }
  function chooseDiverse(pool,n){
    const src=shuffle((Array.isArray(pool)?pool:[]).filter(Boolean));
    const want=Math.max(0,Math.min(src.length,Math.floor(Number(n)||0)));
    if(!want)return[];
    if(want>=src.length)return diverseOrder(src);
    const cats=ORDER.filter(c=>src.some(q=>catKey(q)===c));
    if(!cats.length)return src.slice(0,want);
    const base=Math.floor(want/cats.length),extra=want%cats.length;
    const targets=Object.fromEntries(cats.map((c,i)=>[c,base+(i<extra?1:0)]));
    const chosen=[],used=new Set(),usedContexts=new Set(),usedPrompts=new Set();
    let lastContext='',lastPrompt='';
    for(const cat of cats){
      const need=targets[cat]||0;
      for(let slot=0;slot<need;slot++){
        const candidates=src.filter(q=>catKey(q)===cat&&!used.has(q.id));
        if(!candidates.length)continue;
        const best=candidates.map(q=>({q,s:scoreCandidate(q,lastContext,lastPrompt,usedContexts,usedPrompts)})).sort((a,b)=>b.s-a.s)[0].q;
        chosen.push(best);used.add(best.id);
        lastContext=contextKey(best);lastPrompt=promptKey(best);usedContexts.add(lastContext);usedPrompts.add(lastPrompt);
      }
    }
    while(chosen.length<want){
      const candidates=src.filter(q=>!used.has(q.id));if(!candidates.length)break;
      const best=candidates.map(q=>({q,s:scoreCandidate(q,lastContext,lastPrompt,usedContexts,usedPrompts)})).sort((a,b)=>b.s-a.s)[0].q;
      chosen.push(best);used.add(best.id);lastContext=contextKey(best);lastPrompt=promptKey(best);usedContexts.add(lastContext);usedPrompts.add(lastPrompt);
    }
    return shuffle(chosen);
  }
  function diverseOrder(pool){
    const src=shuffle((Array.isArray(pool)?pool:[]).filter(Boolean));
    const buckets=Object.fromEntries(ORDER.map(c=>[c,shuffle(src.filter(q=>catKey(q)===c))]));
    const out=[],usedContexts=new Set(),usedPrompts=new Set();
    let lastContext='',lastPrompt='',turn=0;
    while(out.length<src.length){
      let best=null,bestCat='',bestIndex=-1,bestScore=-Infinity;
      for(let step=0;step<ORDER.length;step++){
        const cat=ORDER[(turn+step)%ORDER.length],bucket=buckets[cat];
        if(!bucket.length)continue;
        for(let i=0;i<bucket.length;i++){
          const q=bucket[i],s=scoreCandidate(q,lastContext,lastPrompt,usedContexts,usedPrompts);
          if(s>bestScore){best=q;bestCat=cat;bestIndex=i;bestScore=s;}
        }
      }
      if(!best)break;
      buckets[bestCat].splice(bestIndex,1);
      const ck=contextKey(best),pk=promptKey(best);
      out.push(best);usedContexts.add(ck);usedPrompts.add(pk);lastContext=ck;lastPrompt=pk;turn=(ORDER.indexOf(bestCat)+1)%ORDER.length;
    }
    return out;
  }
  window.STUDIO_EXAM_CATEGORY_KEY=catKey;
  window.STUDIO_SELECT_DIVERSE_QUESTIONS=chooseDiverse;
  window.STUDIO_ORDER_DIVERSE_QUESTIONS=diverseOrder;
  if(typeof VLT_mixPool==='function')window.VLT_mixPool=function(n){return chooseDiverse(typeof VLT_BANK!=='undefined'?VLT_BANK:[],n||10);};
  if(typeof VLT_dailyPool==='function')window.VLT_dailyPool=function(){return chooseDiverse(typeof VLT_BANK!=='undefined'?VLT_BANK:[],10);};
  if(typeof VLT_startSprint==='function')window.VLT_startSprint=function(){
    if(typeof VLT_begin!=='function'||typeof VLT_BANK==='undefined')return;
    const qs=diverseOrder(VLT_BANK).map(q=>({...q,userAnswer:null}));
    VLT_begin({mode:'sprint',label:'สปรินต์ 90 วินาที',qs,index:0,answers:{},score:0,combo:0,deadline:Date.now()+90000,seconds:90,reviewOn:false});
  };
  if(typeof VLT_startReview==='function')window.VLT_startReview=function(){
    const ids=Object.keys(VLT_STATE&&VLT_STATE.missed||{}).filter(id=>VLT_STATE.missed[id]>0);
    if(!ids.length){if(typeof VLT_toast==='function')VLT_toast('ยังไม่มีข้อที่ตอบผิด ลองทำชุดฝึกก่อนนะ');return;}
    const pool=ids.map(VLT_get).filter(Boolean),qs=chooseDiverse(pool,20).map(q=>({...q,userAnswer:null}));
    VLT_begin({mode:'practice',label:'แก้มือข้อที่เคยผิด',qs,index:0,answers:{},score:0,combo:0,reviewOn:true});
  };
})();



/* ===== v40.6.7 consolidated quality + runtime hardening ===== */
(function(){
  'use strict';
  const CONTENT_VERSION=(window.TGAT1_VERSION&&window.TGAT1_VERSION.content)||'42.0.0';
  const clean=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
  const norm=v=>clean(v).toLocaleLowerCase('en-US').replace(/[“”‘’"']/g,'').replace(/\s+/g,' ');
  const bank=()=>Array.isArray(window.VLT_BANK)?window.VLT_BANK:[];
  const shuffle=a=>{const x=(Array.isArray(a)?a:[]).slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};

  // Hard content gate: malformed questions never enter normal practice flows.
  function contentGate(q){
    if(!q||!q.id||!clean(q.prompt))return false;
    const opts=Array.isArray(q.options)?q.options:[];
    const a=Number(q.answer);
    if(opts.length!==4||!Number.isInteger(a)||a<0||a>3||!clean(q.explanation))return false;
    if(new Set(opts.map(norm)).size!==4)return false;
    if(['short','long','tc','rc'].includes(q.category)&&!clean(q.context))return false;
    return true;
  }
  function eligible(pool){return (Array.isArray(pool)?pool:[]).filter(contentGate);}

  // Shuffle answer choices and remap the correct index every time a practice set is created.
  const PROMPT_VARIANTS=[
    'Choose the best completion for blank ($1).',
    'Which line fits blank ($1) most naturally?',
    'What should the speaker say in blank ($1)?',
    'Select the most appropriate sentence for blank ($1).',
    'Which response best completes blank ($1)?',
    'What is the best line to use for blank ($1)?'
  ];
  function diversifyPrompt(q){
    if(!q||!['short','long'].includes(q.category))return q;
    const p=clean(q.prompt);
    const m=p.match(/(?:what is the best completion for blank|choose the best completion for blank)\s*\((\d+)\)\??/i);
    if(!m)return q;
    const n=m[1],idx=String(q.id||'').split('').reduce((a,c)=>a+c.charCodeAt(0),0)%PROMPT_VARIANTS.length;
    return {...q,prompt:PROMPT_VARIANTS[idx].replace('$1',n)};
  }
  function prepare(q){
    const opts=Array.isArray(q&&q.options)?q.options:[];
    const a=Number(q&&q.answer);
    if(opts.length!==4||!Number.isInteger(a)||a<0||a>3)return null;
    const pairs=opts.map((text,i)=>({text,correct:i===a}));
    for(let i=pairs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pairs[i],pairs[j]]=[pairs[j],pairs[i]];}
    const out=diversifyPrompt(q);
    return {...out,options:pairs.map(x=>x.text),answer:pairs.findIndex(x=>x.correct),userAnswer:null,contentVersion:CONTENT_VERSION};
  }
  function prepareList(qs){return (Array.isArray(qs)?qs:[]).map(prepare).filter(Boolean);}
  function rcType(q){
    const p=norm(q&&q.prompt);
    if(/main idea|mainly about|central idea/i.test(p))return'main-idea';
    if(/infer|inferred|follows logically|suggest/i.test(p))return'inference';
    if(/purpose|why does the author/i.test(p))return'purpose';
    if(/refer|this word|this phrase/i.test(p))return'reference';
    if(/closest in meaning|meaning of/i.test(p))return'vocabulary';
    if(/attitude|tone/i.test(p))return'attitude';
    if(/compare|contrast|difference/i.test(p))return'compare-contrast';
    if(/cause|reason|result|effect/i.test(p))return'cause-effect';
    if(/sentence.*mean|meaning.*sentence/i.test(p))return'sentence-meaning';
    if(/what|which|according to|states|mentions/i.test(p))return'detail';
    return'other';
  }
  function chooseRC(pool,n){
    const src=shuffle(pool),out=[],used=new Set(),types=new Set();
    const ranked=src.slice().sort((a,b)=>{
      const ad=rcType(a)==='detail'?1:0,bd=rcType(b)==='detail'?1:0;return ad-bd+Math.random()*.1;
    });
    for(const q of ranked){if(out.length>=n)break;const t=rcType(q);if(t!=='detail'&&!types.has(t)){out.push(q);used.add(q.id);types.add(t);}}
    for(const q of ranked){if(out.length>=n)break;if(used.has(q.id))continue;out.push(q);used.add(q.id);}
    return shuffle(out);
  }
  function beginPractice(qs,label,extra={}){
    const ready=prepareList(qs);
    if(!ready.length||typeof window.VLT_begin!=='function')return false;
    window.VLT_begin({mode:'practice',label,qs:ready,index:0,answers:{},score:0,combo:0,reviewOn:false,...extra});
    return true;
  }

  // Fix the last 40.6.4 override that bypassed option randomization.
  window.VLT_startCategory=function(cat){
    const pool=eligible(bank().filter(q=>q.category===cat));
    const recent=typeof window.STUDIO_IS_RECENT_QUESTION==='function'?pool.filter(q=>!window.STUDIO_IS_RECENT_QUESTION(q.id)):pool;
    const source=recent.length>=10?recent:pool;
    const qs=cat==='rc'?chooseRC(source,10):shuffle(source).slice(0,10);
    qs.forEach(q=>window.STUDIO_REMEMBER_QUESTION?.(q));
    return beginPractice(qs,(typeof VLT_CATS!=='undefined'?VLT_CATS:[]).find(x=>x[0]===cat)?.[1]||cat,{coachMeta:{category:cat,createdAt:Date.now()}});
  };
  window.VLT_startQuick=function(){
    const pool=eligible(bank());
    const qs=typeof window.STUDIO_SELECT_DIVERSE_QUESTIONS==='function'?window.STUDIO_SELECT_DIVERSE_QUESTIONS(pool,10):shuffle(pool).slice(0,10);
    return beginPractice(qs,'สุ่ม 10 ข้อ');
  };
  window.VLT_startDaily=function(){
    const pool=eligible(bank());
    const qs=typeof window.STUDIO_SELECT_DIVERSE_QUESTIONS==='function'?window.STUDIO_SELECT_DIVERSE_QUESTIONS(pool,10):shuffle(pool).slice(0,10);
    return beginPractice(qs,'ภารกิจประจำวัน',{mode:'daily'});
  };
  window.VLT_startFavorites=function(){
    const ids=typeof VLT_STATE!=='undefined'&&Array.isArray(VLT_STATE.favorites)?VLT_STATE.favorites:[];
    const qs=eligible(ids.map(id=>typeof VLT_get==='function'?VLT_get(id):null).filter(Boolean));
    if(!qs.length){if(typeof VLT_toast==='function')VLT_toast('กด ♡ ระหว่างทำข้อสอบเพื่อเก็บข้อโปรดก่อนนะ');return false;}
    return beginPractice(shuffle(qs),'ข้อโปรดของฉัน');
  };
  window.VLT_startSprint=function(){
    const pool=eligible(bank());
    const qs=prepareList(typeof window.STUDIO_ORDER_DIVERSE_QUESTIONS==='function'?window.STUDIO_ORDER_DIVERSE_QUESTIONS(pool):shuffle(pool));
    if(!qs.length)return false;
    VLT_begin({mode:'sprint',label:'สปรินต์ 90 วินาที',qs,index:0,answers:{},score:0,combo:0,deadline:Date.now()+90000,seconds:90,reviewOn:false});
    return true;
  };

  // Review uses the historical snapshot, then applies the same answer-position protection.
  const snap=q=>q?{id:q.id,set:q.set,category:q.category,kind:q.kind,section:q.section,prompt:q.prompt,context:q.context,options:Array.isArray(q.options)?q.options.slice():[],answer:q.answer,explanation:q.explanation,hint:q.hint,topic:q.topic,difficulty:q.difficulty,contentVersion:q.contentVersion||CONTENT_VERSION,snapshotAt:Date.now()}:null;
  window.STUDIO_SNAPSHOT_MISSED=function(q){
    if(!q||typeof VLT_STATE==='undefined')return;
    VLT_STATE.missedMeta=VLT_STATE.missedMeta||{};
    if(!VLT_STATE.missedMeta[q.id])VLT_STATE.missedMeta[q.id]=snap(q);
  };
  window.STUDIO_HISTORICAL_QUESTION=function(id){
    const m=VLT_STATE&&VLT_STATE.missedMeta&&VLT_STATE.missedMeta[id];
    return m||(typeof VLT_get==='function'?VLT_get(id):null);
  };
  const oldRecord=typeof VLT_record==='function'?VLT_record:null;
  if(oldRecord&&!oldRecord.__v4064){
    const fn=function(q,ok,saveNow){if(!ok)window.STUDIO_SNAPSHOT_MISSED(q);return oldRecord(q,ok,saveNow);};
    fn.__v4064=true;window.VLT_record=fn;
  }
  window.VLT_startReview=function(){
    const ids=Object.keys(VLT_STATE&&VLT_STATE.missed||{}).filter(id=>VLT_STATE.missed[id]>0);
    if(!ids.length){if(typeof VLT_toast==='function')VLT_toast('ยังไม่มีข้อที่ตอบผิด ลองทำชุดฝึกก่อนนะ');return false;}
    const qs=shuffle(ids.map(id=>window.STUDIO_HISTORICAL_QUESTION(id)).filter(contentGate)).slice(0,20);
    return beginPractice(qs,'แก้มือข้อที่เคยผิด',{reviewOn:true});
  };
  window.VLT_retryWrong=function(){
    const r=VLT_RESULT;if(!r)return false;
    const wrong=r.scored.filter(q=>q.userAnswer!==q.answer).map(q=>typeof VLT_get==='function'?VLT_get(q.id):q).filter(contentGate);
    if(!wrong.length)return VLT_home();
    return beginPractice(shuffle(wrong),'แก้มือข้อที่ผิด',{reviewOn:true});
  };
  const oldRetry=window.VLT_retry;
  if(typeof oldRetry==='function'&&!oldRetry.__v4064){
    const fn=function(){
      const r=VLT_RESULT;if(!r)return VLT_home();
      if(r.mode==='mock')return VLT_startMock(r.setNo||1);
      if(r.mode==='daily')return VLT_startDaily();
      if(r.mode==='sprint')return VLT_startSprint();
      if(r.scored.length){const qs=r.scored.map(q=>typeof VLT_get==='function'?VLT_get(q.id):q).filter(contentGate);return beginPractice(shuffle(qs),'เล่นซ้ำ');}
      return VLT_startQuick();
    };
    fn.__v4064=true;window.VLT_retry=fn;
  }

  window.STUDIO_CONTENT_GATE_4064=Object.freeze({
    version:CONTENT_VERSION,
    check:contentGate,
    eligibleCount:()=>eligible(bank()).length,
    excludedCount:()=>bank().length-eligible(bank()).length,
    answerDistribution:()=>{const c=[0,0,0,0];eligible(bank()).forEach(q=>{c[q.answer]++});return {A:c[0],B:c[1],C:c[2],D:c[3],total:c.reduce((a,b)=>a+b,0)};},
    rcQuestionTypes:()=>{const rows=eligible(bank()).filter(q=>q.category==='rc'),out={};for(const q of rows){const p=norm(q.prompt);let t='other';if(/main idea|mainly about|central idea/i.test(p))t='main-idea';else if(/infer|inferred|follows logically|suggest/i.test(p))t='inference';else if(/purpose|why does the author/i.test(p))t='purpose';else if(/refer|this word|this phrase/i.test(p))t='reference';else if(/closest in meaning|meaning of/i.test(p))t='vocabulary';else if(/attitude|tone/i.test(p))t='attitude';else if(/compare|contrast|difference/i.test(p))t='compare-contrast';else if(/cause|reason|result|effect/i.test(p))t='cause-effect';else if(/sentence.*mean|meaning.*sentence/i.test(p))t='sentence-meaning';else if(/what|which|according to|states|mentions/i.test(p))t='detail';out[t]=(out[t]||0)+1;}return out;}
  });
  window.STUDIO_QUALITY_4064={version:CONTENT_VERSION,rcNewPassages:30,conversationCompletionized:400,tcReviewed:20,qrLengthGuard:true,historicalMissSnapshots:true,answerPositionRandomized:true,contentGate:true,rcTypeAudit:true,blankTargetEvidence:true,shortAnswerTemplatesResolved:true,longBlankLabelsUnique:true,qrSuffixRepairs:205};
})();

/* ===== 41 · external-link offline notice (v40.7.27) ===== */
(function(){
  'use strict';
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest?e.target.closest('a[href^="http"]'):null;
    if(!a||navigator.onLine!==false)return;
    e.preventDefault();
    var msg='ตอนนี้ออฟไลน์ — ลิงก์นี้ (พจนานุกรม/ออกเสียง/ค้นรูป/myTCAS) ใช้ได้เมื่อมีอินเทอร์เน็ต';
    if(typeof window.studioToast==='function')window.studioToast(msg);else if(window.TGAT1Stable&&window.TGAT1Stable.safeToast)window.TGAT1Stable.safeToast(msg);
  },true);
})();
/* v40.7.10 — ป๊อปอัปในแอปแทน confirm() ตอนส่งข้อสอบจำลอง */
function VLT_confirmFinish(miss){/* v48.38.5 — กัน modal ซ้อน: ปุ่ม "ส่งข้อสอบ" ใหม่กับปุ่มข้อสุดท้ายเรียกฟังก์ชันเดียวกันได้ ถ้ากดรัว/กดทั้งสองปุ่ม ต้องเหลือ modal อันเดียว */if(document.getElementById('studioModal'))return;studioModal(`<div class="st-eyebrow">ส่งข้อสอบ</div><h2 style="font-size:22px;margin:6px 0 8px">${miss?'ยังไม่ได้ตอบ '+miss+' ข้อ':'ตอบครบทุกข้อแล้ว'}</h2><p class="st-subtitle">${miss?'ต้องการส่งข้อสอบตอนนี้ หรือกลับไปทำข้อที่เหลือ':'ส่งข้อสอบเพื่อดูผลและเฉลยทั้งหมด'}</p><p class="st-subtitle" style="font-size:12.5px;opacity:.85;margin-top:6px">คะแนนเต็ม 100 = Speaking 50 + Reading 50 (ไม่ได้คิดจากจำนวนข้อ)</p><div class="st-inline u-mt-16"><button class="st-btn" data-act="call" data-fn="VLT_finish">ส่งข้อสอบ</button><button class="st-btn secondary" data-act="call" data-fn="studioCloseModal">กลับไปทำต่อ</button></div>`)}

/* v40.7.11 — TGConfirm: ป๊อปอัปยืนยันในแอป คืน Promise<boolean> แทน confirm() */
let activeTGConfirmCancel=null;
function TGConfirm(msg,opts){
  const o=opts||{};
  const value=(v,fallback)=>v==null||v===''?fallback:String(v);
  const previouslyFocused=document.activeElement;
  return new Promise(resolve=>{
    // A second confirmation replaces the first one; resolve the previous promise as cancelled.
    studioCloseModal();
    const modal=document.createElement('div');
    modal.className='st-modal';
    modal.id='studioModal';
    const box=document.createElement('div');
    box.className='st-modal-box';
    box.setAttribute('role','dialog');
    box.setAttribute('aria-modal','true');
    box.setAttribute('aria-labelledby','tgcTitle');
    const close=document.createElement('button');
    close.type='button';
    close.className='st-modal-close';
    close.setAttribute('aria-label','ปิดหน้าต่าง');
    close.textContent='✕';
    const eyebrow=document.createElement('div');
    eyebrow.className='st-eyebrow';
    eyebrow.textContent=value(o.eyebrow,'ยืนยัน');
    const title=document.createElement('h2');
    title.id='tgcTitle';
    title.style.cssText='font-size:20px;margin:6px 0 8px';
    title.textContent=value(o.title,'ดำเนินการต่อหรือไม่?');
    const message=document.createElement('p');
    message.className='st-subtitle';
    message.textContent=value(msg,'');
    const actions=document.createElement('div');
    actions.className='st-inline';
    actions.style.marginTop='16px';
    const ok=document.createElement('button');
    ok.type='button';
    ok.className='st-btn';
    ok.textContent=value(o.ok,'ยืนยัน');
    const cancel=document.createElement('button');
    cancel.type='button';
    cancel.className='st-btn secondary';
    cancel.textContent=value(o.cancel,'ยกเลิก');
    actions.append(ok,cancel);
    box.append(close,eyebrow,title,message,actions);
    modal.appendChild(box);
    let done=false;
    const focusable=()=>[close,ok,cancel].filter(el=>el.isConnected&&!el.disabled);
    const onKeyDown=event=>{
      if(event.key==='Escape'){event.preventDefault();finish(false);return;}
      if(event.key!=='Tab')return;
      const list=focusable();if(!list.length)return;
      const first=list[0],last=list[list.length-1];
      if(event.shiftKey&&(document.activeElement===first||!box.contains(document.activeElement))){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&(document.activeElement===last||!box.contains(document.activeElement))){event.preventDefault();first.focus();}
    };
    const finish=result=>{
      if(done)return;
      done=true;
      if(activeTGConfirmCancel===cancelActive)activeTGConfirmCancel=null;
      document.removeEventListener('keydown',onKeyDown,true);
      modal.remove();
      if(previouslyFocused&&previouslyFocused.isConnected&&typeof previouslyFocused.focus==='function')previouslyFocused.focus({preventScroll:true});
      resolve(result);
    };
    const cancelActive=()=>finish(false);
    activeTGConfirmCancel=cancelActive;
    close.addEventListener('click',cancelActive);
    cancel.addEventListener('click',cancelActive);
    ok.addEventListener('click',()=>finish(true));
    modal.addEventListener('click',event=>{if(event.target===modal)cancelActive()});
    document.body.appendChild(modal);
    document.addEventListener('keydown',onKeyDown,true);
    ok.focus();
  });
}


/* v40.7.12 — TG_summary: หน้าสรุปผลกลางสำหรับทุกเกมและโหมดฝึก */
function TG_summary(o){const safe=s=>typeof window.studioEsc==='function'?window.studioEsc(String(s??'')):String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const chips=(o.chips||[]).map(c=>`<span class="tg-sum-chip">${safe(c)}</span>`).join('');return `<section class="tg-sum"><div class="tg-sum-kicker">${safe(o.kicker||'ผลการฝึก')}</div><div class="tg-sum-score">${safe(o.score)}${o.total!=null?`<span>/${safe(o.total)}</span>`:''}</div>${o.pct!=null?`<div class="tg-sum-pct">${safe(o.pct)}%</div>`:''}${o.msg?`<p class="tg-sum-msg">${safe(o.msg)}</p>`:''}${o.note?`<p class="tg-sum-note">${safe(o.note)}</p>`:''}${chips?`<div class="tg-sum-chips">${chips}</div>`:''}${o.actions?`<div class="tg-sum-actions">${o.actions}</div>`:''}</section>`;}

/* v40.7.27 — consolidated page extension dispatchers. Feature layers register decorators instead of wrapping the same page function repeatedly. */
(function(){
  const install=(name,baseKey,hooksKey)=>{
    const base=window[baseKey],hooks=window[hooksKey];
    if(typeof base!=='function'||!Array.isArray(hooks))return;
    window[name]=function(){
      const result=base.apply(this,arguments);
      for(const hook of hooks){try{hook.apply(this,arguments)}catch(error){console.error('TGAT1 page hook failed:',name,error)}}
      return result;
    };
  };
  install('studioHome','__TGAT1_HOME_BASE__','__TGAT1_HOME_HOOKS__');
  install('studioAnalytics','__TGAT1_ANALYTICS_BASE__','__TGAT1_ANALYTICS_HOOKS__');
  /* v48.29.0: หมายเหตุท้ายหน้า (st-footer-note) เดิมถูกวางไว้กลางหน้า เพราะส่วนที่เหลือ
     ของหน้าถูกเพิ่มทีหลังด้วย analytics hook -> ผู้ใช้เห็น "ท้ายหน้า" โผล่ก่อนเนื้อหาอีก 5 ส่วน
     ย้ายไปต่อท้ายสุดจริงหลัง hook ทั้งหมดทำงานเสร็จ (idempotent: ย้ายได้แม้ถูกเรียกซ้ำ) */
  (function studioAnalyticsFooterLast(){
    const base=window.__TGAT1_ANALYTICS_BASE__;
    if(typeof base!=='function')return;
    const TEXT='หมายเหตุ: กราฟไม่สร้างข้อมูลย้อนหลังให้เอง แสดงเฉพาะข้อมูลกิจกรรมและชุดจำลองที่แอปบันทึกได้ในเบราว์เซอร์นี้';
    window.studioAnalytics=function(){
      const result=base.apply(this,arguments);
      for(const hook of (window.__TGAT1_ANALYTICS_HOOKS__||[])){
        try{hook.apply(this,arguments)}catch(error){console.error('TGAT1 page hook failed: studioAnalytics',error)}
      }
      try{
        const app=document.getElementById('app');
        if(app){
          let note=app.querySelector(':scope > .st-footer-note');
          if(!note){
            note=document.createElement('p');
            note.className='st-footer-note st-screen-in';
            note.textContent=TEXT;
            app.appendChild(note);
          }
          /* hook บางตัว append ต่อท้ายแบบ async (setTimeout/rAF) จึงย้ายซ้ำอีกครั้ง
             หลัง paint รอบถัดไป — idempotent และไม่กระทบกรณีที่อยู่ท้ายอยู่แล้ว */
          const putLast=()=>{try{const a=document.getElementById('app');
            if(a&&a.lastElementChild!==note&&note.isConnected)a.appendChild(note)}catch(_){}};
          putLast();
          if(typeof requestAnimationFrame==='function')requestAnimationFrame(putLast);
          setTimeout(putLast,0);setTimeout(putLast,120);
        }
      }catch(_){}
      return result;
    };
  })();
  install('studioGame','__TGAT1_GAME_BASE__','__TGAT1_GAME_HOOKS__');
  install('studioSettings','__TGAT1_SETTINGS_BASE__','__TGAT1_SETTINGS_HOOKS__');
  const vocabBase=window.__TGAT1_VOCAB_BASE__,vocabHooks=window.__TGAT1_VOCAB_HOOKS__,vocabPre=window.__TGAT1_VOCAB_PRE_HOOKS__;
  if(typeof vocabBase==='function'&&Array.isArray(vocabHooks))window.studioVocabulary=function(){
    for(const hook of (Array.isArray(vocabPre)?vocabPre:[])){try{const out=hook.apply(this,arguments);if(out&&out.handled)return out.value}catch(error){console.error('TGAT1 vocabulary pre-hook failed',error)}}
    const result=vocabBase.apply(this,arguments);
    for(const hook of vocabHooks){try{hook.apply(this,arguments)}catch(error){console.error('TGAT1 vocabulary hook failed',error)}}
    return result;
  };
  if(typeof STUDIO_PAGE!=='undefined'&&STUDIO_PAGE==='home')try{window.studioHome()}catch(error){console.error('TGAT1 home render failed',error)}
})();


/* v40.7.27 — keyboard accessibility safeguards for dynamically rendered controls. */
(function(){
  'use strict';
  const namedIcons=new Map([['✕','ปิด'],['×','ปิด'],['⌂','หน้าหลัก'],['▤','คลังคำศัพท์'],['✎','ศูนย์สอบ'],['¶','Reading Trainer'],['✦','เกมฝึกทักษะ'],['◎','โปรไฟล์'],['◷','สถิติ'],['⚙','ตั้งค่า'],['＋','เพิ่ม'],['−','ลด'],['←','ย้อนกลับ'],['→','ถัดไป'],['🔊','ฟังเสียง']]);
  const enhanced=new WeakSet();
  function enhance(root){
    const nodes=[];if(root&&root.nodeType===1)nodes.push(root);if(root&&root.querySelectorAll)nodes.push(...root.querySelectorAll('button,[onclick]'));
    nodes.forEach(el=>{
      if(el.tagName==='BUTTON'){if(!el.hasAttribute('aria-label')&&!el.hasAttribute('aria-labelledby')&&!el.hasAttribute('title')){const text=(el.innerText||el.textContent||'').replace(/\s+/g,' ').trim();if(namedIcons.has(text))el.setAttribute('aria-label',namedIcons.get(text));}return;}
      if(!el.hasAttribute('onclick')||enhanced.has(el)||el.matches('a,input,select,textarea,[role]')||el.querySelector('button,a,input,select,textarea'))return;
      const text=(el.innerText||el.textContent||'').replace(/\s+/g,' ').trim();if(!text)return;
      enhanced.add(el);el.setAttribute('role','button');if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','0');if(!el.hasAttribute('aria-label')&&!el.hasAttribute('aria-labelledby'))el.setAttribute('aria-label',text.slice(0,120));
      el.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();el.click();}});
    });
  }
  enhance(document.body);if(window.TGAT1RenderBus&&window.TGAT1RenderBus.onBody)window.TGAT1RenderBus.onBody(()=>enhance(document.body));
  window.TGAT1Accessibility={enhance,version:window.TGAT1_VERSION.app};
})();

/* v40.7.32 fix: late overrides of these entry points skipped the lazy question-bank loader,
   so on a fresh launch (before the Exam page was opened) the buttons did nothing. */
(function(){
  'use strict';
  ['VLT_startDaily','VLT_startQuick','VLT_startSprint','VLT_startCategory','VLT_startReview','VLT_startFavorites'].forEach(function(name){
    var fn=window[name];
    if(typeof fn!=='function'||fn.__tgat1NeedsBank)return;
    var wrapped=function(){
      var self=this,args=arguments;
      if(typeof VLT_BANK!=='undefined'&&VLT_BANK.length)return fn.apply(self,args);
      if(typeof VLT_ensureBank!=='function')return fn.apply(self,args);
      VLT_ensureBank().then(function(){fn.apply(self,args)}).catch(function(e){
        try{(window.studioToast||window.VLT_toast||function(){})(e&&e.message||'โหลดคลังข้อสอบไม่สำเร็จ')}catch(_){(window.TGAT1_ERR||Object)(_,'app')}
      });
    };
    wrapped.__tgat1NeedsBank=true;
    window[name]=wrapped;
  });
})();

/* v40.7.32: more entry points that read the lazily loaded question bank. Without the bank
   they showed misleading messages on a fresh launch ("ยังไม่พบคลังข้อสอบ",
   "หมวดนี้ยังไม่มีข้อผิด") instead of loading it first. */
(function(){
  'use strict';
  function needsBank(owner,name){
    var fn=owner&&owner[name];
    if(typeof fn!=='function'||fn.__tgat1NeedsBank)return;
    var wrapped=function(){
      var self=this,args=arguments;
      if(typeof VLT_BANK!=='undefined'&&VLT_BANK.length)return fn.apply(self,args);
      if(typeof VLT_ensureBank!=='function')return fn.apply(self,args);
      VLT_ensureBank().then(function(){fn.apply(self,args)}).catch(function(e){
        try{(window.studioToast||window.VLT_toast||function(){})(e&&e.message||'โหลดคลังข้อสอบไม่สำเร็จ')}catch(_){(window.TGAT1_ERR||Object)(_,'app')}
      });
    };
    wrapped.__tgat1NeedsBank=true;
    try{owner[name]=wrapped}catch(_){(window.TGAT1_ERR||Object)(_,'app')}
  }
  needsBank(window.TGAT1Adaptive,'start');
  needsBank(window.TGAT1LearningCoach,'startMicro');
  needsBank(window,'V14_startCategoryReview');
  needsBank(window,'VLT_startRandomMock');
})();

/* v40.7.32: the Analytics page stacked ~8 internal QA/engineering panels between the
   student's own statistics. They are kept, but moved into one collapsed section at the
   end so students see their progress first. */
(function(){
  'use strict';
  var DEV=/^(QUESTION QUALITY AUDIT|TRUST & QUALITY CENTER|CONTENT EVIDENCE|DEEP QUALITY AUDIT|DEEP QA|LEARNING QUALITY|PRODUCTION HARDENING|COMPLETE LEARNING HARDENING)$/;
  var queued=false;
  function group(){
    queued=false;
    var app=document.getElementById('app');
    if(!app||typeof STUDIO_PAGE==='undefined'||STUDIO_PAGE!=='analytics')return;
    var panels=[];
    function isDev(eb){return DEV.test(String(eb.textContent||'').trim())}
    function hasStudent(node){return [].some.call(node.querySelectorAll('.st-eyebrow'),function(e){return !isDev(e)})}
    app.querySelectorAll('.st-eyebrow').forEach(function(eb){
      if(!isDev(eb)||eb.closest('#tgDevPanels'))return;
      // Largest ancestor below #app that holds only QA panels; a wrapper that also holds a
      // student section (e.g. the wrong-answer notebook) stays where it is.
      var el=eb;while(el.parentElement&&el.parentElement!==app&&!hasStudent(el.parentElement))el=el.parentElement;
      if(el===eb)el=eb.parentElement||eb;
      if(panels.indexOf(el)<0)panels.push(el);
    });
    if(!panels.length)return;
    var box=app.querySelector('#tgDevPanels');
    if(!box){
      box=document.createElement('details');box.id='tgDevPanels';box.className='st-card tg-dev-panels';
      box.innerHTML='<summary><b>ข้อมูลตรวจคุณภาพคลังข้อสอบและระบบ</b><small>สำหรับผู้สอนหรือผู้พัฒนา · ไม่มีผลต่อคะแนนของคุณ</small></summary><div class="tg-dev-panels-body"></div>';
    }
    var body=box.querySelector('.tg-dev-panels-body');
    panels.forEach(function(p){body.appendChild(p)});
    if(box.parentElement!==app||app.lastElementChild!==box)app.appendChild(box);
  }
  function schedule(){if(queued)return;queued=true;requestAnimationFrame(group)}
  function start(){if(window.TGAT1RenderBus&&window.TGAT1RenderBus.on)window.TGAT1RenderBus.on(schedule);schedule()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();


/* ===== v40.9.0 content audit (detection only; it never edits content) =====
   Flags patterns that automated checks can see. A flag is a reason to review an item, not proof
   that the item is wrong, and an item without flags has not been validated by a person. */
(function(){
  'use strict';
  const t=v=>String(v==null?'':v).replace(/\s+/g,' ').trim();
  const WRAPPER=/^(รายงานแสดงให้เห็นว่าผู้คนสามารถ.+ได้ในสถานการณ์ทั่วไป|รายงานให้ข้อมูลที่เป็นประโยชน์เกี่ยวกับ.+)$/;
  const GENERIC_DISTRACTOR=/^(A completely unrelated (event|object)|To make the project more expensive without testing it|To avoid collecting any evidence|To replace the original goal with an unrelated activity|A rule that must always be followed in every situation|A result that cannot be changed once it is recorded)/i;
  function skeleton(sentence,word){
    let s=t(sentence);if(word)s=s.replace(new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'ig'),'X');
    const w=s.split(' ');return w.slice(0,4).join(' ')+' … '+w.slice(-3).join(' ');
  }
  function vocabulary(){
    const words=(window.STUDIO_DATA&&Array.isArray(STUDIO_DATA.words))?STUDIO_DATA.words:[];
    const frames=new Map();let wrappers=0,senses=0,placeholderTranslations=0;
    words.forEach(w=>{
      if(WRAPPER.test(t(w.th)))wrappers++;
      let list=null;try{list=Array.isArray(w.senses)?w.senses:null}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
      (list||[]).forEach(s=>{senses++;if(WRAPPER.test(t(s.meaning)))wrappers++;if(WRAPPER.test(t(s.translation))&&!/^The report provides useful information about/i.test(t(s.example)))placeholderTranslations++;const k=skeleton(s.example,w.w);frames.set(k,(frames.get(k)||0)+1)});
    });
    const repeated=[...frames.entries()].filter(([,n])=>n>=20).sort((a,b)=>b[1]-a[1]);
    return {words:words.length,sensesChecked:senses,placeholderMeanings:wrappers,mismatchedPlaceholderTranslations:placeholderTranslations,
      repeatedSentenceFrames:repeated.length,examplesInRepeatedFrames:repeated.reduce((a,[,n])=>a+n,0),topFrames:repeated.slice(0,8).map(([f,n])=>({frame:f,count:n}))};
  }
  function bankAudit(bank){
    const out={items:bank.length,structuralCue:[],keyLengthOutlier:[],fragmentKey:[],genericDistractor:[],nearDuplicate:[],answerPosition:{}};
    const seen=new Map();
    bank.forEach(q=>{
      const o=(q.options||[]).map(t),a=Number(q.answer);if(o.length!==4||!(a>=0&&a<4))return;
      const pos=out.answerPosition[q.category]||(out.answerPosition[q.category]=[0,0,0,0]);pos[a]++;
      const end=s=>{const c=s.slice(-1);return /[?.!,]/.test(c)?c:''};const others=o.filter((_,i)=>i!==a);
      // the key is the only option whose final punctuation differs (e.g. the only question)
      if(others.every(s=>end(s)!==end(o[a]))&&new Set(others.map(end)).size===1&&(end(o[a])||end(others[0])))out.structuralCue.push(q.id);
      const len=s=>s.split(' ').length,mx=Math.max(...others.map(len));
      if(len(o[a])>=Math.max(6,mx*1.8))out.keyLengthOutlier.push(q.id);
      if(['short','long'].includes(q.category)){const body=s=>s.replace(/^[A-Z][a-z]+:\s*/,'');if(len(body(o[a]))<=2&&others.every(s=>len(body(s))>=4))out.fragmentKey.push(q.id)}
      if(others.some(s=>GENERIC_DISTRACTOR.test(s)))out.genericDistractor.push(q.id);
      const k=(t(q.prompt)+'|'+t(q.context)+'|'+o.slice().sort().join('|')).toLowerCase();
      if(seen.has(k))out.nearDuplicate.push([seen.get(k),q.id]);else seen.set(k,q.id);
    });
    out.answerPositionBias=Object.entries(out.answerPosition).filter(([,p])=>{const n=p.reduce((x,y)=>x+y,0);return n>=20&&Math.max(...p)/n>0.4}).map(([c,p])=>({category:c,positions:p}));
    ['structuralCue','keyLengthOutlier','fragmentKey','genericDistractor','nearDuplicate'].forEach(k=>{out[k+'Count']=out[k].length;out[k]=out[k].slice(0,25)});
    return out;
  }
  function readingLab(){
    const pk=(window.__TGAT1_DATA&&window.__TGAT1_DATA.pack)||{};const pos=[0,0,0,0];
    try{[...(pk.textCompletion||[]),...(pk.readingComprehension||[])].forEach(it=>(it.questions||[]).forEach(q=>{if(q.answer>=0&&q.answer<4)pos[q.answer]++}))}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
    return {answerPositions:pos};
  }
  async function run(){
    if(window.TGAT1LazySenses&&typeof TGAT1LazySenses.ensure==='function'){try{await TGAT1LazySenses.ensure()}catch(e){(window.TGAT1_ERR||Object)(e,'app')}}
    let bank=Array.isArray(window.VLT_BANK)?window.VLT_BANK:[];
    if(!bank.length&&typeof window.VLT_ensureBank==='function'){try{await window.VLT_ensureBank();bank=window.VLT_BANK||[]}catch(e){(window.TGAT1_ERR||Object)(e,'app')}}
    return {version:window.TGAT1_VERSION.content,checkedAt:new Date().toISOString(),vocabulary:vocabulary(),bank:bankAudit(bank),readingLab:readingLab(),
      note:'Automated detection only. Flagged items need human review; unflagged items are not certified correct.'};
  }
  window.TGAT1_CONTENT_AUDIT_V408=Object.freeze({run,bankAudit,vocabulary});
})();

/* ===== v42.0.0 TGAT1 Vocabulary Lab: bank-linked lexical practice + SRS ===== */
(function(){
 'use strict';
 // v48.40.2: Read STUDIO_DATA.words dynamically (never capture the empty boot-time [] reference before lazy data-vocab.js loads).
 const W=window;
 const getCore=()=>Array.isArray(STUDIO_DATA&&STUDIO_DATA.words)?STUDIO_DATA.words:[];
 const norm=s=>String(s||'').toLowerCase().replace(/[“”‘’]/g,"'").replace(/[^a-z0-9]+/g,' ').trim();
 // v42.0.0 fix: meanings are Thai, so compare them with a Unicode-aware key. The ASCII-only norm() above
 // reduced every Thai gloss to '' and left only English-tainted glosses as distractors (answer always guessable).
 const meaningKey=s=>String(s||'').normalize('NFC').toLowerCase().replace(/[“”‘’]/g,"'").replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
 const thaiBad=/ใช้บอกลักษณะหรือการกระทำทั่วไป|ในบริบทของข้อมูลหรือการศึกษา|ในบริบทของคนและการทำงานร่วมกัน|ตัวอย่างนี้มีลักษณะ|บทเรียนใช้คำว่า|คำใกล้เคียงความหมาย/i;
 const pseudo=/^(?:syn\.|confusable|structure|phrasal)/i;
 let rankedCache=null, rankedSig='', run=null;
 // v42.0.0 fix: the lab previously called the legacy global save() (which writes 'eng3'), so SRS grades were lost on reload.
 const saveVocab=()=>{try{return studioSaveVState()}catch(e){return false}};
 function good(x){return !!(x&&x.w&&x.th&&/[\u0E00-\u0E7F]/.test(x.th)&&!/[A-Za-z]/.test(x.th)&&!thaiBad.test(x.th)&&!pseudo.test(x.pos||''));}
 function regexFor(w){const raw=String(w||'').trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+');if(!raw)return null;try{return new RegExp('(^|[^A-Za-z])('+raw+')(?:s|es|ed|ing)?(?=$|[^A-Za-z])','i')}catch(e){return null}}
 function sourceList(){return Array.isArray(VLT_BANK)?VLT_BANK:[]}
 function matchedSource(word,bank){const re=regexFor(word);if(!re)return null;let best=null,score=-1;for(const q of bank){const raw=String(q.context||'').trim();if(!raw||!re.test(raw))continue;let weight=(q.category==='rc'?3:0)+(q.category==='tc'?2:0);if(weight>score){score=weight;let sentence=raw;try{const pieces=raw.split(/(?<=[.!?])\s+/);sentence=pieces.find(x=>re.test(x))||raw}catch(_){(window.TGAT1_ERR||Object)(_,'app')}best={text:sentence||raw,id:q.id,category:q.category,topic:q.topic||'',weight}}}return best}
 function list(force){const core=getCore(),bank=sourceList(),sig=core.length+':'+bank.length;if(rankedCache&&!force&&rankedSig===sig)return rankedCache;const manual=new Set((STUDIO_DATA.examFocus||[]).map(x=>String(x).toLowerCase()));
  const out=[];for(const x of core){if(!good(x))continue;const hit=bank.length?matchedSource(x.w,bank):null;const curated=manual.has(String(x.w).toLowerCase())||x.examPriority===true;const hasFallback=Array.isArray(STUDIO_DATA.examples[x.w])&&STUDIO_DATA.examples[x.w].some(e=>String(e||'').trim());if(!hit&&!curated&&!hasFallback)continue;x._examHits=hit?hit.weight:0;x._examSource=hit;out.push(x)}
  out.sort((a,b)=>((manual.has(b.w.toLowerCase())||b.examPriority)?100:0)+(b._examHits||0)*4-(manual.has(a.w.toLowerCase())||a.examPriority?100:0)-(a._examHits||0)*4||String(a.w).localeCompare(String(b.w)));
  rankedCache=out;rankedSig=sig;return out;
 }
 function posKey(x){const p=String(x.pos||'').toLowerCase();if(/phr|phrase/.test(p)||/\s/.test(x.w))return'phrase';if(/adj/.test(p))return'adj';if(/adv/.test(p))return'adv';if(/\bv\b/.test(p)||p==='v')return'v';if(/\bn\b/.test(p)||p==='n')return'n';return'other'}
 function optionsFor(target,pool){const k=posKey(target),meaning=meaningKey(target.th);if(!meaning)return null;const usable=x=>x!==target&&good(x)&&String(x.w).toLowerCase()!==String(target.w).toLowerCase();let same=VLT_shuffle(pool.filter(x=>usable(x)&&posKey(x)===k));let other=VLT_shuffle(pool.filter(x=>usable(x)&&posKey(x)!==k));const parts=t=>String(t||'').replace(/\([^)]*\)/g,' ').split(/[;,/]|\s-\s/).map(meaningKey).filter(Boolean);const used=new Set(parts(target.th));const seen=new Set([meaning]);const ds=[];for(const x of [...same,...other]){const m=meaningKey(x.th);if(!m||seen.has(m))continue;const ps=parts(x.th);if(ps.some(p=>used.has(p)))continue;seen.add(m);ps.forEach(p=>used.add(p));ds.push(x);if(ds.length===3)break}return ds.length===3?VLT_shuffle([target,...ds]):null}
 function contextFor(x){let src=x._examSource;if(src&&src.text)return src.text;const se=Array.isArray(x.senses)&&x.senses[0];if(se&&se.example)return se.example;return (STUDIO_DATA.examples[x.w]||[])[0]||`The report discusses ${x.w} in a real-life context.`}
 function byUnit(n){const core=getCore();const pool=list().filter(x=>x._examHits||x.examPriority||(STUDIO_DATA.examFocus||[]).includes(x.w));if(!pool.length)return core.filter(good).slice(0,6);const phase=n<=9?0:n<=21?1:n<=30?2:n<=40?3:n<=49?4:n<=60?5:n<=66?6:7;const level=phase===0?'A':phase<=2?'B':phase===6?'C':null;let candidates=level?pool.filter(x=>x.level===level):pool;if(candidates.length<12)candidates=pool;const due=candidates.filter(x=>{const r=STUDIO_VSTATE.items[x.w];return r&&Number(r.due)<=Date.now()});const fresh=candidates.filter(x=>!STUDIO_VSTATE.items[x.w]);const ordered=[...due,...fresh,...candidates.filter(x=>!due.includes(x)&&!fresh.includes(x))];const start=((n-1)*7)%Math.max(1,ordered.length);const out=[];for(let z=0;out.length<6&&z<ordered.length;z++){const x=ordered[(start+z)%ordered.length];if(!out.includes(x))out.push(x)}return out}
 function buildItems(mode,unitNo){const pool=list();const selected=mode==='unit'?byUnit(unitNo):pool.slice();const sorted=VLT_shuffle(selected).slice(0,Math.min(10,selected.length));const out=[];for(const x of sorted){const opts=optionsFor(x,pool);if(!opts)continue;const right=opts.findIndex(o=>o===x);out.push({word:x,context:contextFor(x),options:opts.map(o=>o.th),answer:right,source:x._examSource})}return out}
 function start(mode='mixed',unitNo){
  const from=STUDIO_PAGE||'vocab';
  const go=()=>{rankedCache=null;rankedSig='';const items=buildItems(mode,unitNo);if(items.length<5){studioToast('คลังคำศัพท์ที่มีตัวเลือกแปลไม่ซ้ำยังไม่พอ ลองอีกครั้งหลังโหลดคลังข้อสอบ');return}
   run={mode,unitNo:Number(unitNo)||null,from,items,index:0,correct:0,results:[],answered:false,selected:-1,started:Date.now()};STUDIO_PAGE='vocab';studioUpdateChrome('vocab');render()};
  const needVocab=!W.__vocabLoaded||!getCore().length;
  const needBank=!sourceList().length&&typeof VLT_ensureBank==='function';
  if(W.TGAT1LazySenses&&typeof W.TGAT1LazySenses.ensure==='function'){try{W.TGAT1LazySenses.ensure().catch(()=>{})}catch(_){}}
  if(needVocab||needBank){
   const appEl=document.getElementById('app');
   if(appEl)appEl.innerHTML='<div class="st-card" role="status">กำลังเชื่อมคำศัพท์กับคลังข้อสอบฝึก…</div>';
   const jobs=[];
   if(needVocab&&typeof W.studioEnsureVocab==='function')jobs.push(W.studioEnsureVocab());
   if(needBank)jobs.push(VLT_ensureBank());
   Promise.all(jobs).then(()=>{if(STUDIO_PAGE===from||mode==='unit')go()}).catch(()=>{rankedCache=null;rankedSig='';go()});
  }else go();
 }
 function render(){if(!run)return;const q=run.items[run.index],n=run.index+1,total=run.items.length;const app=document.getElementById('app');if(!app)return;const a=run.answered,ok=run.selected===q.answer;app.innerHTML=`<div class="st-inline u-between"><div><div class="st-eyebrow">TGAT1 VOCABULARY LAB · ${run.unitNo?'LEARNING HUB · UNIT '+run.unitNo:'EXAM-CONTEXT PRACTICE'}</div><h1 class="st-title">ศัพท์จากบริบท · ${n}/${total}</h1><p class="st-subtitle">${run.correct} ตอบถูก · แยกจากคะแนนข้อสอบจำลอง · คำตอบที่ผิดจะส่งเข้าระบบทบทวนศัพท์</p></div><button class="st-btn ghost" data-act="call" data-fn="TGAT1VocabularyLab.exit">✕ ออก</button></div><div class="st-card u-w-820"><div class="st-progress"><i style="width:${n/total*100}%"></i></div><div class="st-eyebrow u-mt-18">บริบท${q.source?' · '+studioEsc(q.source.category||'โจทย์ฝึก'):' · ตัวอย่างจากคลังศัพท์'}</div><blockquote class="tgat-vocab-context" style="margin:10px 0 20px;padding:16px 20px;border-left:4px solid #5b68c4;background:rgba(91,104,196,.10);color:inherit;border-radius:10px;line-height:1.75">${studioEsc(q.context)}</blockquote><div class="st-eyebrow">${studioEsc(q.word.pos)} · ${studioEsc(q.word.level)} · ${studioEsc(q.word.cat)}</div><h2 style="font-size:26px;margin:5px 0 16px">“${studioEsc(q.word.w)}” ในบริบทนี้ใกล้เคียงกับความหมายใด?</h2><div class="st-grid two">${q.options.map((o,j)=>`<button class="st-btn ${a?(j===q.answer?'':'secondary'):''}" ${a?'disabled':''} ${__act('TGAT1VocabularyLab.answer',j)}>${String.fromCharCode(65+j)}. ${studioEsc(o)}</button>`).join('')}</div>${a?`<div class="st-alert ${ok?'':'bad'} u-mt-16"><b>${ok?'✓ ถูกต้อง':'✕ ยังไม่ถูก · ทบทวนคำนี้อีกครั้ง'}</b><p><strong>${studioEsc(q.word.w)}</strong> · ${studioEsc(q.word.th)}</p>${q.word.note?`<p class="st-muted">หมายเหตุ: ${studioEsc(q.word.note)}</p>`:''}${Array.isArray(q.word.senses)&&q.word.senses[0]?.example?`<p lang="en">${studioEsc(q.word.senses[0].example)}</p><p>${studioEsc(q.word.senses[0].translation||'')}</p>`:''}<p class="st-muted">${q.source?'เชื่อมกับโจทย์ฝึก '+studioEsc(q.source.id)+' · '+studioEsc(q.source.topic||''): 'ตัวอย่างจากคลังคำศัพท์'}</p><div class="st-inline"><button class="st-btn" data-act="call" data-fn="TGAT1VocabularyLab.grade" data-args="[true]">✓ รู้คำนี้แล้ว</button><button class="st-btn secondary" data-act="call" data-fn="TGAT1VocabularyLab.grade" data-args="[false]">↻ ต้องทบทวน</button></div></div>`:''}</div>`}
 function answer(j){if(!run||run.answered)return;run.selected=Number(j);run.answered=true;if(run.selected===run.items[run.index].answer)run.correct++;render()}
 function grade(known){if(!run||!run.answered)return;const q=run.items[run.index],right=run.selected===q.answer,at=Date.now(),old=STUDIO_VSTATE.items[q.word.w]||{reps:0,interval:0};let days=known&&right?Math.max(2,(Number(old.interval)||0)*2||3):10/(24*60);const due=at+days*86400000;STUDIO_VSTATE.items[q.word.w]={...old,status:known&&right?'known':'learning',reps:(Number(old.reps)||0)+1,interval:days,due,last:at,lastGrade:known&&right?'good':'again',reviewCount:(Number(old.reviewCount)||0)+1};STUDIO_VSTATE.reviewLog=STUDIO_VSTATE.reviewLog||[];STUDIO_VSTATE.reviewLog.push({word:q.word.w,grade:known&&right?'good':'again',at,nextDue:due,intervalDays:days});STUDIO_VSTATE.reviewLog=STUDIO_VSTATE.reviewLog.slice(-2000);STUDIO_VSTATE.xp=(Number(STUDIO_VSTATE.xp)||0)+(right?5:1);if(run.index===run.items.length-1){STUDIO_VSTATE.sessions=STUDIO_VSTATE.sessions||[];STUDIO_VSTATE.sessions.push({at:new Date().toISOString(),total:run.items.length,kind:'examVocab',graded:{again:run.items.length-run.correct,hard:0,good:run.correct,easy:0},durationMs:at-run.started});STUDIO_VSTATE.sessions=STUDIO_VSTATE.sessions.slice(-500)}saveVocab();run.results.push({word:q.word.w,correct:right,known:!!known});run.index++;if(run.index>=run.items.length){finish();return}run.answered=false;run.selected=-1;render()}
 function finish(){const old=run;if(old.unitNo&&W.TGAT1Hub?.logVocabulary)W.TGAT1Hub.logVocabulary(old.unitNo,old.correct,old.items.length);const mode=old.mode,from=old.from;run=null;studioUpdateChrome(from);if(from==='hub'&&old.unitNo&&W.TGAT1Hub?.openUnit)W.TGAT1Hub.openUnit(old.unitNo);else if(from==='game'&&typeof W.studioReturnToGame==='function')W.studioReturnToGame();else studioVocabulary();studioToast(`ศัพท์ฝึกเสร็จแล้ว · ${old.correct}/${old.items.length} ถูก · ผลเก็บในคลังทบทวนศัพท์`)}
 function exit(){if(!run)return;const x=run;run=null;if(x.from==='hub'&&x.unitNo&&W.TGAT1Hub?.openUnit)W.TGAT1Hub.openUnit(x.unitNo);else if(x.from==='game'&&W.studioReturnToGame)W.studioReturnToGame();else studioVocabulary()}
 function openTerm(word){const core=getCore();const i=core.findIndex(x=>x.w.toLowerCase()===String(word).toLowerCase());if(i>=0){STUDIO_PAGE='vocab';studioUpdateChrome('vocab');studioWordDetail(i)}}
 W.TGAT1VocabularyLab=Object.freeze({list:()=>list().slice(0,300),start,unitWords:byUnit,openTerm,answer,grade,exit,stats:()=>({items:list().length,bankSize:sourceList().length,curated:(STUDIO_DATA.examFocus||[]).length}),snapshot:()=>run?{index:run.index,items:run.items.map(q=>({word:q.word.w,options:q.options.slice(),answer:q.answer}))}:null,_optionsFor:(w)=>{const core=getCore();const x=core.find(z=>z.w===w);const o=x&&optionsFor(x,list());return o?o.map(z=>z.th):null}});
 W.TGAT1_addGameHook?.(function(){const h=[...document.querySelectorAll('.st-section-head h2')].find(x=>x.textContent.includes('เกมฝึกข้อสอบ'));const grid=h?.closest('.st-section-head')?.nextElementSibling;if(grid?.classList.contains('st-grid')&&!grid.querySelector('[data-tgat1-vocab-lab]'))grid.insertAdjacentHTML('beforeend','<button class="st-action-card" data-tgat1-vocab-lab data-act="call" data-fn="TGAT1VocabularyLab.start" data-args="[&quot;game&quot;]"><span class="st-icon-box" data-icon="library"></span><span><b>TGAT1 Vocabulary Lab</b><small>ศัพท์จากบริบทจริงในคลังฝึก · ฝึกซ้ำด้วย SRS</small></span></button>')});
})();


/* ===== v42.0.2 matching-game semantic guard =====
   mkMatch() already removes duplicate words and duplicate *first* glosses. This guard also rejects a
   pair when (a) the shown Thai meaning of one word is any listed meaning of the other, (b) the shown
   meanings are the same after removing the noun-forming prefixes การ/ความ, or one contains the other,
   (c) both words are in the same synonym group, or (d) the English words look like the same word family
   (e.g. protect/protection). It is a conservative heuristic: it may exclude some valid pairs, and it is
   not a substitute for a human review of glosses. */
(function(){
  'use strict';
  const PRE=/^(การ|ความ|ผู้|นัก|ที่|อย่าง|โดย)/;
  const norm=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/\([^)]*\)|（[^）]*）/g,' ').replace(/[\s.,!?。；，"“”'‘’]+/g,' ').trim();
  const core=x=>{let c=norm(x).replace(/\s+/g,'');for(let k=0;k<2;k++)c=c.replace(PRE,'');return c};
  const cache=new Map();
  function info(i){
    if(cache.has(i))return cache.get(i);
    const v=(typeof V!=='undefined'&&V[i])||[];const raw=String(v[1]||'');
    const all=raw.split(/[;,/]|\s+หรือ\s+/).map(core).filter(Boolean);
    const o={w:String(v[0]||'').toLowerCase().trim(),shown:core(raw.split(';')[0]),all:new Set(all)};cache.set(i,o);return o;
  }
  let synIndex=null;
  function syn(){
    if(synIndex)return synIndex;synIndex=new Map();
    try{(typeof SYN!=='undefined'?SYN:[]).forEach((g,k)=>(Array.isArray(g[0])?g[0]:[]).forEach(w=>{const key=String(w).toLowerCase();if(!synIndex.has(key))synIndex.set(key,new Set());synIndex.get(key).add(k)}))}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
    return synIndex;
  }
  function family(a,b){if(!a||!b||a===b)return a===b;const [s,l]=a.length<=b.length?[a,b]:[b,a];return s.length>=5&&l.startsWith(s.slice(0,Math.max(5,s.length-1)))&&l.length-s.length<=5}
  function conflict(i,j){
    if(i===j)return true;const A=info(i),B=info(j);if(!A.shown||!B.shown)return false;
    if(A.shown===B.shown||B.all.has(A.shown)||A.all.has(B.shown))return true;
    const [s,l]=A.shown.length<=B.shown.length?[A.shown,B.shown]:[B.shown,A.shown];
    if(s.length>=4&&l.includes(s))return true;
    const sx=syn(),ga=sx.get(A.w),gb=sx.get(B.w);if(ga&&gb&&[...ga].some(k=>gb.has(k)))return true;
    return family(A.w,B.w);
  }
  function thaiOverlap(a,list){const ca=core(a);if(!ca)return false;return (list||[]).some(b=>{const cb=core(b);if(!cb)return false;if(ca===cb)return true;const [s,l]=ca.length<=cb.length?[ca,cb]:[cb,ca];return s.length>=4&&l.includes(s)})}
  let antIndex=null;
  function ants(){if(antIndex)return antIndex;antIndex=new Map();try{(typeof ANT!=='undefined'?ANT:[]).forEach(r=>{const a=String(r[0]).toLowerCase(),b=String(r[1]).toLowerCase();[[a,b],[b,a]].forEach(([x,y])=>{if(!antIndex.has(x))antIndex.set(x,new Set());antIndex.get(x).add(y)})})}catch(e){(window.TGAT1_ERR||Object)(e,'app')}return antIndex}
  /* true when x must not be used as a distractor for word in a synonym/antonym question */
  function related(word,x,kind){const w=String(word).toLowerCase(),y=String(x).toLowerCase();const sx=syn(),ga=sx.get(w),gb=sx.get(y);
    const sameSyn=!!(ga&&gb&&[...ga].some(k=>gb.has(k)));const isAnt=!!(ants().get(w)&&ants().get(w).has(y));
    if(kind==='syn')return sameSyn||family(w,y);if(kind==='ant')return isAnt||family(w,y);return sameSyn||isAnt}
  window.TGAT1MatchGuard=Object.freeze({conflict,info,thaiOverlap,related});
})();

/* ======================================================================
   v48.38.3 · Round-3 — "สรุปบน Analytics" (แถบ 3 บรรทัด) + ตัดการ์ดซ้ำ
   เหตุผล: หน้า Analytics สูง 10,035px (แท็บเล็ต) / 13,971px (มือถือ) และมี
   ตารางทักษะเดียวกัน 3 รอบ · สมุดข้อผิด 2 รอบ · ผู้ใช้ไม่รู้ว่าต้องเริ่มตรงไหน
   ลำดับความสำคัญที่แสดง: (1) คะแนนต่ำสุด (2) จำนวนข้อที่ต้องทบทวน (3) งานที่ครบกำหนดวันนี้
   ====================================================================== */
(function(){
  'use strict';
  var STORE='tgat1_personal_study_days_v1';

  function daysLeft(){
    try{
      var ex=(window.STUDIO_PROFILE&&STUDIO_PROFILE.examDate)||(window.TGAT1_PATH_DATA&&TGAT1_PATH_DATA.examDefault);
      if(!ex)return null;
      var d=Math.ceil((Date.parse(ex+'T00:00:00')-Date.now())/86400000);
      return d>0?d:null;
    }catch(e){return null}
  }
  function dueToday(){
    try{
      var n=Object.values((window.STUDIO_VSTATE&&STUDIO_VSTATE.items)||{}).filter(function(v){return v&&Number(v.due)<=Date.now()}).length;
      return n;
    }catch(e){return 0}
  }

  function summarise(){
    var parts=[];
    try{parts=(typeof studioPartStats==='function'?studioPartStats():[]).filter(function(x){return x&&x.total>0})}catch(e){}
    var weak=parts.slice().sort(function(a,b){return a.acc-b.acc})[0]||null;
    var miss=0;
    try{miss=Object.keys((window.VLT_STATE&&VLT_STATE.missed)||{}).filter(function(id){return Number(VLT_STATE.missed[id])>0}).length}catch(e){}
    var acc=null;
    try{acc=window.VLT_STATE&&VLT_STATE.answered?Math.round(VLT_STATE.correct/VLT_STATE.answered*100):null}catch(e){}
    return {weak:weak,miss:miss,acc:acc,due:dueToday(),left:daysLeft()};
  }


  /* ตัดบล็อกที่พูดเรื่องเดียวกันซ้ำ (วัดแล้ว: ตารางทักษะ 3 รอบ · ข้อที่ควรทบทวน 2 รอบ · สมุดข้อผิด 2 รอบ)
     ตัดที่ตัวที่ข้อมูลน้อยกว่า/ซ้ำกว่า ไม่แตะเนื้อหาหลัก */
  var DUP_HEADS=[/^แนวโน้มคะแนนชุดจำลอง/];
  function dropBlockByHead(app,re){
    var heads=app.querySelectorAll('.st-section-head');
    for(var i=0;i<heads.length;i++){
      var h=heads[i];
      if(!re.test((h.textContent||'').trim()))continue;
      var next=h.nextElementSibling;
      if(next&&next.classList&&next.classList.contains('st-card'))next.remove();
      h.remove();
      return true;
    }
    return false;
  }
  function dedupe(app){
    /* 1) panel SKILL INSIGHTS ซ้ำกับกราฟทักษะใน st-main-grid */
    if(app.querySelector('.st-main-grid')){var v12=app.querySelector('.v12-skill-panel');if(v12)v12.remove();}
    /* 2) รายการ "แนวโน้มคะแนนชุดจำลอง" ซ้ำกับกราฟแท่งใน Dashboard คะแนน */
    DUP_HEADS.forEach(function(re){dropBlockByHead(app,re)});
  }
  var esc=function(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

  function summaryHtml(){
    var s=summarise(),lines=[];
    if(s.weak)lines.push('<li><b>'+esc(s.weak.acc)+'%</b><span>'+esc(s.weak.name)+' คือทักษะที่คะแนนต่ำสุด ('+esc(s.weak.correct)+'/'+esc(s.weak.total)+' ข้อ) — ควรเริ่มตรงนี้</span></li>');
    if(s.miss)lines.push('<li><b>'+s.miss+'</b><span>ข้อในสมุดข้อผิดที่ยังไม่ได้แก้ — ทบทวนรอบเดียวจะล้างได้ทั้งก้อน</span></li>');
    if(s.due)lines.push('<li><b>'+s.due+'</b><span>คำศัพท์ที่ถึงเวลาทบทวนวันนี้</span></li>');
    if(s.left)lines.push('<li><b>'+s.left+'</b><span>วันถึงวันสอบ — เหลือเวลาแบ่งอ่านได้อีกราว '+Math.max(1,Math.round(s.left/7))+' สัปดาห์</span></li>');
    if(!lines.length)return '';
    return '<section class="st-card an39-sum" aria-labelledby="an39h"><div class="st-eyebrow">START HERE</div><h2 id="an39h" style="font-size:17px;margin:5px 0 10px">อ่านแค่นี้ก่อน</h2><ol>'+lines.join('')+'</ol><button type="button" class="st-btn" data-act="call" data-fn="TGAT1Hub.continue">เรียนต่อจากจุดที่ค้าง →</button></section>';
  }

  function render(){
    try{
      if(typeof STUDIO_PAGE==='undefined'||STUDIO_PAGE!=='analytics')return;
      var app=document.getElementById('app');
      if(!app||!app.children.length)return;
      var old=app.querySelector('.an39-sum');if(old)old.remove();
      var html=summaryHtml();if(!html)return;
      var hero=app.firstElementChild;
      if(!hero)return;
      hero.insertAdjacentHTML('afterend',html);
      dedupe(app);
    }catch(e){(window.TGAT1_ERR||Object)(e,'app')}
  }

  /* เรียกหลังทุกครั้งที่ analytics ถูกวาด (hook เดิมของแอปยิงหลัง insertAdjacentHTML ทุกก้อน) */
  if(typeof window.TGAT1_addAnalyticsHook==='function')window.TGAT1_addAnalyticsHook(function(){requestAnimationFrame(render)});
  window.addEventListener('studio:navigate',function(){setTimeout(render,60)});
  document.addEventListener('DOMContentLoaded',function(){setTimeout(render,400)},{once:true});
})();
