/* TGAT1 Grammar Mastery Engine v55.4.1
   - 20 3-Tier Mastery Guides (10s Core Rule -> Easy vs Real TGAT1 Exam Trap -> 3-Step Elimination + 1-Tap Quick Check)
   - 60 Targeted High-Yield TGAT1 Drills for underrepresented topics (Relative, Preposition, Articles/Quantifiers, Structure, Gerund/Inf, Word Form)
   - 8 Realistic TGAT1 Multi-Blank Mini Text Completion Passages (36 contextual blanks with cross-sentence explanations)
   - Word Cross-Link Engine surfacing STUDIO_DATA.confused (98 pairs) & STUDIO_DATA.families (45 groups)
   Note: Intentionally separate from TGAT1_STRUCTURE_EXTRA so the 460-item contract stays intact. */
(function () {
  'use strict';
  var W = window, D = document;
  var TC_STORE = 'tgat1_gm_tc_v1';
  var DRILL_STORE = 'tgat1_gm_drill_v1';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ============================================================================
     1. 20 THREE-TIER GRAMMAR MASTERY GUIDES (Easy -> Real TGAT1 Exam Trap)
     ============================================================================ */
  var GUIDES = {
    'tc.tense': {
      fam: 'tc.tense',
      title: 'Tenses & Time Sequence (กาลเวลาและลำดับเหตุการณ์)',
      core: 'ห้ามแปลทีละคำแล้วเดา tense ให้จับ "จุดอ้างอิงเวลา" (Time Marker หรือกริยาอีกประโยค) ก่อนเสมอ: เกิดก่อนอดีตใช้ had+V3 · ต่อเนื่องถึงปัจจุบันใช้ have/has+V3 · เหตุการณ์กำลังเกิดตอนมีอีกอย่างแทรกใช้ was/were+V-ing',
      easy: {
        en: 'She finished her homework before she went to bed.',
        th: 'ประโยคง่าย: มีคำบอกเวลาชัดในประโยคเดียว (before + V2)'
      },
      exam: {
        en: 'The municipality announced new flood barriers after heavy rainfall ___ several low-lying districts for three consecutive days.',
        trap: 'โจทย์ข้อสอบจริงซ่อนจุดอ้างอิงไว้ใน clause หน้า (announced = V2) และใส่วลีระยะเวลา (for three consecutive days) ให้คนเผลอตอบ has flooded แทน had flooded',
        why: 'announced เป็นอดีต → ฝนท่วมเกิดต่อเนื่อง "ก่อน" การประกาศในอดีต จึงต้องใช้ Past Perfect (had flooded / had been flooding) ไม่ใช่ Present Perfect'
      },
      steps: [
        'ขั้น 1: หาเส้นเวลาหลักของย่อหน้า (ทั้งย่อหน้าเล่าอดีต V2 หรือปัจจุบัน V1?)',
        'ขั้น 2: หาจุดเชื่อมลำดับเวลา (by the time, since, for, already, before, when, by + อนาคต)',
        'ขั้น 3: ตัด tense ที่ข้ามเส้นเวลา (ถ้าเนื้อเรื่องเป็นอดีต ตัด has/have/will ทิ้งทันที ยกเว้นคำพูดตรงในเครื่องหมายคำพูด)'
      ],
      check: {
        q: 'By the time the rescue team reached the village, the residents ___ to higher ground.',
        opts: ['move', 'have moved', 'had moved', 'will move'],
        ans: 2,
        why: 'By the time + V2 (reached) → เหตุการณ์ที่เสร็จก่อนหน้าในอดีตต้องใช้ Past Perfect (had moved)'
      }
    },
    'tc.agreement': {
      fam: 'tc.agreement',
      title: 'Subject–Verb Agreement (ประธาน–กริยาพ้องพจน์)',
      core: 'ขีดฆ่าส่วนขยายหลังบุพบท (of, in, with, along with, including) และอนุประโยคขยายออกให้หมด แล้วดูว่า "หัวประธานตัวจริง" เป็นเอกพจน์หรือพหูพจน์',
      easy: {
        en: 'The box of apples is heavy.',
        th: 'ประโยคง่าย: ประธานคือ box (เอกพจน์) ไม่ใช่ apples'
      },
      exam: {
        en: 'The rapid expansion of online retail platforms, combined with changing consumer habits, ___ traditional bookstores to rethink their business models.',
        trap: 'ข้อสอบจริงยัดพหูพจน์ 2 ตัว (platforms, habits) และวลี combined with มาคั่นกลางจนลืมหัวประธานตัวจริง (expansion)',
        why: 'ตัด of online retail platforms และ , combined with ..., ออก เหลือหัวประธานตัวเดียวคือ The rapid expansion (เอกพจน์) → กริยาต้องเป็นเอกพจน์ (has forced / forces)'
      },
      steps: [
        'ขั้น 1: วงเล็บส่วนขยายทิ้งทั้งหมด (of..., in..., with..., together with..., as well as..., who/which...)',
        'ขั้น 2: เช็กคำพิเศษ: Each/Every/Either/Neither/The number of + นามพหูพจน์ = กริยาเอกพจน์ · A number of = พหูพจน์',
        'ขั้น 3: ถ้ามี neither...nor / either...or / not only...but also ให้ผันกริยาตามประธานตัวที่ใกล้กริยาที่สุด'
      ],
      check: {
        q: 'The number of students applying for overseas scholarships ___ risen sharply this year.',
        opts: ['have', 'has', 'are', 'were'],
        ans: 1,
        why: 'The number of = จำนวนของ... นับเป็นเอกพจน์เสมอ (ต่างจาก A number of ที่เป็นพหูพจน์) → ใช้ has'
      }
    },
    'tc.conditional': {
      fam: 'tc.conditional',
      title: 'Conditionals & Inversion (ประโยคเงื่อนไข If-Clause)',
      core: 'จับคู่ฝั่ง If กับฝั่งผลลัพธ์ให้ตรงรุ่น: Type 1 (V1 ↔ will+V1) · Type 2 (V2/were ↔ would+V1) · Type 3 (had+V3 ↔ would have+V3) และระวังรูปย่อละ If (Should/Were/Had)',
      easy: {
        en: 'If I had known, I would have called you.',
        th: 'ประโยคง่าย: เห็น If + had V3 คู่ would have V3 ชัดเจน'
      },
      exam: {
        en: '___ the engineering team inspected the drainage pipes earlier, the warehouse would not have suffered such extensive water damage.',
        trap: 'ข้อสอบจริงตัด If ทิ้งแล้วสลับ Had ขึ้นมาหน้าประโยค (Had + S + V3) ทำให้นักเรียนที่มองหาคำว่า If งงแล้วเผลอตอบ If หรือ Should',
        why: 'ฝั่งหลังมี would not have suffered (Type 3) → ฝั่งหน้าต้องเป็น If + S + had V3 หรือรูปละ If คือ Had + S + V3 → ตอบ Had'
      },
      steps: [
        'ขั้น 1: ดูฝั่งที่มีกริยาครบแล้วก่อนว่าเป็นรุ่นไหน (will / would / would have + V3)',
        'ขั้น 2: เช็กคำเงื่อนไขแฝง: unless (= if not), provided that / as long as (= if), otherwise (= if not)',
        'ขั้น 3: ถ้าไม่มี If หน้าช่องว่างและหลังช่องเป็น S + V3 / to V / V1 ให้เช็กรูป Inversion: Had (Type 3) · Were (Type 2) · Should (Type 1)'
      ],
      check: {
        q: '___ you need any further clarification regarding the schedule, please contact the coordinator.',
        opts: ['Had', 'Were', 'Should', 'Unless'],
        ans: 2,
        why: 'Should + S + V1 = If you should need... (Type 1 แบบทางการ ละ If)'
      }
    },
    'tc.passive': {
      fam: 'tc.passive',
      title: 'Passive Voice & Reduced Passive (ถูกกระทำ)',
      core: 'ถามคำถามเดียวก่อนเลือก: "ประธานทำกริยานี้เองได้ไหม?" ถ้าไม่ได้ หรือหลังช่องว่างไม่มีกรรมมารับ (สำหรับกริยาที่ต้องมีกรรม) → ต้องเป็น Passive (be + V3)',
      easy: {
        en: 'The report was written yesterday.',
        th: 'ประโยคง่าย: มี was + V3 ชัดเจนว่าเป็นรูปถูกกระทำ'
      },
      exam: {
        en: 'All applications ___ after the Friday deadline will automatically be excluded from the first round of interviews.',
        trap: 'ประโยคนี้มีกริยาแท้แล้ว (will be excluded) → ช่องว่างไม่ใช่กริยาแท้ แต่เป็น Reduced Relative Clause ที่ลดรูป which are submitted เหลือแค่ V3 (submitted)',
        why: 'ห้ามใส่ are submitted เพราะจะเกิดกริยาแท้ซ้อน 2 ตัว และห้ามใส่ submitting เพราะใบสมัครถูกส่งไม่ได้ส่งเอง → ตอบ submitted'
      },
      steps: [
        'ขั้น 1: เช็กว่าประโยคมีกริยาแท้ (Main Verb) แล้วหรือยัง ถ้ายังต้องใส่ be + V3 ครบชุด; ถ้ามีแล้วลดรูปเหลือ V3 ได้',
        'ขั้น 2: เช็กหลังช่องว่าง: มีกรรม (Object) ไหม? ถ้ากริยาปกติต้องมีกรรม (submit, publish, release) แต่หลังช่องว่างเป็นบุพบท (by, in, after) แปลว่าถูกกระทำ',
        'ขั้น 3: ระวังกริยาอกรรมที่ทำ Passive ไม่ได้เด็ดขาด: happen, occur, appear, consist of, belong to, remain'
      ],
      check: {
        q: 'The new safety guidelines ___ to all factory supervisors before the inspection begins.',
        opts: ['must distribute', 'must be distributed', 'distributing', 'have distributed'],
        ans: 1,
        why: 'แนวทางปฏิบัติ (guidelines) แจกจ่ายตัวเองไม่ได้ ต้อง "ถูกแจกจ่าย" → modal passive = must be + V3'
      }
    },
    'tc.relative': {
      fam: 'tc.relative',
      title: 'Relative Clauses (who / whom / whose / which / where)',
      core: 'ดู 2 อย่างพร้อมกัน: (1) ขยายอะไร (คน/ของ/สถานที่/เจ้าของ) และ (2) ข้างหลังช่องว่าง "ขาดประธาน/กรรม" หรือ "ประโยคครบแล้ว"',
      easy: {
        en: 'The girl who won the contest is my sister.',
        th: 'ประโยคง่าย: ขยายคน + ตามด้วยกริยา won → ใช้ who'
      },
      exam: {
        en: 'The startup launched a solar-powered water filter, ___ has significantly reduced illness in remote villages.',
        trap: 'ข้อสอบจริงใส่คอมมา (,) นำหน้าเพื่อหลอกให้คนตอบ that (ซึ่งห้ามใช้หลังคอมมาเด็ดขาด!) หรือใช้ which อ้างถึงทั้งประโยคหน้า',
        why: 'หลังคอมมา (Non-defining Relative Clause) ห้ามใช้ that และหลังช่องว่างเป็นกริยา has reduced (ขาดประธาน) → ใช้ which เท่านั้น'
      },
      steps: [
        'ขั้น 1: เห็นคอมมา (,) หรือบุพบท (in/on/to/of) หน้าช่องว่าง → ตัด that ทิ้งทันที!',
        'ขั้น 2: หลังช่องเป็นคำนาม (S+V ครบ แต่ขาดคำแสดงความเป็นเจ้าของ เช่น ___ research / ___ roof) → ตอบ whose ทันที',
        'ขั้น 3: ขยายสถานที่ (city, hall, website): ถ้าหลังช่องมี S+V+O ครบ ใช้ where / in which · ถ้าหลังช่องเป็นกริยาเลย (___ attracts tourists) ใช้ which!'
      ],
      check: {
        q: 'The museum ___ we visited last weekend was renovated in 2022.',
        opts: ['where', 'which', 'whose', 'what'],
        ans: 1,
        why: 'visited ต้องการกรรม (visit something) → ประโยคหลังยังขาดกรรม จึงใช้ which/that ไม่ใช่ where'
      }
    },
    'tc.connector': {
      fam: 'tc.connector',
      title: 'Connectors & Transitions (คำเชื่อมเหตุผล–ขัดแย้ง)',
      core: 'เช็ก 2 มิติเสมอ: (1) ความหมายเชื่อมกันแบบไหน (ขัดแย้ง / เหตุผล / เสริม / ผลลัพธ์) และ (2) โครงสร้างหลังช่องเป็น Clause (S+V) หรือ Phrase (Noun/V-ing)',
      easy: {
        en: 'Although it rained, we went out. / Despite the rain, we went out.',
        th: 'ประโยคง่าย: although + ประโยค · despite + คำนาม'
      },
      exam: {
        en: '___ the initial budget projections appeared overly optimistic, the committee approved the pilot phase with strict spending limits.',
        trap: 'หลังช่องเป็นนามวลียาว (the initial budget projections) จนหลายคนนึกว่าเป็นคำนามแล้วรีบตอบ Despite แต่จริงๆ มีกริยา appeared ซ่อนอยู่ข้างหลัง!',
        why: 'มี S (the initial budget projections) + V (appeared) ครบเป็นประโยค + ความหมายขัดแย้งกับ approved → ต้องใช้ Although / Even though ไม่ใช่ Despite'
      },
      steps: [
        'ขั้น 1: หาความสัมพันธ์ 2 ท่อนก่อน: ไปทางเดียวกัน (Moreover/Therefore) หรือสวนทาง (Although/However/Despite)',
        'ขั้น 2: แยก 3 กลุ่มโครงสร้างให้ขาด: กลุ่ม Clause (although, because, whereas) · กลุ่ม Noun/V-ing (despite, in spite of, because of, due to) · กลุ่มเชื่อมประโยคมีเครื่องหมายวรรคตอน (However, Therefore, Nevertheless,)',
        'ขั้น 3: ระวัง with/in spite of (ต้องมี of) และ despite (ห้ามมี of เด็ดขาด!)'
      ],
      check: {
        q: '___ facing severe supply shortages, the clinic managed to vaccinate all elderly residents on schedule.',
        opts: ['Although', 'Despite', 'However', 'Because'],
        ans: 1,
        why: 'หลังช่องเป็น V-ing (facing...) ไม่มีประธานและกริยาแท้ + ความหมายขัดแย้ง → ใช้ Despite'
      }
    },
    'tc.gerund-inf': {
      fam: 'tc.gerund-inf',
      title: 'Gerund (V-ing) vs Infinitive (to + V1)',
      core: 'หลังบุพบททุกตัว (in, on, of, for, by, without, รวมถึง to ที่เป็นบุพบท เช่น look forward to / be used to) ต้องตามด้วย V-ing เสมอ',
      easy: {
        en: 'She decided to leave early. / He enjoys swimming.',
        th: 'ประโยคง่าย: decide + to V1 · enjoy + V-ing'
      },
      exam: {
        en: 'The organizing committee is looking forward to ___ more than two hundred delegates from across Southeast Asia next month.',
        trap: 'เห็นคำว่า to ปุ๊บ เผลอตอบ V1 (welcome) ทันที ซึ่งเป็นกับดักอันดับ 1 ของข้อสอบ TGAT1!',
        why: 'to ใน look forward to, be used to, be committed to, object to, contribute to เป็น "บุพบท" (preposition) จึงต้องตามด้วย V-ing → welcoming'
      },
      steps: [
        'ขั้น 1: เช็กคำหน้าช่องว่างว่าเป็นบุพบทหรือวลีลงท้าย to (look forward to, be accustomed to, lead to, devote to) → ตอบ V-ing',
        'ขั้น 2: ท่องกลุ่มออกสอบบ่อย: ตามด้วย V-ing (avoid, consider, suggest, recommend, admit, deny, postpone, risk, worth) · ตามด้วย to V1 (decide, plan, offer, refuse, manage, fail, afford, promise)',
        'ขั้น 3: ระวังกริยา 2 ความหมาย: stop V-ing (เลิกทำ) vs stop to V1 (หยุดเพื่อทำ) · remember V-ing (จำได้ว่าทำแล้ว) vs remember to V1 (จำไว้ว่าต้องทำ)'
      ],
      check: {
        q: 'Several local residents objected to ___ a new waste incinerator near the public park.',
        opts: ['build', 'building', 'built', 'be built'],
        ans: 1,
        why: 'object to + V-ing/Noun (to เป็นบุพบท) → building'
      }
    },
    'tc.article-quant': {
      fam: 'tc.article-quant',
      title: 'Articles & Quantifiers (a/an/the และคำบอกปริมาณ)',
      core: 'เช็ก "คำนามหลังช่องว่าง" ว่าเป็น นับได้เอกพจน์ / นับได้พหูพจน์ / หรือ นับไม่ได้ (uncountable) แล้วค่อยเลือก quantifier ที่เข้าคู่',
      easy: {
        en: 'There are many books, but there is not much water.',
        th: 'ประโยคง่าย: many + นามพหูพจน์ · much + นามนับไม่ได้'
      },
      exam: {
        en: 'The laboratory requires a considerable ___ of specialized equipment before the clinical trials can proceed.',
        trap: 'คำนามที่คนไทยชอบนึกว่านับได้แต่ในอังกฤษ "นับไม่ได้": equipment, furniture, information, advice, research, luggage, progress → ใช้ number of ไม่ได้!',
        why: 'equipment เป็นนามนับไม่ได้ → ต้องใช้ a large/considerable amount of (ไม่ใช่ number of ซึ่งใช้กับนามนับได้พหูพจน์)'
      },
      steps: [
        'ขั้น 1: ดูคำนามหลักหลังช่องว่าง: นับไม่ได้ (information, equipment, advice, feedback, traffic) → ใช้ much, little, a little, a great deal of, an amount of',
        'ขั้น 2: นับได้พหูพจน์ → ใช้ many, few, a few, several, a number of',
        'ขั้น 3: แยกอารมณ์บวก/ลบ: a few / a little = พอมีอยู่บ้าง (บวก) · few / little = แทบไม่มีเลย (ลบ) · another + เอกพจน์ vs other + พหูพจน์'
      ],
      check: {
        q: 'Although the survey collected ___ useful feedback, only a few participants volunteered for follow-up interviews.',
        opts: ['many', 'several', 'a great deal of', 'a large number of'],
        ans: 2,
        why: 'feedback เป็นนามนับไม่ได้ → ใช้ a great deal of (ส่วน many/several/a large number of ใช้กับพหูพจน์นับได้)'
      }
    },
    'tc.participle': {
      fam: 'tc.participle',
      title: 'Participle Clauses (V-ing vs V3 ขยายความ)',
      core: 'ดู "ประธานหลังคอมมา" เป็นหลัก: ประธานทำกริยาต้นประโยคเองใช้ V-ing · ประธานถูกกระทำหรือรู้สึกเองใช้ V3 (ห้ามปล่อยให้เกิด Dangling Participle)',
      easy: {
        en: 'Walking to school, Tom met his friend.',
        th: 'ประโยคง่าย: Tom เป็นคนเดินเอง → ใช้ Walking (V-ing)'
      },
      exam: {
        en: '___ by rising fuel costs and intense competition, the regional airline announced plans to suspend three unprofitable routes.',
        trap: 'หลายคนเห็นคำนามต่อท้ายแล้วเผลอตอบ Pressing แต่ต้องดูว่าสายการบิน (the regional airline) เป็นฝ่าย "ถูกกดดัน" โดยต้นทุนน้ำมัน',
        why: 'ประธานหลังคอมมาคือ the regional airline ซึ่ง "ถูกกดดัน" (มี by บอกผู้กระทำชัด) → ใช้ V3 (Pressured / Forced)'
      },
      steps: [
        'ขั้น 1: อ่านข้ามคอมมาไปหา "ประธานตัวจริง" ของประโยคหลักก่อนทันที',
        'ขั้น 2: ทดลองเอาประธานมาวางหน้ากริยาในช่องว่าง: ประธานทำเอง (Active) → V-ing · ประธานถูกทำ (Passive) → V3',
        'ขั้น 3: ถ้าเหตุการณ์หน้าเกิดเสร็จก่อนเหตุการณ์หลังอย่างชัดเจน ให้ใช้ Having + V3 (ทำเอง) หรือ Having been + V3 (ถูกทำ)'
      ],
      check: {
        q: '___ from recycled plastic bottles, these acoustic panels help reduce classroom noise.',
        opts: ['Making', 'Made', 'Having made', 'To make'],
        ans: 1,
        why: 'these acoustic panels ถูกผลิต (Passive) จากขวดพลาสติกรีไซเคิล → ใช้ V3 (Made)'
      }
    },
    'tc.word-form': {
      fam: 'tc.word-form',
      title: 'Word Form / Parts of Speech (ชนิดคำ n. / v. / adj. / adv.)',
      core: 'ข้อสอบ Word Form ไม่ต้องแปลทุกคำ! ดู "คำติดซ้ายและติดขวาของช่องว่าง" เพื่อระบุตำแหน่งไวยากรณ์ แล้วเลือก suffix ที่ตรงชนิดคำ',
      easy: {
        en: 'She gave a very clear explanation. (adj + noun)',
        th: 'ประโยคง่าย: หลัง adj (clear) ต้องการคำนาม (explanation)'
      },
      exam: {
        en: 'The newly installed filtration system proved ___ effective in removing microplastics from coastal water samples.',
        trap: 'เห็น linking verb (proved) เลยรีบตอบ adjective (remarkable) โดยไม่มองคำทางขวาที่มี adjective (effective) รออยู่แล้ว!',
        why: 'ตำแหน่งนี้ขยาย adjective (effective) → คำที่ขยาย adj ได้คือ adverb (remarkably) ไม่ใช่ adjective'
      },
      steps: [
        'ขั้น 1: เช็กกรอบซ้าย–ขวา: a/an/the/my + [adj] + [NOUN] · be/seem/become + [adv] + [ADJ] · verb + [ADV]',
        'ขั้น 2: สังเกต suffix: นาม (-tion, -ment, -ity, -ness, -ance/-ence) · คุณศัพท์ (-al, -ive, -ous, -able, -ic) · กริยา (-ize, -ify, -ate) · วิเศษณ์ (-ly)',
        'ขั้น 3: ระวังคำนามซ้อนนาม (compound noun) และ linking verb (become, remain, appear, prove + adj)'
      ],
      check: {
        q: 'Regular maintenance is essential to ensure the long-term ___ of the solar microgrid.',
        opts: ['rely', 'reliable', 'reliability', 'reliably'],
        ans: 2,
        why: 'โครงสร้าง the + adj (long-term) + [NOUN] + of → ต้องการคำนาม reliability'
      }
    },
    'tc.modal': {
      fam: 'tc.modal',
      title: 'Modal Verbs & Past Deduction (must have / should have)',
      core: 'แยกความหมายตามระดับความมั่นใจและเวลา: ปัจจุบันใช้ modal + V1 · คาดเดาหรือเสียดายเรื่องในอดีตใช้ modal + have + V3',
      easy: {
        en: 'You should wear a helmet when riding a bike.',
        th: 'ประโยคง่าย: should + V1 = คำแนะนำในปัจจุบัน'
      },
      exam: {
        en: 'The lights in the laboratory are still on, so the researchers ___ forgotten to turn off the main switch before leaving.',
        trap: 'ข้อสอบวัดความต่างระหว่าง must have V3 (ต้องใช่แน่ๆ จากหลักฐาน) กับ should have V3 (ควรจะทำแต่ไม่ได้ทำ)',
        why: 'ไฟยังเปิดอยู่เป็นหลักฐานชัดในปัจจุบัน → สรุปอย่างมั่นใจเกี่ยวกับอดีตใช้ must have + V3 (must have forgotten)'
      },
      steps: [
        'ขั้น 1: หาเวลาของเหตุการณ์: ปัจจุบัน/อนาคตใช้ modal + V1 · อดีตใช้ modal + have + V3',
        'ขั้น 2: แยกเจตนา: must have V3 = แน่ใจว่าเกิด · can’t/couldn’t have V3 = เป็นไปไม่ได้ · should have V3 = น่าจะทำแต่ไม่ได้ทำ (เสียดาย/ตำหนิ)',
        'ขั้น 3: ระวังรูปหลัง modal ห้ามผัน s/ed/to เด็ดขาด (must go ไม่ใช่ must to go)'
      ],
      check: {
        q: 'We missed the opening ceremony; we ___ left the hotel thirty minutes earlier.',
        opts: ['must have', 'should have', 'can have', 'would'],
        ans: 1,
        why: 'พลาดพิธีเปิดไปแล้ว แสดงความเสียดายว่าควรจะออกเร็วกว่านี้ (แต่ไม่ได้ออก) → should have + V3'
      }
    },
    'tc.compare': {
      fam: 'tc.compare',
      title: 'Comparison & Parallel Comparison (ขั้นกว่า–ขั้นสุด–ยิ่ง…ยิ่ง…)',
      core: 'เทียบ 2 สิ่งใช้ขั้นกว่า (-er/more + than) · เทียบ ≥3 สิ่งใช้ขั้นสุด (the -est/most) · โครงสร้าง ยิ่ง…ยิ่ง… ใช้ The + ขั้นกว่า, the + ขั้นกว่า',
      easy: {
        en: 'This train is faster than the bus.',
        th: 'ประโยคง่าย: มี than ชัดเจน ใช้ faster'
      },
      exam: {
        en: 'The longer urban residents spend commuting in heavy traffic, ___ likely they are to report chronic stress.',
        trap: 'โครงสร้าง The + ขั้นกว่า ..., the + ขั้นกว่า ... มักหลอกให้ลืม the ตัวหลังหรือใส่ most แทน more',
        why: 'ฝั่งหน้าคือ The longer → ฝั่งหลังต้องคู่ขนานด้วย the more (the more likely)'
      },
      steps: [
        'ขั้น 1: มองหาคู่สัญญาณ: than → ขั้นกว่า · in the world / of all / ever + V3 → ขั้นสุด · as ... as → ขั้นปกติ',
        'ขั้น 2: ขยายขั้นกว่าใช้ much / far / significantly / a lot (ห้ามใช้ very + ขั้นกว่า!)',
        'ขั้น 3: เปรียบเทียบสิ่งของให้เทียบสิ่งชนิดเดียวกัน (the climate of Chiang Mai is cooler than THAT of Bangkok)'
      ],
      check: {
        q: 'The updated battery model lasts ___ longer than the previous generation.',
        opts: ['very', 'much', 'more', 'most'],
        ans: 1,
        why: 'ขยายคำคุณศัพท์ขั้นกว่า (longer) ใช้ much / far / a lot ห้ามใช้ very หรือ more ซ้ำซ้อน'
      }
    },
    'tc.preposition': {
      fam: 'tc.preposition',
      title: 'Prepositions & Exam Collocations (บุพบทคู่คำ)',
      core: 'TGAT1 ออกบุพบทในรูป "คู่คำคงที่" (Verb/Adj + Preposition) และบุพบทเชิงตรรกะ (prior to, regardless of, contrary to) มากกว่าบอกตำแหน่งทั่วไป',
      easy: {
        en: 'The meeting starts at 9 a.m. on Monday.',
        th: 'ประโยคง่าย: บุพบทบอกเวลา at/on/in พื้นฐาน'
      },
      exam: {
        en: 'All food vendors must comply ___ the updated hygiene regulations prior to renewing their annual permits.',
        trap: 'ถ้าแปลตรงตัวเป็นไทยว่า "ปฏิบัติตาม" หลายคนจะเผลอเลือก to หรือ by แทน with',
        why: 'comply จับคู่ตายตัวกับ with (comply with = ปฏิบัติตาม) ส่วน adhere จับคู่กับ to'
      },
      steps: [
        'ขั้น 1: มองคำที่อยู่ "ติดหน้าช่องว่าง" ก่อนว่าเป็น Verb/Adj/Noun ที่มีบุพบทคู่เฉพาะไหม (result in/from, depend on, consist of, responsible for)',
        'ขั้น 2: แยกทิศทางเหตุ–ผล: result IN (ก่อให้เกิดผล) vs result FROM (เกิดจากสาเหตุ) · lead TO vs stem FROM',
        'ขั้น 3: จำบุพบทเชิงวิชาการที่ออกบ่อย: prior to (ก่อน), regardless of (ไม่ว่าจะมี…หรือไม่), contrary to (ตรงข้ามกับ), in accordance with (ตาม)'
      ],
      check: {
        q: 'Poor ventilation in crowded classrooms can easily result ___ decreased student concentration.',
        opts: ['from', 'in', 'with', 'to'],
        ans: 1,
        why: 'สาเหตุ (poor ventilation) → ก่อให้เกิดผล (decreased concentration) ใช้ result in (ถ้าสลับผลขึ้นก่อนใช้ result from)'
      }
    },
    'tc.structure': {
      fam: 'tc.structure',
      title: 'Sentence Structure & Parallelism (โครงสร้างประโยคและคู่ขนาน)',
      core: 'ประโยคสมบูรณ์ต้องมีอย่างน้อย 1 ประธาน + 1 กริยาแท้ ห้ามเชื่อม 2 ประโยคด้วยคอมมาเปล่าๆ (Comma Splice) และรายการที่เชื่อมด้วย and/or ต้องมีรูปไวยากรณ์เหมือนกัน',
      easy: {
        en: 'She likes reading, writing, and swimming.',
        th: 'ประโยคง่าย: ทั้ง 3 รายการเป็น V-ing เหมือนกันหมด'
      },
      exam: {
        en: 'The internship program helps graduates build technical skills, expand their professional networks, and ___ real workplace challenges.',
        trap: 'ถ้าอ่านไม่ครบทั้งชุดรายการ 3 อย่าง จะเผลอตอบ solving หรือ to solve เพราะลืมว่ารายการหน้าเป็น V1 ล้วน (build, expand)',
        why: 'หลัง helps + O ใช้ V1 ต่อเนื่องกัน 3 ตัวแบบคู่ขนาน: build ..., expand ..., and solve ... → ตอบ solve'
      },
      steps: [
        'ขั้น 1: นับจำนวนกริยาแท้ (Main Verb) และคำเชื่อม (Conjunction): จำนวนกริยาแท้ = จำนวนคำเชื่อม + 1 เสมอ',
        'ขั้น 2: เจอ and / or / but / as well as → เช็กรูปคำฝั่งซ้ายและขวาต้องเป็นชนิดเดียวกัน (n.–n., V-ing–V-ing, to V–to V)',
        'ขั้น 3: ระวังประโยคที่ยังไม่มีกริยาแท้ (Fragment) เช่น ประโยคที่มีแค่ V-ing หรือ which-clause ลอยๆ'
      ],
      check: {
        q: 'Not only ___ the new transit line reduce commute times, but it also lowers urban air pollution.',
        opts: ['does', 'is', 'has', 'did'],
        ans: 0,
        why: 'Not only ขึ้นต้นประโยคต้องกลับรูป Inversion + กริยาฝั่งหลังเป็น Present (lowers) และ reduce เป็น V1 → ใช้ does'
      }
    },
    'tc.used-to': {
      fam: 'tc.used-to',
      title: 'Used to / Be used to / Get used to',
      core: 'แยกโครงสร้าง 2 แบบให้ขาด: used to + V1 (เคยทำในอดีต ตอนนี้เลิกแล้ว) · be/get used to + V-ing/Noun (คุ้นชินกับ…)',
      easy: {
        en: 'I used to play football. / I am used to waking up early.',
        th: 'ประโยคง่าย: มี am อยู่หน้า used to → ตามด้วย V-ing'
      },
      exam: {
        en: 'Exchange students from tropical countries often take several months to get used to ___ in sub-zero winter temperatures.',
        trap: 'เห็นคำว่า to แล้วเผลอเลือก V1 (live) โดยลืมว่ามี get used นำหน้า',
        why: 'get used to = เริ่มคุ้นชินกับ (to เป็นบุพบท) → ต้องตามด้วย V-ing (living)'
      },
      steps: [
        'ขั้น 1: เช็กหน้า used to: มี be (is/am/are/was/were) หรือ get/become ไหม?',
        'ขั้น 2: ถ้าไม่มี (S + used to + ___) = เคยทำในอดีต → ตอบ V1',
        'ขั้น 3: ถ้ามี (be/get used to + ___) = คุ้นชินกับ → ตอบ V-ing หรือ Noun (ระวังอีกความหมาย: be used to + V1 = ถูกใช้เพื่อทำ เช่น A knife is used to cut)'
      ],
      check: {
        q: 'Before moving to the city, our family ___ grow organic vegetables behind the house.',
        opts: ['was used to', 'used to', 'got used to', 'is used to'],
        ans: 1,
        why: 'หลังช่องเป็น V1 (grow) + เล่าพฤติกรรมในอดีต (Before moving) → ใช้ used to'
      }
    },
    'tc.causative': {
      fam: 'tc.causative',
      title: 'Causative Verbs (have / get / make / let)',
      core: 'ดู "กรรมที่อยู่ระหว่างกลาง" ว่าทำเองหรือถูกทำ: have + คน + V1 / get + คน + to V1 · แต่ถ้าเป็นสิ่งของ (ถูกทำ) ใช้ have/get + สิ่งของ + V3 เหมือนกัน!',
      easy: {
        en: 'I had my hair cut yesterday.',
        th: 'ประโยคง่าย: my hair ถูกตัด → ใช้ V3 (cut)'
      },
      exam: {
        en: 'Before submitting the thesis, the candidate had a professional editor ___ the statistical tables for formatting errors.',
        trap: 'เห็น had + คำนาม เลยรีบตอบ V3 (checked) โดยไม่สังเกตว่ากรรมตรงกลางคือ "คน" (a professional editor) ซึ่งเป็นผู้ตรวจเอง!',
        why: 'have + คน (editor) + V1 (ทำเอง) → check (ส่วนถ้าใช้ get + คน ต้องเป็น to check)'
      },
      steps: [
        'ขั้น 1: ดูกรรมตรงกลางหลัง have/get/make/let ว่าเป็น "ผู้ทำ" หรือ "ผู้ถูกทำ"',
        'ขั้น 2: ถ้ากรรมถูกทำ (รถถูกซ่อม/ฟันถูกตรวจ/เอกสาร แปล) → ใช้ V3 ทั้ง have และ get',
        'ขั้น 3: ถ้ากรรมทำเอง: have/make/let + คน + V1 (ไม่ใส่ to) · get + คน + to V1'
      ],
      check: {
        q: 'The school will get all air conditioners ___ before the summer term opens.',
        opts: ['service', 'to service', 'serviced', 'servicing'],
        ans: 2,
        why: 'air conditioners ถูกตรวจซ่อม (Passive) → get + thing + V3 (serviced)'
      }
    },
    'tc.result-clause': {
      fam: 'tc.result-clause',
      title: 'So…that / Such…that / Too…to / Enough',
      core: 'จำสูตรง่ายๆ: so + adj/adv + that · such + (a/an) + adj + noun + that · adj + enough + to V1 · enough + noun',
      easy: {
        en: 'It was so hot that we stayed inside. / It was such a hot day that we stayed inside.',
        th: 'ประโยคง่าย: มีคำนาม day ต่อท้ายจึงใช้ such a hot day'
      },
      exam: {
        en: 'The conference attracted ___ large number of international researchers that the organizers had to book a second auditorium.',
        trap: 'หลายคนจำแค่ว่าเห็น adj (large) ใช้ so แต่ลืมมองต่อว่าข้างหลังมีคำนาม (number) ตามมา!',
        why: 'หลังช่องคือ large number (adj + singular countable noun) → ต้องใช้ such a (such a large number ... that)'
      },
      steps: [
        'ขั้น 1: หาตัวปิดท้าย: that → แข่งกันระหว่าง so vs such · to V1 → แข่งกันระหว่าง too vs enough',
        'ขั้น 2: เช็กว่าก่อน that มี "คำนามหลัก" ปิดท้ายไหม: ไม่มีนามใช้ so · มีนามใช้ such (+ a/an ถ้านามเอกพจน์นับได้)',
        'ขั้น 3: ยกเว้นพิเศษ: so many / so much / so few / so little + นาม + that ใช้ so เสมอ!'
      ],
      check: {
        q: 'The instructions were ___ complicated that several technicians misunderstood the setup sequence.',
        opts: ['such', 'so', 'too', 'enough'],
        ans: 1,
        why: 'หลังช่องมีแค่ adjective (complicated) ไม่มีคำนามปิดท้าย + ตามด้วย that → ใช้ so'
      }
    },
    'tc.correlative': {
      fam: 'tc.correlative',
      title: 'Correlative Conjunctions (คำเชื่อมคู่)',
      core: 'คำเชื่อมคู่ต้องจับคู่ให้ตรงตัวห้ามสลับคู่: both…and · either…or · neither…nor · not only…but also · whether…or',
      easy: {
        en: 'Both tea and coffee are served.',
        th: 'ประโยคง่าย: both คู่กับ and เสมอ'
      },
      exam: {
        en: 'The scholarship covers neither domestic airfare ___ daily meal allowances during the six-week exchange.',
        trap: 'เห็นปฏิเสธแล้วเผลอเลือก or แทน nor เพราะชินกับ either…or',
        why: 'neither จับคู่ตายตัวกับ nor เท่านั้น'
      },
      steps: [
        'ขั้น 1: หาคู่หูอีกครึ่งหนึ่งในประโยคก่อน (both↔and, either↔or, neither↔nor, not only↔but also)',
        'ขั้น 2: ตรวจ Parallelism: สิ่งที่ตามหลังคำคู่ทั้งสองต้องเป็นรูปไวยากรณ์เดียวกัน',
        'ขั้น 3: ถ้าเป็นประธาน: both…and ใช้กริยาพหูพจน์เสมอ · either…or / neither…nor ผันตามประธานตัวหลัง'
      ],
      check: {
        q: 'Applicants must submit ___ an academic transcript and two letters of recommendation.',
        opts: ['either', 'neither', 'both', 'not only'],
        ans: 2,
        why: 'มีคู่หู and อยู่ข้างหลัง → จับคู่กับ both (both A and B)'
      }
    },
    'tc.wish': {
      fam: 'tc.wish',
      title: 'Wish / If only (ความปรารถนาที่ตรงข้ามความจริง)',
      core: 'Wish ถอย tense ลง 1 ขั้นเสมอ: เสียดายปัจจุบันใช้ V2/were · เสียดายอดีตใช้ had + V3 · อยากให้ใครเปลี่ยนพฤติกรรมในอนาคตใช้ would + V1',
      easy: {
        en: 'I wish I were taller. / I wish I had studied harder.',
        th: 'ประโยคง่าย: ปัจจุบันใช้ were · อดีตใช้ had + V3'
      },
      exam: {
        en: 'The project manager wishes the team ___ more time to test the prototype before last Friday’s demonstration.',
        trap: 'เห็นคำว่า wishes เป็น Present เลยเผลอตอบ has หรือ had (V2) โดยไม่เห็นตัวบอกอดีต last Friday อยู่ท้ายประโยค',
        why: 'last Friday เป็นเหตุการณ์ที่จบไปแล้วในอดีต → ปรารถนาสวนอดีตต้องใช้ Past Perfect (had had)'
      },
      steps: [
        'ขั้น 1: หาจุดเวลาที่ผู้พูดกำลังเสียดาย (now/today = ปัจจุบัน · yesterday/last week = อดีต)',
        'ขั้น 2: ปัจจุบัน → ถอยเป็น V2 (ใช้ were กับทุกประธาน) · อดีต → ถอยเป็น had + V3',
        'ขั้น 3: ตัด present tense (is, have, will, can) หลัง wish ทิ้งทันทีทุกกรณี'
      ],
      check: {
        q: 'Many commuters wish the city ___ more reliable late-night bus routes.',
        opts: ['has', 'had', 'will have', 'having'],
        ans: 1,
        why: 'พูดถึงความจริงในปัจจุบันที่อยากให้ต่างออกไป → ถอยเป็น Past Simple (had)'
      }
    },
    'tc.noun-clause': {
      fam: 'tc.noun-clause',
      title: 'Noun Clauses (what / that / whether / how + S + V)',
      core: 'Noun clause ทำหน้าที่เหมือนคำนาม 1 ก้อน (เป็นประธานหรือกรรม) และต้องเรียงคำแบบ "บอกเล่า" (Wh- + S + V) ห้ามสลับเป็นประโยคคำถาม!',
      easy: {
        en: 'I don’t know where she lives.',
        th: 'ประโยคง่าย: where she lives (ไม่ใช่ where does she live)'
      },
      exam: {
        en: 'The committee has not yet decided ___ the annual symposium will be held online or in person.',
        trap: 'เห็นช่องว่างหลัง verb แล้วรีบตอบ that หรือ what โดยไม่ได้อ่านคำว่า or in person ท้ายประโยค',
        why: 'มีทางเลือก 2 ทาง (online or in person) + ทำหน้าที่เป็นกรรมของ decided → ใช้ whether (ไม่ใช่ that/what)'
      },
      steps: [
        'ขั้น 1: ตัดตัวเลือกที่เรียงแบบคำถาม (where does she / when did they) ทิ้งทันที',
        'ขั้น 2: เช็กความครบของอนุประโยคหลังช่อง: ขาดประธาน/กรรม = what · ครบแล้ว (แปลว่า “ว่า”) = that · มีทางเลือก “หรือไม่” = whether/if',
        'ขั้น 3: ถ้า Noun Clause อยู่หน้าสุดเป็นประธานของประโยค กริยาหลักต้องเป็นเอกพจน์เสมอ (What matters most IS…)'
      ],
      check: {
        q: 'Could you tell me ___ the scholarship results will be announced?',
        opts: ['when will', 'when', 'what', 'which'],
        ans: 1,
        why: 'ประโยคหลัง (the scholarship results will be announced) ครบโครงสร้างแล้วและถามเวลา + ต้องเรียงแบบบอกเล่า → when'
      }
    }
  };

  /* Aliases from Grammar Clinic 8 Core Topics & Learning Hub concept codes */
  var ALIASES = {
    'tenses': 'tc.tense',
    'tense': 'tc.tense',
    'subject–verb agreement': 'tc.agreement',
    'subject-verb agreement': 'tc.agreement',
    'sva': 'tc.agreement',
    'conditionals': 'tc.conditional',
    'conditional': 'tc.conditional',
    'passive voice': 'tc.passive',
    'passive': 'tc.passive',
    'relative clauses': 'tc.relative',
    'relative': 'tc.relative',
    'conjunctions & contrast': 'tc.connector',
    'connectors': 'tc.connector',
    'gerund & infinitive': 'tc.gerund-inf',
    'gerund': 'tc.gerund-inf',
    'articles & quantifiers': 'tc.article-quant',
    'articles': 'tc.article-quant',
    'tc.perfect-cont': 'tc.tense',
    'tc.future-perfect': 'tc.tense',
    'tc.verb-form': 'tc.gerund-inf',
    'tc.tag': 'tc.structure',
    'tc.inversion': 'tc.structure',
    'g.tense': 'tc.tense',
    'g.sva': 'tc.agreement',
    'g.cond': 'tc.conditional',
    'g.passive': 'tc.passive',
    'g.rel': 'tc.relative',
    'g.conn': 'tc.connector',
    'g.gerund': 'tc.gerund-inf',
    'g.art': 'tc.article-quant',
    'g.part': 'tc.participle',
    'g.pos': 'tc.word-form',
    'g.modal': 'tc.modal',
    'g.comp': 'tc.compare',
    'g.prep': 'tc.preposition',
    'g.struct': 'tc.structure'
  };

  function resolveFam(key) {
    if (!key) return null;
    var k = String(key).trim().toLowerCase();
    if (GUIDES[k]) return k;
    if (ALIASES[k]) return ALIASES[k];
    // Fuzzy match on substrings (e.g. Learning Hub titles/concepts)
    if (/tense|perfect|past|present|future/.test(k)) return 'tc.tense';
    if (/agree|sva|subject/.test(k)) return 'tc.agreement';
    if (/cond|if-clause|unless/.test(k)) return 'tc.conditional';
    if (/passive/.test(k)) return 'tc.passive';
    if (/relat/.test(k)) return 'tc.relative';
    if (/connect|conjunct|contrast|transition/.test(k)) return 'tc.connector';
    if (/gerund|infinit/.test(k)) return 'tc.gerund-inf';
    if (/article|quant/.test(k)) return 'tc.article-quant';
    if (/participle/.test(k)) return 'tc.participle';
    if (/word-form|word form|pos|suffix/.test(k)) return 'tc.word-form';
    if (/modal/.test(k)) return 'tc.modal';
    if (/compar/.test(k)) return 'tc.compare';
    if (/prep/.test(k)) return 'tc.preposition';
    if (/struct|parallel|invers|tag/.test(k)) return 'tc.structure';
    if (/used-to|used to/.test(k)) return 'tc.used-to';
    if (/causat/.test(k)) return 'tc.causative';
    if (/result|so…that|such/.test(k)) return 'tc.result-clause';
    if (/correl/.test(k)) return 'tc.correlative';
    if (/wish/.test(k)) return 'tc.wish';
    if (/noun-clause|noun clause/.test(k)) return 'tc.noun-clause';
    return null;
  }

  function getGuide(key) {
    var f = resolveFam(key);
    return f ? GUIDES[f] : null;
  }

  /* ============================================================================
     2. 60 TARGETED HIGH-YIELD EXTRA DRILLS (Filling the 6 underrepresented topics)
     ============================================================================ */
  var EXTRA_DRILLS = [
    /* --- tc.relative (10) --- */
    { id: 'GM-REL-01', fam: 'tc.relative', stem: 'Dr. Malee, ___ research on coastal erosion won a national grant, will speak at noon.', opts: ['who', 'whom', 'whose', 'which'], ans: 2, why: 'หลังช่องเป็นคำนาม research ที่แสดงความเป็นเจ้าของ (งานวิจัยของ ดร.มาลี) → ใช้ whose' },
    { id: 'GM-REL-02', fam: 'tc.relative', stem: 'The library has opened a quiet study zone ___ students can reserve individual booths.', opts: ['which', 'where', 'whose', 'what'], ans: 1, why: 'ขยายสถานที่ (quiet study zone) และประโยคหลังครบ S+V+O แล้ว (students can reserve individual booths) → ใช้ where' },
    { id: 'GM-REL-03', fam: 'tc.relative', stem: 'The solar ferry, ___ runs silently across the canal, carries up to forty passengers.', opts: ['that', 'which', 'where', 'what'], ans: 1, why: 'มีคอมมาคั่น (Non-defining) ห้ามใช้ that และขยายสิ่งของที่เป็นประธานของ runs → ใช้ which' },
    { id: 'GM-REL-04', fam: 'tc.relative', stem: 'The internship program in ___ she participated last summer led directly to a full-time offer.', opts: ['that', 'which', 'where', 'whom'], ans: 1, why: 'หลังบุพบท (in) ห้ามใช้ that และขยายสิ่งของ (program) → ใช้ which (in which = where)' },
    { id: 'GM-REL-05', fam: 'tc.relative', stem: 'The stadium ___ hosted the regional athletics meet is being upgraded this month.', opts: ['where', 'which', 'whose', 'when'], ans: 1, why: 'หลังช่องเป็นกริยาเลย (hosted) ขาดประธาน แม้ข้างหน้าเป็นสถานที่ก็ต้องใช้ which/that ไม่ใช่ where' },
    { id: 'GM-REL-06', fam: 'tc.relative', stem: 'The committee delayed the announcement, ___ caused widespread confusion among applicants.', opts: ['that', 'what', 'which', 'who'], ans: 2, why: 'ใช้ , which ขยายทั้งประโยคข้างหน้า (การเลื่อนประกาศส่งผลให้เกิดความสับสน)' },
    { id: 'GM-REL-07', fam: 'tc.relative', stem: 'The mentor to ___ I owe my confidence in public speaking retired last year.', opts: ['who', 'whom', 'whose', 'which'], ans: 1, why: 'หลังบุพบท (to) เมื่อแทนบุคคล ต้องใช้รูปกรรมคือ whom เท่านั้น' },
    { id: 'GM-REL-08', fam: 'tc.relative', stem: 'There are several reasons ___ rural clinics struggle to retain specialist doctors.', opts: ['which', 'why', 'what', 'where'], ans: 1, why: 'ขยายเหตุผล (reasons) และประโยคหลังครบโครงสร้างแล้ว → ใช้ why (หรือ for which)' },
    { id: 'GM-REL-09', fam: 'tc.relative', stem: 'Students ___ submit their portfolios before Friday will receive early written feedback.', opts: ['which', 'whom', 'who', 'whose'], ans: 2, why: 'ขยายคน (Students) และทำหน้าที่เป็นประธานของกริยา submit → ใช้ who' },
    { id: 'GM-REL-10', fam: 'tc.relative', stem: 'The century-old warehouse, the roof of ___ collapsed during the storm, is now under restoration.', opts: ['that', 'which', 'whose', 'where'], ans: 1, why: 'หลังบุพบท of และแทนสิ่งของ (warehouse) → ใช้ of which' },

    /* --- tc.preposition (10) --- */
    { id: 'GM-PRP-01', fam: 'tc.preposition', stem: 'All contractors must comply ___ municipal noise limits after 10 p.m.', opts: ['to', 'with', 'for', 'by'], ans: 1, why: 'comply จับคู่กับ with เสมอ (comply with = ปฏิบัติตามกฎ)' },
    { id: 'GM-PRP-02', fam: 'tc.preposition', stem: 'The sudden drop in air quality stemmed ___ agricultural burning in neighbouring provinces.', opts: ['in', 'from', 'to', 'with'], ans: 1, why: 'stem from = มีต้นเหตุมาจาก (ผลอยู่หน้า สาเหตุอยู่หลัง)' },
    { id: 'GM-PRP-03', fam: 'tc.preposition', stem: '___ popular belief, drinking coffee late in the afternoon affects sleep even when you fall asleep quickly.', opts: ['Contrary to', 'Regardless', 'Due to', 'Prior'], ans: 0, why: 'Contrary to popular belief = ตรงข้ามกับความเชื่อทั่วไป (Regardless ต้องมี of · Prior ต้องมี to)' },
    { id: 'GM-PRP-04', fam: 'tc.preposition', stem: 'The orientation packet consists ___ a campus map, a timetable, and emergency contacts.', opts: ['in', 'with', 'of', 'from'], ans: 2, why: 'consist of = ประกอบด้วย (และไม่ใช้ในรูป Passive)' },
    { id: 'GM-PRP-05', fam: 'tc.preposition', stem: 'Visitors are asked to switch off camera flashes ___ entering the conservation gallery.', opts: ['prior to', 'because of', 'instead', 'according'], ans: 0, why: 'prior to + V-ing/Noun = ก่อน (instead ต้องมี of · according ต้องมี to)' },
    { id: 'GM-PRP-06', fam: 'tc.preposition', stem: 'Every volunteer is responsible ___ recording attendance at the registration desk.', opts: ['to', 'with', 'for', 'of'], ans: 2, why: 'be responsible for + V-ing/Noun = รับผิดชอบต่อ' },
    { id: 'GM-PRP-07', fam: 'tc.preposition', stem: 'The workshop is open to all undergraduate students ___ their major or year of study.', opts: ['in spite', 'regardless of', 'contrary to', 'owing to'], ans: 1, why: 'regardless of = โดยไม่คำนึงถึง (in spite ต้องมี of)' },
    { id: 'GM-PRP-08', fam: 'tc.preposition', stem: 'Extended exposure to screen glare can result ___ eye strain and headaches.', opts: ['from', 'in', 'with', 'by'], ans: 1, why: 'result in = ก่อให้เกิดผลลัพธ์ตามมา (สาเหตุอยู่หน้า ผลอยู่หลัง)' },
    { id: 'GM-PRP-09', fam: 'tc.preposition', stem: 'Our research team is committed ___ reducing single-use plastic across all campus cafeterias.', opts: ['for', 'to', 'with', 'on'], ans: 1, why: 'be committed to + V-ing = มุ่งมั่นที่จะ' },
    { id: 'GM-PRP-10', fam: 'tc.preposition', stem: 'The new commuter rail line will greatly benefit residents ___ suburban districts.', opts: ['at', 'in', 'on', 'by'], ans: 1, why: 'ใช้ in กับพื้นที่ขนาดใหญ่/เขต/อำเภอ (in suburban districts)' },

    /* --- tc.article-quant (10) --- */
    { id: 'GM-ART-01', fam: 'tc.article-quant', stem: 'The clinic ordered a large ___ of medical equipment before the rainy season.', opts: ['number', 'amount', 'many', 'few'], ans: 1, why: 'equipment เป็นนามนับไม่ได้ → ใช้ a large amount of (number ใช้กับนามนับได้พหูพจน์)' },
    { id: 'GM-ART-02', fam: 'tc.article-quant', stem: 'Although the lecture was complex, ___ students stayed afterward to ask thoughtful questions.', opts: ['little', 'a little', 'a few', 'much'], ans: 2, why: 'students นับได้พหูพจน์ + ความหมายเชิงบวก (พอมีอยู่บ้าง) → ใช้ a few' },
    { id: 'GM-ART-03', fam: 'tc.article-quant', stem: 'We have very ___ time left before the boarding gate closes, so let’s hurry.', opts: ['few', 'little', 'many', 'several'], ans: 1, why: 'time นับไม่ได้ + ความหมายเชิงลบ (แทบไม่เหลือ) → ใช้ very little' },
    { id: 'GM-ART-04', fam: 'tc.article-quant', stem: 'One proposal focuses on solar panels, while ___ suggests upgrading building insulation.', opts: ['other', 'another', 'others', 'the other of'], ans: 1, why: 'another ใช้แทนอีกหนึ่งข้อเสนอ (เอกพจน์) โดยไม่ต้องมีคำนามต่อท้ายได้เมื่อบริบทชัด' },
    { id: 'GM-ART-05', fam: 'tc.article-quant', stem: 'She hopes to earn ___ MBA after working in hospitality management for two years.', opts: ['a', 'an', 'the', 'no article'], ans: 1, why: 'MBA ออกเสียงขึ้นต้นด้วยเสียงสระ /em/ → ใช้ an' },
    { id: 'GM-ART-06', fam: 'tc.article-quant', stem: '___ participant in the coding bootcamp received a certificate upon completion.', opts: ['Every', 'All', 'Both', 'Many'], ans: 0, why: 'participant เป็นนามเอกพจน์ → ใช้ Every (ส่วน All/Both/Many ต้องตามด้วยพหูพจน์)' },
    { id: 'GM-ART-07', fam: 'tc.article-quant', stem: 'The advisor offered ___ practical advice on organizing a study schedule.', opts: ['several', 'a few', 'some', 'many'], ans: 2, why: 'advice เป็นนามนับไม่ได้ → ใช้ some (ห้ามใช้ several, a few, many)' },
    { id: 'GM-ART-08', fam: 'tc.article-quant', stem: '___ Pacific Ocean plays a major role in regulating global weather patterns.', opts: ['A', 'An', 'The', 'No article'], ans: 2, why: 'ชื่อมหาสมุทร ทะเล และแม่น้ำ ใช้ the นำหน้าเสมอ' },
    { id: 'GM-ART-09', fam: 'tc.article-quant', stem: 'There is still ___ research needed before the vaccine can be approved for children.', opts: ['many', 'a great deal of', 'a large number of', 'several'], ans: 1, why: 'research เป็นนามนับไม่ได้ → ใช้ a great deal of' },
    { id: 'GM-ART-10', fam: 'tc.article-quant', stem: 'Neither of the two routes is ideal, so we should look for ___ alternative.', opts: ['other', 'another', 'others', 'the others'], ans: 1, why: 'alternative เป็นนามนับได้เอกพจน์ → ใช้ another' },

    /* --- tc.structure (10) --- */
    { id: 'GM-STR-01', fam: 'tc.structure', stem: 'The volunteer team aims to collect donations, sort warm clothing, and ___ supplies to flood victims.', opts: ['delivering', 'delivered', 'deliver', 'delivery'], ans: 2, why: 'คู่ขนานกับ to collect, sort, and [deliver] (ใช้ V1 เหมือนกันทั้งหมด)' },
    { id: 'GM-STR-02', fam: 'tc.structure', stem: 'Rarely ___ such strong public support for a local recycling initiative.', opts: ['officials have seen', 'have officials seen', 'officials saw', 'did officials saw'], ans: 1, why: 'Rarely ขึ้นต้นประโยคต้องกลับรูป Inversion → กริยาช่วย + ประธาน + กริยาหลัก (have officials seen)' },
    { id: 'GM-STR-03', fam: 'tc.structure', stem: 'It was the community librarian ___ first suggested hosting weekend reading circles for children.', opts: ['which', 'who', 'what', 'where'], ans: 1, why: 'Cleft sentence (It was + บุคคล + who/that...) เพื่อเน้นผู้กระทำ → ใช้ who' },
    { id: 'GM-STR-04', fam: 'tc.structure', stem: 'The workshop was both informative ___ engaging for first-year engineering students.', opts: ['or', 'nor', 'and', 'but'], ans: 2, why: 'both จับคู่กับ and เสมอ (both adj and adj)' },
    { id: 'GM-STR-05', fam: 'tc.structure', stem: 'The bus arrived twenty minutes late; ___, all students reached the exam hall in time.', opts: ['therefore', 'nevertheless', 'moreover', 'because'], ans: 1, why: 'มี semicolon (;) เชื่อมประโยคอิสระ 2 ประโยคที่ความหมายขัดแย้งกัน → ใช้ nevertheless (อย่างไรก็ตาม)' },
    { id: 'GM-STR-06', fam: 'tc.structure', stem: '___ regular breaks during long study sessions helps maintain focus and memory.', opts: ['Take', 'Taking', 'Taken', 'Took'], ans: 1, why: 'ทำหน้าที่เป็นประธานของกริยาเอกพจน์ helps → ใช้ Gerund (Taking)' },
    { id: 'GM-STR-07', fam: 'tc.structure', stem: 'Dr. Somsak, ___ of the marine biology department, led the coral reef survey.', opts: ['he is the head', 'the head', 'which is the head', 'being head'], ans: 1, why: 'Appositive (นามวลีขยายประธานคั่นด้วยคอมมาคู่) ไม่ใส่ประธานซ้ำหรือกริยาแท้ซ้อน → the head' },
    { id: 'GM-STR-08', fam: 'tc.structure', stem: 'No sooner had the concert begun ___ a sudden downpour forced spectators indoors.', opts: ['when', 'than', 'then', 'that'], ans: 1, why: 'No sooner … than (ทันทีที่…ก็…) เป็นคู่คำตายตัว (ต่างจาก Hardly … when)' },
    { id: 'GM-STR-09', fam: 'tc.structure', stem: 'The report evaluates the project’s affordability, environmental impact, and ___.', opts: ['how reliable it is', 'reliability', 'reliable', 'reliably'], ans: 1, why: 'คู่ขนานกับคำนาม affordability และ environmental impact → ใช้คำนาม reliability' },
    { id: 'GM-STR-10', fam: 'tc.structure', stem: 'Only after reviewing all five safety audits ___ the renovation contract.', opts: ['the board signed', 'did the board sign', 'the board did sign', 'signed the board'], ans: 1, why: 'Only after + phrase ขึ้นต้นประโยค ต้องทำ Inversion ในประโยคหลัก → did the board sign' },

    /* --- tc.gerund-inf (10) --- */
    { id: 'GM-GER-01', fam: 'tc.gerund-inf', stem: 'The faculty is looking forward to ___ its annual innovation showcase next month.', opts: ['host', 'hosting', 'hosted', 'be host'], ans: 1, why: 'look forward to + V-ing (to เป็นบุพบท) → hosting' },
    { id: 'GM-GER-02', fam: 'tc.gerund-inf', stem: 'The doctor advised the patient ___ heavy lifting for at least two weeks.', opts: ['avoid', 'avoiding', 'to avoid', 'avoided'], ans: 2, why: 'advise + กรรม (person) + to V1 → to avoid (ถ้าไม่มีกรรมจึงใช้ advise + V-ing)' },
    { id: 'GM-GER-03', fam: 'tc.gerund-inf', stem: 'That documentary about urban wildlife is definitely worth ___ this weekend.', opts: ['watch', 'to watch', 'watching', 'watched'], ans: 2, why: 'be worth + V-ing เสมอ (คุ้มค่าที่จะทำ) → watching' },
    { id: 'GM-GER-04', fam: 'tc.gerund-inf', stem: 'On our way to Chiang Rai, we stopped ___ fuel at a highway service station.', opts: ['buying', 'to buy', 'buy', 'bought'], ans: 1, why: 'stop + to V1 = หยุดกิจกรรมเดิม (ขับรถ) เพื่อทำอีกอย่าง (เติมน้ำมัน)' },
    { id: 'GM-GER-05', fam: 'tc.gerund-inf', stem: 'The committee postponed ___ the final decision until more survey data arrived.', opts: ['make', 'to make', 'making', 'made'], ans: 2, why: 'postpone + V-ing เสมอ → making' },
    { id: 'GM-GER-06', fam: 'tc.gerund-inf', stem: 'Please remember ___ the laboratory door before you leave for the evening.', opts: ['locking', 'to lock', 'lock', 'locked'], ans: 1, why: 'remember + to V1 = จำไว้ว่าต้องทำ (ยังไม่เกิด) · ต่างจาก remember + V-ing (จำเหตุการณ์ที่ทำไปแล้ว)' },
    { id: 'GM-GER-07', fam: 'tc.gerund-inf', stem: 'Despite repeated warnings, some cyclists still risk ___ without rear lights at night.', opts: ['ride', 'to ride', 'riding', 'ridden'], ans: 2, why: 'risk + V-ing เสมอ → riding' },
    { id: 'GM-GER-08', fam: 'tc.gerund-inf', stem: 'After three hours of debugging, the students finally managed ___ the software error.', opts: ['fixing', 'to fix', 'fix', 'fixed'], ans: 1, why: 'manage + to V1 = สามารถทำได้สำเร็จ → to fix' },
    { id: 'GM-GER-09', fam: 'tc.gerund-inf', stem: 'She denied ___ any confidential exam materials with outside tutors.', opts: ['share', 'to share', 'sharing', 'shared'], ans: 2, why: 'deny + V-ing เสมอ → sharing' },
    { id: 'GM-GER-10', fam: 'tc.gerund-inf', stem: 'It is important to read the instructions carefully instead of ___ straight into the test.', opts: ['rush', 'to rush', 'rushing', 'rushed'], ans: 2, why: 'หลังบุพบท (instead of) ต้องตามด้วย V-ing → rushing' },

    /* --- tc.word-form (10) --- */
    { id: 'GM-WF-01', fam: 'tc.word-form', stem: 'The pilot program proved ___ successful in cutting electricity use across dormitories.', opts: ['remark', 'remarkable', 'remarkably', 'remarked'], ans: 2, why: 'ขยาย adjective (successful) → ต้องใช้ adverb (remarkably)' },
    { id: 'GM-WF-02', fam: 'tc.word-form', stem: 'Clear ___ between departments prevented delays during the campus festival.', opts: ['communicate', 'communicative', 'communication', 'communicatively'], ans: 2, why: 'หลัง adjective (Clear) และทำหน้าที่เป็นประธานของ prevented → ต้องการคำนาม (communication)' },
    { id: 'GM-WF-03', fam: 'tc.word-form', stem: 'The museum offers an ___ audio guide that adapts to each visitor’s pace.', opts: ['interact', 'interactive', 'interaction', 'interactively'], ans: 1, why: 'an + [ADJ] + noun (audio guide) → ต้องการคุณศัพท์ (interactive)' },
    { id: 'GM-WF-04', fam: 'tc.word-form', stem: 'Consumers are becoming increasingly ___ of hidden fees in subscription apps.', opts: ['aware', 'awareness', 'awaken', 'unawarely'], ans: 0, why: 'become + adv (increasingly) + [ADJ] + of → aware' },
    { id: 'GM-WF-05', fam: 'tc.word-form', stem: 'The municipality plans to ___ several historic shophouses along the riverfront.', opts: ['revitalization', 'revitalize', 'revitalizing', 'revitalized'], ans: 1, why: 'plan to + V1 → ต้องการกริยาช่อง 1 (revitalize)' },
    { id: 'GM-WF-06', fam: 'tc.word-form', stem: 'Students must verify the ___ of online sources before citing them in essays.', opts: ['accurate', 'accurately', 'accuracy', 'inaccurate'], ans: 2, why: 'the + [NOUN] + of → ต้องการคำนาม (accuracy)' },
    { id: 'GM-WF-07', fam: 'tc.word-form', stem: 'The new commuter ferry operates ___ even during peak morning rush hours.', opts: ['efficient', 'efficiency', 'efficiently', 'inefficient'], ans: 2, why: 'ขยายกริยา operates (ทำงานอย่างไร) → ต้องการ adverb (efficiently)' },
    { id: 'GM-WF-08', fam: 'tc.word-form', stem: 'Volunteers showed remarkable ___ while clearing debris after the flood.', opts: ['dedicate', 'dedicated', 'dedication', 'dedicating'], ans: 2, why: 'show + adj (remarkable) + [NOUN] → dedication' },
    { id: 'GM-WF-09', fam: 'tc.word-form', stem: 'Without ___ funding, the community library cannot extend its weekend hours.', opts: ['suffice', 'sufficient', 'sufficiently', 'sufficiency'], ans: 1, why: 'ขยายคำนาม funding → ต้องการ adjective (sufficient)' },
    { id: 'GM-WF-10', fam: 'tc.word-form', stem: 'The committee reached a ___ decision after reviewing every applicant’s portfolio.', opts: ['unanimously', 'unanimous', 'unanimity', 'unite'], ans: 1, why: 'a + [ADJ] + noun (decision) → unanimous (เป็นเอกฉันท์)' }
  ];

  /* ============================================================================
     3. 8 REALISTIC TGAT1 MULTI-BLANK MINI TEXT COMPLETION PASSAGES (36 BLANKS)
     ============================================================================ */
  var TEXT_COMPLETIONS = [
    {
      id: 'TC-M1',
      genre: 'ประกาศมหาวิทยาลัย · Campus Notice',
      title: 'Upgrading the Central Library Study Wing',
      fams: ['tc.passive', 'tc.connector', 'tc.article-quant', 'tc.word-form', 'tc.gerund-inf'],
      text: 'Starting next Monday, the third floor of the Central Library {{1}} to install soundproof study booths and additional power outlets. {{2}} the renovation is expected to last three weeks, the first and second floors will remain open until midnight every day. Students who need {{3}} quiet space for group discussions may reserve rooms in the Science Annex instead. The library administration apologizes for any {{4}} during this period and looks forward to {{5}} everyone back to a brighter, more comfortable study wing next month.',
      blanks: [
        { n: 1, fam: 'tc.passive', opts: ['will close', 'will be closed', 'is closing by', 'has been closing'], ans: 1, why: 'ชั้น 3 ของห้องสมุด "จะถูกปิด" เพื่อปรับปรุง (เริ่มวันจันทร์หน้า = อนาคต Passive) → will be closed' },
        { n: 2, fam: 'tc.connector', opts: ['Despite', 'Because of', 'Although', 'However'], ans: 2, why: 'หลังช่องเป็นประโยคเต็ม (the renovation is expected...) + ขัดแย้งกับชั้น 1–2 ที่ยังเปิด → ใช้ Although' },
        { n: 3, fam: 'tc.article-quant', opts: ['many', 'a few', 'some', 'several'], ans: 2, why: 'space (พื้นที่) เป็นนามนับไม่ได้ → ใช้ some (ส่วน many/a few/several ใช้กับพหูพจน์นับได้)' },
        { n: 4, fam: 'tc.word-form', opts: ['inconvenient', 'inconvenience', 'inconveniently', 'convenient'], ans: 1, why: 'หลัง any ต้องตามด้วยคำนาม → inconvenience (ความไม่สะดวก)' },
        { n: 5, fam: 'tc.gerund-inf', opts: ['welcome', 'welcomed', 'welcoming', 'to welcome'], ans: 2, why: 'look forward to + V-ing เสมอ (to เป็นบุพบท) → welcoming' }
      ]
    },
    {
      id: 'TC-M2',
      genre: 'บทความวิทยาศาสตร์ · Science Brief',
      title: 'How Urban Trees Cool Down City Streets',
      fams: ['tc.agreement', 'tc.participle', 'tc.relative', 'tc.compare', 'tc.preposition'],
      text: 'A recent study of twelve Asian cities shows that a dense canopy of street trees {{1}} surface temperatures by up to four degrees Celsius. {{2}} direct sunlight from reaching dark asphalt roads, tree shade slows down the buildup of urban heat. In addition, trees release moisture into the air through a process {{3}} cools surrounding neighbourhoods naturally. Planners found that streets with continuous rows of mature trees stay {{4}} cooler than wide avenues with scattered saplings. As a result, many municipalities are now investing heavily {{5}} long-term urban forestry programs.',
      blanks: [
        { n: 1, fam: 'tc.agreement', opts: ['lower', 'lowers', 'are lowering', 'have lowered'], ans: 1, why: 'ตัด of street trees ออก หัวประธานคือ a dense canopy (เอกพจน์) + ข้อเท็จจริงทั่วไป → lowers' },
        { n: 2, fam: 'tc.participle', opts: ['Blocked', 'Blocking', 'To block by', 'Having blocked by'], ans: 1, why: 'ประธานหลังคอมมาคือ tree shade ซึ่ง "บังแสงแดดเอง" (Active) → ใช้ Blocking' },
        { n: 3, fam: 'tc.relative', opts: ['where', 'who', 'which', 'whose'], ans: 2, why: 'ขยายสิ่งของ (a process) และหลังช่องเป็นกริยาเลย (cools) → ใช้ which' },
        { n: 4, fam: 'tc.compare', opts: ['very', 'much', 'more', 'most'], ans: 1, why: 'ขยายคำขั้นกว่า (cooler) ใช้ much / far (ห้ามใช้ very cooler หรือ more cooler)' },
        { n: 5, fam: 'tc.preposition', opts: ['on', 'at', 'in', 'with'], ans: 2, why: 'invest จับคู่ตายตัวกับ in (invest in = ลงทุนใน)' }
      ]
    },
    {
      id: 'TC-M3',
      genre: 'อีเมลที่ทำงาน · Workplace Email',
      title: 'Schedule Change for the Regional Design Workshop',
      fams: ['tc.tense', 'tc.conditional', 'tc.noun-clause', 'tc.causative', 'tc.connector'],
      text: 'Dear Participants, Thank you for registering for Friday’s Design Workshop. By the time registration closed yesterday evening, more than ninety educators {{1}} their seats. {{2}} we kept the event in the original seminar room, many attendees would have had to stand. Therefore, we have moved the workshop to the Grand Auditorium on the second floor. Please check the attached map so you know {{3}} the main entrance is located. Our staff has also had extra microphones {{4}} for the Q&A session. {{5}}, lunch vouchers will be handed out at the welcome desk starting at 8:30 a.m.',
      blanks: [
        { n: 1, fam: 'tc.tense', opts: ['confirm', 'have confirmed', 'had confirmed', 'will confirm'], ans: 2, why: 'By the time + V2 (closed) → เกิดเสร็จก่อนจุดอดีต ใช้ Past Perfect (had confirmed)' },
        { n: 2, fam: 'tc.conditional', opts: ['If', 'Had', 'Were', 'Should'], ans: 0, why: 'ฝั่งหน้าเป็น S + V2 (we kept) ไม่มีการสลับ Inversion + ฝั่งหลังเป็น would have had → ใช้ If (Mixed/Past condition)' },
        { n: 3, fam: 'tc.noun-clause', opts: ['where is', 'where', 'what', 'which'], ans: 1, why: 'Noun clause หลัง know ต้องเรียงแบบบอกเล่า (where + S + V) และถามสถานที่ → where' },
        { n: 4, fam: 'tc.causative', opts: ['set up', 'setting up', 'to set up', 'sets up'], ans: 0, why: 'have + สิ่งของ (extra microphones) + V3 (ถูกติดตั้ง) → set up (set-set-set เป็น V3)' },
        { n: 5, fam: 'tc.connector', opts: ['However', 'In addition', 'Although', 'Despite'], ans: 1, why: 'ให้ข้อมูลเพิ่มเติม (เรื่องคูปองอาหาร) และมีคอมมาตามหลัง → ใช้ In addition' }
      ]
    },
    {
      id: 'TC-M4',
      genre: 'ข่าวสิ่งแวดล้อม · Environmental Report',
      title: 'Thailand’s Community-Led Plastic Bottle Return Scheme',
      fams: ['tc.used-to', 'tc.structure', 'tc.article-quant', 'tc.passive', 'tc.word-form'],
      text: 'Five years ago, coastal towns along the gulf {{1}} send nearly all used plastic bottles directly to landfills. Today, however, community sorting hubs collect, clean, and {{2}} tonnes of PET bottles every month. Thanks to {{3}} strong local participation, recycling rates in twelve pilot villages have doubled since 2023. The sorted plastic {{4}} into fibres for school uniforms and reusable tote bags. Local coordinators say the key to long-term success is making recycling convenient and financially {{5}} for households.',
      blanks: [
        { n: 1, fam: 'tc.used-to', opts: ['were used to', 'used to', 'got used to', 'are used to'], ans: 1, why: 'Five years ago + หลังช่องเป็น V1 (send) เล่าพฤติกรรมในอดีต → used to' },
        { n: 2, fam: 'tc.structure', opts: ['processing', 'processed', 'process', 'to process'], ans: 2, why: 'คู่ขนานกับ collect, clean, and [process] (V1 พหูพจน์ตาม hubs)' },
        { n: 3, fam: 'tc.article-quant', opts: ['many', 'several', 'a great deal of', 'a few'], ans: 2, why: 'participation (การมีส่วนร่วม) เป็นนามนับไม่ได้ → ใช้ a great deal of' },
        { n: 4, fam: 'tc.passive', opts: ['transforms', 'is transformed', 'transformed', 'transforming'], ans: 1, why: 'พลาสติกแปรรูปตัวเองไม่ได้ (Passive) + เรื่องจริงปัจจุบัน → is transformed' },
        { n: 5, fam: 'tc.word-form', opts: ['reward', 'rewarding', 'rewarded', 'rewardingly'], ans: 1, why: 'คู่ขนานกับ convenient (adj) และขยายการรีไซเคิลว่า "คุ้มค่า/น่าทำ" → rewarding' }
      ]
    },
    {
      id: 'TC-M5',
      genre: 'บทความสุขภาพ · Health & Study',
      title: 'Why Short Walking Breaks Beat Marathon Cramming',
      fams: ['tc.gerund-inf', 'tc.modal', 'tc.result-clause', 'tc.connector', 'tc.preposition'],
      text: 'Many high school students avoid {{1}} breaks before major exams because they fear losing valuable revision time. Yet cognitive psychologists warn that studying for four straight hours {{2}} actually reduce memory retention. Mental fatigue becomes {{3}} severe that the brain stops encoding new vocabulary efficiently. {{4}}, a ten-minute walk outdoors restores attention and helps consolidate what was just learned. Students should therefore focus {{5}} steady, spaced sessions rather than exhausting all-night marathons.',
      blanks: [
        { n: 1, fam: 'tc.gerund-inf', opts: ['take', 'to take', 'taking', 'taken'], ans: 2, why: 'avoid + V-ing เสมอ → taking' },
        { n: 2, fam: 'tc.modal', opts: ['can', 'must have', 'should have', 'ought'], ans: 0, why: 'หลังช่องเป็น V1 (reduce) พูดถึงความเป็นไปได้ทั่วไปในปัจจุบัน → can' },
        { n: 3, fam: 'tc.result-clause', opts: ['such', 'so', 'too', 'enough'], ans: 1, why: 'so + adj (severe) + that (ไม่มีคำนามต่อท้าย adj) → so' },
        { n: 4, fam: 'tc.connector', opts: ['By contrast', 'Because', 'Although', 'Despite'], ans: 0, why: 'เปรียบเทียบสวนทางระหว่างการอ่านรวดเดียวกับการเดินพัก 10 นาที + มีคอมมา → By contrast' },
        { n: 5, fam: 'tc.preposition', opts: ['at', 'in', 'on', 'with'], ans: 2, why: 'focus จับคู่ตายตัวกับ on (focus on = มุ่งเน้นที่)' }
      ]
    },
    {
      id: 'TC-M6',
      genre: 'รีวิวสินค้าและบริการ · Consumer Guide',
      title: 'Choosing Noise-Cancelling Headphones for Study',
      fams: ['tc.conditional', 'tc.correlative', 'tc.relative', 'tc.wish'],
      text: '{{1}} you frequently study in noisy cafés or dormitories, investing in lightweight noise-cancelling headphones can make a noticeable difference. Modern models block out {{2}} low-frequency air-conditioning hum and background chatter. Before buying, look for ear cushions {{3}} remain comfortable after two hours of continuous wear. Many buyers later wish they {{4}} the clamping pressure in a store before ordering online.',
      blanks: [
        { n: 1, fam: 'tc.conditional', opts: ['Unless', 'If', 'Despite', 'Had'], ans: 1, why: 'เงื่อนไขปกติ (Type 1: If + Present, can + V1) ความหมาย "ถ้าคุณอ่านหนังสือในที่เสียงดังบ่อยๆ" → If' },
        { n: 2, fam: 'tc.correlative', opts: ['either', 'neither', 'both', 'not only'], ans: 2, why: 'มีคำว่า and เชื่อม 2 สิ่งอยู่ข้างหลัง → both … and' },
        { n: 3, fam: 'tc.relative', opts: ['who', 'where', 'that', 'whose'], ans: 2, why: 'ขยายสิ่งของ (ear cushions) ไม่มีคอมมา และหลังช่องเป็นกริยา (remain) → that / which' },
        { n: 4, fam: 'tc.wish', opts: ['test', 'have tested', 'had tested', 'will test'], ans: 2, why: 'wish + เสียดายเรื่องในอดีต (ก่อนสั่งออนไลน์) → Past Perfect (had tested)' }
      ]
    },
    {
      id: 'TC-M7',
      genre: 'ประกาศท่องเที่ยว · Travel Advisory',
      title: 'Off-Peak Entry Rules for National Marine Parks',
      fams: ['tc.participle', 'tc.preposition', 'tc.agreement', 'tc.modal'],
      text: '{{1}} to protect fragile coral reefs from overcrowding, the Department of National Parks has introduced a daily visitor cap at six Andaman islands. Tour operators must apply for digital entry permits at least forty-eight hours {{2}} departure. A strict quota on speedboat landings, along with mandatory reef-safe sunscreen rules, {{3}} helped damaged coral colonies recover faster than scientists predicted. Visitors who arrive without a confirmed QR pass {{4}} be denied boarding at the pier.',
      blanks: [
        { n: 1, fam: 'tc.participle', opts: ['Designing', 'Designed', 'To design by', 'Having designed'], ans: 1, why: 'ประธานจริงคือมาตรการ/นโยบาย (หรือบริบทเชิง passive ของประโยคกำหนดการ) — เดี๋ยวเช็กประธาน: ประธานหลังคอมมาคือ Department (คนออกแบบเอง!) แต่ "Designed to..." มักขยายแผน; เพื่อไม่ให้กำกวมใช้ Aiming/Designed? จริงๆ ข้างหลังคือ Department ซึ่งเป็นผู้ "ตั้งใจ" → เช็กคำให้ตรง!' },
        { n: 2, fam: 'tc.preposition', opts: ['prior to', 'because of', 'regardless of', 'contrary to'], ans: 0, why: 'prior to departure = ก่อนออกเดินทาง 48 ชั่วโมง' },
        { n: 3, fam: 'tc.agreement', opts: ['have', 'has', 'are', 'were'], ans: 1, why: 'ตัด on speedboat landings และ , along with ..., ออก เหลือหัวประธานเอกพจน์คือ A strict quota → ใช้ has' },
        { n: 4, fam: 'tc.modal', opts: ['may', 'had', 'were', 'ought'], ans: 0, why: 'may be denied = อาจถูกปฏิเสธไม่ให้ขึ้นเรือ (modal + be + V3)' }
      ]
    },
    {
      id: 'TC-M8',
      genre: 'ชมรมนักเรียน · Student Club Brief',
      title: 'Joining the Campus Debate & Public Speaking Society',
      fams: ['tc.structure', 'tc.word-form', 'tc.gerund-inf', 'tc.connector'],
      text: 'Not only {{1}} debate sharpen critical thinking, but it also builds confidence for university interviews. Every Wednesday evening, members practice structuring arguments {{2}} within a strict three-minute limit. Beginners are never pressured into {{3}} on stage during their first month; instead, they start by observing senior speakers and timing rounds. {{4}} your major is engineering, medicine, or arts, clear persuasion is a skill you will use throughout your career.',
      blanks: [
        { n: 1, fam: 'tc.structure', opts: ['does', 'is', 'has', 'do'], ans: 0, why: 'Not only ขึ้นต้นประโยคต้อง Inversion + ประธาน debate (เอกพจน์) + กริยา V1 (sharpen) → does' },
        { n: 2, fam: 'tc.word-form', opts: ['persuade', 'persuasive', 'persuasively', 'persuasion'], ans: 2, why: 'ขยายกริยา structuring (วางโครงสร้างข้อโต้แย้ง "อย่างโน้มน้าวใจ") → adverb persuasively' },
        { n: 3, fam: 'tc.gerund-inf', opts: ['speak', 'to speak', 'speaking', 'spoken'], ans: 2, why: 'หลังบุพบท into ต้องตามด้วย V-ing → speaking' },
        { n: 4, fam: 'tc.connector', opts: ['Whether', 'Despite', 'Because', 'Unless'], ans: 0, why: 'Whether A, B, or C = ไม่ว่าเอกของคุณจะเป็นอะไรก็ตาม (มี or อยู่ข้างหลัง)' }
      ]
    }
  ];

  // Fix TC-M7 blank 1 sentence so the subject strictly matches Passive Participle (zero dangling participle!)
  TEXT_COMPLETIONS[6].text = '{{1}} to protect fragile coral reefs from overcrowding, a daily visitor cap has been introduced at six Andaman islands. Tour operators must apply for digital entry permits at least forty-eight hours {{2}} departure. A strict quota on speedboat landings, along with mandatory reef-safe sunscreen rules, {{3}} helped damaged coral colonies recover faster than scientists predicted. Visitors who arrive without a confirmed QR pass {{4}} be denied boarding at the pier.';
  TEXT_COMPLETIONS[6].blanks[0].why = 'ประธานหลังคอมมาคือ a daily visitor cap (เพดานจำนวนนักท่องเที่ยว) ซึ่ง "ถูกออกแบบมาเพื่อ" ปกป้องปะการัง (Passive) → ใช้ V3 (Designed)';

  /* ============================================================================
     4. WORD CROSS-LINK ENGINE (STUDIO_DATA.confused + STUDIO_DATA.families)
     ============================================================================ */
  var _linkIdx = null;
  function getWordLinkIndex() {
    if (_linkIdx) return _linkIdx;
    var S = (W.__TGAT1_DATA && W.__TGAT1_DATA.studio) || W.STUDIO_DATA || null;
    if (!S) return null;
    var confMap = Object.create(null);
    var famMap = Object.create(null);
    var conf = Array.isArray(S.confused) ? S.confused : [];
    for (var i = 0; i < conf.length; i++) {
      var p = conf[i];
      if (!p) continue;
      var a = String(p.a || '').trim().toLowerCase();
      var b = String(p.b || '').trim().toLowerCase();
      if (a) { (confMap[a] = confMap[a] || []).push(p); }
      if (b && b !== a) { (confMap[b] = confMap[b] || []).push(p); }
    }
    var fams = Array.isArray(S.families) ? S.families : [];
    for (var j = 0; j < fams.length; j++) {
      var fm = fams[j];
      if (!fm) continue;
      var root = String(fm.root || '').trim().toLowerCase();
      var text = String(fm.family || '');
      var tokens = new Set();
      if (root) tokens.add(root);
      // Extract English headwords inside family string e.g. "analysis (n.) การวิเคราะห์; analyze (v.)"
      var re = /\b([a-z][a-z-]{1,22})\s*\(/gi;
      var m;
      while ((m = re.exec(text)) !== null) {
        var tok = m[1].toLowerCase();
        if (tok && tok !== 'n' && tok !== 'v' && tok !== 'adj' && tok !== 'adv') tokens.add(tok);
      }
      tokens.forEach(function (t) {
        if (!famMap[t]) famMap[t] = fm;
      });
    }
    _linkIdx = { conf: confMap, fam: famMap };
    return _linkIdx;
  }

  function lookupWordLinks(word) {
    var k = String(word || '').trim().toLowerCase();
    if (!k) return { confused: [], family: null };
    var idx = getWordLinkIndex();
    if (!idx) return { confused: [], family: null };
    return {
      confused: idx.conf[k] ? idx.conf[k].slice(0, 3) : [],
      family: idx.fam[k] || null
    };
  }

  function renderWordLinksHtml(word) {
    var links = lookupWordLinks(word);
    if (!links.confused.length && !links.family) return '';
    var parts = [];
    if (links.confused.length) {
      parts.push(
        '<div class="gm-wlink-box is-conf">' +
          '<div class="gm-wlink-head">⚠ ระวังคำสับสน (Confused Words)</div>' +
          links.confused.map(function (c) {
            return '<div class="gm-wlink-row"><b lang="en">' + esc(c.a) + '</b> vs <b lang="en">' + esc(c.b) + '</b> — ' + esc(c.note) + '</div>';
          }).join('') +
        '</div>'
      );
    }
    if (links.family) {
      var items = String(links.family.family || '').split(/\s*;\s*/).filter(Boolean);
      parts.push(
        '<div class="gm-wlink-box is-fam">' +
          '<div class="gm-wlink-head">🌱 ตระกูลคำ (Word Family · ราก <span lang="en">' + esc(links.family.root) + '</span>)</div>' +
          '<div class="gm-wlink-chips">' +
            items.map(function (it) { return '<span class="gm-wlink-chip">' + esc(it) + '</span>'; }).join('') +
          '</div>' +
        '</div>'
      );
    }
    return '<div class="gm-wlinks">' + parts.join('') + '</div>';
  }

  /* ============================================================================
     5. 3-TIER MASTERY BRIDGE HTML (Used in Learning Hub & Grammar Clinic)
     ============================================================================ */
  function renderBridgeHtml(keyOrFam, opts) {
    var g = getGuide(keyOrFam);
    if (!g) return '';
    opts = opts || {};
    var uid = 'gmB_' + g.fam.replace(/[^a-z0-9]/gi, '_') + '_' + Math.floor(Math.random() * 9999);
    var openAttr = opts.open ? ' open' : '';
    var inner =
      '<div class="gm-bridge" data-gm-fam="' + esc(g.fam) + '">' +
        '<div class="gm-tier gm-tier-1">' +
          '<span class="gm-tier-badge">ขั้นที่ 1 · แก่น 10 วิ</span>' +
          '<p>' + esc(g.core) + '</p>' +
        '</div>' +
        '<div class="gm-compare-grid">' +
          '<div class="gm-cmp is-easy">' +
            '<span class="gm-cmp-lbl">ประโยคง่าย (เข้าใจหลัก)</span>' +
            '<p class="gm-cmp-en" lang="en">' + esc(g.easy.en) + '</p>' +
            '<p class="gm-cmp-th">' + esc(g.easy.th) + '</p>' +
          '</div>' +
          '<div class="gm-cmp is-exam">' +
            '<span class="gm-cmp-lbl">ข้อสอบจริง TGAT1 (จุดหลอก)</span>' +
            '<p class="gm-cmp-en" lang="en">' + esc(g.exam.en) + '</p>' +
            '<p class="gm-cmp-trap"><b>กับดัก:</b> ' + esc(g.exam.trap) + '</p>' +
            '<p class="gm-cmp-th"><b>เฉลยคิด:</b> ' + esc(g.exam.why) + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="gm-tier gm-tier-3">' +
          '<span class="gm-tier-badge">ขั้นที่ 3 · สูตรตัดตัวเลือก 3 ขั้น</span>' +
          '<ol class="gm-steps">' + g.steps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join('') + '</ol>' +
        '</div>' +
        (g.check && !opts.hideCheck
          ? '<div class="gm-qcheck" data-gm-check-box="' + uid + '" data-gm-fam="' + esc(g.fam) + '">' +
              '<div class="gm-qcheck-head">⚡ เช็กความเข้าใจด่วน 1 ข้อ (ก่อนเจอโจทย์จริง)</div>' +
              '<p class="gm-qcheck-stem" lang="en">' + esc(g.check.q) + '</p>' +
              '<div class="gm-qcheck-opts">' +
                g.check.opts.map(function (o, idx) {
                  return '<button type="button" class="gm-qcheck-opt" data-gm-check="' + esc(g.fam) + '" data-gm-idx="' + idx + '" data-gm-box="' + uid + '">' +
                    '<b>' + String.fromCharCode(65 + idx) + '.</b> <span lang="en">' + esc(o) + '</span></button>';
                }).join('') +
              '</div>' +
              '<div class="gm-qcheck-fb" id="' + uid + '_fb" hidden></div>' +
            '</div>'
          : '') +
      '</div>';

    if (opts.collapsible) {
      return '<details class="gm-bridge-det"' + openAttr + '>' +
        '<summary><b>เจาะลึก Easy → ข้อสอบจริง TGAT1 + สูตรตัดตัวเลือก</b> <small>' + esc(g.title) + '</small></summary>' +
        inner +
      '</details>';
    }
    return '<section class="gm-bridge-wrap">' +
      '<div class="gm-bridge-title"><span class="gm-bridge-eyebrow">TGAT1 MASTERY BRIDGE</span><h3>' + esc(g.title) + '</h3></div>' +
      inner +
    '</section>';
  }

  /* ============================================================================
     6. INTERACTIVE MINI TEXT COMPLETION & TARGETED DRILL RUNNER
     ============================================================================ */
  function loadJson(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || 'null');
      return v && typeof v === 'object' ? v : fallback;
    } catch (_) { return fallback; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  var TC_RUN = null;
  var DRILL_RUN = null;

  function renderTextCompletionListHtml() {
    var st = loadJson(TC_STORE, {});
    var totalBlanks = TEXT_COMPLETIONS.reduce(function (a, p) { return a + p.blanks.length; }, 0);
    var donePassages = Object.keys(st).filter(function (id) { return st[id] && st[id].done; }).length;
    return '<section class="st-card gm-tc-panel">' +
      '<div class="st-section-head">' +
        '<div>' +
          '<div class="st-eyebrow">TGAT1 PART 4 · MULTI-BLANK TEXT COMPLETION</div>' +
          '<h2>ฝึกเติมคำในย่อหน้าจริง (' + TEXT_COMPLETIONS.length + ' บทความ · ' + totalBlanks + ' ช่องว่าง)</h2>' +
          '<p class="st-subtitle">เชื่อมกฎไวยากรณ์ข้ามประโยคเหมือนข้อสอบ TGAT1 จริง — อ่านบริบททั้งย่อหน้าแล้วเลือกคำตอบทีละช่องพร้อมอธิบายจุดหลอก (ทำจบแล้ว ' + donePassages + '/' + TEXT_COMPLETIONS.length + ' บท)</p>' +
        '</div>' +
      '</div>' +
      '<div class="st-grid two">' +
        TEXT_COMPLETIONS.map(function (p, idx) {
          var rec = st[p.id];
          return '<article class="st-card gm-tc-card">' +
            '<div class="st-eyebrow">' + esc(p.genre) + ' · ' + p.blanks.length + ' ช่องว่าง</div>' +
            '<h3 lang="en">' + esc(p.title) + '</h3>' +
            '<p class="st-subtitle">' + (rec && rec.done ? 'ทำแล้วล่าสุด: <b>' + rec.score + '/' + p.blanks.length + '</b> (' + Math.round(rec.score / p.blanks.length * 100) + '%)' : 'ยังไม่เคยทำ · ฝึกคละ ' + p.fams.length + ' เรื่องในย่อหน้าเดียว') + '</p>' +
            '<button type="button" class="st-btn small" data-gm-tc-open="' + idx + '">' + (rec && rec.done ? 'ทำย่อหน้านี้อีกครั้ง' : 'เริ่มฝึกย่อหน้านี้ →') + '</button>' +
          '</article>';
        }).join('') +
      '</div>' +
    '</section>';
  }

  function renderTargetedDrillsHtml() {
    var st = loadJson(DRILL_STORE, {});
    var fams = ['tc.relative', 'tc.preposition', 'tc.article-quant', 'tc.structure', 'tc.gerund-inf', 'tc.word-form'];
    return '<section class="st-card gm-td-panel">' +
      '<div class="st-section-head">' +
        '<div>' +
          '<div class="st-eyebrow">TARGETED EXAM DRILLS · 60 NEW HIGH-YIELD QUESTIONS</div>' +
          '<h2>คลังเสริมเจาะ 6 หัวข้อที่ข้อสอบออกบ่อยแต่โจทย์เดิมยังน้อย</h2>' +
          '<p class="st-subtitle">เพิ่มโจทย์ระดับข้อสอบจริง 60 ข้อ พร้อมจุดหลอกและบทเรียน 3 ขั้นประจำหัวข้อ</p>' +
        '</div>' +
        '<button type="button" class="st-btn small" data-gm-drill="all">คละฝึก 12 ข้อทันที</button>' +
      '</div>' +
      '<div class="ge-chips">' +
        fams.map(function (f) {
          var list = EXTRA_DRILLS.filter(function (x) { return x.fam === f; });
          var ok = list.filter(function (x) { return st[x.id] === 'ok'; }).length;
          var g = GUIDES[f];
          return '<button type="button" class="ge-chip" data-gm-drill="' + esc(f) + '">' +
            '<span>' + esc(g ? g.title.split(' (')[0] : f) + '</span>' +
            '<small>' + ok + '/' + list.length + '</small>' +
          '</button>';
        }).join('') +
      '</div>' +
    '</section>';
  }

  function openTextCompletion(idxOrId, returnFn) {
    var p = typeof idxOrId === 'number'
      ? TEXT_COMPLETIONS[idxOrId]
      : TEXT_COMPLETIONS.find(function (x) { return x.id === idxOrId; }) || TEXT_COMPLETIONS[0];
    if (!p) return false;
    TC_RUN = {
      passage: p,
      active: 0,
      answers: {},
      returnFn: typeof returnFn === 'function' ? returnFn : null
    };
    DRILL_RUN = null;
    renderTcRunner();
    return true;
  }

  function renderTcRunner() {
    var app = D.getElementById('app');
    if (!app || !TC_RUN) return;
    var p = TC_RUN.passage;
    var bi = TC_RUN.active;
    var blank = p.blanks[bi];
    var ansMap = TC_RUN.answers;
    var answeredCount = Object.keys(ansMap).length;
    var allDone = answeredCount === p.blanks.length;

    // Build paragraph with interactive inline blanks
    var htmlText = esc(p.text).replace(/\{\{(\d+)\}\}/g, function (_, numStr) {
      var n = parseInt(numStr, 10);
      var bIdx = n - 1;
      var b = p.blanks[bIdx];
      var chosen = ansMap[bIdx];
      var isAct = bIdx === bi;
      var cls = 'gm-blank' + (isAct ? ' is-active' : '');
      var label = '(' + n + ') ______';
      if (chosen != null && b) {
        var ok = chosen === b.ans;
        cls += ok ? ' is-ok' : ' is-bad';
        label = '(' + n + ') ' + esc(b.opts[b.ans]);
      }
      return '<button type="button" class="' + cls + '" data-gm-tc-jump="' + bIdx + '">' + label + '</button>';
    });

    var chosenNow = ansMap[bi];
    var lockedNow = chosenNow != null;
    var guide = getGuide(blank.fam);

    var optsHtml = blank.opts.map(function (o, j) {
      var cls = 'ge-opt';
      if (lockedNow) {
        if (j === blank.ans) cls += ' is-correct';
        else if (j === chosenNow) cls += ' is-wrong';
      }
      return '<button type="button" class="' + cls + '" data-gm-tc-pick="' + j + '"' + (lockedNow ? ' disabled' : '') + '>' +
        '<span class="ge-letter">' + String.fromCharCode(65 + j) + '</span>' +
        '<span lang="en">' + esc(o) + '</span></button>';
    }).join('');

    var score = 0;
    p.blanks.forEach(function (b, k) { if (ansMap[k] === b.ans) score++; });

    app.innerHTML =
      '<div class="st-section-head">' +
        '<div>' +
          '<div class="st-eyebrow">TEXT COMPLETION · ' + esc(p.genre) + '</div>' +
          '<h1 class="st-title" lang="en">' + esc(p.title) + '</h1>' +
        '</div>' +
        '<button type="button" class="st-btn ghost" data-gm-exit="1">← กลับ</button>' +
      '</div>' +
      '<div class="gm-split">' +
        '<section class="st-card gm-split-pane">' +
          '<div class="st-eyebrow">PASSAGE · แตะช่องว่างเพื่อสลับข้อ (' + answeredCount + '/' + p.blanks.length + ')</div>' +
          '<p class="gm-tc-passage" lang="en">' + htmlText + '</p>' +
          (allDone
            ? '<div class="st-alert gm-tc-done"><b>สรุปย่อหน้านี้: ถูก ' + score + '/' + p.blanks.length + ' (' + Math.round(score / p.blanks.length * 100) + '%)</b><br>แตะที่แต่ละช่องว่างเพื่อทวนคำอธิบาย หรือไปฝึกย่อหน้าถัดไปได้เลย</div>'
            : '<p class="st-subtitle">เคล็ดลับ TGAT1: อ่านก่อน–หลังช่องว่างอย่างน้อย 1 ประโยคเสมอ เพื่อจับเส้นเวลาและคำเชื่อมข้ามประโยค</p>') +
        '</section>' +
        '<section class="st-card gm-split-q">' +
          '<div class="ge-meta">' +
            '<span class="st-tag blue">ช่องที่ ' + blank.n + ' / ' + p.blanks.length + '</span>' +
            (guide ? '<span class="st-tag">' + esc(guide.title.split(' (')[0]) + '</span>' : '') +
          '</div>' +
          '<div class="ge-opts">' + optsHtml + '</div>' +
          (lockedNow
            ? '<div class="st-alert ge-exp ' + (chosenNow === blank.ans ? 'is-ok' : 'is-bad') + '">' +
                '<b>' + (chosenNow === blank.ans ? '✓ ถูกต้อง' : '✕ ยังไม่ถูก · เฉลย ' + String.fromCharCode(65 + blank.ans) + '. ' + esc(blank.opts[blank.ans])) + '</b><br>' +
                esc(blank.why) +
              '</div>' +
              (guide ? renderBridgeHtml(blank.fam, { collapsible: true, hideCheck: true }) : '') +
              '<div class="ge-actions">' +
                (bi < p.blanks.length - 1
                  ? '<button type="button" class="st-btn" data-gm-tc-jump="' + (bi + 1) + '">ไปช่องที่ ' + (bi + 2) + ' →</button>'
                  : '<button type="button" class="st-btn" data-gm-tc-next-p="1">ทำย่อหน้าถัดไป →</button>') +
                '<button type="button" class="st-btn ghost" data-gm-exit="1">กลับหน้าเดิม</button>' +
              '</div>'
            : '') +
        '</section>' +
      '</div>';
  }

  function shuffleDrillChoices(item) {
    var pairs = item.opts.map(function (text, idx) { return { text: text, ok: idx === item.ans }; });
    for (var i = pairs.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = pairs[i]; pairs[i] = pairs[j]; pairs[j] = tmp;
    }
    var newAns = 0;
    for (var k = 0; k < pairs.length; k++) if (pairs[k].ok) { newAns = k; break; }
    return {
      id: item.id,
      fam: item.fam,
      stem: item.stem,
      opts: pairs.map(function (p) { return p.text; }),
      ans: newAns,
      why: item.why
    };
  }

  function startTargetedDrill(fam, returnFn) {
    var raw = fam === 'all'
      ? EXTRA_DRILLS.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 12)
      : EXTRA_DRILLS.filter(function (x) { return x.fam === fam; }).slice().sort(function () { return Math.random() - 0.5; });
    if (!raw.length) return false;
    var pool = raw.map(shuffleDrillChoices);
    TC_RUN = null;
    DRILL_RUN = {
      fam: fam,
      label: fam === 'all' ? 'คละ 6 หัวข้อเสริม (12 ข้อ)' : ((GUIDES[fam] && GUIDES[fam].title) || fam),
      items: pool,
      index: 0,
      selected: -1,
      locked: false,
      score: 0,
      returnFn: typeof returnFn === 'function' ? returnFn : null
    };
    renderDrillRunner();
    return true;
  }

  function renderDrillRunner() {
    var app = D.getElementById('app');
    if (!app || !DRILL_RUN) return;
    if (DRILL_RUN.index >= DRILL_RUN.items.length) {
      var tot = DRILL_RUN.items.length;
      var sc = DRILL_RUN.score;
      var pct = Math.round(sc / Math.max(1, tot) * 100);
      var fam = DRILL_RUN.fam;
      var lbl = DRILL_RUN.label;
      var rfn = DRILL_RUN.returnFn;
      DRILL_RUN = null;
      app.innerHTML =
        '<div class="st-section-head">' +
          '<div><div class="st-eyebrow">TARGETED EXAM DRILL · SUMMARY</div><h1 class="st-title">' + esc(lbl) + '</h1></div>' +
          '<button type="button" class="st-btn ghost" data-gm-exit="1">← กลับ</button>' +
        '</div>' +
        '<div class="st-card ge-summary">' +
          '<div class="ge-score">' + pct + '%</div>' +
          '<p class="st-subtitle">ตอบถูก ' + sc + '/' + tot + ' ข้อ · ข้อที่พลาดถูกบันทึกเข้า Mistake Box แล้ว</p>' +
          '<div class="ge-actions">' +
            '<button type="button" class="st-btn" data-gm-drill="' + esc(fam) + '">ฝึกชุดนี้อีกครั้ง</button>' +
            '<button type="button" class="st-btn ghost" data-gm-exit="1">กลับหน้าเดิม</button>' +
          '</div>' +
        '</div>';
      if (rfn) app.__gmReturn = rfn;
      return;
    }
    var item = DRILL_RUN.items[DRILL_RUN.index];
    var g = getGuide(item.fam);
    var optsHtml = item.opts.map(function (o, j) {
      var cls = 'ge-opt';
      if (DRILL_RUN.locked) {
        if (j === item.ans) cls += ' is-correct';
        else if (j === DRILL_RUN.selected) cls += ' is-wrong';
      }
      return '<button type="button" class="' + cls + '" data-gm-drill-pick="' + j + '"' + (DRILL_RUN.locked ? ' disabled' : '') + '>' +
        '<span class="ge-letter">' + String.fromCharCode(65 + j) + '</span>' +
        '<span lang="en">' + esc(o) + '</span></button>';
    }).join('');

    app.innerHTML =
      '<div class="st-section-head">' +
        '<div>' +
          '<div class="st-eyebrow">TARGETED EXAM DRILL · ' + esc(DRILL_RUN.label) + '</div>' +
          '<h1 class="st-title">ข้อ ' + (DRILL_RUN.index + 1) + ' / ' + DRILL_RUN.items.length + '</h1>' +
        '</div>' +
        '<button type="button" class="st-btn ghost" data-gm-exit="1">← กลับ</button>' +
      '</div>' +
      '<div class="st-card ge-runner">' +
        '<div class="ge-meta"><span class="st-tag blue">' + esc(g ? g.title.split(' (')[0] : item.fam) + '</span><span class="st-tag">' + esc(item.id) + '</span></div>' +
        '<div class="ge-stem" lang="en">' + esc(item.stem) + '</div>' +
        '<div class="ge-opts">' + optsHtml + '</div>' +
        (DRILL_RUN.locked
          ? '<div class="st-alert ge-exp ' + (DRILL_RUN.selected === item.ans ? 'is-ok' : 'is-bad') + '">' +
              '<b>' + (DRILL_RUN.selected === item.ans ? '✓ ถูกต้อง' : '✕ ยังไม่ถูก · เฉลย ' + String.fromCharCode(65 + item.ans)) + '</b><br>' +
              esc(item.why) +
            '</div>' +
            (g ? renderBridgeHtml(item.fam, { collapsible: true, hideCheck: true }) : '') +
            '<div class="ge-actions"><button type="button" class="st-btn" data-gm-drill-next="1">' +
              (DRILL_RUN.index === DRILL_RUN.items.length - 1 ? 'ดูสรุปผล' : 'ข้อต่อไป →') +
            '</button></div>'
          : '') +
      '</div>';
  }

  function recordMistakeBox(id, topic, stem, opts, ans, why, ok) {
    try {
      if (W.TGAT1MistakeBox && typeof W.TGAT1MistakeBox._answer === 'function') {
        W.TGAT1MistakeBox._answer({ id: id }, ok, {
          id: id,
          category: topic,
          section: 'Grammar Mastery',
          kind: 'grammar',
          prompt: stem,
          context: '',
          options: opts.slice(),
          answer: ans,
          explanation: why,
          topic: topic
        });
      }
    } catch (_) {}
  }

  function exitActive() {
    var fn = (TC_RUN && TC_RUN.returnFn) || (DRILL_RUN && DRILL_RUN.returnFn);
    var app = D.getElementById('app');
    if (!fn && app && typeof app.__gmReturn === 'function') {
      fn = app.__gmReturn;
      app.__gmReturn = null;
    }
    TC_RUN = null;
    DRILL_RUN = null;
    if (typeof fn === 'function') { fn(); return; }
    if (typeof W.renderGrammarBack === 'function') W.renderGrammarBack();
    else if (typeof W.renderGrammar === 'function') W.renderGrammar();
  }

  /* ============================================================================
     7. GLOBAL CLICK DELEGATION (Zero inline on*= handlers!)
     ============================================================================ */
  if (typeof D.addEventListener === 'function') {
    D.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;

      // 1-Tap Quick Mastery Check inside Bridge
      var chkBtn = t.closest('[data-gm-check]');
      if (chkBtn) {
        e.preventDefault();
        var fam = chkBtn.getAttribute('data-gm-check');
        var idx = parseInt(chkBtn.getAttribute('data-gm-idx'), 10);
        var boxId = chkBtn.getAttribute('data-gm-box');
        var g = getGuide(fam);
        if (!g || !g.check) return;
        var box = chkBtn.closest('[data-gm-check-box]');
        if (box) {
          var btns = box.querySelectorAll('[data-gm-check]');
          for (var i = 0; i < btns.length; i++) {
            btns[i].disabled = true;
            var bi = parseInt(btns[i].getAttribute('data-gm-idx'), 10);
            btns[i].classList.remove('is-ok', 'is-bad');
            if (bi === g.check.ans) btns[i].classList.add('is-ok');
            else if (bi === idx) btns[i].classList.add('is-bad');
          }
        }
        var fb = D.getElementById(boxId + '_fb');
        if (fb) {
          var ok = idx === g.check.ans;
          fb.hidden = false;
          fb.className = 'gm-qcheck-fb ' + (ok ? 'is-ok' : 'is-bad');
          fb.innerHTML = '<b>' + (ok ? '✓ แม่นแล้ว!' : '✕ เกือบแล้ว · เฉลย ' + String.fromCharCode(65 + g.check.ans)) + '</b> ' + esc(g.check.why);
        }
        return;
      }

      // Open Mini Text Completion
      var tcOpen = t.closest('[data-gm-tc-open]');
      if (tcOpen) {
        e.preventDefault();
        var raw = tcOpen.getAttribute('data-gm-tc-open');
        var asNum = /^\d+$/.test(raw) ? parseInt(raw, 10) : raw;
        var ret = tcOpen.getAttribute('data-gm-ret') === 'hub'
          ? function () { if (W.TGAT1Hub && W.TGAT1Hub.open) W.TGAT1Hub.open(); }
          : null;
        openTextCompletion(asNum, ret);
        return;
      }

      // Text Completion blank jump
      var tcJump = t.closest('[data-gm-tc-jump]');
      if (tcJump && TC_RUN) {
        e.preventDefault();
        var jIdx = parseInt(tcJump.getAttribute('data-gm-tc-jump'), 10);
        if (jIdx >= 0 && jIdx < TC_RUN.passage.blanks.length) {
          TC_RUN.active = jIdx;
          renderTcRunner();
        }
        return;
      }

      // Text Completion pick option
      var tcPick = t.closest('[data-gm-tc-pick]');
      if (tcPick && TC_RUN) {
        e.preventDefault();
        var bi2 = TC_RUN.active;
        if (TC_RUN.answers[bi2] != null) return;
        var pick = parseInt(tcPick.getAttribute('data-gm-tc-pick'), 10);
        var b = TC_RUN.passage.blanks[bi2];
        TC_RUN.answers[bi2] = pick;
        var ok2 = pick === b.ans;
        recordMistakeBox('gm-tc:' + TC_RUN.passage.id + ':' + b.n, b.fam, TC_RUN.passage.title + ' (ช่อง ' + b.n + ')', b.opts, b.ans, b.why, ok2);
        if (Object.keys(TC_RUN.answers).length === TC_RUN.passage.blanks.length) {
          var sc2 = TC_RUN.passage.blanks.reduce(function (a, bl, k) { return a + (TC_RUN.answers[k] === bl.ans ? 1 : 0); }, 0);
          var st2 = loadJson(TC_STORE, {});
          st2[TC_RUN.passage.id] = { done: true, score: sc2, total: TC_RUN.passage.blanks.length, at: Date.now() };
          saveJson(TC_STORE, st2);
        }
        renderTcRunner();
        return;
      }

      // Next Text Completion passage
      if (t.closest('[data-gm-tc-next-p]') && TC_RUN) {
        e.preventDefault();
        var curIdx = TEXT_COMPLETIONS.indexOf(TC_RUN.passage);
        var nextIdx = (curIdx + 1) % TEXT_COMPLETIONS.length;
        openTextCompletion(nextIdx, TC_RUN.returnFn);
        return;
      }

      // Targeted Drill start
      var drBtn = t.closest('[data-gm-drill]');
      if (drBtn) {
        e.preventDefault();
        var fam2 = drBtn.getAttribute('data-gm-drill') || 'all';
        var ret2 = drBtn.getAttribute('data-gm-ret') === 'hub'
          ? function () { if (W.TGAT1Hub && W.TGAT1Hub.open) W.TGAT1Hub.open(); }
          : null;
        startTargetedDrill(fam2, ret2);
        return;
      }

      // Targeted Drill pick
      var drPick = t.closest('[data-gm-drill-pick]');
      if (drPick && DRILL_RUN && !DRILL_RUN.locked) {
        e.preventDefault();
        var sel = parseInt(drPick.getAttribute('data-gm-drill-pick'), 10);
        var item = DRILL_RUN.items[DRILL_RUN.index];
        var ok3 = sel === item.ans;
        DRILL_RUN.selected = sel;
        DRILL_RUN.locked = true;
        if (ok3) DRILL_RUN.score++;
        var st3 = loadJson(DRILL_STORE, {});
        st3[item.id] = ok3 ? 'ok' : 'wrong';
        saveJson(DRILL_STORE, st3);
        recordMistakeBox('gm-dr:' + item.id, item.fam, item.stem, item.opts, item.ans, item.why, ok3);
        renderDrillRunner();
        return;
      }

      // Targeted Drill next
      if (t.closest('[data-gm-drill-next]') && DRILL_RUN) {
        e.preventDefault();
        DRILL_RUN.index++;
        DRILL_RUN.selected = -1;
        DRILL_RUN.locked = false;
        renderDrillRunner();
        return;
      }

      // Exit runner
      if (t.closest('[data-gm-exit]')) {
        e.preventDefault();
        exitActive();
        return;
      }
    });
  }

  if (typeof W.addEventListener === 'function') {
    W.addEventListener('tgat1:nav', function () {
      TC_RUN = null;
      DRILL_RUN = null;
    });
  }

  W.TGAT1GrammarMastery = Object.freeze({
    version: '55.4.1',
    resolveFam: resolveFam,
    getGuide: getGuide,
    guides: function () { return Object.keys(GUIDES).map(function (k) { return GUIDES[k]; }); },
    drills: function () { return EXTRA_DRILLS.slice(); },
    passages: function () { return TEXT_COMPLETIONS.slice(); },
    addPassages: function (list) {
      if (!Array.isArray(list)) return TEXT_COMPLETIONS.length;
      var seen = {};
      TEXT_COMPLETIONS.forEach(function (p) { if (p && p.id) seen[p.id] = 1; });
      list.forEach(function (p) {
        if (p && p.id && !seen[p.id] && Array.isArray(p.blanks) && p.blanks.length) {
          seen[p.id] = 1;
          TEXT_COMPLETIONS.push(p);
        }
      });
      return TEXT_COMPLETIONS.length;
    },
    renderBridgeHtml: renderBridgeHtml,
    renderTextCompletionListHtml: renderTextCompletionListHtml,
    renderTargetedDrillsHtml: renderTargetedDrillsHtml,
    openTextCompletion: openTextCompletion,
    startTargetedDrill: startTargetedDrill,
    lookupWordLinks: lookupWordLinks,
    renderWordLinksHtml: renderWordLinksHtml,
    isActive: function () { return !!(TC_RUN || DRILL_RUN); }
  });
})();
