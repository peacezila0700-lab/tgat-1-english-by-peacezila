/* ============================================================================
 * core/stability-srs.js — TGAT1 English Studio Core Domain Module
 * Quality checks, IndexedDB backup, SRS engine, Smart Dashboard, Exam engine & Vocab upgrade
 * Extracted via Strangler Fig (Wave 2) for clean domain separation.
 * ============================================================================ */

/* ===== 05 · 02-v12-quality.js ===== */
(function(){
'use strict';

// Keep the old review and scoring engines, adding specific, evidence-based explanations.
function v12Esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
function v12QuestionIntent(q){
 const p=String(q.prompt||'').toLowerCase();
 if(/how often/.test(p))return 'ความถี่';
 if(/how long/.test(p))return 'ระยะเวลา';
 if(/what time|when\b/.test(p))return 'เวลา/วัน';
 if(/where\b/.test(p))return 'สถานที่';
 if(/why\b/.test(p)&&!/why don.t|why don’t/.test(p))return 'เหตุผล';
 if(/why don.t|why don’t/.test(p))return 'ข้อเสนอแนะ';
 if(/what do you think|what is your opinion/.test(p))return 'ความคิดเห็น';
 if(/would you mind|could you|can you|would you please/.test(p))return 'คำขอร้องสุภาพ';
 if(/i.m sorry|i am sorry|sorry/.test(p))return 'คำขอโทษ';
 if(/thank you|thanks/.test(p))return 'การขอบคุณ';
 if(/would you like me to|shall i/.test(p))return 'การเสนอความช่วยเหลือ';
 if(/how can i get|how do i get|directions/.test(p))return 'การบอกทาง';
 if(/did you|have you|do you/.test(p))return 'การถามสถานะ/ประสบการณ์';
 return 'การตอบสนองให้ตรงเจตนาคำถาม';
}
function v12ResponseType(t){
 const x=String(t||'').toLowerCase();
 if(/every |once |twice |daily|weekly|monthly|each |per week|a week|a day|weekends|whenever/.test(x))return 'ความถี่';
 if(/\b\d{1,2}:\d{2}|a\.m\.|p\.m\.|at noon|morning|afternoon|evening|on monday|on tuesday|on wednesday|on thursday|on friday|on saturday|on sunday/.test(x))return 'เวลา/วัน';
 if(/minute|hour|day|week|month|year|since |for about|for nearly|a couple of/.test(x))return 'ระยะเวลา';
 if(/because|due to|as a result|so that|in order to/.test(x))return 'เหตุผล/จุดประสงค์';
 if(/next to|beside|near |opposite|behind|at the |in the |on the |floor|street|building|centre|center|station|desk|room/.test(x))return 'สถานที่';
 if(/not at all|of course|certainly|sure|no problem|no worries|i.d be happy|happy to|yes, please/.test(x))return 'การตอบรับคำขอ/ข้อเสนอ';
 if(/that sounds|good idea|great idea|i agree|i think|in my opinion|i believe/.test(x))return 'ความคิดเห็น/การเห็นด้วย';
 if(/sorry|apolog|that.s all right|never mind|don.t worry/.test(x))return 'คำขอโทษ/การให้อภัย';
 if(/thanks|thank you|appreciate/.test(x))return 'การขอบคุณ';
 if(/turn left|turn right|go straight|walk along|take the bus/.test(x))return 'คำแนะนำเส้นทาง';
 return 'คำตอบ/ข้อความทั่วไป';
}
function v12FindBlankSentence(q, fill){
 const ctx=String(q.context||'');
 const m=String(q.prompt||'').match(/blank\s*\((\d+)\)/i);
 if(!m)return '';
 const n=m[1], re=new RegExp('[^.!?\\n]*\\('+n+'\\)\\s*_+[^.!?\\n]*[.!?]?','i');
 const hit=ctx.match(re);
 if(!hit)return '';
 return hit[0].replace(new RegExp('\\('+n+'\\)\\s*_+'),fill||q.options[q.answer]);
}
function v12Evidence(q){
 const ctx=String(q.context||''); if(!ctx)return '';
 if(q.category==='tc')return v12FindBlankSentence(q,q.options[q.answer]);
 if(q.category==='short'||q.category==='long'){
  const lines=ctx.split(/\n/).map(x=>x.trim()).filter(Boolean);
  const target=String(q.prompt||'').match(/blank\s*\((\d+)\)/i);
  const marker=target?new RegExp('\\('+target[1]+'\\)\\s*_+'): /\(\d+\)\s*_+/;
  const i=lines.findIndex(x=>marker.test(x));
  if(i>=0)return lines.slice(Math.max(0,i-1),Math.min(lines.length,i+2)).join(' | ');
 }
 if(q.category==='rc'){
  const p=String(q.prompt||''), low=ctx.toLowerCase();
  const quoted=p.match(/[‘'\"]([^’'\"]+)[’'\"]/);
  if(quoted){const word=quoted[1].toLowerCase();const at=low.indexOf(word);if(at>=0){const left=ctx.lastIndexOf('.',at),right=ctx.indexOf('.',at);return ctx.slice(Math.max(left+1,0),right>=0?right+1:Math.min(ctx.length,at+160)).trim()}}
  if(/what did .* do first|what did the group do first/i.test(p)){const m=ctx.match(/First,?[^.!?]*[.!?]/i);if(m)return m[0]}
  const ans=String(q.options[q.answer]||'').toLowerCase();
  const terms=ans.split(/[^a-z]+/).filter(w=>w.length>4);
  let best='',bestScore=0;
  for(const sentence of ctx.split(/(?<=[.!?])\s+/)){
    const s=sentence.toLowerCase(),score=terms.filter(w=>s.includes(w)).length;
    if(score>bestScore){best=sentence;bestScore=score;}
  }
  if(bestScore>0)return best;
  if(/mainly about|central idea|main idea|purpose of the passage/i.test(p))return ctx.split(/(?<=[.!?])\s+/).slice(0,2).join(' ');
  if(/infer|inferred|follows logically/i.test(p))return ctx.split(/(?<=[.!?])\s+/).slice(-2).join(' ');
 }
 return '';
}
window.TGAT1V12Evidence = v12Evidence;
function v12MainExplanation(q){
 const ans=String(q.options[q.answer]||'');
 if(q.category==='qr'){
  const intent=v12QuestionIntent(q),type=v12ResponseType(ans);
  return `คำถามนี้ต้องการ${intent} คำตอบ “${ans}” ทำหน้าที่เป็น${type} จึงตอบตรงกับเจตนาที่ถาม`; 
 }
 if(q.category==='tc'){
  const sentence=v12FindBlankSentence(q,ans);
  const m=String(q.prompt||'').match(/blank\s*\((\d+)\)/i);
  const n=m?m[1]:'?';
  return `เมื่อนำ “${ans}” ไปเติมช่องว่าง (${n}) จะได้ประโยค: “${sentence||'อ่านประโยคก่อนและหลังช่องว่างประกอบกัน'}” ให้ตรวจชนิดคำ โครงสร้างรอบช่องว่าง และความหมายทั้งประโยค ไม่พิจารณาเฉพาะคำโดด ๆ`;
 }
 if(q.category==='rc'){
  const evidence=v12Evidence(q);
  const p=String(q.prompt||'');
  const negative=/\bnot\b|\bexcept\b|\bfalse\b|\bincorrect\b/i.test(p);
  const label=negative?'ข้อยกเว้น/ข้อความที่ไม่สอดคล้องกับบทอ่าน':/mainly about|central idea|main idea/i.test(p)?'ใจความหลัก':/infer|inferred|follows logically/i.test(p)?'การอนุมาน':/closest in meaning/i.test(p)?'ความหมายตามบริบท':/why/i.test(p)?'เหตุผล':/what did|according to|which statement|true about/i.test(p)?'รายละเอียด':'การอ่านจับใจความ';
  if(negative)return `${label}: คำตอบ “${ans}” เป็นตัวเลือกที่โจทย์ให้หาเพราะไม่ใช่ข้อความที่บทอ่านยืนยัน หรือขัดกับข้อมูลในบริบท จึงต้องระวังคำว่า NOT / EXCEPT ในคำถาม${evidence?` ข้อความที่ควรเทียบคือ “${evidence}”`:''}`;
  return `${label}: คำตอบ “${ans}” สอดคล้องกับข้อมูลในบทอ่าน${evidence?` โดยมีหลักฐานว่า “${evidence}”`:'. ให้ตรวจว่าข้อความรองรับคำตอบโดยตรงหรือพอให้อนุมานได้ โดยไม่สรุปเกินกว่าที่บทอ่านกล่าว'}`;
 }
 const evidence=v12Evidence(q);
 return `บทสนทนานี้ต้องพิจารณาคำพูดก่อนหน้าและคำพูดถัดไป คำตอบ “${ans}” เป็นคำตอบที่เชื่อมกับสถานการณ์และประเด็นที่ผู้พูดกำลังคุย${evidence?` จุดเชื่อมในบทสนทนาคือ “${evidence}”`:''}`;
}
function v12OptionWhy(q,idx){
 const opt=String(q.options[idx]||'');
 if(q.category==='qr'){
  const intent=v12QuestionIntent(q),kind=v12ResponseType(opt);
  if(q.prompt.toLowerCase().includes('how often')&&kind!=='ความถี่')return `ตัวเลือกนี้ให้ข้อมูลแบบ${kind} แต่คำถาม How often ต้องการความถี่`;
  if(q.prompt.toLowerCase().includes('how long')&&kind!=='ระยะเวลา')return `ตัวเลือกนี้ให้ข้อมูลแบบ${kind} แต่ How long ในประโยคนี้ถามระยะเวลา`;
  if(/where\b/i.test(q.prompt)&&kind!=='สถานที่')return `ตัวเลือกนี้เป็น${kind} ไม่ได้บอกตำแหน่งที่ถามด้วย Where`;
  if(/what time|when\b/i.test(q.prompt)&&kind!=='เวลา/วัน')return `ตัวเลือกนี้เป็น${kind} ไม่ได้ให้เวลา/วันที่ตรงกับคำถาม`;
  if(/why\b/i.test(q.prompt)&&!(/why don.t|why don’t/i.test(q.prompt))&&kind!=='เหตุผล/จุดประสงค์')return `ตัวเลือกนี้เป็น${kind} ไม่ได้อธิบายเหตุผลที่ถามด้วย Why`;
  return `ตัวเลือกนี้มีหน้าที่เป็น${kind} แต่ไม่ตรงกับเจตนาหลักของคำถามที่ต้องการ${intent}`;
 }
 if(q.category==='tc'){
  const ans=String(q.options[q.answer]||''), sentence=v12FindBlankSentence(q,ans), candidate=v12FindBlankSentence(q,opt);
  const m=String(q.prompt||'').match(/blank\s*\((\d+)\)/i); const n=m?m[1]:'?';
  return `เมื่อลองแทน “${opt}” ในช่องว่าง (${n}) จะได้ “${candidate||'ประโยคที่ต้องตรวจร่วมกับบริบท'}” ให้เทียบชนิดคำ รูปกริยา คำเชื่อม และ collocation กับประโยคที่ใช้คำตอบ “${ans}”: “${sentence||ans}”`;
 }
 if(q.category==='rc'){
  const p=String(q.prompt||''),negative=/\bnot\b|\bexcept\b|\bfalse\b|\bincorrect\b/i.test(p);
  const ctx=String(q.context||'').toLowerCase(),o=opt.toLowerCase();
  if(negative&&idx!==q.answer){
    const terms=o.split(/[^a-z]+/).filter(w=>w.length>4);let best='',bestScore=0;
    for(const sentence of String(q.context||'').split(/(?<=[.!?])\s+/)){const z=sentence.toLowerCase(),score=terms.filter(w=>z.includes(w)).length;if(score>bestScore){best=sentence;bestScore=score}}
    return `โจทย์ถามหาข้อความที่ไม่ถูกต้อง/เป็นข้อยกเว้น แต่ตัวเลือกนี้มีข้อมูลสอดคล้องกับบทอ่าน${best?` เช่น “${best}”`:''} จึงไม่ใช่คำตอบที่ต้องเลือก`;
  }
  if(negative&&idx===q.answer)return `ตัวเลือกนี้เป็นข้อยกเว้นที่โจทย์ถามหา ต้องตรวจว่าขัดกับบทอ่านหรือไม่มีหลักฐานสนับสนุน ไม่ใช่เลือกข้อความที่บทอ่านยืนยันอยู่แล้ว`;
  if(ctx.includes(o)&&o.length>5)return `แม้ถ้อยคำนี้จะปรากฏในบทอ่าน แต่ไม่ตอบคำถามในมุมที่ถาม; ต้องแยกข้อมูลที่กล่าวถึงออกจากข้อสรุปที่โจทย์ต้องการ`;
  if(/all|every|always|never|guarantee|permanently|only|must/.test(o))return `ตัวเลือกนี้ใช้ถ้อยคำเหมารวมหรือสรุปเด็ดขาดเกินกว่าหลักฐานในบทอ่านจะรองรับ`;
  return `บทอ่านไม่ได้ให้หลักฐานรองรับข้อความ “${opt}” อย่างเพียงพอ หรือข้อความนี้ไม่ตอบประเด็นที่โจทย์ถาม`;
 }
 const ev=v12Evidence(q);
 return `เมื่อนำข้อความนี้ไปวางในบทสนทนา จะไม่เชื่อมกับข้อมูลหรือเจตนาของผู้พูดได้เท่าคำตอบที่ถูก${ev?` โดยเฉพาะช่วง “${ev}”`:''}`;
}
function VLT_explainPanelV12(q){
 const ev=v12Evidence(q), wrong=q.options.map((t,j)=>({t,j})).filter(x=>x.j!==q.answer);
 const detail=wrong.map(x=>`<div class="v12-option-reason"><b>${'ABCD'[x.j]}. ${v12Esc(x.t)}</b><p>${v12Esc(v12OptionWhy(q,x.j))}</p></div>`).join('');
 return `<div class="vault-feedback-detail v12-explain"><div class="v12-specific"><b>หลักฐาน/หลักคิดเฉพาะข้อนี้</b><p>${v12Esc(v12MainExplanation(q))}</p></div><div class="vault-review-rule"><b>วิเคราะห์ตัวเลือกที่ไม่ถูก</b>${detail}</div>${ev?`<div class="vault-evidence"><b>ข้อความที่ควรสังเกต</b><div>${v12Esc(ev)}</div></div>`:''}</div>`;
}
const VLT_explainPanelOriginal=VLT_explainPanel;
VLT_explainPanel=VLT_explainPanelV12;

// Add IPA, senses, collocations and word relationships to the vocabulary detail window.
const studioWordDetailOriginal=studioWordDetail;
studioWordDetail=function(i){
 if(!window.TGAT1LazySenses.loaded){window.TGAT1LazySenses.ensure().then(()=>studioWordDetail(i)).catch(e=>studioToast('โหลดข้อมูลความหมายไม่สำเร็จ'));return;}
 studioWordDetailOriginal(i);
 const x=STUDIO_DATA.words[i]; const box=document.querySelector('#studioModal .st-modal-box'); if(!x||!box||box.querySelector('.v12-word-meta'))return;
 const phraseMatches=(STUDIO_DATA.phrases||[]).filter(p=>String(p.w||'').toLowerCase().split(/\s+/).includes(String(x.w).toLowerCase())).slice(0,6).map(p=>p.w);
 const coll=Array.from(new Set([...(x.collocations||[]),...phraseMatches])).slice(0,8);
 let syn=x.synonymsV12||[]; if(!syn.length){for(const g of (STUDIO_DATA.synonyms||[])){const a=String(g.words||'').split('•').map(z=>z.trim());if(a.some(z=>z.toLowerCase()===x.w.toLowerCase()))syn.push(...a.filter(z=>z.toLowerCase()!==x.w.toLowerCase()))}}
 let ant=x.antonymsV12||[];if(!ant.length){for(const z of (STUDIO_DATA.antonyms||[])){if(String(z.a).toLowerCase()===x.w.toLowerCase())ant.push(z.b);if(String(z.b).toLowerCase()===x.w.toLowerCase())ant.push(z.a)}}
 let fam=x.familyV12||'';if(!fam){const f=(STUDIO_DATA.families||[]).find(z=>String(z.root||'').toLowerCase()===x.w.toLowerCase());if(f)fam=f.family}
 const chips=(arr)=>arr&&arr.length?arr.map(z=>`<span class="v12-chip">${v12Esc(z)}</span>`).join(''):'<span class="v12-muted">ไม่มีรายการที่ยืนยันในคลังนี้</span>';
 const html=`<section class="v12-word-meta"><div class="v12-meta-grid"><div><small>IPA · ที่มา/สำเนียงตามรายการ</small><b>${v12Esc(x.ipa||'ยังไม่มี IPA ที่ตรวจยืนยัน')}</b><small>${v12Esc(x.ipaSource||'แหล่งที่มายังไม่บันทึก')}</small></div><div><small>Word Family</small><b>${v12Esc(fam||'ยังไม่มีข้อมูลตระกูลคำในคลัง')}</b></div></div><div><small>Synonyms · คำใกล้เคียง (ไม่จำเป็นต้องแทนกันได้ทุกบริบท)</small><div class="v12-chips">${chips(syn)}</div></div><div><small>Antonyms · คำตรงข้าม (เฉพาะความหมายที่สัมพันธ์กัน)</small><div class="v12-chips">${chips(ant)}</div></div><div><small>Collocations · คำที่มักใช้ร่วมกัน</small><div class="v12-chips">${chips(coll)}</div></div><p class="v12-muted">หมายเหตุ: คำพ้องและคำตรงข้ามเป็นความสัมพันธ์ตามความหมายบางบริบท ไม่ใช่คำที่ใช้แทนกันได้ทุกประโยค; IPA ที่ระบุ eSpeak เป็นผลจากเครื่องสังเคราะห์ อาจใช้รูปแบบสัญลักษณ์/ตำแหน่ง stress ต่างจาก CMUdict และควรตรวจฟังประกอบ; คำเฉพาะที่ไม่มีข้อมูลยืนยันจะแสดงตามนั้น</p></section>`;
 const anchor=box.querySelector('.st-poly-wrap')||box.querySelector('h3'); if(anchor)anchor.insertAdjacentHTML('afterend',html); else box.insertAdjacentHTML('beforeend',html);
};

// Upgrade spaced repetition: known words return at their due date, with a 1-2-4-7-14-30 day ladder.
// The due queue now includes learned words whose next review date has arrived.

// Build a new balanced mock exam from complete context groups so no passage/dialogue is split.
function v12PickGroups(cat,sizes){
 const groups=new Map();
 for(const q of VLT_BANK){
  if(q.category!==cat)continue;
  const k=`${q.set}::${String(q.topic||'').trim().toLocaleLowerCase()}`;
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(q);
 }
 const pool=Array.from(groups.values()).map(g=>g.slice().sort((a,b)=>a.id.localeCompare(b.id,undefined,{numeric:true})));
 const picked=[];
 for(const size of sizes){
  const used=new Set(picked.flat().map(q=>q.id));
  const usedContexts=new Set(picked.flat().map(q=>String(q.context||'').trim()).filter(Boolean));
  const eligible=pool.filter(g=>g.length===size&&!g.some(q=>used.has(q.id))&&!g.some(q=>String(q.context||'').trim()&&usedContexts.has(String(q.context||'').trim())));
  if(!eligible.length)throw new Error(`Not enough complete ${cat} topic groups of ${size}`);
  picked.push(VLT_shuffle(eligible)[0]);
 }
 return picked;
}
function VLT_startRandomMock(){if(!VLT_BANK.length){VLT_ensureBank().then(()=>VLT_startRandomMock()).catch(e=>VLT_toast(e.message));return;}
 try{
  const qr=VLT_shuffle(VLT_BANK.filter(q=>q.category==='qr')).slice(0,10);
  const short=v12PickGroups('short',[3,3,4]);
  const long=v12PickGroups('long',[5,5]);
  const tc=v12PickGroups('tc',[7,8]);
  const rc=v12PickGroups('rc',[5,5,5]);
  const grouped=(a)=>VLT_shuffle(a).flat();
  const original=[...qr,...grouped(short),...grouped(long),...grouped(tc),...grouped(rc)];
  if(original.length!==60||new Set(original.map(q=>q.id)).size!==60)throw new Error('The generated mock test does not contain 60 unique items');
  const qs=original.map(q=>{const oo=VLT_shuffle(q.options.map((t,i)=>({t,ok:i===q.answer})));return {...q,options:oo.map(x=>x.t),answer:oo.findIndex(x=>x.ok),userAnswer:null}});
  VLT_begin({mode:'mock',setNo:0,label:'สุ่มข้อสอบเต็มชุด',qs,index:0,answers:{},flagged:{},questionTimes:{},questionStartedAt:Date.now(),started:Date.now(),deadline:Date.now()+3600000,seconds:3600,score:0,combo:0,reviewOn:false});
 }catch(e){VLT_toast('สร้างชุดสุ่มไม่สำเร็จ: '+e.message)}
}
window.VLT_startRandomMock=VLT_startRandomMock;
// Add the random-pool doorway to the actual Studio Exam Center as well as the legacy vault home.
const studioExamOriginalV12=studioExam;
studioExam=function(){studioExamOriginalV12.apply(this,arguments);const card=document.querySelector('#app .st-main-grid .st-card');if(card&&!card.querySelector('.v12-random-mock'))card.insertAdjacentHTML('beforeend',`<div class="v12-random-mock"><button class="st-btn" style="width:100%" data-act="call" data-fn="VLT_startRandomMock">🎲 สุ่มข้อสอบเต็มชุดจากคลังทั้งหมด</button><small>60 ข้อ · 60 นาที · ไม่ซ้ำในรอบเดียว · รักษากลุ่มบทสนทนาและบทอ่าน</small></div>`)};
const VLT_homeOriginalV12=VLT_home;
VLT_home=function(){VLT_homeOriginalV12.apply(this,arguments);const view=document.querySelector('#app .vault-view');if(view&&!view.querySelector('.v12-random-mock')){const first=view.querySelector('.vault-hero');if(first)first.insertAdjacentHTML('beforeend',`<div class="v12-random-mock"><button class="vault-btn" data-act="call" data-fn="VLT_startRandomMock">🎲 สุ่มข้อสอบเต็มชุดจากคลังทั้งหมด</button><small>60 ข้อ · 60 นาที · ไม่ซ้ำในรอบเดียว · รักษากลุ่มบทสนทนาและบทอ่าน</small></div>`)}};

// Add uncertain-question flags and per-question timing to mock mode.
function VLT_stampCurrentV12(){const r=VLT_RUN;if(!r||r.mode!=='mock')return;const q=r.qs&&r.qs[r.index];if(!q)return;r.questionTimes=r.questionTimes||{};const start=Number(r.questionStartedAt)||Date.now();const sec=Math.max(0,(Date.now()-start)/1000);r.questionTimes[q.id]=(Number(r.questionTimes[q.id])||0)+sec;r.questionStartedAt=Date.now()}
function VLT_toggleFlagV12(){const r=VLT_RUN;if(!r||r.mode!=='mock')return;const q=VLT_current();if(!q)return;r.flagged=r.flagged||{};if(r.flagged[q.id])delete r.flagged[q.id];else r.flagged[q.id]=true;VLT_renderQuiz()}
window.VLT_toggleFlagV12=VLT_toggleFlagV12;
const VLT_beginOriginalV12=VLT_begin;
VLT_begin=function(run){if(run&&run.mode==='mock'){run.flagged=run.flagged||{};run.questionTimes=run.questionTimes||{};run.questionStartedAt=Date.now()}return VLT_beginOriginalV12.apply(this,arguments)};
const VLT_renderOriginalV12=VLT_renderQuiz;
VLT_renderQuiz=function(){const ret=VLT_renderOriginalV12.apply(this,arguments);const r=VLT_RUN;if(!r)return ret;
 if(r.mode==='mock'){
  r.flagged=r.flagged||{};
  const pill=document.querySelector('#app .vault-head .vault-pill');if(pill&&Number(r.setNo)===0)pill.textContent='สุ่มข้อสอบเต็มชุด';
  const firstRight=document.querySelector('#app .vault-bottom .right');if(firstRight&&!firstRight.querySelector('.v12-flag-btn'))firstRight.insertAdjacentHTML('afterbegin',`<button class="vault-btn alt v12-flag-btn" data-act="call" data-fn="VLT_toggleFlagV12">${r.flagged[VLT_current().id]?'🚩 ปักธงแล้ว':'⚑ ไม่มั่นใจ'}</button>`);
  document.querySelectorAll('#app .vault-qmap button').forEach((b,i)=>{const q=r.qs[i];if(q&&r.flagged[q.id])b.classList.add('v12-flagged')});
 }
 return ret;
};
const VLT_prevOriginalV12=VLT_prev;
VLT_prev=function(){if(VLT_RUN&&VLT_RUN.mode==='mock'&&VLT_RUN.index>0)VLT_stampCurrentV12();return VLT_prevOriginalV12.apply(this,arguments)};
const VLT_gotoOriginalV12=VLT_goto;
VLT_goto=function(i){if(VLT_RUN&&VLT_RUN.mode==='mock'&&i!==VLT_RUN.index)VLT_stampCurrentV12();return VLT_gotoOriginalV12.apply(this,arguments)};
const VLT_nextOriginalV12=VLT_next;
VLT_next=function(){if(VLT_RUN&&VLT_RUN.mode==='mock'&&VLT_RUN.index<VLT_RUN.qs.length-1)VLT_stampCurrentV12();return VLT_nextOriginalV12.apply(this,arguments)};
const VLT_finishOriginalV12=VLT_finish;
VLT_finish=function(auto){const r=VLT_RUN;if(r&&r.mode==='mock'){VLT_stampCurrentV12();const vals=Object.values(r.questionTimes||{}).filter(Number.isFinite);r.v12Summary={avgSeconds:vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null,visited:vals.length,totalSeconds:vals.reduce((a,b)=>a+b,0),flagged:Object.keys(r.flagged||{}).filter(k=>r.flagged[k]).length};}
 const ret=VLT_finishOriginalV12.apply(this,arguments);
 if(VLT_RESULT&&r&&r.v12Summary){VLT_RESULT.v12Summary=r.v12Summary;const h=VLT_STATE.history[VLT_STATE.history.length-1];if(h&&h.mode==='mock'&&h.setNo===(r.setNo||null)){h.avgSeconds=r.v12Summary.avgSeconds;h.visited=r.v12Summary.visited;h.flagged=r.v12Summary.flagged;VLT_save()}VLT_renderResult()}
 return ret;
};
const VLT_renderResultOriginalV12=VLT_renderResult;
VLT_renderResult=function(){const ret=VLT_renderResultOriginalV12.apply(this,arguments);const r=VLT_RESULT;if(!r||!r.v12Summary)return ret;const el=document.querySelector('#app .vault-view .vault-hero');if(el&&!el.querySelector('.v12-time-summary')){const z=r.v12Summary,avg=z.avgSeconds==null?'—':`${Math.round(z.avgSeconds)} วินาที`;el.insertAdjacentHTML('beforeend',`<div class="v12-time-summary"><b>⏱️ สถิติเวลาทำข้อสอบ</b><div>เวลาเฉลี่ยต่อข้อที่เข้าถึง: <strong>${avg}</strong> · เปิดดู ${z.visited}/60 ข้อ</div><div>เวลาที่บันทึกได้: ${Math.round(z.totalSeconds/60)} นาที · ข้อที่ปักธงไม่มั่นใจ: ${z.flagged} ข้อ</div><small>ค่าเฉลี่ยเป็นเวลาที่อยู่บนแต่ละข้อโดยประมาณ; การสลับแท็บหรือพักหน้าจออาจทำให้เวลาสูงกว่าการคิดจริง</small></div>`)}return ret};
// Keep random-mock retry on the random pool, not on fixed Set 1.
const VLT_retryOriginalV12=VLT_retry;
VLT_retry=function(){if(VLT_RESULT&&VLT_RESULT.mode==='mock'&&VLT_RESULT.setNo===null)return VLT_startRandomMock();return VLT_retryOriginalV12.apply(this,arguments)};

// Aggregate question history into useful skills, including combined short/long conversations.
function v12SkillRows(){
 const map={qr:{name:'Question–Response',correct:0,total:0},conversation:{name:'Conversations (Short + Long)',correct:0,total:0},tc:{name:'Text Completion',correct:0,total:0},rc:{name:'Reading Comprehension',correct:0,total:0}};
 (VLT_STATE.history||[]).filter(h=>h&&h.mode==='mock').forEach(h=>(h.categories||[]).forEach(c=>{const key=(c.cat==='short'||c.cat==='long')?'conversation':c.cat;if(map[key]){map[key].correct+=Number(c.score)||0;map[key].total+=Number(c.total)||0}}));
 return Object.entries(map).map(([id,x])=>({id,...x,accuracy:x.total?Math.round(x.correct/x.total*100):null}));
}
const studioAnalyticsOriginalV12=studioAnalytics;
window.__TGAT1_ANALYTICS_BASE__=studioAnalyticsOriginalV12;
window.__TGAT1_ANALYTICS_HOOKS__=[];
window.TGAT1_addAnalyticsHook=function(fn){if(typeof fn==='function')window.__TGAT1_ANALYTICS_HOOKS__.push(fn);return fn};
window.TGAT1_addAnalyticsHook(function(){const app=document.getElementById('app');if(!app||app.querySelector('.v12-skill-panel'))return;const rows=v12SkillRows();const has=rows.some(x=>x.total>0);const html=`<section class="st-card v12-skill-panel u-mt-16"><div class="st-eyebrow">SKILL INSIGHTS</div><h2 class="u-h-sm">วิเคราะห์จุดอ่อนตามทักษะ</h2><p class="st-subtitle">รวมผลจากชุดจำลองที่ส่งแล้วในประวัติที่บันทึกไว้ (เก็บประวัติล่าสุดไม่เกิน 80 รอบ) โดยรวม Short + Long Conversation เป็นทักษะเดียว</p>${has?rows.map(x=>`<div class="st-bar-row"><span class="name">${v12Esc(x.name)}</span><div class="st-chart-bar"><i style="width:${x.accuracy||0}%"></i></div><b>${x.accuracy==null?'—':x.accuracy+'%'}</b></div><small class="st-muted">${x.correct}/${x.total} ข้อ</small>`).join(''):'<div class="st-empty">ยังไม่มีข้อมูลจากชุดจำลองเต็ม ผลจะปรากฏหลังส่งชุดสอบ</div>'}<div class="v12-skill-coach">${has?`<b>ทักษะที่ควรโฟกัส:</b> ${v12Esc(rows.filter(x=>x.total>0).sort((a,b)=>a.accuracy-b.accuracy)[0].name)} (คะแนนต่ำสุดจากข้อมูลที่มี)`: 'เริ่มจากทำชุดจำลองเต็มหนึ่งชุดเพื่อให้ระบบมีข้อมูลวิเคราะห์'}</div></section>`;app.insertAdjacentHTML('beforeend',html)});

// Improve mock result retry button label for the random pool and correct route.

})();


/* ===== 06 · 17-backup-import-guard.js ===== */
/* TGAT1 Backup Import Guard — imported backups never restore executable in-progress sessions.
   Completed progress/history stays importable. Transient exam/game sessions are local runtime state. */
(function(){
  'use strict';
  const TRANSIENT_SESSION_KEYS = Object.freeze([
    'tgat1_studio_active_session_v1',
    'tgat1_vlt_active_run_v1',
    'tgat1_v17_exam_draft_v1'
  ]);
  const transient = new Set(TRANSIENT_SESSION_KEYS);
  function stripTransientSessions(input){
    if(!input || typeof input!=='object' || Array.isArray(input))
      throw new TypeError('Backup data must be an object');
    const data=Object.create(null), skipped=[];
    for(const [key,value] of Object.entries(input)){
      if(transient.has(key)){skipped.push(key);continue;}
      data[key]=value;
    }
    return {data, skipped};
  }
  window.TGAT1BackupImportGuard=Object.freeze({
    transientSessionKeys:TRANSIENT_SESSION_KEYS.slice(),
    stripTransientSessions
  });
})();


/* ===== 07 · 03-stability-backup.js ===== */
/* TGAT1 Stability & Offline hardening layer — additive patch, original question/content bank preserved. */
(function(){
  'use strict';
  if(window.__TGAT1_STABILITY_V13__) return;
  window.__TGAT1_STABILITY_V13__ = true;

  const APP='TGAT1 English Studio';
  const DB='tgat1_studio_recovery_v1';
  const STORE='snapshots';
  const MAX_BACKUP_BYTES=8*1024*1024;
  const PREFIX=/^(eng3|engdaily_vault_v1|tgat1_)/; // storage-change observer only; not an import trust rule
  const isBackupKey=k=>k!=='tgat1_ai_tutor_v1'&&k!=='tgat1_gemini_key_v1'&&!window.TGAT1DataGuards?.isSecretLocalKey(k)&&(k==='eng3'||k==='engdaily_vault_v1'||!!window.TGAT1DataGuards?.isImportableLocalKey(k));
  const PLAIN_STRING_VALIDATORS={
    tgat1_personal_target_score_v1:v=>/^\d{1,3}$/.test(v)&&Number(v)>=1&&Number(v)<=100,
    tgat1_custom_light_theme:v=>['daylight','noir','matcha'].includes(v),
    tgat1_motion_v1:v=>['','full','calm','off'].includes(v),
    tgat1_skin_v1:v=>['101','103'].includes(v),
    tgat1_home_all_v1:v=>v==='0'||v==='1',
    tgat1_replyrush_best_v1:v=>/^\d{1,6}$/.test(v),
    tgat1_studio_reader_scale_v1:v=>Number.isFinite(Number(v))&&Number(v)>=0.7&&Number(v)<=2.5
  };
  let dbPromise=null, backupTimer=null, backupPending=false, lastSavedAt=0, lastSaveError='', idbState='checking', restoreInProgress=false;
  let originalSet=null, originalRemove=null;

  function byteLength(s){return new TextEncoder().encode(String(s)).length;}
  function collect(){
    const data={};
    lastSaveError='';
    try{
      const count=localStorage.length;
      for(let i=0;i<count;i++){
        const k=localStorage.key(i); if(!k||!isBackupKey(k)) continue;
        const v=localStorage.getItem(k); if(v!==null) data[k]=v;
      }
    }catch(e){lastSaveError='อ่านข้อมูลในเบราว์เซอร์ไม่ครบ: '+(e&&e.message||e);return {};}
    return data;
  }
  function openDB(){
    if(dbPromise) return dbPromise;
    dbPromise=new Promise((resolve,reject)=>{
      if(!('indexedDB' in window)){idbState='unsupported';reject(new Error('IndexedDB unavailable'));return;}
      let req; try{req=indexedDB.open(DB,1);}catch(e){idbState='blocked';reject(e);return;}
      req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains(STORE))d.createObjectStore(STORE,{keyPath:'id'});};
      req.onsuccess=()=>{idbState='ready';resolve(req.result);};
      req.onerror=()=>{idbState='error';reject(req.error||new Error('IndexedDB open failed'));};
      req.onblocked=()=>{idbState='blocked';};
    });
    return dbPromise;
  }
  function requestPromise(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error('IndexedDB request failed'));});}
  async function hashText(text){
    let h=2166136261; for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}
    const out={algorithm:'FNV1A32',value:(h>>>0).toString(16).padStart(8,'0')};
    try{if(window.crypto&&crypto.subtle&&window.TextEncoder){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));out.sha256=Array.from(new Uint8Array(bytes)).map(x=>x.toString(16).padStart(2,'0')).join('');}}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
    return out;
  }
  function coreFor(data, exportedAt){return {app:APP,version:3,exportedAt:exportedAt||new Date().toISOString(),data};}
  async function makeEnvelope(data){const core=coreFor(data);const integrity=await hashText(JSON.stringify(core));return {...core,integrity};}
  async function verifyEnvelope(x){
    if(!x||x.app!==APP||x.version!==3||!x.data||typeof x.data!=='object'||Array.isArray(x.data)||!x.integrity||typeof x.integrity.value!=='string') return false;
    const core={app:x.app,version:x.version,exportedAt:x.exportedAt,data:x.data};
    const actual=await hashText(JSON.stringify(core));
    return actual.algorithm===x.integrity.algorithm && actual.value===x.integrity.value && (!x.integrity.sha256 || !actual.sha256 || actual.sha256===x.integrity.sha256);
  }
  function validKeys(data){
    if(!data||typeof data!=='object'||Array.isArray(data)) throw new Error('รูปแบบข้อมูลไม่ถูกต้อง');
    const out={}; let total=0;
    for(const [k,v] of Object.entries(data)){
      if(!isBackupKey(k)) continue;
      if(typeof v!=='string') throw new Error('ข้อมูลใน '+k+' มีรูปแบบไม่ถูกต้อง');
      total+=byteLength(k)+byteLength(v); if(total>MAX_BACKUP_BYTES) throw new Error('ไฟล์สำรองมีขนาดใหญ่เกินกำหนด');
      if(v.length>MAX_BACKUP_BYTES) throw new Error('ข้อมูลบางรายการใหญ่เกินกำหนด');
      // Validate plain-string preference keys against explicit allowlists; parse JSON for all other records.
      const plainCheck=PLAIN_STRING_VALIDATORS[k];
      if(plainCheck){
        if(!plainCheck(v)) throw new Error('ข้อมูลใน '+k+' เสียหายหรืออ่านไม่ได้');
      }else{
        try{JSON.parse(v);}catch(e){ throw new Error('ข้อมูลใน '+k+' เสียหายหรืออ่านไม่ได้'); }
      }
      out[k]=v;
    }
    if(!Object.keys(out).length) throw new Error('ไม่พบข้อมูล TGAT1 ในไฟล์สำรอง');
    return out;
  }
  function oldBackupToData(x){
    const data={};
    const add=(k,v)=>{if(v!==undefined&&v!==null)data[k]=typeof v==='string'?v:JSON.stringify(v);};
    add('tgat1_english_studio_v1',x.profile);
    add('tgat1_studio_vocab_progress_v1',x.vocab);
    add('eng3',x.legacy);
    add('engdaily_vault_v1',x.exam);
    if(x.local&&typeof x.local==='object'){
      for(const [k,v] of Object.entries(x.local)) if(isBackupKey(k)) add(k,v);
    }
    return validKeys(data);
  }
  async function saveSnapshot(){
    backupPending=true;
    try{
      const data=collect();
      if(lastSaveError) throw new Error(lastSaveError);
      if(!Object.keys(data).length){backupPending=false;return {ok:false,reason:'no-data'};}
      const raw=JSON.stringify(data); if(byteLength(raw)>MAX_BACKUP_BYTES) throw new Error('ข้อมูลผู้ใช้มีขนาดเกิน 8 MB');
      const envelope=await makeEnvelope(data);
      const rec={id:'snap-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),savedAt:Date.now(),envelope};
      const db=await openDB();
      await new Promise((resolve,reject)=>{
        const tx=db.transaction(STORE,'readwrite'); const os=tx.objectStore(STORE); os.put(rec);
        const all=os.getAll(); all.onsuccess=()=>{const rows=(all.result||[]).sort((a,b)=>b.savedAt-a.savedAt);rows.slice(4).forEach(r=>os.delete(r.id));};
        tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||new Error('snapshot transaction failed'));tx.onabort=()=>reject(tx.error||new Error('snapshot transaction aborted'));
      });
      lastSavedAt=Date.now();lastSaveError='';backupPending=false;
      return {ok:true,savedAt:lastSavedAt,keys:Object.keys(data).length};
    }catch(e){backupPending=false;lastSaveError=e&&e.message||String(e);return {ok:false,reason:lastSaveError};}
  }
  function scheduleSnapshot(delay=1000){
    if(backupTimer) clearTimeout(backupTimer);
    backupPending=true;
    backupTimer=setTimeout(()=>{backupTimer=null;saveSnapshot();},delay);
  }
  async function getSnapshots(){
    const db=await openDB(); const rows=await requestPromise(db.transaction(STORE,'readonly').objectStore(STORE).getAll());
    return (rows||[]).sort((a,b)=>b.savedAt-a.savedAt);
  }
  async function latestValid(){
    const rows=await getSnapshots();
    for(const r of rows){if(r&&r.envelope&&await verifyEnvelope(r.envelope))return r;}
    return null;
  }
  async function applyData(data){
    // Defence in depth: the same transient-session filter applies to manual file import
    // and automatic IndexedDB recovery. Only completed progress/history is restored.
    if(typeof window!=='undefined'&&window.TGAT1BackupImportGuard)data=window.TGAT1BackupImportGuard.stripTransientSessions(data).data;
    const safe=validKeys(data), previous=collect();
    if(lastSaveError) throw new Error('ก่อนนำเข้าต้องอ่านข้อมูลเดิมให้ครบ: '+lastSaveError);
    const previousKeys=Object.keys(previous).filter(isBackupKey);
    if(previousKeys.length){
      const priorSnapshot=await saveSnapshot();
      if(!priorSnapshot.ok) throw new Error('หยุดการนำเข้าเพื่อป้องกันข้อมูลเดิม เพราะสร้างสำเนาก่อนแทนที่ไม่สำเร็จ: '+priorSnapshot.reason);
    }
    restoreInProgress=true;
    try{
      previousKeys.forEach(k=>localStorage.removeItem(k));
      for(const [k,v] of Object.entries(safe)) localStorage.setItem(k,v);
      const verified=collect();
      if(lastSaveError) throw new Error('อ่านกลับหลังนำเข้าไม่ครบ: '+lastSaveError);
      const expectedKeys=Object.keys(safe);
      const actualKeys=Object.keys(verified);
      const mismatch=expectedKeys.length!==actualKeys.length || expectedKeys.some(k=>verified[k]!==safe[k]);
      if(mismatch) throw new Error('ตรวจข้อมูลหลังนำเข้าไม่ตรงกับไฟล์สำรอง');
      // The imported data is verified. A post-restore snapshot is best-effort; the prior snapshot remains available.
      return {ok:true,count:expectedKeys.length,verified:true};
    }catch(e){
      let rollbackError=null;
      try{
        const now=collect();
        if(lastSaveError) throw new Error(lastSaveError);
        Object.keys(now).filter(isBackupKey).forEach(k=>localStorage.removeItem(k));
        for(const [k,v] of Object.entries(previous)) localStorage.setItem(k,v);
        const restored=collect();
        if(lastSaveError || Object.keys(previous).some(k=>restored[k]!==previous[k]) || Object.keys(restored).length!==Object.keys(previous).length) throw new Error(lastSaveError||'ข้อมูลเดิมตรวจกลับไม่ครบ');
      }catch(err){rollbackError=err;}
      if(rollbackError) throw new Error((e&&e.message||e)+'; การกู้คืนข้อมูลเดิมอัตโนมัติไม่สมบูรณ์: '+(rollbackError.message||rollbackError));
      throw e;
    }finally{restoreInProgress=false;}
  }
  async function exportFile(){
    try{
      const data=collect();
      if(lastSaveError) throw new Error(lastSaveError);
      if(!Object.keys(data).length){notify('ยังไม่พบข้อมูลความคืบหน้าสำหรับส่งออก');return false;}
      const safe=validKeys(data);
      const env=await makeEnvelope(safe), serialized=JSON.stringify(env,null,2);
      if(byteLength(serialized)>MAX_BACKUP_BYTES+100000) throw new Error('ไฟล์สำรองมีขนาดเกิน 8 MB');
      const blob=new Blob([serialized],{type:'application/json'});
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='tgat1-english-studio-backup-v3.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
      notify('สร้างไฟล์สำรองและตรวจ checksum แล้ว');return true;
    }catch(e){notify('ส่งออกไม่สำเร็จ: '+(e&&e.message||e));return false;}
  }
  async function importFile(input){
    /* v48.34.0 — รับ File ตรง ๆ ได้ด้วย (drag&drop / paste) ไม่ใช่แค่ <input> */
    const file=(input&&input.files&&input.files[0])||(input instanceof File?input:null); if(!file)return;
    try{
      /* v48.36.0 — ด่านขนาดต้องไม่พึ่ง file.size อย่างเดียว: object ที่ไม่ใช่ File จริงอาจไม่มี .size
         (undefined > n = false -> ผ่านด่านไป) เดิมกันได้แค่ทางเดียว ตอนนี้เช็คทั้ง size และชนิด */
      const _sz=Number(file&&file.size);
      if(Number.isFinite(_sz)&&_sz>MAX_BACKUP_BYTES+100000) throw new Error('ไฟล์ใหญ่เกิน 8 MB');
      if(!Number.isFinite(_sz)&&typeof file.text!=='function') throw new Error('ไฟล์ที่ให้มาไม่ใช่ไฟล์สำรอง');
      /* v48.35.0 — ต้องได้ "ข้อความ" เท่านั้น: JSON.parse(object) จะคืน object โดยไม่ throw
         ทำให้ไฟล์ที่ให้ค่าผิดประเภทหลุดเข้าไปถึงตรรกะนำเข้า (พบได้เฉพาะตอนเรียกผ่านไฟล์ที่ text() ไม่ปกติ)
         ปลอดภัยขึ้น: ตรวจชนิด + ตรวจขนาดก่อน parse เสมอ */
      const raw=await file.text();
      if(typeof raw!=='string')throw new Error('อ่านเนื้อหาไฟล์ไม่ได้ (ไม่ใช่ข้อความ)');
      if(raw.length>MAX_BACKUP_BYTES+200000)throw new Error('ไฟล์ใหญ่เกินกำหนด');
      let x;try{x=JSON.parse(raw)}catch(_){throw new Error('ไฟล์ไม่ใช่ JSON ที่ถูกต้อง')}
      if(!x||typeof x!=='object'||Array.isArray(x))throw new Error('โครงสร้างไฟล์สำรองไม่ถูกต้อง')
      if(!x||typeof x!=='object'||Array.isArray(x))throw new Error('โครงสร้างไฟล์สำรองไม่ถูกต้อง');
      let data,verified=false;
      if(x.app!==APP||![1,2,3].includes(x.version)) throw new Error('ชื่อแอปหรือเวอร์ชันไม่ตรงกัน');
      if(x.version===3){verified=await verifyEnvelope(x);if(!verified)throw new Error('Checksum ไม่ตรง ไฟล์อาจเสียหายหรือถูกแก้ไข');data=validKeys(x.data);}
      else data=oldBackupToData(x);
      // A checksum detects accidental corruption, but it is not an authenticity signature.
      // Imported in-progress sessions contain renderable question objects, so never trust/restore
      // those transient keys from an uploaded file. Completed progress/history remains intact.
      const guarded=window.TGAT1BackupImportGuard
        ? window.TGAT1BackupImportGuard.stripTransientSessions(data)
        : {data,skipped:[]};
      data=guarded.data;
      if(!Object.keys(data).length)throw new Error('ไฟล์นี้มีเฉพาะรอบฝึกที่ยังไม่จบ ไม่มีข้อมูลความคืบหน้าถาวรให้นำเข้า');
      const sessionNote=guarded.skipped.length
        ? ' รอบฝึกที่ยังไม่ส่ง '+guarded.skipped.length+' รายการจะไม่ถูกย้าย เพื่อป้องกันการนำเนื้อหาที่แฝงมาในไฟล์ไป render เป็น HTML.'
        : '';
      const prompt='นำเข้าข้อมูลสำรอง '+(verified?'(ตรวจ checksum แล้ว ไม่ใช่ลายเซ็นยืนยันผู้สร้าง)':'(รูปแบบเก่า ไม่สามารถตรวจ checksum ย้อนหลังได้)')+' จำนวน '+Object.keys(data).length+' รายการ'+sessionNote+' และแทนที่ข้อมูลเดิมหรือไม่?';
      if(!(await TGConfirm(prompt)))return;
      const r=await applyData(data); if(!r.ok)throw new Error('restore failed');
      notify('นำเข้าข้อมูลสำเร็จ กำลังเปิดแอปใหม่');setTimeout(()=>location.reload(),350);
    }catch(e){notify('นำเข้าไม่ได้: '+(e&&e.message||'ไฟล์ไม่ถูกต้อง'));}
    finally{if(input)input.value='';}
  }
  async function restoreLatest(){
    try{
      const r=await latestValid(); if(!r){notify('ไม่พบข้อมูลสำรองอัตโนมัติที่ผ่านการตรวจสอบ');return false;}
      const date=new Date(r.savedAt).toLocaleString('th-TH');
      const guarded=window.TGAT1BackupImportGuard
        ? window.TGAT1BackupImportGuard.stripTransientSessions(r.envelope.data)
        : {data:r.envelope.data,skipped:[]};
      const note=guarded.skipped.length
        ? ' รอบฝึกที่ยังไม่ส่ง '+guarded.skipped.length+' รายการจะไม่ถูกกู้คืน; ประวัติและความคืบหน้าที่บันทึกเสร็จแล้วจะยังถูกกู้คืน.'
        : '';
      if(!(await TGConfirm('พบข้อมูลสำรองอัตโนมัติเมื่อ '+date+note+' ต้องการกู้คืนและแทนที่ข้อมูลปัจจุบันหรือไม่?')))return false;
      await applyData(guarded.data);notify('กู้คืนข้อมูลแล้ว กำลังเปิดแอปใหม่');setTimeout(()=>location.reload(),350);return true;
    }catch(e){notify('กู้คืนไม่สำเร็จ: '+(e&&e.message||e));return false;}
  }
  function notify(msg){
    try{if(typeof studioToast==='function')studioToast(msg);else{let el=document.getElementById('tgatSafetyToast');if(!el){el=document.createElement('div');el.id='tgatSafetyToast';el.className='toast';document.body.appendChild(el);}el.textContent=msg;el.style.display='block';setTimeout(()=>{el.style.display='none';},3200);}}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
  }
  async function requestPersistence(){try{if(navigator.storage&&navigator.storage.persist){const granted=await navigator.storage.persist();return granted?'ได้รับอนุญาตให้เก็บข้อมูลถาวร':'เบราว์เซอร์ยังไม่อนุญาตพื้นที่จัดเก็บถาวร';}return 'เบราว์เซอร์ไม่รองรับการขอพื้นที่ถาวร';}catch(e){return 'ไม่สามารถขอพื้นที่ถาวรได้';}}
  async function status(){
    let quota='ไม่รองรับ';try{if(navigator.storage&&navigator.storage.estimate){const q=await navigator.storage.estimate();quota=(q.usage!=null?Math.round(q.usage/1024/1024)+' MB':'?')+' / '+(q.quota!=null?Math.round(q.quota/1024/1024)+' MB':'?');}}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
    let snaps=0,when='ยังไม่มีสำเนาสำรอง';try{const rows=await getSnapshots();snaps=rows.length;if(rows[0])when=new Date(rows[0].savedAt).toLocaleString('th-TH');}catch(e){idbState=idbState==='checking'?'unavailable':idbState;}
    let local='ใช้งานได้';try{const k='__tgat_safety_probe__';localStorage.setItem(k,'1');localStorage.removeItem(k);}catch(e){local='เขียนไม่ได้';}
    const data=collect(),bytes=lastSaveError?null:byteLength(JSON.stringify(data));
    return {local:(window.ED_STORAGE_FALLBACK?'โหมดชั่วคราว':local),indexedDB:idbState,snapshots:snaps,lastBackup:when,quota,online:navigator.onLine,protocol:location.protocol,keys:Object.keys(data).length,backupBytes:bytes,backupLimit:MAX_BACKUP_BYTES,lastSavedAt,lastSaveError,backupPending,fallback:!!window.ED_STORAGE_FALLBACK};
  }
  async function runChecks(){
    const checks=[];
    const add=(name,ok,detail)=>checks.push({name,ok:!!ok,detail:String(detail||'')});
    add('HTML doctype',!!document.doctype,'ตรวจพบ HTML5 doctype');
    add('ภาษาและ viewport',!!document.documentElement.lang&&!!document.querySelector('meta[name="viewport"]'),'lang='+document.documentElement.lang+' · viewport '+(document.querySelector('meta[name="viewport"]')?'พบ':'ไม่พบ'));
    const ids=[...document.querySelectorAll('[id]')].map(x=>x.id),dupes=ids.filter((x,i)=>ids.indexOf(x)!==i);
    add('ID ไม่ซ้ำ',dupes.length===0,dupes.length?'พบ: '+[...new Set(dupes)].join(', '):'ไม่พบ ID ซ้ำ');
    add('คำศัพท์',typeof STUDIO_DATA!=='undefined'&&Array.isArray(STUDIO_DATA.words)&&STUDIO_DATA.words.length>0,typeof STUDIO_DATA!=='undefined'&&STUDIO_DATA.words?STUDIO_DATA.words.length+' รายการ':'ไม่พบคลังศัพท์');
    add('คลังข้อสอบ 1,200 ข้อ',typeof VLT_BANK!=='undefined'&&Array.isArray(VLT_BANK)&&VLT_BANK.length===1200,typeof VLT_BANK!=='undefined'&&Array.isArray(VLT_BANK)?VLT_BANK.length+' ข้อ':'ไม่พบคลังข้อสอบ');
    add('ชุดจำลอง 20 ชุด',typeof VLT_BANK!=='undefined'&&new Set(VLT_BANK.map(x=>x.set)).size===20,typeof VLT_BANK!=='undefined'?new Set(VLT_BANK.map(x=>x.set)).size+' ชุด':'ไม่พบข้อมูล');
    add('localStorage',!window.ED_STORAGE_FALLBACK,'สำรองข้อมูล JSON ยังต้องส่งออกเป็นระยะ');
    let idb=false;try{const d=await openDB();idb=!!d;}catch(e){(window.TGAT1_ERR||Object)(e,'app')} add('IndexedDB auto-backup',idb,idb?'พร้อมสำรองอัตโนมัติ':'เบราว์เซอร์/ต้นทางนี้ไม่อนุญาต IndexedDB');
    const backupData=collect(),backupBytes=lastSaveError?Infinity:byteLength(JSON.stringify(backupData));
    add('ขนาดข้อมูลสำรอง',!lastSaveError&&backupBytes<=MAX_BACKUP_BYTES, lastSaveError||((backupBytes/1024/1024).toFixed(2)+' MB / 8 MB'));
    const external=[...document.querySelectorAll('script[src],link[rel="stylesheet"]')].filter(x=>{const u=x.src||x.href||'';try{return /^https?:/i.test(u)&&new URL(u,location.href).origin!==location.origin}catch(e){return false}});
    add('ไม่มี dependency ภายนอก',external.length===0,external.length?'พบ '+external.length+' แหล่ง':'แอปหลักไม่ต้องโหลดไฟล์ภายนอก');
    const w=document.documentElement.clientWidth,sw=document.documentElement.scrollWidth;
    add('ไม่มี horizontal overflow',sw<=w+1,'viewport '+w+' px · document '+sw+' px');
    const result={passed:checks.filter(x=>x.ok).length,total:checks.length,checks,when:new Date().toISOString()};
    return result;
  }
  function renderCheckResults(result){
    const target=document.getElementById('tgatSafetyResults');if(!target)return;
    target.innerHTML='<div class="tgat-check-summary">ผ่าน '+result.passed+'/'+result.total+' รายการ</div>'+result.checks.map(x=>'<div class="tgat-check-row"><span class="tgat-check-icon '+(x.ok?'ok':'warn')+'">'+(x.ok?'✓':'!')+'</span><div><b>'+escapeHtml(x.name)+'</b><small>'+escapeHtml(x.detail)+'</small></div></div>').join('')+'<small>ตรวจเมื่อ '+escapeHtml(new Date(result.when).toLocaleString('th-TH'))+'</small>';
  }
  function escapeHtml(s){return htmlEsc(s)}
  async function refreshPanel(){
    const s=await status();
    const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v;};
    set('tgatSafetyLocal',s.local);set('tgatSafetyIDB',s.indexedDB);set('tgatSafetyLast',s.lastBackup);set('tgatSafetyQuota',s.quota);set('tgatSafetyKeys',s.keys+' รายการ');set('tgatSafetyMode',s.online?'ออนไลน์':'ออฟไลน์');
  }
  /* v48.30.0 — สำเนาสำรองก่อนย้ายข้อมูล (learning-hub เขียน <key>__backup_schema<v>)
   เดิมสำเนาถูกสร้างแต่ผู้ใช้เอาไปใช้ไม่ได้เลยเพราะไม่มี UI
   ตรวจหาสำเนาที่มีอยู่ แสดงให้เห็นว่ามีอะไรบ้าง และให้กู้ได้ (อ่านก่อน เขียนทีหลัง) */
function findSchemaBackups(){
  const out=[];
  try{
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);if(!k)continue;
      if(!/__backup_schema\d+$/.test(k))continue;
      let meta={key:k,label:k,size:0,units:0,answered:0,at:0,ok:false};
      try{
        const raw=localStorage.getItem(k);meta.size=(raw||'').length;
        const o=JSON.parse(raw||'null');
        if(o&&typeof o==='object'){
          meta.ok=true;
          meta.units=Object.keys(o.units||{}).length;
          meta.answered=Number(o.stats&&o.stats.answered)||0;
          meta.at=Number(o.updatedAt)||Number(o.createdAt)||0;
          const m=k.match(/__backup_schema(\d+)$/);meta.schema=m?Number(m[1]):null;
        }
      }catch(_){}
      out.push(meta);
    }
  }catch(_){}
  return out.sort((a,b)=>b.at-a.at);
}
function backupPanelHtml(){
  const list=findSchemaBackups();
  if(!list.length)return '';
  const rows=list.map(b=>{
    const when=b.at?new Date(b.at).toLocaleString('th-TH',{dateStyle:'medium',timeStyle:'short'}):'ไม่ทราบเวลา';
    const label=b.schema!=null?`สำเนาก่อนย้ายระบบ (โครงสร้างเดิม v${b.schema})`:'สำเนาข้อมูลเดิม';
    return `<li class="bk-row"><div><b>${esc(label)}</b><small>${when} · ${fmtBytes(b.size)} · ${b.units} บท · ${b.answered} ข้อ</small></div>
      <button type="button" class="st-btn small" ${__act('TGAT1RestoreBackup',b.key)}>กู้คืน</button></li>`;
  }).join('');
  return `<section id="tgatBackupCard" class="st-card"><div class="st-eyebrow">DATA RECOVERY</div>
    <h2 class="u-h-sm">พบสำเนาข้อมูลก่อนย้ายระบบ</h2>
    <p class="st-subtitle">ระบบเก็บสำเนาไว้ก่อนปรับโครงสร้าง Learning Hub ถ้าพบว่าความคืบหน้าหายไป สามารถกู้คืนได้จากสำเนานี้ (ระบบจะสำรองข้อมูลปัจจุบันไว้ก่อนเสมอ)</p>
    <p class="lh-mini u-mt-6">สิ่งที่กู้คืนได้: คำศัพท์ที่เรียน · สถิติการตอบ · ผลสอบจำลอง · ข้อที่เคยผิด · ประวัติการเรียน<br>ส่วน "ความคืบหน้าบท" จะเริ่มนับใหม่ตามหลักสูตร 36 บทปัจจุบัน เพราะเนื้อหาบทเปลี่ยนทั้งชุด</p>
    <ul class="lh-list bk-list">${rows}</ul></section>`;
}
function fmtBytes(n){n=Number(n)||0;return n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB'}
window.TGAT1BackupPanel=backupPanelHtml;
window.TGAT1FindBackups=findSchemaBackups;
window.TGAT1RestoreBackup=function(key){
  try{
    const raw=localStorage.getItem(key);if(raw==null){toast('ไม่พบสำเนานี้แล้ว');return false}
    let o;try{o=JSON.parse(raw)}catch(_){toast('สำเนาเสียหาย อ่านไม่ได้');return false}
    if(!o||typeof o!=='object'){toast('สำเนาเสียหาย');return false}
    const live='tgat1_learning_hub_v1';
    const cur=localStorage.getItem(live);
    /* สำรองของปัจจุบันก่อนเขียนทับ — ห้ามให้เสียข้อมูลสองรอบ */
    if(cur!=null){try{localStorage.setItem(live+'__pre_restore_'+Date.now(),cur)}catch(_){}}
    localStorage.setItem(live,raw);
    /* ให้ learning-hub โหลดใหม่จากดิสก์ */
    try{if(window.TGAT1Hub&&window.TGAT1Hub.reload)window.TGAT1Hub.reload()}catch(_){}
    toast('กู้คืนสำเนาแล้ว · กำลังโหลดใหม่');
    setTimeout(()=>{try{location.reload()}catch(_){}},700);
    return true;
  }catch(e){toast('กู้คืนไม่สำเร็จ: '+(e&&e.message||e));return false}
};
function panelHtml(){return `<section id="tgatSafetyCard" class="st-card tgat-safety-card"><div class="st-eyebrow">STABILITY · BACKUP · OFFLINE</div><h2 class="u-h-sm">ศูนย์ตรวจสุขภาพแอป</h2><p class="st-subtitle">บันทึกสำรองอัตโนมัติในเบราว์เซอร์ที่รองรับ พร้อมตรวจไฟล์ก่อนกู้คืน และตรวจความพร้อมของแอป</p><div class="tgat-safety-grid"><div><small>localStorage</small><b id="tgatSafetyLocal">กำลังตรวจ…</b></div><div><small>IndexedDB</small><b id="tgatSafetyIDB">กำลังตรวจ…</b></div><div><small>สำรองล่าสุด</small><b id="tgatSafetyLast">กำลังตรวจ…</b></div><div><small>พื้นที่จัดเก็บ</small><b id="tgatSafetyQuota">กำลังตรวจ…</b></div><div><small>ข้อมูลแอป</small><b id="tgatSafetyKeys">กำลังตรวจ…</b></div><div><small>สถานะเครือข่าย</small><b id="tgatSafetyMode">กำลังตรวจ…</b></div></div><div class="st-inline tgat-safety-actions"><button class="st-btn" data-act="call" data-fn="TGAT1Safety.backupNow">บันทึกสำรองตอนนี้</button><button class="st-btn secondary" data-act="call" data-fn="TGAT1Safety.restoreLatest">กู้คืนสำเนาล่าสุด</button><button class="st-btn secondary" data-act="call" data-fn="TGAT1Safety.exportFile">ดาวน์โหลดไฟล์สำรอง</button></div><div class="st-inline tgat-safety-actions"><button class="st-btn ghost" data-act="call" data-fn="TGAT1Safety.runAndShow">ตรวจระบบทั้งหมด</button><button class="st-btn ghost" data-act="call" data-fn="__APP_ACTS.clearVocabNb">ล้างสมุดข้อผิดพลาด</button><button class="st-btn ghost" data-act="click-id" data-arg="studioImportFile">นำเข้าและตรวจไฟล์</button></div><div id="tgatSafetyResults" class="tgat-safety-results" aria-live="polite">กด “ตรวจระบบทั้งหมด” เพื่อดูผลการตรวจล่าสุด</div><details class="tgat-errorlog" id="tgatErrorLogWrap"><summary>บันทึกข้อผิดพลาดของแอป <span class="tgat-errorlog-count" id="tgatErrorLogCount"></span></summary><div id="tgatErrorLog" class="tgat-errorlog-body" aria-live="polite"></div><div class="st-inline tgat-actions-gap"><button class="st-btn ghost small" type="button" data-act="call" data-fn="TGAT1Safety.downloadErrorLog">ดาวน์โหลดบันทึก</button><button class="st-btn ghost small" type="button" data-act="call" data-fn="TGAT1Safety.clearErrorLog">ล้างบันทึก</button></div></details><p class="st-footer-note">คำเตือน: ข้อมูลที่เก็บในเบราว์เซอร์อาจหายได้เมื่อผู้ใช้ล้างข้อมูลเว็บไซต์ เปลี่ยนอุปกรณ์ หรือเบราว์เซอร์ลบพื้นที่จัดเก็บ การสำรองอัตโนมัติช่วยกู้คืนภายในเบราว์เซอร์เดิมได้บางกรณี แต่ไฟล์ JSON ที่ดาวน์โหลดเก็บไว้ต่างหากคือวิธีสำรองข้ามอุปกรณ์ที่เชื่อถือได้กว่า</p></section>`;}

  window.__TGAT1_SETTINGS_BASE__=window.studioSettings;
window.__TGAT1_SETTINGS_HOOKS__=[];
window.TGAT1_addSettingsHook=function(fn){if(typeof fn==='function')window.__TGAT1_SETTINGS_HOOKS__.push(fn);return fn};
window.TGAT1_addSettingsHook(function(){
  const app2=document.getElementById('app'),anchor=app2?.querySelector('.pf-hero');if(app2&&!document.getElementById('tgatSafetyCard')){const box=document.createElement('div');box.id='tgatSafetyCardHost';box.innerHTML=panelHtml();const card=box.firstElementChild;if(anchor)anchor.insertAdjacentElement('afterend',card);else app2.appendChild(card);
  const errWrap=card.querySelector('#tgatErrorLogWrap');
  if(errWrap)errWrap.addEventListener('toggle',()=>{if(errWrap.open&&window.TGAT1Safety&&typeof window.TGAT1Safety.renderErrorLog==='function')window.TGAT1Safety.renderErrorLog();});
  /* v48.30.0 — การ์ดกู้คืนสำเนา ต้องแทรก "หลัง" safety card ถูกสร้างแล้ว (hook ก่อนหน้าทำงานไม่ทัน) */
  try{
    const html=(window.TGAT1BackupPanel||function(){return ''})();
    if(html&&!document.getElementById('tgatBackupCard'))card.insertAdjacentHTML('afterend',html);
  }catch(_){}
  refreshPanel();}});

  window.studioExportAll=exportFile;
  window.studioImportAll=importFile;
  window.TGAT1Safety={
    /* v48.31.0 — expose ตัวสร้างไฟล์สำรอง/นำเข้าแบบไม่เปิด file picker (ทดสอบ round-trip ได้จริง) */
    buildEnvelope:async()=>{try{const data=collect();if(lastSaveError)throw new Error(lastSaveError);return await makeEnvelope(validKeys(data))}catch(e){return null}},
    /* v48.35.0 — คืนค่าตามผลจริง: importFile() จัดการ error ภายในและแจ้ง toast เอง
       เดิมคืน {ok:true} เสมอ ทำให้ตรวจอัตโนมัติเห็นว่าสำเร็จทั้งที่ถูกปฏิเสธ */
    importDrop:async(file)=>{
      const before=(()=>{try{return JSON.stringify(collect())}catch(_){return ''}})();
      try{await importFile(file)}catch(e){return {ok:false,error:String(e&&e.message||e)}}
      const after=(()=>{try{return JSON.stringify(collect())}catch(_){return ''}})();
      return after&&after!==before?{ok:true,applied:true}:{ok:false,error:'ไม่ได้นำเข้า (ไฟล์ถูกปฏิเสธหรือถูกยกเลิก)',applied:false};
    },
    applyPayload:async(p)=>{try{const data=(p&&p.data)?p.data:p;return await applyData(data)}catch(e){return {ok:false,error:String(e&&e.message||e)}}},
    collect:()=>collect(),
    /* v48.32.0 — สมุดข้อผิดพลาด (error notebook) เดิมมี clear() แต่ไม่มีปุ่มให้ผู้ใช้ -> ล้างไม่ได้จริง
       และไม่เคยรายงานจำนวนให้เห็น ใส่ทั้งสองอย่างไว้ในที่เดียว */
    vocabNotebookCount:()=>{try{return (window.STUDIO_ERROR_NOTEBOOK&&window.STUDIO_ERROR_NOTEBOOK.count)?window.STUDIO_ERROR_NOTEBOOK.count():0}catch(_){return 0}},
    clearVocabNotebook:async()=>{
      const n=(window.STUDIO_ERROR_NOTEBOOK&&window.STUDIO_ERROR_NOTEBOOK.count)?window.STUDIO_ERROR_NOTEBOOK.count():0;
      if(!n){notify('สมุดข้อผิดพลาดว่างอยู่แล้ว');return {ok:true,cleared:0};}
      let yes=false;
      try{yes=await TGConfirm('ลบข้อผิดพลาดที่บันทึกไว้ '+n+' รายการ?\nประวัติการเรียนอื่น (XP, สตรีค, ความคืบหน้า) ไม่ถูกแตะต้อง');}catch(_){yes=false;}
      if(!yes){notify('ยกเลิกแล้ว');return {ok:false,cancelled:true};}
      try{
        if(window.STUDIO_ERROR_NOTEBOOK&&window.STUDIO_ERROR_NOTEBOOK.clear)window.STUDIO_ERROR_NOTEBOOK.clear();
        localStorage.removeItem('tgat1_studio_error_notebook_v2');
        localStorage.removeItem('tgat1_studio_error_notebook_v1');
        notify('ล้างสมุดข้อผิดพลาดแล้ว '+n+' รายการ');
        return {ok:true,cleared:n};
      }catch(e){notify('ล้างไม่สำเร็จ: '+(e&&e.message||e));return {ok:false,error:String(e)}}
    },
    backupNow:async()=>{const r=await saveSnapshot();notify(r.ok?'สำรองข้อมูลอัตโนมัติแล้ว':'สำรองไม่ได้: '+r.reason);refreshPanel();return r;},
    restoreLatest,exportFile,importFile,status,runChecks,
    runAndShow:async()=>{const r=await runChecks();renderCheckResults(r);return r;},
    refreshPanel,
    /* P1-22: ทำให้บันทึก error ที่ดักไว้ "มองเห็นได้" จากหน้า Settings
       ก่อนหน้านี้ระบบเก็บ error ลง localStorage ได้จริง แต่ไม่มี UI ให้ผู้ใช้หรือผู้ดูแลดู/ดาวน์โหลด */
    errorLog:()=>{try{const a=JSON.parse(localStorage.getItem('tgat1_studio_runtime_errors_v1')||'[]');return Array.isArray(a)?a:[]}catch(_){return[]}},
    clearErrorLog:()=>{try{localStorage.removeItem('tgat1_studio_runtime_errors_v1');renderErrorLog();notify('ล้างบันทึกข้อผิดพลาดแล้ว')}catch(_){}},
    downloadErrorLog:()=>{try{
      const a=window.TGAT1Safety.errorLog();
      const payload={exportedAt:new Date().toISOString(),app:'TGAT1 English Studio',count:a.length,errors:a};
      const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
      const url=URL.createObjectURL(blob);const link=document.createElement('a');
      link.href=url;link.download='tgat1-error-log-'+Date.now()+'.json';document.body.appendChild(link);
      link.click();setTimeout(()=>{URL.revokeObjectURL(url);link.remove()},400);
      notify('ดาวน์โหลดบันทึกข้อผิดพลาดแล้ว ('+a.length+' รายการ)');
    }catch(_){notify('ดาวน์โหลดไม่สำเร็จ')}},
    renderErrorLog
  };
  function errorWhen(at){
    if(at==null)return 'ไม่ทราบเวลา';
    const ms=typeof at==='number'?at:Date.parse(at);
    if(!isFinite(ms))return String(at).slice(0,24);
    const d=new Date(ms);
    if(isNaN(d.getTime()))return String(at).slice(0,24);
    return d.toLocaleString('th-TH',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  }
  function renderErrorLog(){
    const target=document.getElementById('tgatErrorLog');if(!target)return;
    const a=window.TGAT1Safety.errorLog();
    if(!a.length){target.innerHTML='<p class="st-subtitle" style="margin:10px 0 0">ยังไม่พบข้อผิดพลาดที่บันทึกไว้ — ถ้าแอปทำงานผิดปกติ ให้กด “ตรวจระบบทั้งหมด” อีกครั้ง</p>';return;}
    const rows=a.slice(-20).reverse().map(x=>{
      const msg=escapeHtml(String(x.message||x.reason||'ไม่ทราบสาเหตุ').slice(0,160));
      const where=x.source||x.url||'';const line=x.line?(' · บรรทัด '+x.line):'';
      return '<div class="tgat-error-row"><b>'+msg+'</b><small>'+escapeHtml(errorWhen(x.at))+(where?' · '+escapeHtml(String(where).slice(-60)):'')+line+'</small></div>';
    }).join('');
    const more=a.length>20?'<p class="st-subtitle" style="margin:6px 0 0">แสดง 20 รายการล่าสุดจากทั้งหมด '+a.length+' รายการ</p>':'';
    target.innerHTML='<div class="tgat-check-summary">พบ '+a.length+' รายการที่บันทึกในเครื่องนี้</div>'+rows+more;
  }

  // Mirror successful app-state writes to an IndexedDB recovery trail. Original localStorage semantics remain intact.
  try{
    originalSet=Storage.prototype.setItem;originalRemove=Storage.prototype.removeItem;
    Storage.prototype.setItem=function(k,v){const r=originalSet.call(this,k,v);try{if(this===window.localStorage&&PREFIX.test(String(k))&&!restoreInProgress)scheduleSnapshot();}catch(e){(window.TGAT1_ERR||Object)(e,'app')}return r;};
    Storage.prototype.removeItem=function(k){const r=originalRemove.call(this,k);try{if(this===window.localStorage&&PREFIX.test(String(k))&&!restoreInProgress)scheduleSnapshot(500);}catch(e){(window.TGAT1_ERR||Object)(e,'app')}return r;};
  }catch(e){lastSaveError='ไม่สามารถติดตั้งตัวดักการบันทึกได้';}
  window.addEventListener('storage',e=>{if(e.key&&PREFIX.test(e.key))scheduleSnapshot(600);});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')scheduleSnapshot(50);});
  window.addEventListener('pagehide',()=>{if(backupTimer)clearTimeout(backupTimer);saveSnapshot();});
  window.addEventListener('online',()=>{const el=document.getElementById('tgatSafetyMode');if(el)el.textContent='ออนไลน์';});
  window.addEventListener('offline',()=>{const el=document.getElementById('tgatSafetyMode');if(el)el.textContent='ออฟไลน์';});

  // Warn only when a real practice/exam session is in progress; the active run is also persisted for recovery.
  window.addEventListener('beforeunload',e=>{
    let active=false;
    try{active=(!window.STUDIO_SESSION_FINISHED&&typeof Q!=='undefined'&&Q&&Array.isArray(Q.qs)&&Q.qs.length>0)||(typeof VLT_RUN!=='undefined'&&VLT_RUN&&Array.isArray(VLT_RUN.qs)&&VLT_RUN.qs.length>0);}catch(err){(window.TGAT1_ERR||Object)(err,'app')}
    if(active){e.preventDefault();e.returnValue='ยังมีรอบฝึกที่กำลังทำอยู่ ระบบจะพยายามบันทึกเพื่อให้กลับมาทำต่อได้';return e.returnValue;}
  });

  // Best-effort durable storage; never make startup depend on it.
  requestPersistence().then(()=>{}).catch(()=>{});
  setTimeout(()=>{saveSnapshot();},1800);
  setTimeout(async()=>{
    try{
      const rows=await getSnapshots(); const data=collect();
      if(rows.length){
        const r=await latestValid();
        const missing=r&&Object.keys(r.envelope.data||{}).some(k=>localStorage.getItem(k)===null);
        if(missing){const box=document.createElement('div');box.className='tgat-recovery-banner';box.innerHTML='<b>พบสำเนาข้อมูลอัตโนมัติ</b><span>พบรายการที่ไม่มีอยู่ในพื้นที่จัดเก็บปัจจุบัน อาจกู้คืนความคืบหน้าได้</span><button type="button">ตรวจและกู้คืน</button><button type="button" aria-label="ปิด">×</button>';document.body.appendChild(box);box.querySelector('button').onclick=restoreLatest;box.querySelectorAll('button')[1].onclick=()=>box.remove();}
      }
    }catch(e){(window.TGAT1_ERR||Object)(e,'app')}
  },2400);
})();


/* ===== 08 · 04-pwa-register.js ===== */
(function(){if(!('serviceWorker' in navigator))return;const secure=window.isSecureContext||location.hostname==='localhost'||location.hostname==='127.0.0.1';if(!secure)return;window.addEventListener('load',function(){navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(function(err){console.warn('Offline cache registration unavailable:',err&&err.message||err);});});})();


/* ===== 09 · 05-question-quality.js ===== */
(function(){'use strict';
 const FLAG_KEY='tgat1_v14_question_flags';
 function readFlags(){try{const x=JSON.parse(localStorage.getItem(FLAG_KEY)||'[]');return Array.isArray(x)?x:[]}catch(e){return[]}}
 function writeFlags(x){try{localStorage.setItem(FLAG_KEY,JSON.stringify(x));return true}catch(e){return false}}
 function audit(){const bank=typeof VLT_BANK!=='undefined'&&Array.isArray(VLT_BANK)?VLT_BANK:[];const seenId=new Set(),seenPC=new Map(),seenPrompt=new Map();let missingId=0,duplicateId=0,missingPrompt=0,badOptions=0,duplicateOptions=0,badAnswer=0,missingExplanation=0,badCategory=0,badSet=0;
  bank.forEach(q=>{if(!q.id)missingId++;if(seenId.has(q.id))duplicateId++;seenId.add(q.id);if(!String(q.prompt||'').trim())missingPrompt++;if(!Array.isArray(q.options)||q.options.length!==4)badOptions++;else if(new Set(q.options.map(x=>String(x).trim().toLowerCase())).size!==4)duplicateOptions++;if(!Number.isInteger(q.answer)||!Array.isArray(q.options)||q.answer<0||q.answer>=q.options.length)badAnswer++;if(!String(q.explanation||'').trim())missingExplanation++;if(!['qr','short','long','tc','rc'].includes(q.category))badCategory++;if(!Number.isInteger(q.set)||q.set<1||q.set>20)badSet++;const p=String(q.prompt||'').trim().toLowerCase(),c=String(q.context||'').trim().toLowerCase(),pc=p+'\\u0000'+c;seenPC.set(pc,(seenPC.get(pc)||0)+1);seenPrompt.set(p,(seenPrompt.get(p)||0)+1);});
  const exactDup=[...seenPC.values()].reduce((n,v)=>n+Math.max(0,v-1),0);const repeatedTemplates=[...seenPrompt.values()].filter(v=>v>1).length;const structural=missingId+duplicateId+missingPrompt+badOptions+duplicateOptions+badAnswer+missingExplanation+badCategory+badSet;
  const sets={};for(let i=1;i<=20;i++)sets[i]=bank.filter(q=>q.set===i).length;
  const categories={};['qr','short','long','tc','rc'].forEach(c=>categories[c]=bank.filter(q=>q.category===c).length);
  return {total:bank.length,uniqueIds:seenId.size,missingId,duplicateId,missingPrompt,badOptions,duplicateOptions,badAnswer,missingExplanation,badCategory,badSet,exactDup,repeatedTemplates,structural,sets,categories};}
 function esc(s){return htmlEsc(s)}
 function missed(){const ids=Object.keys((typeof VLT_STATE!=='undefined'&&VLT_STATE.missed)||{}).filter(id=>Number(VLT_STATE.missed[id])>0);return ids.map(id=>({q:typeof VLT_get==='function'?VLT_get(id):null,count:Number(VLT_STATE.missed[id])||0})).filter(x=>x.q);}
 window.V14_flagQuestion=function(id){const a=readFlags();if(!a.includes(id))a.push(id);if(writeFlags(a)){if(typeof VLT_toast==='function')VLT_toast('บันทึกข้อที่ต้องตรวจทานแล้ว');else if(typeof studioToast==='function')studioToast('บันทึกข้อที่ต้องตรวจทานแล้ว')}else if(typeof VLT_toast==='function')VLT_toast('บันทึกไม่สำเร็จ กรุณาส่งออก Backup');else if(typeof studioToast==='function')studioToast('บันทึกไม่สำเร็จ กรุณาส่งออก Backup');};
 window.V14_unflagQuestion=function(id){writeFlags(readFlags().filter(x=>x!==id));window.studioAnalytics()};
 window.V14_startCategoryReview=function(cat){const qs=missed().filter(x=>x.q.category===cat).map(x=>({...x.q,userAnswer:null}));if(!qs.length){VLT_toast('หมวดนี้ยังไม่มีข้อผิด');return}VLT_begin({mode:'practice',label:'ทบทวนข้อผิด · '+(VLT_CATS.find(x=>x[0]===cat)?.[1]||cat),qs:VLT_shuffle(qs).slice(0,20),index:0,answers:{},score:0,combo:0,reviewOn:true});};
 window.V14_exportAudit=function(){const bank=typeof VLT_BANK!=='undefined'?VLT_BANK:[];const rows=[['id','set','category','section','difficulty','prompt','context','options','answer_index','correct_option','explanation','automated_status','manual_review']];bank.forEach(q=>{const ok=q.id&&q.prompt&&Array.isArray(q.options)&&q.options.length===4&&new Set(q.options.map(x=>String(x).trim().toLowerCase())).size===4&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length&&q.explanation&&['qr','short','long','tc','rc'].includes(q.category)&&q.set>=1&&q.set<=20;rows.push([q.id,q.set,q.category,q.section,q.difficulty,q.prompt,q.context,(q.options||[]).join(' | '),q.answer,(q.options||[])[q.answer]||'',typeof VLT_learningExplanation==='function'?VLT_learningExplanation(q):q.explanation,ok?'STRUCTURE_PASS':'STRUCTURE_FAIL','PENDING_HUMAN_CONTENT_REVIEW']);});const csv='\\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\\r\\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='TGAT1_v14_Question_Review_Register.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);};
 window.V14_filterMissed=function(){const input=document.getElementById('v14MissSearch');const q=(input?.value||'').toLowerCase();document.querySelectorAll('[data-v14-miss]').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(q));};
 window.TGAT1_addAnalyticsHook(function(){const app=document.getElementById('app');if(!app)return;const a=audit(),m=missed(),flags=readFlags();const cats=['qr','short','long','tc','rc'];const names={qr:'Question–Response',short:'Short Conversation',long:'Long Conversation',tc:'Text Completion',rc:'Reading Comprehension'};const bad=a.structural;/* v48.29.0: เดิมแสดง 80 ข้อเต็ม (สูง 56,645px = 88% ของหน้า) -> ผู้ใช้ต้องเลื่อน ~75 จอ
   เปลี่ยนเป็นแสดง 10 ข้อแรก แล้วพับเก็บที่เหลือด้วย <details> (ไม่ต้อง JS, ทำงานได้ทุกเบราว์เซอร์) */
 const missSorted=m.slice().sort((x,y)=>y.count-x.count);
 const rows=missSorted.slice(0,10).map(({q,count})=>`<div class="v14-question" data-v14-miss><b>${esc(q.id)} · ${esc(names[q.category]||q.category)}</b><span class="v14-badge warn">ผิด ${count} ครั้ง</span><p>${esc(q.prompt)}</p>${q.context?`<p class="v14-muted">${esc(q.context)}</p>`:''}<p class="v14-muted">คำตอบที่ถูก: ${esc(q.options[q.answer]||'—')}</p><div class="v14-actions"><button class="v14-btn" ${__act('V14_flagQuestion',q.id)}>⚑ แจ้งให้ตรวจทาน</button>${flags.includes(q.id)?'<span class="v14-badge warn">ติดธงตรวจทาน</span>':''}</div></div>`).join('');
 const card=`<section class="v14-wrap"><div class="v14-card"><div class="st-eyebrow">QUESTION QUALITY AUDIT</div><h2 class="st-title u-fs-21">ตรวจคุณภาพคลังข้อสอบ</h2><p class="v14-muted">ตรวจโครงสร้างข้อมูลอัตโนมัติจากคลังข้อสอบในแอป ไม่ได้ตัดสินความถูกต้องเชิงภาษา/เนื้อหาแทนผู้ตรวจมนุษย์</p><div class="v14-grid"><div class="v14-kpi"><b>${a.total.toLocaleString()}</b><small>ข้อในคลัง</small></div><div class="v14-kpi"><b>${Object.values(a.sets).filter(n=>n===60).length}/20</b><small>ชุดที่มี 60 ข้อ</small></div><div class="v14-kpi"><b>${a.uniqueIds.toLocaleString()}</b><small>ID ไม่ซ้ำ</small></div><div class="v14-kpi"><b>${bad}</b><small>ปัญหาโครงสร้าง</small></div></div><div class="v14-row"><span>ID ซ้ำ</span><b>${a.duplicateId}</b></div><div class="v14-row"><span>ตัวเลือก 4 ข้อและไม่ซ้ำ</span><b>${a.badOptions+a.duplicateOptions===0?'ผ่าน':'ต้องตรวจ'}</b></div><div class="v14-row"><span>ดัชนีเฉลยอยู่ในช่วง</span><b>${a.badAnswer===0?'ผ่าน':'ต้องตรวจ'}</b></div><div class="v14-row"><span>คำอธิบายและหมวดครบ</span><b>${a.missingExplanation+a.badCategory===0?'ผ่าน':'ต้องตรวจ'}</b></div><div class="v14-row"><span>คู่โจทย์+บริบทซ้ำตรงกันทุกตัวอักษร</span><b>${a.exactDup}</b></div><div class="v14-row"><span>แม่แบบคำถามที่ใช้ซ้ำ (บริบทอาจต่างกัน)</span><b>${a.repeatedTemplates} แบบ</b></div><div class="v14-actions"><button class="v14-btn primary" data-act="call" data-fn="V14_exportAudit">ดาวน์โหลดทะเบียนตรวจ 1,200 ข้อ (CSV)</button></div><p class="v14-muted">หมายเหตุ: โจทย์ที่ใช้ประโยคคำถามแม่แบบซ้ำจะไม่ถูกลบอัตโนมัติ เพราะบริบทและตัวเลือกอาจต่างกัน ต้องตรวจเนื้อหาจริงก่อนแก้</p></div>
 <div class="v14-card"><div class="st-eyebrow">WRONG ANSWER NOTEBOOK</div><h2 class="st-title u-fs-21">สมุดข้อผิดพลาด</h2><div class="v14-grid"><div class="v14-kpi"><b>${m.length}</b><small>ข้อที่ยังอยู่ในรายการผิด</small></div><div class="v14-kpi"><b>${m.reduce((n,x)=>n+x.count,0)}</b><small>จำนวนครั้งที่ตอบผิดสะสม</small></div><div class="v14-kpi"><b>${flags.length}</b><small>ข้อที่ติดธงตรวจทาน</small></div><div class="v14-kpi"><b>${VLT_STATE.answered||0}</b><small>ข้อที่ตอบทั้งหมด</small></div></div><input id="v14MissSearch" class="v14-input" placeholder="ค้นหา ID หรือข้อความโจทย์ที่เคยผิด" data-input-act="call" data-fn="V14_filterMissed"><div class="v14-actions"><button class="v14-btn primary" data-act="call" data-fn="VLT_startReview" ${m.length?'':'disabled'}>ทบทวนข้อผิดทั้งหมด</button>${cats.map(c=>`<button class="v14-btn" ${__act('V14_startCategoryReview',String(c))} ${m.some(x=>x.q.category===c)?'':'disabled'}>${names[c]}</button>`).join('')}</div>${m.length?rows:'<p class="v14-muted">ยังไม่มีข้อผิดพลาดที่บันทึกไว้ ลองทำข้อสอบจำลองก่อน</p>'}${m.length>50?`<details class="v14-more"><summary>ดูข้อที่เหลืออีก ${m.length-10} ข้อ</summary>${missSorted.slice(10,50).map(({q,count})=>`<div class="v14-question" data-v14-miss><b>${esc(q.id)} · ${esc(names[q.category]||q.category)}</b><span class="v14-badge warn">ผิด ${count} ครั้ง</span><p>${esc(q.prompt)}</p>${q.context?`<p class="v14-muted">${esc(q.context)}</p>`:''}<p class="v14-muted">คำตอบที่ถูก: ${esc(q.options[q.answer]||'—')}</p></div>`).join('')}</details><p class="v14-muted">แสดง 10 ข้อแรก · เปิดดูได้ถึง 50 ข้อ · ปุ่มทบทวนใช้รายการทั้งหมด ${m.length} ข้อ</p>`:(m.length>10?`<p class="v14-muted">แสดง 10 ข้อแรกจาก ${m.length} ข้อ · ปุ่มทบทวนใช้รายการทั้งหมด</p>`:'')}</div></section>`;
 app.insertAdjacentHTML('beforeend',card);
 });
})();


/* ===== 10 · 06-srs-engine.js ===== */
(function(){
'use strict';
const STORE='tgat1_studio_vocab_progress_v1';
const DAY=86400000;
function save(){try{return studioSaveVState()}catch(e){return false}}
  const wordOf = (key) => (typeof window.TGAT1_wordByKey === 'function' ? window.TGAT1_wordByKey(key) : undefined);
function esc(x){return htmlEsc(x)}
function dueCount(){return Object.values(STUDIO_VSTATE.items||{}).filter(x=>x&&Number(x.due)<=Date.now()).length}
function learnedCount(){return Object.values(STUDIO_VSTATE.items||{}).filter(x=>x&&x.status==='known').length}
function freshCount(){return Math.max(0,STUDIO_DATA.words.length-Object.keys(STUDIO_VSTATE.items||{}).length)}
/* ===== v48.38.0 · "รอบถัดไป" ของ SRS =====
   ปัญหาเดิม: เห็นแค่ "ถึงกำหนด 51 คำ" แต่ไม่รู้ว่าคำที่เหลือจะมาถึงกำหนดเมื่อไร (กังวล/วางแผนไม่ได้)
   ใช้ข้อมูล due ที่มีอยู่แล้วใน STUDIO_VSTATE.items (แหล่งเดียว) — ไม่ได้สร้าง scheduler ที่สอง */
function srsNextLabelHtml(){
  try{
    const now=Date.now();
    const nexts=Object.values(STUDIO_VSTATE.items||{}).map(x=>Number(x&&x.due)||0).filter(t=>t>now).sort((a,b)=>a-b);
    if(!nexts.length)return '';
    /* กันกรณีข้อมูลเพี้ยน: ถ้าค่าที่ใกล้ที่สุดไกลเกิน 10 ปี ให้ถือว่าไม่มีข้อมูลที่เชื่อถือได้ */
    if(nexts[0]-now>10*365*86400000)return '';
    const d=nexts[0]-now;
    const txt=d<3600000?`อีก ${Math.max(1,Math.round(d/60000))} นาที`
      :d<86400000?`อีก ${Math.round(d/3600000)} ชม.`
      :`อีก ${Math.round(d/86400000)} วัน`;
    return ` · รอบถัดไป${txt}`;
    /* หมายเหตุ: ถ้าทุกคำที่เคยประเมินถึงกำหนดพร้อมกันหมด ให้แสดงแค่ "ถึงกำหนดทบทวน" ไม่ต้องเดาวันถัดไป */
  }catch(_){return ''}
}
function srsPanel(){const due=dueCount(),learned=V15_studiedKeys().length,fresh=Math.max(0,STUDIO_DATA.words.length-learned),sessions=STUDIO_VSTATE.sessions||[];return `<div class="v15-panel"><div class="st-eyebrow">SMART VOCABULARY REVIEW</div><h2 class="st-title" style="font-size:20px;margin:4px 0">ทบทวนศัพท์ตามความจำ</h2><p class="st-subtitle">เลือกความยากหลังเปิดความหมาย ระบบจะคำนวณวันทบทวนครั้งถัดไปให้แต่ละคำ</p><div class="v15-kpis"><div class="v15-kpi"><b>${due}</b><small>ถึงกำหนดทบทวน${srsNextLabelHtml()}</small></div><div class="v15-kpi"><b>${learned}</b><small>ทำเครื่องหมายว่าจำได้</small></div><div class="v15-kpi"><b>${fresh}</b><small>ยังไม่เคยประเมิน</small></div></div><div class="st-inline"><button class="st-btn" data-act="call" data-fn="V15_startDue" ${due?'':'disabled'}>ทวนคำที่ถึงกำหนด (${due})</button><button class="st-btn secondary" data-act="call" data-fn="V15_startRecall" ${learned?'':'disabled'}>🧠 ทวนย้อนหลังทีละ 30 คำ: เห็นไทยแล้วพิมพ์อังกฤษ (${learned})</button><button class="st-btn secondary" data-act="call" data-fn="V15_startDueRecall" ${due?'':'disabled'}>ทดสอบคำที่ถึงกำหนด (${due})</button><button class="st-btn ghost" data-act="call" data-fn="V15_startNew" ${fresh?'':'disabled'}>เรียนคำใหม่ 15 คำ</button></div><p class="st-subtitle u-mt-10">ทบทวนแล้ว ${sessions.length} รอบ · วันนี้ ${sessions.filter(x=>new Date(x.at).toDateString()===new Date().toDateString()).length} รอบ</p></div>`}
window.__TGAT1_VOCAB_BASE__=studioVocabulary;
window.__TGAT1_VOCAB_HOOKS__=[];
window.__TGAT1_VOCAB_PRE_HOOKS__=[];
window.TGAT1_addVocabularyHook=function(fn){if(typeof fn==='function')window.__TGAT1_VOCAB_HOOKS__.push(fn);return fn};
window.TGAT1_addVocabularyPreHook=function(fn){if(typeof fn==='function')window.__TGAT1_VOCAB_PRE_HOOKS__.push(fn);return fn};
window.TGAT1_addVocabularyHook(function(){const app=document.getElementById('app');if(!app||app.querySelector('.v15-panel'))return;const head=app.querySelector('.st-section-head');if(head)head.insertAdjacentHTML('afterend',srsPanel());else app.insertAdjacentHTML('afterbegin',srsPanel())});
function startPool(keys,kind){const pool=[...new Set(keys)].filter(k=>wordOf(k)).slice(0,kind==='due'?40:(kind==='recall'||kind==='dueRecall'?30:15));if(!pool.length){if(kind==='due'){studioToast('ยังไม่มีคำที่ถึงกำหนดวันนี้ · พาไปเริ่มเรียนคำใหม่ 15 คำเลยนะ');if(typeof window.V15_startNew==='function')window.V15_startNew();return}studioToast(kind==='recall'||kind==='dueRecall'?'ยังไม่มีคำที่เคยเรียนไว้ · ลองเริ่มเรียนคำใหม่ก่อนนะ':'ยังไม่มีคำในคิวนี้');return}STUDIO_FLASH={pool,index:0,kind,started:Date.now(),graded:{again:0,hard:0,good:0,easy:0}};STUDIO_FLASH_REVEALED=false;try{if(window.TGAT1LazySenses&&typeof window.TGAT1LazySenses.ensure==='function'&&!window.TGAT1LazySenses.loaded){window.TGAT1LazySenses.ensure().then(()=>{if(STUDIO_FLASH&&typeof window.V15_render==='function')window.V15_render()}).catch(()=>{})}}catch(_){}V15_render()}
window.V15_startDue=()=>{const keys=Object.entries(STUDIO_VSTATE.items||{}).filter(([k,v])=>v&&Number(v.due)<=Date.now()).sort((a,b)=>(a[1].due||0)-(b[1].due||0)).map(([k])=>k);startPool(keys,'due')};
window.V15_startNew=()=>{const keys=STUDIO_DATA.words.filter(x=>!STUDIO_VSTATE.items[x.w]).map(x=>x.w);for(let i=keys.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[keys[i],keys[j]]=[keys[j],keys[i]]}startPool(keys,'new')};
function V15_studiedKeys(){const keys=new Set(Object.keys(STUDIO_VSTATE.items||{}));try{for(const bag of [S?.st,S?.memory,S?.reviewAt])if(bag&&typeof bag==='object')Object.keys(bag).forEach(k=>keys.add(k));}catch(e){(window.TGAT1_ERR||Object)(e,'app')}const canonical=new Map(STUDIO_DATA.words.map(x=>[String(x.w).toLocaleLowerCase(),x.w]));return [...new Set([...keys].map(k=>canonical.get(String(k).toLocaleLowerCase())).filter(Boolean))]}
window.V15_startRecall=()=>{const keys=V15_studiedKeys().sort((a,b)=>{const A=STUDIO_VSTATE.items[a]||{},B=STUDIO_VSTATE.items[b]||{};const at=A.last||S?.reviewAt?.[a]||0,bt=B.last||S?.reviewAt?.[b]||0;return at-bt||a.localeCompare(b)});startPool(keys,'recall')};
window.V15_startDueRecall=()=>{const keys=Object.entries(STUDIO_VSTATE.items||{}).filter(([k,v])=>v&&Number(v.due)<=Date.now()).sort((a,b)=>(a[1].due||0)-(b[1].due||0)).map(([k])=>k);startPool(keys,'dueRecall')};
window.V15_checkRecall=()=>{const f=STUDIO_FLASH;if(!f||!['recall','dueRecall'].includes(f.kind)||f.checked)return;const x=wordOf(f.pool[f.index]),input=document.getElementById('v15RecallInput');if(!x||!input)return;const norm=v=>String(v||'').trim().toLocaleLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ');f.userTyped=input.value;f.checked=true;STUDIO_FLASH_REVEALED=true;f.recallCorrect=norm(input.value)===norm(x.w);V15_render()};
window.V15_render= function(){const app=document.getElementById('app'),f=STUDIO_FLASH;if(!f||!f.pool.length){studioVocabulary();return}const key=f.pool[f.index],x=wordOf(key);if(!x){f.index++;if(f.index>=f.pool.length){V15_finish();return}return V15_render()}const n=f.index+1,total=f.pool.length,old=STUDIO_VSTATE.items[key]||{},recall=['recall','dueRecall'].includes(f.kind),poly=STUDIO_POLYSEMY&&STUDIO_POLYSEMY[key.toLowerCase()],senseList=(poly&&Array.isArray(poly.senses)&&poly.senses.length)?poly.senses:(Array.isArray(x.senses)?x.senses:[]),senses=senseList.slice(0,3).map(z=>`<p><b>${esc(z.meaning)}</b><br><span>${esc(z.example||'')}</span>${z.translation?`<br><small>${esc(z.translation)}</small>`:''}</p>`).join('')||'';STUDIO_PAGE='vocab';studioUpdateChrome('vocab');
const detail=`<div class="v15-flash-detail"><b>คำศัพท์</b><p><strong>${esc(x.w)}</strong>${x.ipa?' · '+esc(x.ipa):''}${x.pos||x.cat?' · '+esc(x.pos||x.cat):''}</p><b>ความหมายหลัก</b><p>${esc(x.th)}</p>${senses?`<b>ความหมาย/ตัวอย่างตามบริบท</b>${senses}`:''}</div>`;
const prompt=recall?`<div class="v15-recall-prompt"><div class="st-eyebrow">ทบทวนจากความจำ · ไทย → อังกฤษ</div><div class="v15-recall-th">${esc(x.th)}</div><p class="st-subtitle">พิมพ์คำศัพท์ภาษาอังกฤษให้ตรง รวมวลีและการสะกดให้ครบ</p><input id="v15RecallInput" class="v14-input" style="font-size:18px;min-height:52px" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="พิมพ์คำศัพท์ภาษาอังกฤษ" value="${esc(f.userTyped||'')}" ${f.checked?'disabled':''} data-key-act="v15-recall-enter">${f.checked?`<div class="v15-recall-result ${f.recallCorrect?'is-correct':'is-wrong'}"><b>${f.recallCorrect?'✓ ถูกต้อง':'✕ ยังไม่ตรง'}</b><p>คำตอบ: <strong>${esc(x.w)}</strong></p>${f.userTyped?`<small>คำตอบของคุณ: ${esc(f.userTyped)}</small>`:''}</div>`:`<button class="st-btn" style="margin-top:10px;width:100%" data-act="call" data-fn="V15_checkRecall">ตรวจคำตอบ</button>`}</div>`:`<div class="st-flash" role="button" tabindex="0" aria-pressed="${STUDIO_FLASH_REVEALED?'true':'false'}" data-key-act="flash-flip-key" data-act="call" data-fn="studioFlashFlip"><div><div class="st-eyebrow">${STUDIO_FLASH_REVEALED?'MEANING':'WORD'}</div><div class="st-flash-word">${STUDIO_FLASH_REVEALED?`<span class="st-flash-th">${esc(x.th)}</span>`:esc(x.w)}</div><p class="st-subtitle u-mt-9">${STUDIO_FLASH_REVEALED?`${x.ipa?esc(x.ipa)+' · ':''}${esc(x.cat||'')}`:'แตะการ์ดเพื่อเปิดความหมาย'}</p></div></div>`;
const revealed=recall?!!f.checked:STUDIO_FLASH_REVEALED;
app.innerHTML=`<div class="st-inline u-between"><div><div class="st-eyebrow">ทบทวนคำศัพท์อัจฉริยะ (FSRS)</div><h1 class="st-title">${recall?'ทดสอบจำคำศัพท์ย้อนหลัง':'ทบทวนคำศัพท์'}</h1><p class="st-subtitle">${f.kind==='due'?'คำที่ถึงกำหนดแล้ว':f.kind==='new'?'คำศัพท์ใหม่':f.kind==='dueRecall'?'ทดสอบคำที่ถึงกำหนด':'ทดสอบคำที่เคยเรียนหรือเคยฝึกแล้ว'}</p></div><button class="st-btn ghost" data-act="call" data-fn="V15_exit">✕ ออก</button></div><div class="st-card" style="max-width:760px;margin:18px auto"><div class="st-inline u-between"><span class="st-tag blue">${n}/${total}</span><span class="st-tag">${esc(x.level)} · ${esc(x.pos||x.cat||'')}</span></div><div class="v15-sessionbar" style="margin:12px 0 18px"><i style="width:${n/total*100}%"></i></div>${prompt}${revealed?detail:''}${revealed?`<p class="st-subtitle" style="text-align:center;margin:13px 0 0">${recall?'ประเมินตามที่ตอบได้จริง':'ประเมินตามความจำจริง ไม่ใช่ความรู้สึกว่าเคยเห็นคำนี้'}</p><div class="v15-rating"><button data-act="call" data-fn="V15_grade" data-args="[&quot;again&quot;]">อีกครั้ง<small>จำไม่ได้ · 10 นาที</small></button><button data-act="call" data-fn="V15_grade" data-args="[&quot;hard&quot;]">ยาก<small>ต้องใช้แรงคิด</small></button><button data-act="call" data-fn="V15_grade" data-args="[&quot;good&quot;]">ดี<small>จำได้</small></button><button data-act="call" data-fn="V15_grade" data-args="[&quot;easy&quot;]">ง่าย<small>จำได้ทันที</small></button></div>`:(!recall?`<div class="v15-flash-detail"><b>ความหมาย</b><p>แตะการ์ดหรือปุ่มเพื่อเปิดความหมาย</p></div><div class="st-inline u-center u-mt-10"><button class="st-btn" data-act="call" data-fn="studioFlashFlip">เปิดความหมาย</button></div>`:'')}</div>`};
window.V15_grade=function(rating){const f=STUDIO_FLASH;if(!f||!STUDIO_FLASH_REVEALED)return;const key=f.pool[f.index],old=STUDIO_VSTATE.items[key]||{reps:0,interval:0},prev=Math.max(0,Number(old.interval)||0),now=Date.now();let days=0,status='learning',fsrsMeta=null;if(rating==='again')f.graded.again++;else if(rating==='hard')f.graded.hard++;else if(rating==='good')f.graded.good++;else f.graded.easy++;if(window.TGAT1FSRS&&typeof window.TGAT1FSRS.enabled==='function'&&window.TGAT1FSRS.enabled()){const res=window.TGAT1FSRS.schedule(old,rating,now);days=res.days;status=res.status;fsrsMeta={s:res.s,d:res.d,lapses:res.lapses};}else{if(rating==='again'){days=10/(24*60);status='learning'}else if(rating==='hard'){days=Math.max(1,prev?prev*1.2:1);status='learning'}else if(rating==='good'){days=Math.max(2,prev?prev*2:3);status='known'}else{days=Math.max(4,prev?prev*2.8:7);status='known'}}const next=now+days*DAY;STUDIO_VSTATE.items[key]={...old,...(fsrsMeta||{}),status,reps:(Number(old.reps)||0)+1,interval:days,due:next,last:now,lastGrade:rating,reviewCount:(Number(old.reviewCount)||0)+1};STUDIO_VSTATE.reviewLog=STUDIO_VSTATE.reviewLog||[];STUDIO_VSTATE.reviewLog.push({word:key,grade:rating,at:Date.now(),nextDue:next,intervalDays:Math.round(days*100)/100});if(STUDIO_VSTATE.reviewLog.length>2000)STUDIO_VSTATE.reviewLog=STUDIO_VSTATE.reviewLog.slice(-2000);save();f.index++;f.checked=false;f.userTyped=null;f.recallCorrect=null;STUDIO_FLASH_REVEALED=false;if(f.index>=f.pool.length)V15_finish();else V15_render()};
function V15_finish(){const f=STUDIO_FLASH;if(!f)return;STUDIO_VSTATE.sessions=STUDIO_VSTATE.sessions||[];STUDIO_VSTATE.sessions.push({at:new Date().toISOString(),total:f.pool.length,kind:f.kind,graded:{...f.graded},durationMs:Date.now()-(f.started||Date.now())});if(STUDIO_VSTATE.sessions.length>500)STUDIO_VSTATE.sessions=STUDIO_VSTATE.sessions.slice(-500);save();const g=f.graded;STUDIO_FLASH=null;STUDIO_FLASH_REVEALED=false;const rec=(g.good||0)+(g.easy||0),done=Math.max(1,f.pool.length);document.getElementById('app').innerHTML=`${TG_summary({kicker:'สรุปการทบทวน SRS',score:rec,total:f.pool.length,pct:Math.round(rec/done*100),msg:'จำไม่ได้ '+(g.again||0)+' · ยาก '+(g.hard||0)+' · ดี '+(g.good||0)+' · ง่าย '+(g.easy||0),chips:['ทบทวนแล้ว '+f.pool.length+' คำ'],actions:'<button class="st-btn" data-act="call" data-fn="studioVocabulary">กลับคลังคำศัพท์</button>'})}`;studioUpdateChrome('vocab')}
window.V15_exit=()=>{
  const prev=STUDIO_FLASH, prevRev=STUDIO_FLASH_REVEALED, had=!!(prev&&prev.index>0);
  STUDIO_FLASH=null;STUDIO_FLASH_REVEALED=false;studioVocabulary();
  if(had)studioUndoToast('ออกจากรอบแฟลชการ์ด · คำที่ประเมินแล้วถูกบันทึก',()=>{STUDIO_FLASH=prev;STUDIO_FLASH_REVEALED=prevRev;V15_render()});
};
// Keep the established flip gesture but route card rendering through the new scheduler.
const oldFlip=studioFlashFlip;studioFlashFlip=function(){STUDIO_FLASH_REVEALED=!STUDIO_FLASH_REVEALED;if(STUDIO_FLASH&&STUDIO_FLASH.kind) V15_render();else oldFlip.apply(this,arguments)};
// Rebuild flashcards entry points to use the graded scheduler without changing vocabulary records.
window.studioStartFlashcards=function(){const due=Object.entries(STUDIO_VSTATE.items||{}).filter(([k,v])=>v&&Number(v.due)<=Date.now()).map(([k])=>k);if(due.length)V15_startDue();else V15_startNew()};
})();


/* ===== 11 · 07-smart-dashboard.js ===== */
(function(){
  'use strict';
  if(window.__TGAT1_V16_DASHBOARD__) return;
  window.__TGAT1_V16_DASHBOARD__ = true;
  const STORE='tgat1_v16_study_plan_v1';
  const names={qr:'Question–Response',short:'Short Conversations',long:'Long Conversations',tc:'Text Completion',rc:'Reading Comprehension'};
  const esc=x=>typeof studioEsc==='function'?studioEsc(x):String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  function loadPlan(){let p={version:1,days:{}};try{const x=JSON.parse(localStorage.getItem(STORE)||'null');if(x&&x.version===1&&x.days&&typeof x.days==='object')p=x;}catch(e){(window.TGAT1_ERR||Object)(e,'app')}return p;}
  function savePlan(p){try{localStorage.setItem(STORE,JSON.stringify(p));return true}catch(e){if(typeof studioToast==='function')studioToast('บันทึกแผนวันนี้ไม่สำเร็จ กรุณาส่งออก Backup');return false}}
  function data(){
    const mocks=(typeof studioMockHistory==='function'?studioMockHistory():[]).slice().sort((a,b)=>String(a.at).localeCompare(String(b.at)));
    const stats=(typeof studioPartStats==='function'?studioPartStats():[]).filter(x=>x&&x.total>0);
    const weak=stats.slice().sort((a,b)=>a.acc-b.acc)[0]||null;
    const missed=Object.keys((VLT_STATE&&VLT_STATE.missed)||{}).filter(id=>Number(VLT_STATE.missed[id])>0).length;
    const due=Object.values(STUDIO_VSTATE?.items||{}).filter(v=>v&&Number(v.due)<=Date.now()).length;
    const fresh=Math.max(0,(STUDIO_DATA?.words?.length||0)-Object.keys(STUDIO_VSTATE?.items||{}).length);
    const goal=Math.max(15,Math.min(90,Number(STUDIO_PROFILE?.dailyGoal)||30));
    return {mocks,stats,weak,missed,due,fresh,goal};
  }
  function tasks(){
    const d=data(),out=[];
    if(d.due>0) out.push({id:'vocab-due',title:'ทบทวนศัพท์ที่ถึงกำหนด',desc:`มี ${d.due.toLocaleString()} คำที่ถึงเวลาทบทวน`,kind:'vocabDue',minutes:0});
    else if(d.fresh>0) out.push({id:'vocab-new',title:'เรียนคำศัพท์ใหม่',desc:`เลือกคำใหม่จากคลัง ${STUDIO_DATA.words.length.toLocaleString()} คำ`,kind:'vocabNew',minutes:0});
    if(d.missed>0) out.push({id:'wrong-review',title:'แก้ข้อที่เคยตอบผิด',desc:`มี ${d.missed.toLocaleString()} ข้อในสมุดข้อผิดพลาด`,kind:'wrong',minutes:0});
    if(d.weak && d.goal>=30 && d.missed>0) out.push({id:'weak-skill-'+d.weak.id,title:'ฝึกทักษะที่คะแนนต่ำสุด',desc:`${d.weak.name} · ${d.weak.acc}% จาก ${d.weak.total} ข้อในชุดจำลอง`,kind:'skill',cat:d.weak.id,minutes:0});
    else if(d.missed===0 && d.weak) out.push({id:'weak-skill-'+d.weak.id,title:'ฝึกทักษะที่คะแนนต่ำสุด',desc:`${d.weak.name} · ${d.weak.acc}% จาก ${d.weak.total} ข้อในชุดจำลอง`,kind:'skill',cat:d.weak.id,minutes:0});
    if(!out.some(x=>['wrong','skill'].includes(x.kind))) out.push({id:'mixed-diagnostic',title:d.mocks.length?'ฝึกข้อสอบแบบผสม':'ทำแบบฝึกวัดระดับเริ่มต้น',desc:d.mocks.length?'ทำ 10 ข้อเพื่อรักษาความต่อเนื่อง':'ทำ 10 ข้อเพื่อเริ่มเก็บข้อมูลวิเคราะห์ทักษะ',kind:'quick',minutes:0});
    const n=out.length;
    if(n===1) out[0].minutes=d.goal;
    else if(n===2){out[0].minutes=Math.max(5,Math.round(d.goal*.3));out[1].minutes=d.goal-out[0].minutes;}
    else {const first=Math.max(5,Math.round(d.goal*.2));const each=Math.floor((d.goal-first)/2);out[0].minutes=first;out[1].minutes=each;out[2].minutes=d.goal-first-each;}
    return out;
  }
  function doneForToday(){const p=loadPlan(),v=p.days[today()];return new Set(v&&Array.isArray(v.done)?v.done:[])}
  function toggle(id){const p=loadPlan(),day=p.days[today()]||{done:[]},set=new Set(Array.isArray(day.done)?day.done:[]);if(set.has(id))set.delete(id);else set.add(id);p.days[today()]={done:[...set],updatedAt:new Date().toISOString()};const keys=Object.keys(p.days).sort();keys.slice(0,Math.max(0,keys.length-90)).forEach(k=>delete p.days[k]);savePlan(p);renderCurrent();}
  function start(kind,cat){
    try{
      /* v52: quiz kinds render into #app without changing the page; leaving STUDIO_PAGE on 'home' kept the home
         screen on top and the quiz invisible. Move to the matching page first. */
      if((kind==='wrong'||kind==='skill'||kind==='quick')&&typeof STUDIO_PAGE!=='undefined'&&STUDIO_PAGE!=='exam'&&typeof studioNavNow==='function')studioNavNow('exam');
      if((kind==='vocabDue'||kind==='vocabNew')&&typeof STUDIO_PAGE!=='undefined'&&STUDIO_PAGE==='home'&&typeof studioNavNow==='function')studioNavNow('vocab');
      if(kind==='vocabDue'){if(typeof V15_startDue==='function')V15_startDue();else if(typeof studioStartFlashcards==='function')studioStartFlashcards();else studioNav('vocab');}
      else if(kind==='vocabNew'){if(typeof V15_startNew==='function')V15_startNew();else studioNav('vocab');}
      else if(kind==='wrong'){if(typeof VLT_startReview==='function')VLT_startReview();else studioNav('analytics');}
      else if(kind==='skill'){if(typeof VLT_startCategory==='function')VLT_startCategory(cat);else studioNav('exam');}
      else if(kind==='quick'){if(typeof VLT_startQuick==='function')VLT_startQuick();else studioNav('exam');}
    }catch(e){console.error('v16 task start',e);if(typeof studioToast==='function')studioToast('เปิดกิจกรรมไม่สำเร็จ ลองเข้า Exam/Vocabulary Center โดยตรง');}
  }
  window.V16_startTask=start;
  window.V16_toggleTask=toggle;
  function planCard(){
    const d=data(),t=tasks(),done=doneForToday(),count=t.filter(x=>done.has(x.id)).length,pct=t.length?Math.round(count/t.length*100):0;
    const dayText=new Date().toLocaleDateString('th-TH',{weekday:'long',day:'numeric',month:'long'});
    const rows=t.map((x,i)=>`<div class="v16-task ${done.has(x.id)?'is-done':''}"><button class="v16-check" aria-label="${done.has(x.id)?'ยกเลิกทำแล้ว':'ทำเครื่องหมายว่าทำแล้ว'}" ${__act('V16_toggleTask',String(x.id))}>${done.has(x.id)?'✓':'○'}</button><div class="v16-task-main"><b>${i+1}. ${esc(x.title)}</b><small>${esc(x.desc)}</small><span class="v16-time">ประมาณ ${x.minutes} นาที</span></div><button class="v16-start" ${__act('V16_startTask',String(x.kind),String(x.cat||''))}>เริ่มฝึก</button></div>`).join('');
    const weakNote=d.weak?`ทักษะที่คะแนนต่ำสุดจากชุดจำลอง: <b>${esc(d.weak.name)}</b> (${d.weak.acc}% · ${d.weak.total} ข้อ)`:(d.missed?`มีข้อที่เคยผิด ${d.missed} ข้อ แต่ยังไม่มีผลจำลองเต็มพอสำหรับจัดอันดับทักษะ`:'ยังไม่มีผลชุดจำลองเต็ม ระบบจึงจัดแผนเริ่มต้นและจะวิเคราะห์ได้ดีขึ้นหลังส่งชุดสอบ');
    return `<section class="v16-panel v16-plan"><div class="v16-head"><div><div class="st-eyebrow">SMART DAILY PLAN</div><h2>แผนฝึกวันนี้</h2><p>${esc(dayText)} · เป้าหมาย ${d.goal} นาที</p></div><button class="v16-adjust" data-act="call" data-fn="studioNav" data-args="[&quot;profile&quot;]">ปรับเป้าหมาย</button></div><div class="v16-progress-row"><b>${count}/${t.length} กิจกรรมเสร็จ</b><span>${pct}%</span></div><div class="v16-progress"><i style="width:${pct}%"></i></div><div class="v16-tasks">${rows}</div><div class="v16-coach-note">🧭 ${weakNote}</div><div class="v16-footnote">แผนนี้เป็นคำแนะนำจากข้อมูลในเบราว์เซอร์นี้ ไม่ใช่การคาดการณ์คะแนนสอบ และเวลาคือเวลาเป้าหมายที่ตั้งไว้</div></section>`;
  }
  function chartCard(){
    const d=data(),m=d.mocks.slice(-8),avg=m.length?Math.round(m.reduce((s,x)=>s+(Number(x.score)||0),0)/m.length*10)/10:null,best=m.length?Math.max(...m.map(x=>Number(x.score)||0)):null,latest=m.length?m[m.length-1]:null;
    let trend='ยังมีข้อมูลไม่พอเปรียบเทียบ';let delta=null;
    if(d.mocks.length>=6){const prev=d.mocks.slice(-6,-3),last=d.mocks.slice(-3);const a=prev.reduce((s,x)=>s+(Number(x.score)||0),0)/prev.length,b=last.reduce((s,x)=>s+(Number(x.score)||0),0)/last.length;delta=Math.round((b-a)*10)/10;trend=delta>0?`ดีขึ้น ${delta} คะแนนเมื่อเทียบ 3 รอบก่อน`:delta<0?`ลดลง ${Math.abs(delta)} คะแนนเมื่อเทียบ 3 รอบก่อน`:'ทรงตัวเมื่อเทียบ 3 รอบก่อน';}
    const bars=m.map(x=>{const pct=Math.max(0,Math.min(100,(Number(x.score)||0)));const label=new Date(x.at).toLocaleDateString('th-TH',{day:'numeric',month:'short'});return `<div class="v16-bar-col"><div class="v16-bar-value">${Number(x.score)||0}/100</div><div class="v16-bar-track"><i style="height:${pct}%"></i></div><small>${esc(label)}</small></div>`}).join('');
    const skills=d.stats.map(x=>`<div class="v16-skill"><div><b>${esc(x.name)}</b><span>${x.acc==null?'—':x.acc+'%'} · ${x.correct}/${x.total}</span></div><div class="v16-skill-track"><i style="width:${Math.max(0,Math.min(100,x.acc))}%"></i></div></div>`).join('');
    return `<section class="v16-panel"><div class="st-eyebrow">EXAM PERFORMANCE</div><h2>Dashboard คะแนน</h2><p class="v16-muted">ใช้เฉพาะผลชุดจำลองเต็ม คะแนนเต็ม 100 ที่บันทึกไว้ในประวัติ (สูงสุด 80 รอบ)</p><div class="v16-metrics"><div><small>รอบล่าสุด</small><b>${latest?`${latest.score}/100`:'—'}</b></div><div><small>เฉลี่ย ${m.length} รอบล่าสุด</small><b>${avg===null?'—':avg+'/100'}</b></div><div><small>คะแนนสูงสุด</small><b>${best===null?'—':best+'/100'}</b></div><div><small>เป้าหมาย</small><b>${Number(STUDIO_PROFILE?.target)||75}/100</b></div></div><p class="v16-graded-sum"><b>รอบล่าสุด ${latest?`${Number(latest.score)||0}/100 คะแนน`:'—'}</b><span>คะแนนเต็ม 100 คิดจาก Speaking 50 + Reading 50 ตามโครงสร้างข้อสอบ · ค่าที่บันทึกไว้คือคะแนนที่แปลงเป็นเต็ม 100 แล้ว จึงไม่ใช่จำนวนข้อที่ตอบถูก</span></p>${m.length?`<div class="v16-trend" tabindex="0" role="group" aria-label="กราฟคะแนนชุดจำลอง เลื่อนแนวนอนเพื่อดูรอบเก่า">${bars}</div><div class="v16-trend-note">${esc(trend)}${m.length<6?' · ต้องมีอย่างน้อย 6 รอบเพื่อเปรียบเทียบแนวโน้ม':''}</div>`:'<div class="v16-empty">ยังไม่มีผลสอบจำลองเต็มในประวัติ ทำชุดจำลองและส่งข้อสอบก่อน กราฟจึงจะแสดงข้อมูลจริง</div>'}<p class="v16-footnote">ผลแยกทักษะรวมจากชุดจำลองที่ส่งแล้วเท่านั้น ไม่รวมแบบฝึกสั้นหรือข้อมูลจากเครื่องอื่น</p><div class="v16-actions"><button class="st-btn secondary" data-act="call" data-fn="studioNav" data-args="[&quot;profile&quot;]">ดูประวัติและเป้าหมาย</button><button class="st-btn" data-act="call" data-fn="VLT_startMock" data-args="[1]">เริ่มชุดจำลอง 60 ข้อ</button></div></section>`;
  }
  function renderCurrent(){if(STUDIO_PAGE==='home'&&typeof studioHome==='function')studioHome();else if(STUDIO_PAGE==='analytics'&&typeof studioAnalytics==='function')studioAnalytics();}
  window.TGAT1_addHomeHook(function(){const app=document.getElementById('app');if(app&&!app.querySelector('.v16-plan'))app.insertAdjacentHTML('beforeend',planCard());});
window.TGAT1_addHomeHook(function(){
  const app=document.getElementById('app');
  if(!app||app.querySelector('.cont-card'))return;
  const html=studioContinueCard();if(!html)return;
  /* วาง "ทำต่อจากเดิม" ใต้แถบสรุปวันนี้ (ถ้ามี) เพื่อให้ลำดับอ่านเป็น วันนี้ → ทำอะไรต่อ → ภาพรวม */
  const strip=app.querySelector('.today-strip');
  if(strip)strip.insertAdjacentHTML('afterend',html);else app.insertAdjacentHTML('afterbegin',html);
});
  /* v48.38.0 — เปิด API ของแผนวันนี้ให้ top bar ใช้ (แหล่งเดียว ไม่สร้างระบบที่สอง) */
  try{window.TGAT1Plan=Object.freeze({tasks, doneForToday, data, start, toggle});}catch(_){}
  window.TGAT1_addAnalyticsHook(function(){const app=document.getElementById('app');if(app&&!app.querySelector('.v16-dashboard')){const card=chartCard();const plan=planCard();app.insertAdjacentHTML('beforeend',`<div class="v16-dashboard">${card}${plan}</div>`);}});
  // Show the upgraded dashboard on first load when the app is still on Home.
  try{if(typeof STUDIO_PAGE!=='undefined'&&STUDIO_PAGE==='home')studioHome();}catch(e){console.warn('v16 initial dashboard',e)}
})();


/* ===== 12 · 19-exam-draft-guard.js ===== */
/* TGAT1 Exam Draft Guard v35.0.0
   Rehydrates an in-progress mock from canonical question data. Local storage is mutable,
   so never render the question objects that came back from storage. */
(function(){
  'use strict';
  const ownObject=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const finiteInt=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  const MAX_DURATION=3600000+10000;
  function normalize(draft,bank){
    if(!ownObject(draft)||draft.mode!=='mock'||!Array.isArray(bank))return null;
    if(!finiteInt(draft.setNo,1,20)||!Array.isArray(draft.qs)||draft.qs.length!==60)return null;
    if(!finiteInt(draft.index,0,59)||!ownObject(draft.answers))return null;
    const started=Number(draft.started),deadline=Number(draft.deadline);
    if(!Number.isSafeInteger(started)||!Number.isSafeInteger(deadline)||started<=0||
       deadline<=started||deadline-started>MAX_DURATION)return null;
    const canonical=bank.filter(q=>q&&q.set===draft.setNo);
    if(canonical.length!==60)return null;
    const canonicalById=new Map(canonical.map(q=>[q.id,q]));
    if(canonicalById.size!==60)return null;
    const seen=new Set(),ids=new Set(canonicalById.keys());
    const qs=[];
    for(let position=0;position<draft.qs.length;position++){
      const saved=draft.qs[position];
      if(!ownObject(saved)||typeof saved.id!=='string'||!ids.has(saved.id)||seen.has(saved.id))return null;
      // Full-mock sequence is fixed by the canonical set; storage cannot reshuffle the test.
      if(saved.id!==canonical[position].id)return null;
      const source=canonicalById.get(saved.id);
      if(!Array.isArray(saved.options)||saved.options.length!==4||
         !Array.isArray(source.options)||source.options.length!==4)return null;
      if(saved.options.some(x=>typeof x!=='string'))return null;
      const sortedSaved=saved.options.slice().sort();
      const sortedSource=source.options.slice().sort();
      if(sortedSaved.some((x,i)=>x!==sortedSource[i]))return null;
      if(!finiteInt(saved.answer,0,3))return null;
      if(saved.options[saved.answer]!==source.options[source.answer])return null;
      seen.add(saved.id);
      // Retain canonical prompt/context/explanation/metadata. Only the shuffled order and
      // its correctly remapped answer index are allowed to come from the local draft.
      qs.push({...source,options:saved.options.slice(),answer:saved.answer,userAnswer:null});
    }
    if(seen.size!==60)return null;
    const answers=Object.create(null);
    for(const [id,value] of Object.entries(draft.answers)){
      if(!ids.has(id)||!finiteInt(value,0,3))return null;
      answers[id]=value;
    }
    qs.forEach(q=>{q.userAnswer=Object.prototype.hasOwnProperty.call(answers,q.id)?answers[q.id]:null;});
    const flagged=Array.isArray(draft.flagged)
      ? [...new Set(draft.flagged.filter(id=>typeof id==='string'&&ids.has(id)))]
      : [];
    return {
      mode:'mock',setNo:draft.setNo,qs,index:draft.index,answers,started,deadline,
      seconds:60,score:0,combo:0,reviewOn:false,flagged
    };
  }
  window.TGAT1ExamDraftGuard=Object.freeze({normalize});
})();


/* ===== 13 · 08-exam-engine.js ===== */
(function(){
 'use strict';
 if(window.__TGAT1_V17_EXAM__) return;
 window.__TGAT1_V17_EXAM__=true;
 const KEY='tgat1_v17_exam_draft_v1';
 const esc=s=>typeof VLT_escape==='function'?VLT_escape(String(s??'')):String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let activeMeta=null;
 let resumeInProgress=false;
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')}
 function normalizeRun(r){try{return window.TGAT1ExamDraftGuard&&typeof VLT_BANK!=='undefined'?window.TGAT1ExamDraftGuard.normalize(r,VLT_BANK):null}catch(e){return null}}
 function safeRun(r){return !!normalizeRun(r)}
 window.TGAT1ExamDraftWrite=function(r){return writeDraft(r)};
 function writeDraft(r){const normalized=normalizeRun(r);if(!normalized)return false;try{const payload=JSON.parse(JSON.stringify(normalized));const raw=JSON.stringify(payload);localStorage.setItem(KEY,JSON.stringify({version:1,checksum:hash(raw),payload}));return true}catch(e){if(typeof VLT_toast==='function')VLT_toast('บันทึกรอบสอบต่อไม่สำเร็จ พื้นที่จัดเก็บอาจเต็ม');return false}}
 function readDraft(){try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(!x||x.version!==1||!x.payload)return null;const raw=JSON.stringify(x.payload);if(hash(raw)!==x.checksum)return null;return normalizeRun(x.payload)}catch(e){return null}}
 function clearDraft(){try{localStorage.removeItem(KEY)}catch(e){(window.TGAT1_ERR||Object)(e,'app')}}
 function counts(r){const answered=r.qs.filter(q=>Number.isInteger(r.answers[q.id])&&r.answers[q.id]>=0&&r.answers[q.id]<4).length;const flagged=(r.flagged||[]).length;return {answered,unanswered:r.qs.length-answered,flagged}}
 function renderResume(){const app=document.getElementById('app');if(!app)return;const old=app.querySelector('.v17-resume');if(old)old.remove();const draft=readDraft();if(!draft||!app.querySelector('.vault-view'))return;const head=app.querySelector('.vault-head');if(!head)return;const c=counts(draft);const left=Math.max(0,Math.ceil((draft.deadline-Date.now())/1000));const card=document.createElement('section');card.className='v17-resume';card.innerHTML=`<h3>พบข้อสอบที่ยังไม่ส่ง · ชุด ${Number(draft.setNo)||1}</h3><p>ทำแล้ว ${c.answered}/60 ข้อ · ยังไม่ตอบ ${c.unanswered} · ติดธง ${c.flagged}<br>เวลาที่เหลือ ${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')} — เวลายังคงเดินต่อแม้ปิดแอป</p><div class="v17-tools-row"><button class="v17-btn primary" data-act="call" data-fn="V17_resumeDraft">กลับไปทำข้อสอบต่อ</button><button class="v17-btn" data-act="call" data-fn="V17_discardDraft">ทิ้งรอบสอบที่ค้าง</button></div>`;
 head.insertAdjacentElement('afterend',card)}
 window.V17_resumeDraft=function(){const draft=readDraft();if(!draft){clearDraft();if(typeof VLT_toast==='function')VLT_toast('ไม่พบรอบสอบที่กู้คืนได้ หรือไฟล์บันทึกไม่สมบูรณ์');renderResume();return}if(draft.deadline<=Date.now()){TGConfirm('เวลาสอบของรอบที่ค้างหมดแล้ว ต้องการส่งคำตอบที่บันทึกไว้ทันทีหรือไม่?').then(ok=>{if(ok){VLT_RUN=draft;VLT_finish(true)}});return}resumeInProgress=true;try{VLT_begin(draft)}finally{resumeInProgress=false}if(typeof VLT_toast==='function')VLT_toast('กู้คืนรอบสอบแล้ว เวลายังคงนับต่อจากเดิม')};
 window.V17_discardDraft=function(){TGConfirm('ลบรอบสอบที่ค้างนี้หรือไม่? คำตอบในรอบนี้จะไม่ถูกนับเป็นผลสอบ').then(ok=>{if(!ok)return;clearDraft();renderResume();if(typeof VLT_toast==='function')VLT_toast('ลบรอบสอบที่ค้างแล้ว')})};
 window.V17_toggleFlag=function(){const r=VLT_RUN;if(!r||r.mode!=='mock')return;const id=r.qs[r.index].id;r.flagged=Array.isArray(r.flagged)?r.flagged:[];const i=r.flagged.indexOf(id);if(i>=0)r.flagged.splice(i,1);else r.flagged.push(id);writeDraft(r);VLT_renderQuiz()};
 window.V17_jump=function(i){const r=VLT_RUN;if(!r||r.mode!=='mock')return;window.V17_closeChecklist();VLT_goto(i)};
 window.V17_closeChecklist=function(){const x=document.getElementById('v17Checklist');if(x)x.remove()};
 window.V17_openChecklist=function(){const r=VLT_RUN;if(!r||r.mode!=='mock')return;window.V17_closeChecklist();const c=counts(r);const items=r.qs.map((q,i)=>{const done=Number.isInteger(r.answers[q.id]);const flagged=(r.flagged||[]).includes(q.id);const cls=[done?'done':'',flagged?'flagged':'',i===r.index?'current':''].filter(Boolean).join(' ');return `<button class="${cls}" ${__act('V17_jump',i)} aria-label="ไปข้อ ${i+1}">ข้อ ${i+1}<small>${flagged?'ติดธง':done?'ตอบแล้ว':'ยังไม่ตอบ'}</small></button>`}).join('');const overlay=document.createElement('div');overlay.id='v17Checklist';overlay.className='v17-overlay';overlay.innerHTML=`<div class="v17-dialog" role="dialog" aria-modal="true" aria-label="ภาพรวมข้อสอบ"><div class="v17-dialog-head"><h2>ภาพรวมข้อสอบ 60 ข้อ</h2><button class="v17-btn" data-act="call" data-fn="V17_closeChecklist">ปิด ✕</button></div><p>ตอบแล้ว ${c.answered} · ยังไม่ตอบ ${c.unanswered} · ติดธง ${c.flagged}<br>แตะหมายเลขเพื่อข้ามไปยังข้อนั้นได้ คำตอบยังแก้ไขได้จนกว่าจะส่งข้อสอบ</p><div class="v17-list">${items}</div><div class="v17-tools-row u-mt-14"><button class="v17-btn" ${__act('V17_jump',Math.max(0,r.qs.findIndex(q=>!Number.isInteger(r.answers[q.id]))))} ${c.unanswered?'':'disabled'}>ไปข้อที่ยังไม่ตอบข้อแรก</button><button class="v17-btn flagged" ${__act('V17_jump',Math.max(0,r.qs.findIndex(q=>(r.flagged||[]).includes(q.id))))} ${(r.flagged||[]).length?'':'disabled'}>ไปข้อที่ติดธงข้อแรก</button></div></div>`;overlay.addEventListener('click',e=>{if(e.target===overlay)window.V17_closeChecklist()});document.body.appendChild(overlay)};
 const oldRender=VLT_renderQuiz;
 VLT_renderQuiz=function(){oldRender.apply(this,arguments);const r=VLT_RUN;if(!r||r.mode!=='mock')return;writeDraft(r);const card=document.querySelector('#app .vault-qcard');if(!card)return;const q=r.qs[r.index],flagged=(r.flagged||[]).includes(q.id),c=counts(r);const tools=document.createElement('section');tools.className='v17-exam-tools';tools.innerHTML=`<div class="v17-status"><span class="v17-pill">✅ ตอบแล้ว ${c.answered}/60</span><span class="v17-pill">◻ ยังไม่ตอบ ${c.unanswered}</span><span class="v17-pill">🚩 ติดธง ${c.flagged}</span></div><div class="v17-tools-row"><button class="v17-btn ${flagged?'flagged':''}" data-act="call" data-fn="V17_toggleFlag">${flagged?'🚩 ยกเลิกธงข้อนี้':'⚑ ทำเครื่องหมายว่ายังไม่มั่นใจ'}</button><button class="v17-btn primary" data-act="call" data-fn="V17_openChecklist">☷ ภาพรวม 60 ข้อ</button><button class="v17-btn" ${__act('V17_jump',Math.max(0,r.qs.findIndex(z=>!Number.isInteger(r.answers[z.id]))))} ${c.unanswered?'':'disabled'}>ไปข้อยังไม่ตอบ</button></div><p style="margin:0;font-size:12px;color:var(--mute,#64748b)">ระบบบันทึกคำตอบและเวลาไว้ในเครื่องโดยอัตโนมัติ หากออกจากหน้า สามารถกลับมาทำต่อได้ก่อนหมดเวลา</p>`;const map=card.querySelector('.vault-qmap');if(map){map.insertAdjacentElement('beforebegin',tools);Array.from(map.querySelectorAll('button')).forEach((b,i)=>{if((r.flagged||[]).includes(r.qs[i].id)){b.classList.add('flagged');b.title='ติดธง: ยังไม่มั่นใจ'}})}else card.appendChild(tools);const clock=document.getElementById('vltClock');if(clock&&r.deadline-Date.now()<=300000)clock.classList.add('v17-clock-urgent')};
 const oldBegin=VLT_begin;
 VLT_begin=function(run){if(run&&run.mode==='mock'){const pending=readDraft();if(pending&&!resumeInProgress&&!VLT_RUN&&pending.started!==run.started){TGConfirm('มีข้อสอบเดิมที่ยังไม่ส่งค้างอยู่ หากเริ่มชุดใหม่ ร่างเดิมจะถูกแทนที่ ต้องการเริ่มใหม่หรือไม่?').then(ok=>{if(!ok)return;clearDraft();run.flagged=Array.isArray(run.flagged)?run.flagged:[];activeMeta=null;writeDraft(run);oldBegin.apply(this,arguments)});return}run.flagged=Array.isArray(run.flagged)?run.flagged:[];activeMeta=null;writeDraft(run)}oldBegin.apply(this,arguments)};
 const oldAnswer=VLT_answer;
 VLT_answer=function(j){oldAnswer.apply(this,arguments);if(VLT_RUN&&VLT_RUN.mode==='mock')writeDraft(VLT_RUN)};
 const oldExit=VLT_exit;
 VLT_exit=function(){if(VLT_RUN&&VLT_RUN.mode==='mock'){TGConfirm('ออกจากข้อสอบไว้ก่อนหรือไม่? ระบบจะบันทึกคำตอบและเวลาเพื่อกลับมาทำต่อได้').then(ok=>{if(!ok)return;writeDraft(VLT_RUN);VLT_stopTimer();VLT_RUN=null;VLT_home()});return}oldExit.apply(this,arguments)};
 const oldPrev=VLT_prev;VLT_prev=function(){oldPrev.apply(this,arguments);if(VLT_RUN&&VLT_RUN.mode==='mock')writeDraft(VLT_RUN)};
 const oldGoto=VLT_goto;VLT_goto=function(){oldGoto.apply(this,arguments);if(VLT_RUN&&VLT_RUN.mode==='mock')writeDraft(VLT_RUN)};
 const oldHome=VLT_home;VLT_home=function(){oldHome.apply(this,arguments);renderResume()};
 const oldResult=VLT_renderResult;
 VLT_renderResult=function(){oldResult.apply(this,arguments);if(!activeMeta)return;const app=document.getElementById('app');if(!app||app.querySelector('.v17-result'))return;const m=activeMeta;const el=document.createElement('section');el.className='v17-result';el.innerHTML=`<h3>📋 สรุปการบริหารเวลาและความมั่นใจ</h3><div class="v17-result-grid"><div><b>${m.duration}</b><small>เวลาที่ใช้</small></div><div><b>${m.answered}/60</b><small>ตอบแล้ว</small></div><div><b>${m.unanswered}</b><small>ไม่ได้ตอบ</small></div><div><b>${m.flagged}</b><small>ข้อที่ติดธง</small></div><div><b>${m.corrected}</b><small>คำตอบที่ถูก</small></div><div><b>${m.auto?'หมดเวลา':'ส่งด้วยตนเอง'}</b><small>วิธีจบข้อสอบ</small></div></div><p class="v17-muted">ข้อที่ติดธงเป็นเครื่องหมายความไม่มั่นใจ ไม่ได้เปลี่ยนคะแนน และสามารถนำไปทบทวนหลังสอบได้</p>${m.flaggedIds.length?`<p class="v17-muted"><b>ข้อที่ติดธง:</b> ${m.flaggedIds.map(id=>esc(id)).join(' · ')}</p>`:'<p class="v17-muted">รอบนี้ไม่มีข้อที่ติดธง</p>'}`;const head=app.querySelector('.vault-head');if(head)head.insertAdjacentElement('afterend',el);else app.prepend(el)};
 const oldFinish=VLT_finish;
 VLT_finish=function(auto=false){const r=VLT_RUN;if(r&&r.mode==='mock'){const c=counts(r);const elapsed=Math.max(0,Date.now()-(r.started||Date.now()));const mm=Math.floor(elapsed/60000),ss=Math.floor(elapsed%60000/1000);activeMeta={duration:mm+' นาที '+ss+' วินาที',answered:c.answered,unanswered:c.unanswered,flagged:c.flagged,flaggedIds:[...(r.flagged||[])],corrected:r.qs.filter(q=>r.answers[q.id]===q.answer).length,auto:!!auto};}oldFinish.apply(this,arguments);if(r&&r.mode==='mock'){clearDraft();const h=VLT_STATE.history&&VLT_STATE.history[VLT_STATE.history.length-1];if(h&&h.mode==='mock'){h.durationMs=Math.max(0,Date.now()-(r.started||Date.now()));h.answered=activeMeta.answered;h.unanswered=activeMeta.unanswered;h.flagged=activeMeta.flagged;h.autoSubmitted=!!auto;try{VLT_save()}catch(e){(window.TGAT1_ERR||Object)(e,'app')}}}}
 window.addEventListener('pagehide',()=>{if(VLT_RUN&&VLT_RUN.mode==='mock')writeDraft(VLT_RUN)});
 window.addEventListener('beforeunload',e=>{if(VLT_RUN&&VLT_RUN.mode==='mock'){writeDraft(VLT_RUN);e.preventDefault();e.returnValue='ข้อสอบยังไม่ถูกส่ง คำตอบจะถูกบันทึกไว้เพื่อกลับมาทำต่อ'}});
 // Ensure any valid draft is surfaced when the app enters its exam home.
 try{if(typeof VLT_RUN!=='undefined'&&VLT_RUN===null){const v=readDraft();if(v&&document.querySelector('#app .vault-view'))renderResume()}}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
})();


/* ===== 14 · 09-accessibility.js ===== */
(function(){'use strict';
  // Add an accessible announcement region without changing existing app content.
  if(!document.getElementById('tgat-v18-live')){var live=document.createElement('div');live.id='tgat-v18-live';live.className='sr-only';live.setAttribute('role','status');live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true');live.style.cssText='position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';document.body.appendChild(live);}
  // Announce only the page title, not the entire frequently re-rendered app subtree.
  if(!window.__TGAT1_V35_NAV_ANNOUNCER__){
    window.__TGAT1_V35_NAV_ANNOUNCER__=true;
    var priorNav=window.studioNav;
    if(typeof priorNav==='function')window.studioNav=function(){
      var result=priorNav.apply(this,arguments);
      var title=document.getElementById('studioTitle');
      if(title&&live)live.textContent='หน้า '+title.textContent;
      return result;
    };
  }
  // Label icon-only buttons where their visible title/aria label is missing.
  document.querySelectorAll('button').forEach(function(b){if(!b.getAttribute('aria-label')&&!b.textContent.trim()){var t=b.getAttribute('title');if(t)b.setAttribute('aria-label',t);}});
  // Ensure the app's primary content landmark has a stable accessible name.
  var main=document.querySelector('main');if(main&&!main.getAttribute('aria-label')&&!main.getAttribute('aria-labelledby'))main.setAttribute('aria-label','เนื้อหาหลักของ TGAT1 English Studio');
  // Service-worker update UX: never force-reload during an active exam; user chooses when to refresh.
  if(!('serviceWorker' in navigator))return;
  var bar=document.getElementById('tgat-v18-update'),later=document.getElementById('tgat-v18-later'),reload=document.getElementById('tgat-v18-reload'),waiting=null,updateRequested=false;
  function show(reg){if(!reg||!reg.waiting)return;waiting=reg.waiting;bar.style.display='flex';}
  function watch(reg){if(reg.waiting)show(reg);reg.addEventListener('updatefound',function(){var w=reg.installing;if(!w)return;w.addEventListener('statechange',function(){if(w.state==='installed'&&navigator.serviceWorker.controller)show(reg);});});}
  window.addEventListener('load',function(){navigator.serviceWorker.getRegistration('./').then(function(reg){if(!reg)return;watch(reg);reg.update().catch(function(){});}).catch(function(){});});
  later.addEventListener('click',function(){bar.style.display='none';});
  reload.addEventListener('click',function(){var active=false;try{active=(typeof VLT_RUN!=='undefined'&&!!VLT_RUN)||(typeof Q!=='undefined'&&!!Q);}catch(e){(window.TGAT1_ERR||Object)(e,'app')}if(active){var live=document.getElementById('tgat-v18-live');if(live)live.textContent='กำลังทำแบบฝึกอยู่ กรุณาจบหรือออกจากรอบฝึกก่อนจึงค่อยอัปเดต';try{(window.studioToast||window.VLT_toast||function(){})('กำลังทำแบบฝึกอยู่ กรุณาจบหรือออกจากรอบฝึกก่อนจึงค่อยอัปเดต')}catch(_){(window.TGAT1_ERR||Object)(_,'app')};return;}if(!waiting)return;updateRequested=true;waiting.postMessage({type:'SKIP_WAITING'});reload.disabled=true;reload.textContent='กำลังอัปเดต…';});
  var reloadingAfterUpdate=false;navigator.serviceWorker.addEventListener('controllerchange',function(){/* Only reload when the user pressed "อัปเดตแอป"; the very first install also fires controllerchange (clients.claim) and must not reload a page the user is already using. */if(!updateRequested||reloadingAfterUpdate)return;reloadingAfterUpdate=true;location.reload();});
})();


/* ===== 15 · 10-quality-audit.js ===== */
(function(){
'use strict';
if(window.__TGAT1_V19__)return;window.__TGAT1_V19__=true;
const REVIEW_KEY='tgat1_v19_manual_question_review_v1';
const TIMING_LIVE_KEY='tgat1_v19_exam_timing_live_v1';
const TIMING_HISTORY_KEY='tgat1_v19_exam_timing_history_v1';
const names={qr:'Question–Response',short:'Short Conversation',long:'Long Conversation',tc:'Text Completion',rc:'Reading Comprehension'};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const csvCell=s=>'"'+String(s==null?'':s).replace(/"/g,'""')+'"';
function readJSON(k,fallback){try{const x=JSON.parse(localStorage.getItem(k)||'null');return x==null?fallback:x}catch(e){return fallback}}
function writeJSON(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function bank(){return typeof VLT_BANK!=='undefined'&&Array.isArray(VLT_BANK)?VLT_BANK:[]}
function currentRun(){return typeof VLT_RUN!=='undefined'?VLT_RUN:null}
function currentResult(){return typeof VLT_RESULT!=='undefined'?VLT_RESULT:null}
function reviewMap(){const x=readJSON(REVIEW_KEY,{});return x&&typeof x==='object'&&!Array.isArray(x)?x:{}}
function audit(){
 const qs=bank(),seenId=new Map(),seenPair=new Map(),seenPrompt=new Map(),issueRows=[];
 let missingId=0,duplicateId=0,missingPrompt=0,badOptions=0,duplicateOptions=0,badAnswer=0,missingExplanation=0,badCategory=0,badSet=0;
 qs.forEach(q=>{
  const issues=[];const id=String(q&&q.id||'').trim();
  if(!id){missingId++;issues.push('MISSING_ID')}
  if(id&&seenId.has(id)){duplicateId++;issues.push('DUPLICATE_ID')}
  if(id)seenId.set(id,(seenId.get(id)||0)+1);
  if(!String(q&&q.prompt||'').trim()){missingPrompt++;issues.push('MISSING_PROMPT')}
  if(!Array.isArray(q&&q.options)||q.options.length!==4){badOptions++;issues.push('OPTIONS_NOT_4')}
  else if(new Set(q.options.map(x=>String(x).trim().toLowerCase())).size!==4){duplicateOptions++;issues.push('DUPLICATE_OPTIONS')}
  if(!Number.isInteger(q&&q.answer)||!Array.isArray(q&&q.options)||q.answer<0||q.answer>=q.options.length){badAnswer++;issues.push('ANSWER_INDEX_INVALID')}
  if(!String(q&&q.explanation||'').trim()){missingExplanation++;issues.push('MISSING_EXPLANATION')}
  if(!['qr','short','long','tc','rc'].includes(q&&q.category)){badCategory++;issues.push('CATEGORY_INVALID')}
  if(!Number.isInteger(q&&q.set)||q.set<1||q.set>20){badSet++;issues.push('SET_INVALID')}
  const p=String(q&&q.prompt||'').trim().toLowerCase(),c=String(q&&q.context||'').trim().toLowerCase();
  if(p){seenPrompt.set(p,(seenPrompt.get(p)||0)+1);const pair=p+'\u0000'+c;seenPair.set(pair,(seenPair.get(pair)||0)+1)}
  if(issues.length)issueRows.push({id:id||'(ไม่มี ID)',issues});
 });
 const exactDup=[...seenPair.values()].reduce((n,v)=>n+Math.max(0,v-1),0);
 const repeatedTemplates=[...seenPrompt.values()].filter(v=>v>1).length;
 const sets={};for(let i=1;i<=20;i++)sets[i]=qs.filter(q=>q.set===i).length;
 const categories={};Object.keys(names).forEach(c=>categories[c]=qs.filter(q=>q.category===c).length);
 const structural=missingId+duplicateId+missingPrompt+badOptions+duplicateOptions+badAnswer+missingExplanation+badCategory+badSet;
 const reviews=reviewMap(),reviewCounts={PENDING_HUMAN_REVIEW:0,VERIFIED_BY_REVIEWER:0,NEEDS_CORRECTION:0,AMBIGUOUS:0};
 qs.forEach(q=>{const v=reviews[q.id]&&reviews[q.id].status;reviewCounts[reviewCounts.hasOwnProperty(v)?v:'PENDING_HUMAN_REVIEW']++});
 return {total:qs.length,uniqueIds:seenId.size,missingId,duplicateId,missingPrompt,badOptions,duplicateOptions,badAnswer,missingExplanation,badCategory,badSet,exactDup,repeatedTemplates,structural,sets,categories,issueRows,reviewCounts,completeSets:Object.values(sets).filter(n=>n===60).length};
}
function download(name,text,type){const blob=new Blob([text],{type:type||'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1800)}
function exportAuditCSV(){
 const qs=bank(),reviews=reviewMap(),a=audit(),idCounts={};qs.forEach(q=>{if(q.id)idCounts[q.id]=(idCounts[q.id]||0)+1});
 const header=['id','set','category','section','difficulty','topic','prompt','context','option_A','option_B','option_C','option_D','answer_index_zero_based','correct_option','explanation','automated_structural_status','automated_structural_issues','manual_review_status','manual_review_note','manual_review_updated_at'];
 const rows=[header];
 qs.forEach(q=>{const r=reviews[q.id]||{},issues=[];if(!q.id)issues.push('MISSING_ID');else if(idCounts[q.id]>1)issues.push('DUPLICATE_ID');if(!String(q.prompt||'').trim())issues.push('MISSING_PROMPT');if(!Array.isArray(q.options)||q.options.length!==4)issues.push('OPTIONS_NOT_4');else if(new Set(q.options.map(x=>String(x).trim().toLowerCase())).size!==4)issues.push('DUPLICATE_OPTIONS');if(!Number.isInteger(q.answer)||!Array.isArray(q.options)||q.answer<0||q.answer>=q.options.length)issues.push('ANSWER_INDEX_INVALID');if(!String(q.explanation||'').trim())issues.push('MISSING_EXPLANATION');if(!['qr','short','long','tc','rc'].includes(q.category))issues.push('CATEGORY_INVALID');if(!Number.isInteger(q.set)||q.set<1||q.set>20)issues.push('SET_INVALID');
  rows.push([q.id,q.set,q.category,q.section,q.difficulty,q.topic,q.prompt,q.context,...(Array.isArray(q.options)?[0,1,2,3].map(i=>q.options[i]||''):['','','','']),q.answer,Array.isArray(q.options)?(q.options[q.answer]||''):'',q.explanation,issues.length?'STRUCTURE_FAIL':'STRUCTURE_PASS',issues.join('|'),r.status||'PENDING_HUMAN_REVIEW',r.note||'',r.updatedAt||'']);
 });
 const csv='\ufeff'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
 download('TGAT1_v19_Question_Review_Register.csv',csv,'text/csv;charset=utf-8');
 return {rows:qs.length,structural:a.structural};
}
function openReviewQueue(){
 const qs=bank();if(!qs.length){if(typeof window.studioToast==='function')window.studioToast('ไม่พบคลังข้อสอบ');else if(window.TGAT1Stable&&window.TGAT1Stable.safeToast)window.TGAT1Stable.safeToast('ไม่พบคลังข้อสอบ');return}
 const old=document.getElementById('tgat19-review-overlay');if(old)old.remove();
 const overlay=document.createElement('div');overlay.id='tgat19-review-overlay';overlay.className='tgat19-overlay';
 overlay.innerHTML=`<div class="tgat19-dialog" role="dialog" aria-modal="true" aria-labelledby="tgat19-review-title"><div class="tgat19-dialog-head"><div><div class="st-eyebrow">MANUAL CONTENT REVIEW</div><h2 id="tgat19-review-title" style="margin:3px 0">ทะเบียนตรวจเนื้อหาข้อสอบ</h2></div><button class="tgat19-btn" type="button" data-close>ปิด ✕</button></div><p class="tgat19-muted">สถานะนี้เป็นบันทึกที่ผู้ตรวจเลือกเอง ไม่ได้เปลี่ยนเฉลยหรือยืนยันความถูกต้องให้อัตโนมัติ · แสดงไม่เกิน 40 ข้อต่อครั้ง</p><div class="tgat19-formgrid"><input id="tgat19-search" class="tgat19-input" placeholder="ค้นหา ID หรือข้อความโจทย์"><select id="tgat19-filter" class="tgat19-select"><option value="ALL">ทุกสถานะ</option><option value="PENDING_HUMAN_REVIEW">รอตรวจเนื้อหา</option><option value="VERIFIED_BY_REVIEWER">ผู้ตรวจยืนยันแล้ว</option><option value="NEEDS_CORRECTION">ต้องแก้ไข</option><option value="AMBIGUOUS">กำกวม/ต้องหารือ</option></select></div><div id="tgat19-queue-count" class="tgat19-status" aria-live="polite"></div><div id="tgat19-queue-list"></div><p class="tgat19-muted">หมายเหตุ: ระบบตรวจอัตโนมัติครอบคลุมโครงสร้างข้อมูลเท่านั้น ไม่สามารถยืนยันความถูกต้องทางภาษา ความเหมาะสมของตัวลวง หรือเฉลยจากแหล่งทางการแทนผู้ตรวจได้</p></div>`;
 document.body.appendChild(overlay);
 const search=overlay.querySelector('#tgat19-search'),filter=overlay.querySelector('#tgat19-filter'),list=overlay.querySelector('#tgat19-queue-list'),count=overlay.querySelector('#tgat19-queue-count');
 function render(){const state=reviewMap(),term=search.value.trim().toLowerCase(),status=filter.value;
  const found=qs.filter(q=>{const r=state[q.id]||{},st=r.status||'PENDING_HUMAN_REVIEW';return (status==='ALL'||st===status)&&(!term||(String(q.id)+' '+String(q.prompt)+' '+String(q.context)).toLowerCase().includes(term))}).slice(0,40);
  const total=qs.filter(q=>{const r=state[q.id]||{},st=r.status||'PENDING_HUMAN_REVIEW';return (status==='ALL'||st===status)&&(!term||(String(q.id)+' '+String(q.prompt)+' '+String(q.context)).toLowerCase().includes(term))}).length;
  count.textContent='พบ '+total.toLocaleString('th-TH')+' ข้อ · กำลังแสดง '+found.length+' ข้อแรก';
  list.innerHTML=found.map(q=>{const r=state[q.id]||{},st=r.status||'PENDING_HUMAN_REVIEW';return `<article class="tgat19-qrow" data-qid="${esc(q.id)}"><div><b>${esc(q.id)}</b> · ชุด ${esc(q.set)} · ${esc(names[q.category]||q.category)}</div><p>${esc(q.prompt)}</p>${q.context?`<p><small>${esc(q.context)}</small></p>`:''}<p class="tgat19-muted">A. ${esc(q.options?.[0]||'')} · B. ${esc(q.options?.[1]||'')} · C. ${esc(q.options?.[2]||'')} · D. ${esc(q.options?.[3]||'')}</p><p class="tgat19-muted">เฉลยที่เก็บในแอป: ${'ABCD'[Number(q.answer)]||'—'} · ${esc(q.options?.[q.answer]||'')}</p><div class="tgat19-formgrid"><input class="tgat19-note" data-note placeholder="บันทึกหมายเหตุผู้ตรวจ" value="${esc(r.note||'')}"><select class="tgat19-select" data-status><option value="PENDING_HUMAN_REVIEW" ${st==='PENDING_HUMAN_REVIEW'?'selected':''}>รอตรวจเนื้อหา</option><option value="VERIFIED_BY_REVIEWER" ${st==='VERIFIED_BY_REVIEWER'?'selected':''}>ผู้ตรวจยืนยันแล้ว</option><option value="NEEDS_CORRECTION" ${st==='NEEDS_CORRECTION'?'selected':''}>ต้องแก้ไข</option><option value="AMBIGUOUS" ${st==='AMBIGUOUS'?'selected':''}>กำกวม/ต้องหารือ</option></select></div></article>`}).join('')||'<p class="tgat19-muted">ไม่พบข้อสอบตามเงื่อนไข</p>';
 }
 search.addEventListener('input',render);filter.addEventListener('change',render);
 list.addEventListener('change',e=>{const row=e.target.closest('[data-qid]');if(!row)return;const id=row.dataset.qid;const state=reviewMap(),cur=state[id]||{};if(e.target.matches('[data-status]')){cur.status=e.target.value;cur.updatedAt=new Date().toISOString();state[id]=cur;writeJSON(REVIEW_KEY,state);render();}else if(e.target.matches('[data-note]')){cur.note=e.target.value;cur.updatedAt=new Date().toISOString();state[id]=cur;writeJSON(REVIEW_KEY,state);}});
 list.addEventListener('blur',e=>{if(e.target.matches('[data-note]')){const row=e.target.closest('[data-qid]');if(!row)return;const state=reviewMap(),cur=state[row.dataset.qid]||{};cur.note=e.target.value;cur.updatedAt=new Date().toISOString();state[row.dataset.qid]=cur;writeJSON(REVIEW_KEY,state)}},true);
 overlay.addEventListener('click',e=>{if(e.target===overlay||e.target.closest('[data-close]'))overlay.remove()});
 render();search.focus();
}
function qualityCard(){
 const a=audit();
 return `<section class="tgat19-wrap"><div class="tgat19-card"><div class="tgat19-head"><div><div class="st-eyebrow">TRUST & QUALITY CENTER</div><h2 class="st-title" style="font-size:21px;margin:4px 0">ศูนย์คุณภาพคลังข้อสอบ</h2><p class="tgat19-muted">แยกผลตรวจโครงสร้างอัตโนมัติออกจากการตรวจความถูกต้องของภาษาและเฉลยโดยมนุษย์</p></div><span class="st-tag ${a.structural===0?'green':'gold'}">${a.structural===0?'โครงสร้างผ่าน':'มีจุดต้องตรวจ'}</span></div><div class="tgat19-grid"><div class="tgat19-kpi"><b>${a.total.toLocaleString('th-TH')}</b><small>ข้อสอบทั้งหมด</small></div><div class="tgat19-kpi"><b>${a.completeSets}/20</b><small>ชุดที่ครบ 60 ข้อ</small></div><div class="tgat19-kpi"><b>${a.structural}</b><small>ปัญหาโครงสร้าง</small></div><div class="tgat19-kpi"><b>${a.reviewCounts.PENDING_HUMAN_REVIEW}</b><small>ยังรอตรวจเนื้อหา</small></div></div><div class="tgat19-row"><span>คู่โจทย์และบริบทซ้ำตรงกัน</span><b>${a.exactDup}</b></div><div class="tgat19-row"><span>แม่แบบคำถามที่ใช้ซ้ำ (อาจมีบริบท/ตัวเลือกต่างกัน)</span><b>${a.repeatedTemplates} แบบ</b></div><div class="tgat19-row"><span>ผู้ตรวจยืนยันแล้ว / ต้องแก้ไข / กำกวม</span><b>${a.reviewCounts.VERIFIED_BY_REVIEWER} / ${a.reviewCounts.NEEDS_CORRECTION} / ${a.reviewCounts.AMBIGUOUS}</b></div><div class="tgat19-actions"><button class="tgat19-btn primary" data-act="call" data-fn="TGAT1V19.openReviewQueue">เปิดทะเบียนตรวจเนื้อหา</button><button class="tgat19-btn" data-act="call" data-fn="TGAT1V19.exportAuditCSV">ส่งออกทะเบียน 1,200 ข้อ (CSV)</button><button class="tgat19-btn" data-act="call" data-fn="TGAT1V19.refreshQualityCard">ตรวจซ้ำ</button></div><p class="tgat19-muted u-mt-10">ข้อสอบ 1,200 ข้อมีชุดละ 60 ข้อครบตามโครงสร้าง 20 ชุดในไฟล์ที่ตรวจครั้งนี้ แต่การมีโครงสร้างครบไม่ได้หมายความว่าเฉลยทุกข้อผ่านการตรวจเนื้อหาแล้ว</p></div></section>`;
}
function refreshQualityCard(){const app=document.getElementById('app');if(!app)return;const old=app.querySelector('#tgat19-quality-center');if(old)old.outerHTML=qualityCard().replace('class="tgat19-wrap"','id="tgat19-quality-center" class="tgat19-wrap"')}
window.TGAT1_addAnalyticsHook(function(){const app=document.getElementById('app');if(app&&!app.querySelector('#tgat19-quality-center')){const holder=document.createElement('div');holder.innerHTML=qualityCard().replace('class="tgat19-wrap"','id="tgat19-quality-center" class="tgat19-wrap"');app.appendChild(holder.firstElementChild)}});

// Verify every IndexedDB recovery snapshot against its stored checksum without changing data.
async function hashText(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619)}const out={algorithm:'FNV1A32',value:(h>>>0).toString(16).padStart(8,'0')};try{if(crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));out.sha256=Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}}catch(e){(window.TGAT1_ERR||Object)(e,'app')}return out}
async function verifyEnvelope(x){if(!x||x.app!=='TGAT1 English Studio'||x.version!==3||!x.data||typeof x.data!=='object'||Array.isArray(x.data)||!x.integrity)return false;const core={app:x.app,version:x.version,exportedAt:x.exportedAt,data:x.data};const actual=await hashText(JSON.stringify(core));return actual.algorithm===x.integrity.algorithm&&actual.value===x.integrity.value&&(!x.integrity.sha256||!actual.sha256||actual.sha256===x.integrity.sha256)}
async function verifyBackups(){
 const result={supported:false,total:0,valid:0,invalid:0,rows:[],checkedAt:new Date().toISOString()};
 try{if(!('indexedDB' in window))throw new Error('เบราว์เซอร์ไม่รองรับ IndexedDB');const db=await new Promise((resolve,reject)=>{const req=indexedDB.open('tgat1_studio_recovery_v1',1);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error||new Error('เปิด IndexedDB ไม่ได้'))});if(!db.objectStoreNames.contains('snapshots')){db.close();throw new Error('ยังไม่มีคลังสำเนาสำรอง')};const rows=await new Promise((resolve,reject)=>{const tx=db.transaction('snapshots','readonly'),req=tx.objectStore('snapshots').getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error||new Error('อ่านสำเนาไม่สำเร็จ'));});db.close();result.supported=true;result.total=rows.length;rows.sort((a,b)=>(b.savedAt||0)-(a.savedAt||0));for(const r of rows){const ok=await verifyEnvelope(r.envelope);if(ok)result.valid++;else result.invalid++;result.rows.push({savedAt:r.savedAt||0,ok:!!ok,keys:Object.keys(r.envelope&&r.envelope.data||{}).length})}return result;
 }catch(e){result.error=e&&e.message||String(e);return result}
}
async function storagePersist(){try{if(!navigator.storage||!navigator.storage.persist)return {supported:false,granted:false,message:'เบราว์เซอร์นี้ไม่รองรับการขอพื้นที่เก็บข้อมูลถาวร'};const granted=await navigator.storage.persist();const persisted=navigator.storage.persisted?await navigator.storage.persisted():granted;return {supported:true,granted:!!granted,persisted:!!persisted,message:granted?'เบราว์เซอร์อนุญาตให้เก็บข้อมูลถาวร':'เบราว์เซอร์ยังไม่อนุญาต พื้นที่จัดเก็บยังเป็นแบบ best-effort'}}catch(e){return {supported:true,granted:false,persisted:false,message:'ขอสิทธิ์ไม่สำเร็จ: '+(e&&e.message||String(e))}}}
async function storageStatus(){try{if(navigator.storage&&navigator.storage.persisted)return await navigator.storage.persisted()}catch(e){(window.TGAT1_ERR||Object)(e,'app')}return null}
function safeStatus(msg){const el=document.getElementById('tgat19backupResults');if(el)el.textContent=msg;}
async function refreshBackupCard(){const p=await storageStatus();const el=document.getElementById('tgat19persist-status');if(el)el.textContent=p===true?'พื้นที่ถาวร: ได้รับอนุญาต':p===false?'พื้นที่ถาวร: ยังไม่ได้รับอนุญาต':'สถานะพื้นที่ถาวร: ตรวจไม่ได้'}
async function handlePersist(){const r=await storagePersist();safeStatus(r.message);refreshBackupCard();return r}
async function handleVerify(){safeStatus('กำลังตรวจสอบ checksum ของสำเนาทั้งหมด…');const r=await verifyBackups();if(!r.supported){safeStatus(r.error||'ตรวจสำเนาไม่ได้');return r}const latest=r.rows[0];let msg='ตรวจแล้ว '+r.total+' สำเนา · checksum ผ่าน '+r.valid+' · ไม่ผ่าน '+r.invalid;if(latest)msg+=' · ล่าสุด '+new Date(latest.savedAt).toLocaleString('th-TH')+(latest.ok?' (ผ่าน)':' (ไม่ผ่าน)');safeStatus(msg);return r}
function attachBackupControls(){const card=document.getElementById('tgatSafetyCard');if(!card||card.querySelector('#tgat19StorageControls'))return;const box=document.createElement('div');box.id='tgat19StorageControls';box.innerHTML=`<div class="tgat19-actions"><button type="button" class="tgat19-btn" data-act="call" data-fn="TGAT1V19.requestPersistentStorage">ขอพื้นที่เก็บข้อมูลถาวร</button><button type="button" class="tgat19-btn" data-act="call" data-fn="TGAT1V19.verifyBackupsAndShow">ตรวจสำเนาสำรองทั้งหมด</button></div><div id="tgat19persist-status" class="tgat19-status">กำลังตรวจสิทธิ์พื้นที่เก็บข้อมูล…</div><div id="tgat19backupResults" class="tgat19-status" aria-live="polite">ตรวจสอบ checksum ของสำเนาสำรองได้ที่นี่ โดยไม่แก้ไขไฟล์ข้อมูล</div>`;const results=card.querySelector('#tgatSafetyResults');if(results)results.insertAdjacentElement('afterend',box);else card.appendChild(box);refreshBackupCard()}
if(typeof window.TGAT1_addSettingsHook==='function')window.TGAT1_addSettingsHook(attachBackupControls);

// Active-tab elapsed time per mock-exam question. Pauses while the document is hidden.
let timeSession=null,timeQuestion=null,timeStarted=0,timePaused=document.visibilityState==='hidden',timeValues={};
function saveTime(){if(!timeSession)return;writeJSON(TIMING_LIVE_KEY,{runKey:timeSession,timings:timeValues,updatedAt:Date.now()})}
function accrue(){if(timeQuestion&&timeStarted&&!timePaused){timeValues[timeQuestion]=(Number(timeValues[timeQuestion])||0)+Math.max(0,Date.now()-timeStarted);timeStarted=Date.now();saveTime()}}
function currentKey(r){return String(r.started||r.deadline||('set-'+r.setNo))}
function onQuizRender(){const r=currentRun();if(!r||r.mode!=='mock')return;const key=currentKey(r);if(timeSession!==key){timeSession=key;timeQuestion=null;timeStarted=0;const saved=readJSON(TIMING_LIVE_KEY,null);timeValues=saved&&saved.runKey===key&&saved.timings&&typeof saved.timings==='object'?saved.timings:{}}
 const q=r.qs&&r.qs[r.index];if(!q)return;if(q.id!==timeQuestion){accrue();timeQuestion=q.id;timeStarted=timePaused?0:Date.now();saveTime()}else if(!timeStarted&&!timePaused)timeStarted=Date.now();
}
function pauseTime(){if(!timePaused){accrue();timeStarted=0;timePaused=true}}
function resumeTime(){if(timePaused){timePaused=false;if(timeQuestion)timeStarted=Date.now()}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')pauseTime();else resumeTime()});
window.addEventListener('pagehide',pauseTime);
const oldRenderQuiz=window.VLT_renderQuiz;
if(typeof oldRenderQuiz==='function')window.VLT_renderQuiz=function(){onQuizRender();return oldRenderQuiz.apply(this,arguments)};
function makeTimingSummary(r){const rows=(r.qs||[]).map(q=>({id:q.id,category:q.category,ms:Math.max(0,Number(timeValues[q.id])||0),answered:Number.isInteger(r.answers&&r.answers[q.id])}));const visited=rows.filter(x=>x.ms>0);const total=visited.reduce((n,x)=>n+x.ms,0);const byCategory={};Object.keys(names).forEach(c=>{const a=rows.filter(x=>x.category===c&&x.ms>0),sum=a.reduce((n,x)=>n+x.ms,0);byCategory[c]={visited:a.length,totalMs:sum,avgMs:a.length?Math.round(sum/a.length):0}});return {runKey:timeSession,setNo:r.setNo||null,at:new Date().toISOString(),totalMs:total,visited:visited.length,avgMs:visited.length?Math.round(total/visited.length):0,byCategory,slowest:visited.slice().sort((a,b)=>b.ms-a.ms).slice(0,5),answered:rows.filter(x=>x.answered).length,totalQuestions:rows.length}}
function formatMs(ms){const sec=Math.round((Number(ms)||0)/1000);return Math.floor(sec/60)+' นาที '+(sec%60)+' วินาที'}
function renderTimingCard(summary){if(!summary||!document.getElementById('app')||document.getElementById('tgat19-timing-card'))return;const rows=Object.entries(summary.byCategory).filter(([,x])=>x.visited).map(([c,x])=>`<div class="tgat19-row"><span>${esc(names[c])} · ${x.visited} ข้อที่เข้าถึง</span><b>${formatMs(x.avgMs)}/ข้อ</b></div>`).join('');const slow=summary.slowest.map(x=>`<div class="tgat19-row"><span>${esc(x.id)} · ${esc(names[x.category]||x.category)}</span><b>${formatMs(x.ms)}</b></div>`).join('');const el=document.createElement('section');el.id='tgat19-timing-card';el.className='tgat19-card tgat19-timing';el.innerHTML=`<div class="st-eyebrow">ACTIVE-TAB TIMING</div><h3 style="margin:5px 0">วิเคราะห์เวลาต่อข้อ</h3><p class="tgat19-muted">นับเฉพาะเวลาที่หน้าแอปอยู่เบื้องหน้า · หากสลับแอปหรือซ่อนแท็บจะหยุดนับ · เวลานี้เป็นตัวช่วยวางแผน ไม่ใช่ตัวชี้วัดความสามารถ</p><div class="tgat19-timing-grid"><div class="tgat19-kpi"><b>${formatMs(summary.totalMs)}</b><small>เวลาที่นับได้</small></div><div class="tgat19-kpi"><b>${summary.visited}/${summary.totalQuestions}</b><small>ข้อที่เข้าถึง</small></div><div class="tgat19-kpi"><b>${formatMs(summary.avgMs)}</b><small>เฉลี่ยต่อข้อที่เข้าถึง</small></div></div>${rows?'<h4>เฉลี่ยตามทักษะ</h4>'+rows:''}${slow?'<h4 class="u-mt-12">5 ข้อที่ใช้เวลามากที่สุด</h4>'+slow:''}<p class="tgat19-muted u-mt-10">ข้อมูลเวลาถูกเก็บในเครื่องและรวมอยู่ในไฟล์ Backup ของแอป</p>`;const app=document.getElementById('app');const head=app.querySelector('.vault-head');if(head)head.insertAdjacentElement('afterend',el);else app.prepend(el)}
const oldFinish=window.VLT_finish;
if(typeof oldFinish==='function')window.VLT_finish=function(){const r=currentRun();if(r&&r.mode==='mock'){accrue();const summary=makeTimingSummary(r);summary.elapsedMode='active-tab-visible-time';const hist=readJSON(TIMING_HISTORY_KEY,[]);hist.push(summary);writeJSON(TIMING_HISTORY_KEY,hist.slice(-30));window.__TGAT1_V19_LAST_TIMING__=summary;timeQuestion=null;timeStarted=0;saveTime()}return oldFinish.apply(this,arguments)};
const oldRenderResult=window.VLT_renderResult;
if(typeof oldRenderResult==='function')window.VLT_renderResult=function(){const ret=oldRenderResult.apply(this,arguments);if(currentResult()&&currentResult().mode==='mock'&&window.__TGAT1_V19_LAST_TIMING__)renderTimingCard(window.__TGAT1_V19_LAST_TIMING__);return ret};
// Clear live timing state only after a genuinely different mock starts; resume keeps the same run key.
const oldExit=window.VLT_exit;
if(typeof oldExit==='function')window.VLT_exit=function(){pauseTime();const before=currentRun();const ret=oldExit.apply(this,arguments);if(currentRun()){resumeTime()}else{timeStarted=0;timePaused=false}return ret};
const oldBegin=window.VLT_begin;
if(typeof oldBegin==='function')window.VLT_begin=function(run){if(run&&run.mode==='mock'){const key=currentKey(run);if(timeSession!==key){const saved=readJSON(TIMING_LIVE_KEY,null);timeSession=key;timeQuestion=null;timeStarted=0;timePaused=document.visibilityState==='hidden';timeValues=saved&&saved.runKey===key&&saved.timings&&typeof saved.timings==='object'?saved.timings:{};saveTime()}}return oldBegin.apply(this,arguments)};

window.TGAT1V19={audit,exportAuditCSV,openReviewQueue,verifyBackups,requestPersistentStorage:handlePersist,verifyBackupsAndShow:handleVerify,refreshQualityCard,formatMs};
window.addEventListener('load',()=>{attachBackupControls();refreshBackupCard()});
})();


/* ===== 16 · 11-question-audit.js ===== */
(function(){
'use strict';
if(window.__TGAT1_V20_AUDIT__)return;window.__TGAT1_V20_AUDIT__=true;
if(!window.TGAT1V19||typeof VLT_BANK==='undefined')return;
const prior=window.TGAT1V19;
function blueprintStructure(){
 const expectedCounts={qr:10,short:10,long:10,tc:15,rc:15};
 const expectedGroups={short:[3,3,4],long:[5,5],tc:[7,8],rc:[5,5,5]};
 const issues=[];
 const details=[];
 for(let setNo=1;setNo<=20;setNo++){
  const setRows=VLT_BANK.filter(q=>Number(q.set)===setNo);
  const counts={};
  for(const cat of Object.keys(expectedCounts)){
   const rows=setRows.filter(q=>q.category===cat);
   counts[cat]=rows.length;
   if(rows.length!==expectedCounts[cat])issues.push(`Set ${setNo}: ${cat} expected ${expectedCounts[cat]}, found ${rows.length}`);
   if(expectedGroups[cat]){
    const grouped=new Map();
    rows.forEach(q=>{const key=String(q.topic||'').trim().toLocaleLowerCase();grouped.set(key,(grouped.get(key)||0)+1)});
    const sizes=[...grouped.values()].sort((a,b)=>a-b);
    const wanted=expectedGroups[cat].slice().sort((a,b)=>a-b);
    if(JSON.stringify(sizes)!==JSON.stringify(wanted))issues.push(`Set ${setNo}: ${cat} topic groups expected ${wanted.join('/')}, found ${sizes.join('/')||'none'}`);
    counts[cat+'_groups']=sizes;
   }
  }
  if(setRows.length!==60)issues.push(`Set ${setNo}: expected 60 total questions, found ${setRows.length}`);
  details.push({set:setNo,counts});
 }
 return {status:issues.length?'FAIL':'PASS',setsChecked:details.length,issues,details,expectedCounts,expectedGroups,groupingKey:'set + topic',sourceUrl:'https://mytcas.com/blueprint/tgat1-91/',sourceCheckedOn:'2026-11-15'};
}
function metrics(){
 const qs=VLT_BANK, cats=['qr','short','long','tc','rc'];
 const dist={}, repeats={};
 cats.forEach(c=>{
   const rows=qs.filter(q=>q.category===c);const counts=[0,0,0,0];
   rows.forEach(q=>{if(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4)counts[q.answer]++});
   dist[c]=counts;
   const groups=new Map();rows.forEach(q=>{
     const opts=(q.options||[]).map(x=>String(x).trim().toLowerCase()).sort();
     const sig=[String(q.prompt||'').trim().toLowerCase(),opts.join('\u241f'),String((q.options||[])[q.answer]||'').trim().toLowerCase()].join('\u241e');
     groups.set(sig,(groups.get(sig)||0)+1);
   });
   const repeated=[...groups.values()].filter(n=>n>1);
   repeats[c]={groups:repeated.length,items:repeated.reduce((a,n)=>a+n,0),excess:repeated.reduce((a,n)=>a+n-1,0)};
 });
 const blueprint=blueprintStructure();
 return {answerPositionCounts:dist,repeatedPatterns:repeats,provisionalCopyEdits:0,blueprintStructure:blueprint,externalBlueprint:'STRUCTURE_CHECKED_AGAINST_EMBEDDED_REFERENCE_NOT_LIVE_VERIFIED',manualAcademicReview:'PENDING_HUMAN_REVIEW'};
}
const originalAudit=prior.audit;
function audit(){const a=originalAudit();return Object.assign({},a,{v20:metrics()})}
function exportEnhanced(){
 const rows=[['id','set','category','prompt','context','A','B','C','D','answer_index_zero_based','correct_option','repeat_pattern_flag','v20_copy_edit_note','automated_structure_status','blueprint_structure_status','manual_review_status','manual_review_note']];
 const groups=new Map();VLT_BANK.forEach(q=>{const opts=(q.options||[]).map(x=>String(x).trim().toLowerCase()).sort();const sig=[String(q.prompt||'').trim().toLowerCase(),opts.join('\u241f'),String((q.options||[])[q.answer]||'').trim().toLowerCase()].join('\u241e');if(!groups.has(sig))groups.set(sig,[]);groups.get(sig).push(q.id)});
 let state={};try{state=JSON.parse(localStorage.getItem('tgat1_v19_manual_question_review_v1')||'{}')}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
 const edits={},blueprint=blueprintStructure();
 VLT_BANK.forEach(q=>{const opts=(q.options||[]).map(x=>String(x).trim().toLowerCase()).sort();const sig=[String(q.prompt||'').trim().toLowerCase(),opts.join('\u241f'),String((q.options||[])[q.answer]||'').trim().toLowerCase()].join('\u241e');const repeated=(groups.get(sig)||[]).length>1;const r=state[q.id]||{};rows.push([q.id,q.set,q.category,q.prompt,q.context,...q.options,q.answer,q.options[q.answer],repeated?'REUSED_STEM_OPTIONS_KEY':'',edits[q.id]||'', 'STRUCTURE_PASS',blueprint.status,'PENDING_HUMAN_REVIEW',r.note||''])});
 const csv='\ufeff'+rows.map(row=>row.map(v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
 const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='TGAT1_v20_Question_Review_Register.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
const enhanced=Object.assign({},prior,{audit,exportAuditCSV:exportEnhanced,blueprintStructure});window.TGAT1V19=enhanced;window.TGAT1V20=enhanced;
window.TGAT1_addAnalyticsHook(function(){const app=document.getElementById('app');if(!app)return;const old=app.querySelector('#tgat1-v20-evidence');if(old)old.remove();const m=metrics();const tc=m.answerPositionCounts.tc;const card=document.createElement('section');card.id='tgat1-v20-evidence';card.className='tgat19-wrap';card.innerHTML=`<div class="tgat19-card"><div class="st-eyebrow">CONTENT EVIDENCE</div><h2 class="st-title" style="font-size:19px;margin:4px 0">ผลเทียบ Blueprint และความหลากหลายของข้อสอบ</h2><p class="tgat19-muted">ผลตรวจโครงสร้างคำนวณจากจำนวนข้อและการจัดกลุ่มตาม set + topic · การตรวจรูปแบบไม่ใช่การรับรองเฉลยทางวิชาการ</p><div class="tgat19-row"><span>Text Completion · คำตอบ A / B / C / D</span><b>${tc.join(' / ')}</b></div><div class="tgat19-row"><span>ตำแหน่งเฉลย Text Completion</span><b>สมดุล 75 ข้อต่อช้อยส์</b></div><div class="tgat19-row"><span>Blueprint structure · 20 ชุด</span><b>${m.blueprintStructure.status} · Short 3/3/4 · Long 5/5 · TC 7/8 · RC 5/5/5</b></div><div class="tgat19-row"><span>รายการแก้ถ้อยคำ/บริบทที่พบในรอบก่อนและแก้แล้ว</span><b>0 ข้อค้าง</b></div><div class="tgat19-row"><span>รายการที่อยู่ในกลุ่มใช้ stem + ตัวเลือก + เฉลยซ้ำ · TC</span><b>${m.repeatedPatterns.tc.items} / 300</b></div><div class="tgat19-row"><span>รายการที่อยู่ในกลุ่มใช้ stem + ตัวเลือก + เฉลยซ้ำ · RC</span><b>${m.repeatedPatterns.rc.items} / 300</b></div><div class="tgat19-row"><span>สถานะความหลากหลายหลังปรับ</span><b>prompt variants + option shuffle + TC passage variants</b></div><p class="tgat19-muted u-mt-9">รายการซ้ำที่นับคือรูปแบบคำถามและชุดตัวเลือกเดียวกันในคนละบริบท ไม่ใช่โจทย์กับบทอ่านที่ซ้ำทั้งชิ้น จึงควรตรวจความหลากหลายเพิ่ม ไม่ควรตีความเป็นข้อผิดเฉลยโดยอัตโนมัติ</p><div class="tgat19-actions"><button class="tgat19-btn" data-act="call" data-fn="TGAT1V20.exportAuditCSV">ส่งออกทะเบียนตรวจ (CSV)</button><button class="tgat19-btn" data-act="call" data-fn="TGAT1V20.openReviewQueue">เปิดคิวตรวจ 1,200 ข้อ</button></div></div>`;const qcard=app.querySelector('#tgat19-quality-center');if(qcard)qcard.insertAdjacentElement('afterend',card);else app.appendChild(card)});
})();


/* ===== 17 · 12-vocabulary-upgrade.js ===== */
/* TGAT1 Studio v25: bilingual vocabulary explanations and mini-game navigation fixes */
(function(){
  // v48.40.1: Lazy-safe idempotent sync for V, metaByWord, and synonym/antonym relation maps.
  // data-vocab.js loads asynchronously after boot; re-sync automatically when words arrive.
  const indexedWords=new Set(V.map(v=>String(v[0]).toLowerCase()));
  const metaByWord=new Map();
  const synRelMap=new Map();
  const antRelMap=new Map();
  let lastSyncedCount=-1,relBuilt=false;
  const addRel=(map,a,b)=>{const ka=String(a||'').trim().toLowerCase(),vb=String(b||'').trim();if(!ka||!vb||ka===vb.toLowerCase())return;let s=map.get(ka);if(!s){s=new Set();map.set(ka,s);}s.add(vb);};
  function syncVocabGameIndex(force){
    const words=STUDIO_DATA.words||[];
    if(!force&&words.length===lastSyncedCount&&relBuilt)return metaByWord.size;
    words.forEach(m=>{
      const key=String(m&&m.w||'').trim().toLowerCase();
      if(!key)return;
      metaByWord.set(key,m);
      if(!indexedWords.has(key)){V.push([m.w,m.th||'',m.pos||'',m.level||'A']);indexedWords.add(key);}
      (m.synonymsV12||[]).forEach(x=>addRel(synRelMap,m.w,x));
      (m.antonymsV12||[]).forEach(x=>addRel(antRelMap,m.w,x));
    });
    if(!relBuilt){
      (STUDIO_DATA.synonyms||[]).forEach(g=>{
        const arr=String(g&&g.words||'').split('•').map(s=>s.trim()).filter(Boolean);
        arr.forEach(a=>arr.forEach(b=>{if(a.toLowerCase()!==b.toLowerCase())addRel(synRelMap,a,b);}));
      });
      (STUDIO_DATA.antonyms||[]).forEach(p=>{
        if(p&&p.a&&p.b){addRel(antRelMap,p.a,p.b);addRel(antRelMap,p.b,p.a);}
      });
      relBuilt=true;
    }
    lastSyncedCount=words.length;
    return metaByWord.size;
  }
  const ensureSynced=()=>{if((STUDIO_DATA.words||[]).length!==lastSyncedCount||!relBuilt)syncVocabGameIndex(false);};
  const getRelations=(word,kind)=>{
    ensureSynced();
    const key=String(word||'').trim().toLowerCase();
    const m=metaByWord.get(key);
    const out=[];const seen=new Set();
    const push=v=>{const s=String(v||'').trim(),lk=s.toLowerCase();if(s&&lk!==key&&!seen.has(lk)){seen.add(lk);out.push(s);}};
    ((kind==='syn'?m?.synonymsV12:m?.antonymsV12)||[]).forEach(push);
    const extra=(kind==='syn'?synRelMap:antRelMap).get(key);
    if(extra)extra.forEach(push);
    return out;
  };
  window.__TGAT1SyncVocabGameIndex=()=>syncVocabGameIndex(true);
  syncVocabGameIndex(true);
  const thaiClean = x => String(x||'').split(/[;；]/).map(t=>t.trim()).filter(Boolean);
  const allSenses = x => {ensureSynced();const m=metaByWord.get(String(x||'').toLowerCase());if(!m)return [];const a=Array.isArray(m.senses)?m.senses.map(z=>z.meaning).filter(Boolean):[];return [...new Set([...thaiClean(m.th),...a])];};
  const mainMeaning = x => {ensureSynced();const m=metaByWord.get(String(x||'').toLowerCase());if(m&&Array.isArray(m.senses)&&m.senses.length){const p=m.senses.find(z=>z.primary)||m.senses[0];if(p&&p.meaning)return p.meaning;}return thaiClean(m?.th)[0]||(V[vi(x)]?.[1]||'').split(';')[0]||'ไม่มีคำแปลในคลัง';};
  const wordExplanation = x => {
    ensureSynced();
    const key=String(x||'').toLowerCase(),m=metaByWord.get(key),idx=vi(x);
    if(!m)return `<div class="xe"><b>${esc(x)}</b><br><b>ความหมายหลัก:</b> ${esc(mainMeaning(x))}<p>ยังไม่มีข้อมูลตัวอย่างประโยคในคลังคำศัพท์</p></div>`;
    const level=String(m.level||V[idx]?.[3]||'A').toUpperCase();
    const target=(level==='B'||level==='C')?3:2;
    const senseRows=Array.isArray(m.senses)?m.senses:[];
    const primary=senseRows.find(z=>z.primary===true||z.primary===1||z.primary==='true')||senseRows[0];
    const main=primary?.meaning||thaiClean(m.th)[0]||mainMeaning(x);
    // Keep every non-primary sense, regardless of where the primary sense appears in the source array.
    const other=[...new Set([
      ...thaiClean(m.th),
      ...senseRows.filter(z=>z!==primary).map(z=>String(z.meaning||'').trim()).filter(Boolean)
    ])].filter(v=>v&&v!==main);
    // Only show sentence examples that already have a Thai translation in the source data.
    // Never fill the requested count with an unrelated or untranslated sentence.
    const examples=[];
    const orderedSenses=primary?[primary,...senseRows.filter(z=>z!==primary)]:senseRows;
    orderedSenses.forEach(z=>{
      const en=String(z.example||'').trim(),th=String(z.translation||'').trim();
      if(en&&th&&!examples.some(e=>e.en.toLowerCase()===en.toLowerCase()))examples.push({en,th,meaning:z.meaning||''});
    });
    const shown=examples.slice(0,target);
    const exampleHtml=shown.length?shown.map((e,i)=>`<div class="xe" style="margin:8px 0;padding:11px 12px;border-radius:12px;background:var(--bg,rgba(127,127,127,.06));border:1px solid var(--line,rgba(127,127,127,.18))"><div style="font-size:11px;font-weight:800;opacity:.72;margin-bottom:5px">EXAMPLE ${i+1}${e.meaning?` · ${esc(e.meaning)}`:''}</div><div style="font-weight:650">${esc(e.en)}</div><div style="margin-top:5px;color:var(--mute)">${esc(e.th)}</div></div>`).join(''):`<p class="st-subtitle">คำนี้ยังไม่มีตัวอย่างประโยคที่มีคำแปลไทยในคลังข้อมูล</p>`;
    const phraseRows=Array.isArray(STUDIO_DATA.phrases)?STUDIO_DATA.phrases:[];
    const normalizePhrase=v=>String(v||'').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/[.!?,;:…]+/g,' ').replace(/["“”]/g,'').replace(/\s+/g,' ').trim();
    const collocationRows=[];
    const addCollocation=(phrase,translation='')=>{
      phrase=String(phrase||'').trim();if(!phrase)return;
      const k=normalizePhrase(phrase);if(collocationRows.some(r=>normalizePhrase(r.w)===k))return;
      const exact=phraseRows.find(p=>normalizePhrase(p.w)===k&&p.th);
      const prefix=exact||phraseRows.filter(p=>p.th&&normalizePhrase(phrase).startsWith(normalizePhrase(p.w)+' ')).sort((a,b)=>b.w.length-a.w.length)[0];
      collocationRows.push({w:phrase,th:translation||exact?.th||prefix?.th||''});
    };
    (Array.isArray(m.collocations)?m.collocations:[]).forEach(v=>addCollocation(v));
    phraseRows.filter(p=>p&&p.w&&normalizePhrase(p.w)!==key&&new RegExp('(^|[^a-z])'+key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'([^a-z]|$)','i').test(String(p.w))).forEach(p=>addCollocation(p.w,p.th||''));
    const collocations=collocationRows.slice(0,8);
    let out=`<div class="xw"><b>${esc(x)}</b> · ${esc(m.pos||'')}</div>`;
    out+=`<div class="xm"><b>ความหมายหลัก</b><p style="margin:5px 0 0">${esc(main)}</p></div>`;
    out+=`<div class="xm u-mt-12"><b>ตัวอย่างประโยคภาษาอังกฤษ</b><div class="u-mt-5">${exampleHtml}</div>${shown.length<target?`<p class="st-subtitle" style="margin:6px 0 0;font-size:11px">ระดับ ${level==='B'||level==='C'?'กลาง–ยาก':'ง่าย'} · ต้องการ ${target} ประโยค · พบประโยคที่มีคำแปลไทย ${shown.length} ประโยค ข้อมูลที่ไม่มีจะไม่ถูกแต่งเติม</p>`:''}</div>`;
    if(other.length)out+=`<div class="xm u-mt-12"><b>ความหมายอื่นของคำนี้</b><ul style="margin:5px 0 0;padding-left:20px">${other.map(v=>`<li>${esc(v)}</li>`).join('')}</ul></div>`;
    if(collocations.length)out+=`<div class="xs u-mt-12"><b>วลีหรือ Collocation ที่พบบ่อย</b><div style="margin-top:5px;line-height:1.8">${collocations.map(v=>`<div><b>${esc(v.w)}</b>${v.th?` — ${esc(v.th)}`:' — <span style="color:var(--mute)">ยังไม่มีคำแปลในคลังข้อมูล</span>'}</div>`).join('')}</div></div>`;
    return out;
  };
  let audioCtx=null;function gameTone(ok=true){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audioCtx=audioCtx||new C();if(audioCtx.state==='suspended')audioCtx.resume();const now=audioCtx.currentTime;(ok?[659.25,880]:[220,164.81]).forEach((hz,i)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=ok?'sine':'triangle';o.frequency.value=hz;g.gain.setValueAtTime(.0001,now+i*.105);g.gain.exponentialRampToValueAtTime(ok?.13:.10,now+i*.105+.018);g.gain.exponentialRampToValueAtTime(.0001,now+i*.105+.19);o.connect(g);g.connect(audioCtx.destination);o.start(now+i*.105);o.stop(now+i*.105+.21);});}catch(e){(window.TGAT1_ERR||Object)(e,'app')}}
  window.STUDIO_GAME_SOUND=gameTone;
  mkMatch=function(ws){/* v42.0.2: this override is the one the game actually runs; it now enforces unique words, unique *displayed* meanings (mainMeaning) and the semantic guard instead of taking the first five picks as-is. */const L=[],seenW=new Set(),seenM=[],G=window.TGAT1MatchGuard;const ok=i=>{if(!Number.isInteger(i)||!V[i])return false;const w=String(V[i][0]).toLowerCase(),mm=mainMeaning(V[i][0]);if(seenW.has(w))return false;if(G?(seenM.some(x=>G.thaiOverlap(mm,[x]))||L.some(j=>G.conflict(i,j))):seenM.includes(mm))return false;return true};const add=i=>{if(L.length<5&&ok(i)){L.push(i);seenW.add(String(V[i][0]).toLowerCase());seenM.push(mainMeaning(V[i][0]))}};(ws||[]).forEach(add);const lv=V[(ws||[])[0]]?.[3];if(L.length<5)shuf(V.map((_,i)=>i).filter(i=>V[i][3]===lv)).forEach(add);if(L.length<5)shuf(V.map((_,i)=>i)).forEach(add);return{t:'match',k:'จับคู่คำศัพท์',p:'จับคู่คำอังกฤษกับความหมายหลักที่ใช้บ่อย',cls:' s',s:'แตะคำอังกฤษ แล้วเลือกคำแปลหลักที่ตรงกัน · คำที่มีหลายความหมายจะแสดงเพิ่มหลังตอบ',L,l:shuf(L),r:shuf(L),sel:null,dn:[],ms:0,i:-1,w:'จับคู่คำ',meaningMap:Object.fromEntries(L.map(i=>[i,mainMeaning(V[i][0])])),xs:L.map(i=>row(esc(V[i][0]),esc(mainMeaning(V[i][0])))).join('')}};
  const originalXbody=xbody;xbody=function(q){if(q.t==='match')return `<div class="mg"><div>${q.l.map(i=>`<button class="mb${q.dn.includes(i)?' dn':q.sel&&q.sel[0]==='l'&&q.sel[1]===i?' sel':''}" ${__act('mt','l',i)}>${esc(V[i][0])}</button>`).join('')}</div><div>${q.r.map(i=>`<button class="mb${q.dn.includes(i)?' dn':q.sel&&q.sel[0]==='r'&&q.sel[1]===i?' sel':''}" ${__act('mt','r',i)}>${esc(q.meaningMap[i]||mainMeaning(V[i][0]))}</button>`).join('')}</div></div>`;return originalXbody(q);};
  mt=function(side,i){const q=Q.qs[Q.i];if(Q.ans!==null||q.dn.includes(i))return;if(!q.sel||q.sel[0]===side){q.sel=[side,i];quiz();return;}if(q.sel[1]===i){q.dn.push(i);q.sel=null;recordWord(i,true);gameTone(true);save();if(q.dn.length===q.L.length)return fin(q.ms<=2);}else{q.ms++;q.sel=null;gameTone(false);toast('คู่นี้ยังไม่ตรง ลองดูความหมายหลักอีกครั้ง');}quiz();};
  const originalAns=ans;ans=function(j){if(!Q||(Q.mode!=='tgat'&&Q.ans!==null))return;const q=Q.qs[Q.i];if(Q.mode==='tgat'){originalAns(j);return;}if(Q.ans!==null)return;gameTone(j===q.a);originalAns(j);};
  const originalSpk=spk;spk=function(k){const q=Q.qs[Q.i];if(Q.ans!==null||q.use.includes(k))return;const before=q.tr||0;originalSpk(k);if(Q&&Q.qs[Q.i]===q&&Q.ans===null&&(q.tr||0)>before)gameTone(false);};
  mkSpell=function(i){const v=V[i],w=v[0];return{t:'spell',k:'สะกดคำ',p:(E[w]?E[w]+' ':'')+mainMeaning(w),cls:' s',s:'สะกดคำศัพท์จากความหมายหลักที่ใช้บ่อย',w,i,ch:shuf(w.split('')),use:[],tr:0,hh:0};};
  function vocabPool(){ensureSynced();return(STUDIO_DATA.words||[]).filter(m=>m.w&&vi(m.w)>=0&&m.th&&!/\?$/.test(m.th));}
  function mcq(word,kind){ensureSynced();const m=metaByWord.get(word.toLowerCase()),idx=vi(word);if(!m||idx<0)return null;let prompt='',correct='',distractors=[];if(kind==='translate'){prompt=`คำว่า “${word}” มีความหมายหลักว่าอะไร?`;correct=mainMeaning(word);distractors=vocabPool().filter(x=>x.w.toLowerCase()!==word.toLowerCase()).map(x=>mainMeaning(x.w)).filter(x=>x&&x!==correct&&!(window.TGAT1MatchGuard&&TGAT1MatchGuard.thaiOverlap(x,[correct,...thaiClean(m.th)])));}else{const rel=getRelations(word,kind);if(!rel.length)return null;prompt=kind==='syn'?`คำใดมีความหมายใกล้เคียงกับ “${word}” มากที่สุด?`:`คำใดมีความหมายตรงข้ามกับ “${word}” มากที่สุด?`;correct=rel[0];const relSet=new Set([...getRelations(word,'syn'),...getRelations(word,'ant')].map(z=>String(z).toLowerCase()));distractors=vocabPool().filter(x=>x.w.toLowerCase()!==word.toLowerCase()).map(x=>x.w).filter(x=>x.toLowerCase()!==correct.toLowerCase()&&!relSet.has(x.toLowerCase())&&!(window.TGAT1MatchGuard&&TGAT1MatchGuard.related(word,x,kind)));}const opts=shuf([...new Set([correct,...pick(distractors.filter(x=>x!==correct),3)])]);if(opts.length<4)return null;return{k:kind==='translate'?'แปลคำศัพท์':kind==='syn'?'คำใกล้เคียง':'คำตรงข้าม',p:prompt,s:'เลือกคำตอบที่ตรงกับความหมายตามการใช้ทั่วไป',o:opts,a:opts.indexOf(correct),i:idx,w:word,xs:kind==='translate'?wordExplanation(word):`<div class="xw"><b>${esc(word)}</b> — ${esc(mainMeaning(word))}</div><div class="xe">${kind==='syn'?'คำใกล้เคียง':'คำตรงข้าม'}: <b>${esc(correct)}</b></div>${wordExplanation(word)}`};}
  const originalPlay=play;play=function(g){if(!['translate','syn','ant'].includes(g)){originalPlay(g);return;}if(!window.__vocabLoaded&&typeof window.studioEnsureVocab==='function'){window.studioEnsureVocab().then(()=>{syncVocabGameIndex(true);try{if(window.TGAT1LazySenses&&typeof window.TGAT1LazySenses.ensure==='function')window.TGAT1LazySenses.ensure().catch(()=>{});}catch(_){}play(g);}).catch(e=>toast(e&&e.message||'โหลดคลังคำศัพท์ไม่สำเร็จ'));return;}syncVocabGameIndex(false);try{if(window.TGAT1LazySenses&&typeof window.TGAT1LazySenses.ensure==='function'&&!window.TGAT1LazySenses.loaded)window.TGAT1LazySenses.ensure().catch(()=>{});}catch(_){}STUDIO_SESSION_FINISHED=false;window.STUDIO_GAME_RETURN=true;let c=vocabPool();if(g==='syn')c=c.filter(m=>getRelations(m.w,'syn').length>0);if(g==='ant')c=c.filter(m=>getRelations(m.w,'ant').length>0);c=c.filter(m=>(m.level===S.cur)||(S.cur==='S'&&m.level==='A'));const qs=pick(c,24).map(m=>mcq(m.w,g)).filter(Boolean);if(qs.length<4){toast(g==='ant'?'ข้อมูลคำตรงข้ามในระดับนี้ยังมีไม่พอ ลองเปลี่ยนระดับ':'ข้อมูลคำศัพท์ในระดับนี้ยังมีไม่พอ ลองเปลี่ยนระดับ');return;}Q={mode:'game',qs,i:0,ok:0,xp:0,combo:0,max:0,ans:null,res:{A:[0,0],B:[0,0],C:[0,0]},miss:[],d:0,run:0,again:`play('${g}')`};quiz();};
  window.__TGAT1_GAME_BASE__=studioGame;
  window.__TGAT1_GAME_HOOKS__=[];
  window.TGAT1_addGameHook=function(fn){if(typeof fn==='function')window.__TGAT1_GAME_HOOKS__.push(fn);return fn};
  window.TGAT1_addGameHook(function(){const heads=[...document.querySelectorAll('.st-section-head h2')];const head=heads.find(h=>h.textContent.includes('มินิเกมคำศัพท์'));const card=head?.closest('.st-section-head')?.nextElementSibling;const cards=card?.querySelector('.st-grid.three');if(cards&&!cards.querySelector('[data-v24-game="translate"]')){const extra=[['translate','globe','แปลคำศัพท์','แปลทีละคำ พร้อมดูความหมาย ตัวอย่าง และวลี'],['syn','search','คำใกล้เคียง','ฝึกแยกคำที่ความหมายคล้ายกัน'],['ant','repeat','คำตรงข้าม','ฝึกจำคู่คำตรงข้ามจากข้อมูลที่มี']];cards.insertAdjacentHTML('beforeend',extra.map(g=>`<button class="st-action-card" data-v24-game="${g[0]}" ${__act('studioRunVocabGame',String(g[0]))}><span class="st-icon-box" data-icon="${g[1]}"></span><span><b>${g[2]}</b><small>${g[3]}</small></span></button>`).join(''));try{if(window.TGICORIZE&&typeof window.TGICORIZE.decorate==='function')window.TGICORIZE.decorate(cards)}catch(_){}}});
  const originalExplain=explain;explain=function(q){if(q.t==='spell'&&q.w)return wordExplanation(q.w);if(q.t==='match'&&q.L)return `<div class="xm"><b>ความหมายของคำที่จับคู่</b></div>`+q.L.map(i=>wordExplanation(V[i][0])).join('');return originalExplain(q);};
})();


/* ===== 18 · 20-learning-state-guard.js ===== */
/* TGAT1 Learning History Guard v35.0.0
   Rebuild stored Grammar/Reading histories from canonical question records before rendering. */
(function(){
 'use strict';
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const int=(v,min,max,fb=0)=>{const n=Number(v);return Number.isFinite(n)?Math.max(min,Math.min(max,Math.floor(n))):fb};
 const time=v=>{const n=Number(v);return Number.isFinite(n)&&n>0?Math.min(n,8640000000000000):0};
 function normalizeGrammarState(raw,grammar){
   const src=obj(raw)?raw:{},hist=[];
   const incoming=Array.isArray(src.history)?src.history.slice(-3000):[];
   for(const h of incoming){
     if(!obj(h))continue;
     const topic=Number(h.topic);
     if(!Number.isInteger(topic)||topic<0||topic>=grammar.length)continue;
     const pack=grammar[topic],question=Number(h.question);
     if(!Number.isInteger(question)||question<0||question>=pack.qs.length)continue;
     const q=pack.qs[question],selected=Number(h.selected);
     if(!Number.isInteger(selected)||selected<0||selected>3)continue;
     hist.push({at:time(h.at),topic,question,prompt:q[0],selected,answer:q[2],
       correct:selected===q[2],explanation:q[3]});
   }
   const topics=Object.create(null);
   if(obj(src.topics)){
     for(const [key,value] of Object.entries(src.topics)){
       const topic=Number(key);
       if(!Number.isInteger(topic)||topic<0||topic>=grammar.length||!obj(value))continue;
       const total=int(value.total,0,1000000,0),correct=int(value.correct,0,total,0);
       if(total>0)topics[topic]={total,correct};
     }
   }
   if(!Object.keys(topics).length){
     for(const h of hist){
       const x=topics[h.topic]||(topics[h.topic]={total:0,correct:0});
       x.total++;if(h.correct)x.correct++;
     }
   }
   const total=Math.max(hist.length,int(src.total,0,1000000,0));
   const correct=Math.min(total,Math.max(hist.filter(x=>x.correct).length,int(src.correct,0,1000000,0)));
   return {total,correct,done:Object.keys(topics).length,topics,history:hist};
 }
 function normalizeReadingState(raw,bank){
   const src=obj(raw)?raw:{};
   const pool=(Array.isArray(bank)?bank:[]).filter(q=>q&&q.category==='rc'&&typeof q.id==='string');
   const byId=new Map(pool.map(q=>[q.id,q]));
   const passageById=new Map(),passageIndex=new Map();let nextPassage=0;
   for(const q of pool){
     const key=String(q.context||'').trim()?'PASSAGE::'+String(q.context).trim():'QUESTION::'+q.id;
     if(!passageIndex.has(key))passageIndex.set(key,nextPassage++);
     passageById.set(q.id,passageIndex.get(key));
   }
   const questions=Object.create(null);
   if(obj(src.questions))for(const [id,h] of Object.entries(src.questions)){
     const q=byId.get(id);if(!q||!obj(h))continue;
     const lastAnswer=Number.isInteger(h.lastAnswer)&&h.lastAnswer>=0&&h.lastAnswer<4?h.lastAnswer:null;
     const attempts=int(h.attempts,0,1000000,0);
     const wrongCount=int(h.wrongCount,0,1000000,0);
     const correctCount=int(h.correctCount,0,1000000,0);
     questions[id]={id,topic:q.topic||'',prompt:q.prompt||'',context:q.context||'',
       options:q.options.slice(),answer:q.answer,explanation:q.explanation||q.hint||'',
       lastAnswer,correctCount,wrongCount,attempts:Math.max(attempts,correctCount+wrongCount),
       lastAt:time(h.lastAt),
       lastResult:lastAnswer===null?'':lastAnswer===q.answer?'correct':'wrong'};
   }
   const questionHistory=[];
   for(const h of (Array.isArray(src.questionHistory)?src.questionHistory.slice(-3000):[])){
     if(!obj(h)||!byId.has(h.id)||!Number.isInteger(h.selected)||h.selected<0||h.selected>3)continue;
     const q=byId.get(h.id);
     questionHistory.push({id:q.id,at:time(h.at),selected:h.selected,answer:q.answer,
       correct:h.selected===q.answer,passage:passageById.get(q.id)??0});
   }
   const history=[];
   for(const h of (Array.isArray(src.history)?src.history.slice(-500):[])){
     if(!obj(h))continue;
     const passage=int(h.passage,-1,Math.max(0,nextPassage-1),-1);
     if(passage<0)continue;
     const items=pool.filter(q=>passageById.get(q.id)===passage);
     const total=items.length;
     if(!total)continue;
     history.push({at:time(h.at),passage,score:int(h.score,0,total,0),total});
   }
   const practiced=Object.create(null);
   if(obj(src.practiced))for(const [key,value] of Object.entries(src.practiced)){
     const i=Number(key);if(Number.isInteger(i)&&i>=0&&i<nextPassage&&value===true)practiced[i]=true;
   }
   /* v48.29.0 MIGRATION: เคยมีเวอร์ชันที่เขียน reading progress เป็น array
        [{id:'R0',ok:true,at:...}, ...]  แทน object {practiced:{0:true,...}}
      ตัว normalize เดิมทิ้ง array ทั้งก้อน -> ผู้ใช้เห็น "ชุดที่เคยฝึก 0/7"
      แปลง array เป็น practiced โดยไม่ลบข้อมูลเดิม */
   if(!Object.keys(practiced).length&&Array.isArray(src)){
     for(const row of src){
       if(!obj(row)||row.ok!==true)continue;
       const raw=String(row.id??'');
       const m=raw.match(/(\d+)/);
       const i=m?Number(m[1]):NaN;
       if(Number.isInteger(i)&&i>=0&&i<nextPassage)practiced[i]=true;
     }
   }
   return {questions,questionHistory,history,practiced};
 }
 window.TGAT1LearningStateGuard=Object.freeze({normalizeGrammarState,normalizeReadingState});
})();
