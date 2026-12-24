/* TGAT1 English Studio — Phase 3: Speaking 50% & Active Collocation 30-Day Pack
   Exposes window.TGAT1Speaking30D.
   Ships 10 Thai Response Decoder Rules + 120 exam-authentic items graded S -> A -> B -> C:
   - 12 complete 5-blank Long Conversations (60 items, L30-01..L30-12)
   - 36 Situational Prompts & Trap drills (9/tier, SIT30-01..SIT30-36)
   - 24 Active Conversational Collocations (6/tier, ACT30-01..ACT30-24)
   Zero inline on*= handlers, zero MutationObserver, zero window.alert. */
(function (root) {
  'use strict';
  var W = (typeof window !== 'undefined') ? window : (root || {});
  var TIER_ORDER = ['S', 'A', 'B', 'C'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ------------------------------------------------------------------ 1) 10 Golden Response Decoder Rules */
  var RESPONSE_DECODER_RULES = Object.freeze([
    {
      id: 'mind-trap', num: 1, title: 'กับดัก Would you mind...?',
      pattern: 'Would you mind + V-ing / if I + V.1/V.2?',
      trap: 'แปลว่า "คุณจะรังเกียจไหม..." จึงห้ามตอบ Yes เมื่อต้องการอนุญาต',
      fix: 'ถ้าอนุญาต/ยินดีช่วย ให้ตอบ "Not at all / No, go ahead / Of course not"',
      sampleQ: 'Would you mind if I opened the window?',
      rightReply: 'Not at all. Go right ahead.',
      wrongReply: 'Yes, please open it.',
      why: 'ตอบ Yes = รังเกียจ (ห้ามเปิด) ส่วน Not at all = ไม่รังเกียจเลย เปิดได้เลย'
    },
    {
      id: 'neg-q', num: 2, title: 'คำถามเชิงลบ (Haven’t you / Aren’t you)',
      pattern: 'Haven’t you / Didn’t you / Isn’t it...?',
      trap: 'คนไทยเผลอตอบ "Yes" แปลว่า "ใช่ ยังไม่ได้ทำ" ซึ่งเป็นตรรกะผิดในอังกฤษ',
      fix: 'ดูความจริงหลังคำตอบเสมอ: ทำแล้ว = Yes, I have / ยังไม่ได้ทำ = No, I haven’t',
      sampleQ: 'Haven’t you sent the slides to our teacher yet?',
      rightReply: 'No, I haven’t. I’ll send them in ten minutes.',
      wrongReply: 'Yes, I haven’t sent them yet.',
      why: 'ในภาษาอังกฤษ ถ้ายังไม่ทำต้องตอบ No คู่กริยาปฏิเสธเท่านั้น'
    },
    {
      id: 'polite-refusal', num: 3, title: 'ปฏิเสธอ้อมแบบสุภาพ (Indirect Refusal)',
      pattern: 'I’d love to, but... / I’m afraid... / take a rain check',
      trap: 'ข้อสอบแทบไม่ปฏิเสธตรงๆ ว่า "No, I don’t want to" เพราะเสียมารยาท',
      fix: 'จับคีย์เวิร์ดชี้เหตุผลหรือขอเลื่อน: tied up, a lot on my plate, rain check',
      sampleQ: 'Want to grab dinner after the lab class?',
      rightReply: 'I’d love to, but I have a lot on my plate tonight. Rain check?',
      wrongReply: 'No. I hate eating with classmates.',
      why: 'I’d love to, but... + ขอเลื่อน (rain check) คือสูตรปฏิเสธสุภาพยอดฮิตใน TGAT1'
    },
    {
      id: 'emphatic-agree', num: 4, title: 'เห็นด้วย 100% ที่หน้าตาเหมือนปฏิเสธ',
      pattern: 'I couldn’t agree more / Tell me about it! / You can say that again',
      trap: 'เห็นคำว่า "couldn’t" แล้วเผลอคิดว่าแปลว่าไม่เห็นด้วย',
      fix: 'แปลรวมว่า "เห็นด้วยสุดๆ / จริงที่สุด!" ใช้ย้ำว่าฝั่งเราเจอกันมาเหมือนกัน',
      sampleQ: 'Traffic near the station is getting worse every week.',
      rightReply: 'Tell me about it! It took me an hour yesterday.',
      wrongReply: 'Okay, I will tell you about traffic.',
      why: 'Tell me about it เป็นสำนวนเห็นด้วยและร่วมบ่น ไม่ได้สั่งให้เล่าจริงๆ'
    },
    {
      id: 'wh-eliminator', num: 5, title: 'กฎ 2 วิ ตัด Yes/No เมื่อขึ้นต้น WH-',
      pattern: 'Where / When / Why / What / Who / How + aux + S?',
      trap: 'เสียเวลาอ่านช้อยส์ที่ขึ้นต้น Yes/No ในคำถาม WH- ที่ถามข้อมูลเฉพาะ',
      fix: 'ตัด Yes/No ทิ้งทันที (ยกเว้น How about / What about ที่ใช้ชวนหรือเสนอ)',
      sampleQ: 'Where did you leave the printed handouts?',
      rightReply: 'On the desk next to the printer.',
      wrongReply: 'Yes, I printed them this morning.',
      why: 'Where ถามสถานที่ จึงต้องตอบตำแหน่ง ไม่ใช่ตอบ Yes/No'
    },
    {
      id: 'offer-vs-request', num: 6, title: 'แยกประโยคเสนอช่วย vs ขอให้ช่วย',
      pattern: 'Shall I / Would you like (เสนอ) vs Could you / Can you (ขอ)',
      trap: 'สับสนระหว่าง "ให้ฉันช่วยไหม" กับ "คุณช่วยฉันหน่อยได้ไหม"',
      fix: 'ถูกเสนอช่วยตอบ "That’s very kind of you / Yes, please" · ถูกขอช่วยตอบ "Sure, happy to"',
      sampleQ: 'Shall I carry those heavy boxes up to the third floor?',
      rightReply: 'Yes, please. That’s really kind of you.',
      wrongReply: 'Sure, I’ll carry them for you.',
      why: 'Shall I = ฉันขอเสนอทำ ให้รับความช่วยเหลือ ไม่ใช่เสนอทำกลับแบบเดียวกัน'
    },
    {
      id: 'news-reaction', num: 7, title: 'รับลูกข่าวดี vs ข่าวร้ายให้ถูกอารมณ์',
      pattern: 'I passed! / My laptop crashed / I missed the flight',
      trap: 'เลือกช้อยส์ที่พูดลอยๆ ไม่เห็นใจ หรือดีใจผิดจังหวะ',
      fix: 'ข่าวร้ายใช้ What a shame / That’s too bad · ข่าวดีใช้ Good for you / You nailed it',
      sampleQ: 'My phone fell in the pool and stopped working right before the trip.',
      rightReply: 'Oh no, what a shame! Do you have a backup phone?',
      wrongReply: 'Good for you! Have a great trip.',
      why: 'What a shame / That’s too bad ใช้แสดงความเสียใจและเห็นใจเรื่องโชคร้าย'
    },
    {
      id: 'sarcasm-understate', num: 8, title: 'จับน้ำเสียงแฝง ประชดเบาๆ & เตือนสติ',
      pattern: 'Easier said than done / Don’t hold your breath / Big deal',
      trap: 'แปลทีละคำตรงตัวจนพลาดอารมณ์ไม่เชื่อหรือประชดเล็กๆ ของผู้พูด',
      fix: 'Easier said than done = พูดง่ายทำยาก · Don’t hold your breath = อย่าไปคาดหวังมาก',
      sampleQ: 'I’ll just memorize 500 words tonight and ace tomorrow’s quiz.',
      rightReply: 'That’s easier said than done. Maybe focus on the key ones.',
      wrongReply: 'Great, speaking is easier than reading.',
      why: 'Easier said than done เตือนอย่างสุภาพว่าแผนนั้นทำจริงยากกว่าที่พูด'
    },
    {
      id: 'long-after-clue', num: 9, title: 'สูตรแกะ Long Conversation 4–5 ช่องว่าง',
      pattern: 'A: (n) ____ → B: [คำตอบของ B คือเบาะแสเฉลย!]',
      trap: 'เลือกคำตอบจากความรู้สึกส่วนตัว โดยไม่อ่านประโยคถัดจากช่องว่าง',
      fix: 'อ่านประโยคถัดไป 1–2 บรรทัดก่อนเสมอ เช่น ถ้า B ตอบเวลา A ต้องถาม When/What time',
      sampleQ: 'A: (3) ____  B: Usually around 10 a.m., right after the morning stand-up.',
      rightReply: 'What time is the meeting starting tomorrow?',
      wrongReply: 'Who invited the marketing team?',
      why: 'คำตอบ "around 10 a.m." บังคับว่าช่องก่อนหน้าต้องถามเวลา ไม่ใช่ถามบุคคล'
    },
    {
      id: 'copy-word-trap', num: 10, title: 'กับดักคำซ้ำ & คำพ้องเสียงใน Q–R',
      pattern: 'โจทย์มี "book" ช้อยส์ลวงก็มี "book" แต่คนละความหมาย',
      trap: 'รีบจิ้มข้อที่มีคำเดียวกับโจทย์เพราะคุ้นตาที่สุด',
      fix: 'เช็กความหมายทั้งประโยคเสมอ โดยเฉพาะคำหลายความหมาย (book, bank, check, run)',
      sampleQ: 'Did you book the conference room for Friday?',
      rightReply: 'Yes, I reserved Room 4B from two to four.',
      wrongReply: 'No, I haven’t finished reading that book.',
      why: 'book (v.) = จองห้อง ดังนั้นคำตอบใช้คำพ้องความหมาย reserved แทนคำซ้ำ'
    }
  ]);

  /* ------------------------------------------------------------------ 2) 12 Complete 5-Blank Long Dialogues (60 Qs) */
  var LONG_DIALOGUES = Object.freeze([
    {
      id: 'L30-01', title: 'Campus Library Group Slides', setting: 'ห้องสมุดมหาวิทยาลัย',
      register: 'กันเอง / เพื่อนร่วมกลุ่ม', tier: 'S', dayTarget: 2, diff: 1,
      script:
        'Nida: Hey, Mark! Have you started working on our history slides?\n' +
        'Mark: (1) ____ I just finished collecting the photos this morning.\n' +
        'Nida: Great! (2) ____\n' +
        'Mark: Sure. Let’s meet at the second-floor study room after lunch.\n' +
        'Nida: (3) ____ I have a lab quiz until 1:30.\n' +
        'Mark: No problem at all. (4) ____\n' +
        'Nida: Two o’clock works perfectly. (5) ____\n' +
        'Mark: Please bring your laptop too, so we can edit faster.',
      blanks: [
        { id: 'L30-01-Q1', blankNo: 1, prompt: 'Choose the best reply for blank (1).',
          opts: ['Not quite yet, actually.', 'Yes, we passed the exam.', 'The library closes at nine.', 'No, I lost my bus ticket.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "I just finished collecting the photos this morning." → ยังไม่ได้เริ่มทำสไลด์ เพิ่งรวบรวมรูปเสร็จ',
          hint: 'ดูประโยคหลังช่องว่าทำเสร็จถึงขั้นไหนแล้ว',
          why: 'Mark เพิ่งรวบรวมรูปเสร็จ จึงตอบว่ายังไม่เริ่มดีนัก (Not quite yet, actually.)' },
        { id: 'L30-01-Q2', blankNo: 2, prompt: 'Choose the best reply for blank (2).',
          opts: ['Can we put the slides together today?', 'Where did you buy that coffee?', 'Did the teacher cancel history?', 'Why is the room so cold?'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Sure. Let’s meet at the second-floor study room after lunch." → ตอบรับนัดรวมงาน',
          hint: 'ดูคำตอบของ Mark ที่บอกว่า "Sure. Let’s meet..."',
          why: 'Mark ตอบตกลงนัดเจอกันหลังเที่ยง ช่อง (2) จึงต้องเป็นการชวนทำสไลด์ด้วยกันวันนี้' },
        { id: 'L30-01-Q3', blankNo: 3, prompt: 'Choose the best reply for blank (3).',
          opts: ['Could we make it a bit later?', 'Let’s cancel the whole project.', 'I already ate lunch at noon.', 'That room has no windows.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "I have a lab quiz until 1:30." → ขอเลื่อนเวลาให้ช้าลงหน่อย',
          hint: 'Nida ติดสอบควิซแล็บถึงบ่ายโมงครึ่ง',
          why: 'เพราะติดสอบถึง 13:30 จึงขอเลื่อนเวลาออกไปอีกนิด (Could we make it a bit later?)' },
        { id: 'L30-01-Q4', blankNo: 4, prompt: 'Choose the best reply for blank (4).',
          opts: ['How about two o’clock instead?', 'Why didn’t you study harder?', 'You should skip the quiz then.', 'I forgot my student ID card.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Two o’clock works perfectly." → เสนอเวลาใหม่เป็นบ่ายสองโมง',
          hint: 'ประโยคถัดมา Nida ย้ำคำว่า "Two o’clock"',
          why: 'คำตอบ "Two o’clock works perfectly." บังคับว่าช่อง (4) ต้องเสนอเวลาบ่ายสองโมง' },
        { id: 'L30-01-Q5', blankNo: 5, prompt: 'Choose the best reply for blank (5).',
          opts: ['Should I bring anything else?', 'When is the next bus home?', 'Do you like history class?', 'Did you lock the front door?'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Please bring your laptop too..." → ถามว่าควรเอาอะไรไปเพิ่มไหม',
          hint: 'Mark ตอบให้เอาโน้ตบุ๊กไปด้วย',
          why: 'คำตอบเรื่องนำแล็ปท็อปไปด้วยสอดคล้องกับการถามว่าต้องเตรียมอะไรเพิ่มไหม' }
      ]
    },
    {
      id: 'L30-02', title: 'Dorm Air-Conditioner Repair Desk', setting: 'เคาน์เตอร์หอพักนักศึกษา',
      register: 'สุภาพ / บริการ', tier: 'S', dayTarget: 4, diff: 1,
      script:
        'Staff: Good afternoon. Dormitory maintenance desk. (1) ____\n' +
        'Beam: Hi, the air conditioner in Room 312 isn’t cooling at all.\n' +
        'Staff: I’m sorry about that. (2) ____\n' +
        'Beam: Yes, it started blowing warm air last night.\n' +
        'Staff: Got it. (3) ____\n' +
        'Beam: Tomorrow morning works fine. What time will they come?\n' +
        'Staff: (4) ____ Would you like us to knock before entering?\n' +
        'Beam: (5) ____ Thank you so much for the quick help.',
      blanks: [
        { id: 'L30-02-Q1', blankNo: 1, prompt: 'Choose the best reply for blank (1).',
          opts: ['How can I help you today?', 'Are you moving out tomorrow?', 'Did you pay the water bill?', 'Where is the laundry room?'], ans: 0,
          afterClue: 'ประโยคถัดไป: Beam แจ้งปัญหาแอร์ห้อง 312 ไม่เย็น',
          hint: 'ประโยคเปิดบทสนทนาของพนักงานเคาน์เตอร์ซ่อมบำรุง',
          why: 'พนักงานรับแจ้งซ่อมควรเปิดบทสนทนาด้วย "How can I help you today?"' },
        { id: 'L30-02-Q2', blankNo: 2, prompt: 'Choose the best reply for blank (2).',
          opts: ['Has it been making warm air since yesterday?', 'Did you turn off your phone?', 'Is the elevator broken too?', 'Would you like a new desk?'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Yes, it started blowing warm air last night."',
          hint: 'Beam ตอบ Yes พร้อมระบุว่าเริ่มเป่าลมร้อนตั้งแต่เมื่อคืน',
          why: 'คำถามต้องถามถึงอาการลมร้อนและเวลาที่เริ่มเป็น เพื่อให้เข้ากับคำตอบของ Beam' },
        { id: 'L30-02-Q3', blankNo: 3, prompt: 'Choose the best reply for blank (3).',
          opts: ['Can our technician stop by tomorrow morning?', 'Please fix the filter by yourself.', 'You can sleep in the lobby tonight.', 'The repair shop closed last year.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Tomorrow morning works fine."',
          hint: 'Beam ตกลงช่วงเวลาเช้าวันพรุ่งนี้',
          why: 'คำตอบ "Tomorrow morning works fine." ชี้ว่าพนักงานเสนอนัดช่างมาเช้าพรุ่งนี้' },
        { id: 'L30-02-Q4', blankNo: 4, prompt: 'Choose the best reply for blank (4).',
          opts: ['Around ten to eleven in the morning.', 'At the coffee shop downstairs.', 'Yes, the technician is friendly.', 'Because it rained last week.'], ans: 0,
          afterClue: 'ประโยคก่อนหน้าถามตรงๆ ว่า "What time will they come?"',
          hint: 'คำถามขึ้นต้น What time ให้ตัดคำตอบสถานที่และ Yes/No ทิ้ง',
          why: 'ถามเวลาช่างมา จึงต้องตอบช่วงเวลา "Around ten to eleven in the morning."' },
        { id: 'L30-02-Q5', blankNo: 5, prompt: 'Choose the best reply for blank (5).',
          opts: ['Yes, please. I appreciate it.', 'No, I never stay in my room.', 'Please throw my key away.', 'You shouldn’t knock on doors.'], ans: 0,
          afterClue: 'ประโยคก่อนหน้าถาม "Would you like us to knock before entering?" และ Beam ขอบคุณต่อ',
          hint: 'Beam ตอบรับอย่างสุภาพก่อนกล่าวขอบคุณ',
          why: 'การตอบรับ "Yes, please. I appreciate it." สุภาพและเข้ากับประโยคขอบคุณต่อท้าย' }
      ]
    },
    {
      id: 'L30-03', title: 'Cafe Part-Time Shift Swap', setting: 'ร้านกาแฟหน้ามหาวิทยาลัย',
      register: 'กันเอง / เพื่อนร่วมงาน', tier: 'S', dayTarget: 7, diff: 1,
      script:
        'Ploy: Hey, Jay. Do you have a minute to talk about Saturday’s schedule?\n' +
        'Jay: Sure! (1) ____\n' +
        'Ploy: My cousin is graduating, so I can’t take the afternoon shift.\n' +
        'Jay: Oh, congrats to your cousin! (2) ____\n' +
        'Ploy: Would you be able to cover from 1 to 6 p.m.?\n' +
        'Jay: (3) ____ I’m actually free that afternoon.\n' +
        'Ploy: You’re a lifesaver! (4) ____\n' +
        'Jay: Taking next Sunday morning would really help me out.\n' +
        'Ploy: (5) ____ I’ll tell the manager right away.',
      blanks: [
        { id: 'L30-03-Q1', blankNo: 1, prompt: 'Choose the best reply for blank (1).',
          opts: ['What’s up?', 'I’m going home now.', 'The milk expired today.', 'No, I don’t drink tea.'], ans: 0,
          afterClue: 'ประโยคถัดไป: Ploy อธิบายปัญหาว่าติดงานรับปริญญาญาติวันเสาร์',
          hint: 'Jay ตกลงคุยแล้ว จึงถามว่ามีเรื่องอะไร',
          why: 'What’s up? เป็นการเปิดให้เพื่อนเล่าเรื่องอย่างเป็นธรรมชาติในหมู่เพื่อนร่วมงาน' },
        { id: 'L30-03-Q2', blankNo: 2, prompt: 'Choose the best reply for blank (2).',
          opts: ['Do you want to swap shifts with me?', 'Did you buy a new apron?', 'Who closed the register yesterday?', 'Is the espresso machine loud?'], ans: 0,
          afterClue: 'ประโยคถัดไป: Ploy ถามเจาะจงว่า "Would you be able to cover from 1 to 6 p.m.?"',
          hint: 'Jay จับเจตนาได้แล้วว่าเพื่อนจะขอแลกกะ',
          why: 'การถามนำว่าอยากแลกกะกันไหมเชื่อมเข้าสู่การขอช่วงเวลา 13:00–18:00 ได้พอดี' },
        { id: 'L30-03-Q3', blankNo: 3, prompt: 'Choose the best reply for blank (3).',
          opts: ['I think I can do that.', 'Sorry, I’m flying to Japan.', 'No, I hate working here.', 'I never work on weekends.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "I’m actually free that afternoon." → Jay ว่างช่วงนั้นพอดี',
          hint: 'ดูประโยคหลังช่องว่า Jay ว่างหรือติดธุระ',
          why: 'Jay บอกว่าว่างบ่ายวันเสาร์ จึงต้องตอบรับว่าช่วยแทนได้ (I think I can do that.)' },
        { id: 'L30-03-Q4', blankNo: 4, prompt: 'Choose the best reply for blank (4).',
          opts: ['Which shift can I take for you in return?', 'Why are you always late?', 'Where is the manager’s jacket?', 'Can I borrow your umbrella?'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Taking next Sunday morning would really help me out."',
          hint: 'Jay เสนอกะเช้าวันอาทิตย์หน้าเพื่อให้ Ploy ช่วยคืน',
          why: 'Ploy เสนอทำกะแทนคืนให้ จึงถามว่าจะให้ช่วยเข้ากะไหนกลับ' },
        { id: 'L30-03-Q5', blankNo: 5, prompt: 'Choose the best reply for blank (5).',
          opts: ['It’s a deal!', 'Forget about it.', 'I changed my mind.', 'That’s too expensive.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "I’ll tell the manager right away." → ตกลงเรียบร้อยแล้ว',
          hint: 'ทั้งคู่สรุปแลกกะกันลงตัวแล้ว',
          why: 'It’s a deal! แปลว่า ตกลงตามนี้เลย เข้ากับประโยคที่จะไปแจ้งผู้จัดการทันที' }
      ]
    },
    {
      id: 'L30-04', title: 'Campus Clinic & Pharmacy Advice', setting: 'คลินิกประจำมหาวิทยาลัย',
      register: 'สุภาพ / กึ่งทางการ', tier: 'A', dayTarget: 8, diff: 1,
      script:
        'Nurse: Hello, please have a seat. (1) ____\n' +
        'Tae: I’ve had a sore throat and a mild fever since yesterday.\n' +
        'Nurse: Let me check your temperature. (2) ____\n' +
        'Tae: No, I haven’t taken anything yet.\n' +
        'Nurse: Okay, it’s 37.8 degrees. (3) ____\n' +
        'Tae: I’m not allergic to any medicine.\n' +
        'Nurse: Good. Take these tablets after meals twice a day. (4) ____\n' +
        'Tae: Thanks. (5) ____\n' +
        'Nurse: Yes, I’ll sign a medical note for today’s afternoon class.',
      blanks: [
        { id: 'L30-04-Q1', blankNo: 1, prompt: 'Choose the best reply for blank (1).',
          opts: ['What seems to be the problem?', 'Where is your bicycle parked?', 'How many credits are you taking?', 'When does the gym open?'], ans: 0,
          afterClue: 'ประโยคถัดไป: Tae บอกอาการเจ็บคอและมีไข้ต่ำๆ',
          hint: 'คำถามยอดฮิตของแพทย์/พยาบาลเพื่อถามอาการ',
          why: 'What seems to be the problem? เป็นสำนวนถามอาการผู้ป่วยมาตรฐาน' },
        { id: 'L30-04-Q2', blankNo: 2, prompt: 'Choose the best reply for blank (2).',
          opts: ['Have you taken any medicine so far?', 'Did you finish your essay?', 'Can you run ten kilometers?', 'Are you living off campus?'], ans: 0,
          afterClue: 'ประโยคถัดไป: "No, I haven’t taken anything yet."',
          hint: 'สังเกตโครงสร้างคำตอบ "No, I haven’t taken..."',
          why: 'คำตอบใช้ present perfect (haven’t taken) ช่อง (2) จึงถามว่ากินยาอะไรไปหรือยัง' },
        { id: 'L30-04-Q3', blankNo: 3, prompt: 'Choose the best reply for blank (3).',
          opts: ['Do you have any drug allergies?', 'Do you prefer iced tea or juice?', 'Who drove you to school today?', 'Have you read this magazine?'], ans: 0,
          afterClue: 'ประโยคถัดไป: "I’m not allergic to any medicine."',
          hint: 'Tae ตอบเรื่องไม่แพ้ยาชนิดใด',
          why: 'พยาบาลต้องเช็กประวัติการแพ้ยาก่อนจ่ายยาเสมอ' },
        { id: 'L30-04-Q4', blankNo: 4, prompt: 'Choose the best reply for blank (4).',
          opts: ['And make sure to drink plenty of warm water.', 'Make sure to skip breakfast tomorrow.', 'Don’t sleep for more than two hours.', 'You should jog under the midday sun.'], ans: 0,
          afterClue: 'เป็นคำแนะนำการดูแลตัวเองคู่กับการกินยาหลังอาหาร',
          hint: 'เลือกคำแนะนำสุขภาพที่สมเหตุสมผลสำหรับคนเจ็บคอมีไข้',
          why: 'คนเจ็บคอและมีไข้ควรดื่มน้ำอุ่นให้เพียงพอ' },
        { id: 'L30-04-Q5', blankNo: 5, prompt: 'Choose the best reply for blank (5).',
          opts: ['Could I get a medical note for my professor?', 'Can I borrow your stethoscope?', 'Is there a discount on textbooks?', 'Should I buy concert tickets now?'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Yes, I’ll sign a medical note for today’s afternoon class."',
          hint: 'ดูคำว่า "medical note" ในประโยคตอบกลับของพยาบาล',
          why: 'Tae ขอใบรับรองแพทย์ไปแจ้งอาจารย์ประจำวิชาตอนบ่าย' }
      ]
    },
    {
      id: 'L30-05', title: 'Airport Gate Change & Delayed Luggage', setting: 'สนามบินสุวรรณภูมิ',
      register: 'สุภาพ / การเดินทาง', tier: 'A', dayTarget: 11, diff: 2,
      script:
        'Passenger: Excuse me, is Flight TG204 still leaving from Gate B5?\n' +
        'Agent: (1) ____ It was moved to Gate C2 ten minutes ago.\n' +
        'Passenger: Oh, thank goodness I asked! (2) ____\n' +
        'Agent: Take the moving walkway straight ahead, then turn left. It’s about seven minutes on foot.\n' +
        'Passenger: Got it. (3) ____\n' +
        'Agent: Boarding starts at 4:20, so you still have plenty of time.\n' +
        'Passenger: That’s a relief. (4) ____\n' +
        'Agent: Your checked bag will automatically transfer to the new gate.\n' +
        'Passenger: (5) ____ Have a nice afternoon!',
      blanks: [
        { id: 'L30-05-Q1', blankNo: 1, prompt: 'Choose the best reply for blank (1).',
          opts: ['I’m afraid there’s been a gate change.', 'Yes, it already landed yesterday.', 'That gate sells great snacks.', 'No, I didn’t book a window seat.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "It was moved to Gate C2 ten minutes ago."',
          hint: 'ผู้โดยสารต้องเดินไปอีกเกตหนึ่ง',
          why: 'แจ้งอย่างสุภาพว่ามีการเปลี่ยนประตูขึ้นเครื่อง (I’m afraid there’s been a gate change.)' },
        { id: 'L30-05-Q2', blankNo: 2, prompt: 'Choose the best reply for blank (2).',
          opts: ['How do I get to Gate C2 from here?', 'Why is the airport coffee pricey?', 'Where can I buy a suitcase?', 'Can I change my seat to business?'], ans: 0,
          afterClue: 'ประโยคถัดไป: เจ้าหน้าที่บอกเส้นทางเดินตรงแล้วเลี้ยวซ้าย ใช้เวลา 7 นาที',
          hint: 'ดูคำตอบที่เป็นการบอกทิศทางและเวลาเดิน',
          why: 'ผู้โดยสารต้องถามทางเดินไป Gate C2' },
        { id: 'L30-05-Q3', blankNo: 3, prompt: 'Choose the best reply for blank (3).',
          opts: ['When does boarding begin?', 'Who is the pilot on this flight?', 'How long is the runway?', 'Is there a shower in the plane?'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Boarding starts at 4:20..."',
          hint: 'คำตอบระบุเวลาเริ่มขึ้นเครื่อง (Boarding)',
          why: 'คำตอบ "Boarding starts at 4:20" ตอบคำถามเรื่องเวลาเริ่มขึ้นเครื่องโดยตรง' },
        { id: 'L30-05-Q4', blankNo: 4, prompt: 'Choose the best reply for blank (4).',
          opts: ['What about my checked luggage?', 'Do I need a new passport photo?', 'Could you hold my coffee cup?', 'Is the Wi-Fi password on my hat?'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Your checked bag will automatically transfer to the new gate."',
          hint: 'สังเกตคำว่า "checked bag" ในคำตอบของเจ้าหน้าที่',
          why: 'ผู้โดยสารเป็นห่วงกระเป๋าที่โหลดใต้เครื่องไปแล้วว่าจะย้ายตามเกตใหม่ไหม' },
        { id: 'L30-05-Q5', blankNo: 5, prompt: 'Choose the best reply for blank (5).',
          opts: ['Awesome, thanks for your help.', 'I’ll complain to the police.', 'That sounds completely wrong.', 'You ruined my entire holiday.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Have a nice afternoon!" → จบการสนทนาอย่างเป็นมิตร',
          hint: 'เลือกคำขอบคุณสุภาพที่รับกับ Have a nice afternoon!',
          why: 'Awesome, thanks for your help. สอดคล้องกับโทนโล่งใจและจบการสนทนาได้ดี' }
      ]
    },
    {
      id: 'L30-06', title: 'Academic Advisor & Summer Internship', setting: 'ห้องอาจารย์ที่ปรึกษา',
      register: 'สุภาพ / ทางการ', tier: 'A', dayTarget: 14, diff: 2,
      script:
        'Advisor: Come on in, Mint. Thanks for dropping by on time.\n' +
        'Mint: Thank you for seeing me, Dr. Chen. (1) ____\n' +
        'Advisor: I’d be happy to write one. Which program are you applying for?\n' +
        'Mint: The summer media internship at Channel 9. (2) ____\n' +
        'Advisor: That’s a great fit. When is the submission deadline?\n' +
        'Mint: (3) ____ So there’s still a little over two weeks.\n' +
        'Advisor: Plenty of time. (4) ____\n' +
        'Mint: Sure, I’ll email you my résumé and transcript tonight.\n' +
        'Advisor: Perfect. (5) ____',
      blanks: [
        { id: 'L30-06-Q1', blankNo: 1, prompt: 'Choose the best reply for blank (1).',
          opts: ['I was wondering if you could write a recommendation letter.', 'Could you lend me your car keys?', 'Did you watch the match last night?', 'I’m here to complain about the cafeteria.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "I’d be happy to write one." → อาจารย์ยินดีเขียนจดหมายให้',
          hint: 'ใช้โครงสร้างขอความช่วยเหลือสุภาพกับอาจารย์',
          why: 'I was wondering if you could... เป็นรูปประโยคขอร้องที่สุภาพมากและตรงคำตอบ "write one"' },
        { id: 'L30-06-Q2', blankNo: 2, prompt: 'Choose the best reply for blank (2).',
          opts: ['I hope to gain hands-on editing experience.', 'I want to drop out of college.', 'They only sell ice cream there.', 'My camera broke three years ago.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "That’s a great fit." → อาจารย์เห็นด้วยว่าเหมาะกับตัว Mint',
          hint: 'อธิบายเหตุผลที่อยากสมัครฝึกงานสายสื่อ',
          why: 'การบอกเป้าหมายเรื่องฝึกตัดต่อจริงทำให้คำชม "That’s a great fit." มีเหตุผลรองรับ' },
        { id: 'L30-06-Q3', blankNo: 3, prompt: 'Choose the best reply for blank (3).',
          opts: ['It’s due on the fifteenth of next month.', 'It happened two summers ago.', 'The office is on the fourth floor.', 'Yes, it was quite difficult.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "So there’s still a little over two weeks."',
          hint: 'ต้องระบุวันครบกำหนดในอนาคต (due on...)',
          why: 'คำถาม When is the submission deadline? ต้องตอบวันที่ส่งในอนาคต' },
        { id: 'L30-06-Q4', blankNo: 4, prompt: 'Choose the best reply for blank (4).',
          opts: ['Could you send me your résumé and transcript?', 'Should we cancel your graduation?', 'Have you packed for winter camp?', 'Why didn’t you print a map?'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Sure, I’ll email you my résumé and transcript tonight."',
          hint: 'ดูเอกสาร 2 อย่างที่ Mint บอกว่าจะส่งให้คืนนี้',
          why: 'อาจารย์ขอประวัติส่วนตัว (résumé) และใบเกรด (transcript) เพื่อใช้เขียนจดหมายรับรอง' },
        { id: 'L30-06-Q5', blankNo: 5, prompt: 'Choose the best reply for blank (5).',
          opts: ['I’ll have the letter ready by next Friday.', 'Don’t bother submitting anything.', 'I’ve decided to delete your email.', 'Never ask me for help again.'], ans: 0,
          afterClue: 'เป็นประโยคปิดท้ายนัดรับจดหมายรับรองจากอาจารย์ที่ปรึกษา',
          hint: 'อาจารย์กำลังยืนยันช่วงเวลาที่จะเขียนจดหมายเสร็จ',
          why: 'I’ll have the letter ready by next Friday. ปิดท้ายอย่างสุภาพและชัดเจน' }
      ]
    },
    {
      id: 'L30-07', title: 'Marketing Team Budget & Tactful Disagreement', setting: 'ห้องประชุมทีมการตลาด',
      register: 'สุภาพ / ที่ทำงาน', tier: 'B', dayTarget: 17, diff: 2,
      script:
        'Leo: If we spend the whole budget on billboard ads, everyone in town will see our brand.\n' +
        'Grace: (1) ____ However, our target buyers are mostly college students online.\n' +
        'Leo: Fair point. (2) ____\n' +
        'Grace: I’d suggest putting 60 percent into short video ads and keeping 40 percent for pop-up events.\n' +
        'Leo: (3) ____ We actually saw strong engagement at last year’s campus fair.\n' +
        'Grace: Exactly. (4) ____\n' +
        'Leo: Good call. Let’s check with finance before Friday.\n' +
        'Grace: (5) ____',
      blanks: [
        { id: 'L30-07-Q1', blankNo: 1, prompt: 'Choose the best reply for blank (1).',
          opts: ['I see what you mean.', 'That idea is completely stupid.', 'I never go outside anyway.', 'You shouldn’t talk in meetings.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "However, our target buyers are mostly college students online." → เห็นแย้งอย่างสุภาพ',
          hint: 'สูตรแย้งในที่ประชุม: ยอมรับมุมมองอีกฝ่ายก่อน แล้วค่อยตามด้วย However',
          why: 'I see what you mean. + However เป็นวิธีแสดงความเห็นต่างอย่างมืออาชีพ' },
        { id: 'L30-07-Q2', blankNo: 2, prompt: 'Choose the best reply for blank (2).',
          opts: ['What would you recommend instead?', 'Why are billboards so colorful?', 'Did finance forget our lunch?', 'Who turned off the projector?'], ans: 0,
          afterClue: 'ประโยคถัดไป: Grace เสนอสัดส่วนงบ 60% วิดีโอสั้น + 40% อีเวนต์',
          hint: 'Leo ยอมรับเหตุผล ("Fair point.") แล้วขอข้อเสนอทางเลือก',
          why: 'What would you recommend instead? เปิดทางให้ Grace เสนอแผนแบ่งงบ' },
        { id: 'L30-07-Q3', blankNo: 3, prompt: 'Choose the best reply for blank (3).',
          opts: ['That sounds like a balanced approach.', 'I refuse to read any numbers.', 'Students never watch videos online.', 'Let’s cancel the whole campaign.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "We actually saw strong engagement at last year’s campus fair." → Leo เห็นด้วย',
          hint: 'Leo เสริมหลักฐานสนับสนุนแผน pop-up events',
          why: 'Leo ชื่นชมว่าแผนนี้สมดุลดี (balanced approach) ก่อนยกตัวอย่างผลปีก่อน' },
        { id: 'L30-07-Q4', blankNo: 4, prompt: 'Choose the best reply for blank (4).',
          opts: ['We should also keep a small buffer for unexpected costs.', 'Let’s spend the money twice today.', 'No one checks the budget anyway.', 'We should print fewer posters next year.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Good call. Let’s check with finance before Friday."',
          hint: 'Leo บอกให้ไปเช็กกับฝ่ายการเงิน แปลว่า Grace เสนอเรื่องงบสำรอง/ค่าใช้จ่าย',
          why: 'การกันงบเผื่อค่าใช้จ่ายไม่คาดคิดเชื่อมตรงกับการตรวจกับฝ่ายการเงิน' },
        { id: 'L30-07-Q5', blankNo: 5, prompt: 'Choose the best reply for blank (5).',
          opts: ['I’ll draft the revised proposal right after this meeting.', 'I forgot where the finance floor is.', 'Please ignore everything we just discussed.', 'No, Friday is too early in the month.'], ans: 0,
          afterClue: 'จบการประชุมด้วยการแบ่งงานทำต่ออย่างเป็นมืออาชีพ',
          hint: 'เลือกการรับลูกและลงมือทำตามแผนที่ตกลงกัน',
          why: 'การอาสาร่างข้อเสนอฉบับปรับปรุงทันทีหลังประชุมเป็นมารยาทการทำงานที่สมบูรณ์' }
      ]
    },
    {
      id: 'L30-08', title: 'IT Helpdesk & Lost Cloud Draft Recovery', setting: 'ฝ่ายสนับสนุนไอที',
      register: 'สุภาพ / แก้ปัญหาเฉพาะหน้า', tier: 'B', dayTarget: 20, diff: 2,
      script:
        'Ben: Hi, IT support? I’m freaking out—my thesis draft just vanished from the cloud drive!\n' +
        'Tech: (1) ____ Let’s see what happened and check if we can restore it.\n' +
        'Ben: The browser froze, and when I refreshed, the folder was empty.\n' +
        'Tech: (2) ____\n' +
        'Ben: Oh, wait—I see a tiny icon that says "Version History."\n' +
        'Tech: (3) ____ Click on the copy saved ten minutes before the crash.\n' +
        'Ben: It’s all there! I thought I’d lost three days of work.\n' +
        'Tech: (4) ____ Now, let’s turn on auto-backup to prevent this next time.\n' +
        'Ben: (5) ____ Thank you for saving my week!',
      blanks: [
        { id: 'L30-08-Q1', blankNo: 1, prompt: 'Choose the best reply for blank (1).',
          opts: ['Take a deep breath—we’ll sort this out.', 'You shouldn’t have written a thesis.', 'Too bad, nothing can ever be saved.', 'Call me again after graduation.'], ans: 0,
          afterClue: 'Ben กำลังตื่นตระหนก ("I’m freaking out") ช่างไอทีจึงช่วยปลอบให้ใจเย็นก่อนแก้ปัญหา',
          hint: 'หาประโยคที่ลดความตื่นตระหนกและพร้อมช่วยเหลือ',
          why: 'Take a deep breath—we’ll sort this out. ปลอบให้เย็นลงอย่างมืออาชีพ' },
        { id: 'L30-08-Q2', blankNo: 2, prompt: 'Choose the best reply for blank (2).',
          opts: ['Could you check the Trash bin or Version History tab?', 'Have you tried turning up the speakers?', 'Did you change your desktop wallpaper?', 'Is your keyboard plugged in tightly?'], ans: 0,
          afterClue: 'ประโยคถัดไป: Ben บอกว่าเจอไอคอน "Version History"',
          hint: 'ประโยคถัดไปอ้างถึง "Version History" ตรงๆ',
          why: 'ช่างแนะนำให้เช็กถังขยะหรือประวัติเวอร์ชัน (Version History) ทำให้ Ben สังเกตเห็น' },
        { id: 'L30-08-Q3', blankNo: 3, prompt: 'Choose the best reply for blank (3).',
          opts: ['Spot on! That’s exactly what we need.', 'Never click anything in that menu.', 'Ignore it and restart the Wi-Fi.', 'Delete the entire folder right now.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Click on the copy saved ten minutes before the crash."',
          hint: 'Ben หาเจอถูกจุดแล้ว ช่างจึงยืนยันให้กดต่อ',
          why: 'Spot on! แปลว่า ถูกจุดเป๊ะเลย เหมาะกับการยืนยันขั้นตอนถัดไป' },
        { id: 'L30-08-Q4', blankNo: 4, prompt: 'Choose the best reply for blank (4).',
          opts: ['What a relief!', 'That’s a terrible mistake.', 'Better luck next semester.', 'I wouldn’t count on it.'], ans: 0,
          afterClue: 'Ben เพิ่งกู้ไฟล์งาน 3 วันกลับมาได้ครบทั้งไฟล์',
          hint: 'เลือกคำอุทานแสดงความโล่งใจที่แก้ปัญหาสำเร็จ',
          why: 'What a relief! = โล่งอกไปที! เหมาะกับจังหวะกู้ไฟล์สำคัญได้สำเร็จ' },
        { id: 'L30-08-Q5', blankNo: 5, prompt: 'Choose the best reply for blank (5).',
          opts: ['Yes, please walk me through how to set it up.', 'No, I enjoy losing files every day.', 'Wait, what does auto-backup break?', 'I’d rather erase my hard drive.'], ans: 0,
          afterClue: 'ช่างเสนอเปิด auto-backup เพื่อกันพลาดครั้งหน้า',
          why: 'walk me through = ช่วยสอนทีละขั้นตอน เป็นสำนวนที่สุภาพและเป็นธรรมชาติ' }
      ]
    },
    {
      id: 'L30-09', title: 'Student Eco-Fair Zero-Waste Booth', setting: 'งานนิทรรศการรักษ์โลกในมหาวิทยาลัย',
      register: 'กึ่งทางการ / โครงการนักศึกษา', tier: 'B', dayTarget: 22, diff: 2,
      script:
        'Aom: Our zero-waste booth opens on Saturday, and we’re still short of reusable cups.\n' +
        'Dan: (1) ____ We could ask the student café to lend us a hundred.\n' +
        'Aom: That’s brilliant. (2) ____\n' +
        'Dan: Sure, I’ll drop by their counter after my afternoon seminar.\n' +
        'Aom: (3) ____ We also need someone to explain the compost demo.\n' +
        'Dan: I’ve done it before, so I can handle that—as long as someone covers registration.\n' +
        'Aom: (4) ____ I’ll put myself on the sign-in sheet.\n' +
        'Dan: Then we’re all set. (5) ____',
      blanks: [
        { id: 'L30-09-Q1', blankNo: 1, prompt: 'Choose the best reply for blank (1).',
          opts: ['I have an idea.', 'Let’s cancel the eco-fair.', 'Plastic cups are actually fine.', 'I never drink water anyway.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "We could ask the student café to lend us a hundred."',
          hint: 'Dan กำลังจะเสนอทางออกของปัญหา',
          why: 'I have an idea. เกริ่นนำข้อเสนอเรื่องขอยืมแก้วจากร้านกาแฟนักศึกษา' },
        { id: 'L30-09-Q2', blankNo: 2, prompt: 'Choose the best reply for blank (2).',
          opts: ['Would you mind reaching out to them?', 'Did you throw away the old cups?', 'Why is the café closed today?', 'Do you like sweet drinks?'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Sure, I’ll drop by their counter after my afternoon seminar."',
          hint: 'Aom ขอให้ Dan ช่วยติดต่อร้านให้หน่อย',
          why: 'reach out to = ติดต่อประสานงาน ใช้โครงสร้าง Would you mind + V-ing ได้สุภาพ' },
        { id: 'L30-09-Q3', blankNo: 3, prompt: 'Choose the best reply for blank (3).',
          opts: ['While you’re at it, let’s check the sign-up roster.', 'On second thought, ignore the café.', 'I forgot where the campus is.', 'The fair was cancelled last year.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "We also need someone to explain the compost demo."',
          hint: 'เปลี่ยนประเด็นมาดูตารางแบ่งหน้าที่คนดูแลจุดสาธิตปุ๋ยหมัก',
          why: 'While you’re at it... เชื่อมไปจัดการเรื่องตารางคนประจำบูธต่อได้ลื่นไหล' },
        { id: 'L30-09-Q4', blankNo: 4, prompt: 'Choose the best reply for blank (4).',
          opts: ['Count on me for registration.', 'No one should register at all.', 'Compost smells bad, so skip it.', 'I’d rather stay home on Saturday.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "I’ll put myself on the sign-in sheet."',
          hint: 'Aom รับหน้าที่โต๊ะลงทะเบียนเอง',
          why: 'Count on me = ไว้ใจฉันได้เลย ตรงกับการลงชื่อรับหน้าที่โต๊ะลงทะเบียน' },
        { id: 'L30-09-Q5', blankNo: 5, prompt: 'Choose the best reply for blank (5).',
          opts: ['Let’s touch base on Friday to confirm everything.', 'Don’t message me until next year.', 'There’s no need to wash the cups.', 'I hope nobody visits our booth.'], ans: 0,
          afterClue: 'ทั้งคู่จัดเตรียมงานลงตัวแล้ว ("Then we’re all set.")',
          hint: 'สำนวนอัปเดตงานสั้นๆ ก่อนวันจริง',
          why: 'touch base = แวะอัปเดต/คุยเช็กความคืบหน้า ใช้บ่อยมากในบทสนทนาทำงาน' }
      ]
    },
    {
      id: 'L30-10', title: 'Customer Service Refund De-escalation', setting: 'ฝ่ายบริการลูกค้าออนไลน์',
      register: 'ทางการ / แก้ความขัดแย้ง', tier: 'C', dayTarget: 27, diff: 3,
      script:
        'Caller: This is unacceptable! My parcel arrived broken, and I’ve been waiting on hold for twenty minutes.\n' +
        'Rep: (1) ____ I completely understand how frustrating that must be.\n' +
        'Caller: I need this jacket for a conference tomorrow. What are you going to do about it?\n' +
        'Rep: (2) ____ Could you share your order number so I can pull up the file?\n' +
        'Caller: It’s ZX-4409. And please don’t tell me I have to wait a whole week.\n' +
        'Rep: (3) ____ We can ship a replacement by express courier today at no extra charge.\n' +
        'Caller: That’s much better—provided it arrives before 9 a.m. tomorrow.\n' +
        'Rep: (4) ____ Otherwise, I’ll issue a full refund immediately.\n' +
        'Caller: Alright, that sounds fair. (5) ____',
      blanks: [
        { id: 'L30-10-Q1', blankNo: 1, prompt: 'Choose the best reply for blank (1).',
          opts: ['I sincerely apologize for the delay and the damaged item.', 'You should be more patient next time.', 'Our drivers never make mistakes like that.', 'Please call back when you calm down.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "I completely understand how frustrating that must be."',
          hint: 'หลักลดอารมณ์ลูกค้า: ขอโทษอย่างจริงใจ + แสดงความเห็นใจก่อนอธิบาย',
          why: 'การขอโทษตรงๆ อย่างสุภาพ (sincerely apologize) ช่วยลดความตึงเครียดได้ทันที' },
        { id: 'L30-10-Q2', blankNo: 2, prompt: 'Choose the best reply for blank (2).',
          opts: ['Let’s get this resolved right away.', 'It’s out of the question to help you.', 'Just buy another jacket somewhere else.', 'That sounds like a personal issue.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Could you share your order number so I can pull up the file?"',
          hint: 'แสดงความพร้อมที่จะแก้ปัญหาให้ลูกค้าเดี๋ยวนี้',
          why: 'Let’s get this resolved right away. แสดงความกระตือรือร้นและเป็นมืออาชีพ' },
        { id: 'L30-10-Q3', blankNo: 3, prompt: 'Choose the best reply for blank (3).',
          opts: ['You won’t have to wait that long.', 'Actually, it takes two full weeks.', 'We don’t ship replacements on weekdays.', 'That’s your fault for ordering late.'], ans: 0,
          afterClue: 'ประโยคถัดไป: พนักงานเสนอส่งด่วนพิเศษวันนี้ฟรีไม่มีค่าใช้จ่ายเพิ่ม',
          hint: 'ลูกค้าขออย่ารอเป็นสัปดาห์ พนักงานจึงยืนยันว่าจะส่งด่วนได้วันนี้',
          why: 'You won’t have to wait that long. รับประกันชัดเจนและเชื่อมสู่ข้อเสนอ express courier' },
        { id: 'L30-10-Q4', blankNo: 4, prompt: 'Choose the best reply for blank (4).',
          opts: ['I’ll personally flag it for morning priority delivery.', 'Don’t hold your breath on the courier.', 'I can’t promise anything will ever ship.', 'Why didn’t you order it last month?'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Otherwise, I’ll issue a full refund immediately."',
          hint: 'สังเกตคำว่า Otherwise (มิฉะนั้นจะคืนเงินเต็มจำนวน) แปลว่าข้างหน้าต้องรับปากดำเนินการเต็มที่',
          why: 'การติดตามงานจัดส่งช่วงเช้าเป็นพิเศษเชื่อมกับเงื่อนไขคืนเงินเต็มจำนวนหากพลาด' },
        { id: 'L30-10-Q5', blankNo: 5, prompt: 'Choose the best reply for blank (5).',
          opts: ['I appreciate you handling this so promptly.', 'This still proves you hate customers.', 'Please ignore my order number then.', 'I’ll hang up before you confirm.'], ans: 0,
          afterClue: 'ลูกค้ายอมรับข้อเสนอ ("Alright, that sounds fair.")',
          hint: 'โทนลูกค้าเปลี่ยนจากโกรธเป็นคลายความกังวลแล้ว',
          why: 'promptly = อย่างรวดเร็วทันใจ ตรงกับการที่พนักงานช่วยจัดการแก้ปัญหาได้ทันที' }
      ]
    },
    {
      id: 'L30-11', title: 'Psychology Survey Ethics & Peer Critique', setting: 'สัมมนาวิจัยจิตวิทยา',
      register: 'วิชาการ / วิพากษ์เชิงสร้างสรรค์', tier: 'C', dayTarget: 29, diff: 3,
      script:
        'Pim: I finished drafting our sleep-habit questionnaire. Any thoughts?\n' +
        'Owen: Overall, it’s very concise. (1) ____ Question 4 sounds a bit leading.\n' +
        'Pim: Oh, really? I wrote, "Why does late-night scrolling always ruin students’ focus?"\n' +
        'Owen: (2) ____ It assumes scrolling always has a negative effect.\n' +
        'Pim: Good catch. (3) ____\n' +
        'Owen: Something neutral, like "How do you think late-night phone use affects your focus?"\n' +
        'Pim: That’s far more objective. (4) ____\n' +
        'Owen: Agreed—and let’s add a consent note explaining the answers stay anonymous.\n' +
        'Pim: (5) ____ Let’s send it to the advisor tonight.',
      blanks: [
        { id: 'L30-11-Q1', blankNo: 1, prompt: 'Choose the best reply for blank (1).',
          opts: ['May I point out one minor concern?', 'This entire paper is worthless.', 'Let’s copy another team’s survey.', 'I didn’t actually read a single line.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "Question 4 sounds a bit leading." → วิพากษ์อย่างนุ่มนวล',
          hint: 'เลือกประโยคเปิดข้อเสนอแนะเชิงสร้างสรรค์ (constructive feedback)',
          why: 'May I point out one minor concern? เป็นท่าทีวิจารณ์งานเพื่อนที่สุภาพและไม่ทำร้ายน้ำใจ' },
        { id: 'L30-11-Q2', blankNo: 2, prompt: 'Choose the best reply for blank (2).',
          opts: ['Exactly—that phrasing could bias the respondents.', 'Yes, scrolling is definitely illegal.', 'That question isn’t even in English.', 'Actually, leading questions make data cleaner.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "It assumes scrolling always has a negative effect."',
          hint: 'คำถามชี้นำจะทำให้ข้อมูลวิจัยเกิดอคติ (bias)',
          why: 'phrasing could bias the respondents อธิบายข้อผิดพลาดของคำถามชี้นำได้ตรงจุด' },
        { id: 'L30-11-Q3', blankNo: 3, prompt: 'Choose the best reply for blank (3).',
          opts: ['How would you rephrase it?', 'Should we drop out of the seminar?', 'Can we delete all four pages?', 'Is the library open on Sunday?'], ans: 0,
          afterClue: 'ประโยคถัดไป: Owen ยกตัวอย่างประโยคใหม่ที่เป็นกลางขึ้น',
          hint: 'Pim ยอมรับข้อสังเกต ("Good catch.") แล้วขอคำแนะนำการเรียบเรียงใหม่',
          why: 'rephrase = เรียบเรียงถ้อยคำใหม่ เชื่อมตรงกับตัวอย่างประโยคที่เป็นกลางของ Owen' },
        { id: 'L30-11-Q4', blankNo: 4, prompt: 'Choose the best reply for blank (4).',
          opts: ['That gives participants room to share honest views.', 'It forces everyone to blame social media.', 'Now the survey sounds even more biased.', 'Nobody will understand what focus means.'], ans: 0,
          afterClue: 'Pim เพิ่งชมว่าประโยคใหม่ "far more objective" (เป็นกลางกว่ามาก)',
          hint: 'อธิบายข้อดีของคำถามที่เป็นกลาง',
          why: 'คำถามที่เป็นกลางเปิดพื้นที่ให้ผู้ตอบแสดงความคิดเห็นอย่างตรงไปตรงมา' },
        { id: 'L30-11-Q5', blankNo: 5, prompt: 'Choose the best reply for blank (5).',
          opts: ['That’s essential for ethics approval.', 'Anonymity shouldn’t matter to students.', 'Let’s publish everyone’s full names.', 'We can skip the consent form completely.'], ans: 0,
          afterClue: 'Owen เสนอใส่ใบยินยอมและยืนยันว่าไม่เปิดเผยชื่อ (anonymous)',
          why: 'จริยธรรมการวิจัย (ethics approval) ต้องมีข้อความยินยอมและการรักษาความลับผู้ตอบ' }
      ]
    },
    {
      id: 'L30-12', title: 'TCAS Portfolio Interview Morning Pep Talk', setting: 'หน้าห้องสัมภาษณ์มหาวิทยาลัย',
      register: 'กันเอง / ให้กำลังใจ', tier: 'C', dayTarget: 30, diff: 3,
      script:
        'Fah: My hands are shaking—I’m next in line for the interview panel!\n' +
        'Korn: (1) ____ You’ve prepared for this for months.\n' +
        'Fah: What if my mind goes completely blank on an unexpected question?\n' +
        'Korn: (2) ____ A short pause actually makes you sound thoughtful.\n' +
        'Fah: Good point. I just hope I don’t talk way too fast.\n' +
        'Korn: (3) ____ And remember, the interviewers want to get to know the real you.\n' +
        'Staff: Next candidate—Miss Fah, please come in.\n' +
        'Fah: (4) ____\n' +
        'Korn: (5) ____ I’ll wait right here with an iced coffee!',
      blanks: [
        { id: 'L30-12-Q1', blankNo: 1, prompt: 'Choose the best reply for blank (1).',
          opts: ['You’ve got this—just trust your preparation.', 'Don’t hold your breath on passing.', 'You really should panic even more.', 'Maybe run home before they call you.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "You’ve prepared for this for months." → เพื่อนช่วยเติมความมั่นใจ',
          hint: 'เลือกประโยคให้กำลังใจก่อนเข้าห้องสอบ',
          why: 'You’ve got this เป็นสำนวนให้กำลังใจยอดนิยมที่บอกว่า "เธอทำได้แน่นอน"' },
        { id: 'L30-12-Q2', blankNo: 2, prompt: 'Choose the best reply for blank (2).',
          opts: ['Pause, breathe, and ask for a moment to think.', 'Just guess loudly without listening.', 'Stare silently at the floor and leave.', 'Tell them the question is unfair.'], ans: 0,
          afterClue: 'ประโยคถัดไป: "A short pause actually makes you sound thoughtful."',
          hint: 'ดูคำว่า "A short pause" ในประโยคหลังช่อง',
          why: 'การหยุดหายใจสั้นๆ แล้วขอเวลาคิดแสดงถึงวุฒิภาวะและความรอบคอบ' },
        { id: 'L30-12-Q3', blankNo: 3, prompt: 'Choose the best reply for blank (3).',
          opts: ['Speak at a steady pace and keep eye contact.', 'Whisper as fast as you possibly can.', 'Avoid looking at any interviewer.', 'Read your portfolio word for word.'], ans: 0,
          afterClue: 'Fah เพิ่งกังวลว่า "I just hope I don’t talk way too fast."',
          hint: 'เลือกคำแนะนำที่แก้ปัญหาการพูดเร็วเกินไป',
          why: 'steady pace (จังหวะสม่ำเสมอ) + สบตา ตอบโจทย์เรื่องคุมความเร็วการพูด' },
        { id: 'L30-12-Q4', blankNo: 4, prompt: 'Choose the best reply for blank (4).',
          opts: ['Wish me luck—here goes nothing!', 'Let’s stay outside forever.', 'I’ve decided to withdraw my name.', 'See you at next year’s exam.'], ans: 0,
          afterClue: 'เจ้าหน้าที่เพิ่งเรียกชื่อ Fah เข้าห้องสัมภาษณ์',
          hint: 'สำนวนขอกำลังใจก่อนก้าวไปลุยเรื่องท้าทาย',
          why: 'Wish me luck—here goes nothing! ใช้พูดอย่างตื่นเต้นปนฮึกเหิมก่อนเข้าห้องสอบ' },
        { id: 'L30-12-Q5', blankNo: 5, prompt: 'Choose the best reply for blank (5).',
          opts: ['Break a leg! You’re going to nail it.', 'Actually, break your portfolio first.', 'Don’t bother coming out happy.', 'Easier said than done, honestly.'], ans: 0,
          afterClue: 'เพื่อนกำลังอวยพรก่อน Fah เดินเข้าห้องสัมภาษณ์',
          hint: 'ระวังสำนวน Break a leg! ที่แปลว่า โชคดีนะ ไม่ใช่ขอให้ขาหัก',
          why: 'Break a leg! = ขอให้โชคดี/ทำออกมาให้ปังสุดๆ เป็นสำนวนอวยพรออกสอบบ่อยมาก' }
      ]
    }
  ]);

  /* ------------------------------------------------------------------ 3) 36 Situational & Trap Items (9/tier) */
  var SITUATIONAL_ITEMS = Object.freeze([
    /* Tier S (Days 1–5, diff 1) */
    { id: 'SIT30-01', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.polite', subType: 'mind-trap', tier: 'S', dayTarget: 1, diff: 1, register: 'สุภาพ', tag: 'Speaking Trap · Would you mind',
      ctx: 'Situation: You are sitting beside a window on a hot bus. A passenger wants to open it.', stem: 'Passenger: “Would you mind if I opened the window?”',
      opts: ['Not at all. Go right ahead.', 'Yes, please open it now.', 'Yes, I don’t care at all.', 'No, you cannot open it.'], ans: 0,
      hint: 'อนุญาตให้ทำ → ตอบปฏิเสธ (Not at all / No)', why: 'Would you mind = รังเกียจไหม จึงต้องตอบ Not at all เมื่อยินดีให้เปิด' },
    { id: 'SIT30-02', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'offer-vs-request', tier: 'S', dayTarget: 1, diff: 1, register: 'สุภาพ', tag: 'Speaking · เสนอช่วย',
      ctx: 'Situation: Your classmate is carrying a heavy stack of books.', stem: 'You say: “Shall I help you carry some of those?” How does your classmate reply?',
      opts: ['Yes, please. That’s very kind of you.', 'Sure, I’ll carry them for you.', 'No, you should buy more books.', 'Where is the bookstore located?'], ans: 0,
      hint: 'Shall I...? เป็นการเสนอช่วย ไม่ใช่ขอร้อง', why: 'เมื่อถูกเสนอช่วย การตอบ Yes, please + ขอบคุณเป็นมารยาทที่เหมาะสม' },
    { id: 'SIT30-03', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'wh-eliminator', tier: 'S', dayTarget: 2, diff: 1, register: 'กันเอง', tag: 'Speaking · WH-Question',
      ctx: 'Situation: You cannot find your charger before class.', stem: 'You: “Where did you put my phone charger?”',
      opts: ['Right next to the lamp on your desk.', 'Yes, my phone is fully charged.', 'No, I didn’t buy a new charger.', 'Because it broke last Tuesday.'], ans: 0,
      hint: 'ขึ้นต้น Where → ตัด Yes/No ทิ้งใน 2 วิ', why: 'Where ถามสถานที่ จึงต้องตอบตำแหน่งที่วางสายชาร์จ' },
    { id: 'SIT30-04', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.polite', subType: 'apology', tier: 'S', dayTarget: 2, diff: 1, register: 'กันเอง', tag: 'Speaking · ตอบรับคำขอโทษ',
      ctx: 'Situation: Your friend accidentally spills a few drops of water on your notebook.', stem: 'Friend: “I’m so sorry! I didn’t see your notebook.”',
      opts: ['Don’t worry about it. It’s just water.', 'Good for you! Keep going.', 'You’re welcome. Anytime!', 'What a shame you bought it!'], ans: 0,
      hint: 'ตอบรับคำขอโทษเล็กน้อยด้วยน้ำเสียงใจเย็น', why: 'Don’t worry about it. ใช้ปลอบและให้อภัยเมื่อเกิดอุบัติเหตุเล็กน้อย' },
    { id: 'SIT30-05', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'news-reaction', tier: 'S', dayTarget: 3, diff: 1, register: 'กันเอง', tag: 'Speaking · รับลูกข่าวดี',
      ctx: 'Situation: Your best friend tells you she won a scholarship.', stem: 'Friend: “I finally got the scholarship I applied for!”',
      opts: ['Good for you! You totally deserved it.', 'What a shame! I’m sorry to hear that.', 'Never mind. It doesn’t matter.', 'Excuse me, could you repeat that price?'], ans: 0,
      hint: 'ข่าวดี → แสดงความยินดีและชื่นชม', why: 'Good for you! เป็นสำนวนแสดงความยินดีกับข่าวดีอย่างเป็นธรรมชาติ' },
    { id: 'SIT30-06', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.polite', subType: 'request', tier: 'S', dayTarget: 3, diff: 1, register: 'สุภาพ', tag: 'Speaking · ขอร้องอย่างสุภาพ',
      ctx: 'Situation: You are at a café and want the barista to explain the menu.', stem: 'Which is the most polite way to ask?',
      opts: ['Could you tell me what’s in the house special?', 'Tell me the menu right now.', 'You must read this list to me.', 'Give me whatever is free.'], ans: 0,
      hint: 'Could you...? สุภาพกว่าประโยคคำสั่งตรงๆ', why: 'การใช้ Could you เป็นคำขอร้องที่สุภาพและเหมาะสมกับพนักงานบริการ' },
    { id: 'SIT30-07', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'wh-eliminator', tier: 'S', dayTarget: 4, diff: 1, register: 'กันเอง', tag: 'Speaking · How about ชวน',
      ctx: 'Situation: It is Friday evening and you are hungry.', stem: 'Friend: “How about trying that new ramen place?”',
      opts: ['Sounds great! Let’s head there now.', 'By taking the skytrain twice.', 'About fifteen minutes ago.', 'Yes, ramen is made of noodles.'], ans: 0,
      hint: 'ระวัง! How about + V-ing เป็นการชวน ไม่ใช่ถามวิธีการ', why: 'Sounds great! ตอบรับคำชวนไปกินราเม็งได้อย่างเป็นธรรมชาติ' },
    { id: 'SIT30-08', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'news-reaction', tier: 'S', dayTarget: 4, diff: 1, register: 'กันเอง', tag: 'Speaking · รับลูกข่าวร้าย',
      ctx: 'Situation: Your classmate missed the last train home because of heavy rain.', stem: 'Classmate: “I just missed the last train and I’m soaked.”',
      opts: ['Oh no, that’s too bad! Do you need a ride?', 'Congratulations! You made it!', 'That’s hilarious—good job!', 'No problem, you’re welcome.'], ans: 0,
      hint: 'แสดงความเห็นใจ + เสนอความช่วยเหลือ', why: 'That’s too bad! แสดงความเสียใจกับเรื่องแย่ๆ ที่อีกฝ่ายเพิ่งเจอ' },
    { id: 'SIT30-09', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.polite', subType: 'thank', tier: 'S', dayTarget: 5, diff: 1, register: 'สุภาพ', tag: 'Speaking · ตอบรับคำขอบคุณ',
      ctx: 'Situation: A tourist thanks you for giving directions to the station.', stem: 'Tourist: “Thank you so much for your help!”',
      opts: ['My pleasure. Enjoy your stay!', 'I’m terribly sorry about that.', 'Not at all, I’m very busy.', 'Good luck on your exam!'], ans: 0,
      hint: 'ตอบรับคำขอบคุณด้วยความยินดี', why: 'My pleasure. ใช้ตอบรับคำขอบคุณอย่างสุภาพและอบอุ่น' },

    /* Tier A (Days 6–10, diff 1–2) */
    { id: 'SIT30-10', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.polite', subType: 'neg-q', tier: 'A', dayTarget: 6, diff: 1, register: 'กันเอง', tag: 'Speaking Trap · คำถามเชิงลบ',
      ctx: 'Situation: You still have not eaten lunch today.', stem: 'Friend: “Haven’t you had lunch yet?”',
      opts: ['No, I haven’t. I’ve been stuck in meetings.', 'Yes, I haven’t eaten anything yet.', 'No, I already ate two bowls.', 'Yes, I never eat lunch.'], ans: 0,
      hint: 'ยึดความจริง: ยังไม่กิน = No, I haven’t', why: 'ห้ามแปล "ใช่ ยังไม่กิน" แบบไทย ในอังกฤษยังไม่ทำต้องตอบ No คู่กริยาปฏิเสธ' },
    { id: 'SIT30-11', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'copy-word-trap', tier: 'A', dayTarget: 6, diff: 1, register: 'สุภาพ', tag: 'Speaking Trap · คำซ้ำหลายความหมาย',
      ctx: 'Situation: Your colleague asks about reserving a meeting room.', stem: 'Colleague: “Did you book the room for Thursday?”',
      opts: ['Yes, I reserved Room 3A for 2 p.m.', 'No, I haven’t read that book yet.', 'Yes, the bookstore opens at ten.', 'I left my notebook on the sofa.'], ans: 0,
      hint: 'book (v.) ในที่นี้แปลว่า จอง ไม่ใช่หนังสือ', why: 'คำตอบใช้คำพ้องความหมาย reserved แทนคำซ้ำ book ที่ใช้หลอก' },
    { id: 'SIT30-12', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.polite', subType: 'mind-trap', tier: 'A', dayTarget: 7, diff: 1, register: 'สุภาพ', tag: 'Speaking Trap · Would you mind',
      ctx: 'Situation: You are at the library and someone asks you to lower your voice.', stem: 'Student: “Would you mind keeping it down a little? I’m studying.”',
      opts: ['Of course not. Sorry about the noise.', 'Yes, I’ll be quiet right now.', 'No, I’ll talk even louder.', 'Yes, this book is very quiet.'], ans: 0,
      hint: 'ยอมลดเสียงให้ → ตอบ Of course not / Not at all + ขอโทษ', why: 'Of course not = ไม่รังเกียจเลย พร้อมขอโทษและลดเสียงทันที' },
    { id: 'SIT30-13', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'polite-refusal', tier: 'A', dayTarget: 7, diff: 1, register: 'กันเอง', tag: 'Speaking · ปฏิเสธอ้อมสุภาพ',
      ctx: 'Situation: Your friend invites you to a movie, but you have to finish a report tonight.', stem: 'Friend: “Are you free to catch a movie tonight?”',
      opts: ['I’d love to, but I have a report due tomorrow.', 'No, I never want to see you again.', 'Yes, I’m too busy to come.', 'Movies are terrible anyway.'], ans: 0,
      hint: 'I’d love to, but... + บอกเหตุผลจริงอย่างสุภาพ', why: 'สูตรปฏิเสธสุภาพต้องขอบคุณ/แสดงความสนใจก่อน แล้วตามด้วยข้อจำกัด' },
    { id: 'SIT30-14', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'emphatic-agree', tier: 'A', dayTarget: 8, diff: 2, register: 'กันเอง', tag: 'Speaking Trap · เห็นด้วย 100%',
      ctx: 'Situation: Both of you waited forty minutes for the campus shuttle.', stem: 'Friend: “This shuttle service is getting slower every day.”',
      opts: ['Tell me about it! I nearly missed my quiz.', 'Okay, I will tell you a story about buses.', 'No, I prefer driving slowly.', 'You’re welcome to wait outside.'], ans: 0,
      hint: 'Tell me about it! = จริงที่สุด / เห็นด้วยสุดๆ', why: 'เป็นสำนวนร่วมเห็นด้วย ไม่ใช่คำสั่งให้เล่าเรื่องเพิ่ม' },
    { id: 'SIT30-15', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.polite', subType: 'restaurant', tier: 'A', dayTarget: 8, diff: 2, register: 'สุภาพ', tag: 'Speaking · บริการร้านอาหาร',
      ctx: 'Situation: You ordered no peanuts because of an allergy, but your dish has peanuts on top.', stem: 'How should you tell the waiter politely?',
      opts: ['Excuse me, I asked for no peanuts. Could you replace this?', 'Hey, take this garbage back right now!', 'I’m eating it anyway so I can sue you.', 'Do you like peanuts on your salad?'], ans: 0,
      hint: 'ใช้ Excuse me + บอกปัญหาตรงไปตรงมา + Could you...?', why: 'การแจ้งอย่างสุภาพและระบุความต้องการชัดเจนได้ผลดีที่สุดในบริบทบริการ' },
    { id: 'SIT30-16', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'neg-q', tier: 'A', dayTarget: 9, diff: 2, register: 'กันเอง', tag: 'Speaking Trap · คำถามเชิงลบ',
      ctx: 'Situation: You really DID attend the workshop yesterday.', stem: 'Classmate: “Didn’t you go to the English workshop yesterday?”',
      opts: ['Yes, I did. It was super useful.', 'No, I went with my roommate.', 'Yes, I stayed home all day.', 'No, I didn’t forget my jacket.'], ans: 0,
      hint: 'ไปมาแล้วจริง → ตอบ Yes, I did.', why: 'ข้อเท็จจริงคือไปร่วมงาน จึงใช้ Yes คู่กริยาบอกเล่า did' },
    { id: 'SIT30-17', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'copy-word-trap', tier: 'A', dayTarget: 9, diff: 2, register: 'ที่ทำงาน', tag: 'Speaking Trap · คำซ้ำ check',
      ctx: 'Situation: A manager asks you to review a budget table.', stem: 'Manager: “Could you check these numbers before 3 p.m.?”',
      opts: ['Sure, I’ll go over them right after lunch.', 'Yes, I’ll pay by check at the bank.', 'No, I didn’t check into the hotel.', 'The chessboard is on the top shelf.'], ans: 0,
      hint: 'check = ตรวจสอบ → คำพ้องความหมายคือ go over', why: 'คำตอบใช้ go over แปลว่าทบทวน/ตรวจสอบ หลีกเลี่ยงตัวลวงคำว่า check/chess' },
    { id: 'SIT30-18', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'advice', tier: 'A', dayTarget: 10, diff: 2, register: 'กันเอง', tag: 'Speaking · ขอคำแนะนำ',
      ctx: 'Situation: Your friend looks exhausted before finals week.', stem: 'You want to give gentle, practical advice. What do you say?',
      opts: ['Why don’t you take a short break and get some sleep?', 'You have failed all exams already.', 'Drinking five coffees at midnight is smart.', 'Stop studying and burn your notes.'], ans: 0,
      hint: 'Why don’t you...? ใช้เสนอคำแนะนำอย่างนุ่มนวล', why: 'Why don’t you + V.1 เป็นรูปประโยคแนะนำที่สุภาพและไม่ฟังดูสั่งสอน' },

    /* Tier B (Days 11–24, diff 2) */
    { id: 'SIT30-19', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'emphatic-agree', tier: 'B', dayTarget: 12, diff: 2, register: 'กึ่งทางการ', tag: 'Speaking Trap · Couldn’t agree more',
      ctx: 'Situation: Your teammate suggests testing the prototype with real users first.', stem: 'Teammate: “We really need user feedback before launching the app.”',
      opts: ['I couldn’t agree more. Let’s recruit ten testers.', 'Actually, I disagree because you are right.', 'No, I can’t agree with anything you say.', 'I agree that we should never test apps.'], ans: 0,
      hint: 'I couldn’t agree more = เห็นด้วย 100% (ไม่มีทางเห็นด้วยได้มากกว่านี้แล้ว)', why: 'ระวังคำว่า couldn’t ที่ให้ความหมายบวกสุดขั้วว่าเห็นด้วยเต็มที่' },
    { id: 'SIT30-20', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.polite', subType: 'polite-refusal', tier: 'B', dayTarget: 13, diff: 2, register: 'สุภาพ', tag: 'Speaking · ปฏิเสธข้อเสนอขาย',
      ctx: 'Situation: A salesperson offers you a store credit card you do not need.', stem: 'Salesperson: “Would you like to sign up for our rewards card today?”',
      opts: ['Thanks for the offer, but I’m good for now.', 'Stop annoying me with your plastic cards!', 'Yes, I definitely don’t want one.', 'Why would anyone shop here?'], ans: 0,
      hint: 'I’m good for now. = ยังไม่รับดีกว่า ขอบคุณ', why: 'เป็นวิธีปฏิเสธแบบสุภาพและรักษาบรรยากาศดีในชีวิตจริง' },
    { id: 'SIT30-21', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'sarcasm-understate', tier: 'B', dayTarget: 15, diff: 2, register: 'กันเอง', tag: 'Speaking Nuance · พูดง่ายทำยาก',
      ctx: 'Situation: A friend claims they can write a 20-page research paper in one evening.', stem: 'Friend: “I’ll just crank out the whole 20-page paper tonight.”',
      opts: ['Easier said than done. Do you need help outlining?', 'Great, speaking about papers is easy.', 'Sure, twenty pages takes five seconds.', 'Hold on, why are you holding a crank?'], ans: 0,
      hint: 'เตือนอย่างเป็นมิตรว่าแผนนั้นทำจริงไม่ง่ายอย่างที่พูด', why: 'Easier said than done สื่อว่า "พูดง่ายแต่ทำจริงยากนะ" อย่างสุภาพ' },
    { id: 'SIT30-22', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.polite', subType: 'workplace', tier: 'B', dayTarget: 16, diff: 2, register: 'ที่ทำงาน', tag: 'Speaking · ขอเลื่อนกำหนดส่ง',
      ctx: 'Situation: You realized you need one extra day to finish a client chart accurately.', stem: 'How should you tell your supervisor?',
      opts: ['Would it be possible to submit the chart tomorrow morning instead?', 'I’m not finishing it today, deal with it.', 'Why do you keep giving me deadlines?', 'Just tell the client we lost the chart.'], ans: 0,
      hint: 'ใช้ Would it be possible to...? เพื่อขอปรับกำหนดเวลาอย่างสุภาพ', why: 'แสดงความรับผิดชอบและสุภาพกว่าการปฏิเสธแบบห้วนๆ' },
    { id: 'SIT30-23', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'disagree', tier: 'B', dayTarget: 18, diff: 2, register: 'กึ่งทางการ', tag: 'Speaking · เห็นต่างอย่างสุภาพ',
      ctx: 'Situation: In a seminar, a classmate insists printed books are obsolete.', stem: 'How do you express a different view politely?',
      opts: ['I see your point, though many people still prefer reading on paper.', 'You obviously don’t know anything about books.', 'That opinion should be banned from class.', 'Whatever, nobody reads anyway.'], ans: 0,
      hint: 'ยอมรับบางส่วนด้วย I see your point, though... ก่อนแย้ง', why: 'โครงสร้างนี้แสดงวุฒิภาวะและความสุภาพในบทสนทนาเชิงโต้แย้ง' },
    { id: 'SIT30-24', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'idiom-nuance', tier: 'B', dayTarget: 19, diff: 2, register: 'กันเอง', tag: 'Speaking Nuance · อธิบายสำนวน',
      ctx: 'Situation: Your coworker mentions she is "under the weather" today.', stem: 'What does she mean?',
      opts: ['She is feeling slightly sick.', 'She forgot to bring an umbrella.', 'She is working on the rooftop.', 'She moved to a colder country.'], ans: 0,
      hint: 'under the weather ไม่เกี่ยวกับสภาพอากาศจริง', why: 'under the weather = รู้สึกไม่สบาย/ป่วยเล็กน้อย' },
    { id: 'SIT30-25', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'copy-word-trap', tier: 'B', dayTarget: 20, diff: 2, register: 'ที่ทำงาน', tag: 'Speaking Trap · คำซ้ำ address',
      ctx: 'Situation: Your manager talks about handling customer complaints.', stem: 'Manager: “How should we address the late-delivery complaints?”',
      opts: ['Let’s offer partial refunds and update our tracking alerts.', 'I wrote their home address on the envelope.', 'Please wear a formal dress to the warehouse.', 'The street address is printed in blue ink.'], ans: 0,
      hint: 'address (v.) = จัดการ/แก้ไขปัญหา ไม่ใช่ที่อยู่หรือชุดเดรส', why: 'address ในบริบทนี้แปลว่าจัดการปัญหา จึงตอบแนวทางแก้ไขลูกค้า' },
    { id: 'SIT30-26', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'clarify', tier: 'B', dayTarget: 21, diff: 2, register: 'สุภาพ', tag: 'Speaking · ขอให้พูดซ้ำ/ชัดเจน',
      ctx: 'Situation: You missed an important detail during a fast online call.', stem: 'What is the most natural way to ask your partner to clarify?',
      opts: ['Sorry, I didn’t quite catch that last part. Could you repeat it?', 'Speak properly or I’m leaving the call.', 'Why do you talk so strangely online?', 'Yes, I heard everything wrong.'], ans: 0,
      hint: 'didn’t quite catch that = ฟังไม่ค่อยทัน', why: 'เป็นการขอให้ทวนประโยคท้ายอย่างสุภาพและฟังเป็นธรรมชาติที่สุด' },
    { id: 'SIT30-27', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'neg-q', tier: 'B', dayTarget: 23, diff: 2, register: 'ที่ทำงาน', tag: 'Speaking Trap · คำถามเชิงลบ',
      ctx: 'Situation: You actually forgot to attach the PDF file to your email.', stem: 'Colleague: “You didn’t attach the PDF to your email, did you?”',
      opts: ['No, I didn’t—good catch! I’m resending it now.', 'Yes, I didn’t attach it earlier.', 'No, I definitely attached two PDFs.', 'Yes, please delete my attachment.'], ans: 0,
      hint: 'ไม่ได้แนบไฟล์จริง → ตอบ No, I didn’t', why: 'ยึดข้อเท็จจริงว่าไม่ได้แนบ จึงตอบ No คู่ didn’t' },

    /* Tier C (Days 25–30, diff 3) */
    { id: 'SIT30-28', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'sarcasm-understate', tier: 'C', dayTarget: 25, diff: 3, register: 'กันเอง', tag: 'Speaking Nuance · อย่าคาดหวังมาก',
      ctx: 'Situation: A coworker doubts management will approve free laptops next week.', stem: 'Coworker: “They said they might upgrade our laptops by Monday—don’t hold your breath.”',
      opts: ['Yeah, I figured it would take a lot longer.', 'Okay, I’ll breathe deeply while typing.', 'Thanks, I’ll definitely stop breathing now.', 'So they promised to hand them out tonight!'], ans: 0,
      hint: 'don’t hold your breath = อย่าไปตั้งความหวังว่าจะเกิดเร็วๆ นี้', why: 'เป็นการรับลูกน้ำเสียงแฝงว่าต่างฝ่ายต่างรู้ว่าเรื่องนี้อาจช้ากว่าที่พูด' },
    { id: 'SIT30-29', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.polite', subType: 'diplomatic', tier: 'C', dayTarget: 25, diff: 3, register: 'ทางการ', tag: 'Speaking · การสื่อสารระดับสูง',
      ctx: 'Situation: A team member missed two deadlines and you need to address it tactfully.', stem: 'Which line is the most constructive?',
      opts: ['Let’s look at what’s slowing the timeline down and how we can adjust.', 'You are clearly lazy and ruining the entire quarter.', 'Do whatever you want; I’m reporting you immediately.', 'Deadlines don’t matter if nobody mentions them.'], ans: 0,
      hint: 'โฟกัสที่ปัญหาและวิธีแก้ร่วมกัน ไม่โจมตีตัวบุคคล', why: 'การชวนทบทวนอุปสรรคเป็นวิธีบริหารทีมที่สุภาพและมีประสิทธิภาพ' },
    { id: 'SIT30-30', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'sarcasm-understate', tier: 'C', dayTarget: 26, diff: 3, register: 'กันเอง', tag: 'Speaking Nuance · จับประชดเบาๆ',
      ctx: 'Situation: Someone leaves a huge mess in the shared kitchen and walks out.', stem: 'Your roommate says sarcastically: “Oh great, I just love cleaning up after everyone.” What does your roommate really mean?',
      opts: ['They are annoyed about the mess.', 'They enjoy washing dirty dishes as a hobby.', 'They want to cook dinner for the whole building.', 'They think the kitchen looks spotless.'], ans: 0,
      hint: 'น้ำเสียงตรงข้ามกับคำชมเมื่อเจอสถานการณ์แย่ๆ', why: 'เป็นการพูดประชด (sarcasm) เพื่อสื่อความหงุดหงิดที่ไม่ยอมช่วยกันเก็บกวาด' },
    { id: 'SIT30-31', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'idiom-nuance', tier: 'C', dayTarget: 27, diff: 3, register: 'กึ่งทางการ', tag: 'Speaking Nuance · สำนวนแฝงความหมาย',
      ctx: 'Situation: Your manager decides to postpone a product launch until bugs are fixed.', stem: 'Manager: “It’s better to play it safe than rush a buggy release.”',
      opts: ['Agreed. Protecting our reputation comes first.', 'Yes, let’s invite everyone to play games.', 'So we should launch without testing tonight.', 'I don’t think bugs affect software users.'], ans: 0,
          hint: 'play it safe = เลือกทางที่ปลอดภัย ไม่เสี่ยงโดยไม่จำเป็น', why: 'สำนวน play it safe สื่อถึงการรอบคอบก่อนปล่อยงานให้ลูกค้า' },
    { id: 'SIT30-32', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.polite', subType: 'mind-trap', tier: 'C', dayTarget: 27, diff: 3, register: 'ทางการ', tag: 'Speaking Trap · Would you mind if I + V.2',
      ctx: 'Situation: In a formal interview, you ask to take brief notes on a notepad.', stem: 'Candidate: “Would you mind if I jotted down a few notes?”',
      opts: ['Not at all. Feel free to do so.', 'Yes, please go right ahead.', 'No, I strictly forbid any writing.', 'Yes, I’ve never owned a notebook.'], ans: 0,
      hint: 'โครงสร้าง Would you mind if I + V.2 → อนุญาตใช้ Not at all', why: 'แม้รูปกริยาเป็น jotted (อดีต) แต่สื่อถึงคำขอสุภาพในปัจจุบัน' },
    { id: 'SIT30-33', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'copy-word-trap', tier: 'C', dayTarget: 28, diff: 3, register: 'วิชาการ', tag: 'Speaking Trap · คำซ้ำ account',
      ctx: 'Situation: A professor discusses survey statistics.', stem: 'Professor: “What accounts for the sudden jump in online orders?”',
      opts: ['The holiday discount probably explains the spike.', 'I forgot my bank account password yesterday.', 'Please count the chairs in the lecture hall.', 'That accountant lives across the river.'], ans: 0,
      hint: 'account for = อธิบายสาเหตุ / คิดเป็นสัดส่วน', why: 'คำตอบใช้ explains แทน account for หลีกเลี่ยงตัวลวงคำว่า bank account/accountant' },
    { id: 'SIT30-34', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'hedge', tier: 'C', dayTarget: 28, diff: 3, register: 'ทางการ', tag: 'Speaking · ตอบแบบระมัดระวัง (Hedging)',
      ctx: 'Situation: A reporter asks if your lab is 100% sure the drug works on all patients.', stem: 'Which reply sounds scientifically accurate and cautious?',
      opts: ['Preliminary results are promising, though further trials are needed.', 'Yes, it cures literally every illness forever.', 'No scientist ever reads clinical data.', 'We stopped testing because we felt lucky.'], ans: 0,
      hint: 'คำตอบเชิงวิชาการจะเลี่ยงคำสุดโต่งอย่าง literally/forever', why: 'preliminary + further trials สะท้อนความระมัดระวังอย่างเป็นมืออาชีพ' },
    { id: 'SIT30-35', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'polite-refusal', tier: 'C', dayTarget: 29, diff: 3, register: 'ที่ทำงาน', tag: 'Speaking · ปฏิเสธงานเกินกำลังอย่างมืออาชีพ',
      ctx: 'Situation: Your boss asks you to lead a fourth project while you are already overloaded.', stem: 'How do you push back diplomatically?',
      opts: ['I’d be glad to help, though I’d need to reprioritize my current tasks.', 'Stop dumping work on me all week!', 'I’ll say yes and secretly do nothing.', 'You can do the project by yourself.'], ans: 0,
      hint: 'แสดงเจตนาดีก่อน แล้วค่อยเปิดทางเจรจาลำดับความสำคัญของงาน', why: 'เป็นการสื่อสารขีดจำกัดแบบมืออาชีพ ไม่ปฏิเสธห้วนๆ และไม่รับปากเกินจริง' },
    { id: 'SIT30-36', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'qr.social', subType: 'emphatic-agree', tier: 'C', dayTarget: 30, diff: 3, register: 'ทางการ', tag: 'Speaking · ยอมรับข้อจำกัดร่วมกัน',
      ctx: 'Situation: Two department heads review a tight budget before final sign-off.', stem: 'Head A: “It’s a tough call, but trimming travel expenses makes the most sense.”',
      opts: ['You’ve hit the nail on the head. Let’s proceed.', 'No, I never carry nails or hammers.', 'Travel is free if you ignore invoices.', 'Let’s double the travel budget just for fun.'], ans: 0,
      hint: 'hit the nail on the head = พูดได้ตรงจุดเป๊ะเลย', why: 'เป็นสำนวนเห็นด้วยและชื่นชมความแม่นยำในการวิเคราะห์สถานการณ์' }
  ]);

  /* ------------------------------------------------------------------ 4) 24 Active Collocation Items (6/tier) */
  var ACTIVE_COLLOC_ITEMS = Object.freeze([
    /* Tier S (Days 1–5, diff 1) */
    { id: 'ACT30-01', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'make an appointment', tier: 'S', dayTarget: 1, diff: 1, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: นัดหมายพบแพทย์ล่วงหน้า', stem: 'I need to ___ an appointment with the dentist for Friday.',
      opts: ['make', 'do', 'give', 'take'], ans: 0, hint: 'ใช้ make คู่กับ appointment', why: 'Collocation มาตรฐานคือ make an appointment (ไม่ใช่ do)' },
    { id: 'ACT30-02', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'give me a hand', tier: 'S', dayTarget: 2, diff: 1, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ช่วยฉันหน่อยได้ไหม', stem: 'Could you ___ me a hand with these heavy bags?',
      opts: ['give', 'make', 'do', 'keep'], ans: 0, hint: 'give someone a hand = ช่วยเหลือ', why: 'give me a hand เป็นสำนวนขอความช่วยเหลือที่สุภาพและพบบ่อย' },
    { id: 'ACT30-03', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'keep in touch', tier: 'S', dayTarget: 3, diff: 1, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ติดต่อกันเรื่อยๆ นะ', stem: 'Have a safe trip, and don’t forget to ___ in touch!',
      opts: ['keep', 'hold', 'make', 'bring'], ans: 0, hint: 'keep/stay in touch = ติดต่อกันเสมอ', why: 'keep in touch ใช้บอกลาเพื่อนหรือเพื่อนร่วมงานอย่างอบอุ่น' },
    { id: 'ACT30-04', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'on time', tier: 'S', dayTarget: 4, diff: 1, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ตรงเวลาเป๊ะ (ไม่สาย)', stem: 'The bus arrived right ___ time, so we didn’t miss class.',
      opts: ['on', 'at', 'by', 'to'], ans: 0, hint: 'on time = ตรงเวลา / in time = ทันเวลา', why: 'right on time หมายถึงมาถึงตรงตามตารางเวลาเป๊ะ' },
    { id: 'ACT30-05', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'run out of', tier: 'S', dayTarget: 5, diff: 1, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: กระดาษหมดเกลี้ยง', stem: 'We’ve ___ out of printer paper—could you buy a new pack?',
      opts: ['run', 'gone', 'fell', 'left'], ans: 0, hint: 'run out of + N = ใช้หมด', why: 'run out of เป็นกริยาวลีที่ใช้บ่อยมากทั้งใน Speaking และ Cloze' },
    { id: 'ACT30-06', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'make up one’s mind', tier: 'S', dayTarget: 5, diff: 1, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ตัดสินใจเลือกให้แน่นอน', stem: 'Have you ___ up your mind about which club to join?',
      opts: ['made', 'done', 'kept', 'put'], ans: 0, hint: 'make up one’s mind = ตัดสินใจ', why: 'รูป perfect คือ Have you made up your mind...?' },

    /* Tier A (Days 6–10, diff 1–2) */
    { id: 'ACT30-07', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'meet the deadline', tier: 'A', dayTarget: 6, diff: 1, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ส่งงานทันกำหนดส่ง', stem: 'If we split the research now, we can ___ the deadline easily.',
      opts: ['meet', 'catch', 'reach', 'touch'], ans: 0, hint: 'meet a deadline = ส่งงานทันกำหนด', why: 'Collocation ในที่ทำงานใช้ meet the deadline (ไม่ใช่ catch/touch)' },
    { id: 'ACT30-08', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'take a rain check', tier: 'A', dayTarget: 7, diff: 1, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ขอเลื่อนนัดไปคราวหน้า', stem: 'I’m swamped today—can I ___ a rain check on coffee?',
      opts: ['take', 'give', 'drop', 'pass'], ans: 0, hint: 'take a rain check = ขอเลื่อนไปคราวหน้า', why: 'สำนวนปฏิเสธนัดอย่างสุภาพใช้คู่กริยา take' },
    { id: 'ACT30-09', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'come up with', tier: 'A', dayTarget: 8, diff: 2, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: คิดไอเดีย/ทางออกขึ้นมาได้', stem: 'Our team finally ___ up with a cheaper delivery plan.',
      opts: ['came', 'went', 'made', 'took'], ans: 0, hint: 'come up with + idea/plan = คิดออก', why: 'come up with แปลว่าคิดค้นหรือเสนอไอเดียใหม่ได้สำเร็จ' },
    { id: 'ACT30-10', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'put off', tier: 'A', dayTarget: 8, diff: 2, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: เลื่อนการประชุมออกไป', stem: 'Because the director is sick, we had to ___ off the meeting.',
      opts: ['put', 'turn', 'take', 'get'], ans: 0, hint: 'put off = เลื่อนออกไป (postpone)', why: 'put off มีความหมายตรงกับ postpone = เลื่อนกำหนดการ' },
    { id: 'ACT30-11', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'look into', tier: 'A', dayTarget: 9, diff: 2, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ตรวจสอบหาสาเหตุให้', stem: 'I’ll ___ into the billing error and email you by 5 p.m.',
      opts: ['look', 'watch', 'see', 'turn'], ans: 0, hint: 'look into = สืบสวน/ตรวจสอบ', why: 'look into นิยมใช้ในงานบริการเพื่อแจ้งว่าจะตรวจสอบปัญหาให้' },
    { id: 'ACT30-12', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'cut down on', tier: 'A', dayTarget: 10, diff: 2, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ลดปริมาณการบริโภคน้ำตาล', stem: 'My doctor advised me to ___ down on sugary drinks.',
      opts: ['cut', 'break', 'drop', 'turn'], ans: 0, hint: 'cut down on = ลดปริมาณลง', why: 'cut down on ใช้พูดถึงการลดการใช้/กินสิ่งที่ไม่ดีต่อสุขภาพหรือสิ้นเปลือง' },

    /* Tier B (Days 11–22, diff 2) */
    { id: 'ACT30-13', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'figure out', tier: 'B', dayTarget: 12, diff: 2, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ไขปัญหา/ทำความเข้าใจให้ได้', stem: 'It took us an hour to ___ out why the printer kept jamming.',
      opts: ['figure', 'carry', 'break', 'hand'], ans: 0, hint: 'figure out = แก้โจทย์/หาคำตอบ', why: 'figure out แปลว่าคิดหาทางแก้หรือทำความเข้าใจจนกระจ่าง' },
    { id: 'ACT30-14', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'call off', tier: 'B', dayTarget: 14, diff: 2, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ยกเลิกการแข่งขันทั้งหมด', stem: 'They decided to ___ off the outdoor concert due to lightning.',
      opts: ['call', 'put', 'fall', 'set'], ans: 0, hint: 'call off = ยกเลิก / put off = เลื่อน', why: 'ระวังคู่ปรับ: call off = ยกเลิกถาวร (cancel) ส่วน put off = เลื่อน' },
    { id: 'ACT30-15', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'catch up on', tier: 'B', dayTarget: 16, diff: 2, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ตามเก็บงาน/อีเมลที่ค้างอยู่', stem: 'I spent Sunday morning trying to ___ up on unread emails.',
      opts: ['catch', 'keep', 'hold', 'stay'], ans: 0, hint: 'catch up on = ตามเก็บสิ่งที่ค้าง', why: 'catch up on work/sleep/emails ใช้บ่อยมากในบทสนทนาจริง' },
    { id: 'ACT30-16', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'account for', tier: 'B', dayTarget: 18, diff: 2, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: คิดเป็นสัดส่วนร้อยละ', stem: 'Online sales now ___ for over half of the company’s revenue.',
      opts: ['account', 'apply', 'agree', 'allow'], ans: 0, hint: 'account for + % = คิดเป็นสัดส่วน', why: 'account for เป็นคำหลายหน้าที่ที่ออกบ่อยในทั้ง Reading และ Cloze' },
    { id: 'ACT30-17', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'bear in mind', tier: 'B', dayTarget: 20, diff: 2, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: จำไว้ในใจ/คำนึงถึงเสมอ', stem: 'Please ___ in mind that the deadline cannot be extended.',
      opts: ['bear', 'carry', 'bring', 'lead'], ans: 0, hint: 'bear/keep in mind = ตระหนักไว้เสมอ', why: 'bear in mind เป็นสำนวนทางการที่พบได้บ่อยในอีเมลและการประชุม' },
    { id: 'ACT30-18', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'at short notice', tier: 'B', dayTarget: 22, diff: 2, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: แบบกระชั้นชิดไม่ทันตั้งตัว', stem: 'Thanks for filling in for me ___ such short notice!',
      opts: ['at', 'in', 'by', 'with'], ans: 0, hint: 'at short notice = แบบกะทันหัน', why: 'สำนวนขอบคุณคนที่ช่วยแทนแบบเร่งด่วนใช้บุพบท at' },

    /* Tier C (Days 23–30, diff 3) */
    { id: 'ACT30-19', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'on second thought', tier: 'C', dayTarget: 23, diff: 3, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: พอลองคิดอีกทีก็เปลี่ยนใจ', stem: '___ second thought, let’s take the train instead of driving.',
      opts: ['On', 'In', 'At', 'For'], ans: 0, hint: 'on second thought = พอลองคิดดูใหม่', why: 'เป็นตัวเชื่อมเปลี่ยนใจที่สุภาพและเจอบ่อยใน Short/Long Conversation' },
    { id: 'ACT30-20', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'take measures', tier: 'C', dayTarget: 24, diff: 3, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ออกมาตรการเพื่อแก้ปัญหา', stem: 'The city must ___ stronger measures to curb air pollution.',
      opts: ['take', 'make', 'do', 'give'], ans: 0, hint: 'take measures / take steps = ดำเนินมาตรการ', why: 'ในแนวบทความสิ่งแวดล้อม/สังคมใช้ take measures เสมอ' },
    { id: 'ACT30-21', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'reach a compromise', tier: 'C', dayTarget: 26, diff: 3, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: หาข้อตกลงคนละครึ่งทางได้', stem: 'After two hours of debate, both teams managed to ___ a compromise.',
      opts: ['reach', 'catch', 'drop', 'win'], ans: 0, hint: 'reach a compromise/consensus = บรรลุข้อตกลง', why: 'reach a compromise ใช้ในบริบทเจรจาต่อรองระดับ B2+' },
    { id: 'ACT30-22', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'jump to conclusions', tier: 'C', dayTarget: 27, diff: 3, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: ด่วนสรุปโดยยังไม่มีหลักฐาน', stem: 'Let’s review the data carefully before we ___ to conclusions.',
      opts: ['jump', 'run', 'fall', 'climb'], ans: 0, hint: 'jump to conclusions = ด่วนสรุปเกินไป', why: 'เป็นสำนวนเตือนสติยอดนิยมทั้งใน Speaking และ Reading Attitude' },
    { id: 'ACT30-23', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'out of the question', tier: 'C', dayTarget: 28, diff: 3, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: เป็นไปไม่ได้เด็ดขาด', stem: 'Cutting safety checks before launch is completely out of the ___.',
      opts: ['question', 'answer', 'problem', 'topic'], ans: 0, hint: 'out of the question = ไม่มีทางเป็นไปได้', why: 'สำนวนปฏิเสธเด็ดขาดระดับ B2+ ใช้คู่คำว่า question' },
    { id: 'ACT30-24', source: 'speaking30d', part: 'speaking', category: 'qr', c: 'tc.vocab', targetWord: 'under the weather', tier: 'C', dayTarget: 29, diff: 3, tag: 'Active Collocation · ใช้ศัพท์จริง',
      ctx: 'ต้องการสื่อ: รู้สึกไม่ค่อยสบายเล็กน้อย', stem: 'I’m feeling a bit ___ the weather, so I’ll work from home today.',
      opts: ['under', 'over', 'below', 'inside'], ans: 0, hint: 'under the weather = รู้สึกไม่สบาย', why: 'สำนวนอธิบายอาการป่วยเบาๆ ที่ใช้บ่อยในข้อสอบสนทนา' }
  ]);

  /* ------------------------------------------------------------------ 5) Flattened 120-item pool & helpers */
  function buildDistractorReasons(item) {
    var opts = Array.isArray(item.opts) ? item.opts : [];
    var ans = Number(item.ans) || 0;
    var ansTxt = String(opts[ans] || '');
    var ansIsQ = /\?\s*$/.test(ansTxt);
    var isColloc = /^ACT30-/.test(String(item.id || ''));
    return opts.map(function (o, idx) {
      if (idx === ans) return '';
      var t = String(o || '').trim();
      var low = t.toLowerCase();
      if (isColloc) {
        return '“' + t + '” ใช้จับคู่ในสำนวน “' + (item.targetWord || ansTxt) + '” ไม่ได้ตามธรรมชาติของภาษาอังกฤษ (ต้องใช้ “' + ansTxt + '”)';
      }
      if (/\b(why didn|skip|cancel|never|blame|not my|don't care|whatever)\b/i.test(low)) {
        return '“' + t + '” มีน้ำเสียงแข็ง ไม่สุภาพ หรือขัดกับเจตนาช่วยเหลือในบทสนทนานี้';
      }
      if (/\?\s*$/.test(t) && !ansIsQ) {
        return '“' + t + '” เป็นคำถามเปลี่ยนเรื่อง ไม่ได้ตอบรับหรือให้ข้อมูลที่คู่สนทนาต้องการในช่องว่างนี้';
      }
      if (!/\?\s*$/.test(t) && ansIsQ) {
        return '“' + t + '” เป็นประโยคบอกเล่า แต่จากประโยคตอบรับถัดไป ช่องนี้ต้องเป็นคำถามหรือคำขอร้อง';
      }
      if (item.afterClue) {
        return '“' + t + '” ไม่เชื่อมโยงกับเบาะแสในประโยคถัดไป (' + item.afterClue.replace(/^ประโยคถัดไป:\s*/, '') + ')';
      }
      return '“' + t + '” ความหมายหรือระดับความสุภาพไม่ตรงกับสถานการณ์นี้ (คำตอบที่ลงตัวคือ “' + ansTxt + '”)';
    });
  }

  function enrichItem(raw) {
    var wrong = Array.isArray(raw.wrong) && raw.wrong.length ? raw.wrong : buildDistractorReasons(raw);
    var baseWhy = String(raw.why || '').trim();
    var extra = raw.afterClue && baseWhy.indexOf(raw.afterClue.slice(0, 24)) < 0
      ? (' · หลักฐาน: ' + raw.afterClue)
      : (raw.hint && baseWhy.length < 75 && baseWhy.indexOf(raw.hint.slice(0, 18)) < 0 ? (' · จุดสังเกต: ' + raw.hint) : '');
    var fullWhy = baseWhy + extra + ' · ส่วนตัวเลือกอื่นหลุดบริบทหรือใช้โทน/คู่คำไม่ตรงกับประโยคนี้';
    return Object.assign({}, raw, { why: fullWhy, wrong: wrong });
  }

  var FLAT_DIALOGUE_ITEMS = [];
  LONG_DIALOGUES.forEach(function (dlg) {
    (dlg.blanks || []).forEach(function (bl) {
      FLAT_DIALOGUE_ITEMS.push(enrichItem({
        id: bl.id,
        source: 'speaking30d',
        part: 'speaking',
        category: 'long',
        c: 'conv.long',
        tier: dlg.tier,
        dayTarget: dlg.dayTarget,
        diff: dlg.diff,
        register: dlg.register,
        tag: 'Speaking · Long Conv 5 ช่อง',
        dialogueId: dlg.id,
        dialogueTitle: dlg.title,
        setting: dlg.setting,
        ctx: dlg.script,
        stem: bl.prompt,
        opts: bl.opts.slice(),
        ans: bl.ans,
        hint: bl.afterClue || bl.hint || '',
        afterClue: bl.afterClue || '',
        why: bl.why || ''
      }));
    });
  });

  var allItems = Object.freeze(
    FLAT_DIALOGUE_ITEMS.concat(
      SITUATIONAL_ITEMS.map(enrichItem),
      ACTIVE_COLLOC_ITEMS.map(enrichItem)
    )
  );

  function allowedTiers(maxTier) {
    var t = String(maxTier || 'C').toUpperCase();
    var idx = TIER_ORDER.indexOf(t);
    if (idx < 0) idx = 3;
    return TIER_ORDER.slice(0, idx + 1);
  }

  function getItemsForDay(dayNo) {
    var d = Math.max(1, Math.min(30, Number(dayNo) || 1));
    return allItems.filter(function (it) { return Number(it.dayTarget) === d; });
  }

  function getItemsUpToTier(tier, kind) {
    var ok = allowedTiers(tier);
    var src = kind === 'situational' ? SITUATIONAL_ITEMS
      : kind === 'colloc' ? ACTIVE_COLLOC_ITEMS
      : kind === 'long' ? FLAT_DIALOGUE_ITEMS
      : allItems;
    return src.filter(function (it) { return ok.indexOf(it.tier) >= 0; });
  }

  function getDialoguesUpToTier(tier) {
    var ok = allowedTiers(tier);
    return LONG_DIALOGUES.filter(function (d) { return ok.indexOf(d.tier) >= 0; });
  }

  function getRulesForDay(dayNo) {
    var d = Number(dayNo) || 0;
    if (d <= 0) return RESPONSE_DECODER_RULES.slice();
    var start = ((d - 1) * 3) % RESPONSE_DECODER_RULES.length;
    var out = [];
    for (var i = 0; i < 3; i++) {
      out.push(RESPONSE_DECODER_RULES[(start + i) % RESPONSE_DECODER_RULES.length]);
    }
    return out;
  }

  function renderDecoderDrawerHtml(dayNo) {
    var d = Math.max(0, Math.min(30, Number(dayNo) || 0));
    var rules = getRulesForDay(d);
    var titleTxt = d > 0
      ? ('คู่มือแกะ Speaking 3 กฎทองประจำวันที่ ' + d + ' (จากทั้งหมด 10 กฎ)')
      : 'คู่มือแกะ Speaking 10 กฎทอง (ตอบไว 2–5 วิ · กันกับดัก)';
    var cards = rules.map(function (r) {
      return '<div class="lh-v57-node">' +
        '<div>' +
          '<div class="lh-v57-meta-line"><span>กฎที่ ' + r.num + '</span><span aria-hidden="true">·</span><span>' + esc(r.pattern) + '</span></div>' +
          '<div class="lh-v57-ch-t u-mt-4">' + esc(r.title) + '</div>' +
          '<p class="lh-mini u-mt-4"><b>กับดัก:</b> ' + esc(r.trap) + '</p>' +
          '<p class="lh-mini u-mt-4"><b>วิธีแก้:</b> ' + esc(r.fix) + '</p>' +
          '<p class="lh-mini u-mt-4"><b lang="en">Q:</b> <span lang="en">' + esc(r.sampleQ) + '</span> · <b>✓</b> <span lang="en">' + esc(r.rightReply) + '</span></p>' +
        '</div>' +
      '</div>';
    }).join('');
    var btns = d > 0
      ? '<div class="lh-actions u-mt-10">' +
          '<button type="button" class="st-btn small" data-act="call" data-fn="TGAT1SpeakingTrainer.startForDay" data-args="[' + d + ',&quot;situational&quot;]">ซ้อมสถานการณ์ &amp; กับดัก →</button>' +
          '<button type="button" class="st-btn secondary small" data-act="call" data-fn="TGAT1SpeakingTrainer.startForDay" data-args="[' + d + ',&quot;long30&quot;]">ซ้อม Long Conv 5 ช่อง →</button>' +
        '</div>'
      : '';
    return '<details class="lh-plan u-mt-10" data-spk30-decoder="' + d + '">' +
      '<summary><b>' + esc(titleTxt) + '</b> <small>แตะเพื่อดูวิธีจับกับดัก &amp; ฝึก Speaking</small></summary>' +
      '<div class="u-mt-8"><div class="lh-v57-nodes lh-dec-grid">' + cards + '</div>' + btns + '</div>' +
    '</details>';
  }

  W.TGAT1Speaking30D = Object.freeze({
    version: '3.0.0',
    RESPONSE_DECODER_RULES: RESPONSE_DECODER_RULES,
    LONG_DIALOGUES: LONG_DIALOGUES,
    SITUATIONAL_ITEMS: SITUATIONAL_ITEMS,
    ACTIVE_COLLOC_ITEMS: ACTIVE_COLLOC_ITEMS,
    allItems: allItems,
    getItemsForDay: getItemsForDay,
    getItemsUpToTier: getItemsUpToTier,
    getDialoguesUpToTier: getDialoguesUpToTier,
    getRulesForDay: getRulesForDay,
    renderDecoderDrawerHtml: renderDecoderDrawerHtml
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
