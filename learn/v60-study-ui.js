/* TGAT1 English Studio · v60 Study Labs & iOS Personalization Suite
   - #8  Confusable Pairs Trainer (24 high-frequency TGAT1 pairs + quiz)
   - #9  Transition & Connector Cheat Sheet (Clause vs Noun/V-ing + 12-Q drill)
   - #10 30-Second Skimming / Topic Sentence Drill (from 32 reading passages)
   - #11 Synonym Nuance, #13 Exam Frequency Badge, #18 Word Stress Highlight
   - #21 Quick Day/Night Toggle on Home
   - #22 5-World Illustrated SVG Banners in Learning Hub
   - #23 Collapsible "พี่ติว" FAB (tucks cleanly to right edge)
   - #24 Flashcard Swipe Left/Right Gestures
   - #25 Weekly Streak Freeze (1/wk) + #26 Weekly Goal Ring + #34 Custom Exam Date Picker
   Zero MutationObservers, zero inline on*= handlers, zero unsolicited alerts/toasts. */
(function (W, D) {
  'use strict';
  if (W.TGAT1V60Labs) return;

  var GOAL_KEY = 'tgat1_weekly_goal_v1';
  var FAB_FOLD_KEY = 'tgat1_fab_folded_v1';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function shuf(a) {
    var r = a.slice();
    for (var i = r.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = r[i]; r[i] = r[j]; r[j] = t;
    }
    return r;
  }

  /* =========================================================================
     #8 CONFUSABLE PAIRS TRAINER (24 High-Frequency TGAT1 Pairs)
     ========================================================================= */
  var CONFUSABLES = [
    { a: 'adapt', aTh: 'ปรับตัวให้เข้ากับสภาพใหม่ (v.)', b: 'adopt', bTh: 'รับมาใช้ / รับเลี้ยงเป็นบุตรบุญธรรม (v.)', q: 'The committee decided to ____ the new recycling policy next month.', ans: 'adopt', why: 'รับนโยบายใหม่มาใช้ = adopt (ส่วน adapt แปลว่าปรับตัว เช่น adapt to the new environment)' },
    { a: 'affect', aTh: 'ส่งผลกระทบต่อ (v.)', b: 'effect', bTh: 'ผลกระทบ (n.)', q: 'Heavy rainfall can seriously ____ crop yields in rural areas.', ans: 'affect', why: 'หลังกริยาช่วย can ต้องตามด้วยกริยา (v.) คือ affect (ส่วน effect เป็นคำนาม เช่น have an effect on)' },
    { a: 'complement', aTh: 'เสริมให้สมบูรณ์เข้ากัน (v./n.)', b: 'compliment', bTh: 'คำชมเชย / กล่าวชม (v./n.)', q: 'Fresh herbs really ____ the flavour of grilled fish.', ans: 'complement', why: 'เสริมรสชาติให้เข้ากันลงตัว = complement (จำตัว e = enhance; ส่วน compliment ตัว i = ชม “I like you”)' },
    { a: 'economic', aTh: 'เกี่ยวกับเศรษฐกิจ (adj.)', b: 'economical', bTh: 'ประหยัด คุ้มค่า (adj.)', q: 'Taking the train is more ____ than driving alone every day.', ans: 'economical', why: 'ประหยัดเงิน/พลังงาน = economical (ส่วน economic เกี่ยวกับระบบเศรษฐกิจ เช่น economic growth)' },
    { a: 'principal', aTh: 'ครูใหญ่ / สำคัญที่สุด (n./adj.)', b: 'principle', bTh: 'หลักการ / อุดมการณ์ (n.)', q: 'Honesty is the most important ____ in scientific research.', ans: 'principle', why: 'หลักการ/กติกา = principle (จำ -le = rule; ส่วน principal จำ pal = ครูใหญ่/หลัก)' },
    { a: 'stationary', aTh: 'อยู่นิ่ง ไม่เคลื่อนที่ (adj.)', b: 'stationery', bTh: 'เครื่องเขียน กระดาษ ปากกา (n.)', q: 'The traffic remained completely ____ for nearly twenty minutes.', ans: 'stationary', why: 'จอดนิ่งอยู่กับที่ = stationary (จำ a = at rest; ส่วน stationery ตัว e = envelope ซองจดหมาย/เครื่องเขียน)' },
    { a: 'advise', aTh: 'แนะนำ (v.)', b: 'advice', bTh: 'คำแนะนำ (n. นับไม่ได้)', q: 'My teacher gave me useful ____ before the TGAT1 exam.', ans: 'advice', why: 'หลังคำคุณศัพท์ useful ต้องตามด้วยคำนามคือ advice (ส่วน advise ลงท้าย -se เป็นกริยา)' },
    { a: 'ensure', aTh: 'ทำให้มั่นใจ/รับรองว่า (v.)', b: 'insure', bTh: 'ทำประกันภัย (v.)', q: 'Please double-check your seat number to ____ you sit in the right room.', ans: 'ensure', why: 'ทำให้มั่นใจว่าไม่พลาด = ensure (ส่วน insure ใช้กับการทำประกันทรัพย์สิน/สุขภาพ)' },
    { a: 'historic', aTh: 'สำคัญทางประวัติศาสตร์ (adj.)', b: 'historical', bTh: 'เกี่ยวข้องกับประวัติศาสตร์/อดีต (adj.)', q: 'She enjoys reading ____ novels set in nineteenth-century Siam.', ans: 'historical', why: 'เกี่ยวข้องกับยุคประวัติศาสตร์ = historical (ส่วน historic คือเหตุการณ์หรือสถานที่สำคัญในประวัติศาสตร์ เช่น a historic agreement)' },
    { a: 'loose', aTh: 'หลวม ไม่แน่น (adj.)', b: 'lose', bTh: 'ทำหาย / แพ้ (v.)', q: 'Be careful not to ____ your exam admission ticket.', ans: 'lose', why: 'หลัง to ต้องใช้กริยา lose (ทำหาย) ส่วน loose (ออกเสียง ซ) เป็นคำคุณศัพท์แปลว่าหลวม' },
    { a: 'precede', aTh: 'มาก่อน / นำหน้า (v.)', b: 'proceed', bTh: 'ดำเนินการต่อ / ไปต่อ (v.)', q: 'A brief safety video will ____ the main presentation.', ans: 'precede', why: 'ฉายมาก่อนการนำเสนอหลัก = precede (จำ pre- = ก่อน; ส่วน proceed = เดินหน้าต่อ)' },
    { a: 'quiet', aTh: 'เงียบสงบ (adj.)', b: 'quite', bTh: 'ค่อนข้าง / ทีเดียว (adv.)', q: 'The reading passage was ____ challenging, yet manageable.', ans: 'quite', why: 'ขยายคำคุณศัพท์ challenging แปลว่า “ค่อนข้าง” = quite (ส่วน quiet = เงียบ)' },
    { a: 'raise', aTh: 'ยกขึ้น / ระดมทุน (ต้องมีกรรม)', b: 'rise', bTh: 'สูงขึ้นเอง / ลุกขึ้น (ไม่มีกรรม)', q: 'Students organised a concert to ____ funds for the library.', ans: 'raise', why: 'มีกรรม funds ตามหลัง จึงต้องใช้ raise (ส่วน rise ไม่มีกรรม เช่น Prices rise every year)' },
    { a: 'borrow', aTh: 'ขอยืมมา (v.)', b: 'lend', bTh: 'ให้ยืมไป (v.)', q: 'Could you ____ me your calculator for five minutes?', ans: 'lend', why: 'โครงสร้าง lend + คน + สิ่งของ (ให้ฉันยืม) ส่วน borrow ใช้ borrow + สิ่งของ + from + คน' },
    { a: 'sensible', aTh: 'มีเหตุผล รอบคอบ (adj.)', b: 'sensitive', bTh: 'อ่อนไหวง่าย / ไวต่อสิ่งเร้า (adj.)', q: 'Bringing an umbrella in rainy season is a very ____ decision.', ans: 'sensible', why: 'การตัดสินใจที่มีเหตุผล/ฉลาดเลือก = sensible (ส่วน sensitive = อ่อนไหว เช่น sensitive skin)' },
    { a: 'continual', aTh: 'เกิดซ้ำบ่อยๆ เป็นระยะ (adj.)', b: 'continuous', bTh: 'ต่อเนื่องไม่ขาดสาย (adj.)', q: 'The machine requires a ____ supply of electricity without interruption.', ans: 'continuous', why: 'ต่อเนื่องไม่หยุดขาดตอน (without interruption) = continuous (ส่วน continual = เกิดซ้ำๆ บ่อยๆ)' },
    { a: 'infer', aTh: 'อนุมาน/ตีความจากข้อมูล (ผู้ฟัง/อ่าน)', b: 'imply', bTh: 'บอกเป็นนัย (ผู้พูด/เขียน)', q: 'What can readers ____ from the final paragraph of the article?', ans: 'infer', why: 'ผู้อ่านตีความจากบทความ = infer (ส่วนผู้เขียน/บทความบอกเป็นนัย = imply)' },
    { a: 'elicit', aTh: 'ดึงคำตอบ/กระตุ้นให้เกิด (v.)', b: 'illicit', bTh: 'ผิดกฎหมาย (adj.)', q: 'The teacher’s question helped ____ thoughtful responses from the class.', ans: 'elicit', why: 'ดึงคำตอบออกมาจากนักเรียน = elicit (v.) ส่วน illicit เป็นคำคุณศัพท์แปลว่าผิดกฎหมาย' },
    { a: 'farther', aTh: 'ไกลกว่า (ระยะทางจริง)', b: 'further', bTh: 'เพิ่มเติม / ลึกซึ้งยิ่งขึ้น', q: 'For ____ details, please check the announcement on the noticeboard.', ans: 'further', why: 'รายละเอียดเพิ่มเติม = further details (ส่วน farther เน้นระยะทางที่วัดได้จริง)' },
    { a: 'lay', aTh: 'วางลง (มีกรรม: lay-laid-laid)', b: 'lie', bTh: 'นอนลง / ตั้งอยู่ (ไม่มีกรรม: lie-lay-lain)', q: 'Please ____ your answer sheet face down on the desk.', ans: 'lay', why: 'มีกรรม your answer sheet ตามหลัง = lay (วางลง) ส่วน lie ไม่มีกรรม' },
    { a: 'desert', aTh: 'ทะเลทราย / ละทิ้ง (n./v.)', b: 'dessert', bTh: 'ของหวาน (n.)', q: 'Mango sticky rice is a famous Thai ____.', ans: 'dessert', why: 'ของหวานมี s สองตัว (จำว่าอยากกินของหวาน 2 จาน = dessert) ส่วน desert = ทะเลทราย' },
    { a: 'disinterested', aTh: 'เป็นกลาง ไม่มีส่วนได้เสีย (adj.)', b: 'uninterested', bTh: 'ไม่สนใจ เบื่อหน่าย (adj.)', q: 'A judge must remain completely ____ when hearing both sides.', ans: 'disinterested', why: 'เป็นกลางไม่เข้าข้างใคร = disinterested (ส่วน uninterested = ไม่สนใจ)' },
    { a: 'emigrate', aTh: 'ย้ายออกจากประเทศ (from)', b: 'immigrate', bTh: 'ย้ายเข้าสู่ประเทศ (to/into)', q: 'Her grandparents decided to ____ to Canada in the 1980s.', ans: 'immigrate', why: 'ย้ายเข้าสู่ (to) ประเทศปลายทาง = immigrate (จำ in- = เข้า, e-/ex- = ออก)' },
    { a: 'bring', aTh: 'นำมาที่นี่ (ทิศทางเข้าหาผู้พูด)', b: 'take', bTh: 'พาไปที่อื่น (ทิศทางออกจากผู้พูด)', q: 'Don’t forget to ____ your student ID card when you come here tomorrow.', ans: 'bring', why: 'มีคำว่า come here (มาที่นี่) จึงใช้ bring (นำมา) แทน take (พาไป)' }
  ];

  /* =========================================================================
     #9 TRANSITION & CONNECTOR CHEAT SHEET + DRILL
     ========================================================================= */
  var TRANSITIONS = [
    { group: 'ขัดแย้ง (Contrast)', clause: 'although, though, even though, whereas, while', np: 'despite, in spite of', adv: 'however, nevertheless, nonetheless, on the other hand' },
    { group: 'เหตุผล (Cause / Reason)', clause: 'because, since, as, now that', np: 'because of, due to, owing to, thanks to', adv: '—' },
    { group: 'ผลลัพธ์ (Result)', clause: 'so, so ... that, such ... that', np: 'as a result of (เหตุ)', adv: 'therefore, consequently, thus, hence, as a result' },
    { group: 'เสริมความ (Addition)', clause: 'not only ... but also, and', np: 'in addition to, besides, as well as', adv: 'moreover, furthermore, in addition, besides' },
    { group: 'เงื่อนไข / จุดประสงค์ (Condition & Purpose)', clause: 'if, unless (= if not), provided that, so that', np: 'in case of, in order to (+ V.inf)', adv: 'otherwise (มิฉะนั้น)' }
  ];

  var TRANS_DRILL = [
    { s: '____ the heavy rain, the outdoor concert went ahead as planned.', opts: ['Despite', 'Although', 'However', 'Because'], ans: 0, why: 'หลังช่องว่างเป็นกลุ่มคำนาม “the heavy rain” (ไม่มีกริยา) จึงต้องใช้ Despite (+ คำนาม) ส่วน Although/Because ต้องตามด้วยประโยค S+V และ However ใช้คั่นระหว่างประโยค' },
    { s: '____ she studied late every night, she remained calm on exam day.', opts: ['Although', 'Despite', 'In spite of', 'Due to'], ans: 0, why: 'หลังช่องว่างมีประโยคเต็ม “she studied...” (ประธาน + กริยา) จึงต้องใช้ Although (ส่วน Despite / In spite of / Due to ตามด้วยคำนามเท่านั้น)' },
    { s: 'The flight was delayed ____ a technical fault in the engine.', opts: ['due to', 'because', 'since', 'therefore'], ans: 0, why: '“a technical fault” เป็นกลุ่มคำนาม จึงใช้ due to (+ คำนาม) ส่วน because/since ต้องตามด้วย S+V และ therefore ใช้บอกผลลัพธ์ไม่ใช่สาเหตุ' },
    { s: 'Solar energy reduces carbon emissions; ____, installation costs have dropped sharply.', opts: ['moreover', 'despite', 'although', 'because of'], ans: 0, why: 'หลังเครื่องหมายเซมิโคลอน (;) และหน้าคอมมา (,) ที่เสริมข้อมูลไปทางเดียวกัน ต้องใช้คำเชื่อม Adverbial คือ moreover (ยิ่งไปกว่านั้น)' },
    { s: 'You should back up your notes regularly; ____, you might lose weeks of work.', opts: ['otherwise', 'furthermore', 'although', 'due to'], ans: 0, why: 'บริบทเตือนว่า “มิฉะนั้นจะเสียโน้ตที่จดไว้” จึงใช้ otherwise (ส่วน furthermore = เสริมความ ไม่ใช่ผลตรงข้าม)' },
    { s: '____ being tired after practice, Mark still reviewed twenty vocabulary cards.', opts: ['In spite of', 'Even though', 'Whereas', 'However'], ans: 0, why: 'หลังช่องว่างเป็นรูป V-ing (“being tired”) ไม่มีประธาน+กริยาแท้ จึงต้องใช้ In spite of (+ V-ing/คำนาม) แทน Even though/Whereas' },
    { s: 'The café was crowded; ____, we managed to find a quiet corner near the window.', opts: ['nevertheless', 'therefore', 'because', 'despite'], ans: 0, why: 'ความหมายขัดแย้ง (คนแน่น แต่ก็ยังหามุมเงียบได้) และอยู่ระหว่าง ; กับ , จึงใช้ nevertheless (= however) ส่วน therefore บอกผลคล้อยตาม' },
    { s: 'You will not improve your reading speed ____ you practise timing yourself.', opts: ['unless', 'despite', 'because of', 'moreover'], ans: 0, why: 'ความหมายเชิงเงื่อนไขปฏิเสธ “เว้นเสียแต่ว่าคุณจะฝึกจับเวลา” = unless (+ S+V) แทนคำว่า if ... not' },
    { s: '____ attending the workshop, students received a printed grammar guide.', opts: ['In addition to', 'Moreover', 'Furthermore', 'Although'], ans: 0, why: 'ตามด้วย V-ing (“attending...”) เพื่อเสริมความ จึงต้องใช้บุพบท In addition to (ส่วน Moreover/Furthermore ใช้ขึ้นต้นประโยคใหม่ตามด้วยคอมมา)' },
    { s: 'Sales dropped by 20 percent; ____, the shop had to cut its opening hours.', opts: ['consequently', 'although', 'however', 'in spite of'], ans: 0, why: 'ประโยคหลังเป็นผลลัพธ์ตรงจากประโยคหน้า (ยอดขายตก → ต้องลดเวลาเปิด) และวางหลัง ; หน้า , จึงใช้ consequently (= therefore)' },
    { s: 'Northern provinces were cool and dry, ____ the south experienced heavy storms.', opts: ['whereas', 'despite', 'because of', 'therefore'], ans: 0, why: 'เปรียบเทียบความแตกต่างของ 2 ประโยค (S+V) ในประโยคเดียวกัน = whereas (ในขณะที่)' },
    { s: 'She left home thirty minutes early ____ she would not miss the morning train.', opts: ['so that', 'in order to', 'due to', 'despite'], ans: 0, why: 'บอกจุดประสงค์และตามด้วยประโยคที่มีประธาน+กริยา “she would not miss...” จึงใช้ so that (ส่วน in order to ต้องตามด้วย V.inf ทันที)' }
  ];

  var LAB_RUN = null;

  function openConfusables() {
    var app = D.getElementById('app');
    if (!app) return;
    LAB_RUN = null;
    app.innerHTML =
      '<div class="st-section-head u-mt-0">' +
        '<div><div class="hc-kicker">TGAT1 VOCABULARY TRAP LAB</div>' +
        '<h1 class="st-title">คำศัพท์หน้าตาคล้ายกันที่ออกหลอกบ่อย (24 คู่)</h1>' +
        '<p class="st-subtitle">เทียบความต่างชัดๆ พร้อมวิธีจำและควิซ 10 ข้อที่เจอบ่อยใน Text Completion</p></div>' +
        '<div class="st-inline">' +
          '<button type="button" class="st-btn small" data-act="call" data-fn="TGAT1V60Labs.startConfusableQuiz">เริ่มควิซ 10 ข้อ →</button>' +
          '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="vocab">← คลังศัพท์</button>' +
        '</div>' +
      '</div>' +
      '<div class="st-grid two u-mt-14">' +
        CONFUSABLES.map(function (c) {
          return '<article class="st-card v60-pair-card">' +
            '<div class="v60-pair-row"><b lang="en">' + esc(c.a) + '</b><span>' + esc(c.aTh) + '</span></div>' +
            '<div class="v60-pair-row is-b"><b lang="en">' + esc(c.b) + '</b><span>' + esc(c.bTh) + '</span></div>' +
            '<p class="st-subtitle u-mt-8" lang="en">' + esc(c.q.replace('____', '[' + c.ans + ']')) + '</p>' +
            '<p class="v60-pair-tip">💡 ' + esc(c.why) + '</p>' +
          '</article>';
        }).join('') +
      '</div>';
    W.scrollTo({ top: 0, behavior: 'instant' });
  }

  function startConfusableQuiz() {
    var qs = shuf(CONFUSABLES).slice(0, 10).map(function (c) {
      var opts = shuf([c.a, c.b]);
      return {
        prompt: c.q,
        options: opts,
        answer: opts.indexOf(c.ans),
        why: c.why,
        extra: c.a + ' = ' + c.aTh + ' · ' + c.b + ' = ' + c.bTh
      };
    });
    LAB_RUN = { kind: 'confusable', title: 'ควิซแยกคำสับสน (10 ข้อ)', qs: qs, i: 0, score: 0, ans: null };
    renderLabQuiz();
  }

  function openTransitions() {
    var app = D.getElementById('app');
    if (!app) return;
    LAB_RUN = null;
    app.innerHTML =
      '<div class="st-section-head u-mt-0">' +
        '<div><div class="hc-kicker">TEXT COMPLETION CHEAT SHEET</div>' +
        '<h1 class="st-title">ตารางคำเชื่อม TGAT1 (Clause vs คำนาม)</h1>' +
        '<p class="st-subtitle">จุดที่คนพลาดบ่อยสุดในข้อสอบคือสลับคำเชื่อมที่ตามด้วย S+V กับคำที่ตามด้วยคำนาม/V-ing</p></div>' +
        '<div class="st-inline">' +
          '<button type="button" class="st-btn small" data-act="call" data-fn="TGAT1V60Labs.startTransQuiz">ทำแบบฝึก 12 ข้อ →</button>' +
          '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="grammar">← ไวยากรณ์</button>' +
        '</div>' +
      '</div>' +
      '<div class="st-grid two u-mt-14">' +
        TRANSITIONS.map(function (t) {
          return '<article class="st-card v60-trans-card">' +
            '<h3>' + esc(t.group) + '</h3>' +
            '<div class="v60-tr-row"><span>+ ประโยค (S + V)</span><b lang="en">' + esc(t.clause) + '</b></div>' +
            '<div class="v60-tr-row"><span>+ คำนาม / V-ing</span><b lang="en">' + esc(t.np) + '</b></div>' +
            '<div class="v60-tr-row"><span>คั่นประโยค (; ... ,)</span><b lang="en">' + esc(t.adv) + '</b></div>' +
          '</article>';
        }).join('') +
      '</div>';
    W.scrollTo({ top: 0, behavior: 'instant' });
  }

  function startTransQuiz() {
    var qs = shuf(TRANS_DRILL).map(function (t) {
      var pairs = shuf(t.opts.map(function (o, i) { return { o: o, ok: i === t.ans }; }));
      return {
        prompt: t.s,
        options: pairs.map(function (x) { return x.o; }),
        answer: pairs.findIndex(function (x) { return x.ok; }),
        why: t.why
      };
    });
    LAB_RUN = { kind: 'trans', title: 'แบบฝึกคำเชื่อม TGAT1 (12 ข้อ)', qs: qs, i: 0, score: 0, ans: null };
    renderLabQuiz();
  }

  /* =========================================================================
     #10 30-SECOND SKIMMING / TOPIC SENTENCE DRILL
     ========================================================================= */
  var SKIM_TIMER = null;
  function stopSkimTimer() {
    if (SKIM_TIMER) { clearInterval(SKIM_TIMER); SKIM_TIMER = null; }
  }

  function buildSkimmingExcerpt(text) {
    var paras = String(text || '').split(/\n\n+/).map(function (p) { return p.trim(); }).filter(Boolean);
    if (!paras.length) return '';
    return paras.map(function (p, idx) {
      var sents = p.split(/(?<=[.!?])\s+/).filter(Boolean);
      var kept = sents.length <= 2 ? sents.join(' ') : (sents[0] + ' … ' + sents[sents.length - 1]);
      return 'ย่อหน้า ' + (idx + 1) + ': ' + kept;
    }).join('\n\n');
  }

  function startSkimmingDrill() {
    stopSkimTimer();
    var reading = [];
    try {
      var sd = (typeof STUDIO_DATA !== 'undefined' && STUDIO_DATA) || (W.__TGAT1_DATA && W.__TGAT1_DATA.studio);
      if (sd && Array.isArray(sd.reading)) reading = reading.concat(sd.reading);
      if (W.TGAT1_EXAM_PACK_V56 && Array.isArray(W.TGAT1_EXAM_PACK_V56.realPassages)) {
        W.TGAT1_EXAM_PACK_V56.realPassages.forEach(function (rp) {
          reading.push({ title: rp.title, text: rp.passage || rp.text, questions: rp.items || rp.questions || [] });
        });
      }
    } catch (_) {}

    var qs = [];
    shuf(reading).forEach(function (r) {
      if (qs.length >= 6) return;
      var qList = Array.isArray(r.questions) ? r.questions : [];
      var mainQ = qList.find(function (x) { return /main|central|purpose|title|about|idea/i.test(String(x.q || x.prompt || '')); }) || qList[0];
      if (!mainQ || !r.text) return;
      var rawOpts = mainQ.options || mainQ.o || [];
      var ansIdx = mainQ.answer != null ? mainQ.answer : mainQ.a;
      if (rawOpts.length < 4 || ansIdx == null) return;
      var pairs = shuf(rawOpts.map(function (o, i) { return { o: o, ok: i === ansIdx }; }));
      qs.push({
        title: r.title || 'Reading Passage',
        excerpt: buildSkimmingExcerpt(r.text),
        prompt: mainQ.q || mainQ.prompt || 'What is the main idea of this passage?',
        options: pairs.map(function (x) { return x.o; }),
        answer: pairs.findIndex(function (x) { return x.ok; }),
        why: mainQ.explanation || mainQ.why || 'ประโยคแรกและประโยคสุดท้ายของแต่ละย่อหน้าชี้ไปที่ใจความหลักนี้โดยตรง'
      });
    });
    if (!qs.length) return;
    LAB_RUN = { kind: 'skim', title: 'ฝึก Skimming จับใจความใน 30 วิ', qs: qs, i: 0, score: 0, ans: null, sec: 30 };
    renderLabQuiz();
  }

  function renderLabQuiz() {
    stopSkimTimer();
    var app = D.getElementById('app');
    if (!app || !LAB_RUN) return;
    var r = LAB_RUN;
    if (r.i >= r.qs.length) {
      var pct = Math.round((r.score / Math.max(1, r.qs.length)) * 100);
      var backAct = r.kind === 'skim' ? 'reading' : r.kind === 'trans' ? 'grammar' : 'vocab';
      var retryFn = r.kind === 'skim' ? 'TGAT1V60Labs.startSkimming' : r.kind === 'trans' ? 'TGAT1V60Labs.startTransQuiz' : 'TGAT1V60Labs.startConfusableQuiz';
      app.innerHTML =
        '<div class="st-card u-w-820">' +
          '<div class="hc-kicker">' + esc(r.title) + '</div>' +
          '<h1 class="st-title u-mt-6">ได้ ' + r.score + '/' + r.qs.length + ' (' + pct + '%)</h1>' +
          '<p class="st-subtitle">' + (pct >= 80 ? 'เฉียบมาก! จับจุดสำคัญได้แม่นและไว' : 'ทวนจุดที่พลาดอีกรอบ รับรองคะแนนพุ่งแน่นอน') + '</p>' +
          '<div class="st-inline u-mt-14">' +
            '<button type="button" class="st-btn" data-act="call" data-fn="' + retryFn + '">ฝึกอีกรอบ</button>' +
            '<button type="button" class="st-btn secondary" data-act="nav" data-arg="' + backAct + '">กลับหน้าหลักหมวดนี้</button>' +
          '</div>' +
        '</div>';
      return;
    }
    var q = r.qs[r.i];
    var locked = r.ans !== null;
    var isSkim = r.kind === 'skim';
    if (isSkim && !locked) {
      r.sec = 30;
      SKIM_TIMER = setInterval(function () {
        if (!LAB_RUN || LAB_RUN.ans !== null) { stopSkimTimer(); return; }
        LAB_RUN.sec = Math.max(0, LAB_RUN.sec - 1);
        var el = D.getElementById('v60SkimClock');
        if (el) el.textContent = LAB_RUN.sec + ' วิ';
        if (LAB_RUN.sec <= 0) { stopSkimTimer(); answerLab(-1); }
      }, 1000);
    }

    app.innerHTML =
      '<div class="st-section-head u-mt-0">' +
        '<div><div class="hc-kicker">' + esc(r.title) + ' · ข้อ ' + (r.i + 1) + '/' + r.qs.length + '</div>' +
        '<h1 class="st-title">' + esc(q.title || r.title) + '</h1></div>' +
        '<div class="st-inline">' +
          (isSkim ? '<span class="st-tag gold" id="v60SkimClock">' + r.sec + ' วิ</span>' : '') +
          '<span class="st-tag blue">ถูก ' + r.score + '</span>' +
          '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="' + (isSkim ? 'reading' : r.kind === 'trans' ? 'grammar' : 'vocab') + '">✕ ออก</button>' +
        '</div>' +
      '</div>' +
      '<div class="st-card u-w-820 u-mt-12">' +
        '<div class="st-progress"><i style="width:' + Math.round(((r.i + 1) / r.qs.length) * 100) + '%"></i></div>' +
        (q.excerpt ? '<div class="vault-context u-mt-12" lang="en">' + esc(q.excerpt).replace(/\n/g, '<br>') + '</div>' : '') +
        '<h2 class="u-h-sm-tight u-mt-12" lang="en">' + esc(q.prompt) + '</h2>' +
        '<div class="u-mt-12">' +
          q.options.map(function (o, j) {
            var cls = 'st-action-card st-opt-btn';
            if (locked) {
              if (j === q.answer) cls += ' st-opt-ok';
              else if (j === r.ans) cls += ' st-opt-bad';
            }
            return '<button type="button" class="' + cls + '"' + (locked ? ' disabled' : '') + ' data-act="call" data-fn="TGAT1V60Labs.answerLab" data-args="[' + j + ']">' +
              '<b>' + String.fromCharCode(65 + j) + '. <span lang="en">' + esc(o) + '</span></b></button>';
          }).join('') +
        '</div>' +
        (locked
          ? '<div class="st-alert u-mt-14"><b>' + (r.ans === q.answer ? '✓ ถูกต้อง!' : r.ans === -1 ? '⏱️ หมดเวลา 30 วิ' : '✕ ยังไม่ถูก') + '</b>' +
              '<p class="u-mt-6">' + esc(q.why) + '</p>' +
              (q.extra ? '<p class="st-muted u-mt-4">' + esc(q.extra) + '</p>' : '') +
            '</div>' +
            '<button type="button" class="st-btn u-mt-12" data-act="call" data-fn="TGAT1V60Labs.nextLab">' + (r.i === r.qs.length - 1 ? 'ดูผลสรุป' : 'ข้อต่อไป →') + '</button>'
          : '') +
      '</div>';
  }

  function answerLab(j) {
    if (!LAB_RUN || LAB_RUN.ans !== null) return;
    stopSkimTimer();
    LAB_RUN.ans = j;
    if (j === LAB_RUN.qs[LAB_RUN.i].answer) LAB_RUN.score++;
    renderLabQuiz();
  }
  function nextLab() {
    if (!LAB_RUN) return;
    LAB_RUN.i++;
    LAB_RUN.ans = null;
    renderLabQuiz();
  }

  /* =========================================================================
     #11 SYNONYM NUANCE + #13 FREQUENCY BADGE + #18 WORD STRESS HIGHLIGHT
     ========================================================================= */
  var HIGH_FREQ_WORDS = {
    book:1, schedule:1, cancel:1, delay:1, available:1, suggest:1, recommend:1, appreciate:1,
    apologize:1, afford:1, benefit:1, challenge:1, community:1, compare:1, concern:1, confirm:1,
    consider:1, contribute:1, convenient:1, create:1, decrease:1, deliver:1, depend:1, develop:1,
    difference:1, discuss:1, effective:1, encourage:1, environment:1, essential:1, evidence:1,
    experience:1, explain:1, factor:1, flexible:1, focus:1, impact:1, improve:1, include:1,
    increase:1, indicate:1, influence:1, information:1, local:1, maintain:1, manage:1, method:1,
    opportunity:1, organize:1, participate:1, policy:1, popular:1, possible:1, prefer:1, prepare:1,
    prevent:1, process:1, produce:1, provide:1, purpose:1, quality:1, reduce:1, reliable:1,
    remain:1, replace:1, require:1, research:1, reserve:1, resource:1, response:1, result:1,
    review:1, service:1, significant:1, similar:1, solution:1, support:1, sustainable:1, tradition:1
  };

  function stressHighlight(word) {
    var w = String(word || '').trim();
    if (!/^[a-z]{5,}$/i.test(w)) return '';
    // Heuristic syllable split for English academic words + mark primary stress cleanly
    var syl = w.replace(/([aeiouy]+)([^aeiouy\s]+)/gi, '$1-$2-').replace(/--+/g, '-').replace(/^-|-$/g, '').split('-').filter(Boolean);
    if (syl.length < 2) return '';
    // Primary stress: -tion/-sion/-ic -> penultimate; -cy/-ty/-phy/-gy/-al -> antepenultimate; 2-syllable noun/adj -> first
    var stIdx = 0;
    var low = w.toLowerCase();
    if (/(?:tion|sion|ic|ical|ial)$/.test(low)) stIdx = Math.max(0, syl.length - 2);
    else if (/(?:cy|ty|phy|gy|ate|ise|ize)$/.test(low) && syl.length >= 3) stIdx = Math.max(0, syl.length - 3);
    else if (/^(?:re|de|con|pro|ex|in|im|ap|en|be|pre|per|sur)/.test(low) && syl.length >= 2) stIdx = 1;
    return syl.map(function (s, i) {
      return i === stIdx ? '<strong class="v60-stress">' + esc(s.toUpperCase()) + '</strong>' : esc(s.toLowerCase());
    }).join('·');
  }

  function enrichWordModal() {
    var box = D.querySelector('#studioModal .st-modal-box');
    if (!box || box.getAttribute('data-v60-enriched') === '1') return;
    var titleEl = box.querySelector('.st-title.u-fs-28');
    if (!titleEl) return;
    var word = (titleEl.textContent || '').trim();
    if (!/^[A-Za-z][A-Za-z\s'-]{1,36}$/.test(word)) return;
    box.setAttribute('data-v60-enriched', '1');

    var low = word.toLowerCase();
    // #13 Exam Frequency Badge
    var tagsRow = titleEl.nextElementSibling;
    if (tagsRow && tagsRow.classList.contains('st-inline') && HIGH_FREQ_WORDS[low]) {
      tagsRow.insertAdjacentHTML('beforeend', '<span class="st-tag gold">🔥 ออกสอบบ่อยมาก</span>');
    }
    // #18 Word Stress Highlight
    var stressHtml = stressHighlight(word);
    if (stressHtml) {
      titleEl.insertAdjacentHTML('afterend', '<div class="v60-stress-line">เน้นเสียงพยางค์: <span lang="en">' + stressHtml + '</span></div>');
    }
    // #11 Synonym Nuance note if synonyms exist
    var synChips = box.querySelectorAll('.v12-chips .v12-chip');
    if (synChips.length >= 2 && !box.querySelector('.v60-nuance')) {
      var note = D.createElement('p');
      note.className = 'v60-nuance';
      note.textContent = '💡 ทิปเลือกคำพ้อง (Nuance): คำที่ยาวและมีรากละตินมักใช้ในบทความทางการ (Reading/TC) ส่วนคำสั้นหรือกริยาวลีมักใช้ในบทสนทนา (Speaking)';
      var meta = box.querySelector('.v12-word-meta');
      if (meta) meta.appendChild(note);
    }
  }

  /* =========================================================================
     #25 WEEKLY STREAK FREEZE + #26 WEEKLY GOAL RING + #34 CUSTOM EXAM DATE
     ========================================================================= */
  function weekKey(d) {
    var dt = new Date(d || Date.now());
    var day = (dt.getDay() + 6) % 7;
    dt.setDate(dt.getDate() - day);
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  }
  function loadGoalState() {
    var wk = weekKey();
    var def = { targetDays: 4, week: wk, days: [], freezeUsedWeek: '' };
    try {
      var o = JSON.parse(localStorage.getItem(GOAL_KEY) || '{}') || {};
      if (o.week !== wk) { o.week = wk; o.days = []; }
      return Object.assign(def, o);
    } catch (_) { return def; }
  }
  function saveGoalState(st) {
    try { localStorage.setItem(GOAL_KEY, JSON.stringify(st)); } catch (_) {}
  }
  function recordTodayActive() {
    var st = loadGoalState();
    var today = new Date().toISOString().slice(0, 10);
    if (st.days.indexOf(today) < 0) {
      st.days.push(today);
      saveGoalState(st);
    }
    return st;
  }
  function useStreakFreeze() {
    var st = loadGoalState();
    var wk = weekKey();
    if (st.freezeUsedWeek === wk) return;
    st.freezeUsedWeek = wk;
    saveGoalState(st);
    decorateHomeWidgets();
  }
  function cycleWeeklyTarget() {
    var st = loadGoalState();
    var opts = [3, 4, 5, 6, 7];
    st.targetDays = opts[(opts.indexOf(st.targetDays) + 1) % opts.length];
    saveGoalState(st);
    decorateHomeWidgets();
  }
  function setCustomExamDate(val) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(val || ''))) return;
    try {
      if (typeof STUDIO_PROFILE !== 'undefined' && STUDIO_PROFILE) {
        STUDIO_PROFILE.examDate = val;
        if (typeof studioSave === 'function' && typeof STUDIO_STORE !== 'undefined') {
          studioSave(STUDIO_STORE, STUDIO_PROFILE);
        }
      }
      var raw = JSON.parse(localStorage.getItem('tgat1_studio_profile_v1') || '{}') || {};
      raw.examDate = val;
      localStorage.setItem('tgat1_studio_profile_v1', JSON.stringify(raw));
      if (typeof W.home === 'function' && typeof STUDIO_PAGE !== 'undefined' && STUDIO_PAGE === 'home') W.home();
    } catch (_) {}
  }

  /* #21 Quick Day/Night Toggle */
  function toggleDayNight() {
    try {
      if (!W.TGAT1Custom) return;
      var cur = W.TGAT1Custom.get();
      var isDark = (cur.mode === 'dark' || cur.mode === 'slate' || cur.mode === 'oled' || cur.mode === 'dark-matcha');
      W.TGAT1Custom.set('mode', isDark ? 'light' : 'slate');
      syncDayNightBtn();
    } catch (_) {}
  }
  function syncDayNightBtn() {
    var b = D.getElementById('v60DayNightBtn');
    if (!b) return;
    var isDark = D.documentElement.getAttribute('data-theme') === 'dark';
    b.textContent = isDark ? '☀️ กลางวัน' : '🌙 กลางคืน';
    b.setAttribute('aria-pressed', isDark ? 'true' : 'false');
  }

  /* =========================================================================
     #22 ILLUSTRATED 5-WORLD SVG BANNERS IN LEARNING HUB
     ========================================================================= */
  var WORLD_SVGS = [
    '<svg viewBox="0 0 40 40" class="v60-wsvg" aria-hidden="true"><rect x="4" y="4" width="32" height="32" rx="10" fill="currentColor" opacity=".12"/><path d="M12 26V14l8-4 8 4v12l-8 4-8-4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 14l8 4 8-4M20 18v12" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    '<svg viewBox="0 0 40 40" class="v60-wsvg" aria-hidden="true"><rect x="4" y="4" width="32" height="32" rx="10" fill="currentColor" opacity=".12"/><path d="M11 15a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-5l-5 4v-4h0a4 4 0 0 1-4-4v-6Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 40 40" class="v60-wsvg" aria-hidden="true"><rect x="4" y="4" width="32" height="32" rx="10" fill="currentColor" opacity=".12"/><path d="M13 13h14M13 20h6m4 0h4M13 27h10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><rect x="19" y="17" width="8" height="6" rx="2" fill="currentColor" opacity=".3"/></svg>',
    '<svg viewBox="0 0 40 40" class="v60-wsvg" aria-hidden="true"><rect x="4" y="4" width="32" height="32" rx="10" fill="currentColor" opacity=".12"/><path d="M11 13h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2h-8V13Zm18 0h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8V13Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 40 40" class="v60-wsvg" aria-hidden="true"><rect x="4" y="4" width="32" height="32" rx="10" fill="currentColor" opacity=".12"/><circle cx="20" cy="20" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 15v5l3.5 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  ];

  function decorateHubWorlds() {
    var cards = D.querySelectorAll('#app .hv57-wcard, #app .lh-world-card, #app [data-world-idx]');
    cards.forEach(function (card, idx) {
      if (card.querySelector('.v60-wsvg')) return;
      var svg = WORLD_SVGS[idx % WORLD_SVGS.length];
      var head = card.querySelector('h2, h3, .hv57-whead') || card.firstElementChild;
      if (head) head.insertAdjacentHTML('beforebegin', svg);
    });
  }

  /* =========================================================================
     #23 INDEPENDENT FLOATING "พี่ติว" FAB (foldable & vertically draggable, zero overlap)
     ========================================================================= */
  var FAB_Y_KEY = 'tgat1_askai_y_v1';
  function setupCollapsibleFab() {
    var fab = D.querySelector('.askai-fab');
    if (!fab) return;
    if (D.getElementById('v60FabFold')) return;
    var saved = false;
    try {
      saved = localStorage.getItem(FAB_FOLD_KEY) === '1';
      var savedY = parseFloat(localStorage.getItem(FAB_Y_KEY) || '');
      if (Number.isFinite(savedY) && savedY >= 14 && savedY <= 82) {
        D.documentElement.style.setProperty('--askai-y', savedY + '%');
      }
    } catch (_) {}
    var fold = D.createElement('button');
    fold.type = 'button';
    fold.id = 'v60FabFold';
    fold.className = 'v60-fab-fold';
    fold.setAttribute('aria-label', 'พับหรือกางปุ่มพี่ติว');
    var applyFold = function (isFolded) {
      fab.classList.toggle('v60-folded', isFolded);
      fold.classList.toggle('v60-folded', isFolded);
      fold.textContent = isFolded ? '‹' : '›';
    };
    applyFold(saved);
    fold.addEventListener('click', function () {
      var next = !fab.classList.contains('v60-folded');
      applyFold(next);
      try { localStorage.setItem(FAB_FOLD_KEY, next ? '1' : '0'); } catch (_) {}
    });
    fab.insertAdjacentElement('afterend', fold);

    /* Allow smooth vertical drag along the right edge without accidentally opening chat */
    var dragStartY = null, moved = false;
    fab.addEventListener('pointerdown', function (ev) {
      if (ev.button && ev.button !== 0) return;
      dragStartY = ev.clientY;
      moved = false;
      try { fab.setPointerCapture(ev.pointerId); } catch (_) {}
    });
    fab.addEventListener('pointermove', function (ev) {
      if (dragStartY == null) return;
      if (Math.abs(ev.clientY - dragStartY) < 8 && !moved) return;
      moved = true;
      var vh = Math.max(320, W.innerHeight || 720);
      var pct = Math.max(14, Math.min(80, Math.round((ev.clientY / vh) * 100)));
      D.documentElement.style.setProperty('--askai-y', pct + '%');
      try { localStorage.setItem(FAB_Y_KEY, String(pct)); } catch (_) {}
    });
    fab.addEventListener('pointerup', function () { dragStartY = null; });
    fab.addEventListener('pointercancel', function () { dragStartY = null; });
    fab.addEventListener('click', function (ev) {
      if (moved) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        moved = false;
      }
    }, true);
  }

  /* =========================================================================
     v62 ANDROID TABLET POWER PACK:
     - Automatic IndexedDB Safety Mirror + localStorage Quota Stats
     - Fuzzy Spelling Lab (Levenshtein typo diff + audio + Enter key)
     - TGAT1 TCAS Score Predictor (0-100 + faculty benchmarks)
     - 1-Tap Daily Study Reminder (.ics for Android Google Calendar)
     ========================================================================= */
  var IDB_NAME = 'tgat1_idb_mirror_v1';
  var GUIDE_KEY = 'tgat1_tablet_guide_v1';

  function storageStats() {
    var bytes = 0, keys = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || k.indexOf('tgat1_') !== 0) continue;
        keys++;
        bytes += (k.length + String(localStorage.getItem(k) || '').length) * 2;
      }
    } catch (_) {}
    var pct = Math.min(100, Math.round((bytes / (5 * 1024 * 1024)) * 100));
    return { keys: keys, bytes: bytes, kb: Math.round(bytes / 1024), pct: pct };
  }

  function openMirrorDB() {
    return new Promise(function (resolve) {
      try {
        if (!W.indexedDB) return resolve(null);
        var req = W.indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains('snap')) db.createObjectStore('snap');
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { resolve(null); };
      } catch (_) { resolve(null); }
    });
  }

  function backupToIDB() {
    return openMirrorDB().then(function (db) {
      if (!db) return false;
      try {
        var data = {};
        var count = 0;
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (!k || k.indexOf('tgat1_') !== 0 || k === 'tgat1_gemini_key_v1') continue;
          data[k] = localStorage.getItem(k);
          count++;
        }
        if (!count) return false;
        var tx = db.transaction('snap', 'readwrite');
        tx.objectStore('snap').put({ ts: Date.now(), count: count, data: data }, 'latest');
        return true;
      } catch (_) { return false; }
    });
  }

  function restoreFromIDBIfEmpty() {
    try {
      var cur = storageStats();
      if (cur.keys >= 2) return Promise.resolve(false);
    } catch (_) { return Promise.resolve(false); }
    return openMirrorDB().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction('snap', 'readonly');
          var req = tx.objectStore('snap').get('latest');
          req.onsuccess = function () {
            var val = req.result;
            if (!val || !val.data) return resolve(false);
            var n = 0;
            Object.keys(val.data).forEach(function (k) {
              try {
                if (localStorage.getItem(k) === null) { localStorage.setItem(k, val.data[k]); n++; }
              } catch (_) {}
            });
            resolve(n > 0);
          };
          req.onerror = function () { resolve(false); };
        } catch (_) { resolve(false); }
      });
    });
  }

  /* Levenshtein edit distance for Fuzzy Spelling feedback */
  function editDist(a, b) {
    a = String(a || '').toLowerCase().trim();
    b = String(b || '').toLowerCase().trim();
    var m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    var dp = new Array(n + 1);
    for (var j = 0; j <= n; j++) dp[j] = j;
    for (var i = 1; i <= m; i++) {
      var prev = dp[0];
      dp[0] = i;
      for (var k = 1; k <= n; k++) {
        var tmp = dp[k];
        dp[k] = a[i - 1] === b[k - 1] ? prev : (1 + Math.min(prev, dp[k], dp[k - 1]));
        prev = tmp;
      }
    }
    return dp[n];
  }

  var SPELL_RUN = null;
  function pickSpellWords() {
    var pool = [];
    try {
      var sd = (typeof STUDIO_DATA !== 'undefined' && STUDIO_DATA) || (W.__TGAT1_DATA && W.__TGAT1_DATA.studio);
      if (sd && Array.isArray(sd.words)) {
        pool = sd.words.filter(function (w) { return w && w.w && /^[a-zA-Z]{5,14}$/.test(w.w) && w.th; });
      }
    } catch (_) {}
    if (pool.length < 10) {
      pool = CONFUSABLES.map(function (c) { return { w: c.ans, th: c.a === c.ans ? c.aTh : c.bTh, pos: 'vocab', ex: c.q.replace('____', c.ans) }; });
    }
    return shuf(pool).slice(0, 10);
  }

  function startSpelling() {
    SPELL_RUN = { qs: pickSpellWords(), i: 0, score: 0, streak: 0, res: null };
    renderSpelling();
  }

  function speakWord(w) {
    try {
      if (typeof W.studioSpeak === 'function') { W.studioSpeak(w); return; }
      if (W.speechSynthesis) {
        W.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(String(w || ''));
        u.lang = 'en-US';
        u.rate = 0.92;
        W.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }

  function renderSpelling() {
    var app = D.getElementById('app');
    if (!app || !SPELL_RUN) return;
    if (SPELL_RUN.i >= SPELL_RUN.qs.length) {
      app.innerHTML =
        '<div class="st-card tg-sum">' +
          '<div class="hc-kicker">FUZZY SPELLING LAB</div>' +
          '<h1 class="st-title">จบด่านพิมพ์สะกดคำ!</h1>' +
          '<p class="tg-sum-score">' + SPELL_RUN.score + '<span>/' + SPELL_RUN.qs.length + '</span></p>' +
          '<p class="st-subtitle">ฝึกพิมพ์จริงช่วยจำตัวสะกดคู่สับสนและรากศัพท์ได้แม่นขึ้นหลายเท่า</p>' +
          '<div class="st-inline u-mt-14">' +
            '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1V60Labs.startSpelling">เล่นชุดใหม่ 10 คำ</button>' +
            '<button type="button" class="st-btn ghost" data-act="nav" data-arg="vocab">กลับคลังศัพท์</button>' +
          '</div>' +
        '</div>';
      return;
    }
    var cur = SPELL_RUN.qs[SPELL_RUN.i];
    var masked = cur.w[0] + ' ' + new Array(Math.max(1, cur.w.length - 2)).join('_ ') + ' ' + cur.w[cur.w.length - 1];
    var fbHtml = '';
    if (SPELL_RUN.res) {
      var r = SPELL_RUN.res;
      fbHtml = '<div class="v60-explain u-mt-12"><div class="' + (r.ok ? 'v60-exp-right' : 'v60-exp-picked') + '">' +
        '<div class="v60-exp-tag ' + (r.ok ? 'is-ok' : 'is-bad') + '">' + esc(r.tag) + '</div>' +
        '<p class="v60-exp-p">คำที่ถูกต้อง: <b lang="en">' + esc(cur.w) + '</b> (' + cur.w.length + ' ตัวอักษร)' + (r.note ? ' — ' + esc(r.note) : '') + '</p>' +
        (cur.ex ? '<p class="v60-pair-tip" lang="en">ตัวอย่าง: ' + esc(cur.ex) + '</p>' : '') +
      '</div></div>';
    }
    app.innerHTML =
      '<div class="st-section-head u-mt-0">' +
        '<div><div class="hc-kicker">FUZZY SPELLING LAB · คำที่ ' + (SPELL_RUN.i + 1) + '/' + SPELL_RUN.qs.length + (SPELL_RUN.streak >= 2 ? ' · 🔥 ' + SPELL_RUN.streak + ' ติด' : '') + '</div>' +
        '<h1 class="st-title">ฝึกพิมพ์สะกดคำจริง (ตรวจคำผิดใกล้เคียง)</h1></div>' +
        '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="vocab">← คลังศัพท์</button>' +
      '</div>' +
      '<div class="st-card u-mt-12">' +
        '<p class="st-subtitle">ความหมาย' + (cur.pos ? ' (' + esc(cur.pos) + ')' : '') + ':</p>' +
        '<h2 class="u-mt-6">' + esc(cur.th) + '</h2>' +
        '<div class="st-inline u-mt-10">' +
          '<span class="v60-mini-pill" lang="en">ใบ้: ' + esc(masked) + ' (' + cur.w.length + ' ตัว)</span>' +
          '<button type="button" class="v60-mini-pill ap-say" data-v60-say="' + esc(cur.w) + '">🔊 ฟังเสียงคำนี้</button>' +
        '</div>' +
        '<div class="v60-spell-row u-mt-14">' +
          '<input type="text" id="v60SpellIn" class="st-input" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="พิมพ์คำศัพท์ภาษาอังกฤษแล้วกด Enter…" ' + (SPELL_RUN.res ? 'disabled value="' + esc(SPELL_RUN.res.typed) + '"' : '') + '/>' +
          (!SPELL_RUN.res
            ? '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1V60Labs.checkSpelling">ตรวจคำ</button>'
            : '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1V60Labs.nextSpelling">คำถัดไป →</button>') +
        '</div>' +
        fbHtml +
      '</div>';
    var inp = D.getElementById('v60SpellIn');
    if (inp && !SPELL_RUN.res) inp.focus();
  }

  function checkSpelling() {
    if (!SPELL_RUN || SPELL_RUN.res) return;
    var inp = D.getElementById('v60SpellIn');
    var typed = inp ? String(inp.value || '').trim() : '';
    if (!typed) return;
    var cur = SPELL_RUN.qs[SPELL_RUN.i];
    var d = editDist(typed, cur.w);
    if (d === 0) {
      SPELL_RUN.score++;
      SPELL_RUN.streak++;
      SPELL_RUN.res = { ok: true, typed: typed, tag: '✓ สะกดเป๊ะมาก!', note: '' };
      try { if (W.TGAT1Sound) W.TGAT1Sound.play(SPELL_RUN.streak >= 3 ? 'combo' : 'ok'); } catch (_) {}
    } else if (d === 1) {
      SPELL_RUN.streak = 0;
      SPELL_RUN.res = { ok: false, typed: typed, tag: 'เกือบถูก! ผิดแค่ 1 ตัวอักษร', note: 'คุณพิมพ์ "' + typed + '" — ระวังตัวสะกดที่สลับหรือตกไป 1 ตำแหน่ง' };
      try { if (W.TGAT1Sound) W.TGAT1Sound.play('bad'); } catch (_) {}
    } else if (d === 2) {
      SPELL_RUN.streak = 0;
      SPELL_RUN.res = { ok: false, typed: typed, tag: 'ใกล้เคียง (ต่าง ' + d + ' ตำแหน่ง)', note: 'คุณพิมพ์ "' + typed + '" — ลองฟังเสียงแล้วแยกพยางค์จำใหม่' };
      try { if (W.TGAT1Sound) W.TGAT1Sound.play('bad'); } catch (_) {}
    } else {
      SPELL_RUN.streak = 0;
      SPELL_RUN.res = { ok: false, typed: typed, tag: 'ยังไม่ตรง (ต่าง ' + d + ' ตำแหน่ง)', note: 'คุณพิมพ์ "' + typed + '"' };
      try { if (W.TGAT1Sound) W.TGAT1Sound.play('bad'); } catch (_) {}
    }
    renderSpelling();
  }

  function nextSpelling() {
    if (!SPELL_RUN) return;
    SPELL_RUN.i++;
    SPELL_RUN.res = null;
    renderSpelling();
  }

  /* TGAT1 TCAS Score Predictor (0-100) weighted Speaking 50 + Reading 50 */
  function computeTcasPrediction() {
    var tele = null;
    try {
      if (W.TGAT1AIAgent && typeof W.TGAT1AIAgent.collectLearnerTelemetry === 'function') {
        tele = W.TGAT1AIAgent.collectLearnerTelemetry(W);
      }
    } catch (_) {}
    var spAcc = 55, rdAcc = 55, samples = 0;
    try {
      var stats = JSON.parse(localStorage.getItem('tgat1_vault_stats_v1') || localStorage.getItem('tgat1_english_studio_v1') || '{}') || {};
      var byCat = stats.byCat || stats.catStats || {};
      var spHit = 0, spTot = 0, rdHit = 0, rdTot = 0;
      ['short', 'long', 'speaking', 'qr'].forEach(function (k) {
        var o = byCat[k];
        if (o && o.total) { spHit += (o.correct || 0); spTot += o.total; }
      });
      ['tc', 'rc', 'reading', 'grammar'].forEach(function (k) {
        var o = byCat[k];
        if (o && o.total) { rdHit += (o.correct || 0); rdTot += o.total; }
      });
      if (spTot > 0) { spAcc = Math.round((spHit / spTot) * 100); samples += spTot; }
      if (rdTot > 0) { rdAcc = Math.round((rdHit / rdTot) * 100); samples += rdTot; }
    } catch (_) {}
    var score = (tele && typeof tele.projectedScore === 'number' && !samples)
      ? Math.round(tele.projectedScore)
      : Math.round(spAcc * 0.5 + rdAcc * 0.5);
    score = Math.max(20, Math.min(98, score));
    var lo = Math.max(15, score - 5), hi = Math.min(100, score + 5);
    var weakest = spAcc <= rdAcc ? 'Speaking (บทสนทนา & สำนวน 50 คะแนน)' : 'Reading & Text Completion (50 คะแนน)';
    return { score: score, lo: lo, hi: hi, spAcc: spAcc, rdAcc: rdAcc, samples: samples, weakest: weakest };
  }

  function openPredictor() {
    var app = D.getElementById('app');
    if (!app) return;
    var p = computeTcasPrediction();
    var target = 70;
    try { if (typeof STUDIO_PROFILE !== 'undefined' && STUDIO_PROFILE && STUDIO_PROFILE.target) target = Number(STUDIO_PROFILE.target) || 70; } catch (_) {}
    var benches = [
      { name: 'สายแพทย์ / ทันตะ / เภสัช (กลุ่มแข่งขันสูง)', need: 75 },
      { name: 'สายอักษร / มนุษย์ / ศิลปศาสตร์', need: 70 },
      { name: 'สายวิศวะ / บัญชี / นิติ / เศรษฐศาสตร์', need: 65 },
      { name: 'สายบริหาร / นิเทศ / สังคมศาสตร์', need: 60 }
    ];
    var mem = storageStats();
    app.innerHTML =
      '<div class="st-section-head u-mt-0">' +
        '<div><div class="hc-kicker">TGAT1 TCAS SCORE PREDICTOR</div>' +
        '<h1 class="st-title">คาดการณ์คะแนน TGAT1 (เต็ม 100)</h1>' +
        '<p class="st-subtitle">คำนวณตามน้ำหนักข้อสอบจริง: Speaking 50 คะแนน + Reading/Text Completion 50 คะแนน</p></div>' +
        '<button type="button" class="st-btn ghost small" data-act="nav" data-arg="analytics">← สถิติรวม</button>' +
      '</div>' +
      '<div class="st-grid two u-mt-14">' +
        '<div class="st-card tg-sum">' +
          '<div class="hc-kicker">ช่วงคะแนนคาดการณ์ปัจจุบัน</div>' +
          '<p class="tg-sum-score">' + p.score + '<span>/100</span></p>' +
          '<p class="st-subtitle">ช่วงมั่นใจ: <b>' + p.lo + '–' + p.hi + ' คะแนน</b> · เป้าหมายของคุณ: <b>' + target + '</b></p>' +
          '<div class="v60-pair-row u-mt-10"><span>พาร์ต Speaking (50%)</span><b>' + p.spAcc + '%</b></div>' +
          '<div class="v60-pair-row u-mt-6"><span>พาร์ต Reading &amp; Cloze (50%)</span><b>' + p.rdAcc + '%</b></div>' +
          '<p class="v60-pair-tip u-mt-10">🎯 เร่งคะแนนไวสุดตอนนี้: เก็บพาร์ต <b>' + esc(p.weakest) + '</b></p>' +
        '</div>' +
        '<div class="st-card">' +
          '<h3>เทียบเกณฑ์เป้าหมายคณะยอดนิยม (TCAS)</h3>' +
          benches.map(function (b) {
            var pass = p.score >= b.need;
            var gap = b.need - p.score;
            return '<div class="v60-pair-row u-mt-8"><span>' + esc(b.name) + '</span><b>' + (pass ? '✓ ถึงเกณฑ์ (' + b.need + '+)' : 'ขาดอีก ' + gap + ' คะแนน (' + b.need + '+)') + '</b></div>';
          }).join('') +
          '<div class="v60-pair-row u-mt-12"><span>พื้นที่เก็บข้อมูลในเครื่อง (Auto-Mirror IndexedDB)</span><b>' + mem.kb + ' KB (' + mem.pct + '%)</b></div>' +
        '</div>' +
      '</div>';
    W.scrollTo({ top: 0, behavior: 'instant' });
  }

  function exportReminderIcs() {
    var now = new Date();
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    var dt = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate());
    var ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//TGAT1 English Studio//Daily Study//TH',
      'BEGIN:VEVENT',
      'UID:tgat1-daily-study@studio',
      'DTSTART:' + dt + 'T200000',
      'DTEND:' + dt + 'T202000',
      'RRULE:FREQ=DAILY',
      'SUMMARY:ฝึก TGAT1 English Studio วันละ 15-20 นาที',
      'DESCRIPTION:ทวนคำศัพท์ถึงกำหนด + ฝึกโจทย์ 10 ข้อ รักษาสตรีคต่อเนื่อง',
      'BEGIN:VALARM',
      'TRIGGER:-PT5M',
      'ACTION:DISPLAY',
      'DESCRIPTION:ได้เวลาฝึก TGAT1 แล้ว!',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    try {
      var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = D.createElement('a');
      a.href = url;
      a.download = 'tgat1-daily-reminder.ics';
      D.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      if (typeof W.studioToast === 'function') W.studioToast('ดาวน์โหลดนัดเตือนอ่านรายวัน (.ics) แล้ว — เปิดเพื่อเพิ่มลงปฏิทิน Android ได้เลย ✓');
    } catch (_) {}
  }

  function dismissTabletGuide() {
    try { localStorage.setItem(GUIDE_KEY, '1'); } catch (_) {}
    var el = D.getElementById('v60TabletGuide');
    if (el) el.remove();
  }

  /* =========================================================================
     #24 FLASHCARD SWIPE LEFT / RIGHT GESTURES WITH TINDER-STYLE TILT & STAMP
     ========================================================================= */
  var swipeState = null;
  function ensureSwipeStamp(card) {
    var st = card.querySelector('.v60-sw-stamp');
    if (!st) {
      st = D.createElement('span');
      st.className = 'v60-sw-stamp';
      st.setAttribute('aria-hidden', 'true');
      card.appendChild(st);
    }
    return st;
  }
  D.addEventListener('pointerdown', function (e) {
    var card = e.target && e.target.closest && e.target.closest('#app .st-flash');
    if (!card || e.button > 0) return;
    swipeState = { el: card, x0: e.clientX, y0: e.clientY, dx: 0, active: false };
  }, { passive: true });
  D.addEventListener('pointermove', function (e) {
    if (!swipeState) return;
    var dx = e.clientX - swipeState.x0;
    var dy = e.clientY - swipeState.y0;
    if (!swipeState.active && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      swipeState.active = true;
    }
    if (!swipeState.active) return;
    swipeState.dx = dx;
    var rot = Math.max(-11, Math.min(11, dx / 16));
    swipeState.el.style.transform = 'translateX(' + dx + 'px) rotate(' + rot + 'deg)';
    swipeState.el.classList.toggle('v60-sw-ok', dx > 42);
    swipeState.el.classList.toggle('v60-sw-no', dx < -42);
    var stamp = ensureSwipeStamp(swipeState.el);
    var alpha = Math.min(1, Math.max(0, (Math.abs(dx) - 24) / 68));
    stamp.style.opacity = alpha.toFixed(2);
    stamp.textContent = dx >= 0 ? 'จำได้ ✓' : 'ทวนอีก ↺';
    stamp.className = 'v60-sw-stamp ' + (dx >= 0 ? 'is-ok' : 'is-no');
  }, { passive: true });
  function endSwipe() {
    if (!swipeState) return;
    var st = swipeState;
    swipeState = null;
    st.el.style.transform = '';
    st.el.classList.remove('v60-sw-ok', 'v60-sw-no');
    var stamp = st.el.querySelector('.v60-sw-stamp');
    if (stamp) stamp.style.opacity = '0';
    if (!st.active) return;
    if (st.dx > 78 && typeof W.studioFlashMark === 'function') {
      W.studioFlashMark('known');
    } else if (st.dx < -78 && typeof W.studioFlashMark === 'function') {
      W.studioFlashMark('again');
    }
  }
  D.addEventListener('pointerup', endSwipe, { passive: true });
  D.addEventListener('pointercancel', endSwipe, { passive: true });

  /* =========================================================================
     DECORATE HOME, VOCAB, GRAMMAR & READING ENTRY POINTS VIA RENDERBUS
     ========================================================================= */
  function decorateHomeWidgets() {
    var app = D.getElementById('app');
    if (!app) return;
    // Home widgets: Quick Day/Night toggle (#21), Weekly Goal Ring (#26), Streak Freeze (#25), Custom Exam Date (#34)
    var hm = app.querySelector('.hm');
    if (hm) {
      // 1) Quick Day/Night toggle + Custom Exam Date picker in top strip
      var greet = hm.querySelector('.hc-greet, .hm-greet, .hm-top');
      if (greet && !greet.querySelector('#v60TopTools')) {
        var curEx = '';
        try { curEx = (typeof STUDIO_PROFILE !== 'undefined' && STUDIO_PROFILE && STUDIO_PROFILE.examDate) || (W.TGAT1_PATH_DATA && W.TGAT1_PATH_DATA.examDefault) || '2027-01-30'; } catch (_) {}
        var isDark = D.documentElement.getAttribute('data-theme') === 'dark';
        greet.insertAdjacentHTML('beforeend',
          '<div class="v60-top-tools" id="v60TopTools">' +
            '<button type="button" id="v60DayNightBtn" class="v60-mini-pill" data-act="call" data-fn="TGAT1V60Labs.toggleDayNight">' + (isDark ? '☀️ กลางวัน' : '🌙 กลางคืน') + '</button>' +
            '<label class="v60-mini-pill v60-date-pill">📅 แก้วันสอบ<input type="date" class="v60-date-in" value="' + esc(curEx) + '" data-v60-examdate="1" aria-label="กำหนดวันสอบ TGAT1"></label>' +
          '</div>'
        );
      }
      // 2) Weekly Goal Ring + Streak Freeze card (idempotent: only mutate when state signature changes)
      var existing = D.getElementById('v60GoalCard');
      var st = recordTodayActive();
      var doneDays = st.days.length;
      var target = st.targetDays || 4;
      var frozen = st.freezeUsedWeek === weekKey();
      var sig = doneDays + '|' + target + '|' + (frozen ? '1' : '0');
      if (!existing || existing.getAttribute('data-v60-sig') !== sig) {
        var pct = Math.min(100, Math.round((doneDays / Math.max(1, target)) * 100));
        var r = 24, C = 2 * Math.PI * r, off = C * (1 - pct / 100);
        var cardHtml =
          '<div class="st-card v60-goal-card" id="v60GoalCard" data-v60-sig="' + sig + '">' +
            '<svg viewBox="0 0 60 60" width="58" height="58" class="v60-ring" aria-hidden="true">' +
              '<circle cx="30" cy="30" r="' + r + '" class="v60-ring-bg"/>' +
              '<circle cx="30" cy="30" r="' + r + '" class="v60-ring-fg" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
              '<text x="30" y="34" text-anchor="middle" class="v60-ring-txt">' + doneDays + '/' + target + '</text>' +
            '</svg>' +
            '<div class="v60-goal-info">' +
              '<b>เป้าหมายสัปดาห์นี้ · ' + doneDays + ' จาก ' + target + ' วัน</b>' +
              '<small>พักสตรีคฟรี 1 วัน/สัปดาห์: ' + (frozen ? 'ใช้สิทธิ์แล้วสัปดาห์นี้' : 'พร้อมใช้ 1 สิทธิ์') + '</small>' +
              '<div class="st-inline u-mt-6">' +
                '<button type="button" class="v60-mini-pill" data-act="call" data-fn="TGAT1V60Labs.cycleWeeklyTarget">ปรับเป้า (' + target + ' วัน/สัปดาห์)</button>' +
                (!frozen ? '<button type="button" class="v60-mini-pill" data-act="call" data-fn="TGAT1V60Labs.useStreakFreeze">❄️ ใช้สิทธิ์พักสตรีค</button>' : '') +
                '<button type="button" class="v60-mini-pill" data-act="call" data-fn="TGAT1V60Labs.exportReminderIcs">🔔 เตือนอ่านลงปฏิทิน</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        if (existing) {
          existing.outerHTML = cardHtml;
        } else {
          var anchor = hm.querySelector('.hc-quick-row, .hm-next');
          if (anchor) anchor.insertAdjacentHTML('afterend', cardHtml);
        }
      }
      // 3) 1-time dismissible Android Tablet quick-start tip strip
      var guideDone = false;
      try { guideDone = localStorage.getItem(GUIDE_KEY) === '1'; } catch (_) {}
      if (!guideDone && !D.getElementById('v60TabletGuide')) {
        var gAnchor = D.getElementById('v60GoalCard') || hm.querySelector('.hm-next');
        if (gAnchor) {
          gAnchor.insertAdjacentHTML('afterend',
            '<div class="st-card v60-guide-bar" id="v60TabletGuide">' +
              '<div class="v60-guide-txt"><b>เคล็ดลับใช้บนแท็บเล็ต:</b> ปุ่ม <b>พี่ติว</b> ลอยแยกอยู่ขอบขวา (ลากขึ้น–ลงได้ แนบ 📷 รูปโจทย์ / 🎙️ พูดถามได้) · มุมขวาล่างมี <b>⛶ โหมดโฟกัส</b> และ <b>🔍 ค้นหา</b> · แตะคำศัพท์ในบทอ่านเพื่อแปลทันที · กด <b>1–4</b> ตอบข้อสอบได้เลย</div>' +
              '<button type="button" class="v60-mini-pill" data-act="call" data-fn="TGAT1V60Labs.dismissTabletGuide">รับทราบ ✕</button>' +
            '</div>'
          );
        }
      }
    }

    // Vocab entry: group secondary labs neatly in a calm collapsible bar (#14)
    var pg = '';
    try { pg = typeof STUDIO_PAGE !== 'undefined' ? STUDIO_PAGE : ''; } catch (_) {}
    if (pg === 'vocab' && !app.querySelector('#v60VocabLabBar')) {
      var headV = app.querySelector('.st-section-head, h1');
      if (headV) {
        headV.insertAdjacentHTML('afterend',
          '<details class="v60-extra-labs u-mt-10" id="v60VocabLabBar"><summary>🧰 เครื่องมือฝึกศัพท์เสริม (สะกดคำ · 24 คู่สับสน · ตารางคำเชื่อม)</summary>' +
            '<div class="st-inline v60-lab-bar u-mt-8">' +
              '<button type="button" class="st-btn small" data-act="call" data-fn="TGAT1V60Labs.startSpelling">⌨️ ฝึกพิมพ์สะกดคำ (Fuzzy)</button>' +
              '<button type="button" class="st-btn secondary small" data-act="call" data-fn="TGAT1V60Labs.openConfusables">⚖️ คำศัพท์สับสนบ่อย (24 คู่)</button>' +
              '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1V60Labs.openTransitions">🔗 ตารางคำเชื่อม TGAT1</button>' +
            '</div>' +
          '</details>'
        );
      }
    }
    // Analytics entry: TCAS Score Predictor (0-100)
    if (pg === 'analytics' && !app.querySelector('#v60PredBar')) {
      var headA = app.querySelector('.module-hero, .st-section-head, h1');
      if (headA) {
        headA.insertAdjacentHTML('afterend',
          '<div class="st-inline v60-lab-bar u-mt-10" id="v60PredBar">' +
            '<button type="button" class="st-btn small" data-act="call" data-fn="TGAT1V60Labs.openPredictor">📈 คาดการณ์คะแนน TGAT1 (0–100) &amp; เทียบเกณฑ์คณะ TCAS</button>' +
          '</div>'
        );
      }
    }
    // Grammar entry: Transitions Cheat Sheet (#9) in clean collapsible bar (#14)
    if (pg === 'grammar' && !app.querySelector('#v60GramLabBar')) {
      var headG = app.querySelector('.st-section-head, h1');
      if (headG) {
        headG.insertAdjacentHTML('afterend',
          '<details class="v60-extra-labs u-mt-10" id="v60GramLabBar"><summary>🧰 เครื่องมือเสริม (ตารางคำเชื่อม Clause vs คำนาม · คำสับสนบ่อย)</summary>' +
            '<div class="st-inline v60-lab-bar u-mt-8">' +
              '<button type="button" class="st-btn secondary small" data-act="call" data-fn="TGAT1V60Labs.openTransitions">🔗 ตารางคำเชื่อม + ฝึก 12 ข้อ</button>' +
              '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1V60Labs.openConfusables">⚖️ คำสับสนบ่อย (24 คู่)</button>' +
            '</div>' +
          '</details>'
        );
      }
    }
    // Reading entry: 30-Second Skimming Drill (#10)
    if (pg === 'reading' && !app.querySelector('#v60ReadLabBar')) {
      var headR = app.querySelector('.st-section-head, h1');
      if (headR) {
        headR.insertAdjacentHTML('afterend',
          '<div class="st-inline v60-lab-bar u-mt-10" id="v60ReadLabBar">' +
            '<button type="button" class="st-btn small" data-act="call" data-fn="TGAT1V60Labs.startSkimming">⚡ ฝึก Skimming จับใจความใน 30 วิ</button>' +
          '</div>'
        );
      }
    }
    if (pg === 'hub') decorateHubWorlds();
  }

  D.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.hasAttribute && t.hasAttribute('data-v60-examdate')) {
      setCustomExamDate(t.value);
    }
  });
  D.addEventListener('click', function (e) {
    var sb = e.target && e.target.closest && e.target.closest('[data-v60-say]');
    if (sb) speakWord(sb.getAttribute('data-v60-say') || '');
  });
  D.addEventListener('keydown', function (e) {
    if (e.target && e.target.id === 'v60SpellIn' && e.key === 'Enter') {
      e.preventDefault();
      if (SPELL_RUN && !SPELL_RUN.res) checkSpelling();
      else nextSpelling();
    }
  });
  D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'hidden') backupToIDB(); });
  W.addEventListener('pagehide', function () { backupToIDB(); });

  var pend = false;
  function onRender() {
    if (pend) return;
    pend = true;
    (W.requestAnimationFrame || setTimeout)(function () {
      pend = false;
      try { decorateHomeWidgets(); } catch (_) {}
      try { setupCollapsibleFab(); } catch (_) {}
    });
  }
  function onBodyMut() {
    (W.requestAnimationFrame || setTimeout)(function () {
      try { enrichWordModal(); } catch (_) {}
      try { setupCollapsibleFab(); } catch (_) {}
    });
  }

  function start() {
    restoreFromIDBIfEmpty().then(function () { setTimeout(backupToIDB, 4000); });
    if (W.TGAT1RenderBus && W.TGAT1RenderBus.on) {
      W.TGAT1RenderBus.on(onRender);
      if (W.TGAT1RenderBus.onBody) W.TGAT1RenderBus.onBody(onBodyMut);
    }
    onRender();
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();

  W.TGAT1V60Labs = Object.freeze({
    openConfusables: openConfusables,
    startConfusableQuiz: startConfusableQuiz,
    openTransitions: openTransitions,
    startTransQuiz: startTransQuiz,
    startSkimming: startSkimmingDrill,
    startSpelling: startSpelling,
    checkSpelling: checkSpelling,
    nextSpelling: nextSpelling,
    editDist: editDist,
    openPredictor: openPredictor,
    computeTcasPrediction: computeTcasPrediction,
    exportReminderIcs: exportReminderIcs,
    dismissTabletGuide: dismissTabletGuide,
    backupToIDB: backupToIDB,
    storageStats: storageStats,
    answerLab: answerLab,
    nextLab: nextLab,
    toggleDayNight: toggleDayNight,
    useStreakFreeze: useStreakFreeze,
    cycleWeeklyTarget: cycleWeeklyTarget,
    setCustomExamDate: setCustomExamDate,
    stressHighlight: stressHighlight,
    confusables: CONFUSABLES,
    transitions: TRANSITIONS
  });
})(window, document);
