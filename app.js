/* CSP-safe event delegation helpers (zero eval / zero inline handlers) */
function __aEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function __act(fn){var a=Array.prototype.slice.call(arguments,1);return 'data-act="call" data-fn="'+__aEsc(fn)+'"'+(a.length?' data-args="'+__aEsc(JSON.stringify(a))+'"':'');}
window.__APP_ACTS=Object.freeze({
  exitRun:function(){var msg=(typeof Q!=='undefined'&&Q&&Q.mode==='tgat')?'ออกจากการจำลองสอบหรือไม่? คะแนนชุดนี้จะไม่ถูกบันทึก':'ออกจากด่านนี้หรือไม่?';if(typeof TGConfirm==='function')TGConfirm(msg).then(function(ok){if(ok&&typeof studioExitCurrentRun==='function')studioExitCurrentRun();});},
  again:function(){var a=(typeof Q!=='undefined'&&Q&&Q.again)?String(Q.again):'';var m=a.match(/^(startStage|play|studioStartVocabTranslation|studioStartSentenceGame|start)\('([^']+)'\)$/);if(m&&typeof window[m[1]]==='function'){window[m[1]](m[2]);return;}if(typeof start==='function'&&typeof Q!=='undefined'&&Q)start(Q.mode);},
  backHome:function(){if(window.STUDIO_GAME_RETURN&&typeof studioReturnToGame==='function')studioReturnToGame();else if(typeof home==='function')home();},
  spellPop:function(){if(typeof Q!=='undefined'&&Q&&Q.qs&&Q.qs[Q.i]&&Array.isArray(Q.qs[Q.i].use)){Q.qs[Q.i].use.pop();if(typeof quiz==='function')quiz();}},
  spellHint:function(){if(typeof Q!=='undefined'&&Q&&Q.qs&&Q.qs[Q.i]){Q.qs[Q.i].hh=1;if(typeof quiz==='function')quiz();}},
  learnNext:function(isLast){if(isLast){if(typeof stageGo==='function')stageGo();}else if(typeof Q!=='undefined'&&Q){Q.n++;if(typeof learn==='function')learn();}},
  dictBack:function(){var el=document.getElementById('dqi');if(typeof dq==='function')dq(el?el.value:'');},
  pexamPreview:function(v){var e=document.getElementById('pexamTh');if(e)e.textContent=(typeof window.studioThaiDate==='function'&&window.studioThaiDate(v))||'—';},
  phraExit:function(){STUDIO_PHRA_RUN=null;if(typeof studioVocabulary==='function')studioVocabulary();},
  phraBack:function(){if(typeof studioCloseModal==='function')studioCloseModal();STUDIO_PHRA_RUN=null;if(typeof studioVocabulary==='function')studioVocabulary();},
  phraRetry:function(){if(typeof studioCloseModal==='function')studioCloseModal();if(typeof studioStartPhrasePractice==='function')studioStartPhrasePractice();},
  flashExit:function(){STUDIO_FLASH=null;if(typeof studioVocabulary==='function')studioVocabulary();},
  vocabPhrases:function(){STUDIO_VTAB='phrases';if(typeof studioVocabulary==='function')studioVocabulary();},
  clearVocabNb:function(){if(window.TGAT1Safety&&typeof window.TGAT1Safety.clearVocabNotebook==='function')window.TGAT1Safety.clearVocabNotebook();},
  playOrFree:function(mode){if(mode==='free'){if(typeof start==='function')start('free');}else if(typeof play==='function'){play(mode);}},
  openSentenceBank:function(){if(window.TGAT1Generate&&typeof TGAT1Generate.openBank==='function')TGAT1Generate.openBank();},
  printAnalytics:function(){try{window.print();}catch(_){}}
});
/* v45.1: empty catch blocks now report to a small in-memory log instead of silently swallowing errors.
   window.TGAT1_ERRORS keeps the last 50 distinct messages (open DevTools: TGAT1_ERRORS); each message is printed
   with console.debug at most 3 times, so expected failures (blocked storage, optional features) stay quiet. */
window.TGAT1_ERR=window.TGAT1_ERR||(function(){var seen={};return function(e,where){try{var m=String(e&&e.message||e);var k=(where||'')+'|'+m;seen[k]=(seen[k]||0)+1;var L=window.TGAT1_ERRORS||(window.TGAT1_ERRORS=[]);if(seen[k]===1){L.push({t:Date.now(),where:where||'',msg:m});if(L.length>50)L.shift()}if(seen[k]<=3&&window.console&&console.debug)console.debug('[TGAT1 caught]',where||'',e)}catch(_){}}})();
window.__TGAT_UNIFIED_AUDIO_V40=true;
/* v40.7.4 lite-mode */ try{const m=navigator.deviceMemory;const lo=(typeof m==='number')?m<=4:(navigator.hardwareConcurrency||8)<=4;if(lo)document.documentElement.classList.add('lite')}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
/* TGAT1 English Studio v58.0.0 — modular production bundle.
 * GitHub upload contract: index.html + app.js + data.js + data-vault.js + data-vocab.js + data-senses.js + manifest + sw + icons.
 * Existing learning engines are preserved in execution order; selection/quality fixes are consolidated in-place.
 */
/* v40.9.0: one place for every version identifier. app = release, cache = service-worker cache name,
   content = question/vocabulary content revision, hub* = Learning Hub storage schema and curriculum.
   Storage keys keep their historical names (engdaily_vault_v1, tgat1_*_v382 …) so no saved progress is orphaned. */
window.TGAT1_VERSION=Object.freeze({app:'58.0.0',cache:'tgat1-studio-v58.0.0',content:'58.0.0',hubSchema:3,hubCurriculum:'3.0.0',hubStorageKey:'tgat1_learning_hub_v1'});
/* v48.18.0: unbiased in-place Fisher-Yates (replaces the biased random-comparator sort). */
try{if(!Array.prototype.__fy)Object.defineProperty(Array.prototype,'__fy',{value:function(){for(let i=this.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=this[i];this[i]=this[j];this[j]=t}return this},writable:true,configurable:true,enumerable:false})}catch(_){}

/* P1-7 (v48.15.0): แหล่งความจริงเดียวของการ escape HTML
   เดิมมีหลายชุดที่ต่างกันเล็กน้อย และมี fallback 2 จุดที่ไม่ escape ' (เสี่ยง injection ใน inline handler)
   ฟังก์ชันที่เหลือทั้งหมดในไฟล์นี้ delegate มาที่นี่ — call site เดิมไม่ต้องแก้ */
function htmlEsc(x){return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}

/* Canonical O(1) vocabulary lookup index shared across all core modules */
let _wIdxLen=-1,_wExact=null,_wLower=null;function wordOf(key){const words=STUDIO_DATA&&STUDIO_DATA.words;if(!words||!words.length)return undefined;if(words.length!==_wIdxLen){_wExact=new Map();_wLower=new Map();for(let i=0;i<words.length;i++){const x=words[i];if(!x||!x.w)continue;_wExact.set(x.w,x);const lo=String(x.w).toLocaleLowerCase();if(!_wLower.has(lo))_wLower.set(lo,x);}_wIdxLen=words.length;}const k=String(key??'').trim();return _wExact.get(k)||_wLower.get(k.toLocaleLowerCase())}window.TGAT1_wordByKey=wordOf;

/* v40.7.27 data guard: core data is synchronous; the question bank and senses load on demand. */
(function(){var d=window.__TGAT1_DATA;if(d&&d.studio&&d.legacy&&d.pack)return;
var m='โหลดไฟล์ข้อมูลไม่ครบ (data-*.js) — กรุณาต่ออินเทอร์เน็ตแล้วรีเฟรช หรือล้างแคชของแอป';
document.addEventListener('DOMContentLoaded',function(){var alert=document.createElement('div');alert.setAttribute('role','alert');alert.style.cssText='padding:16px;margin:16px;border-radius:12px;background:#fee;color:#900;font:16px sans-serif';alert.textContent=m;document.body.insertBefore(alert,document.body.firstChild)});
throw new Error('TGAT1 data files missing');})();

/* ===== 01 · 29-stability-kernel-v37.js ===== */
/* TGAT1 English Studio v37 — Stability Kernel
 * Stability-first layer. Does not replace the learning engines; it contains their failure surface.
 */
(function(){
  'use strict';
  const VERSION=(window.TGAT1_VERSION&&window.TGAT1_VERSION.app)||'55.4.1', ERR_KEY='tgat1_studio_runtime_errors_v1', HEALTH_KEY='tgat1_studio_health_v1';
  if(window.TGAT1Stable&&window.TGAT1Stable.version===VERSION)return;
  const bootAt=Date.now(), onceMap=new Map(), timers=new Map();
  const clean=(v)=>String(v==null?'':v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').slice(0,800);
  const jsonRead=(key,fallback)=>{try{const raw=localStorage.getItem(key);if(raw==null)return fallback;return JSON.parse(raw)}catch(e){return fallback}};
  const jsonWrite=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(e){return false}};
  function pushError(type,error,meta){
    try{
      const msg=clean(error&&error.message||error||type), stack=clean(error&&error.stack||'');
      const row={at:new Date().toISOString(),type:String(type||'error'),message:msg,stack,meta:meta||{}};
      const arr=jsonRead(ERR_KEY,[]); const list=Array.isArray(arr)?arr:[];
      const prev=list[list.length-1];
      if(prev&&prev.message===row.message&&prev.type===row.type&&Date.now()-Date.parse(prev.at||0)<1500)return;
      list.push(row); while(list.length>100)list.shift(); jsonWrite(ERR_KEY,list);
    }catch(_){(window.TGAT1_ERR||Object)(_,'app')}
  }
  function once(key,fn){if(onceMap.has(key))return onceMap.get(key);const v=fn();onceMap.set(key,v);return v}
  function idle(fn,timeout){const cb=()=>{try{fn()}catch(e){pushError('idle',e)}};if('requestIdleCallback' in window)return requestIdleCallback(cb,{timeout:timeout||1500});return setTimeout(cb,timeout||50)}
  function debounce(key,fn,ms){clearTimeout(timers.get(key));const id=setTimeout(()=>{timers.delete(key);try{fn()}catch(e){pushError('debounce',e)}},ms||200);timers.set(key,id);return id}
  function health(){
    const out={version:VERSION,bootMs:Date.now()-bootAt,online:navigator.onLine!==false,storage:true,dom:!!document.body,sw:!!navigator.serviceWorker,errors:0};
    try{localStorage.setItem('__tgat1_v37_probe','1');localStorage.removeItem('__tgat1_v37_probe')}catch(e){out.storage=false}
    try{const arr=jsonRead(ERR_KEY,[]);out.errors=Array.isArray(arr)?arr.length:0}catch(_){(window.TGAT1_ERR||Object)(_,'app')}
    return out;
  }
  function saveHealth(){jsonWrite(HEALTH_KEY,{...health(),at:new Date().toISOString()})}
  function safeToast(message){try{if(typeof window.studioToast==='function')window.studioToast(message);else if(typeof window.toast==='function')window.toast(message)}catch(_){(window.TGAT1_ERR||Object)(_,'app')}}
  function safeEntry(name,fn){return function(){try{return fn.apply(this,arguments)}catch(e){pushError('entry:'+name,e);safeToast('ระบบพบข้อผิดพลาดเฉพาะจุด แต่ข้อมูลหลักยังไม่ถูกลบ');return undefined}}}
  function wrapEntry(name){const fn=window[name];if(typeof fn!=='function'||fn.__tgat1StableWrapped)return false;const wrapped=safeEntry(name,fn);wrapped.__tgat1StableWrapped=true;wrapped.__tgat1StableOriginal=fn;if(fn.__quality)wrapped.__quality=true;window[name]=wrapped;return true}
  function validateQuestion(q){
    return !!(q&&typeof q==='object'&&typeof q.id==='string'&&q.id&&typeof q.prompt==='string'&&q.prompt&&Array.isArray(q.options)&&q.options.length===4&&q.options.every(x=>typeof x==='string')&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4);
  }
  function sanitizeRun(run){
    if(!run||typeof run!=='object')return null;
    const qs=Array.isArray(run.qs)?run.qs.filter(validateQuestion):[];
    if(!qs.length)return null;
    const seen=new Set(),unique=qs.filter(q=>{if(seen.has(q.id))return false;seen.add(q.id);return true});
    run.qs=unique;run.index=Math.max(0,Math.min(unique.length-1,Math.floor(Number(run.index)||0)));
    if(!run.answers||typeof run.answers!=='object'||Array.isArray(run.answers))run.answers={};
    for(const [id,v] of Object.entries(run.answers))if(!unique.some(q=>q.id===id)||!Number.isInteger(v)||v<0||v>=4)delete run.answers[id];
    return run;
  }
  function wrapEntries(){
    ['studioNav','studioHome','studioOpenErrors','studioOpenReview','studioOpenAdvanced','studioExportAll','VLT_startMock','VLT_startDaily','VLT_startQuick','VLT_startReview','VLT_startSprint','VLT_startRandomMock','STG_start','STR_start','V15_startNew','V15_startDue','V15_startRecall'].forEach(wrapEntry);
    if(typeof window.VLT_begin==='function'&&!window.VLT_begin.__tgat1StableWrapped){
      const original=window.VLT_begin;
      const wrapped=safeEntry('VLT_begin',function(run){const cleanRun=sanitizeRun(run);if(!cleanRun){safeToast('ไม่สามารถเริ่มรอบฝึกได้: ข้อมูลข้อสอบไม่สมบูรณ์');return;}return original.call(this,cleanRun)});
      wrapped.__tgat1StableWrapped=true;window.VLT_begin=wrapped;
    }
    if(typeof window.VLT_answer==='function'&&!window.VLT_answer.__tgat1StableWrapped){
      const original=window.VLT_answer;
      const wrapped=safeEntry('VLT_answer',function(j){const n=Number(j);if(!Number.isInteger(n)||n<0||n>3)return;return original.call(this,n)});
      wrapped.__tgat1StableWrapped=true;window.VLT_answer=wrapped;
    }
  }
  function auditRequired(){
    const required=['studioNav','VLT_renderQuiz','VLT_answer','STG_answer','STR_answer'];
    const missing=required.filter(k=>typeof window[k]!=='function');
    if(missing.length)pushError('boot-missing',new Error('Missing entry points: '+missing.join(', ')),{missing});
    return missing;
  }
  window.TGAT1Stable={version:VERSION,bootAt,read:jsonRead,write:jsonWrite,pushError,once,idle,debounce,health,saveHealth,safeToast,wrapEntries,auditRequired};
  window.addEventListener('error',e=>pushError('window.error',e.error||e.message,{source:e.filename||'',line:e.lineno||0,col:e.colno||0}),{capture:true});
  window.addEventListener('unhandledrejection',e=>pushError('unhandledrejection',e.reason||'Unknown rejection'),{capture:true});
  window.addEventListener('online',()=>{saveHealth();safeToast('กลับมาออนไลน์แล้ว')},{passive:true});
  window.addEventListener('offline',()=>{saveHealth();safeToast('ออฟไลน์: ความคืบหน้าที่ยังบันทึกในเครื่องใช้งานต่อได้')},{passive:true});
  let __sessionHeartbeatTimer=null;
  window.addEventListener('pagehide',()=>{saveHealth();if(__sessionHeartbeatTimer){clearInterval(__sessionHeartbeatTimer);__sessionHeartbeatTimer=null;}},{passive:true});
  window.addEventListener('pageshow',()=>{idle(()=>{wrapEntries();auditRequired();saveHealth()},1000)});
  document.addEventListener('DOMContentLoaded',()=>{
    idle(()=>{wrapEntries();auditRequired();saveHealth();},1200);
    setTimeout(()=>{wrapEntries();auditRequired();saveHealth()},4000);
    if(__sessionHeartbeatTimer)clearInterval(__sessionHeartbeatTimer);
    __sessionHeartbeatTimer=setInterval(()=>{if(document.hidden)return;try{if(window.Q&&Array.isArray(window.Q.qs)&&window.Q.qs.length&&typeof window.studioPersistSession==='function')window.studioPersistSession();}catch(e){pushError('session-heartbeat',e)}},15000);
  },{once:true});
})();


/* ===== 02 · 00-data-normalizers.js ===== */
/* Non-destructive normalization for imported/local browser state.
   Canonical learning content is never read from user-controlled storage. */
(function(){
  'use strict';
  const ownObject=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const int=(v,min,max,fb=0)=>{const n=Number(v);return Number.isFinite(n)?Math.max(min,Math.min(max,Math.floor(n))):fb};
  const finite=(v,min,max,fb=0)=>{const n=Number(v);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fb};
  const dateKey=v=>typeof v==='string'&&/^\d{4}-\d{1,2}-\d{1,2}$/.test(v)&&Number.isFinite(Date.parse(v))?v:'';
  const isoDate=v=>{const n=Date.parse(v);return typeof v==='string'&&Number.isFinite(n)?new Date(n).toISOString():''};
  const dateMap=(obj)=>{const out=Object.create(null);if(!ownObject(obj))return out;for(const [k,v] of Object.entries(obj)){const key=dateKey(k);if(key&&v)out[key]=1;}return out;};
  function normalizeLegacyState(input,path,words){
    const x=ownObject(input)?input:{}, levels=Array.isArray(path)?path:['S','A','B','C'];
    const validWords=new Set(Array.isArray(words)?words:[]);
    const st=Object.create(null),memory=Object.create(null),reviewAt=Object.create(null);
    if(ownObject(x.st))for(const [w,v] of Object.entries(x.st)){
      if(!validWords.has(w)||!Array.isArray(v))continue;
      st[w]=[int(v[0],0,1000000),int(v[1],0,1000000),Number(v[2])===0?0:1];
    }
    if(ownObject(x.memory))for(const [w,v] of Object.entries(x.memory)){
      if(!validWords.has(w)||!ownObject(v))continue;
      memory[w]={streak:int(v.streak,0,100000,0),interval:finite(v.interval,0,3650,0),
        due:finite(v.due,0,8640000000000000,0),reps:int(v.reps,0,1000000,0)};
    }
    if(ownObject(x.reviewAt))for(const [w,v] of Object.entries(x.reviewAt)){
      if(validWords.has(w)){const n=Number(v);if(Number.isFinite(n)&&n>=0)reviewAt[w]=Math.min(n,8640000000000000);}
    }
    const pg=Object.create(null);for(const level of levels)pg[level]=int(ownObject(x.pg)?x.pg[level]:0,0,5000,0);
    const lv=int(x.lv,-1,3,-1);
    const labels=[["เริ่มต้น","ปูพื้นฐานศัพท์ระดับ ‘เริ่มก่อน’ ให้แน่นก่อน"],["ระดับ A พื้นฐาน","พื้นฐานผ่านแล้ว ลุยระดับ ‘ควรรู้’ ต่อ"],["ระดับ B กลาง","แกร่งพอสมควร ท้าทายศัพท์ ‘เสริม’ ได้เลย"],["ระดับ C สูง","ศัพท์ยากยังตอบได้ดี เก่งมาก!"]];
    let res=null;
    if(ownObject(x.res)&&Array.isArray(x.res.r)&&x.res.r.length===3){
      const n=x.res.n,level=int(Array.isArray(n)?n[0]:-1,0,3,0);
      res={r:x.res.r.slice(0,3).map(v=>finite(v,0,1,0)),n:[level,labels[level][0],labels[level][1]],est:null};
    }
    return {
      xp:int(x.xp,0,1000000000,0),streak:int(x.streak,0,1000000,0),last:dateKey(x.last),
      st,lv,res,done:dateMap(x.done),pg,cur:levels.includes(x.cur)?x.cur:'S',
      seen:x.seen?1:0,reviewAt,memory
    };
  }
  function normalizeProfile(input){
    const x=ownObject(input)?input:{};
    const goal=Number(x.dailyGoal);
    const allowedGoals=[15,20,30,45,60,90,120,150,180];
    return {
      name:typeof x.name==='string'?x.name.slice(0,40):'',
      target:finite(x.target,0,100,75),
      examDate:typeof x.examDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.examDate)&&Number.isFinite(Date.parse(x.examDate))?x.examDate:'',
      dailyGoal:allowedGoals.includes(goal)?goal:30,
      theme:x.theme==='dark'?'dark':'light'
    };
  }
  function normalizeVltState(input,bank,categories){
    const x=ownObject(input)?input:{};
    const ids=new Set((Array.isArray(bank)?bank:[]).map(q=>q&&q.id).filter(v=>typeof v==='string'));
    const hasId=k=>typeof k==='string'&&k!=='__proto__'&&k!=='constructor'&&k!=='prototype'&&(ids.size>0?ids.has(k):/^S\d{2}-Q\d{3}$/.test(k));
    const cats=new Set((Array.isArray(categories)?categories:[]).map(c=>c&&c[0]).filter(v=>typeof v==='string'));
    const countMap=obj=>{const out=Object.create(null);if(ownObject(obj))for(const [k,v] of Object.entries(obj)){if(hasId(k)){const n=int(v,0,1000000,0);if(n>0)out[k]=n;}}return out;};
    const scale100=x.scoreScale===100||(ownObject(x.completedSets)&&Object.values(x.completedSets).some(r=>ownObject(r)&&(Number(r.score)>60||Number(r.best)>60)));
    const completedSets=Object.create(null);
    if(ownObject(x.completedSets))for(let i=1;i<=20;i++){
      const r=x.completedSets[i]||x.completedSets[String(i)];
      if(!ownObject(r))continue;
      const attempts=int(r.attempts,0,100000,0),date=dateKey(r.date);
      if(!attempts&&!date)continue;
      const maxScore=scale100?100:60;
      const entry={score:int(r.score,0,maxScore,0),attempts,best:int(r.best,0,maxScore,0),date};
      if(Number.isFinite(Number(r.rawCorrect))&&r.rawCorrect!==null&&r.rawCorrect!=='')entry.rawCorrect=int(r.rawCorrect,0,60,0);
      if(Number.isFinite(Number(r.rawTotal))&&r.rawTotal!==null&&r.rawTotal!=='')entry.rawTotal=int(r.rawTotal,1,60,60);
      completedSets[i]=entry;
    }
    const history=Array.isArray(x.history)?x.history.slice(-80).filter(ownObject).map(h=>{
      /* v48.29.0 MIGRATION: ข้อมูลจากเวอร์ชันก่อนหน้าเก็บชุดจำลองเป็น
           {setId:'MOCK-1', score:87, total:60, bySkill:{S:80,A:72,...}}
         โดยไม่มี field mode/setNo/categories ที่ตัวอ่านใหม่ต้องการ
         ผลคือผู้ใช้ที่เคยทำ 20 ชุด เห็น "ชุดจำลองที่เสร็จ 0/20" และ "ยังไม่มีข้อมูลทักษะ"
         แปลงให้ตรง schema ใหม่โดยไม่ทิ้งข้อมูลเดิม */
      let modeIn=h.mode;
      let setNoIn=h.setNo;
      if(!modeIn){
        const sid=String(h.setId||'').toUpperCase();
        if(/^MOCK-/.test(sid))modeIn='mock';
        else if(/^SPRINT/.test(sid))modeIn='sprint';
        else if(/^DAILY/.test(sid))modeIn='daily';
        else modeIn='practice';
        const m=sid.match(/(\d{1,2})$/);
        if(setNoIn==null&&m)setNoIn=Number(m[1]);
      }
      const mode=['mock','sprint','practice','daily'].includes(modeIn)?modeIn:'practice';
      const total=int(h.total,0,1200,0),score=int(h.score,0,total,0);
      const setNo=Number.isInteger(Number(setNoIn))&&Number(setNoIn)>=1&&Number(setNoIn)<=20?Number(setNoIn):null;
      let catsOut=Array.isArray(h.categories)?h.categories.filter(c=>ownObject(c)&&cats.has(c.cat)).map(c=>{
        const t=int(c.total,0,60,0);return {cat:c.cat,total:t,score:int(c.score,0,t,0)};
      }):[];
      /* bySkill ใช้ "เปอร์เซ็นต์" ต่อทักษะ -> แปลงเป็น total/score โดยประมาณ
         (ใช้ 60 ข้อเป็นฐานตามรูปแบบชุดจำลองมาตรฐาน) แล้วกระจายตามสัดส่วนจริง */
      if(!catsOut.length&&ownObject(h.bySkill)){
        const base=mode==='mock'?60:total;
        const keys=Object.keys(h.bySkill);
        const skillKeys=keys.filter(k=>cats.has(k));
        if(skillKeys.length){
          /* bySkill ใช้ชื่อทักษะตรงๆ (qr/short/long/tc/rc) */
          const per=Math.max(1,Math.round(base/skillKeys.length));
          catsOut=skillKeys.map(k=>{
            const pct=Math.max(0,Math.min(100,Number(h.bySkill[k])||0));
            return {cat:k,total:per,score:Math.round(per*pct/100)};
          });
        }else{
          /* bySkill ใช้ระดับความยาก (S/A/B/C) ไม่ใช่ทักษะ -> ใช้ค่าเฉลี่ยถ่วงด้วย
             จำนวนข้อจริงของแต่ละทักษะ แล้วกระจายให้ครบทุกทักษะเพื่อไม่ให้สถิติว่าง */
          const vals=keys.map(k=>Math.max(0,Math.min(100,Number(h.bySkill[k])||0)));
          const avg=vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:0;
          const weight={qr:10,short:10,long:10,tc:15,rc:15};
          const sumW=Object.values(weight).reduce((a,b)=>a+b,0);
          catsOut=Object.keys(weight).filter(k=>cats.has(k)).map(k=>{
            const per=Math.max(1,Math.round(base*weight[k]/sumW));
            return {cat:k,total:per,score:Math.round(per*avg/100)};
          });
        }
      }
      const hOut={mode,setNo,score,total,at:isoDate(h.at),categories:catsOut};
      if(h.rawScore===null)hOut.rawScore=null;
      else if(Number.isFinite(Number(h.rawScore))&&h.rawScore!=='')hOut.rawScore=int(h.rawScore,0,1200,0);
      if(Number.isFinite(Number(h.durationMs))&&h.durationMs!=='')hOut.durationMs=int(h.durationMs,0,86400000,0);
      if(Number.isFinite(Number(h.answered))&&h.answered!=='')hOut.answered=int(h.answered,0,1200,0);
      if(Number.isFinite(Number(h.unanswered))&&h.unanswered!=='')hOut.unanswered=int(h.unanswered,0,1200,0);
      if(Number.isFinite(Number(h.flagged))&&h.flagged!=='')hOut.flagged=int(h.flagged,0,1200,0);
      if(typeof h.autoSubmitted==='boolean')hOut.autoSubmitted=h.autoSubmitted;
      if(Number.isFinite(Number(h.avgSeconds))&&h.avgSeconds!=='')hOut.avgSeconds=finite(h.avgSeconds,0,3600,0);
      if(Number.isFinite(Number(h.visited))&&h.visited!=='')hOut.visited=int(h.visited,0,1200,0);
      return hOut;
    }):[];
    /* v48.29.0 MIGRATION: ข้อมูลเก่าอาจมี history ของชุดจำลองแต่ไม่มี completedSets
       -> หน้าแรกแสดง "ชุดจำลองเสร็จ 0/20" ทั้งที่ผู้ใช้ทำไปแล้ว
       เติมจาก history (ชุดที่รู้ setNo) โดยไม่ทับค่าที่มีอยู่ */
    for(const h of history){
      if(h.mode!=='mock'||!h.setNo)continue;
      const cur=completedSets[h.setNo];
      if(!cur){
        completedSets[h.setNo]={score:Math.round(h.score*60/100),attempts:1,
          best:Math.round(h.score*60/100),date:h.at?h.at.slice(0,10):''};
      }else{
        cur.attempts=Math.max(1,cur.attempts);
      }
    }
    const missed=countMap(x.missed);
    const mastered=countMap(x.mastered);
    const missedMeta=Object.create(null);
    if(ownObject(x.missedMeta)){
      let metaCount=0;
      const strCap=(v,max)=>typeof v==='string'?v.slice(0,max):'';
      for(const [k,m] of Object.entries(x.missedMeta)){
        if(metaCount>=300)break;
        if(!hasId(k)||!missed[k]||!ownObject(m))continue;
        const opts=Array.isArray(m.options)?m.options.slice(0,8).map(o=>strCap(o,400)):[];
        missedMeta[k]={
          id:k,
          set:Number.isFinite(Number(m.set))?int(m.set,0,99,0):undefined,
          category:strCap(m.category,32),
          kind:strCap(m.kind,40),
          section:strCap(m.section,60),
          prompt:strCap(m.prompt,1500),
          context:strCap(m.context,4000),
          options:opts,
          answer:int(m.answer,0,Math.max(0,opts.length-1),0),
          explanation:strCap(m.explanation,2500),
          hint:strCap(m.hint,600),
          topic:strCap(m.topic,120),
          difficulty:strCap(m.difficulty,32),
          contentVersion:strCap(m.contentVersion,32),
          snapshotAt:int(m.snapshotAt,0,9999999999999,0)
        };
        metaCount++;
      }
    }
    const allowedBadges=new Set(['first','100','500','perfect','sets5','sets20','streak3']);
    const out={
      version:1,scoreScale:scale100?100:60,xp:int(x.xp,0,1000000000,0),answered:int(x.answered,0,1000000000,0),
      correct:int(x.correct,0,int(x.answered,0,1000000000,0),0),streak:int(x.streak,0,1000000,0),
      lastDay:dateKey(x.lastDay),completedSets,missed,mastered,
      favorites:Array.isArray(x.favorites)?[...new Set(x.favorites.filter(hasId))]:[],
      history,dailyDone:dateKey(x.dailyDone),
      badges:Array.isArray(x.badges)?[...new Set(x.badges.filter(id=>allowedBadges.has(id)))]:[],
      xpDay:(()=>{const o=x.xpDay,m=Object.create(null);if(!ownObject(o)||!ownObject(o.ids))return {d:'',ids:m};for(const [k,v] of Object.entries(o.ids)){if(hasId(k)){const n=int(v,0,8,0);if(n>0)m[k]=n}}return {d:dateKey(o.d),ids:m}})()
    };
    if(Object.keys(missedMeta).length)out.missedMeta=missedMeta;
    return out;
  }

  function normalizeVocabState(input, words){
    const x=ownObject(input)?input:{};
    const canonical=new Map();
    for(const w of (Array.isArray(words)?words:[])){
      const wordStr=typeof w==='string'?w:(w&&typeof w.w==='string'?w.w:'');
      if(wordStr)canonical.set(wordStr.toLocaleLowerCase(),wordStr);
    }
    // v43: migrate stored learner progress off retired grid pseudo-collocation headwords onto their renamed collocations.
    // Aliases are emitted by tools/apply_headword_rename.py into __TGAT1_DATA.headwordAliases; nothing is deleted, so old keys resolve instead of being dropped.
    const __hwAliases=(typeof window!=='undefined'&&window.__TGAT1_DATA&&window.__TGAT1_DATA.headwordAliases)||null;
    if(__hwAliases&&typeof __hwAliases==='object')for(const __old in __hwAliases){
      const __ok=String(__old).toLocaleLowerCase();
      const __canonNew=canonical.get(String(__hwAliases[__old]).toLocaleLowerCase());
      if(__canonNew&&!canonical.has(__ok))canonical.set(__ok,__canonNew);
    }
    const items=Object.create(null);
    if(ownObject(x.items))for(const [key,value] of Object.entries(x.items)){
      const word=canonical.get(String(key).toLocaleLowerCase());
      if(!word||!ownObject(value))continue;
      const status=value.status==='known'?'known':(value.status==='again'?'again':'learning');
      items[word]={
        status,
        reps:int(value.reps,0,1000000,0),
        interval:finite(value.interval,0,3650,0),
        due:finite(value.due,0,8640000000000000,0),
        last:finite(value.last,0,8640000000000000,0),
        lastGrade:['again','hard','good','easy'].includes(value.lastGrade)?value.lastGrade:'',
        reviewCount:int(value.reviewCount,0,1000000,0)
      };
    }
    const favorites=Array.isArray(x.favorites)
      ? [...new Set(x.favorites.map(w=>canonical.get(String(w).toLocaleLowerCase())).filter(Boolean))]
      : [];
    const gradeCounts=v=>({
      again:int(ownObject(v)?v.again:0,0,1000000,0),
      hard:int(ownObject(v)?v.hard:0,0,1000000,0),
      good:int(ownObject(v)?v.good:0,0,1000000,0),
      easy:int(ownObject(v)?v.easy:0,0,1000000,0)
    });
    const sessions=Array.isArray(x.sessions)?x.sessions.slice(-500).filter(ownObject).map(v=>({
      at:isoDate(v.at),
      total:int(v.total,0,5000,0),
      kind:['due','new','dueRecall','recall','examVocab'].includes(v.kind)?v.kind:'new',
      graded:gradeCounts(v.graded),
      durationMs:finite(v.durationMs,0,8640000000000000,0)
    })).filter(v=>v.at):[];
    const reviewLog=Array.isArray(x.reviewLog)?x.reviewLog.slice(-2000).filter(ownObject).map(v=>{
      const word=canonical.get(String(v.word).toLocaleLowerCase());
      return word?{
        word,
        grade:['again','hard','good','easy'].includes(v.grade)?v.grade:'again',
        at:finite(v.at,0,8640000000000000,0),
        nextDue:finite(v.nextDue,0,8640000000000000,0),
        intervalDays:finite(v.intervalDays,0,3650,0)
      }:null;
    }).filter(Boolean):[];
    return {items,favorites,sessions,reviewLog};
  }
  // Shared exact allowlist for both the legacy importer guard and the active v3 backup importer.
  // Unknown prefixed keys can be attacker-controlled and may reach renderers as stored data.
  const importableLocalKeys=new Set([
    'tgat1_english_studio_v1','tgat1_studio_vocab_progress_v1',
    'tgat1_personal_study_days_v1','tgat1_personal_target_score_v1',
    'tgat1_studio_content_quality_v1','tgat1_studio_content_review_v1',
    'tgat1_studio_error_notebook_v1','tgat1_studio_error_notebook_v2',
    'tgat1_studio_everyday_phrase_v382','tgat1_studio_grammar_clinic_v1',
    'tgat1_studio_learning_activity_v1','tgat1_studio_learning_coach_v1',
    'tgat1_studio_reading_plus_v382','tgat1_studio_reading_trainer_v1',
    'tgat1_studio_recent_practice_v1','tgat1_studio_recent_sentence_practice_v1',
    'tgat1_studio_smart_review_v1','tgat1_v14_question_flags',
    'tgat1_v16_study_plan_v1','tgat1_v19_exam_timing_history_v1',
    'tgat1_v19_manual_question_review_v1',
    'tgat1_learning_hub_v1','tgat1_ledger_v1','tgat1_home_all_v1',
    /* v48.24 fix: 6 คีย์ที่แอปเขียนจริงแต่เดิมหลุด allowlist → backup/restore ทำข้อมูลหาย
       (ไม่รวม 3 คีย์ session ที่ถูกตัดโดยเจตนาใน TRANSIENT_SESSION_KEYS — พฤติกรรมเดิมคงไว้) */
    'tgat1_ui_prefs_v1','tgat1_motion_v1',
    'tgat1_studio_health_v1','tgat1_studio_recovery_v1',
    'tgat1_studio_runtime_errors_v1','tgat1_production_health_v1',
    /* v53.1 launch audit: keys added by v50–v53 modules were missing, so a backup → restore lost the learner's own
       sentences, Reply Rush best, skin, customization and reader size */
    'tgat1_mysentences_v1','tgat1_replyrush_best_v1','tgat1_home_v1','tgat1_skin_v1',
    'tgat1_custom_v1','tgat1_custom_light_theme','tgat1_studio_reader_scale_v1','tgat1_mistakebox_v1','tgat1_daily_v1',
    'tgat1_grammar_extra_v1'
  ]);
  const secretLocalKeys=new Set(['tgat1_ai_tutor_v1','tgat1_gemini_key_v1']);
  function isImportableLocalKey(key){const k=String(key);return !secretLocalKeys.has(k)&&importableLocalKeys.has(k);}
  window.TGAT1DataGuards=Object.freeze({normalizeLegacyState,normalizeProfile,normalizeVltState,normalizeVocabState,isImportableLocalKey,isSecretLocalKey:k=>secretLocalKeys.has(String(k))});
})();


/* ===== 03 · 00-legacy-quest-core.js ===== */
(function(){let ok=false;try{const s=window.localStorage;const k='__engdaily_storage_probe__';s.setItem(k,'1');s.removeItem(k);ok=true;}catch(e){(window.TGAT1_ERR||Object)(e,'app')}if(!ok){window.ED_STORAGE_FALLBACK=true;const m=new Map();try{Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>m.has(String(k))?m.get(String(k)):null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>Array.from(m.keys())[i]??null,get length(){return m.size;}}});}catch(e){(window.TGAT1_ERR||Object)(e,'app')}}setTimeout(()=>{if(window.ED_STORAGE_FALLBACK&&typeof toast==='function')toast('โหมดบันทึกชั่วคราว: ส่งออกความคืบหน้าก่อนปิดเกม');},1200);})();

const D=window.__TGAT1_DATA.legacy;const V=D.V,SYN=D.SYN,ANT=D.ANT,CL=D.CL,EX=D.EX;
// Expose legacy runtime state through window accessors for later non-invasive quality layers.
Object.defineProperties(window,{V:{configurable:true,get:()=>V},Q:{configurable:true,get:()=>Q,set:v=>{Q=v}},VLT_BANK:{configurable:true,get:()=>VLT_BANK},VLT_STATE:{configurable:true,get:()=>VLT_STATE,set:v=>{VLT_STATE=v}},VLT_RUN:{configurable:true,get:()=>VLT_RUN,set:v=>{VLT_RUN=v}},/* v48.38.6 — เปิดให้ QC อ่านสถานะรอบสอบได้ แต่ "เขียนไม่ได้" (getter เท่านั้น)
   ใช้โดย qa/sweep/330-340 และเทสต์อัตโนมัติ · ไม่กระทบ runtime ของแอป */__VLT_RUN__:{configurable:true,get:()=>VLT_RUN}});
const LN={S:"พื้นฐาน",A:"เริ่มก่อน",B:"ควรรู้",C:"เสริม"},LVS=["A","B","C"],PATH=["S","A","B","C"],LT={S:"1 พื้นฐาน",A:"2 ง่าย",B:"3 กลาง",C:"4 ยาก"};
const TT=["มือใหม่","นักสำรวจ","นักอ่าน","นักจับศัพท์","นักล่าศัพท์","ผู้เชี่ยวชาญ","เซียนศัพท์","ตำนาน"];
const TIP={n:"คำนาม: ใช้เป็นประธานหรือกรรม มักมี a/an/the หรือคำคุณศัพท์อยู่หน้า",v:"คำกริยา: ตามหลังประธาน เช่น She + กริยา (เปลี่ยนรูปตามกาล -s/-ed/-ing)",adj:"คำคุณศัพท์: ขยายนาม วางหน้านาม หรือหลัง be เช่น It is ...",adv:"คำกริยาวิเศษณ์: ขยายกริยา คุณศัพท์ หรือทั้งประโยค มักลงท้าย -ly",conj:"คำเชื่อม: ต่อสองประโยคหรือสองความคิดเข้าด้วยกัน",phrase:"วลี/สำนวน: จำเป็นก้อน ห้ามแปลทีละคำ",phr:"Phrasal verb: กริยา + บุพบท ความหมายมักต่างจากคำเดี่ยว"};
let S={xp:0,streak:0,last:"",st:{},lv:-1,res:null,done:{},pg:{S:0,A:0,B:0,C:0},cur:"S",seen:0,reviewAt:{},memory:{}};
try{const old=JSON.parse(localStorage.getItem("eng3")||"{}");if(old&&typeof old==="object"&&!Array.isArray(old))S={...S,...old,st:old.st&&typeof old.st==="object"?old.st:{},done:old.done&&typeof old.done==="object"?old.done:{},pg:{...S.pg,...(old.pg||{})},reviewAt:old.reviewAt&&typeof old.reviewAt==="object"?old.reviewAt:{},memory:old.memory&&typeof old.memory==="object"?old.memory:{}}}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
if(window.TGAT1DataGuards)S=window.TGAT1DataGuards.normalizeLegacyState(S,PATH,V.map(x=>x[0]));
const save=()=>{try{localStorage.setItem("eng3",JSON.stringify(S))}catch(e){toast("บันทึกข้อมูลไม่สำเร็จ พื้นที่เก็บข้อมูลอาจเต็ม กรุณาส่งออกข้อมูลสำรอง")}};
const $=s=>document.querySelector(s),rnd=n=>Math.floor(Math.random()*n),shuf=a=>{const r=a.slice();for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r},pick=(a,n)=>shuf(a).slice(0,n);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/'/g,"&#39;");
const day=d=>d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();
const p1=x=>x[2].split(/[\/ ]/)[0],vi=w=>V.findIndex(v=>v[0]===w);
const sp=t=>`<button class="say" aria-label="ฟังเสียง" data-t="${esc(t)}" data-act="call" data-fn="say" data-pass="t">🔊</button>`;
const E={"hurricane":"🌀","typhoon":"🌀","earthquake":"🌍","tsunami":"🌊","flooding":"🌊","wildfire":"🔥","lightning":"⚡","heatwave":"☀️","landslide":"⛰️","passport":"🛂","suitcase":"🧳","luggage":"🧳","flight":"✈️","departure":"🛫","arrival":"🛬","platform":"🚉","transit":"🚌","clinic":"🏥","pharmacy":"💊","medication":"💊","vaccine":"💉","vaccination":"💉","physician":"🩺","surgeon":"🩺","microscope":"🔬","laboratory":"🧪","experiment":"🧪","sample":"🧪","virus":"🦠","bacteria":"🦠","pandemic":"😷","epidemic":"😷","insomnia":"😴","recipe":"📖","ingredient":"🥕","vegetarian":"🥗","vegan":"🌱","harvest":"🌾","crop":"🌾","agriculture":"🚜","livestock":"🐄","cuisine":"🍽️","packaging":"📦","password":"🔑","server":"🖥️","database":"🗄️","hardware":"💻","software":"💾","broadband":"📶","network":"🌐","device":"📱","media":"📺","journalist":"📰","headline":"📰","reporter":"🎙️","copyright":"©️","lawyer":"⚖️","judge":"⚖️","jury":"⚖️","crime":"🚨","traffic":"🚦","pedestrian":"🚶","sidewalk":"🚶","vehicle":"🚗","commute":"🚆","shelter":"🏠","residence":"🏠","scholarship":"🎓","diploma":"🎓","graduation":"🎓","degree":"🎓","lecture":"🧑‍🏫","instructor":"🧑‍🏫","lecturer":"🧑‍🏫","essay":"📝","deadline":"⏰","examination":"📝","curriculum":"📚","tuition":"💰","salary":"💰","wage":"💰","income":"💰","budget":"💰","loan":"🏦","savings":"🏦","debt":"💳","credit":"💳","inflation":"📈","recession":"📉","deflation":"📉","profit":"📈","revenue":"📈","market":"🛒","retail":"🛍️","consumer":"🛒","customer":"🛒","receipt":"🧾","reservation":"📅","appointment":"📅","schedule":"📅","invitation":"✉️","message":"✉️","reminder":"⏰","climate":"🌡️","atmosphere":"🌍","ecosystem":"🌿","habitat":"🌿","wildlife":"🦌","species":"🦋","mammal":"🐘","reptile":"🦎","amphibian":"🐸","predator":"🦁","prey":"🐇","carnivore":"🥩","herbivore":"🌿","fossil":"🦴","gene":"🧬","evolution":"🧬","drought":"🏜️","emission":"🏭","pollution":"🏭","landfill":"🗑️","recycling":"♻️","compost":"♻️","hydropower":"💧","symptom":"🤒","illness":"🤒","patient":"🛏️","therapy":"🛋️","stress":"😰","anxiety":"😰","loneliness":"🥺","grief":"😢","aggression":"😠","frustration":"😤","curiosity":"🤔","creativity":"🎨","motivation":"💪","optimism":"😊","pessimism":"😞","relief":"😮‍💨","empathy":"🤝","sympathy":"🤝","cooperation":"🤝","compromise":"🤝","loyalty":"🤝","trust":"🤝","respect":"🙏","forgiveness":"🕊️","gossip":"🗣️","argument":"💬","conflict":"⚔️","compliment":"😊","confidence":"😎","ambition":"🎯","purpose":"🎯","objective":"🎯","strategy":"♟️","solution":"💡","innovation":"💡","algorithm":"🧮","data":"📊","statistic":"📊","survey":"📋","trend":"📈","risk":"⚠️","hazard":"⚠️","threat":"⚠️","precaution":"⚠️","evacuation":"🏃","casualty":"🚑","accident":"💥","emergency":"🚨","journey":"🧭","route":"🗺️","itinerary":"🗺️","destination":"📍","tourism":"🏖️","sightseeing":"📸","guest":"🏨","fare":"🎫"};
const LK=w=>{const q=encodeURIComponent(w);return`<div class="lk"><a href="https://www.google.com/search?tbm=isch&q=${q}" target="_blank" rel="noopener">🖼️ ดูรูป</a><a href="https://dictionary.cambridge.org/dictionary/english/${q}" target="_blank" rel="noopener">📖 Cambridge</a><a href="https://youglish.com/pronounce/${q}/english" target="_blank" rel="noopener">🎧 ฟังประโยคจริง</a></div>`};
const BW="cat|แมว|🐱;dog|สุนัข|🐶;bird|นก|🐦;fish|ปลา|🐟;cow|วัว|🐄;pig|หมู|🐷;horse|ม้า|🐴;duck|เป็ด|🦆;elephant|ช้าง|🐘;monkey|ลิง|🐒;rice|ข้าว|🍚;egg|ไข่|🥚;milk|นม|🥛;water|น้ำ|💧;bread|ขนมปัง|🍞;apple|แอปเปิล|🍎;banana|กล้วย|🍌;orange|ส้ม|🍊;chicken|ไก่|🍗;coffee|กาแฟ|☕;cake|เค้ก|🍰;pizza|พิซซ่า|🍕;mother|แม่|👩;father|พ่อ|👨;baby|ทารก|👶;friend|เพื่อน|🧑‍🤝‍🧑;teacher|ครู|🧑‍🏫;student|นักเรียน|🧑‍🎓;doctor|หมอ|👨‍⚕️;house|บ้าน|🏠;school|โรงเรียน|🏫;hospital|โรงพยาบาล|🏥;car|รถยนต์|🚗;bus|รถบัส|🚌;train|รถไฟ|🚆;plane|เครื่องบิน|✈️;book|หนังสือ|📖;phone|โทรศัพท์|📱;computer|คอมพิวเตอร์|💻;bag|กระเป๋า|👜;key|กุญแจ|🔑;clock|นาฬิกา|⏰;money|เงิน|💰;table|โต๊ะ|🍽️;chair|เก้าอี้|🪑;bed|เตียง|🛏️;door|ประตู|🚪;tree|ต้นไม้|🌳;flower|ดอกไม้|🌸;sun|ดวงอาทิตย์|☀️;moon|ดวงจันทร์|🌙;star|ดาว|⭐;rain|ฝน|🌧️;red|สีแดง|🔴;blue|สีน้ำเงิน|🔵;green|สีเขียว|🟢;yellow|สีเหลือง|🟡;black|สีดำ|⚫;white|สีขาว|⚪;one|หนึ่ง|1️⃣;two|สอง|2️⃣;three|สาม|3️⃣;four|สี่|4️⃣;five|ห้า|5️⃣;eat|กิน|🍽️;drink|ดื่ม|🥤;sleep|นอนหลับ|😴;run|วิ่ง|🏃;walk|เดิน|🚶;read|อ่าน|📖;write|เขียน|✍️;listen|ฟัง|👂;speak|พูด|🗣️;love|รัก|❤️;go|ไป|➡️;come|มา|⬅️;buy|ซื้อ|🛒;play|เล่น|🎮;sing|ร้องเพลง|🎤;swim|ว่ายน้ำ|🏊;work|ทำงาน|💼;hot|ร้อน|🔥;cold|หนาว|🥶;happy|มีความสุข|😊;sad|เศร้า|😢;angry|โกรธ|😠;tired|เหนื่อย|😩;hungry|หิว|🤤;beautiful|สวย|🌺;fast|เร็ว|⚡;slow|ช้า|🐢;new|ใหม่|🆕;hello|สวัสดี|👋;thank you|ขอบคุณ|🙏;sorry|ขอโทษ|🙇;goodbye|ลาก่อน|🖐️",SS="I am a student.|ฉันเป็นนักเรียน;She is my mother.|เธอเป็นแม่ของฉัน;He likes dogs.|เขาชอบสุนัข;I eat rice every day.|ฉันกินข้าวทุกวัน;Where is the bus?|รถบัสอยู่ที่ไหน;I want some water.|ฉันอยากได้น้ำ;This book is new.|หนังสือเล่มนี้ใหม่;The cat is on the table.|แมวอยู่บนโต๊ะ;Thank you very much.|ขอบคุณมาก;What is your name?|คุณชื่ออะไร;My name is Tom.|ฉันชื่อทอม;How are you?|คุณสบายดีไหม;I am happy today.|วันนี้ฉันมีความสุข;We go to school by bus.|เราไปโรงเรียนโดยรถบัส;She drinks milk in the morning.|เธอดื่มนมตอนเช้า;Can you help me?|คุณช่วยฉันได้ไหม;I have two brothers.|ฉันมีพี่ชายสองคน;The sun is hot.|ดวงอาทิตย์ร้อน;Please open the door.|กรุณาเปิดประตู;I love my family.|ฉันรักครอบครัวของฉัน;He reads a book at night.|เขาอ่านหนังสือตอนกลางคืน;Do you like coffee?|คุณชอบกาแฟไหม;I am hungry.|ฉันหิว;See you tomorrow.|แล้วเจอกันพรุ่งนี้;How much is this?|อันนี้ราคาเท่าไร;I do not understand.|ฉันไม่เข้าใจ;Please speak slowly.|กรุณาพูดช้า ๆ;Where is the hospital?|โรงพยาบาลอยู่ที่ไหน;It is raining.|ฝนกำลังตก;She can swim very fast.|เธอว่ายน้ำได้เร็วมาก;My friend is a teacher.|เพื่อนของฉันเป็นครู";
BW.split(";").forEach(x=>{const [w,th,e]=x.split("|");V.push([w,th,"","S"]);E[w]=e});
const SENT=[...new Map(SS.split(";").map(x=>x.split("|")).map(x=>[x[0].trim().toLowerCase(),x])).values()];
let vs=[];
function tgat1SpeechCancel(){try{const synth=window.speechSynthesis;if(synth&&typeof synth.cancel==='function'){synth.cancel();return true}}catch(e){(window.TGAT1_ERR||Object)(e,'app')}return false}
function tgat1SpeechAvailable(){return !!(window.speechSynthesis&&window.SpeechSynthesisUtterance)}
function tgat1SpeechSpeak(text,options={}){
  const synth=window.speechSynthesis,Utterance=window.SpeechSynthesisUtterance;let value=String(text??'').replace(/_{2,}/g,'blank').trim();try{if(typeof VLT_RUN!=='undefined'&&VLT_RUN&&VLT_RUN.mode==='mock')return false}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
  if(!value||!synth||typeof Utterance!=='function')return false;
  try{
    if(options.cancel!==false)tgat1SpeechCancel();
    if(!vs.length&&typeof synth.getVoices==='function')vs=synth.getVoices()||[];
    /* v52: long passages are queued sentence by sentence (Chrome cuts a single long utterance off after ~15 s),
       and when something is already playing, the new speech starts a moment after cancel() (Chrome/Android can
       drop an utterance spoken in the same tick as cancel()). */
    const voice=vs.find(v=>/^en[-_]US/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang));
    const rate=Number.isFinite(Number(options.rate))?Math.max(.6,Math.min(1.3,Number(options.rate))):.9;
    const parts=[];(value.length>220?(value.match(/[^.!?]+(?:[.!?]+["'\u201D\u2019)]*|$)/g)||[value]):[value]).forEach(x=>{x=x.trim();if(!x)return;const last=parts[parts.length-1];if(last&&last.length+x.length<200)parts[parts.length-1]=last+' '+x;else parts.push(x)});
    let warned=false;
    const go=()=>{try{if(typeof synth.resume==='function')synth.resume();parts.forEach(t=>{const u=new Utterance(t);if(voice){u.voice=voice;u.lang=voice.lang}else u.lang='en-US';u.rate=rate;u.onerror=ev=>{if(warned||(ev&&/interrupted|canceled|not-allowed/.test(ev.error||'')))return;warned=true;if(typeof toast==='function')toast('เสียงไม่ออก ลองเช็กระดับเสียงและโหมดเงียบของเครื่อง')};synth.speak(u)})}catch(e){}};
    if(options.cancel!==false&&(synth.speaking||synth.pending))setTimeout(go,80);else go();
    return true;
  }catch(e){return false}
}
try{const synth=window.speechSynthesis;if(synth&&typeof synth.getVoices==='function'){vs=synth.getVoices()||[];synth.onvoiceschanged=()=>{try{vs=synth.getVoices()||[]}catch(e){(window.TGAT1_ERR||Object)(e,'app')}}}}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
function toast(m){const t=document.createElement("div");t.className="toast";t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),3500)}
const snd=()=>tgat1SpeechAvailable();
function say(t){if(!tgat1SpeechSpeak(t)){soundHelp()}}
function soundHelp(){if(document.querySelector(".modal"))return;const m=document.createElement("div");m.className="modal";m.onclick=e=>{if(e.target===m)m.remove()};
 const sheet=document.createElement('div');sheet.className='sheet';const title=document.createElement('h2');title.textContent='🔊 แก้ปัญหาเสียงอ่าน';sheet.appendChild(title);
 const note=document.createElement('p');note.className='mute';note.textContent='เสียงอ่านใช้ระบบ Text-to-Speech ของเบราว์เซอร์และอาจต้องใช้อินเทอร์เน็ตหรือเสียงที่ติดตั้งในเครื่อง';sheet.appendChild(note);
 const steps=['เปิดไฟล์นี้ด้วย Chrome หรือ Safari โดยตรง','เพิ่มระดับเสียงสื่อ และปิดโหมดเงียบหากจำเป็น','Android: ตั้งค่า → การอ่านออกเสียงข้อความ (Text-to-speech) แล้วเลือก Speech Services by Google','iPad/iPhone: ตั้งค่า → การช่วยการเข้าถึง → เนื้อหาที่อ่านออกเสียง และตรวจสอบเสียงภาษาอังกฤษ','กลับมากดปุ่ม 🔊 อีกครั้ง'];
 const list=document.createElement('ol');steps.forEach(text=>{const li=document.createElement('li');li.textContent=text;list.appendChild(li)});sheet.appendChild(list);
 const test=document.createElement('button');test.type='button';test.className='btn';test.textContent='ทดสอบเสียง';test.addEventListener('click',()=>{say('Hello! This is a sound test.');m.remove()});
 const close=document.createElement('button');close.type='button';close.className='btn alt';close.textContent='ปิด';close.addEventListener('click',()=>m.remove());sheet.append(test,close);m.appendChild(sheet);document.body.appendChild(m)}
const weak=()=>Object.keys(S.st).filter(w=>S.st[w][2]===0).map(vi).filter(i=>i>=0);
const mast=v=>{const s=S.st[v[0]];return s&&s[0]>=3&&s[2]===1};
const byLv=l=>V.map((_,i)=>i).filter(i=>V[i][3]===l);
function recordWord(i,correct){if(!Number.isInteger(i)||i<0||i>=V.length)return;const w=V[i][0],now=Date.now();S.st=S.st||{};S.reviewAt=S.reviewAt||{};S.memory=S.memory||{};const st=S.st[w]||[0,0,1],m=S.memory[w]||{streak:0,interval:0,due:0,reps:0};if(correct){st[0]=(Number(st[0])||0)+1;m.streak=(Number(m.streak)||0)+1;m.reps=(Number(m.reps)||0)+1;m.interval=m.streak===1?1:m.streak===2?3:m.streak===3?6:Math.min(30,Math.max(1,Math.round((Number(m.interval)||6)*1.8)));st[2]=1}else{st[1]=(Number(st[1])||0)+1;m.streak=0;m.interval=0;st[2]=0}m.due=now+m.interval*864e5;S.reviewAt[w]=m.due;S.memory[w]=m;S.st[w]=st}
function dueReview(){const now=Date.now(),all=V.map((v,i)=>i).filter(i=>{const w=V[i][0],st=S.st[w]||[0,0,1],t=(S.memory&&S.memory[w]&&S.memory[w].due)||((S.reviewAt||{})[w]);return st[2]===0||(!mast(V[i])&&!!t&&t<=now)});return shuf(all.filter(i=>(S.st[V[i][0]]||[0,0,1])[2]===0)).concat(shuf(all.filter(i=>(S.st[V[i][0]]||[0,0,1])[2]!==0))).filter((v,i,a)=>a.indexOf(v)===i)}
function wordsFor(mode,n){
  if(mode==="review")return pick(dueReview(),n);
  if(mode==="test")return shuf([...pick(byLv("A"),7),...pick(byLv("B"),7),...pick(byLv("C"),6)]);
  const b=S.lv<2?0:S.lv-1,r=pick(weak(),3),fresh=l=>byLv(LVS[Math.max(0,Math.min(2,l))]).filter(i=>!mast(V[i])&&!r.includes(i));
  const add=(l,k)=>pick(fresh(l),k).forEach(i=>r.includes(i)||r.push(i));
  add(b,6-r.length);add(b?b-1:b,2);add(b<2?b+1:b,2);add(b,n);
  return shuf(r.slice(0,n));
}
const uniq=(c,pool,n,f)=>{const o=[],seen=new Set([f(c)]);for(const x of shuf(pool)){const k=f(x);if(!seen.has(k)){seen.add(k);o.push(x);if(o.length>=n)break}}const all=shuf([c,...o]);return{o:all.map(f),a:all.indexOf(c)}};
function mkMeaning(i,rev){const v=V[i],P=V.filter(x=>x[0]!==v[0]&&p1(x)===p1(v)),pool=P.length>8?P:V;
  if(rev){const r=uniq(v,pool,3,x=>x[0]);return{k:"หาคำอังกฤษ",p:v[1].split(";")[0],s:"คำไหนมีความหมายนี้?",cls:" s",...r,i,w:v[0]}}
  const r=uniq(v,pool,3,x=>x[1].split(";")[0]);return{k:"แปลว่าอะไร",p:(E[v[0]]?E[v[0]]+" ":"")+v[0]+sp(v[0]),s:v[2]?"("+v[2]+")":"แปลว่าอะไร?",...r,i,w:v[0]}}
function mkCloze(lv){let c=CL[rnd(CL.length)];if(lv){const f=CL.filter(x=>V[x[2]][3]===lv);if(f.length)c=f[rnd(f.length)]}
  const v=V[c[2]],P=V.filter(x=>/^[a-z]{4,}$/.test(x[0])&&x[0]!==c[1]&&p1(x)===p1(v)),r=uniq(v,P,3,x=>x[0]);
  return{k:"เติมคำในประโยค",p:c[0].replace("___",'<span class="blank">&nbsp;&nbsp;?&nbsp;&nbsp;</span>'),s:"เลือกคำที่เหมาะสมที่สุด",cls:" s",...r,i:c[2],w:c[1],sent:c[0].replace("___",c[1])}}
function mkAnt(){const [a,b]=ANT[rnd(ANT.length)],sw=Math.random()<.5,t=sw?b:a,ans=sw?a:b,pool=ANT.flatMap(x=>[x[0],x[1]]).filter(x=>x!==t&&x!==ans&&!(window.TGAT1MatchGuard&&(TGAT1MatchGuard.related(t,x,'ant')||TGAT1MatchGuard.related(ans,x,'syn')))),r=uniq(ans,pool,3,x=>x);
  return{k:"คำตรงข้าม",p:t+sp(t),s:"คำไหนมีความหมายตรงข้าม?",...r,i:vi(t),w:t}}
function mkSyn(){const g=SYN[rnd(SYN.length)],t=g[0][rnd(g[0].length)],ans=pick(g[0].filter(x=>x!==t),1)[0],pool=SYN.filter(x=>x!==g).flatMap(x=>x[0]).filter(x=>!g[0].includes(x)),r=uniq(ans,pool,3,x=>x);
  return{k:"คำพ้องความหมาย",p:t+sp(t),s:"คำไหนความหมายใกล้เคียงที่สุด?",...r,i:vi(t),w:t}}
function mk(mode,i,force){const r=Math.random();if(mode==="test")return r<.65?mkMeaning(i,0):mkMeaning(i,1);
  if(force||r<.3)return mkMeaning(i,0);if(r<.45)return mkMeaning(i,1);if(r<.55)return E[V[i][0]]?mkPic(i):mkMeaning(i,0);if(r<.65)return spellable(i)?mkSpell(i):mkMeaning(i,1);if(r<.8)return mkCloze(V[i][3]);if(r<.88)return mkAnt();if(r<.94)return mkSyn();return mkBuild(pick(SENT,1)[0])||mkMeaning(i,0)}
function startTgatExam(){/* v45: the advanced-page Timed Mock now runs a real 60-item set from the reviewed 1,200-item bank (the legacy 60-item set had unreviewed, implausible distractors) */const go=()=>{const done=(typeof VLT_STATE!=='undefined'&&VLT_STATE&&VLT_STATE.completedSets)||{};let n=1;for(let i=1;i<=20;i++){if(!done[i]){n=i;break}if(i===20)n=1+Math.floor(Math.random()*20)}VLT_startMock(n)};if(typeof VLT_ensureBank==='function'&&!(typeof VLT_BANK!=='undefined'&&VLT_BANK&&VLT_BANK.length)){VLT_ensureBank().then(go).catch(e=>VLT_toast(e.message));return}go()}
let examTimer=null;
function stopExamClock(){if(examTimer){clearInterval(examTimer);examTimer=null}}
/* v48.29.0 (B-2) — เดิมคำนวณเวลาที่เหลือจาก Date.now() ล้วน ซึ่งหยุดเดินไม่ได้แต่ "กระโดด"
   เมื่อเบราว์เซอร์พักแท็บ/ปิดจอ: ตัวจับเวลาจะคลาดได้หลายวินาทีถึงหลายนาที
   แก้ที่ต้นเหตุ: จับคู่ (wall clock + monotonic) ตอนเริ่ม แล้วใช้ monotonic เป็นหลัก
   ถ้า wall clock กับ monotonic ต่างกันเกิน 2 วินาที = ระบบถูกพัก ให้ยึด wall clock (เวลาสอบจริง) */
let __EXAM_MONO=null,__EXAM_WALL=null,__EXAM_DEADLINE=null;
/* อ้างอิงเวลาต้นทางของ "การสอบครั้งนี้" — ตั้งใหม่ทุกครั้งที่ deadline เปลี่ยน (สอบครั้งที่ 2 ต้องไม่ใช้ค่าเดิม) */
function examClockSync(deadline,seconds){
  __EXAM_DEADLINE=deadline;
  __EXAM_WALL=deadline-(Number(seconds)||0)*1000;
  __EXAM_MONO=(W.performance&&performance.now)?performance.now():null;
}
function examLeftMs(deadline){
  if(__EXAM_MONO!=null&&__EXAM_DEADLINE===deadline){
    const elapsedMono=performance.now()-__EXAM_MONO;            /* เวลาที่เดินจริง (ไม่กระโดดเมื่อพักแท็บ) */
    const elapsedWall=Date.now()-__EXAM_WALL;                   /* เวลาตามนาฬิกา */
    /* ถ้าสองตัวต่างกันเกิน 2 วินาที = ระบบถูกพัก/จอปิด ให้ยึดนาฬิกาจริง (เวลาสอบต้องไม่หยุด) */
    const elapsed=Math.abs(elapsedWall-elapsedMono)>2000?elapsedWall:elapsedMono;
    return deadline-__EXAM_WALL-elapsed;
  }
  return deadline-Date.now();
}
function updateExamClock(){if(!Q||Q.mode!=="tgat"||!Q.deadline)return;if(__EXAM_DEADLINE!==Q.deadline)examClockSync(Q.deadline,Q.seconds);const left=Math.max(0,Math.ceil(examLeftMs(Q.deadline)/1000)),el=document.getElementById("timerText");if(el)el.textContent=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0");if(left<=0){stopExamClock();toast("หมดเวลาสอบ ระบบกำลังสรุปผล");finish()}}
let Q=null;
function start(mode){STUDIO_SESSION_FINISHED=false;stopExamClock();const free=mode==="free",n=mode==="test"?20:10,ws=free?[]:wordsFor(mode,n);if(!free&&!ws.length){toast("ยังไม่มีคำที่ถึงเวลาทบทวน ลองเล่นด่านวันนี้ก่อนนะ");return}
  const wk=weak();Q={mode,qs:ws.map(i=>mk(mode,i,wk.includes(i))),i:0,ok:0,xp:0,combo:0,max:0,ans:null,res:{A:[0,0],B:[0,0],C:[0,0]},miss:[],d:S.lv<2?0:S.lv-1,run:0};if(free)addFree();quiz()}
function addFree(){const a=byLv(LVS[Q.d]),f=a.filter(i=>!mast(V[i]));Q.qs.push(mk("free",pick(f.length?f:a,1)[0]))}
function ans(j){if(!Q||(Q.mode!=="tgat"&&Q.ans!==null)||(Q.qs[Q.i].hid||[]).includes(j))return;const q=Q.qs[Q.i];if(Q.mode==="tgat"){q.userAnswer=j;Q.ans=j;quiz();return}const ok=j===q.a;Q.ans=j;q.userAnswer=j;
  if(q.i>=0){recordWord(q.i,ok);const v=V[q.i],L=Q.res[v[3]]||[0,0];L[1]++;if(ok)L[0]++}
  if(ok){Q.ok++;Q.combo++;Q.max=Math.max(Q.max,Q.combo);Q.xp+=10+(Q.combo>=3?5:0)}else{Q.combo=0;Q.miss.push(q)}if(Q.mode==="free"){if(ok){Q.run++;if(Q.run>=3&&Q.d<2){Q.d++;Q.run=0}}else{Q.run=0;if(Q.d>0)Q.d--}}
  save();quiz()}
function explain(q){if(q.exp)return `<div class="xe"><b>เหตุผล:</b> ${esc(q.exp)}</div>`;if(q.xs)return q.xs;let h="";const i=vi(q.w);
  if(i>=0){const v=V[i];h+=`<div class="xw">${E[q.w]?E[q.w]+" ":""}${esc(q.w)} ${sp(q.w)}</div><div class="xm">${v[2]} <span class="lv">${LN[v[3]]}</span> = <b>${v[1]}</b></div>`;
    const e=q.sent||EX[i];if(e)h+=`<div class="xe">“${esc(e)}” ${sp(e)}</div>`;h+=`<div class="xt">${TIP[p1(v)]||(v[2].includes("phr")?TIP.phr:"")}</div>`}
  else h+=`<div class="xw">${E[q.w]?E[q.w]+" ":""}${esc(q.w)} ${sp(q.w)}</div>`;
  SYN.filter(g=>g[0].includes(q.w)).slice(0,2).forEach(g=>h+=`<div class="xs">คำใกล้เคียง: ${g[0].filter(x=>x!==q.w).join(", ")} (${g[1]})</div>`);
  ANT.filter(a=>a[0]===q.w||a[1]===q.w).slice(0,1).forEach(a=>h+=`<div class="xs">ตรงข้าม: ${a[0]} ↔ ${a[1]} (${a[2]})</div>`);
  if(q.sent&&i<0)h+=`<div class="xe">“${esc(q.sent)}” ${sp(q.sent)}</div>`;
  h+=LK(q.w);return h}
function quiz(){const q=Q.qs[Q.i],a=Q.ans!==null,ok=Q.ans===q.a,ph=Q.mode==="stage"?"ด่าน "+(Q.k+1):Q.mode==="game"?"มินิเกม":Q.mode==="test"?"ทดสอบระดับ":Q.mode==="tgat"?"จำลองสอบ TGAT1":Q.mode==="free"?"เล่นไปเรื่อย ๆ":"ด่านฝึก";
  const cheer=["เยี่ยม!","ใช่เลย!","สุดยอด!","แม่นมาก!"][rnd(4)];
  $("#app").innerHTML=`<div class="qt"><button class="x" aria-label="ออก" data-act="call" data-fn="__APP_ACTS.exitRun">✕</button><div class="bar"><i style="width:${(Q.mode==="tgat"?(Q.i+1)/Q.qs.length:Q.mode==="free"?(Q.i%10)/10:Q.i/Q.qs.length)*100}%"></i></div>${Q.mode==="tgat"?'<span class="chip" id="timerText">60:00</span>':`<span class="chip">🔥 ${Q.combo}</span>`}</div>
  <div class="qk">${ph} · ข้อ ${Q.i+1}${Q.mode==="free"?"":"/"+Q.qs.length} · ${Q.mode==="tgat"?esc(q.section):q.k}</div><div class="qp${q.cls||""}">${Q.mode==="tgat"?`<div class="tgat-prompt">${esc(q.p).replace(/\n/g,"<br>")}</div>`:q.p}</div><div class="qk u-mb-16">${q.s}</div>
  ${Q.mode==="tgat"?`${q.o.map((t,j)=>`<button class="opt${q.userAnswer===j?" chosen":""}" ${__act('ans',j)}>${esc(t)}</button>`).join("")}<div class="exam-nav"><button class="btn alt" data-act="call" data-fn="examPrev" ${Q.i===0?"disabled":""}>← ข้อก่อนหน้า</button><span class="qk">${Q.qs.filter(x=>Number.isInteger(x.userAnswer)).length}/60 ตอบแล้ว</span><button class="btn" data-act="call" data-fn="examNext">${Q.i+1===Q.qs.length?"ส่งคำตอบ":"ข้อต่อไป →"}</button></div>`:q.t?xbody(q):q.o.map((t,j)=>`<button class="opt${a?(j===q.a?" ok":j===Q.ans?" bad":""):(q.hid&&q.hid.includes(j)?" off":"")}" ${__act('ans',j)}>${esc(t)}</button>`).join("")+(!a&&!q.hid?'<button class="btn alt" data-act="call" data-fn="hint">💡 คำใบ้ (ตัดตัวเลือกที่ผิดออก 2 ข้อ)</button>':"")}
  ${Q.mode!=="tgat"&&a?`<div class="fb ${ok?"ok":"bad"}"><b class="h">${ok?(Q.combo>=3?"🔥 "+Q.combo+" ข้อติด! ":"")+cheer+" +"+(10+(Q.combo>=3?5:0))+" XP":"ยังไม่ถูก ไม่เป็นไร จำไว้นะ"}</b>${explain(q)}<button class="btn" data-act="call" data-fn="next">${Q.mode!=="free"&&Q.i+1>=Q.qs.length?"ดูผล":"ข้อต่อไป"}</button>${Q.mode==="free"?'<button class="btn alt" data-act="call" data-fn="finish">จบเกม ดูผล</button>':""}</div>`:""}`;if(!STUDIO_RESTORING)studioPersistSession();}
function examPrev(){if(!Q||Q.mode!=="tgat"||Q.i<=0)return;Q.i--;Q.ans=Number.isInteger(Q.qs[Q.i].userAnswer)?Q.qs[Q.i].userAnswer:null;quiz();updateExamClock()}
function examNext(){if(!Q||Q.mode!=="tgat")return;if(Q.i<Q.qs.length-1){Q.i++;Q.ans=Number.isInteger(Q.qs[Q.i].userAnswer)?Q.qs[Q.i].userAnswer:null;quiz();updateExamClock();return}const unanswered=Q.qs.filter(q=>!Number.isInteger(q.userAnswer)).length;TGConfirm(unanswered?`ยังไม่ได้ตอบ ${unanswered} ข้อ ต้องการส่งข้อสอบเลยหรือไม่?`:'ส่งข้อสอบและดูผลเลยหรือไม่?').then(ok=>{if(ok)finish()})}
function next(){Q.ans=null;Q.i++;if(Q.mode==="free"){addFree();quiz();return}Q.i>=Q.qs.length?finish():quiz()}
function lvName(a,b,c){return a<.5?[0,"เริ่มต้น","ปูพื้นฐานศัพท์ระดับ ‘เริ่มก่อน’ ให้แน่นก่อน"]:b<.5?[1,"ระดับ A พื้นฐาน","พื้นฐานผ่านแล้ว ลุยระดับ ‘ควรรู้’ ต่อ"]:c<.5?[2,"ระดับ B กลาง","แกร่งพอสมควร ท้าทายศัพท์ ‘เสริม’ ได้เลย"]:[3,"ระดับ C สูง","ศัพท์ยากยังตอบได้ดี เก่งมาก!"]}
function finish(){if(!Q)return;STUDIO_SESSION_FINISHED=true;stopExamClock();studioClearSession();if(Q.mode==="tgat"){Q.ok=Q.qs.filter(q=>q.userAnswer===q.a).length;Q.miss=Q.qs.filter(q=>q.userAnswer!==q.a);Q.xp=Q.ok*10;Q.combo=0;Q.max=0}if(Q.mode==="free"){Q.qs=Q.qs.slice(0,Q.i+(Q.ans!==null?1:0));if(!Q.qs.length){home();return}}const t=day(new Date()),y=day(new Date(Date.now()-864e5));
  if(S.last!==t){S.streak=S.last===y?S.streak+1:1;S.last=t}
  Q.xp+=20;S.xp+=Q.xp;if(Q.mode==="daily")S.done[t]=1;let extra="";if(Q.mode==="tgat"){const secs=[...new Set(Q.qs.map(q=>q.section))],unanswered=Q.qs.filter(q=>!Number.isInteger(q.userAnswer)).length,speak=Q.qs.filter(q=>q.section.startsWith("Speaking")),read=Q.qs.filter(q=>q.section.startsWith("Reading")),sc=speak.filter(q=>q.userAnswer===q.a).length,rc=read.filter(q=>q.userAnswer===q.a).length,est=Math.round(sc/30*50+rc/30*50);extra=`${TG_summary({kicker:'ผลจำลองสอบ TGAT1',score:est,total:100,msg:'คะแนนฝึกโดยประมาณ ไม่ใช่คะแนนจริงหรือการคาดการณ์คะแนนทางการ',chips:['Speaking '+sc+'/30','Reading '+rc+'/30']})}<div class="panel"><p class="mute">คะแนนฝึกโดยประมาณจากสัดส่วน Speaking 50 คะแนน + Reading 50 คะแนน ไม่ใช่คะแนนจริงหรือการคาดการณ์คะแนนทางการ</p><p><b>Speaking:</b> ${sc}/30 · ประมาณ ${Math.round(sc/30*50)}/50</p><p><b>Reading:</b> ${rc}/30 · ประมาณ ${Math.round(rc/30*50)}/50</p><p class="note">เป็นข้อสอบฝึกที่เขียนขึ้นใหม่ตามโครงสร้างเผยแพร่ ไม่ใช่ข้อสอบจริงย้อนหลัง</p>${secs.map(sec=>{const a=Q.qs.filter(q=>q.section===sec),c=a.filter(q=>q.userAnswer===q.a).length;return `<div class="row"><span style="width:auto;grid-column:1/-1">${esc(sec)} · ${c}/${a.length}</span><div class="bar" style="grid-column:1/3"><i style="width:${c/a.length*100}%"></i></div><span>${Math.round(c/a.length*100)}%</span></div>`}).join("")}<p>ไม่ได้ตอบ ${unanswered} ข้อ · เวลาสอบ 60 นาที</p></div>`}if(Q.mode==="stage"){const r=Q.ok/Q.qs.length;Q.pass=r>=.6;if(Q.pass&&(S.pg[Q.L]||0)===Q.k)S.pg[Q.L]=Q.k+1;extra=`${TG_summary({kicker:'ผลด่าน',score:r>=1?'⭐⭐⭐':r>=.8?'⭐⭐':r>=.6?'⭐':'💪',msg:Q.pass?'ผ่านด่านแล้ว!':'ยังไม่ผ่าน ต้องถูกอย่างน้อย 60% ลองอีกครั้งนะ',chips:[]})}`}
  if(Q.mode==="test"){const r=LVS.map(l=>Q.res[l][1]?Q.res[l][0]/Q.res[l][1]:0),n=lvName(...r);S.lv=n[0];S.res={r,n,est:null};
    extra=`<div class="panel"><h2>${n[1]}</h2><p class="mute">${n[2]}</p>${LVS.map((l,k)=>`<div class="row"><span>${LN[l]}</span><div class="bar"><i style="width:${r[k]*100}%"></i></div><span>${Math.round(r[k]*100)}%</span></div>`).join("")}<p class="mute">ผลนี้เป็นเพียงการประเมินเบื้องต้นจาก 20 ข้อ ไม่ใช่คะแนน TGAT1 จริงหรือจำนวนคำศัพท์ที่รู้ทั้งหมด</p></div>`}
  save();
  $("#app").innerHTML=`${TG_summary({kicker:'สรุปผล',score:Q.ok,total:Q.qs.length,pct:Math.round(Q.ok/Q.qs.length*100),msg:'ติดกันสูงสุด '+Q.max+' ข้อ',chips:['⭐ +'+Q.xp+' XP','🔥 เล่นต่อเนื่อง '+S.streak+' วัน']})}${extra}
  ${Q.miss.length?`<div class="panel"><h2>${Q.mode==="tgat"?"ข้อที่ตอบผิดหรือไม่ได้ตอบ":"คำที่พลาด"} ${Q.miss.length} ข้อ</h2>${Q.miss.slice(0,Q.mode==="tgat"?12:100).map(q=>`<div class="miss"><b>${esc(q.w||("ข้อ "+(Q.qs.indexOf(q)+1)))}</b><span>${Q.mode==="tgat"?esc(q.section):q.i>=0?V[q.i][1].split(";")[0]:""}</span></div>${Q.mode==="tgat"?`<p class="note">คำตอบที่ถูก: ${esc(q.o[q.a])}<br>${Number.isInteger(q.userAnswer)?"คำตอบของคุณ: "+esc(q.o[q.userAnswer]):"สถานะ: ไม่ได้ตอบ"}<br>${esc(typeof VLT_learningExplanation==='function'?VLT_learningExplanation(q):(q.exp||q.explanation||''))}</p>`:""}`).join("")}${Q.mode==="tgat"&&Q.miss.length>12?`<p class="note">แสดง 12 ข้อแรกจากทั้งหมด ${Q.miss.length} ข้อที่ผิด</p>`:""}</div>`:""}
  <button class="btn" data-act="call" data-fn="__APP_ACTS.again">${Q.mode==="stage"?(Q.pass?"ด่านต่อไป":"ลองด่านนี้อีกครั้ง"):Q.mode==="tgat"?"ทำข้อสอบจำลองอีกชุด":"เล่นอีกรอบ"}</button><button class="btn alt" data-act="call" data-fn="__APP_ACTS.backHome">${window.STUDIO_GAME_RETURN?"กลับ Game Center":"กลับหน้าหลัก"}</button>`}
function exportProgress(){try{const payload={app:"English Daily",version:2,exportedAt:new Date().toISOString(),data:S};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="english-daily-progress.json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("ส่งออกความคืบหน้าแล้ว")}catch(e){toast("ส่งออกไม่สำเร็จ ลองใช้เบราว์เซอร์อื่น")}}
function importProgress(input){const f=input.files&&input.files[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{try{const obj=JSON.parse(reader.result),data=obj&&obj.data?obj.data:obj;if(!data||typeof data!=="object"||Array.isArray(data)||!data.st||typeof data.st!=="object"||!Number.isFinite(Number(data.xp)))throw new Error("รูปแบบไฟล์ไม่ถูกต้อง");
  const clean={...S,xp:Math.max(0,Math.floor(Number(data.xp)||0)),streak:Math.max(0,Math.floor(Number(data.streak)||0)),last:typeof data.last==="string"?data.last:"",st:{},done:{},pg:{S:0,A:0,B:0,C:0},reviewAt:{},memory:{},lv:Number.isInteger(data.lv)?Math.max(-1,Math.min(3,data.lv)):-1,cur:PATH.includes(data.cur)?data.cur:"S",seen:data.seen?1:0};
  for(const [w,v] of Object.entries(data.st)){if(vi(w)>=0&&Array.isArray(v)){clean.st[w]=[Math.max(0,Number(v[0])||0),Math.max(0,Number(v[1])||0),v[2]===0?0:1]}}
  if(data.done&&typeof data.done==="object")for(const [k,v] of Object.entries(data.done)){if(/^\d{4}-\d{1,2}-\d{1,2}$/.test(k)&&v)clean.done[k]=1}
  if(data.pg&&typeof data.pg==="object")for(const l of PATH)clean.pg[l]=Math.max(0,Math.min(tot(l),Math.floor(Number(data.pg[l])||0)));
  if(data.reviewAt&&typeof data.reviewAt==="object")for(const [w,v] of Object.entries(data.reviewAt)){if(vi(w)>=0&&Number.isFinite(Number(v)))clean.reviewAt[w]=Number(v)}
  if(data.memory&&typeof data.memory==="object")for(const [w,m] of Object.entries(data.memory)){if(vi(w)>=0&&m&&typeof m==="object")clean.memory[w]={streak:Math.max(0,Number(m.streak)||0),interval:Math.max(0,Number(m.interval)||0),due:Number(m.due)||0,reps:Math.max(0,Number(m.reps)||0)}}
  if(data.res&&typeof data.res==="object"&&Array.isArray(data.res.r)&&data.res.r.length>=3){const r=data.res.r.slice(0,3).map(v=>Math.max(0,Math.min(1,Number(v)||0)));clean.res={r,n:lvName(...r),est:null}}else clean.res=null;
  TGConfirm("นำเข้าความคืบหน้าจากไฟล์นี้หรือไม่? ข้อมูลปัจจุบันจะถูกแทนที่ หากยังไม่แน่ใจให้ยกเลิกแล้วส่งออกไฟล์สำรองปัจจุบันก่อน").then(ok=>{if(!ok)return;
  S=clean;save();toast("นำเข้าความคืบหน้าสำเร็จ");home()}).catch(e=>{toast("ไฟล์ไม่ถูกต้องหรือไม่ใช่ไฟล์สำรอง English Daily")})}catch(e){toast("ไฟล์ไม่ถูกต้องหรือไม่ใช่ไฟล์สำรอง English Daily")}};reader.readAsText(f);input.value=""}
/* v40.8.0: removed an unreachable earlier declaration of home(); the later declaration below always replaced it (function hoisting). */
const spellable=i=>/^[a-z]{3,9}$/.test(V[i][0]),tot=l=>Math.ceil(byLv(l).length/5),pg=l=>Math.min(S.pg[l]||0,tot(l));
const row=(a,b)=>`<div class="miss"><b>${a}</b><span>${b}</span></div>`;
function hasWordPic(w){return Boolean(E[w]||(window.TGAT1_WORD_PICS&&window.TGAT1_WORD_PICS[w]));}
function wordPicVisual(w){const code=window.TGAT1_WORD_PICS&&window.TGAT1_WORD_PICS[w];if(code)return `<img class="wp-img" src="./pics/${esc(code)}.webp" alt="ภาพคำศัพท์" loading="lazy">`;return `<span style="font-size:76px">${E[w]||'📘'}</span>`;}
function mkPic(i){const v=V[i],P=V.filter(x=>x[0]!==v[0]&&hasWordPic(x[0])&&x[3]===v[3]),r=uniq(v,P.length>5?P:V.filter(x=>x[0]!==v[0]&&hasWordPic(x[0])),3,x=>x[0]);return{k:"ทายจากรูป",p:wordPicVisual(v[0]),s:"คำนี้ภาษาอังกฤษคืออะไร?",...r,i,w:v[0]}}
function mkMatch(ws){const L=[],seenMeanings=new Set(),seenWords=new Set(),meaning=i=>String(V[i]?.[1]||'').split(';')[0].normalize('NFKC').toLocaleLowerCase().replace(/[\s.,;:!?。；，]+/g,' ').trim(),add=i=>{if(!Number.isInteger(i)||!V[i])return;const m=meaning(i),w=String(V[i][0]||'').toLocaleLowerCase();if(!m||seenMeanings.has(m)||seenWords.has(w))return;if(window.TGAT1MatchGuard&&L.some(j=>TGAT1MatchGuard.conflict(i,j)))return;L.push(i);seenMeanings.add(m);seenWords.add(w)};ws.forEach(add);const level=V[ws[0]]?.[3],candidates=shuf(V.map((_,i)=>i).filter(i=>V[i]?.[3]===level&&!L.includes(i)));for(const i of candidates){if(L.length>=5)break;add(i)}if(L.length<5)for(const i of shuf(V.map((_,i)=>i).filter(i=>!L.includes(i)))){if(L.length>=5)break;add(i)}return{t:"match",k:"จับคู่คำ",p:"จับคู่คำกับความหมาย",cls:" s",s:"แตะคำอังกฤษ แล้วแตะความหมายที่ตรงกัน",L,l:shuf(L),r:shuf(L),sel:null,dn:[],ms:0,i:-1,w:"จับคู่คำ",xs:L.map(i=>row((E[V[i][0]]||"")+" "+esc(V[i][0]),V[i][1].split(";")[0])).join("")}}
function mkSpell(i){const v=V[i],w=v[0],c=w.split("");return{t:"spell",k:"สะกดคำ",p:(E[w]?E[w]+" ":"")+v[1].split(";")[0],cls:" s",s:"แตะตัวอักษรให้ครบเป็นคำภาษาอังกฤษ",w,i,ch:shuf(c),use:[],tr:0,hh:0}}
function mkBuild(s){if(!s)return null;const tk=s[0].split(" ");if(tk.length<3||tk.length>12)return null;return{t:"build",k:"เรียงประโยค",p:s[1]||"เรียงคำให้เป็นประโยค",cls:" s",s:s[1]?"เรียงคำอังกฤษให้ตรงกับความหมาย":"แตะคำตามลำดับให้เป็นประโยคที่ถูกต้อง",tk:shuf(tk),use:[],tr:0,sent:s[0],w:tk[0],i:-1,xs:`<div class="xe">“${esc(s[0])}” ${sp(s[0])}${s[1]?"<br><b>"+s[1]+"</b>":""}</div>`}}
function mkTr(s){const r=uniq(s,SENT,3,x=>x[1]);return{k:"ประโยคนี้แปลว่าอะไร",p:s[0]+sp(s[0]),cls:" s",s:"เลือกความหมายที่ถูกต้อง",...r,i:-1,w:s[0].split(" ")[0],xs:`<div class="xe">“${esc(s[0])}” ${sp(s[0])}<br><b>${s[1]}</b></div>`}}
function fin(ok){const q=Q.qs[Q.i];q.a=1;ans(ok?1:0)}
function hint(){const q=Q.qs[Q.i];if(q.hid||Q.ans!==null)return;q.hid=pick(q.o.map((_,j)=>j).filter(j=>j!==q.a),2);quiz()}
function xbody(q){if(Q.ans!==null)return"";
  if(q.t==="match")return`<div class="mg"><div>${q.l.map(i=>`<button class="mb${q.dn.includes(i)?" dn":q.sel&&q.sel[0]==="l"&&q.sel[1]===i?" sel":""}" ${__act('mt','l',i)}>${E[V[i][0]]||""} ${esc(V[i][0])}</button>`).join("")}</div><div>${q.r.map(i=>`<button class="mb${q.dn.includes(i)?" dn":q.sel&&q.sel[0]==="r"&&q.sel[1]===i?" sel":""}" ${__act('mt','r',i)}>${V[i][1].split(";")[0]}</button>`).join("")}</div></div>`;
  if(q.t==="spell")return`<div class="slots">${q.w.split("").map((c,k)=>`<span class="sl">${q.use[k]!==undefined?q.ch[q.use[k]]:(q.hh&&k===0?"<i>"+c+"</i>":"")}</span>`).join("")}</div><div class="lts">${q.ch.map((c,k)=>`<button class="lt" ${q.use.includes(k)?"disabled":""} ${__act('spk',k)}>${c}</button>`).join("")}</div><button class="btn alt" data-act="call" data-fn="__APP_ACTS.spellPop">ลบตัวล่าสุด</button><button class="btn alt" data-act="call" data-fn="__APP_ACTS.spellHint">💡 ใบ้ตัวแรก</button>`;
  return`<div class="ans">${q.use.map(k=>`<button class="tk" ${__act('bdu',k)}>${esc(q.tk[k])}</button>`).join("")||'<span class="mute">แตะคำด้านล่างเพื่อเรียง</span>'}</div><div class="tks">${q.tk.map((x,k)=>`<button class="tk${q.use.includes(k)?" used":""}" ${__act('bd',k)}>${esc(x)}</button>`).join("")}</div><button class="btn" data-act="call" data-fn="bdc">ตรวจคำตอบ</button><button class="btn alt" data-act="call" data-fn="bdh">💡 ใบ้คำแรก</button>`}
function mt(s,i){const q=Q.qs[Q.i];if(Q.ans!==null||q.dn.includes(i))return;
  if(!q.sel||q.sel[0]===s)q.sel=[s,i];else if(q.sel[1]===i){q.dn.push(i);q.sel=null;recordWord(i,true);save();if(q.dn.length===q.L.length)return fin(q.ms<=2)}else{const wrongIndex=q.sel[0]==="l"?q.sel[1]:i;recordWord(wrongIndex,false);save();q.ms++;q.sel=null;toast("ยังไม่ใช่ ลองใหม่")}quiz()}
function spk(k){const q=Q.qs[Q.i];if(Q.ans!==null||q.use.includes(k))return;q.use.push(k);
  if(q.use.length===q.w.length){if(q.use.map(x=>q.ch[x]).join("")===q.w)return fin(true);q.tr++;if(q.tr>=3)return fin(false);toast("ยังไม่ถูก ลองใหม่ (เหลือ "+(3-q.tr)+" ครั้ง)");q.use=[]}quiz()}
function bd(k){const q=Q.qs[Q.i];if(!q.use.includes(k))q.use.push(k);quiz()}
function bdu(k){const q=Q.qs[Q.i];q.use=q.use.filter(x=>x!==k);quiz()}
function bdh(){const q=Q.qs[Q.i];q.use=[q.tk.indexOf(q.sent.split(" ")[0])];quiz()}
function bdc(){const q=Q.qs[Q.i];if(q.use.map(k=>q.tk[k]).join(" ")===q.sent)return fin(true);q.tr++;if(q.tr>=3)return fin(false);toast("ยังไม่ถูก ลองเรียงใหม่ (เหลือ "+(3-q.tr)+" ครั้ง)");q.use=[];quiz()}
function stageQs(ws){const m=[],h=[];ws.forEach((i,k)=>{m.push(hasWordPic(V[i][0])&&k%2===0?mkPic(i):mkMeaning(i,0));m.push(mkMeaning(i,1));if(spellable(i)&&k%2===0)h.push(mkSpell(i))});
  const b=ws.map(i=>{const w=V[i][0];return SENT.find(s=>new RegExp("\\b"+w+"s?\\b","i").test(s[0]))||(EX[i]?[EX[i],null]:null)}).map(mkBuild).filter(Boolean)[0];
  return[mkMatch(ws),...shuf(m).slice(0,6),...h.slice(0,2),...(b?[b]:[])]}
function startStage(L){const k=S.pg[L]||0,ws=byLv(L).slice(k*5,k*5+5);if(!ws.length){const n=PATH[PATH.indexOf(L)+1];if(n){setCur(n);toast("จบเลเวลนี้แล้ว ไปเลเวลถัดไป!")}else toast("จบทุกเลเวลแล้ว เก่งมาก!");return}
  Q={mode:"stage",L,k,ws,n:0,qs:[],i:0,ok:0,xp:0,combo:0,max:0,ans:null,res:{A:[0,0],B:[0,0],C:[0,0]},miss:[],d:0,run:0,again:`startStage('${L}')`};learn()}
function learn(){const i=Q.ws[Q.n],v=V[i],last=Q.n===Q.ws.length-1;
  $("#app").innerHTML=`<div class="qt"><button class="x" aria-label="ออก" data-act="call" data-fn="home">✕</button><div class="bar"><i style="width:${(Q.n+1)/Q.ws.length*100}%"></i></div><span class="chip">คำใหม่ ${Q.n+1}/${Q.ws.length}</span></div>
  <div class="panel u-tc"><div style="font-size:76px;line-height:1.2">${E[v[0]]||"📘"}</div><div class="big">${esc(v[0])} ${sp(v[0])}</div><p style="font-size:22px;font-weight:600;margin:6px 0">${v[1].split(";")[0]}</p>${v[2]?`<p class="mute">${v[2]} · ${TIP[p1(v)]||""}</p>`:""}${EX[i]?`<div class="xe">“${esc(EX[i])}” ${sp(EX[i])}</div>`:""}<p class="mute">คำใบ้ช่วยจำ: ขึ้นต้นด้วย “${v[0][0]}” มี ${v[0].replace(/[^a-z]/gi,"").length} ตัวอักษร</p>${LK(v[0])}</div>
  <button class="btn" ${__act('__APP_ACTS.learnNext',!!last)}>${last?"เริ่มทำแบบฝึกหัด":"ถัดไป"}</button>`}
function stageGo(){Q.qs=stageQs(Q.ws);Q.i=0;quiz()}
function setCur(l){S.cur=l;save();home()}
function play(g){STUDIO_SESSION_FINISHED=false;const L=S.cur,pool=byLv(L),f=pool.filter(i=>!mast(V[i])),P=f.length>=6?f:pool,qs=[];
  if(g==="match")for(let k=0;k<4;k++)qs.push(mkMatch(pick(P,5)));
  if(g==="pic"){const pp=P.filter(i=>hasWordPic(V[i][0]));if(pp.length<4){toast("ระดับ "+LT[L]+" มีคำศัพท์พร้อมภาพไม่พอสำหรับชุดนี้ ระบบจะไม่ลดไประดับง่ายให้อัตโนมัติ");return}pick(pp,10).forEach(i=>qs.push(mkPic(i)))}
  if(g==="spell")pick(P.filter(spellable),8).forEach(i=>qs.push(mkSpell(i)));
  if(g==="build"){let sp=[];if(L==="S"){sp=SENT;}else{const allEx=Object.values(EX).map(e=>[e,null]);if(L==="A")sp=allEx.filter(x=>{const n=x[0].split(' ').length;return n>=3&&n<=6});else if(L==="B")sp=allEx.filter(x=>{const n=x[0].split(' ').length;return n>=5&&n<=9});else sp=allEx.filter(x=>{const n=x[0].split(' ').length;return n>=7&&n<=12});if(sp.length<4)sp=allEx;}shuf(sp).map(mkBuild).filter(Boolean).slice(0,6).forEach(q=>qs.push(q))}
  if(g==="tr"){const scored=SENT.map(s=>({s,score:(String(s[0]).trim().split(/\s+/).length*1.5)+(String(s[0]).match(/,|;|:|although|whereas|unless|despite|therefore|however|which|whose|while|because/gi)||[]).length*3+(String(s[0]).match(/\b\w{8,}\b/g)||[]).length*1.2}));let pool=scored;if(L==="C"){const avg=scored.reduce((a,b)=>a+b.score,0)/Math.max(1,scored.length);pool=scored.filter(x=>x.score>=Math.max(18,avg*1.15)).sort((a,b)=>b.score-a.score).map(x=>x.s);if(pool.length<4){toast("คลังประโยคระดับยากยังมีไม่พอ จึงไม่แสดงโจทย์ง่ายปะปน");return}}else if(L==="B"){pool=scored.sort((a,b)=>b.score-a.score).slice(0,Math.max(10,Math.ceil(scored.length*.65))).map(x=>x.s)}else{pool=scored.sort((a,b)=>a.score-b.score).slice(0,Math.max(10,Math.ceil(scored.length*.65))).map(x=>x.s)}pick(pool,10).forEach(s=>qs.push(mkTr(s)))};
  if(!qs.length){toast("เลเวลนี้ยังไม่มีโจทย์แบบนี้ ลองเลือกเลเวล ‘พื้นฐาน’");return}
  Q={mode:"game",qs,i:0,ok:0,xp:0,combo:0,max:0,ans:null,res:{A:[0,0],B:[0,0],C:[0,0]},miss:[],d:0,run:0,again:`play('${g}')`};quiz()}
function pathHtml(){const L=S.cur,n=tot(L),p=pg(L),done=p>=n;
  return`<div class="hero"><div style="opacity:.85;font-size:14px">เส้นทางเรียน · เลเวล ${LT[L]}</div><h2>${done?"จบเลเวลนี้แล้ว 🎉":"ด่านที่ "+(p+1)+" จาก "+n}</h2><div class="bar"><i style="width:${p/n*100}%"></i></div><button class="btn" ${__act('startStage',String(L))}>${done?"ไปเลเวลถัดไป":p?"เรียนต่อ":"เริ่มเรียน"}</button></div>
<div class="lvs">${PATH.map(l=>`<button class="lvb${l===L?" on":""}" ${__act('setCur',String(l))}><b>${LT[l]}</b><br>${pg(l)}/${tot(l)}</button>`).join("")}</div>
<div class="panel"><h2>มินิเกม</h2><p class="mute">เบื่อก็เล่นเกม ใช้คำจากเลเวลที่เลือกอยู่</p><div class="gg">${[["match","🔗","จับคู่คำ"],["pic","🖼️","ทายจากรูป"],["spell","🔤","สะกดคำ"],["build","🧩","เรียงประโยค"],["tr","💬","ประโยคนี้แปลว่า?"],["free","♾️","เล่นไปเรื่อย ๆ"]].map(g=>`<button class="gt" ${__act('__APP_ACTS.playOrFree',g[0])}><span>${g[1]}</span>${g[2]}</button>`).join("")}</div></div>`}
function help(){const m=document.createElement("div");m.className="modal";m.onclick=e=>{if(e.target===m)m.remove()};
  const sheet=document.createElement('div');sheet.className='sheet';const title=document.createElement('h2');title.textContent='วิธีเล่น';sheet.appendChild(title);
  const items=[['เริ่มที่เลเวล ','1 พื้นฐาน'," กด ‘เริ่มเรียน’ แต่ละด่านมี 5 คำ ดูคำใหม่ก่อน แล้วทำแบบฝึกหัด"],['ตอบถูก 60% ขึ้นไปผ่านด่าน ได้ดาว ⭐ ผ่านครบแล้วค่อยขยับไปเลเวลที่ยากขึ้น'],['เบื่อก็เล่น ','มินิเกม',': จับคู่คำ ทายจากรูป สะกดคำ เรียงประโยค'],['ติดตรงไหนกด ','💡 คำใบ้',' ได้ ตอบผิดไม่เสียคะแนน แล้วจะมีคำอธิบายให้ทุกข้อ'],['อยากรู้ว่าตัวเองอยู่ระดับไหน ทำ ‘ทดสอบระดับ’ ที่หน้าหลัก']];
  const list=document.createElement('ol');items.forEach(parts=>{const li=document.createElement('li');if(parts.length===1)li.textContent=parts[0];else{li.appendChild(document.createTextNode(parts[0]));const strong=document.createElement('b');strong.textContent=parts[1];li.appendChild(strong);li.appendChild(document.createTextNode(parts[2]))}list.appendChild(li)});sheet.appendChild(list);
  const close=document.createElement('button');close.type='button';close.className='btn';close.textContent='เข้าใจแล้ว เริ่มเลย';close.addEventListener('click',()=>m.remove());sheet.appendChild(close);m.appendChild(sheet);document.body.appendChild(m)}
function dict(){$("#app").innerHTML=`<div class="qt"><button class="x" aria-label="กลับ" data-act="call" data-fn="home">✕</button><input id="dqi" class="inp" placeholder="พิมพ์คำอังกฤษหรือคำไทย" data-input-act="call" data-fn="dq" data-pass="val"></div><div id="dr"></div>`;dq("")}
function dq(s){s=s.trim().toLowerCase();const r=V.map((_,i)=>i).filter(i=>!s||V[i][0].includes(s)||V[i][1].includes(s)).slice(0,30);$("#dr").innerHTML=r.map(i=>`<button class="opt" ${__act('dd',i)}><b>${esc(V[i][0])}</b> <span class="mute">${esc(V[i][2])}</span><br>${esc(V[i][1].split(";")[0])}</button>`).join("")||'<p class="mute">ไม่พบคำนี้</p>'}
function dd(i){$("#dr").innerHTML=`<div class="fb">${explain({w:V[i][0]})}<button class="btn alt" data-act="call" data-fn="__APP_ACTS.dictBack">กลับไปรายการ</button></div>`}

// ===== English Daily TGAT1 Ultimate Practice Vault =====
const __VLT_FIELDS=["id","set","category","kind","section","prompt","context","options","answer","explanation","hint","topic","difficulty"];
const VLT_CATS=[['qr','Question–Response',10],['short','Short Conversations',10],['long','Long Conversations',10],['tc','Text Completion',15],['rc','Reading Comprehension',15]];
const VLT_STORE='engdaily_vault_v1';
let VLT_BANK=[];
let VLT_BY_ID=new Map();
let __tgat1VaultPromise=null;
/* v40.7.32: in 207 questions the correct option was the only one written differently (lower-case
   first letter, or the only one with/without a final full stop), which gave the answer away.
   Make the options typographically uniform; wording is unchanged. */
function VLT_evenOutOptionCues(q){
  const o=q&&q.options,a=q&&q.answer;if(!Array.isArray(o)||o.length!==4||!Number.isInteger(a))return;
  const s=o.map(x=>String(x)),others=[0,1,2,3].filter(i=>i!==a);
  const up=x=>/^\s*[A-Z]/.test(x),low=x=>/^\s*[a-z]/.test(x),cap=x=>x.replace(/^(\s*)([a-z])/,(m,sp,c)=>sp+c.toUpperCase());
  if(low(s[a])&&others.every(i=>up(s[i])))s[a]=cap(s[a]);
  else if(up(s[a])&&others.every(i=>low(s[i])))others.forEach(i=>{s[i]=cap(s[i])});
  const dot=x=>/[^.]\.\s*$/.test(x),bare=x=>!/[.?!…"”')]\s*$/.test(x);
  if(bare(s[a])&&others.every(i=>dot(s[i])))s[a]=s[a].replace(/\s*$/,'.');
  else if(dot(s[a])&&others.every(i=>bare(s[i])))s[a]=s[a].replace(/\.\s*$/,'');
  q.options=s;
}
function VLT_decodeVault(chunk){
  if(!chunk||!Array.isArray(chunk[0])||!Array.isArray(chunk[1]))throw new Error('Question bank chunk is malformed');
  const pool=chunk[0],packed=chunk[1];
  const bank=packed.map((row,rowIndex)=>{if(!Array.isArray(row)||row.length!==__VLT_FIELDS.length)throw new Error('Malformed question row '+rowIndex);const q={};for(let i=0;i<__VLT_FIELDS.length;i++){const v=row[i];q[__VLT_FIELDS[i]]=Array.isArray(v)?v.map(x=>pool[x]):(typeof v==='number'&&['set','answer','difficulty'].includes(__VLT_FIELDS[i])?v:pool[v]);}return q;});
  if(bank.length!==1200)throw new Error('Question bank count mismatch: '+bank.length);
  bank.forEach(VLT_evenOutOptionCues);
  VLT_BANK=bank;VLT_BY_ID=new Map(bank.map(q=>[q.id,q]));
  if(window.TGAT1DataGuards){VLT_STATE=window.TGAT1DataGuards.normalizeVltState(VLT_STATE,VLT_BANK,VLT_CATS);if(VLT_STATE.scoreScale!==100){const _cs=Object.values(VLT_STATE.completedSets||{});if(!_cs.some(r=>(r.score||0)>60||(r.best||0)>60)){for(const r of _cs){r.score=Math.round((r.score||0)*100/60);r.best=Math.round((r.best||0)*100/60)}}}VLT_STATE.scoreScale=100;VLT_save();}
  return VLT_BANK;
}
function VLT_ensureBank(){
  if(VLT_BANK.length===1200)return Promise.resolve(VLT_BANK);
  const embedded=window.__TGAT1_DATA&&window.__TGAT1_DATA.vault;
  if(embedded)return Promise.resolve(VLT_decodeVault(embedded));
  if(__tgat1VaultPromise)return __tgat1VaultPromise;
  __tgat1VaultPromise=new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src=new URL('./data-vault.js',document.baseURI).href;script.async=true;script.dataset.tgat1Vault='1';
    script.onload=()=>{try{resolve(VLT_decodeVault(window.__TGAT1_DATA&&window.__TGAT1_DATA.vault))}catch(error){__tgat1VaultPromise=null;reject(error)}};
    script.onerror=()=>{__tgat1VaultPromise=null;script.remove();reject(new Error('โหลดคลังข้อสอบไม่สำเร็จ กรุณาตรวจการเชื่อมต่อหรือแคชออฟไลน์แล้วลองใหม่'))};
    document.head.appendChild(script);
  });
  return __tgat1VaultPromise;
}
window.TGAT1LazyVault={ensure:VLT_ensureBank,get loaded(){return VLT_BANK.length===1200},get count(){return VLT_BANK.length}};
let VLT_STATE=VLT_load();
let VLT_RUN=null, VLT_TIMER=null, VLT_HINT=false;
function VLT_load(){
  const fallback={version:1,xp:0,answered:0,correct:0,streak:0,lastDay:'',completedSets:{},missed:{},mastered:{},favorites:[],history:[],dailyDone:'',badges:[],xpDay:{d:'',ids:{}}};
  try{
    const x=JSON.parse(localStorage.getItem(VLT_STORE)||'{}');if(!x||x.version!==1||!window.TGAT1DataGuards)return fallback;
    return window.TGAT1DataGuards.normalizeVltState(x,VLT_BANK,VLT_CATS);
  }catch(e){return fallback}
}
function VLT_save(){try{localStorage.setItem(VLT_STORE,JSON.stringify(VLT_STATE));}catch(e){VLT_toast('บันทึกไม่สำเร็จ พื้นที่เก็บข้อมูลอาจเต็ม กรุณาส่งออกข้อมูลสำรอง')}}
function VLT_escape(x){return htmlEsc(x)}
function VLT_shuffle(a){const r=a.slice();for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r}
function VLT_day(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function VLT_get(id){return VLT_BY_ID.get(id)||null}
function VLT_toast(s){const old=document.querySelector('.vault-toast');if(old)old.remove();const d=document.createElement('div');d.className='toast vault-toast';d.textContent=s;document.body.appendChild(d);setTimeout(()=>d.remove(),2400)}
function VLT_updateBadges(){const add=(id,yes)=>{if(yes&&!VLT_STATE.badges.includes(id))VLT_STATE.badges.push(id)};add('first',VLT_STATE.answered>=1);add('100',VLT_STATE.answered>=100);add('500',VLT_STATE.answered>=500);add('perfect',VLT_STATE.history.some(h=>h.total>=10&&h.score===h.total));add('sets5',Object.keys(VLT_STATE.completedSets).filter(k=>VLT_STATE.completedSets[k]).length>=5);add('sets20',Object.keys(VLT_STATE.completedSets).filter(k=>VLT_STATE.completedSets[k]).length>=20);add('streak3',VLT_STATE.streak>=3);}
function VLT_record(q,ok,saveNow=true){VLT_STATE.answered++;const _xd=VLT_day();if(!VLT_STATE.xpDay||typeof VLT_STATE.xpDay!=='object'||VLT_STATE.xpDay.d!==_xd||!VLT_STATE.xpDay.ids)VLT_STATE.xpDay={d:_xd,ids:{}};const _used=Number(VLT_STATE.xpDay.ids[q.id])||0,_gain=Math.max(0,Math.min(ok?8:1,8-_used));VLT_STATE.xpDay.ids[q.id]=_used+_gain;if(ok){VLT_STATE.correct++;VLT_STATE.xp+=_gain;VLT_STATE.mastered[q.id]=(VLT_STATE.mastered[q.id]||0)+1;if(VLT_STATE.mastered[q.id]>=3){delete VLT_STATE.missed[q.id];if(VLT_STATE.missedMeta)delete VLT_STATE.missedMeta[q.id];}}else{VLT_STATE.missed[q.id]=(VLT_STATE.missed[q.id]||0)+1;VLT_STATE.xp+=_gain;}const d=VLT_day(),y=new Date(Date.now()-86400000),yd=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');if(VLT_STATE.lastDay!==d){VLT_STATE.streak=VLT_STATE.lastDay===yd?VLT_STATE.streak+1:1;VLT_STATE.lastDay=d;}VLT_updateBadges();if(saveNow)VLT_save()}
function VLT_originalHome(){if(typeof window.VLT_ORIGINAL_HOME==='function')window.VLT_ORIGINAL_HOME()}
/* v40.8.0: removed an unreachable earlier declaration of VLT_open(); the later declaration below always replaced it (function hoisting). */
let VLT_HOME_TAB='sets';
/* v40.8.0: removed an unreachable earlier declaration of VLT_home(); the later declaration below always replaced it (function hoisting). */
function VLT_showSets(){if(!VLT_BANK.length){VLT_ensureBank().then(()=>VLT_showSets()).catch(e=>VLT_toast(e.message));return;}const el=document.getElementById('vaultSetsBlock');if(!el){VLT_HOME_TAB='sets';VLT_home();return;}el.innerHTML=`<div class="vault-hero"><h2>🏁 เลือกด่าน (20 ชุด)</h2><p class="vault-sub">ทุกชุดมี 60 ข้อ: Question–Response 10, Short Conversation 10, Long Conversation 10, Text Completion 15 และ Reading Comprehension 15</p><div class="vault-sets">${Array.from({length:20},(_,i)=>{const n=i+1,rec=VLT_STATE.completedSets[n],rawScore=rec&&rec.score!=null?Number(rec.score):NaN,score=Number.isFinite(rawScore)?`${Math.max(0,Math.min(100,Math.trunc(rawScore)))}/100`:'ยังไม่เล่น';return `<button class="vault-set${rec?' done':''}" ${__act('VLT_startMock',n)}><b>${rec?'✅':'🎯'} ชุดที่ ${n}</b><small>${score}</small><small>${rec?'ทำซ้ำเพื่อพัฒนาคะแนน':'60 ข้อ · 60 นาที'}</small></button>`}).join('')}</div><div class="vault-actions"><button class="vault-btn alt" data-act="call" data-fn="VLT_home">ย่อรายการชุด</button></div></div>`;el.scrollIntoView({behavior:'smooth',block:'start'})}
function VLT_startMock(setNo){if(!VLT_BANK.length){VLT_ensureBank().then(()=>VLT_startMock(setNo)).catch(e=>VLT_toast(e.message));return;}const pool=VLT_BANK.filter(q=>q.set===setNo);const partOrder={qr:0,short:1,long:2,tc:3,rc:4};const ordered=pool.slice().sort((a,b)=>(partOrder[a.category]??9)-(partOrder[b.category]??9)||Number((a.id.match(/Q(\d+)$/)||[])[1]||0)-Number((b.id.match(/Q(\d+)$/)||[])[1]||0));const finalQs=ordered.map(q=>{const oo=VLT_shuffle(q.options.map((t,i)=>({t,ok:i===q.answer})));return {...q,options:oo.map(x=>x.t),answer:oo.findIndex(x=>x.ok),userAnswer:null}});
 VLT_begin({mode:'mock',setNo,qs:finalQs,index:0,answers:{},started:Date.now(),deadline:Date.now()+3600000,seconds:3600,score:0,combo:0,reviewOn:false});}
function VLT_startCategory(cat){if(!VLT_BANK.length){VLT_ensureBank().then(()=>VLT_startCategory(cat)).catch(e=>VLT_toast(e.message));return;}let pool=VLT_BANK.filter(q=>q.category===cat);let qs=VLT_shuffle(pool).slice(0,10);VLT_begin({mode:'practice',label:VLT_CATS.find(x=>x[0]===cat)[1],qs:qs.map(q=>({...q,userAnswer:null})),index:0,answers:{},score:0,combo:0,reviewOn:false});}
function VLT_startQuick(){if(!VLT_BANK.length){VLT_ensureBank().then(()=>VLT_startQuick()).catch(e=>VLT_toast(e.message));return;}const qs=VLT_mixPool(10);VLT_begin({mode:'practice',label:'สุ่ม 10 ข้อ',qs:qs.map(q=>({...q,userAnswer:null})),index:0,answers:{},score:0,combo:0,reviewOn:false});}
function VLT_startDaily(){if(!VLT_BANK.length){VLT_ensureBank().then(()=>VLT_startDaily()).catch(e=>VLT_toast(e.message));return;}const qs=VLT_dailyPool();VLT_begin({mode:'daily',label:'ภารกิจประจำวัน',qs:qs.map(q=>({...q,userAnswer:null})),index:0,answers:{},score:0,combo:0,reviewOn:false});}
function VLT_dailyPool(){const out=[];for(const [cat] of VLT_CATS){const pool=VLT_shuffle(VLT_BANK.filter(q=>q.category===cat));out.push(...pool.slice(0,cat==='tc'||cat==='rc'?2:2));}return VLT_shuffle(out).slice(0,10)}
function VLT_mixPool(n){return VLT_shuffle(VLT_BANK).slice(0,n)}
function VLT_startReview(){if(!VLT_BANK.length){VLT_ensureBank().then(()=>VLT_startReview()).catch(e=>VLT_toast(e.message));return;}const ids=Object.keys(VLT_STATE.missed).filter(id=>VLT_STATE.missed[id]>0);if(!ids.length){VLT_toast('ยังไม่มีข้อที่ตอบผิด ลองทำชุดฝึกก่อนนะ');return}const qs=VLT_shuffle(ids.map(VLT_get).filter(Boolean)).slice(0,20);VLT_begin({mode:'practice',label:'แก้มือข้อที่เคยผิด',qs:qs.map(q=>({...q,userAnswer:null})),index:0,answers:{},score:0,combo:0,reviewOn:true});}
function VLT_startFavorites(){if(!VLT_BANK.length){VLT_ensureBank().then(()=>VLT_startFavorites()).catch(e=>VLT_toast(e.message));return;}const qs=VLT_STATE.favorites.map(VLT_get).filter(Boolean);if(!qs.length){VLT_toast('กด 💖 ระหว่างทำข้อสอบเพื่อเก็บข้อโปรดก่อนนะ');return}VLT_begin({mode:'practice',label:'ข้อโปรดของฉัน',qs:VLT_shuffle(qs).map(q=>({...q,userAnswer:null})),index:0,answers:{},score:0,combo:0,reviewOn:false});}
function VLT_startSprint(){if(!VLT_BANK.length){VLT_ensureBank().then(()=>VLT_startSprint()).catch(e=>VLT_toast(e.message));return;}const sprintPool=(window.TGAT1CoreLogic&&typeof TGAT1CoreLogic.filterSprintPool==='function')?TGAT1CoreLogic.filterSprintPool(VLT_BANK):VLT_BANK;VLT_begin({mode:'sprint',label:'สปรินต์ 90 วินาที',qs:VLT_shuffle(sprintPool).map(q=>({...q,userAnswer:null})),index:0,answers:{},score:0,combo:0,deadline:Date.now()+90000,seconds:90,reviewOn:false});}
/* v48.38.0: ป้ายปุ่มต้องตรงกับจำนวนข้อที่ผู้ใช้จะได้จริง (VLT_startCategory ตัดที่ 10) */
function vltPracticeCount(cat){try{return Math.min(10,(VLT_BANK||[]).filter(q=>q.category===cat).length)}catch(_){return 10}}
function VLT_optShuf(q){if(!q||q._os)return q;const o=q.options,k=q.answer;if(!Array.isArray(o)||o.length!==4||!Number.isInteger(k)||k<0||k>3)return q;const p=o.map((t,i)=>({t,c:i===k}));for(let i=p.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[p[i],p[j]]=[p[j],p[i]]}return {...q,options:p.map(x=>x.t),answer:p.findIndex(x=>x.c),_os:1}}
function VLT_begin(run){if(run&&run.mode!=='mock'&&Array.isArray(run.qs)&&!run._os&&!run.index&&!(run.answers&&Object.keys(run.answers).length)){run.qs=run.qs.map(VLT_optShuf);run._os=1}VLT_stopTimer();VLT_RESULT=null;VLT_SHOW_ALL=false;VLT_RUN=run;VLT_HINT=false;try{window.dispatchEvent(new CustomEvent('tgat1:vlt-begin',{detail:{mode:run&&run.mode||'',seconds:run&&run.seconds||0}}))}catch(_){}if(run.mode==='mock'||run.mode==='sprint')VLT_startTimer();VLT_renderQuiz();if(typeof VLT_dockSync==='function')VLT_dockSync()}
function VLT_stopTimer(){if(VLT_TIMER){clearInterval(VLT_TIMER);VLT_TIMER=null}}
function VLT_startTimer(){VLT_stopTimer();VLT_TIMER=setInterval(()=>{if(!VLT_RUN||!VLT_RUN.deadline)return;const left=Math.max(0,Math.ceil((VLT_RUN.deadline-Date.now())/1000));VLT_RUN.seconds=left;const el=document.getElementById('vltClock');if(el)el.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');if(left<=0){VLT_stopTimer();if(VLT_RUN.mode==='sprint')VLT_finish(true);else VLT_finish(true)};if(typeof VLT_dockUpdate==='function')VLT_dockUpdate()},500)}
function VLT_current(){return VLT_RUN&&VLT_RUN.qs[VLT_RUN.index]}
function VLT_getRun(){return typeof VLT_RUN!=='undefined'?VLT_RUN:null}
function VLT_renderContext(q){if(!q.context)return '';let x=VLT_escape(q.context);x=x.replace(/\((\d+)\)\s*_+/g,'<b class="vault-pill">($1) ____</b>');
 /* v48.38.6 — ปุ่มฟังเสียงระดับบทอ่าน: 1 ปุ่มต่อบทความ (เดิมตัวสแกน 2 ชั้นแทรก 9 ปุ่มรายประโยคซ้อนกัน)
    ใช้เสียงอ่านทั้งบท ไม่ใช่รายประโยค เพื่อลดความรกและกันการซ้อน */
 const plain=String(q.context||'').replace(/\s+/g,' ').trim();
 const player=plain?`<button type="button" class="vault-passage-audio" data-tgat-audio-text="${VLT_escape(plain).slice(0,1200)}" aria-label="ฟังเสียงบทอ่านทั้งหมด" title="ฟังเสียงบทอ่านทั้งหมด"><span aria-hidden="true">🔊</span> ฟังทั้งบท</button>`:'';
 return `<div class="vault-context">${player}${x}</div>`}

// ===== v11 answer review: explain the clue and the principle behind eliminating distractors =====
function VLT_contextClue(q){
 const ctx=String(q.context||'');
 if(q.category==='tc'){
  const m=String(q.prompt||'').match(/blank\s*\((\d+)\)/i);const n=m?m[1]:'';
  if(n){const re=new RegExp('[^.!?]*\\('+n+'\\)\\s*_+[^.!?]*[.!?]?','i');const hit=ctx.match(re);if(hit){return {title:'ประโยคเมื่อเติมคำตอบ',text:hit[0].replace(new RegExp('\\('+n+'\\)\\s*_+'),q.options[q.answer])};}}
 }
 if(q.category==='rc'){
  const pm=String(q.prompt||'');
  const vm=pm.match(/[‘'\"]([^’'\"]+)[’'\"]/);
  if(vm){const w=vm[1].replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const re=new RegExp('[^.!?]*'+w+'[^.!?]*[.!?]?','i');const hit=ctx.match(re);if(hit)return {title:'หลักฐานจากบริบทของคำ',text:hit[0]};}
  if(/what did .* do first|what did the group do first/i.test(pm)){const hit=ctx.match(/First,?[^.!?]*[.!?]?/i);if(hit)return {title:'หลักฐานในบทอ่าน',text:hit[0]};}
  if(/mainly about|central idea|main idea/i.test(pm)){const a=ctx.match(/^[^.!?]+[.!?]?/);const b=ctx.match(/[^.!?]+[.!?]?\s*$/);return {title:'อ่านภาพรวมทั้งบท',text:'ประโยคเปิด: '+(a?a[0].trim():'')+'\nบทสรุป: '+(b?b[0].trim():'')};}
  if(/infer|inferred|follows logically/i.test(pm)){const b=ctx.match(/[^.!?]+[.!?]?\s*$/);return {title:'หลักฐานสำหรับการอนุมาน',text:b?b[0].trim():'ใช้ข้อมูลหลายประโยคประกอบกัน และอย่าสรุปเกินกว่าที่บทอ่านรองรับ'};}
  if(/why/i.test(pm)){const m=ctx.match(/[^.!?]*(?:because|so that|in order to|to see|to check|to ensure)[^.!?]*[.!?]?/i);if(m)return {title:'ข้อความที่ช่วยตอบคำถาม',text:m[0]};}
 }
 if(q.category==='qr'){
  const p=String(q.prompt||'').replace(/^Q:\s*/i,'');let clue='';
  if(/^How often\b/i.test(p))clue='ถามความถี่ → มองหาคำบอกความถี่ เช่น once a week, every day, twice a month';
  else if(/^How long\b/i.test(p))clue=/will it take|does it take|have you|has .* been/i.test(p)?'ถามระยะเวลา → ตอบเป็นช่วงเวลาหรือระยะเวลาที่ใช้ เช่น ten minutes, for two years, since June':'ถามความยาว/ระยะเวลา → ตรวจว่าต้องการความยาวหรือเวลาที่ใช้';
  else if(/^(When|What time)\b/i.test(p))clue='ถามเวลา/วัน → ตอบเวลาที่เริ่มหรือวันนัด ไม่ใช่สถานที่หรือความถี่';
  else if(/^Where\b/i.test(p))clue='ถามสถานที่ → ตอบตำแหน่งหรือสถานที่';
  else if(/^Why\b/i.test(p))clue='ถามเหตุผล → ตอบสาเหตุหรือเหตุผลที่ทำให้เกิดเหตุการณ์';
  else if(/^How many\b/i.test(p))clue='ถามจำนวนของสิ่งที่นับได้ → ตอบเป็นจำนวน';
  else if(/^How much\b/i.test(p))clue='ถามปริมาณหรือราคา → ตอบจำนวน/ราคาให้ตรงบริบท';
  else if(/^Who\b/i.test(p))clue='ถามบุคคล → ระบุคนหรือกลุ่มคน';
  else if(/Would you mind/i.test(p))clue='เป็นคำขอร้องสุภาพ; “Not at all” หมายถึงยินดี/ไม่รังเกียจที่จะช่วย';
  else if(/Could you|Would you|Can you/i.test(p))clue='เป็นคำขอร้อง → ตอบรับหรือปฏิเสธอย่างสุภาพ และให้ตรงกับสิ่งที่ขอ';
  else if(/Why don.t we|How about|Shall we/i.test(p))clue='เป็นการเสนอแนะ → ตอบรับ/ปฏิเสธข้อเสนออย่างเป็นธรรมชาติ';
  else if(/What do you think/i.test(p))clue='ถามความคิดเห็น → ตอบด้วยความเห็นหรือการประเมิน';
  else if(/What should/i.test(p))clue='ถามคำแนะนำ → เสนอขั้นตอนที่เหมาะกับสถานการณ์';
  else if(/I.m sorry|sorry/i.test(p))clue='อีกฝ่ายกำลังขอโทษ → ตอบรับคำขอโทษหรือบอกว่าไม่เป็นไร';
  else if(/Thank you/i.test(p))clue='อีกฝ่ายขอบคุณ → ตอบรับคำขอบคุณ เช่น You’re welcome';
  if(clue)return {title:'หน้าที่ของคำถาม',text:clue};
 }
 if(q.category==='short'||q.category==='long'){
  const a=String(q.options[q.answer]||'');
  if(a&&ctx.toLowerCase().includes(a.toLowerCase())){const at=ctx.toLowerCase().indexOf(a.toLowerCase());return {title:'หลักฐานจากบทสนทนา',text:ctx.slice(Math.max(0,at-90),Math.min(ctx.length,at+a.length+100)).trim()};}
  const lines=ctx.split(/\n/).map(x=>x.trim()).filter(Boolean);const k=lines.findIndex(x=>/\(\d+\)\s*_+/.test(x));
  if(k>=0)return {title:'จุดเชื่อมของบทสนทนา',text:lines.slice(Math.max(0,k-1),Math.min(lines.length,k+2)).join('\n')};
  return {title:'วิธีตรวจความต่อเนื่อง',text:'อ่านประโยคก่อนช่องว่างและประโยคถัดไปพร้อมกัน ตรวจว่าคำตอบรับข้อมูลเดิม ตอบคำถามที่ค้างอยู่ และไม่เปลี่ยนหัวข้อโดยไม่มีเหตุผล'};
 }
 return null;
}
function VLT_distractorRule(q){
 if(q.category==='qr')return 'ตัวเลือกอื่นไม่ตอบชนิดข้อมูลหรือเจตนาที่คำถามเรียกหา เช่น ถามสถานที่แต่ตอบเวลา หรือถามความถี่แต่ตอบระยะเวลา';
 if(q.category==='short'||q.category==='long')return 'ตัวเลือกอื่นไม่เชื่อมกับคำพูดก่อนหน้า/หลังช่องว่าง หรือไม่ตอบเจตนาของผู้พูดในสถานการณ์นั้น';
 if(q.category==='tc')return 'เมื่อนำไปเติมในประโยคแล้วจะไม่ลงตัวด้านชนิดคำ โครงสร้างไวยากรณ์ คำเชื่อม การใช้ร่วมกันของคำ (collocation) หรือความหมาย';
 const p=String(q.prompt||'');
 if(/word .*closest in meaning|closest in meaning/i.test(p))return 'ตัวเลือกอื่นไม่ใช่ความหมายที่เข้ากับคำนี้ในประโยคที่ปรากฏ ต้องเลือกความหมายตามบริบท ไม่ใช่ความหมายอื่นของคำ';
 if(/mainly about|central idea|main idea/i.test(p))return 'ตัวเลือกอื่นอาจแคบเกินไป กล่าวเกินหลักฐาน ขัดกับข้อจำกัดที่ผู้เขียนระบุ หรือไม่ใช่หัวข้อของบทอ่าน';
 if(/infer|inferred|follows logically/i.test(p))return 'ตัวเลือกอื่นสรุปเกินข้อมูล ขัดกับบทอ่าน หรือไม่มีหลักฐานเพียงพอให้อนุมาน';
 return 'ตัวเลือกอื่นไม่มีข้อความรองรับโดยตรงในบทอ่าน หรือขัดกับรายละเอียดที่ระบุ';
}
function VLT_explainPanel(q){
 const clue=VLT_contextClue(q),wrong=q.options.map((t,j)=>({t,j})).filter(x=>x.j!==q.answer);
 const clueHtml=clue?`<div class="vault-evidence"><b>${VLT_escape(clue.title)}</b><div>${VLT_escape(clue.text).replace(/\n/g,'<br>')}</div></div>`:'';
 const opts=wrong.map(x=>`<span class="vault-distractor"><b>${'ABCD'[x.j]}.</b> ${VLT_escape(x.t)}</span>`).join('');
 return `<div class="vault-feedback-detail"><div class="vault-review-rule"><b>หลักคิดที่ใช้ตัดตัวลวง</b><p>${VLT_escape(VLT_distractorRule(q))}</p>${opts?`<div class="vault-distractors">${opts}</div>`:''}</div>${clueHtml}</div>`;
}

function VLT_renderQuiz(){const r=VLT_RUN;if(!r)return VLT_home();if(r.index>=r.qs.length){VLT_finish();return;}const q=r.qs[r.index],ans=r.answers[q.id],answered=Number.isInteger(ans),isMock=r.mode==='mock',isSprint=r.mode==='sprint',modeName=isMock?`จำลองสอบ · ชุด ${r.setNo}`:isSprint?'สปรินต์ 90 วินาที':r.label||'ฝึก 10 ข้อ';
 const progress=isSprint?Math.min(100,(r.index%20+1)/20*100):(r.index+1)/r.qs.length*100;
 const cats=VLT_CATS.find(c=>c[0]===q.category);const choiceHtml=q.options.map((t,j)=>{let cl='';if(answered&&isMock&&ans===j)cl=' selected';if(answered&&!isMock){if(j===q.answer)cl=' correct';else if(j===ans)cl=' wrong';}return `<button class="vault-option${cl}" ${answered&&!isMock?'disabled':''} ${__act('VLT_answer',j)}><span class="letter">${'ABCD'[j]}</span><span>${VLT_escape(t)}</span></button>`}).join('');
 const feedback=answered&&!isMock?`<div class="vault-feedback${ans===q.answer?'':' bad'}"><b>${ans===q.answer?'✅ ถูกต้อง! เยี่ยมมาก':'💡 ยังไม่ถูก ไม่เป็นไรนะ'}</b><div class="u-mt-5">คำตอบที่ถูก: <b>${VLT_escape(q.options[q.answer])}</b></div><div class="u-mt-7">${VLT_escape(typeof VLT_learningExplanation==='function'?VLT_learningExplanation(q):q.explanation)}</div>${VLT_explainPanel(q)}</div>`:'';
 const hintText=typeof VLT_hintText==='function'?VLT_hintText(q):q.hint;const hint=VLT_HINT?`<div class="vault-feedback"><b>💡 คำใบ้</b><div>${VLT_escape(hintText||'ลองอ่านคำถามและบริบทอีกครั้ง แล้วหาข้อมูลที่โจทย์ต้องการ')}</div></div>`:'';
 const qLabel=isSprint?`ข้อที่ ${r.index+1}`:`ข้อ ${r.index+1}/${r.qs.length}`;
 document.getElementById('app').innerHTML=`<div class="vault-view"><div class="vault-head"><div><div class="vault-pill">${VLT_escape(modeName)}</div><h1 class="vault-title u-mt-9">${VLT_escape(qLabel)}</h1><p class="vault-sub">${VLT_escape(q.kind)} · ${VLT_escape(q.topic||'English practice')} · ${q.difficulty===1?'🌱 พื้นฐาน':q.difficulty===2?'⚡ ปานกลาง':'🔥 ท้าทาย'}</p></div><button class="vault-back" data-act="call" data-fn="VLT_exit" aria-label="ออกจากชุดข้อสอบ">✕ ออก</button></div>
 <div class="vault-quizhead"><div class="vault-progress"><span style="width:${progress}%"></span></div><span class="vault-chip">${isMock||isSprint?'⏱️':'⭐ '+VLT_STATE.xp}</span>${isMock||isSprint?`<span class="vault-chip" id="vltClock">${String(Math.floor((r.seconds||3600)/60)).padStart(2,'0')}:${String((r.seconds||3600)%60).padStart(2,'0')}</span>`:`<span class="vault-chip">🔥 ${r.combo||0}</span>`}</div>
 <div class="vault-qcard"><div class="vault-muted">${VLT_escape(cats?cats[1]:q.section)} · ${VLT_escape(q.section)}</div>${VLT_renderContext(q)}<div class="vault-prompt">${VLT_escape(q.prompt)}</div><div>${choiceHtml}</div>${hint}${feedback}
 <div class="vault-bottom"><div class="right">${isMock?'<button class="vault-btn alt" data-act="call" data-fn="VLT_toggleFlag">'+(r.flagged&&r.flagged[r.index]?'★ ปักหมุดแล้ว':'☆ ปักหมุดข้อนี้')+'</button>':'<button class="vault-btn alt" data-act="call" data-fn="VLT_hintToggle">💡 คำใบ้</button>'}<button class="vault-btn alt" ${__act('VLT_toggleFavorite',String(q.id))}>${VLT_STATE.favorites.includes(q.id)?'💖 บันทึกแล้ว':'♡ เก็บข้อโปรด'}</button></div><div class="right">${isMock?`<button class="vault-btn alt" data-act="call" data-fn="VLT_prev" ${r.index===0?'disabled':''}>← ก่อนหน้า</button><button class="vault-btn alt vlt-submit-btn" data-act="call" data-fn="VLT_submitMock">📮 ส่งข้อสอบ</button>`:''}<button class="vault-btn" data-act="call" data-fn="VLT_next" ${!isMock&&!answered?'disabled':''}>${isMock&&r.index===r.qs.length-1?'ส่งข้อสอบ →':r.index===r.qs.length-1&&!isSprint?'ดูผล 🎉':isMock?'ข้อต่อไป →':'ถัดไป →'}</button></div></div>
 ${isMock?`<div class="vault-qmap">${r.qs.map((z,i)=>`<button class="${Number.isInteger(r.answers[z.id])?'done ':''}${r.flagged&&r.flagged[i]?'flagged ':''}${i===r.index?'current':''}" ${__act('VLT_goto',i)}>${i+1}</button>`).join('')}</div><p class="vault-muted">ตอบแล้ว ${Object.keys(r.answers).length}/60 ข้อ · แตะเลขข้อเพื่อข้ามหรือกลับมาแก้ได้</p>`:''}</div>
 ${!isMock?`<p class="vault-muted">เลือกคำตอบแล้วจะเห็นเหตุผลทันที ชุดฝึกนี้ช่วยเรียนรู้ ไม่ต้องกลัวตอบผิด</p>`:''}</div>`;
 if(typeof VLT_dockUpdate==='function')VLT_dockUpdate();
 if(window.TGAT1Island&&typeof TGAT1Island.sync==='function')TGAT1Island.sync();
}
function VLT_toggleFlag(){const r=VLT_RUN;if(!r||r.mode!=='mock')return;r.flagged=r.flagged||{};if(r.flagged[r.index])delete r.flagged[r.index];else r.flagged[r.index]=true;VLT_renderQuiz()}
function VLT_hintToggle(){if(VLT_RUN&&VLT_RUN.mode==='mock'){VLT_HINT=false;return}VLT_HINT=!VLT_HINT;VLT_renderQuiz()}
function VLT_answer(j){const r=VLT_RUN;if(!r)return;const q=VLT_current();if(!q)return;if(r.mode==='mock'){r.answers[q.id]=j;VLT_renderQuiz();return;}if(Number.isInteger(r.answers[q.id]))return;r.answers[q.id]=j;const ok=j===q.answer;if(ok){r.score++;r.combo=(r.combo||0)+1;}else r.combo=0;VLT_record(q,ok);VLT_renderQuiz()}
function VLT_prev(){if(!VLT_RUN||VLT_RUN.mode!=='mock')return;VLT_RUN.index=Math.max(0,VLT_RUN.index-1);VLT_HINT=false;VLT_renderQuiz()}
function VLT_goto(i){if(!VLT_RUN||VLT_RUN.mode!=='mock')return;VLT_RUN.index=Math.max(0,Math.min(VLT_RUN.qs.length-1,i));VLT_HINT=false;VLT_renderQuiz()}
/* v48.35.0 — กันแตะเบิ้ล: บนแท็บเล็ต/มือถือ การแตะ 'ถัดไป' สองครั้งติด (หรือ triple-tap) เคยข้ามข้อ
   ไป 2–3 ข้อโดยผู้ใช้ไม่ได้ตอบ วัดจริงที่ 800px: 3 คลิกใน 0ms -> index 0 กระโดดไป 3
   หน่วง 260ms: ยังรู้สึกทันทีสำหรับคนปกติ แต่ตัดการข้ามข้อจากนิ้วสั่น */
let __vltNextAt=0;
/* v48.38.5 — แถบส่งข้อสอบติดล่างจอ: ทำให้ "ส่งข้อสอบ" แตะได้จากทุกข้อ
   โดยไม่ต้องเลื่อนผ่านการ์ดข้อสอบที่สูง 1,400–2,600px
   ข้อควรระวังที่จัดการแล้ว:
   - วัดความสูง header/nav จริงแล้วเขียนลง CSS variable (ไม่ hardcode)
   - ถ้าเปิดคีย์บอร์ด (.tg-keyboard-open) nav ถูกซ่อน → ยุบ nav offset เป็น 0
   - ซ่อนแถบเมื่อไม่ใช่โหมดจำลองสอบ / ไม่มี VLT_RUN / หน้าถูกซ่อน */
let __vltDockEl=null,__vltDockClock=null;
function VLT_dockEl(){
  if(__vltDockEl&&__vltDockEl.isConnected)return __vltDockEl;
  const d=document.createElement('div');
  d.className='vlt-dock';
  d.id='vltDock';
  d.innerHTML='<div class="vlt-dock-card"><div class="vlt-dock-info"><b id="vltDockCount">ตอบแล้ว 0/60</b><small id="vltDockTime">60:00</small></div><button type="button" class="vlt-dock-btn" data-act="call" data-fn="VLT_submitMock">ส่งข้อสอบ</button></div>';
  document.body.appendChild(d);
  __vltDockEl=d;
  return d;
}
function VLT_dockMeasure(){
  try{
    const rs=document.documentElement.style;
    const head=document.querySelector('.studio-header');
    const tgWrap=document.querySelector('#tgDock .tg-dockwrap');
    const nav=document.querySelector('.studio-mobile-nav');
    const headH=head&&getComputedStyle(head).position!=='static'?Math.round(head.getBoundingClientRect().height)+8:12;
    const kbd=document.body.classList.contains('tg-keyboard-open');
    const tgVis=tgWrap&&getComputedStyle(tgWrap).display!=='none'&&!kbd&&tgWrap.getBoundingClientRect().height>0;
    let navH=8;
    if(tgVis){
      navH=Math.max(8,Math.round(window.innerHeight-tgWrap.getBoundingClientRect().top+10));
    }else if(nav&&getComputedStyle(nav).display!=='none'&&!kbd){
      navH=Math.round(nav.getBoundingClientRect().height)+8;
    }
    rs.setProperty('--vlt-head-h',headH+'px');
    rs.setProperty('--vlt-nav-h',navH+'px');
  }catch(_){/* ใช้ค่า fallback ใน CSS */}
}
if(!window.__vltDockResizeBound){
  window.__vltDockResizeBound=true;
  window.addEventListener('resize',()=>{if(typeof VLT_RUN!=='undefined'&&VLT_RUN&&VLT_RUN.mode==='mock')VLT_dockMeasure()},{passive:true});
}
function VLT_dockSync(){
  const r=(typeof VLT_RUN!=='undefined'?VLT_RUN:null);
  const on=!!(r&&r.mode==='mock');
  const d=VLT_dockEl();
  d.classList.toggle('is-on',on);
  if(!on)return;
  VLT_dockMeasure();
  VLT_dockUpdate();
}
function VLT_dockUpdate(){
  const r=(typeof VLT_RUN!=='undefined'?VLT_RUN:null);
  const d=__vltDockEl;
  if(!d||!d.classList.contains('is-on')||!r)return;
  const c=document.getElementById('vltDockCount');
  const t=document.getElementById('vltDockTime');
  if(c){
    const answered=r.qs.filter(q=>Number.isInteger(r.answers[q.id])).length;
    c.textContent='ตอบแล้ว '+answered+'/'+r.qs.length;
  }
  if(t){
    const left=Math.max(0,Math.ceil((Number(r.deadline||0)-Date.now())/1000));
    t.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
  }
}
function VLT_submitMock(){/* ปุ่ม "ส่งข้อสอบ" ที่เห็นได้ตลอด ไม่ต้องรอถึงข้อ 60 */const r=VLT_RUN;if(!r||r.mode!=='mock')return;if(r._finishing)return;r._finishing=true;const miss=r.qs.filter(z=>!Number.isInteger(r.answers[z.id])).length;r._finishing=false;VLT_confirmFinish(miss)}
function VLT_next(){const r=VLT_RUN;if(!r)return;const _t=Date.now();if(_t-__vltNextAt<260)return;__vltNextAt=_t;const q=VLT_current();if(r.mode==='mock'){if(r.index<r.qs.length-1){r.index++;VLT_HINT=false;VLT_renderQuiz();return;}const miss=r.qs.filter(z=>!Number.isInteger(r.answers[z.id])).length;VLT_confirmFinish(miss);return;}
 if(r.mode==='sprint'){if(Date.now()>=r.deadline){VLT_finish(true);return;}r.index++;if(r.index>=r.qs.length)r.index=0;VLT_HINT=false;VLT_renderQuiz();return;}
 if(r.index<r.qs.length-1){r.index++;VLT_HINT=false;VLT_renderQuiz();}else VLT_finish();}
function VLT_exit(){
  if(!VLT_RUN)return;
  const prev=VLT_RUN;                      // เก็บรอบเดิมไว้ให้ "เลิกทำ" กลับมาได้
  if(prev.mode==='mock'){                  // สอบจำลอง = ยังไม่ส่งข้อสอบ ห้ามออกเงียบ ๆ
    TGConfirm('ออกจากชุดจำลองหรือไม่? คะแนนจะบันทึกเมื่อส่งข้อสอบเท่านั้น').then(ok=>{if(ok){VLT_stopTimer();VLT_RUN=null;if(window.TGAT1Island&&typeof TGAT1Island.sync==='function')TGAT1Island.sync();VLT_home()}});
    return;
  }
  VLT_stopTimer();VLT_RUN=null;if(typeof VLT_dockSync==='function')VLT_dockSync();if(window.TGAT1Island&&typeof TGAT1Island.sync==='function')TGAT1Island.sync();VLT_home();
  studioUndoToast('ออกจากรอบฝึกแล้ว · คำตอบถูกบันทึกไว้',()=>{VLT_RUN=prev;VLT_renderQuiz()});
}
function VLT_finish(auto=false){let rawCorrectTotal=null;const r=VLT_RUN;if(!r)return;VLT_stopTimer();const isMock=r.mode==='mock',isSprint=r.mode==='sprint';let total=0,score=0,scored=[];
 if(isMock){const rawCorrect=r.qs.filter(q=>r.answers[q.id]===q.answer).length;let _rawTotal=r.qs.length;const speaking=r.qs.filter(q=>['qr','short','long'].includes(q.category));const reading=r.qs.filter(q=>['tc','rc'].includes(q.category));const spOK=speaking.filter(q=>r.answers[q.id]===q.answer).length;const rdOK=reading.filter(q=>r.answers[q.id]===q.answer).length;/* v48.29.0 (B-3) — เดิมเก็บแต่คะแนน TGAT (เต็ม 100 คิดจาก 50 speaking + 50 reading)
   ทำให้ผู้ใช้เห็น 40/60 ตอนสอบ แต่เห็น 67/100 ในประวัติ แล้วคิดว่าระบบเพี้ยน
   ไม่ใช่เพี้ยน — เป็นคนละหน่วย. เก็บทั้งสองหน่วยเพื่อให้ตรวจย้อนกลับได้เสมอ */
score=Math.round((speaking.length?spOK/speaking.length*50:0)+(reading.length?rdOK/reading.length*50:0));total=100;rawCorrectTotal={correct:rawCorrect,total:_rawTotal};
scored=r.qs.map(q=>({...q,userAnswer:r.answers[q.id]}));for(const q of r.qs){const answered=Number.isInteger(r.answers[q.id]);if(answered){const ok=r.answers[q.id]===q.answer;VLT_record(q,ok,false);}else{VLT_STATE.missed[q.id]=(VLT_STATE.missed[q.id]||0)+1;if(typeof window.STUDIO_SNAPSHOT_MISSED==='function')window.STUDIO_SNAPSHOT_MISSED(q);}}if(Number(r.setNo)>=1&&Number(r.setNo)<=20){const prev=VLT_STATE.completedSets[r.setNo];VLT_STATE.completedSets[r.setNo]={score,attempts:(prev&&prev.attempts||0)+1,best:Math.max(score,prev&&prev.best||0),date:VLT_day(),...(rawCorrectTotal?{rawCorrect:rawCorrectTotal.correct,rawTotal:rawCorrectTotal.total}:{})};}VLT_STATE.scoreScale=100;VLT_STATE.xp+=score;}
 else{total=Object.keys(r.answers).length;score=isSprint?r.score:r.score;scored=r.qs.slice(0,Math.min(r.index+1,r.qs.length)).filter(q=>Number.isInteger(r.answers[q.id])).map(q=>({...q,userAnswer:r.answers[q.id]}));if(r.mode==='daily')VLT_STATE.dailyDone=VLT_day();VLT_STATE.xp+=r.mode==='daily'?20:isSprint?Math.max(5,score*2):5;}
 VLT_STATE.history.push({mode:r.mode,setNo:r.setNo||null,score,total,at:new Date().toISOString(),rawScore:isMock?scored.filter(q=>q.userAnswer===q.answer).length:null,categories:isMock?VLT_CATS.map(c=>({cat:c[0],total:r.qs.filter(q=>q.category===c[0]).length,score:r.qs.filter(q=>q.category===c[0]&&r.answers[q.id]===q.answer).length})):[]});VLT_STATE.history=VLT_STATE.history.slice(-80);VLT_updateBadges();VLT_save();VLT_RUN=null;if(window.TGAT1Island&&typeof TGAT1Island.sync==='function')TGAT1Island.sync();VLT_RESULT={mode:r.mode,score,total,scored,auto,setNo:r.setNo||null};VLT_renderResult();}
let VLT_RESULT=null;
function VLT_renderResult(){const r=VLT_RESULT;if(!r)return VLT_home();if(typeof VLT_dockSync==='function')VLT_dockSync();const pct=r.total?Math.round(r.score/r.total*100):0;const msg=pct>=90?'เทพมาก! สมควรรับมง 👑':pct>=75?'เก่งมาก อีกนิดเดียวก็แน่นแล้ว 🌟':pct>=50?'กำลังมาถูกทาง ฝึกจุดที่พลาดต่อได้เลย 💪':'ไม่เป็นไร ทุกข้อที่พลาดคือโอกาสเรียนรู้ 🌱';const wrong=r.scored.filter(q=>q.userAnswer!==q.answer);const completedSets=Object.keys(VLT_STATE.completedSets).filter(k=>VLT_STATE.completedSets[k]).length;
 const catResults=r.mode==='mock'?`<div class="vault-grid u-mt-14">${VLT_CATS.map(c=>{const qs=r.scored.filter(q=>q.category===c[0]),n=qs.filter(q=>q.userAnswer===q.answer).length;return `<div class="vault-stat"><b>${c[1]}</b><div class="num">${n}/${qs.length}</div><div class="vault-progress"><span style="width:${qs.length?n/qs.length*100:0}%"></span></div></div>`}).join('')}</div>`:'';
 const review=wrong.length?`<div class="vault-hero"><h2>🧠 ทบทวนคำตอบที่พลาด (${wrong.length})</h2><p class="vault-sub">อ่านเหตุผลแล้วลองอธิบายให้ตัวเองฟังว่าทำไมตัวเลือกอื่นไม่เหมาะ</p>${wrong.slice(0,VLT_SHOW_ALL?wrong.length:10).map((q,i)=>`<div class="vault-review"><b>${i+1}. ${VLT_escape(q.prompt)}</b>${q.context?`<div class="vault-context">${VLT_escape(q.context)}</div>`:''}<p class="vault-muted">คำตอบของคุณ: ${Number.isInteger(q.userAnswer)?VLT_escape(q.options[q.userAnswer]):'ไม่ได้ตอบ'}</p><p>✅ คำตอบที่ถูก: <b>${VLT_escape(q.options[q.answer])}</b></p><p>${VLT_escape(typeof VLT_learningExplanation==='function'?VLT_learningExplanation(q):q.explanation)}</p>${VLT_explainPanel(q)}<button class="vault-btn alt" ${__act('VLT_toggleFavorite',String(q.id))}>💖 เก็บข้อนี้ไว้</button></div>`).join('')}${wrong.length>10?`<button class="vault-btn alt" data-act="call" data-fn="VLT_showAllWrong">แสดงข้อผิดทั้งหมด</button>`:''}<button class="vault-btn gold" data-act="call" data-fn="VLT_retryWrong">🔁 ทำข้อที่ผิดซ้ำ</button></div>`:`<div class="vault-hero"><h2>✨ เยี่ยมมาก!</h2><p class="vault-sub">ไม่มีข้อที่ผิดในผลชุดนี้ รักษาจังหวะต่อไปนะ</p></div>`;
 document.getElementById('app').innerHTML=`<div class="vault-view"><div class="vault-head"><div><div class="vault-pill">ผลการฝึก</div><h1 class="vault-title u-mt-8">${pct>=75?'🎉 ภารกิจสำเร็จ!':pct>=50?'💪 จบแล้ว ทำได้ดี':'จบรอบแล้ว มาดูข้อที่พลาดกัน'}</h1><p class="vault-sub">${VLT_escape(msg)}</p></div><button class="vault-back" data-act="call" data-fn="VLT_home">⌂ ห้องฝึก</button></div>${TG_summary({kicker:'ผลการฝึก',score:r.score,total:r.total,pct:pct,msg:VLT_escape(msg),note:r.auto?'จบอัตโนมัติเมื่อหมดเวลา':'',chips:['⭐ XP รวม '+VLT_STATE.xp.toLocaleString(),'ทำไปแล้ว '+VLT_STATE.answered.toLocaleString()+' ข้อ','พิชิตแล้ว '+completedSets+'/20 ชุด'],actions:'<button class="vault-btn" data-act="call" data-fn="VLT_retry">เล่นอีกครั้ง</button><button class="vault-btn alt" data-act="call" data-fn="VLT_home">กลับห้องฝึก</button>'})}${(typeof VLT_scoreRangeNote==='function'?VLT_scoreRangeNote(r):'')}${catResults}${review}<div class="vault-hero"><h2>💡 เป้าหมายต่อไป</h2><p class="vault-sub">${pct<70?'ลองแก้ข้อผิดก่อน แล้วทำชุดเดิมซ้ำเพื่อวัดพัฒนาการ':pct<90?'ฝึกหมวดที่คะแนนต่ำสุด และลองชุดถัดไป':'ลองสปรินต์ 90 วินาทีเพื่อเพิ่มความเร็ว'}</p><button class="vault-btn gold" ${__act('VLT_startMock',r.setNo||((Math.floor(Math.random()*20))+1))}>📝 เริ่มชุดจำลองอีกครั้ง</button></div></div>`;VLT_SHOW_ALL=false;}
let VLT_SHOW_ALL=false;
function VLT_showAllWrong(){VLT_SHOW_ALL=true;VLT_renderResult()}
function VLT_retry(){if(!VLT_RESULT)return VLT_home();const r=VLT_RESULT;if(r.mode==='mock')return VLT_startMock(r.setNo||1);if(r.mode==='daily')return VLT_startDaily();if(r.mode==='sprint')return VLT_startSprint();if(r.scored.length){const ids=r.scored.map(q=>q.id);const qs=VLT_shuffle(ids.map(VLT_get).filter(Boolean)).map(q=>({...q,userAnswer:null}));return VLT_begin({mode:'practice',label:'เล่นซ้ำ',qs,index:0,answers:{},score:0,combo:0})}VLT_startQuick()}
function VLT_retryWrong(){const r=VLT_RESULT;if(!r)return;const wrong=r.scored.filter(q=>q.userAnswer!==q.answer).map(q=>({...VLT_get(q.id),userAnswer:null}));if(!wrong.length)return VLT_home();VLT_begin({mode:'practice',label:'แก้มือข้อที่ผิด',qs:VLT_shuffle(wrong),index:0,answers:{},score:0,combo:0,reviewOn:true})}
function VLT_toggleFavorite(id){if(VLT_STATE.favorites.includes(id))VLT_STATE.favorites=VLT_STATE.favorites.filter(x=>x!==id);else VLT_STATE.favorites.push(id);VLT_save();VLT_toast(VLT_STATE.favorites.includes(id)?'เพิ่มข้อโปรดแล้ว 💖':'นำออกจากข้อโปรดแล้ว');if(VLT_RUN)VLT_renderQuiz();else if(VLT_RESULT)VLT_renderResult()}
function VLT_export(){try{const data={app:'English Daily TGAT1 Quest',version:1,exportedAt:new Date().toISOString(),state:VLT_STATE};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='english-daily-tgat1-progress.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);VLT_toast('ส่งออกความคืบหน้าแล้ว')}catch(e){VLT_toast('ส่งออกไม่สำเร็จ ลองใช้เบราว์เซอร์อื่น')}}
function VLT_import(input){if(!VLT_BANK.length){VLT_ensureBank().then(()=>VLT_import(input)).catch(e=>VLT_toast(e.message));return;}const f=input.files&&input.files[0];if(!f)return;const reader=new FileReader();reader.onload=()=>{try{const raw=JSON.parse(reader.result),st=raw&&raw.state;if(!raw||raw.app!=='English Daily TGAT1 Quest'||!st||st.version!==1||typeof st!=='object')throw new Error('bad');const clean=window.TGAT1DataGuards?window.TGAT1DataGuards.normalizeVltState(st,VLT_BANK,VLT_CATS):VLT_load();if(clean.scoreScale!==100){const _cv=Object.values(clean.completedSets||{});if(!_cv.some(r=>r.score>60||r.best>60)){for(const r of _cv){r.score=Math.round(r.score*100/60);r.best=Math.round(r.best*100/60)}}clean.scoreScale=100}TGConfirm('นำเข้าความคืบหน้าเกมหรือไม่? ข้อมูลฝั่งเกมนี้จะถูกแทนที่').then(ok=>{if(!ok)return;VLT_STATE=clean;VLT_save();VLT_home();VLT_toast('นำเข้าข้อมูลสำเร็จ')}).catch(e=>{VLT_toast('ไฟล์สำรองไม่ถูกต้องหรือไม่ใช่ไฟล์ของเกมนี้')})}catch(e){VLT_toast('ไฟล์สำรองไม่ถูกต้องหรือไม่ใช่ไฟล์ของเกมนี้')} };reader.readAsText(f);input.value=''}
// Wrap the existing home renderer and insert a prominent doorway to the expanded game.
const VLT_legacyHome=home;
home=function(){VLT_stopTimer();VLT_RUN=null;VLT_legacyHome();const top=document.querySelector('#app .top');if(top&&!document.querySelector('.vault-entry'))top.insertAdjacentHTML('afterend',`<section class="vault-entry"><h2>🎮 ห้องฝึก TGAT1 Quest</h2><p>ข้อสอบฝึก 1,200 ข้อ • 20 ชุด • ภารกิจรายวัน • สปรินต์จับเวลา • เฉลยเข้าใจง่ายและบันทึกความคืบหน้า</p><button class="vault-cta" data-act="call" data-fn="VLT_open">เข้าเล่นห้องฝึก 🚀</button></section>`)};
// expose the vault only after all source functions exist
// v40.6.7: the legacy boot-time home() call was removed. In the single-file bundle function
// declarations are hoisted, so home() already resolves to the Studio renderer, which needs
// STUDIO_PAGE (declared later) -> TDZ crash. The Studio layer renders the first screen itself.


/* ===== 04 · 01-studio-app.js ===== */
const STUDIO_DATA = window.__TGAT1_DATA.studio;
/* v48.25: the 4,017-word list + examples (1.1 MB) now load on demand (data-vocab.js).
   `STUDIO_DATA.words` stays a live reference so every existing call site works unchanged;
   studioEnsureVocab() resolves once the chunk is in place. */
function studioEnsureVocab(){
  /* v48.29 HOTFIX: เดิมเช็คแค่ STUDIO_DATA.words.length — แต่ตอนบูตมี 2,058 คำจาก V อยู่แล้ว
     (data.js) ทำให้เข้าใจว่าโหลดเสร็จ และ data-vocab.js (อีก ~2,000 คำ) ไม่ถูกโหลดเลย
     -> คำครึ่งคลังหายจากหน้าคำศัพท์และ SRS progress ของคำเหล่านั้นถูกล้าง
     ต้องเช็ค flag __vocabLoaded ที่ data-vocab.js ตั้งไว้เท่านั้น */
  if(window.__vocabLoaded&&Array.isArray(STUDIO_DATA.words)&&STUDIO_DATA.words.length)return Promise.resolve(STUDIO_DATA.words);
  if(window.__tgat1VocabPromise)return window.__tgat1VocabPromise;
  window.__tgat1VocabPromise=new Promise(function(resolve,reject){
    var sc=document.createElement('script');sc.src=new URL('./data-vocab.js',document.baseURI).href;sc.async=true;
    sc.onload=function(){window.__tgat1VocabPromise=null;
      /* v48.40.1: เรียงลำดับ sync หลัง data-vocab.js โหลดครบ 4,017 คำ:
         1) ผูก lazy senses ครบ 3,909 คำ  2) ซิงก์ v382 word repairs (ไม่ซ้ำคำ)
         3) แก้ typo __TGAT1ApplyPendingSenseRepairs  4) ซิงก์ V + metaByWord ของ Game Center
         5) reconcile SRS state */
      try{if(window.TGAT1LazySenses&&typeof window.TGAT1LazySenses.attach==='function')window.TGAT1LazySenses.attach(STUDIO_DATA.words);}catch(_){}
      try{if(typeof window.__TGAT1SyncV382Words==='function')window.__TGAT1SyncV382Words();}catch(_){}
      try{if(typeof window.__TGAT1ApplyPendingSenseRepairs==='function')window.__TGAT1ApplyPendingSenseRepairs();}catch(_){}
      try{if(window.TGAT1_EXAM_PACK_V56&&typeof window.TGAT1_EXAM_PACK_V56.mergeVocabBoost==='function')window.TGAT1_EXAM_PACK_V56.mergeVocabBoost();}catch(_){}
      try{if(window.TGAT1ContentV58&&typeof window.TGAT1ContentV58.applyFullCefrTags==='function')window.TGAT1ContentV58.applyFullCefrTags(window);}catch(_){}
      try{if(typeof window.__TGAT1SyncVocabGameIndex==='function')window.__TGAT1SyncVocabGameIndex();}catch(_){}
      try{if(typeof studioReconcileVState==='function')studioReconcileVState()}catch(_){}
      try{window.dispatchEvent(new Event('tgat1-content-expanded'));}catch(_){}
      resolve(STUDIO_DATA.words);};
    sc.onerror=function(){window.__tgat1VocabPromise=null;sc.remove();reject(new Error('โหลดคลังคำศัพท์ไม่สำเร็จ กรุณาตรวจการเชื่อมต่อหรือแคชออฟไลน์แล้วลองใหม่'));};
    document.head.appendChild(sc);
  });
  return window.__tgat1VocabPromise;
}
window.studioEnsureVocab=studioEnsureVocab;
/* v48.29: รวม SRS progress ที่เคยถูก normalize ทิ้งไว้ (คำที่ยังไม่รู้จักตอนบูต) กลับเข้า state
   เรียกได้บ่อยเท่าที่ต้องการ — idempotent ไม่สร้างข้อมูลซ้ำ */
/* v48.29 ROOT FIX: normalizeVocabState() จะ "ทิ้ง" key ที่ไม่อยู่ใน word list เงียบๆ
   ซึ่งเป็นสาเหตุข้อมูล SRS หายครึ่งคลัง (2,058 คำจาก V แต่คลังจริง 4,017 คำ)
   วิธีแก้ที่ต้นเหตุ: ก่อน normalize ให้เติม key ที่มีอยู่จริงลงใน word list ด้วย
   -> คำที่อยู่ในคลังจะถูกแปลงเป็นชื่อมาตรฐาน, คำแปลกปลอมจะถูกเก็บไว้ตามเดิม ไม่มีอะไรหาย */
function studioWordsForState(base, keys){
  const list=Array.isArray(base)?base:[];
  const have=new Set(list.map(w=>String(w&&w.w?w.w:w).toLocaleLowerCase()));
  const extra=[];
  for(const k of keys){ if(!have.has(String(k).toLocaleLowerCase())) extra.push({w:k}); }
  return extra.length?list.concat(extra):list;
}
window.studioWordsForState=studioWordsForState;
function studioReconcileVState(){
  /* word list ครบหรือยัง — ถ้ายังไม่ครบ ห้าม reconcile เพราะจะทิ้งคำที่ยังไม่รู้จัก */
  const words=(STUDIO_DATA.words||[]).concat((window.__TGAT1_DATA.pack&&window.__TGAT1_DATA.pack.words)||[]);
  if(!words.length||!window.TGAT1DataGuards)return 0;
  if(!window.__vocabLoaded)return 0;                 /* ← กันสำคัญ: chunk ยังไม่มา ห้ามแตะ */
  if(!window.__vstateReady)return 0;                 /* ← STUDIO_VSTATE ยังไม่ถูก init (กัน TDZ + กันลบ orphan) */
  /* v48.29: ถ้ายังไม่มีข้อมูลเลย (ทั้ง items และ orphans ว่าง) ไม่มีอะไรให้ reconcile
     และการ save ตอนนี้จะเขียน {} ทับ progress ที่ยังไม่ถูก init — ห้ามทำ */
  if(!Object.keys(STUDIO_VSTATE.items||{}).length&&!Object.keys(STUDIO_VSTATE.__orphans||{}).length)return 0;
  const lower=w=>String(w&&w.w?w.w:w).toLocaleLowerCase();
  const knownLower=new Set(words.map(lower));
  /* รวม item ที่อยู่ในหน่วยความจำ + orphan ที่กันไว้ */
  const input={
    items:Object.assign({},STUDIO_VSTATE.__orphans||{},STUDIO_VSTATE.items||{}),
    favorites:STUDIO_VSTATE.favorites||[],
    sessions:STUDIO_VSTATE.sessions||[]
  };
  const wordsFull=studioWordsForState(words,Object.keys(input.items));
  const merged=window.TGAT1DataGuards.normalizeVocabState(input,wordsFull);
  /* คำที่ยังไม่รู้จัก (ไม่อยู่ในคลังเลย) ยังต้องถูกเก็บไว้ ไม่ทิ้ง */
  const stillOrphan={};
  for(const k of Object.keys(input.items)){
    if(!knownLower.has(String(k).toLocaleLowerCase())) stillOrphan[k]=input.items[k];
  }
  merged.__orphans=stillOrphan;
  merged.__orphanCount=Object.keys(stillOrphan).length;
  merged.favorites=Array.isArray(merged.favorites)?merged.favorites:[];
  merged.sessions=Array.isArray(merged.sessions)?merged.sessions:[];
  const before=Object.keys(STUDIO_VSTATE.items||{}).length+Object.keys(STUDIO_VSTATE.__orphans||{}).length;
  STUDIO_VSTATE=merged;
  const after=Object.keys(merged.items||{}).length+Object.keys(stillOrphan).length;
  if(after!==before)studioSaveVState();
  return after;
}
window.studioReconcileVState=studioReconcileVState;
/* v48.29: จุดเขียนเดียวของ SRS — รวม orphan ที่ยังไม่รู้จักกลับลงดิสก์เสมอ
   ถ้าไม่ทำ คำที่ยังไม่อยู่ใน word list (เช่น vocab chunk ยังไม่โหลด) จะถูกลบถาวรเมื่อบันทึก */
function studioSaveVState(){
  const orphans=STUDIO_VSTATE.__orphans||{};
  const n=Object.keys(orphans).length+Object.keys(STUDIO_VSTATE.items||{}).length;
  /* v48.29 SAFETY: ห้ามเขียน state ว่างลงดิสก์ถ้าดิสก์ยังมีข้อมูลอยู่ — กันข้อมูลหายถาวร */
  if(n===0){
    try{const cur=JSON.parse(localStorage.getItem('tgat1_studio_vocab_progress_v1')||'null');
      if(cur&&cur.items&&Object.keys(cur.items).length)return false}catch(_){}
  }
  /* v48.29 SAFETY NET: ก่อนเขียน ให้รวม key ทั้งหมดที่อยู่บนดิสก์กลับเข้าไปด้วย
     (ถ้า in-memory ถูก normalize ตัดไปเพราะ word list ยังไม่ครบ จะไม่ทำให้ข้อมูลบนดิสก์หาย)
     ข้อมูลในหน่วยความจำชนะเสมอเมื่อ key ซ้ำกัน */
  let diskItems={};
  try{
    const cur=JSON.parse(localStorage.getItem('tgat1_studio_vocab_progress_v1')||'null');
    if(cur&&cur.items&&typeof cur.items==='object')diskItems=cur.items;
  }catch(_){}
  const payload={items:Object.assign({},diskItems,orphans,STUDIO_VSTATE.items||{}),
    favorites:STUDIO_VSTATE.favorites||[],sessions:STUDIO_VSTATE.sessions||[]};
  if(STUDIO_VSTATE.reviewLog)payload.reviewLog=STUDIO_VSTATE.reviewLog;
  delete payload.__orphans;delete payload.__orphanCount;
  return studioSave('tgat1_studio_vocab_progress_v1',payload);
}
window.studioSaveVState=studioSaveVState;
/* v48.29: reconcile ครั้งแรกหลังบูต — ถ้าผู้ใช้ไม่เคยเปิดหน้าคำศัพท์ vocab chunk ยังไม่โหลด
   แต่ถ้าใน localStorage มี progress ของคำที่อยู่นอก V ค่าเหล่านั้นต้องไม่ถูกเขียนทับ
   (studioSaveVState กันไว้แล้ว แต่ reconcile ทำให้ UI เห็นครบตั้งแต่ต้น) */
(function(){
  function firstReconcile(){
    try{
      /* reconcile ได้เฉพาะเมื่อ word list ครบแล้ว (__vocabLoaded) — ถ้ายังไม่ครบ ห้ามแตะ
         มิฉะนั้น orphan ที่กันไว้จะถูกล้างและเขียนทับถาวร */
      if(window.__vocabLoaded&&Array.isArray(STUDIO_DATA.words)&&STUDIO_DATA.words.length){studioReconcileVState();return}
      var oc=STUDIO_VSTATE.__orphanCount||0;
      if(oc>0)studioEnsureVocab().then(function(){studioReconcileVState()}).catch(function(){});
    }catch(_){}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(firstReconcile,600)},{once:true});
  else setTimeout(firstReconcile,600);
})();
// v40.7.25 senses preload: the heavy per-word `senses` of 3,400 words live in data-senses.js.
// The script is requested after a 1.2-second boot delay; each word's array is materialized on first property read.
// If loading fails, the getter retries on the next read instead of blocking application startup.
(function(){
  var idx=window.__TGAT1_DATA.lazySenses,cache=null,loading=null;
  var state=window.TGAT1LazySenses={loaded:false,count:Array.isArray(idx)?idx.length:0,loadMs:0,ensure:null,attach:null};
  if(!Array.isArray(idx)||!idx.length){state.ensure=()=>Promise.resolve(null);state.attach=()=>0;return;}
  function attach(targetWords){
    var W=Array.isArray(targetWords)?targetWords:(STUDIO_DATA.words=STUDIO_DATA.words||[]);
    if(!W.length)return 0;
    var attached=0;
    idx.forEach(function(wi,k){
      var w=W[wi];if(!w)return;
      if(cache){
        var cur=Object.getOwnPropertyDescriptor(w,'senses');
        if(!cur||typeof cur.get==='function'||!Array.isArray(w.senses)||!w.senses.length){
          Object.defineProperty(w,'senses',{value:cache[k],writable:true,configurable:true,enumerable:true});
          attached++;
        }
        return;
      }
      if(Object.prototype.hasOwnProperty.call(w,'senses'))return;
      Object.defineProperty(w,'senses',{configurable:true,enumerable:true,
        get:function(){if(!cache){load().then(function(){if(state.rr)return;state.rr=1;try{if(typeof STUDIO_FLASH!=='undefined'&&STUDIO_FLASH&&typeof window.V15_render==='function'){window.V15_render();return;}if(typeof studioRender==='function'&&!(typeof VLT_RUN!=='undefined'&&VLT_RUN)&&!(typeof Q!=='undefined'&&Q))studioRender()}catch(e){console.error(e)}}).catch(function(e){state.rr=0;console.error('TGAT1: data-senses.js could not be loaded',e)});return undefined;}var v=cache[k];Object.defineProperty(w,'senses',{value:v,writable:true,configurable:true,enumerable:true});return v;},
        set:function(v){Object.defineProperty(w,'senses',{value:v,writable:true,configurable:true,enumerable:true});}});
      attached++;
    });
    return attached;
  }
  function load(){
    if(cache){attach(STUDIO_DATA.words);return Promise.resolve(cache);}
    if(window.__TGAT1_SENSES){cache=window.__TGAT1_SENSES;state.loaded=true;attach(STUDIO_DATA.words);return Promise.resolve(cache);}
    if(loading)return loading;
    var started=Date.now();
    loading=new Promise(function(resolve,reject){
      var sc=document.createElement('script');sc.src=new URL('./data-senses.js',document.baseURI).href;sc.async=true;
      sc.onload=function(){cache=window.__TGAT1_SENSES||null;state.loaded=!!cache;state.loadMs=Date.now()-started;loading=null;if(cache){try{attach(STUDIO_DATA.words);}catch(e){console.error('TGAT1 sense attach skipped',e)}try{if(typeof window.__TGAT1ApplyPendingSenseRepairs==='function')window.__TGAT1ApplyPendingSenseRepairs()}catch(e){console.error('TGAT1 sense repair skipped',e)}resolve(cache)}else reject(new Error('Sense data missing'))};
      sc.onerror=function(){loading=null;sc.remove();reject(new Error('data-senses.js could not be loaded'))};document.head.appendChild(sc);
    });
    return loading;
  }
  state.ensure=load;
  state.attach=attach;
  attach(STUDIO_DATA.words);
})();
const STUDIO_POLYSEMY=(window.STUDIO_POLYSEMY&&typeof window.STUDIO_POLYSEMY==='object')?window.STUDIO_POLYSEMY:{};
(function(){const byWord=new Map((STUDIO_DATA.words||[]).map(x=>[String(x.w).toLowerCase(),x]));Object.entries(STUDIO_POLYSEMY).forEach(([word,s])=>{const x=byWord.get(word);if(x){x.th=s.summary;x.pos=s.pos;x.senses=s.senses;}if(typeof D!=='undefined'&&Array.isArray(D.V)){const old=D.V.find(v=>String(v[0]).toLowerCase()===word);if(old){old[1]=s.summary;old[2]=s.pos;}}});})();
const STUDIO_STORE='tgat1_english_studio_v1';
/* ===== v48.25 · P1-20 storage schema registry =====
   The app owns 35 localStorage keys written across many versions (eng3 → engdaily_vault_v1 →
   tgat1_v14_/v16_/v17_/v19_/v382 → tgat1_studio_*_v1). Until now each reader guessed the shape
   of its own key, so a future format change could silently drop a learner's history.
   This registry records one schema number per key and runs an ordered migration when the stored
   number is older. Nothing is deleted: unknown/older payloads are normalised in place and the
   original is kept under <key>__pre_v<schema> for one generation as a safety net. */
const TGAT1_SCHEMA = 1;
const TGAT1_SCHEMA_KEYS = [
  'tgat1_english_studio_v1','tgat1_studio_vocab_progress_v1','tgat1_learning_hub_v1',
  'tgat1_personal_study_days_v1','tgat1_personal_target_score_v1','tgat1_v16_study_plan_v1',
  'tgat1_v17_exam_draft_v1','tgat1_v19_exam_timing_history_v1','tgat1_vlt_active_run_v1',
  'tgat1_studio_error_notebook_v2','tgat1_studio_grammar_clinic_v1','tgat1_studio_reading_trainer_v1',
  'tgat1_studio_learning_activity_v1','tgat1_studio_recent_practice_v1','tgat1_ledger_v1','engdaily_vault_v1'
];
window.TGAT1Schema={version:TGAT1_SCHEMA,keys:TGAT1_SCHEMA_KEYS,migrations:{},report:null};
/* A migration receives the parsed payload and returns the new one. Register future steps with
   TGAT1Schema.add(key, fromVersion, fn). Nothing registered yet => payloads pass through intact. */
window.TGAT1Schema.add=function(key,from,fn){if(typeof fn!=='function')return false;
  (this.migrations[key]=this.migrations[key]||{})[from]=fn;return true};
function tgat1Migrate(){
  const out={checked:0,migrated:[],unreadable:[],kept:[]};
  for(const key of TGAT1_SCHEMA_KEYS){
    let raw=null;try{raw=localStorage.getItem(key)}catch(_){continue}
    if(raw==null)continue;
    out.checked++;
    let obj=null;try{obj=JSON.parse(raw)}catch(_){out.unreadable.push(key);continue}
    if(!obj||typeof obj!=='object')continue;
    const have=Number.isInteger(obj.__schema)?obj.__schema:0;
    if(have>=TGAT1_SCHEMA)continue;
    const steps=window.TGAT1Schema.migrations[key]||{};
    let next=obj,done=have;
    while(done<TGAT1_SCHEMA){
      const fn=steps[done];
      if(!fn)break;
      try{next=fn(next)||next}catch(_){out.unreadable.push(key);break}
      done++;
    }
    if(done===have)continue;                       /* no migration registered for this key */
    try{localStorage.setItem(key+'__pre_v'+TGAT1_SCHEMA,raw)}catch(_){}
    out.kept.push(key+'__pre_v'+TGAT1_SCHEMA);
    next.__schema=TGAT1_SCHEMA;
    try{localStorage.setItem(key,JSON.stringify(next));out.migrated.push(key)}catch(_){}
  }
  window.TGAT1Schema.report=out;
  return out;
}
try{window.TGAT1Schema.report=tgat1Migrate()}catch(_){}
window.TGAT1_runMigrations=tgat1Migrate;

/* ===== v48.27 · P1-20b storage safety net =====
   วัดจริง: localStorage มี quota ~4-10 MB ต่อ origin (Chrome ที่ทดสอบได้ 4 MB เขียนตรงๆ,
   navigator.storage.estimate() รายงาน 10 GB) ข้อมูลผู้ใช้ที่โตเต็มที่ (4,017 คำ + error 300 +
   vault 1,200) = 0.26 MB คือ 2.6% ของเพดาน ไม่ใช่ปัญหาในทางปฏิบัติ
   แต่ยังมี 2 ความเสี่ยงจริง:
     1) Safari โหมดส่วนตัวจำกัด localStorage ราว 50 KB (ไม่ใช่ 5 MB)
     2) มี 3 จุดในโค้ดที่เขียน localStorage โดยไม่มี try -> ถ้า throw จะทำให้ handler ทั้งก้อนตาย
   แก้ที่ต้นเหตุจุดเดียว: ครอบ Storage.prototype.setItem ให้
     - เก็บ error ไว้ใน TGAT1_ERR แทนการ throw
     - ถ้าเป็น QuotaExceededError ให้เก็บกวาดของที่สร้างใหม่ได้ (derived data) แล้วลองใหม่
     - ถ้ายังไม่ได้ ให้แจ้งผู้ใช้ครั้งเดียว (ไม่สแปม toast) และคืนค่าโดยไม่ throw
   ผล: ทุกโค้ดเดิมและโค้ดในอนาคตปลอดภัยอัตโนมัติ ไม่ต้องไล่แก้ 43 จุด
*/
(function(){
  if(!window.Storage||!Storage.prototype||Storage.prototype.setItem.__tgnet)return;
  var orig=Storage.prototype.setItem;
  var notified=false;
  /* ข้อมูลที่สร้างใหม่ได้จาก attivitàของผู้ใช้ -> ลบทิ้งได้เมื่อจำเป็น */
  var DERIVED=['tgat1_studio_runtime_errors_v1','tgat1_studio_content_quality_v1',
    'tgat1_studio_content_review_v1','tgat1_ui_prefs_v1__pre_v1'];
  function prune(storage){
    var removed=[];
    for(var i=0;i<DERIVED.length;i++){
      try{ if(storage.getItem(DERIVED[i])!=null){storage.removeItem(DERIVED[i]);removed.push(DERIVED[i])} }catch(_){}
    }
    /* ถ้ายังไม่พอ: ตัดสำเนาสำรอง __pre_v ที่เก็บไว้ 1 รุ่น */
    try{
      var victims=[];
      for(var k=0;k<storage.length;k++){
        var key=storage.key(k);
        if(key&&key.indexOf('__pre_v')>0)victims.push(key);
      }
      for(var j=0;j<victims.length;j++){storage.removeItem(victims[j]);removed.push(victims[j])}
    }catch(_){}
    return removed;
  }
  function notify(){
    if(notified)return;notified=true;
    try{
      if(typeof window.toast==='function')
        window.toast('พื้นที่เก็บข้อมูลเต็ม — ล้างข้อมูลชั่วคราวให้แล้ว ข้อมูลการเรียนยังอยู่ครบ');
      else if(window.console)console.warn('[TGAT1] storage full');
    }catch(_){}
  }
  var wrapped=function(key,value){
    try{ return orig.call(this,key,value) }
    catch(e){
      var isQuota=(e&&(e.name==='QuotaExceededError'||e.code===22||e.code===1014));
      if(!isQuota){ try{if(window.TGAT1_ERR)window.TGAT1_ERR(e,'storage')}catch(_){} return; }
      /* ลองใหม่หลังเก็บกวาด 1 ครั้ง */
      try{
        var removed=prune(this);
        if(removed.length){
          try{if(window.TGAT1_ERR)window.TGAT1_ERR(new Error('pruned '+removed.length+' keys'),'storage')}catch(_){}
          return orig.call(this,key,value);
        }
      }catch(_2){}
      notify();
      try{if(window.TGAT1_ERR)window.TGAT1_ERR(e,'storage')}catch(_3){}
      /* ไม่ throw: handler ที่เรียกอยู่จะได้ทำงานต่อจนจบ */
      return;
    }
  };
  wrapped.__tgnet=1;
  try{Object.defineProperty(wrapped,'name',{value:'setItem'})}catch(_){}
  Storage.prototype.setItem=wrapped;
})();
/* ===== v48.34.0 · Drag & drop / paste ไฟล์สำรอง (แทนการเปิด file picker) =====
   ทำไม: บนแท็บเล็ต Android การเลือกไฟล์จาก Downloads/Drive หลายขั้นตอนและพลาดง่าย
   ลากไฟล์มาวาง หรือคัดลอกเนื้อหา JSON แล้ววาง = 2 ทางที่เร็วกว่า และใช้ importFile() ตัวเดิม
   ความปลอดภัยเท่าเดิม: ผ่าน verifyEnvelope/checksum + stripTransientSessions เหมือนทุกช่องทาง */
(function(){
  if(window.__tgDropWired)return; window.__tgDropWired=1;
  function ensureStyle(){
    if(document.getElementById('tgDropStyle'))return;
    var st=document.createElement('style');st.id='tgDropStyle';
    st.textContent='.tg-dropzone{position:fixed;inset:12px;border:3px dashed var(--acc,#5965d8);border-radius:18px;background:rgba(89,101,216,.08);display:grid;place-items:center;font-size:16px;font-weight:800;color:var(--acc,#5965d8);z-index:9999;pointer-events:none}'+
      '.tg-dropzone[hidden]{display:none!important}';
    document.head.appendChild(st);
  }
  function zone(){
    var z=document.getElementById('tgDropZone');
    if(!z){ensureStyle();z=document.createElement('div');z.id='tgDropZone';z.className='tg-dropzone';z.hidden=true;z.textContent='วางไฟล์สำรองที่นี่';document.body.appendChild(z);}
    return z;
  }
  var depth=0;
  function hasFiles(e){try{return !!(e.dataTransfer&&Array.from(e.dataTransfer.types||[]).includes('Files'))}catch(_){return false}}
  document.addEventListener('dragenter',function(e){if(!hasFiles(e))return;depth++;zone().hidden=false;});
  document.addEventListener('dragover',function(e){if(!hasFiles(e))return;e.preventDefault();});
  document.addEventListener('dragleave',function(e){if(!hasFiles(e))return;depth=Math.max(0,depth-1);if(!depth)zone().hidden=true;});
  document.addEventListener('drop',async function(e){
    if(!hasFiles(e))return;
    e.preventDefault();depth=0;zone().hidden=true;
    var f=e.dataTransfer.files&&e.dataTransfer.files[0];if(!f)return;
    if(window.TGAT1Safety&&window.TGAT1Safety.importDrop){await window.TGAT1Safety.importDrop(f);}
  });
  /* paste: คัดลอก JSON ทั้งไฟล์แล้วกด Ctrl+V / วางบนแท็บเล็ต */
  document.addEventListener('paste',async function(e){
    try{
      var f=null,txt='';
      var items=(e.clipboardData&&e.clipboardData.items)||[];
      for(var i=0;i<items.length;i++){if(items[i].kind==='file'){f=items[i].getAsFile();break}}
      if(!f)txt=(e.clipboardData&&e.clipboardData.getData('text/plain'))||'';
      if(!f){
        txt=txt.trim();
        if(txt.slice(0,1)!=='{'||!/"app"\s*:/.test(txt))return;   /* ไม่ใช่ไฟล์สำรอง — ปล่อยให้ paste ปกติทำงาน */
        f=new File([txt],'pasted-backup.json',{type:'application/json'});
      }
      if(/^tgat1/i.test(f.name||'')||/json/.test(f.type||'')||f.name==='pasted-backup.json'){
        if(window.TGAT1Safety&&window.TGAT1Safety.importDrop)await window.TGAT1Safety.importDrop(f);
      }
    }catch(_){}
  });
})();
let STUDIO_PAGE='home', STUDIO_VTAB='words', STUDIO_VQUERY='', STUDIO_VLEVEL='all', STUDIO_VCAT='all', STUDIO_VPAGE=0, STUDIO_FLASH=null, STUDIO_FLASH_REVEALED=false, STUDIO_MODAL=null;
Object.defineProperty(window,'STUDIO_PAGE',{configurable:true,get:()=>STUDIO_PAGE,set:v=>{STUDIO_PAGE=v;}});
let STUDIO_PROFILE=window.TGAT1DataGuards?window.TGAT1DataGuards.normalizeProfile(studioLoad(STUDIO_STORE,{name:'',target:75,examDate:'',dailyGoal:120,theme:'light'})):studioLoad(STUDIO_STORE,{name:'',target:75,examDate:'',dailyGoal:120,theme:'light'});
/* ===== v48.29 · HOTFIX: SRS progress ของคำครึ่งคลังเคยหายทุก reload =====
   เดิม: normalizeVocabState(...) ทำงานตอน parse ด้วย word list ที่ยังไม่ครบ
        (STUDIO_DATA.words ว่างเพราะ data-vocab.js เป็น lazy chunk; เหลือแค่ V 2,010 คำ)
        -> คำอีก ~2,007 คำถูกกรองทิ้งจากหน่วยความจำ แล้วถูกเขียนทับถาวรเมื่อ recordWord()
   ใหม่: 1) โหลดดินไว้ก่อน ไม่กรอง
        2) normalize แบบ "เก็บของที่ไม่รู้จักไว้" (สถาปัตยกรรมเดิมของ normalizeVocabState สูญเสียข้อมูล)
        3) พอ vocab chunk มาถึง ให้ re-normalize ครบ 4,017 คำ
        4) สำรองดินไว้ที่ __raw เสมอ เพื่อ odzyskan ถ้ามีอะไรผิดพลาด */
let STUDIO_VSTATE=(function(){
  const raw=studioLoad('tgat1_studio_vocab_progress_v1',{items:{},favorites:[],sessions:[]});
  const known=(STUDIO_DATA.words||[]).concat((window.__TGAT1_DATA.pack&&window.__TGAT1_DATA.pack.words)||[]);
  const vWordsPre=(typeof V!=='undefined'&&Array.isArray(V))?V.map(x=>({w:x[0]})):[];
  if(!window.TGAT1DataGuards)return raw;
  const rawKeys=[...Object.keys((raw&&raw.items)||{}),...(Array.isArray(raw&&raw.favorites)?raw.favorites:[])];
  const knownFull=studioWordsForState(known.concat(vWordsPre),rawKeys);
  const norm=window.TGAT1DataGuards.normalizeVocabState(raw,knownFull);
  /* v48.40.4: กันข้อมูลหายซ้ำซ้อน — ตรวจจาก norm.items จริงๆ (ไม่ใช่แค่ knownLower)
     พร้อมคง favorites ที่ยังไม่ถูก normalize ไว้ด้วยเพื่อป้องกันข้อมูลสูญหายตอนบูต */
  const normKeysLower=new Set(Object.keys(norm.items||{}).map(k=>String(k).toLocaleLowerCase()));
  const orphans={};
  const srcItems=raw&&raw.items&&typeof raw.items==='object'?raw.items:{};
  for(const k of Object.keys(srcItems)){
    if(!normKeysLower.has(String(k).toLocaleLowerCase())) orphans[k]=srcItems[k];
  }
  norm.__orphans=orphans;
  norm.__orphanCount=Object.keys(orphans).length;
  for(const k of Object.keys(orphans)) if(!norm.items[k]) norm.items[k]=orphans[k];
  if(Array.isArray(raw&&raw.favorites)&&raw.favorites.length){
    const favLower=new Set((norm.favorites||[]).map(f=>String(f).toLocaleLowerCase()));
    for(const f of raw.favorites){
      if(typeof f==='string'&&f&&!favLower.has(f.toLocaleLowerCase())){norm.favorites.push(f);favLower.add(f.toLocaleLowerCase());}
    }
  }
  window.__vstateReady=true;
  return norm;
})();
function studioLoad(k,fb){try{const x=JSON.parse(localStorage.getItem(k)||'null');return x&&typeof x==='object'?x:fb}catch(e){return fb}}
function studioSave(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){studioToast('บันทึกไม่สำเร็จ พื้นที่เก็บข้อมูลอาจเต็ม');return false}}
function studioEsc(x){return htmlEsc(x)}
/* v48.29.0: <input type="date"> แสดงรูปแบบตาม locale ของเบราว์เซอร์ (ผู้ใช้ไทยที่ตั้ง
   เครื่องเป็น en-US จะเห็น mm/dd/yyyy ค.ศ. เช่น 01/30/2027) ซึ่งขัดกับส่วนอื่นของแอป
   ที่ใช้ พ.ศ. เรา "บังคับรูปแบบของ input ไม่ได้" แต่เพิ่มบรรทัดบอกวันที่แบบไทยไว้ข้างๆ
   เพื่อให้ผู้ใช้อ่านออกและไม่สับสนระหว่าง 2027 กับ 2570 */
function studioThaiDate(iso){
  if(!iso)return '';
  const d=new Date(iso+'T00:00:00');
  if(isNaN(d))return '';
  try{return d.toLocaleDateString('th-TH',{day:'numeric',month:'long',year:'numeric'})}catch(e){return iso}
}
window.studioThaiDate=studioThaiDate;
function studioWordPosLabel(pos){const raw=String(pos||'');if(/^syn\./i.test(raw)){const detail=raw.replace(/^syn\.\/?/i,'').trim();return detail?'คำใกล้เคียง · '+detail:'คำใกล้เคียง';}return raw||'ยังไม่ระบุชนิดคำ';}
function studioToast(msg){if(typeof VLT_toast==='function')VLT_toast(msg);else{const d=document.createElement('div');d.className='toast';d.textContent=msg;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}}
function studioXP(){return (Number(S?.xp)||0)+(Number(VLT_STATE?.xp)||0)}
/* v48.38.1 · สตรีค "ที่กำลังวิ่งอยู่" (ใช้เฉพาะตัวเลข ไม่ได้เขียนทับข้อมูลเดิม)
   ข้อมูลจริงเก็บเป็นรายวันใน DAY_KEY จึงคำนวณสดได้ว่า: วันนี้ทำแล้วหรือยัง / พรุ่งนี้จะขาดไหม
   ใช้รูปแบบเดียวกับ Duolingo/Snapchat: บอกให้รู้ล่วงหน้าว่า "ทำวันนี้เพื่อรักษาสตรีค" ไม่ใช่รอให้ขาดแล้วค่อยรู้ */
let __streakDayCache={key:'',val:0};
function studioStreakLive(){
  try{
    const pad=v=>String(v).padStart(2,'0');
    const norm=v=>{const m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(v||'').trim());return m?`${m[1]}-${pad(m[2])}-${pad(m[3])}`:null};
    const parse=v=>{const n=norm(v);if(!n)return null;const [y,m,d]=n.split('-').map(Number);return {n,time:new Date(y,m-1,d).getTime()}};
    if(__streakDayCache.key===String(localStorage.getItem('tgat1_personal_study_days_v1')||'').length+'|'+todayKey())return __streakDayCache.val;
    let days=[];try{days=JSON.parse(localStorage.getItem('tgat1_personal_study_days_v1')||'[]')}catch(_){days=[]}
    const set=new Set((Array.isArray(days)?days:[]).map(parse).filter(Boolean).map(x=>x.n));
    const today=todayKey();
    const yest=new Date();yest.setDate(yest.getDate()-1);
    const yk=`${yest.getFullYear()}-${pad(yest.getMonth()+1)}-${pad(yest.getDate())}`;
    let n=0,d=new Date();
    if(!set.has(today))d.setDate(d.getDate()-1);         // วันนี้ยังไม่ทำ: นับสตรีคที่ยังไม่ขาด
    const k=(x)=>`${x.getFullYear()}-${pad(x.getMonth()+1)}-${pad(x.getDate())}`;
    while(set.has(k(d))){n++;d.setDate(d.getDate()-1)}
    __streakDayCache={key:String(localStorage.getItem('tgat1_personal_study_days_v1')||'').length+'|'+today,val:n};
    return n;
  }catch(_){return studioStreak()}
}
function studioStreak(){return Math.max(Number(S?.streak)||0,Number(VLT_STATE?.streak)||0)}
function studioLevel(){return 1+Math.floor(Math.sqrt(studioXP()/45))}
function studioAccuracy(){return VLT_STATE.answered?Math.round(VLT_STATE.correct/VLT_STATE.answered*100):null}
function studioCompleted(){return Object.keys(VLT_STATE.completedSets||{}).filter(k=>VLT_STATE.completedSets[k]).length}
function studioDueWords(){const now=Date.now(),custom=Object.entries(STUDIO_VSTATE.items||{}).filter(([k,v])=>v&&v.due&&v.due<=now).map(([k])=>k);let legacy=[];try{legacy=dueReview().map(i=>V[i][0])}catch(e){(window.TGAT1_ERR||Object)(e,'app')}return [...new Set([...custom,...legacy])]}
function studioLegacyMissed(){try{return Object.entries(S.st||{}).filter(([w,v])=>Array.isArray(v)&&v[2]===0).map(([w])=>w)}catch(e){return []}}
function studioWordLearned(){const custom=Object.entries(STUDIO_VSTATE.items||{}).filter(([w,v])=>v&&v.status==='known').map(([w])=>w);let legacy=[];try{legacy=V.filter(v=>mast(v)).map(v=>v[0])}catch(e){(window.TGAT1_ERR||Object)(e,'app')}return new Set([...custom,...legacy]).size}
function studioQuestionParts(){return [{id:'qr',name:'Question–Response'},{id:'short',name:'Short Conversations'},{id:'long',name:'Long Conversations'},{id:'tc',name:'Text Completion'},{id:'rc',name:'Reading Comprehension'}]}
function studioMockHistory(){return (Array.isArray(VLT_STATE.history)?VLT_STATE.history:[]).filter(h=>h&&h.mode==='mock'&&[60,100].includes(Number(h.total))).map(h=>{const at=Date.parse(h.at),raw=Number(h.score),old=Number(h.total)===60,score=Number.isFinite(raw)?Math.round(Math.max(0,Math.min(old?60:100,Math.trunc(raw)))*(old?100/60:1)):0,setNo=Number(h.setNo);return {mode:'mock',total:100,score,setNo:Number.isInteger(setNo)&&setNo>=1&&setNo<=20?setNo:null,at:Number.isFinite(at)?new Date(at).toISOString():''}}).filter(h=>h.at).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at))}
function studioPartStats(){const out={};studioQuestionParts().forEach(p=>out[p.id]={name:p.name,correct:0,total:0});(VLT_STATE.history||[]).forEach(h=>(h.categories||[]).forEach(c=>{if(out[c.cat]){out[c.cat].correct+=Number(c.score)||0;out[c.cat].total+=Number(c.total)||0}}));return Object.entries(out).map(([id,x])=>({id,...x,acc:x.total?Math.round(x.correct/x.total*100):null}))}
function studioWeakPart(){const stats=studioPartStats().filter(x=>x.total>0).sort((a,b)=>a.acc-b.acc);if(stats.length)return stats[0];const miss=Object.keys(VLT_STATE.missed||{}).map(id=>VLT_get(id)).filter(Boolean);if(miss.length){const counts={};miss.forEach(q=>counts[q.category]=(counts[q.category]||0)+1);const id=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];return {id,name:studioQuestionParts().find(x=>x.id===id)?.name||id,acc:null,total:miss.length,correct:0}}return null}
/* ===== v48.38.0 · TOPBAR STATUS (สตรีค / เป้าวันนี้ / ออฟไลน์) =====
   เหตุผลจาก deep audit: ข้อมูลสตรีคและแผนวันนี้อยู่ในหน้า Home เท่านั้น
   ผู้ใช้ที่ทำทุกวันแต่ไม่เปิด Home จะไม่รู้ว่าสตรีคขาดหรือยังทำเป้าไม่ครบ
   เราแสดงแบบ "เงียบ" (chip เล็ก 2 อัน) ไม่ใช่กราฟหรือป้ายโฆษณา — เลี่ยงสไตล์ AI ที่ชอบ pill+gradient+glow */
function studioTodayProgress(){
  // "ทำแล้ว/เป้า" ของวันนี้ = จำนวนงานในแผนวันนี้ที่ทำเสร็จ เทียบกับจำนวนงานทั้งหมดของวันนี้
  try{
    const P=window.TGAT1Plan;
    if(P&&typeof P.data==='function'&&typeof P.doneForToday==='function'&&typeof P.tasks==='function'){
      const t=P.tasks()||[], done=P.doneForToday();
      const d=Math.min(done.size, t.length||done.size);
      return {done:d, goal:t.length||0};
    }
  }catch(_){}
  return null;
}
function studioOfflineNow(){ return (typeof navigator!=='undefined'&&navigator.onLine===false); }
/* ความคืบหน้าหลัก 36 บท — อ่านจาก Learning Hub (แหล่งเดียว: TGAT1Hub.state().units)
   นิยาม "จบบท" = สถานะยูนิตเป็น done (คือเรียน+ประเมินครบตามที่ Hub นับ) ไม่ได้เดาจาก其他地方 */
/* ===== v48.38.0 · ค้นหากลาง (คำศัพท์ + วลี + บทเรียน + บทอ่าน) =====
   ทำไมต้องมี: ของในแอปมี 4,017 คำ, 654 วลี, 36 บท, 20 บทอ่าน — แต่ละที่ต้องเดินเข้าไปหาเอง
   แนวทางเดียวกับ Linear/Notion: ปุ่มเดียวในหัวแถบ เปิดแผงค้นหา พิมพ์แล้วเห็นผลทันที ไม่เปลี่ยนหน้า
   ทุกผลลัพธ์พาไปยังหน้าปลายทางจริงของแอป (ไม่สร้างหน้าใหม่ซ้ำ) */
const SEARCH_LIMIT=6;
let SEARCH_IDX=null;
function studioSearchBuild(){
  const idx={words:[],phrases:[],lessons:[],passages:[]};
  try{
    (STUDIO_DATA.words||[]).forEach((w,i)=>idx.words.push({k:'w',i,t:(w.w||''),s:(w.th||''),q:((w.w||'')+' '+(w.th||'')+' '+(w.pos||'')+' '+(w.cat||'')).toLowerCase()}));
    (STUDIO_DATA.phrases||[]).forEach((w,i)=>idx.phrases.push({k:'p',i,t:(w.w||''),s:(w.th||''),q:((w.w||'')+' '+(w.th||'')+' '+(w.type||'')+' '+(w.context||'')).toLowerCase()}));
    const PD=window.TGAT1_PATH_DATA;
    (PD&&PD.chapters||[]).forEach(ch=>idx.lessons.push({k:'l',n:Number(ch.n),t:'บทที่ '+ch.n+' · '+ch.title,s:ch.en||'',q:((ch.title||'')+' '+(ch.en||'')+' '+(ch.parts&&ch.parts.g||'')).toLowerCase()}));
    (STUDIO_DATA.reading||[]).forEach((x,i)=>idx.passages.push({k:'r',i,t:(x.term||x.title||''),s:(x.meaning||x.topic||''),q:((x.term||x.title||'')+' '+(x.topic||'')+' '+(x.meaning||'')).toLowerCase()}));
  }catch(_){}
  return idx;
}
function studioSearchRun(q){
  const s=String(q||'').trim().toLowerCase();
  if(!s)return null;
  if(!SEARCH_IDX)SEARCH_IDX=studioSearchBuild();
  const take=(arr)=>{const out=[];for(const it of arr){if(it.q.includes(s)){out.push(it);if(out.length>=SEARCH_LIMIT)break}}return out};
  return {words:take(SEARCH_IDX.words),phrases:take(SEARCH_IDX.phrases),lessons:take(SEARCH_IDX.lessons),passages:take(SEARCH_IDX.passages)};
}
function studioSearchRender(q){
  const box=document.getElementById('studioSearchResults');
  if(!box)return;
  const r=studioSearchRun(q);
  if(!r){box.innerHTML='<p class="ss-hint">พิมพ์คำอังกฤษหรือความหมายไทย — ค้นได้ทั้งคำศัพท์ วลี บทเรียน และบทอ่าน</p>';return}
  const group=(title,rows,fmt)=>rows.length?`<div class="ss-group"><div class="ss-group-t">${title}</div>${rows.map(fmt).join('')}</div>`:'';
  const html=
    group('คำศัพท์',r.words,x=>`<button type="button" class="ss-row" ${__act('studioSearchGo','w',x.i)}><b>${studioEsc(x.t)}</b><small>${studioEsc(x.s)}</small></button>`)+
    group('วลี / สำนวน',r.phrases,x=>`<button type="button" class="ss-row" ${__act('studioSearchGo','p',x.i)}><b>${studioEsc(x.t)}</b><small>${studioEsc(x.s)}</small></button>`)+
    group('บทเรียน',r.lessons,x=>`<button type="button" class="ss-row" ${__act('studioSearchGo','l',x.n)}><b>${studioEsc(x.t)}</b><small>${studioEsc(x.s)}</small></button>`)+
    group('บทอ่าน',r.passages,x=>`<button type="button" class="ss-row" ${__act('studioSearchGo','r',x.i)}><b>${studioEsc(x.t)}</b><small>${studioEsc(x.s)}</small></button>`);
  box.innerHTML=html||`<p class="ss-hint">ไม่พบ "${studioEsc(q)}" — ลองพิมพ์สั้นลงหรือใช้คำอังกฤษ</p>`;
}
window.studioSearchGo=function(kind,ref){
  studioCloseModal();
  try{
    if(kind==='w'){STUDIO_VTAB='words';STUDIO_VQUERY='';studioNav('vocab');setTimeout(()=>studioWordDetail(ref),260);return}
    if(kind==='p'){STUDIO_VTAB='phrases';STUDIO_VQUERY='';studioNav('vocab');setTimeout(()=>studioPhraseDetail(ref),260);return}
    if(kind==='l'){window.TGAT1Hub.openUnit(ref);return}
    if(kind==='r'){studioNav('reading');}
  }catch(e){studioToast('เปิดผลลัพธ์ไม่สำเร็จ: '+(e&&e.message||e))}
};
window.studioSearchOpen=function(){
  studioModal(`<div class="ss-wrap"><div class="st-eyebrow">SEARCH</div>
    <h2 class="ss-title">ค้นหาทั้งแอป</h2>
    <input id="studioSearchInput" class="ss-input" type="search" autocomplete="off" placeholder="คำศัพท์ ความหมาย บทเรียน…"
      data-input-act="call" data-fn="studioSearchRender" data-pass="val" aria-label="ค้นหาคำศัพท์ วลี บทเรียน และบทอ่าน">
    <div id="studioSearchResults" class="ss-results" aria-live="polite"><p class="ss-hint">พิมพ์คำอังกฤษหรือความหมายไทย — ค้นได้ทั้งคำศัพท์ วลี บทเรียน และบทอ่าน</p></div></div>`);
  const m=document.getElementById('studioModal');if(m)m.classList.add('ss-modal');
  setTimeout(()=>{const i=document.getElementById('studioSearchInput');if(i)i.focus()},30);
};
function studioPlanProgress(){
  try{
    const H=window.TGAT1Hub, DATA=window.TGAT1_PATH_DATA;
    if(!H||typeof H.state!=='function'||!DATA||!Array.isArray(DATA.chapters))return null;
    const total=DATA.chapters.length;
    const units=(H.state()||{}).units||{};
    let done=0;
    DATA.chapters.forEach(ch=>{const u=units[String(ch.n)];if(u&&u.st==='done')done++});
    const next=(DATA.chapters.find(ch=>{const u=units[String(ch.n)];return !u||u.st!=='done'})||null);
    return {done,left:Math.max(0,total-done),total,nextN:next?Number(next.n):null,nextTitle:next?next.title:null};
  }catch(_){return null}
}
/* ===== v48.38.1 · aria-pressed ให้แท็บตัวกรอง =====
   แท็บกรอง (.st-tab) บอกสถานะด้วยสีเท่านั้น (class active) — ผู้ใช้ screen reader ไม่รู้ว่าอันไหนถูกเลือก
   ใช้ MutationObserver ตัวเดียวเติม aria-pressed ให้ทุกแท็บที่ถูกวาดใหม่ (ไม่ต้องแก้ทุกเทมเพลต) */
function studioSyncTabStates(){
  try{
    document.querySelectorAll('.st-tab').forEach(t=>{
      const on=t.classList.contains('active');
      if(t.getAttribute('aria-pressed')!==String(on))t.setAttribute('aria-pressed',String(on));
      if(!t.hasAttribute('type')&&t.tagName==='BUTTON')t.type='button';
    });
  }catch(_){}
}
(function(){
  let q=false;
  const run=()=>{q=false;studioSyncTabStates()};
  const kick=()=>{if(q)return;q=true;requestAnimationFrame(run)};
  try{
    const app=document.getElementById('app');
    if(app&&window.MutationObserver)new MutationObserver(kick).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',kick);else kick();
  }catch(_){}
})();
function studioRenderTopbarStatus(){
  const set=(sel,fn)=>{const e=document.getElementById(sel);if(e)fn(e)};
  const sk=studioStreakLive();
  set('studioStreakN',e=>{e.textContent=String(sk)});
  set('studioStreak',e=>{
    e.classList.toggle('is-empty',sk===0);
    e.title=sk?`ฝึกติดต่อกัน ${sk} วัน`:'ยังไม่ได้เริ่มสตรีค';
  });
  const p=studioTodayProgress();
  set('studioGoalN',e=>{e.textContent=p?`${p.done}/${p.goal}`:'—'});
  set('studioGoal',e=>{
    if(!p){e.hidden=true;return}
    e.hidden=false;
    const full=p.goal>0&&p.done>=p.goal;
    e.classList.toggle('is-done',full);
    e.title=full?'ทำครบเป้าวันนี้แล้ว':`วันนี้ทำได้ ${p.done} จาก ${p.goal} งาน`;
  });
  set('studioOffline',e=>{e.hidden=!studioOfflineNow()});
}
/* แผนวันนี้ (smart-dashboard) โหลดทีหลัง studioUpdateChrome จึงต้องวาดซ้ำหลังบูตเสร็จ */
try{
  const kick=()=>{try{studioRenderTopbarStatus()}catch(_){}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(kick,0));
  else setTimeout(kick,0);
  setTimeout(kick,600); setTimeout(kick,1800);
}catch(_){}
window.addEventListener('online',studioRenderTopbarStatus);
window.addEventListener('offline',studioRenderTopbarStatus);
function studioUpdateChrome(page){const map={home:['HOME','สวัสดี ยินดีต้อนรับกลับ'],profile:['MY PROFILE','โปรไฟล์ของฉัน'],vocab:['VOCABULARY','Vocabulary Center'],exam:['EXAM CENTER','ศูนย์สอบ TGAT1'],game:['GAME CENTER','Game Center'],analytics:['ANALYTICS','สถิติพัฒนาการ'],settings:['SETTINGS','ตั้งค่าและสำรองข้อมูล']};const x=map[page]||map.home;document.getElementById('studioCrumb').textContent=x[0];document.getElementById('studioTitle').textContent=(page==='home'?'ภาพรวมการเตรียมสอบ':x[1]);document.getElementById('studioXP').textContent=studioXP().toLocaleString()+' XP';document.getElementById('studioAvatar').textContent=(STUDIO_PROFILE.name||'S').trim().slice(0,1).toUpperCase();/* v48.29.0 — เดิม bottom nav ใช้ data-page===page ตรง ๆ
     แต่หน้า reading/analytics/settings/profile ไม่มีปุ่มของตัวเอง (อยู่ในเมนู "เพิ่มเติม")
     ผู้ใช้จึงไม่เห็นว่าตัวเองอยู่หน้าไหนเลย (วัดจริง: 4 จาก 9 หน้า ไม่มี active)
     แก้: ปุ่ม "เพิ่มเติม" ถือว่า active เมื่ออยู่หน้าย่อยเหล่านั้น + ใส่ aria-current ให้ screen reader */
  try{studioRenderTopbarStatus()}catch(_){}
  const MORE_PAGES=['reading','analytics','settings','profile'];
  const NAV_ALIAS={grammar:'hub'};
  /* v48.30.0 — ปุ่ม "เพิ่มเติม" เป็นทางเข้าของ 4 หน้า ผู้ใช้ไม่รู้ว่าข้างในมีอะไร
     ใส่จุดเล็กเมื่อมี "ของรออยู่" (ข้อที่ต้องทบทวน / สำเนาข้อมูลให้กู้) */
  try{
    const moreBtn=document.querySelector('.studio-mobile-nav [data-page="more"]');
    if(moreBtn){
      let dot=false;
      try{
        const h=JSON.parse(localStorage.getItem('tgat1_learning_hub_v1')||'{}');
        dot=!!(h&&h.errors&&typeof h.errors==='object'&&Object.keys(h.errors).length);
      }catch(_){}
      try{
        for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/__backup_schema\d+$/.test(k)){dot=true;break}}
      }catch(_){}
      moreBtn.classList.toggle('has-new',dot);
      if(dot)moreBtn.setAttribute('data-hint','มีรายการรออยู่');else moreBtn.removeAttribute('data-hint');
    }
  }catch(_){}
  document.querySelectorAll('[data-page]').forEach(b=>{
    const on=b.dataset.page===page||b.dataset.page===NAV_ALIAS[page]||(b.dataset.page==='more'&&MORE_PAGES.includes(page));
    b.classList.toggle('active',on);
    if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  });}
function studioNav(page){/* v40.8.0: a finished vocabulary session keeps Q only to show its result; leaving it must not warn about unsaved progress. */if(Q&&typeof STUDIO_SESSION_FINISHED!=='undefined'&&STUDIO_SESSION_FINISHED&&page!==STUDIO_PAGE)Q=null;const _vltBusy=Boolean(VLT_RUN&&(VLT_RUN.mode==='mock'||Object.keys(VLT_RUN.answers||{}).length>0));const _qBusy=Boolean(Q&&(Q.mode==='tgat'||Q.i>0||Q.ans!==null||(Q.qs&&Q.qs[Q.i]&&Q.qs[Q.i].use&&Q.qs[Q.i].use.length>0)));if((_vltBusy||_qBusy)&&page!==STUDIO_PAGE){TGConfirm('กำลังทำแบบฝึกอยู่ หากออกจากหน้านี้ความคืบหน้ารอบปัจจุบันอาจไม่ถูกบันทึก ต้องการออกหรือไม่?').then(ok=>{if(!ok)return;if(VLT_RUN){try{if(VLT_RUN.mode==='mock'&&typeof window.TGAT1ExamDraftWrite==='function')window.TGAT1ExamDraftWrite(VLT_RUN)}catch(_){}VLT_stopTimer();VLT_RUN=null;}if(Q){studioClearSession();stopExamClock();Q=null;}studioNavNow(page)});return}if(VLT_RUN&&!_vltBusy&&page!==STUDIO_PAGE){VLT_stopTimer();VLT_RUN=null;}if(Q&&!_qBusy&&page!==STUDIO_PAGE){stopExamClock();Q=null;}studioNavNow(page)}function studioNavNow(page){const prev=STUDIO_PAGE;if(typeof window.studioCloseModal==='function'){try{window.studioCloseModal()}catch(_){}}else{const m=document.getElementById('studioModal');if(m)m.remove()}if(page!==STUDIO_PAGE){STUDIO_FLASH=null;STUDIO_FLASH_REVEALED=false}STUDIO_PAGE=page;STUDIO_VPAGE=0;try{window.dispatchEvent(new CustomEvent('tgat1:nav',{detail:{page,prev}}))}catch(_){}studioUpdateChrome(page);studioRender()}
function studioRender(){
 const __app=document.getElementById('app');if(!__app)return;
 const __page=STUDIO_PAGE;
 try{ // v48.25: deferred scripts (learning-hub.js, premium.js) add Home cards through
      // TGAT1_addHomeHook. Re-run them after every Home repaint so cards survive re-render.
   if(__page==='home'&&Array.isArray(window.__TGAT1_HOME_HOOKS)){
     for(const __fn of window.__TGAT1_HOME_HOOKS){try{__fn()}catch(_){}}
   }
 }catch(_){}
 const app=__app;const page=__page;if((page==='exam'||page==='analytics')&&!VLT_BANK.length){const status=document.createElement('div');status.className='st-card';status.setAttribute('role','status');status.textContent='กำลังโหลดคลังข้อสอบ…';app.replaceChildren(status);VLT_ensureBank().then(()=>{if(STUDIO_PAGE===page)studioRender()}).catch(e=>{console.error(e);studioToast(e.message||'โหลดคลังข้อสอบไม่สำเร็จ')});return;}switch(page){case'home':studioHome();break;case'profile':studioProfile();break;case'vocab':studioVocabulary();break;case'exam':studioExam();break;case'reading':if(typeof renderReading==='function')renderReading();else studioHome();break;case'grammar':if(typeof renderGrammar==='function')renderGrammar();else studioHome();break;case'hub':if(window.TGAT1Hub&&typeof TGAT1Hub.open==='function')TGAT1Hub.open();else studioHome();break;case'game':studioGame();break;case'analytics':studioAnalytics();break;case'settings':studioSettings();break;default:studioHome()}
 /* v48.25: deferred scripts (learning-hub.js / premium.js) attach Home cards via TGAT1_addHomeHook.
    Their hooks ran before this repaint, so run them again now that the DOM is fresh. */
 if(page==='home'&&Array.isArray(window.__TGAT1_HOME_HOOKS)){
   for(const __h of window.__TGAT1_HOME_HOOKS){try{__h()}catch(_){}}
 }}
function home(){try{stopExamClock();Q=null}catch(e){(window.TGAT1_ERR||Object)(e,'app')}if(typeof VLT_stopTimer==='function')VLT_stopTimer();if(typeof VLT_RUN!=='undefined')VLT_RUN=null;if(window.TGAT1Island&&typeof TGAT1Island.sync==='function')TGAT1Island.sync();STUDIO_PAGE='home';studioUpdateChrome('home');studioHome()}
function VLT_home(){if(typeof VLT_stopTimer==='function')VLT_stopTimer();if(typeof VLT_RUN!=='undefined')VLT_RUN=null;if(window.TGAT1Island&&typeof TGAT1Island.sync==='function')TGAT1Island.sync();STUDIO_PAGE='exam';studioUpdateChrome('exam');studioExam()}
function VLT_open(){VLT_stopTimer();VLT_RUN=null;if(window.TGAT1Island&&typeof TGAT1Island.sync==='function')TGAT1Island.sync();STUDIO_PAGE='exam';studioUpdateChrome('exam');studioExam()}
/* ===== v48.38.0 · การ์ด "ทำต่อจากเดิม" บนหน้าแรก =====
   ที่มา: หน้าแรกเดิมใช้พื้นที่ส่วนใหญ่กับ XP/ACCURACY ของเมื่อวาน แต่ไม่มีทางลัดกลับเข้าบทเรียน
   ที่ค้างอยู่ ผู้ใช้ต้องเปิด Learning Hub แล้วไล่หาเอง — การ์ดนี้ตอบคำถามเดียว "ขั้นต่อไปคืออะไร" แล้วพาไปเลย
   ข้อมูลมาจาก TGAT1Hub (แหล่งเดียว) ไม่คำนวณซ้ำ */
function studioContinueCard(){
  const P=studioPlanProgress();
  if(!P)return '';
  /* ถ้าคลังข้อยังไม่ถูกโหลด (โหลดแบบ lazy) ให้โหลดแล้ววาดการ์ดนี้ใหม่ — ตัวเลขบนปุ่มจะได้ไม่โกหก */
  if(!(typeof VLT_BANK!=='undefined'&&VLT_BANK.length)&&typeof VLT_ensureBank==='function'&&!studioContinueCard._asked){
    studioContinueCard._asked=true;
    VLT_ensureBank().then(()=>{
      const el=document.querySelector('.cont-card');
      const html=studioContinueCard();
      if(el&&html)el.outerHTML=html;
    }).catch(()=>{});
  }
  const wrongN=studioRecentWrongQs(10).length;
  let next=null;
  try{ next=window.TGAT1Hub&&window.TGAT1Hub.nextAction?window.TGAT1Hub.nextAction():null; }catch(_){ next=null }
  /* nextAction() คืน k='step' + step='lesson'|'assess' จึงต้องอ่านสองชั้น ไม่ใช่กุญแจชั้นเดียว */
  const kind=next?next.k:null;
  const sub=next&&next.step?next.step:null;
  const key=kind==='step'?('step-'+sub):kind;
  const stepTh=({ 'step-lesson':'เรียนเนื้อหา','step-assess':'ทำแบบประเมินบท',
    remed:'ซ่อมจุดที่พลาด',mock:'สอบจำลอง',resume:'เรียนต่อจากที่ค้าง',external:'ทำชุดฝึกที่ค้าง',
    wait:'รอวันถัดไป',finished:'จบแผนแล้ว' }[key])||'';
  const title=P.nextTitle?`บทที่ ${P.nextN} · ${P.nextTitle}`:'แผนเรียนครบทุกบทแล้ว';
  /* จำนวนวันถึงวันสอบ: อ่านจากโปรไฟล์ก่อน ถ้าไม่มีจึงใช้ค่าตั้งต้นของแผน (แหล่งเดิม ไม่สร้างใหม่) */
  let daysLeft=null;
  try{
    const ex=(STUDIO_PROFILE&&STUDIO_PROFILE.examDate)||(window.TGAT1_PATH_DATA&&window.TGAT1_PATH_DATA.examDefault);
    if(ex){const t=new Date(ex+'T00:00:00').getTime();if(Number.isFinite(t))daysLeft=Math.ceil((t-Date.now())/86400000);}
  }catch(_){}
  const examTxt=daysLeft!=null&&daysLeft>0?` · อีก ${daysLeft} วันถึงวันสอบ`:'';
  const action=P.nextN&&['step-lesson','step-assess','remed','resume','mock','external'].includes(key)
    ? `<button type="button" class="cont-btn" ${__act('TGAT1Hub.step',P.nextN,String(sub==='assess'?'assess':'lesson'))}>${stepTh} →</button>`
    : '';
  return `<section class="cont-card" aria-label="ทำต่อจากจุดที่ค้างไว้">
    <div class="cont-main">
      <div class="cont-kicker">ทำต่อจากเดิม${stepTh?' · '+studioEsc(stepTh):''}</div>
      <div class="cont-title">${studioEsc(title)}</div>
      <div class="cont-meta"><span class="cont-num">${P.done}<span>/${P.total}</span></span> บทที่จบแล้ว · เหลืออีก ${P.left} บท${examTxt}</div>
      <div class="cont-links">
        ${wrongN?`<button type="button" class="cont-review" data-act="call" data-fn="studioReviewRecentWrong" data-args="[10]">ทบทวนข้อที่พลาด · ${wrongN} ข้อ</button>`:''}
        <button type="button" class="cont-review" data-act="call" data-fn="TGAT1Hub.open">ดูแผนและเส้นทางทั้ง 48 บท</button>
      </div>
    </div>
    ${action}
  </section>`;
}
/* ===== v48.38.0 · ปุ่ม "ทบทวนข้อผิดล่าสุด 10 ข้อ" =====
   ที่มา: สมุดข้อผิดมีอยู่แล้วแต่เข้าถึงได้เฉพาะใน Learning Hub และกดยาก
   เราใช้ "ข้อที่ยังตอบผิดค้างอยู่" จากสมุดข้อผิด (เรียงใหม่สุดก่อน) แล้วเริ่มรอบฝึกปกติของแอป
   ถ้าข้อเหล่านั้นมีในคลังข้อสอบ จะเปิดโหมดแก้มือทันที (ใช้ VLT_begin ตัวเดิม ไม่สร้าง engine ที่สอง) */
function studioRecentWrongIds(n){
  const out=[];
  try{
    const rows=JSON.parse(localStorage.getItem('tgat1_studio_error_notebook_v2')||'[]');
    if(Array.isArray(rows)){
      rows.slice().sort((a,b)=>(Number(b&&b.at)||0)-(Number(a&&a.at)||0))
        .forEach(r=>{const id=r&&r.id?String(r.id):'';if(id&&!out.includes(id))out.push(id)});
    }
  }catch(_){}
  return out.slice(0,n||10);
}
/* นับเฉพาะข้อที่ "เปิดได้จริง" ในคลังปัจจุบัน — ตัวเลขบนปุ่มต้องไม่โกหก */
function studioRecentWrongQs(n){
  const ids=studioRecentWrongIds(n);
  try{
    const has=typeof VLT_BANK!=='undefined'&&Array.isArray(VLT_BANK)&&VLT_BANK.length&&typeof VLT_get==='function';
    if(!has)return ids.map(()=>({}));      // ยังไม่โหลดคลัง: คืนความยาวเท่าเดิมเพื่อไม่ให้ตัวเลขกระพริบ
    return ids.map(id=>VLT_get(id)).filter(Boolean);
  }catch(_){return []}
}
function studioReviewRecentWrong(n){
  const ids=studioRecentWrongIds(n||10);
  if(!ids.length){studioToast('ยังไม่มีข้อที่ตอบผิดให้ทบทวน — ทำชุดฝึกก่อนนะ');return}
  const run=()=>{
    const qs=ids.map(id=>(typeof VLT_get==='function'?VLT_get(id):null)).filter(Boolean).slice(0,n||10);
    if(!qs.length){studioToast('ข้อที่เคยผิดชุดนี้ไม่ได้อยู่ในคลังข้อสอบปัจจุบัน');return}
    const shuffled=typeof VLT_shuffle==='function'?VLT_shuffle(qs):qs;
    VLT_begin({mode:'practice',label:`ทบทวนข้อผิดล่าสุด ${shuffled.length} ข้อ`,qs:shuffled.map(q=>({...q,userAnswer:null})),index:0,answers:{},score:0,combo:0,reviewOn:true});
  };
  if(!VLT_BANK.length&&typeof VLT_ensureBank==='function'){VLT_ensureBank().then(run).catch(e=>studioToast(e.message));return}
  run();
}
window.studioReviewRecentWrong=studioReviewRecentWrong;
function studioHome(){
 const app=document.getElementById('app'),acc=studioAccuracy(),mocks=studioMockHistory(),latest=mocks[0],weak=studioWeakPart(),due=studioDueWords().length,miss=Object.keys(VLT_STATE.missed||{}).length,learned=studioWordLearned(),done=studioCompleted();
 const first=STUDIO_PROFILE.name?`กลับมาแล้ว ${studioEsc(STUDIO_PROFILE.name)}`:'เริ่มสร้างเส้นทางภาษาอังกฤษของคุณ';
 let coachTitle='เริ่มจากการวัดระดับจริง';let coachText='ตอนนี้ยังไม่มีผลจำลองสอบ TGAT1 มากพอให้วิเคราะห์จุดอ่อนหรือความพร้อม เริ่มจากทำชุดจำลอง 60 ข้อ แล้วระบบจะวิเคราะห์จากคำตอบจริง';let coachAction=`<button class="st-btn" data-act="call" data-fn="studioNav" data-args="[&quot;exam&quot;]">เริ่มทำชุดวัดระดับ <span>→</span></button>`;
 if(weak){coachTitle='โฟกัสที่ '+studioEsc(weak.name);coachText=weak.acc===null?`พบข้อที่เคยตอบผิด ${Number(weak.total)||0} ข้อในหมวดนี้ ลองกลับไปฝึกและอ่านเหตุผลประกอบ`:`ข้อมูลการทำข้อสอบบ่งชี้ว่าหมวดนี้มีความแม่นยำ ${Number(weak.acc)||0}% จาก ${Number(weak.total)||0} ข้อที่บันทึกไว้ ลองฝึกเฉพาะหมวดนี้ก่อน` ;coachAction=`<button class="st-btn" ${__act('VLT_startCategory',weak.id)}>ฝึก ${studioEsc(weak.name)} <span>→</span></button>`;}
 const latestCard=latest?`<div class="st-kpi-value">${latest.score}/100</div><div class="st-kpi-foot">ชุดจำลองล่าสุด · ${new Date(latest.at).toLocaleDateString('th-TH')}</div>`:`<div class="st-kpi-value">—</div><div class="st-kpi-foot">ยังไม่มีผลชุดจำลองเต็ม</div>`;
 app.innerHTML=`<section class="st-hero"><div class="st-eyebrow">YOUR PERSONAL EXAM STUDIO · ${new Date().toLocaleDateString('th-TH',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div><div class="st-title">${first}</div><p class="st-subtitle">ฝึกอย่างมีเป้าหมาย เห็นจุดที่ต้องพัฒนา และติดตามความก้าวหน้าจากข้อมูลที่คุณทำจริง</p><div class="st-inline"><button class="st-btn secondary" data-act="call" data-fn="studioNav" data-args="[&quot;exam&quot;]">📝 ไปศูนย์สอบ</button><button class="st-btn ghost" style="color:#fff;border-color:#ffffff66" data-act="call" data-fn="studioNav" data-args="[&quot;vocab&quot;]">▤ เปิดคลังศัพท์</button></div></section>
 <div class="st-grid four u-mt-16"><div class="st-card st-kpi"><div class="st-kpi-label">ความแม่นยำข้อสอบ</div><div class="st-kpi-value">${acc===null?'—':acc+'%'}</div><div class="st-kpi-foot">${VLT_STATE.answered.toLocaleString()} ข้อที่ตอบและบันทึก</div></div><div class="st-card st-kpi"><div class="st-kpi-label">XP สะสม · Level ${studioLevel()}</div><div class="st-kpi-value">${studioXP().toLocaleString()}</div><div class="st-kpi-foot">จากกิจกรรมฝึกทั้งสองระบบ</div></div><div class="st-card st-kpi"><div class="st-kpi-label">วันฝึกต่อเนื่อง</div><div class="st-kpi-value">🔥 ${studioStreak()}</div><div class="st-kpi-foot">Streak จากกิจกรรมที่บันทึกไว้</div></div><div class="st-card st-kpi"><div class="st-kpi-label">คำศัพท์ที่ทำเครื่องหมายว่ารู้แล้ว</div><div class="st-kpi-value">${learned.toLocaleString()}</div><div class="st-kpi-foot">จาก ${STUDIO_DATA.words.length.toLocaleString()} คำ</div></div></div>
 <div class="st-main-grid u-mt-17"><div class="st-card"><div class="st-eyebrow">PERSONAL LEARNING COACH</div><h2 class="st-title" style="font-size:23px">${coachTitle}</h2><p class="st-subtitle">${coachText}</p><div class="st-coach-note"><span>🧭</span><div><b>แผนที่แนะนำสำหรับวันนี้</b><p>${weak?'ทำแบบฝึกเฉพาะหมวดจุดอ่อน 10 ข้อ แล้วทบทวนคำตอบที่ผิด':'เริ่มชุดจำลองเต็ม 60 ข้อ เพื่อสร้างข้อมูลพื้นฐานสำหรับวิเคราะห์รายทักษะ'}</p></div></div><div class="st-inline" style="margin-top:15px">${coachAction}${miss?`<button class="st-btn secondary" data-act="call" data-fn="VLT_startReview">ทบทวนข้อผิด (${miss})</button>`:''}${due?`<button class="st-btn ghost" data-act="call" data-fn="studioStartFlashcards">ทบทวนศัพท์ถึงกำหนด (${due})</button>`:''}</div></div>
 <div class="st-card"><div class="st-eyebrow">LATEST EXAM RESULT</div><h2 style="font-size:17px;margin:5px 0 8px">ผลสอบจำลองล่าสุด</h2>${latestCard}<div class="st-divider"></div><div class="st-row"><div><b>ชุดที่พิชิตแล้ว</b><small>Full mock sets</small></div><div class="right"><b>${done}/20</b></div></div><div class="st-progress"><i style="width:${done/20*100}%"></i></div><div style="margin-top:13px"><button class="st-btn secondary full" data-act="call" data-fn="studioNav" data-args="[&quot;analytics&quot;]">ดูสถิติทั้งหมด →</button></div></div></div>
 <div class="st-section-head"><div><h2>เลือกศูนย์การเรียน</h2><p>ทุกเครื่องมืออยู่ในแถบเดียว ไม่ต้องย้อนหาหน้าเดิม</p></div></div>
 <div class="st-grid three"><button class="st-action-card" data-act="call" data-fn="studioNav" data-args="[&quot;vocab&quot;]"><span class="st-icon-box" data-icon="layout-list"></span><span><b>Vocabulary Center</b><small>${STUDIO_DATA.words.length.toLocaleString()} คำ · ${STUDIO_DATA.phrases.length} วลี · flashcards & spaced repetition</small></span></button><button class="st-action-card" data-act="call" data-fn="studioNav" data-args="[&quot;exam&quot;]"><span class="st-icon-box" data-icon="pencil"></span><span><b>Exam Center</b><small>1,200 ข้อฝึก · 20 ชุดเต็ม · 5 ทักษะ</small></span></button><button class="st-action-card" data-act="call" data-fn="studioNav" data-args="[&quot;game&quot;]"><span class="st-icon-box" data-icon="sparkles"></span><span><b>Game Center</b><small>มินิเกมศัพท์ · ภารกิจ · สปรินต์</small></span></button></div>
 <div class="st-section-head"><div><h2>ความคืบหน้าการสอบ</h2><p>แยกตามทักษะจากผลชุดจำลองที่ส่งแล้วเท่านั้น</p></div><button class="st-link" data-act="call" data-fn="studioNav" data-args="[&quot;analytics&quot;]">ดูรายละเอียด →</button></div><div class="st-card">${studioPartStats().some(x=>x.total)?studioPartStats().map(x=>`<div class="st-bar-row"><span class="name">${studioEsc(x.name)}</span><div class="st-chart-bar"><i style="width:${Math.max(0,Math.min(100,Number(x.acc)||0))}%"></i></div><b>${x.acc==null?'—':x.acc+'%'}</b></div>`).join(''):'<div class="st-empty">ยังไม่มีข้อมูลแยกทักษะ · ทำชุดจำลองเต็มเพื่อเริ่มเก็บสถิติ</div>'}</div>
 <p class="st-footer-note">คะแนนและการวิเคราะห์เป็นผลจากข้อมูลฝึกภายในแอป ไม่ใช่คะแนนทางการหรือการรับประกันผลสอบ · คะแนนความพร้อมจะไม่แสดงจนกว่าจะมีผลสอบจำลองที่บันทึกจริง</p>`;
}
function studioProfile(){const app=document.getElementById('app'),p=STUDIO_PROFILE,history=studioMockHistory(),acc=studioAccuracy();app.innerHTML=`<section class="pf-hero"><div class="pf-avatar">${studioEsc((p.name||'S').trim().slice(0,1).toUpperCase())}</div><div class="pf-id"><div class="st-eyebrow">LEARNER PROFILE</div><h1 class="pf-name">${studioEsc(p.name||'โปรไฟล์ผู้เรียน')}</h1><p class="pf-meta">เป้าหมาย ${Number(p.target)||75} คะแนน · ${Number(p.dailyGoal)||30} นาทีต่อวัน</p></div><div class="pf-chips"><span class="pf-chip"><b>Lv ${studioLevel()}</b><small>ระดับ</small></span><span class="pf-chip"><b>${studioXP().toLocaleString()}</b><small>XP</small></span><span class="pf-chip"><b>🔥 ${studioStreak()}</b><small>วันต่อเนื่อง</small></span></div></section>
<div class="st-section-head"><div><h2>เป้าหมายการเรียน</h2><p>ใช้เป็นข้อมูลให้ Coach จัดแผนฝึกของคุณ</p></div></div>
<form class="pf-card" data-submit-act="call" data-fn="studioSaveProfile" data-pass="ev"><div class="pf-form"><div class="st-field pf-full"><label for="pname">ชื่อที่ใช้แสดง</label><input id="pname" class="st-input" maxlength="40" placeholder="เช่น Beam" value="${studioEsc(p.name||'')}"></div><div class="st-field"><label for="ptarget">คะแนนเป้าหมาย TGAT1</label><input id="ptarget" class="st-input" type="number" min="0" max="100" value="${Number(p.target)||75}"><small class="pf-hint">ช่วง 0–100</small></div><div class="st-field"><label for="pexam">วันสอบ (ถ้าทราบ)</label><input id="pexam" class="st-input" type="date" value="${studioEsc(p.examDate||((window.TGAT1_PATH_DATA&&window.TGAT1_PATH_DATA.examDefault)||''))}" data-input-act="call" data-fn="__APP_ACTS.pexamPreview" data-pass="val"><small class="pf-hint" id="pexamTh">${studioThaiDate(p.examDate||((window.TGAT1_PATH_DATA&&window.TGAT1_PATH_DATA.examDefault)||''))||'—'}</small></div><div class="st-field pf-full"><label for="pgoal">เวลาเรียนต่อวัน</label><select id="pgoal" class="st-select">${[15,20,30,45,60,90,120,150,180].map(n=>`<option value="${n}" ${Number(p.dailyGoal)===n?'selected':''}>${n} นาที</option>`).join('')}</select></div></div><div class="pf-foot"><button class="st-btn" type="submit">บันทึกโปรไฟล์</button><span class="pf-saved">บันทึกในเบราว์เซอร์นี้</span></div></form>
<div class="st-section-head"><div><h2>ภาพรวม</h2><p>สรุปจากข้อมูลที่บันทึกอยู่ตอนนี้</p></div></div>
<div class="st-grid four"><div class="st-card st-kpi"><div class="st-kpi-label">คะแนนเป้าหมาย</div><div class="st-kpi-value">${Number(p.target)||75}</div><div class="st-kpi-foot">คะแนนเต็ม 100</div></div><div class="st-card st-kpi"><div class="st-kpi-label">ชุดสอบเต็มที่ทำแล้ว</div><div class="st-kpi-value">${history.length}</div><div class="st-kpi-foot">จาก 20 ชุด</div></div><div class="st-card st-kpi"><div class="st-kpi-label">คำศัพท์รู้แล้ว</div><div class="st-kpi-value">${studioWordLearned()}</div><div class="st-kpi-foot">บันทึกจาก Vocabulary Center</div></div><div class="st-card st-kpi"><div class="st-kpi-label">ความแม่นยำข้อสอบ</div><div class="st-kpi-value">${acc===null?'—':acc+'%'}</div><div class="st-kpi-foot">จากข้อที่มีคำตอบบันทึก</div></div></div>
<div class="st-section-head"><div><h2>ประวัติการสอบจำลอง</h2><p>รายการล่าสุดที่บันทึกไว้</p></div></div>
<div class="pf-card pf-list">${history.length?history.slice(0,8).map(h=>{const pc=Math.round((h.score||0));return `<div class="pf-row"><div class="pf-row-main"><b>ชุด ${h.setNo||'—'} · ${h.score}/100</b><small>${new Date(h.at).toLocaleDateString('th-TH')}</small></div><div class="pf-bar"><i style="width:${pc}%"></i></div><span class="pf-pct">${pc}%</span></div>`}).join(''):'<div class="st-empty">ยังไม่มีประวัติสอบจำลองเต็มชุด</div>'}</div>
<div class="st-section-head"><div><h2>ความสำเร็จ</h2><p>เหรียญและหมุดหมายที่ปลดล็อกแล้ว</p></div></div>
<div class="pf-badges">${[['first','🌱','เริ่มฝึกแล้ว'],['100','💯','ทำครบ 100 ข้อ'],['500','🏅','ทำครบ 500 ข้อ'],['perfect','✨','คะแนนเต็มในรอบฝึก'],['sets5','📘','พิชิต 5 ชุด'],['sets20','🏆','พิชิตครบ 20 ชุด'],['streak3','🔥','ฝึกต่อเนื่อง 3 วัน']].map(b=>`<div class="pf-badge ${(VLT_STATE.badges||[]).includes(b[0])?'':'locked'}"><span>${b[1]}</span><small>${b[2]}</small></div>`).join('')}</div>`}
function studioSaveProfile(e){e.preventDefault();STUDIO_PROFILE={...STUDIO_PROFILE,name:document.getElementById('pname').value.trim(),target:Math.max(0,Math.min(100,Number(document.getElementById('ptarget').value)||75)),examDate:document.getElementById('pexam').value,dailyGoal:Number(document.getElementById('pgoal').value)||30};const profileSaved=studioSave(STUDIO_STORE,STUDIO_PROFILE);studioUpdateChrome('profile');studioProfile();if(profileSaved)studioToast('บันทึกโปรไฟล์แล้ว')}
// V12.1 performance: build normalized search text once instead of joining/lowercasing
// every vocabulary record on every keystroke. This is presentation-only metadata.
(function studioBuildSearchIndex(){
  try {
    (STUDIO_DATA.words||[]).forEach((x,i)=>{x._studioIndex=i;x._studioSearch=[x.w,x.th,x.pos,x.cat,x.level,x.source].join(' ').toLocaleLowerCase('th-TH')});
    (STUDIO_DATA.phrases||[]).forEach(x=>{x._studioSearch=[x.w,x.th,x.type,x.context,x.example,x.source].join(' ').toLocaleLowerCase('th-TH')});
    (STUDIO_DATA.synonyms||[]).forEach(x=>{x._studioSearch=[x.words,x.th,x.note].join(' ').toLocaleLowerCase('th-TH')});
    (STUDIO_DATA.antonyms||[]).forEach(x=>{x._studioSearch=[x.a,x.b,x.th].join(' ').toLocaleLowerCase('th-TH')});
    (STUDIO_DATA.families||[]).forEach(x=>{x._studioSearch=[x.root,x.family].join(' ').toLocaleLowerCase('th-TH')});
    (STUDIO_DATA.reading||[]).forEach(x=>{x._studioSearch=[x.term,x.meaning,x.strategy].join(' ').toLocaleLowerCase('th-TH')});
    (STUDIO_DATA.confused||[]).forEach(x=>{x._studioSearch=[x.a,x.b,x.note].join(' ').toLocaleLowerCase('th-TH')});
  } catch(e) { /* Keep the original search path as a safe fallback. */ }
})();
/* v48.38.3 — ป้ายสถานะบนการ์ดคำศัพท์ (เดิมสถานะถูกยัดในบรรทัด meta สีจาง อ่านไม่ออก)
   จัดลำดับความสำคัญ: ถึงเวลาทบทวน > ต้องทบทวน > รู้แล้ว > ใหม่ */
function studioWordStatusTag(x,st){
 const due=st&&Number(st.due)&&Number(st.due)<=Date.now()&&st.status==='known';
 if(st&&st.status==='again')return '<i class="sw39-tag learning">↻ ต้องทบทวน</i>';
 if(st&&st.status==='known'&&due)return '<i class="sw39-tag due">⏰ ถึงเวลาทบทวน</i>';
 if(st&&st.status==='known')return '<i class="sw39-tag known">✓ รู้แล้ว</i>';
 /* ไม่มีป้ายสำหรับคำใหม่ — 50/50 ใบเป็นคำใหม่หมด ป้าย "ใหม่" ทุกใบไม่ได้บอกอะไรและกลายเป็นของประดับ */
 return '';
}
function studioVocabulary(){
 /* v48.29 HOTFIX: ต้องเช็ค __vocabLoaded ไม่ใช่แค่ words.length — ตอนบูตมี 2,058 คำจาก V
    อยู่แล้ว ทำให้ข้ามการโหลด data-vocab.js ไป และคลังคำศัพท์แสดงแค่ครึ่งเดียว */
 if(!window.__vocabLoaded){
   const app=document.getElementById('app');
   if(app)app.innerHTML='<div class="st-card u-mt-0"><div class="st-eyebrow">VOCABULARY</div><h2>กำลังโหลดคลังคำศัพท์…</h2><p class="st-subtitle">4,017 คำ พร้อมตัวอย่างประโยค</p></div>';
   studioEnsureVocab().then(function(){studioVocabulary()}).catch(function(err){if(app)app.innerHTML='<div class="st-card"><h2>โหลดคลังคำศัพท์ไม่สำเร็จ</h2><p class="st-subtitle">'+studioEsc((err&&err.message)||'ตรวจการเชื่อมต่อหรือแคชออฟไลน์แล้วลองอีกครั้ง')+'</p><button type="button" class="st-btn u-mt-12" data-act="call" data-fn="studioVocabulary">ลองโหลดอีกครั้ง</button></div>'});
   return;
 }
 const tabs=[['words','คำศัพท์หลัก'],['bridgeA2B1','⚡ พื้นฐานปราบเซียน (A1–B1)'],['phrases','วลี / สำนวน'],['examCore','TGAT1 Exam Words'],['phrasePractice','🎯 Phrase Practice'],['missed','คำที่พลาด'],['favorites','คำโปรด'],['synonyms','คำพ้อง'],['antonyms','คำตรงข้าม'],['families','Word Families'],['reading','Reading Signals'],['confused','คำที่มักสับสน']];const data=STUDIO_DATA;const app=document.getElementById('app');
 const pageSize=['words','bridgeA2B1','phrases','antonyms'].includes(STUDIO_VTAB)?50:STUDIO_VTAB==='examCore'?30:40;
 let rows=[],count=0,html='',leadHtml='';const q=STUDIO_VQUERY.trim().toLowerCase();
 if(STUDIO_VTAB==='words'){rows=data.words.filter(x=>(!q||(x._studioSearch||[x.w,x.th,x.pos,x.cat,x.level,x.source,x.clarityNote||''].join(' ').toLowerCase()).includes(q))&&(STUDIO_VLEVEL==='all'||x.level===STUDIO_VLEVEL)&&(STUDIO_VCAT==='all'||x.cat===STUDIO_VCAT));count=rows.length;html=rows.slice(STUDIO_VPAGE*pageSize,STUDIO_VPAGE*pageSize+pageSize).map(x=>{const i=Number.isInteger(x._studioIndex)?x._studioIndex:data.words.indexOf(x),st=STUDIO_VSTATE.items[x.w];return `<button class="st-word" ${__act('studioWordDetail',i)}><b>${studioEsc(x.w)} ${STUDIO_VSTATE.favorites.includes(x.w)?'♥':''}</b><small>${studioEsc(x.th)}</small><em class="sw39-meta">${studioEsc(studioWordPosLabel(x.pos))} · ${x.cefr?`CEFR ${studioEsc(x.cefr)} · `:''}กลุ่ม ${studioEsc(x.level)}</em>${studioWordStatusTag(x,st)}</button>`}).join('')}
 else if(STUDIO_VTAB==='bridgeA2B1'){
  const allBridge=data.words.filter(x=>x&&x.bridgeCore);
  const gCounts={all:allBridge.length,polysemy:0,nuance:0,phrasal:0,frame:0};
  allBridge.forEach(x=>{if(x.bridgeGroup&&gCounts[x.bridgeGroup]!==undefined)gCounts[x.bridgeGroup]++;});
  rows=allBridge.filter(x=>(STUDIO_VBRIDGE_GROUP==='all'||x.bridgeGroup===STUDIO_VBRIDGE_GROUP)&&(!q||(x._studioSearch||[x.w,x.th,x.pos,x.cefr,x.clarityNote].join(' ').toLowerCase()).includes(q)));
  count=rows.length;
  const gTabs=[['all',`ทั้งหมด (${gCounts.all})`],['polysemy',`คำพื้นฐานหลายความหมาย (${gCounts.polysemy})`],['nuance',`คำบอกระดับ & คู่สับสน (${gCounts.nuance})`],['phrasal',`กริยาวลีออกสอบ (${gCounts.phrasal})`],['frame',`โครงสร้างพูด & ตัวเชื่อม (${gCounts.frame})`]];
  leadHtml=`<div class="st-card u-mt-14"><div class="st-eyebrow">A1–B2 CORE CLARITY · เลนส์ข้อสอบ TGAT1</div><h2 style="margin:6px 0">ศัพท์พื้นฐานปราบเซียน: รู้ 70% → เคลียร์ 100% (${allBridge.length} คำ/สำนวน)</h2><p class="st-subtitle">เลนส์ข้อสอบ TGAT1 จริงไม่ได้เน้นศัพท์วิชาการ C1–C2 แต่ทดสอบความแม่นยำระดับ <b>CEFR A1–B2</b>: <b>Part I (Speaking)</b> ใช้ศัพท์ A1–B1 ~75% ผสม Phrasal Verbs/Idioms B1–B2 ~25% · <b>Part II (Reading)</b> ใช้ศัพท์ A2–B1 ที่เปลี่ยนความหมายตามบริบท ~55% + ศัพท์ B2 ~35% + ศัพท์วิชาการ ~10% — ชุดนี้คัดคำพื้นฐานที่คนมักแปลได้แค่ความหมายแรก มาผ่าจุดหลอกและโครงสร้างบังคับให้เข้าใจครบ 100%</p><div class="st-inline u-mt-12"><button type="button" class="st-btn" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;bridge&quot;,15,&quot;mixed&quot;]">🎯 ตะลุยโจทย์พื้นฐานปราบเซียน 15 ข้อ</button><button type="button" class="st-btn secondary" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;frame&quot;,15,&quot;cloze&quot;]">🔗 โจทย์คำเชื่อม &amp; โครงสร้าง</button><button type="button" class="st-btn secondary" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;phrasal&quot;,15,&quot;mixed&quot;]">⚡ โจทย์กริยาวลี (Phrasal Verbs)</button><button type="button" class="st-btn secondary" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;all&quot;,50,&quot;mixed&quot;]">📚 ตะลุยโจทย์คลังศัพท์+วลีทั้งหมด (50 ข้อ)</button></div><div class="st-bridge-subtabs u-mt-12">${gTabs.map(g=>`<button type="button" class="st-tab ${STUDIO_VBRIDGE_GROUP===g[0]?'active':''}" ${__act('studioVBridgeGroup',String(g[0]))}>${studioEsc(g[1])}</button>`).join('')}</div></div>`;
  html=rows.slice(STUDIO_VPAGE*pageSize,STUDIO_VPAGE*pageSize+pageSize).map(x=>{const i=Number.isInteger(x._studioIndex)?x._studioIndex:data.words.indexOf(x),st=STUDIO_VSTATE.items[x.w];return `<button class="st-word" ${__act('studioWordDetail',i)}><b>${studioEsc(x.w)} ${STUDIO_VSTATE.favorites.includes(x.w)?'♥':''}</b><small>${studioEsc(x.th)}</small>${x.clarityNote?`<span class="st-word-clarity">💡 ${studioEsc(x.clarityNote)}</span>`:''}<em class="sw39-meta">${studioEsc(studioWordPosLabel(x.pos))} · CEFR ${studioEsc(x.cefr||'A2–B1')}</em>${studioWordStatusTag(x,st)}</button>`}).join('');
 }
 else if(STUDIO_VTAB==='phrases'){rows=data.phrases.filter(x=>!q||(x._studioSearch||[x.w,x.th,x.type,x.context,x.example,x.source].join(' ').toLowerCase()).includes(q));count=rows.length;html=rows.slice(STUDIO_VPAGE*pageSize,STUDIO_VPAGE*pageSize+pageSize).map(x=>`<button class="st-word" ${__act('studioPhraseDetail',data.phrases.indexOf(x))}><b>${studioEsc(x.w)}</b><small>${studioEsc(x.th)}</small><em>${studioEsc(x.type)}</em></button>`).join('')}
 else if(STUDIO_VTAB==='examCore'){
  if((typeof VLT_BANK==='undefined'||!VLT_BANK.length)&&typeof VLT_ensureBank==='function'){VLT_ensureBank().then(()=>{if(STUDIO_PAGE==='vocab'&&STUDIO_VTAB==='examCore')studioVocabulary()}).catch(()=>{});}
  rows=window.TGAT1VocabularyLab?window.TGAT1VocabularyLab.list():[];
  if(q)rows=rows.filter(x=>(x._studioSearch||[x.w,x.th,x.pos,x.cat,x.level].join(' ').toLowerCase()).includes(q));
  count=rows.length;
  leadHtml=`<div class="st-card u-mt-14"><div class="st-eyebrow">EXAM-ALIGNED VOCABULARY · CONTEXT + SPACED REVIEW</div><h2 style="margin:6px 0">ศัพท์และวลีที่พบในโจทย์ฝึก TGAT1</h2><p class="st-subtitle">คัดจาก prompt, บทอ่าน, บทสนทนา และคำตอบที่ถูกของคลังข้อสอบฝึก 1,200 ข้อ ผสมชุด collocation ที่เขียนเพิ่มใหม่ ฝึกจากบริบท ไม่ใช่ท่องคำแปลลอย ๆ</p><div class="st-inline u-mt-12"><button class="st-btn" data-act="call" data-fn="TGAT1VocabularyLab.start" data-args="[&quot;mixed&quot;]">🎯 ฝึกศัพท์จากบริบท 10 ข้อ</button><button class="st-btn secondary" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;all&quot;,25,&quot;mixed&quot;]">🔥 ตะลุยโจทย์คลังศัพท์ทั้งหมด 25 ข้อ</button><span class="st-tag">ไม่กระทบคะแนน mock</span></div></div>`;
  html=rows.slice(STUDIO_VPAGE*pageSize,STUDIO_VPAGE*pageSize+pageSize).map(x=>{const i=Number.isInteger(x._studioIndex)?x._studioIndex:STUDIO_DATA.words.indexOf(x);return `<button class="st-word" ${__act('studioWordDetail',i)}><b>${studioEsc(x.w)}</b><small>${studioEsc(x.th)}</small><em>${studioEsc(x.pos)} · ${studioEsc(x.level)} · ${x._examHits||0} บริบทโจทย์</em></button>`}).join('')||'<div class="st-empty">กำลังจัดอันดับคลังคำศัพท์จากคลังข้อสอบฝึก…</div>';
}
else if(STUDIO_VTAB==='phrasePractice'){
  rows=[];count=0;
  leadHtml='<div class="st-card u-mt-14"><div class="st-eyebrow">HOW IT WORKS</div><h2 style="font-size:20px;margin:5px 0 8px">Phrase-in-Context &amp; Connector Drill</h2><p class="st-subtitle">ฝึกความหมายและการเติมวลี สำนวน กริยาวลี และคำเชื่อมครบทุกคำในคลัง จากบริบทข้อสอบ TGAT1 พร้อมผ่าตัวลวง A–D</p><div class="st-grid three u-mt-14"><div class="st-card"><b>1. ค้นบริบท</b><p class="st-muted">หาวลีในโจทย์และข้อความรอบข้าง</p></div><div class="st-card"><b>2. เลือกความหมาย / เติมคำ</b><p class="st-muted">ฝึกทั้งแบบแปลความหมายและแบบ Cloze เติมช่องว่าง</p></div><div class="st-card"><b>3. ทบทวน</b><p class="st-muted">อ่านเฉลยผ่าตัวลวง A–D แล้วฝึกข้อถัดไป</p></div></div><div class="st-inline u-mt-14"><button class="st-btn" data-act="call" data-fn="studioStartPhrasePractice">🎯 เริ่ม Phrase-in-Context 10 ข้อ</button><button class="st-btn secondary" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;phrases&quot;,25,&quot;mixed&quot;]">🔥 ตะลุยโจทย์วลี สำนวน &amp; คำเชื่อมครบทุกคำ (25 ข้อ)</button></div></div>';
}
else if(STUDIO_VTAB==='missed'||STUDIO_VTAB==='favorites'){
  const keys=STUDIO_VTAB==='missed'?[...new Set([...studioLegacyMissed(),...Object.entries(STUDIO_VSTATE.items||{}).filter(([w,v])=>v&&v.status==='again').map(([w])=>w)])]:(STUDIO_VSTATE.favorites||[]);
  rows=keys.map(w=>({w,i:data.words.findIndex(x=>x.w===w)})).filter(x=>x.i>=0&&(!q||[data.words[x.i].w,data.words[x.i].th].join(' ').toLowerCase().includes(q)));
  count=rows.length;
  html=rows.slice(STUDIO_VPAGE*pageSize,STUDIO_VPAGE*pageSize+pageSize).map(x=>{const v=data.words[x.i];return `<button class="st-word" ${__act('studioWordDetail',x.i)}><b>${studioEsc(x.w)}</b><small>${studioEsc(v.th)}</small><em>${STUDIO_VTAB==='missed'?'ต้องทบทวน':'คำโปรด'}</em></button>`}).join('')||`<div class="st-empty">${STUDIO_VTAB==='missed'?'ยังไม่มีคำศัพท์ที่ต้องทบทวน':'ยังไม่มีคำโปรด แตะบันทึกคำไว้จากหน้ารายละเอียดคำศัพท์'}</div>`;
}
else if(STUDIO_VTAB==='synonyms'){rows=data.synonyms.filter(x=>!q||(x._studioSearch||[x.words,x.th,x.note].join(' ').toLowerCase()).includes(q));count=rows.length;html=rows.slice(STUDIO_VPAGE*pageSize,STUDIO_VPAGE*pageSize+pageSize).map(x=>`<div class="st-word"><b>${studioEsc(x.words)}</b><small>${studioEsc(x.th)}</small><em>${studioEsc(x.note)}</em></div>`).join('')}
 else if(STUDIO_VTAB==='antonyms'){rows=data.antonyms.filter(x=>!q||(x._studioSearch||[x.a,x.b,x.th].join(' ').toLowerCase()).includes(q));count=rows.length;html=rows.slice(STUDIO_VPAGE*pageSize,STUDIO_VPAGE*pageSize+pageSize).map(x=>`<div class="st-word"><b>${studioEsc(x.a)} ↔ ${studioEsc(x.b)}</b><small>${studioEsc(x.th)}</small><em>ANTONYMS</em></div>`).join('')}
 else if(STUDIO_VTAB==='families'){rows=data.families.filter(x=>!q||(x._studioSearch||[x.root,x.family].join(' ').toLowerCase()).includes(q));count=rows.length;html=rows.slice(STUDIO_VPAGE*pageSize,STUDIO_VPAGE*pageSize+pageSize).map(x=>`<div class="st-word"><b>${studioEsc(x.root)}</b><small>${studioEsc(x.family)}</small><em>WORD FAMILY</em></div>`).join('')}
 else if(STUDIO_VTAB==='reading'){rows=data.reading.filter(x=>!q||(x._studioSearch||[x.term,x.meaning,x.strategy].join(' ').toLowerCase()).includes(q));count=rows.length;html=rows.slice(STUDIO_VPAGE*pageSize,STUDIO_VPAGE*pageSize+pageSize).map(x=>`<div class="st-word"><b>${studioEsc(x.term)}</b><small>${studioEsc(x.meaning)}</small><em>${studioEsc(x.strategy)}</em></div>`).join('')}
 else {rows=data.confused.filter(x=>!q||(x._studioSearch||[x.a,x.b,x.note].join(' ').toLowerCase()).includes(q));count=rows.length;html=rows.slice(STUDIO_VPAGE*pageSize,STUDIO_VPAGE*pageSize+pageSize).map(x=>`<div class="st-word"><b>${studioEsc(x.a)} ↔ ${studioEsc(x.b)}</b><small>${studioEsc(x.note)}</small><em>COMMONLY CONFUSED</em></div>`).join('')}
 const pages=Math.max(1,Math.ceil(count/pageSize));
 app.innerHTML=`<div class="st-section-head u-mt-0"><div><div class="st-eyebrow">VOCABULARY WORKSPACE</div><h1 class="st-title">คลังคำศัพท์และทักษะภาษา</h1><p class="st-subtitle">ค้นหาคำ แปลไทย ชนิดคำ หมวด ระดับที่มา และใช้ระบบทบทวนแบบเว้นระยะ</p></div><div class="st-inline"><button class="st-btn secondary" data-act="call" data-fn="studioStartFlashcards">▣ Flashcards (${studioDueWords().length} ถึงเวลา)</button><button class="st-btn" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;bridge&quot;,15,&quot;mixed&quot;]">🔥 ตะลุยโจทย์คลังศัพท์ 9,500+ ข้อ</button><button class="st-btn secondary" data-act="call" data-fn="TGAT1VocabularyLab.start" data-args="[&quot;vocab&quot;]">🎯 TGAT1 Exam Vocab</button><button class="st-btn ghost small" data-act="call" data-fn="__APP_ACTS.openSentenceBank">✍️ สมุดแต่งประโยค</button></div></div>
 <div class="st-grid four"><div class="st-card st-kpi"><div class="st-kpi-label">คำศัพท์หลัก</div><div class="st-kpi-value">${data.words.length.toLocaleString()}</div><div class="st-kpi-foot">รวมจากชุดข้อมูลที่แนบ</div></div><div class="st-card st-kpi"><div class="st-kpi-label">วลี / สำนวน</div><div class="st-kpi-value">${data.phrases.length}</div><div class="st-kpi-foot">Phrases · idioms · collocations</div></div><div class="st-card st-kpi"><div class="st-kpi-label">รู้แล้ว</div><div class="st-kpi-value">${studioWordLearned()}</div><div class="st-kpi-foot">ทำเครื่องหมายโดยผู้เรียน</div></div><div class="st-card st-kpi"><div class="st-kpi-label">ถึงเวลาทบทวน</div><div class="st-kpi-value">${studioDueWords().length}</div><div class="st-kpi-foot">Spaced repetition</div></div></div>
 <div class="st-card u-mt-16"><div class="st-inline" style="justify-content:space-between;margin-bottom:12px"><div><div class="st-eyebrow">PHRASE-IN-CONTEXT &amp; ALL-CORPUS DRILL</div><b>ฝึกโจทย์คำศัพท์ วลี สำนวน และคำเชื่อมครบทุกคำ (${((data.words.length+data.phrases.length)*2).toLocaleString()} รูปแบบโจทย์)</b><div class="st-muted u-mt-4">สร้างโจทย์ระดับ TGAT1 ทั้งแบบเติมช่องว่าง (Text Completion Cloze) และแบบทายความหมายจากบริบท (Meaning-in-Context) ครอบคลุมทุกคำศัพท์ วลี และคำเชื่อม พร้อมผ่าตัวลวง A–D</div></div><div class="st-inline"><button class="st-btn small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;phrases&quot;,15,&quot;mixed&quot;]">🎯 โจทย์วลี &amp; คำเชื่อม 15 ข้อ</button><button class="st-btn secondary small" data-act="call" data-fn="studioStartPhrasePractice">Phrase-in-Context 10 ข้อ</button></div></div><div class="st-search"><span>⌕</span><input id="studioVSearch" value="${studioEsc(STUDIO_VQUERY)}" placeholder="ค้นหาคำอังกฤษ คำแปลไทย ชนิดคำ หรือหมวด..." data-input-act="call" data-fn="studioVSearch" data-pass="val"><button class="st-link" data-act="call" data-fn="studioVSearch" data-args="[&quot;&quot;]">ล้าง</button></div><div class="st-tabs u-mt-14">${tabs.map(t=>`<button class="st-tab ${STUDIO_VTAB===t[0]?'active':''}" ${__act('studioVTab',String(t[0]))}>${t[1]}</button>`).join('')}</div>${STUDIO_VTAB==='words'?`<div class="st-inline u-mt-12"><select aria-label="กรองตามกลุ่มความยาก A/B/C (จัดกลุ่มภายในแอป ไม่ใช่ CEFR)" class="st-select" style="width:auto;min-width:120px" data-change-act="call" data-fn="studioVLevel" data-pass="val"><option value="all">ทุกกลุ่มความยาก</option>${['A','B','C'].map(x=>`<option value="${x}" ${STUDIO_VLEVEL===x?'selected':''}>กลุ่ม ${x} · ${({A:'พื้นฐาน',B:'กลาง',C:'สูง'})[x]}</option>`).join('')}</select><select aria-label="กรองตามหมวดหมู่คำศัพท์" class="st-select" style="width:auto;max-width:300px" data-change-act="call" data-fn="studioVCat" data-pass="val"><option value="all">ทุกหมวดหมู่</option>${[...new Set(data.words.map(x=>x.cat))].sort().map(x=>`<option value="${studioEsc(x)}" ${STUDIO_VCAT===x?'selected':''}>${studioEsc(x)}</option>`).join('')}</select><span class="st-tag">${count.toLocaleString()} รายการ</span></div>`:''}${leadHtml}${STUDIO_VTAB==='phrasePractice'?'':`<div class="st-word-grid u-mt-14">${html||'<div class="st-empty">ไม่พบข้อมูลที่ตรงกับคำค้น</div>'}</div><div class="st-inline" style="justify-content:space-between;margin-top:15px"><span class="st-tag">แสดง ${Math.min(count,STUDIO_VPAGE*pageSize+pageSize)} จาก ${count.toLocaleString()}</span><div class="st-inline"><button class="st-btn ghost small" ${STUDIO_VPAGE===0?'disabled':''} data-act="call" data-fn="studioVPage" data-args="[-1]">← ก่อนหน้า</button><span class="st-tag">${STUDIO_VPAGE+1}/${pages}</span><button class="st-btn ghost small" ${STUDIO_VPAGE>=pages-1?'disabled':''} data-act="call" data-fn="studioVPage" data-args="[1]">ถัดไป →</button></div></div>`}</div>
 <div class="st-footer-note">แหล่งข้อมูลศัพท์: TGAT1_Unified_Vocabulary.xlsx ที่แนบมา (แสดงที่มาของรายการในรายละเอียด) · ทุกคำมีตัวอย่างประโยคสำหรับฝึกใช้ในบริบท และแสดงแหล่งที่มาที่หน้ารายละเอียด · คำแปลและข้อมูลจากไฟล์ต้นทางไม่ได้ถูกอ้างว่าเป็นคำแปลทางการ</div>`;
}
function studioPhraseEscapeRx(value){return String(value||'').trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+')}
function studioPhraseRegex(phrase){const raw=String(phrase||'').trim();if(!raw||raw.includes('...'))return null;try{return new RegExp('(^|[^A-Za-z0-9])('+studioPhraseEscapeRx(raw)+')(?=$|[^A-Za-z0-9])','i')}catch(e){return null}}
function studioPhraseHas(text,phrase){const rx=studioPhraseRegex(phrase);return !!(rx&&rx.test(String(text||'')))}
function studioPhraseHighlight(text,phrase){const rx=studioPhraseRegex(phrase);return rx?String(text||'').replace(rx,(_,before,match)=>before+'【'+match+'】'):String(text||'')}
function studioPhraseShuffle(items){const out=(items||[]).slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
function studioPhraseBuildOptions(p){const distractors=[];const usedMeanings=new Set([String(p&&p.th||'').trim()]);for(const candidate of studioPhraseShuffle(STUDIO_DATA.phrases.filter(x=>x.w!==p.w&&x.th&&String(x.th).trim()!==String(p.th||'').trim()))){const meaning=String(candidate.th).trim();if(usedMeanings.has(meaning))continue;usedMeanings.add(meaning);distractors.push(candidate);if(distractors.length===3)break;}return studioPhraseShuffle([p,...distractors])}
function studioPhraseBuildContext(q,p){
  const candidates=[q&&q.context,q&&q.prompt].map(x=>String(x||'').trim()).filter(Boolean);
  const visible=candidates.find(text=>studioPhraseHas(text,p.w));
  if(visible)return visible;
  const answerIndex=Number(q&&q.answer);
  const options=Array.isArray(q&&q.options)?q.options:[];
  const correct=Number.isInteger(answerIndex)&&answerIndex>=0&&answerIndex<options.length?String(options[answerIndex]||'').trim():'';
  if(!correct||!studioPhraseHas(correct,p.w))return '';
  const base=String(q.context||q.prompt||'').trim();
  if(!base)return correct;
  const blankMatch=String(q.prompt||'').match(/blank\s*\(\s*(\d+)\s*\)/i);
  if(blankMatch){
    const number=blankMatch[1];
    const numbered=new RegExp('\\(\\s*'+number+'\\s*\\)\\s*_{2,}','i');
    if(numbered.test(base))return base.replace(numbered,correct);
  }
  const anyBlank=/(?:\(\s*\d+\s*\)\s*)?_{2,}/;
  if(anyBlank.test(base))return base.replace(anyBlank,correct);
  return base+'\n'+(/\bQ\s*:/i.test(base)?'A: ':'คำตอบที่ถูกต้อง: ')+correct;
}
function studioPhraseQuestionPool(){
  const phrases=Array.isArray(STUDIO_DATA.phrases)?STUDIO_DATA.phrases:[];
  const bank=(typeof VLT_BANK!=='undefined'&&Array.isArray(VLT_BANK))?VLT_BANK:[];
  const out=[];
  const seen=new Set();
  phrases.forEach((p,pi)=>{
    if(!p||!String(p.w||'').trim())return;
    const hits=[];
    bank.forEach(q=>{
      const context=studioPhraseBuildContext(q,p);
      if(!context||!studioPhraseHas(context,p.w))return;
      const id=String(p.w).toLocaleLowerCase('en-US')+'::'+context.replace(/\s+/g,' ').trim().toLocaleLowerCase('en-US');
      if(seen.has(id))return;
      seen.add(id);
      hits.push({phrase:p,phraseIndex:pi,q,context});
    });
    if(!hits.length&&p.example&&studioPhraseHas(p.example,p.w)){hits.push({phrase:p,phraseIndex:pi,q:{id:'คลังวลี TGAT1',category:p.type||'Phrase & Idiom',topic:p.source||''},context:String(p.example).trim()});}
    const linkedCount=new Set(hits.map(x=>x.context.replace(/\s+/g,' ').trim())).size;
    hits.forEach(x=>out.push({...x,linkedCount}));
  });
  return out;
}
let STUDIO_PHRA_RUN=null;
function studioStartPhrasePractice(_retrying){
  const needBank=(typeof VLT_BANK==='undefined'||!Array.isArray(VLT_BANK)||!VLT_BANK.length)&&typeof VLT_ensureBank==='function';
  const needVocab=(!STUDIO_DATA||!Array.isArray(STUDIO_DATA.phrases)||!STUDIO_DATA.phrases.length)&&typeof studioEnsureVocab==='function';
  if((needBank||needVocab)&&!_retrying){
    const app=document.getElementById('app');
    if(app)app.innerHTML='<div class="st-card" role="status"><div class="st-eyebrow">PHRASE-IN-CONTEXT</div><h2>กำลังโหลดคลังข้อสอบและวลี…</h2><p class="st-subtitle">กำลังเชื่อมบริบทจากคลังข้อสอบฝึก 1,200 ข้อ</p></div>';
    Promise.all([needVocab?studioEnsureVocab():Promise.resolve(),needBank?VLT_ensureBank():Promise.resolve()])
      .then(()=>studioStartPhrasePractice(true))
      .catch(e=>{studioToast((e&&e.message)||'โหลดคลังข้อสอบไม่สำเร็จ กรุณาลองอีกครั้ง');studioVocabulary();});
    return;
  }
  const pool=studioPhraseShuffle(studioPhraseQuestionPool()).slice(0,40);
  if(!pool.length){studioToast('ยังไม่พบวลีที่เชื่อมกับบริบทข้อสอบ');return;}
  STUDIO_PHRA_RUN={pool:pool.slice(0,10),index:0,correct:0,answered:false};
  studioRenderPhrasePractice();
}
function studioRenderPhrasePractice(){
  const app=document.getElementById('app');
  if(!STUDIO_PHRA_RUN||!STUDIO_PHRA_RUN.pool.length){studioVocabulary();return;}
  const item=STUDIO_PHRA_RUN.pool[STUDIO_PHRA_RUN.index];
  const p=item.phrase; const q=item.q; const i=STUDIO_PHRA_RUN.index+1,total=STUDIO_PHRA_RUN.pool.length;
  const opts=studioPhraseBuildOptions(p);
  const stem=studioPhraseHighlight(String(item.context||q.prompt||''),p.w);
  const answered=STUDIO_PHRA_RUN.answered;
  const selected=STUDIO_PHRA_RUN.selected;
  app.innerHTML=`<div class="st-inline u-between"><div><div class="st-eyebrow">PHRASE-IN-CONTEXT · ${studioEsc(q.category||'')}</div><h1 class="st-title">ฝึกวลีจากบริบทข้อสอบ</h1><p class="st-subtitle">ข้อ ${i}/${total} · เชื่อมจาก ${studioEsc(q.id||'คลังข้อสอบ')} · พบใน ${item.linkedCount} บริบทไม่ซ้ำ</p></div><button class="st-btn ghost" data-act="call" data-fn="__APP_ACTS.phraExit">✕ ออก</button></div><div class="st-card u-w-820"><div class="st-progress" style="margin-bottom:18px"><i style="width:${i/total*100}%"></i></div><div class="st-eyebrow">CONTEXT</div><div class="st-card st-phrase-context"><p style="font-size:18px;line-height:1.7;margin:0">${studioEsc(stem)}</p></div><div class="st-divider"></div><h3 style="margin:0 0 12px">วลี <b>${studioEsc(p.w)}</b> ในบริบทนี้หมายถึงข้อใด?</h3><div class="st-grid two">${opts.map((o,j)=>`<button class="st-btn ${answered?(o.w===p.w?'':'secondary'):''}" ${answered?'disabled':''} ${__act('studioPhraseAnswer',STUDIO_DATA.phrases.indexOf(o))}>${String.fromCharCode(65+j)}. ${studioEsc(o.th)}</button>`).join('')}</div>${answered?`<div class="st-alert u-mt-16"><b>${selected===p.w?'✓ ถูกต้อง':'✗ ยังไม่ถูก'}</b><br>ความหมาย: ${studioEsc(p.th)}<br><span class="st-muted">โจทย์อ้างอิง: ${studioEsc(q.id||'')} · ${studioEsc(q.topic||q.category||'')}</span></div><button class="st-btn u-mt-14" data-act="call" data-fn="studioPhraseNext">${i===total?'ดูผล':'ข้อต่อไป →'}</button>`:''}</div>`;
}
function studioPhraseAnswer(pi){if(!STUDIO_PHRA_RUN||STUDIO_PHRA_RUN.answered)return;const item=STUDIO_PHRA_RUN.pool[STUDIO_PHRA_RUN.index];const chosen=STUDIO_DATA.phrases[pi];if(!chosen)return;STUDIO_PHRA_RUN.answered=true;STUDIO_PHRA_RUN.selected=chosen.w;if(chosen.w===item.phrase.w)STUDIO_PHRA_RUN.correct++;studioRenderPhrasePractice()}
function studioPhraseNext(){if(!STUDIO_PHRA_RUN)return;if(STUDIO_PHRA_RUN.index>=STUDIO_PHRA_RUN.pool.length-1){const score=STUDIO_PHRA_RUN.correct;studioModal(`<div class="st-eyebrow">PHRASE-IN-CONTEXT RESULT</div><div class="st-title u-fs-28">ผลการฝึก</div><h2>${score}/${STUDIO_PHRA_RUN.pool.length} ถูก</h2><p class="st-subtitle">ระบบจะไม่เปลี่ยนคะแนนสอบจำลองหลักจากกิจกรรมนี้</p><div class="st-inline"><button class="st-btn" data-act="call" data-fn="__APP_ACTS.phraBack">กลับคลังวลี</button><button class="st-btn secondary" data-act="call" data-fn="__APP_ACTS.phraRetry">ฝึกอีก 10 ข้อ</button></div>`);return;}STUDIO_PHRA_RUN.index++;STUDIO_PHRA_RUN.answered=false;STUDIO_PHRA_RUN.selected='';studioRenderPhrasePractice()}
let STUDIO_VBRIDGE_GROUP='all';
function studioVBridgeGroup(g){STUDIO_VBRIDGE_GROUP=g||'all';STUDIO_VPAGE=0;studioVocabulary()}
window.studioVBridgeGroup=studioVBridgeGroup;
function studioVTab(tab){STUDIO_VTAB=tab;STUDIO_VPAGE=0;STUDIO_VQUERY='';studioVocabulary()}
let STUDIO_VSEARCH_TIMER=null;
function studioVSearch(q){
  STUDIO_VQUERY=String(q??'');STUDIO_VPAGE=0;
  if(STUDIO_VSEARCH_TIMER)clearTimeout(STUDIO_VSEARCH_TIMER);
  const input=document.getElementById('studioVSearch');
  const start=input&&typeof input.selectionStart==='number'?input.selectionStart:STUDIO_VQUERY.length;
  const end=input&&typeof input.selectionEnd==='number'?input.selectionEnd:start;
  const y=window.scrollY;
  STUDIO_VSEARCH_TIMER=setTimeout(()=>{
    STUDIO_VSEARCH_TIMER=null;studioVocabulary();
    const el=document.getElementById('studioVSearch');
    if(el){el.focus({preventScroll:true});try{el.setSelectionRange(start,end)}catch(e){(window.TGAT1_ERR||Object)(e,'app')}}
    window.scrollTo({top:y,behavior:'instant'});
  },180);
}
function studioVLevel(v){STUDIO_VLEVEL=v;STUDIO_VPAGE=0;studioVocabulary()}
function studioVCat(v){STUDIO_VCAT=v;STUDIO_VPAGE=0;studioVocabulary()}
function studioVPage(n){STUDIO_VPAGE=Math.max(0,STUDIO_VPAGE+n);studioVocabulary()}
function studioWordDetail(i){const x=STUDIO_DATA.words[i];if(!x)return;const st=STUDIO_VSTATE.items[x.w]||{};const legacy=(S.st||{})[x.w];const ex=(STUDIO_DATA.examples[x.w]||[]).filter(e=>!/(?:\bIn the report,\s*[“"].+?[”"]\s+adds information\b|\bIn the passage,\s*[“"].+?[”"]\s+describes a feature\b)/i.test(String(e)));const fav=STUDIO_VSTATE.favorites.includes(x.w);const clarityHtml=x.clarityNote?`<div class="st-clarity-box"><div class="st-clarity-head">💡 เคลียร์ให้ชัด 100% · จุดที่คนมักแปลพลาด &amp; โครงสร้างบังคับ</div><p>${studioEsc(x.clarityNote)}</p></div>`:'';const senses=Array.isArray(x.senses)?x.senses:[];const senseHtml=senses.length?`<div class="st-poly-wrap"><div class="st-poly-head">ความหมายตามชนิดคำและบริบท</div>${senses.map((z,j)=>`<div class="st-poly-item"><div><span class="st-poly-index">${j+1}</span><b>${studioEsc(z.pos)}</b></div><p>${studioEsc(z.meaning)}</p><div class="st-poly-example">${studioEsc(z.example)}</div><div class="st-poly-translation">${studioEsc(z.translation)}</div></div>`).join('')}<p class="st-poly-note">คำหนึ่งคำอาจมีหลายความหมาย ให้ดูชนิดคำและคำรอบข้างในประโยคก่อนเลือกคำแปล</p></div>`:'';const famObj=x.wordFamily&&typeof x.wordFamily==='object'?x.wordFamily:null;const famParts=famObj?Object.entries(famObj).filter(([,v])=>v&&v!=='—').map(([k,v])=>`${k}. ${v}`):[];const lexRows=[];if(famParts.length)lexRows.push(`<div class="st-poly-item"><div><b>Word Family</b></div><p lang="en">${studioEsc(famParts.join(' · '))}</p></div>`);if(Array.isArray(x.synonyms)&&x.synonyms.length)lexRows.push(`<div class="st-poly-item"><div><b>Synonyms (คำพ้อง)</b></div><p lang="en">${studioEsc(x.synonyms.join(', '))}</p></div>`);if(Array.isArray(x.antonyms)&&x.antonyms.length)lexRows.push(`<div class="st-poly-item"><div><b>Antonyms (คำตรงข้าม)</b></div><p lang="en">${studioEsc(x.antonyms.join(', '))}</p></div>`);if(Array.isArray(x.collocations)&&x.collocations.length)lexRows.push(`<div class="st-poly-item"><div><b>Collocations (คำใช้คู่กัน)</b></div><p lang="en">${studioEsc(x.collocations.join(' · '))}</p></div>`);const lexHtml=lexRows.length?`<div class="st-poly-wrap u-mt-12"><div class="st-poly-head">โครงสร้างคำ & คำเชื่อมโยงสำหรับข้อสอบ TGAT1</div>${lexRows.join('')}</div>`:'';studioModal(`<div class="st-eyebrow">${studioEsc(x.cat)}</div><div class="st-title" style="font-size:29px">${studioEsc(x.w)}</div><div class="st-inline"><span class="st-tag blue">${studioEsc(studioWordPosLabel(x.pos))}</span>${x.cefr?`<span class="st-tag blue">CEFR ${studioEsc(x.cefr)}</span>`:''}<span class="st-tag" title="กลุ่มความยาก A/B/C เป็นการจัดกลุ่มภายในแอปต่อ headword ไม่ใช่ระดับ CEFR">กลุ่มความยาก ${studioEsc(x.level)} · ภายในแอป</span><span class="st-tag" title="ป้ายที่มาเดิมของรายการ ยังไม่ได้ยืนยันแหล่ง/สิทธิ์ ดู SOURCE-REGISTER.csv">ที่มา: ${studioEsc(x.source)}</span></div><h3 style="font-size:20px;margin:20px 0 5px">${studioEsc(x.th)}</h3>${clarityHtml}${senseHtml}${lexHtml}${ex.length?`<div class="st-divider"></div><b>ตัวอย่างประโยคจากคลังเดิม</b>${ex.map(e=>`<p class="st-subtitle u-mt-7">${studioEsc(e)}</p>`).join('')}`:'<p class="st-subtitle u-mt-8">รายการนี้ไม่มีตัวอย่างประโยคจากคลังเดิมเพิ่มเติม</p>'}<div class="st-divider"></div><p class="st-subtitle">สถานะของคุณ: ${st.status==='known'?'ทำเครื่องหมายว่ารู้แล้ว':st.status==='again'?'ต้องทบทวน':legacy&&legacy[2]===0?'เคยตอบผิดในเกมศัพท์':'ยังไม่ประเมิน'} · ${st.reps||0} รอบทบทวน</p><div class="st-inline u-mt-14"><button class="st-btn ghost" ${__act('studioSayWord',i)}>🔊 ฟังเสียง</button><button class="st-btn secondary" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;bridge&quot;,10,&quot;mixed&quot;,&quot;${studioEsc(x.w)}&quot;]">🎯 ทดสอบโจทย์คำนี้</button><button class="st-btn" ${__act('studioMarkWord',i,'known')}>✓ รู้คำนี้แล้ว</button><button class="st-btn secondary" ${__act('studioMarkWord',i,'again')}>↻ ต้องทบทวน</button><button class="st-btn ghost" ${__act('studioToggleFav',i)}>${fav?'♥ เอาออกจากรายการโปรด':'♡ บันทึกคำโปรด'}</button></div>`)}
function studioSayWord(i){const x=STUDIO_DATA.words[i];if(x&&typeof say==='function')say(x.w);else studioToast('เบราว์เซอร์นี้ยังไม่รองรับเสียงอ่าน')}
function studioPhraseDetail(i){const x=STUDIO_DATA.phrases[i];if(!x)return;studioModal(`<div class="st-eyebrow">${studioEsc(x.type)} · ${studioEsc(x.source)}</div><div class="st-title u-fs-28">${studioEsc(x.w)}</div><h3>${studioEsc(x.th)}</h3><div class="st-divider"></div><b>บริบท / ตัวอย่าง</b><p class="st-subtitle u-mt-8">${studioEsc(x.example||x.context||'ไม่มีตัวอย่างในแหล่งข้อมูล')}</p><div class="st-inline u-mt-14"><button class="st-btn" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;phrases&quot;,10,&quot;mixed&quot;,&quot;${studioEsc(x.w)}&quot;]">🎯 ทดสอบโจทย์วลีนี้</button></div>`)}
function studioMarkWord(i,status){const x=STUDIO_DATA.words[i];if(!x)return;const old=STUDIO_VSTATE.items[x.w]||{reps:0};const reps=(old.reps||0)+1;const intervals=[1,2,4,7,14,30];const due=status==='known'?Date.now()+intervals[Math.min(reps-1,intervals.length-1)]*86400000:Date.now();STUDIO_VSTATE.items[x.w]={status,reps,interval:status==='known'?intervals[Math.min(reps-1,intervals.length-1)]:0,due,last:Date.now()};studioSaveVState();studioCloseModal();studioVocabulary();studioToast(status==='known'?'บันทึกว่ารู้คำนี้แล้ว':'เพิ่มเข้าคิวทบทวนแล้ว')}
function studioToggleFav(i){const w=STUDIO_DATA.words[i].w;STUDIO_VSTATE.favorites=STUDIO_VSTATE.favorites.includes(w)?STUDIO_VSTATE.favorites.filter(x=>x!==w):[...STUDIO_VSTATE.favorites,w];studioSaveVState();studioCloseModal();studioVocabulary()}
function studioStartFlashcards(){const due=studioDueWords();let pool=due.length?due:STUDIO_DATA.words.filter(x=>STUDIO_VSTATE.items[x.w]?.status!=='known').map(x=>x.w).slice(0,100);if(!pool.length)pool=STUDIO_DATA.words.slice(0,50).map(x=>x.w);pool=pool.__fy().slice(0,20);STUDIO_FLASH={pool,index:0};STUDIO_FLASH_REVEALED=false;studioRenderFlash()}
function studioRenderFlash(){const app=document.getElementById('app');if(!STUDIO_FLASH||!STUDIO_FLASH.pool.length){studioVocabulary();return}const word=STUDIO_FLASH.pool[STUDIO_FLASH.index],x=STUDIO_DATA.words.find(w=>w.w===word),i=STUDIO_FLASH.index+1,total=STUDIO_FLASH.pool.length;STUDIO_PAGE='vocab';studioUpdateChrome('vocab');app.innerHTML=`<div class="st-inline u-between"><div><div class="st-eyebrow">SPACED REPETITION</div><h1 class="st-title">Flashcards</h1><p class="st-subtitle">ทบทวนคำที่ถึงกำหนด หรือสุ่มคำที่ยังไม่ประเมิน</p></div><button class="st-btn ghost" data-act="call" data-fn="__APP_ACTS.flashExit">✕ ออกจากการทบทวน</button></div><div class="st-card" style="max-width:760px;margin:22px auto"><div class="st-inline u-between"><span class="st-tag blue">คำที่ ${i}/${total}</span><span class="st-tag">${studioEsc(x.level)} · ${studioEsc(studioWordPosLabel(x.pos))}</span></div><div class="st-progress" style="margin:13px 0 18px"><i style="width:${i/total*100}%"></i></div><div class="st-flash" role="button" tabindex="0" aria-pressed="${STUDIO_FLASH_REVEALED?'true':'false'}" data-key-act="flash-flip-key" data-act="call" data-fn="studioFlashFlip"><div><div class="st-eyebrow">${STUDIO_FLASH_REVEALED?'MEANING':'WORD'}</div><div class="st-flash-word">${STUDIO_FLASH_REVEALED?`<span class="st-flash-th">${studioEsc(x.th)}</span>`:studioEsc(x.w)}</div>${STUDIO_FLASH_REVEALED?`<p class="st-subtitle u-mt-9">${studioEsc(x.cat)} · ${studioEsc(x.source)}</p>`:'<p class="st-subtitle u-mt-10">แตะการ์ดเพื่อเปิดดูความหมาย</p>'}</div></div>${STUDIO_FLASH_REVEALED&&x.senses?`<div class="st-inline u-center u-mt-10"><button class="st-btn secondary" ${__act('studioWordDetail',STUDIO_DATA.words.indexOf(x))}>📖 ดูความหมายแยกตามบริบท</button></div>`:''}<div class="st-inline" style="justify-content:center;margin-top:18px">${STUDIO_FLASH_REVEALED?`<button class="st-btn secondary" data-act="call" data-fn="studioFlashMark" data-args="[&quot;again&quot;]">↻ ยังไม่ชัวร์</button><button class="st-btn" data-act="call" data-fn="studioFlashMark" data-args="[&quot;known&quot;]">✓ จำได้แล้ว</button>`:`<button class="st-btn" data-act="call" data-fn="studioFlashFlip">เปิดความหมาย</button>`}</div></div>`}
function studioFlashFlip(){STUDIO_FLASH_REVEALED=!STUDIO_FLASH_REVEALED;studioRenderFlash()}
function studioFlashMark(status){
 if(!STUDIO_FLASH||!Array.isArray(STUDIO_FLASH.pool))return;
 const word=STUDIO_FLASH.pool[STUDIO_FLASH.index];
 if(!word)return;
 const old=STUDIO_VSTATE.items[word]||{reps:0};
 const reps=(Number(old.reps)||0)+1;
 const intervals=[1,3,7,14,30];
 const intervalIndex=Math.min(Math.max(reps-1,0),intervals.length-1);
 const interval=status==='known'?intervals[intervalIndex]:0;
 const now=Date.now();
 STUDIO_VSTATE.items[word]={status,reps,interval,due:status==='known'?now+interval*86400000:now,last:now};
 studioSaveVState();
 STUDIO_FLASH.index++;
 STUDIO_FLASH_REVEALED=false;
 if(STUDIO_FLASH.index>=STUDIO_FLASH.pool.length){
  STUDIO_VSTATE.sessions.push({at:new Date().toISOString(),total:STUDIO_FLASH.pool.length});
  studioSaveVState();
  STUDIO_FLASH=null;
  studioVocabulary();
  studioToast('จบการทบทวนแล้ว เก่งมาก!');
 }else studioRenderFlash();
}
/* ===== v48.38.0 · Undo 6 วินาที แทนกล่องยืนยันสำหรับการออกกลางคัน =====
   หลักคิด (แบบ Gmail/Slack): การออกจากรอบฝึกที่ "บันทึกความคืบหน้าไว้แล้ว" ไม่ใช่การทำลายข้อมูล
   จึงไม่ควรบล็อกด้วยกล่องยืนยัน—ให้ออกทันทีแล้วมีแถบ "เลิกทำ" 6 วินาทีพอกดพลาด
   ส่วนการลบ/ล้างข้อมูลจริงยังใช้ TGConfirm เหมือนเดิม (ไม่แตะ) */
let TSUNDO=null;
function studioUndoToast(msg,onUndo,ms){
  try{document.getElementById('studioUndoBar')?.remove()}catch(_){}
  const bar=document.createElement('div');
  bar.id='studioUndoBar';bar.className='undo-bar';bar.setAttribute('role','status');
  bar.innerHTML=`<span>${studioEsc(msg)}</span><button type="button" class="undo-act">เลิกทำ</button>`;
  document.body.appendChild(bar);
  const kill=()=>{try{bar.remove()}catch(_){}if(TSUNDO===kill)TSUNDO=null};
  bar.querySelector('.undo-act').addEventListener('click',e=>{e.preventDefault();kill();try{onUndo&&onUndo()}catch(err){}});
  TSUNDO=kill;setTimeout(kill,ms||6000);
}
window.studioUndoToast=studioUndoToast;
function studioModal(content){studioCloseModal();const d=document.createElement('div');d.className='st-modal';d.id='studioModal';d.innerHTML=`<div class="st-modal-box"><button class="st-modal-close" data-act="call" data-fn="studioCloseModal">✕</button>${content}</div>`;d.addEventListener('click',e=>{if(e.target===d)studioCloseModal()});document.body.appendChild(d)}
function studioCloseModal(){if(activeTGConfirmCancel){const cancel=activeTGConfirmCancel;activeTGConfirmCancel=null;cancel();return;}document.getElementById('studioModal')?.remove()}
function studioExam(){if(!VLT_BANK.length){VLT_ensureBank().then(()=>{if(STUDIO_PAGE==='exam')studioExam()}).catch(e=>studioToast(e.message));return;}const app=document.getElementById('app'),done=studioCompleted(),cat=studioQuestionParts(),hist=studioMockHistory();app.innerHTML=`<header class="ex-head"><div><div class="ex-eyebrow">TIMED PRACTICE · EXAM CENTER</div><h1 class="ex-title">ศูนย์สอบ TGAT1</h1><p class="ex-sub">ฝึกตาม Blueprint · 60 ข้อ · 60 นาที · Short 3 บท (3–4 ข้อ/บท) · Long 2 บท (บทละ 5 ข้อ)</p></div><span class="ex-badge">${done}/20 ชุดที่ทำแล้ว</span></header><section class="ex-stats"><div class="ex-stat"><span>คลังข้อสอบฝึก</span><strong>${VLT_BANK.length.toLocaleString()}</strong><small>20 ชุด × 60 ข้อ</small></div><div class="ex-stat"><span>Speaking</span><strong>30 ข้อ</strong><small>50 คะแนน</small></div><div class="ex-stat"><span>Reading</span><strong>30 ข้อ</strong><small>50 คะแนน</small></div></section><section class="ex-grid"><div class="ex-card"><div class="ex-eyebrow">FULL MOCK TEST</div><h2>จำลองสอบเต็มชุด</h2><p class="ex-sub">เลือกชุดที่ต้องการ ระบบจับเวลา 60 นาที ย้อนแก้คำตอบได้ และแสดงเฉลยเมื่อส่งข้อสอบ</p><div class="ex-note">ข้อสอบ 1,200 ข้อในชุดนี้เป็นโจทย์ฝึกที่จัดทำขึ้นสำหรับแอป ไม่ใช่ข้อสอบจริงย้อนหลังหรือข้อสอบทางการ คะแนนที่ได้เป็นคะแนนฝึก · เฉลยเสริมหลักคิดและหลักฐานประกอบการตัดตัวลวง</div><div class="ex-actions"><button class="st-btn" data-act="call" data-fn="VLT_startMock" data-args="[1]">เริ่มชุดที่ 1</button><button class="st-btn secondary" data-act="call" data-fn="studioShowSets">เลือกจาก 20 ชุด</button><button class="st-btn secondary" data-act="call" data-fn="TGAT1SpeakingTrainer.startStaminaMock">Mock ความอึดสนามจริง (บทอ่านยาว)</button></div><div id="vaultSetsBlock"></div></div><div class="ex-card"><div class="ex-eyebrow">PRACTICE BY SKILL</div><h2>ฝึกแยกตามทักษะ</h2><p class="ex-sub">เลือกทำ 10 ข้อจากพาร์ตที่อยากเน้น พร้อมเฉลยทันทีหลังตอบ</p>${cat.map(c=>`<div class="ex-row"><div><b>${c.name}</b><small>${VLT_BANK.filter(q=>q.category===c.id).length} ข้อในคลัง</small></div><button class="st-btn small secondary" ${__act('VLT_startCategory',String(c.id))} aria-label="ฝึก ${studioEsc(c.name)} ${vltPracticeCount(c.id)} ข้อ">ฝึก ${vltPracticeCount(c.id)} ข้อ</button></div>`).join('')}<div class="ex-row"><div><b>Speaking &amp; สนทนาเฉพาะทาง</b><small>QR · Short/Long ครบชุด · 80 สำนวน · กริยาวลี &amp; ฟังเสียง</small></div><button class="st-btn small" data-act="call" data-fn="TGAT1SpeakingTrainer.open">เปิดฝึก Speaking</button></div><div class="ex-row"><div><b>คลังโจทย์คำศัพท์ วลี &amp; คำเชื่อม (9,500+ ข้อ)</b><small>พื้นฐานปราบเซียน A1–B2 · คำหลายความหมาย · กริยาวลี · คำเชื่อม Text Completion</small></div><div class="st-inline"><button class="st-btn small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;bridge&quot;,15,&quot;mixed&quot;]">⚡ พื้นฐาน A1–B2</button><button class="st-btn small secondary" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;phrasal&quot;,15,&quot;cloze&quot;]">🔗 กริยาวลี &amp; คำเชื่อม</button><button class="st-btn small secondary" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;all&quot;,25,&quot;mixed&quot;]">🔥 คลังรวม 25 ข้อ</button></div></div></div></section><h2 class="ex-section">ผลการสอบจำลองล่าสุด</h2><div class="ex-card">${hist.length?`<table class="st-table"><caption class="studio-sr-only">ผลการสอบจำลอง 5 ครั้งล่าสุด</caption><thead><tr><th scope="col">วันที่</th><th scope="col">ชุด</th><th scope="col">คะแนน</th></tr></thead><tbody>${hist.slice(0,5).map(h=>`<tr><td>${new Date(h.at).toLocaleDateString('th-TH')}</td><td>ชุด ${h.setNo??'—'}</td><td><b>${h.score}/100</b></td></tr>`).join('')}</tbody></table>${hist.length>5?`<details class="ex39-more"><summary>ดูย้อนหลังอีก ${hist.length-5} ชุด (ทั้งหมด ${hist.length} ชุด)</summary><table class="st-table"><caption class="studio-sr-only">ผลการสอบจำลอง 5 ครั้งล่าสุด</caption><thead><tr><th scope="col">วันที่</th><th scope="col">ชุด</th><th scope="col">คะแนน</th></tr></thead><tbody>${hist.slice(5,40).map(h=>`<tr><td>${new Date(h.at).toLocaleDateString('th-TH')}</td><td>ชุด ${h.setNo??'—'}</td><td><b>${h.score}/100</b></td></tr>`).join('')}</tbody></table></details>`:''}`:'<div class="st-empty">ยังไม่มีผลสอบจำลอง · เลือกชุดแรกเพื่อเริ่มได้เลย</div>'}</div><p class="ex-foot">ที่มาโครงสร้างข้อสอบ: Blueprint TGAT1 ของ myTCAS · ข้อมูลโจทย์และเฉลยภายในแอปเป็นชุดฝึกที่แนบมากับโปรเจกต์</p>`;}
function studioShowSets(){VLT_showSets()}
function studioGame(){if(!['S','A','B','C'].includes(S.cur))S.cur='S';const app=document.getElementById('app');app.innerHTML=`<div class="st-section-head u-mt-0"><div><div class="st-eyebrow">GAMIFIED LEARNING</div><h1 class="st-title">Game Center</h1><p class="st-subtitle">เลือกโหมดเล่นตามเวลาที่มี เก็บ XP พร้อมบันทึกผลการฝึก</p></div><span class="st-tag gold">⭐ ${studioXP().toLocaleString()} XP</span></div><div class="st-hero"><div class="st-eyebrow">DAILY MISSION</div><h2 class="st-title">ภารกิจประจำวัน</h2><p class="st-subtitle">ทบทวนคำศัพท์และโจทย์สั้น ๆ สม่ำเสมอ เลือกภารกิจที่เหมาะกับเวลาของวันนี้</p><div class="st-inline"><button class="st-btn secondary" data-act="call" data-fn="VLT_startDaily">เริ่มภารกิจ TGAT1 10 ข้อ</button><button class="st-btn gold" data-act="call" data-fn="start" data-args="[&quot;daily&quot;]">เริ่มภารกิจศัพท์</button></div></div><div class="ios-seg" id="gcCatBar" role="tablist" aria-label="หมวดเกม"><button type="button" class="ios-seg-btn is-active" data-gc-tab="exam" data-act="call" data-fn="studioGameFilter" data-args="[&quot;exam&quot;]">เกมข้อสอบ &amp; สปรินต์</button><button type="button" class="ios-seg-btn" data-gc-tab="vocab" data-act="call" data-fn="studioGameFilter" data-args="[&quot;vocab&quot;]">มินิเกมคำศัพท์</button><button type="button" class="ios-seg-btn" data-gc-tab="level" data-act="call" data-fn="studioGameFilter" data-args="[&quot;level&quot;]">เส้นทาง S–C</button><button type="button" class="ios-seg-btn" data-gc-tab="all" data-act="call" data-fn="studioGameFilter" data-args="[&quot;all&quot;]">ทั้งหมด</button></div><div data-gc-sec="exam"><div class="st-section-head"><div><h2>เกมฝึกข้อสอบ</h2><p>ฝึกเร็วและเจาะจง</p></div></div><div class="st-grid three"><button class="st-action-card" data-act="call" data-fn="TGAT1ClozeSprint.start" data-args="[60]"><span class="st-icon-box">⚡</span><span><b>5-Second Cloze Sprint</b><small>สปรินต์เติมช่องว่าง 60 วินาที · ตอบใน 5 วิได้โบนัสคอมโบ</small></span></button><button class="st-action-card" data-act="call" data-fn="TGAT1MoreGames.openDaily"><span class="st-icon-box">📅</span><span><b>TGAT ประจำวัน</b><small>ชุดท้าทาย 6 ข้อประจำวัน · เก็บสถิติต่อเนื่อง</small></span></button><button class="st-action-card" data-act="call" data-fn="TGAT1MoreGames.openClozeClimb"><span class="st-icon-box">🧗</span><span><b>Cloze Climb</b><small>ไต่ระดับเติมบทความทีละขั้น ยิ่งสูงยิ่งยาก</small></span></button><button class="st-action-card" data-act="call" data-fn="VLT_startQuick"><span class="st-icon-box" data-icon="dices"></span><span><b>สุ่มข้อสอบ 10 ข้อ</b><small>Quick Play · สุ่มจากทุกพาร์ต</small></span></button><button class="st-action-card" data-act="call" data-fn="VLT_startSprint"><span class="st-icon-box" data-icon="zap"></span><span><b>สปรินต์ 90 วินาที</b><small>90-second Sprint · ทำได้มากที่สุดในเวลาจำกัด</small></span></button><button class="st-action-card" data-act="call" data-fn="VLT_startReview"><span class="st-icon-box" data-icon="refresh-cw"></span><span><b>แก้มือข้อที่เคยผิด</b><small>Weak Point Challenge · เจาะข้อสอบ TGAT1 ที่เคยพลาด</small></span></button><button class="st-action-card" data-act="call" data-fn="start" data-args="[&quot;review&quot;]"><span class="st-icon-box" data-icon="layout-list"></span><span><b>กู้คำศัพท์ที่พลาด</b><small>Vocabulary Recovery · ฝึกคำที่เคยตอบผิดในเกม</small></span></button><button class="st-action-card" data-act="call" data-fn="V15_startRecall"><span class="st-icon-box" data-icon="brain"></span><span><b>ทวนศัพท์ที่เคยเล่น</b><small>เห็นความหมายไทย แล้วพิมพ์คำอังกฤษ · รอบละ 30 คำ</small></span></button><button class="st-action-card" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;bridge&quot;,15,&quot;mixed&quot;]"><span class="st-icon-box">🎯</span><span><b>ตะลุยโจทย์คลังศัพท์ 9,500+ ข้อ</b><small>All-Corpus Drill · พื้นฐานปราบเซียน A1–B2 · กริยาวลี · คำเชื่อม</small></span></button></div></div><div data-gc-sec="level" hidden><div class="st-section-head"><div><h2>เส้นทางเรียนตามระดับ</h2><p>เลือกระดับก่อนเข้าเกม · ระดับ C คือท้าทายสูงสุด และระบบจะไม่ลดระดับให้เองเงียบ ๆ</p></div></div><div class="st-card"><div class="st-inline">${['S','A','B','C'].map(l=>`<button class="st-tab ${S.cur===l?'active':''}" ${__act('studioGameLevel',String(l))}>${({S:'พื้นฐาน',A:'ง่าย',B:'กลาง',C:'ยาก'})[l]}</button>`).join('')}</div><div class="st-progress" style="margin:13px 0 7px"><i style="width:${pg(S.cur)/Math.max(1,tot(S.cur))*100}%"></i></div><p class="st-subtitle">ระดับ ${({S:'พื้นฐาน',A:'ง่าย',B:'กลาง',C:'ยาก'})[S.cur]} · ผ่านแล้ว ${pg(S.cur)}/${tot(S.cur)} บทเรียน</p><button class="st-btn secondary u-mt-12" ${__act('startStage',String(S.cur))}>เริ่มเรียนต่อ →</button></div></div><div data-gc-sec="vocab" hidden><div class="st-section-head"><div><h2>มินิเกมคำศัพท์</h2><p>ระดับที่เลือกมีผลกับคลังโจทย์จริง ระดับ C จะคัดโจทย์ที่ซับซ้อนกว่า และแจ้งตรง ๆ หากข้อมูลระดับนั้นไม่พอ</p></div></div><div class="st-card"><div class="st-inline u-mb-12">${['S','A','B','C'].map(l=>`<button class="st-tab ${S.cur===l?'active':''}" ${__act('studioGameLevel',String(l))}>${({S:'พื้นฐาน',A:'ง่าย',B:'กลาง',C:'ยาก'})[l]}</button>`).join('')}</div><div class="st-grid three">${[['match','🔗','จับคู่คำ','เชื่อมคำศัพท์กับความหมาย'],['pic','🖼️','ทายจากรูป','ฝึกจำคำผ่านภาพและไอคอน'],['spell','🔤','สะกดคำ','เรียงตัวอักษรให้เป็นคำ'],['build','🧩','เรียงประโยค','ฝึกลำดับคำในประโยค'],['tr','💬','แปลประโยค','เลือกความหมายที่เหมาะสม'],['free','♾️','ฝึกต่อเนื่อง','โจทย์คำศัพท์แบบไม่จำกัด']].map(g=>`<button class="st-action-card" ${__act('studioRunVocabGame',String(g[0]))}><span class="st-icon-box">${g[1]}</span><span><b>${g[2]}</b><small>${g[3]}</small></span></button>`).join('')}</div></div></div><div data-gc-sec="badges"><div class="st-section-head"><div><h2>ความสำเร็จและสตรีค</h2><p>เป้าหมายที่ปลดล็อกแล้ว</p></div></div><div class="st-card">${[['first','🌱','เริ่มต้นแล้ว'],['100','💯','100 ข้อ'],['500','🏅','500 ข้อ'],['perfect','✨','ทำคะแนนเต็ม'],['sets5','📘','5 ชุด'],['sets20','🏆','20 ชุด'],['streak3','🔥','สตรีค 3 วัน']].map(b=>`<span class="st-badge ${(VLT_STATE.badges||[]).includes(b[0])?'':'locked'}">${b[1]} ${b[2]}</span>`).join('')}</div></div>`}
window.studioGameFilter=function(cat){const bar=document.getElementById('gcCatBar');if(bar)bar.querySelectorAll('[data-gc-tab]').forEach(b=>b.classList.toggle('is-active',b.getAttribute('data-gc-tab')===cat));document.querySelectorAll('[data-gc-sec]').forEach(sec=>{const k=sec.getAttribute('data-gc-sec');sec.hidden=(cat!=='all'&&k!==cat&&k!=='badges');});};function studioGameLevel(l){if(!['S','A','B','C'].includes(l))return;S.cur=l;save();studioGame()}
window.STUDIO_GAME_RETURN=false;
function studioReturnToGame(){window.STUDIO_GAME_RETURN=false;Q=null;STUDIO_PAGE="game";studioUpdateChrome("game");studioGame()}
function studioExitCurrentRun(){studioClearSession();if(window.STUDIO_GAME_RETURN)studioReturnToGame();else home()}
const studioOriginalPlay=play;
play=function(g){if(window.TGAT1_EXAM_PACK_V56&&window.TGAT1_EXAM_PACK_V56.mergeVocabBoost)window.TGAT1_EXAM_PACK_V56.mergeVocabBoost();window.STUDIO_GAME_RETURN=true;studioOriginalPlay(g);if(!Q)window.STUDIO_GAME_RETURN=false};
const studioOriginalStart=start;
start=function(mode){if(window.TGAT1_EXAM_PACK_V56&&window.TGAT1_EXAM_PACK_V56.mergeVocabBoost)window.TGAT1_EXAM_PACK_V56.mergeVocabBoost();if(STUDIO_PAGE==="game"&&["free","review","daily"].includes(mode))window.STUDIO_GAME_RETURN=true;studioOriginalStart(mode);if(!Q)window.STUDIO_GAME_RETURN=false};
function studioRunVocabGame(g){window.STUDIO_GAME_RETURN=true;if(g==='free')return start('free');play(g)}
function studioAnalytics(){if(!VLT_BANK.length){VLT_ensureBank().then(()=>{if(STUDIO_PAGE==='analytics')studioAnalytics()}).catch(e=>studioToast(e.message));return;}const app=document.getElementById('app'),part=studioPartStats(),hist=studioMockHistory(),miss=Object.keys(VLT_STATE.missed||{}).map(id=>VLT_get(id)).filter(Boolean),days={};
/* v48.29.0: เดิม heatmap นับเฉพาะ "ชุดสอบจำลอง" จาก VLT_STATE.history
   ผู้ใช้ที่ฝึกคำศัพท์/บทเรียน/การอ่านทุกวันแต่ไม่ค่อยสอบเต็มชุด จึงเห็นช่องว่างเกือบทั้งหมด
   แม้จะมีกิจกรรมจริงทุกวัน -> รวมทุกแหล่งกิจกรรมที่แอปบันทึกไว้ */
try{
  const toKey=(at)=>{if(!at)return null;const t=typeof at==='number'?at:Date.parse(at);
    if(!Number.isFinite(t))return null;const d=new Date(t);if(isNaN(d))return null;
    return d.toLocaleDateString('en-CA')};
  const bump=(at,n)=>{const k=toKey(at);if(k)days[k]=(days[k]||0)+(n||1)};
  /* v48.40.1: study-days เป็น set ของวันที่ (ไม่มีจำนวนรอบ) ใช้เป็น floor อย่างน้อย 1 รอบเฉพาะวันที่ยังไม่มีประวัติอื่น เพื่อไม่ให้นับซ้อน */
  const markDay=(at)=>{const k=toKey(at);if(k&&!days[k])days[k]=1};
  (VLT_STATE.history||[]).forEach(h=>bump(h.at,1));                       /* ชุดสอบ/ฝึก */
  (STUDIO_VSTATE.sessions||[]).forEach(x=>bump(x&&x.at,1));               /* รอบทบทวนคำศัพท์ */
  /* ประวัติการอ่าน + ไวยากรณ์ */
  try{const r=JSON.parse(localStorage.getItem('tgat1_studio_reading_plus_v382')||'{}');
    Object.values(r||{}).forEach(x=>bump(x&&x.lastAt,1))}catch(_){}
  try{const g=JSON.parse(localStorage.getItem('tgat1_studio_grammar_clinic_v1')||'{}');
    Object.values(g||{}).forEach(x=>bump(x&&(x.lastAt||x.at),1))}catch(_){}
  /* วันเรียนจาก study-days (fallback floor เท่านั้น ไม่บวกทับวันที่มีกิจกรรมจริงแล้ว) */
  try{(window.__TGAT1_DATA&&window.__TGAT1_DATA.personalDays||[]).forEach?.(d=>markDay(d))}catch(_){}
  try{const sd=JSON.parse(localStorage.getItem('tgat1_personal_study_days_v1')||'[]');
    (Array.isArray(sd)?sd:Object.keys(sd||{})).forEach(d=>markDay(d))}catch(_){}
}catch(_){}
const calendar=Array.from({length:28},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(27-i));const k=d.toLocaleDateString('en-CA');const n=days[k]||0;return `<i class="${n>=5?'on4':n>=3?'on3':n>=2?'on2':n?'on1':''}" title="${k}: ${n} รอบ"></i>`}).join('');const accuracy=studioAccuracy();
const mbStats=(window.TGAT1MistakeBox&&typeof TGAT1MistakeBox.stats==='function')?TGAT1MistakeBox.stats():{total:0,due:0};
let geWrong=0,gmWrong=0,rtWrong=0;
try{const ge=JSON.parse(localStorage.getItem('tgat1_grammar_extra_v1')||'{}');geWrong=Object.values(ge.done||{}).filter(x=>x==='wrong').length;}catch(_){}
try{const gm=JSON.parse(localStorage.getItem('tgat1_studio_grammar_clinic_v1')||'{}');const lat=new Map();(gm.history||[]).forEach(h=>{const k=h.topic+':'+h.question;const p=lat.get(k);if(!p||(h.at||0)>=(p.at||0))lat.set(k,h)});gmWrong=[...lat.values()].filter(h=>!h.correct).length;}catch(_){}
try{const rt=JSON.parse(localStorage.getItem('tgat1_studio_reading_trainer_v1')||'{}');rtWrong=Object.values(rt.questions||{}).filter(x=>(x.wrongCount||0)>0&&x.lastResult!=='correct').length;}catch(_){}
const targetScore=Number((STUDIO_PROFILE&&STUDIO_PROFILE.target)||75);
const defSpk=Math.round(((part.filter(p=>['qr','short','long'].includes(p.id)&&p.total).reduce((a,b)=>a+(b.acc||0),0)/Math.max(1,part.filter(p=>['qr','short','long'].includes(p.id)&&p.total).length))/100)*30)||18;
const defRead=Math.round(((part.filter(p=>['tc','rc'].includes(p.id)&&p.total).reduce((a,b)=>a+(b.acc||0),0)/Math.max(1,part.filter(p=>['tc','rc'].includes(p.id)&&p.total).length))/100)*30)||18;
const simRes=(window.TGAT1CoreLogic&&TGAT1CoreLogic.simulateTgatScore)?TGAT1CoreLogic.simulateTgatScore({speakCorrect:defSpk,readCorrect:defRead,targetScore}):{speakPts:30,readPts:30,total:60,gap:Math.max(0,targetScore-60),neededQ:Math.ceil(Math.max(0,targetScore-60)/100*60),reached:60>=targetScore};
let daysLeft=7;try{const ex=(STUDIO_PROFILE&&STUDIO_PROFILE.examDate)||(window.TGAT1_PATH_DATA&&window.TGAT1_PATH_DATA.examDefault);if(ex){const diff=Math.ceil((new Date(ex+'T00:00:00').getTime()-Date.now())/86400000);if(Number.isFinite(diff)&&diff>0)daysLeft=diff;}}catch(_){}
const cramItems=(window.TGAT1CoreLogic&&TGAT1CoreLogic.buildCramPlan)?TGAT1CoreLogic.buildCramPlan({missedCount:miss.length+geWrong+gmWrong+rtWrong,dueCount:studioDueWords().length,daysLeft,partStats:part.map(x=>({key:x.id,label:x.name,acc:x.acc,total:x.total}))}):[];
const simHtml=`<section class="st-card u-mt-17" id="anScoreSim"><div class="st-section-head"><div><div class="st-eyebrow">TGAT1 SCORE SIMULATOR</div><h2 class="u-h-sm-tight">จำลองคะแนน TGAT1 (เต็ม 100 · Speaking 50 + Reading 50)</h2></div><button type="button" class="st-btn ghost small" data-act="call" data-fn="__APP_ACTS.printAnalytics">🖨️ พิมพ์สรุปทบทวน</button></div><div class="an-sim-grid"><label class="an-sim-ctl"><span>Speaking ถูก <b id="simSpkN">${defSpk}</b>/30 ข้อ (<span id="simSpkPts">${simRes.speakPts}</span>/50 คะแนน)</span><input type="range" id="simSpkRange" min="0" max="30" value="${defSpk}" data-input-act="call" data-fn="studioUpdateScoreSim"></label><label class="an-sim-ctl"><span>Reading ถูก <b id="simReadN">${defRead}</b>/30 ข้อ (<span id="simReadPts">${simRes.readPts}</span>/50 คะแนน)</span><input type="range" id="simReadRange" min="0" max="30" value="${defRead}" data-input-act="call" data-fn="studioUpdateScoreSim"></label></div><div class="st-alert u-mt-10" id="simOutBox">คะแนนคาดการณ์: <b><span id="simTotalPts">${simRes.total}</span>/100</b> · เป้าหมายของคุณคือ ${targetScore}/100 (${simRes.reached?'✓ ถึงเป้าหมายแล้ว!':'ยังขาดอีก '+simRes.gap+' คะแนน ≈ ต้องเก็บเพิ่มราว '+simRes.neededQ+' ข้อ'})</div></section>`;
const cramHtml=cramItems.length?`<section class="st-card u-mt-17"><div class="st-eyebrow">7-DAY CRAM PLAN · เหลืออีก ${daysLeft} วัน</div><h2 class="u-h-sm-tight">แผนเร่งคะแนนเฉพาะจุดสำหรับคุณ</h2><div class="an-cram-list u-mt-10">${cramItems.map(c=>`<div class="st-row"><div><span class="st-tag blue">${studioEsc(c.tag)}</span> <b class="u-ml-6">${studioEsc(c.title)}</b><small>${studioEsc(c.detail)}</small></div><button type="button" class="st-btn secondary small" data-act="call" data-fn="studioCramJump" data-args="[&quot;${studioEsc(c.action)}&quot;]">ไปฝึกทันที →</button></div>`).join('')}</div></section>`:'';
const unifiedErrHtml=`<div class="st-card u-mt-17"><div class="st-eyebrow">UNIFIED ERROR HUB</div><h2 class="u-h-sm-tight">สรุปข้อผิดจากทุกโมดูลในแอป</h2><div class="st-grid four u-mt-10"><button type="button" class="st-action-card" data-act="call" data-fn="VLT_startReview" ${miss.length?'':'disabled'}><span><b>ศูนย์สอบ Vault</b><small>${miss.length} ข้อที่ผิด</small></span></button><button type="button" class="st-action-card" data-act="nav" data-arg="grammar"><span><b>Grammar Clinic &amp; Extra</b><small>${gmWrong+geWrong} ข้อที่ผิด</small></span></button><button type="button" class="st-action-card" data-act="nav" data-arg="reading"><span><b>Reading Trainer</b><small>${rtWrong} ข้อที่ผิด</small></span></button><button type="button" class="st-action-card" data-act="call" data-fn="studioOpenErrors"><span><b>Mistake &amp; Error Log</b><small>${mbStats.due} ค้างทบทวน</small></span></button></div></div>`;
app.innerHTML=`<div class="st-section-head u-mt-0"><div><div class="st-eyebrow">LEARNING ANALYTICS</div><h1 class="st-title">สถิติและการพัฒนา</h1><p class="st-subtitle">ใช้ข้อมูลผลฝึกที่บันทึกจริง เพื่อดูแนวโน้มและเลือกทักษะที่ควรโฟกัส</p></div></div><div class="st-grid four"><div class="st-card st-kpi"><div class="st-kpi-label">ความแม่นยำข้อสอบ</div><div class="st-kpi-value">${accuracy===null?'—':accuracy+'%'}</div><div class="st-kpi-foot">${VLT_STATE.correct}/${VLT_STATE.answered} ข้อ</div></div><div class="st-card st-kpi"><div class="st-kpi-label">ทำข้อสอบแล้ว</div><div class="st-kpi-value">${VLT_STATE.answered.toLocaleString()}</div><div class="st-kpi-foot">นับเฉพาะข้อที่บันทึกคำตอบ</div></div><div class="st-card st-kpi"><div class="st-kpi-label">ชุดจำลองที่เสร็จ</div><div class="st-kpi-value">${studioCompleted()}/20</div><div class="st-kpi-foot">Full mock completion</div></div><div class="st-card st-kpi"><div class="st-kpi-label">ข้อที่ควรทบทวน</div><div class="st-kpi-value">${miss.length}</div><div class="st-kpi-foot">รายการข้อสอบที่เคยตอบผิด</div></div></div><div class="ios-seg" id="anCatBar" role="tablist" aria-label="หมวดสถิติ"><button type="button" class="ios-seg-btn is-active" data-an-tab="skills" data-act="call" data-fn="studioAnalyticsFilter" data-args="[&quot;skills&quot;]">ภาพรวม &amp; ทักษะ</button><button type="button" class="ios-seg-btn" data-an-tab="missed" data-act="call" data-fn="studioAnalyticsFilter" data-args="[&quot;missed&quot;]">ข้อผิดที่ควรทวน (${miss.length+gmWrong+geWrong+rtWrong})</button><button type="button" class="ios-seg-btn" data-an-tab="trend" data-act="call" data-fn="studioAnalyticsFilter" data-args="[&quot;trend&quot;]">แนวโน้ม &amp; 28 วัน</button></div><div data-an-sec="skills"><div class="st-card u-mt-17"><div class="st-eyebrow">SKILL BREAKDOWN</div><h2 class="u-h-sm-tight">ความแม่นยำรายทักษะ</h2><p class="st-subtitle">คำนวณจากผลสอบจำลองเต็มชุดที่ส่งแล้ว</p>${part.some(x=>x.total)?part.map(x=>`<div class="st-bar-row"><span class="name">${studioEsc(x.name)}</span><div class="st-chart-bar"><i style="width:${x.acc||0}%"></i></div><b>${x.acc==null?'—':x.acc+'%'}</b></div><small class="st-muted">${x.correct}/${x.total} ข้อ</small>`).join(''):'<div class="st-empty">ยังไม่มีข้อมูลทักษะจากชุดสอบเต็ม</div>'}</div>${simHtml}${cramHtml}</div><div data-an-sec="trend" hidden><div class="st-card u-mt-17"><div class="st-eyebrow">STUDY CONSISTENCY</div><h2 class="u-h-sm-tight">กิจกรรม 28 วันล่าสุด</h2><p class="st-subtitle">แต่ละช่องแทนหนึ่งวัน สีเข้มขึ้นตามจำนวนรอบฝึก</p><div class="st-heat" style="margin:22px 0 12px">${calendar}</div><div class="st-inline"><span class="st-tag">0 รอบ</span><span class="st-tag" style="background:#d8e1ff;color:#1e293b">1 รอบ</span><span class="st-tag" style="background:#a8b9ff;color:#1e293b">2 รอบ</span><span class="st-tag" style="background:#4864d6;color:#fff">3–4</span><span class="st-tag" style="background:#2f51c4;color:#fff">5+</span></div></div><div class="st-section-head"><div><h2>แนวโน้มคะแนนชุดจำลอง</h2><p>คะแนนแสดงตามลำดับเวลา · คะแนนเต็ม 100</p></div></div><div class="st-card">${hist.length?hist.slice().reverse().slice(-10).map((h,i)=>`<div class="st-bar-row"><span class="name">ชุด ${h.setNo||'—'} · ${new Date(h.at).toLocaleDateString('th-TH',{day:'numeric',month:'short'})}</span><div class="st-chart-bar"><i style="width:${(h.score||0)}%"></i></div><b>${h.score}/100</b></div>`).join(''):'<div class="st-empty">ทำชุดจำลองเต็มอย่างน้อย 1 ชุดเพื่อเริ่มดูแนวโน้มคะแนน</div>'}</div></div><div data-an-sec="missed" hidden>${unifiedErrHtml}<div class="st-section-head u-mt-17"><div><h2>รายการข้อสอบที่ควรทบทวน</h2><p>ข้อที่เคยตอบผิดและยังอยู่ในคลังทบทวน</p></div><button class="st-btn secondary small" data-act="call" data-fn="VLT_startReview" ${miss.length?'':'disabled'}>เริ่มทบทวน</button></div><div class="st-card">${miss.length?miss.slice(0,12).map((q,i)=>`<div class="st-row"><div><b>${i+1}. ${studioEsc(q.prompt).slice(0,100)}</b><small>${studioQuestionParts().find(x=>x.id===q.category)?.name||q.category} · ${studioEsc(q.topic||'')}</small></div><span class="st-tag gold">ผิด ${VLT_STATE.missed[q.id]} ครั้ง</span></div>`).join(''):'<div class="st-empty">ยังไม่มีข้อผิดในคลังทบทวน ลองทำชุดฝึกก่อน</div>'}</div></div>`}
window.studioUpdateScoreSim=function(){const sr=document.getElementById('simSpkRange'),rr=document.getElementById('simReadRange'),out=document.getElementById('simOutBox');if(!sr||!rr||!out)return;const sc=Number(sr.value)||0,rc=Number(rr.value)||0,targetScore=Number((STUDIO_PROFILE&&STUDIO_PROFILE.target)||75);const res=(window.TGAT1CoreLogic&&TGAT1CoreLogic.simulateTgatScore)?TGAT1CoreLogic.simulateTgatScore({speakCorrect:sc,readCorrect:rc,targetScore}):{speakPts:Math.round(sc/30*500)/10,readPts:Math.round(rc/30*500)/10,total:Math.round(sc/30*50+rc/30*50),gap:Math.max(0,targetScore-Math.round(sc/30*50+rc/30*50)),neededQ:0,reached:false};const sn=document.getElementById('simSpkN'),sp=document.getElementById('simSpkPts'),rn=document.getElementById('simReadN'),rp=document.getElementById('simReadPts');if(sn)sn.textContent=sc;if(sp)sp.textContent=res.speakPts;if(rn)rn.textContent=rc;if(rp)rp.textContent=res.readPts;out.innerHTML='คะแนนคาดการณ์: <b>'+res.total+'/100</b> · เป้าหมายของคุณคือ '+targetScore+'/100 ('+(res.reached?'✓ ถึงเป้าหมายแล้ว!':'ยังขาดอีก '+res.gap+' คะแนน ≈ ต้องเก็บเพิ่มราว '+res.neededQ+' ข้อ')+')';};
window.studioCramJump=function(act){if(act==='vault-missed'){if(typeof VLT_startReview==='function')VLT_startReview();}else if(act==='flashcard'){if(typeof studioStartFlashcards==='function')studioStartFlashcards();}else if(act==='tc'||act==='qr'||act==='short'||act==='long'||act==='rc'){if(typeof VLT_startCategory==='function')VLT_startCategory(act);}else{if(typeof studioNav==='function')studioNav('exam');}};
window.studioAnalyticsFilter=function(tab){const bar=document.getElementById('anCatBar');if(bar)bar.querySelectorAll('[data-an-tab]').forEach(b=>b.classList.toggle('is-active',b.getAttribute('data-an-tab')===tab));document.querySelectorAll('[data-an-sec]').forEach(sec=>{sec.hidden=(sec.getAttribute('data-an-sec')!==tab);});const nb=document.querySelector('.v14-panel');if(nb)nb.hidden=(tab!=='missed');};
function studioSettings(){const app=document.getElementById('app');app.innerHTML=`<section class="pf-hero"><div class="pf-id"><div class="st-eyebrow">PREFERENCES &amp; DATA</div><h1 class="pf-name">ตั้งค่าและสำรองข้อมูล</h1><p class="pf-meta">จัดการการแสดงผลและดูแลความคืบหน้าการเรียนของคุณ</p></div></section>
<div class="se-group"><div class="se-label">การแสดงผล</div><div class="pf-card"><div class="se-row" style="padding-top:0"><div><b>ธีมหน้าจอ</b><small>เลือกโหมดสว่างหรือมืด หรือปรับแต่งธีมสี ขนาดตัวอักษร และแอนิเมชันด้านล่าง</small></div><select aria-label="ธีมการแสดงผล" class="st-select" style="width:auto" data-change-act="call" data-fn="studioTheme" data-pass="val"><option value="light" ${STUDIO_PROFILE.theme!=='dark'?'selected':''}>สว่าง</option><option value="dark" ${STUDIO_PROFILE.theme==='dark'?'selected':''}>มืด</option></select></div>${window.TGAT1Prefs&&typeof window.TGAT1Prefs.controlHtml==='function'?window.TGAT1Prefs.controlHtml():''}</div></div>
<div class="se-group"><div class="se-label">สำรองและกู้คืนข้อมูล</div><div class="pf-card"><p class="se-text">ข้อมูลเวอร์ชันนี้บันทึกในเบราว์เซอร์ของอุปกรณ์นี้เป็นหลัก ควรส่งออกไฟล์สำรองเป็นระยะ หากล้างข้อมูลเว็บไซต์หรือเปลี่ยนอุปกรณ์ ข้อมูลอาจไม่ตามไปโดยอัตโนมัติ</p><p class="se-sub">ไฟล์เดียวรวมโปรไฟล์ ความคืบหน้าศัพท์ สถิติ ข้อมูลข้อสอบ เป้าคะแนน ปฏิทิน และสถานะรอบฝึกที่บันทึกไว้</p><div class="se-actions"><button class="st-btn" data-act="call" data-fn="studioExportAll">⬇ ส่งออกข้อมูลทั้งหมด</button><button class="st-btn secondary" data-act="click-id" data-arg="studioImportFile">⬆ นำเข้าไฟล์สำรอง</button><input type="file" id="studioImportFile" accept="application/json,.json" style="display:none" data-change-act="call" data-fn="studioImportAll" data-pass="el"></div>
<p class="se-sub" id="tgDropHint">หรือลากไฟล์ .json มาวางในหน้านี้ก็ได้ (ไม่ต้องเปิดหน้าต่างเลือกไฟล์)</p><div id="tgDropZone" class="tg-dropzone" hidden>วางไฟล์สำรองที่นี่</div><p class="se-hint">ควรส่งออกไฟล์สำรองก่อนล้างข้อมูลเบราว์เซอร์หรือเปลี่ยนอุปกรณ์</p></div></div>
<div class="se-group"><div class="se-label">จัดการความคืบหน้า</div><div class="pf-card"><p class="se-text">ล้างเฉพาะคะแนนและประวัติการฝึกในอุปกรณ์นี้ โดยไม่ลบไฟล์หรือเปลี่ยนการตั้งค่าธีม โปรไฟล์</p><button class="st-btn danger" data-act="call" data-fn="studioResetProgress">ล้างความคืบหน้าการเรียน…</button></div></div>
<div class="se-group"><div class="se-label">ที่เก็บข้อมูล</div><div class="pf-card"><div class="se-row"><div><b>โปรไฟล์และเป้าหมาย</b><small>ชื่อ เป้าคะแนน เวลาเรียนต่อวัน</small></div><span class="st-tag green">บันทึกในเครื่อง</span></div><div class="se-row"><div><b>ข้อสอบและ XP</b><small>สถิติ คำตอบผิด ชุดที่ทำเสร็จ</small></div><span class="st-tag green">บันทึกในเครื่อง</span></div><div class="se-row"><div><b>ความคืบหน้าศัพท์</b><small>รู้แล้ว / ทบทวน / คำโปรด / SRS</small></div><span class="st-tag green">บันทึกในเครื่อง</span></div><div class="se-alert">เวอร์ชันไฟล์เดี่ยวนี้ยังไม่เชื่อมบัญชีผู้ใช้หรือฐานข้อมูลออนไลน์ ข้อมูลจะไม่ซิงก์ข้ามเครื่องอัตโนมัติ ต้องใช้ไฟล์สำรองย้ายข้อมูล การเปิดใช้งานบัญชีและ cloud sync ต้องตั้งค่า backend และระบบยืนยันตัวตนจริงก่อน</div></div></div>
<div class="se-group"><div class="se-label">แหล่งข้อมูลและขอบเขต</div><div class="pf-card"><p class="se-text">คลังข้อสอบฝึก 1,200 ข้อและคลังศัพท์นำเข้าจากไฟล์ต้นทางที่ให้มา โครงสร้างข้อสอบอ้างอิง Blueprint ปัจจุบันของ myTCAS เนื้อหาโจทย์ในแอปไม่ได้ถูกระบุว่าเป็นข้อสอบทางการ</p><a class="st-link" href="https://www.mytcas.com/blueprint/tgat1-91/" target="_blank" rel="noopener">เปิด TGAT1 Blueprint บน myTCAS ↗</a></div></div>`}
/* v48.37.0 — ธีมเคยมี 2 ที่เก็บแยกกัน: ตัวนี้เขียนลง tgat1_english_studio_v1
   แต่ premium.js ใช้ tgat1_ui_prefs_v1 แล้ว applyPrefs() เขียน data-theme ตอนบูตทับ -> ธีมมืดไม่ถูกจำ
   แก้ที่ต้นเหตุ: เขียนทั้งสองที่ (และ map ค่าให้ตรงกัน) + แจ้งให้ premium รู้ทันทีถ้ามี API */
function studioTheme(v){
  const mapped=(v==='dark'||v==='midnight')?'midnight':(v==='slate'?'slate':(['daylight','noir','matcha','cream'].includes(v)?v:'daylight'));
  const dark=(mapped==='midnight'||mapped==='slate');
  STUDIO_PROFILE.theme=dark?'dark':'light';
  document.documentElement.dataset.theme=STUDIO_PROFILE.theme;
  studioSave(STUDIO_STORE,STUDIO_PROFILE);
  try{
    const cz=JSON.parse(localStorage.getItem('tgat1_custom_v1')||'{}');
    if(cz&&typeof cz==='object'&&!Array.isArray(cz)){
      cz.mode=mapped==='slate'?'slate':(dark?'dark':'light');
      localStorage.setItem('tgat1_custom_v1',JSON.stringify(cz));
    }
    if(!dark&&['daylight','noir','matcha','cream'].includes(mapped)){
      localStorage.setItem('tgat1_custom_light_theme',mapped);
    }
    if(window.TGAT1Custom&&typeof window.TGAT1Custom.syncMode==='function'){
      window.TGAT1Custom.syncMode(mapped==='slate'?'slate':(dark?'dark':'light'),dark?null:mapped);
    }
  }catch(_){}
  try{
    const A=window.TGAT1Prefs||window.TGStudioPrefs;
    if(A&&typeof A.setTheme==='function'){A.setTheme(mapped);return}
    const raw=JSON.parse(localStorage.getItem('tgat1_ui_prefs_v1')||'{}');
    raw.theme=mapped;
    localStorage.setItem('tgat1_ui_prefs_v1',JSON.stringify(raw));
    document.documentElement.setAttribute('data-ui-theme',mapped);
  }catch(_){}
}
function studioResetProgress(){
  TGConfirm('ขั้นที่ 1 จาก 2 · ต้องการล้างสถิติ ข้อสอบที่ทำแล้ว คำที่ทบทวน และความคืบหน้า Learning Hub ใช่หรือไม่? แนะนำให้ส่งออกไฟล์สำรองก่อน').then(ok=>{
    if(!ok)return;
    TGConfirm('ขั้นที่ 2 จาก 2 · ยืนยันล้างความคืบหน้าทั้งหมดในอุปกรณ์นี้หรือไม่? การล้างนี้ย้อนคืนไม่ได้').then(yes=>{
      if(!yes)return;
      const keepProfile='tgat1_english_studio_v1';
      const keys=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter(k=>k&&k!==keepProfile&&(window.TGAT1DataGuards?.isImportableLocalKey(k)||['eng3','engdaily_vault_v1'].includes(k)));
      keys.forEach(k=>localStorage.removeItem(k));
      location.reload();
    }).catch(()=>studioToast('ไม่สามารถยืนยันการล้างข้อมูลได้'));
  }).catch(()=>studioToast('ไม่สามารถเปิดการยืนยันได้'));
}
function studioExportAll(){try{const keys=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter(k=>k&&!window.TGAT1DataGuards?.isSecretLocalKey(k)&&k!=='tgat1_ai_tutor_v1'&&k!=='tgat1_gemini_key_v1'&&(k==='eng3'||k==='engdaily_vault_v1'||window.TGAT1DataGuards?.isImportableLocalKey(k)));const local={};keys.forEach(k=>{try{const v=localStorage.getItem(k);if(v!==null)local[k]=JSON.parse(v)}catch(e){local[k]=localStorage.getItem(k)}});const payload={app:'TGAT1 English Studio',version:2,exportedAt:new Date().toISOString(),profile:STUDIO_PROFILE,vocab:STUDIO_VSTATE,legacy:JSON.parse(localStorage.getItem('eng3')||'null'),exam:JSON.parse(localStorage.getItem('engdaily_vault_v1')||'null'),local};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='tgat1-english-studio-backup.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);studioToast('ส่งออกข้อมูลสำรองแล้ว')}catch(e){studioToast('ส่งออกไม่สำเร็จ')}}
function studioImportAll(input){const f=input.files&&input.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const x=JSON.parse(rd.result);if(x.app!=='TGAT1 English Studio'||![1,2].includes(x.version))throw new Error('invalid');TGConfirm('นำเข้าข้อมูลสำรองนี้หรือไม่? ข้อมูลปัจจุบันในส่วนที่มีอยู่จะถูกแทนที่').then(ok=>{if(!ok)return;if(x.profile){const safeProfile=window.TGAT1DataGuards?window.TGAT1DataGuards.normalizeProfile(x.profile):{name:typeof x.profile.name==='string'?x.profile.name.slice(0,40):'',target:75,theme:x.profile.theme==='dark'?'dark':'light'};localStorage.setItem(STUDIO_STORE,JSON.stringify(safeProfile))}if(x.vocab){const safeVocab=window.TGAT1DataGuards?window.TGAT1DataGuards.normalizeVocabState(x.vocab,STUDIO_DATA.words):STUDIO_VSTATE;localStorage.setItem('tgat1_studio_vocab_progress_v1',JSON.stringify(safeVocab))}if(x.legacy){const safeLegacy=window.TGAT1DataGuards?window.TGAT1DataGuards.normalizeLegacyState(x.legacy,PATH,V.map(v=>v[0])):x.legacy;localStorage.setItem('eng3',JSON.stringify(safeLegacy))}if(x.exam){const safeExam=window.TGAT1DataGuards?window.TGAT1DataGuards.normalizeVltState(x.exam,VLT_BANK,VLT_CATS):x.exam;localStorage.setItem('engdaily_vault_v1',JSON.stringify(safeExam))}if(x.local&&typeof x.local==='object'&&!Array.isArray(x.local)){Object.entries(x.local).forEach(([k,v])=>{if(window.TGAT1DataGuards?.isImportableLocalKey(k))localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v))})}location.reload()}).catch(e=>{studioToast('ไฟล์ไม่ถูกต้องหรือไม่ใช่ไฟล์ TGAT1 English Studio')})}catch(e){studioToast('ไฟล์ไม่ถูกต้องหรือไม่ใช่ไฟล์ TGAT1 English Studio')} };rd.readAsText(f);input.value=''}
function studioInit(){document.documentElement.dataset.theme=STUDIO_PROFILE.theme||'light';STUDIO_PAGE='home';studioUpdateChrome('home');studioHome();}

// Maintain the existing learning engine and route its exits back into the new navigation shell.
window.addEventListener('keydown',e=>{if(e.key==='Escape')studioCloseModal()});

// ===== Reliable practice-session recovery =====
const STUDIO_SESSION_KEY='tgat1_studio_active_session_v1';
let STUDIO_RESTORING=false;
let STUDIO_SESSION_FINISHED=false;
function studioPersistSession(){
  try{
    if(STUDIO_SESSION_FINISHED || !Q || !Array.isArray(Q.qs) || !Q.qs.length){
      localStorage.removeItem(STUDIO_SESSION_KEY); return;
    }
    const snapshot={version:1,savedAt:Date.now(),page:STUDIO_PAGE||'game',
      gameReturn:!!window.STUDIO_GAME_RETURN,question:Q};
    localStorage.setItem(STUDIO_SESSION_KEY,JSON.stringify(snapshot));
  }catch(e){studioToast('บันทึกความคืบหน้ารอบนี้ไม่สำเร็จ กรุณาอย่าปิดหน้าเว็บ');}
}
function studioClearSession(){
  try{localStorage.removeItem(STUDIO_SESSION_KEY)}catch(e){(window.TGAT1_ERR||Object)(e,'app')}
}
function studioRestoreSession(){
  try{
    const raw=localStorage.getItem(STUDIO_SESSION_KEY); if(!raw)return false;
    const snap=JSON.parse(raw),q=snap&&snap.question;
    if(!snap||snap.version!==1||!q||!Array.isArray(q.qs)||!q.qs.length||
       !Number.isInteger(q.i)||q.i<0||q.i>=q.qs.length){studioClearSession();return false;}
    const age=Date.now()-(Number(snap.savedAt)||0);
    if(age>7*86400000){studioClearSession();return false;}
    if(q.mode==='tgat'&&(!Number.isFinite(q.deadline)||q.deadline<=Date.now())){
      Q=q; finish(); studioClearSession(); return true;
    }
    if(q.mode!=='tgat' && q.mode!=='game' && q.mode!=='free' && q.mode!=='daily' &&
       q.mode!=='review' && q.mode!=='stage' && q.mode!=='test')return false;
    Q=q; STUDIO_SESSION_FINISHED=false; STUDIO_PAGE=['game','exam'].includes(snap.page)?snap.page:'game';
    window.STUDIO_GAME_RETURN=!!snap.gameReturn;
    STUDIO_RESTORING=true;
    studioUpdateChrome(STUDIO_PAGE);
    if(Q.mode==='tgat'){stopExamClock();examTimer=setInterval(updateExamClock,1000);quiz();updateExamClock();}
    else quiz();
    STUDIO_RESTORING=false;
    studioToast('กู้คืนรอบฝึกเดิมแล้ว เล่นต่อจากข้อที่ค้างได้เลย');
    return true;
  }catch(e){STUDIO_RESTORING=false;return false;}
}
window.addEventListener('beforeunload',studioPersistSession);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')studioPersistSession()});

studioInit();studioRestoreSession();



// ===== v6 learning systems: Error Notebook + Smart Review + advanced practice =====
const STUDIO_ERROR_KEY='tgat1_studio_error_notebook_v1';
const STUDIO_REVIEW_KEY='tgat1_studio_smart_review_v1';
function studioReadJSON(k, fallback){try{const x=JSON.parse(localStorage.getItem(k)||'null');return x==null?fallback:x}catch(e){return fallback}}
function studioWriteJSON(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){studioToast('พื้นที่จัดเก็บเต็มหรือเบราว์เซอร์ปฏิเสธการบันทึก');return false}}
function studioErrorBook(){
  const raw=studioReadJSON(STUDIO_ERROR_KEY,{}),safe=Object.create(null);
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return safe;
  Object.entries(raw).forEach(([id,entry])=>{
    const q=typeof VLT_get==='function'?VLT_get(id):null;
    if(!q||!entry||typeof entry!=='object'||Array.isArray(entry))return;
    safe[q.id]={id:q.id,prompt:q.prompt,category:q.category,context:q.context,options:q.options,answer:q.answer,
      explanation:typeof VLT_learningExplanation==='function'?VLT_learningExplanation(q):q.explanation,
      mistakes:Math.max(1,Math.min(100000,Math.floor(Number(entry.mistakes)||1))),
      lastSeen:Math.max(0,Math.min(8640000000000000,Number(entry.lastSeen)||0))};
  });
  return safe;
}
function studioReviewQueue(){
  const raw=studioReadJSON(STUDIO_REVIEW_KEY,{}),safe=Object.create(null);
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return safe;
  Object.entries(raw).forEach(([id,entry])=>{
    const q=typeof VLT_get==='function'?VLT_get(id):null;
    if(!q||!entry||typeof entry!=='object'||Array.isArray(entry))return;
    const due=Number(entry.due),interval=Number(entry.interval),ease=Number(entry.ease);
    safe[q.id]={id:q.id,due:Number.isFinite(due)?Math.max(0,Math.min(8640000000000000,due)):0,
      interval:Number.isFinite(interval)?Math.max(0,Math.min(525600,interval)):0,
      ease:Number.isFinite(ease)?Math.max(1.3,Math.min(3,ease)):2.3,
      repetitions:Math.max(0,Math.min(100000,Math.floor(Number(entry.repetitions)||0))),
      status:['learning','scheduled'].includes(entry.status)?entry.status:'learning'};
  });
  return safe;
}
function studioCaptureErrors(run){
  if(!run||!Array.isArray(run.qs))return;
  const book=studioErrorBook(),queue=studioReviewQueue(),now=Date.now();
  run.qs.forEach((q,index)=>{
    const user=Number.isInteger(q.userAnswer)?q.userAnswer:(Number.isInteger(q.selected)?q.selected:null);
    if(user===q.a)return;
    const id=q.id||q.questionId||('run-'+(run.mode||'practice')+'-'+(q.examNo||index+1)+'-'+String(q.p||q.prompt||q.w||'').slice(0,32));
    const old=book[id]||{};
    book[id]={id,mode:run.mode||'practice',category:q.category||q.kind||q.section||'practice',
      prompt:q.prompt||q.p||q.w||('ข้อ '+(index+1)),context:q.context||q.passage||'',
      options:q.o||q.options||[],answer:q.a,selected:user,explanation:q.exp||q.explanation||'',
      mistakes:(old.mistakes||0)+1,firstSeen:old.firstSeen||now,lastSeen:now,
      lastChoice:user===null?'unanswered':String(user)};
    const prev=queue[id]||{repetitions:0};
    queue[id]={id,due:now+10*60*1000,repetitions:prev.repetitions||0,interval:10,
      ease:prev.ease||2.3,status:'learning',lastResult:'again'};
  });
  studioWriteJSON(STUDIO_ERROR_KEY,book);studioWriteJSON(STUDIO_REVIEW_KEY,queue);
}
function studioFormatDue(t){if(!t)return 'ยังไม่กำหนด';const d=t-Date.now();if(d<=0)return 'ถึงเวลาทบทวน';if(d<3600000)return 'อีก '+Math.ceil(d/60000)+' นาที';if(d<86400000)return 'อีก '+Math.ceil(d/3600000)+' ชม.';return 'อีก '+Math.ceil(d/86400000)+' วัน'}
function studioOpenErrors(){STUDIO_PAGE='errors';studioUpdateChrome('errors');studioRenderTools()}
function studioOpenReview(){STUDIO_PAGE='review';studioUpdateChrome('review');studioRenderTools()}
function studioOpenAdvanced(){STUDIO_PAGE='advanced';studioUpdateChrome('advanced');studioRenderTools()}
function studioErrorResolve(id){const b=studioErrorBook();delete b[id];studioWriteJSON(STUDIO_ERROR_KEY,b);const q=studioReviewQueue();delete q[id];studioWriteJSON(STUDIO_REVIEW_KEY,q);studioRenderTools()}
function studioReviewResult(id,grade){
  const q=studioReviewQueue(),item=q[id]||{repetitions:0,interval:10,ease:2.3};
  if(grade==='again'){item.repetitions=0;item.interval=10;item.ease=Math.max(1.3,(item.ease||2.3)-.2);item.due=Date.now()+10*60000;item.status='learning';}
  else if(grade==='hard'){item.repetitions=(item.repetitions||0)+1;item.interval=Math.max(30,Math.round((item.interval||10)*1.5));item.ease=Math.max(1.3,(item.ease||2.3)-.15);item.due=Date.now()+item.interval*60000;item.status='learning';}
  else {item.repetitions=(item.repetitions||0)+1;item.interval=item.repetitions===1?1440:item.repetitions===2?4320:Math.round((item.interval||1440)*2.2);item.ease=Math.min(3,(item.ease||2.3)+.08);item.due=Date.now()+item.interval*60000;item.status='scheduled';}
  item.lastResult=grade;q[id]=item;studioWriteJSON(STUDIO_REVIEW_KEY,q);studioRenderTools();
}
function studioRenderTools(){
  const app=document.getElementById('app');if(!app)return;
  const book=studioErrorBook(),queue=studioReviewQueue(),entries=Object.values(book).sort((a,b)=>(b.lastSeen||0)-(a.lastSeen||0));
  const due=Object.values(queue).filter(x=>(x.due||0)<=Date.now()).length;
  if(STUDIO_PAGE==='errors'){
    app.innerHTML=`<div class="st-section-head"><div><div class="st-eyebrow">LEARNING FROM MISTAKES</div><h1 class="st-title">Error Notebook</h1><p class="st-subtitle">เก็บโจทย์ที่ตอบผิดหรือเว้นว่าง พร้อมเหตุผลและจำนวนครั้งที่พลาด</p></div></div>
    <div class="st-tool-grid"><div class="st-card st-kpi"><div class="st-kpi-label">รายการข้อผิด</div><div class="st-kpi-value">${entries.length}</div></div><div class="st-card st-kpi"><div class="st-kpi-label">ถึงเวลาทบทวน</div><div class="st-kpi-value">${due}</div></div></div>
    <div class="st-inline" style="margin:14px 0"><button class="st-btn" data-act="call" data-fn="studioOpenReview">เปิด Smart Review →</button><button class="st-btn secondary" data-act="call" data-fn="studioOpenAdvanced">บทเรียนขั้นสูง</button></div>
    <div class="st-card">${entries.length?entries.map((x,i)=>`<article class="st-error-item"><b>${i+1}. ${studioEsc(String(x.prompt||'').slice(0,220))}</b><div class="st-error-meta"><span class="st-pill">${studioEsc(x.category||'Practice')}</span><span class="st-pill">พลาด ${x.mistakes||1} ครั้ง</span><span class="st-pill">${studioFormatDue((queue[x.id]||{}).due)}</span></div>${x.context?`<p>${studioEsc(String(x.context).slice(0,500))}</p>`:''}<p><b>คำตอบที่ถูก:</b> ${Number.isInteger(x.answer)&&x.options?.[x.answer]!==undefined?studioEsc(x.options[x.answer]):'ดูเฉลยในชุดต้นทาง'}</p>${Number.isInteger(x.selected)&&x.options?.[x.selected]!==undefined?`<p><b>คำตอบที่เลือก:</b> ${studioEsc(x.options[x.selected])}</p>`:'<p>ไม่ได้ตอบ</p>'}<p>${studioEsc(x.explanation||'ยังไม่มีคำอธิบายแนบมากับข้อมูลข้อนี้')}</p><div class="st-error-actions"><button class="st-btn secondary small" ${__act('studioReviewResult',String(x.id),'again')}>ทบทวนอีกครั้ง</button><button class="st-btn ghost small" ${__act('studioErrorResolve',String(x.id))}>ทำเครื่องหมายว่าแก้ได้แล้ว</button></div></article>`).join(''):'<div class="st-empty-state">ยังไม่มีข้อผิดที่บันทึกจากระบบใหม่นี้<br>ทำแบบฝึกหรือชุดจำลอง แล้วข้อที่ผิดจะถูกเพิ่มที่นี่</div>'}</div>`;
    return;
  }
  if(STUDIO_PAGE==='review'){
    const dueItems=Object.values(queue).filter(x=>(x.due||0)<=Date.now()).sort((a,b)=>(a.due||0)-(b.due||0));
    const item=dueItems[0],error=item&&book[item.id];
    app.innerHTML=`<div class="st-section-head"><div><div class="st-eyebrow">SPACED REPETITION</div><h1 class="st-title">Smart Review</h1><p class="st-subtitle">จัดลำดับทบทวนตามเวลาที่ถึงกำหนดและประวัติการตอบ</p></div></div>
    <div class="st-tool-grid"><div class="st-card st-kpi"><div class="st-kpi-label">ถึงเวลาทบทวน</div><div class="st-kpi-value">${dueItems.length}</div></div><div class="st-card st-kpi"><div class="st-kpi-label">อยู่ในตารางทบทวน</div><div class="st-kpi-value">${Object.keys(queue).length}</div></div></div>
    ${error?`<div class="st-card u-mt-14"><div class="st-eyebrow">NEXT REVIEW</div><h2 style="font-size:19px">${studioEsc(error.prompt||'โจทย์ทบทวน')}</h2>${error.context?`<p>${studioEsc(error.context)}</p>`:''}<div class="st-divider"></div>${(error.options||[]).map((o,i)=>`<div class="st-row"><span>${String.fromCharCode(65+i)}. ${studioEsc(o)}</span>${i===error.answer?'<span class="st-tag green">คำตอบถูก</span>':''}</div>`).join('')}<p class="u-mt-12"><b>เหตุผล:</b> ${studioEsc(error.explanation||'ไม่มีคำอธิบาย')}</p><p class="st-subtitle">ให้ประเมินว่าจำหลักการได้แค่ไหน แล้วเลือกระดับการทบทวน</p><div class="st-inline"><button class="st-btn" ${__act('studioReviewResult',String(item.id),'again')}>ยังจำไม่ได้ · 10 นาที</button><button class="st-btn secondary" ${__act('studioReviewResult',String(item.id),'hard')}>ยังไม่คล่อง · ช่วงสั้น</button><button class="st-btn ghost" ${__act('studioReviewResult',String(item.id),'good')}>จำได้ · เว้นระยะ</button></div></div>`:`<div class="st-card st-empty-state">${Object.keys(queue).length?'ยังไม่มีรายการถึงกำหนดในตอนนี้ กลับมาทบทวนตามเวลาที่ระบบจัดไว้':'ยังไม่มีรายการทบทวน ลองทำข้อสอบให้ระบบเก็บข้อผิดก่อน'}<div class="u-mt-14"><button class="st-btn secondary" data-act="call" data-fn="studioOpenErrors">ไป Error Notebook</button></div></div>`}
    <div class="st-card u-mt-14"><h3>รายการถัดไป</h3>${Object.values(queue).sort((a,b)=>(a.due||0)-(b.due||0)).slice(0,8).map(x=>`<div class="st-row"><b>${studioEsc((book[x.id]||{}).prompt||x.id).slice(0,80)}</b><small>${studioFormatDue(x.due)}</small></div>`).join('')||'<p class="st-subtitle">ไม่มีรายการในคิว</p>'}</div>`;
    return;
  }
  if(STUDIO_PAGE==='advanced'){
    app.innerHTML=`<div class="st-section-head"><div><div class="st-eyebrow">ADVANCED LEARNING</div><h1 class="st-title">บทเรียนและเกมขั้นสูง</h1><p class="st-subtitle">ฝึกการอ่านเชิงอนุมาน การจับน้ำเสียง และการใช้คำเชื่อมในบริบทที่ซับซ้อน</p></div></div>
    <div class="st-tool-grid">
      <div class="st-card"><div class="st-icon-box">🧠</div><h2>Inference Lab</h2><p class="st-subtitle">ฝึกแยกข้อเท็จจริง ข้ออนุมาน และข้อสรุปที่เกินหลักฐาน</p><button class="st-btn" data-act="call" data-fn="VLT_startCategory" data-args="[&quot;rc&quot;]">ฝึก Reading Comprehension</button></div>
      <div class="st-card"><div class="st-icon-box">🧩</div><h2>Context & Cohesion</h2><p class="st-subtitle">ฝึกคำเชื่อม ความสัมพันธ์ระหว่างประโยค และความต่อเนื่องของย่อหน้า</p><button class="st-btn" data-act="call" data-fn="VLT_startCategory" data-args="[&quot;tc&quot;]">ฝึก Text Completion</button></div>
      <div class="st-card"><div class="st-icon-box">🎧</div><h2>Conversation Strategy</h2><p class="st-subtitle">ฝึกเจตนาผู้พูด การตอบรับ การปฏิเสธอย่างสุภาพ และบริบทบทสนทนา</p><button class="st-btn" data-act="call" data-fn="VLT_startCategory" data-args="[&quot;long&quot;]">ฝึก Long Conversations</button></div>
      <div class="st-card"><div class="st-icon-box">⚡</div><h2>Timed 60-minute Mock</h2><p class="st-subtitle">ทำข้อสอบจำลอง 60 ข้อภายใน 60 นาที (ชุดถัดไปที่ยังไม่ได้ทำจาก 20 ชุด) และวิเคราะห์ผลหลังส่ง</p><button class="st-btn" data-act="call" data-fn="startTgatExam">เริ่มจับเวลา</button></div>
    </div>
    <div class="st-note u-mt-14">โมดูลนี้ใช้คลังโจทย์ฝึกที่มีอยู่ ไม่ได้อ้างว่าเป็นข้อสอบจริงย้อนหลัง และยังไม่ใช่บทเรียนวิดีโอหรือระบบตรวจคำตอบด้วย AI</div>`;
    return;
  }
}
const studioOriginalFinishV6=finish;
finish=function(){try{studioCaptureErrors(Q)}catch(e){(window.TGAT1_ERR||Object)(e,'app')}return studioOriginalFinishV6.apply(this,arguments)};
const studioOriginalRenderV6=studioRender;
studioRender=function(){if(['errors','review','advanced'].includes(STUDIO_PAGE)){studioRenderTools();return}return studioOriginalRenderV6.apply(this,arguments)};
const studioOriginalChromeV6=studioUpdateChrome;
studioUpdateChrome=function(page){const r=studioOriginalChromeV6.apply(this,arguments);if(['errors','review','advanced'].includes(page)){const c=document.getElementById('studioCrumb'),t=document.getElementById('studioTitle');if(c)c.textContent=page.toUpperCase();if(t)t.textContent=page==='errors'?'Error Notebook':page==='review'?'Smart Review':'บทเรียนขั้นสูง'}return r};


// ===== v7: motion system; presentation only, all original screens remain =====
(function(){
  if(window.__TGAT1_PERSONAL_MOTION_V7__) return;
  window.__TGAT1_PERSONAL_MOTION_V7__=true;

  const app=document.getElementById('app');
  if(app && window.MutationObserver){
    const animateScreen=()=>{
      const nodes=Array.from(app.children);
      nodes.forEach(node=>{
        node.classList.remove('st-screen-in');
        void node.offsetWidth;
        node.classList.add('st-screen-in');
      });
    };
    if(window.TGAT1RenderBus&&window.TGAT1RenderBus.on){
      window.TGAT1RenderBus.on(animateScreen);
    }
    animateScreen();
  }

  // Add a small press ripple to real interactive controls without changing their action.
  document.addEventListener('__tgat1_off_ripple',function(ev){
    const target=ev.target && ev.target.closest &&
      ev.target.closest('button,.st-word,.gt,.vault-set');
    if(!target || target.disabled) return;
    const rect=target.getBoundingClientRect();
    const ripple=document.createElement('span');
    ripple.className='st-ripple';
    ripple.style.left=(ev.clientX-rect.left)+'px';
    ripple.style.top=(ev.clientY-rect.top)+'px';
    target.appendChild(ripple);
    ripple.addEventListener('animationend',()=>ripple.remove(),{once:true});
    setTimeout(()=>{if(ripple.isConnected)ripple.remove()},800);
  },{passive:true});

  // Page navigation gets a top light sweep; the new screen itself enters with a soft motion.
  if(typeof window.studioNav==='function'){
    const original=window.studioNav;
    window.studioNav=function(){
      const before=window.STUDIO_PAGE;
      const result=original.apply(this,arguments);
      if(false){
        const bar=document.createElement('div');
        bar.className='st-page-sweep';
        document.body.appendChild(bar);
        bar.addEventListener('animationend',()=>bar.remove(),{once:true});
        setTimeout(()=>{if(bar.isConnected)bar.remove()},750);
      }
      return result;
    };
  }

  // A subtle, one-time entrance for the app shell; never blocks taps.
  requestAnimationFrame(()=>document.body.classList.add('st-personal-ready'));
})();


// ===== v8 strong transitions: retain every existing route, game and screen =====
(function(){
 return;
 window.__TGAT1_LIGHT_STRONG_V8__=true;
 const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function burst(x,y){
   if(reduced)return;
   const el=document.createElement('span');
   el.style.cssText='position:fixed;z-index:10000;left:'+x+'px;top:'+y+'px;width:8px;height:8px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff 0%,#9baaff 35%,rgba(150,120,255,0) 72%);box-shadow:0 0 18px 8px rgba(111,126,255,.22);transform:translate(-50%,-50%);animation:v8Burst .55s ease-out forwards';
   document.body.appendChild(el);el.addEventListener('animationend',()=>el.remove(),{once:true});
 }
 if(!document.getElementById('v8-burst-keyframes')){
   const st=document.createElement('style');st.id='v8-burst-keyframes';
   st.textContent='@keyframes v8Burst{0%{opacity:1;transform:translate(-50%,-50%) scale(.3)}100%{opacity:0;transform:translate(-50%,-50%) scale(8)}}';
   document.head.appendChild(st);
 }
 document.addEventListener('pointerdown',e=>{
   const t=e.target&&e.target.closest&&e.target.closest('button,.st-btn,.opt,.gt,.st-word,.vault-set');
   if(!t||t.disabled)return;
   burst(e.clientX,e.clientY);
 },{passive:true});
 // Make route changes feel decisive while preserving original handlers and state.
 if(typeof window.studioNav==='function'&&!window.__v8NavWrapped){
   window.__v8NavWrapped=true;
   const prev=window.studioNav;
   window.studioNav=function(){
     const before=window.STUDIO_PAGE;
     const r=prev.apply(this,arguments);
     if(before!==window.STUDIO_PAGE&&!reduced){
       const overlay=document.createElement('div');
       overlay.style.cssText='position:fixed;inset:0;z-index:9998;pointer-events:none;background:radial-gradient(circle at 50% 42%,rgba(115,137,255,.16),transparent 58%);animation:v8PageFlash .48s ease-out forwards';
       document.body.appendChild(overlay);overlay.addEventListener('animationend',()=>overlay.remove(),{once:true});
     }
     return r;
   };
 }
 if(!document.getElementById('v8-pageflash-keyframes')){
   const st=document.createElement('style');st.id='v8-pageflash-keyframes';
   st.textContent='@keyframes v8PageFlash{0%{opacity:0}25%{opacity:1}100%{opacity:0}}';
   document.head.appendChild(st);
 }
})();


// ===== v9 Personal Edition: vocabulary-first home, study calendar, target score, grammar =====
(function(){
 if(window.__TGAT1_PERSONAL_V9__)return;
 window.__TGAT1_PERSONAL_V9__=true;
 const TARGET_KEY='tgat1_personal_target_score_v1';
 const VLT_RUN_KEY='tgat1_vlt_active_run_v1';
 const DAY_KEY='tgat1_personal_study_days_v1';
 const safeRead=(k,fb)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?fb:v}catch(e){return fb}};
 const safeWrite=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
 const esc=x=>htmlEsc(x);
 function todayKey(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 function recordStudyDay(){
   /* v48.29 ROBUSTNESS: ค่าใน localStorage อาจถูกรูปแบบอื่นเขียนทับ (object/string/null)
      เดิม: days.includes() โยน TypeError -> renderHome ล่มทั้งหน้า ผู้ใช้เห็นหน้าจอขาว
      ตอนนี้: ยอมรับได้ทั้ง array ของ 'YYYY-M-D' และ object แบบ {'2026-11-28':26} แล้วแปลงเป็น array */
   let days=safeRead(DAY_KEY,[]);
   if(!Array.isArray(days)){
     if(days&&typeof days==='object') days=Object.keys(days);
     else days=[];
   }
   days=days.filter(d=>typeof d==='string'&&d.length>0);
   const key=todayKey();
   if(!days.includes(key)){days.push(key);safeWrite(DAY_KEY,days.slice(-400))}
 }
 function target(){const p=Number(STUDIO_PROFILE&&STUDIO_PROFILE.target);if(Number.isFinite(p)&&p>0)return Math.min(100,p);const n=Number(localStorage.getItem(TARGET_KEY));return Number.isFinite(n)&&n>0?Math.min(100,n):75}
 function setTarget(v){const n=Math.max(1,Math.min(100,Math.round(Number(v)||75)));localStorage.setItem(TARGET_KEY,String(n));try{STUDIO_PROFILE.target=n;studioSave(STUDIO_STORE,STUDIO_PROFILE)}catch(e){(window.TGAT1_ERR||Object)(e,'app')}studioHome()}
 function dailyWord(){
   const list=STUDIO_DATA.words||[];
   if(!list.length)return null;
   const day=Math.floor(new Date().setHours(0,0,0,0)/86400000);
   return {x:list[day%list.length],i:day%list.length};
 }
 /* v48.38.1: ตัวเลข "วันนี้" ในการ์ดสรุปบนสุด — อ่านจากแผนวันนี้ของ smart-dashboard (แหล่งเดียว) */
 function dashTodayDone(){
   try{const P=window.TGAT1Plan;if(!P||typeof P.doneForToday!=='function')return 0;const d=P.doneForToday();return typeof d==='number'?d:(d&&d.size)||0}catch(_){return 0}
 }
 function dashTodayTotal(){
   try{const P=window.TGAT1Plan;if(!P||typeof P.tasks!=='function')return 0;return (P.tasks()||[]).length}catch(_){return 0}
 }
 function renderHome(){
   recordStudyDay();
   /* v48.25: re-render only if the home page is still the visible one — otherwise the user
      has already navigated away and re-rendering would wipe the screen they are using. */
   if(!Array.isArray(STUDIO_DATA.words)||!STUDIO_DATA.words.length){
     studioEnsureVocab().then(function(){
       try{if(typeof studioReconcileVState==='function')studioReconcileVState()}catch(_){}
       if(typeof STUDIO_PAGE!=='undefined'&&STUDIO_PAGE==='home'&&!document.querySelector('.st-modal')){
         try{renderHome()}catch(_){}
       }
     }).catch(function(){});
   }
   const app=document.getElementById('app');if(!app)return;
   const acc=studioAccuracy(),mocks=studioMockHistory(),latest=mocks[0],due=studioDueWords().length;
   const learned=studioWordLearned(),total=(STUDIO_DATA.words||[]).length,word=dailyWord();
   const days=safeRead(DAY_KEY,[]),today=todayKey();
   const recent=Array.from({length:28},(_,n)=>{const d=new Date();d.setDate(d.getDate()-(27-n));const k=todayKey(d);return `<span class="dash-day${days.includes(k)?' active':''}${k===today?' today':''}" title="${k}">${d.getDate()}</span>`}).join('');
   const goal=target(),score=latest?Math.round(latest.score):null;
   const done=studioCompleted(),miss=Object.keys(VLT_STATE.missed||{}).length;
   const percent=total?Math.round(learned/total*100):0;
   const first=STUDIO_PROFILE.name?`กลับมาแล้ว ${esc(STUDIO_PROFILE.name)}`:'วันนี้มาเก็บศัพท์กัน';
   const progressAngle=Math.round(percent*3.6);
   const accuracyLabel=acc===null?'—':acc+'%';
   const wordLabel=word?studioWordPosLabel(word.x.pos)+' · '+word.x.level:'Vocabulary';
   app.innerHTML=`<div class="dash-home">
    <section class="today-strip" aria-label="สรุปวันนี้">
      <div class="ts-main">
        <span class="ts-k">วันนี้</span>
        <b class="ts-goal">${dashTodayDone()}<span>/${dashTodayTotal()}</span></b>
        <span class="ts-lbl">งานในแผน</span>
      </div>
      <div class="ts-item"><b>${due.toLocaleString()}</b><span>คำถึงกำหนดทวน</span></div>
      <div class="ts-item"><b>${percent}<i>%</i></b><span>คลังศัพท์ที่รู้แล้ว</span></div>
      <div class="ts-item"><b>${acc===null?'—':acc}<i>%</i></b><span>ความแม่นยำ</span></div>
      <a class="ts-link" href="#today-plan" data-act="scroll-id" data-arg="today-plan">ดูแผนวันนี้</a>
    </section>

    <section class="dash-hero">
      <div class="dash-grid-glow" aria-hidden="true"></div>
      <div class="dash-hero-copy">
        <div class="dash-live-pill"><i></i> แผนสอบ TGAT1</div>
        <h1>${first}<br/><em>พร้อมอัปเลเวลหรือยัง?</em></h1>
        <p>ฝึกให้ตรงจุด เห็นพัฒนาการทุกวัน แล้วเปลี่ยนความพยายามให้เป็นคะแนนที่ดีขึ้น</p>
        <div class="dash-hero-actions">
          <button class="dash-cta-primary" data-act="call" data-fn="VLT_startDaily"><span>เริ่มภารกิจวันนี้</span><b>→</b></button>
          <button class="dash-cta-glass" data-act="call" data-fn="studioNav" data-args="[&quot;exam&quot;]"><span class="dash-cta-play">▶</span> เข้าสนามสอบ</button>
        </div>
      </div>
      <div class="dash-hero-visual" style="--dash-angle:${progressAngle}deg" aria-label="ความก้าวหน้าคลังคำศัพท์ ${percent} เปอร์เซ็นต์">
        <div class="dash-orbit dash-orbit-one"></div><div class="dash-orbit dash-orbit-two"></div>
        <div class="dash-gauge" style="--dash-angle:${progressAngle}deg">
          <div class="dash-gauge-inner"><span class="dash-gauge-kicker">WORD POWER</span><strong>${percent}<small>%</small></strong><span class="dash-gauge-label">คลังศัพท์ที่รู้แล้ว</span><div class="dash-gauge-count">${learned.toLocaleString()} / ${total.toLocaleString()} คำ</div></div>
        </div>
        <div class="dash-hero-star dash-star-a">✦</div><div class="dash-hero-star dash-star-b">✧</div>
      </div>
    </section>

    <section class="stat-strip" aria-label="ภาพรวมการฝึก">
      <a class="ss-cell" href="#" data-act="nav" data-arg="analytics" data-prevent="1"><b>${studioXP().toLocaleString()}</b><span>XP สะสม</span></a>
      <a class="ss-cell" href="#" data-act="nav" data-arg="analytics" data-prevent="1"><b>${acc===null?'—':acc+'%'}</b><span>${VLT_STATE.correct.toLocaleString()}/${VLT_STATE.answered.toLocaleString()} ข้อถูก</span></a>
      <a class="ss-cell" href="#" data-act="nav" data-arg="exam" data-prevent="1"><b>${done}<i>/20</i></b><span>ชุดจำลองที่จบ</span></a>
      <a class="ss-cell" href="#" data-act="call" data-fn="studioStartFlashcards" data-prevent="1"><b>${due.toLocaleString()}</b><span>คำถึงกำหนดทวน</span></a>
    </section>

    <section class="dash-section-head"><div><h2>เริ่มฝึกตรงนี้</h2><p>เลือกโหมดที่เหมาะกับเวลาของคุณ</p></div></section>
    <section class="dash-quick-grid">
      <button class="dash-quick-card quick-vocab" data-act="call" data-fn="studioNav" data-args="[&quot;vocab&quot;]"><span class="dash-quick-icon">📚</span><span class="dash-quick-arrow">↗</span><b>คลังคำศัพท์</b><small>${total.toLocaleString()} คำ · วลี · collocations</small><span class="dash-quick-link">EXPLORE WORDS <i>→</i></span></button>
      <button class="dash-quick-card quick-flash" data-act="call" data-fn="studioStartFlashcards"><span class="dash-quick-icon">🃏</span><span class="dash-quick-arrow">↗</span><b>Flashcards</b><small>${due?due+' คำถึงเวลาทบทวน':'ฝึกจำคำที่ยังไม่คล่อง'}</small><span class="dash-quick-link">TRAIN YOUR MEMORY <i>→</i></span></button>
      <button class="dash-quick-card quick-game" data-act="call" data-fn="studioNav" data-args="[&quot;game&quot;]"><span class="dash-quick-icon">🎮</span><span class="dash-quick-arrow">↗</span><b>เกมฝึกทักษะ</b><small>เกมศัพท์ ภาพ และประโยค</small><span class="dash-quick-link">PLAY & LEARN <i>→</i></span></button>
      <button class="dash-quick-card quick-exam" data-act="call" data-fn="studioNav" data-args="[&quot;exam&quot;]"><span class="dash-quick-icon">📝</span><span class="dash-quick-arrow">↗</span><b>สนามสอบ TGAT1</b><small>20 ชุดเต็ม · 60 ข้อต่อชุด</small><span class="dash-quick-link">ENTER EXAM HALL <i>→</i></span></button>
    </section>

    <section class="dash-section-head dash-section-spaced"><div><h2>พัฒนาการของคุณ</h2><p>ความสม่ำเสมอเล็ก ๆ สร้างผลลัพธ์ระยะยาว</p></div></section>
    <section class="dash-feature-grid">
      <article class="dash-feature-card dash-word-card">
        <div class="dash-feature-top"><span class="dash-feature-icon">✦</span><span class="dash-feature-label">WORD OF THE DAY</span><span class="dash-feature-index">TODAY'S PICK</span></div>
        <div class="dash-word-body"><div class="dash-word-text"><h3>${word?esc(word.x.w):'Ready?'}</h3><p>${word?esc(word.x.th):'เริ่มเรียนรู้คำศัพท์วันนี้'}</p><span class="dash-word-chip">${esc(wordLabel)}</span></div><div class="dash-word-orbit" aria-hidden="true"><span>W</span><i>✦</i><b>Aa</b></div></div>
        <button class="dash-feature-link" ${word?__act('studioWordDetail',word.i):__act('studioNav','vocab')} type="button">เปิดคำนี้ในคลังศัพท์ <b>↗</b></button>
      </article>
      <article class="dash-feature-card dash-goal-card">
        <div class="dash-feature-top"><span class="dash-feature-icon goal-icon">◎</span><span class="dash-feature-label">YOUR SCORE TARGET</span><button class="dash-goal-edit" data-act="call" data-fn="studioNav" data-args="[&quot;profile&quot;]" type="button">แก้ไขเป้าหมาย ↗</button></div>
        <div class="dash-goal-main"><div><span class="dash-goal-caption">เป้าคะแนน TGAT1</span><strong>${goal}<small>/100</small></strong></div><div class="dash-goal-medal">🏆</div></div>
        <div class="dash-goal-track"><i style="width:${score===null?0:Math.min(100,score/goal*100)}%"></i></div>
        <div class="dash-goal-foot"><span>${score===null?'ยังไม่มีคะแนนจำลองล่าสุด':`คะแนนล่าสุด ${score}/100`}</span><b>${score===null?'เริ่มจากชุดแรกได้เลย':score>=goal?'ถึงเป้าหมายแล้ว!':`อีก ${goal-score} คะแนน`}</b></div>
      </article>
    </section>

    <section class="dash-bottom-grid">
      <article class="dash-feature-card dash-calendar-card">
        <div class="dash-feature-top"><span class="dash-feature-label">STUDY STREAK</span><span class="dash-streak-badge">🔥 ${studioStreak()} วันต่อเนื่อง</span></div>
        <div class="dash-calendar-heading"><div><h3>Keep showing up.</h3><p>ปฏิทินการเข้าใช้งาน 28 วันที่ผ่านมา</p></div><span class="dash-calendar-spark">✺</span></div>
        <div class="dash-calendar-grid">${recent}</div>
        <div class="dash-calendar-legend"><span><i></i> วันที่มีกิจกรรม</span><span>CONSISTENCY IS KEY</span></div>
      </article>
      <article class="dash-feature-card dash-focus-card">
        <div class="dash-feature-top"><span class="dash-feature-label">YOUR NEXT FOCUS</span><span class="dash-focus-pulse"><i></i> READY</span></div>
        <h3>กลับมาเก็บจุดที่ยังไม่แม่น</h3>
        <p>มีคำศัพท์ถึงกำหนด ${due.toLocaleString()} คำ และข้อสอบที่เคยตอบผิด ${miss.toLocaleString()} ข้อ เลือกทบทวนต่อได้เลย</p>
        <div class="dash-focus-actions"><button data-act="call" data-fn="studioStartFlashcards" type="button">↻ ทบทวนศัพท์</button><button data-act="call" data-fn="studioOpenErrors" type="button">เปิดสมุดข้อผิด ↗</button></div>
        <div class="dash-focus-footer"><button data-act="call" data-fn="studioNav" data-args="[&quot;analytics&quot;]" type="button">ดูสถิติพัฒนาการทั้งหมด <b>→</b></button><button data-act="call" data-fn="studioV9Grammar" type="button">Grammar <b>↗</b></button></div>
      </article>
    </section>
    <div class="dash-settings-row"><span>ทุกความก้าวหน้าถูกเก็บไว้ในอุปกรณ์นี้</span><button data-act="call" data-fn="studioNav" data-args="[&quot;settings&quot;]" type="button">⚙ ตั้งค่าและสำรองข้อมูล</button></div>
   </div>`;
 }
 window.studioV9SetTarget=()=>{const el=document.getElementById('st9Target');setTarget(el&&el.value)};
 window.studioV9Grammar=()=>{
   STUDIO_PAGE='grammar';studioUpdateChrome('grammar');
   const app=document.getElementById('app');
   app.innerHTML=`<div class="st-section-head"><div><div class="st-eyebrow">QUICK REFERENCE</div><h1 class="st-title">Grammar Cheat Sheet</h1><p class="st-subtitle">สรุปหลักสำคัญพร้อมตัวอย่างสำหรับทบทวนก่อนทำโจทย์</p></div><button class="st-btn ghost" data-act="call" data-fn="studioNav" data-args="[&quot;home&quot;]">← กลับหน้าหลัก</button></div>
   <div class="st9-grammar-grid">
    <article class="st9-grammar"><h3>1. Tenses</h3><p><b>Present Simple</b> ใช้กับข้อเท็จจริง/กิจวัตร · <code>She works every day.</code><br><b>Past Simple</b> เหตุการณ์จบแล้วในอดีต · <code>They left yesterday.</code><br><b>Present Perfect</b> ประสบการณ์หรือผลต่อเนื่องถึงปัจจุบัน · <code>I have lived here for years.</code></p></article>
    <article class="st9-grammar"><h3>2. Subject–Verb Agreement</h3><p>ประธานเอกพจน์บุรุษที่สามใช้กริยาเติม s/es ใน Present Simple · <code>Each student has a book.</code><br>ระวังคำนามคั่นกลางที่ไม่เปลี่ยนประธาน</p></article>
    <article class="st9-grammar"><h3>3. Conditionals</h3><p><b>Zero:</b> If + present, present · <code>If water reaches 100°C, it boils.</code><br><b>First:</b> If + present, will + V1<br><b>Second:</b> If + past, would + V1<br><b>Third:</b> If + past perfect, would have + V3</p></article>
    <article class="st9-grammar"><h3>4. Passive Voice</h3><p>ใช้ <code>be + V3</code> เมื่อเน้นผู้ถูกกระทำ · <code>The report was published yesterday.</code><br>เลือก tense ที่ be ให้ตรงกับเวลา</p></article>
    <article class="st9-grammar"><h3>5. Relative Clauses</h3><p><code>who</code> คน · <code>which</code> สิ่งของ/สัตว์ · <code>that</code> คนหรือสิ่งของใน defining clause · <code>whose</code> แสดงความเป็นเจ้าของ</p></article>
    <article class="st9-grammar"><h3>6. Conjunctions & Contrast</h3><p><code>although / even though</code> ตามด้วยประโยค · <code>despite / in spite of</code> ตามด้วยคำนามหรือ V-ing · <code>however</code> เชื่อมความขัดแย้งระหว่างประโยค</p></article>
    <article class="st9-grammar"><h3>7. Gerund & Infinitive</h3><p>คำกริยาบางคำตามด้วย V-ing เช่น <code>avoid doing</code>; บางคำตามด้วย to + V1 เช่น <code>decide to go</code> ควรจำเป็นกลุ่มคำ</p></article>
    <article class="st9-grammar"><h3>8. Articles & Quantifiers</h3><p><code>a/an</code> คำนามนับได้เอกพจน์ที่กล่าวทั่วไป · <code>the</code> เฉพาะเจาะจง · <code>many/few</code> นามนับได้ · <code>much/little</code> นามนับไม่ได้</p></article>
   </div>
   <div class="st-note u-mt-14">สรุปนี้เป็นชีตทบทวนเสริม ควรดูตัวอย่างและบริบทในโจทย์ประกอบ ไม่ใช่รายการกฎไวยากรณ์ทั้งหมด</div>`;
 };
 const originalHome=studioHome;
 studioHome=function(){renderHome()};
 window.__TGAT1_HOME_BASE__=studioHome;
 /* v48.25: never reset the hook list. With deferred scripts this line used to wipe every hook
    that learning-hub.js / premium.js registered before app.js finished parsing, which silently
    removed the Hub card (and its CTA) from Home. */
 if(!Array.isArray(window.__TGAT1_HOME_HOOKS__))window.__TGAT1_HOME_HOOKS__=[];
 window.TGAT1_addHomeHook=function(fn){if(typeof fn==='function')window.__TGAT1_HOME_HOOKS__.push(fn);return fn};
 window.TGAT1_addHomeHook(function(){const app=document.getElementById('app');if(!app||document.getElementById('studioV6QuickTools'))return;const box=document.createElement('div');box.id='studioV6QuickTools';box.className='st-card';box.style.marginTop='14px';box.innerHTML='<div class="st-section-head"><div><h2>เครื่องมือพัฒนาจุดอ่อน</h2><p>ทบทวนข้อผิดและฝึกระดับสูงต่อจากข้อมูลจริง</p></div></div><div class="st-inline"><button class="st-btn secondary" data-act="call" data-fn="studioOpenErrors">📓 Error Notebook</button><button class="st-btn secondary" data-act="call" data-fn="studioOpenReview">🧠 Smart Review</button><button class="st-btn secondary" data-act="call" data-fn="studioOpenAdvanced">⚡ บทเรียนขั้นสูง</button></div>';app.appendChild(box)});
 const originalRender=studioRender;
 studioRender=function(){if(STUDIO_PAGE==='grammar'){studioV9Grammar();return}return originalRender.apply(this,arguments)};
 const originalUpdate=studioUpdateChrome;
 studioUpdateChrome=function(page){const r=originalUpdate.apply(this,arguments);if(page==='grammar'){const c=document.getElementById('studioCrumb'),t=document.getElementById('studioTitle');if(c)c.textContent='GRAMMAR';if(t)t.textContent='Grammar Cheat Sheet'}return r};

 // Persist active VLT question sessions as well as the pre-existing TGAT Q session.
 function saveVltRun(){
   try{
     if(!VLT_RUN){localStorage.removeItem(VLT_RUN_KEY);return}
     safeWrite(VLT_RUN_KEY,{version:1,savedAt:Date.now(),run:VLT_RUN});
   }catch(e){if(typeof VLT_toast==='function')VLT_toast('บันทึกรอบฝึกไม่สำเร็จ กรุณาส่งออกข้อมูลสำรอง')}
 }
 const oldRenderQuiz=VLT_renderQuiz;
 VLT_renderQuiz=function(){const r=oldRenderQuiz.apply(this,arguments);saveVltRun();return r};
 const oldBegin=VLT_begin;
 VLT_begin=function(run){const r=oldBegin.apply(this,arguments);saveVltRun();return r};
 const oldFinish=VLT_finish;
 VLT_finish=function(){const r=oldFinish.apply(this,arguments);localStorage.removeItem(VLT_RUN_KEY);return r};
 const oldExit=VLT_exit;
 VLT_exit=function(){const before=VLT_RUN;const r=oldExit.apply(this,arguments);if(before&&!VLT_RUN)localStorage.removeItem(VLT_RUN_KEY);return r};
 window.addEventListener('pagehide',saveVltRun);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveVltRun()});
 function restoreVltRun(){
   try{
     if(VLT_RUN||typeof Q!=='undefined'&&Q)return false;
     const snap=safeRead(VLT_RUN_KEY,null),r=snap&&snap.run;
     if(!r||snap.version!==1||!Array.isArray(r.qs)||!r.qs.length||!r.answers||!Number.isInteger(r.index)||r.index<0||r.index>=r.qs.length){localStorage.removeItem(VLT_RUN_KEY);return false}
     if(Date.now()-(snap.savedAt||0)>7*86400000){localStorage.removeItem(VLT_RUN_KEY);return false}
     if((r.mode==='sprint'||r.mode==='mock')&&r.deadline&&r.deadline<=Date.now()){
       VLT_RUN=r;VLT_finish(true);return true;
     }
     VLT_RUN=r;VLT_HINT=false;VLT_renderQuiz();if(r.deadline)VLT_startTimer();
     if(typeof VLT_toast==='function')VLT_toast('กู้คืนรอบฝึกเดิมแล้ว');
     return true;
   }catch(e){localStorage.removeItem(VLT_RUN_KEY);return false}
 }
 // Initial render replaces the older crowded dashboard with the vocabulary-led layout.
 try{studioHome();restoreVltRun()}catch(e){console.error('v9 init',e)}
})();


// Put Vocabulary near the front of both desktop and mobile navigation without removing any destination.
(function(){
 document.querySelectorAll('nav').forEach(nav=>{
   const vocab=nav.querySelector('[data-page="vocab"]');
   const home=nav.querySelector('[data-page="home"]');
   if(vocab&&home&&home.nextElementSibling!==vocab)home.after(vocab);
 });
})();

window.STUDIO_DATA = STUDIO_DATA;

/* v48.31.0 — ถ้า Learning Hub พบปัญหาข้อมูล (อ่านไม่ได้ / ไม่พบขั้นตอนย้าย / อ่านอย่างเดียว)
   เดิมแจ้งเฉพาะในหน้า Hub แต่ผู้ใช้เปิดหน้าหลักเป็นหลัก จึงไม่เคยเห็น
   แสดงแถบเตือนบนสุดของทุกหน้า (ปิดได้) + ลิงก์ไปหน้าตั้งค่าเพื่อกู้สำเนา */
(function(){
  let shown=false;
  function noticeStyle(){
    if(document.getElementById('tgNoticeStyle'))return;
    const st=document.createElement('style');st.id='tgNoticeStyle';
    st.textContent='.tg-data-notice{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;margin:0 0 12px;padding:12px 14px;border-radius:12px;background:#fff8e6;border:1px solid #f0d9a8;color:#6b4a00;font-size:13px;line-height:1.5}.tg-data-notice b{display:block;margin-bottom:2px}.tg-data-notice .tg-dn-actions{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}.tg-data-notice button{font:inherit;padding:6px 12px;border-radius:9px;border:1px solid #d9b66a;background:#fff;cursor:pointer}:root[data-ui-theme="midnight"] .tg-data-notice,:root[data-theme="dark"] .tg-data-notice{background:#2a2415;border-color:#5a4a1f;color:#f0d9a8}';
    document.head.appendChild(st);
  }
  function mount(){
    if(shown)return;
    let msg='';
    try{msg=(window.TGAT1Hub&&window.TGAT1Hub.globalNotice)?window.TGAT1Hub.globalNotice():''}catch(_){}
    if(!msg)return;
    if(document.getElementById('tgDataNotice'))return;
    const host=document.getElementById('app');if(!host)return;
    shown=true;noticeStyle();
    const el=document.createElement('div');
    el.id='tgDataNotice';el.className='tg-data-notice';el.setAttribute('role','status');
    el.innerHTML='<div><b>ข้อมูลความคืบหน้ามีปัญหา</b>'+String(msg).replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))+'</div>'+
      '<div class="tg-dn-actions"><button type="button" id="tgDnSettings">ไปหน้าตั้งค่า</button><button type="button" id="tgDnClose">ปิด</button></div>';
    host.insertAdjacentElement('afterbegin',el);
    const b1=document.getElementById('tgDnSettings'),b2=document.getElementById('tgDnClose');
    if(b1)b1.onclick=()=>{try{window.studioNav('settings')}catch(_){}};
    if(b2)b2.onclick=()=>{el.remove();shown=false};
  }
  let tries=0;
  const t=setInterval(()=>{tries++;mount();if(shown||tries>40)clearInterval(t)},250);
  try{window.addEventListener('load',()=>setTimeout(mount,600))}catch(_){}
})();
