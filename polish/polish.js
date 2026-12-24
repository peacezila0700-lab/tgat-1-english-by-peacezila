/* v51 · Polish pass for every page (all skins)
   The research on "AI-made / amateur" UI names these tells, and 103's pages had all of them:
   tracked ALL-CAPS English labels above every heading, emoji used as icons, "→" appended to buttons.
   This layer fixes them after each render instead of editing hundreds of template strings:
   - ALL-CAPS English eyebrow labels are hidden (the heading under them already says it)
   - short ALL-CAPS chips are translated to plain Thai ("40 QUESTIONS" → "40 ข้อ")
   - leading emoji and trailing arrows are removed from buttons and chips
   It never touches question text, passages or answer options. */
(function(){'use strict';
var D=document,W=window;if(W.TGAT1Polish)return;
var CAPS=/^[A-Z0-9][A-Z0-9 ·&\-–:/'.,()+%→]*$/,WORD3=/[A-Z]{3}/;
var LABEL_CLS=/(^|\s)(st-eyebrow|ex-eyebrow|module-eyebrow|dash-feature-label|dash-feature-index|dash-gauge-kicker|v16-eyebrow)(\s|$)/;
var CHIP_CLS=/(eyebrow|kicker|label|tag|chip|pill|badge|mark|meta|module-chips|lvl|level)/i;
var KEEP=/^(TGAT1?|XP|SRS|CEFR|AI|OK|Q–R|Q-R|A1|A2|B1|B2|C1|C2|S \+ V|O \/ C)$/;
var SKIP='.vault-context,.vault-question,.vault-options,.lh-ctx,.lh-q,.lh-opt,.opt,.qtext,.rd-passage,.v382-passage,.st-table,input,textarea,code,kbd,.hm';
var TR=[[/^(\d+)\s*QUESTIONS?$/,'$1 ข้อ'],[/^(\d+)\s*CORE TOPICS$/,'$1 หัวข้อหลัก'],[/^(\d+)\s*TOPICS$/,'$1 หัวข้อ'],[/^(\d+)\s*ANSWERED$/,'ตอบแล้ว $1 ข้อ'],
  [/^LEVEL\s*(\d+)$/,'เลเวล $1'],[/^LV\.?\s*(\d+)$/,'เลเวล $1'],[/^(\d+)\/(\d+)\s*MOCK SETS$/,'ชุดจำลอง $1/$2'],[/^(\d+)\s*REVIEW ITEMS$/,'รอทวน $1 ข้อ'],
  [/^DAILY MISSIONS?$/,'ภารกิจรายวัน'],[/^TEXT COMPLETION$/,'Text Completion'],[/^READING COMPREHENSION$/,'Reading Comprehension'],[/^BLUEPRINT PRACTICE$/,'ฝึกตามโครงสร้างข้อสอบ'],
  [/^EXTRA PRACTICE$/,'ฝึกเพิ่ม'],[/^DIAGNOSTIC$/,'วินิจฉัย'],[/^(\d+)\s*MIN$/,'$1 นาที'],[/^(\d+)\s*ITEMS$/,'$1 ข้อ'],[/^(\d+)\s*WORDS$/,'$1 คำ'],[/^NEW$/,'ใหม่'],
  [/^RECOMMENDED$/,'แนะนำ'],[/^CORRECT$/,'ถูก'],[/^WRONG$/,'ผิด'],[/^TODAY$/,'วันนี้'],[/^BEST$/,'ดีที่สุด'],[/^LATEST$/,'ล่าสุด'],[/^MEANING$/,'ความหมาย'],[/^WORD$/,'คำศัพท์'],
  [/^QUESTION\s*(\d+)$/,'ข้อ $1'],[/^QUESTION$/,'คำถาม'],[/^SUMMARY$/,'สรุป'],[/^RESULT$/,'ผลลัพธ์']];
var LEAD=/^\s*(?:[\u{1F000}-\u{1FAFF}☀-➿⬀-⯿■-◿✀-➿←-⇿]️?\s*)+/u;
var TRAIL=/\s*[→↗➜›»]\s*$/;
function iconable(e){try{var t=String(e).trim();return typeof W.TGX==='function'&&W.TGX(t)!==t}catch(_){return false}}
function textOf(el){var t='';for(var n=el.firstChild;n;n=n.nextSibling)if(n.nodeType===3)t+=n.nodeValue;return t.trim()}
function sentence(s){return s.toLowerCase().replace(/^./,function(c){return c.toUpperCase()}).replace(/\b(tgat1?|xp|srs|cefr|ai|q–r|toeic|ielts|a[12]\+?|b[12]\+?|c[12]\+?)\b/gi,function(w){return w.toUpperCase()})}
function fixLabel(el){
  if(el.__pl)return;el.__pl=1;
  if(el.closest(SKIP))return;
  var cls=el.className&&el.className.baseVal==null?String(el.className):'';
  var full=(el.textContent||'').trim();
  if(LABEL_CLS.test(cls)&&CAPS.test(full)&&WORD3.test(full)&&!KEEP.test(full)){el.classList.add('pl-hide');return}
  for(var n=el.firstChild;n;n=n.nextSibling){if(n.nodeType!==3)continue;var v=n.nodeValue,t=v.trim();if(!t)continue;
    var done=false;for(var i=0;i<TR.length;i++){if(TR[i][0].test(t)){n.nodeValue=v.replace(t,t.replace(TR[i][0],TR[i][1]));done=true;break}}
    if(!done&&CHIP_CLS.test(cls)&&CAPS.test(t)&&WORD3.test(t)&&t.length>5&&!KEEP.test(t))n.nodeValue=v.replace(t,sentence(t));}
  /* chip groups whose children carry no class of their own (e.g. .module-chips > span) */
  if(CHIP_CLS.test(cls)){var leaves=el.querySelectorAll('span:not([class]),small:not([class]),b:not([class])');for(var i=0;i<leaves.length;i++){var lf=leaves[i];if(lf.children.length||lf.__pl)continue;lf.__pl=1;
    var tn=lf.firstChild;if(!tn||tn.nodeType!==3)continue;var tt=tn.nodeValue.trim();if(!tt)continue;var hit=false;
    for(var j=0;j<TR.length;j++){if(TR[j][0].test(tt)){tn.nodeValue=tn.nodeValue.replace(tt,tt.replace(TR[j][0],TR[j][1]));hit=true;break}}
    if(!hit&&CAPS.test(tt)&&WORD3.test(tt)&&tt.length>5&&!KEEP.test(tt))tn.nodeValue=tn.nodeValue.replace(tt,sentence(tt))}}
}
function fixAction(el){
  if(el.closest(SKIP))return;
  var first=null,last=null;for(var n=el.firstChild;n;n=n.nextSibling){if(n.nodeType===3&&n.nodeValue.trim()){if(!first)first=n;last=n}}
  /* emoji that icons/icons.js can draw as a line icon are left for it (it swaps them for <svg class="tg-ic">) */
  if(first&&LEAD.test(first.nodeValue)&&!/^\s*←/.test(first.nodeValue)&&!iconable(first.nodeValue.match(LEAD)[0])){var nv=first.nodeValue.replace(LEAD,'');if(nv.trim())first.nodeValue=nv}
  if(last&&TRAIL.test(last.nodeValue)){var lv=last.nodeValue.replace(TRAIL,'');if(lv.trim())last.nodeValue=lv}
  /* arrow / emoji glyphs kept as their own element (e.g. <b>→</b>, <span class="dash-quick-icon">📚</span>) */
  var kids=el.children;for(var k=kids.length-1;k>=0;k--){var c=kids[k];if(c.children.length)continue;var ct=(c.textContent||'').trim();
    if(ct&&ct.length<=3&&(/^[→↗➜›»✦✧◆▣◐]$/.test(ct)||LEAD.test(ct)&&ct.replace(LEAD,'')===''&&!iconable(ct))&&!/^[✓✔✕✖×○●]$/.test(ct)){
      var rest=(el.textContent||'').replace(ct,'').trim();if(rest)c.classList.add('pl-hide')}}
}
var Q=new Set(),raf=0;
function scan(root){
  if(!root||root.nodeType!==1)return;
  var labels=root.querySelectorAll('[class]');for(var i=0;i<labels.length;i++){var el=labels[i];var cls=String(el.className||'');
    if(LABEL_CLS.test(cls)||CHIP_CLS.test(cls))fixLabel(el)}
  if(root.matches&&root.matches('[class]'))fixLabel(root);
  var acts=root.querySelectorAll('button,a,.pf-chip b,.cz-chip,.tb-chip');for(var j=0;j<acts.length;j++)fixAction(acts[j]);
  if(root.matches&&root.matches('button,a'))fixAction(root);
}
function flush(){raf=0;Q.forEach(function(r){if(r.isConnected)scan(r)});Q.clear()}
function queue(n){Q.add(n);if(!raf)raf=(W.requestAnimationFrame||setTimeout)(flush)}
function boot(){
  scan(D.body);
  if(W.MutationObserver)new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];for(var j=0;j<m.addedNodes.length;j++){var a=m.addedNodes[j];if(a.nodeType===1)queue(a);else if(a.nodeType===3&&a.parentElement)queue(a.parentElement)}}}).observe(D.body,{childList:true,subtree:true});
}

/* ---------- v52.1 page tidy-ups (qa/V52-PROPOSAL.md) ---------- */
function tidy(){
  var app=D.getElementById('app');if(!app)return;
  // (teacher/developer panels are already folded by app.js into #tgDevPanels)
  // settings: internal skin number
  app.querySelectorAll('.st-card b,.st-card h2,.st-card h3').forEach(function(b){if(b.childNodes.length===1&&b.firstChild.nodeType===3&&/\s\(10[13]\)$/.test(b.firstChild.nodeValue))b.firstChild.nodeValue=b.firstChild.nodeValue.replace(/\s\(10[13]\)$/,'')});
  // vocabulary page: "known" and "due" were shown twice (top review card and the stats row); keep the review card
  var top=app.querySelector('.v15-panel');if(top){app.querySelectorAll('.st-kpi,.st-card').forEach(function(k){if(k.closest('.v15-panel')||k.classList.contains('pl-dup'))return;var lab=k.querySelector('.st-kpi-label');if(lab&&/^(รู้แล้ว|ถึงเวลาทบทวน)$/.test((lab.textContent||'').trim())){k.classList.add('pl-dup');k.hidden=true}})}
  // analytics page: group asynchronously injected trailing cards under the active segmented tab
  var anBar=D.getElementById('anCatBar');
  if(anBar){
    var activeBtn=anBar.querySelector('.is-active'),curTab=activeBtn?activeBtn.getAttribute('data-an-tab'):'skills';
    var missedHost=app.querySelector('[data-an-sec="missed"]'),trendHost=app.querySelector('[data-an-sec="trend"]'),skillsHost=app.querySelector('[data-an-sec="skills"]');
    var devIds={'tgat19-quality-center':1,'tgat1-v20-evidence':1,'tg36ContentEvidence':1,'tgDeepAuditCard':1};
    function ensureDevFold(){
      if(!trendHost)return null;
      var fold=app.querySelector('#anDevAuditFold');
      if(!fold){
        fold=D.createElement('details');fold.id='anDevAuditFold';fold.className='st-adv-health';
        fold.innerHTML='<summary>ข้อมูลตรวจคุณภาพคลังข้อสอบ (ขั้นสูง / QA)</summary><div class="an-dev-body"></div>';
        trendHost.appendChild(fold);
      }
      return fold.querySelector('.an-dev-body');
    }
    Array.prototype.slice.call(app.children).forEach(function(ch){
      if(ch===anBar||ch.hasAttribute('data-an-sec')||ch.classList.contains('module-hero')||ch.classList.contains('st-section-head')||ch.classList.contains('st-grid'))return;
      if(devIds[ch.id]||/CONTENT EVIDENCE|DEEP QUALITY AUDIT|ส่งออกทะเบียน/.test(ch.textContent||'')){var db=ensureDevFold();if(db)db.appendChild(ch);return}
      if(ch.classList.contains('v14-panel')||ch.classList.contains('v14-card')||/สมุดข้อผิดพลาด/.test(ch.textContent||'')){if(missedHost)missedHost.appendChild(ch)}
      else if(ch.classList.contains('v16-dashboard')){
        var subCards=Array.prototype.slice.call(ch.querySelectorAll(':scope > .v16-grid > *'));
        if(subCards.length>=2){
          subCards.forEach(function(sc){
            if(/EXAM PERFORMANCE|กราฟ|สถิติ|สัปดาห์|คะแนน/.test(sc.textContent||'')){if(trendHost)trendHost.appendChild(sc)}
            else if(skillsHost){skillsHost.appendChild(sc)}
          });
          ch.hidden=true;
        }else if(trendHost){trendHost.appendChild(ch)}
      }
      else if(/EXAM PERFORMANCE|กราฟ|ประวัติ|สัปดาห์|วัน|จำลอง/i.test((ch.querySelector('h2,h3,.st-eyebrow')||{}).textContent||'')){if(trendHost)trendHost.appendChild(ch)}
      else if(skillsHost&&ch.matches('section,div.st-card,div[id]')){skillsHost.appendChild(ch)}
    });
    if(skillsHost){
      Object.keys(devIds).forEach(function(id){
        var el=skillsHost.querySelector('#'+id);
        if(el){var db=ensureDevFold();if(db)db.appendChild(el)}
      });
    }
    app.querySelectorAll('[data-an-sec]').forEach(function(sec){sec.hidden=(sec.getAttribute('data-an-sec')!==curTab)});
  }
}
var traf=0;function tidyLater(){if(traf)return;traf=(W.requestAnimationFrame||setTimeout)(function(){traf=0;try{tidy()}catch(e){}})}
(function(){function go(){if(W.TGAT1RenderBus&&W.TGAT1RenderBus.on){W.TGAT1RenderBus.on(tidyLater)}else{var app=D.getElementById('app');if(app&&W.MutationObserver)new MutationObserver(tidyLater).observe(app,{childList:true,subtree:true})}tidyLater()}
  if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',go);else go()})();
W.TGAT1Polish=Object.freeze({scan:function(){scan(D.body)}});
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',boot);else boot();
})();
