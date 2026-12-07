/* TGAT1 English Studio v59 Polish & Content Completeness Pack
   - 100% Thai example translations for ALL remaining phrases (Everyday English + core phrases) & ALL 80 Speaking Idioms
   - +10 authentic 5-blank TGAT1 Text Completion passages (+50 blanks) registered into TGAT1GrammarMastery
   - +70 targeted grammar drills (+10 each for the 7 formerly-thin families in TGAT1_STRUCTURE_EXTRA)
   - +30 high-yield Collocation Frame & Phrasal Verb items with full bilingual senses for TGAT1_CORPUS_DRILL
   - +120 verified Fluent Emoji WebP word-pic mappings for TGAT1_WORD_PICS
   - 15-Question Quick Diagnostic Placement Test (Speaking + TC + Reading/Vocab) with World/Chapter recommendation
   - Cross-Mock Recurring Weakness Summary for Exam Center & Analytics
   - Learning Hub -> Flashcards (FSRS) Mistake Auto-Sync
   Strict CSP safe (0 inline on*= handlers, 0 new MutationObservers). */
(function (W, D) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ============================================================================
     1. NATURAL THAI TRANSLATIONS FOR EVERY PHRASE EXAMPLE (ZERO MISSING)
     ============================================================================ */
  var PHRASE_EX_TH = {
    // 119 Everyday English phrases (core/content-audio-lab.js)
    "hope so": "ฉันก็หวังแบบนั้น แต่เรารอผลอย่างเป็นทางการก่อนดีกว่า",
    "i don't think so": "ฉันไม่คิดอย่างนั้นนะ ปกติร้านปิดตอนหกโมงเย็น",
    "i guess so": "ฉันก็เดาว่างั้นแหละ ถึงจะยังไม่รู้รายละเอียดก็ตาม",
    "i guess not": "ฉันว่าไม่น่าใช่นะ ยังไม่มีใครตอบกลับมาเลย",
    "i'm afraid so": "เกรงว่าจะเป็นอย่างนั้น ตั๋วขายหมดทุกใบแล้ว",
    "i'm afraid not": "เกรงว่าจะไม่ได้ หมดเขตส่งไปแล้ว",
    "maybe so": "ก็อาจจะเป็นอย่างนั้น แต่เราต้องขอข้อมูลเพิ่มก่อน",
    "probably not": "น่าจะไม่นะ ถนนยังปิดอยู่เลย",
    "certainly": "ได้แน่นอน ฉันช่วยดูแบบฟอร์มให้ได้",
    "absolutely": "แน่นอนที่สุด นั่นเป็นข้อเสนอที่ดีมาก",
    "no problem": "ไม่มีปัญหา เดี๋ยวฉันส่งให้บ่ายนี้เลย",
    "don't mention it": "ขอบคุณที่ช่วยนะ — ไม่เป็นไรเลย เรื่องเล็กน้อย",
    "you're welcome": "ด้วยความยินดี ถ้าต้องการอะไรเพิ่มบอกได้เลยนะ",
    "my pleasure": "ยินดีมากที่ได้ช่วยเหลือคุณ",
    "that's all right": "ขอโทษที่มาสายนะ — ไม่เป็นไรเลย",
    "that's fine": "พรุ่งนี้สิบโมงไหม — ได้เลย ฉันสะดวก",
    "sounds great": "สุดสัปดาห์นี้ไปเที่ยวใกล้ๆ กันไหม — ฟังดูดีมาก!",
    "that's a good idea": "เรานั่งรถเมล์ไปกันก็ได้นะ — เป็นความคิดที่ดีเลย",
    "that's a good point": "เป็นประเด็นที่ดี เราควรดูเรื่องค่าใช้จ่ายด้วย",
    "you're right": "คุณพูดถูก ฉันลืมเช็กวันที่ไปเลย",
    "i see what you mean": "ฉันเข้าใจสิ่งที่คุณสื่อนะ แต่อาจจะมีทางเลือกอื่นด้วย",
    "i know what you mean": "ฉันเข้าใจความรู้สึกเลย คำสั่งมันชวนงงจริงๆ",
    "i have no idea": "ฉันไม่มีไอเดียเลยว่าวางกุญแจไว้ที่ไหน",
    "i'm not sure": "ฉันไม่แน่ใจว่าสำนักงานเปิดวันนี้ไหม",
    "it doesn't matter": "เลือกนั่งตรงไหนก็ได้ ฉันไม่ติดอะไรเลย",
    "forget it": "ช่างมันเถอะ ฉันแก้ปัญหานี้เรียบร้อยแล้ว",
    "no way": "ไม่จริงน่า! เธออ่านจบทั้งเล่มภายในวันเดียวเลยเหรอ",
    "why not?": "อยากมาด้วยกันไหม — เอาสิ ทำไมจะไม่ไปล่ะ",
    "be my guest": "ขอยืมดิกชันนารีหน่อยได้ไหม — ตามสบายเลย",
    "after you": "เชิญก่อนเลยครับ ประตูค่อนข้างแคบ",
    "help yourself": "มีขนมวางอยู่บนโต๊ะ หยิบกินได้ตามสบายเลยนะ",
    "here you are": "ขอเมนูหน่อยครับ — นี่ครับผม",
    "there you go": "เรียบร้อยครับ บัญชีของคุณพร้อมใช้งานแล้ว",
    "here we go": "เอาล่ะ เริ่มกันเลย การนำเสนอกำลังจะเริ่มแล้ว",
    "lucky you": "ได้ที่สุดท้ายพอดีเหรอ โชคดีจัง!",
    "what a shame": "น่าเสียดายจังที่งานถูกยกเลิก",
    "what a pity": "น่าเสียดายที่เราตกรถไฟขบวนสุดท้าย",
    "that's too bad": "ฉันทำกระเป๋าสตางค์หาย — แย่จังเลย เสียใจด้วยนะ",
    "congratulations": "ขอแสดงความยินดีด้วยนะที่ได้ทุนการศึกษา!",
    "well done": "ทำได้ดีมาก! เธอรับมือกับคำถามยากๆ ได้อยู่หมัดเลย",
    "take care": "ดูแลตัวเองด้วยนะ ขอให้เดินทางกลับบ้านปลอดภัย",
    "see you soon": "แล้วเจอกันเร็วๆ นี้ที่กลุ่มติวนะ",
    "see you around": "ฉันต้องไปก่อนแล้ว ไว้เจอกันใหม่นะ",
    "long time no see": "ไม่ได้เจอกันนานเลย! ช่วงนี้เป็นยังไงบ้าง",
    "how come?": "ทำไมคุณถึงไม่เข้าประชุมล่ะ",
    "what do you mean?": "คำว่า 'เข้าถึงได้จำกัด' คุณหมายความว่ายังไงเหรอ",
    "are you sure?": "แน่ใจนะว่านี่คือที่อยู่ที่ถูกต้อง",
    "are you kidding?": "ล้อเล่นใช่ไหมเนี่ย อีกสิบนาทีจะเริ่มสอบแล้วนะ!",
    "just kidding": "ใจเย็นๆ ฉันแค่ล้อเล่นเฉยๆ",
    "i'm serious": "ฉันพูดจริงนะ เราต้องออกเดินทางเดี๋ยวนี้แล้ว",
    "anyway": "ยังไงก็เถอะ เรากลับเข้าประเด็นหลักกันดีกว่า",
    "actually": "ที่จริงแล้ว การประชุมเลื่อนไปเป็นวันศุกร์นะ",
    "would you mind...?": "รบกวนช่วยปิดประตูหน่อยได้ไหมครับ",
    "do you mind if i...?": "คุณจะว่าอะไรไหมถ้าฉันขอยืมใช้โทรศัพท์หน่อย",
    "could i...?": "ขอถามคำถามสั้นๆ หน่อยได้ไหมครับ",
    "may i...?": "ขออนุญาตเข้าไปข้างในได้ไหมครับ",
    "is it okay if...?": "จะโอเคไหมถ้าฉันขอออกก่อนเวลาเล็กน้อย",
    "would it be possible to...?": "พอจะเป็นไปได้ไหมที่จะขอเลื่อนนัดของฉัน",
    "could you please...?": "รบกวนช่วยพูดให้ช้าลงอีกนิดได้ไหมครับ",
    "can you give me a hand?": "ช่วยฉันยกกระเป๋าเดินทางใบนี้หน่อยได้ไหม",
    "i'm sorry to bother you": "ขอโทษที่รบกวนนะครับ แต่ช่วยตรวจแบบฟอร์มนี้ให้หน่อยได้ไหม",
    "sorry for the delay": "ขอโทษที่ล่าช้านะครับ รถไฟเกิดเหตุขัดข้อง",
    "i apologize for...": "ฉันต้องขออภัยสำหรับความเข้าใจผิดด้วยนะครับ",
    "i didn't mean to": "ฉันไม่ได้ตั้งใจจะขัดจังหวะการคุยของคุณนะ",
    "it was my mistake": "เป็นความผิดพลาดของฉันเอง ฉันกรอกตัวเลขผิดไป",
    "my bad": "โทษที ฉันส่งไฟล์เก่าไปให้",
    "that's my fault": "เป็นความผิดของฉันเอง ฉันน่าจะเช็กให้ดีก่อน",
    "no hard feelings": "เราอาจเห็นไม่ตรงกัน แต่ไม่มีเรื่องขุ่นเคืองใจกันนะ",
    "i owe you one": "ขอบคุณที่ช่วยเข้ากะแทนนะ ติดค้างบุญคุณไว้ครั้งหนึ่งเลย",
    "thanks anyway": "ยังไงก็ขอบคุณที่พยายามช่วยนะ",
    "i appreciate it": "ซึ้งใจมากเลย คุณช่วยประหยัดเวลาให้ฉันไปเยอะมาก",
    "i really appreciate your help": "ขอบคุณมากจริงๆ ที่ช่วยดูเรื่องใบสมัครให้",
    "hang on": "รอแป๊บนะ ฉันใกล้เสร็จแล้ว",
    "wait a minute": "เดี๋ยวก่อน ฉันว่าเราขับผิดทางแล้วล่ะ",
    "give me a second": "ขอเวลาสักครู่เพื่อบันทึกเอกสารนี้ก่อนนะ",
    "just a moment": "รอสักครู่นะครับ เดี๋ยวผมมาบริการทันที",
    "be right back": "เดี๋ยวฉันไปพิมพ์หน้านี้แป๊บเดียว เดี๋ยวกลับมา",
    "i'll be back soon": "เดี๋ยวฉันรีบกลับมา ขอไปหยิบน้ำแป๊บหนึ่ง",
    "i'm on my way": "ฉันกำลังเดินทางไปห้องสมุดแล้ว",
    "i'm running late": "ฉันกำลังจะไปสายเพราะรถติดมาก",
    "let's get started": "มาเริ่มกิจกรรมแรกกันเลยดีกว่า",
    "let's call it a day": "เราทำภารกิจหลักเสร็จหมดแล้ว วันนี้พอแค่นี้กันเถอะ",
    "let's keep in touch": "หลังจบคอร์สแล้วเรายังติดต่อกันไว้นะ",
    "keep me posted": "ผลสมัครออกเมื่อไรช่วยส่งข่าวบอกฉันด้วยนะ",
    "let me know": "ถึงแล้วช่วยบอกฉันด้วยนะ",
    "i'll think about it": "ขอบคุณสำหรับข้อเสนอนะครับ ขอเก็บไปคิดดูก่อน",
    "i'll get back to you": "ฉันขอเช็กรายละเอียดก่อน แล้วจะติดต่อกลับไปนะ",
    "it slipped my mind": "ฉันตั้งใจจะโทรหาคุณแล้ว แต่เผลอลืมไปสนิทเลย",
    "i changed my mind": "ฉันเปลี่ยนใจแล้ว ตัดสินใจนั่งรถไฟไปดีกว่า",
    "that reminds me": "พูดขึ้นมาแล้วนึกได้พอดี ฉันต้องส่งแบบฟอร์มด้วยนี่นา",
    "as soon as possible": "กรุณาส่งเอกสารให้เร็วที่สุดเท่าที่จะทำได้",
    "in a minute": "รถเมล์จะมาถึงในอีกไม่กี่อึดใจนี้แล้ว",
    "so far, so good": "โปรเจกต์นี้ค่อนข้างยาก แต่จนถึงตอนนี้ทุกอย่างยังราบรื่นดี",
    "catch up with": "ฉันต้องรีบตามเก็บเนื้อหาบทเรียนที่ขาดไปให้ทัน",
    "furthermore": "ยิ่งไปกว่านั้น งานวิจัยยังรวมผู้เข้าร่วมจากพื้นที่ชนบทด้วย",
    "moreover": "นอกจากนี้ นโยบายใหม่ยังอาจช่วยลดต้นทุนได้อีกด้วย",
    "however": "อย่างไรก็ตาม ควรตีความผลลัพธ์อย่างระมัดระวัง",
    "nevertheless": "ถึงกระนั้น ทีมงานก็ยังคงเดินหน้าทำวิจัยต่อไป",
    "nonetheless": "งานนี้ยากมาก แต่ถึงอย่างไรพวกเขาก็ทำจนสำเร็จ",
    "therefore": "ถนนถูกน้ำท่วม ดังนั้นงานจึงถูกเลื่อนออกไป",
    "thus": "ดังนั้น การฝึกฝนอย่างสม่ำเสมอจึงช่วยเพิ่มความเร็วในการอ่านได้",
    "consequently": "ส่งผลให้มีคนใช้รถยนต์ส่วนตัวน้อยลง",
    "while": "บางคนชอบหนังสือเล่ม ขณะที่บางคนชอบอีบุ๊กมากกว่า",
    "although": "แม้การเดินทางจะยาวนาน แต่ทุกคนก็มาถึงอย่างปลอดภัย",
    "as a consequence": "ผลที่ตามมาคือทางเมืองได้ออกกฎความปลอดภัยใหม่",
    "in conclusion": "โดยสรุป การเปลี่ยนแปลงเล็กๆ น้อยๆ สามารถสร้างความแตกต่างได้",
    "to sum up": "กล่าวโดยสรุป โครงการนี้เป็นประโยชน์ต่อนักเรียนในท้องถิ่น",
    "overall": "โดยภาพรวมแล้ว ผลตอบรับออกมาในเชิงบวก",
    "instead": "ในทางกลับกัน ทีมเลือกใช้วิธีที่ประหยัดกว่าแทน",
    "at the same time": "นโยบายนี้ช่วยประหยัดเงิน และในขณะเดียวกันก็ช่วยอนุรักษ์ทรัพยากรด้วย",
    "have trouble (doing)": "ผู้เรียนบางคนมีปัญหาในการจำคำศัพท์ใหม่ๆ",
    "have an effect on": "การนอนหลับส่งผลต่อความจำและสมาธิ",
    "provide information": "เว็บไซต์นี้ให้ข้อมูลเกี่ยวกับบริการสาธารณะ",
    "apply for a job": "เขาวางแผนจะสมัครงานที่โรงพยาบาล",
    "book a room": "เราจองห้องพักใกล้สถานีรถไฟไว้แล้ว",
    "ask for directions": "เราหยุดถามทางกับคนแถวนั้น",
    "catch a bus": "เธอออกจากบ้านแต่เช้าเพื่อให้ขึ้นรถเมล์ทัน",
    "miss a train": "เราตกรถไฟเพราะรถติด",
    "protect the environment": "การปลูกต้นไม้ช่วยปกป้องสิ่งแวดล้อม",
    // Core data.js fallback coverage (in case path-data hydration was skipped)
    "apply for": "เธอสมัครขอรับทุนการศึกษา",
    "focus on": "โฟกัสที่ใจความสำคัญของเรื่อง",
    "refer to": "คำนี้ใช้กล่าวถึงบุคคลคนหนึ่ง",
    "result in": "อุบัติเหตุครั้งนี้ส่งผลให้เกิดความล่าช้า",
    "i’m sorry to hear that.": "ฉันเสียใจด้วยนะที่ได้ยินเรื่องนี้",
    "never mind.": "ไม่เป็นไร เดี๋ยวฉันทำเอง",
    "take your time.": "A: ขอโทษนะ ขอเวลาหาตั๋วสักครู่ B: ไม่เป็นไร ไม่ต้องรีบเลย",
    "that makes sense.": "ตอนนี้เข้าใจเหตุผลแล้วล่ะ",
    "that’s a relief.": "A: หมอบอกว่าไม่ได้เป็นอะไรร้ายแรง B: โล่งอกไปที",
    "to be honest": "พูดตามตรงนะ ฉันไม่เห็นด้วย",
    "carry out": "พวกเขาดำเนินการทำแบบสำรวจ",
    "deal with": "เราต้องจัดการกับปัญหานี้ให้ได้",
    "hand in": "ส่งการบ้านของคุณภายในวันศุกร์นะ",
    "hand out": "คุณครูแจกใบงานให้นักเรียน",
    "leave out": "อย่าตกหล่นรายละเอียดสำคัญส่วนไหนไปนะ",
    "look after": "เธอช่วยดูแลน้องชายของเธอ",
    "look up": "ลองเปิดหาความหมายคำนี้ในพจนานุกรมดูสิ",
    "point out": "คุณครูชี้ให้เห็นจุดที่ผิดพลาด",
    "put on": "สวมเสื้อแจ็กเก็ตของเธอไว้ด้วยนะ",
    "set up": "พวกเขาร่วมกันก่อตั้งบริษัทใหม่",
    "show up": "เขาไม่มาปรากฏตัวตรงเวลา",
    "take off": "เครื่องบินทะยานขึ้นสู่ท้องฟ้าแล้ว",
    "work out": "พวกเราช่วยกันคิดแผนจนลงตัวได้สำเร็จ",
    "in spite of": "แม้ฝนจะตกหนัก แต่กิจกรรมกลางแจ้งก็ยังคงดำเนินต่อไป",
    "a long shot": "การจะชนะอาจมีโอกาสน้อย แต่ก็ยังพอเป็นไปได้",
    "a piece of cake": "ควิซรอบนี้ง่ายเหมือนปอกกล้วยเข้าปากเลย",
    "out of the question": "การยกเลิกสอบเป็นไปไม่ได้เลยโดยสิ้นเชิง",
    "under no circumstances": "ไม่ว่ากรณีใดก็ตาม ห้ามแบ่งปันรหัสผ่านของคุณเด็ดขาด",
    "take over": "ผู้จัดการคนใหม่เข้ามารับช่วงต่อดูแลแผนกเมื่อเดือนที่แล้ว",
    "work on": "นักวิจัยกำลังพัฒนาวิธีการรักษาแบบใหม่",
    "rely on": "นักเรียนหลายคนพึ่งพาแหล่งข้อมูลออนไลน์เวลาทำรายงาน",
    "according to": "ตามรายงานระบุว่า การออกกำลังกายสม่ำเสมอช่วยให้หลับดีขึ้น",
    "because of": "งานถูกเลื่อนออกไปเนื่องจากฝนตกหนัก",
    "even though": "แม้ว่างานจะยาก แต่นักเรียนก็ทำจนเสร็จสมบูรณ์",
    "rather than": "บริษัทเลือกซ่อมอุปกรณ์แทนที่จะซื้อเครื่องใหม่มาเปลี่ยน",
    "such as": "กิจกรรมกลางแจ้ง เช่น การปั่นจักรยาน ช่วยเพิ่มความฟิตได้",
    "so that": "คำแนะนำถูกปรับให้เข้าใจง่ายขึ้นเพื่อให้ทุกคนทำตามได้",
    "as long as": "คุณยืมอุปกรณ์ไปใช้ได้ตราบใดที่นำมาคืนตรงเวลา",
    "unless": "แผนนี้จะล้มเหลวหากทีมไม่ปรับเปลี่ยนแนวทาง",
    "despite": "แม้จะมีราคาสูง แต่หลายคนก็เลือกตัวเลือกที่ปลอดภัยกว่า",
    "whereas": "เรียนออนไลน์มีความยืดหยุ่น ขณะที่เรียนในห้องได้โต้ตอบกันโดยตรง",
    "in fact": "สินค้าดูเรียบง่าย แต่ความจริงแล้วใช้เทคโนโลยีขั้นสูง",
    "for example": "กิจกรรมหลายอย่าง เช่น เดินป่าและว่ายน้ำ ช่วยลดความเครียดได้",
    "save money": "การซื้อของเป็นแพ็กใหญ่ช่วยให้ครอบครัวประหยัดเงินได้",
    "give out": "อาสาสมัครแจกอาหารฟรีให้ผู้คน",
    "look for": "เรากำลังมองหาแหล่งข้อมูลที่น่าเชื่อถือ",
    "take on": "บริษัทกำลังรับสมัครพนักงานใหม่เพิ่ม",
    "turn on": "เปิดคอมพิวเตอร์แล้วเปิดไฟล์ขึ้นมาได้เลย",
    "write down": "จดประเด็นสำคัญจากการบรรยายลงไปด้วยนะ",
    "at risk": "หากไม่มีการคุ้มครอง สัตว์เหล่านี้จะตกอยู่ในความเสี่ยง",
    "by mistake": "อีเมลถูกส่งไปผิดคนโดยไม่ได้ตั้งใจ",
    "in advance": "กรุณาจองตั๋วล่วงหน้าก่อนเดินทาง",
    "under the weather": "วันนี้ฉันรู้สึกไม่ค่อยสบายเท่าไร",
    "break the ice": "คุณครูเล่ามุกตลกเพื่อทำให้บรรยากาศผ่อนคลายขึ้น",
    "at the moment": "ตอนนี้ฉันยังไม่สะดวกรับสาย/ตอบคำถาม",
    "no longer": "ห้องสมุดไม่ได้เปิดให้บริการวันอาทิตย์อีกต่อไปแล้ว",
    "not at all": "“ขอบคุณนะ” “ไม่เป็นไรเลย”",
    "no problem.": "“ขอบคุณที่ช่วยนะ” “ไม่มีปัญหาเลย”",
    "you’re welcome.": "“ขอบคุณครับ” “ด้วยความยินดีครับ”",
    "as a whole": "ควรพิจารณารายงานในภาพรวมมากกว่าดูแค่ตัวเลขเดียว",
    "at first": "ตอนแรกงานดูเหมือนจะยาก แต่คำอธิบายก็ชัดเจนดี",
    "at least": "กรุณาใช้เวลาอย่างน้อยยี่สิบนาทีทบทวนบทความ",
    "at once": "เจ้าหน้าที่ตอบสนองทันทีเมื่อสัญญาณเตือนภัยดังขึ้น",
    "by the time": "ตอนที่เราไปถึง การประชุมก็เริ่มไปแล้ว",
    "make sure": "อย่าลืมกดบันทึกงานให้แน่ใจก่อนปิดแอปนะ",
    "on average": "โดยเฉลี่ยนักเรียนใช้เวลาฝึกประมาณสี่สิบนาที",
    "so far": "จนถึงตอนนี้ แผนการอ่านหนังสือแบบใหม่ได้ผลดีมาก",
    "build confidence": "การฝึกพูดช่วยสร้างความมั่นใจได้ดีขึ้น",
    "go ahead": "ถ้าทุกคนเห็นพ้องกัน เราก็เดินหน้าตามแผนได้เลย",
    "sounds good": "“เลิกเรียนแล้วเจอกันนะ” “ฟังดูดีเลย ตกลง”",
    "no worries": "“ขอโทษที่มาสายนะ” “ไม่เป็นไร สบายมาก”",
    "not really": "“คุณชอบที่คนเยอะๆ ไหม” “ก็ไม่ค่อยเท่าไรนะ”",
    "of course": "“ช่วยฉันหน่อยได้ไหม” “ได้แน่นอน”",
    "i agree": "“ห้องสมุดควรเปิดให้นานขึ้นนะ” “ฉันเห็นด้วย”",
    "i’m not sure": "“คุณรู้คำตอบไหม” “ฉันไม่แน่ใจเหมือนกัน”",
    "let me check": "“ห้องว่างอยู่ไหม” “ขอฉันเช็กดูก่อนนะ”",
    "good for you": "“ในที่สุดฉันก็ทำโปรเจกต์เสร็จแล้ว” “ยินดีด้วยนะ เก่งมาก!”",
    "i see": "“ประชุมเริ่มสี่โมงเย็นนะ” “อ๋อ เข้าใจแล้ว”",
    "why not": "“ไปอ่านหนังสือที่ห้องสมุดกันไหม” “เอาสิ ทำไมจะไม่ไปล่ะ”",
    "fair enough": "“ฉันขอเวลาเช็กข้อมูลเพิ่มหน่อยนะ” “เข้าใจได้ โอเคเลย”",
    "good point": "“เราควรตรวจสอบจากทั้งสองแหล่งข้อมูลนะ” “เป็นประเด็นที่ดีมาก”",
    "i’d rather": "คืนนี้ฉันอยากอ่านหนังสืออยู่บ้านมากกว่า",
    "right away": "เดี๋ยวฉันส่งข้อมูลให้ทันทีเลย",
    "on time": "กรุณามาถึงให้ตรงเวลาสำหรับการสัมภาษณ์",
    "after all": "ท้ายที่สุดเราก็ตัดสินใจอยู่ต่อ",
    "in case": "พกร่มไปด้วยนะเผื่อฝนตก",
    "thanks to": "ต้องขอบคุณเส้นทางรถเมล์สายใหม่ที่ทำให้เดินทางง่ายขึ้นเยอะ",
    "based on": "ข้อสรุปนี้อ้างอิงจากข้อมูลตลอดสามปีที่ผ่านมา",
    "as soon as": "ไปถึงแล้วรีบโทรหาฉันทันทีเลยนะ",
    "as well as": "คอร์สนี้ครอบคลุมทั้งไวยากรณ์และคำศัพท์",
    "instead of": "ใช้ขนส่งสาธารณะแทนการขับรถมาคนเดียวเถอะ",
    "at most": "งานนี้น่าจะใช้เวลาอย่างมากที่สุดสิบนาที",
    "for free": "นักเรียนสามารถใช้บริการนี้ได้ฟรีไม่มีค่าใช้จ่าย",
    "not yet": "ยังเลย ฉันกำลังอ่านบทความอยู่",
    "that’s fine": "ไม่เป็นไร เราค่อยมาทำต่อพรุ่งนี้ก็ได้",
    "that’s a good idea": "เป็นความคิดที่ดีมาก ลองทำดูกันเถอะ",
    "i think so": "ฉันคิดว่าใช่นะ แต่ขอฉันเช็กอีกรอบก่อน",
    "what do you think?": "คุณคิดยังไงกับตัวเลือกนี้บ้าง",
    "i understand": "ฉันเข้าใจแล้ว ไปข้อต่อไปกันเลย",
    "exactly": "ใช่เลย นั่นแหละคือใจความหลัก",
    "probably": "ก็น่าจะใช่นะ แต่เราควรดูบริบทก่อน",
    "maybe": "บางทีเราอาจจะลองอีกตัวเลือกหนึ่งดูนะ"
  };

  /* ============================================================================
     2. NATURAL THAI TRANSLATIONS FOR ALL 80 SPEAKING IDIOMS (ex.qTh + exTh)
     ============================================================================ */
  var IDIOM_Q_TH = {
    "idm-01": "วันเสาร์นี้เรากำลังจัดกลุ่มติว มีใครสนใจไหม?",
    "idm-02": "ทีมเราขาดผู้เล่นอีกคนสำหรับการแข่ง อยากมาร่วมไหม?",
    "idm-03": "ถ้านายช่วยติวเลขให้ฉัน เดี๋ยวฉันช่วยติวอังกฤษให้นายเอง",
    "idm-04": "เธอจะมางานเลี้ยงวันเกิดพลอยใช่ไหม?",
    "idm-05": "ควิซเคมีเมื่อกี้ยากกว่าที่ฉันคิดไว้เยอะเลย",
    "idm-06": "ลูกพี่ลูกน้องของฉันเพิ่งย้ายมาอยู่ห้องเดียวกับเธอ",
    "idm-07": "เรานัดเจอกันบ่ายวันพฤหัสบดีไหม?",
    "idm-08": "ลองทำข้อสอบจำลองเพิ่มอีกสักชุดก่อนสอบจริงดีไหม?",
    "idm-09": "ขอโทษนะ ฉันมาถึงก่อนหกโมงเย็นไม่ได้จริงๆ",
    "idm-10": "ตอนนี้ช่วยฉันย้ายกล่องพวกนี้หน่อยได้ไหม?",
    "idm-11": "ช่วยเปิดประตูค้างไว้ให้ฉันหน่อยได้ไหม?",
    "idm-12": "พวกเรากำลังจะไปตลาดกลางคืน จะไปด้วยกันไหม?",
    "idm-13": "วันอาทิตย์นี้อยากมาตีแบดมินตันด้วยกันไหม?",
    "idm-14": "คืนนี้พวกเราจะดูหนังสยองขวัญกัน สนใจไหม?",
    "idm-15": "วันศุกร์นี้มาซ้อมด้วยกันได้ไหม?",
    "idm-16": "คุณอยากออกไปนำเสนอเป็นคนแรกไหม?",
    "idm-17": "เรายกเลิกทริปไปเลยแล้วค่อยขอเงินคืนทีหลังได้ไหม?",
    "idm-18": "ฉันขอเล่าไอเดียเรื่องทริปของห้องให้ฟังหน่อยได้ไหม?",
    "idm-19": "เธอดูยุ่งๆ นะ มีอะไรให้ฉันช่วยไหม?",
    "idm-20": "ในห้องนี้อากาศอบอ้าวจริงๆ เลย",
    "idm-21": "กล่องใบนี้หนักกว่าที่ฉันคิดไว้เยอะเลย",
    "idm-22": "ฉันเปิดไฟล์แนบบนมือถือไม่ได้เลย",
    "idm-23": "โต๊ะอื่นเต็มหมดทุกโต๊ะแล้ว",
    "idm-24": "เธอดูกังวลเรื่องโปรเจกต์จังเลยนะ",
    "idm-25": "แล้วฉันจะหาเธอเจอที่สนามบินได้ยังไงล่ะ?",
    "idm-26": "ควิซวิชาคณิตศาสตร์ยากไหม?",
    "idm-27": "ฉันใช้เครื่องชงกาแฟเครื่องนี้ไม่เป็นเลย",
    "idm-28": "เธอคิดว่าทีมเราจะชนะรอบชิงได้ไหม?",
    "idm-29": "เราควรไปขอให้อาจารย์พิมช่วยคอมเมนต์งานร่างไหม?",
    "idm-30": "อาจารย์จะยอมรับรายงานที่ส่งช้าไหมนะ?",
    "idm-31": "เธอกับพี่ชายเห็นตรงกันเรื่องแผนเที่ยววันหยุดไหม?",
    "idm-32": "พวกเขาเลือกสถานที่จัดงานแฟร์ได้หรือยัง?",
    "idm-33": "เธอคิดยังไงกับโปสเตอร์สองแบบนั้นบ้าง?",
    "idm-34": "ตกลงแล้วรายงานฉบับนี้ต้องการจะสื่ออะไรกันแน่?",
    "idm-35": "นั่นมันหนังที่แย่ที่สุดแห่งปีเลยใช่ไหมล่ะ?",
    "idm-36": "เราควรออกเดินทางไปงานเทศกาลกันกี่โมงดี?",
    "idm-37": "วันนี้เธอจะซื้อจักรยานเลยไหม?",
    "idm-38": "เธอสำรองข้อมูลไฟล์ในโน้ตบุ๊กบ่อยแค่ไหน?",
    "idm-39": "เราแปลไปแล้วตั้งหกหน้าแล้วนะ",
    "idm-40": "เธอคิดว่าเขาจะยอมมาช่วยพวกเราไหม?",
    "idm-41": "เรายังใช้ห้องเรียนเดิมอยู่หรือเปล่า?",
    "idm-42": "เรานั่งรถไฟรอบสิบโมงเช้าก็ได้นะ",
    "idm-43": "แล้วถ้าเครื่องปริ้นต์เกิดพังขึ้นมาอีกล่ะ?",
    "idm-44": "โปรเจกต์นี้ยากชะมัด ฉันอยากจะถอดใจแล้ว",
    "idm-45": "พรุ่งนี้ฉันจะไปคัดตัวนักแสดงละครเวทีโรงเรียน",
    "idm-46": "พรุ่งนี้ผลสอบของฉันจะประกาศแล้ว",
    "idm-47": "พวกเราระบายสีฉากเวทีติดต่อกันมาหกชั่วโมงแล้ว",
    "idm-48": "ฉันทำข้อสอบซ้อมตกอีกแล้ว",
    "idm-49": "ไม่อยากเชื่อเลยว่าฉันส่งงานไม่ทันกำหนด",
    "idm-50": "ฉันไม่ผ่านเข้ารอบการแข่งขัน",
    "idm-51": "คาบเรียนของเธอมักมีแบบฝึกหัดเสริมให้ตอนท้ายตลอดเลย",
    "idm-52": "ขอบคุณที่ชวนฉันมากินมื้อเย็นที่บ้านคืนนี้นะ",
    "idm-53": "คราวนี้ให้ฉันจ่ายค่ากาแฟเองเถอะ",
    "idm-54": "ฉันไม่ได้เจอเธอมาตั้งแต่สมัยประถมเลยนะ!",
    "idm-55": "ในงานเลี้ยงต้อนรับไม่มีใครยอมคุยกันเลย",
    "idm-56": "ข้าวเหนียวมะม่วงจานนี้ราคาเท่าไรครับ?",
    "idm-57": "นั่นนกเดินมาพอดีเลย",
    "idm-58": "ขอโทษนะ ฉันลืมเอาสมุดของเธอมาคืน",
    "idm-59": "ประตูนี้ค่อนข้างแคบนะ",
    "idm-60": "ขอบคุณมากๆ เลยที่ช่วยนะ",
    "idm-61": "เธอจำได้ไหมว่าต้องเอาสายต่อโปรเจกเตอร์มาด้วย?",
    "idm-62": "ใครเป็นคนไปบอกทุกคนเรื่องงานปาร์ตี้เซอร์ไพรส์เนี่ย?",
    "idm-63": "เธอรู้มาก่อนไหมว่าไหมจะมาเยี่ยมสัปดาห์นี้?",
    "idm-64": "ทำไมทอมดูเครียดและกังวลขนาดนั้นล่ะ?",
    "idm-65": "ฉันเพิ่งได้รับเลือกให้เล่นเป็นตัวเอกเลย!",
    "idm-66": "ทำไมวันนี้เจนดูมีความสุขจังเลย?",
    "idm-67": "หน้าเธอซีดๆ นะ โอเคหรือเปล่า?",
    "idm-68": "นั่นเป็นคอนเสิร์ตที่ดีที่สุดเท่าที่ฉันเคยดูมาเลย",
    "idm-69": "ยินดีด้วยนะที่ชนะการโต้วาทีระดับประเทศ!",
    "idm-70": "เอ่อ คือว่า เรื่องเงินที่ฉันยืมไปเมื่อเดือนก่อนน่ะ…",
    "idm-71": "ฉันก็ยังทำรายงานวิทยาศาสตร์ไม่เสร็จเหมือนกัน",
    "idm-72": "สัปดาห์หน้าฉันจะรู้ผลทุนการศึกษาแล้ว",
    "idm-73": "จะไปเดินห้างกับพวกเราไหม?",
    "idm-74": "ฉันประหม่าจังเลยที่จะโทรไปร้องเรียนกับทางโรงแรม",
    "idm-75": "ช่างสร้างบ้านเสร็จภายในเวลาแค่สองสัปดาห์เอง",
    "idm-76": "ฉันตื่นเต้นมากที่จะต้องพรีเซนต์เป็นภาษาอังกฤษพรุ่งนี้",
    "idm-77": "แจ็กเก็ตตัวนี้วันนี้ลดครึ่งราคาเลยนะ",
    "idm-78": "เธอได้ซื้อมือถือเครื่องใหม่ที่อยากได้ไหม?",
    "idm-79": "ขอวางแฟ้มไว้บนโต๊ะของคุณได้ไหมครับ?",
    "idm-80": "สถานที่จัดปฐมนิเทศวันศุกร์มีการเปลี่ยนแปลงหรือเปล่า?"
  };

  /* ============================================================================
     3. +10 AUTHENTIC 5-BLANK TGAT1 TEXT COMPLETION PASSAGES (+50 BLANKS)
     ============================================================================ */
  var TC_PASSAGES_V59 = [
    {
      id: 'tc-v59-01',
      title: 'Neighborhood Repair Cafés',
      genre: 'Community & Sustainability',
      fams: ['tc.passive', 'tc.relative', 'tc.connector', 'tc.gerund-inf', 'tc.word-form'],
      text: 'Every first Saturday of the month, a community hall in Chiang Mai turns into a lively repair café. Broken lamps, toasters, and bicycles {{1}} by volunteer technicians free of charge. Visitors {{2}} bring faulty items are encouraged to sit beside the volunteers and learn basic troubleshooting skills. {{3}} buying a brand-new appliance is often faster, repairing older models keeps tons of electronic waste out of landfills. Organizers say they look forward to {{4}} similar workshops in neighboring districts next term. For many residents, the project shows that practical {{5}} can strengthen both budgets and friendships.',
      blanks: [
        { n: 1, fam: 'tc.passive', opts: ['repair', 'are repaired', 'repairing', 'have repaired'], ans: 1, why: 'ประธานคือสิ่งของที่เสีย (Broken lamps, toasters, and bicycles) ซ่อมตัวเองไม่ได้และมี by volunteer technicians → ใช้ Passive ปัจจุบัน are repaired' },
        { n: 2, fam: 'tc.relative', opts: ['which', 'whom', 'who', 'whose'], ans: 2, why: 'ขยายคน (Visitors) และตามด้วยกริยา bring ทันที (ทำหน้าที่ประธาน) → ใช้ who' },
        { n: 3, fam: 'tc.connector', opts: ['Despite', 'Although', 'Because of', 'Therefore'], ans: 1, why: 'หลังช่องเป็นอนุประโยคครบ (buying a brand-new appliance is often faster) และความหมายขัดแย้งกับประโยคหลัง → ใช้ Although' },
        { n: 4, fam: 'tc.gerund-inf', opts: ['launch', 'launching', 'launched', 'be launched'], ans: 1, why: 'look forward to มี to เป็นบุพบท ต้องตามด้วย V-ing เสมอ → launching' },
        { n: 5, fam: 'tc.word-form', opts: ['cooperate', 'cooperative', 'cooperation', 'cooperatively'], ans: 2, why: 'หลังคุณศัพท์ practical ต้องเป็นคำนามเพื่อทำหน้าที่ประธานของ clause → cooperation' }
      ]
    },
    {
      id: 'tc-v59-02',
      title: 'Why Short Walks Spark Better Ideas',
      genre: 'Cognitive Science',
      fams: ['tc.tense', 'tc.agreement', 'tc.participle', 'tc.preposition', 'tc.connector'],
      text: 'When students feel stuck on a difficult essay, sitting longer at a desk rarely helps. A recent study at two universities {{1}} that a twelve-minute walk outdoors boosts creative thinking by nearly half. The rhythmic movement of walking, along with fresh visual scenery, {{2}} the brain to form unexpected connections. Participants {{3}} in quiet courtyard paths generated far more original solutions than those who stayed indoors. Researchers emphasized that the benefit depends {{4}} moving at a relaxed pace rather than exercising intensely. {{5}}, many study coaches now advise taking a brief stroll between revision blocks.',
      blanks: [
        { n: 1, fam: 'tc.tense', opts: ['has shown', 'is showing', 'was shown', 'showing'], ans: 0, why: 'งานวิจัยล่าสุด (A recent study) ที่ส่งผลความจริงมาถึงปัจจุบัน และเป็น Active (งานวิจัยแสดงให้เห็น) → ใช้ Present Perfect has shown' },
        { n: 2, fam: 'tc.agreement', opts: ['allow', 'allows', 'are allowing', 'were allowed'], ans: 1, why: 'หัวประธานตัวจริงคือ The rhythmic movement (เอกพจน์) ส่วน along with fresh visual scenery เป็นส่วนขยายเท่านั้น → ใช้กริยาเอกพจน์ allows' },
        { n: 3, fam: 'tc.participle', opts: ['walked', 'walk', 'walking', 'to walk'], ans: 2, why: 'ประโยคมีกริยาแท้แล้ว (generated) และผู้เข้าร่วมเดินเอง (Active) → ลดรูป Relative Clause เหลือ V-ing คือ walking' },
        { n: 4, fam: 'tc.preposition', opts: ['at', 'on', 'with', 'for'], ans: 1, why: 'กริยาวลีตายตัวคือ depend on (ขึ้นอยู่กับ) → ใช้ on' },
        { n: 5, fam: 'tc.connector', opts: ['However', 'Consequently', 'Whereas', 'Despite'], ans: 1, why: 'ประโยคหลังเป็นผลสรุปจากงานวิจัยก่อนหน้าและตามด้วยเครื่องหมายคอมมา → ใช้ Consequently (ส่งผลให้)' }
      ]
    },
    {
      id: 'tc-v59-03',
      title: 'Night Markets Going Cashless',
      genre: 'Economy & Technology',
      fams: ['tc.tense', 'tc.connector', 'tc.conditional', 'tc.passive', 'tc.word-form'],
      text: 'Five years ago, most street-food vendors relied almost entirely on small banknotes and coins. Since mobile QR codes became widespread, however, digital payments {{1}} the evening rush at local night markets. Vendors no longer waste time counting change, {{2}} customers can split bills in seconds. {{3}} the internet signal drop during a crowded festival, stall owners still keep a small cash box nearby as a backup. Older merchants who were initially hesitant {{4}} step-by-step support by university volunteers. Today, faster checkouts have noticeably improved customer {{5}} across dozens of markets.',
      blanks: [
        { n: 1, fam: 'tc.tense', opts: ['transformed', 'have transformed', 'transforming', 'had transformed'], ans: 1, why: 'เห็นจุดเวลา Since + V2 (became) → ประโยคหลักต้องใช้ Present Perfect (have transformed)' },
        { n: 2, fam: 'tc.connector', opts: ['and', 'unless', 'despite', 'because of'], ans: 0, why: 'สองประโยคเสริมกันในทิศทางบวก (แม่ค้าไม่ต้องเสียเวลาทอนเงิน และลูกค้าหารบิลได้ไว) → ใช้ and' },
        { n: 3, fam: 'tc.conditional', opts: ['If', 'Should', 'Had', 'Unless'], ans: 1, why: 'โครงสร้างละ If แบบ Type 1: Should + S + V1 (Should the internet signal drop = If the signal should drop)' },
        { n: 4, fam: 'tc.passive', opts: ['offered', 'were offered', 'offering', 'have offered'], ans: 1, why: 'มี by university volunteers บอกชัดว่าพ่อค้าแม่ค้า "ได้รับ" การช่วยเหลือในอดีต → Passive were offered' },
        { n: 5, fam: 'tc.word-form', opts: ['satisfy', 'satisfied', 'satisfactory', 'satisfaction'], ans: 3, why: 'ตำแหน่งกรรมหลัง customer (compound noun: customer satisfaction = ความพึงพอใจของลูกค้า) ต้องเป็นคำนาม → satisfaction' }
      ]
    },
    {
      id: 'tc-v59-04',
      title: 'Quiet Corners in Busy Schools',
      genre: 'Education & Design',
      fams: ['tc.article-quant', 'tc.relative', 'tc.gerund-inf', 'tc.agreement', 'tc.participle'],
      text: 'Modern school buildings are often lively, yet {{1}} students need a calm place to recharge during lunch breaks. Architects in Khon Kaen recently redesigned an unused corridor, {{2}} now features wooden benches, soft lighting, and potted ferns. Teachers noticed that students who spend ten minutes {{3}} quietly before afternoon classes concentrate much better. Neither loud announcements nor corridor traffic {{4}} allowed near the reading nook. {{5}} by the positive feedback from parents and learners, three nearby schools plan to build similar zones next year.',
      blanks: [
        { n: 1, fam: 'tc.article-quant', opts: ['much', 'many', 'a little', 'every'], ans: 1, why: 'students เป็นคำนามนับได้พหูพจน์ → ใช้ many (ส่วน much/a little ใช้นามนับไม่ได้ และ every ตามด้วยเอกพจน์)' },
        { n: 2, fam: 'tc.relative', opts: ['that', 'where', 'which', 'what'], ans: 2, why: 'อยู่หลังคอมมา (ห้ามใช้ that) และหลังช่องเป็นกริยา features เลย (ขาดประธาน) → ใช้ which ไม่ใช่ where' },
        { n: 3, fam: 'tc.gerund-inf', opts: ['read', 'to read', 'reading', 'being read'], ans: 2, why: 'โครงสร้าง spend + เวลา + V-ing → spend ten minutes reading' },
        { n: 4, fam: 'tc.agreement', opts: ['is', 'are', 'were', 'have'], ans: 0, why: 'โครงสร้าง Neither A nor B ผันกริยาตามประธานตัวใกล้ (corridor traffic = นามนับไม่ได้ เอกพจน์) → ใช้ is' },
        { n: 5, fam: 'tc.participle', opts: ['Encouraging', 'Encouraged', 'To encourage', 'Encourage'], ans: 1, why: 'ประธานประโยคหลัก (three nearby schools) "ได้รับกำลังใจ/แรงบันดาลใจ" จากผลตอบรับ (Passive) → ใช้ V3 Encouraged' }
      ]
    },
    {
      id: 'tc-v59-05',
      title: 'Urban Rooftop Beekeeping',
      genre: 'Urban Ecology',
      fams: ['tc.passive', 'tc.connector', 'tc.modal', 'tc.word-form', 'tc.tense'],
      text: 'Across several Asian cities, flat office rooftops {{1}} into miniature gardens that shelter stingless bees. {{2}} heavy traffic on the streets below, rooftop hives often stay surprisingly healthy because city parks bloom year-round. City planners explain that residents {{3}} worry about aggressive swarms, as native stingless species rarely defend themselves by biting. Beyond producing small jars of honey, the colonies play a {{4}} role in pollinating balcony vegetables. By the end of this decade, environmentalists expect that rooftop habitats {{5}} a standard feature of green architecture.',
      blanks: [
        { n: 1, fam: 'tc.passive', opts: ['are transforming', 'are being transformed', 'transformed', 'transform'], ans: 1, why: 'ดาดฟ้า (rooftops) ไม่สามารถเปลี่ยนตัวเองได้ ต้อง "กำลังถูกเปลี่ยน" → Present Continuous Passive: are being transformed' },
        { n: 2, fam: 'tc.connector', opts: ['Although', 'Despite', 'Whereas', 'Because'], ans: 1, why: 'หลังช่องเป็นนามวลี (heavy traffic on the streets below) ไม่มีกริยาแท้ + ความหมายขัดแย้ง → ใช้ Despite' },
        { n: 3, fam: 'tc.modal', opts: ['mustn’t', 'needn’t', 'couldn’t', 'wouldn’t'], ans: 1, why: 'ความหมายคือ "ไม่จำเป็นต้องกังวล" (ไม่ใช่ห้าม) → ใช้ needn’t' },
        { n: 4, fam: 'tc.word-form', opts: ['vital', 'vitally', 'vitality', 'vitalize'], ans: 0, why: 'หน้าคำนาม role ต้องเป็นคำคุณศัพท์ (play a vital role = มีบทบาทสำคัญยิ่ง) → vital' },
        { n: 5, fam: 'tc.tense', opts: ['became', 'will have become', 'become', 'are becoming'], ans: 1, why: 'มี By the end of this decade (ภายในสิ้นทศวรรษนี้) → ใช้ Future Perfect: will have become' }
      ]
    },
    {
      id: 'tc-v59-06',
      title: 'How Podcasts Changed Daily Commutes',
      genre: 'Media & Study Habits',
      fams: ['tc.gerund-inf', 'tc.relative', 'tc.compare', 'tc.connector', 'tc.agreement'],
      text: 'Long bus and skytrain rides used to feel wasted, but audio learning has changed how students use travel time. Many high schoolers now avoid {{1}} endlessly through social feeds and instead listen to ten-minute English summaries. Choosing episodes {{2}} hosts speak clearly at a moderate pace makes comprehension much easier. Listening twice to one short episode is often far {{3}} effective than playing five long talks in the background. {{4}} you commute for just twenty minutes each way, you can finish over a hundred mini-lessons in a semester. A growing number of language teachers now {{5}} short audio clips alongside weekly worksheets.',
      blanks: [
        { n: 1, fam: 'tc.gerund-inf', opts: ['scroll', 'to scroll', 'scrolling', 'scrolled'], ans: 2, why: 'กริยา avoid ต้องตามด้วย Gerund (V-ing) เสมอ → scrolling' },
        { n: 2, fam: 'tc.relative', opts: ['who', 'which', 'whose', 'where'], ans: 2, why: 'หลังช่องเป็นคำนาม hosts (พิธีกรของตอนนั้นๆ) แสดงความเป็นเจ้าของ → ใช้ whose' },
        { n: 3, fam: 'tc.compare', opts: ['much', 'more', 'most', 'very'], ans: 1, why: 'มี far ขยายขั้นกว่าและมี than ข้างหลัง → far more effective than' },
        { n: 4, fam: 'tc.connector', opts: ['Even if', 'Unless', 'Despite', 'Because of'], ans: 0, why: 'ความหมาย "แม้ว่าคุณจะเดินทางแค่เที่ยวละ 20 นาที ก็ยังเรียนจบได้เป็นร้อยบท" → ใช้ Even if + Clause' },
        { n: 5, fam: 'tc.agreement', opts: ['assigns', 'assign', 'has assigned', 'is assigning'], ans: 1, why: 'A (growing) number of + พหูพจน์ = จำนวนมาก (พหูพจน์) ต่างจาก The number of → ใช้กริยาพหูพจน์ assign' }
      ]
    },
    {
      id: 'tc-v59-07',
      title: '3D-Printed Clay Tiles for Coral Reefs',
      genre: 'Marine Science',
      fams: ['tc.passive', 'tc.participle', 'tc.preposition', 'tc.word-form', 'tc.tense'],
      text: 'When warming oceans damage coral reefs, young coral larvae struggle to find solid surfaces where they can settle. To speed up recovery, marine biologists have designed terracotta tiles {{1}} with tiny ridges that mimic natural reef skeletons. Once the tiles {{2}} onto the seabed, baby corals attach to the grooves within weeks. The project focuses {{3}} using biodegradable clay instead of concrete, which reduces carbon emissions during production. Early underwater photos show an encouraging {{4}} in fish diversity around the restored sites. Before this method was tested in 2021, divers {{5}} far more time manually gluing fragments onto rocks.',
      blanks: [
        { n: 1, fam: 'tc.participle', opts: ['print', 'printing', 'printed', 'to print'], ans: 2, why: 'กระเบื้อง (tiles) ถูกพิมพ์ขึ้นมา (Passive) และประโยคมีกริยาแท้ have designed แล้ว → ลดรูปเหลือ V3 printed' },
        { n: 2, fam: 'tc.passive', opts: ['place', 'are placed', 'placing', 'were placing'], ans: 1, why: 'กระเบื้องวางตัวเองไม่ได้ ต้อง "ถูกวาง" และเล่ากระบวนการทั่วไป → are placed' },
        { n: 3, fam: 'tc.preposition', opts: ['in', 'to', 'on', 'for'], ans: 2, why: 'กริยาวลีตายตัวคือ focus on (มุ่งเน้นไปที่) → ใช้ on' },
        { n: 4, fam: 'tc.word-form', opts: ['expand', 'expansive', 'expansion', 'expansively'], ans: 2, why: 'หลัง an encouraging (article + adj) ต้องเป็นคำนาม → expansion' },
        { n: 5, fam: 'tc.tense', opts: ['spend', 'have spent', 'had spent', 'will spend'], ans: 2, why: 'Before + V2 (was tested in 2021) → เหตุการณ์ที่เกิดก่อนหน้านั้นในอดีตใช้ Past Perfect: had spent' }
      ]
    },
    {
      id: 'tc-v59-08',
      title: 'Micro-Libraries at Commuter Stations',
      genre: 'Public Culture',
      fams: ['tc.conditional', 'tc.noun-clause', 'tc.connector', 'tc.gerund-inf', 'tc.article-quant'],
      text: 'Small glass bookshelves have recently appeared beside ticket gates at several suburban rail stations. The rule is refreshingly simple: commuters may take any paperback home, {{1}} they leave another book on their next trip. Staff members were amazed by {{2}} quickly the shelves rotated every week, ranging from mystery novels to exam guides. {{3}} the racks are unmanned, very few volumes have ever gone missing. Volunteers stop by twice a week {{4}} damaged covers and organize titles by genre. With {{5}} effort and zero membership fees, the shelves have turned waiting platforms into welcoming reading corners.',
      blanks: [
        { n: 1, fam: 'tc.conditional', opts: ['unless', 'provided that', 'otherwise', 'despite'], ans: 1, why: 'เงื่อนไขเชิงบวก "โดยมีเงื่อนไขว่าต้องนำอีกเล่มมาวางคืน" → ใช้ provided that (= if)' },
        { n: 2, fam: 'tc.noun-clause', opts: ['what', 'how', 'which', 'that'], ans: 1, why: 'ขยายคำวิเศษณ์ quickly ใน Noun Clause (amazed by how quickly...) → ใช้ how' },
        { n: 3, fam: 'tc.connector', opts: ['Even though', 'Because', 'Due to', 'Therefore'], ans: 0, why: 'ความหมายขัดแย้ง (แม้ชั้นวางจะไม่มีเจ้าหน้าที่เฝ้า แต่หนังสือแทบไม่หายเลย) + ตามด้วย Clause → ใช้ Even though' },
        { n: 4, fam: 'tc.gerund-inf', opts: ['repair', 'repairing', 'to repair', 'repaired'], ans: 2, why: 'บอกจุดประสงค์ (แวะมาเพื่อซ่อมปกและจัดหมวด) → ใช้ Infinitive of purpose: to repair' },
        { n: 5, fam: 'tc.article-quant', opts: ['few', 'many', 'little', 'several'], ans: 2, why: 'effort เป็นคำนามนับไม่ได้ และบริบทสื่อว่าใช้ความพยายาม/งบเพียงเล็กน้อย → ใช้ little' }
      ]
    },
    {
      id: 'tc-v59-09',
      title: 'Protecting Coastal Mangroves',
      genre: 'Climate Adaptation',
      fams: ['tc.correlative', 'tc.passive', 'tc.result-clause', 'tc.relative', 'tc.word-form'],
      text: 'Mangrove forests act as natural shields along tropical coastlines. Their tangled roots {{1}} trap rich sediment but also slow down powerful storm surges before waves hit villages. In recent decades, large stretches of coastline {{2}} by shrimp farms and rapid construction. The loss of natural barriers became {{3}} severe that several fishing towns suffered repeated flooding during high tides. Local cooperatives, {{4}} livelihoods depend directly on healthy crabs and fish, have teamed up with schools to replant saplings. Scientists stress that long-term {{5}} requires protecting young trees for at least five years after planting.',
      blanks: [
        { n: 1, fam: 'tc.correlative', opts: ['either', 'neither', 'not only', 'both'], ans: 2, why: 'ข้างหลังมี but also → ต้องจับคู่ Correlative Conjunction: not only ... but also' },
        { n: 2, fam: 'tc.passive', opts: ['cleared', 'have been cleared', 'are clearing', 'have cleared'], ans: 1, why: 'In recent decades (ถึงปัจจุบัน) + มี by shrimp farms (ถูกถางทำลาย) → Present Perfect Passive: have been cleared' },
        { n: 3, fam: 'tc.result-clause', opts: ['such', 'so', 'too', 'very'], ans: 1, why: 'โครงสร้าง so + adj (severe) + that + Clause → ใช้ so (ถ้า such ต้องมีคำนามตามหลัง)' },
        { n: 4, fam: 'tc.relative', opts: ['who', 'which', 'whose', 'whom'], ans: 2, why: 'แสดงความเป็นเจ้าของ (อาชีพของสหกรณ์ท้องถิ่น: whose livelihoods) → ใช้ whose' },
        { n: 5, fam: 'tc.word-form', opts: ['succeed', 'successful', 'successfully', 'success'], ans: 3, why: 'ตำแหน่งประธานของ clause หลัง long-term (adj) ต้องเป็นคำนาม → success' }
      ]
    },
    {
      id: 'tc-v59-10',
      title: 'Reclaiming Deep Focus Before Exams',
      genre: 'Digital Wellbeing',
      fams: ['tc.causative', 'tc.wish', 'tc.gerund-inf', 'tc.connector', 'tc.preposition'],
      text: 'Many exam candidates keep their phones face-up on the study desk, unaware that every buzzing alert breaks concentration for several minutes. Some students even have a friend {{1}} their social media password during the final month before TGAT1. Afterward, almost everyone says they wish they {{2}} that simple boundary much earlier in the term. Instead of {{3}} to check messages every ten minutes, scheduling two short phone breaks keeps anxiety low. {{4}}, placing the phone in another room removes the urge to glance at the screen. Good study habits depend less on willpower than {{5}} designing a distraction-free desk.',
      blanks: [
        { n: 1, fam: 'tc.causative', opts: ['change', 'changed', 'changing', 'to change'], ans: 0, why: 'โครงสร้าง Causative: have + คน (a friend) + V1 ไม่ผัน (change) = ให้เพื่อนช่วยเปลี่ยนให้' },
        { n: 2, fam: 'tc.wish', opts: ['set', 'had set', 'would set', 'have set'], ans: 1, why: 'wish + Past Perfect (had + V3) ใช้แสดงความเสียดายเรื่องในอดีต (earlier in the term) → had set' },
        { n: 3, fam: 'tc.gerund-inf', opts: ['stop', 'to stop', 'stopping', 'stopped'], ans: 2, why: 'หลังบุพบท of (Instead of) ต้องตามด้วย V-ing → stopping' },
        { n: 4, fam: 'tc.connector', opts: ['Moreover', 'However', 'Unless', 'Although'], ans: 0, why: 'เสริมข้อแนะนำอีกข้อในทิศทางเดียวกัน + มีคอมมาตามหลัง → ใช้ Moreover (นอกจากนี้)' },
        { n: 5, fam: 'tc.preposition', opts: ['in', 'on', 'at', 'with'], ans: 1, why: 'โครงสร้างขนาน (parallel) จาก depend less on willpower than on designing... → ใช้ on' }
      ]
    }
  ];

  /* ============================================================================
     4. +70 TARGETED GRAMMAR ITEMS (+10 EACH FOR THE 7 THIN FAMILIES)
     ============================================================================ */
  var THIN_GRAMMAR_BOOST = [
    // --- tc.perfect-cont (+10 -> 26 items) ---
    { i: 'V59-PC-01', f: 'tc.perfect-cont', s: 'She ___ English idioms for two hours, so her notebook is already full of examples.', o: ['has been reviewing', 'reviewed', 'is reviewed', 'had reviewed'], a: 0, h: 'ทำต่อเนื่องมาจนถึงปัจจุบัน + เห็นผล (is full)', w: 'การกระทำเริ่มในอดีตและทำต่อเนื่องมาถึงปัจจุบัน (for two hours + ปัจจุบัน is full) ใช้ Present Perfect Continuous: has been reviewing', d: 2 },
    { i: 'V59-PC-02', f: 'tc.perfect-cont', s: 'By the time the bus finally arrived, the commuters ___ in the rain for forty minutes.', o: ['have been waiting', 'had been waiting', 'are waiting', 'waited'], a: 1, h: 'ต่อเนื่องก่อนเหตุการณ์อดีต (arrived)', w: 'By the time + V2 (arrived) คู่กับระยะเวลา for forty minutes → ใช้ Past Perfect Continuous: had been waiting', d: 2 },
    { i: 'V59-PC-03', f: 'tc.perfect-cont', s: 'How long ___ at this research clinic before you transferred to the Bangkok branch?', o: ['have you been working', 'had you been working', 'were you working', 'do you work'], a: 1, h: 'ถามระยะเวลาต่อเนื่องก่อนเหตุการณ์อดีต (transferred)', w: 'ถามระยะเวลาต่อเนื่องที่เกิดก่อนอดีต (before you transferred) → ใช้ Past Perfect Continuous: had you been working', d: 3 },
    { i: 'V59-PC-04', f: 'tc.perfect-cont', s: 'The municipality ___ solar streetlights along the canal since early January.', o: ['has been installing', 'installed', 'installs', 'was installing'], a: 0, h: 'since early January + เน้นความต่อเนื่อง', w: 'มี since early January แสดงว่าทำต่อเนื่องมาจนถึงปัจจุบัน → ใช้ has been installing', d: 1 },
    { i: 'V59-PC-05', f: 'tc.perfect-cont', s: 'His eyes are red because he ___ small print on his phone all afternoon.', o: ['reads', 'had been reading', 'has been reading', 'will be reading'], a: 2, h: 'ผลในปัจจุบัน (are red) + all afternoon', w: 'ผลปรากฏในปัจจุบัน (are red) จากการกระทำต่อเนื่องทั้งบ่าย → ใช้ Present Perfect Continuous: has been reading', d: 1 },
    { i: 'V59-PC-06', f: 'tc.perfect-cont', s: 'They were exhausted because they ___ stage props since six in the morning.', o: ['have been painting', 'had been painting', 'are painting', 'paint'], a: 1, h: 'ผลในอดีต (were exhausted) + since', w: 'ผลในอดีต (were exhausted) จากการทำต่อเนื่องก่อนหน้านั้น → ใช้ Past Perfect Continuous: had been painting', d: 2 },
    { i: 'V59-PC-07', f: 'tc.perfect-cont', s: 'Our debate team ___ every weekday evening to prepare for the regional finals.', o: ['has been rehearsing', 'rehearsed', 'had been rehearsing', 'will rehearse'], a: 0, h: 'ทำต่อเนื่องมาเรื่อยๆ จนถึงปัจจุบัน', w: 'เน้นความต่อเนื่องของการซ้อมจนถึงปัจจุบันเพื่อเตรียมรอบชิง → ใช้ has been rehearsing', d: 1 },
    { i: 'V59-PC-08', f: 'tc.perfect-cont', s: 'Before the bridge opened last year, villagers ___ small ferries across the river for decades.', o: ['have been taking', 'had been taking', 'are taking', 'take'], a: 1, h: 'Before + V2 + for decades', w: 'ต่อเนื่องเป็นเวลาหลายสิบปีก่อนสะพานเปิดในอดีต (opened) → ใช้ Past Perfect Continuous: had been taking', d: 2 },
    { i: 'V59-PC-09', f: 'tc.perfect-cont', s: 'It ___ nonstop since midnight, so several low-lying roads are now flooded.', o: ['rained', 'had been raining', 'has been raining', 'rains'], a: 2, h: 'since midnight + ผลปัจจุบัน (are now flooded)', w: 'ฝนตกต่อเนื่องตั้งแต่เที่ยงคืนจนตอนนี้ถนนท่วม → ใช้ Present Perfect Continuous: has been raining', d: 1 },
    { i: 'V59-PC-10', f: 'tc.perfect-cont', s: 'The librarian noticed that someone ___ helpful notes inside the margins all semester.', o: ['has been writing', 'had been writing', 'writes', 'is writing'], a: 1, h: 'noticed (V2) + ต่อเนื่องตลอดเทอมก่อนหน้า', w: 'กริยาหลักเป็นอดีต (noticed) และเหตุการณ์เกิดต่อเนื่องมาก่อนหน้านั้น → ใช้ had been writing', d: 3 },

    // --- tc.future-perfect (+10 -> 26 items) ---
    { i: 'V59-FP-01', f: 'tc.future-perfect', s: 'By Friday evening, the committee ___ all sixty scholarship applications.', o: ['will review', 'will have reviewed', 'has reviewed', 'reviewed'], a: 1, h: 'By + เวลาอนาคต → Future Perfect', w: 'By Friday evening บอกว่าเหตุการณ์จะเสร็จสิ้นก่อนจุดเวลาในอนาคต → ใช้ will have + V3 (will have reviewed)', d: 1 },
    { i: 'V59-FP-02', f: 'tc.future-perfect', s: 'By the time the guests arrive at seven, the volunteers ___ the dining hall.', o: ['will have decorated', 'decorated', 'have decorated', 'will decorate'], a: 0, h: 'By the time + Present Simple → Future Perfect', w: 'โครงสร้าง By the time + V1 คู่กับ Future Perfect (will have decorated)', d: 2 },
    { i: 'V59-FP-03', f: 'tc.future-perfect', s: 'Next October, Dr. Malee ___ marine biology at this faculty for twenty years.', o: ['teaches', 'will have taught', 'has taught', 'taught'], a: 1, h: 'จุดเวลาอนาคต (Next October) + for twenty years', w: 'เมื่อถึงตุลาคมหน้าจะครบ 20 ปีพอดี → ใช้ Future Perfect: will have taught', d: 2 },
    { i: 'V59-FP-04', f: 'tc.future-perfect', s: 'We expect that the new skytrain extension ___ its safety tests by December.', o: ['will have completed', 'completed', 'completes', 'has completed'], a: 0, h: 'by December → เสร็จก่อนธันวาคม', w: 'มี by December (ภายในเดือนธันวาคม) → ใช้ Future Perfect: will have completed', d: 1 },
    { i: 'V59-FP-05', f: 'tc.future-perfect', s: 'Hopefully, all team members ___ their slides before tomorrow’s rehearsal starts.', o: ['will have uploaded', 'uploaded', 'upload', 'had uploaded'], a: 0, h: 'before + Present Simple (starts) → Future Perfect', w: 'จะอัปโหลดเสร็จเรียบร้อยก่อนการซ้อมพรุ่งนี้เริ่ม → ใช้ will have uploaded', d: 2 },
    { i: 'V59-FP-06', f: 'tc.future-perfect', s: 'By 2030, the town ___ half of its diesel buses with electric models.', o: ['replaces', 'replaced', 'will have replaced', 'has replaced'], a: 2, h: 'By 2030 → Future Perfect', w: 'By + ปีในอนาคต (2030) ต้องใช้ Future Perfect: will have replaced', d: 1 },
    { i: 'V59-FP-07', f: 'tc.future-perfect', s: 'If you keep studying twenty words a day, you ___ six hundred words by the end of the month.', o: ['will have mastered', 'mastered', 'have mastered', 'master'], a: 0, h: 'by the end of the month → Future Perfect', w: 'เสร็จสมบูรณ์ภายในสิ้นเดือน → ใช้ will have mastered', d: 1 },
    { i: 'V59-FP-08', f: 'tc.future-perfect', s: 'By the time we reach the pier, the morning ferry ___ already ___.', o: ['will / leave', 'will / have left', 'has / left', 'had / left'], a: 1, h: 'By the time + V1 → will have + V3', w: 'เมื่อเราไปถึงท่าเรือ เรือรอบเช้าคงออกไปแล้ว → ใช้ will already have left', d: 2 },
    { i: 'V59-FP-09', f: 'tc.future-perfect', s: 'By next semester, the library ___ more than two thousand e-books to its catalogue.', o: ['will have added', 'added', 'adds', 'had added'], a: 0, h: 'By next semester → Future Perfect', w: 'ภายในเทอมหน้าจะเพิ่มเสร็จแล้ว → ใช้ will have added', d: 1 },
    { i: 'V59-FP-10', f: 'tc.future-perfect', s: 'Do you think the carpenters ___ the roof repairs before the monsoon arrives?', o: ['finish', 'finished', 'will have finished', 'have finished'], a: 2, h: 'before + Present Simple (arrives) ในอนาคต', w: 'คาดการณ์ว่าจะซ่อมเสร็จก่อนหน้าฝนจะมาถึง → ใช้ will have finished', d: 2 },

    // --- tc.causative (+10 -> 26 items) ---
    { i: 'V59-CS-01', f: 'tc.causative', s: 'We need to have the air conditioner ___ before the exam room gets too warm.', o: ['service', 'servicing', 'serviced', 'to service'], a: 2, h: 'have + สิ่งของ + V3', w: 'แอร์ถูกช่างตรวจซ่อม (Passive Causative) → have + object + V3 (serviced)', d: 1 },
    { i: 'V59-CS-02', f: 'tc.causative', s: 'The coach had every runner ___ for ten minutes before starting the sprint.', o: ['stretch', 'stretched', 'stretching', 'to stretch'], a: 0, h: 'have + คน + V1 ไม่ผัน', w: 'โครงสร้าง Active Causative: have + person (every runner) + bare infinitive (stretch)', d: 2 },
    { i: 'V59-CS-03', f: 'tc.causative', s: 'She got her older brother ___ her scholarship essay for grammar slips.', o: ['proofread', 'to proofread', 'proofreading', 'proofreaded'], a: 1, h: 'get + คน + to V1', w: 'ต่างจาก have: โครงสร้าง get + person ต้องตามด้วย to + V1 → to proofread', d: 2 },
    { i: 'V59-CS-04', f: 'tc.causative', s: 'Where did you get your passport photo ___ so quickly?', o: ['take', 'taking', 'taken', 'to take'], a: 2, h: 'get + สิ่งของ + V3', w: 'รูปถ่ายถูกถ่าย (Passive) → get + thing + V3 (taken)', d: 1 },
    { i: 'V59-CS-05', f: 'tc.causative', s: 'The bright sunshine made the hikers ___ their sunglasses immediately.', o: ['put on', 'to put on', 'putting on', 'puts on'], a: 0, h: 'make + กรรม + V1 ไม่ผัน', w: 'โครงสร้าง make + someone + bare infinitive (ไม่ใส่ to) → put on', d: 1 },
    { i: 'V59-CS-06', f: 'tc.causative', s: 'The museum will not let visitors ___ flash photography near the old manuscripts.', o: ['use', 'to use', 'using', 'used'], a: 0, h: 'let + กรรม + V1 ไม่ผัน', w: 'โครงสร้าง let + someone + V1 (ไม่มี to) → use', d: 1 },
    { i: 'V59-CS-07', f: 'tc.causative', s: 'After the storm, the school had the fallen branches ___ from the courtyard.', o: ['clear', 'clearing', 'cleared', 'to clear'], a: 2, h: 'have + สิ่งของ (branches) + V3', w: 'กิ่งไม้ถูกเก็บกวาดออกไป → have + object + V3 (cleared)', d: 2 },
    { i: 'V59-CS-08', f: 'tc.causative', s: 'I finally got my laptop battery ___ at the service center downtown.', o: ['replace', 'replacing', 'replaced', 'to replace'], a: 2, h: 'get + สิ่งของ (battery) + V3', w: 'แบตเตอรี่ถูกเปลี่ยน → get + object + V3 (replaced)', d: 1 },
    { i: 'V59-CS-09', f: 'tc.causative', s: 'The supervisor had the interns ___ the survey sheets by district.', o: ['sort', 'sorted', 'sorting', 'to sort'], a: 0, h: 'have + คน (interns) + V1', w: 'ให้เด็กฝึกงานเป็นคนคัดแยกเอง (Active) → have + person + V1 (sort)', d: 2 },
    { i: 'V59-CS-10', f: 'tc.causative', s: 'Students were made ___ their phones in lockers before entering the test hall.', o: ['leave', 'to leave', 'leaving', 'left'], a: 1, h: 'Passive ของ make → be made + to V1', w: 'เมื่อ make อยู่ในรูป Passive (were made) ต้องเติม to กลับมา → were made to leave', d: 3 },

    // --- tc.result-clause (+10 -> 26 items) ---
    { i: 'V59-RC-01', f: 'tc.result-clause', s: 'The lecture was ___ engaging that nobody checked their watch once.', o: ['such', 'so', 'too', 'very'], a: 1, h: 'so + adj + that', w: 'หน้าช่องมี adj เดี่ยว (engaging) ไม่มีคำนามตามหลัง → ใช้ so ... that', d: 1 },
    { i: 'V59-RC-02', f: 'tc.result-clause', s: 'It was ___ a sudden downpour that the street market closed in minutes.', o: ['so', 'such', 'too', 'very'], a: 1, h: 'such + a/an + adj + noun + that', w: 'มีคำนามเอกพจน์ (a sudden downpour) ตามหลัง → ใช้ such ... that', d: 1 },
    { i: 'V59-RC-03', f: 'tc.result-clause', s: 'There were ___ many applicants that the university added a second interview day.', o: ['such', 'so', 'too', 'enough'], a: 1, h: 'ข้อยกเว้น: so + many/much/few/little + noun', w: 'หน้า many, much, few, little ต้องใช้ so แม้จะมีคำนามตามหลัง → so many applicants that', d: 2 },
    { i: 'V59-RC-04', f: 'tc.result-clause', s: 'The suitcase was ___ heavy for the child to lift onto the luggage rack.', o: ['so', 'such', 'too', 'enough'], a: 2, h: 'too + adj + for someone + to V1', w: 'ความหมายเชิงลบว่า "หนักเกินกว่าจะยกไหว" + ตามด้วย to V1 → ใช้ too', d: 1 },
    { i: 'V59-RC-05', f: 'tc.result-clause', s: 'Is the audio recording clear ___ for everyone at the back of the room to hear?', o: ['too', 'so', 'such', 'enough'], a: 3, h: 'adj + enough + to V1', w: 'enough วางหลังคุณศัพท์ (clear enough) เพื่อบอกความเพียงพอ → ใช้ enough', d: 1 },
    { i: 'V59-RC-06', f: 'tc.result-clause', s: 'They gave ___ helpful feedback that our final draft improved dramatically.', o: ['so', 'such', 'too', 'very'], a: 1, h: 'such + adj + uncountable noun + that', w: 'feedback เป็นนามนับไม่ได้ (ไม่ต้องมี a) + มี adj ขยาย → ใช้ such helpful feedback that', d: 2 },
    { i: 'V59-RC-07', f: 'tc.result-clause', s: 'He spoke ___ rapidly that even the note-takers struggled to keep up.', o: ['such', 'so', 'too', 'enough'], a: 1, h: 'so + adv + that', w: 'rapidly เป็นคำวิเศษณ์ (adverb) → ใช้ so rapidly that', d: 1 },
    { i: 'V59-RC-08', f: 'tc.result-clause', s: 'We have ___ little time left that we must prioritize the reading section first.', o: ['such', 'so', 'too', 'very'], a: 1, h: 'so + little + uncountable noun + that', w: 'หน้า little (บอกปริมาณน้อย) ใช้ so แม้จะมีคำนาม time ตามหลัง → so little time that', d: 3 },
    { i: 'V59-RC-09', f: 'tc.result-clause', s: 'The diagram wasn’t detailed ___ to explain how the water filter works.', o: ['too', 'so', 'enough', 'such'], a: 2, h: 'not + adj + enough + to V1', w: 'วางหลังคุณศัพท์ detailed + ตามด้วย to V1 → detailed enough to explain', d: 2 },
    { i: 'V59-RC-10', f: 'tc.result-clause', s: '___ convincing was her opening argument that the entire panel nodded in agreement.', o: ['Such', 'So', 'Too', 'Very'], a: 1, h: 'Inversion: So + adj + be + S + that', w: 'รูป Inversion ย้าย So + adj (So convincing) ขึ้นต้นประโยคแล้วสลับ was her opening argument → ใช้ So', d: 3 },

    // --- tc.correlative (+10 -> 26 items) ---
    { i: 'V59-CR-01', f: 'tc.correlative', s: 'You can submit the essay ___ online through the portal or in person at Room 204.', o: ['neither', 'both', 'either', 'not only'], a: 2, h: 'either ... or', w: 'ข้างหลังมีคำว่า or → จับคู่ Correlative Conjunction: either ... or', d: 1 },
    { i: 'V59-CR-02', f: 'tc.correlative', s: 'Neither the bus schedule ___ the train timetable has been updated for the holiday.', o: ['or', 'nor', 'and', 'but'], a: 1, h: 'neither ... nor', w: 'Neither ต้องจับคู่กับ nor เสมอ (ห้ามใช้ or)', d: 1 },
    { i: 'V59-CR-03', f: 'tc.correlative', s: 'The workshop covers both academic reading strategies ___ everyday speaking idioms.', o: ['or', 'nor', 'and', 'but also'], a: 2, h: 'both ... and', w: 'both จับคู่กับ and เสมอ → both A and B', d: 1 },
    { i: 'V59-CR-04', f: 'tc.correlative', s: 'Not only did the café reduce plastic cups, ___ it also offered discounts for tumblers.', o: ['and', 'or', 'but', 'yet'], a: 2, h: 'not only ... but also', w: 'คู่ของ Not only คือ but (... also) → ใช้ but', d: 2 },
    { i: 'V59-CR-05', f: 'tc.correlative', s: 'We are still unsure ___ to take the morning ferry or wait until the wind calms down.', o: ['either', 'whether', 'neither', 'both'], a: 1, h: 'whether ... or (ไม่แน่ใจว่าจะ...หรือ...)', w: 'หลัง unsure + to V ... or ... ใช้ whether ... or', d: 2 },
    { i: 'V59-CR-06', f: 'tc.correlative', s: 'No sooner had the bell rung ___ students hurried out toward the canteen.', o: ['when', 'then', 'than', 'that'], a: 2, h: 'No sooner ... than', w: 'โครงสร้างตายตัว: No sooner + had + S + V3 + than (ห้ามใช้ when หรือ then)', d: 3 },
    { i: 'V59-CR-07', f: 'tc.correlative', s: 'Hardly had we set up the outdoor tents ___ a sudden gust of wind blew across the field.', o: ['than', 'when', 'that', 'then'], a: 1, h: 'Hardly / Scarcely ... when', w: 'Hardly / Scarcely ต้องจับคู่กับ when (ต่างจาก No sooner ที่ใช้ than)', d: 3 },
    { i: 'V59-CR-08', f: 'tc.correlative', s: 'Either the coordinator or the two assistants ___ responsible for unlocking the lab.', o: ['is', 'are', 'was', 'has been'], a: 1, h: 'Either A or B ผันกริยาตาม B', w: 'ประธานตัวใกล้กริยาคือ the two assistants (พหูพจน์) → ใช้ are', d: 2 },
    { i: 'V59-CR-09', f: 'tc.correlative', s: 'The new tablet is not only lightweight ___ remarkably durable for fieldwork.', o: ['and also', 'but also', 'or also', 'nor also'], a: 1, h: 'not only + adj + but also + adj', w: 'คู่โครงสร้างขนานคือ not only ... but also', d: 1 },
    { i: 'V59-CR-10', f: 'tc.correlative', s: 'Whether the rain stops ___ continues, the indoor exhibition will open at nine.', o: ['nor', 'and', 'or', 'but'], a: 2, h: 'Whether ... or', w: 'Whether จับคู่กับ or (ไม่ว่าฝนจะหยุดหรือไม่ก็ตาม)', d: 1 },

    // --- tc.wish (+10 -> 26 items) ---
    { i: 'V59-WS-01', f: 'tc.wish', s: 'I wish I ___ closer to the university so I wouldn’t spend two hours commuting.', o: ['live', 'lived', 'have lived', 'will live'], a: 1, h: 'wish + V2 = อยากให้ปัจจุบันเป็นอีกแบบ', w: 'ปรารถนาสิ่งตรงข้ามความจริงในปัจจุบัน → ใช้ wish + Past Simple (lived)', d: 1 },
    { i: 'V59-WS-02', f: 'tc.wish', s: 'She wishes she ___ more mock tests before sitting the real exam last month.', o: ['took', 'takes', 'had taken', 'would take'], a: 2, h: 'wish + had V3 = เสียดายอดีต (last month)', w: 'เสียดายเรื่องที่ผ่านไปแล้วในอดีต (last month) → ใช้ wish + Past Perfect (had taken)', d: 2 },
    { i: 'V59-WS-03', f: 'tc.wish', s: 'If only the library ___ open until midnight during finals week!', o: ['is', 'stayed', 'has stayed', 'will stay'], a: 1, h: 'If only + V2 (เหมือน wish ปัจจุบัน)', w: 'If only ใช้เหมือน wish: สมมติสิ่งตรงข้ามปัจจุบัน → ใช้ Past Simple (stayed)', d: 2 },
    { i: 'V59-WS-04', f: 'tc.wish', s: 'I wish my neighbor ___ playing loud music after eleven at night.', o: ['stops', 'would stop', 'had stopped', 'has stopped'], a: 1, h: 'wish + would + V1 = อยากให้คนอื่นเปลี่ยนพฤติกรรม', w: 'แสดงความรำคาญและอยากให้คนอื่นหยุดทำในอนาคต → ใช้ wish + would stop', d: 2 },
    { i: 'V59-WS-05', f: 'tc.wish', s: 'We all wish we ___ fluently in English without translating word for word.', o: ['can speak', 'could speak', 'speak', 'will speak'], a: 1, h: 'wish + could + V1 (ความสามารถในปัจจุบัน)', w: 'ปรารถนาความสามารถที่ยังไม่มีตอนนี้ → ใช้ could + V1 (could speak)', d: 1 },
    { i: 'V59-WS-06', f: 'tc.wish', s: 'He wished he ___ his umbrella before walking out into the sudden shower.', o: ['didn’t forget', 'hadn’t forgotten', 'wouldn’t forget', 'doesn’t forget'], a: 1, h: 'เสียดายที่ลืมไปแล้วก่อนออกไป → had + V3', w: 'การลืมร่มเกิดก่อนเดินออกไป (อดีต) → ใช้ Past Perfect: hadn’t forgotten', d: 2 },
    { i: 'V59-WS-07', f: 'tc.wish', s: 'If only I ___ how to fix this bicycle chain myself!', o: ['know', 'knew', 'have known', 'will know'], a: 1, h: 'If only + V2 = ตอนนี้ไม่รู้ อยากรู้', w: 'ตรงข้ามความจริงในปัจจุบัน → ใช้ Past Simple (knew)', d: 1 },
    { i: 'V59-WS-08', f: 'tc.wish', s: 'I wish there ___ a quiet park within walking distance of my dormitory.', o: ['is', 'were', 'has been', 'will be'], a: 1, h: 'wish + were (Subjunctive ปัจจุบัน)', w: 'ในประโยค wish/if only นิยมใช้ were กับทุกประธานเพื่อสมมติเรื่องตรงข้ามความจริงในปัจจุบัน', d: 2 },
    { i: 'V59-WS-09', f: 'tc.wish', s: 'They wish they ___ the earlier train; now they are stuck in evening traffic.', o: ['caught', 'had caught', 'catch', 'would catch'], a: 1, h: 'เสียดายรถไฟรอบก่อน (อดีต) → had caught', w: 'ไม่ได้ขึ้นรถไฟรอบก่อนไปแล้ว (อดีต) → ใช้ wish + Past Perfect (had caught)', d: 2 },
    { i: 'V59-WS-10', f: 'tc.wish', s: 'It’s high time we ___ our group slides instead of debating the font color.', o: ['finalize', 'finalized', 'have finalized', 'will finalize'], a: 1, h: 'It’s high time + S + V2', w: 'สำนวน It’s (high) time + S + V2 (ถึงเวลาที่ควรทำตั้งนานแล้ว) → ใช้ finalized', d: 3 },

    // --- tc.noun-clause (+10 -> 26 items) ---
    { i: 'V59-NC-01', f: 'tc.noun-clause', s: 'Could you tell me ___ the registration desk opens tomorrow morning?', o: ['what time does', 'what time', 'does what time', 'when does'], a: 1, h: 'Embedded question: Wh- + S + V (ห้ามสลับ does)', w: 'ในประโยคคำถามซ้อน (Noun Clause) ต้องเรียงตามลำดับประโยคบอกเล่า: what time + the registration desk + opens', d: 1 },
    { i: 'V59-NC-02', f: 'tc.noun-clause', s: '___ surprised the audience most was how calmly the youngest speaker answered.', o: ['That', 'What', 'Which', 'Where'], a: 1, h: 'What = สิ่งที่ (ทำหน้าที่ประธานได้ในตัว)', w: 'What surprised the audience most = สิ่งที่ทำให้ผู้ฟังประหลาดใจที่สุด (That ไม่สามารถเป็นประธานแทนสิ่งที่ขาดอยู่ได้)', d: 2 },
    { i: 'V59-NC-03', f: 'tc.noun-clause', s: 'Nobody knows for sure ___ the outdoor concert will be moved indoors.', o: ['that', 'whether', 'what', 'which'], a: 1, h: 'ความไม่แน่นอน (Yes/No) → whether / if', w: 'ไม่แน่ใจว่า "จะย้ายหรือไม่" → ใช้ whether', d: 1 },
    { i: 'V59-NC-04', f: 'tc.noun-clause', s: '___ regular sleep improves memory retention has been confirmed by dozens of studies.', o: ['What', 'That', 'Which', 'Who'], a: 1, h: 'That + ประโยคครบ (S+V+O) เป็นประธาน', w: 'อนุประโยคด้านหลังมี S+V+O ครบแล้ว (regular sleep improves memory retention) → ใช้ That นำหน้า Noun Clause (= การที่...)', d: 2 },
    { i: 'V59-NC-05', f: 'tc.noun-clause', s: 'Do you remember ___ left this blue umbrella beside the whiteboard?', o: ['whom', 'who', 'whose', 'which'], a: 1, h: 'ขาดประธานหน้ากริยา left → who', w: 'หลังช่องเป็นกริยา left ทันที ต้องการประธานที่เป็นคน → ใช้ who', d: 1 },
    { i: 'V59-NC-06', f: 'tc.noun-clause', s: 'The success of the campaign depends on ___ clearly the instructions are written.', o: ['what', 'how', 'that', 'which'], a: 1, h: 'how + adverb (clearly)', w: 'ขยายคำวิเศษณ์ clearly (เขียนได้ชัดเจนแค่ไหน) → ใช้ how', d: 2 },
    { i: 'V59-NC-07', f: 'tc.noun-clause', s: 'I have no idea ___ the library printer stopped working in the middle of my file.', o: ['why', 'what', 'which', 'whom'], a: 0, h: 'ถามหาเหตุผล + ประโยคหลังครบ → why', w: 'ประโยคหลังมี S+V ครบและสื่อความหมาย "ทำไมเครื่องปริ้นต์ถึงหยุดทำงาน" → ใช้ why', d: 1 },
    { i: 'V59-NC-08', f: 'tc.noun-clause', s: '___ finishes the lab report first can help clean the workbench.', o: ['Whoever', 'Whomever', 'Whatever', 'Whichever'], a: 0, h: 'ใครก็ตามที่ + กริยา (finishes) → Whoever', w: 'ทำหน้าที่ประธานของกริยา finishes (ใครก็ตามที่ทำเสร็จก่อน) → ใช้ Whoever', d: 3 },
    { i: 'V59-NC-09', f: 'tc.noun-clause', s: 'Please ask the guard where ___ the visitor badges after the tour.', o: ['should we return', 'we should return', 'do we return', 'returning'], a: 1, h: 'Noun Clause หลัง where → S + modal + V1', w: 'ประโยคบอกเล่าซ้อนหลัง where ต้องเรียง S + V (we should return) ห้ามสลับกริยาช่วยขึ้นหน้า', d: 2 },
    { i: 'V59-NC-10', f: 'tc.noun-clause', s: 'The fact ___ the bridge reopened ahead of schedule relieved local commuters.', o: ['which', 'what', 'that', 'where'], a: 2, h: 'The fact that + ประโยคครบ (Appositive Noun Clause)', w: 'โครงสร้าง The fact that + S+V (ข้อเท็จจริงที่ว่า...) ใช้ that เท่านั้น ห้ามใช้ which', d: 3 }
  ];

  /* ============================================================================
     5. +30 HIGH-YIELD COLLOCATION FRAMES & PHRASAL VERBS FOR TGAT1_CORPUS_DRILL
     ============================================================================ */
  var EXTRA_CORPUS_ITEMS = [
    // 15 high-yield Frames & Connectors
    { w: 'in light of', th: 'เมื่อพิจารณาจาก · ด้วยเหตุที่', pos: 'prep', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'ใช้ขึ้นต้นประโยคทางการในบทอ่าน TGAT1 ตามด้วยคำนาม (ห้ามตามด้วยประโยค S+V)', ex: 'In light of the recent flood, the school postponed the field trip.', exTh: 'เมื่อพิจารณาจากเหตุน้ำท่วมล่าสุด ทางโรงเรียนจึงเลื่อนการทัศนศึกษาออกไป' },
    { w: 'on behalf of', th: 'ในนามของ · แทน', pos: 'prep', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'พบบ่อยในจดหมายและบทสนทนางานพิธีการ (on behalf of + บุคคล/องค์กร)', ex: 'On behalf of the student council, I would like to thank our guests.', exTh: 'ในนามของสภานักเรียน ผมขอขอบคุณแขกผู้มีเกียรติทุกท่าน' },
    { w: 'with regard to', th: 'เกี่ยวกับ · ในเรื่องของ', pos: 'prep', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'ใช้เหมือน regarding / concerning ในอีเมลทางการ ตามด้วยคำนามหรือ V-ing', ex: 'I am writing with regard to the internship schedule.', exTh: 'ดิฉันเขียนมาเพื่อสอบถามเกี่ยวกับตารางการฝึกงาน' },
    { w: 'in accordance with', th: 'ตาม · ให้สอดคล้องกับ (กฎ/นโยบาย)', pos: 'prep', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'ใช้กับระเบียบ กฎหมาย หรือข้อตกลง (in accordance with the rules)', ex: 'All lab samples were stored in accordance with safety guidelines.', exTh: 'ตัวอย่างในห้องแล็บทั้งหมดถูกจัดเก็บตามแนวทางความปลอดภัย' },
    { w: 'by means of', th: 'โดยวิธี · ด้วยการใช้', pos: 'prep', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'บอกเครื่องมือหรือวิธีการ (เหมือน using / through)', ex: 'Remote villages receive clinic updates by means of solar radios.', exTh: 'หมู่บ้านห่างไกลได้รับข่าวสารจากคลินิกผ่านวิทยุพลังงานแสงอาทิตย์' },
    { w: 'at the expense of', th: 'โดยต้องแลกกับ · ทำให้เสียอีกอย่าง', pos: 'prep', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'ข้อสอบ Reading/TC ชอบใช้อธิบายผลเสียแฝง (ได้ A แต่เสีย B)', ex: 'Rapid growth should not come at the expense of local clean water.', exTh: 'การเติบโตอย่างรวดเร็วไม่ควรแลกมากับการสูญเสียน้ำสะอาดในท้องถิ่น' },
    { w: 'in terms of', th: 'ในแง่ของ · หากมองด้าน', pos: 'prep', cefr: 'B1', bridgeGroup: 'frame', clarityNote: 'ใช้จำกัดขอบเขตการเปรียบเทียบ (in terms of cost / quality / speed)', ex: 'In terms of durability, the bamboo frame outperformed plastic.', exTh: 'ในแง่ความทนทาน โครงไม้ไผ่ทำได้ดีกว่าพลาสติก' },
    { w: 'prior to', th: 'ก่อนหน้า (ทางการกว่า before)', pos: 'prep', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'to เป็นบุพบท → ตามด้วยคำนามหรือ V-ing เท่านั้น (prior to departing)', ex: 'Candidates must present their ID cards prior to entering the hall.', exTh: 'ผู้เข้าสอบต้องแสดงบัตรประจำตัวก่อนเข้าห้องสอบ' },
    { w: 'regardless of', th: 'โดยไม่คำนึงถึง · ไม่ว่า...จะเป็นอย่างไร', pos: 'prep', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'ตามด้วยคำนาม/V-ing (ห้ามตามด้วย Clause ตรงๆ ยกเว้นมี whether/what)', ex: 'The workshop is open to all students regardless of their major.', exTh: 'เวิร์กชอปนี้เปิดรับนักเรียนทุกคนโดยไม่จำกัดสายการเรียน' },
    { w: 'on the grounds that', th: 'ด้วยเหตุผลที่ว่า · บนพื้นฐานที่ว่า', pos: 'conj', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'ตามด้วยประโยคสมบูรณ์ (S+V) เพื่อยกเหตุผลทางการ', ex: 'The proposal was rejected on the grounds that it exceeded the budget.', exTh: 'ข้อเสนอถูกปฏิเสธด้วยเหตุผลที่ว่าใช้งบประมาณเกินกำหนด' },
    { w: 'in contrast to', th: 'ตรงกันข้ามกับ', pos: 'prep', cefr: 'B1', bridgeGroup: 'frame', clarityNote: 'ตามด้วยคำนาม (ต่างจาก In contrast, ที่วางหน้าประโยคและมีคอมมา)', ex: 'In contrast to last winter, rainfall has been unusually light.', exTh: 'ตรงกันข้ามกับฤดูหนาวปีที่แล้ว ปริมาณฝนปีนี้น้อยผิดปกติ' },
    { w: 'as opposed to', th: 'แทนที่จะเป็น · ตรงข้ามกับ', pos: 'prep', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'ใช้เปรียบเทียบสองสิ่งที่ต่างกันในประโยคเดียว', ex: 'The course tests practical reading skills as opposed to rote memorization.', exTh: 'คอร์สนี้วัดทักษะการอ่านใช้งานจริง แทนที่จะเป็นการท่องจำแบบนกแก้วนกขุนทอง' },
    { w: 'by no means', th: 'ไม่เลยแม้แต่น้อย · ไม่ใช่เรื่อง...เลย', pos: 'adv', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'ใช้เน้นปฏิเสธให้สุภาพแต่หนักแน่น (ออกบ่อยใน Speaking & Reading)', ex: 'The second passage was by no means easy, yet she finished on time.', exTh: 'บทอ่านที่สองไม่ได้ง่ายเลยแม้แต่น้อย แต่เธอก็ทำเสร็จทันเวลา' },
    { w: 'on the verge of', th: 'จวนเจียนจะ · เกือบจะ', pos: 'prep', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'of เป็นบุพบท → ตามด้วยคำนามหรือ V-ing (on the verge of collapsing)', ex: 'After months of drought, the reservoir was on the verge of drying up.', exTh: 'หลังภัยแล้งหลายเดือน อ่างเก็บน้ำก็จวนเจียนจะแห้งขอดแล้ว' },
    { w: 'for the sake of', th: 'เพื่อเห็นแก่ · เพื่อประโยชน์ของ', pos: 'prep', cefr: 'B2', bridgeGroup: 'frame', clarityNote: 'ใช้บอกเหตุผลเพื่อส่วนรวม (for the sake of clarity / safety)', ex: 'For the sake of clarity, the chart uses only three colors.', exTh: 'เพื่อความชัดเจน แผนภูมินี้จึงใช้สีเพียงสามสีเท่านั้น' },
    // 15 high-yield Phrasal Verbs
    { w: 'bring about', th: 'ก่อให้เกิด · นำมาซึ่ง (การเปลี่ยนแปลง)', pos: 'v', cefr: 'B2', bridgeGroup: 'phrasal', clarityNote: 'ใช้กับผลลัพธ์หรือการเปลี่ยนแปลงใหญ่ (= cause to happen) ต่างจาก bring up (เลี้ยงดู/ยกประเด็น)', ex: 'Community recycling programs can bring about lasting habits.', exTh: 'โครงการรีไซเคิลในชุมชนสามารถก่อให้เกิดนิสัยที่ยั่งยืนได้' },
    { w: 'come across', th: 'บังเอิญพบ · บังเอิญเจอ', pos: 'v', cefr: 'B1', bridgeGroup: 'phrasal', clarityNote: 'พบโดยไม่ได้ตั้งใจ (= find by chance) ไม่ต้องใช้ Passive', ex: 'I came across a great idiom list while organizing my old notes.', exTh: 'ฉันบังเอิญไปเจอรวมสำนวนดีๆ ตอนกำลังจัดสมุดโน้ตเก่า' },
    { w: 'cut down on', th: 'ลดปริมาณลง (อาหาร/การใช้จ่าย/เวลาหน้าจอ)', pos: 'v', cefr: 'B1', bridgeGroup: 'phrasal', clarityNote: 'มี 3 คำ ต้องมี on เสมอเมื่อตามด้วยกรรม (= reduce)', ex: 'Many students cut down on late-night caffeine before exam week.', exTh: 'นักเรียนหลายคนลดคาเฟอีนช่วงดึกลงก่อนสัปดาห์สอบ' },
    { w: 'fall behind', th: 'ตามไม่ทัน · ล้าหลังกว่ากำหนด', pos: 'v', cefr: 'B1', bridgeGroup: 'phrasal', clarityNote: 'มักใช้คู่ with (fall behind with coursework) ตรงข้ามกับ catch up with', ex: 'Missing three lectures caused him to fall behind with the readings.', exTh: 'การขาดเรียนสามคาบทำให้เขาอ่านเนื้อหาตามไม่ทัน' },
    { w: 'get rid of', th: 'กำจัด · ทิ้ง · เลิกนิสัย', pos: 'v', cefr: 'B1', bridgeGroup: 'phrasal', clarityNote: 'ต้องมี of เสมอก่อนคำนาม (get rid of clutter / bad habits)', ex: 'Clear your desk to get rid of visual distractions while studying.', exTh: 'จัดโต๊ะให้โล่งเพื่อกำจัดสิ่งรบกวนสายตาขณะอ่านหนังสือ' },
    { w: 'look into', th: 'ตรวจสอบ · สืบสวนรายละเอียด', pos: 'v', cefr: 'B1', bridgeGroup: 'phrasal', clarityNote: '= investigate พบบ่อยมากในอีเมลบริการลูกค้าและบทอ่านข่าว', ex: 'The IT team promised to look into the login error right away.', exTh: 'ทีมไอทีรับปากว่าจะรีบตรวจสอบปัญหาการเข้าสู่ระบบให้ทันที' },
    { w: 'make up for', th: 'ชดเชย · ทดแทนส่วนที่ขาด', pos: 'v', cefr: 'B2', bridgeGroup: 'phrasal', clarityNote: '= compensate for (3 คำ ต้องมี for)', ex: 'Extra weekend practice helped make up for the classes she missed.', exTh: 'การฝึกเพิ่มช่วงสุดสัปดาห์ช่วยชดเชยคาบเรียนที่เธอขาดไปได้' },
    { w: 'put up with', th: 'อดทนต่อ (เสียง/พฤติกรรมที่น่ารำคาญ)', pos: 'v', cefr: 'B2', bridgeGroup: 'phrasal', clarityNote: '= tolerate ออกสอบ Speaking & TC บ่อยมาก (ต่างจาก put off = เลื่อน)', ex: 'Residents had to put up with construction noise for two months.', exTh: 'ชาวบ้านต้องอดทนกับเสียงก่อสร้างอยู่นานถึงสองเดือน' },
    { w: 'run out of', th: 'ใช้หมด · ขาดแคลน (เวลา/ของ)', pos: 'v', cefr: 'B1', bridgeGroup: 'phrasal', clarityNote: 'run out of time = เวลาหมด (หัวใจของการบริหารเวลาทำ TGAT1)', ex: 'Pace yourself on Reading so you do not run out of time.', exTh: 'คุมจังหวะพาร์ต Reading ให้ดี เพื่อจะได้ไม่หมดเวลาก่อนทำครบ' },
    { w: 'set aside', th: 'กันไว้ · จัดสรรเวลาหรือเงินไว้โดยเฉพาะ', pos: 'v', cefr: 'B2', bridgeGroup: 'phrasal', clarityNote: 'ใช้กับเวลา/งบประมาณ (= reserve for a purpose)', ex: 'Set aside fifteen minutes every evening to review missed words.', exTh: 'กันเวลาไว้สิบห้านาทีทุกเย็นเพื่อทบทวนคำศัพท์ที่เคยพลาด' },
    { w: 'stand out', th: 'โดดเด่น · สะดุดตากว่าคนอื่น', pos: 'v', cefr: 'B1', bridgeGroup: 'phrasal', clarityNote: '= be noticeably better or easier to see (ไม่ต้องมีกรรม)', ex: 'Clear examples made her scholarship essay stand out from the rest.', exTh: 'ตัวอย่างที่ชัดเจนทำให้เรียงความขอทุนของเธอโดดเด่นกว่าคนอื่น' },
    { w: 'turn down', th: 'ปฏิเสธ (ข้อเสนอ/คำเชิญ) · หรี่เสียงลง', pos: 'v', cefr: 'B1', bridgeGroup: 'phrasal', clarityNote: '2 ความหมายออกสอบบ่อย: ปฏิเสธข้อเสนอ (= reject) และลดระดับเสียง/ไฟ', ex: 'He had to turn down the part-time job offer because of exam prep.', exTh: 'เขาจำต้องปฏิเสธข้อเสนองานพาร์ตไทม์เพราะต้องเตรียมตัวสอบ' },
    { w: 'wear out', th: 'สึกหรอจนใช้ไม่ได้ · ทำให้เหนื่อยล้าหมดแรง', pos: 'v', cefr: 'B1', bridgeGroup: 'phrasal', clarityNote: 'worn out (adj) แปลว่า เหนื่อยสุดๆ หรือ สึกหรอมาก', ex: 'Running two full mock tests back-to-back can wear out your focus.', exTh: 'การทำข้อสอบจำลองเต็มชุดสองรอบติดกันอาจทำให้สมาธิล้าหมดแรงได้' },
    { w: 'work out', th: 'หาทางออกได้ · คำนวณได้ · ออกกำลังกาย', pos: 'v', cefr: 'B1', bridgeGroup: 'phrasal', clarityNote: 'ในข้อสอบ TGAT1 มักออกความหมาย "แก้ปัญหา/ลงเอยด้วยดี" มากกว่าออกกำลังกาย', ex: 'Don’t worry about the schedule clash; we will work out a fair solution.', exTh: 'ไม่ต้องห่วงเรื่องตารางชนกัน เดี๋ยวเราจะช่วยกันหาทางออกที่ลงตัวเอง' },
    { w: 'back up', th: 'สำรองข้อมูล · สนับสนุนคำพูดด้วยหลักฐาน', pos: 'v', cefr: 'B1', bridgeGroup: 'phrasal', clarityNote: 'ในบทอ่านวิชาการ back up a claim = ยืนยันข้ออ้างด้วยหลักฐาน', ex: 'Always back up your inference with a specific sentence from the passage.', exTh: 'ยืนยันการอนุมานของคุณด้วยประโยคเฉพาะจากบทความเสมอ' }
  ];

  /* ============================================================================
     6. +120 VERIFIED WORD-TO-WEBP ICON MAPPINGS FOR TGAT1_WORD_PICS
     (Every single icon code exists in ./pics/*.webp & sw.js APP_SHELL)
     ============================================================================ */
  var WORD_PICS_V59 = {
    airport: '2708', aviation: '2708', airline: '2708', flight: '1f6eb', takeoff: '1f6eb', landing: '1f6ec',
    storm: '1f300', cyclone: '1f300', weather: '2601', overcast: '2601', forecast: '1f327', shower: '1f327',
    volcano: '1f30b', lava: '1f30b', planet: '1f30f', globe: '1f30f', world: '1f30f', global: '1f30f',
    night: '1f319', lunar: '1f319', sunlight: '1f31e', sunshine: '1f31e', solar: '1f31e', bright: '1f31e',
    forest: '1f333', woods: '1f333', nature: '1f333', blossom: '1f33c', bloom: '1f33c', breeze: '1f343', leaf: '1f343',
    apple: '1f34e', nutrition: '1f34e', beef: '1f356', protein: '1f356', meal: '1f35a', grain: '1f35a',
    bakery: '1f35e', loaf: '1f35e', cake: '1f370', pastry: '1f370', beverage: '1f375', drink: '1f375',
    gift: '1f381', reward: '1f381', festival: '1f389', ceremony: '1f389', degree: '1f393', university: '1f393', college: '1f393',
    concert: '1f3b5', melody: '1f3b5', song: '1f3b5', guitar: '1f3b8', band: '1f3b8',
    coast: '1f3d6', shore: '1f3d6', vacation: '1f3d6', urban: '1f3d9', skyline: '1f3d9', building: '1f3d9',
    drought: '1f3dc', arid: '1f3dc', tropical: '1f3dd', residence: '1f3e0', cottage: '1f3e1', yard: '1f3e1',
    clinic: '1f3e5', medical: '1f3e5', healthcare: '1f3e5', finance: '1f3e6', economy: '1f3e6', account: '1f3e6',
    resort: '1f3e8', accommodation: '1f3e8', shop: '1f3ea', retail: '1f3ea', market: '1f3ea',
    campus: '1f3eb', classroom: '1f3eb', education: '1f3eb', seafood: '1f41f', marine: '1f41f',
    clothing: '1f455', garment: '1f455', denim: '1f456', fashion: '1f457', purse: '1f45c',
    physician: '1f468', capsule: '1f48a', pharmacy: '1f48a', treatment: '1f48a',
    innovation: '1f4a1', solution: '1f4a1', liquid: '1f4a7', water: '1f4a7',
    wealth: '1f4b0', budget: '1f4b0', salary: '1f4b5', cash: '1f4b5', wage: '1f4b5',
    laptop: '1f4bb', software: '1f4bb', digital: '1f4bb', growth: '1f4c8', chart: '1f4c8', profit: '1f4c8', increase: '1f4c8',
    novel: '1f4d6', literature: '1f4d6', library: '1f4d6', message: '1f4e7', letter: '1f4e7',
    journalism: '1f4f0', headline: '1f4f0', article: '1f4f0', mobile: '1f4f1', smartphone: '1f4f1',
    photograph: '1f4f7', lens: '1f4f7', film: '1f4f9', cinema: '1f4f9', movie: '1f4f9', broadcast: '1f4fa', channel: '1f4fa',
    energy: '1f50b', charge: '1f50b', power: '26a1', electricity: '26a1', thunder: '26a1',
    security: '1f510', privacy: '1f510', password: '1f511', access: '1f511', flame: '1f525', heat: '1f525',
    research: '1f52c', laboratory: '1f9ea', chemistry: '1f9ea', biology: '1f9ec', dna: '1f9ec',
    author: '1f58a', signature: '1f58a', speech: '1f5e3', debate: '1f5e3', conversation: '1f5e3',
    anger: '1f620', furious: '1f620', sorrow: '1f622', grief: '1f622', exhausted: '1f629', fatigue: '1f629', nap: '1f634', rest: '1f634',
    railway: '1f686', subway: '1f686', platform: '1f689', commute: '1f68c', transit: '1f68c',
    officer: '1f693', enforcement: '1f693', cab: '1f695', vehicle: '1f697', drive: '1f697', transport: '1f69a', cargo: '1f69a',
    signal: '1f6a6', intersection: '1f6a6', entrance: '1f6aa', cycling: '1f6b2', walk: '1f6b6',
    visa: '1f6c2', immigration: '1f6c2', border: '1f6c2', warning: '1f6d1', halt: '1f6d1',
    emergency: '1f6df', safety: '1f6e1', defense: '1f6e1', protection: '1f6e1', highway: '1f6e3', lane: '1f6e3',
    dairy: '1f95b', ingredient: '1f9c2', mineral: '1f9c2', infection: '1f9a0', disease: '1f9a0',
    repair: '1f9f0', maintenance: '1f9f0', baggage: '1f9f3', suitcase: '1f9f3', laundry: '1f9fa',
    invoice: '1f9fe', bill: '1f9fe', seat: '1fa91', furniture: '1fa91', army: '1fa96', military: '1fa96',
    dental: '1faa5', rally: '1faa7', recycle: '267b', sustainability: '267b', environment: '267b',
    equipment: '2692', law: '2696', court: '2696', legal: '2696', peak: '26f0', summit: '26f0',
    sail: '26f5', ship: '26f5', vessel: '26f5', essay: '270d', draft: '270f', sketch: '270f',
    freeze: '2744', frost: '2744', winter: '2744', award: '2b50', achievement: '2b50'
  };

  /* ============================================================================
     7. 15-QUESTION QUICK DIAGNOSTIC PLACEMENT TEST (5 SPEAKING + 5 TC + 5 READING)
     ============================================================================ */
  var DIAG_QUESTIONS = [
    // Speaking (5)
    { id: 'DG-01', part: 'speaking', label: 'Speaking · Quick Response', stem: 'A: “We’re forming a TGAT1 study group on Sunday. Interested?”\nB: “___ I’ll bring the mock exam sheets.”', opts: ['Count me in.', 'Out of the question.', 'Never mind.', 'It slipped my mind.'], ans: 0, why: 'Count me in = เอาด้วย/นับฉันด้วย เข้ากับประโยคต่อมาว่าจะเอาชีตไปเอง' },
    { id: 'DG-02', part: 'speaking', label: 'Speaking · Polite Decline', stem: 'A: “Would you mind if I opened the window? It’s quite stuffy.”\nB: “___ Go right ahead.”', opts: ['Yes, please do.', 'Not at all.', 'I’m afraid so.', 'That’s too bad.'], ans: 1, why: 'คำถามขึ้นต้น Would/Do you mind...? (รังเกียจไหม) ถ้าอนุญาตต้องตอบเชิงปฏิเสธว่า Not at all (ไม่รังเกียจเลย)' },
    { id: 'DG-03', part: 'speaking', label: 'Speaking · Idiom', stem: 'A: “How did you find the vocabulary quiz today?”\nB: “___ I finished ten minutes early.”', opts: ['It cost an arm and a leg.', 'It was a piece of cake.', 'It was up in the air.', 'I was under the weather.'], ans: 1, why: 'ทำเสร็จเร็วกว่าเวลา 10 นาที → ง่ายมาก = a piece of cake' },
    { id: 'DG-04', part: 'speaking', label: 'Speaking · Empathy', stem: 'A: “I stayed up all night finishing this report, and my laptop crashed.”\nB: “___ Did you manage to save a backup?”', opts: ['Lucky you!', 'You can say that again.', 'Oh no, what a nightmare!', 'After you.'], ans: 2, why: 'เพื่อนเจอเรื่องแย่ต้องแสดงความเห็นใจ (Oh no, what a nightmare!)' },
    { id: 'DG-05', part: 'speaking', label: 'Speaking · Delay/Plan', stem: 'A: “Are you going to accept the summer camp offer today?”\nB: “I’m not sure yet. Let me ___ and tell you tomorrow.”', opts: ['break a leg', 'sleep on it', 'spill the beans', 'cut corners'], ans: 1, why: 'sleep on it = ขอเก็บไปคิดดูก่อนสักคืน เหมาะกับจะให้คำตอบพรุ่งนี้' },
    // Text Completion (5)
    { id: 'DG-06', part: 'tc', label: 'Text Completion · Agreement', stem: 'The rapid rise of short-form videos, combined with constant phone alerts, ___ made deep reading harder for many teenagers.', opts: ['have', 'has', 'are', 'were'], ans: 1, why: 'หัวประธานตัวจริงคือ The rapid rise (เอกพจน์) ตัดส่วนขยาย of... และ combined with... ออก → ใช้ has' },
    { id: 'DG-07', part: 'tc', label: 'Text Completion · Connector', stem: '___ facing a tight deadline, the student volunteers delivered every parcel on schedule.', opts: ['Although', 'Despite', 'However', 'Because'], ans: 1, why: 'หลังช่องเป็น V-ing (facing...) ไม่มีประธานและกริยาแท้ + ความหมายขัดแย้ง → ใช้ Despite' },
    { id: 'DG-08', part: 'tc', label: 'Text Completion · Gerund Trap', stem: 'Our faculty is looking forward to ___ exchange students from four partner universities next month.', opts: ['welcome', 'welcoming', 'welcomed', 'be welcomed'], ans: 1, why: 'look forward to มี to เป็นบุพบท ต้องตามด้วย V-ing → welcoming' },
    { id: 'DG-09', part: 'tc', label: 'Text Completion · Passive / Participle', stem: 'All scholarship essays ___ after 5 p.m. on Friday will not be considered by the panel.', opts: ['submitting', 'submitted', 'are submitted', 'submit'], ans: 1, why: 'ประโยคมีกริยาแท้แล้ว (will not be considered) และเรียงความ "ถูกส่ง" → ลดรูปเหลือ V3 submitted' },
    { id: 'DG-10', part: 'tc', label: 'Text Completion · Relative Clause', stem: 'The library installed quiet study pods, ___ has made group floors far less distracting.', opts: ['that', 'where', 'which', 'what'], ans: 2, why: 'หลังคอมมาห้ามใช้ that และหลังช่องเป็นกริยา has made (ขาดประธาน อ้างถึงทั้งประโยคหน้า) → ใช้ which' },
    // Reading & Vocab in Context (5)
    { id: 'DG-11', part: 'reading', label: 'Reading · Vocab in Context', stem: '“Rather than replacing printed textbooks entirely, the school adopted a hybrid model that combines paper handouts with interactive audio drills.”\nWhat does “hybrid” most likely mean?', opts: ['Outdated and expensive', 'Combining two different elements', 'Available only online', 'Difficult to maintain'], ans: 1, why: 'ประโยคขยายชัดว่า combines paper handouts with interactive audio drills = ผสมผสานสองรูปแบบเข้าด้วยกัน' },
    { id: 'DG-12', part: 'reading', label: 'Reading · Main Idea', stem: '“Studies show that re-reading highlighted notes feels comfortable, yet testing yourself with short recall questions builds far stronger long-term memory—even when you make mistakes at first.”\nWhat is the main point?', opts: ['Highlighting notes is completely useless.', 'Self-testing improves long-term memory better than passive re-reading.', 'Making mistakes lowers exam confidence.', 'Students should avoid taking written notes.'], ans: 1, why: 'ใจความหลักเปรียบเทียบว่า self-testing สร้างความจำระยะยาวได้ดีกว่าการอ่านทวนเฉยๆ' },
    { id: 'DG-13', part: 'reading', label: 'Reading · Inference', stem: '“Although the night shuttle runs every twenty minutes after 8 p.m., seating is limited to twenty passengers and standing is not permitted on the highway route.”\nWhat can be inferred?', opts: ['The shuttle stops operating at 8 p.m.', 'Late passengers may have to wait for the next shuttle if twenty seats are full.', 'Passengers prefer standing during short trips.', 'The shuttle is free for university students.'], ans: 1, why: 'จำกัด 20 ที่นั่งและห้ามยืน → หากครบ 20 คนแล้ว ผู้โดยสารที่มาทีหลังต้องรอคันถัดไป' },
    { id: 'DG-14', part: 'reading', label: 'Reading · Reference', stem: '“Urban tree canopies cool sidewalks by up to five degrees, yet city budgets often neglect them when paving new roads.”\nWhat does “them” refer to?', opts: ['sidewalks', 'five degrees', 'urban tree canopies', 'new roads'], ans: 2, why: 'neglect them อ้างกลับไปที่ประธานแรกคือ urban tree canopies (เรือนยอดต้นไม้ในเมือง)' },
    { id: 'DG-15', part: 'reading', label: 'Reading · Author’s Tone', stem: '“While the pilot bike-lane network still has awkward gaps near major junctions, rising daily ridership suggests the city is finally heading in the right direction.”\nWhat is the author’s tone?', opts: ['Cautiously optimistic', 'Strongly hostile', 'Completely indifferent', 'Sarcastic'], ans: 0, why: 'ยอมรับข้อจำกัด (awkward gaps) แต่ปิดท้ายเชิงบวก (heading in the right direction) → มองบวกอย่างระมัดระวัง (Cautiously optimistic)' }
  ];

  function scoreDiagnostic(answers) {
    var ans = Array.isArray(answers) ? answers : [];
    var parts = {
      speaking: { id: 'speaking', name: 'Speaking & สนทนา', correct: 0, total: 0 },
      tc: { id: 'tc', name: 'Text Completion & ไวยากรณ์', correct: 0, total: 0 },
      reading: { id: 'reading', name: 'Reading & ศัพท์ในบริบท', correct: 0, total: 0 }
    };
    var totalCorrect = 0;
    DIAG_QUESTIONS.forEach(function (q, i) {
      var p = parts[q.part];
      p.total++;
      if (ans[i] === q.ans) {
        p.correct++;
        totalCorrect++;
      }
    });
    var list = [parts.speaking, parts.tc, parts.reading].map(function (p) {
      return { id: p.id, name: p.name, correct: p.correct, total: p.total, pct: p.total ? Math.round((p.correct / p.total) * 100) : 0 };
    });
    var sorted = list.slice().sort(function (a, b) { return a.pct - b.pct; });
    var weakest = sorted[0];
    var pct = Math.round((totalCorrect / DIAG_QUESTIONS.length) * 100);
    var recWorld = 1, recCh = 1, headline = '', advice = '';
    if (pct < 45) {
      recWorld = 1; recCh = 1;
      headline = 'แนะนำเริ่มปูฐานจาก World 1 (บทที่ 1)';
      advice = 'ยังไม่ต้องรีบจับเวลาเต็มชุด ให้เก็บฐานศัพท์และโครงสร้างหลักใน World 1 แล้วคะแนนจะพุ่งไวที่สุด';
    } else if (pct >= 80 && weakest.pct >= 60) {
      recWorld = 5; recCh = 41;
      headline = 'พื้นฐานแข็งแรงมาก! พร้อมลุยสนามสอบจริง (World 5 · บทที่ 41)';
      advice = 'ทำได้ ' + pct + '% แนะนำเริ่มจับเวลาจำลองสอบเต็มชุด 60 นาที และเก็บจุดหลอกระดับสูงใน World 5';
    } else if (weakest.id === 'speaking') {
      recWorld = 2; recCh = 11;
      headline = 'จุดที่ควรเร่งก่อน: พาร์ต Speaking (World 2 · บทที่ 11)';
      advice = 'พาร์ตสนทนาเก็บคะแนนไวที่สุด แนะนำลุยสำนวนและน้ำเสียงตอบรับ/ปฏิเสธใน World 2 ก่อน';
    } else if (weakest.id === 'tc') {
      recWorld = 3; recCh = 21;
      headline = 'จุดที่ควรเร่งก่อน: Text Completion (World 3 · บทที่ 21)';
      advice = 'คุณอ่านเข้าใจดีแล้ว แต่พลาดจุดหลอกโครงสร้าง แนะนำฝึกเติมช่องว่างและคำเชื่อมใน World 3';
    } else {
      recWorld = 4; recCh = 31;
      headline = 'จุดที่ควรเร่งก่อน: Reading เชิงลึก (World 4 · บทที่ 31)';
      advice = 'พื้นฐานแน่นแล้ว! ดันคะแนนแตะ 75+ ด้วยการฝึก Inference, Reference และ Main Idea ใน World 4';
    }
    return {
      correct: totalCorrect,
      total: DIAG_QUESTIONS.length,
      pct: pct,
      parts: { speaking: list[0], tc: list[1], reading: list[2] },
      weakestPart: weakest,
      recommendedWorld: recWorld,
      recommendedChapter: recCh,
      headline: headline,
      advice: advice
    };
  }

  /* ============================================================================
     8. CROSS-MOCK RECURRING WEAKNESS SUMMARY
     ============================================================================ */
  var PART_META = {
    qr: { id: 'qr', name: 'Question–Response (ถาม–ตอบสั้น)' },
    short: { id: 'short', name: 'Short Conversations (สนทนาสั้น)' },
    long: { id: 'long', name: 'Long Conversations (สนทนายาว)' },
    tc: { id: 'tc', name: 'Text Completion (เติมข้อความ)' },
    rc: { id: 'rc', name: 'Reading Comprehension (อ่านจับใจความ)' }
  };

  function computeWeaknessSummary(vltState, bank) {
    var st = vltState || (function () {
      try { return JSON.parse(localStorage.getItem('engdaily_vault_v1') || 'null') || {}; } catch (_) { return {}; }
    })();
    var qList = Array.isArray(bank) ? bank : (W.VLT_BANK && Array.isArray(W.VLT_BANK) ? W.VLT_BANK : []);
    var byId = {};
    qList.forEach(function (q) { if (q && q.id) byId[q.id] = q; });
    var stats = {};
    Object.keys(PART_META).forEach(function (k) {
      stats[k] = { id: k, name: PART_META[k].name, missedItems: 0, missedHits: 0, histCorrect: 0, histTotal: 0 };
    });
    var missedObj = (st && st.missed && typeof st.missed === 'object') ? st.missed : {};
    Object.keys(missedObj).forEach(function (qid) {
      var hits = Number(missedObj[qid]) || 0;
      if (hits <= 0) return;
      var q = byId[qid];
      var cat = q && q.category;
      if (!cat) {
        var m = String(qid).match(/Q(\d+)$/);
        if (m) {
          var qn = parseInt(m[1], 10);
          cat = qn <= 10 ? 'qr' : (qn <= 20 ? 'short' : (qn <= 30 ? 'long' : (qn <= 45 ? 'tc' : 'rc')));
        }
      }
      if (cat && stats[cat]) {
        stats[cat].missedItems++;
        stats[cat].missedHits += hits;
      }
    });
    var hist = Array.isArray(st && st.history) ? st.history : [];
    hist.forEach(function (h) {
      if (!h || !h.parts || typeof h.parts !== 'object') return;
      Object.keys(h.parts).forEach(function (k) {
        if (!stats[k] || !h.parts[k]) return;
        stats[k].histCorrect += Number(h.parts[k].correct) || 0;
        stats[k].histTotal += Number(h.parts[k].total) || 0;
      });
    });
    var rows = Object.keys(stats).map(function (k) {
      var r = stats[k];
      var acc = r.histTotal > 0 ? Math.round((r.histCorrect / r.histTotal) * 100) : null;
      var severity = r.missedHits * 10 + (acc !== null ? Math.max(0, 100 - acc) : 0);
      return { id: r.id, name: r.name, missedItems: r.missedItems, missedHits: r.missedHits, acc: acc, histTotal: r.histTotal, severity: severity };
    }).filter(function (r) { return r.missedHits > 0 || (r.acc !== null && r.acc < 80); });
    rows.sort(function (a, b) { return b.severity - a.severity; });
    return {
      hasData: rows.length > 0,
      mockCount: hist.length,
      totalMissed: Object.keys(missedObj).length,
      topWeak: rows.slice(0, 2)
    };
  }

  function renderWeaknessCardHtml() {
    var sum = computeWeaknessSummary();
    if (!sum.hasData) return '';
    return '<section class="st-card hc-weak-card u-mt-14" aria-label="จุดอ่อนสะสมจากทุกชุดสอบ">' +
      '<div class="hc-kicker">จุดที่พลาดซ้ำจากสถิติของคุณ</div>' +
      '<h2 class="hc-weak-title">พาร์ตที่ควรซ่อมด่วน (' + sum.totalMissed + ' ข้อที่เคยพลาด)</h2>' +
      '<div class="hc-weak-list">' +
      sum.topWeak.map(function (w) {
        var meta = (w.acc !== null ? 'ความแม่นยำ ' + w.acc + '% · ' : '') + 'พลาดสะสม ' + w.missedItems + ' ข้อ (' + w.missedHits + ' ครั้ง)';
        return '<div class="ex-row"><div><b>' + esc(w.name) + '</b><small>' + esc(meta) + '</small></div>' +
          '<button type="button" class="st-btn small" data-act="call" data-fn="VLT_startCategory" data-args="[&quot;' + esc(w.id) + '&quot;]">ซ่อมจุดนี้ 10 ข้อ</button></div>';
      }).join('') +
      '</div></section>';
  }

  /* ============================================================================
     9. LEARNING HUB -> FLASHCARDS (FSRS) MISTAKE AUTO-SYNC
     ============================================================================ */
  var VOCAB_STATE_KEY = 'tgat1_studio_vocab_progress_v1';

  function syncHubMistakeToFlashcard(word, storageObj) {
    var w = String(word || '').trim();
    if (!w) return false;
    var ls = storageObj || (function () { try { return localStorage; } catch (_) { return null; } })();
    if (!ls) return false;
    try {
      var st = JSON.parse(ls.getItem(VOCAB_STATE_KEY) || 'null') || { items: {}, favorites: [], sessions: [] };
      if (!st.items || typeof st.items !== 'object') st.items = {};
      var old = st.items[w] || { reps: 0 };
      var now = Date.now();
      st.items[w] = {
        status: 'again',
        reps: Number(old.reps) || 0,
        interval: 0,
        due: now,
        last: now,
        fromHub: true
      };
      ls.setItem(VOCAB_STATE_KEY, JSON.stringify(st));
      if (W.STUDIO_VSTATE && W.STUDIO_VSTATE.items) {
        W.STUDIO_VSTATE.items[w] = st.items[w];
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  /* ============================================================================
     10. HYDRATION / APPLICATION PIPELINE
     ============================================================================ */
  function applyAll(env) {
    var E = env || W;
    var stats = { phrasesTranslated: 0, idiomsTranslated: 0, passagesAdded: 0, grammarAdded: 0, picsAdded: 0, corpusAdded: 0 };

    // A) Ensure STUDIO_DATA reference
    var studio = E.STUDIO_DATA || (E.__TGAT1_DATA && E.__TGAT1_DATA.studio) || null;

    // B) Add +30 high-yield Collocation Frame & Phrasal Verb items before phrase translation pass
    if (studio && Array.isArray(studio.words)) {
      var existingW = {};
      studio.words.forEach(function (x) { if (x && x.w) existingW[String(x.w).toLowerCase()] = x; });
      var existingP = {};
      if (Array.isArray(studio.phrases)) {
        studio.phrases.forEach(function (x) { if (x && x.w) existingP[String(x.w).toLowerCase()] = x; });
      }
      EXTRA_CORPUS_ITEMS.forEach(function (it) {
        var kl = it.w.toLowerCase();
        var sense = { pos: it.pos, meaning: it.th, example: it.ex, translation: it.exTh };
        if (!existingW[kl]) {
          var wObj = {
            w: it.w, th: it.th, pos: it.pos, cat: it.bridgeGroup === 'frame' ? 'โครงสร้างและตัวเชื่อม' : 'กริยาวลีออกสอบ',
            level: 'B', cefr: it.cefr, source: 'TGAT1 High-Yield v59',
            bridgeCore: true, bridgeGroup: it.bridgeGroup, clarityNote: it.clarityNote,
            senses: [sense]
          };
          studio.words.push(wObj);
          existingW[kl] = wObj;
          if (studio.examples) studio.examples[it.w] = [it.ex];
          stats.corpusAdded++;
        } else {
          var exW = existingW[kl];
          if (!exW.bridgeCore) { exW.bridgeCore = true; exW.bridgeGroup = it.bridgeGroup; }
          if (!exW.clarityNote) exW.clarityNote = it.clarityNote;
          if (!Array.isArray(exW.senses) || !exW.senses.length) exW.senses = [sense];
        }
        if (Array.isArray(studio.phrases) && !existingP[kl]) {
          var pObj = {
            w: it.w, th: it.th,
            type: it.bridgeGroup === 'frame' ? 'Connectors & Discourse' : 'Phrasal Verbs',
            example: it.ex, exampleTh: it.exTh, exTh: it.exTh, translation: it.exTh,
            source: 'TGAT1 High-Yield v59'
          };
          studio.phrases.push(pObj);
          existingP[kl] = pObj;
        }
      });
    }

    // C) Hydrate ALL missing phrase example translations in STUDIO_DATA.phrases
    if (studio && Array.isArray(studio.phrases)) {
      var pdPhrases = (E.TGAT1_PATH_DATA && E.TGAT1_PATH_DATA.phrases) || {};
      studio.phrases.forEach(function (p) {
        if (!p || !p.w) return;
        var existing = p.exampleTh || p.exTh || p.translation || '';
        if (existing) {
          p.exampleTh = existing;
          p.exTh = existing;
          p.translation = existing;
          return;
        }
        var kl = String(p.w).trim().toLowerCase();
        var klAscii = kl.replace(/[’‘]/g, "'");
        var found = PHRASE_EX_TH[kl] || PHRASE_EX_TH[klAscii] ||
          PHRASE_EX_TH[kl.replace(/[.?!]+$/, '')] ||
          PHRASE_EX_TH[klAscii.replace(/[.?!]+$/, '')] ||
          (pdPhrases[p.w] && (pdPhrases[p.w].exTh || pdPhrases[p.w].exampleTh)) || '';
        if (found) {
          p.exampleTh = found;
          p.exTh = found;
          p.translation = found;
          stats.phrasesTranslated++;
        }
      });
    }

    // D) Hydrate ALL 80 Speaking Idioms with natural Thai ex.qTh + exTh
    if (E.TGAT1_IDIOMS && Array.isArray(E.TGAT1_IDIOMS.entries)) {
      E.TGAT1_IDIOMS.entries.forEach(function (e) {
        if (!e || !e.ex) return;
        var qTh = IDIOM_Q_TH[e.id] || '';
        if (qTh) {
          e.ex.qTh = qTh;
          e.ex.aTh = e.respTh || e.th || '';
          e.exTh = 'Q: ' + qTh + ' / A: ' + (e.respTh || e.th || '');
          stats.idiomsTranslated++;
        }
      });
    }

    // E) Register +10 authentic 5-blank TGAT1 TC passages into TGAT1GrammarMastery
    if (E.TGAT1GrammarMastery && typeof E.TGAT1GrammarMastery.addPassages === 'function') {
      var beforeP = E.TGAT1GrammarMastery.passages().length;
      var afterP = E.TGAT1GrammarMastery.addPassages(TC_PASSAGES_V59);
      stats.passagesAdded = Math.max(0, afterP - beforeP);
    }

    // F) Register +70 targeted grammar drills into TGAT1_STRUCTURE_EXTRA (7 thin families: 16 -> 26 each)
    var sx = E.TGAT1_STRUCTURE_EXTRA;
    if (sx && Array.isArray(sx.items) && sx.byId && sx.byFamily) {
      THIN_GRAMMAR_BOOST.forEach(function (raw) {
        if (sx.byId[raw.i]) return;
        var x = {
          i: raw.i, f: raw.f, s: raw.s, o: raw.o, a: raw.a, h: raw.h, w: raw.w, d: raw.d,
          id: raw.i, family: raw.f,
          prompt: 'เลือกคำตอบที่ถูกต้องที่สุดเพื่อเติมช่องว่าง',
          ctx: raw.s, options: raw.o, answer: raw.a, explanation: raw.w, hint: raw.h, difficulty: raw.d, category: 'tc'
        };
        sx.items.push(x);
        sx.byId[x.i] = x;
        if (!sx.byFamily[x.f]) {
          sx.byFamily[x.f] = [];
          if (Array.isArray(sx.families) && sx.families.indexOf(x.f) < 0) sx.families.push(x.f);
        }
        sx.byFamily[x.f].push(x.i);
        stats.grammarAdded++;
      });
    }

    // G) Register +120 verified Fluent Emoji WebP word-pic mappings into TGAT1_WORD_PICS
    if (E.TGAT1_WORD_PICS && typeof E.TGAT1_WORD_PICS === 'object') {
      Object.keys(WORD_PICS_V59).forEach(function (k) {
        if (!E.TGAT1_WORD_PICS[k]) {
          E.TGAT1_WORD_PICS[k] = WORD_PICS_V59[k];
          stats.picsAdded++;
        }
      });
    }

    return stats;
  }

  /* ============================================================================
     11. INTERACTIVE 15-QUESTION DIAGNOSTIC UI RUNNER
     ============================================================================ */
  var DIAG_RUN = null;

  function startDiagnostic() {
    DIAG_RUN = { i: 0, answers: [], locked: false };
    renderDiagnostic();
  }

  function renderDiagnostic() {
    var app = D && D.getElementById ? D.getElementById('app') : null;
    if (!app || !DIAG_RUN) return;
    if (DIAG_RUN.i >= DIAG_QUESTIONS.length) {
      renderDiagnosticResult(app);
      return;
    }
    var q = DIAG_QUESTIONS[DIAG_RUN.i];
    var pick = DIAG_RUN.answers[DIAG_RUN.i];
    var locked = pick !== undefined;
    var pct = Math.round(((DIAG_RUN.i + 1) / DIAG_QUESTIONS.length) * 100);
    app.innerHTML =
      '<section class="st-card hc-diag" aria-label="วัดระดับสั้น TGAT1 15 ข้อ">' +
        '<div class="hc-drill-top">' +
          '<div><div class="hc-kicker">' + esc(q.label) + '</div><h1 class="hc-diag-h">วัดระดับสั้น TGAT1</h1></div>' +
          '<button type="button" class="st-btn ghost small" data-diag="exit">ออก</button>' +
        '</div>' +
        '<div class="hc-diag-meta">ข้อ ' + (DIAG_RUN.i + 1) + ' / ' + DIAG_QUESTIONS.length + ' · ใช้เวลา ~5 นาที</div>' +
        '<div class="st-progress"><i style="width:' + pct + '%"></i></div>' +
        '<div class="hc-drill-quote" lang="en" style="white-space:pre-line">' + esc(q.stem) + '</div>' +
        '<div class="hc-g5-opts">' +
          q.opts.map(function (o, j) {
            var cls = 'hc-opt';
            if (locked) {
              if (j === q.ans) cls += ' is-ok';
              else if (j === pick) cls += ' is-bad';
            }
            return '<button type="button" class="' + cls + '" data-diag-pick="' + j + '"' + (locked ? ' disabled' : '') + '>' +
              '<b>' + String.fromCharCode(65 + j) + '.</b> <span lang="en">' + esc(o) + '</span></button>';
          }).join('') +
        '</div>' +
        (locked
          ? '<div class="hc-g5-fb" role="status"><b>' + (pick === q.ans ? '✓ ถูกต้อง' : '✕ เฉลยข้อ ' + String.fromCharCode(65 + q.ans)) + '</b>' +
              '<span>' + esc(q.why) + '</span>' +
              '<button type="button" class="st-btn small" data-diag="next">' + (DIAG_RUN.i === DIAG_QUESTIONS.length - 1 ? 'ดูผลวัดระดับ →' : 'ข้อต่อไป →') + '</button></div>'
          : '') +
      '</section>';
  }

  function renderDiagnosticResult(app) {
    var res = scoreDiagnostic(DIAG_RUN.answers);
    try {
      localStorage.setItem('tgat1_diag_v1', JSON.stringify({ at: Date.now(), score: res.correct, total: res.total, pct: res.pct, weakest: res.weakestPart.id, world: res.recommendedWorld, chapter: res.recommendedChapter }));
    } catch (_) {}
    var pList = [res.parts.speaking, res.parts.tc, res.parts.reading];
    app.innerHTML =
      '<section class="st-card hc-diag" aria-label="ผลวัดระดับ TGAT1">' +
        '<div class="hc-kicker">ผลวัดระดับเบื้องต้น 15 ข้อ</div>' +
        '<h1 class="st-title">' + res.correct + ' / ' + res.total + ' ข้อ (' + res.pct + '%)</h1>' +
        '<p class="hc-diag-lead"><b>' + esc(res.headline) + '</b></p>' +
        '<p class="st-subtitle">' + esc(res.advice) + '</p>' +
        '<div class="hc-diag-bars">' +
          pList.map(function (p) {
            return '<div class="st-bar-row"><span class="name">' + esc(p.name) + '</span><div class="st-chart-bar"><i style="width:' + p.pct + '%"></i></div><b>' + p.correct + '/' + p.total + '</b></div>';
          }).join('') +
        '</div>' +
        '<div class="st-inline u-mt-14">' +
          '<button type="button" class="st-btn" data-diag-jump="' + res.recommendedChapter + '">เริ่มเรียนตามแผน (World ' + res.recommendedWorld + ' · บท ' + res.recommendedChapter + ') →</button>' +
          '<button type="button" class="st-btn secondary" data-diag="retry">วัดระดับอีกรอบ</button>' +
          '<button type="button" class="st-btn ghost" data-diag="exit">กลับศูนย์สอบ</button>' +
        '</div>' +
      '</section>';
  }

  if (D && D.addEventListener) {
    D.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      var pickBtn = t.closest('[data-diag-pick]');
      if (pickBtn && DIAG_RUN && DIAG_RUN.answers[DIAG_RUN.i] === undefined) {
        DIAG_RUN.answers[DIAG_RUN.i] = parseInt(pickBtn.getAttribute('data-diag-pick'), 10);
        renderDiagnostic();
        return;
      }
      var actBtn = t.closest('[data-diag]');
      if (actBtn) {
        var act = actBtn.getAttribute('data-diag');
        if (act === 'next' && DIAG_RUN) { DIAG_RUN.i++; renderDiagnostic(); }
        else if (act === 'retry') startDiagnostic();
        else if (act === 'exit') {
          DIAG_RUN = null;
          if (typeof W.studioExam === 'function') W.studioExam();
          else if (typeof W.studioNav === 'function') W.studioNav('exam');
        }
        return;
      }
      var jumpBtn = t.closest('[data-diag-jump]');
      if (jumpBtn) {
        var chNo = parseInt(jumpBtn.getAttribute('data-diag-jump'), 10) || 1;
        DIAG_RUN = null;
        if (W.TGAT1Hub && typeof W.TGAT1Hub.openUnit === 'function') {
          W.TGAT1Hub.openUnit(chNo);
        } else if (typeof W.studioNav === 'function') {
          W.studioNav('hub');
        }
        return;
      }
    });

    // Listen for wrong word feedback in Learning Hub and auto-sync to Flashcards FSRS queue
    if (W.addEventListener) {
      W.addEventListener('tgat1:hub-miss', function (ev) {
        var w = ev && ev.detail && ev.detail.word;
        if (w) syncHubMistakeToFlashcard(w);
      });
    }
    D.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('.lh-opt, [data-fn="typedCheck"]') : null;
      if (!t) return;
      setTimeout(function () {
        var fb = D.getElementById('lhFb');
        if (!fb || !fb.classList.contains('bad')) return;
        var enEl = fb.querySelector('[lang="en"]');
        var raw = enEl ? String(enEl.textContent || '').trim() : '';
        if (raw && /^[A-Za-z][A-Za-z\s'-]{1,28}$/.test(raw) && raw.split(/\s+/).length <= 3) {
          syncHubMistakeToFlashcard(raw);
        }
      }, 40);
    });
  }

  // Boot hydration now + after DOMContentLoaded (to catch any late-loaded data chunks)
  function bootHydrate() {
    applyAll(W);
  }
  bootHydrate();
  if (D && D.readyState === 'loading' && D.addEventListener) {
    D.addEventListener('DOMContentLoaded', bootHydrate, { once: true });
  }
  if (W.TGAT1RenderBus && typeof W.TGAT1RenderBus.on === 'function') {
    var lastPhraseLen = 0;
    W.TGAT1RenderBus.on(function () {
      var sd = W.STUDIO_DATA || (W.__TGAT1_DATA && W.__TGAT1_DATA.studio);
      var len = sd && Array.isArray(sd.phrases) ? sd.phrases.length : 0;
      if (len && len !== lastPhraseLen) {
        lastPhraseLen = len;
        applyAll(W);
      }
    });
  }

  W.TGAT1V59 = Object.freeze({
    version: '59.0.0',
    applyAll: applyAll,
    startDiagnostic: startDiagnostic,
    scoreDiagnostic: scoreDiagnostic,
    diagnosticQuestions: function () { return DIAG_QUESTIONS.slice(); },
    computeWeaknessSummary: computeWeaknessSummary,
    renderWeaknessCardHtml: renderWeaknessCardHtml,
    syncHubMistakeToFlashcard: syncHubMistakeToFlashcard,
    phraseTranslations: PHRASE_EX_TH,
    idiomQuestionTranslations: IDIOM_Q_TH,
    tcPassages: TC_PASSAGES_V59,
    thinGrammarBoost: THIN_GRAMMAR_BOOST,
    extraCorpusItems: EXTRA_CORPUS_ITEMS,
    wordPicsBoost: WORD_PICS_V59
  });
})(typeof window !== 'undefined' ? window : globalThis, typeof document !== 'undefined' ? document : null);
