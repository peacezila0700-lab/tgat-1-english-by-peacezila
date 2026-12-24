/* v56.0.0 · TGAT1 Real-Exam Depth Expansion Pack
   1. 10 Real-Length TGAT1 Reading Passages & Functional Texts (250–360 words × 5 Qs = 50 Qs):
      Emails, Public Notices/Schedules, Product Comparisons, Event Ads, Multi-Paragraph Articles & Opinion Essays.
   2. 60 High-Yield Grammar Questions reinforcing thin families in TGAT1_STRUCTURE_EXTRA:
      tc.relative (+12), tc.preposition (+12), tc.article-quant (+10), tc.structure (+10), tc.word-form (+10), rc.inference (+6).
   3. 80 High-Frequency TGAT1 Synonym / Antonym / Word-Family / Collocation boosters
      auto-merged into STUDIO_DATA.words and powering the Synonym & Word-Form Sprint mini-game. */
(function (W) {
  'use strict';
  if (W.TGAT1_EXAM_PACK_V56) return;

  /* =========================================================================
     1. 10 REAL-LENGTH & FUNCTIONAL TGAT1 READING PASSAGES (50 QUESTIONS)
     ========================================================================= */
  var REAL_PASSAGES = [
    {
      id: 'RL-01',
      realLength: true,
      functional: true,
      format: 'Email · อีเมลทางการ',
      genre: 'การศึกษา · Official Email',
      title: 'Updated ASEAN Youth Exchange Scholarship Timeline',
      text:
        'From: International Affairs Office <iao@chulabhorn-u.ac.th>\n' +
        'To: All Final-Year High School & First-Year University Applicants\n' +
        'Subject: Revised Submission Window & Interview Format — ASEAN Youth Exchange 2027\n\n' +
        'Dear Applicants,\n\n' +
        'Thank you for the overwhelming response to this year’s ASEAN Youth Exchange Scholarship. Because our online portal experienced intermittent slowdowns over the past weekend, the Selection Committee has agreed to extend the document upload deadline from Friday, 14 November at 17:00 to Tuesday, 18 November at 23:59 (Bangkok time). Applicants who have already submitted their files do not need to re-upload anything unless they wish to replace an outdated transcript.\n\n' +
        'Please note two important changes to the review stage. First, applicants are no longer required to mail notarised paper copies during Phase 1; clear colour scans in PDF format are fully accepted until the shortlist is announced on 4 December. Only the 60 shortlisted candidates will be asked to bring original certificates to the interview venue. Second, to reduce travel costs for students living outside Bangkok, all Phase 2 interviews on 12–13 December will be conducted live via video conference rather than on campus.\n\n' +
        'During the fifteen-minute interview, two panel members will ask about your community project proposal and how you intend to share your experience upon returning home. Memorised speeches are strongly discouraged; candidates should be ready to answer spontaneous follow-up questions in clear, natural English. A brief technical check link will be emailed forty-eight hours before your assigned slot. If you experience a power outage or unstable connection on interview day, contact the helpdesk hotline within ten minutes so we can move you to the standby slot that same afternoon.\n\n' +
        'Kind regards,\n' +
        'Nattapong Srisai\n' +
        'Coordinator, International Affairs Office',
      items: [
        {
          id: 'RL-01-Q1', type: 'rc.purpose',
          prompt: 'Why did the International Affairs Office send this email?',
          options: [
            'To announce an extended deadline and explain two changes to the selection process',
            'To cancel the ASEAN Youth Exchange Scholarship due to technical problems',
            'To ask all applicants to mail paper copies of their transcripts immediately',
            'To invite every applicant to an on-campus orientation in Bangkok'
          ],
          answer: 0,
          why: 'อีเมลฉบับนี้แจ้งขยายกำหนดส่งเอกสารจาก 14 เป็น 18 พ.ย. และชี้แจงการปรับกระบวนการ 2 เรื่อง (ไม่ต้องส่งเอกสารกระดาษรอบแรก + สัมภาษณ์ออนไลน์แทนการเดินทางมาที่มหาวิทยาลัย)',
          hint: 'ดูหัวข้อ Subject และย่อหน้า 1–2', difficulty: 1
        },
        {
          id: 'RL-01-Q2', type: 'rc.detail',
          prompt: 'Who is required to present original paper certificates?',
          options: [
            'All applicants who submitted files before the weekend slowdown',
            'Only the sixty candidates selected for the shortlist',
            'Applicants who live outside Bangkok and cannot join online',
            'Every applicant before the 18 November deadline'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 ระบุชัดว่า "Only the 60 shortlisted candidates will be asked to bring original certificates" — คนทั่วไปส่ง PDF แสกนสีได้ก่อน',
          hint: 'หาตัวเลข 60 ในย่อหน้า 2', difficulty: 1
        },
        {
          id: 'RL-01-Q3', type: 'rc.inference',
          prompt: 'What can be inferred about the interview panel’s preference?',
          options: [
            'They grade applicants mainly on accent and formal vocabulary',
            'They prefer candidates who read from prepared notes',
            'They value genuine, interactive discussion over rehearsed answers',
            'They automatically disqualify anyone whose internet drops'
          ],
          answer: 2,
          why: 'อีเมลบอกว่า "Memorised speeches are strongly discouraged; candidates should be ready to answer spontaneous follow-up questions" จึงอนุมานได้ว่ากรรมการชอบการสนทนาจริงที่โต้ตอบได้มากกว่าการท่องจำ',
          hint: 'ดูประโยค Memorised speeches are strongly discouraged', difficulty: 2
        },
        {
          id: 'RL-01-Q4', type: 'rc.detail',
          prompt: 'What should a candidate do if their internet fails during the interview?',
          options: [
            'Re-upload their application documents before 23:59',
            'Wait forty-eight hours for a new technical check email',
            'Travel to the Bangkok campus the following morning',
            'Call the helpdesk within ten minutes to move to a standby slot'
          ],
          answer: 3,
          why: 'ประโยคท้ายย่อหน้า 3 ระบุชัดว่า "contact the helpdesk hotline within ten minutes so we can move you to the standby slot that same afternoon"',
          hint: 'อ่านประโยคสุดท้ายของย่อหน้า 3', difficulty: 1
        },
        {
          id: 'RL-01-Q5', type: 'rc.vocab',
          prompt: 'The word “intermittent” in paragraph 1 is closest in meaning to',
          options: [
            'occurring on and off at irregular intervals',
            'permanently shut down for maintenance',
            'faster than expected during peak hours',
            'caused by applicants uploading large files'
          ],
          answer: 0,
          why: 'intermittent = เป็นพักๆ / ขาดๆ หายๆ ไม่ต่อเนื่อง ในบริบทนี้คือระบบช้าเป็นช่วงๆ ตลอดสุดสัปดาห์',
          hint: 'เดาจากบริบทเว็บช้าช่วงสุดสัปดาห์จนต้องขยายเวลา', difficulty: 2
        }
      ]
    },
    {
      id: 'RL-02',
      realLength: true,
      functional: true,
      format: 'Product Review · รีวิวเทียบสินค้า',
      genre: 'ผู้บริโภค · Product Comparison',
      title: 'Three 10,000 mAh Power Banks Tested for Daily Commuters',
      text:
        'Choosing a portable charger sounds simple until you realise that two models labelled "10,000 mAh" rarely deliver the same number of phone charges. Over three weeks, our consumer lab tested three popular pocket-sized power banks—VoltMini S, AirPack Pro, and EcoBrick 10—on the same mid-range smartphone under identical conditions.\n\n' +
        'VoltMini S (690 THB, 185 g) is the lightest unit in our test and fits easily into a school uniform pocket. It supports 20W fast charging, taking our test phone from zero to fifty per cent in twenty-nine minutes. Its main compromise is thermal management: during simultaneous charging of a phone and earbuds, the plastic casing grew noticeably warm, and efficiency dropped slightly. Even so, it delivered 1.85 full charges—enough for a long day of classes and evening tutoring.\n\n' +
        'AirPack Pro (1,190 THB, 218 g) costs significantly more, largely because of its built-in USB-C cable and slim aluminium body. In our lab measurements, it achieved the highest usable output (2.05 full charges) and stayed cooler than both rivals. However, the integrated cable is only twelve centimetres long, which feels awkward if you want to hold your phone while walking, and because the cable cannot be detached, any future wear means replacing the entire battery.\n\n' +
        'EcoBrick 10 (850 THB, 240 g) uses a recycled-plastic shell and offers a two-year replacement warranty—double the coverage of the other two brands. It is the heaviest and slowest to recharge itself (nearly four hours from empty), yet it includes two USB-C ports and a clear digital percentage screen instead of four vague indicator dots. For budget-minded commuters who carry a backpack rather than relying on pockets, EcoBrick 10 offers the strongest long-term value.',
      items: [
        {
          id: 'RL-02-Q1', type: 'rc.detail',
          prompt: 'Which model provided the highest usable battery output in the lab test?',
          options: [
            'VoltMini S',
            'AirPack Pro',
            'EcoBrick 10',
            'All three delivered identical output'
          ],
          answer: 1,
          why: 'ย่อหน้า 3 ระบุว่า AirPack Pro "achieved the highest usable output (2.05 full charges)"',
          hint: 'เทียบตัวเลข full charges ในย่อหน้า 2–3', difficulty: 1
        },
        {
          id: 'RL-02-Q2', type: 'rc.inference',
          prompt: 'What long-term risk does the reviewer highlight about AirPack Pro?',
          options: [
            'Its aluminium shell overheats when charging earbuds',
            'Its digital percentage screen is hard to read outdoors',
            'If the fixed cable breaks, the whole power bank may become unusable',
            'Its warranty is shorter than six months'
          ],
          answer: 2,
          why: 'บทความระบุว่า "because the cable cannot be detached, any future wear means replacing the entire battery" = ถ้าสายในตัวพังอาจต้องเปลี่ยนยกเครื่อง',
          hint: 'อ่านประโยคสุดท้ายของย่อหน้า 3', difficulty: 2
        },
        {
          id: 'RL-02-Q3', type: 'rc.inference',
          prompt: 'Who would probably find EcoBrick 10 LESS suitable?',
          options: [
            'A student who wants a clear percentage display',
            'A buyer looking for a two-year warranty',
            'A commuter who always carries a backpack',
            'Someone who wants an ultra-light charger for a shirt pocket and fast self-recharging'
          ],
          answer: 3,
          why: 'EcoBrick 10 หนักที่สุด (240 g) และชาร์จไฟเข้าตัวเองช้าสุด (~4 ชม.) ผู้เขียนจึงแนะนำสำหรับคนสะพายเป้ ไม่เหมาะกับคนอยากพกใส่กระเป๋าเสื้อและต้องการชาร์จเร็ว',
          hint: 'ดูข้อเสียของ EcoBrick 10 ในย่อหน้า 4', difficulty: 2
        },
        {
          id: 'RL-02-Q4', type: 'rc.vocab',
          prompt: 'The word “compromise” in paragraph 2 is closest in meaning to',
          options: [
            'trade-off or drawback',
            'official agreement',
            'price discount',
            'safety guarantee'
          ],
          answer: 0,
          why: 'ในบริบทการรีวิวสินค้า "Its main compromise is thermal management" หมายถึงข้อแลกเปลี่ยน/ข้อด้อยที่ต้องยอมรับเมื่อแลกกับขนาดเล็กและราคาถูก',
          hint: 'ดูประโยคที่ตามหลังคำว่า compromise (เครื่องร้อนขึ้น)', difficulty: 2
        },
        {
          id: 'RL-02-Q5', type: 'rc.attitude',
          prompt: 'How would you best describe the reviewer’s overall tone?',
          options: [
            'Promotional and biased toward the most expensive brand',
            'Objective and balanced, weighing pros and cons for different users',
            'Sarcastic about smartphone battery life',
            'Dismissive of recycled plastic products'
          ],
          answer: 1,
          why: 'ผู้รีวิวทดสอบภายใต้เงื่อนไขเดียวกัน และชี้ทั้งข้อดีและข้อจำกัดของทุกรุ่นพร้อมแนะนำตามลักษณะการใช้งาน = เป็นกลางและสมดุล',
          hint: 'สังเกตว่าทุกรุ่นถูกพูดถึงทั้งจุดเด่นและจุดด้อย', difficulty: 2
        }
      ]
    },
    {
      id: 'RL-03',
      realLength: true,
      functional: true,
      format: 'Public Notice & Schedule · ประกาศและตารางเวลา',
      genre: 'ข้อมูลสาธารณะ · Public Notice',
      title: 'Bangkok Night Museum Weekend — Visitor Guide & Shuttle Schedule',
      text:
        'BANGKOK NIGHT MUSEUM WEEKEND (19–21 DECEMBER)\n' +
        'Discover twelve historic museums across Rattanakosin Island after dark with extended hours from 17:00 to 22:00.\n\n' +
        'ADMISSION & PASSES\n' +
        '• Single-Museum Evening Ticket: 60 THB (adults) / Free for students showing a valid school or university ID.\n' +
        '• All-Access Night Pass (12 venues + electric shuttle): 150 THB. Available online until 18 December or at Museum Siam Booth A (cashless QR payment only).\n' +
        '• Special Guided Lantern Tours at the National Museum depart at 18:30 and 20:00 (maximum 25 visitors per group; free booking opens 30 minutes before departure at the main courtyard).\n\n' +
        'FREE ELECTRIC SHUTTLE LOOP (For Pass Holders & Students)\n' +
        'Route: Sanam Chai MRT (Exit 1) → Museum Siam → National Museum → Bangkok City Library → Coin Museum → Sanam Chai MRT.\n' +
        '• First bus: 17:00 | Last bus departs Sanam Chai MRT: 21:30.\n' +
        '• Frequency: Every 12 minutes (17:00–20:30), then every 20 minutes after 20:30.\n\n' +
        'IMPORTANT VISITOR RULES\n' +
        'To protect delicate exhibits, flash photography, tripods, and backpacks larger than 35 cm are not permitted inside gallery rooms. Complimentary lockers are provided near each entrance, though space fills quickly after 19:00. Food and drinks are restricted to outdoor courtyards. Because Ratchadamnoen Avenue often experiences heavy Friday evening congestion, organisers strongly recommend arriving via MRT Blue Line to Sanam Chai Station rather than driving.',
      items: [
        {
          id: 'RL-03-Q1', type: 'rc.detail',
          prompt: 'How much does a high school student with a valid ID pay for a single museum evening ticket and shuttle ride?',
          options: [
            '60 THB total',
            '150 THB total',
            'Free of charge',
            '30 THB for the shuttle only'
          ],
          answer: 2,
          why: 'ประกาศระบุชัดว่า Single-Museum Evening Ticket "Free for students showing a valid school or university ID" และรถรับส่งไฟฟ้าฟรี "For Pass Holders & Students"',
          hint: 'เช็กเงื่อนไขสำหรับ Students ในทั้งสองหัวข้อ', difficulty: 2
        },
        {
          id: 'RL-03-Q2', type: 'rc.detail',
          prompt: 'If a visitor arrives at the National Museum at 19:20, when can they book the 20:00 Guided Lantern Tour?',
          options: [
            'Immediately upon arrival at 19:20',
            'Online the day before the event',
            'Only after buying a 150 THB pass',
            'Starting at 19:30 at the main courtyard'
          ],
          answer: 3,
          why: 'ทัวร์รอบ 20:00 เปิดจองล่วงหน้า 30 นาที ("booking opens 30 minutes before departure at the main courtyard") จึงเริ่มจองได้เวลา 19:30',
          hint: 'คำนวณ 30 นาทีก่อนรอบ 20:00', difficulty: 2
        },
        {
          id: 'RL-03-Q3', type: 'rc.inference',
          prompt: 'Why should visitors who bring large backpacks try to arrive before 19:00?',
          options: [
            'Large bags are banned inside galleries and free lockers fill up after 19:00',
            'The electric shuttle stops accepting luggage after 19:00',
            'Ticket booths stop accepting QR payments after 19:00',
            'Museum doors close to new visitors at 19:00'
          ],
          answer: 0,
          why: 'กระเป๋าเป้ใหญ่กว่า 35 ซม. ห้ามนำเข้าห้องจัดแสดง ต้องฝากตู้ล็อกเกอร์ฟรีซึ่งมักเต็มเร็วหลัง 19:00',
          hint: 'เชื่อมข้อมูลในย่อหน้า IMPORTANT VISITOR RULES', difficulty: 2
        },
        {
          id: 'RL-03-Q4', type: 'rc.detail',
          prompt: 'Which payment method is accepted at Museum Siam Booth A?',
          options: [
            'Exact Thai baht banknotes only',
            'Cashless QR payment only',
            'Both cash and foreign currency',
            'Online bank transfer three days in advance'
          ],
          answer: 1,
          why: 'หัวข้อ Admission ระบุในวงเล็บชัดว่า "(cashless QR payment only)"',
          hint: 'ดูวงเล็บท้ายบรรทัด All-Access Night Pass', difficulty: 1
        },
        {
          id: 'RL-03-Q5', type: 'rc.vocab',
          prompt: 'The word “complimentary” in the last paragraph means',
          options: [
            'praising someone politely',
            'temporarily out of order',
            'provided free of charge',
            'reserved for tour guides'
          ],
          answer: 2,
          why: 'complimentary ในบริบทบริการ (complimentary lockers / drinks / Wi-Fi) แปลว่า ฟรี ไม่คิดค่าใช้จ่าย (ระวังสับสนกับ complementary ที่แปลว่าเสริมกัน)',
          hint: 'เป็นคำศัพท์คลาสสิกที่ออกสอบ TGAT1 บ่อยมาก', difficulty: 2
        }
      ]
    },
    {
      id: 'RL-04',
      realLength: true,
      functional: true,
      format: 'Event Flyer & Ad · โฆษณาและใบปลิวงาน',
      genre: 'โฆษณาและกิจกรรม · Advertisement',
      title: 'GreenCraft Makers Market & Repair Workshops — Chiang Mai',
      text:
        'RETHINK. REPAIR. REMAKE.\n' +
        'Join Chiang Mai’s largest zero-waste craft weekend at Nimman Creative Lawn on Saturday 7 & Sunday 8 February, 10:00–20:00. Admission to the open-air market is completely free, and over sixty local designers will showcase notebooks made from elephant-dung paper, bags stitched from retired advertising banners, and natural indigo textiles.\n\n' +
        'HANDS-ON WORKSHOPS (Pre-registration required; materials included)\n' +
        '1. Visible Denim Mending (Sat 11:00–13:00 · 350 THB): Bring one pair of torn jeans or a jacket and learn Japanese sashiko stitching from master tailor Paweena.\n' +
        '2. Coffee-Ground Body Scrub & Soap (Sat 14:30–16:00 · 280 THB): Turn café waste into gentle skincare—take home two full-sized bars.\n' +
        '3. Smartphone Photography for Small Brands (Sun 13:00–15:00 · 420 THB): Shoot crisp product photos using only natural window light and cardboard reflectors.\n\n' +
        'EARLY-BIRD & BUNDLE PERKS\n' +
        'Register for any workshop before 31 January to receive a 15% discount. Sign up with a friend (two seats in the same session) and both receive a free cotton tote bag at check-in. Please bring your own reusable water bottle and food container; no single-use plastic cups or straws will be sold on site. Water refill stations are located beside the main stage. All proceeds from workshop fees after material costs go directly to the Ping River Youth Cleanup Fund.',
      items: [
        {
          id: 'RL-04-Q1', type: 'rc.purpose',
          prompt: 'What is the main purpose of this flyer?',
          options: [
            'To recruit unpaid volunteers for the Ping River cleanup',
            'To sell imported Japanese clothing and studio cameras',
            'To warn visitors against using Nimman Creative Lawn',
            'To promote a zero-waste market and invite sign-ups for paid workshops'
          ],
          answer: 3,
          why: 'ใบปลิวนี้ประชาสัมพันธ์งานตลาดนัด zero-waste เข้าฟรี และชวนลงทะเบียนเวิร์กชอปแบบมีค่าใช้จ่ายพร้อมส่วนลด Early-Bird',
          hint: 'ดูโครงสร้างทั้งหมดของใบปลิว', difficulty: 1
        },
        {
          id: 'RL-04-Q2', type: 'rc.detail',
          prompt: 'What must participants bring themselves to the Visible Denim Mending workshop?',
          options: [
            'A torn pair of jeans or a jacket',
            'Japanese sashiko needles and thread',
            'Cardboard reflectors and a camera',
            'Used coffee grounds from a café'
          ],
          answer: 0,
          why: 'รายการที่ 1 ระบุว่า "Bring one pair of torn jeans or a jacket" ส่วนอุปกรณ์เย็บอื่นๆ รวมอยู่ในค่าเวิร์กชอปแล้ว (materials included)',
          hint: 'อ่านรายละเอียดเวิร์กชอปข้อ 1', difficulty: 1
        },
        {
          id: 'RL-04-Q3', type: 'rc.inference',
          prompt: 'How can a visitor get BOTH a 15% discount and a free cotton tote bag?',
          options: [
            'By arriving at the open-air market before 10:00 on Saturday',
            'By booking two seats in the same workshop with a friend before 31 January',
            'By donating old advertising banners to the main stage',
            'By attending all three workshops alone on Sunday'
          ],
          answer: 1,
          why: 'ส่วนลด 15% ได้เมื่อสมัครก่อน 31 ม.ค. และถุงผ้าฟรีได้เมื่อสมัครคู่กับเพื่อน 2 ที่นั่งในรอบเดียวกัน',
          hint: 'รวมเงื่อนไขสองประโยคแรกในหัวข้อ EARLY-BIRD & BUNDLE PERKS', difficulty: 2
        },
        {
          id: 'RL-04-Q4', type: 'rc.detail',
          prompt: 'Where does the remaining profit from workshop fees go?',
          options: [
            'To pay for single-use cups at the food stalls',
            'To rent studio lighting for local brands',
            'To the Ping River Youth Cleanup Fund',
            'To reimburse visitors for travel costs'
          ],
          answer: 2,
          why: 'ประโยคสุดท้ายระบุว่า "All proceeds from workshop fees after material costs go directly to the Ping River Youth Cleanup Fund"',
          hint: 'อ่านประโยคสุดท้ายของใบปลิว', difficulty: 1
        },
        {
          id: 'RL-04-Q5', type: 'rc.vocab',
          prompt: 'In the first paragraph, “retired advertising banners” most likely refers to banners that are',
          options: [
            'designed for elderly shoppers',
            'printed on expensive silk fabric',
            'still hanging outside department stores',
            'no longer used for advertising and repurposed'
          ],
          answer: 3,
          why: 'retired ในบริบทสิ่งของ (retired banners/buses) หมายถึง ปลดระวาง/เลิกใช้งานโฆษณาแล้ว นำมาตัดเย็บเป็นกระเป๋าใหม่',
          hint: 'ดูบริบทงาน zero-waste และการนำของเก่ามารีเมค', difficulty: 2
        }
      ]
    },
    {
      id: 'RL-05',
      realLength: true,
      functional: false,
      format: 'Multi-Paragraph Article · บทความวิทยาศาสตร์ 4 ย่อหน้า',
      genre: 'วิทยาศาสตร์และเมือง · Urban Science',
      title: 'Why Street Trees Beat White Paint in Cooling Tropical Cities',
      text:
        'As tropical megacities grow hotter each decade, urban planners have raced to find fast, affordable ways to cool baking asphalt streets. One widely promoted fix is "cool pavement"—coating dark roads with pale, reflective paint so they bounce sunlight back into the sky instead of absorbing it. On paper, the physics looks convincing: surface temperatures on painted streets can drop by five to eight degrees Celsius compared with untreated asphalt.\n\n' +
        'Yet when climate researchers in Arizona and Southeast Asia measured how pedestrians actually felt walking down those same painted roads at midday, they uncovered an unexpected flaw. While the road surface itself stayed cooler, the pale coating reflected extra solar radiation directly upward onto people’s legs, faces, and nearby building walls. As a result, the heat load experienced by a human body—known as Mean Radiant Temperature—barely improved, and on narrow streets with little breeze it occasionally rose.\n\n' +
        'Mature street trees cool cities through two mechanisms that paint cannot imitate. First, a dense leafy canopy intercepts sunlight before it ever reaches the ground, casting deep shade that immediately lowers a pedestrian’s thermal stress by up to fifteen degrees. Second, trees release water vapour through tiny pores in their leaves, a process called evapotranspiration, which absorbs surrounding heat energy much like a natural air conditioner. Unlike reflective coatings, which fade under tyre grime within two years and must be reapplied, a well-chosen native tree grows more effective every season.\n\n' +
        'None of this means cool coatings are useless. Researchers point out that reflective roofs—positioned far above eye level—still slash indoor air-conditioning bills without bouncing glare onto walkers below. For street level, however, technology has not yet invented a shortcut that rivals living shade. Cities serious about protecting outdoor workers and commuters must redesign pavements around generous soil trenches and water-permeable surfaces so that urban trees can actually survive to maturity.',
      items: [
        {
          id: 'RL-05-Q1', type: 'rc.purpose',
          prompt: 'What is the main idea of the passage?',
          options: [
            'Living street trees cool pedestrians far more effectively than reflective road paint',
            'Reflective white paint should be banned from all roofs and pavements worldwide',
            'Tropical cities cannot be cooled without replacing asphalt with grass',
            'Mean Radiant Temperature is too difficult for scientists to measure accurately'
          ],
          answer: 0,
          why: 'บทความเปรียบเทียบ "cool pavement" กับต้นไม้ริมถนน ชี้จุดอ่อนของสีสะท้อนแสงที่สะท้อนความร้อนใส่คนเดิน และสรุปว่าต้นไม้ให้ร่มเงาและคายน้ำได้ผลดีกว่ามากในระดับถนน',
          hint: 'ดูภาพรวมทั้ง 4 ย่อหน้าและชื่อเรื่อง', difficulty: 2
        },
        {
          id: 'RL-05-Q2', type: 'rc.detail',
          prompt: 'Why did pedestrians on painted roads sometimes feel just as hot despite cooler asphalt?',
          options: [
            'The paint trapped warm rainwater underneath the road',
            'The light-coloured surface bounced sunlight upward onto walkers’ bodies',
            'Cars drove faster on newly painted streets, creating more exhaust',
            'The paint turned dark grey within a few hours of midday sun'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 ระบุว่า "the pale coating reflected extra solar radiation directly upward onto people’s legs, faces, and nearby building walls"',
          hint: 'อ่านประโยคที่สองของย่อหน้า 2', difficulty: 1
        },
        {
          id: 'RL-05-Q3', type: 'rc.inference',
          prompt: 'Where do researchers say reflective coatings ARE genuinely beneficial?',
          options: [
            'On narrow, windless alleys used by cyclists',
            'Inside underground metro platforms',
            'On building rooftops well above pedestrians',
            'Only in cold European cities during winter'
          ],
          answer: 2,
          why: 'ย่อหน้า 4 ระบุว่า "reflective roofs—positioned far above eye level—still slash indoor air-conditioning bills without bouncing glare onto walkers below"',
          hint: 'อ่านประโยคที่สองของย่อหน้า 4', difficulty: 2
        },
        {
          id: 'RL-05-Q4', type: 'rc.vocab',
          prompt: 'The word “slash” in paragraph 4 is closest in meaning to',
          options: [
            'carefully calculate',
            'gradually double',
            'completely hide',
            'dramatically reduce'
          ],
          answer: 3,
          why: 'slash (v) ในบริบทค่าใช้จ่าย (slash bills/costs) แปลว่า ลดฮวบ/หั่นลดลงอย่างมาก',
          hint: 'ดูกรรมที่ตามมาคือ indoor air-conditioning bills', difficulty: 2
        },
        {
          id: 'RL-05-Q5', type: 'rc.inference',
          prompt: 'What does the final sentence imply about why many city trees currently fail?',
          options: [
            'Current pavements often lack adequate soil space and drainage for trees to grow mature',
            'Urban planners refuse to buy native tree species because they are too expensive',
            'Pedestrians prefer walking on uncovered concrete rather than under trees',
            'Reflective rooftops block sunlight that street trees need'
          ],
          answer: 0,
          why: 'ประโยคสุดท้ายบอกว่าเมืองต้องออกแบบทางเท้าใหม่ให้มีร่องดินกว้างและพื้นซึมน้ำได้ "so that urban trees can actually survive to maturity" จึงอนุมานได้ว่าทางเท้าปัจจุบันมักไม่เอื้อให้ต้นไม้โตเต็มที่',
          hint: 'อ่านประโยคสุดท้ายของย่อหน้า 4', difficulty: 3
        }
      ]
    },
    {
      id: 'RL-06',
      realLength: true,
      functional: false,
      format: 'Multi-Paragraph Article · จิตวิทยาการเรียน 4 ย่อหน้า',
      genre: 'จิตวิทยาการศึกษา · Learning Science',
      title: 'The Illusion of Fluency: Why Highlighting Feels Productive but Fails',
      text:
        'Walk into any university library a week before final exams and you will see the same neon rainbow: textbook pages striped in yellow, pink, and green highlighter. Surveys consistently show that highlighting and re-reading notes remain the two most popular study habits among teenagers and college students worldwide. They feel reassuringly smooth. By the third reading, every paragraph looks familiar, and that familiarity whispers a seductive message: "I know this."\n\n' +
        'Cognitive psychologists call this trap the "illusion of fluency." Recognising an idea while staring at the open page uses a completely different brain pathway from retrieving that same idea from memory during a closed-book exam. When you re-read a chapter, the answers sit right in front of your eyes, so your brain never has to struggle to reconstruct them. Unfortunately, it is that very struggle—known as retrieval effort—that signals to memory networks that a piece of information is worth keeping.\n\n' +
        'In a landmark review of ten common study techniques, researchers rated highlighting and re-reading as "low utility." Students who highlighted passages performed no better on inference questions than students who simply read the text once—and in some trials, heavy highlighters scored worse because marking isolated phrases prevented them from connecting the bigger argument across paragraphs. By contrast, two methods ranked "high utility": practice testing (answering questions from memory before checking the book) and distributed practice (spacing review over several days rather than cramming overnight).\n\n' +
        'Does that mean you should throw away your highlighters? Not entirely. Used sparingly—say, marking no more than one key sentence per paragraph after you have finished reading the whole section—highlighting can help you locate ideas later. The crucial shift is what happens next: close the book, take a blank sheet of paper, and force yourself to write or explain the main points aloud. It will feel slower and far more uncomfortable than gliding over glowing yellow lines, yet that mild discomfort is the surest sign that real learning is taking place.',
      items: [
        {
          id: 'RL-06-Q1', type: 'rc.detail',
          prompt: 'What is meant by the “illusion of fluency” in paragraph 2?',
          options: [
            'Speaking a foreign language faster than native speakers',
            'Mistaking easy recognition while re-reading for genuine ability to recall in an exam',
            'Forgetting everything you studied immediately after finishing a test',
            'Believing that colour-coded pens improve eyesight'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 อธิบายว่าการอ่านซ้ำทำให้รู้สึกคุ้นตาจนหลงคิดว่าจำได้แล้ว ทั้งที่การจำได้เมื่อเห็นหน้าหนังสือต่างจากการดึงความจำตอนสอบจริง',
          hint: 'อ่านประโยคที่ 1–2 ของย่อหน้า 2', difficulty: 2
        },
        {
          id: 'RL-06-Q2', type: 'rc.detail',
          prompt: 'Why did heavy highlighters sometimes score WORSE on inference questions?',
          options: [
            'Bright colours distracted them during the timed test',
            'They spent less total time reading than other groups',
            'Focusing on isolated phrases got in the way of linking the broader argument',
            'They forgot to highlight definitions at the back of the book'
          ],
          answer: 2,
          why: 'ย่อหน้า 3 ระบุว่า "marking isolated phrases prevented them from connecting the bigger argument across paragraphs"',
          hint: 'ดูคำว่า isolated phrases ในย่อหน้า 3', difficulty: 2
        },
        {
          id: 'RL-06-Q3', type: 'rc.inference',
          prompt: 'According to the author, why does closing the book and recalling ideas feel “uncomfortable”?',
          options: [
            'Because students dislike writing on blank paper',
            'Because the method only works for mathematics and science',
            'Because it takes three times longer than cramming',
            'Because active retrieval forces the brain to work hard instead of relying on familiarity'
          ],
          answer: 3,
          why: 'ผู้เขียนเชื่อมโยงความรู้สึกฝืด/ไม่สบายใจกับการที่สมองต้องออกแรงดึงข้อมูลเอง (retrieval effort) แทนที่จะไหลลื่นไปตามความคุ้นตา ซึ่งความฝืดนี้เองที่ทำให้เกิดการเรียนรู้จริง',
          hint: 'เชื่อมย่อหน้า 2 (retrieval effort) กับประโยคสุดท้ายของย่อหน้า 4', difficulty: 3
        },
        {
          id: 'RL-06-Q4', type: 'rc.vocab',
          prompt: 'The word “sparingly” in paragraph 4 is closest in meaning to',
          options: [
            'in small, restrained amounts',
            'with several bright colours',
            'before reading the first line',
            'only during group study'
          ],
          answer: 0,
          why: 'sparingly = อย่างประหยัด/แต่น้อย บริบทขยายต่อทันทีว่า "marking no more than one key sentence per paragraph"',
          hint: 'ดูตัวอย่างในขีดคั่นที่ตามหลังคำว่า sparingly', difficulty: 1
        },
        {
          id: 'RL-06-Q5', type: 'rc.purpose',
          prompt: 'Which pair of study methods does the research review classify as “high utility”?',
          options: [
            'Re-reading chapters and colour-coding notes',
            'Practice testing and spacing study sessions over multiple days',
            'Listening to recorded lectures and underlining keywords',
            'Cramming the night before and studying in quiet libraries'
          ],
          answer: 1,
          why: 'ย่อหน้า 3 ระบุชัดเจนว่าสองวิธีที่จัดเป็น high utility คือ practice testing และ distributed practice (เว้นระยะทบทวนหลายวัน)',
          hint: 'ดูประโยคสุดท้ายของย่อหน้า 3', difficulty: 1
        }
      ]
    },
    {
      id: 'RL-07',
      realLength: true,
      functional: false,
      format: 'Multi-Paragraph Article · เศรษฐกิจและสังคม 4 ย่อหน้า',
      genre: 'เศรษฐกิจดิจิทัล · Digital Economy',
      title: 'Subscription Fatigue: How Small Monthly Fees Quietly Drain Budgets',
      text:
        'Ten years ago, buying music, software, or a film meant paying once and owning it for years. Today, almost every corner of digital life operates on monthly subscriptions—from cloud storage and ad-free video to language apps, fitness trackers, and even heated seats in certain cars. Individually, each charge looks harmless: 99 baht here, 169 baht there—less than two iced coffees. Taken together, however, those silent renewals are reshaping how young adults experience money.\n\n' +
        'Behavioural economists point to a mechanism called "frictionless billing." When payment is automatically deducted from a linked card or e-wallet, the brain barely registers the pain of paying. In a 2025 consumer survey across urban Thailand, respondents estimated they spent an average of 520 baht per month on digital subscriptions; when researchers checked their actual bank statements, the true average was 1,180 baht—more than double their guess. Roughly one in three respondents was still paying for at least one service they had not opened in ninety days.\n\n' +
        'Companies also design cancellation flows carefully. Signing up rarely takes more than two taps, whereas cancelling often requires logging into a desktop browser, navigating three confirmation screens, and declining a "pause for one month" pop-up. Consumer protection agencies in Europe and Asia have begun challenging these "dark patterns," pushing for a simple "click-to-cancel" rule requiring cancellation to be just as easy as registration.\n\n' +
        'Until stricter regulations arrive everywhere, financial coaches suggest a practical counter-strategy called "subscription rotation." Instead of keeping four streaming platforms active every month, subscribe to one at a time, finish the shows you genuinely want to watch, cancel immediately after paying so it will not auto-renew, and switch to another platform next month. Treating subscriptions as temporary passes rather than permanent utilities puts control back in the user’s hands—without giving up entertainment altogether.',
      items: [
        {
          id: 'RL-07-Q1', type: 'rc.detail',
          prompt: 'What did the 2025 survey reveal about Thai urban consumers’ subscription spending?',
          options: [
            'Most consumers cancelled services within thirty days of signing up',
            'Average spending was lower than the price of two iced coffees',
            'Actual monthly spending was more than twice what respondents estimated',
            'Respondents accurately tracked every charge on their e-wallets'
          ],
          answer: 2,
          why: 'ย่อหน้า 2 ระบุว่าผู้ตอบคาดว่าจ่ายเฉลี่ย 520 บาท/เดือน แต่เมื่อตรวจรายการบัญชีจริงอยู่ที่ 1,180 บาท — มากกว่าที่เดาไว้เกิน 2 เท่า',
          hint: 'เทียบตัวเลข 520 กับ 1,180 ในย่อหน้า 2', difficulty: 1
        },
        {
          id: 'RL-07-Q2', type: 'rc.vocab',
          prompt: 'In paragraph 3, what does the phrase “dark patterns” refer to?',
          options: [
            'Dark-mode themes designed to save smartphone battery',
            'Hidden bank fees charged only after midnight',
            'Illegal websites that steal credit card numbers',
            'Interface designs intentionally made tricky to discourage users from cancelling'
          ],
          answer: 3,
          why: 'ย่อหน้า 3 ยกตัวอย่างการสมัครง่าย 2 คลิก แต่ยกเลิกต้องเข้าเว็บคอมพิวเตอร์ผ่านหลายหน้าจอ แล้วเรียกกลวิธีเหล่านี้ว่า "dark patterns"',
          hint: 'ดูประโยคก่อนคำว่า dark patterns ในย่อหน้า 3', difficulty: 2
        },
        {
          id: 'RL-07-Q3', type: 'rc.detail',
          prompt: 'How does the “subscription rotation” strategy work?',
          options: [
            'Pay for one platform at a time, turn off auto-renewal immediately, and switch next month',
            'Share a single account password among four different households',
            'Delete all entertainment apps for ninety days every year',
            'Switch from monthly billing to three-year contracts for a discount'
          ],
          answer: 0,
          why: 'ย่อหน้า 4 อธิบายว่าให้สมัครทีละแพลตฟอร์ม ดูจบแล้วกดยกเลิกทันทีเพื่อกันต่ออายุอัตโนมัติ เดือนหน้าค่อยสลับไปอีกเจ้า',
          hint: 'อ่านประโยคที่สองของย่อหน้า 4', difficulty: 1
        },
        {
          id: 'RL-07-Q4', type: 'rc.inference',
          prompt: 'Why does the author mention “less than two iced coffees” in paragraph 1?',
          options: [
            'To argue that coffee shops are overpriced compared with streaming apps',
            'To illustrate why individual monthly fees feel tiny enough to overlook',
            'To show that students spend more on drinks than on cloud storage',
            'To prove that subscription prices have fallen over the past decade'
          ],
          answer: 1,
          why: 'ผู้เขียนเปรียบราคาต่อแอปว่าถูกกว่ากาแฟเย็น 2 แก้ว เพื่อให้เห็นว่าทำไมคนถึงรู้สึกว่าเล็กน้อยจนเผลอสมัครหลายอย่างพร้อมกัน',
          hint: 'ดูคำว่า harmless ที่มาก่อนตัวอย่างกาแฟเย็น', difficulty: 2
        },
        {
          id: 'RL-07-Q5', type: 'rc.purpose',
          prompt: 'What is the overall structure of the passage?',
          options: [
            'A personal story followed by a book recommendation',
            'A historical biography of behavioural economists',
            'An explanation of a problem, its psychological and design causes, and a practical solution',
            'A debate between two competing streaming platforms'
          ],
          answer: 2,
          why: 'ย่อหน้า 1 เปิดประเด็นปัญหา -> ย่อหน้า 2–3 อธิบายสาเหตุทางจิตวิทยาและการออกแบบ UI -> ย่อหน้า 4 เสนอทางออกที่ทำได้จริง',
          hint: 'สรุปหน้าที่ของแต่ละย่อหน้าทั้ง 4 ย่อหน้า', difficulty: 2
        }
      ]
    },
    {
      id: 'RL-08',
      realLength: true,
      functional: false,
      format: 'Opinion Editorial · บทความแสดงทัศนะ 4 ย่อหน้า',
      genre: 'ความคิดเห็นและการศึกษา · Opinion',
      title: 'Before Teaching Students to Prompt AI, Teach Them to Think on Paper',
      text:
        'Across Asia and Europe, education ministries are hurrying to add "AI literacy" and prompt-writing workshops to secondary school timetables. The impulse is understandable: graduates are entering workplaces where generative tools draft emails, summarise reports, and write starter code in seconds. Yet in our rush to look modern, schools risk making a costly mistake—treating prompt engineering as a substitute for foundational writing rather than a skill that depends on it.\n\n' +
        'Watch a skilled editor use an AI assistant beside a novice student, and the gap becomes obvious immediately. The editor does not succeed because she memorised magic prompt templates. She succeeds because she can spot when an output sounds polished yet says nothing, when a statistic lacks a credible source, and when an argument quietly contradicts itself between paragraphs two and four. Those instincts are built only by wrestling with messy first drafts of one’s own.\n\n' +
        'Writing an essay without automated help is rarely about producing a finished product that beats a machine on speed. It is cognitive weightlifting. Choosing which piece of evidence belongs first, cutting a favourite sentence that weakens your logic, and explaining a complex idea simply to a sceptical reader all train judgement. If a sixteen-year-old delegates that struggle to software too early, she may hand in fluent homework every Friday while quietly losing the capacity to evaluate whether any fluent text is actually true.\n\n' +
        'The sensible path is neither banning AI nor surrendering basic literacy to it. High schools should protect "unplugged writing hours" where students outline, argue, and revise using their own minds—then bring AI tools into a separate stage as sparring partners to critique drafts, test counterarguments, or compare phrasing. Just as calculators made arithmetic faster without erasing the need to understand numbers, AI works best in the hands of people who already know how to build a clear thought from scratch.',
      items: [
        {
          id: 'RL-08-Q1', type: 'rc.attitude',
          prompt: 'What is the writer’s main position on AI in high schools?',
          options: [
            'Schools should ban all AI tools until students graduate from university',
            'Prompt engineering should completely replace traditional essay classes',
            'Students should master independent thinking and writing alongside guided AI use',
            'Teachers should stop assigning homework because AI writes faster'
          ],
          answer: 2,
          why: 'ย่อหน้า 4 สรุปจุดยืนชัดเจน: ไม่ใช่การแบนและไม่ใช่การยอมจำนน แต่ให้รักษาชั่วโมงเขียนคิดเองควบคู่กับการใช้ AI เป็นคู่ซ้อมวิจารณ์งาน',
          hint: 'อ่านประโยคแรกของย่อหน้า 4', difficulty: 2
        },
        {
          id: 'RL-08-Q2', type: 'rc.detail',
          prompt: 'Why does the skilled editor get better results from AI than the novice student?',
          options: [
            'She pays for a more expensive software subscription',
            'She has memorised hundreds of secret prompt templates',
            'She types faster and uses longer academic words',
            'She has the critical judgement to detect hollow, unsupported, or contradictory outputs'
          ],
          answer: 3,
          why: 'ย่อหน้า 2 ระบุชัดว่าเธอเก่งไม่ใช่เพราะท่องสูตร prompt แต่เพราะแยกออกว่าข้อความไหนสวยแต่กลวง ไม่มีแหล่งอ้างอิง หรือขัดแย้งกันเอง',
          hint: 'อ่านประโยคที่ 2–3 ของย่อหน้า 2', difficulty: 1
        },
        {
          id: 'RL-08-Q3', type: 'rc.vocab',
          prompt: 'Why does the writer call writing without AI “cognitive weightlifting” in paragraph 3?',
          options: [
            'To show that the mental effort of drafting strengthens critical judgement',
            'To complain that essay writing is physically exhausting for teenagers',
            'To argue that sports are more valuable than academic subjects',
            'To suggest that essays should be written as slowly as possible'
          ],
          answer: 0,
          why: 'อุปมา cognitive weightlifting (การยกเวตให้สมอง) สื่อว่าการออกแรงจัดลำดับเหตุผลและตัดแก้ประโยคด้วยตัวเองช่วยฝึกความแข็งแรงของวิจารณญาณ',
          hint: 'ดูประโยคที่ขยายต่อทันทีในย่อหน้า 3', difficulty: 2
        },
        {
          id: 'RL-08-Q4', type: 'rc.purpose',
          prompt: 'Why does the writer mention calculators in the final sentence?',
          options: [
            'To argue that mathematics is harder than English writing',
            'To draw a parallel showing that tools work best when users already grasp the basics',
            'To suggest that calculators should be banned during language exams',
            'To prove that AI is less accurate than a pocket calculator'
          ],
          answer: 1,
          why: 'เปรียบเทียบว่าเครื่องคิดเลขช่วยให้คำนวณเร็วขึ้นได้ก็ต่อเมื่อผู้ใช้เข้าใจตัวเลขพื้นฐาน เช่นเดียวกับ AI ที่ได้ผลดีที่สุดในมือคนที่คิดเป็นแล้ว',
          hint: 'ดูคำว่า Just as calculators...', difficulty: 2
        },
        {
          id: 'RL-08-Q5', type: 'rc.inference',
          prompt: 'Which classroom activity would the writer most strongly approve of?',
          options: [
            'Asking AI to generate a complete essay and submitting it unchanged',
            'Memorising twenty prompt formulas before ever writing a paragraph',
            'Drafting an argument on paper first, then using AI to test counterarguments',
            'Replacing all reading comprehension tests with typing-speed drills'
          ],
          answer: 2,
          why: 'ตรงกับข้อเสนอในย่อหน้า 4: เขียนร่างและโต้แย้งเองก่อนในช่วง unplugged writing hours แล้วค่อยใช้ AI เป็น sparring partner ช่วยทดสอบข้อโต้แย้ง',
          hint: 'ดูข้อเสนอในย่อหน้า 4', difficulty: 2
        }
      ]
    },
    {
      id: 'RL-09',
      realLength: true,
      functional: false,
      format: 'Health Feature · บทความสุขภาพ 4 ย่อหน้า',
      genre: 'สุขภาพและการนอน · Health Science',
      title: 'Why That 4 P.M. Iced Latte Costs More Sleep Than You Think',
      text:
        'Many students swear that coffee no longer affects their sleep. "I can drink an espresso at nine o’clock and fall asleep in ten minutes," is a boast sleep clinicians hear every week. Yet laboratory brain-wave recordings tell a subtler story: falling asleep quickly is not the same as sleeping deeply.\n\n' +
        'Caffeine works by parking itself inside adenosine receptors—the brain’s chemical docking stations that gradually accumulate sleep pressure from the moment you wake up. While caffeine blocks those receptors, you feel alert, even though adenosine continues building behind the scenes. Crucially, caffeine leaves the body far more slowly than most people realise. Its average half-life in healthy adults is roughly five to six hours, meaning that half the caffeine from a large 4 p.m. iced latte is still circulating in your bloodstream at 10 p.m., and a quarter remains at 4 a.m.\n\n' +
        'In controlled sleep studies, participants who consumed a moderate dose of caffeine six hours before bedtime lost an average of forty-five minutes of total sleep—and even those who insisted they slept "fine" showed a noticeable drop in slow-wave deep sleep, the stage essential for consolidating memories learned earlier in the day. The following morning, they woke feeling slightly groggy and reached for a stronger coffee, quietly locking themselves into a self-reinforcing fatigue loop.\n\n' +
        'Sleep specialists rarely tell students to quit caffeine altogether; moderate morning intake can genuinely sharpen focus and reaction time. Instead, they emphasise timing over total abstinence. Setting a personal "caffeine curfew" eight to ten hours before lights-out—roughly 1 p.m. or 2 p.m. for someone sleeping at 11 p.m.—lets you enjoy the morning boost while giving your brain a clean runway into deep, memory-saving rest.',
      items: [
        {
          id: 'RL-09-Q1', type: 'rc.detail',
          prompt: 'According to paragraph 2, how does caffeine keep a person feeling awake?',
          options: [
            'It destroys all adenosine in the bloodstream permanently',
            'It increases body temperature for exactly ten minutes',
            'It speeds up slow-wave deep sleep during the afternoon',
            'It blocks brain receptors that normally signal built-up sleep pressure'
          ],
          answer: 3,
          why: 'ย่อหน้า 2 ระบุว่าคาเฟอีนเข้าไปจับตัวรับ adenosine ("blocks those receptors") ซึ่งเป็นตัวส่งสัญญาณความง่วงสะสม ทำให้รู้สึกตื่นทั้งที่ความล้ายังสะสมอยู่',
          hint: 'อ่านประโยคแรกของย่อหน้า 2', difficulty: 1
        },
        {
          id: 'RL-09-Q2', type: 'rc.inference',
          prompt: 'Why is the boast “I can drink espresso at nine and fall asleep fast” misleading?',
          options: [
            'Falling asleep quickly does not guarantee adequate deep sleep needed for memory',
            'Espresso contains much less caffeine than an iced latte',
            'Sleep laboratories do not allow participants to drink espresso',
            'People who say this usually sleep for more than twelve hours'
          ],
          answer: 0,
          why: 'ย่อหน้า 1 และ 3 ชี้ว่าแม้หลับเร็วและคิดว่าหลับดี แต่คลื่นสมองแสดงให้เห็นว่าช่วงหลับลึก (slow-wave deep sleep) ที่ช่วยจัดเก็บความจำลดลงอย่างชัดเจน',
          hint: 'เชื่อมประโยคท้ายย่อหน้า 1 กับย่อหน้า 3', difficulty: 2
        },
        {
          id: 'RL-09-Q3', type: 'rc.detail',
          prompt: 'What is the “self-reinforcing fatigue loop” described in paragraph 3?',
          options: [
            'Exercising late at night causes muscle soreness the next afternoon',
            'Late caffeine reduces deep sleep, causing morning grogginess that leads to even more caffeine',
            'Skipping breakfast forces students to nap during biology class',
            'Drinking water after 10 p.m. interrupts slow-wave sleep'
          ],
          answer: 1,
          why: 'คาเฟอีนตอนบ่ายทำให้หลับลึกน้อยลง -> เช้ามางัวเงีย -> ต้องดื่มกาแฟเข้มขึ้นอีก วนเป็นวงจรไม่จบ',
          hint: 'อ่านประโยคสุดท้ายของย่อหน้า 3', difficulty: 2
        },
        {
          id: 'RL-09-Q4', type: 'rc.inference',
          prompt: 'If a student normally goes to sleep at 10:00 p.m., when should they stop drinking caffeine according to specialists?',
          options: [
            'By 8:00 p.m.',
            'By 6:00 p.m.',
            'Between 12:00 p.m. and 2:00 p.m.',
            'They must stop drinking caffeine completely'
          ],
          answer: 2,
          why: 'ผู้เชี่ยวชาญแนะนำเว้น 8–10 ชั่วโมงก่อนเข้านอน (ถ้าเข้านอน 22:00 น. เว้น 8–10 ชม. คือหยุดดื่มช่วง 12:00–14:00 น.)',
          hint: 'คำนวณย้อนกลับ 8–10 ชั่วโมงจาก 22:00 น.', difficulty: 2
        },
        {
          id: 'RL-09-Q5', type: 'rc.vocab',
          prompt: 'The word “abstinence” in paragraph 4 is closest in meaning to',
          options: [
            'measuring exact doses',
            'paying high prices',
            'drinking before meals',
            'giving something up completely'
          ],
          answer: 3,
          why: 'abstinence = การงดเว้นโดยสิ้นเชิง ในบริบทนี้เทียบคู่กับ "quit caffeine altogether" คือเน้นเรื่องเวลาที่ดื่มมากกว่าการอดแบบเด็ดขาด',
          hint: 'ดูคำว่า quit caffeine altogether ในประโยคก่อนหน้า', difficulty: 2
        }
      ]
    },
    {
      id: 'RL-10',
      realLength: true,
      functional: true,
      format: 'Email Thread · อีเมลร้องเรียนและตอบกลับ',
      genre: 'การสื่อสารธุรกิจ · Customer Support',
      title: 'Delayed Exam Textbook Order — Customer Inquiry & Store Reply',
      text:
        'Message 1 — From: Ploychanok W. <ploy.w@mail.th> | Sent: Mon 10 Nov, 09:15\n' +
        'Subject: Order #BK-88412 Still Not Delivered\n\n' +
        'Hello BookNest Support,\n' +
        'I ordered two TGAT practice workbooks on 3 November and paid an extra 75 THB for Express 2-Day Delivery because I need them for a study camp starting this Friday, 14 November. The tracking page has shown "Sorted at Bang Na Hub" without any update since 5 November. Could you please check whether the parcel is lost? If it cannot reach my home in Nonthaburi by Wednesday afternoon, I will have to buy copies at a local bookstore and request a full refund.\n\n' +
        '---\n' +
        'Message 2 — From: BookNest Care Team <care@booknest.co.th> | Sent: Mon 10 Nov, 13:40\n' +
        'Subject: Re: Order #BK-88412 Still Not Delivered\n\n' +
        'Dear Khun Ploychanok,\n\n' +
        'We sincerely apologise for the delay and the stress this has caused ahead of your study camp. Our logistics partner confirmed that a barcode label on your parcel was damaged during sorting at Bang Na Hub, causing it to sit in the manual-inspection queue.\n\n' +
        'Rather than making you wait for the stalled parcel to be re-labelled, we have already dispatched a fresh replacement set from our Rangsit warehouse via same-day messenger. It is scheduled to arrive at your Nonthaburi address tomorrow (Tuesday, 11 November) between 13:00 and 16:00; the courier will call thirty minutes ahead. We have also refunded your 75 THB express shipping fee back to your original payment method (allow 2–3 business days to appear) and added a 100 THB store voucher valid until 31 March.\n\n' +
        'If the original parcel eventually turns up, you do not need to pay to return it—simply let us know and our rider will collect it free of charge, or you may donate the extra copies to your school library with our compliments.',
      items: [
        {
          id: 'RL-10-Q1', type: 'rc.detail',
          prompt: 'Why was Ploychanok’s original parcel delayed at Bang Na Hub?',
          options: [
            'A damaged barcode label placed it in the manual-inspection queue',
            'The Rangsit warehouse had run out of TGAT workbooks',
            'She entered an incorrect Nonthaburi house number',
            'She had not paid the 75 THB express delivery fee'
          ],
          answer: 0,
          why: 'อีเมลตอบกลับระบุว่า "a barcode label on your parcel was damaged during sorting at Bang Na Hub, causing it to sit in the manual-inspection queue"',
          hint: 'อ่านย่อหน้าแรกของ Message 2', difficulty: 1
        },
        {
          id: 'RL-10-Q2', type: 'rc.detail',
          prompt: 'How did BookNest resolve the delivery problem?',
          options: [
            'They cancelled the order and refunded the full book price only',
            'They sent a new replacement set by messenger to arrive Tuesday afternoon and refunded the shipping fee',
            'They asked her to pick up the parcel directly at Bang Na Hub',
            'They promised to deliver the original box by next Monday'
          ],
          answer: 1,
          why: 'ร้านส่งชุดใหม่ทดแทนจากคลังรังสิตให้ถึงบ่ายวันอังคาร (11 พ.ย.) พร้อมคืนค่าส่งด่วน 75 บาท และให้คูปองส่วนลด 100 บาท',
          hint: 'อ่านย่อหน้า 2 ของ Message 2', difficulty: 1
        },
        {
          id: 'RL-10-Q3', type: 'rc.inference',
          prompt: 'Will the replacement books arrive in time for Ploychanok’s study camp?',
          options: [
            'No, because the courier only delivers on weekends',
            'No, because the camp starts before Tuesday afternoon',
            'Yes, they are scheduled to arrive three days before the camp starts',
            'It is impossible to tell from the two emails'
          ],
          answer: 2,
          why: 'ค่ายเริ่มวันศุกร์ที่ 14 พ.ย. (และเธอต้องการภายในบ่ายวันพุธที่ 12) ส่วนชุดทดแทนจะส่งถึงวันอังคารที่ 11 พ.ย. = ทันก่อนค่าย 3 วัน',
          hint: 'เทียบวันส่งถึง (อังคาร 11 พ.ย.) กับวันเริ่มค่าย (ศุกร์ 14 พ.ย.)', difficulty: 2
        },
        {
          id: 'RL-10-Q4', type: 'rc.detail',
          prompt: 'What options does Ploychanok have if the original stalled parcel is delivered later?',
          options: [
            'Pay 75 THB to ship it back to Rangsit',
            'Keep it only if she gives up her 100 THB store voucher',
            'Drop it off at a local bookstore within three business days',
            'Have BookNest’s rider pick it up for free or donate it to her school library'
          ],
          answer: 3,
          why: 'ย่อหน้าสุดท้ายระบุว่าไม่ต้องเสียค่าส่งคืน แค่แจ้งให้ไรเดอร์ไปรับฟรี หรือบริจาคให้ห้องสมุดโรงเรียนได้เลย',
          hint: 'อ่านย่อหน้าสุดท้ายของ Message 2', difficulty: 1
        },
        {
          id: 'RL-10-Q5', type: 'rc.attitude',
          prompt: 'How can the BookNest Care Team’s response best be described?',
          options: [
            'Proactive, courteous, and solution-oriented',
            'Defensive and blaming the customer for the delay',
            'Vague and unwilling to offer any compensation',
            'Informal and careless about delivery dates'
          ],
          answer: 0,
          why: 'ทีมงานตอบกลับภายในไม่กี่ชั่วโมง ขอโทษอย่างสุภาพ แก้ปัญหาเชิงรุกด้วยการส่งชุดใหม่ให้ทันที คืนค่าส่ง และให้คูปองชดเชย',
          hint: 'ดูทั้งเวลาตอบกลับ (09:15 -> 13:40) และมาตรการชดเชย', difficulty: 1
        }
      ]
    }
  ];

  /* =========================================================================
     2. 60 HIGH-YIELD GRAMMAR QUESTIONS FOR THIN FAMILIES (15/15/15/15 BALANCE)
     ========================================================================= */
  var EXTRA_GRAMMAR = [
    /* --- tc.relative (+12) --- */
    { i: 'SX56-REL-01', f: 'tc.relative', s: 'The scholarship committee interviewed every applicant ___ proposal focused on rural healthcare.', o: ['whose', 'who', 'which', 'whom'], a: 0, h: 'แสดงความเป็นเจ้าของ (proposal ของผู้สมัคร)', w: 'whose + คำนาม (whose proposal) ใช้แสดงความเป็นเจ้าของได้ทั้งคนและสิ่งของ ส่วน who/whom/which ตามด้วยคำนามโดยตรงไม่ได้', d: 2 },
    { i: 'SX56-REL-02', f: 'tc.relative', s: 'The lab in ___ the water samples were tested has recently been renovated.', o: ['that', 'which', 'where', 'what'], a: 1, h: 'หลังบุพบท (in) ห้ามใช้ that หรือ where', w: 'เมื่อมีบุพบทวางหน้า relative pronoun (in ___) ต้องใช้ which (สำหรับสิ่งของ/สถานที่) หรือ whom (สำหรับคน) ห้ามใช้ in that หรือ in where', d: 3 },
    { i: 'SX56-REL-03', f: 'tc.relative', s: 'Dr. Narong, ___ retired last spring, still advises final-year engineering students.', o: ['that', 'whom', 'who', 'whose'], a: 2, h: 'มีคอมม่าคั่น (non-defining) และเป็นประธานของ retired', w: 'ประโยคขยายแบบมีคอมม่า (non-defining) ห้ามใช้ that และตำแหน่งนี้เป็นประธานของกริยา retired จึงต้องใช้ who', d: 2 },
    { i: 'SX56-REL-04', f: 'tc.relative', s: 'Chiang Rai is the northern province ___ my grandparents built their tea farm.', o: ['which', 'who', 'what', 'where'], a: 3, h: 'ประโยคหลังครบองค์ประกอบแล้ว (built their tea farm) → ขยายสถานที่', w: 'ประโยคย่อยมีประธาน กริยา และกรรมครบแล้ว จึงต้องใช้ where (= in which) เพื่อขยายสถานที่ ไม่ใช่ which ที่ต้องขาดประธานหรือกรรม', d: 2 },
    { i: 'SX56-REL-05', f: 'tc.relative', s: 'She finished the marathon in under four hours, ___ surprised even her coach.', o: ['which', 'that', 'what', 'who'], a: 0, h: 'ขยายทั้งประโยคหน้าหลังคอมม่า → , which', w: 'เมื่อต้องการขยายเนื้อความของประโยคหน้าทั้งหมดหลังเครื่องหมายจุลภาค ใช้ , which เท่านั้น ห้ามใช้ that หรือ what', d: 2 },
    { i: 'SX56-REL-06', f: 'tc.relative', s: 'The mentor to ___ I sent my portfolio replied with detailed feedback.', o: ['who', 'whom', 'whose', 'which'], a: 1, h: 'หลังบุพบท to + คน → whom', w: 'หลังบุพบท (to, for, with, from) เมื่อขยายคนต้องใช้ whom เท่านั้น ห้ามใช้ who', d: 3 },
    { i: 'SX56-REL-07', f: 'tc.relative', s: 'There are three cafés on this street, none of ___ stays open past midnight.', o: ['them', 'that', 'which', 'where'], a: 2, h: 'เชื่อม 2 ประโยคหลังคอมม่าด้วย quantity + of + which', w: 'เนื่องจากไม่มีคำสันธาน and เชื่อมสองประโยค จึงต้องใช้ relative pronoun ในโครงสร้าง none of which (ไม่ใช่ none of them)', d: 3 },
    { i: 'SX56-REL-08', f: 'tc.relative', s: 'Do you remember the exact year ___ the new metro line began operating?', o: ['which', 'where', 'whose', 'when'], a: 3, h: 'ขยายเวลา (the exact year) และประโยคหลังครบแล้ว', w: 'ใช้ when (= in which) ขยายคำนามบอกเวลาเมื่อประโยคย่อยมีโครงสร้างครบถ้วนแล้ว', d: 1 },
    { i: 'SX56-REL-09', f: 'tc.relative', s: 'That is the exact reason ___ our team decided to simplify the survey.', o: ['why', 'which', 'what', 'whom'], a: 0, h: 'the reason + why', w: 'ขยายคำนาม reason ใช้ why (= for which) เพื่อบอกเหตุผล', d: 1 },
    { i: 'SX56-REL-10', f: 'tc.relative', s: 'Anyone ___ submits the form after Friday will be placed on the waiting list.', o: ['which', 'who', 'whom', 'whose'], a: 1, h: 'ประธานของ submits และเป็นคน (Anyone)', w: 'Anyone เป็นคนและช่องว่างทำหน้าที่ประธานของกริยา submits จึงใช้ who', d: 1 },
    { i: 'SX56-REL-11', f: 'tc.relative', s: 'The museum displayed twenty photographs, most of ___ were taken in the 1960s.', o: ['them', 'those', 'which', 'that'], a: 2, h: 'หลังคอมม่า + most of + relative pronoun', w: 'เชื่อมอนุประโยคหลังคอมม่าด้วย most of which (ถ้าใช้ most of them จะกลายเป็น comma splice ผิดไวยากรณ์)', d: 3 },
    { i: 'SX56-REL-12', f: 'tc.relative', s: 'Students should choose a research topic ___ genuinely interests them.', o: ['who', 'where', 'whom', 'that'], a: 3, h: 'ขยายสิ่งของ (a research topic) และเป็นประธานของ interests', w: 'a research topic เป็นสิ่งของและขาดประธานหน้า interests จึงใช้ that (หรือ which)', d: 1 },

    /* --- tc.preposition (+12) --- */
    { i: 'SX56-PRP-01', f: 'tc.preposition', s: 'The municipal clinic is responsible ___ coordinating free flu vaccinations this month.', o: ['for', 'to', 'with', 'about'], a: 0, h: 'responsible + ___ + V-ing', w: 'สำนวนตายตัวคือ be responsible for + noun/V-ing แปลว่า รับผิดชอบต่อเรื่อง...', d: 1 },
    { i: 'SX56-PRP-02', f: 'tc.preposition', s: 'Although the twins look alike, their study habits differ sharply ___ each other.', o: ['with', 'from', 'to', 'against'], a: 1, h: 'differ ___ = แตกต่างจาก', w: 'คำกริยา differ และคุณศัพท์ different ใช้คู่กับบุพบท from (differ from = แตกต่างจาก)', d: 2 },
    { i: 'SX56-PRP-03', f: 'tc.preposition', s: 'Many first-year students find it hard to cope ___ the sudden increase in reading.', o: ['to', 'for', 'with', 'over'], a: 2, h: 'cope ___ = รับมือกับ', w: 'กริยาวลี cope with แปลว่า รับมือ/จัดการกับความยากลำบากหรือความเครียด', d: 1 },
    { i: 'SX56-PRP-04', f: 'tc.preposition', s: 'The new commuter ferry will operate daily ___ Monday through Saturday.', o: ['between', 'since', 'during', 'from'], a: 3, h: '___ A through B / to B', w: 'โครงสร้างบอกช่วงเวลาใช้คู่กับ through หรือ to คือ from ... through/to ... (ส่วน between ต้องคู่กับ and)', d: 1 },
    { i: 'SX56-PRP-05', f: 'tc.preposition', s: 'All scholarship applicants must comply ___ the revised document guidelines.', o: ['with', 'to', 'for', 'by'], a: 0, h: 'comply ___ = ปฏิบัติตามกฎ', w: 'comply with (rules/guidelines) แปลว่า ปฏิบัติตามข้อกำหนด เป็นคำที่ออกสอบ TGAT1 บ่อยมาก', d: 2 },
    { i: 'SX56-PRP-06', f: 'tc.preposition', s: 'Heavy monsoon rain prevented the outdoor concert ___ starting on schedule.', o: ['to', 'from', 'against', 'off'], a: 1, h: 'prevent someone/something ___ V-ing', w: 'โครงสร้าง prevent + O + from + V-ing แปลว่า ขัดขวางไม่ให้...เกิดขึ้น', d: 2 },
    { i: 'SX56-PRP-07', f: 'tc.preposition', s: 'She has been deeply interested ___ marine conservation since middle school.', o: ['on', 'at', 'in', 'with'], a: 2, h: 'interested ___', w: 'be interested in + noun/V-ing แปลว่า สนใจใน...', d: 1 },
    { i: 'SX56-PRP-08', f: 'tc.preposition', s: 'The revised timetable will take effect ___ the first Monday of next term.', o: ['in', 'at', 'by', 'on'], a: 3, h: 'ระบุวันเฉพาะ (the first Monday) → on', w: 'ใช้นำหน้าวันเฉพาะหรือวันที่ใช้ on เสมอ (on Monday, on the first Monday) ส่วน in ใช้กับเดือน/ปี และ at ใช้กับเวลา', d: 1 },
    { i: 'SX56-PRP-09', f: 'tc.preposition', s: 'Volunteers were praised for their dedication ___ improving rural literacy.', o: ['to', 'for', 'with', 'in'], a: 0, h: 'dedication ___ + V-ing/noun', w: 'dedication to (เช่นเดียวกับ commitment to / devoted to) ใช้บุพบท to ซึ่งตามด้วยคำนามหรือ V-ing', d: 3 },
    { i: 'SX56-PRP-10', f: 'tc.preposition', s: '___ contrast to last winter, temperatures this December have remained mild.', o: ['On', 'In', 'At', 'By'], a: 1, h: '___ contrast to = ตรงกันข้ามกับ', w: 'วลีบอกความขัดแย้งใช้ In contrast to / In contrast with (ระวังอย่าสับสนกับ On the contrary)', d: 2 },
    { i: 'SX56-PRP-11', f: 'tc.preposition', s: 'The library remains open ___ the entire exam week, including Sunday evenings.', o: ['while', 'until', 'throughout', 'among'], a: 2, h: 'ตลอดช่วงเวลา + คำนาม (the entire exam week)', w: 'throughout + คำนาม แปลว่า ตลอดทั้งช่วงเวลา (while เป็นคำสันธานต้องตามด้วยประโยค ไม่ใช่คำนาม)', d: 2 },
    { i: 'SX56-PRP-12', f: 'tc.preposition', s: 'Participants are advised to arrive at least fifteen minutes ahead ___ their slot.', o: ['to', 'from', 'by', 'of'], a: 3, h: 'ahead ___ = ล่วงหน้าก่อน', w: 'สำนวน ahead of (time/schedule/your slot) แปลว่า ล่วงหน้าก่อนกำหนด ต้องใช้ of เสมอ', d: 1 },

    /* --- tc.article-quant (+10) --- */
    { i: 'SX56-AQ-01', f: 'tc.article-quant', s: 'Only ___ of the donated laptops required battery replacement before distribution.', o: ['a few', 'a little', 'much', 'every'], a: 0, h: 'laptops เป็นนามนับได้พหูพจน์', w: 'a few ใช้กับคำนามนับได้พหูพจน์ (laptops) ในความหมายเชิงบวก (สองสามเครื่อง) ส่วน a little/much ใช้กับนามนับไม่ได้', d: 1 },
    { i: 'SX56-AQ-02', f: 'tc.article-quant', s: 'We have very ___ time left before the registration desk closes, so please hurry.', o: ['few', 'little', 'many', 'several'], a: 1, h: 'time (เวลา) เป็นนามนับไม่ได้ + แทบไม่เหลือ', w: 'little (ไม่มี a) ใช้กับนามนับไม่ได้เพื่อสื่อว่า "น้อยมากจนแทบไม่พอ" ส่วน few/many/several ใช้กับนามนับได้พหูพจน์', d: 2 },
    { i: 'SX56-AQ-03', f: 'tc.article-quant', s: 'After graduation, she hopes to work at ___ university hospital in northern Thailand.', o: ['an', 'the', 'a', '—'], a: 2, h: 'university ออกเสียงขึ้นต้นด้วยเสียงพยัญชนะ /j/ (ยู-นิ-เวอร์-ซิ-ตี้)', w: 'แม้ขึ้นต้นด้วยตัว u แต่ university ออกเสียง /juː/ ซึ่งเป็นเสียงพยัญชนะ จึงต้องใช้ a university ไม่ใช่ an', d: 2 },
    { i: 'SX56-AQ-04', f: 'tc.article-quant', s: 'The survey gathered ___ useful feedback from commuters who ride the skytrain daily.', o: ['many', 'a number of', 'several', 'a great deal of'], a: 3, h: 'feedback เป็นคำนามนับไม่ได้ (uncountable)', w: 'feedback เป็นนามนับไม่ได้ จึงต้องใช้ a great deal of (จำนวนมาก) ส่วน many / a number of / several ใช้กับนามนับได้พหูพจน์เท่านั้น', d: 2 },
    { i: 'SX56-AQ-05', f: 'tc.article-quant', s: '___ of the two proposed bus routes passes directly in front of the public library.', o: ['Neither', 'None', 'All', 'Both'], a: 0, h: 'ของสองสิ่ง + กริยาเอกพจน์ passes', w: 'Neither of the two + นามพหูพจน์ ใช้กับของสองสิ่ง (ไม่ทั้งคู่) และใช้กริยาเอกพจน์ passes ได้ ส่วน Both ต้องใช้ pass (พหูพจน์) และ None ใช้กับ 3 สิ่งขึ้นไป', d: 3 },
    { i: 'SX56-AQ-06', f: 'tc.article-quant', s: 'The committee reviewed ___ honest assessment of the project’s environmental impact.', o: ['a', 'an', 'many', 'few'], a: 1, h: 'honest ไม่ออกเสียง h → ออกเสียงสระ /ɒ/', w: 'คำว่า honest ไม่ออกเสียงตัว h ทำให้ขึ้นต้นด้วยเสียงสระ จึงต้องใช้ an honest assessment', d: 1 },
    { i: 'SX56-AQ-07', f: 'tc.article-quant', s: 'A large ___ of recycled paper was delivered to the school printing room yesterday.', o: ['number', 'many', 'amount', 'several'], a: 2, h: 'paper (กระดาษ) นับไม่ได้ + กริยา was', w: 'a large amount of ใช้กับคำนามนับไม่ได้ (recycled paper) ส่วน a large number of ใช้กับนามนับได้พหูพจน์และกริยาพหูพจน์', d: 2 },
    { i: 'SX56-AQ-08', f: 'tc.article-quant', s: '___ student attending the laboratory session must wear safety goggles at all times.', o: ['All', 'Both', 'Most', 'Every'], a: 3, h: 'student เป็นนามเอกพจน์ (ไม่มี s)', w: 'Every + คำนามนับได้เอกพจน์ (Every student) ส่วน All / Both / Most ต้องตามด้วยคำนามพหูพจน์ (students)', d: 1 },
    { i: 'SX56-AQ-09', f: 'tc.article-quant', s: 'He had ___ luggage than anyone else on the bus, just a single canvas backpack.', o: ['less', 'fewer', 'many', 'fewest'], a: 0, h: 'luggage เป็นนามนับไม่ได้ + ขั้นกว่า than', w: 'luggage เป็นคำนามนับไม่ได้เสมอ จึงใช้ขั้นกว่า less ... than ไม่ใช่ fewer', d: 2 },
    { i: 'SX56-AQ-10', f: 'tc.article-quant', s: 'Because ___ information on the website was outdated, several visitors missed the opening.', o: ['a few', 'much of the', 'many of the', 'several'], a: 1, h: 'information เป็นนามนับไม่ได้ + กริยา was', w: 'information เป็นนามนับไม่ได้ จึงใช้ much of the information (ข้อมูลส่วนใหญ่) ส่วน a few / many / several ใช้กับนามนับได้พหูพจน์', d: 2 },

    /* --- tc.structure (+10) --- */
    { i: 'SX56-STR-01', f: 'tc.structure', s: 'Not only ___ the essay early, but she also helped her classmates proofread theirs.', o: ['she finished', 'she did finish', 'did she finish', 'finished she'], a: 2, h: 'ขึ้นต้นประโยคด้วย Not only → Inversion (กริยาช่วย + ประธาน + V1)', w: 'เมื่อขึ้นต้นประโยคด้วยคำเชิงปฏิเสธ/เน้นย้ำอย่าง Not only ต้องกลับรูปประโยค (Inversion) เป็น Not only + did + S + V1', d: 3 },
    { i: 'SX56-STR-02', f: 'tc.structure', s: 'The coach advised the players to rest well, eat balanced meals, and ___ plenty of water.', o: ['drank', 'drinking', 'to drinking', 'drink'], a: 3, h: 'Parallelism: to (rest, eat, and ___)', w: 'โครงสร้างคู่ขนานหลัง to ต้องใช้กริยาช่อง 1 รูปเดียวกันทั้งหมด: rest, eat, and drink', d: 1 },
    { i: 'SX56-STR-03', f: 'tc.structure', s: '___ the heavy afternoon traffic, the speakers arrived twenty minutes ahead of schedule.', o: ['Despite', 'Although', 'Even though', 'Because'], a: 0, h: 'ตามด้วยกลุ่มคำนาม (the heavy afternoon traffic) + ความหมายขัดแย้ง', w: 'Despite + คำนาม/V-ing แปลว่า ทั้งๆ ที่ ส่วน Although / Even though ต้องตามด้วยประโยค (S + V)', d: 1 },
    { i: 'SX56-STR-04', f: 'tc.structure', s: 'Rarely ___ such clear skies over the valley during the dry season.', o: ['residents see', 'do residents see', 'residents do see', 'are residents see'], a: 1, h: 'ขึ้นต้นด้วยคำความถี่เชิงลบ Rarely → Inversion', w: 'เมื่อนำ Adverb เชิงลบอย่าง Rarely, Never, Seldom ขึ้นต้นประโยค ต้องกลับรูปเป็น กริยาช่วย + ประธาน + V1 (do residents see)', d: 3 },
    { i: 'SX56-STR-05', f: 'tc.structure', s: 'The new museum wing is designed ___ to host exhibitions and to provide quiet study spaces.', o: ['either', 'neither', 'both', 'not only'], a: 2, h: 'คู่กับ and → both ... and ...', w: 'คำสันธานคู่ทั้งสองอย่างคือ both A and B (ส่วน either คู่ or, neither คู่ nor, not only คู่ but also)', d: 1 },
    { i: 'SX56-STR-06', f: 'tc.structure', s: 'It was the community volunteers ___ cleared the canal before the rainy season began.', o: ['which', 'whom', 'what', 'who'], a: 3, h: 'Cleft Sentence (It was + คน + who/that)', w: 'ประโยคเน้นประธาน (Cleft sentence) เมื่อเน้นคน (volunteers) ใช้ It was ... who ...', d: 2 },
    { i: 'SX56-STR-07', f: 'tc.structure', s: '___ careful planning is essential, flexibility matters just as much when organising live events.', o: ['While', 'Despite', 'Because of', 'During'], a: 0, h: 'ตามด้วยประโยคเต็ม (careful planning is essential) + เปรียบเทียบขัดแย้ง', w: 'While + ประโยค แปลว่า ในขณะที่/แม้ว่า ส่วน Despite / Because of / During ต้องตามด้วยคำนาม', d: 2 },
    { i: 'SX56-STR-08', f: 'tc.structure', s: 'The principal reminded students that ___ phones during the mock exam is strictly prohibited.', o: ['use', 'using', 'used', 'to used'], a: 1, h: 'ประธานของ is strictly prohibited → Gerund (V-ing)', w: 'หลัง that ต้องการประธานของกริยา is จึงใช้ Gerund phrase: using phones (= การใช้โทรศัพท์)', d: 2 },
    { i: 'SX56-STR-09', f: 'tc.structure', s: 'Hardly had the train pulled out of the station ___ it began to pour.', o: ['than', 'then', 'when', 'while'], a: 2, h: 'Hardly had ... ___ ... = ทันทีที่...ก็...', w: 'โครงสร้างตายตัวคือ Hardly/Scarcely had + S + V3 + when + S + V2 (ส่วน No sooner ใช้คู่กับ than)', d: 3 },
    { i: 'SX56-STR-10', f: 'tc.structure', s: 'The workshop taught participants how to budget, how to negotiate, and ___ clear contracts.', o: ['drafted', 'drafting', 'that draft', 'how to draft'], a: 3, h: 'Parallelism: how to budget, how to negotiate, and ___', w: 'โครงสร้างคู่ขนานใช้รูป how to + V1 เหมือนกันทั้งสามรายการ: how to draft', d: 2 },

    /* --- tc.word-form (+10) --- */
    { i: 'SX56-WF-01', f: 'tc.word-form', s: 'The city’s new bus lanes have ___ reduced morning commuting times by twenty per cent.', o: ['significantly', 'significant', 'significance', 'signify'], a: 0, h: 'วางระหว่าง have ___ reduced → ขยายกริยา (Adverb)', w: 'ตำแหน่งระหว่างกริยาช่วย have และกริยาหลัก reduced ต้องใช้คำวิเศษณ์ (Adverb) significantly เพื่อขยายกริยา', d: 1 },
    { i: 'SX56-WF-02', f: 'tc.word-form', s: 'Regular sleep plays a crucial role in memory ___ among high school learners.', o: ['consolidate', 'consolidation', 'consolidated', 'consolidating'], a: 1, h: 'memory + ___ (Compound Noun)', w: 'memory consolidation = การจัดเก็บความจำระยะยาว ต้องใช้คำนาม consolidation เพื่อทำหน้าที่กรรมของบุพบท in', d: 2 },
    { i: 'SX56-WF-03', f: 'tc.word-form', s: 'Consumers are becoming increasingly ___ of hidden auto-renewal fees in mobile apps.', o: ['awareness', 'awaken', 'aware', 'awaring'], a: 2, h: 'becoming + adv + ___ + of (Adjective)', w: 'หลัง linking verb (become) + adverb (increasingly) ต้องเป็นคำคุณศัพท์ aware (aware of = ตระหนักถึง)', d: 1 },
    { i: 'SX56-WF-04', f: 'tc.word-form', s: 'The team offered a ___ solution that saved both electricity and maintenance costs.', o: ['practise', 'practically', 'practicality', 'practical'], a: 3, h: 'a + ___ + solution (Adjective ขยายคำนาม)', w: 'ตำแหน่งหน้าคำนาม solution ต้องใช้คำคุณศัพท์ practical (ที่ใช้ได้จริง/เป็นไปได้จริงในทางปฏิบัติ)', d: 1 },
    { i: 'SX56-WF-05', f: 'tc.word-form', s: 'Strict water-quality ___ helps protect coastal farmers from unexpected losses.', o: ['regulation', 'regulate', 'regulatory', 'regulated'], a: 0, h: 'Strict water-quality + ___ เป็นประธานของ helps (Noun)', w: 'ตำแหน่งคำนามหลักของประธานเอกพจน์ที่คู่กับกริยา helps คือ regulation (การกำกับดูแล/ระเบียบข้อบังคับ)', d: 2 },
    { i: 'SX56-WF-06', f: 'tc.word-form', s: 'Although the device looks simple, its internal sensors are remarkably ___.', o: ['reliability', 'reliable', 'reliably', 'rely'], a: 1, h: 'are + remarkably (adv) + ___ (Adjective)', w: 'หลังกริยา are และคำวิเศษณ์ remarkably ต้องเป็นคำคุณศัพท์ reliable (เชื่อถือได้/เสถียร)', d: 1 },
    { i: 'SX56-WF-07', f: 'tc.word-form', s: 'The speaker used clear charts to ___ how solar prices fell over the past decade.', o: ['illustration', 'illustrative', 'illustrate', 'illustrated'], a: 2, h: 'to + ___ (Infinitive V1)', w: 'หลัง to เพื่อบอกจุดประสงค์ (to + V1) ต้องใช้กริยาแท้ illustrate (แสดงให้เห็นภาพชัดเจน)', d: 1 },
    { i: 'SX56-WF-08', f: 'tc.word-form', s: 'Without timely ___, minor roof leaks can turn into expensive structural damage.', o: ['maintain', 'maintained', 'maintainable', 'maintenance'], a: 3, h: 'Without + timely (adj) + ___ (Noun)', w: 'timely เป็นคุณศัพท์ (ทันเวลา) จึงต้องตามด้วยคำนาม maintenance (การบำรุงรักษา)', d: 2 },
    { i: 'SX56-WF-09', f: 'tc.word-form', s: 'Teachers praised her ___ to tackle unfamiliar reading topics without giving up.', o: ['determination', 'determine', 'determined', 'determinable'], a: 0, h: 'her + ___ (Noun)', w: 'หลังคำแสดงความเป็นเจ้าของ her ต้องเป็นคำนาม determination (ความมุ่งมั่นตั้งใจ)', d: 2 },
    { i: 'SX56-WF-10', f: 'tc.word-form', s: 'The new recycling policy proved ___ effective in cutting campus plastic waste.', o: ['surprise', 'surprisingly', 'surprised', 'surprising'], a: 1, h: 'ขยายคำคุณศัพท์ effective → Adverb', w: 'ตำแหน่งหน้าคำคุณศัพท์ effective ต้องใช้คำวิเศษณ์ surprisingly (อย่างน่าประหลาดใจ)', d: 2 },

    /* --- rc.inference (+6) --- */
    { i: 'SX56-INF-01', f: 'rc.inference', s: 'A café replaced disposable cups with returnable steel tumblers and saw a 40% drop in rubbish, though three customers complained about the 50-baht deposit. What can be inferred?', o: [
      'Most customers stopped visiting the café after the change',
      'The café lost money on every steel tumbler returned',
      'The policy reduced waste sharply despite minor resistance from a few buyers',
      'Disposable cups are legally banned across the entire city'
    ], a: 2, h: 'ดูสัดส่วนระหว่างผลลัพธ์ (ลดขยะ 40%) กับเสียงบ่น (แค่ 3 คน)', w: 'ขยะลดลงถึง 40% โดยมีลูกค้าบ่นเรื่องค่ามัดจำเพียง 3 ราย จึงอนุมานได้ว่านโยบายได้ผลดีแม้มีแรงต้านเล็กน้อย', d: 2 },
    { i: 'SX56-INF-02', f: 'rc.inference', s: 'Although the new library wing doubled the number of power outlets, every desk with a socket was still taken by 9:30 a.m. during exam week. What does this imply?', o: [
      'The library closes its power outlets after 9:30 a.m.',
      'Students no longer bring printed textbooks to the library',
      'Half of the newly installed sockets were out of order',
      'Student demand for powered study seats still exceeds supply during exams'
    ], a: 3, h: 'เพิ่มปลั๊กไฟเป็น 2 เท่าแต่ยังเต็มตั้งแต่ 9:30 น.', w: 'การที่เพิ่มปลั๊กสองเท่าแล้วยังเต็มหมดตั้งแต่เช้าตรู่ แสดงว่าความต้องการโต๊ะมีปลั๊กไฟในช่วงสอบยังสูงกว่าจำนวนที่มี', d: 2 },
    { i: 'SX56-INF-03', f: 'rc.inference', s: 'A museum removed long wall captions and offered 90-second audio clips via QR codes; average visitor time per painting rose from 18 seconds to 65 seconds. What is implied?', o: [
      'Short audio guides helped visitors engage with artworks longer than dense text did',
      'Visitors spent 47 seconds trying to connect to museum Wi-Fi',
      'Modern museum visitors are unable to read printed captions',
      'The museum replaced its paintings with larger artworks'
    ], a: 0, h: 'เปลี่ยนจากป้ายยาวเป็นเสียง 90 วิ -> คนยืนดูภาพนานขึ้นกว่า 3 เท่า', w: 'เวลาที่ผู้ชมอยู่หน้าภาพเพิ่มขึ้นจาก 18 เป็น 65 วินาที แสดงว่าคลิปเสียงสั้นช่วยให้คนซึมซับงานศิลปะได้นานกว่าป้ายข้อความยาวๆ', d: 2 },
    { i: 'SX56-INF-04', f: 'rc.inference', s: 'When a town made weekend buses free for three months, Saturday car traffic fell by 14%, yet weekday rush-hour jams remained unchanged. What can be inferred?', o: [
      'Weekend buses were too slow for shoppers',
      'Free weekend fares did not address the travel needs of weekday commuters',
      'Residents preferred driving on Saturdays rather than weekdays',
      'Traffic sensors broke down on Monday mornings'
    ], a: 1, h: 'รถเมล์ฟรีเฉพาะสุดสัปดาห์ -> รถติดวันธรรมดาไม่เปลี่ยน', w: 'นโยบายฟรีเฉพาะวันหยุดช่วยลดรถวันเสาร์ แต่ไม่ได้แก้ปัญหาการเดินทางไปทำงาน/เรียนในวันธรรมดา', d: 2 },
    { i: 'SX56-INF-05', f: 'rc.inference', s: 'An online course had 12,000 sign-ups in week one, but only 9% submitted the final project—whereas a small cohort with weekly peer check-ins reached 74% completion. What does this suggest?', o: [
      'Online courses are always less educational than textbooks',
      'The small cohort received easier final projects',
      'Regular social accountability strongly boosts course completion rates',
      'Most learners prefer courses with more than 10,000 classmates'
    ], a: 2, h: 'เทียบกลุ่มเรียนเดี่ยว (9%) กับกลุ่มที่มีเพื่อนเช็กอินทุกสัปดาห์ (74%)', w: 'การมี peer check-in ประจำสัปดาห์ทำให้อัตราเรียนจบพุ่งจาก 9% เป็น 74% แสดงว่าการติดตามผลร่วมกับเพื่อนช่วยเรื่องความต่อเนื่องอย่างมาก', d: 2 },
    { i: 'SX56-INF-06', f: 'rc.inference', s: 'A hospital chef swapped salt shakers for herb blends and kept salt packets behind the counter on request; patient satisfaction scores stayed identical while sodium intake dropped 22%. What is implied?', o: [
      'Patients secretly brought their own salt from home',
      'Herb blends are more expensive than ordinary table salt',
      'Hospital food tasted significantly worse after the switch',
      'Small defaults can improve health without harming customer satisfaction'
    ], a: 3, h: 'ไม่ห้ามเด็ดขาด แค่เปลี่ยนค่าเริ่มต้น -> โซเดียมลด 22% โดยความพอใจเท่าเดิม', w: 'การปรับสภาพแวดล้อม/ค่าเริ่มต้น (default) ช่วยลดโซเดียมได้จริงโดยที่ผู้ป่วยยังพึงพอใจเท่าเดิม', d: 2 },

    /* --- rc.inference (+12 -> total 20) --- */
    { i: 'SX56-INF-07', f: 'rc.inference', s: 'Every Friday the school bookshop cuts prices on second-hand novels by half, yet the shelves for science workbooks stay empty by Wednesday afternoon.', p: 'What can be inferred from this observation?', o: [
      'Student demand for science workbooks is strong even at full price',
      'The bookshop refuses to sell science workbooks on Fridays',
      'Students never read second-hand novels at this school',
      'Science workbooks are given away free every Wednesday'
    ], a: 0, h: 'ยังไม่ต้องรอวันลดราคาวันศุกร์ หนังสือแบบฝึกวิทย์ก็หมดตั้งแต่วันพุธ', w: 'การที่หนังสือแบบฝึกวิทยาศาสตร์หมดตั้งแต่วันพุธก่อนวันลดราคา ชี้ว่านักเรียนต้องการซื้อมากแม้อยู่ในราคาเต็ม', d: 2 },
    { i: 'SX56-INF-08', f: 'rc.inference', s: 'After a local gym added quiet morning hours without loud music, sign-ups among adults over fifty rose by 60% in two months.', p: 'What does this suggest?', o: [
      'Younger gym members cancelled their memberships immediately',
      'Loud music had previously discouraged some older residents from joining',
      'The gym lowered its monthly fee by 60% for seniors',
      'Older adults only exercise between five and six in the morning'
    ], a: 1, h: 'เพิ่มช่วงเวลาเงียบไม่มีเพลงดัง -> ผู้สูงวัยสมัครเพิ่ม 60%', w: 'การที่ยอดสมัครกลุ่มอายุ 50+ เพิ่มขึ้นมากเมื่อมีช่วงเวลาไร้เสียงเพลงดัง บ่งชี้ว่าเสียงเพลงดังเคยเป็นอุปสรรคสำหรับคนกลุ่มนี้', d: 2 },
    { i: 'SX56-INF-09', f: 'rc.inference', s: 'The ferry company painted bright footprints leading directly from the pier exit to the bus stop, and complaints about missed connections fell by half.', p: 'What can be inferred?', o: [
      'Buses began waiting an extra thirty minutes for every ferry',
      'Passengers walked twice as fast after the pier was repainted',
      'Earlier passengers had struggled to locate the bus stop quickly',
      'Fewer tourists used the ferry service during the trial month'
    ], a: 2, h: 'แค่ทาสีรอยเท้านำทางไปป้ายรถเมล์ คนตกรถก็ลดลงครึ่งหนึ่ง', w: 'เมื่อมีป้าย/รอยเท้านำทางแล้วปัญหาตกรถลดลงครึ่งหนึ่ง แสดงว่าก่อนหน้านี้ผู้โดยสารมักหาป้ายรถไม่เจอได้ทันเวลา', d: 2 },
    { i: 'SX56-INF-10', f: 'rc.inference', s: 'When a software firm let staff choose any four-hour focus block without meetings, weekly bug reports dropped by 28% without extending working hours.', p: 'What is most likely implied?', o: [
      'Employees stopped reporting minor bugs to save time',
      'All company meetings were permanently abolished',
      'Staff secretly worked overtime on weekends to finish tasks',
      'Uninterrupted work time improved the quality of the team’s output'
    ], a: 3, h: 'ไม่ได้เพิ่มชั่วโมงทำงาน แต่มีช่วงโฟกัสไร้ประชุม 4 ชม. -> บั๊กลดลง 28%', w: 'เวลาทำงานเท่าเดิมแต่ข้อผิดพลาดลดลงอย่างเห็นได้ชัด แสดงว่าการทำงานต่อเนื่องโดยไม่ถูกขัดจังหวะช่วยเพิ่มคุณภาพงาน', d: 2 },
    { i: 'SX56-INF-11', f: 'rc.inference', s: 'Although the botanical garden charges admission on weekdays, it earns more at its gift shop on free-entry Sundays than on all five weekdays combined.', p: 'What can be inferred?', o: [
      'Higher Sunday foot traffic more than offsets the waived entry fee in shop sales',
      'Gift shop prices are doubled on Sunday mornings',
      'Weekday visitors are not allowed to enter the gift shop',
      'The botanical garden loses money whenever it opens on weekdays'
    ], a: 0, h: 'วันอาทิตย์เข้าฟรี แต่ยอดขายร้านของฝากสูงกว่า 5 วันธรรมดารวมกัน', w: 'การเปิดให้เข้าฟรีวันอาทิตย์ดึงดูดผู้เข้าชมจำนวนมากจนสร้างยอดขายร้านของฝากได้สูงกว่าวันธรรมดาทั้งสัปดาห์', d: 2 },
    { i: 'SX56-INF-12', f: 'rc.inference', s: 'During a heatwave, streets lined with mature rain trees stayed four degrees cooler than newly built avenues where saplings had just been planted.', p: 'What does this imply?', o: [
      'Newly built avenues use darker pavement that cannot be shaded',
      'It takes years for newly planted trees to provide full cooling benefits',
      'Saplings actually raise street temperatures during summer',
      'Mature rain trees require no water during severe heatwaves'
    ], a: 1, h: 'เทียบต้นจามจุรีโตเต็มวัย (-4°C) กับต้นกล้าที่เพิ่งปลูก', w: 'ต้นไม้ที่โตเต็มวัยให้ร่มเงาลดอุณหภูมิได้ชัดเจน ต่างจากต้นกล้าที่ต้องใช้เวลาหลายปีจึงจะให้ผลความเย็นเต็มที่', d: 2 },
    { i: 'SX56-INF-13', f: 'rc.inference', s: 'A university cafeteria listed carbon footprints beside calories on its menu; vegetarian dishes saw an 18% jump in orders while total meal sales stayed steady.', p: 'What can be inferred?', o: [
      'Meat dishes were removed from the menu completely',
      'Students ate 18% fewer meals during that semester',
      'Some students shifted their food choices when given environmental information',
      'Vegetarian dishes were cheaper than every other menu item'
    ], a: 2, h: 'ยอดขายรวมเท่าเดิม แต่มังสวิรัติโตขึ้น 18% หลังติดป้ายคาร์บอน', w: 'ยอดขายรวมไม่ลดแต่สัดส่วนอาหารมังสวิรัติเพิ่มขึ้น แสดงว่านักศึกษาบางส่วนเปลี่ยนตัวเลือกอาหารเมื่อได้รับข้อมูลสิ่งแวดล้อม', d: 2 },
    { i: 'SX56-INF-14', f: 'rc.inference', s: 'Three neighbours who shared a single lawnmower spent less on repairs over five years than households that owned separate machines.', p: 'What is implied?', o: [
      'Shared lawnmowers never break down regardless of use',
      'Neighbours cut their grass only once every five years',
      'Individual owners bought the most expensive brand available',
      'Pooling equipment can reduce maintenance costs per household'
    ], a: 3, h: 'ใช้ร่วมกัน 3 บ้าน -> ค่าซ่อมเฉลี่ยต่อบ้านถูกกว่าซื้อแยก', w: 'การแบ่งปันเครื่องมือที่ไม่ได้ใช้ทุกวันช่วยกระจายและลดภาระค่าซ่อมบำรุงต่อครัวเรือน', d: 2 },
    { i: 'SX56-INF-15', f: 'rc.inference', s: 'A podcast switched from 70-minute episodes to 20-minute episodes; listeners who finished each episode jumped from 31% to 82%.', p: 'What can be inferred about the audience?', o: [
      'Many listeners preferred shorter episodes that fit easily into their routines',
      'The podcast lost half of its total subscribers after shortening episodes',
      'Listeners stopped playing audio on mobile phones',
      'Seventy-minute podcasts are banned on streaming platforms'
    ], a: 0, h: 'ลดความยาวจาก 70 เหลือ 20 นาที -> อัตราฟังจบพุ่งจาก 31% เป็น 82%', w: 'อัตราการฟังจบที่พุ่งสูงขึ้นมากบ่งชี้ว่าผู้ฟังจำนวนมากสะดวกและเหมาะกับตอนที่กระชับมากกว่า', d: 1 },
    { i: 'SX56-INF-16', f: 'rc.inference', s: 'When a clinic sent text reminders in plain language instead of medical jargon, missed appointments dropped from 19% to 6%.', p: 'What does this imply?', o: [
      'Patients preferred receiving paper letters over text messages',
      'Complex wording had previously caused confusion about appointment details',
      'Doctors began working fewer hours per week',
      'Text messages are cheaper than telephone calls'
    ], a: 1, h: 'เปลี่ยนศัพท์แพทย์เป็นภาษาธรรมดา -> คนผิดนัดลดจาก 19% เหลือ 6%', w: 'การลดศัพท์เฉพาะทางทำให้ผู้ป่วยเข้าใจเวลานัดและขั้นตอนชัดเจนขึ้น จึงผิดนัดลดลงอย่างมาก', d: 1 },
    { i: 'SX56-INF-17', f: 'rc.inference', s: 'A night market introduced reusable bowls with a quick wash station; vendors initially feared queues would slow down, yet average checkout times changed by less than five seconds.', p: 'What can be inferred?', o: [
      'Vendors refused to cooperate with the reusable bowl programme',
      'Customers avoided stalls that offered reusable bowls',
      'The vendors’ worry about major service delays did not materialise',
      'Reusable bowls made checkout twice as fast as paper bowls'
    ], a: 2, h: 'พ่อค้าแม่ค้ากังวลว่าจะช้า แต่เวลาจริงเปลี่ยนไม่ถึง 5 วินาที', w: 'เวลาชำระเงินที่แทบไม่เปลี่ยนแปลงแสดงว่าความกังวลเรื่องคิวช้าไม่เกิดขึ้นจริง', d: 2 },
    { i: 'SX56-INF-18', f: 'rc.inference', s: 'Even though the smartphone camera boasts higher megapixels than last year’s model, reviewers noted that low-light photos look grainier due to a smaller sensor.', p: 'What can be inferred?', o: [
      'Reviewers did not test the phone outdoors in daylight',
      'Last year’s phone had a higher megapixel count',
      'Low-light photography is no longer important to buyers',
      'Megapixel count alone does not guarantee better image quality'
    ], a: 3, h: 'พิกเซลสูงขึ้นแต่ภาพกลางคืนแตกเพราะเซนเซอร์เล็กลง', w: 'การที่พิกเซลสูงกว่าแต่ภาพแสงน้อยแย่ลงชี้ว่าจำนวนเมกะพิกเซลอย่างเดียวไม่ได้เป็นตัวตัดสินคุณภาพภาพทั้งหมด', d: 2 },

    /* --- rc.reference (+13 -> total 20) --- */
    { i: 'SX56-REF-01', f: 'rc.reference', s: 'The municipal pool renovated its locker rooms and installed solar water heaters. Visitors praised the warm showers, noting that they made winter mornings far more pleasant.', p: 'In the second sentence, the word “they” refers to …', o: ['the warm showers', 'the locker rooms', 'the visitors', 'winter mornings'], a: 0, h: 'ดูสิ่งที่ทำให้เช้าหน้าหนาวน่าอภิรมย์ขึ้น (พหูพจน์)', w: 'they แทน the warm showers ซึ่งเป็นคำนามพหูพจน์ที่เพิ่งถูกกล่าวถึงและเป็นเหตุให้เช้าหน้าหนาวน่าใช้บริการขึ้น', d: 1 },
    { i: 'SX56-REF-02', f: 'rc.reference', s: 'Local farmers replaced chemical sprays with owl boxes to control field mice. The birds settled in quickly, and their presence cut crop damage by a third.', p: 'The phrase “The birds” refers to …', o: ['field mice', 'the owls attracted by the boxes', 'local farmers', 'chemical sprays'], a: 1, h: 'สัตว์ปีกที่เข้ามาอาศัยในกล่องเพื่อจับหนูนาคือตัวไหน', w: 'The birds แทนเหล่านกฮูก (owls) ที่เข้ามาอาศัยใน owl boxes เพื่อช่วยกำจัดหนูนา', d: 1 },
    { i: 'SX56-REF-03', f: 'rc.reference', s: 'Students must submit both a written draft and a two-minute video summary. The former accounts for sixty per cent of the project grade.', p: 'What does “The former” refer to?', o: ['the project grade', 'the two-minute video summary', 'the written draft', 'the students'], a: 2, h: 'the former = สิ่งแรกที่เอ่ยถึงจากคู่สองอย่าง', w: 'เมื่อกล่าวถึงสองสิ่ง (a written draft และ a two-minute video summary) คำว่า the former ย่อมหมายถึงสิ่งแรกคือ the written draft', d: 2 },
    { i: 'SX56-REF-04', f: 'rc.reference', s: 'Although the hostel offers free bicycles and luggage storage, only the latter is available after 10 p.m.', p: 'What does “the latter” refer to?', o: ['the hostel', 'free bicycles', '10 p.m.', 'luggage storage'], a: 3, h: 'the latter = สิ่งหลังที่เอ่ยถึงจากคู่สองอย่าง', w: 'the latter หมายถึงสิ่งหลังในคู่สองอย่างที่เพิ่งกล่าว คือ luggage storage (บริการฝากกระเป๋า)', d: 2 },
    { i: 'SX56-REF-05', f: 'rc.reference', s: 'Coastal mangroves trap silt before it reaches coral reefs. Without this natural barrier, delicate marine habitats would suffocate under muddy runoff.', p: 'What does “this natural barrier” refer to?', o: ['coastal mangroves', 'coral reefs', 'muddy runoff', 'marine habitats'], a: 0, h: 'สิ่งใดที่ทำหน้าที่ดักตะกอนก่อนไหลลงแนวปะการัง', w: 'this natural barrier อ้างถึง coastal mangroves (ป่าชายเลน) ที่ช่วยดักตะกอนตามธรรมชาติ', d: 2 },
    { i: 'SX56-REF-06', f: 'rc.reference', s: 'The festival banned single-use plastic bottles and placed refill stations near every stage. Many attendees brought metal flasks so they could use them throughout the weekend.', p: 'In the second sentence, the word “them” refers to …', o: ['single-use plastic bottles', 'the refill stations', 'many attendees', 'the stages'], a: 1, h: 'ผู้เข้าร่วมพกกระบอกน้ำมาเพื่อใช้ ___ ตลอดสุดสัปดาห์', w: 'them แทน refill stations (จุดเติมน้ำ) ที่ผู้ชมสามารถแวะเติมกระบอกน้ำได้ตลอดงาน', d: 2 },
    { i: 'SX56-REF-07', f: 'rc.reference', s: 'Several commuters complained about broken escalators at the central station. Management promised to repair them before Monday’s rush hour.', p: 'What does “them” refer to?', o: ['several commuters', 'Monday’s rush hour', 'the broken escalators', 'station management'], a: 2, h: 'repair + กรรม (สิ่งที่เสียและต้องซ่อม)', w: 'กริยา repair (ซ่อมแซม) ต้องรับกรรมที่เป็นสิ่งของที่ชำรุด คือ the broken escalators', d: 1 },
    { i: 'SX56-REF-08', f: 'rc.reference', s: 'Dr. Suda compared handmade clay pots with factory-moulded ones and found that the handmade vessels cooled drinking water faster.', p: 'The word “ones” refers to …', o: ['dr. Suda’s notes', 'drinking water', 'handmade vessels', 'clay pots'], a: 3, h: 'ones ใช้แทนคำนามนับได้พหูพจน์เพื่อไม่ให้เขียนซ้ำ', w: 'ones แทน clay pots เพื่อเลี่ยงการเขียนคำว่า clay pots ซ้ำเป็น factory-moulded clay pots', d: 1 },
    { i: 'SX56-REF-09', f: 'rc.reference', s: 'The choir rehearsed in the old hall until the roof began leaking. Moving to the community centre solved that problem immediately.', p: 'What does “that problem” refer to?', o: ['the leaking roof in the old hall', 'rehearsing too late at night', 'a shortage of choir members', 'noise complaints from neighbours'], a: 0, h: 'ย้ายสถานที่แล้วแก้ปัญหาอะไรทันที', w: 'that problem อ้างถึงปัญหาหลังคารั่วในหอประชุมเก่า (the roof began leaking)', d: 1 },
    { i: 'SX56-REF-10', f: 'rc.reference', s: 'When the train paused outside Chiang Mai, passengers looked out at mist-covered hills. Few of them expected the view to clear within minutes.', p: 'The word “them” refers to …', o: ['mist-covered hills', 'the passengers', 'a few minutes', 'train conductors'], a: 1, h: 'ใครที่ไม่ได้คาดหวังว่าหมอกจะจางในไม่กี่นาที', w: 'Few of them หมายถึงผู้โดยสารส่วนน้อย (the passengers) ที่คาดว่าหมอกจะจางอย่างรวดเร็ว', d: 1 },
    { i: 'SX56-REF-11', f: 'rc.reference', s: 'Coffee growers in the highlands now dry beans on raised bamboo beds instead of concrete patios. This method allows air to circulate underneath and prevents mould.', p: 'What does “This method” refer to?', o: ['growing coffee on concrete patios', 'circulating air inside storage rooms', 'drying beans on raised bamboo beds', 'preventing highland rainfall'], a: 2, h: 'วิธีการใดที่ช่วยให้อากาศไหลเวียนด้านล่างเมล็ดกาแฟ', w: 'This method อ้างถึงการตากเมล็ดกาแฟบนแคร่ไม้ไผ่ยกพื้น (dry beans on raised bamboo beds)', d: 2 },
    { i: 'SX56-REF-12', f: 'rc.reference', s: 'The internship requires strong writing skills and punctuality, both of which are assessed during the first week.', p: 'The word “which” refers to …', o: ['the internship programme', 'the first week', 'company supervisors', 'strong writing skills and punctuality'], a: 3, h: 'both of which แทนสองสิ่งที่เพิ่งกล่าวถึง', w: 'both of which แทนคุณสมบัติสองประการ คือ strong writing skills and punctuality', d: 2 },
    { i: 'SX56-REF-13', f: 'rc.reference', s: 'Volunteers cleared fallen branches from the hiking trail after the storm, making it safe for weekend families again.', p: 'In this sentence, the word “it” refers to …', o: ['the hiking trail', 'the storm', 'a fallen branch', 'the weekend'], a: 0, h: 'เคลียร์กิ่งไม้ออกเพื่อให้ ___ ปลอดภัยอีกครั้ง', w: 'it แทน the hiking trail (เส้นทางเดินป่า) ที่กลับมาปลอดภัยสำหรับครอบครัว', d: 1 },

    /* --- rc.paraphrase (+13 -> total 20) --- */
    { i: 'SX56-PRA-01', f: 'rc.paraphrase', s: '“Entry is free, though donations toward trail upkeep are warmly appreciated.”', p: 'Which sentence best restates this notice?', o: [
      'Visitors do not have to pay to enter, but voluntary contributions are welcome.',
      'Visitors must donate money before walking along the trail.',
      'The trail is closed for upkeep until enough donations arrive.',
      'Only donors are allowed to enter the park for free.'
    ], a: 0, h: 'free + donations warmly appreciated = เข้าฟรี บริจาคตามสมัครใจ', w: 'Entry is free (ไม่ต้องเสียค่าเข้า) และ donations are warmly appreciated (ยินดีรับเงินบริจาคตามสมัครใจ)', d: 1 },
    { i: 'SX56-PRA-02', f: 'rc.paraphrase', s: '“Rarely have ticket sales for a student play sold out within a single afternoon.”', p: 'Which sentence has the closest meaning?', o: [
      'Student plays never sell tickets in the afternoon.',
      'It is very unusual for tickets to a student play to sell out so quickly.',
      'Tickets for the student play are still available this afternoon.',
      'Few students bought tickets for the afternoon performance.'
    ], a: 1, h: 'Rarely = นานๆ ครั้ง / แทบไม่เคย', w: 'ประโยคเน้นว่าแทบไม่เคยเกิดขึ้นมาก่อนที่บัตรละครนักศึกษาจะขายหมดภายในบ่ายเดียว', d: 2 },
    { i: 'SX56-PRA-03', f: 'rc.paraphrase', s: '“The bridge will remain open to cyclists while motorists are diverted via River Road.”', p: 'What does this announcement mean?', o: [
      'Neither cyclists nor car drivers may cross the bridge.',
      'Cyclists must follow motorists along River Road.',
      'People on bicycles can still cross the bridge, but cars must take another route.',
      'River Road is temporarily closed to all cyclists.'
    ], a: 2, h: 'open to cyclists / motorists diverted = จักรยานข้ามได้ รถยนต์ต้องอ้อม', w: 'จักรยานยังใช้สะพานได้ตามปกติ ส่วนรถยนต์ต้องเบี่ยงไปใช้เส้นทาง River Road', d: 1 },
    { i: 'SX56-PRA-04', f: 'rc.paraphrase', s: '“Had we checked the weather forecast earlier, we would have brought raincoats.”', p: 'Which statement expresses the same idea?', o: [
      'We checked the forecast early and remembered our raincoats.',
      'We are checking the forecast now so we can buy raincoats.',
      'Even though we checked the forecast, it did not rain.',
      'We did not check the forecast in time, so we left our raincoats behind.'
    ], a: 3, h: 'Conditional Type 3 (เรื่องตรงข้ามความจริงในอดีต)', w: 'โครงสร้าง Had we checked..., we would have brought... สื่อว่าในอดีตไม่ได้เช็กพยากรณ์อากาศ จึงไม่ได้เอาเสื้อกันฝนมา', d: 2 },
    { i: 'SX56-PRA-05', f: 'rc.paraphrase', s: '“The new timetable cuts waiting times in half without adding extra trains.”', p: 'Which option best paraphrases this sentence?', o: [
      'Passengers wait half as long even though the same number of trains is used.',
      'Twice as many trains were purchased to shorten waiting times.',
      'Waiting times doubled because fewer trains are running.',
      'Half of the trains were removed under the new timetable.'
    ], a: 0, h: 'cuts in half = ลดลงครึ่งหนึ่ง / without adding = ไม่เพิ่มขบวน', w: 'เวลารอเหลือครึ่งหนึ่งโดยใช้จำนวนขบวนรถเท่าเดิม', d: 1 },
    { i: 'SX56-PRA-06', f: 'rc.paraphrase', s: '“Applicants need not submit paper copies once the online form has been uploaded.”', p: 'What does this instruction mean?', o: [
      'Applicants must mail paper copies after uploading the form.',
      'Paper copies are unnecessary after the online submission is complete.',
      'The online form cannot be uploaded without a paper copy.',
      'Only paper applications will be accepted this year.'
    ], a: 1, h: 'need not = ไม่จำเป็นต้อง', w: 'need not submit แปลว่าไม่จำเป็นต้องส่งสำเนากระดาษเมื่ออัปโหลดออนไลน์แล้ว', d: 2 },
    { i: 'SX56-PRA-07', f: 'rc.paraphrase', s: '“Far from solving the parking shortage, the wider driveway actually attracted more cars.”', p: 'Which sentence matches this meaning?', o: [
      'The wider driveway completely solved the parking problem.',
      'Drivers avoided the parking lot after the driveway was widened.',
      'Instead of easing the shortage, widening the driveway made parking demand worse.',
      'Parking spaces were moved far away from the main driveway.'
    ], a: 2, h: 'Far from + V-ing = แทนที่จะ... กลับกลายเป็น...', w: 'Far from solving สื่อความขัดแย้งอย่างแรงว่าไม่ได้ช่วยแก้ปัญหาเลย หนำซ้ำยังดึงดูดรถเข้ามาเพิ่ม', d: 2 },
    { i: 'SX56-PRA-08', f: 'rc.paraphrase', s: '“No sooner had the workshop ended than participants began asking for a follow-up session.”', p: 'What does this sentence tell us?', o: [
      'Participants cancelled the workshop before it finished.',
      'The follow-up session started before the first workshop ended.',
      'Participants waited several weeks before giving feedback.',
      'As soon as the workshop finished, attendees immediately requested another one.'
    ], a: 3, h: 'No sooner ... than ... = ทันทีที่...ก็...', w: 'No sooner had X than Y มีความหมายเหมือน As soon as X, Y (พอจบปุ๊บก็ขอให้จัดต่อทันที)', d: 2 },
    { i: 'SX56-PRA-09', f: 'rc.paraphrase', s: '“The warranty covers manufacturing defects rather than accidental drops.”', p: 'Which sentence best restates this policy?', o: [
      'Faults from the factory are covered, but damage from dropping the item is not.',
      'Both factory faults and accidental drops are repaired free of charge.',
      'The warranty only applies if the item is dropped accidentally.',
      'Manufacturing defects are excluded from the warranty.'
    ], a: 0, h: 'A rather than B = คุ้มครอง A ไม่ใช่ B', w: 'การรับประกันครอบคลุมความบกพร่องจากการผลิต ไม่ครอบคลุมการทำตกหล่นโดยอุบัติเหตุ', d: 1 },
    { i: 'SX56-PRA-10', f: 'rc.paraphrase', s: '“Only students with a valid lab pass may handle the microscope unsupervised.”', p: 'Which statement has the same meaning?', o: [
      'Every student is free to use the microscope without supervision.',
      'Students without a valid lab pass must be supervised when using the microscope.',
      'Lab passes are no longer required in the science building.',
      'Microscopes may never be used by students, even with a pass.'
    ], a: 1, h: 'Only X may do Y = คนที่ไม่มี X ทำ Y ไม่ได้ (ต้องมีคนดูแล)', w: 'เฉพาะผู้มีบัตรผ่านห้องแล็บที่ใช้งานตามลำพังได้ ดังนั้นผู้ที่ไม่มีบัตรต้องมีผู้ดูแล', d: 2 },
    { i: 'SX56-PRA-11', f: 'rc.paraphrase', s: '“The bakery’s profits dipped slightly, yet customer loyalty remained remarkably steady.”', p: 'Which sentence best restates this?', o: [
      'Profits fell sharply because loyal customers stopped visiting.',
      'The bakery raised prices to keep its profits steady.',
      'Although earnings slipped a little, regular buyers continued to support the shop.',
      'Customer loyalty dropped at the same rate as profits.'
    ], a: 2, h: 'dipped slightly = ลดลงเล็กน้อย / remained steady = ยังมั่นคง', w: 'กำไรลดลงเล็กน้อยแต่ฐานลูกค้าประจำยังคงเหนียวแน่น', d: 1 },
    { i: 'SX56-PRA-12', f: 'rc.paraphrase', s: '“Weather permitting, the stargazing club will meet on the rooftop at eight.”', p: 'What does this sentence mean?', o: [
      'The club meets on the rooftop regardless of rain or clouds.',
      'The rooftop is closed whenever the weather is clear.',
      'Members must check the roof before eight in the morning.',
      'The rooftop gathering will take place at eight if the weather is suitable.'
    ], a: 3, h: 'Weather permitting = ถ้าสภาพอากาศเอื้ออำนวย', w: 'Weather permitting เป็นวลีเงื่อนไข หมายถึง หากอากาศดี/เอื้ออำนวย กิจกรรมจะจัดขึ้นตามนัด', d: 2 },
    { i: 'SX56-PRA-13', f: 'rc.paraphrase', s: '“The guide spoke so softly that tourists at the back could barely make out his stories.”', p: 'Which option has the closest meaning?', o: [
      'Because the guide’s voice was very quiet, people at the rear struggled to hear him.',
      'The guide invented stories that tourists at the back did not believe.',
      'Tourists at the front asked the guide to speak more quietly.',
      'Everyone on the tour heard the guide’s stories clearly.'
    ], a: 0, h: 'barely make out = แทบจะฟังไม่ออก/จับความไม่ได้', w: 'make out ในบริบทนี้แปลว่าฟังออก/เข้าใจ การพูดเบาเกินไปทำให้คนข้างหลังแทบไม่ได้ยิน', d: 1 },

    /* --- tc.gerund-inf (+10 -> total 20) --- */
    { i: 'SX56-GI-01', f: 'tc.gerund-inf', s: 'After two hours of practice, the team avoided ___ the same defensive mistake again.', o: ['making', 'to make', 'make', 'made'], a: 0, h: 'avoid + V-ing (Gerund เสมอ)', w: 'กริยา avoid ต้องตามด้วย Gerund (V-ing) เสมอ → avoided making', d: 1 },
    { i: 'SX56-GI-02', f: 'tc.gerund-inf', s: 'The committee agreed ___ the scholarship deadline by one week for rural applicants.', o: ['extending', 'to extend', 'extend', 'extended'], a: 1, h: 'agree + to V1 (Infinitive)', w: 'กริยา agree ตามด้วย to-infinitive → agreed to extend', d: 1 },
    { i: 'SX56-GI-03', f: 'tc.gerund-inf', s: 'She is looking forward to ___ her architecture portfolio at the national showcase.', o: ['present', 'presented', 'presenting', 'presentation'], a: 2, h: 'look forward to + V-ing (to เป็นบุพบท!)', w: 'สำนวน look forward to มี to เป็นบุพบท จึงต้องตามด้วยคำนามหรือ V-ing → looking forward to presenting', d: 2 },
    { i: 'SX56-GI-04', f: 'tc.gerund-inf', s: 'The coach made every runner ___ ten minutes of stretching before leaving the track.', o: ['doing', 'to do', 'done', 'do'], a: 3, h: 'make + someone + V1 (Bare Infinitive)', w: 'Causative verb make ในรูป Active ใช้โครงสร้าง make + กรรม + V1 ไม่ใส่ to → made every runner do', d: 2 },
    { i: 'SX56-GI-05', f: 'tc.gerund-inf', s: 'Would you mind ___ the air conditioner slightly? The seminar room feels chilly.', o: ['turning down', 'to turn down', 'turn down', 'turned down'], a: 0, h: 'Would you mind + V-ing', w: 'กริยา mind (รังเกียจไหมถ้า...) ตามด้วย V-ing เสมอ → mind turning down', d: 1 },
    { i: 'SX56-GI-06', f: 'tc.gerund-inf', s: 'We stopped ___ a quick map check because the trail split into three unmarked paths.', o: ['doing', 'to do', 'done', 'did'], a: 1, h: 'stop + to V1 = หยุด(เดิน)เพื่อทำอีกอย่าง / stop + V-ing = เลิกทำ', w: 'บริบทคือหยุดเดินเพื่อตรวจแผนที่ (บอกจุดประสงค์) จึงใช้ stop + to V1 → stopped to do', d: 2 },
    { i: 'SX56-GI-07', f: 'tc.gerund-inf', s: 'It is not worth ___ an extra fee for priority boarding on a forty-minute flight.', o: ['to pay', 'pay', 'paying', 'paid'], a: 2, h: 'be worth + V-ing', w: 'สำนวน be (not) worth ตามด้วย V-ing เสมอ → not worth paying', d: 2 },
    { i: 'SX56-GI-08', f: 'tc.gerund-inf', s: 'The librarian reminded visitors ___ their student ID cards before entering the archive.', o: ['showing', 'show', 'shown', 'to show'], a: 3, h: 'remind + someone + to V1', w: 'โครงสร้าง remind + คน + to V1 (เตือนให้ทำอะไร) → reminded visitors to show', d: 1 },
    { i: 'SX56-GI-09', f: 'tc.gerund-inf', s: 'He regretted ___ his notes behind, as the open-book quiz tested specific dates.', o: ['leaving', 'to leave', 'leave', 'left'], a: 0, h: 'regret + V-ing = เสียใจกับสิ่งที่ทำลงไปแล้วในอดีต', w: 'regret + V-ing ใช้แสดงความเสียใจต่อการกระทำที่เกิดไปแล้ว (ลืมสมุดไว้ที่บ้าน) ส่วน regret to V1 ใช้แจ้งข่าวร้าย', d: 2 },
    { i: 'SX56-GI-10', f: 'tc.gerund-inf', s: 'The startup expects ___ its carbon-neutral packaging line early next quarter.', o: ['launching', 'to launch', 'launch', 'launched'], a: 1, h: 'expect + to V1', w: 'กริยา expect ตามด้วย to-infinitive → expects to launch', d: 1 },

    /* --- qr.suggest (+13 -> total 20) --- */
    { i: 'SX56-QRS-01', f: 'qr.suggest', s: '', p: 'Your classmate says: “My laptop keeps freezing right before our group presentation.” What is the most helpful suggestion?', o: [
      'Why don’t we copy the slides onto a flash drive as a backup right now?',
      'You should buy a brand-new laptop during the presentation.',
      'Freezing laptops are really common in cold rooms.',
      'I never have that problem with my computer.'
    ], a: 0, h: 'เลือกข้อเสนอแนะที่แก้ปัญหาเฉพาะหน้าได้จริงและสุภาพ', w: 'Why don’t we...? เป็นสำนวนเสนอทางออกที่สุภาพและแก้ปัญหาได้ทันทีก่อนพรีเซนต์', d: 1, cat: 'qr' },
    { i: 'SX56-QRS-02', f: 'qr.suggest', s: '', p: 'A friend asks: “We have two hours before our train leaves. Any ideas?” What is the best response?', o: [
      'Trains usually depart from platform four.',
      'How about grabbing some lunch at the café across the street?',
      'You shouldn’t have arrived at the station so early.',
      'Two hours is exactly one hundred and twenty minutes.'
    ], a: 1, h: 'How about + V-ing? ใช้ชวนหรือเสนอไอเดียอย่างเป็นกันเอง', w: 'How about grabbing...? ตอบรับคำขอไอเดียได้อย่างตรงจุดและเป็นธรรมชาติ', d: 1, cat: 'qr' },
    { i: 'SX56-QRS-03', f: 'qr.suggest', s: '', p: 'Your colleague says: “I can’t focus on this report with all the construction noise outside.” What should you suggest?', o: [
      'Tell the builders to stop working for the rest of the month.',
      'Reports are always easier to write at midnight.',
      'Why not book one of the quiet study booths on the fourth floor?',
      'I enjoy listening to loud drills while I work.'
    ], a: 2, h: 'Why not + V1? เป็นการเสนอแนะทางเลือกที่ทำได้จริง', w: 'Why not book...? เสนอวิธีแก้ปัญหาที่ทำได้จริงในที่ทำงาน/สถานศึกษา', d: 1, cat: 'qr' },
    { i: 'SX56-QRS-04', f: 'qr.suggest', s: '', p: 'Your sister says: “I keep forgetting new English vocabulary a day after I study it.” What is the best advice?', o: [
      'Stop studying vocabulary altogether until exam week.',
      'Just read the dictionary from page one to the end once.',
      'English words are impossible for anyone to remember.',
      'Have you tried reviewing them in short flashcards over several days?'
    ], a: 3, h: 'Have you tried + V-ing? ใช้แนะนำวิธีแก้ปัญหาอย่างนุ่มนวล', w: 'Have you tried reviewing...? เป็นสำนวนให้คำแนะนำที่สุภาพและมีประโยชน์จริงตามหลัก Spaced Repetition', d: 1, cat: 'qr' },
    { i: 'SX56-QRS-05', f: 'qr.suggest', s: '', p: 'A teammate says: “Our survey only has twelve responses so far, and the deadline is Friday.” What is the best suggestion?', o: [
      'Let’s share the QR code in the student club chats after class today.',
      'Twelve responses are probably enough for a national study.',
      'Maybe we should delete the survey and start a new topic.',
      'Friday is my favourite day of the week.'
    ], a: 0, h: 'Let’s + V1 ใช้ชวนลงมือแก้ปัญหาร่วมกันในทีม', w: 'Let’s share... เป็นข้อเสนอเชิงรุกที่ช่วยเพิ่มจำนวนผู้ตอบแบบสอบถามได้ทันเส้นตาย', d: 1, cat: 'qr' },
    { i: 'SX56-QRS-06', f: 'qr.suggest', s: '', p: 'A tourist asks: “It’s pouring outside, so we can’t visit the open-air market. What else could we do?” How should you respond?', o: [
      'Rainy season normally lasts until October.',
      'You might want to check out the national museum nearby—it’s indoors and air-conditioned.',
      'You should have checked the weather before flying here.',
      'Open-air markets are much livelier when it is sunny.'
    ], a: 1, h: 'You might want to + V1 เป็นวิธีแนะนำนักท่องเที่ยวอย่างสุภาพ', w: 'You might want to check out... เสนอทางเลือกในร่มที่เหมาะกับสภาพอากาศฝนตกได้อย่างสุภาพ', d: 1, cat: 'qr' },
    { i: 'SX56-QRS-07', f: 'qr.suggest', s: '', p: 'Your study partner says: “I always run out of time on the Reading section.” What is the most practical suggestion?', o: [
      'Try reading every single word aloud twice.',
      'Skip the Reading section completely on exam day.',
      'You could skim the questions first so you know what details to look for.',
      'Reading passages are supposed to be very long.'
    ], a: 2, h: 'You could + V1 ใช้เสนอเทคนิคอย่างสุภาพ', w: 'You could skim... เสนอเทคนิคการทำข้อสอบที่ช่วยแก้ปัญหาทำไม่ทันได้ตรงจุด', d: 1, cat: 'qr' },
    { i: 'SX56-QRS-08', f: 'qr.suggest', s: '', p: 'Your manager asks: “Our client from Tokyo is vegetarian. Where should we host tomorrow’s lunch?” What is the best suggestion?', o: [
      'Steakhouses are always impressive for business guests.',
      'Let’s skip lunch and hold a three-hour meeting instead.',
      'I have never visited Tokyo myself.',
      'I’d recommend Green Leaf Bistro—they have an excellent plant-based set menu.'
    ], a: 3, h: 'I’d recommend + N/V-ing เหมาะกับบริบททางการ/ที่ทำงาน', w: 'I’d recommend... เป็นสำนวนแนะนำอย่างมืออาชีพและตรงเงื่อนไขอาหารมังสวิรัติ', d: 1, cat: 'qr' },
    { i: 'SX56-QRS-09', f: 'qr.suggest', s: '', p: 'A friend says: “My suitcase is three kilos over the airline limit!” What is the best suggestion?', o: [
      'Why don’t you move your heaviest jacket and books into your carry-on bag?',
      'Just leave your suitcase at home and buy new clothes.',
      'Airlines are much stricter than they used to be.',
      'Three kilos doesn’t sound very heavy to me.'
    ], a: 0, h: 'เสนอทางออกเฉพาะหน้าที่สนามบินได้จริง', w: 'Why don’t you move...? ช่วยลดน้ำหนักกระเป๋าโหลดได้ทันทีโดยไม่เสียค่าปรับ', d: 1, cat: 'qr' },
    { i: 'SX56-QRS-10', f: 'qr.suggest', s: '', p: 'Your roommate says: “Our electricity bill doubled this month.” What is the most constructive suggestion?', o: [
      'We should complain to the neighbours about their lights.',
      'What if we set the air-con timer to turn off two hours before we wake up?',
      'Electricity prices go up everywhere every year.',
      'I prefer paying bills in cash rather than online.'
    ], a: 1, h: 'What if we + V1? ใช้เสนอแนวทางลองปรับพฤติกรรมร่วมกัน', w: 'What if we set...? เสนอวิธีประหยัดไฟที่ทำได้จริงและไม่กล่าวโทษอีกฝ่าย', d: 1, cat: 'qr' },
    { i: 'SX56-QRS-11', f: 'qr.suggest', s: '', p: 'Your classmate says: “I’m nervous about speaking English in tomorrow’s interview.” What should you suggest?', o: [
      'Interviews are always stressful, so don’t worry about preparing.',
      'Just memorise one paragraph and repeat it for every question.',
      'Shall we do a quick ten-minute mock interview together after lunch?',
      'You shouldn’t have applied for an English-speaking role.'
    ], a: 2, h: 'Shall we + V1? ใช้เสนอความช่วยเหลือ/ชวนซ้อมด้วยกันอย่างอบอุ่น', w: 'Shall we do...? ช่วยลดความประหม่าด้วยการชวนซ้อมสัมภาษณ์จริงอย่างเป็นมิตร', d: 1, cat: 'qr' },
    { i: 'SX56-QRS-12', f: 'qr.suggest', s: '', p: 'A club member says: “Few freshmen know about our photography exhibition next week.” What is the best suggestion?', o: [
      'Freshmen are usually too busy to care about clubs.',
      'Let’s cancel the exhibition right away.',
      'Photography requires a very expensive camera.',
      'It might help to put up colourful posters near the canteen and post a short reel.'
    ], a: 3, h: 'It might help to + V1 เป็นวิธีเสนอไอเดียที่สุภาพและเปิดกว้าง', w: 'It might help to... เสนอช่องทางประชาสัมพันธ์ที่เข้าถึงนักศึกษาปีหนึ่งได้จริง', d: 2, cat: 'qr' },
    { i: 'SX56-QRS-13', f: 'qr.suggest', s: '', p: 'A coworker says: “This spreadsheet has over two thousand rows and I’m losing track of the totals.” What is the best suggestion?', o: [
      'Why not add a filter and a summary row at the top so the totals update automatically?',
      'Try printing all two thousand rows and counting them with a pen.',
      'Spreadsheets are definitely harder than slide decks.',
      'You should work through the night until it’s done.'
    ], a: 0, h: 'เลือกคำแนะนำที่ใช้ได้จริงในบริบทงานออฟฟิศ', w: 'Why not add a filter...? เป็นคำแนะนำที่แก้ปัญหาตรงจุดและประหยัดเวลา', d: 1, cat: 'qr' },

    /* --- qr.opinion (+7 -> total 20) --- */
    { i: 'SX56-QRO-01', f: 'qr.opinion', s: '', p: 'Someone asks: “What do you think of the school’s new four-day exam timetable?” Which reply expresses a balanced opinion?', o: [
      'The exam hall is on the third floor.',
      'Overall it’s a good move, though having two heavy subjects on Tuesday feels tough.',
      'I never take exams on Tuesdays.',
      'Timetables are printed every semester.'
    ], a: 1, h: 'คำถามขอความเห็น (What do you think of...) ควรตอบมุมมองพร้อมเหตุผล', w: 'Overall it’s a good move, though... แสดงความเห็นอย่างสมดุลทั้งข้อดีและจุดที่ยังหนัก', d: 1, cat: 'qr' },
    { i: 'SX56-QRO-02', f: 'qr.opinion', s: '', p: 'Your friend says: “Don’t you think group projects are fairer when everyone rates each other’s contribution?” How do you politely disagree?', o: [
      'That’s a terrible idea and you know nothing about teamwork.',
      'Group projects are due next Monday.',
      'I see your point, but peer ratings can sometimes turn into a popularity contest.',
      'Yes, I completely disagree with your agreement.'
    ], a: 2, h: 'การเห็นต่างอย่างสุภาพมักเริ่มด้วย I see your point, but...', w: 'I see your point, but... แสดงการรับฟังก่อนเสนอข้อกังวลอย่างสุภาพตามมารยาทภาษาอังกฤษ', d: 2, cat: 'qr' },
    { i: 'SX56-QRO-03', f: 'qr.opinion', s: '', p: 'A colleague asks: “How do you feel about switching our weekly check-in to asynchronous chat updates?” What is the clearest opinion?', o: [
      'Weekly check-ins happen every Monday at nine.',
      'Chat apps require an internet connection.',
      'I’ve never heard of the word asynchronous.',
      'I’m all for it—it’ll save us an hour a week and leave a written record.'
    ], a: 3, h: 'I’m all for it = เห็นด้วยเต็มที่ (สำนวนยอดฮิตใน TGAT1)', w: 'I’m all for it เป็นสำนวนแสดงความเห็นด้วยอย่างชัดเจนพร้อมให้เหตุผลประกอบ', d: 2, cat: 'qr' },
    { i: 'SX56-QRO-04', f: 'qr.opinion', s: '', p: 'Someone asks: “Do you reckon electric scooters should be allowed on campus walkways?” Which reply expresses polite caution?', o: [
      'Personally, I have mixed feelings—they’re convenient, yet they could be risky in crowded areas.',
      'Scooters are sold in three different colours.',
      'No one walks on campus anymore anyway.',
      'I bought a helmet last Saturday.'
    ], a: 0, h: 'have mixed feelings = รู้สึกก้ำกึ่ง (เห็นทั้งข้อดีและข้อกังวล)', w: 'Personally, I have mixed feelings... ใช้ตอบคำถามความเห็นแบบมีทั้งข้อดีและข้อเสียได้อย่างเป็นธรรมชาติ', d: 2, cat: 'qr' },
    { i: 'SX56-QRO-05', f: 'qr.opinion', s: '', p: 'Your friend says: “In my view, audio books are just as valuable as printed novels.” How do you strongly agree?', o: [
      'Printed novels usually have more than two hundred pages.',
      'I couldn’t agree more—they let you enjoy great stories even while commuting.',
      'I couldn’t care less about what you read.',
      'That depends on whether the library is open.'
    ], a: 1, h: 'I couldn’t agree more = เห็นด้วยอย่างที่สุด (ระวัง! ไม่ใช่ไม่เห็นด้วย)', w: 'I couldn’t agree more เป็นสำนวนฮิตใน TGAT1 ที่แปลว่าเห็นด้วยสุดๆ (ไม่สามารถเห็นด้วยไปมากกว่านี้ได้อีกแล้ว)', d: 2, cat: 'qr' },
    { i: 'SX56-QRO-06', f: 'qr.opinion', s: '', p: 'A classmate asks: “Would you say the mock test was harder than last year’s paper?” What is the most natural opinion?', o: [
      'Last year’s paper had sixty questions.',
      'I sat near the window during the test.',
      'To be honest, the vocabulary felt tougher, though the reading passages were fairly clear.',
      'Mock tests are always held in November.'
    ], a: 2, h: 'To be honest, ... ใช้เปิดความเห็นตรงไปตรงมา', w: 'To be honest... ตอบคำถามเปรียบเทียบความยากได้ตรงประเด็นและให้รายละเอียดชัดเจน', d: 1, cat: 'qr' },
    { i: 'SX56-QRO-07', f: 'qr.opinion', s: '', p: 'Your mentor asks: “From your perspective, what’s the biggest benefit of studying abroad?” Which response fits best?', o: [
      'Airfare to Europe can be quite expensive in summer.',
      'Many universities accept international applications online.',
      'My cousin visited Melbourne two years ago.',
      'As I see it, living independently in another culture builds confidence faster than anything else.'
    ], a: 3, h: 'As I see it = ในมุมมองของฉัน (รับกับ From your perspective)', w: 'As I see it... เป็นสำนวนแสดงทัศนะที่สุภาพและรับกับคำถามเชิงมุมมองได้อย่างลงตัว', d: 1, cat: 'qr' }
  ];

  /* =========================================================================
     3. 80 HIGH-FREQUENCY TGAT1 SYNONYM / WORD-FAMILY / COLLOCATION BOOSTERS
     ========================================================================= */
  var VOCAB_BOOST = [
    { w: 'significant', th: 'สำคัญ / มีนัยสำคัญ', syn: ['substantial', 'considerable', 'notable'], ant: ['minor', 'trivial'], fam: { n: 'significance', v: 'signify', adj: 'significant', adv: 'significantly' }, col: ['significant impact', 'significant increase'] },
    { w: 'reliable', th: 'เชื่อถือได้ / ไว้ใจได้', syn: ['dependable', 'trustworthy', 'consistent'], ant: ['unreliable', 'erratic'], fam: { n: 'reliability', v: 'rely', adj: 'reliable', adv: 'reliably' }, col: ['reliable source', 'reliable service'] },
    { w: 'efficient', th: 'มีประสิทธิภาพ', syn: ['effective', 'productive', 'streamlined'], ant: ['inefficient', 'wasteful'], fam: { n: 'efficiency', v: '—', adj: 'efficient', adv: 'efficiently' }, col: ['energy efficient', 'efficient system'] },
    { w: 'affordable', th: 'ราคาย่อมเยา / จ่ายไหว', syn: ['reasonable', 'economical', 'budget-friendly'], ant: ['costly', 'prohibitive'], fam: { n: 'affordability', v: 'afford', adj: 'affordable', adv: 'affordably' }, col: ['affordable housing', 'affordable fare'] },
    { w: 'reduce', th: 'ลดลง', syn: ['decrease', 'diminish', 'slash'], ant: ['increase', 'expand'], fam: { n: 'reduction', v: 'reduce', adj: 'reduced', adv: '—' }, col: ['reduce waste', 'reduce emissions'] },
    { w: 'maintain', th: 'รักษาไว้ / บำรุงรักษา', syn: ['preserve', 'sustain', 'uphold'], ant: ['neglect', 'abandon'], fam: { n: 'maintenance', v: 'maintain', adj: 'maintainable', adv: '—' }, col: ['maintain balance', 'regular maintenance'] },
    { w: 'essential', th: 'จำเป็นอย่างยิ่ง', syn: ['crucial', 'vital', 'indispensable'], ant: ['optional', 'unnecessary'], fam: { n: 'essence', v: '—', adj: 'essential', adv: 'essentially' }, col: ['essential skill', 'essential role'] },
    { w: 'contribute', th: 'มีส่วนร่วม / ก่อให้เกิด', syn: ['donate', 'add to', 'foster'], ant: ['hinder', 'withhold'], fam: { n: 'contribution', v: 'contribute', adj: 'contributory', adv: '—' }, col: ['contribute to', 'make a contribution'] },
    { w: 'evaluate', th: 'ประเมินผล', syn: ['assess', 'appraise', 'judge'], ant: ['ignore', 'guess'], fam: { n: 'evaluation', v: 'evaluate', adj: 'evaluative', adv: '—' }, col: ['evaluate evidence', 'evaluate performance'] },
    { w: 'implement', th: 'นำไปปฏิบัติจริง', syn: ['execute', 'enforce', 'carry out'], ant: ['cancel', 'postpone'], fam: { n: 'implementation', v: 'implement', adj: 'implemented', adv: '—' }, col: ['implement a policy', 'implement changes'] },
    { w: 'adapt', th: 'ปรับตัว', syn: ['adjust', 'modify', 'accommodate'], ant: ['resist', 'stagnate'], fam: { n: 'adaptation', v: 'adapt', adj: 'adaptable', adv: '—' }, col: ['adapt to change', 'adapt quickly'] },
    { w: 'access', th: 'เข้าถึง', syn: ['reach', 'entry', 'obtain'], ant: ['restriction', 'denial'], fam: { n: 'access', v: 'access', adj: 'accessible', adv: 'accessibly' }, col: ['easy access', 'accessible to everyone'] },
    { w: 'predict', th: 'คาดการณ์ / ทำนาย', syn: ['forecast', 'anticipate', 'foresee'], ant: ['doubt', 'ignore'], fam: { n: 'prediction', v: 'predict', adj: 'predictable', adv: 'predictably' }, col: ['predict trends', 'predict accurately'] },
    { w: 'conserve', th: 'อนุรักษ์ / ประหยัด', syn: ['preserve', 'save', 'protect'], ant: ['waste', 'deplete'], fam: { n: 'conservation', v: 'conserve', adj: 'conservative', adv: 'conservatively' }, col: ['conserve energy', 'wildlife conservation'] },
    { w: 'consume', th: 'บริโภค / ใช้ไป', syn: ['use up', 'devour', 'expend'], ant: ['save', 'produce'], fam: { n: 'consumption', v: 'consume', adj: 'consumable', adv: '—' }, col: ['energy consumption', 'consume less'] },
    { w: 'collaborate', th: 'ร่วมมือกัน', syn: ['cooperate', 'partner', 'team up'], ant: ['compete', 'oppose'], fam: { n: 'collaboration', v: 'collaborate', adj: 'collaborative', adv: 'collaboratively' }, col: ['collaborate with', 'close collaboration'] },
    { w: 'accurate', th: 'แม่นยำ / ถูกต้อง', syn: ['precise', 'exact', 'correct'], ant: ['inaccurate', 'vague'], fam: { n: 'accuracy', v: '—', adj: 'accurate', adv: 'accurately' }, col: ['accurate data', 'high accuracy'] },
    { w: 'flexible', th: 'ยืดหยุ่น', syn: ['adaptable', 'versatile', 'adjustable'], ant: ['rigid', 'inflexible'], fam: { n: 'flexibility', v: 'flex', adj: 'flexible', adv: 'flexibly' }, col: ['flexible schedule', 'flexible hours'] },
    { w: 'sustainable', th: 'ยั่งยืน', syn: ['viable', 'eco-friendly', 'renewable'], ant: ['unsustainable', 'harmful'], fam: { n: 'sustainability', v: 'sustain', adj: 'sustainable', adv: 'sustainably' }, col: ['sustainable development', 'sustainable growth'] },
    { w: 'obvious', th: 'ชัดเจน / เห็นได้ชัด', syn: ['evident', 'apparent', 'clear'], ant: ['obscure', 'subtle'], fam: { n: 'obviousness', v: '—', adj: 'obvious', adv: 'obviously' }, col: ['obvious reason', 'obvious advantage'] },
    { w: 'encourage', th: 'ส่งเสริม / ให้กำลังใจ', syn: ['promote', 'inspire', 'motivate'], ant: ['discourage', 'deter'], fam: { n: 'encouragement', v: 'encourage', adj: 'encouraging', adv: 'encouragingly' }, col: ['encourage participation', 'encouraging results'] },
    { w: 'prevent', th: 'ป้องกัน / ขัดขวาง', syn: ['avert', 'deter', 'hinder'], ant: ['allow', 'cause'], fam: { n: 'prevention', v: 'prevent', adj: 'preventive', adv: 'preventively' }, col: ['prevent accidents', 'prevent from'] },
    { w: 'resolve', th: 'แก้ไขปัญหา / คลี่คลาย', syn: ['settle', 'solve', 'address'], ant: ['worsen', 'complicate'], fam: { n: 'resolution', v: 'resolve', adj: 'resolute', adv: 'resolutely' }, col: ['resolve a conflict', 'resolve an issue'] },
    { w: 'expand', th: 'ขยายออก', syn: ['enlarge', 'broaden', 'extend'], ant: ['shrink', 'contract'], fam: { n: 'expansion', v: 'expand', adj: 'expansive', adv: 'expansively' }, col: ['expand operations', 'rapid expansion'] },
    { w: 'decline', th: 'ลดลง / ปฏิเสธ', syn: ['drop', 'refuse', 'turn down'], ant: ['rise', 'accept'], fam: { n: 'decline', v: 'decline', adj: 'declining', adv: '—' }, col: ['sharp decline', 'politely decline'] },
    { w: 'benefit', th: 'ประโยชน์ / ได้รับประโยชน์', syn: ['advantage', 'gain', 'profit'], ant: ['drawback', 'harm'], fam: { n: 'benefit', v: 'benefit', adj: 'beneficial', adv: 'beneficially' }, col: ['benefit from', 'mutually beneficial'] },
    { w: 'impact', th: 'ผลกระทบ', syn: ['effect', 'influence', 'consequence'], ant: ['cause', 'origin'], fam: { n: 'impact', v: 'impact', adj: 'impactful', adv: '—' }, col: ['environmental impact', 'have an impact on'] },
    { w: 'aware', th: 'ตระหนัก / รู้ตัว', syn: ['conscious', 'mindful', 'informed'], ant: ['unaware', 'oblivious'], fam: { n: 'awareness', v: '—', adj: 'aware', adv: '—' }, col: ['raise awareness', 'be aware of'] },
    { w: 'participate', th: 'เข้าร่วม', syn: ['take part', 'engage', 'join'], ant: ['withdraw', 'abstain'], fam: { n: 'participation', v: 'participate', adj: 'participatory', adv: '—' }, col: ['participate in', 'active participation'] },
    { w: 'require', th: 'ต้องการ / กำหนดให้ต้องมี', syn: ['demand', 'need', 'necessitate'], ant: ['waive', 'omit'], fam: { n: 'requirement', v: 'require', adj: 'required', adv: '—' }, col: ['meet requirements', 'require permission'] },
    { w: 'convenient', th: 'สะดวกสบาย', syn: ['handy', 'practical', 'accessible'], ant: ['inconvenient', 'awkward'], fam: { n: 'convenience', v: '—', adj: 'convenient', adv: 'conveniently' }, col: ['convenient location', 'at your convenience'] },
    { w: 'temporary', th: 'ชั่วคราว', syn: ['brief', 'short-term', 'provisional'], ant: ['permanent', 'lasting'], fam: { n: '—', v: '—', adj: 'temporary', adv: 'temporarily' }, col: ['temporary solution', 'temporarily closed'] },
    { w: 'permanent', th: 'ถาวร', syn: ['lasting', 'enduring', 'perpetual'], ant: ['temporary', 'fleeting'], fam: { n: 'permanence', v: '—', adj: 'permanent', adv: 'permanently' }, col: ['permanent damage', 'permanent position'] },
    { w: 'adequate', th: 'เพียงพอ / เหมาะสม', syn: ['sufficient', 'enough', 'satisfactory'], ant: ['inadequate', 'scarce'], fam: { n: 'adequacy', v: '—', adj: 'adequate', adv: 'adequately' }, col: ['adequate funding', 'adequate sleep'] },
    { w: 'scarce', th: 'ขาดแคลน / หายาก', syn: ['rare', 'limited', 'insufficient'], ant: ['abundant', 'plentiful'], fam: { n: 'scarcity', v: '—', adj: 'scarce', adv: 'scarcely' }, col: ['scarce resources', 'water scarcity'] },
    { w: 'abundant', th: 'อุดมสมบูรณ์ / มีมากมาย', syn: ['plentiful', 'ample', 'rich'], ant: ['scarce', 'meagre'], fam: { n: 'abundance', v: 'abound', adj: 'abundant', adv: 'abundantly' }, col: ['abundant supply', 'abundant evidence'] },
    { w: 'complex', th: 'ซับซ้อน', syn: ['complicated', 'intricate', 'elaborate'], ant: ['simple', 'straightforward'], fam: { n: 'complexity', v: 'complicate', adj: 'complex', adv: '—' }, col: ['complex issue', 'complex structure'] },
    { w: 'innovative', th: 'ล้ำสมัย / สร้างสรรค์ใหม่', syn: ['inventive', 'original', 'pioneering'], ant: ['conventional', 'outdated'], fam: { n: 'innovation', v: 'innovate', adj: 'innovative', adv: 'innovatively' }, col: ['innovative approach', 'technological innovation'] },
    { w: 'conventional', th: 'แบบดั้งเดิม / ทั่วไป', syn: ['traditional', 'standard', 'customary'], ant: ['innovative', 'unconventional'], fam: { n: 'convention', v: '—', adj: 'conventional', adv: 'conventionally' }, col: ['conventional wisdom', 'conventional method'] },
    { w: 'credible', th: 'น่าเชื่อถือ', syn: ['believable', 'trustworthy', 'plausible'], ant: ['dubious', 'implausible'], fam: { n: 'credibility', v: 'credit', adj: 'credible', adv: 'credibly' }, col: ['credible source', 'credible evidence'] },
    { w: 'cautious', th: 'ระมัดระวัง', syn: ['careful', 'wary', 'prudent'], ant: ['reckless', 'careless'], fam: { n: 'caution', v: 'caution', adj: 'cautious', adv: 'cautiously' }, col: ['cautious approach', 'exercise caution'] },
    { w: 'generous', th: 'ใจกว้าง / มากพอ', syn: ['charitable', 'liberal', 'ample'], ant: ['stingy', 'meagre'], fam: { n: 'generosity', v: '—', adj: 'generous', adv: 'generously' }, col: ['generous donation', 'generous discount'] },
    { w: 'eager', ipa: '/ˈiːɡər/', th: 'กระตือรือร้น / อยากทำมาก', syn: ['keen', 'enthusiastic', 'anxious'], ant: ['reluctant', 'indifferent'], fam: { n: 'eagerness', v: '—', adj: 'eager', adv: 'eagerly' }, col: ['eager to learn', 'eagerly awaited'] },
    { w: 'reluctant', th: 'ลังเล / ไม่เต็มใจ', syn: ['hesitant', 'unwilling', 'averse'], ant: ['eager', 'willing'], fam: { n: 'reluctance', v: '—', adj: 'reluctant', adv: 'reluctantly' }, col: ['reluctant to admit', 'with reluctance'] },
    { w: 'persuade', th: 'โน้มน้าวใจ', syn: ['convince', 'urge', 'influence'], ant: ['dissuade', 'discourage'], fam: { n: 'persuasion', v: 'persuade', adj: 'persuasive', adv: 'persuasively' }, col: ['persuasive argument', 'persuade someone to'] },
    { w: 'postpone', th: 'เลื่อนออกไป', syn: ['delay', 'defer', 'put off'], ant: ['advance', 'expedite'], fam: { n: 'postponement', v: 'postpone', adj: 'postponed', adv: '—' }, col: ['postpone a meeting', 'postpone indefinitely'] },
    { w: 'achieve', th: 'บรรลุผลสำเร็จ', syn: ['accomplish', 'attain', 'fulfil'], ant: ['fail', 'abandon'], fam: { n: 'achievement', v: 'achieve', adj: 'achievable', adv: '—' }, col: ['achieve a goal', 'remarkable achievement'] },
    { w: 'determine', th: 'กำหนด / ตัดสินใจแน่วแน่', syn: ['decide', 'establish', 'ascertain'], ant: ['hesitate', 'waver'], fam: { n: 'determination', v: 'determine', adj: 'determined', adv: 'determinedly' }, col: ['determine the cause', 'strong determination'] },
    { w: 'distribute', ipa: '/dɪˈstrɪbjuːt/', th: 'แจกจ่าย / กระจาย', syn: ['allocate', 'circulate', 'dispense'], ant: ['collect', 'hoard'], fam: { n: 'distribution', v: 'distribute', adj: 'distributive', adv: '—' }, col: ['distribute evenly', 'food distribution'], senses: [{ pos: 'v', meaning: 'แจกจ่าย / กระจายให้ทั่วถึง', example: 'Volunteers distributed clean drinking water and emergency kits to flood-affected families.', translation: 'อาสาสมัครแจกจ่ายน้ำดื่มสะอาดและชุดยังชีพให้แก่ครอบครัวที่ประสบอุทกภัย' }] },
    { w: 'establish', th: 'ก่อตั้ง / สร้างขึ้น', syn: ['found', 'set up', 'institute'], ant: ['abolish', 'dismantle'], fam: { n: 'establishment', v: 'establish', adj: 'established', adv: '—' }, col: ['establish a rule', 'well-established'] },
    { w: 'expose', th: 'เปิดเผย / เผชิญกับ', syn: ['reveal', 'uncover', 'subject to'], ant: ['conceal', 'shield'], fam: { n: 'exposure', v: 'expose', adj: 'exposed', adv: '—' }, col: ['be exposed to', 'prolonged exposure'] },
    { w: 'generate', th: 'สร้าง / ก่อให้เกิด', syn: ['produce', 'create', 'yield'], ant: ['destroy', 'consume'], fam: { n: 'generation', v: 'generate', adj: 'generative', adv: '—' }, col: ['generate income', 'generate electricity'] },
    { w: 'illustrate', th: 'ยกตัวอย่างอธิบาย / วาดภาพประกอบ', syn: ['demonstrate', 'exemplify', 'depict'], ant: ['obscure', 'confuse'], fam: { n: 'illustration', v: 'illustrate', adj: 'illustrative', adv: '—' }, col: ['clearly illustrate', 'illustrate a point'] },
    { w: 'indicate', th: 'ชี้ให้เห็น / บ่งบอก', syn: ['show', 'suggest', 'point to'], ant: ['hide', 'contradict'], fam: { n: 'indication', v: 'indicate', adj: 'indicative', adv: '—' }, col: ['studies indicate', 'clear indication'] },
    { w: 'investigate', th: 'สืบสวน / ตรวจสอบ', syn: ['examine', 'probe', 'explore'], ant: ['overlook', 'ignore'], fam: { n: 'investigation', v: 'investigate', adj: 'investigative', adv: '—' }, col: ['conduct an investigation', 'investigate the cause'] },
    { w: 'justify', th: 'ให้เหตุผลสนับสนุน / ชี้แจงความสมเหตุสมผล', syn: ['defend', 'validate', 'warrant'], ant: ['refute', 'condemn'], fam: { n: 'justification', v: 'justify', adj: 'justifiable', adv: 'justifiably' }, col: ['justify the cost', 'without justification'] },
    { w: 'modify', th: 'ดัดแปลง / ปรับแก้', syn: ['alter', 'revise', 'adjust'], ant: ['preserve', 'freeze'], fam: { n: 'modification', v: 'modify', adj: 'modified', adv: '—' }, col: ['modify a plan', 'minor modification'] },
    { w: 'obtain', th: 'ได้รับ / หามาได้', syn: ['acquire', 'gain', 'secure'], ant: ['lose', 'forfeit'], fam: { n: 'obtainment', v: 'obtain', adj: 'obtainable', adv: '—' }, col: ['obtain permission', 'obtain a degree'] },
    { w: 'promote', th: 'ส่งเสริม / เลื่อนตำแหน่ง', syn: ['encourage', 'advance', 'boost'], ant: ['discourage', 'demote'], fam: { n: 'promotion', v: 'promote', adj: 'promotional', adv: '—' }, col: ['promote health', 'promotional offer'] },
    { w: 'regulate', th: 'ควบคุม / กำกับดูแล', syn: ['control', 'govern', 'oversee'], ant: ['deregulate', 'neglect'], fam: { n: 'regulation', v: 'regulate', adj: 'regulatory', adv: '—' }, col: ['strict regulation', 'regulate traffic'] },
    { w: 'replace', th: 'แทนที่', syn: ['substitute', 'supersede', 'swap'], ant: ['retain', 'keep'], fam: { n: 'replacement', v: 'replace', adj: 'replaceable', adv: '—' }, col: ['replace with', 'free replacement'] },
    { w: 'restrict', ipa: '/rɪˈstrɪkt/', th: 'จำกัด / ห้าม', syn: ['limit', 'confine', 'curb'], ant: ['expand', 'permit'], fam: { n: 'restriction', v: 'restrict', adj: 'restrictive', adv: 'restrictively' }, col: ['restrict access', 'travel restrictions'], senses: [{ pos: 'v', meaning: 'จำกัดขอบเขต / ควบคุมไม่ให้เกินกำหนด', example: 'The museum restricts flash photography inside the gallery to protect ancient paintings.', translation: 'พิพิธภัณฑ์จำกัดการใช้แฟลชถ่ายภาพภายในห้องจัดแสดงเพื่อปกป้องภาพวาดโบราณ' }] },
    { w: 'retain', th: 'เก็บรักษาไว้ / ยังคงมี', syn: ['keep', 'preserve', 'hold'], ant: ['lose', 'release'], fam: { n: 'retention', v: 'retain', adj: 'retentive', adv: '—' }, col: ['retain information', 'memory retention'] },
    { w: 'revise', th: 'ทบทวน / ปรับปรุงแก้ไข', syn: ['review', 'amend', 'update'], ant: ['ignore', 'leave'], fam: { n: 'revision', v: 'revise', adj: 'revised', adv: '—' }, col: ['revised deadline', 'revise notes'] },
    { w: 'transform', th: 'เปลี่ยนแปลงอย่างสิ้นเชิง', syn: ['convert', 'revolutionise', 'reshape'], ant: ['preserve', 'maintain'], fam: { n: 'transformation', v: 'transform', adj: 'transformative', adv: '—' }, col: ['transform into', 'digital transformation'] },
    { w: 'vital', th: 'สำคัญยิ่งต่อชีวิต/ความสำเร็จ', syn: ['essential', 'crucial', 'indispensable'], ant: ['trivial', 'expendable'], fam: { n: 'vitality', v: 'vitalise', adj: 'vital', adv: 'vitally' }, col: ['play a vital role', 'vital information'] },
    { w: 'ambiguous', th: 'กำกวม / ไม่ชัดเจน', syn: ['unclear', 'vague', 'equivocal'], ant: ['clear', 'explicit'], fam: { n: 'ambiguity', v: '—', adj: 'ambiguous', adv: 'ambiguously' }, col: ['ambiguous wording', 'avoid ambiguity'] },
    { w: 'explicit', th: 'ชัดเจนตรงไปตรงมา', syn: ['clear', 'specific', 'unambiguous'], ant: ['implicit', 'vague'], fam: { n: 'explicitness', v: '—', adj: 'explicit', adv: 'explicitly' }, col: ['explicit instructions', 'state explicitly'] },
    { w: 'implicit', th: 'โดยนัย / แฝงอยู่', syn: ['implied', 'unspoken', 'tacit'], ant: ['explicit', 'stated'], fam: { n: 'implication', v: 'imply', adj: 'implicit', adv: 'implicitly' }, col: ['implicit assumption', 'implicit trust'] },
    { w: 'inevitable', th: 'หลีกเลี่ยงไม่ได้', syn: ['unavoidable', 'certain', 'inescapable'], ant: ['avoidable', 'preventable'], fam: { n: 'inevitability', v: '—', adj: 'inevitable', adv: 'inevitably' }, col: ['inevitable consequence', 'inevitably lead to'] },
    { w: 'vulnerable', th: 'เปราะบาง / เสี่ยงต่ออันตราย', syn: ['susceptible', 'exposed', 'defenceless'], ant: ['resilient', 'immune'], fam: { n: 'vulnerability', v: '—', adj: 'vulnerable', adv: 'vulnerably' }, col: ['vulnerable groups', 'vulnerable to attack'] },
    { w: 'resilient', th: 'ฟื้นตัวไว / ทนทานต่อแรงกดดัน', syn: ['tough', 'adaptable', 'hardy'], ant: ['fragile', 'vulnerable'], fam: { n: 'resilience', v: '—', adj: 'resilient', adv: 'resiliently' }, col: ['build resilience', 'resilient community'] },
    { w: 'genuine', th: 'แท้จริง / จริงใจ', syn: ['authentic', 'sincere', 'real'], ant: ['fake', 'artificial'], fam: { n: 'genuineness', v: '—', adj: 'genuine', adv: 'genuinely' }, col: ['genuine concern', 'genuine interest'] },
    { w: 'feasible', th: 'เป็นไปได้ในทางปฏิบัติ', syn: ['viable', 'practical', 'achievable'], ant: ['impractical', 'impossible'], fam: { n: 'feasibility', v: '—', adj: 'feasible', adv: 'feasibly' }, col: ['economically feasible', 'feasibility study'] },
    { w: 'compulsory', th: 'บังคับ / ต้องทำ', syn: ['mandatory', 'obligatory', 'required'], ant: ['optional', 'voluntary'], fam: { n: 'compulsion', v: 'compel', adj: 'compulsory', adv: 'compulsorily' }, col: ['compulsory subject', 'compulsory attendance'] },
    { w: 'voluntary', th: 'สมัครใจ', syn: ['optional', 'willing', 'unpaid'], ant: ['compulsory', 'mandatory'], fam: { n: 'volunteer', v: 'volunteer', adj: 'voluntary', adv: 'voluntarily' }, col: ['voluntary work', 'voluntary contribution'] },
    { w: 'subtle', ipa: '/ˈsʌtəl/', th: 'ละเอียดอ่อน / ไม่โจ่งแจ้ง', syn: ['delicate', 'nuanced', 'slight'], ant: ['obvious', 'blatant'], fam: { n: 'subtlety', v: '—', adj: 'subtle', adv: 'subtly' }, col: ['subtle difference', 'subtle hint'], senses: [{ pos: 'adj', meaning: 'ละเอียดอ่อน / แฝงนัยเล็กน้อยจนต้องสังเกต', example: 'Experienced readers quickly notice the subtle difference between cautious optimism and outright praise.', translation: 'ผู้อ่านที่มีประสบการณ์จะสังเกตเห็นความต่างอันละเอียดอ่อนระหว่างการมองโลกในแง่ดีอย่างรอบคอบกับการชื่นชมอย่างเต็มที่ได้อย่างรวดเร็ว' }] },
    { w: 'dramatic', th: 'รุนแรง / ฮวบฮาบ / น่าตื่นเต้น', syn: ['striking', 'sharp', 'drastic'], ant: ['gradual', 'modest'], fam: { n: 'drama', v: 'dramatise', adj: 'dramatic', adv: 'dramatically' }, col: ['dramatic drop', 'change dramatically'] },
    { w: 'modest', th: 'พอประมาณ / ถ่อมตัว', syn: ['moderate', 'humble', 'unassuming'], ant: ['extravagant', 'arrogant'], fam: { n: 'modesty', v: '—', adj: 'modest', adv: 'modestly' }, col: ['modest budget', 'modest improvement'] },
    { w: 'priority', th: 'ลำดับความสำคัญแรก', syn: ['precedence', 'prime concern', 'focus'], ant: ['afterthought', 'low urgency'], fam: { n: 'priority', v: 'prioritise', adj: 'prior', adv: '—' }, col: ['top priority', 'give priority to'] }
  ];

  /* =========================================================================
     4. 160 A1–B2 CORE & TGAT1 DECEPTIVE VOCABULARY PACK ("รู้ให้ครบ 100%")
        Covers 4 gaps for A2-high / B1-low learners:
        - polysemy (60): Basic A1–B1 words whose 2nd/3rd meaning is tested in TGAT1
        - nuance   (35): Degree adverbs, prepositional adjectives & confusable twins
        - phrasal  (40): High-yield A2–B2 phrasal verbs in Speaking & Text Completion
        - frame    (25): Conversational modal chunks & Reading connector frames
     ========================================================================= */
  var A1_B2_BRIDGE_PACK = [
    /* ---- Group 1: Deceptive Polysemy & Core A1-B1 Words (60 items) ---- */
    {
      w: 'sound', pos: 'n/v/adj', cefr: 'A1–B1', group: 'polysemy',
      th: 'เสียง (n.); ฟังดู... (v.); สมเหตุสมผล / มั่นคง / สนิท (adj.)',
      clarity: 'นอกจากแปลว่า “เสียง” หรือ “ฟังดู...” (That sounds great) ในบทอ่าน TGAT1 ชอบออกเป็น adj. แปลว่า “สมเหตุสมผล / มั่นคงเชื่อถือได้” เช่น a sound decision, sound advice',
      col: ['sound advice', 'a sound decision', 'sound like a plan'],
      senses: [
        { pos: 'v', meaning: 'ฟังดู... (ใช้เป็น Linking Verb + adj.)', example: 'Your proposal for the club event sounds very practical.', translation: 'ข้อเสนองานชมรมของเธอฟังดูใช้งานได้จริงมาก' },
        { pos: 'adj', meaning: 'สมเหตุสมผล / มีหลักการมั่นคง (ออกสอบ Reading บ่อย)', example: 'The committee made a sound decision based on the survey data.', translation: 'คณะกรรมการตัดสินใจได้อย่างสมเหตุสมผลตามข้อมูลผลสำรวจ' }
      ]
    },
    {
      w: 'mind', pos: 'n/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'จิตใจ / ความคิด (n.); รังเกียจ / ขัดข้อง / ระวัง (v.)',
      clarity: 'โครงสร้างบังคับ: mind + V-ing (เช่น Do you mind waiting?) และเวลาตอบ Do you mind...? ถ้า “ไม่รังเกียจ (อนุญาต)” ต้องตอบขึ้นต้นด้วย No เช่น “No, not at all / No, go ahead”',
      col: ['Do you mind + V-ing', 'Never mind', 'keep in mind'],
      senses: [
        { pos: 'v', meaning: 'รังเกียจหรือขัดข้องไหม (ตามด้วย V-ing หรือ if-clause)', example: 'Do you mind turning down the volume while I take this call?', translation: 'คุณจะรังเกียจไหมถ้าช่วยหรี่เสียงลงหน่อยระหว่างที่ฉันรับสายนี้?' },
        { pos: 'n', meaning: 'ความคิด / การตัดสินใจ (ใช้ในสำนวน keep in mind, change one’s mind)', example: 'Please keep in mind that the library closes early on Fridays.', translation: 'โปรดจำไว้เสมอว่าห้องสมุดปิดเร็วในวันศุกร์' }
      ]
    },
    {
      w: 'fine', pos: 'adj/n/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'สบายดี / ดีเยี่ยม (adj.); ละเอียดอ่อน / บางเบา (adj.); ค่าปรับ / สั่งปรับเงิน (n./v.)',
      clarity: 'ระวัง 3 ความหมายคนละขั้ว: (1) I’m fine = สบายดี (2) pay a hefty fine / be fined = ค่าปรับ / ถูกปรับเงิน (3) a fine line / fine details = เส้นแบ่งบางๆ / รายละเอียดปลีกย่อย',
      col: ['pay a fine', 'a fine line between', 'fine details'],
      senses: [
        { pos: 'n/v', meaning: 'ค่าปรับ / สั่งปรับเงิน (มักเจอกับกฎจราจรและระเบียบข้อบังคับ)', example: 'Drivers who park in the emergency lane face a heavy fine.', translation: 'ผู้ขับขี่ที่จอดรถในช่องทางฉุกเฉินต้องเสียค่าปรับจำนวนมาก' },
        { pos: 'adj', meaning: 'ละเอียดอ่อน / แยกออกจากกันได้ยาก', example: 'There is a fine line between being confident and being careless.', translation: 'มีเส้นแบ่งบางๆ ระหว่างความมั่นใจกับความประมาท' }
      ]
    },
    {
      w: 'manage', pos: 'v', cefr: 'A2–B1', group: 'polysemy',
      th: 'บริหารจัดการ / ควบคุมดูแล; ทำสำเร็จจนได้ทั้งที่ยาก (manage to + V)',
      clarity: 'ถ้าตามด้วยคำนาม (manage a team/budget) = บริหารจัดการ แต่ถ้าเจอ manage to + V1 ในข้อสอบ แปลว่า “ทำ...สำเร็จจนได้ (แม้จะมีอุปสรรค)” มีความหมายใกล้เคียงกับ succeed in + V-ing',
      col: ['manage to finish', 'manage time effectively', 'manage a project'],
      senses: [
        { pos: 'v', meaning: 'บริหาร / จัดการดูแล (manage + N)', example: 'She manages a small online bookstore while studying at university.', translation: 'เธอดูแลร้านหนังสือออนไลน์เล็กๆ ไปด้วยระหว่างเรียนมหาวิทยาลัย' },
        { pos: 'v', meaning: 'ทำสำเร็จจนได้ทั้งที่ยากลำบาก (manage + to V1)', example: 'Despite the heavy traffic, we managed to catch the last train.', translation: 'แม้รถจะติดหนัก พวกเราก็ยังไปขึ้นรถไฟขบวนสุดท้ายทันจนได้' }
      ]
    },
    {
      w: 'afford', pos: 'v', cefr: 'A2–B1', group: 'polysemy',
      th: 'มีกำลังซื้อ / จ่ายไหว; ยอมเสีย(เวลา/โอกาส)ได้ (มักใช้กับ can/cannot afford to + V)',
      clarity: 'ไม่ได้ใช้กับ “เงิน” อย่างเดียว! ในข้อสอบชอบออก can’t afford to + V1 แปลว่า “ยอมให้เกิดขึ้นไม่ได้ / เสีย...ไปไม่ได้เลย” เช่น We cannot afford to waste more time',
      col: ['can afford to buy', 'cannot afford to lose', 'cannot afford any delay'],
      senses: [
        { pos: 'v', meaning: 'มีเงินพอซื้อหรือจ่ายไหว', example: 'Many students cannot afford rent near the city center.', translation: 'นักศึกษาจำนวนมากจ่ายค่าเช่าใกล้ใจกลางเมืองไม่ไหว' },
        { pos: 'v', meaning: 'ยอมรับความเสี่ยงหรือยอมเสียเวลา/โอกาสได้ (มักใช้ในรูปปฏิเสธ)', example: 'With the exam next week, we cannot afford to skip today’s review.', translation: 'เพราะจะสอบสัปดาห์หน้าแล้ว เราจะขาดติววันนี้ไม่ได้เด็ดขาด' }
      ]
    },
    {
      w: 'deal', pos: 'n/v', cefr: 'A2–B1', group: 'polysemy',
      th: 'ข้อตกลง / ดีล (n.); ปริมาณมาก (a great deal of); จัดการรับมือ (deal with)',
      clarity: 'จำ 3 โครงสร้างหลัก: (1) reach/make a deal = บรรลุข้อตกลง (2) a great deal of + นามนับไม่ได้ = ปริมาณมาก (= much) (3) deal with = จัดการ/รับมือกับปัญหา หรือมีเนื้อหาเกี่ยวกับ...',
      col: ['deal with a problem', 'a great deal of time', 'reach a deal'],
      senses: [
        { pos: 'v', meaning: 'จัดการ / รับมือกับ (ต้องใช้คู่กับ with เสมอ)', example: 'Customer service staff are trained to deal with complaints calmly.', translation: 'พนักงานบริการลูกค้าได้รับการฝึกให้รับมือกับข้อร้องเรียนอย่างใจเย็น' },
        { pos: 'n', meaning: 'ปริมาณมาก (ในสำนวน a great deal of + นามนับไม่ได้)', example: 'The research required a great deal of patience and careful checking.', translation: 'งานวิจัยนี้ต้องอาศัยความอดทนและการตรวจสอบอย่างละเอียดเป็นจำนวนมาก' }
      ]
    },
    {
      w: 'treat', pos: 'v/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'ปฏิบัติต่อ (v.); รักษาพยาบาล (v.); เลี้ยงอาหาร / ของรางวัลพิเศษ (v./n.)',
      clarity: 'ดูคำที่ตามหลัง: (1) treat someone with respect = ปฏิบัติต่อ (2) treat a patient/illness = รักษาโรค (3) treat someone to lunch / My treat! = เลี้ยงข้าว / มื้อนี้ฉันเลี้ยงเอง!',
      col: ['treat patients', 'treat someone fairly', 'My treat!'],
      senses: [
        { pos: 'v', meaning: 'ปฏิบัติต่อ / รักษาอาการป่วย', example: 'Doctors used a new method to treat patients with severe allergies.', translation: 'แพทย์ใช้วิธีใหม่ในการรักษาผู้ป่วยที่มีอาการแพ้รุนแรง' },
        { pos: 'v/n', meaning: 'เลี้ยงอาหารหรือเครื่องดื่ม (Part Speaking ออกบ่อย)', example: 'Let me treat you to coffee for helping me move my boxes.', translation: 'ให้ฉันเลี้ยงกาแฟเธอนะที่ช่วยฉันขนกล่อง' }
      ]
    },
    {
      w: 'serve', pos: 'v', cefr: 'A2–B1', group: 'polysemy',
      th: 'เสิร์ฟอาหาร / ให้บริการ; ทำหน้าที่เป็น (serve as); ตอบสนองจุดประสงค์',
      clarity: 'ในบทอ่านวิชาการมักเจอ serve as + N แปลว่า “ทำหน้าที่เป็น / ใช้เป็น...” (เช่น serve as a reminder) หรือ serve a purpose = ตอบโจทย์การใช้งาน',
      col: ['serve customers', 'serve as a model', 'First come, first served'],
      senses: [
        { pos: 'v', meaning: 'ให้บริการ / เสิร์ฟอาหาร', example: 'The campus café serves breakfast from seven until ten.', translation: 'คาเฟ่ในมหาวิทยาลัยเสิร์ฟอาหารเช้าตั้งแต่เจ็ดโมงถึงสิบโมง' },
        { pos: 'v', meaning: 'ทำหน้าที่เป็น (serve as + คำนาม)', example: 'This old hall now serves as a community learning center.', translation: 'โถงอาคารเก่าแห่งนี้ปัจจุบันทำหน้าที่เป็นศูนย์การเรียนรู้ของชุมชน' }
      ]
    },
    {
      w: 'hold', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'ถือ / จับ; จัดงานหรือการประชุม; จุคน/สิ่งของได้; ยึดถือความเห็น',
      clarity: 'เวลาประธานเป็นสถานที่ (The hall holds 500 people) แปลว่า “จุได้” แต่ถ้าคู่กับงาน (hold a meeting/workshop/election) แปลว่า “จัดงาน”',
      col: ['hold a meeting', 'hold up traffic', 'put on hold'],
      senses: [
        { pos: 'v', meaning: 'จัดงาน / จัดประชุม', example: 'The faculty will hold an orientation session for new students on Monday.', translation: 'คณะจะจัดงานปฐมนิเทศสำหรับนักศึกษาใหม่ในวันจันทร์' },
        { pos: 'v', meaning: 'รองรับหรือจุได้ (ความจุของห้อง/อาคาร)', example: 'The main auditorium can hold up to four hundred guests.', translation: 'หอประชุมหลักสามารถจุแขกได้สูงสุดสี่ร้อยคน' }
      ]
    },
    {
      w: 'last', pos: 'adj/adv/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'สุดท้าย / ที่แล้ว (adj.); กินเวลานาน / คงอยู่ได้นาน (v.)',
      clarity: 'คำนี้ปรากฏในคลังข้อสอบ TGAT1 กว่า 219 ครั้ง! นอกจากแปลว่า “ที่แล้ว/สุดท้าย” (last week) เมื่อเป็นกริยา (v.) แปลว่า “กินเวลานาน / อยู่ได้นาน” เช่น The battery lasts ten hours',
      col: ['last for hours', 'at last', 'last but not least'],
      senses: [
        { pos: 'adj', meaning: 'ที่แล้ว / ล่าสุด / สุดท้าย', example: 'Attendance at the book fair was higher than last year.', translation: 'ยอดผู้เข้าร่วมงานสัปดาห์หนังสือสูงกว่าปีที่แล้ว' },
        { pos: 'v', meaning: 'กินเวลานาน / คงอยู่ได้นาน', example: 'The workshop will last about ninety minutes including the Q&A.', translation: 'เวิร์กชอปจะใช้เวลาประมาณเก้าสิบนาทีรวมช่วงถามตอบ' }
      ]
    },
    {
      w: 'leave', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'ออกไป / ออกเดินทาง (v.); ทิ้งไว้ / ลืมไว้ (v.); การลาหยุด (n.)',
      clarity: 'ระวัง 3 รูปแบบ: (1) leave for Bangkok = ออกเดินทางมุ่งหน้าไปกรุงเทพฯ (2) leave the door open = ทิ้ง/ปล่อยให้ประตูเปิดไว้ (3) take sick leave / on leave = ลางาน (คำนาม)',
      col: ['leave for work', 'take sick leave', 'leave behind'],
      senses: [
        { pos: 'v', meaning: 'ออกเดินทาง / ลืมหรือวางทิ้งไว้', example: 'I accidentally left my umbrella on the shuttle bus this morning.', translation: 'เมื่อเช้าฉันเผลอลืมร่มทิ้งไว้บนรถชัตเทิลบัส' },
        { pos: 'n', meaning: 'วันลาหยุดพักงานหรือเรียน (sick leave, annual leave)', example: 'He is on medical leave until the end of this week.', translation: 'เขาอยู่ระหว่างลาป่วยจนถึงสิ้นสัปดาห์นี้' }
      ]
    },
    {
      w: 'stand', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'ยืน / ตั้งอยู่ (v.); ทนรับได้ (can’t stand); จุดยืน / บูธขายของ (n.)',
      clarity: 'ใน Part Speaking ชอบออก can’t stand + N / V-ing แปลว่า “ทนไม่ได้เลย / เกลียดมาก” (= cannot bear / cannot put up with)',
      col: ['cannot stand the noise', 'stand a chance', 'take a stand'],
      senses: [
        { pos: 'v', meaning: 'อดทนรับได้ (มักใช้ในประโยคปฏิเสธ can’t stand + N/V-ing)', example: 'I cannot stand waiting in long lines under the hot sun.', translation: 'ฉันทนต่อคิวยาวๆ กลางแดดร้อนจัดไม่ไหวจริงๆ' },
        { pos: 'n', meaning: 'จุดยืนทางความคิด / ซุ้มหรือบูธแสดงสินค้า', example: 'Visitors crowded around the food stand near the main entrance.', translation: 'ผู้มาเยือนมุงกันอยู่รอบซุ้มอาหารใกล้ทางเข้าหลัก' }
      ]
    },
    {
      w: 'bear', pos: 'v/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'ทนรับ / แบกรับภาระ (v.); จดจำไว้ (bear in mind); หมี (n.)',
      clarity: 'กริยา 3 ช่องคือ bear–bore–borne ในข้อสอบไม่ออกแปลว่า “หมี” แต่จะออกแปลว่า “แบกรับค่าใช้จ่าย/ความรับผิดชอบ” (bear the cost) หรือ “จำไว้ในใจ” (bear in mind)',
      col: ['bear in mind', 'bear the cost', 'cannot bear to see'],
      senses: [
        { pos: 'v', meaning: 'แบกรับ (ค่าใช้จ่าย ความรับผิดชอบ หรือความทุกข์)', example: 'Organizers agreed to bear the full cost of the venue rental.', translation: 'ผู้จัดงานตกลงเป็นผู้แบกรับค่าเช่าสถานที่ทั้งหมด' },
        { pos: 'v', meaning: 'จดจำและคำนึงถึง (ในสำนวน bear in mind)', example: 'Bear in mind that international shipping takes at least five days.', translation: 'โปรดคำนึงไว้ด้วยว่าการจัดส่งระหว่างประเทศใช้เวลาอย่างน้อยห้าวัน' }
      ]
    },
    {
      w: 'reach', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'ไปถึง / เอื้อมถึง (v.); ติดต่อได้ (v.); บรรลุข้อตกลงหรือเป้าหมาย (v.); ระยะที่เอื้อมถึง (n.)',
      clarity: 'ข้อควรระวังไวยากรณ์: reach เป็นกริยาที่ “ห้ามมีบุพบท to/at” ตามหลังเมื่อแปลว่าไปถึงสถานที่ (เช่น reach the station ไม่ใช่ reach to) และยังแปลว่า “ติดต่อทางโทรศัพท์/อีเมลได้” ด้วย',
      col: ['reach an agreement', 'reach a conclusion', 'within easy reach'],
      senses: [
        { pos: 'v', meaning: 'บรรลุ (ข้อตกลง ข้อสรุป หรือเป้าหมาย)', example: 'After three hours of discussion, the committee reached a final agreement.', translation: 'หลังจากหารือกันสามชั่วโมง คณะกรรมการก็บรรลุข้อตกลงขั้นสุดท้าย' },
        { pos: 'v', meaning: 'ติดต่อสื่อสารถึงตัวได้', example: 'You can reach the helpdesk by phone or live chat until midnight.', translation: 'คุณสามารถติดต่อฝ่ายช่วยเหลือได้ทางโทรศัพท์หรือแชทสดจนถึงเที่ยงคืน' }
      ]
    },
    {
      w: 'fit', pos: 'v/adj/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'ขนาดพอดีตัว / จุลงไปพอดี (v.); แข็งแรงสุขภาพดี / เหมาะสมคู่ควร (adj.)',
      clarity: 'แยกความต่าง 3 คำที่ออกสอบคู่กัน: fit = ขนาด/ไซส์พอดีตัว, suit = เข้ากับบุคลิกหรือสะดวกกับตารางเวลา, match = สีหรือลวดลายเข้าคู่กัน',
      col: ['keep fit', 'fit into a schedule', 'fit for purpose'],
      senses: [
        { pos: 'v', meaning: 'มีขนาดพอดีตัว หรือใส่ลงไปในพื้นที่ได้พอดี', example: 'This compact laptop fits easily into my everyday backpack.', translation: 'โน้ตบุ๊กขนาดกะทัดรัดเครื่องนี้ใส่ลงในกระเป๋าเป้ประจำวันของฉันได้สบาย' },
        { pos: 'adj', meaning: 'มีสุขภาพร่างกายแข็งแรง หรือเหมาะสมกับหน้าที่', example: 'Cycling to campus every morning helps him stay fit and energetic.', translation: 'การปั่นจักรยานมามหาวิทยาลัยทุกเช้าช่วยให้เขาร่างกายแข็งแรงและกระฉับกระเฉง' }
      ]
    },
    {
      w: 'suit', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'เหมาะกับ / สะดวกสำหรับ (v.); ชุดสูท (n.)',
      clarity: 'ใน Part Speaking มักเจอ “Does Friday morning suit you?” แปลว่า “เช้าวันศุกร์คุณสะดวกไหม?” หรือ “Suit yourself!” แปลว่า “ตามใจเธอเลย!”',
      col: ['suit your schedule', 'Suit yourself!', 'follow suit'],
      senses: [
        { pos: 'v', meaning: 'เหมาะสมกับความต้องการ หรือสะดวกกับเวลาของคนนั้น', example: 'We can move the tutoring session to Thursday if that suits you better.', translation: 'เราย้ายคลาสติวไปวันพฤหัสบดีได้นะถ้าเวลานั้นสะดวกกับเธอมากกว่า' },
        { pos: 'n', meaning: 'ชุดสูท / การทำตามอย่างคนอื่น (สำนวน follow suit)', example: 'Once one airline lowered its baggage fees, several rivals followed suit.', translation: 'พอสายการบินแห่งหนึ่งลดค่าสัมภาระ คู่แข่งหลายรายก็ทำตามอย่างบ้าง' }
      ]
    },
    {
      w: 'sense', pos: 'n/v', cefr: 'A2–B1', group: 'polysemy',
      th: 'ประสาทสัมผัส / ความรู้สึก (n.); ความหมายหรือเหตุผล (n.); รู้สึกได้ถึง (v.)',
      clarity: 'จำ 2 สำนวนที่ออกสอบทุกปี: make sense = สมเหตุสมผล/ฟังขึ้น และ common sense = สามัญสำนึก',
      col: ['make sense', 'common sense', 'a sense of responsibility'],
      senses: [
        { pos: 'n', meaning: 'ความสมเหตุสมผล / ความรู้สึก (ในสำนวน make sense, a sense of...)', example: 'It makes sense to compare prices before buying a new tablet.', translation: 'เป็นเรื่องสมเหตุสมผลที่จะเปรียบเทียบราคาก่อนซื้อแท็บเล็ตเครื่องใหม่' },
        { pos: 'v', meaning: 'รับรู้หรือสังเกตความรู้สึกได้โดยไม่ต้องพูดตรงๆ', example: 'The speaker sensed that the audience was getting tired and called a break.', translation: 'ผู้พูดรับรู้ได้ว่าผู้ฟังเริ่มล้าจึงสั่งพักเบรก' }
      ]
    },
    {
      w: 'expect', pos: 'v', cefr: 'A2–B1', group: 'polysemy',
      th: 'คาดว่าจะเกิดขึ้น / คาดหวังให้ทำ (expect someone to + V)',
      clarity: 'แยกจาก hope และ wait: expect = คาดว่าจะเกิดเพราะมีเหตุผล/กำหนดการรองรับ (ตามด้วย to + V1), hope = หวังอยากให้เกิด, wait for = รอคอยเวลา',
      col: ['expect to see', 'as expected', 'be expected to attend'],
      senses: [
        { pos: 'v', meaning: 'คาดการณ์ว่าจะเกิดขึ้นตามแผนหรือแนวโน้ม', example: 'Over two hundred students are expected to join the career fair.', translation: 'คาดว่าจะมีนักศึกษากว่าสองร้อยคนเข้าร่วมงานนิทรรศการอาชีพ' },
        { pos: 'v', meaning: 'คาดหวังให้ทำตามหน้าที่ (expect + คน + to V1)', example: 'All team members are expected to submit their progress reports by noon.', translation: 'สมาชิกในทีมทุกคนถูกคาดหวังให้ส่งรายงานความคืบหน้าภายในเที่ยงวัน' }
      ]
    },
    {
      w: 'spare', pos: 'adj/v/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'สำรอง / ที่ว่างอยู่ (adj.); เจียดเวลาหรือแบ่งสิ่งของให้ (v.)',
      clarity: 'เป็น adj. แปลว่า “สำรอง/ว่าง” (spare time = เวลาว่าง, spare key = กุญแจสำรอง) แต่ถ้าเป็นกริยาในบทสนทนา “Can you spare a few minutes?” แปลว่า “พอจะสละเวลาสักไม่กี่นาทีได้ไหม?”',
      col: ['in your spare time', 'spare a few minutes', 'a spare battery'],
      senses: [
        { pos: 'adj', meaning: 'ที่ว่างอยู่ หรือเก็บไว้เป็นตัวสำรอง', example: 'Always pack a spare charger when traveling for an exam.', translation: 'พกสายชาร์จสำรองติดกระเป๋าไว้เสมอเวลาเดินทางไปสอบ' },
        { pos: 'v', meaning: 'สละหรือเจียด (เวลา เงิน หรือพื้นที่) ให้', example: 'Could you spare ten minutes to look over my application essay?', translation: 'คุณพอจะสละเวลาสักสิบนาทีช่วยตรวจเรียงความสมัครเรียนของฉันได้ไหม?' }
      ]
    },
    {
      w: 'count', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'นับจำนวน (v.); มีความสำคัญ / นับรวมด้วย (v.); พึ่งพา (count on)',
      clarity: 'เวลาไม่มีกรรมตามหลัง เช่น “Every point counts” แปลว่า “ทุกคะแนนมีความสำคัญมาก” และถ้าตามด้วย on (count on someone) แปลว่า “พึ่งพา/ไว้ใจได้” (= rely on)',
      col: ['count on someone', 'every minute counts', 'keep count of'],
      senses: [
        { pos: 'v', meaning: 'มีความสำคัญ / มีผลต่อคะแนนหรือการตัดสิน', example: 'In the final ten minutes of the test, every second counts.', translation: 'ในช่วงสิบนาทีสุดท้ายของการสอบ ทุกวินาทีมีความสำคัญมาก' },
        { pos: 'v', meaning: 'นับจำนวน / ถูกนับรวมอยู่ในเกณฑ์', example: 'Only courses completed this semester count toward the certificate.', translation: 'มีเพียงรายวิชาที่เรียนจบในเทอมนี้เท่านั้นที่ถูกนับรวมเพื่อรับเกียรติบัตร' }
      ]
    },
    {
      w: 'face', pos: 'n/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'ใบหน้า / สีหน้า (n.); เผชิญหน้ากับปัญหาหรือสถานการณ์ (v.); หันหน้าไปทาง (v.)',
      clarity: 'ในบทความ TGAT1 มักเป็นกริยาแท้แปลว่า “เผชิญกับ...” (face a challenge / face delays) โดยไม่ต้องมีบุพบท with ตามหลังเมื่อเป็นรูป Active!',
      col: ['face a challenge', 'face to face', 'Let’s face it'],
      senses: [
        { pos: 'v', meaning: 'เผชิญกับปัญหา อุปสรรค หรือการเปลี่ยนแปลง', example: 'Many coastal towns face rising sea levels and stronger storms.', translation: 'เมืองชายฝั่งหลายแห่งกำลังเผชิญกับระดับน้ำทะเลที่สูงขึ้นและพายุที่รุนแรงขึ้น' },
        { pos: 'n', meaning: 'ใบหน้า / การพบกันตัวต่อตัว (face to face)', example: 'Solving misunderstandings is much easier when you talk face to face.', translation: 'การแก้ความเข้าใจผิดจะง่ายขึ้นมากเมื่อได้พูดคุยกันแบบซึ่งหน้า' }
      ]
    },
    {
      w: 'head', pos: 'n/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'ศีรษะ / หัวหน้าองค์กร (n.); มุ่งหน้าเดินทางไป (v.); เป็นผู้นำทีม (v.)',
      clarity: 'ในบทสนทนามักใช้เป็นกริยา head to / head for / head back แปลว่า “มุ่งหน้าไป / เดินทางกลับ” เช่น I’m heading home now',
      col: ['head back home', 'head of the department', 'keep a clear head'],
      senses: [
        { pos: 'v', meaning: 'มุ่งหน้าเดินทางไปยังสถานที่หนึ่ง', example: 'Let us head to the station early before the evening rush begins.', translation: 'พวกเรามุ่งหน้าไปสถานีกันแต่เนิ่นๆ เถอะก่อนชั่วโมงเร่งด่วนตอนเย็นจะเริ่ม' },
        { pos: 'n', meaning: 'หัวหน้าแผนกหรือผู้นำหน่วยงาน', example: 'The head of the science department approved our lab request.', translation: 'หัวหน้าภาควิชาวิทยาศาสตร์อนุมัติคำขอใช้ห้องแล็บของพวกเราแล้ว' }
      ]
    },
    {
      w: 'back', pos: 'n/adv/v/adj', cefr: 'A1–B1', group: 'polysemy',
      th: 'ด้านหลัง / แผ่นหลัง (n.); กลับคืน (adv.); สนับสนุนหรือรับรอง (v.)',
      clarity: 'เมื่อเป็นกริยา (v.) ในข่าวหรือบทอ่าน หมายถึง “สนับสนุนเงินทุนหรือรับรองด้วยหลักฐาน” เช่น a claim backed by research (= มีงานวิจัยรองรับ)',
      col: ['backed by evidence', 'back up your files', 'at the back of'],
      senses: [
        { pos: 'v', meaning: 'สนับสนุน / มีหลักฐานหรือข้อมูลรองรับ', example: 'Her argument was backed by three recent studies on sleep habits.', translation: 'ข้อโต้แย้งของเธอมีงานวิจัยล่าสุดสามชิ้นเกี่ยวกับพฤติกรรมการนอนรองรับ' },
        { pos: 'adv/n', meaning: 'ย้อนกลับ / ด้านหลัง', example: 'Please write your student number on the back of the answer sheet.', translation: 'กรุณาเขียนรหัสนักเรียนไว้ที่ด้านหลังของกระดาษคำตอบ' }
      ]
    },
    {
      w: 'hand', pos: 'n/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'มือ / ความช่วยเหลือ (n.); ยื่นหรือส่งมอบให้ (v.)',
      clarity: 'จำ 3 รูปแบบ: (1) give/lend a hand = ช่วยเหลือ (2) on the other hand = ในอีกแง่หนึ่ง (3) hand in = ส่งการบ้าน/รายงาน (กริยา)',
      col: ['give someone a hand', 'hand in an assignment', 'on the other hand'],
      senses: [
        { pos: 'v', meaning: 'ยื่นส่งให้ หรือส่งงานตามกำหนด (hand in / hand over)', example: 'The invigilator asked everyone to hand in their test booklets at noon.', translation: 'ผู้คุมสอบขอให้ทุกคนส่งเล่มข้อสอบคืนตอนเที่ยงตรง' },
        { pos: 'n', meaning: 'ความช่วยเหลือ (ในสำนวน give/lend someone a hand)', example: 'Could you give me a hand moving this projector to Room 302?', translation: 'ช่วยฉันยกโปรเจกเตอร์เครื่องนี้ไปที่ห้อง 302 หน่อยได้ไหม?' }
      ]
    },
    {
      w: 'spot', pos: 'n/v', cefr: 'A2–B1', group: 'polysemy',
      th: 'จุด / สถานที่ (n.); สังเกตเห็น / มองเห็นสิ่งที่ซ่อนอยู่ (v.)',
      clarity: 'ในข้อสอบ Reading และ Error มักใช้เป็นกริยาแปลว่า “ตาไวสังเกตเห็น” (spot a mistake / spot a trend) และสำนวน on the spot แปลว่า “ตรงนั้นทันที / เดี๋ยวนั้นเลย”',
      col: ['spot a mistake', 'on the spot', 'a quiet study spot'],
      senses: [
        { pos: 'v', meaning: 'สังเกตเห็น / มองหาจนเจอ', example: 'Proofreading aloud helps you spot awkward phrasing right away.', translation: 'การอ่านทวนออกเสียงช่วยให้คุณสังเกตเห็นสำนวนที่แปลกๆ ได้ทันที' },
        { pos: 'n', meaning: 'สถานที่ / จุดนัดพบ (หรือสำนวน on the spot = ทันทีตรงนั้น)', example: 'The rooftop garden is my favorite spot to review flashcards.', translation: 'สวนบนดาดฟ้าเป็นมุมโปรดของฉันสำหรับทบทวนแฟลชการ์ด' }
      ]
    },
    {
      w: 'track', pos: 'n/v', cefr: 'A2–B1', group: 'polysemy',
      th: 'ร่องรอย / ลู่วิ่ง / รางรถไฟ (n.); ติดตามความคืบหน้า (v.)',
      clarity: 'จำคู่คำ keep track of = ติดตาม/จำข้อมูลได้ทัน และ lose track of time = เพลินจนลืมเวลา',
      col: ['keep track of', 'lose track of time', 'on the right track'],
      senses: [
        { pos: 'v', meaning: 'ติดตามความคืบหน้าหรือข้อมูลอย่างต่อเนื่อง', example: 'This study planner helps you track your daily vocabulary progress.', translation: 'สมุดวางแผนการเรียนนี้ช่วยให้คุณติดตามความคืบหน้าคำศัพท์รายวันได้' },
        { pos: 'n', meaning: 'เส้นทาง / การติดตามผล (ในสำนวน keep track of, on the right track)', example: 'Keep track of your receipts if you want to claim travel expenses.', translation: 'เก็บและจดจำใบเสร็จของคุณไว้ให้ครบหากต้องการเบิกค่าเดินทาง' }
      ]
    },
    {
      w: 'stick', pos: 'v/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'ติดกาว / ติดค้าง (v.); ยึดมั่นทำตามแผน (stick to); กิ่งไม้ / แท่ง (n.)',
      clarity: 'ในข้อสอบชอบออก stick to + N แปลว่า “ยึดตามแผน/กฎ/งบที่ตั้งไว้ไม่วอกแวก” (= keep to / adhere to)',
      col: ['stick to the plan', 'stick to a budget', 'get stuck in traffic'],
      senses: [
        { pos: 'v', meaning: 'ยึดมั่นทำตามแผนหรือข้อตกลง (stick to + N)', example: 'If we stick to our revision schedule, we will finish all chapters on time.', translation: 'ถ้าพวกเรายึดตามตารางทบทวนอย่างเคร่งครัด เราจะเก็บครบทุกบททันเวลา' },
        { pos: 'v', meaning: 'ติดแน่น หรือติดแหง็กขยับไม่ได้', example: 'The notice was stuck to the glass door with clear tape.', translation: 'ใบประกาศถูกติดไว้กับประตูกระจกด้วยเทปใส' }
      ]
    },
    {
      w: 'strike', pos: 'v/n', cefr: 'B1', group: 'polysemy',
      th: 'ตี / พัดถล่ม (v.); ทำให้รู้สึกประทับใจหรือฉุกคิด (v.); การนัดหยุดงานประท้วง (n.); หาจุดสมดุล (strike a balance)',
      clarity: 'ในบทความชอบออกสำนวน strike a balance between A and B แปลว่า “หาจุดสมดุลที่ลงตัวระหว่าง A กับ B”',
      col: ['strike a balance', 'go on strike', 'a hurricane struck'],
      senses: [
        { pos: 'v', meaning: 'สร้างหรือหาจุดที่ลงตัว (เช่น strike a balance / strike a deal)', example: 'Students must strike a balance between exam prep and restful sleep.', translation: 'นักเรียนต้องหาจุดสมดุลระหว่างการเตรียมสอบกับการนอนหลับพักผ่อน' },
        { pos: 'n/v', meaning: 'การนัดหยุดงานประท้วง / พายุหรือภัยพิบัติพัดถล่ม', example: 'Train services were delayed due to a one-day transport strike.', translation: 'บริการรถไฟล่าช้าเนื่องจากมีการนัดหยุดงานด้านขนส่งเป็นเวลาหนึ่งวัน' }
      ]
    },
    {
      w: 'push', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'ผลัก / กดปุ่ม (v.); ผลักดันหรือเร่งรัด (v./n.)',
      clarity: 'ในบริบทการทำงานและบทความ push for + N แปลว่า “ผลักดันเรียกร้องให้เกิด...” และ push back the deadline แปลว่า “เลื่อนกำหนดส่งออกไป”',
      col: ['push for change', 'push back a deadline', 'push yourself'],
      senses: [
        { pos: 'v', meaning: 'ผลักดันหรือเรียกร้องให้เกิดการเปลี่ยนแปลง (push for)', example: 'Student representatives pushed for longer library hours during finals.', translation: 'ตัวแทนนักศึกษาผลักดันให้ขยายเวลาเปิดห้องสมุดในช่วงสอบปลายภาค' },
        { pos: 'v', meaning: 'ผลัก / เลื่อนกำหนดเวลาออกไป (push back)', example: 'The organizers pushed the rehearsal back by thirty minutes.', translation: 'ผู้จัดงานเลื่อนเวลาซ้อมออกไปอีกสามสิบนาที' }
      ]
    },
    {
      w: 'pull', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'ดึง / ลาก (v.); จอดเทียบข้างทาง (pull over); ถอนตัว (pull out); ร่วมมือกัน (pull together)',
      clarity: 'กริยาพื้นฐานที่พอเติมบุพบทแล้วความหมายเปลี่ยนทันที: pull over = จอดรถข้างทาง, pull out of = ถอนตัวจากโครงการ, pull together = ร่วมแรงร่วมใจกัน',
      col: ['pull together as a team', 'pull over to the side', 'pull out of a deal'],
      senses: [
        { pos: 'v', meaning: 'ดึง / ร่วมแรงร่วมใจกันแก้ปัญหา (pull together)', example: 'When the storm damaged the booth, everyone pulled together to rebuild it.', translation: 'เมื่อพายุพัดซุ้มเสียหาย ทุกคนต่างร่วมแรงร่วมใจกันซ่อมขึ้นใหม่' },
        { pos: 'v', meaning: 'นำรถเข้าจอดชิดขอบทาง (pull over)', example: 'The driver pulled over safely to check the navigation map.', translation: 'คนขับนำรถจอดชิดข้างทางอย่างปลอดภัยเพื่อเช็กแผนที่นำทาง' }
      ]
    },
    {
      w: 'beat', pos: 'v/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'เอาชนะ / ทำได้ดีกว่า (v.); หลีกเลี่ยงไปก่อนเวลา (beat the traffic); จังหวะดนตรี/หัวใจเต้น (n.)',
      clarity: 'ใน Part Speaking ชอบใช้ beat the traffic / beat the heat / beat the deadline แปลว่า “ชิงทำก่อนที่รถจะติด / คลายร้อน / เสร็จก่อนเส้นตาย”',
      col: ['beat the traffic', 'beat the deadline', 'nothing beats...'],
      senses: [
        { pos: 'v', meaning: 'ชิงทำก่อนหรือเอาชนะ (เช่น beat the traffic, beat a record)', example: 'We left at six in the morning to beat the holiday traffic.', translation: 'พวกเราออกเดินทางตั้งแต่หกโมงเช้าเพื่อหนีรถติดช่วงวันหยุด' },
        { pos: 'n', meaning: 'จังหวะดนตรี หรือจังหวะการเต้นของหัวใจ', example: 'Upbeat music with a steady beat helps some runners keep their pace.', translation: 'เพลงจังหวะสนุกที่สม่ำเสมอช่วยให้นักวิ่งบางคนรักษาความเร็วได้ดี' }
      ]
    },
    {
      w: 'hit', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'ตี / ชน / ส่งผลกระทบหนัก (v.); ผลงานหรือสินค้าที่ได้รับความนิยมถล่มทลาย (n.)',
      clarity: 'ในข่าวหรือบทอ่านมักใช้เป็นกริยาแปลว่า “ได้รับผลกระทบอย่างหนัก” (be hit hard by...) และเมื่อเป็นคำนาม a big hit แปลว่า “ฮิตมาก/ประสบความสำเร็จสุดๆ”',
      col: ['be hit hard by', 'a big hit with students', 'hit a record high'],
      senses: [
        { pos: 'v', meaning: 'ส่งผลกระทบต่อ หรือแตะระดับสูงสุด/ต่ำสุด', example: 'Small cafés were hit hard by rising electricity and ingredient costs.', translation: 'ร้านกาแฟขนาดเล็กได้รับผลกระทบอย่างหนักจากค่าไฟและค่าวัตถุดิบที่สูงขึ้น' },
        { pos: 'n', meaning: 'สิ่งหรือกิจกรรมที่ประสบความสำเร็จและได้รับความนิยมมาก', example: 'The outdoor film night was an instant hit with first-year students.', translation: 'งานฉายหนังกลางแปลงได้รับความนิยมทันทีในหมู่นักศึกษาชั้นปีที่หนึ่ง' }
      ]
    },
    {
      w: 'miss', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'พลาด (รถ/โอกาส/ประเด็น); คิดถึง; ขาดเรียนหรือขาดงาน',
      clarity: 'นอกจากแปลว่า “คิดถึง” หรือ “ตกรถ” (miss the bus) ในข้อสอบมักเจอ miss the point แปลว่า “จับประเด็นสำคัญไม่ถูก / เข้าใจผิดประเด็น”',
      col: ['miss the point', 'miss a deadline', 'miss out on an opportunity'],
      senses: [
        { pos: 'v', meaning: 'พลาดโอกาส พลาดกำหนดเวลา หรือไม่เข้าใจประเด็นหลัก', example: 'If you focus only on minor details, you might miss the author’s main point.', translation: 'หากคุณเพ่งเล็งแต่รายละเอียดเล็กน้อย คุณอาจพลาดประเด็นหลักของผู้เขียนได้' },
        { pos: 'v', meaning: 'ไปไม่ทันรถ หรือขาดการเข้าร่วมกิจกรรม', example: 'Hurry up or we will miss the shuttle bus to the exam center.', translation: 'รีบหน่อยไม่อย่างนั้นพวกเราจะตกรถรับส่งไปสนามสอบ' }
      ]
    },
    {
      w: 'cross', pos: 'v/n/adj', cefr: 'A1–B1', group: 'polysemy',
      th: 'ข้าม (ถนน/สะพาน) / ขีดฆ่า (v.); โกรธหรือหงุดหงิด (adj.); นึกออกแวบขึ้นมา (cross one’s mind)',
      clarity: 'สำนวนที่ออกสอบบ่อยคือ It never crossed my mind แปลว่า “ฉันไม่เคยฉุกคิดเรื่องนี้มาก่อนเลย” และ cross out แปลว่า “ขีดฆ่าคำผิดทิ้ง”',
      col: ['cross my mind', 'cross out an error', 'keep your fingers crossed'],
      senses: [
        { pos: 'v', meaning: 'ข้ามฝั่ง หรือแวบเข้ามาในความคิด (cross one’s mind)', example: 'It never crossed my mind that the museum would be closed on Mondays.', translation: 'ฉันไม่เคยฉุกคิดมาก่อนเลยว่าพิพิธภัณฑ์จะปิดทำการในวันจันทร์' },
        { pos: 'v', meaning: 'ขีดฆ่าข้อความที่ไม่ต้องการออก (cross out)', example: 'Simply cross out the wrong word neatly and write your correction above it.', translation: 'แค่ขีดฆ่าคำที่ผิดออกอย่างเรียบร้อยแล้วเขียนคำที่แก้ไว้ด้านบน' }
      ]
    },
    {
      w: 'spread', pos: 'v/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'แพร่กระจาย / ขยายวงกว้าง / ทาหรือกางออก (v./n.)',
      clarity: 'กริยา 3 ช่องรูปเดียวกันหมด (spread–spread–spread) ใช้ได้ทั้งกับข่าวสาร โรคระบาด และการจัดสรรเวลาออกไป (spread the workload over two weeks)',
      col: ['spread awareness', 'spread rapidly', 'spread out over time'],
      senses: [
        { pos: 'v', meaning: 'แพร่กระจายหรือขยายตัวออกไปอย่างรวดเร็ว', example: 'News of the scholarship extension spread quickly across student chat groups.', translation: 'ข่าวการขยายเวลารับสมัครทุนแพร่กระจายอย่างรวดเร็วในกลุ่มแชทของนักศึกษา' },
        { pos: 'v', meaning: 'กระจายงานหรือค่าใช้จ่ายออกเป็นหลายช่วงเวลา', example: 'It is better to spread your revision over four weeks than to cram.', translation: 'การกระจายเวลาอ่านทบทวนออกเป็นสี่สัปดาห์ดีกว่าการอ่านอัดคืนเดียว' }
      ]
    },
    {
      w: 'settle', pos: 'v', cefr: 'B1', group: 'polysemy',
      th: 'ยุติข้อพิพาท / ตกลงกันได้; ชำระบิล; ปรับตัวเข้ากับที่ใหม่ (settle in); ตั้งรกราก',
      clarity: 'ดูคำที่ตามหลัง: settle a dispute/problem = ยุติปัญหา, settle the bill = จ่ายบิล, settle in = ปรับตัวจนคุ้นเคยกับที่เรียนหรือที่ทำงานใหม่, settle for less = ยอมจำใจรับสิ่งที่ด้อยกว่า',
      col: ['settle an argument', 'settle in at university', 'settle the bill'],
      senses: [
        { pos: 'v', meaning: 'หาข้อยุติของปัญหา หรือชำระค่าใช้จ่ายให้เรียบร้อย', example: 'Both neighbors agreed to settle the parking issue peacefully.', translation: 'เพื่อนบ้านทั้งสองฝ่ายตกลงยุติปัญหาเรื่องที่จอดรถกันอย่างสันติ' },
        { pos: 'v', meaning: 'ปรับตัวจนคุ้นชินกับสภาพแวดล้อมใหม่ (settle in)', example: 'It took her only two weeks to settle in at the new dormitory.', translation: 'เธอใช้เวลาเพียงสองสัปดาห์ก็ปรับตัวเข้ากับหอพักแห่งใหม่ได้แล้ว' }
      ]
    },
    {
      w: 'hang', pos: 'v', cefr: 'A2–B1', group: 'polysemy',
      th: 'แขวน / ห้อย; รอสายสักครู่ (hang on); วางสายโทรศัพท์ (hang up); ใช้เวลาสังสรรค์ (hang out)',
      clarity: 'กริยาวลีตระกูล hang ออก Part Speaking บ่อยมาก: Hang on! = รอแป๊บนะ!, hang up = วางสาย, hang out = ไปเที่ยวพักผ่อนกับเพื่อน, get the hang of it = เริ่มจับทาง/ทำเป็นแล้ว',
      col: ['Hang on a second!', 'hang up the phone', 'get the hang of it'],
      senses: [
        { pos: 'v', meaning: 'แขวนสิ่งของ หรือเข้าใจวิธีทำจนคล่อง (get the hang of)', example: 'Grammar formulas seem tricky at first, but you will soon get the hang of them.', translation: 'โครงสร้างไวยากรณ์อาจดูซับซ้อนในตอนแรก แต่เดี๋ยวคุณก็จะจับทางได้เอง' },
        { pos: 'v', meaning: 'รอสักครู่ (hang on) หรือวางสายโทรศัพท์ (hang up)', example: 'Hang on a moment while I grab a pen to write down the phone number.', translation: 'รอสักครู่นะขอฉันหยิบปากกามาจดเบอร์โทรศัพท์ก่อน' }
      ]
    },
    {
      w: 'tie', pos: 'v/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'ผูก / มัด / เชื่อมโยงเข้ากับ (tie to); เสมอกันในการแข่งขัน (v./n.); ความสัมพันธ์ (ties) / เนกไท (n.)',
      clarity: 'ในบทอ่านมักเจอ family/diplomatic ties แปลว่า “สายสัมพันธ์” หรือ be tied to แปลว่า “ผูกติดหรือเชื่อมโยงกับ...” และถ้าเป็นผลแข่ง a tie แปลว่า “คะแนนเสมอกัน”',
      col: ['closely tied to', 'strong community ties', 'end in a tie'],
      senses: [
        { pos: 'v', meaning: 'เชื่อมโยงหรือผูกติดกับปัจจัยอื่น (มักใช้รูป be tied to)', example: 'Academic success is closely tied to consistent daily reading habits.', translation: 'ความสำเร็จทางการเรียนเชื่อมโยงอย่างใกล้ชิดกับนิสัยการอ่านสม่ำเสมอทุกวัน' },
        { pos: 'n', meaning: 'ความสัมพันธ์แน่นแฟ้น (ties) หรือผลคะแนนที่เสมอกัน', example: 'The youth exchange program aims to strengthen cultural ties across ASEAN.', translation: 'โครงการแลกเปลี่ยนเยาวชนมุ่งสร้างความสัมพันธ์ทางวัฒนธรรมให้แน่นแฟ้นทั่วอาเซียน' }
      ]
    },
    {
      w: 'wrap', pos: 'v/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'ห่อ / พัน (v.); สรุปปิดงานหรือปิดประชุม (wrap up)',
      clarity: 'ในบทสนทนาที่ทำงานและห้องเรียนชอบใช้ wrap up แปลว่า “สรุปจบ / ปิดท้ายงานให้เสร็จ” เช่น Let’s wrap up today’s meeting',
      col: ['wrap up a meeting', 'wrap a gift', 'keep under wraps'],
      senses: [
        { pos: 'v', meaning: 'สรุปปิดท้ายการประชุมหรือทำงานชิ้นสุดท้ายให้เสร็จ (wrap up)', example: 'Let us wrap up this section and spend ten minutes on practice questions.', translation: 'เรามาสรุปจบส่วนนี้แล้วใช้เวลาสิบนาทีทำโจทย์ฝึกหัดกันเถอะ' },
        { pos: 'v', meaning: 'ห่อของขวัญหรือพันหุ้มเพื่อป้องกันความเสียหาย', example: 'Fragile glassware should be wrapped carefully in recycled paper.', translation: 'เครื่องแก้วที่แตกหักง่ายควรห่อด้วยกระดาษรีไซเคิลอย่างระมัดระวัง' }
      ]
    },
    {
      w: 'tear', pos: 'v/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'ฉีกขาด / รื้อทำลาย (v. อ่านว่า แทร์); หยดน้ำตา (n. อ่านว่า เทียร์)',
      clarity: 'คำพ้องรูปแต่คนละเสียง! ถ้าเป็นนามอ่านว่า /tɪr/ = น้ำตา แต่ถ้าเป็นกริยาอ่านว่า /ter/ (tear–tore–torn) = ฉีก และคู่คำ wear and tear แปลว่า “การสึกหรอจากการใช้งานปกติ”',
      col: ['normal wear and tear', 'tear down an old building', 'burst into tears'],
      senses: [
        { pos: 'v', meaning: 'ฉีกกระดาษ หรือรื้อถอนอาคารเก่า (tear down)', example: 'The city plans to tear down the abandoned warehouse and build a park.', translation: 'ทางเมืองวางแผนจะรื้อโกดังร้างออกแล้วสร้างเป็นสวนสาธารณะ' },
        { pos: 'n', meaning: 'การสึกหรอตามการใช้งาน (ในสำนวน wear and tear) หรือหยดน้ำตา', example: 'The rental warranty covers technical faults but not normal wear and tear.', translation: 'การรับประกันการเช่าครอบคลุมความบกพร่องทางเทคนิคแต่ไม่รวมการสึกหรอตามปกติ' }
      ]
    },
    {
      w: 'pour', pos: 'v', cefr: 'A2–B1', group: 'polysemy',
      th: 'ริน / เทน้ำ; ฝนตกหนักมาก (pour down); หลั่งไหลเข้ามาไม่ขาดสาย (pour in)',
      clarity: 'ใน Part Speaking ถ้าพูดว่า “It’s pouring outside!” แปลว่า “ข้างนอกฝนกำลังตกหนักมาก (เหมือนเทน้ำ)” และถ้าเป็นข่าว “Applications poured in” แปลว่า “ใบสมัครหลั่งไหลเข้ามาจำนวนมาก”',
      col: ['pouring with rain', 'applications poured in', 'pour a cup of tea'],
      senses: [
        { pos: 'v', meaning: 'ฝนตกหนักมาก หรือผู้คน/ข้อความหลั่งไหลเข้ามา (pour in)', example: 'We waited inside the station because it was pouring with rain outside.', translation: 'พวกเรารออยู่ข้างในสถานีเพราะข้างนอกฝนกำลังตกหนักมาก' },
        { pos: 'v', meaning: 'รินหรือเทของเหลวลงในภาชนะ', example: 'She poured warm milk into a mug before starting her evening reading.', translation: 'เธอรินนมอุ่นใส่แก้วก่อนเริ่มอ่านหนังสือช่วงค่ำ' }
      ]
    },
    {
      w: 'spill', pos: 'v/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'ทำหกเลอะเทอะ / ไหลทะลักออกนอกขอบเขต (v.); คราบที่หกหรือการรั่วไหล (n.)',
      clarity: 'ใช้ได้ทั้งทำน้ำหก (spill coffee on my notes) การรั่วไหลของน้ำมัน (oil spill) และสำนวน spill the beans = เผลอหลุดปากบอกความลับ',
      col: ['spill coffee on', 'an oil spill', 'spill the beans'],
      senses: [
        { pos: 'v', meaning: 'ทำของเหลวหกเลอะโดยไม่ได้ตั้งใจ', example: 'Be careful not to spill water near the computer keyboard.', translation: 'ระวังอย่าทำน้ำหกใกล้คีย์บอร์ดคอมพิวเตอร์' },
        { pos: 'n', meaning: 'การรั่วไหลของสารหรือน้ำมันที่ส่งผลต่อสิ่งแวดล้อม', example: 'Volunteers helped clean the beach after a minor coastal oil spill.', translation: 'อาสาสมัครช่วยกันทำความสะอาดชายหาดหลังเกิดเหตุน้ำมันรั่วไหลเล็กน้อยริมฝั่ง' }
      ]
    },
    {
      w: 'slip', pos: 'v/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'ลื่นไถล / เผลอหลุดหรือลดลง (v.); ลืมไปชั่วขณะ (slip one’s mind); ใบเสร็จหรือแผ่นกระดาษเล็กๆ (n.)',
      clarity: 'สำนวนทองคำของ Part Speaking: “Sorry, it completely slipped my mind!” แปลว่า “ขอโทษที ฉันลืมสนิทไปเลย!”',
      col: ['slip my mind', 'a permission slip', 'slip on a wet floor'],
      senses: [
        { pos: 'v', meaning: 'เผลอลืมไปสนิท (ในสำนวน slip one’s mind) หรือลื่นไถล', example: 'I meant to bring your book back today, but it completely slipped my mind.', translation: 'ฉันตั้งใจจะเอาหนังสือมาคืนเธอวันนี้ แต่ดันลืมสนิทไปเลย' },
        { pos: 'n', meaning: 'แผ่นกระดาษใบแจ้งหรือใบเสร็จสั้นๆ (เช่น deposit slip, permission slip)', example: 'Keep the payment slip as proof of registration for the exam.', translation: 'เก็บสลิปชำระเงินไว้เป็นหลักฐานการลงทะเบียนสอบ' }
      ]
    },
    {
      w: 'rush', pos: 'v/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'รีบเร่ง / รีบร้อนทำ (v.); ความเร่งรีบ / ชั่วโมงเร่งด่วน (rush hour) / ความต้องการที่พุ่งพรวด (n.)',
      clarity: 'ในบทสนทนามักเจอ “There’s no rush” = ไม่ต้องรีบ ค่อยๆ ทำก็ได้ และ “rush into a decision” = ด่วนตัดสินใจเร็วเกินไปโดยไม่คิดให้รอบคอบ',
      col: ['rush hour traffic', 'There is no rush', 'rush into a decision'],
      senses: [
        { pos: 'n', meaning: 'ความเร่งรีบ หรือช่วงเวลาเร่งด่วน (rush hour)', example: 'There is no rush—take a few minutes to double-check your answers.', translation: 'ไม่ต้องรีบนะ ใช้เวลาสักไม่กี่นาทีตรวจทานคำตอบอีกรอบได้เลย' },
        { pos: 'v', meaning: 'รีบร้อนทำโดยไม่ไตร่ตรองให้รอบคอบ (rush into)', example: 'Advisers warn students not to rush into choosing a major without research.', translation: 'อาจารย์ที่ปรึกษาเตือนนักศึกษาว่าอย่าด่วนตัดสินใจเลือกสาขาโดยไม่หาข้อมูลก่อน' }
      ]
    },
    {
      w: 'hurry', pos: 'n/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'ความเร่งรีบ (in a hurry); รีบทำหรือเร่งมือ (hurry up)',
      clarity: 'จำโครงสร้างคู่กับ in: be in a hurry (+ to V) = กำลังรีบมาก เช่น Sorry, I’m in a hurry to catch my bus',
      col: ['in a hurry', 'Hurry up!', 'in no hurry to leave'],
      senses: [
        { pos: 'n', meaning: 'ภาวะเร่งรีบ (ใช้ในสำนวน be in a hurry)', example: 'She was in such a hurry that she grabbed the wrong notebook.', translation: 'เธอรีบมากเสียจนหยิบสมุดจดผิดเล่มติดมือมา' },
        { pos: 'v', meaning: 'เร่งมือหรือรีบเดินทางให้ทันเวลา', example: 'If we do not hurry, all the front-row seats will be taken.', translation: 'ถ้าพวกเราไม่รีบ ที่นั่งแถวหน้าจะถูกจับจองไปหมดก่อน' }
      ]
    },
    {
      w: 'fix', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'ซ่อมแซม / แก้ไขปัญหา (v.); กำหนดวันเวลาให้แน่นอน (v.); ทางแก้เฉพาะหน้า (a quick fix)',
      clarity: 'นอกจากแปลว่า “ซ่อม” แล้ว ในการวางแผนงาน fix a date/time แปลว่า “กำหนดวันเวลาให้ชัดเจนแน่นอน” และคำนาม a quick fix แปลว่า “ทางแก้ปัญหาเฉพาะหน้าชั่วคราว”',
      col: ['fix a problem', 'fix a date for the meeting', 'a quick fix'],
      senses: [
        { pos: 'v', meaning: 'ซ่อมแซม หรือแก้ไขข้อผิดพลาดให้ใช้งานได้ปกติ', example: 'The IT team fixed the login error on the student portal within an hour.', translation: 'ทีมไอทีแก้ไขข้อผิดพลาดการเข้าสู่ระบบบนพอร์ทัลนักศึกษาเสร็จภายในหนึ่งชั่วโมง' },
        { pos: 'v/n', meaning: 'กำหนดวันเวลาแน่นอน หรือทางแก้ปัญหาเฉพาะหน้า (a quick fix)', example: 'Let us fix a date for our final presentation rehearsal.', translation: 'เรามากำหนดวันนัดที่แน่นอนสำหรับซ้อมนำเสนอครั้งสุดท้ายกันเถอะ' }
      ]
    },
    {
      w: 'mend', pos: 'v', cefr: 'B1', group: 'polysemy',
      th: 'ซ่อมแซมเสื้อผ้าหรือสิ่งของที่ชำรุด; ประสานความสัมพันธ์ที่ร้าวฉาน',
      clarity: 'ต่างจาก fix ตรงที่ mend มักใช้กับการเย็บซ่อมเสื้อผ้า หรือใช้ในเชิงเปรียบเปรยเรื่องการคืนดี/ซ่อมความสัมพันธ์ (mend fences / on the mend = อาการป่วยกำลังดีขึ้น)',
      col: ['mend clothes', 'on the mend', 'mend a relationship'],
      senses: [
        { pos: 'v', meaning: 'ซ่อมแซมสิ่งของหรือเสื้อผ้าให้กลับมาใช้ได้แทนการทิ้ง', example: 'Learning to mend torn clothes is an easy way to reduce textile waste.', translation: 'การหัดซ่อมเสื้อผ้าที่ขาดเป็นวิธีง่ายๆ ในการลดขยะสิ่งทอ' },
        { pos: 'v', meaning: 'ฟื้นฟูความสัมพันธ์ หรืออาการป่วยกำลังฟื้นตัว (สำนวน on the mend)', example: 'After resting for three days, his sprained ankle is finally on the mend.', translation: 'หลังจากพักสามวัน ข้อเท้าที่แพลงของเขาก็เริ่มฟื้นตัวดีขึ้นในที่สุด' }
      ]
    },
    {
      w: 'exchange', pos: 'n/v', cefr: 'A2–B1', group: 'polysemy',
      th: 'การแลกเปลี่ยน / โครงการนักเรียนแลกเปลี่ยน (n.); เปลี่ยนสินค้า / แลกเงินตรา (v.); เป็นการตอบแทน (in exchange for)',
      clarity: 'ในข้อสอบเจอได้ 3 บริบท: (1) exchange student = นักเรียนแลกเปลี่ยน (2) exchange an item for a larger size = เปลี่ยนไซส์สินค้า (3) in exchange for = เพื่อแลกกับ...',
      col: ['in exchange for', 'exchange ideas', 'student exchange program'],
      senses: [
        { pos: 'v', meaning: 'นำสินค้าไปเปลี่ยนเป็นชิ้นใหม่ หรือแลกเปลี่ยนความคิดเห็นกัน', example: 'Customers may exchange unworn items within fourteen days with a receipt.', translation: 'ลูกค้าสามารถนำสินค้าที่ยังไม่ได้สวมใส่มาเปลี่ยนได้ภายในสิบสี่วันพร้อมใบเสร็จ' },
        { pos: 'n', meaning: 'การแลกเปลี่ยน (ในสำนวน in exchange for = เพื่อแลกกับ)', example: 'Volunteers receive free event tickets in exchange for four hours of help.', translation: 'อาสาสมัครได้รับบัตรเข้างานฟรีเพื่อแลกกับการช่วยงานสี่ชั่วโมง' }
      ]
    },
    {
      w: 'fee', pos: 'n', cefr: 'A2–B1', group: 'polysemy',
      th: 'ค่าธรรมเนียม / ค่าสมัคร / ค่าเล่าเรียน (tuition fee)',
      clarity: 'แยกคำกลุ่ม “เงินที่ต้องจ่าย” ที่ออกข้อสอบบ่อย: fee = ค่าธรรมเนียม/ค่าบริการวิชาชีพ, fare = ค่าโดยสารรถ/เรือ/เครื่องบิน, fine = ค่าปรับเมื่อทำผิดกฎ, rent = ค่าเช่าที่พัก',
      col: ['registration fee', 'tuition fee', 'waive the fee'],
      senses: [
        { pos: 'n', meaning: 'ค่าธรรมเนียมการสมัครหรือค่าบริการ', example: 'Early applicants do not have to pay the registration fee.', translation: 'ผู้ที่สมัครล่วงหน้าไม่ต้องชำระค่าธรรมเนียมการลงทะเบียน' },
        { pos: 'n', meaning: 'ค่าเล่าเรียนหรือค่าเข้าชมสถานที่ (entrance/tuition fee)', example: 'The museum charges a small entrance fee for adults, while students enter free.', translation: 'พิพิธภัณฑ์เก็บค่าเข้าชมเพียงเล็กน้อยสำหรับผู้ใหญ่ ส่วนนักเรียนเข้าชมฟรี' }
      ]
    },
    {
      w: 'tip', pos: 'n/v', cefr: 'A2–B1', group: 'polysemy',
      th: 'เคล็ดลับ / คำแนะนำสั้นๆ ที่ใช้ได้จริง (n.); เงินทิป (n./v.); ปลายสุด (n.); ทำเอียงคว่ำ (tip over)',
      clarity: 'ในบทความสำหรับนักเรียน study tips / practical tips แปลว่า “เคล็ดลับที่ใช้ได้ผลจริง” และสำนวน on the tip of my tongue แปลว่า “ติดอยู่ที่ริมฝีปาก (นึกชื่อเกือบออกแล้ว)”',
      col: ['practical study tips', 'leave a tip', 'on the tip of my tongue'],
      senses: [
        { pos: 'n', meaning: 'เคล็ดลับหรือเทคนิคสั้นๆ ที่นำไปใช้ได้ทันที', example: 'The speaker shared three practical tips for managing exam anxiety.', translation: 'วิทยากรแบ่งปันเคล็ดลับที่ใช้ได้จริงสามข้อในการจัดการความกังวลช่วงสอบ' },
        { pos: 'n/v', meaning: 'เงินทิปสำหรับพนักงานบริการ หรือส่วนปลายสุด', example: 'The answer was right on the tip of my tongue, but I could not recall the name.', translation: 'คำตอบติดอยู่ที่ริมฝีปากนี่เอง แต่ฉันดันนึกชื่อไม่ออก' }
      ]
    },
    {
      w: 'board', pos: 'n/v', cefr: 'A2–B1', group: 'polysemy',
      th: 'กระดานแจ้งข่าว (bulletin board); คณะกรรมการบริหาร (the board); ขึ้นเครื่องบิน/รถไฟ/เรือ (v.)',
      clarity: '3 ความหมายที่ออกในข้อสอบ TGAT1 ตลอด: (1) notice board = บอร์ดประกาศ (2) board of directors = คณะกรรมการบริหาร (3) board the plane / boarding pass = ขึ้นเครื่องบิน',
      col: ['bulletin board', 'board the flight', 'across the board'],
      senses: [
        { pos: 'v', meaning: 'ก้าวขึ้นโดยสารเครื่องบิน รถไฟ หรือเรือ', example: 'Passengers with small children are invited to board the aircraft first.', translation: 'ผู้โดยสารที่เดินทางพร้อมเด็กเล็กได้รับเชิญให้ขึ้นเครื่องบินก่อน' },
        { pos: 'n', meaning: 'คณะกรรมการบริหาร หรือกระดานติดประกาศ', example: 'The school board approved extra funding for science laboratory equipment.', translation: 'คณะกรรมการโรงเรียนอนุมัติงบประมาณเพิ่มเติมสำหรับอุปกรณ์ห้องปฏิบัติการวิทยาศาสตร์' }
      ]
    },
    {
      w: 'sign', pos: 'n/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'ป้ายสัญลักษณ์ (n.); สัญญาณหรือลางบอกเหตุ (n.); เซ็นชื่อ / ลงทะเบียน (sign up)',
      clarity: 'ใน Reading มักแปลว่า “สัญญาณบ่งชี้” (show signs of improvement) และเมื่อเป็นกริยาวลี sign up for + N แปลว่า “ลงชื่อสมัครเข้าร่วม”',
      col: ['sign up for a course', 'show signs of recovery', 'traffic sign'],
      senses: [
        { pos: 'v', meaning: 'เซ็นชื่อในเอกสาร หรือลงชื่อสมัคร (sign up for)', example: 'Over fifty students signed up for the weekend coding bootcamp.', translation: 'มีนักศึกษากว่าห้าสิบคนลงชื่อสมัครเข้าค่ายเขียนโปรแกรมช่วงสุดสัปดาห์' },
        { pos: 'n', meaning: 'สัญญาณบ่งชี้ถึงแนวโน้มหรืออาการ (show signs of)', example: 'Early survey results show encouraging signs of higher reading engagement.', translation: 'ผลสำรวจเบื้องต้นแสดงสัญญาณที่น่าพอใจของความสนใจในการอ่านที่สูงขึ้น' }
      ]
    },
    {
      w: 'post', pos: 'n/v', cefr: 'A2–B1', group: 'polysemy',
      th: 'โพสต์ประกาศออนไลน์ / ส่งไปรษณีย์ (v.); ตำแหน่งงาน / เสา / ไปรษณีย์ (n.)',
      clarity: 'ในประกาศรับสมัครงาน apply for a post แปลว่า “สมัครตำแหน่งงาน” (= position) และ keep someone posted แปลว่า “คอยอัปเดตข่าวสารให้ทราบเรื่อยๆ”',
      col: ['keep me posted', 'apply for a teaching post', 'post the schedule online'],
      senses: [
        { pos: 'v', meaning: 'ติดประกาศหรือเผยแพร่ข้อมูล (และสำนวน keep someone posted = คอยแจ้งข่าว)', example: 'Please keep me posted if the meeting room changes this afternoon.', translation: 'ช่วยอัปเดตบอกฉันด้วยนะถ้าบ่ายนี้มีการเปลี่ยนห้องประชุม' },
        { pos: 'n', meaning: 'ตำแหน่งหน้าที่การงานในองค์กร', example: 'She was offered a full-time research post at the institute after graduation.', translation: 'เธอได้รับเสนองานในตำแหน่งนักวิจัยเต็มเวลาที่สถาบันหลังเรียนจบ' }
      ]
    },
    {
      w: 'session', pos: 'n', cefr: 'A2–B1', group: 'polysemy',
      th: 'ช่วงเวลาการประชุม การเรียน การติว หรือการฝึกอบรมแต่ละรอบ',
      clarity: 'คำยอดฮิตในประกาศมหาวิทยาลัยและตารางงาน TGAT1 (เจอในคลังข้อสอบกว่า 40 ครั้ง): orientation session, Q&A session, afternoon session = รอบ/ช่วงกิจกรรม',
      col: ['Q&A session', 'training session', 'morning session'],
      senses: [
        { pos: 'n', meaning: 'รอบการอบรม การเรียน หรือการสัมมนาแต่ละช่วงเวลา', example: 'Each workshop session lasts forty-five minutes and is followed by a short break.', translation: 'เวิร์กชอปแต่ละรอบใช้เวลาสี่สิบห้านาทีและตามด้วยช่วงพักสั้นๆ' },
        { pos: 'n', meaning: 'ช่วงถามตอบหรือให้คำปรึกษาเฉพาะเรื่อง', example: 'Students can ask about scholarships during the live Q&A session.', translation: 'นักศึกษาสามารถสอบถามเรื่องทุนการศึกษาได้ในช่วงถามตอบสด' }
      ]
    },
    {
      w: 'version', pos: 'n', cefr: 'A2–B1', group: 'polysemy',
      th: 'รุ่น / ฉบับปรับปรุง (เช่น updated version); เรื่องเล่าในมุมมองของแต่ละคน',
      clarity: 'เจอบ่อยในอีเมลแจ้งแก้ไขเอกสาร: the latest/revised version = ฉบับแก้ไขล่าสุด, trial version = รุ่นทดลองใช้',
      col: ['the latest version', 'a revised version', 'digital version'],
      senses: [
        { pos: 'n', meaning: 'เอกสารหรือซอฟต์แวร์ฉบับปรับปรุง/รุ่นต่างๆ', example: 'Please download the revised version of the timetable before Monday.', translation: 'กรุณาดาวน์โหลดตารางเรียนฉบับปรับปรุงก่อนวันจันทร์' },
        { pos: 'n', meaning: 'รูปแบบที่ดัดแปลงให้เหมาะกับสื่อหรือกลุ่มผู้ใช้', example: 'An audio version of the textbook is available for visually impaired learners.', translation: 'มีตำราเรียนฉบับเสียงสำหรับผู้เรียนที่มีความบกพร่องทางการมองเห็น' }
      ]
    },
    {
      w: 'single', pos: 'adj/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'เพียงอันเดียว / เดี่ยว / โสด (adj.); เลือกเจาะจงออกมา (single out)',
      clarity: 'เมื่อใช้เน้นย้ำ not a single + N แปลว่า “ไม่มีเลยแม้แต่อันเดียว” และกริยาวลี single out แปลว่า “หยิบยกหรือเจาะจงเลือกออกมาเป็นพิเศษ”',
      col: ['not a single mistake', 'every single day', 'single out for praise'],
      senses: [
        { pos: 'adj', meaning: 'เพียงหนึ่งเดียว (มักใช้เน้นใน every single... หรือ not a single...)', example: 'She practiced reading passages every single day for two months.', translation: 'เธอฝึกทำบทอ่านทุกๆ วันไม่เว้นเลยตลอดสองเดือน' },
        { pos: 'v', meaning: 'ระบุเจาะจงเลือกออกมาชมเชยหรือกล่าวถึง (single out)', example: 'The principal singled out the volunteer team for their outstanding effort.', translation: 'ผู้อำนวยการกล่าวชมเชยทีมอาสาสมัครเป็นพิเศษสำหรับความทุ่มเทที่โดดเด่น' }
      ]
    },
    {
      w: 'return', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'กลับมา / นำไปคืน (v.); การกลับมา / ผลตอบแทน (n.); เป็นการตอบแทน (in return)',
      clarity: 'ข้อควรระวัง Error/Text Completion: return แปลว่า “กลับ” อยู่แล้ว จึงห้ามใช้ return back ซ้ำซ้อน! และจำสำนวน in return (for) = เป็นการตอบแทน',
      col: ['in return for', 'return a library book', 'a return ticket'],
      senses: [
        { pos: 'v', meaning: 'นำสิ่งของไปคืน หรือเดินทางกลับมายังที่เดิม', example: 'Borrowed laptops must be returned to the counter before five o’clock.', translation: 'โน้ตบุ๊กที่ยืมไปต้องนำมาคืนที่เคาน์เตอร์ก่อนเวลาห้าโมงเย็น' },
        { pos: 'n', meaning: 'สิ่งตอบแทน (ในสำนวน in return / in return for)', example: 'He helped me edit my slides, so I bought him lunch in return.', translation: 'เขาช่วยฉันแก้สไลด์ ฉันเลยเลี้ยงมื้อเที่ยงเขาเป็นการตอบแทน' }
      ]
    },
    {
      w: 'council', pos: 'n', cefr: 'B1', group: 'polysemy',
      th: 'สภา / คณะกรรมการบริหารท้องถิ่นหรือองค์กรนักศึกษา (เช่น student council, city council)',
      clarity: 'ระวังสับสนกับ counsel (คำแนะนำ/ที่ปรึกษากฎหมาย): council (ลงท้าย -cil) คือ “คณะกรรมการ/สภา” เช่น Student Council = สภานักเรียน, City Council = สภาเมือง',
      col: ['student council', 'city council', 'local council'],
      senses: [
        { pos: 'n', meaning: 'สภานักเรียนหรือคณะกรรมการบริหารส่วนท้องถิ่น', example: 'The student council organized a book swap to help freshmen save money.', translation: 'สภานักเรียนจัดกิจกรรมแลกเปลี่ยนหนังสือเพื่อช่วยน้องใหม่ประหยัดค่าใช้จ่าย' },
        { pos: 'n', meaning: 'หน่วยงานเทศบาลหรือสภาเมืองที่ดูแลบริการสาธารณะ', example: 'The local council installed solar streetlights along the cycling path.', translation: 'สภาเทศบาลท้องถิ่นติดตั้งไฟถนนพลังงานแสงอาทิตย์ตลอดแนวทางปั่นจักรยาน' }
      ]
    },
    {
      w: 'event', pos: 'n', cefr: 'A1–B1', group: 'polysemy',
      th: 'งานกิจกรรม / เหตุการณ์สำคัญ; ในกรณีที่เกิด... (in the event of)',
      clarity: 'นอกจากแปลว่า “งานอีเวนต์/กิจกรรม” แล้ว ในประกาศทางการชอบออกสำนวน in the event of + N แปลว่า “ในกรณีที่เกิด...” (= in case of) เช่น in the event of rain/fire',
      col: ['in the event of rain', 'charity event', 'a series of events'],
      senses: [
        { pos: 'n', meaning: 'งานกิจกรรมหรือรายการแข่งขันที่จัดขึ้น', example: 'Volunteers are needed to welcome guests at Friday’s charity event.', translation: 'ต้องการอาสาสมัครมาช่วยต้อนรับแขกในงานการกุศลวันศุกร์นี้' },
        { pos: 'n', meaning: 'กรณีหรือเหตุการณ์ที่ไม่คาดคิด (ในสำนวน in the event of)', example: 'In the event of heavy rain, the concert will move to the indoor gym.', translation: 'ในกรณีที่ฝนตกหนัก คอนเสิร์ตจะย้ายไปจัดในโรงยิมในร่มแทน' }
      ]
    },
    {
      w: 'extra', pos: 'adj/adv/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'เพิ่มเติม / พิเศษ / ที่เกินมาจากปกติ (เช่น extra charge, extra time)',
      clarity: 'มักเจอในใบโฆษณาและประกาศเงื่อนไข: at no extra cost/charge = ไม่มีค่าใช้จ่ายเพิ่มเติม (= ฟรี)',
      col: ['at no extra cost', 'extra time', 'put in extra effort'],
      senses: [
        { pos: 'adj', meaning: 'ที่เพิ่มขึ้นมาเหนือจากปกติ (เช่น เวลาเพิ่ม หรือค่าธรรมเนียมเพิ่ม)', example: 'Registered members can join the online workshop at no extra cost.', translation: 'สมาชิกที่ลงทะเบียนแล้วสามารถเข้าร่วมเวิร์กชอปออนไลน์ได้โดยไม่มีค่าใช้จ่ายเพิ่มเติม' },
        { pos: 'adv', meaning: 'เป็นพิเศษ (วางหน้า adj. เช่น extra careful)', example: 'Please be extra careful when handling the microscope lenses.', translation: 'กรุณาระมัดระวังเป็นพิเศษเมื่อจับเลนส์กล้องจุลทรรศน์' }
      ]
    },
    {
      w: 'regular', pos: 'adj/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'เป็นประจำสม่ำเสมอ; ขนาดปกติทั่วไป (ไม่ใช่ไซส์พิเศษ); ลูกค้าประจำ (n.)',
      clarity: 'แยก 2 บริบท: (1) regular exercise / on a regular basis = ทำเป็นประจำสม่ำเสมอ (2) regular price / regular size = ราคาปกติ (ยังไม่ลด) / ขนาดมาตรฐาน',
      col: ['on a regular basis', 'regular price', 'regular exercise'],
      senses: [
        { pos: 'adj', meaning: 'ที่เกิดขึ้นอย่างสม่ำเสมอเป็นประจำ', example: 'Taking regular breaks during long study hours improves concentration.', translation: 'การพักเบรกอย่างสม่ำเสมอระหว่างอ่านหนังสือติดต่อกันนานๆ ช่วยให้สมาธิดีขึ้น' },
        { pos: 'adj', meaning: 'ระดับหรือราคาปกติทั่วไป (ตรงข้ามกับราคาพิเศษหรือขนาดพิเศษ)', example: 'Tickets bought at the door will be sold at the regular price of 300 baht.', translation: 'บัตรที่ซื้อหน้างานจะจำหน่ายในราคาปกติ 300 บาท' }
      ]
    },
    {
      w: 'shade', pos: 'n/v', cefr: 'A2–B1', group: 'polysemy',
      th: 'ร่มเงาบังแดด (in the shade); เฉดสีหรือความต่างเล็กน้อยของความหมาย; บังแสงแดด (v.)',
      clarity: 'ระวังสับสนกับ shadow: shadow = เงาดำที่เป็นรูปร่างตามพื้น, ส่วน shade = ร่มเงาเย็นๆ ที่เราไปหลบแดด (sit in the shade) หรือเฉดสี/เฉดความหมาย',
      col: ['sit in the shade', 'keep in the shade', 'shades of meaning'],
      senses: [
        { pos: 'n', meaning: 'ร่มเงาสำหรับหลบแสงแดดและความร้อน', example: 'Young seedlings should be kept in the shade during the hottest afternoon hours.', translation: 'ต้นกล้าอ่อนควรเก็บไว้ในร่มเงาในช่วงบ่ายที่แดดร้อนจัดที่สุด' },
        { pos: 'n', meaning: 'เฉดสี หรือความแตกต่างละเอียดอ่อนของความหมาย', example: 'Understanding different shades of meaning helps you pick the best synonym.', translation: 'การเข้าใจความต่างเล็กน้อยของความหมายช่วยให้คุณเลือกคำพ้องที่ตรงที่สุดได้' }
      ]
    },
    {
      w: 'floor', pos: 'n/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'พื้นห้อง / ชั้นของอาคาร (เช่น the second floor); สิทธิ์ในการพูดในที่ประชุม (take the floor)',
      clarity: 'ในประกาศอาคารเรียนมักบอกชั้น เช่น on the ground/third floor และในที่ประชุม take/have the floor แปลว่า “ได้รับสิทธิ์เป็นผู้พูดต่อหน้าผู้ฟัง”',
      col: ['on the ground floor', 'take the floor', 'wet floor sign'],
      senses: [
        { pos: 'n', meaning: 'ชั้นต่างๆ ของอาคาร หรือพื้นห้อง', example: 'The language lab has been moved to the third floor of Building B.', translation: 'ห้องปฏิบัติการภาษาย้ายไปอยู่ที่ชั้นสามของอาคาร B แล้ว' },
        { pos: 'n', meaning: 'เวทีหรือสิทธิ์ในการอภิปรายในที่ประชุม (take/open the floor)', example: 'After her twenty-minute talk, the speaker opened the floor to questions.', translation: 'หลังจากบรรยายยี่สิบนาที วิทยากรก็เปิดโอกาสให้ผู้ฟังซักถาม' }
      ]
    },
    {
      w: 'figure', pos: 'n/v', cefr: 'A2–B1', group: 'polysemy',
      th: 'ตัวเลขสถิติ (n.); บุคคลสำคัญ (n.); แผนภาพประกอบ (n.); คาดคิด / หาคำตอบได้ (figure out)',
      clarity: 'ในบทความ TGAT1 คำว่า figures (พหูพจน์) มักแปลว่า “ข้อมูลตัวเลข/สถิติ” ไม่ใช่รูปร่าง! ส่วน a public figure = บุคคลสาธารณะ และ figure out = คิดหาคำตอบจนเข้าใจ',
      col: ['official figures show', 'a key figure in history', 'figure out the answer'],
      senses: [
        { pos: 'n', meaning: 'ข้อมูลตัวเลขหรือสถิติทางการ', example: 'Recent figures show a steady rise in electric bus ridership.', translation: 'ตัวเลขสถิติล่าสุดแสดงให้เห็นว่ายอดผู้ใช้รถเมล์ไฟฟ้าเพิ่มขึ้นอย่างต่อเนื่อง' },
        { pos: 'v', meaning: 'คิดทำความเข้าใจหรือหาทางแก้ปัญหาได้ (figure out)', example: 'It took us a few minutes to figure out how the ticket machine worked.', translation: 'พวกเราใช้เวลาสักพักกว่าจะเข้าใจวิธีใช้งานตู้ขายตั๋วอัตโนมัติ' }
      ]
    },
    {
      w: 'run', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'วิ่ง (v.); บริหารจัดการกิจการ (v.); เปิดใช้งานหรือให้บริการตามรอบ (v.); ในระยะยาว (in the long run)',
      clarity: 'เมื่อใช้กับธุรกิจ/โครงการ run a café / run a workshop แปลว่า “บริหาร/จัดทำ” และเมื่อใช้กับรถโดยสาร Buses run every 15 minutes แปลว่า “วิ่งให้บริการทุก 15 นาที”',
      col: ['run a business', 'in the long run', 'run out of time'],
      senses: [
        { pos: 'v', meaning: 'บริหารกิจการ ดูแลโครงการ หรือเดินรถให้บริการตามเวลา', example: 'Free campus shuttle buses run every fifteen minutes during exam week.', translation: 'รถชัตเทิลบัสฟรีของมหาวิทยาลัยวิ่งให้บริการทุกสิบห้านาทีในช่วงสัปดาห์สอบ' },
        { pos: 'n', meaning: 'ช่วงระยะเวลาต่อเนื่อง (ในสำนวน in the short/long run)', example: 'Buying a durable water bottle saves money in the long run.', translation: 'การซื้อขวดน้ำที่ทนทานช่วยประหยัดเงินได้ในระยะยาว' }
      ]
    },
    {
      w: 'fair', pos: 'adj/n', cefr: 'A2–B1', group: 'polysemy',
      th: 'ยุติธรรม / สมเหตุสมผล (adj.); พอใช้ได้ / มากพอสมควร (a fair amount); งานแฟร์หรืองานนิทรรศการ (n.)',
      clarity: 'ระวัง 3 ความหมาย: (1) fair play / That’s fair = ยุติธรรม (2) a book/career fair = งานแสดงหนังสือ/งานแนะแนวอาชีพ (3) a fair number of = จำนวนไม่น้อยเลยทีเดียว',
      col: ['career fair', 'fair enough', 'a fair amount of work'],
      senses: [
        { pos: 'n', meaning: 'งานนิทรรศการหรืองานแสดงสินค้า/การศึกษา (เช่น book fair, job fair)', example: 'More than thirty universities set up booths at the annual education fair.', translation: 'มหาวิทยาลัยกว่าสามสิบแห่งมาตั้งบูธในงานนิทรรศการการศึกษาประจำปี' },
        { pos: 'adj', meaning: 'ยุติธรรมและสมเหตุสมผล (หรือในสำนวน Fair enough = ก็ฟังดูมีเหตุผลดี)', example: 'To be fair to all applicants, late submissions cannot be accepted.', translation: 'เพื่อความยุติธรรมต่อผู้สมัครทุกคน จึงไม่สามารถรับงานที่ส่งล่าช้าได้' }
      ]
    },

    /* ---- Group 2: Nuance Modifiers, Prepositional Adjectives & Confusable Twins (35 items) ---- */
    {
      w: 'still', pos: 'adv/adj', cefr: 'A1–B1', group: 'nuance',
      th: 'ยังคง...อยู่ (adv.); อย่างไรก็ตาม / ถึงกระนั้น (adv. ต้นประโยค); นิ่งสงบ (adj.)',
      clarity: 'จุดที่คน B1 มักพลาด: ถ้า Still, วางต้นประโยคแล้วมีลูกน้ำตามหลัง จะไม่ได้แปลว่า “ยังคง” แต่เป็นคำเชื่อมขัดแย้งแปลว่า “อย่างไรก็ตาม / ถึงกระนั้นก็ตาม” (= Nevertheless)',
      col: ['Still, we must be careful', 'stand still', 'even better still'],
      senses: [
        { pos: 'adv', meaning: 'ยังคงดำเนินอยู่เหมือนเดิม', example: 'Tickets for the Saturday workshop are still available online.', translation: 'บัตรสำหรับเวิร์กชอปวันเสาร์ยังคงมีว่างให้จองออนไลน์อยู่' },
        { pos: 'adv', meaning: 'อย่างไรก็ตาม / ถึงกระนั้น (วางต้นประโยคคั่นด้วยลูกน้ำ)', example: 'The practice test was tough; still, it showed me exactly what to review.', translation: 'ข้อสอบฝึกหัดชุดนี้ยากมาก อย่างไรก็ตาม มันช่วยให้ฉันเห็นชัดเลยว่าต้องทวนเรื่องไหน' }
      ]
    },
    {
      w: 'even', pos: 'adv/adj', cefr: 'A2–B1', group: 'nuance',
      th: 'แม้กระทั่ง / ยิ่งกว่านั้นอีก (ใช้หน้าขั้นกว่า เช่น even better); เรียบเสมอกัน / เลขคู่ / เท่ากัน (adj.)',
      clarity: 'จำ 3 บทบาท: (1) even + ขั้นกว่า (even faster) = เร็วยิ่งขึ้นไปอีก (2) even though / even if = แม้ว่า / ต่อให้...ก็ตาม (3) an even surface / even numbers = พื้นเรียบ / เลขคู่',
      col: ['even more important', 'even though', 'break even'],
      senses: [
        { pos: 'adv', meaning: 'เน้นย้ำความคาดไม่ถึง หรือวางหน้าคำขั้นกว่า (แปลว่า ยิ่ง...ขึ้นไปอีก)', example: 'Reading aloud makes new vocabulary even easier to remember.', translation: 'การอ่านออกเสียงทำให้คำศัพท์ใหม่ยิ่งจำง่ายขึ้นไปอีก' },
        { pos: 'adj', meaning: 'เท่าเทียมกัน สม่ำเสมอ หรือไม่ขาดทุนไม่กำไร (break even)', example: 'Spread the paint in an even layer so it dries smoothly.', translation: 'ทาสีให้เป็นชั้นที่เรียบสม่ำเสมอกันเพื่อจะได้แห้งอย่างเรียบเนียน' }
      ]
    },
    {
      w: 'just', pos: 'adv/adj', cefr: 'A1–B1', group: 'nuance',
      th: 'เพิ่งจะ / แค่เพียง / พอดีเป๊ะ (adv.); ยุติธรรมและถูกต้อง (adj.)',
      clarity: 'สำนวนออกสอบบ่อย: just about to + V = กำลังจะ...อยู่พอดี, just in case = เผื่อเหนียวไว้ก่อน, และถ้าเป็น adj. (a just society) แปลว่า “ยุติธรรม” (= fair)',
      col: ['just in case', 'just about to leave', 'just as important'],
      senses: [
        { pos: 'adv', meaning: 'เพิ่งจะเกิดขึ้นเมื่อกี้ หรือเพียงแค่', example: 'I was just about to text you when you walked into the room.', translation: 'ฉันกำลังจะพิมพ์ข้อความหาเธออยู่พอดีตอนที่เธอเดินเข้ามาในห้อง' },
        { pos: 'adj', meaning: 'ยุติธรรมและสมควรแก่เหตุ (ความหมายทางการ)', example: 'A just grading system evaluates every student by the same clear rubric.', translation: 'ระบบการให้คะแนนที่ยุติธรรมจะประเมินนักเรียนทุกคนด้วยเกณฑ์ที่ชัดเจนเดียวกัน' }
      ]
    },
    {
      w: 'pretty', pos: 'adv/adj', cefr: 'A1–B1', group: 'nuance',
      th: 'ค่อนข้างมาก / ทีเดียว (adv. ขยาย adj./adv. อื่น); น่ารัก / สวยงาม (adj.)',
      clarity: 'ใน Part Speaking คำว่า pretty ที่วางหน้า adj. ไม่ได้แปลว่า “สวย”! เช่น pretty hard / pretty sure / pretty much แปลว่า “ค่อนข้างยากมาก / มั่นใจมาก / แทบจะทั้งหมด”',
      col: ['pretty sure', 'pretty much finished', 'pretty tough'],
      senses: [
        { pos: 'adv', meaning: 'ค่อนข้างมาก (ใช้ในภาษาพูดและบทสนทนา TGAT1 บ่อยมาก)', example: 'I am pretty sure the registration counter stays open until four.', translation: 'ฉันค่อนข้างมั่นใจว่าเคาน์เตอร์ลงทะเบียนเปิดถึงสี่โมงเย็นนะ' },
        { pos: 'adv', meaning: 'แทบจะทั้งหมด / เกือบเสร็จสมบูรณ์ (ในสำนวน pretty much)', example: 'We have pretty much finished preparing the slides for tomorrow.', translation: 'พวกเราทำสไลด์สำหรับพรุ่งนี้เสร็จแทบจะครบทั้งหมดแล้ว' }
      ]
    },
    {
      w: 'fairly', pos: 'adv', cefr: 'B1', group: 'nuance',
      th: 'ค่อนข้าง (ในระดับปานกลาง พอประมาณ); อย่างยุติธรรม',
      clarity: 'เทียบระดับ “ค่อนข้าง” 4 ตัว: fairly = ค่อนข้างนิดหน่อย (เบาที่สุด) < quite = ค่อนข้างมาก < rather / pretty = ค่อนข้างมากทีเดียว (โดย rather มักใช้กับเรื่องลบหรือเรื่องที่เกินคาด)',
      col: ['fairly easy', 'fairly common', 'treated fairly'],
      senses: [
        { pos: 'adv', meaning: 'ค่อนข้าง (ในระดับปานกลาง ไม่มากไม่น้อย)', example: 'The first ten questions on the practice test were fairly straightforward.', translation: 'คำถามสิบข้อแรกในชุดฝึกหัดค่อนข้างตรงไปตรงมาไม่ซับซ้อน' },
        { pos: 'adv', meaning: 'อย่างยุติธรรมและเท่าเทียมกัน', example: 'Group tasks were divided fairly among all five members.', translation: 'งานกลุ่มถูกแบ่งอย่างยุติธรรมในหมู่สมาชิกทั้งห้าคน' }
      ]
    },
    {
      w: 'quite', pos: 'adv', cefr: 'A2–B1', group: 'nuance',
      th: 'ค่อนข้างมาก / ทีเดียว; อย่างสมบูรณ์ (เมื่อใช้กับคำสุดขั้ว เช่น quite right, quite sure)',
      clarity: 'สังเกตตำแหน่ง a/an: quite a/an + adj. + N (เช่น quite a long time = นานพอดูเลย) และ not quite = ยังไม่ถึงกับ...ทีเดียว (เช่น I’m not quite ready)',
      col: ['quite a few (= many)', 'not quite ready', 'quite different'],
      senses: [
        { pos: 'adv', meaning: 'ค่อนข้างมาก (และสำนวน quite a few + พหูพจน์ = มีจำนวนไม่น้อยเลย)', example: 'Quite a few students chose to take the mock exam on Saturday morning.', translation: 'มีนักเรียนจำนวนไม่น้อยเลยที่เลือกสอบจำลองในเช้าวันเสาร์' },
        { pos: 'adv', meaning: 'ยังไม่ครบหรือยังไม่ถึงขั้นนั้นทีเดียว (เมื่อใช้รูป not quite)', example: 'I am not quite sure whether the seminar starts at nine or nine-thirty.', translation: 'ฉันยังไม่ค่อยแน่ใจนักว่างานสัมมนาเริ่มเก้าโมงหรือเก้าโมงครึ่ง' }
      ]
    },
    {
      w: 'rather', pos: 'adv', cefr: 'A2–B1', group: 'nuance',
      th: 'ค่อนข้างมาก (มักใช้กับเรื่องลบหรือเรื่องที่น่าประหลาดใจ); แทนที่จะเป็น (rather than); อยากจะ...มากกว่า (would rather)',
      clarity: '3 โครงสร้างที่ออกข้อสอบบ่อยมาก: (1) rather difficult/cold = ค่อนข้างยาก/หนาว (2) A rather than B = เลือก A แทนที่จะเป็น B (3) would rather + V1 (ไม่ผัน!) = อยากจะ...มากกว่า',
      col: ['rather than', 'would rather stay', 'rather surprising'],
      senses: [
        { pos: 'adv', meaning: 'แทนที่จะเป็น (rather than) หรืออยากจะ...มากกว่า (would rather + V1)', example: 'Many commuters would rather take the skytrain than sit in traffic.', translation: 'คนเดินทางจำนวนมากอยากนั่งรถไฟฟ้ามากกว่านั่งติดอยู่ในรถ' },
        { pos: 'adv', meaning: 'ค่อนข้างมาก (มักใช้กับสิ่งที่ยากหรือเกินความคาดหมาย)', example: 'The instructions for the new lab software were rather confusing at first.', translation: 'คำแนะนำของซอฟต์แวร์แล็บตัวใหม่ค่อนข้างชวนสับสนทีเดียวในตอนแรก' }
      ]
    },
    {
      w: 'hardly', pos: 'adv', cefr: 'A2–B1', group: 'nuance',
      th: 'แทบจะไม่...เลย (มีความหมายเป็นปฏิเสธ = almost not)',
      clarity: 'จุดที่คนโดนหลอกบ่อยที่สุด: hardly ไม่ได้แปลว่า “อย่างหนัก” (อย่างหนักใช้คำว่า hard เช่น work hard)! ส่วน hardly = แทบจะไม่ จึงห้ามใส่ not ซ้ำซ้อน และใช้คู่กับ any/ever (hardly any, hardly ever)',
      col: ['hardly ever', 'hardly any time left', 'could hardly believe'],
      senses: [
        { pos: 'adv', meaning: 'แทบจะไม่...เลย (มีความหมายเชิงลบในตัวเอง)', example: 'The speaker talked so softly that people in the back could hardly hear.', translation: 'ผู้พูดพูดเบาเสียจนคนที่นั่งด้านหลังแทบจะไม่ได้ยินเลย' },
        { pos: 'adv', meaning: 'แทบจะไม่เคย (hardly ever) หรือแทบไม่มีเหลือ (hardly any)', example: 'There were hardly any empty seats left ten minutes before the lecture.', translation: 'แทบไม่เหลือที่นั่งว่างเลยตั้งแต่สิบนาทีก่อนการบรรยายจะเริ่ม' }
      ]
    },
    {
      w: 'scarcely', pos: 'adv', cefr: 'B1–B2', group: 'nuance',
      th: 'แทบจะไม่ / เพิ่งจะ...ไม่ทันไรก็ (Scarcely had ... when ...)',
      clarity: 'อยู่ในตระกูลเดียวกับ hardly / barely / rarely (แปลว่า แทบจะไม่) ถ้าวางขึ้นต้นประโยคต้องกลับเอาช่วยกริยาขึ้นหน้าประธาน (Inversion): Scarcely had we arrived when it started to rain',
      col: ['scarcely any', 'scarcely believable', 'scarcely had... when...'],
      senses: [
        { pos: 'adv', meaning: 'แทบจะไม่ (= hardly / barely)', example: 'She had scarcely enough time to eat lunch between her two exams.', translation: 'เธอแทบไม่มีเวลามากพอจะกินมื้อเที่ยงเลยระหว่างการสอบสองวิชา' },
        { pos: 'adv', meaning: 'เพิ่งจะ...ไม่ทันไรก็เกิดอีกเหตุการณ์หนึ่งขึ้น', example: 'Scarcely had the bell rung when the students rushed out to the courtyard.', translation: 'เสียงกริ่งเพิ่งดังขึ้นไม่ทันไร นักเรียนก็พากันวิ่งกรูออกไปที่ลานด้านนอก' }
      ]
    },
    {
      w: 'almost', pos: 'adv', cefr: 'A1–B1', group: 'nuance',
      th: 'เกือบจะ / แทบจะ (เช่น almost everyone, almost finished)',
      clarity: 'ต่างจาก hardly ตรงที่ almost = “เกือบจะถึง/เกือบครบ 95%” (เช่น almost all = เกือบทั้งหมด) ในขณะที่ hardly = “แทบจะไม่ มีแค่ 5%” (เช่น hardly any = แทบไม่มีเลย)',
      col: ['almost everyone', 'almost certainly', 'almost out of time'],
      senses: [
        { pos: 'adv', meaning: 'เกือบจะครบหรือเกือบจะเกิดขึ้นแล้ว', example: 'Almost every participant rated the career workshop as helpful.', translation: 'ผู้เข้าร่วมเกือบทุกคนประเมินว่าเวิร์กชอปแนะแนวอาชีพเป็นประโยชน์' },
        { pos: 'adv', meaning: 'เกือบจะพลาดหรือเกือบไม่ทัน', example: 'I almost missed the registration deadline because my Wi-Fi dropped.', translation: 'ฉันเกือบจะพลาดกำหนดปิดรับลงทะเบียนเพราะไวไฟหลุด' }
      ]
    },
    {
      w: 'chiefly', pos: 'adv', cefr: 'B1–B2', group: 'nuance',
      th: 'เป็นหลัก / ส่วนใหญ่ (= mainly, primarily, mostly)',
      clarity: 'คำพ้องยอดฮิตของ mainly และ primarily ในพาร์ต Reading Comprehension เวลาโจทย์ถามว่า “The passage is chiefly concerned with...” แปลว่า “บทอ่านนี้กล่าวถึงเรื่องใดเป็นหลัก?”',
      col: ['chiefly concerned with', 'chiefly responsible for', 'used chiefly for'],
      senses: [
        { pos: 'adv', meaning: 'เป็นหลักสำคัญ หรือเป็นเหตุผลหลัก (= mainly / primarily)', example: 'The delay was caused chiefly by unexpected road repairs near the bridge.', translation: 'ความล่าช้ามีสาเหตุหลักมาจากการซ่อมถนนกะทันหันใกล้สะพาน' },
        { pos: 'adv', meaning: 'โดยส่วนใหญ่ (มักเจอในคำถาม Main Idea ของบทอ่าน)', example: 'This handbook was written chiefly for first-year university students.', translation: 'คู่มือเล่มนี้เขียนขึ้นเพื่อนักศึกษามหาวิทยาลัยชั้นปีที่หนึ่งเป็นหลัก' }
      ]
    },
    {
      w: 'simply', pos: 'adv', cefr: 'A2–B1', group: 'nuance',
      th: 'เพียงแค่ (= merely / just); อย่างเรียบง่ายเข้าใจง่าย; อย่างแท้จริง (ใช้เน้นย้ำ)',
      clarity: 'ดูตำแหน่งในประโยค: ถ้าวางหน้ากริยา (Simply scan the QR code) แปลว่า “แค่เพียง...” แต่ถ้าวางขยายวิธีทำ (explain it simply) แปลว่า “อธิบายอย่างเข้าใจง่าย”',
      col: ['simply because', 'put simply', 'simply scan the code'],
      senses: [
        { pos: 'adv', meaning: 'เพียงแค่ (= just / merely)', example: 'To reserve a study booth, simply log in with your student ID.', translation: 'หากต้องการจองห้องติว เพียงแค่เข้าสู่ระบบด้วยรหัสนักศึกษาของคุณ' },
        { pos: 'adv', meaning: 'อย่างเรียบง่ายตรงไปตรงมา (ในสำนวน Put simply = พูดให้เข้าใจง่ายๆ ก็คือ)', example: 'Put simply, regular sleep helps your brain store new vocabulary.', translation: 'พูดให้เข้าใจง่ายๆ ก็คือ การนอนให้เป็นเวลาช่วยให้สมองจดจำคำศัพท์ใหม่ได้ดีขึ้น' }
      ]
    },
    {
      w: 'purely', pos: 'adv', cefr: 'B1', group: 'nuance',
      th: 'ล้วนๆ / เพียงอย่างเดียวโดยไม่มีเรื่องอื่นปน (= entirely / solely)',
      clarity: 'มักเจอในคู่คำ purely voluntary (โดยสมัครใจล้วนๆ ไม่บังคับ) หรือ purely by accident (โดยบังเอิญล้วนๆ ไม่ได้ตั้งใจ)',
      col: ['purely voluntary', 'purely by chance', 'for purely academic purposes'],
      senses: [
        { pos: 'adv', meaning: 'โดยล้วนๆ ไม่มีเจตนาหรือปัจจัยอื่นเจือปน', example: 'Participation in the weekend survey is purely voluntary.', translation: 'การเข้าร่วมตอบแบบสำรวจช่วงสุดสัปดาห์เป็นไปโดยความสมัครใจล้วนๆ' },
        { pos: 'adv', meaning: 'โดยบังเอิญล้วนๆ (purely by chance / accident)', example: 'I discovered this quiet coffee shop purely by chance while walking to class.', translation: 'ฉันบังเอิญเจอร้านกาแฟเงียบๆ แห่งนี้โดยบังเอิญล้วนๆ ระหว่างเดินไปเรียน' }
      ]
    },
    {
      w: 'shortly', pos: 'adv', cefr: 'A2–B1', group: 'nuance',
      th: 'ในอีกไม่ช้า / เร็วๆ นี้ (= soon); ไม่นานหลังจาก/ก่อนหน้า (shortly after / shortly before)',
      clarity: 'คนมักแปลผิดว่า “อย่างสั้นๆ”! ความจริงแล้ว “อย่างสั้นๆ” ใช้คำว่า briefly ส่วน shortly แปลว่า “ในอีกไม่ช้า (soon)” เช่น The train will arrive shortly',
      col: ['shortly after', 'shortly before', 'will begin shortly'],
      senses: [
        { pos: 'adv', meaning: 'ในอีกไม่ช้า / ในอีกไม่กี่นาทีข้างหน้า (= soon)', example: 'Please take your seats; the orientation ceremony will begin shortly.', translation: 'กรุณานั่งประจำที่ พิธีปฐมนิเทศจะเริ่มขึ้นในอีกไม่ช้านี้' },
        { pos: 'adv', meaning: 'ไม่นานหลังจากหรือก่อนหน้าเหตุการณ์หนึ่ง (shortly after/before)', example: 'The results were announced shortly after the final interview round.', translation: 'ผลการคัดเลือกถูกประกาศไม่นานหลังจากการสัมภาษณ์รอบสุดท้ายเสร็จสิ้น' }
      ]
    },
    {
      w: 'presently', pos: 'adv', cefr: 'B1–B2', group: 'nuance',
      th: 'ในขณะนี้ / ปัจจุบัน (= currently); ในอีกไม่ช้า (= soon)',
      clarity: 'ในประกาศและอีเมลธุรกิจมักแปลว่า “ในปัจจุบัน / ขณะนี้” (= currently) เช่น She is presently working abroad หรือแปลว่า “เดี๋ยวจะตามมาในอีกสักครู่” (The manager will be with you presently)',
      col: ['presently available', 'presently under review', 'will be with you presently'],
      senses: [
        { pos: 'adv', meaning: 'ในปัจจุบัน / ในขณะนี้ (= currently)', example: 'The exhibition hall is presently closed for lighting upgrades.', translation: 'ห้องจัดนิทรรศการปิดทำการอยู่ในขณะนี้เพื่อปรับปรุงระบบไฟ' },
        { pos: 'adv', meaning: 'ในอีกสักครู่นี้ (มักใช้ในการต้อนรับลูกค้าหรือผู้มาติดต่อ)', example: 'Please have a seat; the academic adviser will be with you presently.', translation: 'เชิญนั่งรอก่อนนะครับ อาจารย์ที่ปรึกษาจะมาพบคุณในอีกสักครู่นี้' }
      ]
    },
    {
      w: 'bound', pos: 'adj/v', cefr: 'B1', group: 'nuance',
      th: 'แน่นอนว่าจะต้องเกิด (bound to + V1); มุ่งหน้าเดินทางไปที่ (bound for + สถานที่); มีพันธะผูกพัน',
      clarity: 'แยก 2 โครงสร้างที่ออกสอบคู่กัน: (1) be bound to + V1 = ย่อมจะต้อง...อย่างแน่นอน (เช่น Mistakes are bound to happen) (2) bound for + สถานที่ = มุ่งหน้าไปที่... (เช่น a train bound for Chiang Mai)',
      col: ['bound to happen', 'bound for Bangkok', 'legally bound'],
      senses: [
        { pos: 'adj', meaning: 'ย่อมจะเกิดขึ้นอย่างหลีกเลี่ยงไม่ได้ (be bound to + V1)', example: 'If you practice ten sentences a day, your reading speed is bound to improve.', translation: 'ถ้าคุณฝึกอ่านวันละสิบประโยค ความเร็วในการอ่านของคุณย่อมดีขึ้นอย่างแน่นอน' },
        { pos: 'adj', meaning: 'ที่กำลังมุ่งหน้าเดินทางไปยังจุดหมาย (bound for + สถานที่)', example: 'Passengers on the bus bound for the airport should board at Gate 4.', translation: 'ผู้โดยสารรถบัสที่มุ่งหน้าไปสนามบินกรุณาขึ้นรถที่ประตู 4' }
      ]
    },
    {
      w: 'due', pos: 'adj', cefr: 'A2–B1', group: 'nuance',
      th: 'ครบกำหนดส่งหรือมีกำหนดมาถึง (be due + เวลา); มีสาเหตุมาจาก (due to + คำนาม)',
      clarity: '3 รูปแบบที่ต้องแยกให้ขาด: (1) due to + คำนาม/V-ing = เนื่องจาก (because of) (2) be due to + V1 = มีกำหนดการจะ... (3) The report is due tomorrow = ครบกำหนดส่งพรุ่งนี้',
      col: ['due to heavy rain', 'due tomorrow', 'in due course'],
      senses: [
        { pos: 'adj', meaning: 'ครบกำหนดส่งงาน หรือมีกำหนดมาถึงตามตารางเวลา', example: 'The final group project report is due this Friday at five o’clock.', translation: 'รายงานโครงงานกลุ่มฉบับสมบูรณ์ครบกำหนดส่งวันศุกร์นี้เวลาห้าโมงเย็น' },
        { pos: 'adj', meaning: 'เนื่องมาจาก / มีสาเหตุมาจาก (ในโครงสร้าง due to + คำนาม)', example: 'Outdoor sports practice was canceled due to poor air quality.', translation: 'การซ้อมกีฬากลางแจ้งถูกยกเลิกเนื่องจากคุณภาพอากาศไม่ดี' }
      ]
    },
    {
      w: 'worth', pos: 'prep/adj/n', cefr: 'A2–B1', group: 'nuance',
      th: 'คุ้มค่าที่จะทำ (be worth + V-ing / N); มีมูลค่าเท่ากับ...',
      clarity: 'กฎเหล็ก Text Completion: หลัง be worth ต้องตามด้วย V-ing เสมอ (ห้ามใช้ to V)! เช่น This article is worth reading (= คุ้มค่าแก่การอ่าน)',
      col: ['well worth + V-ing', 'worth the effort', 'worth 500 baht'],
      senses: [
        { pos: 'prep/adj', meaning: 'คุ้มค่าที่จะทำ (โครงสร้างบังคับ: be worth + V-ing หรือคำนาม)', example: 'The museum’s interactive science zone is well worth visiting.', translation: 'โซนวิทยาศาสตร์เชิงโต้ตอบของพิพิธภัณฑ์คุ้มค่าแก่การไปเยี่ยมชมมาก' },
        { pos: 'adj', meaning: 'มีมูลค่าเป็นจำนวนเงินหรือความสำคัญ', example: 'Each winner receives a book voucher worth five hundred baht.', translation: 'ผู้ชนะแต่ละคนจะได้รับบัตรกำนัลหนังสือมูลค่าห้าร้อยบาท' }
      ]
    },
    {
      w: 'eager', pos: 'adj', cefr: 'B1', group: 'nuance',
      th: 'กระตือรือร้น / อยากจะทำมาก (eager to + V1 / eager for + N)',
      clarity: 'จำคู่โครงสร้าง: eager to + V1 (เช่น eager to learn) แต่ถ้าตามด้วยคำนามใช้ eager for + N (เช่น eager for feedback)',
      col: ['eager to learn', 'eager for new experiences', 'eager to please'],
      senses: [
        { pos: 'adj', meaning: 'กระตือรือร้นและตั้งตารอที่จะทำ (eager to + V1)', example: 'First-year students were eager to explore the new campus library.', translation: 'นักศึกษาชั้นปีที่หนึ่งต่างกระตือรือร้นที่จะไปสำรวจห้องสมุดแห่งใหม่ของมหาวิทยาลัย' },
        { pos: 'adj', meaning: 'ปรารถนาอยากได้รับ (eager for + คำนาม)', example: 'The startup team was eager for honest feedback from early users.', translation: 'ทีมสตาร์ทอัพกระตือรือร้นอยากรับฟังความคิดเห็นตรงไปตรงมาจากผู้ใช้กลุ่มแรก' }
      ]
    },
    {
      w: 'keen', pos: 'adj', cefr: 'B1', group: 'nuance',
      th: 'สนใจอย่างมาก / ชื่นชอบ (keen on + N/V-ing); กระตือรือร้นที่จะ (keen to + V1); เฉียบคม',
      clarity: 'จุดที่ข้อสอบชอบวัดบุพบท: be keen on + N / V-ing แปลว่า “ชอบ/สนใจเรื่อง...มาก” (= fond of / interested in) ส่วน be keen to + V1 แปลว่า “อยากจะทำ...”',
      col: ['keen on sports', 'keen to join', 'a keen interest in'],
      senses: [
        { pos: 'adj', meaning: 'ชื่นชอบหรือสนใจอย่างมาก (ใช้คู่กับบุพบท on + N/V-ing)', example: 'My roommate is really keen on photography and film editing.', translation: 'รูมเมทของฉันชื่นชอบการถ่ายภาพและตัดต่อวิดีโอมาก' },
        { pos: 'adj', meaning: 'กระตือรือร้นหรือมีความตั้งใจสูง (เช่น keen interest / keen to + V1)', example: 'Several companies showed a keen interest in sponsoring the student hackathon.', translation: 'บริษัทหลายแห่งแสดงความสนใจอย่างยิ่งในการสนับสนุนงานแฮกกาธอนของนักศึกษา' }
      ]
    },
    {
      w: 'fond', pos: 'adj', cefr: 'B1', group: 'nuance',
      th: 'ชื่นชอบ / รักใคร่เอ็นดู (be fond of + N / V-ing)',
      clarity: 'โครงสร้างบังคับในข้อสอบ Cloze: be fond of + คำนาม หรือ V-ing เสมอ! เช่น fond of reading (= ชอบการอ่าน) และ fond memories = ความทรงจำที่อบอุ่นประทับใจ',
      col: ['be fond of + V-ing', 'fond memories', 'grow fond of'],
      senses: [
        { pos: 'adj', meaning: 'ชื่นชอบการทำสิ่งใดสิ่งหนึ่งเป็นประจำ (be fond of + N/V-ing)', example: 'My grandfather is fond of telling stories about his school days.', translation: 'คุณตาของฉันชอบเล่าเรื่องราวสมัยที่ท่านยังเป็นนักเรียน' },
        { pos: 'adj', meaning: 'ที่เต็มไปด้วยความรู้สึกอบอุ่นประทับใจ (วางหน้านาม เช่น fond memories)', example: 'Graduates shared fond memories of their time in the music club.', translation: 'บัณฑิตต่างแบ่งปันความทรงจำที่แสนอบอุ่นสมัยอยู่ชมรมดนตรี' }
      ]
    },
    {
      w: 'used', pos: 'adj', cefr: 'A2–B1', group: 'nuance',
      th: 'คุ้นชินกับ... (be/get used to + N/V-ing); เคยทำในอดีตแต่เลิกแล้ว (used to + V1); มือสอง (used books)',
      clarity: 'ข้อสอบออกทุกปี! แยกให้ขาด: (1) ประธาน + used to + V1 = “เคยทำในอดีต (ตอนนี้ไม่ทำแล้ว)” (2) ประธาน + be/get used to + N หรือ V-ing = “คุ้นชินกับ...”',
      col: ['be used to + V-ing', 'get used to the weather', 'used to live here'],
      senses: [
        { pos: 'adj', meaning: 'คุ้นเคยหรือชินกับสิ่งนั้นแล้ว (โครงสร้าง be/get used to + N หรือ V-ing)', example: 'I am already used to waking up early for morning classes.', translation: 'ฉันชินกับการตื่นเช้าไปเข้าเรียนคาบเช้าแล้วล่ะ' },
        { pos: 'adj', meaning: 'ที่ผ่านการใช้งานมาแล้ว / มือสอง (วางหน้าคำนาม)', example: 'Buying used textbooks from seniors is a smart way to cut expenses.', translation: 'การซื้อหนังสือเรียนมือสองต่อจากรุ่นพี่เป็นวิธีฉลาดในการลดค่าใช้จ่าย' }
      ]
    },
    {
      w: 'accustomed', pos: 'adj', cefr: 'B1–B2', group: 'nuance',
      th: 'คุ้นชินกับ / เคยชินกับ (be/become accustomed to + N / V-ing)',
      clarity: 'เป็นคำระดับทางการของ be used to! ดังนั้นหลัง accustomed to ต้องตามด้วย “คำนาม” หรือ “V-ing” เสมอ (ห้ามตามด้วย V1) เช่น accustomed to working in teams',
      col: ['accustomed to + V-ing', 'become accustomed to', 'accustomed to the climate'],
      senses: [
        { pos: 'adj', meaning: 'คุ้นชินกับการทำสิ่งใดสิ่งหนึ่ง (be accustomed to + V-ing)', example: 'Modern learners are accustomed to searching for information on their phones.', translation: 'ผู้เรียนยุคใหม่คุ้นชินกับการค้นหาข้อมูลผ่านโทรศัพท์มือถือ' },
        { pos: 'adj', meaning: 'ปรับตัวจนชินกับสภาพแวดล้อมหรือวิถีชีวิต (become accustomed to + N)', example: 'It took him a month to become accustomed to the spicy local food.', translation: 'เขาใช้เวลาหนึ่งเดือนกว่าจะคุ้นชินกับอาหารท้องถิ่นรสจัด' }
      ]
    },
    {
      w: 'fed up', pos: 'adj', cefr: 'B1', group: 'nuance',
      th: 'เบื่อหน่ายเต็มที / เอียนจนทนไม่ไหวแล้ว (be fed up with + N / V-ing)',
      clarity: 'ใน Part Speaking มักเจอ be fed up with + N/V-ing แปลว่า “เบื่อจนเอือมระอาแล้ว” (แรงกว่า bored with และมีความหมายเหมือน sick and tired of)',
      col: ['fed up with waiting', 'fed up with traffic', 'get fed up with'],
      senses: [
        { pos: 'adj', meaning: 'เบื่อหน่ายหรือรำคาญจนไม่อยากทนอีกต่อไป (ใช้คู่กับ with)', example: 'Commuters are fed up with unexpected train delays during rush hour.', translation: 'ผู้เดินทางต่างเอือมระอากับการที่รถไฟล่าช้าโดยไม่คาดคิดในช่วงชั่วโมงเร่งด่วน' },
        { pos: 'adj', meaning: 'รู้สึกเซ็งและหมดความอดทนกับปัญหาเดิมซ้ำๆ', example: 'She got fed up with her slow laptop and backed up her files to replace it.', translation: 'เธอเบื่อหน่ายเต็มทีกับโน้ตบุ๊กที่ช้าจึงสำรองไฟล์เพื่อเปลี่ยนเครื่องใหม่' }
      ]
    },
    {
      w: 'sick of', pos: 'adj', cefr: 'A2–B1', group: 'nuance',
      th: 'เบื่อหน่ายอย่างมาก / เอือมระอา (be sick of + N / V-ing)',
      clarity: 'ระวัง! be sick = ป่วย แต่พอมี of ตามหลัง (be sick of + N/V-ing) จะไม่ได้แปลว่าป่วย แต่แปลว่า “เบื่อเต็มทนแล้ว” (= be fed up with / be tired of)',
      col: ['sick of excuses', 'sick and tired of', 'sick of eating the same food'],
      senses: [
        { pos: 'adj', meaning: 'เบื่อหน่ายหรือรำคาญสิ่งที่เกิดซ้ำซาก (ตามด้วย N หรือ V-ing)', example: 'I am sick of eating instant noodles every night during exam week.', translation: 'ฉันเบื่อเต็มทีแล้วกับการกินบะหมี่กึ่งสำเร็จรูปทุกคืนช่วงสัปดาห์สอบ' },
        { pos: 'adj', meaning: 'หมดความอดทนกับพฤติกรรมที่ไม่รับผิดชอบ', example: 'The team leader was sick of hearing excuses for missed deadlines.', translation: 'หัวหน้าทีมเอือมระอากับการต้องฟังข้ออ้างเรื่องส่งงานไม่ทันกำหนด' }
      ]
    },
    {
      w: 'tired of', pos: 'adj', cefr: 'A2–B1', group: 'nuance',
      th: 'เบื่อหน่ายกับ... (be tired of + N/V-ing — ต่างจาก tired from ที่แปลว่าเหนื่อยเพราะ...)',
      clarity: 'จุดหลอกเรื่องบุพบท: be tired from + N/V-ing = “เหนื่อยล้าทางกายเพราะ...” แต่ be tired of + N/V-ing = “เบื่อหน่ายทางใจกับเรื่อง...”',
      col: ['tired of waiting', 'sick and tired of', 'grow tired of'],
      senses: [
        { pos: 'adj', meaning: 'รู้สึกเบื่อหน่ายไม่อยากทำสิ่งเดิมอีก (ตรงข้ามกับ tired from ที่แปลว่าเหนื่อยล้า)', example: 'If you get tired of reading silently, try listening to the audio sentences.', translation: 'ถ้าคุณรู้สึกเบื่อการอ่านในใจ ลองเปลี่ยนมากดฟังเสียงประโยคดูนะ' },
        { pos: 'adj', meaning: 'รำคาญความล่าช้าหรือความไม่ชัดเจน', example: 'Passengers grew tired of waiting at the gate without any update.', translation: 'ผู้โดยสารเริ่มเบื่อหน่ายกับการรอที่หน้าเกตโดยไม่มีการแจ้งความคืบหน้าใดๆ' }
      ]
    },
    {
      w: 'short of', pos: 'adj', cefr: 'B1', group: 'nuance',
      th: 'ขาดแคลน / มีไม่พอ (be short of + เงิน/เวลา/คน); เกือบจะถึงขั้น... (nothing short of)',
      clarity: 'ในบทสนทนามักเจอ running short of time/cash/staff แปลว่า “กำลังมีเวลา/เงิน/คนไม่พอ” และสำนวน nothing short of amazing แปลว่า “น่าทึ่งอย่างแท้จริงโดยไม่เกินจริงเลย”',
      col: ['short of time', 'short of staff', 'nothing short of amazing'],
      senses: [
        { pos: 'adj', meaning: 'มีไม่เพียงพอหรือกำลังขาดแคลน (เวลา เงิน หรือบุคลากร)', example: 'Because we were short of time, we summarized the last two slides briefly.', translation: 'เพราะพวกเรามีเวลาไม่พอ เราจึงสรุปสองสไลด์สุดท้ายแบบสั้นกระชับ' },
        { pos: 'adj', meaning: 'ไม่น้อยไปกว่า / อย่างแท้จริง (ในสำนวน nothing short of + adj./N)', example: 'The volunteer team’s quick response was nothing short of remarkable.', translation: 'การตอบสนองที่รวดเร็วของทีมอาสาสมัครนั้นน่าทึ่งอย่างแท้จริง' }
      ]
    },
    {
      w: 'industrial', pos: 'adj', cefr: 'B1', group: 'nuance',
      th: 'เกี่ยวกับอุตสาหกรรมหรือโรงงาน (ระวังสับสนกับ industrious ที่แปลว่า ขยันหมั่นเพียร!)',
      clarity: 'คู่คำปราบเซียน: industrial = เกี่ยวกับอุตสาหกรรม (industrial estate = นิคมอุตสาหกรรม) ส่วน industrious = ขยันขันแข็ง (= hard-working / diligent)',
      col: ['industrial waste', 'industrial sector', 'Industrial Revolution'],
      senses: [
        { pos: 'adj', meaning: 'ที่เกี่ยวข้องกับภาคอุตสาหกรรมและโรงงานผลิต', example: 'Stricter rules were introduced to reduce industrial waste in the river.', translation: 'มีการประกาศใช้กฎที่เข้มงวดขึ้นเพื่อลดของเสียจากภาคอุตสาหกรรมในแม่น้ำ' },
        { pos: 'adj', meaning: 'ที่ใช้ในงานระดับอุตสาหกรรมหรือมีขนาดใหญ่ทนทาน', example: 'The kitchen uses industrial ovens to bake bread for the entire campus.', translation: 'ห้องครัวใช้เตาอบระดับอุตสาหกรรมในการอบขนมปังเลี้ยงทั้งมหาวิทยาลัย' }
      ]
    },
    {
      w: 'respective', pos: 'adj', cefr: 'B1–B2', group: 'nuance',
      th: 'ของใครของมัน / ตามลำดับที่กล่าวมา (ระวังสับสนกับ respectful = สุภาพเคารพ และ respectable = น่านับถือ)',
      clarity: 'ออกสอบ Word Choice บ่อยมาก! respective = ของแต่ละคนตามลำดับ (their respective rooms = ห้องของใครของมัน), respectful = ที่แสดงความเคารพต่อผู้อื่น, respectable = มีเกียรติ/น่าชื่นชม',
      col: ['their respective fields', 'return to their respective seats', 'in their respective roles'],
      senses: [
        { pos: 'adj', meaning: 'ที่เป็นของแต่ละคนหรือแต่ละกลุ่มตามลำดับ', example: 'After the general briefing, students went to their respective classrooms.', translation: 'หลังจบการชี้แจงรวม นักเรียนก็แยกย้ายกันไปห้องเรียนของแต่ละคน' },
        { pos: 'adj', meaning: 'เฉพาะด้านของแต่ละบุคคล', example: 'Both speakers are well-known experts in their respective fields.', translation: 'วิทยากรทั้งสองท่านเป็นผู้เชี่ยวชาญที่มีชื่อเสียงในสาขาเฉพาะของแต่ละท่าน' }
      ]
    },
    {
      w: 'priceless', pos: 'adj', cefr: 'B1', group: 'nuance',
      th: 'ประเมินค่าไม่ได้ / ล้ำค่ามหาศาล (ตรงข้ามกับ worthless ที่แปลว่า ไร้ค่า!)',
      clarity: 'กับดัก后缀 -less: ปกติ -less แปลว่า “ไม่มี” แต่ priceless แปลว่า “มีคุณค่าสูงมากจนตีราคาเป็นเงินไม่ได้ (= ล้ำค่าสุดๆ)” ส่วนคำที่แปลว่า “ไม่มีค่า/ไร้ค่า” คือ worthless!',
      col: ['priceless artwork', 'priceless experience', 'priceless advice'],
      senses: [
        { pos: 'adj', meaning: 'มีคุณค่ามหาศาลจนประเมินเป็นราคาเงินไม่ได้', example: 'The national museum guards several priceless historical manuscripts.', translation: 'พิพิธภัณฑสถานแห่งชาติเก็บรักษาเอกสารโบราณอันล้ำค่าประเมินค่ามิได้ไว้หลายชิ้น' },
        { pos: 'adj', meaning: 'ที่มีประโยชน์หรือมีคุณค่าทางใจอย่างยิ่งยวด', example: 'Working abroad for a semester gave her priceless real-world experience.', translation: 'การไปฝึกงานต่างประเทศหนึ่งเทอมมอบประสบการณ์จริงอันล้ำค่าให้แก่เธอ' }
      ]
    },
    {
      w: 'worthless', pos: 'adj', cefr: 'B1', group: 'nuance',
      th: 'ไร้ค่า / ไม่มีมูลค่าหรือใช้ประโยชน์ไม่ได้เลย (ตรงข้ามกับ priceless และ valuable)',
      clarity: 'จำคู่ตรงข้ามให้แม่น: priceless / invaluable = ล้ำค่าประเมินค่าไม่ได้ ↔ worthless = ไร้ค่า/ไม่มีประโยชน์เลย',
      col: ['completely worthless', 'worthless without proof', 'feel worthless'],
      senses: [
        { pos: 'adj', meaning: 'ไม่มีมูลค่าทางการเงินหรือใช้การไม่ได้อีกต่อไป', example: 'An expired coupon code is worthless at the checkout page.', translation: 'รหัสคูปองที่หมดอายุแล้วจะไม่สามารถใช้เป็นส่วนลดได้เลยในหน้าชำระเงิน' },
        { pos: 'adj', meaning: 'ไร้ประโยชน์ในทางปฏิบัติหากขาดการลงมือทำ', example: 'Even the best study plan is worthless if you never open your books.', translation: 'ต่อให้แผนการเรียนจะดีที่สุดแค่ไหนก็ไร้ความหมายถ้าคุณไม่เคยเปิดหนังสืออ่านเลย' }
      ]
    },
    {
      w: 'sensible', pos: 'adj', cefr: 'B1', group: 'nuance',
      th: 'มีเหตุผล / รอบคอบ / ฉลาดเลือกในทางปฏิบัติ (ระวังสับสนกับ sensitive ที่แปลว่า อ่อนไหว/ระคายเคืองง่าย!)',
      clarity: 'คู่แฝดออกสอบอันดับ 1: sensible = มีเหตุผล/ทำตัวเข้าท่า (a sensible decision, sensible shoes = รองเท้าที่ใส่เดินสบายใช้งานได้จริง) ส่วน sensitive = อ่อนไหวง่าย/แพ้ง่าย',
      col: ['a sensible choice', 'sensible advice', 'wear sensible shoes'],
      senses: [
        { pos: 'adj', meaning: 'สมเหตุสมผลและรอบคอบในทางปฏิบัติ (= practical / reasonable)', example: 'Bringing a light jacket to an air-conditioned exam hall is a sensible choice.', translation: 'การพกเสื้อคลุมบางๆ เข้าห้องสอบที่เปิดแอร์เย็นเป็นทางเลือกที่รอบคอบมีเหตุผล' },
        { pos: 'adj', meaning: 'มีความคิดอ่านเป็นผู้ใหญ่และตัดสินใจได้ดี', example: 'Any sensible consumer checks warranty terms before buying electronics.', translation: 'ผู้บริโภคที่รอบคอบย่อมตรวจสอบเงื่อนไขการรับประกันก่อนซื้อเครื่องใช้ไฟฟ้า' }
      ]
    },
    {
      w: 'sensitive', pos: 'adj', cefr: 'B1', group: 'nuance',
      th: 'อ่อนไหวทางอารมณ์ / ไวต่อสิ่งกระตุ้นหรืออาการแพ้ / เป็นข้อมูลละเอียดอ่อน (sensitive data)',
      clarity: 'มักใช้คู่กับบุพบท to (be sensitive to light/criticism = ไวต่อแสง / อ่อนไหวต่อคำวิจารณ์) ต่างจาก sensible ที่แปลว่า มีเหตุผลรอบคอบ',
      col: ['sensitive to criticism', 'sensitive skin', 'sensitive information'],
      senses: [
        { pos: 'adj', meaning: 'ไวต่อสิ่งกระตุ้น หรือเข้าใจความรู้สึกของผู้อื่นได้ละเอียดอ่อน', example: 'Good teachers are sensitive to each student’s learning pace.', translation: 'ครูที่ดีจะใส่ใจและไวต่อจังหวะการเรียนรู้ของนักเรียนแต่ละคน' },
        { pos: 'adj', meaning: 'เป็นเรื่องละเอียดอ่อนหรือข้อมูลลับที่ต้องดูแลเป็นพิเศษ', example: 'Never share sensitive personal data over public Wi-Fi networks.', translation: 'อย่าแชร์ข้อมูลส่วนตัวที่ละเอียดอ่อนผ่านเครือข่ายไวไฟสาธารณะเด็ดขาด' }
      ]
    },
    {
      w: 'economic', pos: 'adj', cefr: 'B1', group: 'nuance',
      th: 'เกี่ยวกับระบบเศรษฐกิจหรือการค้าของประเทศ (ระวังสับสนกับ economical ที่แปลว่า ประหยัดคุ้มค่า!)',
      clarity: 'แยกให้ชัด: economic (สั้นกว่า) = เกี่ยวกับเศรษฐกิจมหภาค (economic growth, economic crisis) ส่วน economical (ยาวกว่า) = ประหยัดเงิน/ประหยัดพลังงาน (= thrifty / cost-effective)',
      col: ['economic growth', 'economic policy', 'economic recovery'],
      senses: [
        { pos: 'adj', meaning: 'ที่เกี่ยวข้องกับระบบเศรษฐกิจ การค้า และรายได้ของประเทศ', example: 'Tourism plays a major role in the region’s economic recovery.', translation: 'การท่องเที่ยวมีบทบาทสำคัญต่อการฟื้นตัวทางเศรษฐกิจของภูมิภาคนี้' },
        { pos: 'adj', meaning: 'ทางด้านภาวะเศรษฐกิจโดยรวม', example: 'The report analyzes the economic impact of remote work on small cafes.', translation: 'รายงานฉบับนี้วิเคราะห์ผลกระทบทางเศรษฐกิจของการทำงานจากที่บ้านที่มีต่อคาเฟ่ขนาดเล็ก' }
      ]
    },
    {
      w: 'economical', pos: 'adj', cefr: 'B1', group: 'nuance',
      th: 'ประหยัด / คุ้มค่า ไม่สิ้นเปลืองเงินหรือพลังงาน (ต่างจาก economic ที่แปลว่า เกี่ยวกับเศรษฐกิจ)',
      clarity: 'ถ้าพูดถึงรถยนต์ รถไฟ หรือวิธีใช้ชีวิตที่ “ประหยัดน้ำมัน / ประหยัดงบ” ต้องใช้ economical เสมอ! เช่น an economical small car',
      col: ['an economical car', 'economical use of space', 'more economical to cook at home'],
      senses: [
        { pos: 'adj', meaning: 'ประหยัดเงินหรือเชื้อเพลิง คุ้มค่าไม่สิ้นเปลือง', example: 'Cooking meals at home is much more economical than ordering delivery every day.', translation: 'การทำอาหารกินเองที่บ้านประหยัดคุ้มค่ากว่าการสั่งเดลิเวอรีทุกวันมาก' },
        { pos: 'adj', meaning: 'ที่ใช้ทรัพยากรหรือพื้นที่อย่างคุ้มค่าที่สุด', example: 'Small apartments require an economical use of storage space.', translation: 'อพาร์ตเมนต์ขนาดเล็กจำเป็นต้องใช้พื้นที่เก็บของอย่างประหยัดและคุ้มค่าที่สุด' }
      ]
    },

    /* ---- Group 3: High-Yield A2-B2 Phrasal Verbs (40 items) ---- */
    {
      w: 'make out', pos: 'phr v', cefr: 'B1–B2', group: 'phrasal',
      th: 'มองเห็นหรือได้ยินอย่างยากลำบาก; ตีความเข้าใจได้',
      clarity: 'มักใช้หลัง can/could hardly เช่น I could barely make out the sign in the fog = มองเห็นป้ายในหมอกแทบไม่ชัดเลย (ต่างจาก make up = แต่งเรื่อง/คืนดี/ชดเชย)',
      col: ['barely make out the words', 'make out what he meant'],
      senses: [
        { pos: 'phr v', meaning: 'เพ่งมองหรือฟังจนพอจับใจความได้แม้จะไม่ชัด', example: 'In the dim light, I could barely make out the room number on the door.', translation: 'ในแสงสลัว ฉันแทบมองไม่เห็นเลขห้องบนประตูเลย' },
        { pos: 'phr v', meaning: 'ทำความเข้าใจความหมายที่ซับซ้อนได้', example: 'Can you make out what this handwritten note says at the bottom?', translation: 'เธออ่านออกไหมว่าโน้ตที่เขียนด้วยลายมือตรงด้านล่างนี้เขียนว่าอะไร?' }
      ]
    },
    {
      w: 'turn up', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'มาปรากฏตัว / มาถึง (= show up); เปิดเสียงหรือไฟให้แรงขึ้น; โผล่ขึ้นมาเอง (ของที่หาย)',
      clarity: 'ในข้อสอบมักไม่ได้แปลว่า “เร่งเสียง” อย่างเดียว แต่แปลว่า “มาถึงงานนัด” (He didn’t turn up) หรือ “ของที่หาไม่เจอโผล่มาเอง” (My lost keys turned up)',
      col: ['turn up on time', 'turn up the volume', 'turn up unexpectedly'],
      senses: [
        { pos: 'phr v', meaning: 'เดินทางมาถึงหรือมาปรากฏตัวตามนัด (= show up)', example: 'Nearly a hundred volunteers turned up to help plant trees along the canal.', translation: 'อาสาสมัครเกือบร้อยคนเดินทางมาร่วมช่วยกันปลูกต้นไม้ริมคลอง' },
        { pos: 'phr v', meaning: 'เพิ่มระดับเสียง/ความร้อน หรือหาของที่หายไปเจอโดยบังเอิญ', example: 'My missing student card turned up inside my jacket pocket.', translation: 'บัตรนักศึกษาที่หายไปของฉันโผล่มาอยู่ในกระเป๋าเสื้อคลุมนี่เอง' }
      ]
    },
    {
      w: 'show up', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'มาถึง / มาปรากฏตัวตามนัด (= turn up)',
      clarity: 'ใช้ในบทสนทนาบ่อยมากแทนคำว่า arrive เช่น Half the class showed up early = คนครึ่งห้องมาถึงก่อนเวลา',
      col: ['show up for class', 'show up late', 'never showed up'],
      senses: [
        { pos: 'phr v', meaning: 'มาปรากฏตัวหรือเดินทางมาถึงสถานที่นัดหมาย', example: 'We waited twenty minutes at the café, but our group leader never showed up.', translation: 'พวกเรารออยู่ที่คาเฟ่ยี่สิบนาที แต่หัวหน้ากลุ่มของเราก็ไม่โผล่มาเลย' },
        { pos: 'phr v', meaning: 'ปรากฏให้เห็นเด่นชัดขึ้นบนหน้าจอหรือผลตรวจ', example: 'Any scheduling conflict will show up in red on the calendar app.', translation: 'ตารางเวลาที่ชนกันจะแสดงขึ้นมาเป็นสีแดงบนแอปปฏิทิน' }
      ]
    },
    {
      w: 'drop off', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'แวะส่งคนหรือสิ่งของลงระหว่างทาง; ลดน้อยลง; เผลอหลับสัปหงก',
      clarity: 'คู่ตรงข้ามในชีวิตประจำวัน: drop off = แวะส่งคน/ส่งพัสดุ ↔ pick up = แวะรับคน/รับของ และในกราฟสถิติ drop off แปลว่า “ยอดลดลง”',
      col: ['drop off a package', 'drop you off at the station', 'sales dropped off'],
      senses: [
        { pos: 'phr v', meaning: 'แวะส่งคนหรือนำเอกสาร/สิ่งของไปวางส่งไว้', example: 'I can drop you off at the skytrain station on my way to work.', translation: 'ฉันแวะส่งเธอที่สถานีรถไฟฟ้าระหว่างทางไปทำงานได้นะ' },
        { pos: 'phr v', meaning: 'จำนวนหรือความสนใจลดน้อยลง', example: 'Library visits usually drop off sharply right after final exams end.', translation: 'ยอดคนเข้าห้องสมุดมักลดลงอย่างรวดเร็วทันทีหลังสอบปลายภาคเสร็จ' }
      ]
    },
    {
      w: 'pay off', pos: 'phr v', cefr: 'B1', group: 'phrasal',
      th: 'คุ้มค่าเหนื่อย / ได้ผลลัพธ์ที่ดีกลับมา; จ่ายหนี้จนหมดเกลี้ยง',
      clarity: 'ถ้าประธานเป็น “ความพยายาม/การฝึกฝน” (Hard work pays off) แปลว่า “เห็นผลคุ้มค่าเหนื่อย” แต่ถ้ามีกรรมเป็นหนี้ (pay off a loan) แปลว่า “ผ่อนชำระหนี้จนหมด”',
      col: ['hard work pays off', 'pay off a loan', 'patience paid off'],
      senses: [
        { pos: 'phr v', meaning: 'ความทุ่มเทออกดอกออกผลหรือคุ้มค่ากับที่เหนื่อย', example: 'All those weeks of practicing TGAT1 passages finally paid off on exam day.', translation: 'การฝึกทำบทอ่าน TGAT1 ตลอดหลายสัปดาห์นั้นออกผลคุ้มค่าเหนื่อยในที่สุดในวันสอบจริง' },
        { pos: 'phr v', meaning: 'ชำระหนี้สินหรือเงินกู้คืนจนครบทั้งหมด', example: 'She worked part-time during summer to pay off her laptop installment.', translation: 'เธอทำงานพาร์ตไทม์ช่วงซัมเมอร์เพื่อจ่ายค่างวดโน้ตบุ๊กให้หมด' }
      ]
    },
    {
      w: 'lay off', pos: 'phr v', cefr: 'B1–B2', group: 'phrasal',
      th: 'เลิกจ้างพนักงาน (เนื่องจากบริษัทลดขนาดหรือเศรษฐกิจตกต่ำ)',
      clarity: 'ต่างจาก fire/dismiss ที่แปลว่า “ไล่ออกเพราะทำผิด” — lay off (คำนามคือ layoff) คือการเลิกจ้างเพราะบริษัทต้องลดต้นทุนหรือปิดแผนก',
      col: ['lay off workers', 'mass layoffs', 'be laid off'],
      senses: [
        { pos: 'phr v', meaning: 'ปลดหรือเลิกจ้างพนักงานเพื่อลดค่าใช้จ่ายขององค์กร', example: 'The factory had to lay off thirty temporary workers when orders declined.', translation: 'โรงงานต้องเลิกจ้างพนักงานชั่วคราวสามสิบคนเมื่อยอดคำสั่งซื้อลดลง' },
        { pos: 'phr v', meaning: 'หยุดหรือลดการบริโภคสิ่งที่ส่งผลเสียชั่วคราว (ภาษาพูด)', example: 'The doctor advised him to lay off sugary drinks and get more sleep.', translation: 'คุณหมอแนะนำให้เขางดเครื่องดื่มรสหวานและนอนพักผ่อนให้มากขึ้น' }
      ]
    },
    {
      w: 'set off', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'ออกเดินทาง (= set out); ทำให้สัญญาณเตือนภัยดังขึ้น หรือจุดชนวนเหตุการณ์',
      clarity: 'ระวัง 2 ความหมายที่ออกสอบทั้งคู่: (1) set off early for the trip = ออกเดินทางแต่เช้า (2) set off the smoke alarm = ทำให้สัญญาณเตือนควันดังลั่น',
      col: ['set off on a journey', 'set off the fire alarm', 'set off a chain reaction'],
      senses: [
        { pos: 'phr v', meaning: 'เริ่มต้นออกเดินทางไปยังจุดหมาย', example: 'Our field trip bus will set off from the main gate at seven sharp.', translation: 'รถบัสทัศนศึกษาของพวกเราจะออกเดินทางจากประตูหลักเวลาเจ็ดโมงตรง' },
        { pos: 'phr v', meaning: 'กระตุ้นให้สัญญาณเตือนภัยดังขึ้น หรือจุดชนวนเหตุการณ์ต่อเนื่อง', example: 'Burnt toast in the pantry accidentally set off the building’s smoke alarm.', translation: 'ขนมปังปิ้งที่ไหม้ในห้องครัวเล็กเผลอไปทำให้สัญญาณเตือนควันของตึกดังขึ้น' }
      ]
    },
    {
      w: 'see off', pos: 'phr v', cefr: 'B1', group: 'phrasal',
      th: 'ไปส่งคนเดินทาง (ที่สนามบิน สถานีรถไฟ หรือหน้าประตู)',
      clarity: 'มักวางกรรมคั่นกลางได้ เช่น see my sister off at the airport = ไปส่งพี่สาวขึ้นเครื่องที่สนามบิน',
      col: ['see someone off at the airport', 'go to see her off'],
      senses: [
        { pos: 'phr v', meaning: 'เดินทางไปส่งและกล่าวลาผู้ที่กำลังจะเดินทางไกล', example: 'Our whole study group went to the airport to see our exchange friend off.', translation: 'กลุ่มติวของเราทั้งกลุ่มไปที่สนามบินเพื่อส่งเพื่อนนักเรียนแลกเปลี่ยนเดินทางกลับ' },
        { pos: 'phr v', meaning: 'เดินไปส่งแขกที่หน้าทางออกหลังจบการเยี่ยมชม', example: 'The coordinator politely saw the guest speaker off at the main lobby.', translation: 'ผู้ประสานงานเดินไปส่งวิทยากรรับเชิญอย่างสุภาพที่ล็อบบี้หลัก' }
      ]
    },
    {
      w: 'cut off', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'ตัดขาด (ไฟฟ้า น้ำ อินเทอร์เน็ต หรือสายโทรศัพท์หลุด); ถูกตัดขาดจากภายนอก',
      clarity: 'เจอบ่อยใน 2 สถานการณ์: (1) Our phone call got cut off = สายโทรศัพท์ตัด/หลุดไป (2) Villages were cut off by the flood = หมู่บ้านถูกตัดขาดจากโลกภายนอกเพราะน้ำท่วม',
      col: ['get cut off on the phone', 'cut off the power supply', 'cut off from the outside world'],
      senses: [
        { pos: 'phr v', meaning: 'สัญญาณโทรศัพท์หรือการเชื่อมต่อถูกตัดขาดกะทันหัน', example: 'Sorry, my internet connection was cut off in the middle of our video call.', translation: 'ขอโทษที อินเทอร์เน็ตของฉันถูกตัดหลุดไประหว่างที่เราคุยวิดีโอคอลกัน' },
        { pos: 'phr v', meaning: 'ทำให้พื้นที่ถูกตัดขาดการเดินทางเนื่องจากภัยธรรมชาติ', example: 'Heavy flooding cut off three mountain villages for two days.', translation: 'น้ำท่วมหนักทำให้หมู่บ้านบนภูเขาสามแห่งถูกตัดขาดเป็นเวลาสองวัน' }
      ]
    },
    {
      w: 'look over', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'ตรวจดูหรืออ่านทวนอย่างรวดเร็ว (= check / examine briefly)',
      clarity: 'ระวังสับสนกับคำนามหรือกริยาตัวเดียว overlook! look over = “ช่วยตรวจดูให้หน่อย” แต่ overlook = “มองข้ามไป / เผลอลืมดู” (ความหมายตรงข้ามกันเลย!)',
      col: ['look over my essay', 'look over the contract', 'look over your notes'],
      senses: [
        { pos: 'phr v', meaning: 'อ่านทวนหรือตรวจดูเอกสารคร่าวๆ เพื่อหาจุดผิดพลาด', example: 'Could you look over my cover letter before I email it to the company?', translation: 'คุณช่วยตรวจดูจดหมายสมัครงานของฉันคร่าวๆ ก่อนที่ฉันจะส่งอีเมลให้บริษัทได้ไหม?' },
        { pos: 'phr v', meaning: 'ทบทวนโน้ตสั้นๆ ก่อนเข้าห้องสอบหรือห้องประชุม', example: 'She spent ten quiet minutes looking over her grammar summary.', translation: 'เธอใช้เวลาสิบนาทีเงียบๆ อ่านทวนสรุปไวยากรณ์ของเธอ' }
      ]
    },
    {
      w: 'talk over', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'ปรึกษาหารือกันอย่างละเอียดก่อนตัดสินใจ (= discuss thoroughly)',
      clarity: 'มักใช้เมื่อต้องตัดสินใจเรื่องสำคัญร่วมกับครอบครัวหรือทีม เช่น Let’s talk it over before signing = มาคุยปรึกษากันให้รอบคอบก่อนเซ็นชื่อเถอะ',
      col: ['talk it over with family', 'talk over the options'],
      senses: [
        { pos: 'phr v', meaning: 'พูดคุยปรึกษาหารือกันทุกแง่มุมก่อนตัดสินใจ', example: 'You should talk the scholarship offer over with your parents tonight.', translation: 'คืนนี้เธอควรคุยปรึกษาเรื่องข้อเสนอทุนการศึกษานี้กับคุณพ่อคุณแม่ให้ดีนะ' },
        { pos: 'phr v', meaning: 'แลกเปลี่ยนความเห็นในทีมเพื่อแก้ปัญหาที่ค้างอยู่', example: 'We met over lunch to talk over the feedback from our project advisor.', translation: 'พวกเรานัดเจอกันตอนมื้อเที่ยงเพื่อหารือเรื่องข้อเสนอแนะจากอาจารย์ที่ปรึกษาโปรเจกต์' }
      ]
    },
    {
      w: 'think over', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'คิดทบทวนให้รอบคอบก่อนให้คำตอบ (= consider carefully / sleep on it)',
      clarity: 'ใน Part Speaking เวลาอีกฝ่ายยังไม่อยากตอบตกลงทันที มักพูดว่า “Let me think it over” = ขอฉันกลับไปคิดทบทวนดูให้ดีก่อนนะ',
      col: ['think it over carefully', 'time to think things over'],
      senses: [
        { pos: 'phr v', meaning: 'ไตร่ตรองข้อดีข้อเสียอย่างรอบคอบก่อนตัดสินใจ', example: 'Take the weekend to think the job offer over before giving your reply.', translation: 'ใช้เวลาช่วงสุดสัปดาห์คิดทบทวนข้อเสนองานนี้ให้รอบคอบก่อนให้คำตอบนะ' },
        { pos: 'phr v', meaning: 'ทบทวนทางเลือกทั้งหมดอีกครั้งด้วยความใจเย็น', example: 'After thinking it over, I decided to take the morning grammar class.', translation: 'หลังจากคิดทบทวนดูแล้ว ฉันก็ตัดสินใจเลือกเรียนคลาสไวยากรณ์รอบเช้า' }
      ]
    },
    {
      w: 'hand over', pos: 'phr v', cefr: 'B1', group: 'phrasal',
      th: 'ส่งมอบ (หน้าที่ อำนาจ หรือสิ่งของ) ให้แก่คนอื่นดูแลต่อ',
      clarity: 'ต่างจาก hand in (ส่งการบ้านให้ครู) และ hand out (แจกเอกสารให้ทุกคน) — hand over คือ “ส่งมอบของหรือส่งต่องานให้คนมารับช่วงต่อ”',
      col: ['hand over responsibility', 'hand over the keys', 'hand over to the next speaker'],
      senses: [
        { pos: 'phr v', meaning: 'ส่งมอบหน้าที่หรือส่งต่อคิวพูดให้คนถัดไป', example: 'After introducing the topic, I will hand over to Pim for the data analysis.', translation: 'หลังจากเกริ่นนำหัวข้อเสร็จ ฉันจะส่งต่อให้พิมเป็นผู้นำเสนอส่วนวิเคราะห์ข้อมูล' },
        { pos: 'phr v', meaning: 'มอบสิ่งของหรือกุญแจคืนให้แก่เจ้าหน้าที่หรือเจ้าของ', example: 'Visitors must hand over their temporary badges at the security desk when leaving.', translation: 'ผู้มาติดต่อต้องส่งมอบบัตรผ่านชั่วคราวคืนที่เคาน์เตอร์รักษาความปลอดภัยเมื่อเดินทางกลับ' }
      ]
    },
    {
      w: 'catch up with', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'ตามให้ทัน (คนที่เดินนำหน้า หรือบทเรียนที่ค้างอยู่); พบปะพูดคุยอัปเดตชีวิตกับเพื่อน',
      clarity: 'มี 2 ความหมายหลัก: (1) เรียนหรือทำงานที่ตามหลังอยู่ให้ทันเพื่อน (catch up with the class) (2) นัดเจอเพื่อนเก่าเพื่อคุยอัปเดตชีวิตกัน (catch up with old friends)',
      col: ['catch up with classmates', 'catch up on sleep', 'catch up with old friends'],
      senses: [
        { pos: 'phr v', meaning: 'เร่งเรียนหรือทำงานที่ค้างอยู่ให้ทันคนอื่น', example: 'Watching the recorded lectures helped him catch up with the rest of the class.', translation: 'การดูวิดีโอบันทึกการสอนย้อนหลังช่วยให้เขาตามเนื้อหาทันเพื่อนทั้งห้อง' },
        { pos: 'phr v', meaning: 'พูดคุยไถ่ถามสารทุกข์สุกดิบหลังไม่ได้เจอกันนาน', example: 'It was great to catch up with my high school friends over coffee.', translation: 'ดีมากเลยที่ได้นั่งจิบกาแฟพูดคุยอัปเดตชีวิตกับเพื่อนสมัยมัธยม' }
      ]
    },
    {
      w: 'come up against', pos: 'phr v', cefr: 'B1–B2', group: 'phrasal',
      th: 'เผชิญกับอุปสรรคหรือปัญหาที่ยากลำบาก (= encounter / face difficulties)',
      clarity: 'ระวังสับสนกับ come up with (คิดไอเดีย/ทางออกได้): come up against + ปัญหา = “ต้องปะทะ/เจอกับอุปสรรค”',
      col: ['come up against strong opposition', 'come up against unexpected delays'],
      senses: [
        { pos: 'phr v', meaning: 'พบเจอกับอุปสรรค ข้อจำกัด หรือการคัดค้าน', example: 'The solar roof project came up against budget limits in its first month.', translation: 'โครงการหลังคาโซลาร์เซลล์ต้องเผชิญกับข้อจำกัดด้านงบประมาณตั้งแต่เดือนแรก' },
        { pos: 'phr v', meaning: 'ต้องแข่งขันหรือรับมือกับคู่แข่ง/โจทย์ที่แข็งแกร่ง', example: 'Whenever you come up against an unfamiliar word, look at the sentence clues around it.', translation: 'เมื่อไรก็ตามที่คุณเจอกับคำศัพท์ที่ไม่คุ้นเคย ให้สังเกตคำใบ้ในประโยครอบๆ คำนั้น' }
      ]
    },
    {
      w: 'look down on', pos: 'phr v', cefr: 'B1', group: 'phrasal',
      th: 'ดูถูก / มองว่าคนอื่นด้อยกว่าตัวเอง (ตรงข้ามกับ look up to)',
      clarity: 'จำคู่ตรงข้ามให้แม่น: look down on = ดูถูก/เหยียดหยาม ↔ look up to = ยกย่องชื่นชม/เคารพเป็นแบบอย่าง',
      col: ['never look down on others', 'look down on beginners'],
      senses: [
        { pos: 'phr v', meaning: 'ดูแคลนหรือคิดว่าผู้อื่นมีความสำคัญน้อยกว่าตน', example: 'Experienced members should guide newcomers rather than look down on them.', translation: 'สมาชิกที่มีประสบการณ์ควรแนะนำรุ่นน้องใหม่แทนที่จะมองดูแคลนพวกเขา' },
        { pos: 'phr v', meaning: 'มองว่างานหรือทักษะบางอย่างไม่มีคุณค่า', example: 'No one should look down on vocational skills that keep society running.', translation: 'ไม่ควรมีใครดูแคลนทักษะสายอาชีพที่ช่วยขับเคลื่อนสังคมให้เดินหน้า' }
      ]
    },
    {
      w: 'look up to', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'เคารพยกย่อง / ชื่นชมและยึดเป็นแบบอย่าง (= admire / respect)',
      clarity: 'ระวังสับสนกับ look up (เปิดพจนานุกรมค้นหาคำ/ข้อมูล): ถ้ามี to + คน (look up to her mentor) แปลว่า “ชื่นชมยกย่อง”',
      col: ['look up to a role model', 'someone to look up to'],
      senses: [
        { pos: 'phr v', meaning: 'ชื่นชมและยึดถือบุคคลนั้นเป็นต้นแบบในการใช้ชีวิต', example: 'Many young athletes look up to her for her discipline and sportsmanship.', translation: 'นักกีฬารุ่นใหม่จำนวนมากยกย่องเธอเป็นแบบอย่างในเรื่องวินัยและน้ำใจนักกีฬา' },
        { pos: 'phr v', meaning: 'เคารพนับถือรุ่นพี่หรือครูที่คอยให้คำแนะนำ', example: 'He has always looked up to his older brother, who studied engineering.', translation: 'เขาชื่นชมและยึดพี่ชายที่เรียนวิศวกรรมเป็นแบบอย่างมาโดยตลอด' }
      ]
    },
    {
      w: 'fall behind', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'ตามหลังคนอื่นไม่ทัน / งานหรือการเรียนล่าช้ากว่ากำหนด (ตรงข้ามกับ keep up with)',
      clarity: 'คู่ตรงข้ามที่ออกสอบคู่กันเสมอ: keep up with = ตามทัน ↔ fall behind (with/on) = ตามไม่ทัน/งานพอกหางหมู',
      col: ['fall behind on schoolwork', 'fall behind schedule', 'afraid of falling behind'],
      senses: [
        { pos: 'phr v', meaning: 'เรียนหรือทำงานล่าช้ากว่าแผนที่วางไว้', example: 'If you miss three lectures in a row, it is easy to fall behind in the course.', translation: 'หากคุณขาดเรียนสามคาบติดกัน ก็จะตามเนื้อหาในวิชานั้นไม่ทันได้ง่ายมาก' },
        { pos: 'phr v', meaning: 'ก้าวตามความเปลี่ยนแปลงหรือคู่แข่งไม่ทัน', example: 'Companies that ignore digital tools risk falling behind their competitors.', translation: 'บริษัทที่เพิกเฉยต่อเครื่องมือดิจิทัลมีความเสี่ยงที่จะตามหลังคู่แข่งไม่ทัน' }
      ]
    },
    {
      w: 'get through', pos: 'phr v', cefr: 'B1', group: 'phrasal',
      th: 'ผ่านพ้นช่วงยากลำบากไปได้ / ทำข้อสอบหรืออ่านหนังสือเล่มหนาจนจบ; โทรศัพท์ติดต่อไปถึง (get through to)',
      clarity: 'มี 2 ความหมายหลัก: (1) ผ่านพ้นงานยากหรือสอบผ่าน (get through exam week) (2) โทรศัพท์ติด/สื่อสารให้เข้าใจ (I couldn’t get through to the office)',
      col: ['get through exam week', 'get through to customer service', 'get through three chapters'],
      senses: [
        { pos: 'phr v', meaning: 'ผ่านพ้นช่วงเวลาที่หนักหน่วง หรืออ่านเนื้อหาจำนวนมากจนจบ', example: 'Good teamwork and coffee helped us get through the final project week.', translation: 'การทำงานเป็นทีมที่ดีและกาแฟช่วยให้พวกเราผ่านพ้นสัปดาห์โปรเจกต์สุดท้ายมาได้' },
        { pos: 'phr v', meaning: 'ติดต่อทางโทรศัพท์สำเร็จหลังสายไม่ว่าง (get through to)', example: 'I tried calling the admissions hotline twice, but I could not get through.', translation: 'ฉันพยายามโทรหาสายด่วนฝ่ายรับสมัครสองรอบแล้วแต่ยังโทรไม่ติดเลย' }
      ]
    },
    {
      w: 'grow up', pos: 'phr v', cefr: 'A1–A2', group: 'phrasal',
      th: 'เติบโตเป็นผู้ใหญ่ (ใช้กับคน — ต่างจาก bring up ที่แปลว่า เลี้ยงดูเด็กให้โต)',
      clarity: 'คู่คำที่ห้ามใช้สลับกัน: grow up = เติบโตขึ้นเอง (ไม่มีกรรมตามหลัง เช่น I grew up in Khon Kaen) ส่วน bring up = เลี้ยงดูเด็ก (มีกรรม หรือใช้รูป Passive: I was brought up by my aunt)',
      col: ['grow up in a small town', 'when I grow up'],
      senses: [
        { pos: 'phr v', meaning: 'ใช้ชีวิตวัยเด็กและเติบโตขึ้นมาในสถานที่หรือยุคสมัยหนึ่ง', example: 'Growing up near the sea taught her to respect marine wildlife.', translation: 'การเติบโตขึ้นมาใกล้ทะเลสอนให้เธอรู้จักเคารพสัตว์ทะเล' },
        { pos: 'phr v', meaning: 'มีความคิดและวุฒิภาวะเป็นผู้ใหญ่มากขึ้น', example: 'Living in a dorm helps students grow up and manage their own budgets.', translation: 'การอยู่หอพักช่วยให้นักศึกษามีความเป็นผู้ใหญ่มากขึ้นและรู้จักบริหารเงินของตัวเอง' }
      ]
    },
    {
      w: 'hold up', pos: 'phr v', cefr: 'B1', group: 'phrasal',
      th: 'ทำให้ล่าช้าหรือติดขัด (= delay); ทนทานต่อการใช้งานหนัก',
      clarity: 'ใน Part Speaking เวลาคนมาสายมักพูดว่า “Sorry I’m late—I got held up in traffic” แปลว่า “ขอโทษที่มาสาย พอดีติดแหง็กอยู่บนท้องถนน”',
      col: ['held up in traffic', 'What is holding things up?', 'hold up well under pressure'],
      senses: [
        { pos: 'phr v', meaning: 'ทำให้การเดินทางหรือกระบวนการล่าช้า (มักใช้รูป Passive: be held up)', example: 'Our bus was held up for twenty minutes by road construction.', translation: 'รถบัสของพวกเราต้องล่าช้าไปยี่สิบนาทีเพราะมีการซ่อมสร้างถนน' },
        { pos: 'phr v', meaning: 'ยังคงแข็งแรงหรือใช้งานได้ดีเมื่อเวลาผ่านไป', example: 'These canvas shoes have held up remarkably well after a year of daily walking.', translation: 'รองเท้าผ้าใบคู่นี้ยังคงทนทานดีเยี่ยมหลังจากใส่เดินทุกวันมาหนึ่งปี' }
      ]
    },
    {
      w: 'back up', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'สำรองข้อมูลคอมพิวเตอร์; สนับสนุนคำพูดด้วยหลักฐาน; ถอยรถ/ทำให้รถติดยาว',
      clarity: 'กริยาเขียนแยกเป็น 2 คำ (back up) ส่วนคำนามหรือคุณศัพท์เขียนติดกัน (a backup file / a backup plan = แผนสำรอง)',
      col: ['back up your files', 'back up a claim with data', 'a backup plan'],
      senses: [
        { pos: 'phr v', meaning: 'คัดลอกสำรองไฟล์ข้อมูลเผื่อเครื่องมีปัญหา', example: 'Remember to back up your thesis slides to cloud storage every evening.', translation: 'อย่าลืมสำรองไฟล์สไลด์โปรเจกต์ขึ้นคลาวด์ทุกเย็นนะ' },
        { pos: 'phr v', meaning: 'ยืนยันหรือสนับสนุนข้อโต้แย้งด้วยข้อมูลจริง', example: 'In academic writing, you must back up your opinion with clear examples.', translation: 'ในการเขียนเชิงวิชาการ คุณต้องสนับสนุนความคิดเห็นของตนเองด้วยตัวอย่างที่ชัดเจน' }
      ]
    },
    {
      w: 'rule out', pos: 'phr v', cefr: 'B1–B2', group: 'phrasal',
      th: 'ตัดความเป็นไปได้ทิ้ง / ตัดตัวเลือกที่ไม่ใช่ออกไป (= exclude / eliminate)',
      clarity: 'ใช้ได้ทั้งเวลาทำข้อสอบ (rule out two wrong choices = ตัดช้อยส์ผิดออก 2 ข้อ) และในข่าว/การแพทย์ (rule out the possibility of... = ตัดความเป็นไปได้เรื่อง...ออกไป)',
      col: ['rule out wrong options', 'rule out the possibility', 'cannot be ruled out'],
      senses: [
        { pos: 'phr v', meaning: 'ตัดตัวเลือกหรือสมมติฐานที่เป็นไปไม่ได้ออกไป', example: 'Checking the subject-verb agreement helps you rule out two wrong choices immediately.', translation: 'การเช็กความสอดคล้องของประธานและกริยาช่วยให้คุณตัดตัวเลือกที่ผิดออกไปได้สองข้อทันที' },
        { pos: 'phr v', meaning: 'ยืนยันว่าเรื่องใดเรื่องหนึ่งจะไม่เกิดขึ้นหรือไม่ได้เป็นสาเหตุ', example: 'Organizers have not ruled out adding an extra workshop session on Sunday.', translation: 'ผู้จัดงานยังไม่ได้ตัดความเป็นไปได้ในการเพิ่มรอบเวิร์กชอปพิเศษในวันอาทิตย์' }
      ]
    },
    {
      w: 'sort out', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'จัดการแก้ปัญหาให้เรียบร้อย (= resolve); คัดแยกหมวดหมู่สิ่งของให้เป็นระเบียบ',
      clarity: 'ในบทสนทนามักใช้เมื่อมีเรื่องวุ่นวายหรือเข้าใจผิด: “Don’t worry, I’ll sort it out” = ไม่ต้องห่วง เดี๋ยวฉันไปเคลียร์/จัดการให้เรียบร้อยเอง',
      col: ['sort out a misunderstanding', 'sort out the schedule', 'sort out recyclable waste'],
      senses: [
        { pos: 'phr v', meaning: 'เคลียร์ปัญหาหรือจัดเตรียมเรื่องที่ติดขัดให้เรียบร้อย', example: 'The helpdesk quickly sorted out the room booking mix-up.', translation: 'ฝ่ายช่วยเหลือจัดการเคลียร์ปัญหาการจองห้องซ้อนกันได้อย่างรวดเร็ว' },
        { pos: 'phr v', meaning: 'คัดแยกเอกสารหรือสิ่งของออกเป็นหมวดหมู่', example: 'Spend five minutes sorting out your weak vocabulary cards before bed.', translation: 'ใช้เวลาห้านาทีคัดแยกการ์ดคำศัพท์ที่คุณยังไม่แม่นออกมาก่อนเข้านอน' }
      ]
    },
    {
      w: 'wear out', pos: 'phr v', cefr: 'B1', group: 'phrasal',
      th: 'ใช้งานจนสึกหรอหรือพัง; ทำให้เหนื่อยหมดแรง (be worn out = เหนื่อยล้าสุดๆ)',
      clarity: 'ใน Part Speaking ถ้าพูดว่า “I’m completely worn out!” แปลว่า “ฉันเหนื่อยจนหมดสภาพแล้ว!” (= exhausted)',
      col: ['completely worn out', 'shoes wear out quickly', 'wear out the battery'],
      senses: [
        { pos: 'phr v', meaning: 'สึกหรอจนใช้การไม่ได้เพราะผ่านการใช้งานมานาน', example: 'Running on rough pavement wears out the soles of your shoes faster.', translation: 'การวิ่งบนพื้นถนนที่ขรุขระทำให้พื้นรองเท้าของคุณสึกหรอเร็วขึ้น' },
        { pos: 'phr v', meaning: 'ทำให้รู้สึกเหน็ดเหนื่อยเมื่อยล้าอย่างมาก (มักใช้รูป be worn out)', example: 'After proctoring exams all day, the teachers were completely worn out.', translation: 'หลังจากคุมสอบมาทั้งวัน คุณครูทุกท่านต่างก็เหนื่อยล้ากันสุดๆ' }
      ]
    },
    {
      w: 'burn out', pos: 'phr v', cefr: 'B1', group: 'phrasal',
      th: 'หมดไฟจากการเรียนหรือทำงานหนักเกินไป (คำนามคือ burnout); ไฟมอดดับลง',
      clarity: 'คำยอดฮิตในบทความสุขภาพจิตและการเรียน TGAT1: burn out (v.) / academic burnout (n.) = ภาวะหมดไฟเพราะโหมงานหนักโดยไม่พัก',
      col: ['avoid burning out', 'suffer from burnout', 'burn out before finals'],
      senses: [
        { pos: 'phr v', meaning: 'เกิดภาวะหมดไฟและอ่อนล้าสะสมจากการโหมเรียนหรือทำงานหนัก', example: 'Pacing your revision over several weeks prevents you from burning out.', translation: 'การกระจายจังหวะอ่านทบทวนเป็นหลายสัปดาห์ช่วยป้องกันไม่ให้คุณเกิดภาวะหมดไฟ' },
        { pos: 'phr v', meaning: 'หลอดไฟขาดหรือเชื้อเพลิงเผาไหม้จนหมด', example: 'One of the ceiling lamps in the study room burned out last night.', translation: 'หลอดไฟเพดานดวงหนึ่งในห้องอ่านหนังสือขาดไปเมื่อคืนนี้' }
      ]
    },
    {
      w: 'pass out', pos: 'phr v', cefr: 'B1', group: 'phrasal',
      th: 'เป็นลมหมดสติ (= faint); แจกจ่ายเอกสารให้ทั่วถึง (= hand out)',
      clarity: 'ดูว่ามีกรรมตามหลังไหม: ถ้าไม่มีกรรม (He nearly passed out from the heat) = เป็นลมหมดสติ แต่ถ้ามีกรรมเป็นเอกสาร (pass out the worksheets) = แจกเอกสารให้ทุกคน',
      col: ['pass out from the heat', 'pass out the handouts'],
      senses: [
        { pos: 'phr v', meaning: 'เป็นลมหมดสติเนื่องจากความร้อนหรือความอ่อนเพลีย', example: 'Drink plenty of water during outdoor sports so you do not pass out.', translation: 'ดื่มน้ำให้เพียงพอระหว่างเล่นกีฬากลางแจ้งเพื่อจะได้ไม่เป็นลมหน้ามืด' },
        { pos: 'phr v', meaning: 'แจกจ่ายใบงานหรือเอกสารให้ผู้เข้าร่วมทุกคน (= hand out)', example: 'The assistant passed out the answer sheets five minutes before the bell.', translation: 'ผู้ช่วยคุมสอบแจกกระดาษคำตอบให้ทุกคนห้านาทีก่อนเสียงกริ่งดัง' }
      ]
    },
    {
      w: 'watch out', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'ระวังตัว! (= Look out!); คอยระมัดระวังอันตรายหรือจุดหลอก (watch out for + N)',
      clarity: 'ถ้าพูดเดี่ยวๆ “Watch out!” = ระวัง! (เตือนภัยเฉพาะหน้า) แต่ถ้าตามด้วย for (watch out for grammar traps) แปลว่า “คอยสังเกตและระวัง...”',
      col: ['Watch out!', 'watch out for common traps', 'watch out for wet steps'],
      senses: [
        { pos: 'phr v', meaning: 'คอยระมัดระวังสิ่งที่เป็นอันตรายหรือจุดที่มักผิดพลาด (watch out for)', example: 'When reviewing Text Completion, watch out for negative adverbs like hardly.', translation: 'เวลาทำพาร์ตเติมบทความ ให้คอยระวังกริยาวิเศษณ์เชิงลบอย่างคำว่า hardly ให้ดี' },
        { pos: 'phr v', meaning: 'คำอุทานเตือนให้ระวังภัยตรงหน้าทันที', example: 'Watch out! The floor near the water cooler has just been mopped.', translation: 'ระวังนะ! พื้นใกล้ตู้กดน้ำเพิ่งถูเสร็จใหม่ๆ เลย' }
      ]
    },
    {
      w: 'check out', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'เช็กเอาต์ออกจากโรงแรม / ชำระเงินหรือยืมหนังสือออก; ลองแวะไปดูหรือตรวจสอบ (check out + N)',
      clarity: 'ในบทสนทนา “You should check out the new exhibition” แปลว่า “เธอน่าจะลองแวะไปดูนิทรรศการใหม่นะ” และในห้องสมุด check out a book แปลว่า “ทำเรื่องยืมหนังสือออก”',
      col: ['check out of the hotel', 'check out a library book', 'check out the new café'],
      senses: [
        { pos: 'phr v', meaning: 'ลองแวะไปดู ตรวจสอบ หรือทำเรื่องยืมหนังสือออกจากห้องสมุด', example: 'Students can check out up to five reference books at a time.', translation: 'นักศึกษาสามารถทำเรื่องยืมหนังสืออ้างอิงออกไปได้สูงสุดครั้งละห้าเล่ม' },
        { pos: 'phr v', meaning: 'คืนกุญแจและแจ้งออกจากที่พักโรงแรมตามเวลา', example: 'Guests are requested to check out by eleven o’clock in the morning.', translation: 'ขอความกรุณาผู้เข้าพักเช็กเอาต์ออกจากห้องพักภายในเวลาสิบเอ็ดโมงเช้า' }
      ]
    },
    {
      w: 'count on', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'พึ่งพา / ไว้ใจได้ว่าจะช่วยหรือเกิดขึ้นแน่นอน (= rely on / depend on)',
      clarity: 'คำพ้อง 3 พี่น้องที่ออกข้อสอบแทนกันได้เสมอ: count on = rely on = depend on (แปลว่า พึ่งพา/วางใจได้)',
      col: ['you can count on me', 'count on your support'],
      senses: [
        { pos: 'phr v', meaning: 'ไว้วางใจหรือพึ่งพาให้ช่วยเหลือได้เสมอ', example: 'You can always count on her to finish her part of the slides early.', translation: 'เธอไว้ใจได้เลยว่าเพื่อนคนนี้จะทำสไลด์ในส่วนของตัวเองเสร็จก่อนเวลาเสมอ' },
        { pos: 'phr v', meaning: 'คาดหวังว่าจะได้รับความร่วมมือหรือผลลัพธ์ตามนั้น', example: 'The charity run is counting on student volunteers to guide runners.', translation: 'งานวิ่งการกุศลหวังพึ่งพาอาสาสมัครนักศึกษาในการช่วยนำทางนักวิ่ง' }
      ]
    },
    {
      w: 'insist on', pos: 'phr v', cefr: 'B1', group: 'phrasal',
      th: 'ยืนกรานที่จะทำ / ยืนยันอย่างหนักแน่น (insist on + N / V-ing)',
      clarity: 'กฎไวยากรณ์ยอดฮิต: insist on ต้องตามด้วยคำนามหรือ V-ing เสมอ (เช่น She insisted on paying for lunch = เธอยืนกรานจะจ่ายค่ามื้อเที่ยงเอง)',
      col: ['insist on paying', 'insist on high standards', 'insist on checking'],
      senses: [
        { pos: 'phr v', meaning: 'ยืนกรานจะทำสิ่งนั้นให้ได้โดยไม่ยอมเปลี่ยนใจ (ตามด้วย V-ing)', example: 'My aunt insisted on driving me to the exam center herself.', translation: 'คุณน้าของฉันยืนกรานว่าจะขับรถไปส่งฉันที่สนามสอบด้วยตัวเองให้ได้' },
        { pos: 'phr v', meaning: 'เรียกร้องหรือรักษามาตรฐานอย่างเคร่งครัด', example: 'The journal insists on clear citations for every statistical claim.', translation: 'วารสารวิชาการกำหนดอย่างเคร่งครัดว่าต้องมีการอ้างอิงที่ชัดเจนสำหรับข้อมูลสถิติทุกจุด' }
      ]
    },
    {
      w: 'carry on', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'ทำต่อไปโดยไม่หยุด (= continue / keep on)',
      clarity: 'โครงสร้าง: carry on + V-ing หรือ carry on with + คำนาม (เช่น Please carry on with your reading = เชิญอ่านต่อไปได้เลยครับ) ส่วนคำนาม carry-on bag = กระเป๋าถือขึ้นเครื่องบิน',
      col: ['carry on working', 'carry on with your meal', 'carry-on luggage'],
      senses: [
        { pos: 'phr v', meaning: 'ดำเนินกิจกรรมต่อไปหลังจากหยุดพักหรือมีเรื่องแทรก', example: 'Please carry on with your group discussion while I hand out the worksheets.', translation: 'เชิญคุยงานกลุ่มกันต่อได้เลยนะครับระหว่างที่ครูแจกใบงาน' },
        { pos: 'phr v', meaning: 'มุ่งมั่นทำต่อไปแม้จะมีอุปสรรค (ตามด้วย V-ing)', example: 'Despite the power outage, the team carried on rehearsing by daylight.', translation: 'แม้ไฟจะดับ ทีมก็ยังคงซ้อมนำเสนอต่อไปโดยอาศัยแสงสว่างธรรมชาติ' }
      ]
    },
    {
      w: 'hold on', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'ถือสายรอ / รอเดี๋ยวนะ (= wait a moment); จับยึดไว้ให้แน่น; เก็บไว้ก่อนอย่าเพิ่งทิ้ง (hold on to)',
      clarity: 'ในโทรศัพท์ “Could you hold on a moment?” = รบกวนถือสายรอสักครู่ได้ไหมคะ? และถ้ามี to ตามหลัง (hold on to your ticket) แปลว่า “เก็บตั๋วไว้กับตัวก่อนอย่าเพิ่งทิ้ง”',
      col: ['Hold on a minute!', 'hold on to your receipt', 'hold on tight'],
      senses: [
        { pos: 'phr v', meaning: 'รอสักครู่ หรือถือสายโทรศัพท์รอ', example: 'Hold on a second—let me check if the meeting room is free now.', translation: 'รอสักครู่นะ ขอฉันเช็กดูก่อนว่าตอนนี้ห้องประชุมว่างหรือเปล่า' },
        { pos: 'phr v', meaning: 'เก็บรักษาสิ่งของหรือเอกสารไว้กับตัวก่อน (hold on to)', example: 'Please hold on to your ticket stub until you exit the station.', translation: 'กรุณาเก็บหางตั๋วไว้กับตัวจนกว่าจะเดินออกจากสถานี' }
      ]
    },
    {
      w: 'take on', pos: 'phr v', cefr: 'B1', group: 'phrasal',
      th: 'รับหน้าที่หรือรับงานเพิ่ม; รับพนักงานใหม่เข้าทำงาน',
      clarity: 'ระวังสับสนกับ take off (ถอดเสื้อ/เครื่องบินขึ้น/โด่งดัง) และ take over (เข้าเทกโอเวอร์/รับช่วงต่อ) — take on คือ “รับภาระงาน/ความรับผิดชอบเพิ่มเข้ามา”',
      col: ['take on extra work', 'take on new responsibilities', 'take on seasonal staff'],
      senses: [
        { pos: 'phr v', meaning: 'ยอมรับหน้าที่หรือภาระงานใหม่เข้ามาดูแล', example: 'Avoid taking on too many club projects during your final exam month.', translation: 'หลีกเลี่ยงการรับงานชมรมเพิ่มมากเกินไปในช่วงเดือนสอบปลายภาค' },
        { pos: 'phr v', meaning: 'ว่าจ้างหรือรับบุคลากรเพิ่มเข้ามาร่วมทีม', example: 'The campus bookstore takes on part-time student helpers every September.', translation: 'ร้านหนังสือในมหาวิทยาลัยรับนักศึกษาช่วยงานพาร์ตไทม์เพิ่มทุกเดือนกันยายน' }
      ]
    },
    {
      w: 'pass on', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'ส่งต่อข้อความหรือของให้คนอื่น; ขอผ่านไม่รับข้อเสนอ (pass on + N)',
      clarity: 'ในอีเมลและโทรศัพท์ “I’ll pass your message on to her” = เดี๋ยวฉันจะส่งต่อข้อความให้เธอนะ แต่ในบทสนทนา “I’ll pass on dessert” แปลว่า “ของหวานฉันขอผ่านดีกว่า”',
      col: ['pass on a message', 'pass on knowledge', 'pass on dessert'],
      senses: [
        { pos: 'phr v', meaning: 'ส่งต่อข้อมูล ข่าวสาร หรือความรู้ไปยังอีกคนหนึ่ง', example: 'Please pass this timetable update on to anyone who missed today’s briefing.', translation: 'รบกวนช่วยส่งต่ออัปเดตตารางเวลานี้ให้คนที่ไม่ได้เข้าฟังชี้แจงวันนี้ด้วยนะ' },
        { pos: 'phr v', meaning: 'ขอปฏิเสธไม่รับโอกาสหรืออาหารนั้นอย่างสุภาพ', example: 'Thanks for inviting me, but I will have to pass on tonight’s movie.', translation: 'ขอบคุณที่ชวนนะ แต่คืนนี้ฉันคงต้องขอผ่านเรื่องไปดูหนังก่อน' }
      ]
    },
    {
      w: 'base on', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'อ้างอิงจาก / มีพื้นฐานมาจาก (มักใช้รูป Passive: be based on + N)',
      clarity: 'จุดออกสอบ Grammar: ถ้าเป็นกริยาแท้ต้องมี be นำหน้า (The film is based on a true story) หรือถ้าเป็นส่วนขยายนามใช้ Based on the data, we concluded that...',
      col: ['based on real evidence', 'based on a true story', 'based on your score'],
      senses: [
        { pos: 'phr v', meaning: 'ตั้งอยู่บนพื้นฐานของข้อมูลหรือข้อเท็จจริง (be based on)', example: 'Your personalized 7-day cram plan is based on your weakest exam parts.', translation: 'แผนติวโค้งสุดท้าย 7 วันเฉพาะบุคคลของคุณอ้างอิงจากพาร์ตข้อสอบที่คุณยังอ่อนที่สุด' },
        { pos: 'phr v', meaning: 'สร้างหรือดัดแปลงมาจากเหตุการณ์จริง', example: 'The documentary is based on interviews with fifty local farmers.', translation: 'สารคดีเรื่องนี้สร้างขึ้นจากบทสัมภาษณ์เกษตรกรในท้องถิ่นห้าสิบคน' }
      ]
    },
    {
      w: 'turn out', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'กลับกลายเป็นว่า / ลงเอยด้วยผลลัพธ์ว่า (turn out to be / turn out that...); เดินทางมาร่วมงาน',
      clarity: 'กริยาวลีที่ออก TGAT1 บ่อยที่สุดตัวหนึ่ง! แปลว่า “ผลลัพธ์สุดท้ายปรากฏออกมาว่า...” เช่น The test turned out to be easier than we feared',
      col: ['turn out well', 'turn out to be true', 'a high turnout'],
      senses: [
        { pos: 'phr v', meaning: 'ปรากฏผลลัพธ์ในตอนท้ายว่า... (มักตามด้วย to be + adj./N หรือ well)', example: 'The indoor picnic turned out to be much more fun than we expected.', translation: 'การปิกนิกในร่มกลับกลายเป็นว่าสนุกกว่าที่พวกเราคาดไว้มาก' },
        { pos: 'phr v', meaning: 'เดินทางมาเข้าร่วมงานหรือการลงคะแนนเสียง (คำนามคือ turnout)', example: 'A record number of freshmen turned out for the club welcome fair.', translation: 'นักศึกษาใหม่จำนวนมากเป็นประวัติการณ์เดินทางมาร่วมงานเปิดบ้านชมรม' }
      ]
    },
    {
      w: 'come up with', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'คิดค้น / เสนอไอเดีย แผนการ หรือทางแก้ปัญหาขึ้นมาได้',
      clarity: 'จำคู่ตรงข้ามให้แม่น: come up with + ไอเดีย/ทางแก้ = “คิดทางออกได้” (ต่างจาก come up against + ปัญหา = “ไปเจอกับอุปสรรค”)',
      col: ['come up with a solution', 'come up with a creative idea', 'come up with a plan'],
      senses: [
        { pos: 'phr v', meaning: 'ระดมสมองจนคิดแนวทางหรือคำตอบขึ้นมาได้', example: 'Our team came up with a simple way to reuse plastic bottles on campus.', translation: 'ทีมของเราคิดวิธีง่ายๆ ในการนำขวดพลาสติกในมหาวิทยาลัยกลับมาใช้ซ้ำได้สำเร็จ' },
        { pos: 'phr v', meaning: 'หาเงินหรือรวบรวมทรัพยากรมาให้ครบตามที่ต้องการ', example: 'The drama club came up with enough sponsors to fund the annual play.', translation: 'ชมรมละครหาผู้สนับสนุนได้มากพอที่จะจัดแสดงละครเวทีประจำปี' }
      ]
    },
    {
      w: 'figure out', pos: 'phr v', cefr: 'A2–B1', group: 'phrasal',
      th: 'คิดจนเข้าใจ / หาสาเหตุหรือวิธีแก้ปัญหาออก (= work out / understand)',
      clarity: 'มักตามด้วย how to + V หรือ wh-clause (เช่น figure out why the app crashed / figure out how to get there)',
      col: ['figure out how it works', 'figure out the answer', 'figure out the route'],
      senses: [
        { pos: 'phr v', meaning: 'วิเคราะห์หรือขบคิดจนเข้าใจวิธีแก้ปัญหา', example: 'Reading the context sentence helps you figure out unknown vocabulary.', translation: 'การอ่านประโยคบริบทช่วยให้คุณคิดหาความหมายของคำศัพท์ที่ไม่คุ้นเคยออก' },
        { pos: 'phr v', meaning: 'คำนวณหรือวางแผนรายละเอียดให้ลงตัว', example: 'We still need to figure out how much the train tickets will cost.', translation: 'พวกเรายังต้องคำนวณดูว่าค่าตั๋วรถไฟทั้งหมดจะมีราคาเท่าไร' }
      ]
    },
    {
      w: 'put up with', pos: 'phr v', cefr: 'B1', group: 'phrasal',
      th: 'อดทนกับสิ่งที่น่ารำคาญหรือไม่พอใจ (= tolerate / endure / stand)',
      clarity: 'ออกสอบคู่พ้องความหมายกับ tolerate และ endure บ่อยที่สุดใน TGAT1! ถ้าโจทย์ขีดเส้นใต้ put up with ให้มองหาช้อยส์ tolerate ทันที',
      col: ['put up with the noise', 'refuse to put up with', 'put up with delays'],
      senses: [
        { pos: 'phr v', meaning: 'อดกลั้นหรือทนรับสภาพที่ไม่น่าอภิรมย์โดยไม่บ่น (= tolerate)', example: 'Library users should not have to put up with loud phone conversations.', translation: 'ผู้ใช้ห้องสมุดไม่ควรต้องมาคอยทนฟังเสียงคุยโทรศัพท์ดังๆ' },
        { pos: 'phr v', meaning: 'ยอมทนกับความไม่สะดวกชั่วคราวระหว่างปรับปรุงสถานที่', example: 'Residents put up with minor detours while the new bike lane was built.', translation: 'ชาวบ้านยอมอดทนกับการอ้อมทางเล็กน้อยระหว่างที่มีการสร้างเลนจักรยานใหม่' }
      ]
    },

    /* ---- Group 4: Conversational Modal Chunks & Reading Connector Frames (25 items) ---- */
    {
      w: 'might as well', pos: 'phrase', cefr: 'B1', group: 'frame',
      th: 'งั้นก็ทำ...เสียเลยดีกว่า (ไหนๆ ก็เป็นแบบนี้แล้ว หรือไม่มีทางเลือกอื่นที่ดีกว่า)',
      clarity: 'โครงสร้าง: might as well + V1 (กริยาไม่ผัน!) ใช้ใน Part Speaking เวลาเสนอว่า “ไหนๆ รถก็มาช้าแล้ว เรานั่งทวนศัพท์รอเสียเลยดีกว่า” (We might as well review while we wait)',
      col: ['might as well start now', 'might as well take a break'],
      senses: [
        { pos: 'phrase', meaning: 'งั้นทำ...เสียเลยดีกว่าเพราะไหนๆ ก็มีจังหวะหรือไม่มีทางอื่นที่ดีกว่าแล้ว', example: 'Since the rain is not stopping, we might as well order lunch here.', translation: 'ไหนๆ ฝนก็ยังไม่หยุดตก งั้นเราสั่งมื้อเที่ยงกินที่นี่กันเสียเลยดีกว่า' },
        { pos: 'phrase', meaning: 'ใช้แนะนำให้เริ่มต้นลงมือทำทันทีโดยไม่เสียเวลาเปล่า', example: 'We have fifteen minutes before the bus arrives, so we might as well review a few words.', translation: 'เรามีเวลาสิบห้านาทีก่อนรถบัสจะมา งั้นเรามาทวนศัพท์สักไม่กี่คำกันเลยดีกว่า' }
      ]
    },
    {
      w: 'had better', pos: 'phrase', cefr: 'A2–B1', group: 'frame',
      th: 'ควรจะรีบทำ...ดีกว่า (เป็นการเตือนแกมกำชับ เพราะถ้าไม่ทำจะเกิดผลเสียตามมา)',
      clarity: 'กฎเหล็กไวยากรณ์: had better + V1 (ไม่มี to!) และรูปปฏิเสธคือ had better not + V1 (ไม่ใช่ hadn’t better!) เช่น You’d better not be late (ย่อเป็น ’d better)',
      col: ['had better hurry', 'had better not forget', 'You’d better check'],
      senses: [
        { pos: 'phrase', meaning: 'ควรจะทำอย่างยิ่งไม่อย่างนั้นจะเกิดปัญหาตามมา (ตามด้วย V1)', example: 'You had better charge your phone now before we leave for the station.', translation: 'เธอควรชาร์จโทรศัพท์ตอนนี้เลยดีกว่าก่อนที่เราจะออกเดินทางไปสถานี' },
        { pos: 'phrase', meaning: 'ไม่ควรทำเด็ดขาด (ในรูปปฏิเสธ had better not + V1)', example: 'We had better not stay up too late on the night before the exam.', translation: 'พวกเราไม่ควรนอนดึกเกินไปในคืนก่อนวันสอบนะ' }
      ]
    },
    {
      w: 'would rather', pos: 'phrase', cefr: 'A2–B1', group: 'frame',
      th: 'อยากจะทำ...มากกว่า (= would prefer to + V1)',
      clarity: 'โครงสร้างบังคับ: would rather + V1 (ไม่มี to!) เช่น I’d rather walk than wait for the bus ส่วนรูปปฏิเสธคือ would rather not + V1',
      col: ['would rather + V1 + than + V1', 'would rather not say'],
      senses: [
        { pos: 'phrase', meaning: 'เลือกหรือต้องการทำสิ่งหนึ่งมากกว่าอีกสิ่งหนึ่ง (ตามด้วย V1)', example: 'I would rather study in a quiet library than at a crowded café.', translation: 'ฉันอยากอ่านหนังสือในห้องสมุดเงียบๆ มากกว่าที่คาเฟ่ที่คนพลุกพล่าน' },
        { pos: 'phrase', meaning: 'ขอเลือกที่จะไม่ทำอย่างสุภาพ (would rather not + V1)', example: 'If you do not mind, I would rather not sit right under the air conditioner.', translation: 'ถ้าคุณไม่ขัดข้อง ฉันขอไม่นั่งตรงใต้แอร์พอดีจะดีกว่า' }
      ]
    },
    {
      w: 'may well', pos: 'phrase', cefr: 'B1–B2', group: 'frame',
      th: 'มีโอกาสสูงมากที่จะ... / เป็นไปได้มากทีเดียวที่จะ... (= is very likely to)',
      clarity: 'คนมักแปล well ว่า “อย่างดี” แต่เมื่อวางหลัง may/might/could (may well + V1) แปลว่า “มีความเป็นไปได้สูงมากที่จะเกิด...” เช่น This policy may well reduce traffic',
      col: ['may well be true', 'may well lead to', 'You may well ask'],
      senses: [
        { pos: 'phrase', meaning: 'มีความเป็นไปได้สูงมากที่จะเกิดขึ้นตามเหตุผลที่มี', example: 'With online registration so convenient, this year’s turnout may well break records.', translation: 'เมื่อการลงทะเบียนออนไลน์สะดวกขนาดนี้ ยอดผู้เข้าร่วมปีนี้มีโอกาสสูงมากที่จะทำลายสถิติ' },
        { pos: 'phrase', meaning: 'มีเหตุผลอันสมควรที่จะคิดหรือตั้งคำถามเช่นนั้น', example: 'The new electric ferry service may well become the fastest way across the city.', translation: 'บริการเรือข้ามฟากไฟฟ้ารุ่นใหม่มีแนวโน้มสูงมากที่จะกลายเป็นวิธีเดินทางข้ามเมืองที่เร็วที่สุด' }
      ]
    },
    {
      w: 'be supposed to', pos: 'phrase', cefr: 'A2–B1', group: 'frame',
      th: 'ถูกกำหนดไว้ว่าควรจะ... / มีหน้าที่ต้อง... / ตามแผนควรจะ... (แต่ความจริงอาจไม่ได้เป็นตามนั้น)',
      clarity: 'ใน Part Speaking มักใช้เมื่อแผนคลาดเคลื่อน เช่น “The bus was supposed to arrive ten minutes ago” = จริงๆ ตามตารางรถบัสควรจะมาถึงตั้งแต่ 10 นาทีก่อนแล้ว',
      col: ['supposed to start at nine', 'not supposed to park here'],
      senses: [
        { pos: 'phrase', meaning: 'ถูกกำหนดตามตารางเวลาหรือความคาดหวังว่าควรจะเกิดขึ้น', example: 'The parcel was supposed to arrive yesterday, but it was delayed by rain.', translation: 'พัสดุชิ้นนี้ตามกำหนดควรจะมาถึงตั้งแต่เมื่อวาน แต่ล่าช้าเพราะฝนตก' },
        { pos: 'phrase', meaning: 'มีกฎห้ามทำ (เมื่อใช้รูปปฏิเสธ not supposed to + V1)', example: 'Visitors are not supposed to use flash photography inside the gallery.', translation: 'ตามกฎแล้วผู้เข้าชมไม่ควรใช้แฟลชถ่ายภาพภายในห้องแสดงงานศิลปะ' }
      ]
    },
    {
      w: 'be about to', pos: 'phrase', cefr: 'A2–B1', group: 'frame',
      th: 'กำลังจะ...ในอีกไม่กี่วินาทีข้างหน้านี้แล้ว (= on the verge of)',
      clarity: 'ใช้บอกเหตุการณ์ที่ “จวนเจียนจะเกิดเดี๋ยวนี้เลย” มักมี just นำหน้า (be just about to + V1) เช่น Hurry! The movie is about to start',
      col: ['just about to leave', 'about to begin', 'about to announce'],
      senses: [
        { pos: 'phrase', meaning: 'จวนจะเริ่มหรือกำลังจะทำในทันที', example: 'Please silence your phones; the guest lecture is about to begin.', translation: 'กรุณาปิดเสียงโทรศัพท์ การบรรยายพิเศษกำลังจะเริ่มขึ้นเดี๋ยวนี้แล้ว' },
        { pos: 'phrase', meaning: 'กำลังจะทำบางสิ่งในจังหวะที่มีเหตุการณ์อื่นแทรกพอดี (was/were about to)', example: 'We were just about to cross the street when the traffic light turned red.', translation: 'พวกเรากำลังจะก้าวข้ามถนนอยู่พอดีตอนที่ไฟจราจรเปลี่ยนเป็นสีแดง' }
      ]
    },
    {
      w: 'be bound to', pos: 'phrase', cefr: 'B1', group: 'frame',
      th: 'จะต้อง...อย่างแน่นอนไม่พลาดแน่ (= certain to / sure to)',
      clarity: 'ตามด้วย V1 เสมอ! ใช้แสดงความมั่นใจจากเหตุผล เช่น If you skip breakfast, you’re bound to feel hungry before noon',
      col: ['bound to succeed', 'bound to make a difference', 'bound to notice'],
      senses: [
        { pos: 'phrase', meaning: 'ย่อมจะเกิดขึ้นอย่างแน่นอนตามเหตุและผล', example: 'Anyone who practices consistently is bound to see steady score gains.', translation: 'ใครก็ตามที่ฝึกฝนอย่างสม่ำเสมอย่อมจะเห็นคะแนนที่เพิ่มขึ้นอย่างแน่นอน' },
        { pos: 'phrase', meaning: 'หลีกเลี่ยงไม่ได้ที่จะเกิดผลนั้นตามมา', example: 'With three major concerts tonight, traffic around the stadium is bound to be heavy.', translation: 'เมื่อมีคอนเสิร์ตใหญ่สามงานในคืนนี้ การจราจรรอบสนามกีฬาย่อมต้องติดขัดอย่างแน่นอน' }
      ]
    },
    {
      w: 'in terms of', pos: 'phrase', cefr: 'B1', group: 'frame',
      th: 'ในแง่ของ... / ถ้าพิจารณาในด้าน... (= regarding / when it comes to)',
      clarity: 'วลีเชื่อมอันดับ 1 ในบทอ่านเปรียบเทียบข้อมูล TGAT1! ตามด้วยคำนามหรือ V-ing เช่น In terms of battery life, Model B came first (= ถ้าวัดกันในแง่อายุแบตเตอรี่ รุ่น B ได้ที่หนึ่ง)',
      col: ['in terms of cost', 'in terms of quality', 'in terms of time saved'],
      senses: [
        { pos: 'phrase', meaning: 'เมื่อพิจารณาหรือวัดกันในด้านใดด้านหนึ่งโดยเฉพาะ', example: 'In terms of long-term value, the rechargeable model is the best choice.', translation: 'ในแง่ของความคุ้มค่าระยะยาว รุ่นที่ชาร์จไฟซ้ำได้เป็นตัวเลือกที่ดีที่สุด' },
        { pos: 'phrase', meaning: 'ใช้ระบุเกณฑ์ที่ใช้ในการประเมินหรือเปรียบเทียบ', example: 'The project was a huge success both in terms of attendance and feedback.', translation: 'โครงการนี้ประสบความสำเร็จอย่างสูงทั้งในแง่ยอดผู้เข้าร่วมและเสียงตอบรับ' }
      ]
    },
    {
      w: 'on behalf of', pos: 'phrase', cefr: 'B1–B2', group: 'frame',
      th: 'ในนามของ... / เป็นตัวแทนของ... (มักขึ้นต้นสุนทรพจน์ จดหมาย และอีเมลทางการ)',
      clarity: 'ออกในพาร์ตอีเมลและประกาศทางการบ่อยมาก: On behalf of the organizing committee, I would like to thank... = ในนามของคณะผู้จัดงาน ดิฉันขอขอบคุณ...',
      col: ['on behalf of the team', 'speak on behalf of', 'accept an award on behalf of'],
      senses: [
        { pos: 'phrase', meaning: 'ในฐานะตัวแทนของกลุ่มหรือองค์กร', example: 'On behalf of the student council, I would like to welcome all new freshmen.', translation: 'ในนามของสภานักศึกษา ผมขอต้อนรับน้องใหม่ทุกคนครับ' },
        { pos: 'phrase', meaning: 'ทำหน้าที่แทนอีกบุคคลหนึ่งที่ไม่สามารถมาด้วยตนเองได้', example: 'Her colleague accepted the innovation award on her behalf.', translation: 'เพื่อนร่วมงานของเธอขึ้นรับรางวัลนวัตกรรมแทนเธอ' }
      ]
    },
    {
      w: 'as far as', pos: 'phrase', cefr: 'A2–B1', group: 'frame',
      th: 'เท่าที่... (เช่น as far as I know = เท่าที่ฉันทราบ); ในส่วนที่เกี่ยวข้องกับ... (as far as ... is concerned)',
      clarity: 'จำ 2 โครงสร้างคู่ใจ: (1) As far as I know / remember = เท่าที่ฉันรู้/จำได้ (2) As far as budget is concerned = ในส่วนที่เกี่ยวกับเรื่องงบประมาณ',
      col: ['as far as I know', 'as far as I am concerned', 'as far as the eye can see'],
      senses: [
        { pos: 'phrase', meaning: 'เท่าที่ทราบหรือมีข้อมูลอยู่ในตอนนี้ (as far as I know/can tell)', example: 'As far as I know, the scholarship interview will be held online via Zoom.', translation: 'เท่าที่ฉันทราบ การสัมภาษณ์ทุนการศึกษาจะจัดขึ้นทางออนไลน์ผ่านซูม' },
        { pos: 'phrase', meaning: 'ในส่วนที่เกี่ยวกับเรื่องนั้นๆ (as far as ... is concerned)', example: 'As far as safety is concerned, all lab visitors must wear protective goggles.', translation: 'ในส่วนที่เกี่ยวข้องกับความปลอดภัย ผู้เข้าชมห้องแล็บทุกคนต้องสวมแว่นตานิรภัย' }
      ]
    },
    {
      w: 'in case of', pos: 'phrase', cefr: 'A2–B1', group: 'frame',
      th: 'ในกรณีที่เกิดเหตุ... (ตามด้วยคำนาม เช่น in case of fire/emergency)',
      clarity: 'จุดออกสอบ Grammar: in case of + คำนาม (เช่น in case of rain) แต่ถ้าไม่มี of (in case เฉยๆ) ต้องตามด้วยประโยค S + V (เช่น Take an umbrella in case it rains)',
      col: ['in case of emergency', 'in case of rain', 'in case of a power outage'],
      senses: [
        { pos: 'phrase', meaning: 'ในกรณีที่เกิดเหตุการณ์ฉุกเฉินหรือเหตุไม่คาดคิด (ตามด้วยคำนาม)', example: 'In case of fire, use the nearest stairwell instead of the elevator.', translation: 'ในกรณีที่เกิดเพลิงไหม้ ให้ใช้บันไดหนีไฟที่ใกล้ที่สุดแทนการใช้ลิฟต์' },
        { pos: 'phrase', meaning: 'เมื่อเกิดปัญหาขัดข้องทางเทคนิคหรือสภาพอากาศ', example: 'Keep the helpline number saved on your phone in case of connection trouble.', translation: 'บันทึกเบอร์สายด่วนช่วยเหลือไว้ในโทรศัพท์ในกรณีที่เกิดปัญหาการเชื่อมต่อ' }
      ]
    },
    {
      w: 'just in case', pos: 'phrase', cefr: 'A2–B1', group: 'frame',
      th: 'เผื่อไว้ก่อน / กันเหนียวไว้ก่อน (มักวางท้ายประโยค หรือตามด้วย S + V)',
      clarity: 'ใช้บอกการเตรียมพร้อมล่วงหน้าเผื่อมีเหตุไม่คาดฝัน เช่น Bring a sweater, just in case = พกเสื้อกันหนาวไปด้วยนะ เผื่อไว้ก่อน',
      col: ['bring an extra pen just in case', 'save a copy just in case'],
      senses: [
        { pos: 'phrase', meaning: 'เตรียมสำรองเผื่อไว้ล่วงหน้าเพื่อความอุ่นใจ', example: 'I packed two extra 2B pencils in my pencil case just in case.', translation: 'ฉันพกดินสอ 2B สำรองใส่กระเป๋าดินสอเพิ่มไปอีกสองแท่งเผื่อเหนียวไว้ก่อน' },
        { pos: 'phrase', meaning: 'เผื่อว่าจะมีเหตุการณ์นั้นเกิดขึ้นจริง (ตามด้วยประโยค S + V)', example: 'Let us arrive fifteen minutes early just in case the registration line is long.', translation: 'พวกเราไปถึงก่อนเวลาสักสิบห้านาทีกันเถอะ เผื่อว่าแถวลงทะเบียนจะยาว' }
      ]
    },
    {
      w: 'for the sake of', pos: 'phrase', cefr: 'B1–B2', group: 'frame',
      th: 'เพื่อเห็นแก่... / เพื่อประโยชน์ของ... (เช่น for the sake of clarity/health)',
      clarity: 'ในบทอ่านมักเจอ for the sake of convenience/safety/clarity แปลว่า “เพื่อความสะดวก / เพื่อความปลอดภัย / เพื่อความชัดเจน”',
      col: ['for the sake of clarity', 'for the sake of your health', 'for the sake of argument'],
      senses: [
        { pos: 'phrase', meaning: 'เพื่อประโยชน์หรือเพื่อรักษาคุณภาพในด้านนั้นๆ', example: 'For the sake of clarity, the instructions have been divided into three steps.', translation: 'เพื่อความชัดเจน คำแนะนำจึงถูกแบ่งออกเป็นสามขั้นตอน' },
        { pos: 'phrase', meaning: 'เพื่อเห็นแก่สุขภาพหรือส่วนรวม', example: 'Please keep your voice down for the sake of others studying nearby.', translation: 'กรุณาลดเสียงลงเพื่อเห็นแก่คนอื่นๆ ที่กำลังอ่านหนังสืออยู่ใกล้ๆ' }
      ]
    },
    {
      w: 'by means of', pos: 'phrase', cefr: 'B1–B2', group: 'frame',
      th: 'โดยอาศัยวิธีการ... / ด้วยเครื่องมือ... (= by using / through)',
      clarity: 'เป็นวลีทางการในพาร์ต Reading & Text Completion มีความหมายเท่ากับ by using + คำนาม เช่น communicate by means of sign language',
      col: ['by means of technology', 'by means of a survey', 'by no means (= ไม่เลยเด็ดขาด)'],
      senses: [
        { pos: 'phrase', meaning: 'โดยใช้วิธีการหรือเครื่องมือเป็นสื่อกลาง (= by using)', example: 'The two islands are connected by means of a high-speed ferry service.', translation: 'เกาะทั้งสองแห่งเชื่อมต่อถึงกันโดยอาศัยบริการเรือเฟอร์รีความเร็วสูง' },
        { pos: 'phrase', meaning: 'ผ่านกระบวนการหรือระบบที่กำหนดไว้', example: 'Feedback was collected by means of a short anonymous online form.', translation: 'ความคิดเห็นถูกรวบรวมโดยใช้แบบฟอร์มออนไลน์สั้นๆ ที่ไม่ระบุตัวตน' }
      ]
    },
    {
      w: 'at the expense of', pos: 'phrase', cefr: 'B1–B2', group: 'frame',
      th: 'โดยต้องแลกมาด้วยความเสียหายของ... / จนทำให้...ต้องเสียไป',
      clarity: 'ไม่ได้แปลว่า “ด้วยค่าใช้จ่ายของบริษัท” เสมอไป! ในบทความ TGAT1 มักแปลว่า “ได้สิ่งหนึ่งมา แต่ต้องแลกด้วยการสูญเสียอีกสิ่งหนึ่ง” เช่น work fast at the expense of accuracy (= เร็วแต่ความแม่นยำเสีย)',
      col: ['at the expense of health', 'at the expense of quality', 'at the expense of sleep'],
      senses: [
        { pos: 'phrase', meaning: 'โดยทำให้สิ่งสำคัญอีกสิ่งหนึ่งต้องสูญเสียหรือแย่ลง', example: 'Never rush through exam questions at the expense of careful reading.', translation: 'อย่ารีบทำข้อสอบแบบลวกๆ จนต้องแลกกับการอ่านโจทย์อย่างไม่รอบคอบ' },
        { pos: 'phrase', meaning: 'แลกมาด้วยการบั่นทอนสุขภาพหรือเวลาพักผ่อน', example: 'Studying until three in the morning comes at the expense of next-day focus.', translation: 'การอ่านหนังสือดึกถึงตีสามต้องแลกมาด้วยสมาธิที่ลดลงในวันรุ่งขึ้น' }
      ]
    },
    {
      w: 'in favor of', pos: 'phrase', cefr: 'B1', group: 'frame',
      th: 'เห็นด้วยกับ / สนับสนุนฝั่ง...; เพื่อเลือกเอาอีกสิ่งหนึ่งแทน',
      clarity: 'จำ 2 บริบท: (1) vote in favor of the plan = โหวตเห็นชอบ/สนับสนุนแผน (ตรงข้ามกับ against) (2) drop A in favor of B = เลิกใช้ A เพื่อหันไปเลือก B แทน',
      col: ['vote in favor of', 'in favor of the proposal', 'drop paper tickets in favor of QR codes'],
      senses: [
        { pos: 'phrase', meaning: 'สนับสนุนหรือลงคะแนนเห็นชอบกับข้อเสนอ', example: 'Most students voted in favor of extending the library’s weekend hours.', translation: 'นักศึกษาส่วนใหญ่โหวตสนับสนุนการขยายเวลาเปิดห้องสมุดช่วงสุดสัปดาห์' },
        { pos: 'phrase', meaning: 'ละทิ้งทางเลือกเดิมเพื่อหันไปเลือกทางเลือกใหม่ที่ดีกว่า', example: 'Many cafés have dropped plastic straws in favor of recyclable paper lids.', translation: 'คาเฟ่หลายแห่งเลิกใช้หลอดพลาสติกเพื่อหันมาใช้ฝากระดาษรีไซเคิลแทน' }
      ]
    },
    {
      w: 'in charge of', pos: 'phrase', cefr: 'A2–B1', group: 'frame',
      th: 'มีหน้าที่รับผิดชอบดูแล / เป็นผู้ควบคุมดูแล (= responsible for)',
      clarity: 'มักใช้หลัง verb to be หรือวางขยายคน: The coordinator in charge of registration = ผู้ประสานงานที่รับผิดชอบดูแลฝ่ายลงทะเบียน',
      col: ['be in charge of the project', 'the person in charge', 'put someone in charge of'],
      senses: [
        { pos: 'phrase', meaning: 'เป็นผู้รับผิดชอบหลักในการดูแลงานหรือแผนกนั้น', example: 'Who is in charge of setting up the audio equipment for today’s seminar?', translation: 'ใครเป็นผู้รับผิดชอบดูแลการติดตั้งเครื่องเสียงสำหรับงานสัมมนาวันนี้?' },
        { pos: 'phrase', meaning: 'ได้รับมอบหมายให้เป็นผู้นำดูแลกลุ่ม', example: 'She was put in charge of welcoming international exchange students.', translation: 'เธอได้รับมอบหมายให้เป็นผู้ดูแลการต้อนรับนักศึกษาแลกเปลี่ยนต่างชาติ' }
      ]
    },
    {
      w: 'no matter', pos: 'phrase', cefr: 'A2–B1', group: 'frame',
      th: 'ไม่ว่าจะ...ก็ตาม (no matter how/what/where/who = however/whatever/wherever/whoever)',
      clarity: 'กฎไวยากรณ์สำคัญ: No matter how + adj./adv. + S + V (เช่น No matter how busy you are = ไม่ว่าคุณจะยุ่งแค่ไหนก็ตาม) แต่ถ้าตามด้วยคำนามต้องใช้ No matter what + N (เช่น No matter what problem arises)',
      col: ['no matter how hard', 'no matter what happens', 'no matter where you go'],
      senses: [
        { pos: 'phrase', meaning: 'ไม่ว่าจะ...แค่ไหนก็ตาม (เมื่อตามด้วย how + adj./adv.)', example: 'No matter how difficult a passage looks, start by reading the first line of each paragraph.', translation: 'ไม่ว่าบทอ่านจะดูยากแค่ไหน ให้เริ่มจากการอ่านประโยคแรกของแต่ละย่อหน้าก่อนเสมอ' },
        { pos: 'phrase', meaning: 'ไม่ว่าจะเกิดอะไรขึ้นก็ตาม (no matter what)', example: 'Make sure to back up your project files every day, no matter what.', translation: 'อย่าลืมสำรองไฟล์งานโปรเจกต์ทุกวันไม่ว่าจะอย่างไรก็ตาม' }
      ]
    },
    {
      w: 'make sense', pos: 'phrase', cefr: 'A2–B1', group: 'frame',
      th: 'สมเหตุสมผล / ฟังดูเข้าใจง่าย; ทำความเข้าใจความหมายของสิ่งที่ซับซ้อน (make sense of + N)',
      clarity: 'จำ 2 โครงสร้าง: (1) That makes sense! = ฟังดูมีเหตุผลเลย! (2) make sense of + ข้อมูลยากๆ = ตีความหรือทำความเข้าใจข้อมูลนั้นได้',
      col: ['That makes sense', 'make sense of the data', 'make no sense at all'],
      senses: [
        { pos: 'phrase', meaning: 'มีเหตุผลและฟังดูปฏิบัติได้จริง', example: 'It makes sense to review your missed questions before taking another mock test.', translation: 'เป็นเรื่องสมเหตุสมผลที่จะทบทวนข้อที่เคยทำผิดก่อนเริ่มทำข้อสอบจำลองชุดถัดไป' },
        { pos: 'phrase', meaning: 'ทำความเข้าใจสิ่งที่ซับซ้อนได้ (เมื่อมี of ตามหลัง: make sense of)', example: 'Clear charts help readers make sense of complex economic statistics.', translation: 'แผนภูมิที่ชัดเจนช่วยให้ผู้อ่านทำความเข้าใจสถิติทางเศรษฐกิจที่ซับซ้อนได้ง่ายขึ้น' }
      ]
    },
    {
      w: 'take for granted', pos: 'phrase', cefr: 'B1–B2', group: 'frame',
      th: 'มองข้ามคุณค่าเพราะคิดเอาเองว่ามีอยู่เป็นเรื่องธรรมดาอยู่แล้ว; คิดทึกทักเอาเองว่าจริง',
      clarity: 'ออกสอบในบทความเชิงทัศนคติและสิ่งแวดล้อมบ่อยมาก: take clean water for granted = มองข้ามคุณค่าของน้ำสะอาดเพราะคิดว่าเปิดก๊อกเมื่อไหร่ก็ต้องมีไหลออกมาเสมอ',
      col: ['take clean water for granted', 'take someone’s help for granted', 'take it for granted that...'],
      senses: [
        { pos: 'phrase', meaning: 'ละเลยหรือไม่เห็นคุณค่าของสิ่งดีๆ ที่มีอยู่เพราะความเคยชิน', example: 'We often take fast internet for granted until the connection suddenly drops.', translation: 'เรามักมองข้ามความสำคัญของอินเทอร์เน็ตความเร็วสูงจนกระทั่งสัญญาณหลุดไปกะทันหัน' },
        { pos: 'phrase', meaning: 'ทึกทักเอาเองว่าเป็นความจริงโดยไม่ได้ตรวจสอบ (take it for granted that...)', example: 'Do not take it for granted that every store accepts digital payments.', translation: 'อย่าทึกทักเอาเองว่าร้านค้าทุกร้านจะรับชำระเงินแบบดิจิทัลเสมอไป' }
      ]
    },
    {
      w: 'keep in mind', pos: 'phrase', cefr: 'A2–B1', group: 'frame',
      th: 'จดจำไว้เสมอ / คำนึงถึงเรื่องนี้ไว้ด้วย (= bear in mind / remember)',
      clarity: 'มักใช้ขึ้นต้นประโยคเตือนความจำในประกาศหรือคำแนะนำ: Keep in mind that... = โปรดจำไว้ว่า...',
      col: ['keep in mind that...', 'keep your goal in mind', 'something to keep in mind'],
      senses: [
        { pos: 'phrase', meaning: 'จดจำเงื่อนไขสำคัญไว้ประกอบการตัดสินใจ', example: 'Keep in mind that the exam room air conditioning can be quite cold.', translation: 'โปรดจำไว้ว่าแอร์ในห้องสอบอาจจะค่อนข้างหนาวทีเดียว' },
        { pos: 'phrase', meaning: 'คำนึงถึงเป้าหมายหรือผู้อื่นอยู่เสมอระหว่างทำงาน', example: 'Always keep your target readers in mind when writing an announcement.', translation: 'จงคำนึงถึงกลุ่มผู้อ่านเป้าหมายอยู่เสมอเมื่อเขียนประกาศ' }
      ]
    },
    {
      w: 'out of the question', pos: 'phrase', cefr: 'B1–B2', group: 'frame',
      th: 'เป็นไปไม่ได้เลย / ตัดทิ้งไปได้เลยไม่ต้องพูดถึง (= impossible / not allowed)',
      clarity: 'กับดักสำนวน! คนมักเดาผิดว่าแปลว่า “อยู่นอกคำถาม” แต่ความจริง out of the question แปลว่า “เป็นไปไม่ได้เด็ดขาด / ไม่อนุญาตให้ทำ” (ตรงข้ามกับ out of question ที่ไม่ค่อยใช้)',
      col: ['completely out of the question', 'postponing is out of the question'],
      senses: [
        { pos: 'phrase', meaning: 'เป็นไปไม่ได้เลยที่จะทำหรือยอมรับในสถานการณ์นั้น', example: 'With our budget already tight, buying brand-new furniture is out of the question.', translation: 'ในเมื่อตอนนี้งบของพวกเราตึงมาก การซื้อเฟอร์นิเจอร์ใหม่แกะกล่องจึงเป็นไปไม่ได้เลย' },
        { pos: 'phrase', meaning: 'ไม่สามารถอนุญาตหรือผ่อนผันให้ได้', example: 'Extending the exam time for late arrivals is strictly out of the question.', translation: 'การขยายเวลาสอบให้คนที่มาสายเป็นเรื่องที่ไม่อนุญาตอย่างเด็ดขาด' }
      ]
    },
    {
      w: 'under the weather', pos: 'phrase', cefr: 'B1', group: 'frame',
      th: 'รู้สึกไม่ค่อยสบาย / ครั่นเนื้อครั่นตัวเล็กน้อย (= feeling slightly ill)',
      clarity: 'สำนวนยอดฮิตอันดับต้นๆ ของ TGAT1 Part I Speaking! ไม่ได้เกี่ยวกับสภาพอากาศฝนฟ้า แต่แปลว่า “รู้สึกป่วยนิดๆ ไม่ค่อยมีแรง”',
      col: ['feel a bit under the weather', 'stay home under the weather'],
      senses: [
        { pos: 'phrase', meaning: 'รู้สึกไม่ค่อยสบายตัวหรือมีอาการป่วยเล็กน้อย', example: 'I am feeling a bit under the weather today, so I will rest at home.', translation: 'วันนี้ฉันรู้สึกครั่นเนื้อครั่นตัวไม่ค่อยสบาย เลยว่าจะนอนพักอยู่ที่บ้าน' },
        { pos: 'phrase', meaning: 'มีอาการอ่อนเพลียเหมือนจะเป็นหวัด', example: 'She sounded under the weather on the phone, so we brought her warm soup.', translation: 'เสียงของเธอในโทรศัพท์ฟังดูไม่ค่อยสบาย พวกเราเลยซื้อซุปอุ่นๆ ไปฝาก' }
      ]
    },
    {
      w: 'call it a day', pos: 'phrase', cefr: 'B1', group: 'frame',
      th: 'พอแค่นี้สำหรับวันนี้ / เลิกงานหรือเลิกติวกลับไปพักผ่อน (= stop working for today)',
      clarity: 'ในบทสนทนากลุ่มเพื่อนหรือที่ทำงาน “Let’s call it a day!” แปลว่า “วันนี้พอแค่นี้ก่อนเถอะ เลิกงานกลับไปพักกัน!”',
      col: ['Let’s call it a day', 'ready to call it a day'],
      senses: [
        { pos: 'phrase', meaning: 'ตกลงยุติการทำงานหรือการอ่านหนังสือสำหรับวันนั้นเพื่อไปพักผ่อน', example: 'We have finished reviewing fifty words—let us call it a day and get some sleep.', translation: 'พวกเราทบทวนศัพท์ครบห้าสิบคำแล้ว วันนี้พอแค่นี้แล้วไปนอนพักกันเถอะ' },
        { pos: 'phrase', meaning: 'ตัดสินใจหยุดกิจกรรมเมื่อทำได้ตามเป้าหมายของวันแล้ว', example: 'By six o’clock the booth was fully decorated, so the volunteers called it a day.', translation: 'พอหกโมงเย็นซุ้มก็ตกแต่งเสร็จเรียบร้อย อาสาสมัครจึงแยกย้ายกันเลิกงานสำหรับวันนี้' }
      ]
    },
    {
      w: 'second to none', pos: 'phrase', cefr: 'B1–B2', group: 'frame',
      th: 'ดีเยี่ยมเป็นอันดับหนึ่ง / ไม่เป็นสองรองใคร (= the very best)',
      clarity: 'เจอบ่อยในบทความรีวิวสินค้าหรือโฆษณาบริการ: Their customer service is second to none = บริการลูกค้าของเขาดีเป็นอันดับหนึ่งไม่เป็นรองใครเลย',
      col: ['quality second to none', 'hospitality second to none'],
      senses: [
        { pos: 'phrase', meaning: 'มีคุณภาพหรือความสามารถยอดเยี่ยมที่สุดไม่เป็นรองใคร', example: 'When it comes to fresh local ingredients, this weekend market is second to none.', translation: 'ถ้าพูดถึงเรื่องวัตถุดิบท้องถิ่นที่สดใหม่ ตลาดนัดสุดสัปดาห์แห่งนี้ไม่เป็นสองรองใครเลย' },
        { pos: 'phrase', meaning: 'ได้รับการยอมรับว่าโดดเด่นเป็นอันดับต้นๆ ในวงการ', example: 'The university’s engineering library is second to none in Southeast Asia.', translation: 'ห้องสมุดวิศวกรรมศาสตร์ของมหาวิทยาลัยแห่งนี้ยอดเยี่ยมไม่เป็นรองใครในเอเชียตะวันออกเฉียงใต้' }
      ]
    },

    /* ---- Additional 30 High-Frequency A1-B1 Exam Words from 1,200-Q Audit ---- */
    {
      w: 'check', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'ตรวจสอบ / เช็ก (v.); ฝากสัมภาระหรือเช็กอิน (v.); บิลค่าอาหาร / ใบเช็คเงินสด (n.)',
      clarity: 'ปรากฏในข้อสอบกว่า 50 ครั้ง! นอกจากแปลว่า “ตรวจดู” แล้ว ในร้านอาหารอเมริกัน “Could we have the check?” = เก็บเงินด้วยครับ (= bill) และที่สนามบิน check luggage = โหลดกระเป๋าใต้ท้องเครื่อง',
      col: ['double-check your answers', 'check in at the counter', 'ask for the check'],
      senses: [
        { pos: 'v', meaning: 'ตรวจสอบความถูกต้อง หรือลงทะเบียนเข้าพัก/ขึ้นเครื่อง (check in)', example: 'Always check the room number on your exam slip before entering the building.', translation: 'ตรวจสอบเลขห้องสอบบนใบแจ้งสิทธิ์ของคุณทุกครั้งก่อนเดินเข้าอาคาร' },
        { pos: 'n', meaning: 'การตรวจเช็ก หรือใบแจ้งยอดค่าอาหารในร้านอาหาร', example: 'A quick ten-minute technical check before the online interview prevents audio issues.', translation: 'การตรวจเช็กระบบเทคนิคสั้นๆ สิบนาทีก่อนสัมภาษณ์ออนไลน์ช่วยป้องกันปัญหาเรื่องเสียงได้' }
      ]
    },
    {
      w: 'open', pos: 'adj/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'เปิดทำการ / ที่ยังว่างรับสมัครอยู่ (adj.); เปิดรับความคิดเห็น (open to + N); เปิดงานหรือเปิดบัญชี (v.)',
      clarity: 'ในประกาศรับสมัครงาน/ทุน: The position is still open = ตำแหน่งนี้ยังเปิดรับอยู่ และ be open to suggestions = เปิดใจรับฟังข้อเสนอแนะ',
      col: ['open to suggestions', 'open an account', 'open to the public'],
      senses: [
        { pos: 'adj', meaning: 'เปิดให้บุคคลทั่วไปเข้าร่วมได้ หรือเปิดใจรับฟัง (open to)', example: 'The Saturday coding workshop is open to beginners from all faculties.', translation: 'เวิร์กชอปเขียนโปรแกรมวันเสาร์เปิดรับผู้เริ่มต้นจากทุกคณะ' },
        { pos: 'v', meaning: 'เปิดทำการ เปิดบัญชี หรือเริ่มต้นการลงทะเบียน', example: 'Online registration for the mock exam opens next Monday at nine.', translation: 'การลงทะเบียนสอบจำลองทางออนไลน์จะเปิดรับในวันจันทร์หน้าเวลาเก้าโมงเช้า' }
      ]
    },
    {
      w: 'enough', pos: 'det/adv', cefr: 'A1–B1', group: 'nuance',
      th: 'เพียงพอ (วางหน้าคำนาม แต่ต้องวาง “หลัง” คำคุณศัพท์/กริยาวิเศษณ์!)',
      clarity: 'จุดออกสอบ Grammar ตลอดกาล: enough + คำนาม (enough time, enough money) แต่ต้องเป็น adj./adv. + enough (+ to V1) เช่น old enough, fast enough (ห้ามพูดว่า enough fast!)',
      col: ['enough time to finish', 'clear enough to understand', 'Fair enough!'],
      senses: [
        { pos: 'det', meaning: 'มีปริมาณเพียงพอ (วางไว้หน้าคำนาม: enough + N)', example: 'Make sure you get enough sleep during the week before the exam.', translation: 'ตรวจดูให้แน่ใจว่าคุณนอนหลับอย่างเพียงพอในช่วงสัปดาห์ก่อนสอบ' },
        { pos: 'adv', meaning: 'มากพอที่จะ... (วางไว้หลัง adj./adv. เสมอ: adj. + enough + to V1)', example: 'The speaker’s slides were large enough for everyone in the back row to read.', translation: 'สไลด์ของผู้บรรยายมีขนาดใหญ่พอให้ทุกคนที่นั่งแถวหลังสุดอ่านเห็นได้ชัด' }
      ]
    },
    {
      w: 'several', pos: 'det/pron', cefr: 'A2–B1', group: 'nuance',
      th: 'หลาย (มากกว่า 2–3 แต่ไม่ถึงกับเยอะมากเท่า many — ตามด้วยคำนามพหูพจน์เสมอ)',
      clarity: 'ตามด้วยคำนามนับได้พหูพจน์เสมอ (several students, several times) แต่ถ้ามี of ตามหลังต้องมี the/my/these คั่น (several of the applicants)',
      col: ['several times a week', 'several of the participants', 'for several hours'],
      senses: [
        { pos: 'det', meaning: 'จำนวนหลายรายการหรือหลายคน (ตามด้วยนามพหูพจน์)', example: 'Several universities now accept digital portfolios instead of printed folders.', translation: 'มหาวิทยาลัยหลายแห่งในปัจจุบันรับพอร์ตโฟลิโอดิจิทัลแทนแฟ้มเอกสารพิมพ์กระดาษแล้ว' },
        { pos: 'pron', meaning: 'หลายส่วนหรือหลายคนจากกลุ่มที่กล่าวถึง (several of + the/พรอนาม)', example: 'I tried calling the clinic several times, but the line was busy.', translation: 'ฉันพยายามโทรหาคลินิกหลายครั้งแล้ว แต่สายไม่ว่างเลย' }
      ]
    },
    {
      w: 'once', pos: 'adv/conj', cefr: 'A1–B1', group: 'nuance',
      th: 'หนึ่งครั้ง / ในอดีตเคย (adv.); ทันทีที่ / เมื่อ...แล้ว (conj. = as soon as)',
      clarity: 'จุดที่คน B1 มักแปลไม่ชัวร์: ถ้า Once วางหน้าประโยค (Once you submit the form, ...) จะเป็นคำเชื่อมแปลว่า “เมื่อ / ทันทีที่...เรียบร้อยแล้ว” (= As soon as)',
      col: ['once a week', 'at once (= immediately)', 'Once you finish...'],
      senses: [
        { pos: 'conj', meaning: 'ทันทีที่... / เมื่อ...แล้ว (ใช้เชื่อมประโยคเงื่อนไขเวลา = as soon as)', example: 'Once you receive the confirmation email, save the QR code on your phone.', translation: 'เมื่อคุณได้รับอีเมลยืนยันแล้ว ให้บันทึกคิวอาร์โค้ดเก็บไว้ในโทรศัพท์' },
        { pos: 'adv', meaning: 'หนึ่งครั้ง หรือในทันที (ในสำนวน at once / all at once)', example: 'Please reply at once if you need to reschedule your interview slot.', translation: 'กรุณาตอบกลับทันทีหากคุณจำเป็นต้องเลื่อนรอบเวลาสัมภาษณ์' }
      ]
    },
    {
      w: 'ready', pos: 'adj', cefr: 'A1–B1', group: 'polysemy',
      th: 'พร้อมแล้ว (ready to + V1 / ready for + N); ที่จัดเตรียมไว้พร้อมใช้ทันที (ready-made)',
      clarity: 'จำคู่บุพบท: ready to + V1 (พร้อมที่จะทำ...) แต่ถ้าตามด้วยคำนามใช้ ready for + N (พร้อมสำหรับงาน... เช่น ready for the exam)',
      col: ['ready for the exam', 'get ready to leave', 'readily available'],
      senses: [
        { pos: 'adj', meaning: 'เตรียมตัวพร้อมสำหรับเหตุการณ์หรือการลงมือทำ', example: 'Your printed admit card will be ready for pickup at the counter tomorrow.', translation: 'บัตรประจำตัวผู้เข้าสอบฉบับพิมพ์ของคุณจะพร้อมให้มารับที่เคาน์เตอร์ในวันพรุ่งนี้' },
        { pos: 'adj', meaning: 'เต็มใจและพร้อมช่วยเหลือทันที', example: 'Peer tutors are always ready to help freshmen with English writing.', translation: 'รุ่นพี่ติวเตอร์พร้อมช่วยเหลือเพื่อนนักศึกษาใหม่เรื่องการเขียนภาษาอังกฤษเสมอ' }
      ]
    },
    {
      w: 'arrive', pos: 'v', cefr: 'A1–B1', group: 'polysemy',
      th: 'เดินทางมาถึง (arrive in + เมือง/ประเทศใหญ่, arrive at + สถานที่ย่อย/อาคาร); บรรลุข้อสรุป (arrive at a decision)',
      clarity: 'ข้อสอบ Preposition ยอดฮิต: arrive in Bangkok/Thailand (เมือง/ประเทศ) vs arrive at the station/school/airport (จุดย่อย/อาคาร) และสำนวน arrive at a conclusion = ได้ข้อสรุป',
      col: ['arrive at the station', 'arrive in Bangkok', 'arrive at a conclusion'],
      senses: [
        { pos: 'v', meaning: 'เดินทางมาถึงจุดหมาย (ใช้คู่กับ at หรือ in)', example: 'Examinees must arrive at the test venue at least thirty minutes early.', translation: 'ผู้เข้าสอบต้องเดินทางมาถึงสถานที่สอบล่วงหน้าอย่างน้อยสามสิบนาที' },
        { pos: 'v', meaning: 'ได้ข้อสรุปหรือข้อตกลงหลังจากการพิจารณา (arrive at + N)', example: 'After reviewing all samples, the researchers arrived at a clear conclusion.', translation: 'หลังจากตรวจสอบตัวอย่างทั้งหมดแล้ว นักวิจัยก็ได้ข้อสรุปที่ชัดเจน' }
      ]
    },
    {
      w: 'stay', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'พักอาศัยชั่วคราว / อยู่ต่อ (v.); รักษาสภาพให้ยังคง... (Linking Verb + adj. เช่น stay calm); การเข้าพัก (n.)',
      clarity: 'ในข้อสอบมักเป็น Linking Verb ตามด้วย adj. แปลว่า “ยังคงรักษาสภาพให้...” เช่น stay calm (ตั้งสติให้ใจเย็น), stay focused (รักษาสมาธิ), stay in touch (ติดต่อกันเสมอ)',
      col: ['stay focused', 'stay in touch', 'during your stay'],
      senses: [
        { pos: 'v', meaning: 'รักษาสภาพหรืออารมณ์ให้คงที่ (ตามด้วยคำคุณศัพท์)', example: 'Taking deep breaths helps you stay calm during the listening section.', translation: 'การหายใจเข้าลึกๆ ช่วยให้คุณรักษาความสงบใจเย็นไว้ได้ระหว่างทำพาร์ตการฟัง' },
        { pos: 'n/v', meaning: 'การเข้าพักในโรงแรมหรือสถานที่หนึ่งชั่วคราว', example: 'We hope you enjoy your stay at our campus guest house.', translation: 'เราหวังว่าคุณจะมีความสุขตลอดการเข้าพักที่เรือนรับรองของมหาวิทยาลัย' }
      ]
    },
    {
      w: 'busy', pos: 'adj', cefr: 'A1–B1', group: 'nuance',
      th: 'ยุ่งอยู่กับการทำ... (be busy + V-ing!); สายโทรศัพท์ไม่ว่าง (The line is busy)',
      clarity: 'กฎไวยากรณ์ที่ออกสอบ Error/Cloze บ่อยมาก: หลัง be busy ต้องตามด้วย V-ing โดยตรง (ไม่มี to และมักละ with) เช่น She is busy preparing for the test!',
      col: ['busy preparing for', 'the phone line is busy', 'a busy schedule'],
      senses: [
        { pos: 'adj', meaning: 'กำลังยุ่งอยู่กับการทำสิ่งใดสิ่งหนึ่ง (โครงสร้างบังคับ: be busy + V-ing)', example: 'The committee members are busy reviewing over three hundred applications.', translation: 'กรรมการกำลังยุ่งอยู่กับการตรวจพิจารณาใบสมัครกว่าสามร้อยชุด' },
        { pos: 'adj', meaning: 'สายโทรศัพท์ไม่ว่าง หรือสถานที่ที่มีคนพลุกพล่าน', example: 'I called the booking office twice, but the line was busy both times.', translation: 'ฉันโทรไปที่ฝ่ายจองสองครั้งแล้ว แต่สายไม่ว่างเลยทั้งสองครั้ง' }
      ]
    },
    {
      w: 'alone', pos: 'adj/adv', cefr: 'A1–B1', group: 'nuance',
      th: 'ตามลำพังคนเดียว; เพียงลำพังแค่สิ่งนี้สิ่งเดียว (เมื่อวางหลังคำนาม เช่น In Bangkok alone, ...); นับประสาอะไรกับ (let alone)',
      clarity: 'จุดที่คน B1 มักแปลพลาดในพาร์ต Reading: ถ้า alone วางตามหลังคำนาม เช่น “Time alone cannot solve the problem” หรือ “In July alone” จะแปลว่า “แค่...เพียงอย่างเดียว / เฉพาะในเดือนกรกฎาคมเดือนเดียว” และสำนวน let alone แปลว่า “นับประสาอะไรกับ...”',
      col: ['in Bangkok alone', 'let alone', 'leave it alone'],
      senses: [
        { pos: 'adv', meaning: 'เพียงลำพังแค่สิ่งนั้นหรือช่วงเวลานั้นอย่างเดียว (วางเน้นหลังคำนาม)', example: 'In the first week alone, more than five hundred students downloaded the app.', translation: 'เฉพาะในสัปดาห์แรกเพียงสัปดาห์เดียว มีนักศึกษาดาวน์โหลดแอปไปมากกว่าห้าร้อยคนแล้ว' },
        { pos: 'adj/adv', meaning: 'ตามลำพังโดยไม่มีคนอื่น (และสำนวน let alone = นับประสาอะไรกับ)', example: 'I barely had time for breakfast, let alone a morning workout.', translation: 'ฉันแทบไม่มีเวลาแม้แต่จะกินมื้อเช้าเลย นับประสาอะไรกับการออกกำลังกายตอนเช้า' }
      ]
    },
    {
      w: 'Wait', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'รอคอย (wait for + N); คอยให้บริการโต๊ะอาหาร (wait on tables); ช่วงเวลาที่ต้องรอคอย (a long wait)',
      clarity: 'แยก wait vs expect: wait ต้องมี for เมื่อตามด้วยสิ่งของ/คนที่รอ (wait for the bus) และสำนวน can’t wait to + V1 แปลว่า “ตื่นเต้นแทบอดใจรอที่จะ...ไม่ไหวแล้ว!”',
      col: ['wait for the results', 'cannot wait to start', 'worth the wait'],
      senses: [
        { pos: 'v', meaning: 'รอคอย (wait for) หรือตื่นเต้นตั้งตารออย่างมาก (can’t wait to + V1)', example: 'I cannot wait to try out the new ten-sentence reading mode tonight.', translation: 'ฉันตื่นเต้นแทบอดใจรอไม่ไหวแล้วที่จะได้ลองใช้โหมดฝึกอ่านสิบประโยคใหม่คืนนี้' },
        { pos: 'n', meaning: 'ระยะเวลาที่ต้องยืนรอคิว (เช่น a twenty-minute wait, worth the wait)', example: 'There was a ten-minute wait for a table, but the fresh pasta was worth it.', translation: 'ต้องรอคิวโต๊ะประมาณสิบนาที แต่พาสต้าทำสดใหม่ก็คุ้มค่ากับการรอคอย' }
      ]
    },
    {
      w: 'visit', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'ไปเยี่ยมชม / ไปหา (v. ห้ามมี to ตามหลัง!); เข้าชมเว็บไซต์; การไปเยือนหรือการไปพบแพทย์ (n.)',
      clarity: 'จุดหลอกไวยากรณ์: เมื่อ visit เป็นกริยา (v.) ห้ามมี to ตามหลัง (ใช้ visit the museum ไม่ใช่ visit to the museum) แต่ถ้าเป็นคำนาม (n.) ต้องมี to! (pay a visit to the museum)',
      col: ['visit the exhibition', 'pay a visit to', 'a doctor’s visit'],
      senses: [
        { pos: 'v', meaning: 'เดินทางไปเยี่ยมชมสถานที่ หรือเข้าชมหน้าเว็บไซต์เพื่อดูข้อมูล', example: 'Visit our official website to download the full scholarship guidebook.', translation: 'เข้าไปที่เว็บไซต์ทางการของเราเพื่อดาวน์โหลดคู่มือทุนการศึกษาฉบับเต็ม' },
        { pos: 'n', meaning: 'การเดินทางไปเยือน (เมื่อเป็นคำนามใช้คู่กับ to: a visit to...)', example: 'Our class planned a morning visit to the renewable energy learning center.', translation: 'ชั้นเรียนของเราวางแผนเดินทางไปเยี่ยมชมศูนย์การเรียนรู้พลังงานหมุนเวียนในช่วงเช้า' }
      ]
    },
    {
      w: 'area', pos: 'n', cefr: 'A1–B1', group: 'polysemy',
      th: 'พื้นที่ / บริเวณโซนต่างๆ; สาขาวิชาหรือด้านที่ต้องพัฒนา (area of study / area for improvement)',
      clarity: 'ในผลประเมินและบทความวิชาการ area ไม่ได้แปลว่า “พื้นที่” อย่างเดียว แต่แปลว่า “ด้าน / หัวข้อ / สาขาความเชี่ยวชาญ” เช่น identify areas for improvement = ชี้จุดที่ควรพัฒนาเพิ่ม',
      col: ['areas for improvement', 'waiting area', 'area of expertise'],
      senses: [
        { pos: 'n', meaning: 'ด้านหรือทักษะเฉพาะเรื่อง (เช่น area of expertise, area for improvement)', example: 'Mock test analytics quickly highlight your weakest areas for improvement.', translation: 'สถิติวิเคราะห์ข้อสอบจำลองจะชี้ให้เห็นด้านที่คุณยังอ่อนและควรพัฒนาเพิ่มได้อย่างรวดเร็ว' },
        { pos: 'n', meaning: 'บริเวณโซนที่กำหนดไว้ภายในอาคารหรือเมือง', example: 'Food and drinks are only allowed in the designated dining area.', translation: 'อนุญาตให้นำอาหารและเครื่องดื่มมารับประทานได้เฉพาะในโซนรับประทานอาหารที่กำหนดไว้เท่านั้น' }
      ]
    },
    {
      w: 'building', pos: 'n', cefr: 'A1–B1', group: 'polysemy',
      th: 'อาคาร / ตึก; การสร้างเสริมให้แข็งแกร่งขึ้น (เช่น team building, vocabulary building)',
      clarity: 'เมื่อวางหลังคำนามอื่น (team building, capacity building, confidence building) จะแปลว่า “การสร้างเสริม/พัฒนา...” ไม่ได้แปลว่าตึก!',
      col: ['main campus building', 'team-building activity', 'vocabulary building'],
      senses: [
        { pos: 'n', meaning: 'ตัวอาคารหรือตึกเรียน', example: 'The exam registration desk is located in the lobby of the main building.', translation: 'โต๊ะลงทะเบียนสอบตั้งอยู่ที่ล็อบบี้ของอาคารหลัก' },
        { pos: 'n', meaning: 'กระบวนการสร้างเสริมทักษะหรือความสามัคคี (เช่น team building)', example: 'Daily reading in context is the most natural form of vocabulary building.', translation: 'การอ่านในบริบทจริงทุกวันเป็นรูปแบบการสร้างคลังคำศัพท์ที่เป็นธรรมชาติที่สุด' }
      ]
    },
    {
      w: 'join', pos: 'v', cefr: 'A1–B1', group: 'polysemy',
      th: 'เข้าร่วม (กลุ่ม/กิจกรรม/บริษัท — ห้ามมี with/in เมื่อตามด้วยกลุ่มหรือคนโดยตรง!); เชื่อมต่อเข้าด้วยกัน',
      clarity: 'ระวังการใช้บุพบท: join a club / join us for lunch (ไม่มี in!) แต่ถ้าไม่ได้ตามด้วยกลุ่มคนและหมายถึง “ร่วมวงทำกิจกรรม” จะใช้ join in (+ the game/discussion)',
      col: ['join a study group', 'join us for lunch', 'join in the discussion'],
      senses: [
        { pos: 'v', meaning: 'สมัครเป็นสมาชิกหรือไปร่วมกลุ่มกับผู้อื่น (ตามด้วยกรรมโดยตรง)', example: 'Would you like to join us for a quick review session at the library?', translation: 'เธออยากมาร่วมติวสั้นๆ กับพวกเราที่ห้องสมุดไหม?' },
        { pos: 'v', meaning: 'เข้ามามีส่วนร่วมในกิจกรรมหรือการสนทนา (join in)', example: 'Even shy students felt comfortable enough to join in the Q&A.', translation: 'แม้แต่นักเรียนที่ขี้อายก็รู้สึกผ่อนคลายพอที่จะเข้ามาร่วมถามตอบด้วย' }
      ]
    },
    {
      w: 'feel', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'รู้สึก / สัมผัสได้; มีความเห็นว่า (feel that...); อยากจะทำ... (feel like + V-ing!)',
      clarity: 'โครงสร้างออกสอบ Part Speaking ทุกปี: feel like + คำนาม หรือ V-ing แปลว่า “รู้สึกอยากจะ...” เช่น Do you feel like grabbing some noodle soup? (= อยากไปกินก๋วยเตี๋ยวกันไหม?)',
      col: ['feel like + V-ing', 'feel free to ask', 'get a feel for'],
      senses: [
        { pos: 'v', meaning: 'รู้สึกอยากจะทำสิ่งใดสิ่งหนึ่ง (ในโครงสร้าง feel like + V-ing/N)', example: 'Do you feel like taking a ten-minute walk after we finish this set?', translation: 'เธอรู้สึกอยากออกไปเดินเล่นสักสิบนาทีไหมหลังจากพวกเราทำโจทย์ชุดนี้เสร็จ?' },
        { pos: 'v/n', meaning: 'รู้สึกคุ้นเคยกับบรรยากาศหรือแนวทาง (สำนวน get a feel for)', example: 'Doing one timed mock test helps you get a feel for the real exam pace.', translation: 'การลองทำข้อสอบจำลองจับเวลาสักชุดช่วยให้คุณจับความรู้สึกของจังหวะเวลาในห้องสอบจริงได้' }
      ]
    },
    {
      w: 'call', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'โทรศัพท์หา / เรียกชื่อ (v.); เรียกร้องให้มี (call for + N); การตัดสินใจ (It’s your call / a close call)',
      clarity: 'จำ 3 สำนวน: (1) call for + N = เรียกร้อง/จำเป็นต้องใช้ (เช่น The situation calls for quick action) (2) It’s your call = เธอเป็นคนตัดสินใจเลือกได้เลย (3) a close call = เกือบแย่/เฉียดฉิวหวุดหวิด',
      col: ['call for action', 'It is your call', 'a close call'],
      senses: [
        { pos: 'v', meaning: 'เรียกร้องหรือทำให้จำเป็นต้องมีการดำเนินการ (call for + คำนาม)', example: 'Rising summer temperatures call for more shaded walkways on campus.', translation: 'อุณหภูมิฤดูร้อนที่สูงขึ้นทำให้จำเป็นต้องมีทางเดินที่มีร่มเงาในมหาวิทยาลัยมากขึ้น' },
        { pos: 'n', meaning: 'สิทธิ์ในการตัดสินใจ (It’s your call) หรือเหตุการณ์ที่รอดมาได้หวุดหวิด (a close call)', example: 'We can review grammar or reading first—it is totally your call.', translation: 'เราจะทวนไวยากรณ์หรือการอ่านก่อนก็ได้ ให้เธอเป็นคนตัดสินใจเลือกได้เลย' }
      ]
    },
    {
      w: 'send', pos: 'v', cefr: 'A1–B1', group: 'polysemy',
      th: 'ส่ง (จดหมาย/อีเมล/ข้อความ); ส่งตัวไปศึกษาหรือส่งผลให้เกิด (send prices soaring)',
      clarity: 'สังเกตโครงสร้างกรรมคู่: send + คน + สิ่งของ (send me the link) หรือ send + สิ่งของ + to + คน (send the link to me) และ send in = ส่งใบสมัคร/ผลงานเข้าร่วมประกวด',
      col: ['send a confirmation email', 'send in your application', 'send word'],
      senses: [
        { pos: 'v', meaning: 'ส่งเอกสาร อีเมล หรือส่งใบสมัครเข้าร่วม (send in)', example: 'Applicants must send in their portfolios before the Friday deadline.', translation: 'ผู้สมัครต้องส่งแฟ้มสะสมผลงานเข้ามาให้ทันก่อนกำหนดปิดรับในวันศุกร์' },
        { pos: 'v', meaning: 'ส่งข้อความแจ้งเตือนหรือส่งตัวแทนไปร่วมงาน', example: 'The system automatically sends a reminder text twenty-four hours before your appointment.', translation: 'ระบบจะส่งข้อความแจ้งเตือนโดยอัตโนมัติยี่สิบสี่ชั่วโมงก่อนถึงเวลานัดหมายของคุณ' }
      ]
    },
    {
      w: 'list', pos: 'n/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'รายการ / รายชื่อ (n.); ระบุเรียงเป็นข้อๆ หรือนำขึ้นทะเบียน (v.)',
      clarity: 'มักใช้เป็นกริยาในรูป Passive ในประกาศและโฆษณา: The requirements listed below = คุณสมบัติที่ระบุไว้ด้านล่างนี้',
      col: ['on the waiting list', 'listed below', 'top of the list'],
      senses: [
        { pos: 'v', meaning: 'ระบุรายการหรือรายละเอียดเรียงไว้ให้ตรวจสอบ', example: 'All required documents are listed on the back of the application form.', translation: 'เอกสารที่ต้องใช้ทั้งหมดถูกระบุเรียงไว้ที่ด้านหลังของแบบฟอร์มใบสมัครแล้ว' },
        { pos: 'n', meaning: 'รายชื่อสำรอง (waiting list) หรือรายการลำดับความสำคัญ', example: 'If the morning class is full, you can put your name on the waiting list.', translation: 'หากคลาสรอบเช้าเต็มแล้ว คุณสามารถลงชื่อไว้ในรายชื่อรอคิวสำรองได้' }
      ]
    },
    {
      w: 'print', pos: 'v/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'พิมพ์เอกสาร / ตีพิมพ์ (v.); ตัวอักษรที่ตีพิมพ์ / ข้อความเงื่อนไขตัวเล็กๆ (the fine print)',
      clarity: 'สำนวนที่ออกในบทอ่านโฆษณาและสัญญา: read the fine print (หรือ small print) แปลว่า “อ่านข้อความเงื่อนไขตัวเล็กๆ ท้ายประกาศให้ละเอียด” และ out of print = หนังสือเลิกตีพิมพ์แล้ว',
      col: ['read the fine print', 'print out a ticket', 'out of print'],
      senses: [
        { pos: 'n', meaning: 'ข้อความเงื่อนไขตัวพิมพ์เล็กๆ ในประกาศหรือใบโฆษณา (the fine/small print)', example: 'Always read the fine print on discount coupons to check the expiry date.', translation: 'อ่านข้อความเงื่อนไขตัวเล็กๆ บนคูปองส่วนลดเสมอเพื่อเช็กวันหมดอายุ' },
        { pos: 'v', meaning: 'สั่งพิมพ์เอกสารออกจากเครื่อง (print out)', example: 'You do not need to print out the ticket; showing the e-ticket on your screen is fine.', translation: 'คุณไม่จำเป็นต้องพิมพ์ตั๋วกระดาษออกมา แค่เปิดตั๋วอิเล็กทรอนิกส์บนหน้าจอให้ดูก็ใช้ได้แล้ว' }
      ]
    },
    {
      w: 'copy', pos: 'n/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'สำเนาเอกสาร / หนังสือแต่ละเล่ม (a copy of the book); คัดลอก / สำเนาถึงในอีเมล (copy someone in)',
      clarity: 'เวลาพูดถึงจำนวนหนังสือ/นิตยสาร 1 เล่ม ฝรั่งไม่ใช้ a book of... แต่ใช้ “a copy of the magazine/book” และในงานเอกสาร hard copy = ฉบับพิมพ์กระดาษ ↔ soft/digital copy = ไฟล์ดิจิทัล',
      col: ['a hard copy', 'two copies of your ID card', 'sold over a million copies'],
      senses: [
        { pos: 'n', meaning: 'เอกสารฉบับสำเนา หรือฉบับพิมพ์กระดาษ (hard copy)', example: 'Please bring one signed copy of your transcript to the interview room.', translation: 'กรุณานำสำเนาใบแสดงผลการเรียนที่เซ็นรับรองแล้วมาหนึ่งชุดที่ห้องสัมภาษณ์' },
        { pos: 'n/v', meaning: 'จำนวนเล่มของหนังสือที่วางจำหน่าย หรือการสำเนาอีเมลถึงผู้เกี่ยวข้อง', example: 'The library ordered five new copies of the TGAT1 practice workbook.', translation: 'ห้องสมุดสั่งซื้อหนังสือแบบฝึกหัด TGAT1 เพิ่มเข้ามาใหม่ห้าเล่ม' }
      ]
    },
    {
      w: 'page', pos: 'n/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'หน้าหนังสือ / หน้าเว็บ (n.); เข้าใจตรงกัน (on the same page); ประกาศเรียกตัวผ่านไมโครโฟน (v.)',
      clarity: 'สำนวนที่ออกสอบ Speaking & Reading บ่อยมาก: be on the same page แปลว่า “มีความเข้าใจตรงกัน / เห็นพ้องไปในทิศทางเดียวกัน”',
      col: ['on the same page', 'turn to page ten', 'landing page'],
      senses: [
        { pos: 'n', meaning: 'ความเข้าใจที่ตรงกันในทีม (ในสำนวน be on the same page)', example: 'Let us hold a five-minute briefing so everyone is on the same page.', translation: 'เรามาประชุมชี้แจงสั้นๆ ห้านาทีกันเถอะเพื่อให้ทุกคนเข้าใจตรงกัน' },
        { pos: 'n', meaning: 'หน้าของหนังสือ เอกสาร หรือเว็บไซต์', example: 'You can find the answer key on the last page of the booklet.', translation: 'คุณสามารถดูเฉลยคำตอบได้ที่หน้าสุดท้ายของเล่มแบบฝึกหัด' }
      ]
    },
    {
      w: 'seat', pos: 'n/v', cefr: 'A1–B1', group: 'polysemy',
      th: 'ที่นั่ง (n.); จุที่นั่งได้ / พาไปนั่งประจำที่ (v. มักใช้รูป Please be seated)',
      clarity: 'แยก sit vs seat: sit เป็นกริยาที่ไม่มีกรรม (Please sit down) ส่วน seat ต้องมีกรรม หรือใช้รูป Passive: “Please be seated” = เชิญนั่งประจำที่ครับ',
      col: ['Please be seated', 'reserve a seat', 'take a back seat'],
      senses: [
        { pos: 'v', meaning: 'จัดให้นั่งหรือจุที่นั่งได้ (และรูปทางการ Please be seated = เชิญนั่ง)', example: 'Please be seated at least ten minutes before the test papers are distributed.', translation: 'กรุณานั่งประจำที่ล่วงหน้าอย่างน้อยสิบนาทีก่อนเริ่มแจกข้อสอบ' },
        { pos: 'n', meaning: 'ที่นั่งโดยสารหรือที่นั่งในห้องประชุม', example: 'Window seats on the morning train usually sell out two days in advance.', translation: 'ที่นั่งริมหน้าต่างบนรถไฟรอบเช้ามักขายหมดล่วงหน้าสองวัน' }
      ]
    },
    {
      w: 'front', pos: 'n/adj', cefr: 'A1–B1', group: 'polysemy',
      th: 'ด้านหน้า (in front of); ล่วงหน้า (up front = จ่ายหรือบอกล่วงหน้าตรงๆ)',
      clarity: 'ระวังสำนวน pay up front แปลว่า “จ่ายเงินล่วงหน้าก่อนเริ่มงาน/เข้าพัก” และ be up front about something = พูดความจริงกันตรงๆ ตั้งแต่แรก',
      col: ['in front of the building', 'pay up front', 'at the front desk'],
      senses: [
        { pos: 'n', meaning: 'บริเวณด้านหน้า หรือการจ่าย/แจ้งล่วงหน้าอย่างตรงไปตรงมา (up front)', example: 'The rental shop requires a small deposit up front before you take the bike.', translation: 'ร้านเช่ากำหนดให้วางเงินมัดจำเล็กน้อยล่วงหน้าก่อนที่คุณจะนำจักรยานออกไป' },
        { pos: 'adj', meaning: 'ที่อยู่แถวหน้าหรือด้านหน้าสุด (เช่น front row, front desk)', example: 'Please leave your parcel at the front desk on the ground floor.', translation: 'กรุณาฝากพัสดุของคุณไว้ที่เคาน์เตอร์ต้อนรับด้านหน้าบนชั้นล่าง' }
      ]
    },
    {
      w: 'half', pos: 'n/det/adv', cefr: 'A1–B1', group: 'nuance',
      th: 'ครึ่งหนึ่ง (half an hour / half the price); ครึ่งหลังหรือครึ่งแรก (first/second half)',
      clarity: 'สังเกตตำแหน่ง a/an/the: วางหลัง half เสมอ! เช่น half an hour (ไม่ใช่ a half hour ในโครงสร้างมาตรฐาน), half the students (หรือ half of the students)',
      col: ['half an hour', 'cut in half', 'at half price'],
      senses: [
        { pos: 'n/det', meaning: 'ครึ่งหนึ่งของจำนวน เวลา หรือราคา', example: 'Student card holders can buy museum tickets at half price on Sundays.', translation: 'ผู้ถือบัตรนักเรียนสามารถซื้อบัตรเข้าชมพิพิธภัณฑ์ได้ในครึ่งราคาทุกวันอาทิตย์' },
        { pos: 'n', meaning: 'ช่วงครึ่งแรกหรือครึ่งหลังของเวลาสอบหรือการแข่งขัน', example: 'Save at least thirty minutes for the reading passages in the second half of the test.', translation: 'เผื่อเวลาไว้อย่างน้อยสามสิบนาทีสำหรับบทอ่านในช่วงครึ่งหลังของการสอบ' }
      ]
    },
    {
      w: 'whole', pos: 'adj/n', cefr: 'A1–B1', group: 'nuance',
      th: 'ทั้งหมดทั้งก้อน / ตลอดทั้ง... (the whole day); โดยภาพรวมทั้งหมด (on the whole)',
      clarity: 'จุดออกสอบตำแหน่งคำ: the + whole + นามเอกพจน์ (the whole class, the whole day) ต่างจาก all ที่วางหน้า the (all the day / all the students) และจำสำนวน on the whole = โดยรวมแล้ว (= overall)',
      col: ['on the whole', 'the whole afternoon', 'as a whole'],
      senses: [
        { pos: 'n', meaning: 'โดยภาพรวมทั้งหมด (ในสำนวน on the whole = overall / in general)', example: 'On the whole, students found the new digital worksheet format easier to use.', translation: 'โดยภาพรวมแล้ว นักเรียนพบว่ารูปแบบใบงานดิจิทัลใหม่ใช้งานได้ง่ายกว่าเดิม' },
        { pos: 'adj', meaning: 'ครบทั้งหมดหรือตลอดทั้งช่วงเวลา (วางหลัง the/a/my)', example: 'Our study group spent the whole afternoon practicing speaking dialogues.', translation: 'กลุ่มติวของเราใช้เวลาตลอดทั้งบ่ายฝึกซ้อมบทสนทนาพาร์ตการพูด' }
      ]
    },
    {
      w: 'wrong', pos: 'adj/adv/n', cefr: 'A1–B1', group: 'polysemy',
      th: 'ผิด / ไม่ถูกต้อง (adj.); เกิดปัญหาขัดข้องขึ้น (go wrong); มีอะไรผิดปกติหรือเปล่า (What’s wrong?)',
      clarity: 'ใน Part Speaking และ Reading มักเจอ go wrong แปลว่า “เกิดข้อผิดพลาดหรือเครื่องรวน” เช่น If anything goes wrong, call the helpdesk',
      col: ['go wrong', 'What is wrong with...?', 'get me wrong'],
      senses: [
        { pos: 'adv', meaning: 'เกิดข้อผิดพลาดหรือขัดข้องไม่เป็นไปตามแผน (ในสำนวน go wrong)', example: 'Always keep a backup PDF on a flash drive in case something goes wrong with the Wi-Fi.', translation: 'เก็บไฟล์ PDF สำรองไว้ในแฟลชไดรฟ์เสมอเผื่อเกิดปัญหาขัดข้องกับสัญญาณไวไฟ' },
        { pos: 'adj', meaning: 'เข้าใจผิดไป (ในสำนวน Don’t get me wrong = อย่าเพิ่งเข้าใจฉันผิดนะ)', example: 'Do not get me wrong—I like the design, I just think the font is a bit small.', translation: 'อย่าเพิ่งเข้าใจฉันผิดนะ ฉันชอบดีไซน์นี้เลย แค่คิดว่าตัวหนังสือเล็กไปนิดเดียว' }
      ]
    },
    {
      w: 'useful', pos: 'adj', cefr: 'A1–B1', group: 'nuance',
      th: 'มีประโยชน์ / ใช้งานได้จริง (come in useful = มีประโยชน์ขึ้นมาในยามจำเป็น)',
      clarity: 'ระวังการเลือก a/an: แม้จะขึ้นต้นด้วยตัว u แต่ useful ออกเสียงพยัญชนะ /juː/ (ยู) จึงต้องใช้ “a useful tip” เสมอ (ห้ามใช้ an useful!)',
      col: ['a useful tip', 'come in useful', 'useful information'],
      senses: [
        { pos: 'adj', meaning: 'มีประโยชน์และนำไปปรับใช้ได้จริง (ใช้คู่กับ a ไม่ใช่ an!)', example: 'Here is a useful tip for spotting adjective clauses in long sentences.', translation: 'นี่คือเคล็ดลับที่มีประโยชน์สำหรับสังเกตเห็นอนุประโยคคุณศัพท์ในประโยคยาวๆ' },
        { pos: 'adj', meaning: 'กลายเป็นของที่มีประโยชน์ขึ้นมาเมื่อถึงเวลาต้องใช้ (come in useful/handy)', example: 'The umbrella I kept in my locker came in very useful during the afternoon storm.', translation: 'ร่มที่ฉันเก็บไว้ในล็อกเกอร์ได้ใช้ประโยชน์มากเลยในช่วงพายุฝนตอนบ่าย' }
      ]
    }
  ];

  /* ---- Wave 2 Curated A1–B2 Core Pack: Missing Exam-Frequent Polysemy, Confusable Verbs, Connectors & Phrasal Verbs ---- */
  var A1_B2_WAVE2_COMPACT = [
    // Group 1: Polysemy & Deceptive Everyday Exam Words
    ['let', 'v/n', 'A1–B1', 'polysemy', 'อนุญาตให้ทำ (let sb + V1); ปล่อยเช่า (to let); นับประสาอะไรกับ (let alone)', 'โครงสร้างบังคับ: let + คน + V1 (ห้ามใส่ to! ต่างจาก allow + คน + to V1) · ป้าย Room to let = ห้องว่างให้เช่า · สำนวน let alone = นับประสาอะไรกับ... (ขนาดสิ่งแรกยังทำไม่ได้ นับประสาอะไรกับสิ่งหลัง)', ['let someone know', 'let alone', 'room to let'], 'v', 'อนุญาตหรือปล่อยให้ทำ (ตามด้วยกรรม + V1 ไม่ใช้ to)', 'Please let the coordinator know if you cannot attend tomorrow’s rehearsal.', 'กรุณาแจ้งให้ผู้ประสานงานทราบหากคุณไม่สามารถเข้าร่วมการซ้อมในวันพรุ่งนี้ได้', 'phrase', 'นับประสาอะไรกับ... (let alone) หรือปล่อยให้เช่า (to let)', 'I barely had time to eat breakfast, let alone cook a full lunch.', 'ฉันแทบไม่มีเวลาจะกินมื้อเช้าเลย นับประสาอะไรกับการทำอาหารกลางวันเต็มรูปแบบ'],
    ['room', 'n', 'A1–B1', 'polysemy', 'ห้อง (นามนับได้ a room); พื้นที่ว่าง / โอกาสในการพัฒนา (นามนับไม่ได้)', 'ระวังจุดหลอกใน Reading & Speaking: ถ้า room ไม่เติม a/s (นามนับไม่ได้) จะไม่ได้แปลว่า “ห้อง” แต่แปลว่า “พื้นที่ว่างหรือช่องว่างให้ทำสิ่งใด” เช่น There is no room for doubt (ไม่มีช่องว่างให้สงสัยเลย) หรือ room for improvement (ช่องว่างให้พัฒนาต่อ)', ['make room for', 'room for improvement', 'no room for doubt'], 'n', 'พื้นที่ว่างหรือโอกาสเพิ่มเติม (เป็นนามนับไม่ได้ ห้ามใส่ a)', 'Could you move your backpack slightly to make room for another passenger?', 'ช่วยขยับกระเป๋าสะพายของคุณเล็กน้อยเพื่อเผื่อพื้นที่ว่างให้ผู้โดยสารอีกคนได้ไหม', 'n', 'ช่องว่างสำหรับการปรับปรุงหรือข้อกังขาในบทอ่าน', 'Although her first draft was strong, there is still room for improvement in the conclusion.', 'แม้ร่างแรกของเธอจะดีมากแล้ว แต่ก็ยังมีจุดที่สามารถปรับปรุงให้ดีขึ้นได้อีกในบทสรุป'],
    ['second', 'det/n/v', 'A1–B2', 'polysemy', 'ลำดับที่สอง (det.); วินาที / แป๊บเดียว (n.); กล่าวรับรองหรือสนับสนุนญัตติในที่ประชุม (v.)', 'นอกจากแปลว่า “ที่สอง” และ “วินาที” (Wait a second!) ในข้อสอบการประชุมหรือประกาศเป็นกริยาแปลว่า “รับรองหรือสนับสนุนข้อเสนอของคนก่อนหน้า” เช่น I second that proposal!', ['wait a second', 'second a proposal', 'on second thought'], 'n', 'ครู่เดียว/วินาที หรือการเปลี่ยนใจเมื่อคิดทบทวนอีกครั้ง (on second thought)', 'On second thought, taking the skytrain will be much faster than waiting for a taxi.', 'พอคิดทบทวนดูอีกที การขึ้นรถไฟฟ้าจะเร็วกว่าการรอแท็กซี่มาก', 'v', 'สนับสนุนหรือรับรองข้อเสนออย่างเป็นทางการในที่ประชุม', 'Once the chairperson proposed extending library hours, three members immediately seconded the motion.', 'ทันทีที่ประธานเสนอให้ขยายเวลาเปิดห้องสมุด สมาชิกสามคนก็กล่าวรับรองข้อเสนอนั้นทันที'],
    ['park', 'n/v', 'A1–B1', 'polysemy', 'สวนสาธารณะ (n.); จอดรถ (v.); เขตนิคมหรืออุทยาน (industrial/national park)', 'แยกตามตำแหน่งในประโยค: a public park / national park = สวนหรืออุทยาน · park a car / no parking = จอดรถ · industrial park / science park = นิคมอุตสาหกรรมหรืออุทยานวิทยาศาสตร์', ['no parking', 'industrial park', 'park the vehicle'], 'v', 'นำยานพาหนะเข้าจอดในพื้นที่ที่กำหนด', 'Visitors may park their bicycles free of charge beside the东 gate.', 'ผู้มาติดต่อสามารถจอดจักรยานได้ฟรีข้างประตูฝั่งตะวันออก', 'n', 'สวนสาธารณะหรือเขตนิคมเฉพาะทาง (เช่น science park)', 'Several green-energy startups opened laboratories inside the university science park.', 'บริษัทสตาร์ตอัปด้านพลังงานสะอาดหลายแห่งเปิดห้องปฏิบัติการภายในอุทยานวิทยาศาสตร์ของมหาวิทยาลัย'],
    ['found', 'v', 'A2–B2', 'polysemy', 'ก่อตั้งสถาบัน/องค์กร (กริยาช่อง 1: found – founded – founded); พบเจอ (กริยาช่อง 2/3 ของ find)', 'ตัวหลอกคลาสสิกของ TGAT1! ถ้าเจอ founded (เติม -ed) แปลว่า “ก่อตั้งขึ้น” เสมอ (เช่น The charity was founded in 2010) ห้ามแปลว่า “ค้นพบ” เด็ดขาด!', ['founded in 1995', 'co-found a company', 'found an institution'], 'v', 'ก่อตั้งองค์กร มูลนิธิ หรือสถาบัน (ผันเป็น found – founded – founded)', 'The community scholarship fund was founded by local teachers twenty years ago.', 'กองทุนเพื่อการศึกษาของชุมชนก่อตั้งขึ้นโดยกลุ่มครูในท้องถิ่นเมื่อยี่สิบปีก่อน', 'v', 'ค้นพบหรือพบว่า... (เป็นรูปอดีตของกริยา find – found – found)', 'Researchers found that short afternoon breaks improved students’ focus.', 'นักวิจัยพบว่าการพักเบรกสั้นๆ ช่วงบ่ายช่วยเพิ่มสมาธิของนักเรียน'],
    ['book', 'n/v', 'A1–B1', 'polysemy', 'หนังสือ (n.); จองตั๋ว/จองห้องพัก/จองโต๊ะล่วงหน้า (v. = reserve)', 'โผล่ในข้อสอบ TGAT1 กว่า 146 ครั้ง! ในพาร์ต Speaking มักออกเป็นกริยา book a table / book a flight และรูป Passive “We are fully booked” = ถูกจองเต็มหมดแล้ว', ['fully booked', 'book in advance', 'by the book'], 'v', 'สำรองหรือจองที่นั่ง ห้องพัก หรือบริการล่วงหน้า (= reserve)', 'You should book your train seat at least three days in advance before the holiday.', 'คุณควรจองที่นั่งรถไฟล่วงหน้าอย่างน้อยสามวันก่อนช่วงวันหยุด', 'n', 'หนังสือ หรือทำตามกฎระเบียบอย่างเคร่งครัด (do things by the book)', 'The safety inspector always does everything strictly by the book.', 'ผู้ตรวจสอบความปลอดภัยดำเนินการทุกอย่างตามกฎระเบียบอย่างเคร่งครัดเสมอ'],
    ['work', 'v/n', 'A1–B1', 'polysemy', 'ทำงาน (v.); ใช้ได้ผล / เครื่องทำงานปกติ / สะดวกลงตัว (v.); ผลงานศิลปะ/งานเขียน (n. นับได้ a work / works)', 'ระวัง 3 จุดในข้อสอบ: (1) That works for me! = เวลานั้น/แผนนั้นสะดวกสำหรับฉันเลย (2) The lift isn’t working = ลิฟต์เสีย (3) works (เติม s ได้) = ผลงานศิลปะ/วรรณกรรม หรือสถานที่ก่อสร้าง (roadworks)', ['That works for me', 'out of work', 'complete works of art'], 'v', 'ได้ผล ใช้งานได้ปกติ หรือสะดวกลงตัวกับแผน (That works!)', 'Meeting at ten tomorrow morning works perfectly for everyone on the team.', 'การนัดพบกันตอนสิบโมงเช้าพรุ่งนี้สะดวกลงตัวมากสำหรับทุกคนในทีม', 'n', 'งานอาชีพ (นับไม่ได้) หรือชิ้นงานศิลปะ/วรรณกรรม (นับได้ เติม s ได้)', 'The gallery displayed early works by young photographers from across the region.', 'หอศิลป์จัดแสดงผลงานยุคแรกของช่างภาพรุ่นใหม่จากทั่วภูมิภาค'],
    ['take', 'v', 'A1–B1', 'polysemy', 'นำออกไป/พาไป; ใช้เวลา (It takes + เวลา); กินยา (take medicine); เรียนวิชา/สอบ (take a course/test); ตีความ/รับมือ', 'คำพื้นฐานที่ออกสอบหลากบริบทมาก: It takes two hours to... = ใช้เวลา... · take a seat = เชิญนั่ง · take medicine = กินยา · take someone seriously = จริงจังกับคำพูดของใคร', ['It takes time to', 'take a course', 'take it seriously'], 'v', 'ต้องใช้ระยะเวลาหรือความพยายามในการทำสิ่งใด (It takes...)', 'It usually takes about forty minutes to commute from the dormitory to the main campus.', 'โดยปกติจะใช้เวลาเดินทางประมาณสี่สิบนาทีจากหอพักไปยังวิทยาเขตหลัก', 'v', 'รับประทานยา เข้าเรียนวิชา หรือรับมือกับสถานการณ์', 'Remember to take this medicine after meals twice a day.', 'อย่าลืมรับประทานยานี้หลังอาหารวันละสองครั้ง'],
    ['minutes', 'n', 'A2–B2', 'polysemy', 'นาที (พหูพจน์ของ minute); รายงานบันทึกการประชุมอย่างเป็นทางการ (the minutes of the meeting)', 'ถ้าเจอ take the minutes / read the minutes / approve the minutes ในโจทย์สำนักงานหรือชมรม ห้ามแปลว่า “นาที” เด็ดขาด! แปลว่า “จดหรืออ่านรายงานการประชุม” และถ้า minute เป็น adj. (อ่านว่า มาย-นิวท์) แปลว่า “เล็กจิ๋ว/ละเอียดมาก”', ['take the minutes', 'approve the minutes', 'in a few minutes'], 'n', 'รายงานบันทึกการประชุมอย่างเป็นทางการ (ใช้ในรูปพหูพจน์ the minutes เสมอ)', 'The club secretary asked me to take the minutes during Wednesday’s committee meeting.', 'เลขานุการชมรมขอให้ฉันช่วยจดบันทึกรายงานการประชุมระหว่างการประชุมคณะกรรมการวันพุธ', 'adj', 'เล็กน้อยมากหรือละเอียดอ่อนมาก (เมื่อเป็นคำคุณศัพท์ minute details)', 'Even a minute change in temperature can affect the laboratory experiment.', 'แม้แต่การเปลี่ยนแปลงของอุณหภูมิเพียงเล็กน้อยก็สามารถส่งผลกระทบต่อการทดลองในห้องปฏิบัติการได้'],
    ['mean', 'v/adj/n', 'A1–B2', 'polysemy', 'หมายถึง (v.); ตั้งใจจะทำ (mean to + V1); แปลว่าจะต้องเกิด...ตามมา (mean + V-ing); ใจร้าย/ขี้เหนียว (adj.); ค่าเฉลี่ย (n.)', 'แยกโครงสร้างคู่แฝด: mean + to V1 = ตั้งใจจะทำ (I didn’t mean to interrupt) · mean + V-ing = หมายความว่าจะต้อง... (Missing the bus means waiting another hour) · และคำนาม means (มี s เสมอ) = วิธีการหรือฐานะการเงิน (by means of / live within your means)', ['mean to do', 'mean doing', 'by means of'], 'v', 'ตั้งใจหรือเจตนาจะทำ (+ to V1) หรือส่งผลให้ต้องทำ (+ V-ing)', 'I did not mean to keep you waiting, but the campus shuttle was delayed.', 'ฉันไม่ได้ตั้งใจจะปล่อยให้คุณรอนาน แต่รถรับส่งของมหาวิทยาลัยมาล่าช้า', 'adj', 'ใจแคบ ขี้เหนียว หรือค่าเฉลี่ยทางสถิติ (เมื่อเป็น adj./n.)', 'The chart compares the mean score of this year’s applicants with last year’s average.', 'แผนภูมิเปรียบเทียบคะแนนเฉลี่ยของผู้สมัครปีนี้กับค่าเฉลี่ยของปีที่แล้ว'],
    ['plant', 'n/v', 'A1–B2', 'polysemy', 'ต้นไม้/พืช (n.); ปลูกพืช (v.); โรงงานอุตสาหกรรมหรือเครื่องจักรขนาดใหญ่ (n. = factory)', 'ในข้อสอบ Reading เกี่ยวกับธุรกิจ พลังงาน หรือสิ่งแวดล้อม คำว่า a power plant / a manufacturing plant แปลว่า “โรงไฟฟ้า / โรงงานผลิต” ไม่ได้แปลว่าต้นไม้!', ['manufacturing plant', 'power plant', 'plant trees'], 'n', 'โรงงานผลิตหรือโรงไฟฟ้าขนาดใหญ่ (= factory / industrial facility)', 'The automaker announced plans to build a new battery plant in the eastern province.', 'บริษัทผู้ผลิตรถยนต์ประกาศแผนสร้างโรงงานผลิตแบตเตอรี่แห่งใหม่ในจังหวัดภาคตะวันออก', 'v', 'เพาะปลูกต้นไม้หรือพืชผลลงในดิน', 'Volunteers gathered on Saturday morning to plant mangrove saplings along the coast.', 'กลุ่มอาสาสมัครมารวมตัวกันในเช้าวันเสาร์เพื่อปลูกต้นกล้าโกงกางตามแนวชายฝั่ง'],
    ['train', 'n/v', 'A1–B1', 'polysemy', 'รถไฟ (n.); ฝึกอบรม / ฝึกซ้อมทักษะ (v.); ขบวนหรือลำดับต่อเนื่อง (train of thought)', 'ระวังเมื่อเป็นกริยา (train + คน + to V1 หรือ train for a competition) แปลว่า “ฝึกอบรมหรือฝึกซ้อม” และสำนวน lose one’s train of thought = ลืมลำดับความคิดที่กำลังจะพูดต่อ', ['train new staff', 'train for a race', 'train of thought'], 'v', 'ฝึกอบรมพนักงานหรือฝึกซ้อมเพื่อพัฒนาทักษะ', 'All café volunteers are trained to use the espresso machine safely before their first shift.', 'อาสาสมัครร้านกาแฟทุกคนได้รับการฝึกอบรมให้ใช้เครื่องชงเอสเปรสโซอย่างปลอดภัยก่อนเริ่มกะแรก', 'n', 'รถไฟ หรือลำดับความคิดที่ต่อเนื่องกัน (train of thought)', 'The sudden phone ring made the speaker lose her train of thought for a moment.', 'เสียงโทรศัพท์ที่ดังขึ้นกะทันหันทำให้ผู้บรรยายลืมลำดับเรื่องที่กำลังคิดอยู่ไปชั่วครู่'],
    ['free', 'adj/adv/v', 'A1–B1', 'polysemy', 'ว่าง (มีเวลาว่าง/ที่นั่งว่าง); ฟรีไม่เสียค่าใช้จ่าย (free of charge); ปราศจาก... (-free); ปลดปล่อยให้เป็นอิสระ (v.)', 'สังเกตคำประสมที่มี -free ต่อท้ายในบทอ่าน: duty-free (ปลอดภาษี), sugar-free (ปราศจากน้ำตาล), hassle-free (ไร้ความยุ่งยาก) และสำนวน feel free to + V1 = เชิญ...ได้ตามสบายเลย', ['free of charge', 'feel free to ask', 'hassle-free'], 'adj', 'ไม่เสียค่าใช้จ่าย (free of charge) หรือว่างพร้อมใช้งาน', 'Admission to the botanical garden is completely free of charge for students on weekdays.', 'ค่าเข้าชมสวนพฤกษศาสตร์ฟรีโดยไม่เสียค่าใช้จ่ายสำหรับนักเรียนในวันธรรมดา', 'adj', 'ปราศจากสิ่งที่ไม่พึงประสงค์ หรือเชิญทำได้ตามสบาย (feel free to)', 'Please feel free to email the instructor if any part of the assignment is unclear.', 'เชิญส่งอีเมลถามผู้สอนได้ตามสบายเลยหากส่วนใดของงานที่มอบหมายยังไม่ชัดเจน'],
    ['record', 'n/v/adj', 'A2–B1', 'polysemy', 'บันทึกข้อมูล/ประวัติ (n.); สถิติสูงสุด (n.); บันทึกเสียงหรือจดบันทึกข้อมูล (v.); สูงเป็นประวัติการณ์ (adj.)', 'คำเปลี่ยนเสียงตามชนิดคำ: RE-cord (n.) = ข้อมูลที่บันทึกไว้ / สถิติ (break a record / on record) · re-CORD (v.) = จดบันทึกหรืออัดเสียง · และ off the record = พูดเป็นการภายในไม่ให้นำไปอ้างอิง', ['keep a record of', 'break the record', 'on record'], 'n', 'บันทึกหลักฐาน ประวัติ หรือสถิติสูงสุดที่เคยทำไว้', 'This summer was the warmest season on record in the northern region.', 'ฤดูร้อนปีนี้เป็นฤดูกาลที่อบอุ่นที่สุดเท่าที่เคยมีการบันทึกสถิติไว้ในภูมิภาคตอนเหนือ', 'v', 'จดบันทึกข้อมูลหรือบันทึกภาพและเสียงไว้เป็นหลักฐาน', 'Students should record the temperature of the solution every five minutes.', 'นักเรียนควรจดบันทึกอุณหภูมิของสารละลายทุกๆ ห้านาที'],
    ['staff', 'n/v', 'A2–B1', 'polysemy', 'คณะพนักงานหรือบุคลากร (n. มักใช้กริยาพหูพจน์และไม่เติม a staff!); จัดสรรบุคลากรเข้าประจำการ (v.)', 'ข้อควรระวังใน Grammar & Cloze: staff หมายถึง “กลุ่มพนักงานทั้งหมด” จึงไม่พูดว่า a staff! ถ้าจะหมายถึงพนักงาน 1 คน ต้องใช้ “a staff member” หรือ “a member of staff” และเป็นกริยาแปลว่า “จัดพนักงานเข้าดูแล” (fully staffed)', ['a member of staff', 'medical staff', 'fully staffed'], 'n', 'คณะบุคลากรหรือพนักงานในองค์กร (หากระบุ 1 คนใช้ a staff member)', 'If you lose your ID card, please report it to a staff member at the information counter.', 'หากคุณทำบัตรประจำตัวหาย กรุณาแจ้งพนักงานที่เคาน์เตอร์ประชาสัมพันธ์', 'v', 'จัดเจ้าหน้าที่เข้าปฏิบัติงานประจำจุดให้บริการ', 'The campus clinic is staffed by two nurses and a doctor throughout the week.', 'คลินิกภายในมหาวิทยาลัยมีพยาบาลสองคนและแพทย์หนึ่งคนประจำการตลอดทั้งสัปดาห์'],
    ['store', 'n/v', 'A1–B1', 'polysemy', 'ร้านค้า (n.); เก็บรักษาสินค้าหรือบันทึกข้อมูลไว้ (v.); คลังสำรอง (in store = ที่รออยู่ในอนาคต)', 'ในบทอ่านวิทยาศาสตร์/ไอที/สุขภาพ store มักเป็นกริยาแปลว่า “เก็บรักษา” (Store in a cool, dry place / store digital files) และสำนวน have a surprise in store = มีเรื่องเซอร์ไพรส์รออยู่', ['store in a dry place', 'department store', 'have in store'], 'v', 'เก็บรักษาสิ่งของ อาหาร หรือข้อมูลไว้เพื่อใช้งานในภายหลัง', 'Fresh coffee beans should be stored in an airtight container away from direct sunlight.', 'เมล็ดกาแฟสดควรเก็บรักษาไว้ในภาชนะสุญญากาศให้พ้นจากแสงแดดโดยตรง', 'n', 'ร้านค้า หรือสิ่งที่กำลังจะเกิดขึ้นรออยู่ข้างหน้า (in store)', 'Nobody knew what challenges the new semester had in store for the research team.', 'ไม่มีใครรู้ว่าภาคเรียนใหม่มีโจทย์ท้าทายอะไรรอทีมวิจัยอยู่ข้างหน้าบ้าง'],
    ['present', 'adj/n/v', 'A2–B2', 'polysemy', 'ที่มาปรากฏตัวอยู่ ณ ที่นั้น (adj.); ปัจจุบัน (at present); ของขวัญ (n.); นำเสนอหรือยื่นแสดง (v.)', 'ระวังตำแหน่งคำคุณศัพท์: ถ้า present แปลว่า “ที่เข้าร่วม/อยู่ในเหตุการณ์” จะวางไว้ “หลังคำนาม” เช่น all members present (สมาชิกทุกคนที่มาประชุม) แต่ถ้าวางหน้าคำนาม เช่น the present situation แปลว่า “สถานการณ์ปัจจุบัน”', ['at present', 'all members present', 'present findings'], 'adj', 'ที่อยู่ในเหตุการณ์ (วางหลังคำนาม) หรือที่เป็นอยู่ตอนนี้ (at present)', 'Every student present at the orientation received a printed campus map.', 'นักเรียนทุกคนที่เข้าร่วมอยู่ในงานปฐมนิเทศได้รับแผนที่มหาวิทยาลัยฉบับพิมพ์', 'v', 'นำเสนอข้อมูลรายงาน หรือยื่นแสดงเอกสารต่อเจ้าหน้าที่', 'Passengers must present their boarding pass and passport at the security gate.', 'ผู้โดยสารต้องยื่นแสดงบัตรโดยสารและหนังสือเดินทางที่ประตูตรวจความปลอดภัย'],
    ['object', 'n/v', 'A2–B2', 'polysemy', 'วัตถุสิ่งของ (n.); วัตถุประสงค์/เป้าหมาย (n.); คัดค้านไม่เห็นด้วย (v. ใช้คู่กับ object to + N/V-ing เสมอ!)', 'จุดออกสอบ TGAT1 Text Completion อันดับต้นๆ: เมื่อ object เป็นกริยา แปลว่า “คัดค้าน” และต้องตามด้วย “to + คำนาม หรือ V-ing” เสมอ! เช่น Many residents objected to building a noisy highway (ห้ามใช้ object to build!)', ['object to doing', 'everyday objects', 'the main object of'], 'v', 'คัดค้านหรือไม่เห็นด้วยอย่างยิ่ง (โครงสร้างบังคับ: object to + N / V-ing)', 'Several local shopkeepers objected to closing the street during weekday mornings.', 'เจ้าของร้านค้าในท้องถิ่นหลายรายคัดค้านการปิดถนนในช่วงเช้าวันธรรมดา', 'n', 'วัตถุสิ่งของ หรือจุดมุ่งหมายของกิจกรรม', 'Sharp metal objects are strictly prohibited inside carry-on luggage.', 'วัตถุโลหะมีคมเป็นสิ่งต้องห้ามโดยเด็ดขาดภายในกระเป๋าสัมภาระถือขึ้นเครื่อง'],
    ['subject', 'n/adj/v', 'A2–B2', 'polysemy', 'วิชาเรียน / หัวข้อเรื่อง / ผู้เข้าร่วมการทดลอง (n.); ขึ้นอยู่กับเงื่อนไขหรือเสี่ยงต่อ... (adj. subject to + N); ทำให้ต้องเผชิญกับ (v.)', 'จำโครงสร้าง (be) subject to + คำนาม ที่ออกสอบประกาศและบทอ่านบ่อยมาก แปลว่า “อาจมีการเปลี่ยนแปลงได้ตาม... / อยู่ภายใต้เงื่อนไขของ...” เช่น The schedule is subject to change without notice', ['subject to change', 'test subjects', 'change the subject'], 'adj', 'อยู่ภายใต้เงื่อนไข หรืออาจมีการเปลี่ยนแปลงได้ (be subject to + N)', 'All outdoor concert times are subject to change depending on weather conditions.', 'เวลาแสดงคอนเสิร์ตกลางแจ้งทั้งหมดอาจมีการเปลี่ยนแปลงได้ตามสภาพอากาศ', 'n', 'วิชาเรียน หัวข้อสนทนา หรือกลุ่มตัวอย่างในการวิจัยทดลอง', 'Forty volunteers acted as subjects in the university’s sleep-quality study.', 'อาสาสมัครสี่สิบคนทำหน้าที่เป็นกลุ่มตัวอย่างในการศึกษาคุณภาพการนอนหลับของมหาวิทยาลัย'],
    ['conduct', 'v/n', 'B1–B2', 'polysemy', 'ดำเนินการ (สำรวจ/ทดลอง/วิจัย) หรือนำไฟฟ้า/ความร้อน (v.); ความประพฤติหรือจริยธรรม (n. code of conduct)', 'คำคู่ Collocation ยอดฮิตในข้อสอบ: conduct a survey / conduct research / conduct an experiment / conduct an interview (ดำเนินการ...) และเป็นคำนาม code of conduct = จรรยาบรรณหรือข้อบังคับความประพฤติ', ['conduct a survey', 'code of conduct', 'conduct electricity'], 'v', 'ดำเนินการสำรวจ วิจัย หรือทำการทดลองอย่างเป็นระบบ', 'The student council conducted a survey to find out which canteen dishes were most popular.', 'สภานักเรียนดำเนินการสำรวจเพื่อหาว่าเมนูอาหารใดในโรงอาหารได้รับความนิยมมากที่สุด', 'n', 'ความประพฤติหรือแนวปฏิบัติทางจริยธรรม (code of conduct)', 'All tournament players must follow the official code of conduct on and off the court.', 'ผู้เล่นในการแข่งขันทุกคนต้องปฏิบัติตามข้อบังคับด้านความประพฤติอย่างเป็นทางการทั้งในและนอกสนาม'],
    ['contract', 'n/v', 'B1–B2', 'polysemy', 'สัญญาข้อตกลง (n.); หดตัวเล็กลง (v. ตรงข้ามกับ expand); ติดเชื้อโรค (v. contract a disease/virus)', 'ในบทอ่านสุขภาพและการแพทย์ contract a virus / contract an illness แปลว่า “ติดเชื้อโรค/ล้มป่วยด้วยโรค...” ไม่ได้แปลว่าทำสัญญา!', ['sign a contract', 'contract an illness', 'metals contract'], 'n', 'สัญญาข้อตกลงทางกฎหมายหรือการทำงาน', 'Make sure you read every clause carefully before signing the rental contract.', 'ตรวจสอบให้แน่ใจว่าคุณอ่านทุกข้อกำหนดอย่างละเอียดก่อนเซ็นสัญญาเช่า', 'v', 'หดตัวลงเมื่ออุณหภูมิลดลง หรือติดเชื้อโรค (contract a disease)', 'Most metals expand when heated and contract when cooled down.', 'โลหะส่วนใหญ่จะขยายตัวเมื่อได้รับความร้อนและหดตัวลงเมื่อเย็นตัวลง'],
    ['produce', 'v/n', 'A2–B1', 'polysemy', 'ผลิต / สร้างผลลัพธ์ / หยิบออกมาแสดง (v.); ผลผลิตทางการเกษตรสดใหม่ เช่น ผักและผลไม้ (n. นับไม่ได้)', 'เมื่อเป็นคำนาม (อ่านว่า PRO-duce) เป็นนามนับไม่ได้ แปลว่า “พืชผลทางการเกษตรสดๆ (ผัก/ผลไม้)” เช่น fresh local produce ในตลาดสด', ['fresh local produce', 'produce results', 'mass-produced'], 'v', 'ผลิตสินค้าหรือก่อให้เกิดผลลัพธ์ที่ชัดเจน', 'The solar panels on the library roof produce enough electricity to power all the lights.', 'แผงโซลาร์เซลล์บนหลังคาห้องสมุดผลิตไฟฟ้าได้เพียงพอที่จะจ่ายไฟให้หลอดไฟทั้งหมด', 'n', 'ผลผลิตทางการเกษตรสดใหม่ โดยเฉพาะผักและผลไม้ (นามนับไม่ได้)', 'The weekend farmers’ market sells fresh organic produce directly from nearby villages.', 'ตลาดนัดเกษตรกรช่วงสุดสัปดาห์จำหน่ายผลผลิตทางการเกษตรออร์แกนิกสดใหม่ส่งตรงจากหมู่บ้านใกล้เคียง'],
    ['permit', 'v/n', 'A2–B2', 'polysemy', 'อนุญาตให้ทำ (v. permit sb to + V1 / permit + V-ing); ใบอนุญาต (n. เช่น parking permit, work permit)', 'สังเกตไวยากรณ์คู่กับ allow/advisable: ถ้ามี “คน” คั่น ให้ใช้ permit + คน + to V1 (We do not permit visitors to smoke) แต่ถ้าไม่มีคนคั่น ให้ตามด้วย V-ing (We do not permit smoking) และถ้าเป็นคำนามแปลว่า “ใบอนุญาต”', ['parking permit', 'weather permitting', 'permit someone to'], 'n', 'เอกสารหรือบัตรอนุญาตอย่างเป็นทางการ (เช่น บัตรจอดรถ ใบอนุญาตทำงาน)', 'Students who drive to campus must display a valid parking permit on their windshield.', 'นักศึกษาที่ขับรถมาที่วิทยาเขตต้องแสดงบัตรอนุญาตจอดรถที่ยังไม่หมดอายุไว้ที่กระจกหน้ารถ', 'v', 'อนุญาตหรือเอื้ออำนวยให้ทำได้ (เช่นสำนวน weather permitting = หากสภาพอากาศเอื้ออำนวย)', 'The outdoor film screening will take place on the lawn tonight, weather permitting.', 'การฉายภาพยนตร์กลางแจ้งจะจัดขึ้นที่สนามหญ้าคืนนี้ หากสภาพอากาศเอื้ออำนวย'],
    ['content', 'n/adj/v', 'A2–B2', 'polysemy', 'เนื้อหาสาระ หรือปริมาณส่วนผสม (n.); สิ่งที่บรรจุอยู่ภายใน (contents พหูพจน์); พอใจ/อิ่มใจ (adj. be content with)', 'แยกให้ขาด: CON-tent (n.) = เนื้อหาหรือปริมาณสาร (sugar content) · contents (มี s) = สิ่งของที่อยู่ข้างในกล่อง/สารบัญหนังสือ · con-TENT (adj.) = รู้สึกพึงพอใจกับสิ่งที่มี (be content with + N)', ['table of contents', 'be content with', 'high sugar content'], 'n', 'เนื้อหาสาระ ปริมาณส่วนประกอบ หรือสิ่งของที่บรรจุอยู่ภายใน (contents)', 'Check the nutrition label to see the exact sugar content of each bottled drink.', 'ตรวจดูฉลากโภชนาการเพื่อดูปริมาณน้ำตาลที่แน่นอนของเครื่องดื่มบรรจุขวดแต่ละขวด', 'adj', 'รู้สึกพอใจหรืออิ่มเอมใจกับสิ่งที่มีอยู่ (be content with)', 'She seems quite content with her quiet life in the small coastal town.', 'เธอดูพึงพอใจมากกับชีวิตที่เงียบสงบของเธอในเมืองชายฝั่งเล็กๆ'],
    ['desert', 'n/v', 'A2–B2', 'polysemy', 'ทะเลทราย (n. อ่านว่า เดซ-เซิร์ท); ทอดทิ้งหรือหนีจากไปจนร้าง (v. อ่านว่า ดิ-เซิร์ท = abandon)', 'ระวังทั้งความหมายและการสะกด: desert (s ตัวเดียว) = ทะเลทราย (n.) หรือ ทอดทิ้งไป (v. เช่น a deserted street = ถนนที่ร้างผู้คน) · ส่วน dessert (s สองตัว) = ของหวานหลังมื้ออาหาร!', ['deserted street', 'across the desert', 'desert a post'], 'n', 'พื้นที่ทะเลทรายที่แห้งแล้งและมีฝนตกน้อยมาก', 'Temperatures in the desert can drop sharply as soon as the sun goes down.', 'อุณหภูมิในทะเลทรายสามารถลดลงอย่างรวดเร็วทันทีที่ดวงอาทิตย์ลับขอบฟ้า', 'v', 'ละทิ้งหรือปล่อยให้รกร้างไร้ผู้คน (มักเจอรูปร่าง deserted = ร้างผู้คน)', 'The market square looked completely deserted after the heavy rainstorm began.', 'ลานตลาดดูร้างผู้คนไปอย่างสิ้นเชิงหลังจากพายุฝนตกหนักเริ่มต้นขึ้น'],
    ['order', 'n/v', 'A1–B1', 'polysemy', 'คำสั่ง / รายการสั่งซื้อ (n.); ลำดับระเบียบ (n.); ใช้งานได้ปกติ (in working order) หรือเสีย (out of order); สั่งการ/สั่งอาหาร (v.); เพื่อที่จะ (in order to + V1)', 'ป้ายประกาศที่ออกสอบบ่อยมาก: Out of order = เครื่องเสียใช้งานไม่ได้! (ตรงข้ามกับ in good working order) และตัวเชื่อมบอกวัตถุประสงค์ in order to + V1 / in order not to + V1 = เพื่อที่จะ / เพื่อที่จะไม่...', ['out of order', 'in order to', 'in alphabetical order'], 'n', 'สภาพการใช้งานของเครื่องจักร (out of order = เสีย) หรือลำดับการจัดเรียง', 'The ticket machine near Exit 2 is out of order, so please use the counter instead.', 'เครื่องขายตั๋วใกล้ทางออกที่ 2 เสียใช้งานไม่ได้ กรุณาใช้บริการที่เคาน์เตอร์แทน', 'phrase', 'เพื่อที่จะทำสิ่งใดสิ่งหนึ่ง (in order to + V1)', 'Arriving twenty minutes early is recommended in order to complete the registration form.', 'แนะนำให้มาถึงก่อนเวลาสักยี่สิบนาทีเพื่อที่จะกรอกแบบฟอร์มลงทะเบียนให้เรียบร้อย'],
    ['point', 'n/v', 'A1–B1', 'polysemy', 'ประเด็นสำคัญ / คะแนน / จุด (n.); ชี้ไปที่ (v. point at/to) หรือชี้ให้เห็นว่า (point out); ไม่มีประโยชน์ที่จะ... (There is no point in + V-ing)', 'จำโครงสร้าง Speaking & Grammar: There is no point (in) + V-ing แปลว่า “ไม่มีประโยชน์อะไรเลยที่จะ...” เช่น There’s no point in arguing now และสำนวน beside the point = ไม่ตรงประเด็น, to the point = กระชับตรงประเด็น', ['There is no point in', 'point out that', 'to the point'], 'n', 'ประเด็นใจความสำคัญ หรือความมีประโยชน์ในการทำสิ่งใด (no point in + V-ing)', 'There is no point in waiting outside in the heat when the lobby is air-conditioned.', 'ไม่มีประโยชน์อะไรเลยที่จะยืนรอข้างนอกท่ามกลางอากาศร้อนในเมื่อล็อบบี้เปิดแอร์เย็นสบาย', 'v', 'ชี้แจงหรือชี้ให้เห็นข้อเท็จจริงที่คนอาจมองข้าม (point out)', 'The editor pointed out several date errors on the first page of the brochure.', 'บรรณาธิการชี้ให้เห็นข้อผิดพลาดเรื่องวันที่หลายจุดบนหน้าแรกของแผ่นพับ'],
    ['term', 'n/v', 'A2–B2', 'polysemy', 'ภาคเรียน/เทอม (n.); คำศัพท์เฉพาะทาง (n.); เงื่อนไขข้อตกลง (terms พหูพจน์); ระยะเวลา (short-term / long-term); ในแง่ของ (in terms of)', 'แยกตามรูปเอกพจน์-พหูพจน์: a technical term = คำศัพท์เฉพาะทาง · the autumn term = ภาคเรียน · terms and conditions = ข้อกำหนดและเงื่อนไข · in the long term = ในระยะยาว · in terms of = ในแง่ของ/ในด้านของ', ['in terms of', 'in the long term', 'terms and conditions'], 'n', 'ภาคการศึกษา คำศัพท์เฉพาะ หรือระยะเวลา (short-term / long-term)', 'Investing in public bike lanes brings major health benefits in the long term.', 'การลงทุนสร้างเลนจักรยานสาธารณะช่วยสร้างประโยชน์ด้านสุขภาพอย่างมากในระยะยาว', 'n', 'เงื่อนไขสัญญา (terms) หรือการมองในแง่มุมใดแง่มุมหนึ่ง (in terms of)', 'Please read the terms and conditions before activating your student discount pass.', 'กรุณาอ่านข้อกำหนดและเงื่อนไขก่อนเปิดใช้งานบัตรส่วนลดนักเรียนของคุณ'],
    ['rate', 'n/v', 'A2–B2', 'polysemy', 'อัตราเร็ว/อัตราสัดส่วน (n.); ราคาค่าบริการต่อหน่วย เช่น ค่าห้องพัก (n.); ประเมินให้คะแนนหรือจัดอันดับ (v.); ไม่ว่าอย่างไรก็ตาม (at any rate)', 'ในโจทย์โรงแรมหรือการเงิน room rates / exchange rates แปลว่า “ราคาค่าห้องพัก / อัตราแลกเปลี่ยน” และสำนวน at this rate = ถ้ายังเป็นความเร็ว/สภาพนี้ต่อไป, at any rate = อย่างไรก็ดี/อย่างน้อยที่สุด', ['at this rate', 'room rates', 'birth rate'], 'n', 'อัตราความเร็ว อัตราสัดส่วน หรือราคาค่าบริการ (เช่น ค่าห้องพักโรงแรม)', 'At this rate, we will finish painting the exhibition booth well before noon.', 'ถ้ายังทำได้เร็วในอัตรานี้ เราจะทาสีบูทนิทรรศการเสร็จก่อนเที่ยงอย่างแน่นอน', 'v', 'ประเมินค่าหรือให้คะแนนความพึงพอใจ', 'Over eighty percent of participants rated the workshop as very helpful.', 'ผู้เข้าร่วมกว่าแปดสิบเปอร์เซ็นต์ให้คะแนนประเมินว่าเวิร์กชอปนี้มีประโยชน์มาก'],
    ['scale', 'n/v', 'B1–B2', 'polysemy', 'ขนาดหรือระดับความกว้างขวาง (on a large scale); มาตราส่วน/ตาชั่ง (n.); เกล็ดปลา/คราบตะกรัน (n.); ปีนป่ายหรือปรับขยายขนาด (v. scale up/down)', 'คำคู่ที่ออกสอบ Reading บ่อยที่สุดคือ on a large scale / on a global scale แปลว่า “ในระดับมหภาค / ในวงกว้าง” และกริยาวลี scale back / scale down = ลดขนาดโครงการลง', ['on a large scale', 'scale back', 'full-scale'], 'n', 'ระดับขนาดหรือขอบเขตของการดำเนินงาน (เช่น on a large scale = ในวงกว้าง)', 'The city plans to test the recycling program in two districts before launching it on a large scale.', 'ทางเมืองวางแผนจะทดลองโครงการรีไซเคิลในสองเขตก่อนจะเปิดตัวขยายผลในวงกว้าง', 'v', 'ปรับเพิ่มหรือลดขนาดของการผลิตหรือกิจกรรม (scale up / scale down)', 'The organizer had to scale down the outdoor festival due to budget cuts.', 'ผู้จัดงานต้องปรับลดขนาดงานเทศกาลกลางแจ้งลงเนื่องจากถูกตัดงบประมาณ'],
    ['range', 'n/v', 'A2–B2', 'polysemy', 'ความหลากหลายครอบคลุม (a wide range of + N พหูพจน์); ช่วงระดับราคา/อายุ (n.); ทิวเขา (mountain range); มีขอบเขตตั้งแต่...ถึง... (v. range from A to B)', '2 โครงสร้างทองคำของ TGAT1 Text Completion: (1) a wide range of + คำนามพหูพจน์ = ...ที่หลากหลายมาก (2) range from A to B = มีตั้งแต่ A ไปจนถึง B', ['a wide range of', 'range from...to...', 'within price range'], 'n', 'ความหลากหลายหรือช่วงระดับ (เช่น a wide range of topics)', 'The career fair offers a wide range of internships for third-year undergraduates.', 'งานมหกรรมอาชีพมีตำแหน่งฝึกงานที่หลากหลายมากสำหรับนักศึกษาชั้นปีที่สาม', 'v', 'มีช่วงระดับหรือความหลากหลายครอบคลุมตั้งแต่...ไปจนถึง... (range from A to B)', 'Ticket prices for the charity concert range from two hundred to eight hundred baht.', 'ราคาบัตรสำหรับคอนเสิร์ตการกุศลมีตั้งแต่สองร้อยไปจนถึงแปดร้อยบาท'],
    ['field', 'n/v', 'A2–B1', 'polysemy', 'ทุ่งหญ้า / สนามกีฬา (n.); สาขาวิชาหรือสายงานอาชีพ (in the field of); ภาคสนามจริง (field trip / fieldwork); ตอบรับคำถาม (v. field questions)', 'ในบทอ่านวิชาการ in the field of medicine / experts in this field แปลว่า “ในสาขาวิชา... / ผู้เชี่ยวชาญในสายงานนี้” และเมื่อเป็นกริยา field questions แปลว่า “รับตอบคำถามสดจากผู้ฟัง”', ['in the field of', 'field trip', 'field questions'], 'n', 'สาขาวิชาชีพ สายงาน หรือการลงพื้นที่ภาคสนาม (field trip)', 'She is one of the leading young researchers in the field of renewable energy.', 'เธอเป็นหนึ่งในนักวิจัยรุ่นใหม่แถวหน้าในสาขาวิชาพลังงานหมุนเวียน', 'v', 'รับมือและตอบคำถามจากการแถลงข่าวหรือที่ประชุม (field questions)', 'After the presentation, the project director fielded questions from the audience for twenty minutes.', 'หลังจบการนำเสนอ ผู้อำนวยการโครงการเปิดรับและตอบคำถามจากผู้ฟังเป็นเวลาถึงยี่สิบนาที'],
    ['ground', 'n/v/adj', 'A2–B2', 'polysemy', 'พื้นดิน (n.); บริเวณลานรอบอาคาร (grounds พหูพจน์); เหตุผลหรือมูลเหตุอันสมควร (on the grounds of); บดละเอียด (adj. ground coffee); สั่งห้ามบินหรือกักบริเวณ (v.)', 'ระวังรูปพหูพจน์ grounds ใน Reading: (1) school/hospital grounds = บริเวณพื้นที่ภายในรั้วโรงเรียน/โรงพยาบาล (2) on the grounds of / on the grounds that... = ด้วยเหตุผลที่ว่า...', ['on the grounds that', 'school grounds', 'gain ground'], 'n', 'พื้นที่บริเวณโดยรอบสถานที่ หรือเหตุผลอันสมควร (grounds พหูพจน์)', 'Smoking is not permitted anywhere within the hospital grounds.', 'ไม่อนุญาตให้สูบบุหรี่ในทุกพื้นที่ภายในบริเวณโรงพยาบาล', 'n', 'เหตุผลหรือข้ออ้างอิงในการตัดสินใจ (on the grounds of)', 'His application was rejected on the grounds that it arrived after the deadline.', 'ใบสมัครของเขาถูกปฏิเสธด้วยเหตุผลที่ว่าส่งมาถึงหลังพ้นกำหนดเวลา'],
    ['nature', 'n', 'A1–B2', 'polysemy', 'ธรรมชาติและสิ่งแวดล้อม (n. ไม่ใส่ the); ลักษณะนิสัยพื้นฐานหรือคุณสมบัติแท้จริงของสิ่งนั้น (the nature of...); มีลักษณะเป็น... (by nature)', 'วิธีแยกในข้อสอบ: ถ้าพูดถึง “ธรรมชาติ ป่าไม้ สิ่งแวดล้อม” จะไม่ใส่ the (protect nature) แต่ถ้ามี the นำหน้า เช่น the nature of the problem / by nature จะแปลว่า “ลักษณะเฉพาะหรือธรรมชาติพื้นฐานของสิ่งนั้น”', ['by nature', 'the nature of the job', 'second nature'], 'n', 'ลักษณะพื้นฐานหรือคุณสมบัติเฉพาะตัวของคนหรือสิ่งนั้น (the nature of...)', 'Due to the confidential nature of the medical records, only authorized nurses may view them.', 'เนื่องจากลักษณะที่เป็นความลับของเวชระเบียน มีเพียงพยาบาลที่ได้รับอนุญาตเท่านั้นที่เปิดดูได้', 'n', 'ความคุ้นชินจนกลายเป็นนิสัยอัตโนมัติ (second nature)', 'After six months of daily practice, speaking English in class became second nature to him.', 'หลังจากฝึกฝนทุกวันเป็นเวลาหกเดือน การพูดภาษาอังกฤษในห้องเรียนก็กลายเป็นความเคยชินโดยอัตโนมัติสำหรับเขา'],
    ['state', 'n/v/adj', 'A2–B1', 'polysemy', 'สภาพหรือสถานะ (in a good state); รัฐหรือภาครัฐ (n.); ระบุหรือกล่าวแจ้งอย่างชัดเจนเป็นทางการ (v. = declare)', 'ในโจทย์ Reading มักถาม “The author states that...” ซึ่ง state เป็นกริยาแปลว่า “ระบุหรือกล่าวไว้อย่างชัดเจน” และ as stated above = ดังที่ได้ระบุไว้ข้างต้น', ['as stated above', 'in a poor state', 'state clearly'], 'v', 'ระบุหรือแจ้งข้อมูลอย่างชัดเจนเป็นลายลักษณ์อักษรหรือคำพูดทางการ', 'The notice clearly states that all borrowed laptops must be returned before five o’clock.', 'ประกาศระบุไว้อย่างชัดเจนว่าแล็ปท็อปที่ยืมไปทั้งหมดต้องนำมาคืนก่อนเวลาห้าโมงเย็น', 'n', 'สภาพความเป็นอยู่หรือสถานะของสิ่งของและจิตใจ', 'The historic wooden bridge was in a poor state of repair before the town restored it.', 'สะพานไม้เก่าแก่แห่งนี้อยู่ในสภาพทรุดโทรมมากก่อนที่ทางเมืองจะบูรณะซ่อมแซม'],
    ['case', 'n', 'A1–B1', 'polysemy', 'กรณีหรือตัวอย่างเหตุการณ์ (n.); คดีความหรือผู้ป่วย (n.); กล่องหรือกระเป๋าใส่ของ (n.); เผื่อไว้ในกรณีที่... (in case / in case of)', 'แยกสำนวนให้แม่น: in that case = ถ้าอย่างนั้นล่ะก็ (ฮิตมากใน Speaking) · in any case = ไม่ว่าจะอย่างไรก็ตาม · in case + S+V = เผื่อว่า... · in case of + คำนาม = ในกรณีที่เกิด...', ['in that case', 'in any case', 'just in case'], 'n', 'สถานการณ์ที่เป็นอยู่ (เช่น In that case = ถ้าเป็นกรณีแบบนั้นล่ะก็)', 'A: The library is closed for inventory today. B: In that case, let’s study at the student union.', 'A: วันนี้ห้องสมุดปิดตรวจนับหนังสือนะ B: ถ้าอย่างนั้นล่ะก็ เราไปอ่านหนังสือที่อาคารกิจกรรมนักศึกษากันเถอะ', 'n', 'กล่องซองเก็บอุปกรณ์ หรือจำนวนผู้ติดเชื้อ/คดีความ', 'Keep your glasses inside a hard case so they do not get scratched in your bag.', 'เก็บแว่นตาของคุณไว้ในกล่องแข็งเพื่อไม่ให้เลนส์เป็นรอยขีดข่วนในกระเป๋า'],
    ['matter', 'n/v', 'A1–B1', 'polysemy', 'เรื่องราวหรือประเด็นปัญหา (a matter of...); สสารในทางวิทยาศาสตร์ (n.); มีความสำคัญ (v. It doesn’t matter); เป็นเรื่องของเวลาอีกไม่นาน (a matter of time)', 'สำนวนที่ต้องรู้ครบ: What’s the matter? = เกิดอะไรขึ้น/เป็นอะไรหรือเปล่า · as a matter of fact = อันที่จริงแล้ว · a matter of time = เป็นแค่เรื่องของเวลา (เกิดขึ้นแน่ๆ เร็วๆ นี้) · no matter how/what = ไม่ว่าจะ...แค่ไหนก็ตาม', ['as a matter of fact', 'a matter of time', 'no matter how'], 'n', 'ประเด็นสำคัญ หรือสำนวนขยายความจริง (as a matter of fact = อันที่จริงแล้ว)', 'I know the café well—as a matter of fact, I worked there part-time last summer.', 'ฉันรู้จักร้านกาแฟนั้นดีเลยล่ะ อันที่จริงแล้วฉันเคยทำงานพาร์ตไทม์ที่นั่นเมื่อฤดูร้อนปีก่อน', 'v', 'มีความสำคัญหรือส่งผลกระทบ (มักใช้ในรูป It matters / It doesn’t matter)', 'What matters most in the speaking interview is clarity, not using complicated words.', 'สิ่งที่สำคัญที่สุดในการสอบสัมภาษณ์พูดคือความชัดเจน ไม่ใช่การใช้คำศัพท์ที่ซับซ้อน'],
    ['concern', 'n/v', 'B1–B2', 'polysemy', 'ความกังวลใจหรือความห่วงใย (n.); ทำให้กังวล (v.); เกี่ยวข้องกับเรื่อง... (v. The report concerns...); ในส่วนที่เกี่ยวข้องกับ (as far as...is concerned)', 'ระวัง 2 ความหมายของกริยา concern: (1) เกี่ยวกับเรื่อง... (This chapter concerns water conservation = บทนี้กล่าวถึงเรื่อง...) (2) ทำให้เป็นกังวล (be concerned about = รู้สึกกังวลเกี่ยวกับ... แต่ be concerned with = เกี่ยวข้องกับเรื่อง...)', ['be concerned about', 'be concerned with', 'as far as I am concerned'], 'n', 'ความกังวลใจหรือประเด็นที่สังคมให้ความสำคัญอย่างยิ่ง', 'Rising plastic waste in coastal towns has become a major concern for marine biologists.', 'ขยะพลาสติกที่เพิ่มสูงขึ้นในเมืองชายฝั่งกลายเป็นข้อกังวลสำคัญสำหรับนักชีววิทยาทางทะเล', 'v', 'มีเนื้อหาเกี่ยวข้องกับเรื่องใด (be concerned with) หรือทำให้รู้สึกเป็นห่วง (be concerned about)', 'The second half of the lecture is mainly concerned with renewable energy storage.', 'ช่วงครึ่งหลังของการบรรยายมีเนื้อหาเกี่ยวข้องกับการกักเก็บพลังงานหมุนเวียนเป็นหลัก'],
    ['interest', 'n/v', 'A1–B2', 'polysemy', 'ความสนใจ (n.); ทำให้สนใจ (v.); ดอกเบี้ยเงินฝาก/เงินกู้ (n. interest rate); ผลประโยชน์หรือส่วนได้ส่วนเสีย (n. conflict of interest)', 'ในบทอ่านการเงินและสังคม: interest rate = อัตราดอกเบี้ย · in the public interest = เพื่อผลประโยชน์ของส่วนรวม · conflict of interest = ผลประโยชน์ทับซ้อน', ['interest rate', 'in the public interest', 'conflict of interest'], 'n', 'อัตราดอกเบี้ยทางการเงิน หรือผลประโยชน์ส่วนได้ส่วนเสีย', 'The bank lowered its interest rate on student education loans this year.', 'ธนาคารปรับลดอัตราดอกเบี้ยสำหรับสินเชื่อเพื่อการศึกษาของนักศึกษาลงในปีนี้', 'n', 'ความสนใจใฝ่รู้ในเรื่องใดเรื่องหนึ่ง (take an interest in)', 'Many high school students have shown a keen interest in the coding bootcamp.', 'นักเรียนมัธยมปลายจำนวนมากแสดงความสนใจอย่างยิ่งในค่ายฝึกเขียนโปรแกรม'],
    ['credit', 'n/v', 'A2–B2', 'polysemy', 'เครดิตทางการเงิน (credit card); หน่วยกิตวิชาเรียนในมหาวิทยาลัย (n.); คำชมเชยหรือการให้เกียรติผลงาน (give credit to); ให้เครดิตว่าเป็นผลงานของ (v. credit A with B)', 'คำฮิตในรั้วมหาวิทยาลัยและข้อสอบ: course credits = หน่วยกิตวิชาเรียน · give someone credit for = ยกความดีความชอบให้ · do someone credit = นำความภาคภูมิใจมาให้', ['give credit to', 'course credits', 'on credit'], 'n', 'หน่วยกิตการศึกษา หรือความดีความชอบและการยกย่องผลงาน', 'Our team leader gave full credit to the interns for designing the mobile interface.', 'หัวหน้าทีมของเรายกความดีความชอบทั้งหมดให้กลุ่มนักศึกษาฝึกงานสำหรับการออกแบบหน้าจอมือถือ', 'n', 'ระบบสินเชื่อเงินเชื่อ หรือหน่วยกิตสะสมเพื่อจบการศึกษา', 'You need to complete at least thirty credits of core subjects before taking the seminar.', 'คุณต้องเรียนวิชาบังคับให้ครบอย่างน้อยสามสิบหน่วยกิตก่อนจะลงเรียนวิชาสัมมนา'],
    ['charge', 'n/v', 'A2–B2', 'polysemy', 'คิดราคาค่าบริการ (v.); ค่าธรรมเนียมบริการ (n. free of charge / service charge); ความรับผิดชอบดูแล (in charge of); ชาร์จแบตเตอรี่ (v.); ตั้งข้อหาทางกฎหมาย (v.)', '3 บริบทที่ต้องแยกให้ไว: (1) in charge of = รับผิดชอบดูแล/เป็นหัวหน้าคุมงาน (2) free of charge = ฟรีไม่มีค่าใช้จ่าย (3) charge someone with a crime = ตั้งข้อหาว่ากระทำผิด', ['in charge of', 'free of charge', 'service charge'], 'n', 'หน้าที่ความรับผิดชอบในการดูแลควบคุมงาน (in charge of) หรือค่าบริการ', 'Who is in charge of setting up the sound system for tomorrow’s assembly?', 'ใครเป็นคนรับผิดชอบดูแลการติดตั้งระบบเครื่องเสียงสำหรับงานประชุมรวมวันพรุ่งนี้', 'v', 'เรียกเก็บค่าบริการหรือเติมประจุไฟฟ้าเข้าแบตเตอรี่', 'The museum does not charge an admission fee on the first Sunday of each month.', 'พิพิธภัณฑ์ไม่เรียกเก็บค่าธรรมเนียมเข้าชมในวันอาทิตย์แรกของแต่ละเดือน'],
    ['balance', 'n/v', 'A2–B2', 'polysemy', 'ความสมดุล / การทรงตัว (n.); ยอดเงินคงเหลือในบัญชี (account balance); ถ่วงดุลหรือจัดสรรให้สมดุลกัน (v.); เมื่อชั่งน้ำหนักดูในภาพรวมแล้ว (on balance)', 'คำที่มักแปลพลาดใน Reading & Listening: account balance = ยอดเงินคงเหลือในบัญชี (ไม่ใช่ความสมดุล!) และสำนวน on balance = เมื่อชั่งน้ำหนักข้อดีข้อเสียทั้งหมดดูแล้ว', ['account balance', 'on balance', 'work-life balance'], 'n', 'ยอดเงินคงเหลือในบัญชีธนาคาร หรือความสมดุลในการใช้ชีวิต', 'You can check your remaining card balance at any ticket kiosk in the station.', 'คุณสามารถตรวจสอบยอดเงินคงเหลือในบัตรได้ที่ตู้จำหน่ายตั๋วอัตโนมัติทุกตู้ในสถานี', 'v', 'จัดสรรเวลาหรืองบประมาณสองด้านให้สมดุลกัน (หรือสำนวน on balance)', 'On balance, the new hybrid timetable saves students both travel time and transport costs.', 'เมื่อชั่งน้ำหนักดูโดยรวมแล้ว ตารางเรียนแบบผสมผสานใหม่ช่วยประหยัดทั้งเวลาเดินทางและค่าเดินทางของนักเรียน'],
    ['capital', 'n/adj', 'A2–B2', 'polysemy', 'เมืองหลวง (capital city); เงินทุนในการทำธุรกิจ (n.); ตัวอักษรพิมพ์ใหญ่ (capital letter); สำคัญยิ่งหรือร้ายแรงมาก (adj.)', 'ในบทอ่านธุรกิจและการตลาด working capital / raise capital แปลว่า “เงินทุนหมุนเวียน / ระดมเงินทุน” ไม่ได้แปลว่าเมืองหลวง!', ['raise capital', 'capital letter', 'capital city'], 'n', 'เงินทุนสำหรับการเริ่มต้นหรือขยายกิจการ (หรือเมืองหลวง / ตัวพิมพ์ใหญ่)', 'The young founders raised enough capital from local investors to open their first bakery.', 'ผู้ก่อตั้งรุ่นใหม่ระดมเงินทุนจากนักลงทุนในท้องถิ่นได้เพียงพอที่จะเปิดร้านเบเกอรี่สาขาแรก', 'n', 'ตัวอักษรพิมพ์ใหญ่ในภาษาอังกฤษ หรือเมืองศูนย์กลางการปกครอง', 'Please print your full name in capital letters at the top of the answer sheet.', 'กรุณาเขียนชื่อ-นามสกุลเต็มของคุณด้วยตัวอักษรพิมพ์ใหญ่ที่ด้านบนของกระดาษคำตอบ'],
    ['share', 'v/n', 'A1–B2', 'polysemy', 'แบ่งปันหรือใช้ร่วมกัน (v.); ส่วนแบ่งหน้าที่หรือโควตา (do one’s share); หุ้นในตลาดหลักทรัพย์ (n. shares พหูพจน์); ส่วนแบ่งการตลาด (market share)', 'นอกจากแปลว่า “แชร์/แบ่งปัน” เมื่อเป็นคำนามในข่าวเศรษฐกิจ shares = หุ้นของบริษัท, market share = ส่วนแบ่งการตลาด และ do your fair share = ทำหน้าที่ในส่วนของตัวเองให้เต็มที่', ['do your fair share', 'market share', 'share a room'], 'n', 'ส่วนแบ่งความรับผิดชอบ หรือหุ้นและส่วนแบ่งการตลาดของบริษัท', 'If every group member does their fair share of the research, we will finish by Friday.', 'หากสมาชิกในกลุ่มทุกคนทำหน้าที่ค้นคว้าในส่วนของตนเองอย่างเต็มที่ เราจะทำงานเสร็จภายในวันศุกร์', 'v', 'แบ่งปันข้อมูล ความคิดเห็น หรือใช้สิ่งของร่วมกับผู้อื่น', 'Two exchange students offered to share their notes with classmates who missed the lecture.', 'นักเรียนแลกเปลี่ยนสองคนเสนอแบ่งปันสมุดจดเลกเชอร์ให้เพื่อนร่วมชั้นที่ไม่ได้เข้าฟังการบรรยาย'],
    ['branch', 'n/v', 'A2–B1', 'polysemy', 'กิ่งไม้ (n.); สาขาของร้านค้า/ธนาคาร หรือแขนงวิชาความรู้ (n.); แตกกิ่งก้านหรือขยายสายธุรกิจใหม่ (v. branch out into)', 'จำกริยาวลี branch out (into + N) ที่ออกสอบบ่อย แปลว่า “ขยายกิจการหรือลองทำสิ่งใหม่ที่ต่างจากเดิม” เช่น The bookstore branched out into hosting weekend workshops', ['branch office', 'branch out into', 'tree branches'], 'n', 'สาขาของธนาคาร ร้านค้า หรือแขนงย่อยของศาสตร์ความรู้', 'The bank opened a new branch right opposite the university main gate.', 'ธนาคารเปิดสาขาใหม่ตรงข้ามกับประตูหลักของมหาวิทยาลัยพอดี', 'v', 'ขยายขอบเขตงานหรือธุรกิจไปยังด้านใหม่ๆ (branch out into)', 'After selling homemade jam for three years, she branched out into baking sourdough bread.', 'หลังจากขายแยมโฮมเมดมาสามปี เธอก็ขยายไลน์สินค้าไปสู่การอบขนมปังซาวร์โดว์'],
    ['firm', 'n/adj/adv', 'B1–B2', 'polysemy', 'บริษัทหรือห้างหุ้นส่วน (n. เช่น law firm, accounting firm); แน่นหนา / มั่นคงแน่วแน่ / เข้มงวดเด็ดขาด (adj.); ยืนหยัดมั่นคง (stand firm)', 'ผู้เรียน A2–B1 มักคุ้นแค่ adj. แปลว่า “แน่น/มั่นคง” แต่ในข้อสอบ TGAT1 มักออกเป็นคำนาม a firm แปลว่า “บริษัท” (= a company) โดยเฉพาะบริษัทที่ปรึกษา กฎหมาย หรือสถาปัตยกรรม', ['law firm', 'stand firm', 'a firm grip'], 'n', 'บริษัทหรือสำนักงานธุรกิจบริการ (เช่น บริษัทกฎหมาย บริษัทที่ปรึกษา)', 'She accepted an internship at an architecture firm in central Bangkok.', 'เธอตอบรับการฝึกงานที่บริษัทสถาปัตยกรรมแห่งหนึ่งในใจกลางกรุงเทพฯ', 'adj', 'มั่นคง แน่วแน่ไม่เปลี่ยนใจง่ายๆ หรือเข้มงวดชัดเจน', 'We still do not have a firm date for the exhibition opening, so wait before printing posters.', 'เรายังไม่มีกำหนดวันที่แน่นอนตายตัวสำหรับวันเปิดนิทรรศการ ดังนั้นให้รอก่อนอย่าเพิ่งพิมพ์โปสเตอร์'],
    ['measure', 'v/n', 'A2–B2', 'polysemy', 'วัดขนาดหรือวัดปริมาณ (v.); มาตรการในการแก้ปัญหา (n. มักใช้พหูพจน์ take measures to + V1); ในระดับหนึ่ง (in some measure)', 'ในพาร์ต Reading คำว่า safety measures / emergency measures / take strict measures to... แปลว่า “มาตรการ...” ไม่ได้แปลว่าตลับเมตรหรือการวัดขนาด!', ['take measures to', 'safety measures', 'beyond measure'], 'n', 'มาตรการหรือแนวทางปฏิบัติเพื่อป้องกันหรือแก้ไขปัญหา (มักใช้รูปพหูพจน์ measures)', 'The city council introduced new traffic-calming measures near primary schools.', 'สภาเมืองนำมาตรการชะลอความเร็วจราจรชุดใหม่มาใช้บริเวณใกล้โรงเรียนประถมศึกษา', 'v', 'วัดขนาด วัดระยะทาง หรือประเมินผลสัมฤทธิ์', 'It is difficult to measure creativity using only a standard multiple-choice test.', 'เป็นเรื่องยากที่จะวัดความคิดสร้างสรรค์โดยใช้เพียงข้อสอบปรนัยมาตรฐานอย่างเดียว'],
    ['step', 'n/v', 'A1–B1', 'polysemy', 'ก้าวเดิน / ขั้นบันได (n.); ขั้นตอนหรือมาตรการดำเนินการ (take steps to + V1); ก้าวเข้ามาช่วยแก้ปัญหา (step in); ก้าวลงจากตำแหน่ง (step down)', 'กริยาวลีตระกูล step ที่ออกสอบบ่อย: step in = ยื่นมือเข้ามาช่วยจัดการ · step down = ลาออกหรือก้าวลงจากตำแหน่ง · step up = เร่งเพิ่มระดับความเข้มข้น · take steps to = ดำเนินขั้นตอนเพื่อ...', ['take steps to', 'step down from', 'step in to help'], 'n', 'ขั้นตอนการดำเนินงาน หรือขั้นบันได (Watch your step! = ระวังก้าวพลาด)', 'The school has taken practical steps to reduce food waste in the cafeteria.', 'ทางโรงเรียนได้ดำเนินขั้นตอนที่ทำได้จริงเพื่อลดขยะอาหารในโรงอาหาร', 'v', 'ก้าวเข้ามาแทรกแซงช่วยเหลือ (step in) หรือก้าวลงจากตำแหน่ง (step down)', 'After ten years as club president, Mr. Somchai decided to step down this December.', 'หลังจากดำรงตำแหน่งประธานชมรมมาสิบปี คุณสมชายตัดสินใจก้าวลงจากตำแหน่งในเดือนธันวาคมนี้'],
    ['claim', 'v/n', 'B1–B2', 'polysemy', 'อ้างว่า / กล่าวอ้างโดยอาจยังไม่มีข้อพิสูจน์ (v./n.); เรียกร้องสิทธิ์หรือขอรับเงินชดเชยประกัน (v./n.); ขอรับสัมภาระคืน (baggage claim)', 'ใน Reading Comprehension ถ้าโจทย์ใช้คำว่า “claim” มักสื่อว่า “เป็นข้อกล่าวอ้างของผู้พูด” (ซึ่งต้องตรวจหลักฐานต่อ) และในสนามบิน baggage claim = จุดรับกระเป๋าสัมภาระ', ['baggage claim', 'claim compensation', 'claim to have done'], 'v', 'กล่าวอ้างข้อเท็จจริง หรือยื่นขอรับสิทธิ์/สิ่งของที่ตนเป็นเจ้าของ', 'If nobody claims the lost umbrella by Friday, it will be donated to the charity shop.', 'หากไม่มีใครมาติดต่อขอรับร่มที่หายไปคืนภายในวันศุกร์ ร่มจะถูกนำไปบริจาคให้ร้านการกุศล', 'n', 'ข้อกล่าวอ้าง หรือการยื่นขอรับเงินชดเชยตามสิทธิ์ประกันภัย', 'Passengers can submit a claim online if their luggage is damaged during the flight.', 'ผู้โดยสารสามารถยื่นคำร้องขอรับค่าชดเชยทางออนไลน์ได้หากกระเป๋าสัมภาระเสียหายระหว่างเที่ยวบิน'],
    ['yield', 'v/n', 'B1–B2', 'polysemy', 'ให้ผลผลิต / ก่อให้เกิดผลลัพธ์หรือผลตอบแทน (v.); ปริมาณผลผลิตเกษตรหรือผลตอบแทนการลงทุน (n.); ยอมจำนนหรือหยุดให้ทางรถคันอื่นก่อน (v. yield to)', '3 ความหมายที่ออกสอบ Reading ครบทุกสาย: (1) เกษตร/วิจัย: yield positive results / crop yields = ให้ผลลัพธ์ / ปริมาณผลผลิต (2) จราจร: Yield to pedestrians = ให้ทางแก่คนเดินเท้า (3) ยอมแพ้/คล้อยตามแรงกดดัน', ['yield results', 'crop yield', 'yield to traffic'], 'v', 'ก่อให้เกิดผลลัพธ์ ข้อมูล หรือผลผลิตตามที่คาดหวัง (= produce)', 'The archaeological dig yielded several bronze tools dating back two thousand years.', 'การขุดค้นทางโบราณคดีทำให้ได้พบเครื่องมือสำริดหลายชิ้นที่มีอายุย้อนไปถึงสองพันปี', 'n', 'ปริมาณผลผลิตทางการเกษตร หรืออัตราผลตอบแทนจากการลงทุน', 'Drought-resistant rice varieties helped farmers maintain a steady crop yield.', 'สายพันธุ์ข้าวที่ทนแล้งช่วยให้เกษตรกรรักษาระดับปริมาณผลผลิตให้คงที่ได้'],

    // Group 2: Confusable Verb Twins & Adjective/Adverb Nuance Pairs
    ['lie', 'v/n', 'A2–B2', 'nuance', 'โกหก (lie – lied – lied); นอนเอนกายลง หรือตั้งอยู่ ณ สถานที่ (lie – lay – lain · กริยาไม่มีกรรมตามหลัง!)', 'คู่ปราบเซียนอันดับ 1 ของไวยากรณ์ TGAT1! แยกการผัน 3 รูปให้แม่น: (1) โกหก = lie – lied – lied (2) นอนลง/ตั้งอยู่ (ไม่มีกรรม) = lie – lay – lain (กำลังนอน = lying) (3) วางสิ่งของลง (มีกรรม) = lay – laid – laid', ['lie down to rest', 'tell a lie', 'the town lies near'], 'v', 'นอนเอนตัวลงพัก หรือตั้งอยู่ในทำเลที่ตั้ง (ผันเป็น lie – lay – lain ไม่มีกรรมตามหลัง)', 'The ancient temple lies in a quiet valley surrounded by misty hills.', 'วัดโบราณแห่งนี้ตั้งอยู่ในหุบเขาอันเงียบสงบที่รายล้อมด้วยเนินเขาสายหมอก', 'v', 'พูดโกหกไม่เป็นความจริง (ผันเป็น lie – lied – lied)', 'You can trust her completely—she would never lie to her teammates.', 'คุณสามารถไว้ใจเธอได้อย่างเต็มที่ เธอจะไม่มีวันพูดโกหกกับเพื่อนร่วมทีมของเธอ'],
    ['lay', 'v', 'A2–B2', 'nuance', 'วางสิ่งของลงบนพื้นผิว (lay – laid – laid · ต้องมีกรรมตามหลังเสมอ!); ออกไข่ (lay eggs); จัดโต๊ะอาหาร (lay the table); เลิกจ้าง (lay off)', 'จำง่ายๆ: lay (วาง) ต้องมี “สิ่งของ (กรรม)” ตามหลังเสมอ เช่น lay the baby on the bed / lay the groundwork (วางรากฐาน) ผันเป็น lay – laid – laid – laying', ['lay the table', 'lay the foundation', 'lay off workers'], 'v', 'วางสิ่งของลง หรือวางรากฐานเตรียมการ (ต้องมีกรรมตามหลังเสมอ ผันเป็น lay – laid – laid)', 'Please lay your exam booklet flat on the desk when the bell rings.', 'กรุณาวางสมุดข้อสอบของคุณราบลงบนโต๊ะเมื่อเสียงกริ่งดังขึ้น', 'v', 'จัดเตรียมโต๊ะอาหาร (lay the table) หรือวางไข่ (lay eggs)', 'Sea turtles return to the exact same beach at night to lay their eggs in the sand.', 'เต่าทะเลจะว่ายกลับมาที่ชายหาดเดิมในเวลากลางคืนเพื่อวางไข่ในผืนทราย'],
    ['rise', 'v/n', 'A2–B1', 'nuance', 'เพิ่มสูงขึ้นเอง / ลุกขึ้น / ดวงอาทิตย์ขึ้น (rise – rose – risen · กริยาไม่มีกรรมตามหลัง!); การปรับเพิ่มสูงขึ้น (n. on the rise)', 'เทียบคู่แฝด rise vs raise: rise เป็นกริยาอกรรม (Intransitive — ไม่มีกรรมตามหลัง) เช่น Prices rose / The sun rises / Sea levels are rising และสำนวน on the rise = กำลังมีแนวโน้มเพิ่มสูงขึ้น', ['on the rise', 'rise sharply', 'give rise to'], 'v', 'เพิ่มระดับสูงขึ้นเองโดยไม่มีกรรมตามหลัง (ผันเป็น rise – rose – risen)', 'Demand for electric bicycles has risen steadily over the past two years.', 'ความต้องการรถจักรยานไฟฟ้าเพิ่มสูงขึ้นอย่างต่อเนื่องตลอดช่วงสองปีที่ผ่านมา', 'n', 'การเพิ่มขึ้นของจำนวนหรือระดับ (และสำนวน give rise to = ก่อให้เกิด...)', 'Poor ventilation in the old building gave rise to complaints from office workers.', 'การระบายอากาศที่ไม่ดีในอาคารเก่าก่อให้เกิดข้อร้องเรียนจากพนักงานออฟฟิศ'],
    ['raise', 'v/n', 'A2–B1', 'nuance', 'ยกขึ้น / ปรับเพิ่มให้สูงขึ้น / ระดมเงินทุน / หยิบยกคำถาม / เลี้ยงดูลูกหรือสัตว์ (raise – raised – raised · ต้องมีกรรมตามหลังเสมอ!)', 'raise เป็นกริยาสกรรม (Transitive — ต้องมีกรรมมารับข้างหลังเสมอ!) และจำ 4 Collocations ที่ออกสอบบ่อย: raise your hand (ยกมือ), raise funds/money (ระดมทุน), raise a question/issue (หยิบยกประเด็นคำถาม), raise awareness (สร้างความตระหนักรู้)', ['raise awareness', 'raise funds for', 'raise a question'], 'v', 'ปรับเพิ่ม ยกขึ้น ระดมทุน หรือสร้างความตระหนักรู้ (ต้องมีกรรมตามหลังเสมอ)', 'The student concert raised over fifty thousand baht for rural school libraries.', 'คอนเสิร์ตของนักเรียนระดมเงินทุนได้กว่าห้าหมื่นบาทเพื่อห้องสมุดโรงเรียนในชนบท', 'v', 'หยิบยกคำถามหรือประเด็นสำคัญขึ้นมาอภิปรายในที่ประชุม', 'Several parents raised important questions about school bus safety routes.', 'ผู้ปกครองหลายท่านหยิบยกคำถามสำคัญเกี่ยวกับเส้นทางความปลอดภัยของรถโรงเรียนขึ้นมาพูดคุย'],
    ['arise', 'v', 'B1–B2', 'nuance', 'เกิดขึ้น / ปรากฏขึ้น (ใช้กับนามธรรม เช่น ปัญหา โอกาส ความขัดแย้ง · arise – arose – arisen ไม่มีกรรมตามหลัง และมักใช้คู่กับ arise from = เกิดจากสาเหตุ...)', 'ใน TGAT1 Text Completion มักเอา arise / rise / raise / arouse มาเป็นตัวเลือก A/B/C/D คู่กัน! ถ้าประธานเป็นปัญหา โอกาส หรือสถานการณ์ (a problem/opportunity/situation arises) หรือตามด้วยบุพบท from (arise from...) ต้องเลือก arise เสมอ!', ['arise from', 'if the need arises', 'problems arise'], 'v', 'เกิดขึ้นหรือปรากฏขึ้น (ใช้กับปัญหา โอกาส หรือความจำเป็น ไม่มีกรรมตามหลัง)', 'Should any technical problems arise during the online test, raise your hand immediately.', 'หากมีปัญหาทางเทคนิคใดๆ เกิดขึ้นระหว่างการสอบออนไลน์ ให้ยกมือแจ้งทันที', 'v', 'มีสาเหตุเกิดมาจาก... (โครงสร้างบังคับ arise from + คำนาม)', 'Most misunderstandings in group projects arise from a lack of clear communication.', 'ความเข้าใจผิดส่วนใหญ่ในการทำงานกลุ่มเกิดจากการขาดการสื่อสารที่ชัดเจน'],
    ['borrow', 'v', 'A1–A2', 'nuance', 'ขอยืมของจากคนอื่นเข้ามาหาตัวเรา (borrow + สิ่งของ + from + คน · ห้ามใช้ borrow someone something!)', 'แยกทิศทาง borrow vs lend ให้ขาด: borrow = ยืมเข้าหาตัวเรา (คู่กับ from เช่น borrow a pen from a friend) · lend = ให้คนอื่นยืมออกไป (คู่กับ to หรือ lend + คน + สิ่งของ)', ['borrow from the library', 'borrow a charger', 'borrowed time'], 'v', 'ขอยืมสิ่งของจากผู้อื่นมาใช้ชั่วคราว (ใช้คู่กับบุพบท from)', 'Students may borrow up to five reference books from the main library at a time.', 'นักศึกษาสามารถขอยืมหนังสืออ้างอิงจากห้องสมุดกลางได้ครั้งละไม่เกินห้าเล่ม', 'v', 'นำแนวคิดหรือคำศัพท์จากอีกภาษาหรืออีกศาสตร์มาประยุกต์ใช้', 'Modern English has borrowed many culinary words directly from French and Italian.', 'ภาษาอังกฤษสมัยใหม่ได้ยืมคำศัพท์ด้านอาหารจำนวนมากมาโดยตรงจากภาษาฝรั่งเศสและอิตาลี'],
    ['lend', 'v', 'A1–B1', 'nuance', 'ให้ผู้อื่นยืมออกไป (lend – lent – lent · โครงสร้าง lend + คน + ของ หรือ lend + ของ + to + คน); ให้ความช่วยเหลือ (lend a hand)', 'ในพาร์ต Speaking ชอบออกสำนวน Could you lend me a hand? แปลว่า “ช่วยฉันหน่อยได้ไหม” (= help me) และจำรูปอดีต lent (ไม่ใช่ lended!)', ['lend a hand', 'lend to a friend', 'lend support to'], 'v', 'ให้ผู้อื่นยืมสิ่งของออกไปใช้ชั่วคราว (ผันเป็น lend – lent – lent)', 'My roommate kindly lent me her spare umbrella before I walked to the station.', 'รูมเมตของฉันใจดีให้ฉันยืมร่มสำรองของเธอก่อนที่ฉันจะเดินไปที่สถานี', 'v', 'ยื่นมือเข้าช่วยเหลือในยามที่คนอื่นต้องการ (ในสำนวน lend a hand)', 'Several neighbours came over to lend a hand with moving the heavy bookshelves.', 'เพื่อนบ้านหลายคนแวะมาช่วยยกชั้นวางหนังสือหนักๆ ด้วยกัน'],
    ['bring', 'v', 'A1–B1', 'nuance', 'นำมา / พามาเข้าหาจุดที่ผู้พูดหรือผู้ฟังอยู่; ก่อให้เกิดการเปลี่ยนแปลง (bring about); หยิบยกเรื่องขึ้นพูดหรือเลี้ยงดู (bring up)', 'แยกทิศทาง bring vs take: bring = นำเข้ามาหาจุดที่กำลังพูดถึง (Please bring your ID card to the exam room) · take = นำออกไปจากจุดนั้น · และจำ Phrasal Verb ยอดฮิต bring about = ก่อให้เกิด (= cause)', ['bring about change', 'bring up a topic', 'bring your own bag'], 'v', 'นำสิ่งของหรือพาบุคคลมายังสถานที่ที่ผู้พูดหรือกิจกรรมตั้งอยู่', 'All candidates must bring two HB pencils and an eraser into the examination hall.', 'ผู้เข้าสอบทุกคนต้องนำดินสอ 2B สองแท่งและยางลบเข้ามาในห้องสอบด้วย', 'v', 'ก่อให้เกิดผลลัพธ์หรือการเปลี่ยนแปลงครั้งสำคัญ (ในกริยาวลี bring about)', 'High-speed internet has brought about major changes in how rural schools access lessons.', 'อินเทอร์เน็ตความเร็วสูงได้ก่อให้เกิดการเปลี่ยนแปลงครั้งใหญ่ในวิธีที่โรงเรียนชนบทเข้าถึงบทเรียน'],
    ['remind', 'v', 'A2–B1', 'nuance', 'เตือนความจำให้คนอื่นไม่ลืม (remind + คน + to V1 / remind + คน + that...); ทำให้หวนนึกถึง... (remind + คน + of + N)', 'ห้ามสลับกับ remember! ตัวเราจำได้เองใช้ remember แต่ถ้า “สิ่งใดหรือใครเป็นตัวกระตุ้นเตือนให้เรานึกออก” ต้องใช้ remind + คน + to V1 (เตือนให้ทำ) หรือ remind + คน + of + คำนาม (ทำให้หวนนึกถึงคล้ายกับ...)', ['remind someone to do', 'remind me of', 'a gentle reminder'], 'v', 'เตือนความจำให้ผู้อื่นทำสิ่งใดเพื่อไม่ให้ลืม (remind + คน + to V1)', 'Please remind me to lock the balcony window before we leave for class.', 'ช่วยเตือนฉันให้ล็อกหน้าต่างระเบียงด้วยนะก่อนที่เราจะออกไปเรียน', 'v', 'มีลักษณะคล้ายจนทำให้หวนนึกถึงบุคคลหรือสถานที่ในอดีต (remind + คน + of + N)', 'The quiet canal beside this café reminds me of my grandmother’s hometown.', 'คลองเงียบๆ ข้างร้านกาแฟแห่งนี้ทำให้ฉันหวนนึกถึงบ้านเกิดของคุณยาย'],
    ['remember', 'v', 'A1–B1', 'nuance', 'จำได้เองในหัว; ไม่ลืมที่จะทำ (remember + to V1 = ยังไม่ได้ทำ นึกขึ้นได้เลยจะทำ); จำได้ว่าเคยทำไปแล้วในอดีต (remember + V-ing = ทำไปแล้วและจำภาพได้)', 'คู่โครงสร้างที่ออกสอบ Grammar ทุกปี: remember + to V1 = จำได้ว่าจะต้องทำ (ภารกิจข้างหน้า เช่น Remember to turn off the gas) · remember + V-ing = จำเหตุการณ์ในอดีตได้ว่าเคยทำไปแล้ว (I remember locking the door = จำได้ว่าล็อกไปแล้ว)', ['remember to do', 'remember doing', 'as far as I remember'], 'v', 'ไม่ลืมที่จะทำหน้าที่หรือสิ่งที่ต้องทำต่อไป (ตามด้วย to + V1)', 'Remember to back up your presentation slides on a USB drive before tomorrow morning.', 'อย่าลืมสำรองไฟล์สไลด์นำเสนอของคุณลงในแฟลชไดรฟ์ก่อนเช้าวันพรุ่งนี้', 'v', 'จดจำภาพเหตุการณ์ที่ตนเองเคยทำไปแล้วในอดีตได้ (ตามด้วย V-ing)', 'I clearly remember putting my house keys in my jacket pocket this morning.', 'ฉันจำได้อย่างชัดเจนเลยว่าเมื่อเช้าใส่กุญแจบ้านไว้ในกระเป๋าเสื้อแจ็กเก็ตแล้ว'],
    ['forget', 'v', 'A1–B1', 'nuance', 'ลืมที่จะทำ (forget + to V1 = เลยยังไม่ได้ทำสิ่งนั้น); ลืมไปแล้วว่าเคยทำในอดีต (forget + V-ing = เคยทำแล้วแต่ลืมความทรงจำนั้นไป)', 'เหมือนกับ remember เลย: forget + to V1 = ลืมทำ (เช่น He forgot to attach the file = เขาเลยไม่ได้แนบไฟล์ไป) · forget + V-ing = ลืมเหตุการณ์ที่เคยเกิดขึ้นในอดีต (I’ll never forget visiting Chiang Mai = จะไม่ลืมความทรงจำที่เคยไปเชียงใหม่เลย)', ['forget to attach', 'never forget visiting', 'forget about it'], 'v', 'ลืมทำสิ่งที่ควรต้องทำ ส่งผลให้ยังไม่ได้ทำสิ่งนั้น (ตามด้วย to + V1)', 'She was in such a hurry that she forgot to attach the PDF file to her email.', 'เธอรีบมากจนลืมแนบไฟล์ PDF ไปกับอีเมลของเธอ', 'v', 'ลืมความทรงจำเกี่ยวกับสิ่งที่เคยทำมาแล้วในอดีต (ตามด้วย V-ing)', 'I will never forget winning our school’s first robotics competition together.', 'ฉันจะไม่มีวันลืมความทรงจำที่พวกเราเคยชนะการแข่งขันหุ่นยนต์ครั้งแรกของโรงเรียนด้วยกันเลย'],
    ['say', 'v/n', 'A1–B1', 'nuance', 'พูดข้อความ (say + that... / say something to someone · ห้ามใช้ say someone!); ป้าย/นาฬิกา/บทความระบุว่า...; มีสิทธิ์ออกเสียงตัดสินใจ (have a say in)', 'แยก say vs tell: say ไม่ตามด้วย “คน” ตรงๆ (ต้องเป็น say to me หรือ say that...) ต่างจาก tell ที่ต้องมี “คน” ตามหลัง (tell me that...) และจำสำนวน have a say in = มีส่วนร่วมออกความเห็นตัดสินใจ', ['have a say in', 'that is to say', 'goes without saying'], 'v', 'กล่าวข้อความ หรือระบุข้อมูลบนป้ายประกาศ/เอกสาร (ไม่มีบุคคลเป็นกรรมตรงตามหลังทันที)', 'The weather forecast says that heavy rain will continue along the eastern coast.', 'พยากรณ์อากาศระบุว่าฝนตกหนักจะยังคงตกต่อเนื่องตามแนวชายฝั่งตะวันออก', 'n', 'สิทธิ์ในการออกความคิดเห็นหรือร่วมตัดสินใจ (ในสำนวน have a say in)', 'Students should have a say in choosing which clubs receive extra funding.', 'นักเรียนควรมีสิทธิ์ร่วมออกความเห็นในการเลือกว่าชมรมใดจะได้รับเงินสนับสนุนเพิ่มเติม'],
    ['tell', 'v', 'A1–B1', 'nuance', 'บอกเล่าให้คนอื่นฟัง (tell + คน + that / tell + คน + to V1); แยกแยะความแตกต่างออก (tell the difference / tell A from B); เล่าเรื่องหรือโกหก (tell a story / tell a lie)', 'นอกจากแปลว่า “บอก” (ซึ่งต้องมีคนมารับข้างหลังเสมอ เช่น tell her the news) ในข้อสอบชอบออกความหมาย “แยกแยะออก / ดูออก” เช่น Can you tell the difference between these two samples? หรือ tell A apart from B', ['tell the difference', 'tell someone to do', 'as far as I can tell'], 'v', 'บอกแจ้งข้อมูลแก่บุคคล หรือสั่งให้ทำ (โครงสร้าง tell + คน + N / to V1)', 'The librarian told us to move our group discussion to the second-floor study room.', 'บรรณารักษ์บอกให้พวกเราย้ายการคุยงานกลุ่มไปยังห้องค้นคว้าบนชั้นสอง', 'v', 'แยกแยะความแตกต่างหรือสังเกตเห็นความจริงได้ (tell the difference / tell A from B)', 'It is hard to tell the twins apart unless you listen closely to their voices.', 'เป็นเรื่องยากที่จะแยกแยะฝาแฝดคู่นี้ออกจากกันเว้นแต่คุณจะตั้งใจฟังเสียงของพวกเขาดีๆ'],
    ['hear', 'v', 'A1–B1', 'nuance', 'ได้ยินเสียงเข้าหู; ได้รับข่าวคราวติดต่อจากใคร (hear from + คน); เคยได้ยินชื่อหรือเรื่องราวของสิ่งนั้นมาก่อน (hear of / hear about)', 'แยกกริยาวลีคู่แฝดที่ออกสอบ Speaking บ่อยมาก: hear from someone = ได้รับการติดต่อ/จดหมาย/ข้อความจากคนนั้น (I look forward to hearing from you) · hear of something = เคยได้ยินชื่อสิ่งนั้นมาก่อน', ['hear from you', 'never heard of it', 'hear about the news'], 'v', 'ได้รับการติดต่อหรือข่าวคราวจากบุคคลอื่น (ในสำนวน hear from + คน)', 'We have not heard from the printing shop since Monday, so let’s give them a call.', 'พวกเรายังไม่ได้รับการติดต่อจากร้านโรงพิมพ์เลยตั้งแต่วันจันทร์ ดังนั้นโทรไปหาพวกเขากันเถอะ', 'v', 'เคยได้ยินชื่อหรือรู้จักการมีอยู่ของสิ่งนั้นมาก่อน (ในสำนวน hear of)', 'Have you ever heard of the community book-sharing cabin near the station?', 'คุณเคยได้ยินชื่อกระท่อมแบ่งปันหนังสือของชุมชนแถวสถานีรถไฟมาก่อนไหม'],
    ['win', 'v/n', 'A1–B1', 'nuance', 'ชนะการแข่งขัน / ได้รับรางวัล เหรียญ หรือสัญญา (win – won – won · กรรมข้างหลังต้องเป็น “เกม/รางวัล” ห้ามเป็นชื่อคู่แข่ง!)', 'จุดดักทาง win vs beat: หลัง win ต้องเป็น “การแข่งขัน รางวัล หรือการเลือกตั้ง” (win the match / win a prize / win a scholarship) ห้ามใส่ชื่อทีมคู่แข่งหลัง win เด็ดขาด! ถ้าจะบอกว่าชนะทีมคู่แข่ง ต้องใช้ beat + คู่แข่ง', ['win a scholarship', 'win first prize', 'win-win situation'], 'v', 'คว้าชัยชนะในการแข่งขันหรือได้รับรางวัล/ทุนการศึกษา (กรรมคือรางวัลหรือการแข่งขัน)', 'Her documentary photography project won first prize at the national youth exhibition.', 'โปรเจกต์ภาพถ่ายสารคดีของเธอคว้ารางวัลชนะเลิศอันดับหนึ่งในงานนิทรรศการเยาวชนแห่งชาติ', 'n', 'ชัยชนะ หรือสถานการณ์ที่ได้ประโยชน์กันทั้งสองฝ่าย (win-win situation)', 'Allowing shops to reuse glass bottles is a win-win situation for both buyers and sellers.', 'การอนุญาตให้ร้านค้านำขวดแก้วกลับมาใช้ซ้ำได้เป็นสถานการณ์ที่ได้ประโยชน์ร่วมกันทั้งผู้ซื้อและผู้ขาย'],
    ['earn', 'v', 'A2–B1', 'nuance', 'หาเงินได้จากการทำงานหรือการลงทุน (earn a living / earn a salary); สมควรได้รับความเคารพหรือชื่อเสียงจากความทุ่มเท (earn respect / earn a reputation)', 'ต่างจาก win (ที่ได้จากการแข่งหรือเสี่ยงโชค) และ gain (ที่เพิ่มขึ้นเป็นน้ำหนัก/ความเร็ว/ประสบการณ์): earn ใช้กับ “รายได้ ค่าตอบแทน หรือการยอมรับที่ได้มาจากน้ำพักน้ำแรง”', ['earn a living', 'earn respect', 'earn a degree'], 'v', 'ได้รับค่าตอบแทนเป็นเงินเดือนหรือรายได้จากการทำงาน (earn a living)', 'Many university students tutor high school pupils on weekends to earn extra pocket money.', 'นักศึกษามหาวิทยาลัยจำนวนมากสอนพิเศษนักเรียนมัธยมในวันหยุดสุดสัปดาห์เพื่อหารายได้เสริมเป็นค่าขนม', 'v', 'ได้รับความไว้วางใจหรือชื่อเสียงที่ดีจากการกระทำที่ทุ่มเท', 'The repair shop earned a strong reputation for honest pricing and quick service.', 'ร้านซ่อมแห่งนี้ได้รับชื่อเสียงที่มั่นคงในเรื่องการคิดราคาที่ซื่อสัตย์และบริการที่รวดเร็ว'],
    ['gain', 'v/n', 'A2–B2', 'nuance', 'ได้รับเพิ่มขึ้น (ใช้กับประสบการณ์ ความรู้ ความเร็ว น้ำหนัก หรือการเข้าถึง · gain experience / gain access to); กำไรหรือผลประโยชน์ที่เพิ่มขึ้น (n.)', 'Collocations ประจำข้อสอบ TGAT1: gain experience (ได้รับประสบการณ์), gain popularity (ได้รับความนิยมเพิ่มขึ้น), gain access to (ได้รับสิทธิ์เข้าถึง), gain weight (น้ำหนักขึ้น)', ['gain experience', 'gain access to', 'gain popularity'], 'v', 'ได้รับทักษะ ประสบการณ์ ความนิยม หรือสิทธิ์การเข้าถึงเพิ่มขึ้น', 'Interning at a local newspaper helps journalism students gain practical reporting experience.', 'การฝึกงานที่หนังสือพิมพ์ท้องถิ่นช่วยให้นักศึกษาวารสารศาสตร์ได้รับประสบการณ์การทำข่าวจริง', 'n', 'ผลประโยชน์ ความก้าวหน้า หรือส่วนที่เพิ่มขึ้น', 'Regular sleep brings long-term gains in both memory retention and mood.', 'การนอนหลับอย่างสม่ำเสมอช่วยสร้างผลดีระยะยาวทั้งในด้านความจำและอารมณ์'],
    ['spend', 'v', 'A1–B1', 'nuance', 'ใช้จ่ายเงินหรือใช้เวลา (spend – spent – spent · โครงสร้างบังคับ: spend + เวลา/เงิน + on + N หรือ spend + เวลา/เงิน + V-ing เสมอ!)', 'โครงสร้างที่ออกสอบ Error & Cloze ตลอดกาล: spend + เวลา/เงิน + V-ing (ห้ามใช้ to V1!) เช่น She spent two hours reviewing her notes (ไม่ใช่ to review!)', ['spend time doing', 'spend money on', 'well-spent'], 'v', 'ใช้เวลาหรือเงินไปกับการทำสิ่งใด (ตามด้วย on + คำนาม หรือ V-ing เสมอ)', 'We spent the entire morning organizing the donation boxes by clothing size.', 'พวกเราใช้เวลาตลอดทั้งเช้าในการคัดแยกกล่องรับบริจาคตามขนาดเสื้อผ้า', 'v', 'ใช้จ่ายงบประมาณไปกับสินค้าหรือโครงการ', 'The municipality spent a large part of its annual budget on solar streetlights.', 'ทางเทศบาลใช้งบประมาณประจำปีส่วนใหญ่อย่างคุ้มค่าไปกับไฟถนนพลังงานแสงอาทิตย์'],
    ['waste', 'n/v/adj', 'A2–B1', 'nuance', 'ของเสียหรือขยะ (n.); การสูญเปล่า (a waste of time/money); ใช้เงินหรือเวลาอย่างสูญเปล่า (v. waste + เวลา/เงิน + V-ing)', 'เหมือนกับ spend: ถ้าตามด้วยกริยา ต้องใช้รูป V-ing เสมอ! เช่น Don’t waste time worrying about things you cannot control (ห้ามใช้ to worry!)', ['a waste of time', 'waste time doing', 'reduce food waste'], 'v', 'ใช้เวลา พลังงาน หรือเงินไปโดยเปล่าประโยชน์ (ตามด้วย V-ing เมื่อตามหลังเวลา/เงิน)', 'Do not waste twenty minutes stuck on one difficult question during the timed mock exam.', 'อย่าเสียเวลาไปเปล่าๆ ยี่สิบนาทีกับการติดอยู่กับข้อสอบยากเพียงข้อเดียวระหว่างการสอบจับเวลา', 'n', 'ขยะ ของเสีย หรือความสูญเปล่าที่ไม่คุ้มค่า (a waste of...)', 'Bringing a reusable cup to the café helps cut down on single-use plastic waste.', 'การพกแก้วที่ใช้ซ้ำได้มาที่ร้านกาแฟช่วยลดปริมาณขยะพลาสติกแบบใช้ครั้งเดียวทิ้ง'],
    ['cost', 'n/v', 'A1–B2', 'nuance', 'ราคาหรือต้นทุนค่าใช้จ่าย (n. at all costs = ไม่ว่าจะต้องแลกด้วยอะไรก็ตาม); มีราคาเท่ากับ... หรือทำให้สูญเสีย... (v. cost – cost – cost ผันเหมือนเดิมทั้ง 3 ช่อง!)', 'ระวังกริยา 3 ช่องของ cost คือ cost – cost – cost (เมื่อเป็นความหมายมีราคา/ทำให้สูญเสีย ห้ามเติม -ed!) และสำนวน at all costs = ไม่ว่าจะต้องทุ่มเทหรือแลกด้วยอะไรก็ตาม, at the cost of = โดยต้องแลกด้วยการสูญเสีย...', ['at all costs', 'at the cost of', 'living costs'], 'v', 'มีราคาค่าใช้จ่าย หรือทำให้ต้องสูญเสียโอกาส/สุขภาพ (ผันเป็น cost – cost – cost)', 'A carelessness mistake on the application form almost cost him his scholarship.', 'ความผิดพลาดจากความประมาทเพียงจุดเดียวในใบสมัครเกือบทำให้เขาต้องสูญเสียทุนการศึกษาไป', 'n', 'ต้นทุนค่าใช้จ่าย หรือสิ่งที่ต้องยอมแลกมา (at the cost of)', 'Never pursue rapid factory output at the cost of workers’ physical safety.', 'อย่ามุ่งเพิ่มผลผลิตโรงงานอย่างรวดเร็วโดยแลกมาด้วยการสูญเสียความปลอดภัยทางร่างกายของคนงาน'],
    ['late', 'adj/adv', 'A1–B1', 'nuance', 'มาสาย / ล่าช้ากว่ากำหนด / ดึก (adj./adv.); ช่วงปลายของ... (in the late 1990s); ผู้ที่ล่วงลับไปแล้ว (the late + ชื่อคน)', 'ความหมายลับใน Reading: ถ้าเจอ the late + ชื่อบุคคล (เช่น the late Professor Smith / the late king) แปลว่า “ผู้ล่วงลับไปแล้ว” ไม่ได้แปลว่ามาสาย! และแยกจาก lately (adv.) ที่แปลว่า “เมื่อไม่นานมานี้ (= recently)”', ['in the late afternoon', 'the late professor', 'stay up late'], 'adj', 'มาช้ากว่าเวลาที่กำหนด ช่วงปลายของยุคสมัย หรือผู้ที่ล่วงลับไปแล้ว (the late...)', 'The scholarship was named in honour of the late founder of the nursing college.', 'ทุนการศึกษานี้ตั้งชื่อเพื่อเป็นเกียรติแก่อดีตผู้ก่อตั้งวิทยาลัยพยาบาลผู้ล่วงลับ', 'adv', 'ล่าช้ากว่าเวลา หรือจนดึกดื่น (เช่น stay up late, arrive late)', 'Try not to stay up late the night before your morning examination.', 'พยายามอย่านอนดึกในคืนก่อนหน้าวันสอบช่วงเช้าของคุณ'],
    ['lately', 'adv', 'A2–B1', 'nuance', 'ในช่วงไม่นานมานี้ / ช่วงพักหลังมานี้ (= recently · มักใช้คู่กับ Present Perfect have/has + V3 หรือ Present Perfect Continuous)', 'ห้ามแปลว่า “อย่างมาสาย”! การมาสายใช้คำว่า late ทั้งที่เป็น adj. และ adv. ส่วน lately แปลว่า “พักหลังมานี้ / เมื่อไม่นานมานี้” เสมอ เช่น Have you seen any good films lately?', ['have noticed lately', 'only lately', 'lately been working'], 'adv', 'ในช่วงระยะเวลาไม่นานมานี้ (= recently มักใช้กับ Present Perfect)', 'Have you noticed how much cleaner the canal water has looked lately?', 'ช่วงพักหลังมานี้คุณสังเกตเห็นไหมว่าน้ำในคลองดูสะอาดขึ้นมากแค่ไหน', 'adv', 'เพิ่งจะเกิดขึ้นเมื่อเร็วๆ นี้เอง', 'Online audio flashcards have become especially popular among commuters lately.', 'แฟลชการ์ดเสียงออนไลน์ได้รับความนิยมเป็นพิเศษในหมู่ผู้เดินทางไป-กลับเมื่อไม่นานมานี้'],
    ['near', 'prep/adj/adv', 'A1–B1', 'nuance', 'ใกล้กับสถานที่หรือเวลา (prep./adj./adv. เช่น in the near future); เข้าใกล้ (v.) — แยกจาก nearly (adv.) ที่แปลว่า “เกือบจะ (= almost)”', 'แยกคู่สับสน near vs nearly: near บอกระยะทางหรือเวลาที่ “อยู่ใกล้” (near the station / in the near future) ส่วน nearly เป็นคำบอกระดับแปลว่า “เกือบจะ...” (nearly finished / nearly two hundred people)', ['in the near future', 'near the entrance', 'draw near'], 'prep', 'อยู่ในระยะใกล้กับสถานที่หรือจุดอ้างอิง', 'A new bicycle repair station was installed near the south dormitory gate.', 'จุดซ่อมจักรยานแห่งใหม่ถูกติดตั้งไว้ใกล้กับประตูหอพักฝั่งทิศใต้', 'adj', 'ที่อยู่ไม่ไกลทั้งในด้านระยะทางหรือเวลาอันใกล้ (in the near future)', 'The airline plans to add two more direct flights to Chiang Mai in the near future.', 'สายการบินวางแผนจะเพิ่มเที่ยวบินตรงไปเชียงใหม่อีกสองเที่ยวบินในอนาคตอันใกล้นี้'],
    ['nearly', 'adv', 'A1–B1', 'nuance', 'เกือบจะ / จวนจะ (= almost · มักวางหน้าตัวเลขหรือกริยา เช่น nearly fifty percent); เทียบไม่ได้เลย (not nearly as...as = ไม่ใกล้เคียงกับ...เลย)', 'จำสำนวน not nearly (+ adj./adv.) ที่ชอบออกข้อสอบ Reading & Speaking แปลว่า “ห่างไกลจากคำว่า...มาก / ไม่ใกล้เคียงเลย” เช่น The test was not nearly as hard as I feared (ข้อสอบไม่ได้ยากใกล้เคียงกับที่กลัวไว้เลย)', ['not nearly as', 'nearly finished', 'nearly two hours'], 'adv', 'เกือบจะครบจำนวนหรือเกือบจะเสร็จสมบูรณ์ (= almost)', 'Nearly three hundred volunteers signed up for the coastal cleanup within two days.', 'อาสาสมัครเกือบสามร้อยคนลงชื่อสมัครเข้าร่วมกิจกรรมทำความสะอาดชายฝั่งภายในเวลาเพียงสองวัน', 'adv', 'ไม่ใกล้เคียงเลยเมื่อใช้ในรูปปฏิเสธ (not nearly as...as)', 'Renting a shared apartment near the tram line is not nearly as expensive as living downtown.', 'การเช่าอพาร์ตเมนต์ร่วมกันใกล้สายรถรางไม่ได้มีราคาแพงใกล้เคียงกับการพักอาศัยใจกลางเมืองเลย'],
    ['barely', 'adv', 'B1–B2', 'nuance', 'แทบจะไม่... / เพิ่งจะ...ได้แบบฉิวเฉียด (= hardly / scarcely · มีความหมายเชิงปฏิเสธในตัว ห้ามใส่ not ซ้ำ!)', 'อยู่ในกลุ่มคำปฏิเสธแฝง (Negative Adverbs: hardly, scarcely, barely, rarely, seldom) ดังนั้นในประโยคห้ามใช้คู่กับ not ซ้ำ และถ้าวางขึ้นต้นประโยคต้องทำ Inversion (สลับกริยาช่วยมาหน้าประธาน)', ['barely enough time', 'barely audible', 'barely made it'], 'adv', 'แทบจะไม่พอ หรือทำได้สำเร็จแบบฉิวเฉียดหวุดหวิด', 'We barely caught the last skytrain before the station gates closed at midnight.', 'พวกเราขึ้นรถไฟฟ้าขบวนสุดท้ายทันแบบฉิวเฉียดหวุดหวิดก่อนที่ประตูสถานีจะปิดตอนเที่ยงคืน', 'adv', 'แทบจะมองไม่เห็นหรือแทบจะไม่ได้ยิน', 'His voice was barely audible over the loud air conditioner in the back row.', 'เสียงของเขาแทบจะไม่ได้ยินเลยเมื่อเทียบกับเสียงเครื่องปรับอากาศที่ดังอยู่ในแถวหลังสุด'],
    ['rarely', 'adv', 'A2–B1', 'nuance', 'นานๆ ครั้ง / แทบจะไม่ค่อยเกิดขึ้น (= seldom · มีความหมายเป็นปฏิเสธแฝง ห้ามใช้ not ซ้ำ และถ้าวางหน้าสุดต้องสลับกริยาช่วย Inversion)', 'ข้อสอบ Grammar ชอบออกประโยคที่ขึ้นต้นด้วย Rarely / Seldom เช่น “Rarely does the museum lend this painting to other galleries.” (ต้องเอา does/do/did/is/has มาวางหน้าประธาน!)', ['rarely seen', 'Rarely does one see', 'rarely ever'], 'adv', 'เกิดขึ้นน้อยครั้งมากหรือแทบจะไม่ค่อยได้ทำ (= seldom)', 'Because she cooks her own meals every evening, she rarely eats fast food.', 'เนื่องจากเธอทำอาหารรับประทานเองทุกเย็น เธอจึงแทบจะไม่ค่อยกินอาหารจานด่วนเลย', 'adv', 'เมื่อวางขึ้นต้นประโยคเพื่อเน้นย้ำ ต้องสลับกริยาช่วยมาไว้หน้าประธาน (Inversion)', 'Rarely have researchers observed such rapid recovery in a coral reef ecosystem.', 'น้อยครั้งมากที่นักวิจัยจะได้สังเกตเห็นการฟื้นตัวอย่างรวดเร็วเช่นนี้ในระบบนิเวศแนวปะการัง'],
    ['mostly', 'adv', 'A2–B1', 'nuance', 'โดยส่วนใหญ่ / เป็นหลัก (= mainly / chiefly · เป็น Adverb แท้ ห้ามสับสนกับ most หรือ almost!)', 'แยก 4 คำตระกูล most ให้แม่น: most (+ คำนาม) = ส่วนใหญ่ · mostly (adv.) = โดยส่วนใหญ่แล้ว (= mainly) · almost (adv.) = เกือบจะ (= nearly) · the most = มากที่สุด', ['mostly students', 'consist mostly of', 'mostly sunny'], 'adv', 'โดยส่วนใหญ่หรือในสัดส่วนที่เป็นหลัก (= mainly)', 'The audience at Saturday’s career talk consisted mostly of final-year students.', 'ผู้ฟังในงานเสวนาอาชีพเมื่อวันเสาร์ประกอบด้วยนักศึกษาชั้นปีสุดท้ายเป็นส่วนใหญ่', 'adv', 'เป็นสภาพหลักโดยทั่วไป (เช่น สภาพอากาศหรือการใช้งาน)', 'The island trail is mostly flat, making it suitable for beginners and families.', 'เส้นทางเดินบนเกาะมีลักษณะเป็นที่ราบเป็นส่วนใหญ่ จึงเหมาะสำหรับผู้เริ่มต้นและครอบครัว'],
    ['widely', 'adv', 'B1–B2', 'nuance', 'อย่างกว้างขวาง / เป็นที่ยอมรับทั่วไป (widely used / widely accepted); แตกต่างกันอย่างมาก (vary widely)', 'Collocations ประจำข้อสอบเติมคำ: widely available (หาซื้อ/เข้าถึงได้ทั่วไป), widely believed/accepted (เป็นที่ยอมรับอย่างกว้างขวาง), vary widely (แตกต่างกันมากในหลายระดับ)', ['widely available', 'vary widely', 'widely recognized'], 'adv', 'อย่างแพร่หลายหรือเป็นที่รับรู้และยอมรับในวงกว้าง', 'Solar-powered calculators are now widely used in secondary schools across the country.', 'เครื่องคิดเลขพลังงานแสงอาทิตย์ถูกนำมาใช้อย่างแพร่หลายในโรงเรียนมัธยมศึกษาทั่วประเทศแล้วในปัจจุบัน', 'adv', 'มีความแตกต่างกันในขอบเขตที่กว้างมาก (ใช้คู่กับ vary / differ)', 'Bus fares vary widely depending on the distance and whether the vehicle is air-conditioned.', 'ค่าโดยสารรถประจำทางแตกต่างกันอย่างมากตามระยะทางและขึ้นอยู่กับว่าเป็นรถปรับอากาศหรือไม่'],
    ['highly', 'adv', 'B1–B2', 'nuance', 'อย่างยิ่ง / ในระดับที่สูงมาก (ใช้กับคุณศัพท์เชิงนามธรรม เช่น highly likely, highly recommended, highly skilled · ไม่ใช้กับความสูงทางกายภาพ!)', 'แยก high (adv.) vs highly (adv.): ถ้าเป็นความสูงทางกายภาพใช้ high (fly high / jump high) แต่ถ้าหมายถึง “อย่างยิ่ง / มีระดับคุณภาพสูงมาก” ใช้ highly เช่น highly effective, highly unlikely, speak highly of (พูดชื่นชมอย่างมาก)', ['highly recommended', 'highly likely', 'speak highly of'], 'adv', 'ในระดับที่สูงมากหรืออย่างยิ่ง (ใช้ขยายคำคุณศัพท์หรือพูดชื่นชม speak highly of)', 'All the alumni spoke very highly of the department’s internship mentorship program.', 'ศิษย์เก่าทุกคนพูดชื่นชมโครงการพี่เลี้ยงฝึกงานของภาควิชาเป็นอย่างสูง', 'adv', 'มีความเป็นไปได้สูงมากหรือมีประสิทธิภาพสูง (highly likely / highly effective)', 'It is highly likely that registration for the morning session will fill up before Friday.', 'มีความเป็นไปได้สูงมากที่การลงทะเบียนรอบเช้าจะเต็มก่อนวันศุกร์'],
    ['closely', 'adv', 'B1–B2', 'nuance', 'อย่างใกล้ชิด / อย่างละเอียดรอบคอบ (work closely with / examine closely / closely related to)', 'แยก close (adv.) vs closely (adv.): sit close to me = นั่งใกล้ๆ (ระยะทางกายภาพ) · work closely with / look closely at / closely linked to = ทำงานร่วมกันอย่างใกล้ชิด / ตรวจดูอย่างละเอียด / มีความเชื่อมโยงกันอย่างแนบแน่น', ['work closely with', 'closely related to', 'monitor closely'], 'adv', 'อย่างละเอียดถี่ถ้วนหรือร่วมมือกันอย่างใกล้ชิดแนบแน่น', 'Local schools are working closely with parents to encourage healthier lunch choices.', 'โรงเรียนในท้องถิ่นกำลังทำงานร่วมกับผู้ปกครองอย่างใกล้ชิดเพื่อส่งเสริมการเลือกอาหารกลางวันที่ดีต่อสุขภาพยิ่งขึ้น', 'adv', 'มีความเกี่ยวข้องหรือเชื่อมโยงกันอย่างใกล้ชิด (closely related / linked to)', 'Academic reading speed is closely linked to how many common collocations a student knows.', 'ความเร็วในการอ่านเชิงวิชาการมีความเชื่อมโยงอย่างใกล้ชิดกับจำนวนกลุ่มคำคู่ที่นักเรียนคุ้นเคย'],

    // Group 3: Multi-Mask Connectors, Prepositions & Reading Discourse Frames
    ['since', 'prep/conj/adv', 'A2–B1', 'frame', 'ตั้งแต่นั้นเป็นต้นมา (บอกจุดเริ่มต้นเวลา ใช้คู่กับ Present Perfect have/has + V3); เนื่องจาก / เพราะว่า (= because / as)', 'ตัวเชื่อม 2 หน้ากากที่ออกสอบทั้ง Grammar และ Reading: (1) บอกเวลา = “ตั้งแต่...” (ประโยคหลักต้องใช้ have/has + V3 และหลัง since เป็นจุดเวลาอดีต/Past Simple V2) (2) บอกเหตุผล = “เนื่องจาก/เพราะว่า” (= because)', ['ever since', 'since childhood', 'since the rain started'], 'conj', 'ตั้งแต่จุดเวลาในอดีตจนถึงปัจจุบัน (ประโยคหลักใช้ Present Perfect have/has + V3)', 'The community library has lent out over four thousand books since it opened in March.', 'ห้องสมุดชุมชนได้ให้ยืมหนังสือออกไปแล้วกว่าสี่พันเล่มนับตั้งแต่เปิดทำการเมื่อเดือนมีนาคม', 'conj', 'เนื่องจากหรือเพราะว่า (ใช้บอกเหตุผล = because / as)', 'Since the auditorium is being repainted today, the orientation talk will move to Hall B.', 'เนื่องจากหอประชุมกำลังทาสีใหม่ในวันนี้ การบรรยายปฐมนิเทศจึงจะย้ายไปจัดที่ฮอลล์ B แทน'],
    ['while', 'conj/n', 'A2–B2', 'frame', 'ในขณะที่...กำลังเกิดขึ้นพร้อมกัน (conj.); ในทางกลับกัน / แม้ว่า (= whereas / although); ช่วงระยะเวลาสั้นๆ (n. for a while / once in a while)', 'ในพาร์ต Reading ชอบออก while ที่ไม่ได้แปลว่า “ในขณะที่ (เวลา)” แต่แปลว่า “ในทางกลับกัน / แม้ว่า” เพื่อเปรียบเทียบความต่างของ 2 สิ่ง (= whereas) และถ้าเป็นคำนาม a while แปลว่า “ช่วงเวลาครู่หนึ่ง” (worth your while = คุ้มค่าเวลาของคุณ)', ['once in a while', 'for a short while', 'worth your while'], 'conj', 'ในทางกลับกัน หรือแม้ว่า (ใช้เปรียบเทียบความแตกต่างระหว่างสองสิ่ง = whereas)', 'While the northern provinces enjoy cool breezes in December, the southern coast experiences monsoon rains.', 'ในขณะที่จังหวัดทางภาคเหนือได้สัมผัสลมเย็นในเดือนธันวาคม ชายฝั่งภาคใต้กลับมีฝนตกในช่วงมรสุม', 'n', 'ช่วงระยะเวลาหนึ่ง (เช่น for a while = สักพักหนึ่ง, once in a while = นานๆ ครั้ง)', 'Taking a ten-minute walk once in a while helps refresh your concentration during long study hours.', 'การออกไปเดินเล่นสักสิบนาทีเป็นครั้งคราวช่วยฟื้นฟูสมาธิของคุณระหว่างชั่วโมงอ่านหนังสือยาวๆ'],
    ['as', 'prep/conj/adv', 'A1–B2', 'frame', 'ในฐานะ / ในบทบาทของ (prep. as + คำนาม); ในขณะที่ (conj. as + S+V); เนื่องจาก/เพราะว่า (conj. as + S+V); ดังที่... (as mentioned above); เท่ากับ (as...as)', 'คำสั้นๆ 2 ตัวอักษรที่มีถึง 5 บทบาทในข้อสอบ TGAT1! วิธีแยกเร็วที่สุด: ถ้าตามด้วย “คำนามล้วน” แปลว่า “ในฐานะ...” (work as a nurse) แต่ถ้าตามด้วย “ประโยค S+V” ให้ดูบริบทว่าจะแปลว่า “ในขณะที่”, “เนื่องจาก”, หรือ “ดังที่...”', ['work as a guide', 'as mentioned earlier', 'as soon as possible'], 'prep', 'ในฐานะหรือในบทบาทหน้าที่ของ (ตามด้วยคำนามล้วน ไม่ใช่ประโยค)', 'She worked as a volunteer interpreter at the international youth science fair.', 'เธอทำหน้าที่ในฐานะล่ามอาสาสมัครในงานมหกรรมวิทยาศาสตร์เยาวชนนานาชาติ', 'conj', 'เนื่องจาก (บอกเหตุผล) หรือดังที่ได้ระบุไว้ (as shown / as noted)', 'As Monday is a public holiday, the administrative office will reopen on Tuesday morning.', 'เนื่องจากวันจันทร์เป็นวันหยุดราชการ สำนักงานธุรการจึงจะเปิดทำการอีกครั้งในเช้าวันอังคาร'],
    ['despite', 'prep', 'B1–B2', 'frame', 'ทั้งๆ ที่ / แม้ว่าจะมี... (เป็นบุพบท ต้องตามด้วย คำนาม / V-ing / the fact that + S+V · ห้ามใส่ of หลัง despite เด็ดขาด!)', 'กฎเหล็กที่ออกข้อสอบ Text Completion แทบทุกชุด: despite = in spite of (แปลเหมือนกันเป๊ะว่า “ทั้งๆ ที่...”) แต่ despite ห้ามมีคำว่า of ตามหลังเด็ดขาด! และต้องตามด้วย คำนาม หรือ V-ing (ถ้าจะตามด้วยประโยค S+V ต้องใช้ despite the fact that + S+V หรือเปลี่ยนไปใช้ although)', ['despite the heavy rain', 'despite being tired', 'despite the fact that'], 'prep', 'ทั้งๆ ที่ หรือแม้จะมีอุปสรรค (ตามด้วยคำนามหรือ V-ing โดยไม่มี of ตามหลัง)', 'Despite the heavy traffic this morning, every candidate arrived at the test centre on time.', 'ทั้งๆ ที่การจราจรติดขัดอย่างหนักเมื่อเช้านี้ ผู้เข้าสอบทุกคนก็มาถึงศูนย์สอบตรงเวลา', 'prep', 'แม้ว่าจะมีข้อเท็จจริงที่ว่า... (ในโครงสร้าง despite the fact that + ประโยค S+V)', 'She completed the five-kilometre charity run despite the fact that she had injured her ankle last month.', 'เธอวิ่งการกุศลระยะทางห้ากิโลเมตรจนเข้าเส้นชัยทั้งๆ ที่เธอเพิ่งบาดเจ็บข้อเท้าเมื่อเดือนก่อน'],
    ['in spite of', 'prep', 'B1–B2', 'frame', 'ทั้งๆ ที่ / แม้ว่าจะมี... (= despite · ต้องมี of ครบ 3 คำ และตามด้วย คำนาม หรือ V-ing เสมอ)', 'คู่แฝดของ despite: ใช้ตามด้วย คำนาม / สรรพนาม / V-ing เท่านั้น (ห้ามตามด้วยประโยค S+V ตรงๆ ถ้าจะตามด้วย S+V ต้องเติม the fact that เป็น in spite of the fact that + S+V)', ['in spite of the delay', 'in spite of having', 'in spite of the fact that'], 'prep', 'ทั้งๆ ที่ หรือแม้ว่าจะมี... (ตามด้วยคำนามหรือ V-ing)', 'In spite of having a limited budget, the drama club staged an impressive performance.', 'ทั้งๆ ที่มีงบประมาณจำกัด ชมรมละครเวทีก็จัดการแสดงออกมาได้อย่างน่าประทับใจ', 'prep', 'แม้จะมีอุปสรรคหรือความยากลำบาก', 'The outdoor market remained lively in spite of the cool evening breeze.', 'ตลาดนัดกลางแจ้งยังคงคึกคักมีชีวิตชีวาทั้งๆ ที่มีลมเย็นพัดแรงในตอนค่ำ'],
    ['although', 'conj', 'A2–B1', 'frame', 'แม้ว่า... (เป็นคำเชื่อม Conjunction ต้องตามด้วยประโยค “ประธาน + กริยาแท้ S+V” เสมอ · และห้ามใส่ but ซ้ำในประโยคหลัง!)', '2 จุดดักทางในข้อสอบ: (1) หลัง although / even though / though ต้องเป็นประโยคมี S + V แท้ (ต่างจาก despite ที่ตามด้วยคำนาม) (2) ในภาษาไทยเราพูดว่า “แม้ว่า...แต่...” แต่ในภาษาอังกฤษถ้าใช้ Although แล้ว ห้ามมี but ในประโยคหลังเด็ดขาด!', ['Although it was raining', 'even though', 'although small'], 'conj', 'ถึงแม้ว่า... (ต้องตามด้วยอนุประโยคที่มีประธานและกริยาแท้ S + V)', 'Although the new electric bus costs more upfront, it saves the school money on fuel every month.', 'ถึงแม้ว่าการซื้อรถบัสไฟฟ้าคันใหม่จะมีราคาต้นทุนแรกเริ่มสูงกว่า แต่มันช่วยโรงเรียนประหยัดค่าเชื้อเพลิงได้ทุกเดือน', 'conj', 'แม้ว่า... (วางเชื่อมกลางประโยคเพื่อแสดงความขัดแย้ง)', 'He decided to walk to the library although the sky looked overcast.', 'เขาตัดสินใจเดินไปห้องสมุดแม้ว่าท้องฟ้าจะดูมืดครึ้มมีเมฆมากก็ตาม'],
    ['whereas', 'conj', 'B1–B2', 'frame', 'ในขณะที่อีกฝั่งหนึ่ง... (ใช้เชื่อมเปรียบเทียบความแตกต่างกันอย่างชัดเจนระหว่าง 2 ฝ่าย = while)', 'ถ้าโจทย์ Text Completion มี 2 ประโยคที่เปรียบเทียบข้อมูลตรงกันข้ามกัน (เช่น กลุ่ม A ชอบอ่านจากกระดาษ ______ กลุ่ม B ชอบอ่านบนแท็บเล็ต) ตัวเลือกที่ถูกต้องที่สุดคือ whereas หรือ while', ['whereas others prefer', 'whereas in the past', 'by contrast, whereas'], 'conj', 'ในขณะที่อีกด้านหนึ่ง... (ใช้เชื่อมเพื่อชี้ความแตกต่างตรงข้ามกันของสองสิ่ง)', 'Printed textbooks never run out of battery, whereas digital tablets allow instant keyword searches.', 'หนังสือเรียนแบบพิมพ์ไม่มีวันแบตเตอรี่หมด ในขณะที่แท็บเล็ตดิจิทัลช่วยให้ค้นหาคำสำคัญได้ทันที', 'conj', 'ในทางตรงกันข้ามเมื่อเทียบข้อมูลสองกลุ่ม', 'Morning commuters prefer express trains, whereas weekend travellers often choose scenic buses.', 'ผู้เดินทางทำงานตอนเช้าชอบรถไฟด่วน ในขณะที่นักท่องเที่ยววันหยุดมักเลือกรถบัสชมวิว'],
    ['unless', 'conj', 'A2–B2', 'frame', 'เว้นแต่ว่า... / ถ้า...ไม่... (= if...not · มีความหมายเป็นปฏิเสธในตัวแล้ว ห้ามใส่ not ซ้ำในประโยคหลัง unless และห้ามใช้ will หลัง unless!)', 'จำสมการ Unless + S + V (บอกเล่า, Present Simple) = If + S + do/does not + V1 เช่น Unless you reserve a seat (= If you do not reserve a seat), you will have to stand', ['unless otherwise stated', 'unless you book early', 'unless necessary'], 'conj', 'เว้นแต่ว่า หรือถ้าหาก...ไม่... (= if...not ใช้กับ Present Simple เพื่อบอกเงื่อนไขอนาคต)', 'You will not be allowed into the laboratory unless you wear protective goggles.', 'คุณจะไม่ได้รับอนุญาตให้เข้าไปในห้องปฏิบัติการเว้นแต่ว่าคุณจะสวมแว่นตานิรภัย', 'conj', 'เว้นแต่จะมีการระบุไว้เป็นอย่างอื่น (ในสำนวนประกาศ unless otherwise stated/noted)', 'All classes begin at eight thirty in the morning unless otherwise noted on the timetable.', 'ชั้นเรียนทั้งหมดเริ่มเรียนเวลาแปดโมงครึ่งตอนเช้า เว้นแต่จะระบุไว้เป็นอย่างอื่นในตารางเรียน'],
    ['provided that', 'conj', 'B1–B2', 'frame', 'โดยมีเงื่อนไขว่า... / ตราบใดที่... (= as long as / so long as / on condition that + ประโยค S+V)', 'ตัวเชื่อมบอกเงื่อนไขระดับ B1–B2 ที่ออกสอบแทนคำว่า if ในประกาศและกฎระเบียบ: provided (that) / providing (that) / as long as / on condition that แปลเหมือนกันว่า “ได้...โดยมีเงื่อนไขว่า...”', ['provided that you bring', 'as long as', 'on condition that'], 'conj', 'โดยมีเงื่อนไขว่า หรือตราบเท่าที่... (= on condition that / as long as)', 'Students may use the music practice room on weekends provided that they book it on Fridays.', 'นักเรียนสามารถใช้ห้องซ้อมดนตรีในวันหยุดสุดสัปดาห์ได้ โดยมีเงื่อนไขว่าต้องจองล่วงหน้าในวันศุกร์', 'conj', 'ภายใต้ข้อตกลงหรือเงื่อนไขที่กำหนดไว้', 'The airline allows one free date change provided that the request is made forty-eight hours before departure.', 'สายการบินอนุญาตให้เปลี่ยนวันเดินทางได้ฟรีหนึ่งครั้ง โดยมีเงื่อนไขว่าต้องแจ้งล่วงหน้าสี่สิบแปดชั่วโมงก่อนเครื่องออก'],
    ['prior to', 'prep', 'B1–B2', 'frame', 'ก่อนหน้า... (= before · เป็นบุพบทที่เป็นทางการ ต้องตามด้วย คำนาม หรือ V-ing เสมอ)', 'ในประกาศสนามบิน โรงแรม หรือระเบียบการสอบ มักใช้ prior to แทนคำว่า before เช่น prior to departure (ก่อนออกเดินทาง), prior to submitting the form (ก่อนยื่นแบบฟอร์ม)', ['prior to departure', 'prior to the meeting', 'prior notice'], 'prep', 'ก่อนหน้าเวลาหรือเหตุการณ์ที่ระบุ (= before ตามด้วยคำนามหรือ V-ing)', 'All passengers must complete online check-in at least two hours prior to departure.', 'ผู้โดยสารทุกคนต้องทำรายการเช็กอินออนไลน์ให้เสร็จสิ้นอย่างน้อยสองชั่วโมงก่อนเวลาออกเดินทาง', 'adj', 'ที่มีมาก่อนหน้า หรือแจ้งให้ทราบล่วงหน้า (เมื่อใช้เป็น adj. เช่น without prior notice)', 'No visitors are admitted to the research archive without a prior appointment.', 'ไม่อนุญาตให้ผู้มาติดต่อเข้าชมคลังเอกสารวิจัยโดยไม่มีการนัดหมายล่วงหน้า'],
    ['owing to', 'prep', 'B1–B2', 'frame', 'เนื่องจาก / เป็นผลมาจาก... (= because of / due to / on account of / thanks to + คำนาม หรือ V-ing)', 'กลุ่มบุพบทบอกสาเหตุ (ตามด้วย “คำนาม” หรือ “V-ing” ห้ามตามด้วยประโยค S+V!): because of = due to = owing to = on account of = as a result of (ส่วน thanks to มักใช้กับสาเหตุที่ทำให้เกิดผลดี)', ['owing to heavy rain', 'due to maintenance', 'on account of'], 'prep', 'เนื่องจากสาเหตุที่ระบุ (ตามด้วยคำนามหรือ V-ing เสมอ)', 'Tomorrow’s rowing practice has been postponed owing to strong winds on the river.', 'การซ้อมพายเรือในวันพรุ่งนี้ถูกเลื่อนออกไปเนื่องจากมีลมกรรโชกแรงในแม่น้ำ', 'prep', 'เป็นผลสืบเนื่องมาจากปัจจัยใดปัจจัยหนึ่ง', 'Owing to high demand from evening commuters, the city added two more shuttle vans.', 'เนื่องจากความต้องการที่สูงมากจากผู้เดินทางช่วงเย็น ทางเมืองจึงเพิ่มรถตู้รับส่งอีกสองคัน'],
    ['regardless of', 'prep', 'B1–B2', 'frame', 'โดยไม่คำนึงถึง... / ไม่ว่า...จะเป็นอย่างไรก็ตาม (= irrespective of + คำนาม หรือ Wh-clause)', 'ระวังตัวลวงในข้อสอบที่จะตัด of ออกหรือเปลี่ยนเป็น regardless to (ผิด!) ต้องใช้คู่กับ of เสมอ: regardless of age / regardless of cost / regardless of whether...', ['regardless of age', 'regardless of whether', 'irrespective of'], 'prep', 'โดยไม่คำนึงถึงความแตกต่างในเรื่อง... (= irrespective of ตามด้วยคำนามหรือ Wh-clause)', 'The community sports centre welcomes all residents regardless of age or fitness level.', 'ศูนย์กีฬาชุมชนยินดีต้อนรับผู้อยู่อาศัยทุกคนโดยไม่คำนึงถึงอายุหรือระดับความแข็งแรงของร่างกาย', 'prep', 'ไม่ว่าจะ...หรือไม่ก็ตาม (ในโครงสร้าง regardless of whether + S+V)', 'Keep a printed copy of your admission slip regardless of whether you have it on your phone.', 'พกใบประจำตัวผู้เข้าสอบฉบับพิมพ์ติดตัวไว้เสมอไม่ว่าคุณจะมีไฟล์อยู่ในโทรศัพท์หรือไม่ก็ตาม'],
    ['instead of', 'prep', 'A2–B1', 'frame', 'แทนที่จะเป็น / แทนที่จะทำ... (ต้องตามด้วย คำนาม หรือ V-ing · แยกจาก instead ล้วนๆ ที่เป็น Adverb วางท้ายหรือต้นประโยคโดยไม่มี of)', 'วิธีเลือก instead vs instead of ใน Text Completion: ถ้าข้างหลังช่องว่างเป็น “คำนาม” หรือ “V-ing” ทันที ต้องเลือก instead of (เช่น instead of driving) แต่ถ้าวางไว้ท้ายประโยค หรือหลังเครื่องหมาย ; / . แล้วมีคอมมาคั่น ต้องเลือก instead ล้วนๆ!', ['instead of driving', 'walk instead', 'use glass instead of plastic'], 'prep', 'แทนที่จะใช้หรือแทนที่จะทำสิ่งนั้น (ตามด้วยคำนามหรือ V-ing เสมอ)', 'Instead of printing fifty paper handouts, the presenter shared a QR code on the screen.', 'แทนที่จะพิมพ์เอกสารแจกห้าสิบชุด ผู้นำเสนอได้แชร์คิวอาร์โค้ดขึ้นบนหน้าจอแทน', 'adv', 'แทนสิ่งก่อนหน้า (เมื่อใช้รูป instead ล้วนๆ โดยไม่มีคำนามตามหลัง)', 'There were no seats left on the noon train, so we took the afternoon coach instead.', 'ไม่มีที่นั่งเหลือเลยในขบวนรถไฟรอบเที่ยง พวกเราจึงนั่งรถทัวร์รอบบ่ายไปแทน'],
    ['besides', 'prep/adv', 'A2–B2', 'frame', 'นอกจาก...แล้ว (ยังรวมถึง...ด้วย = in addition to + N/V-ing); ยิ่งไปกว่านั้น / อีกอย่างหนึ่ง (adv. = moreover, furthermore)', 'แยก beside (ไม่มี s) vs besides (มี s): beside = ข้างๆ (sit beside the window) · besides (มี s) = นอกจากนี้ / นอกเหนือจากที่กล่าวมาแล้ว (ยังมีเพิ่มอีก!)', ['besides English', 'besides being affordable', 'Besides, it is too late'], 'prep', 'นอกเหนือจาก...แล้วยังมีเพิ่มเติมอีก (= in addition to ตามด้วยคำนามหรือ V-ing)', 'Besides teaching mathematics, Mr. Anan also coaches the school badminton team.', 'นอกเหนือจากการสอนวิชาคณิตศาสตร์แล้ว คุณอนันต์ยังเป็นโค้ชให้ทีมแบดมินตันของโรงเรียนอีกด้วย', 'adv', 'ยิ่งไปกว่านั้น หรืออีกเหตุผลหนึ่งก็คือ... (วางต้นประโยคตามด้วยคอมมา)', 'I do not feel like going out tonight; besides, I still have two chapters to review.', 'คืนนี้ฉันไม่ค่อยอยากออกไปข้างนอกเลย อีกอย่างหนึ่งฉันยังมีบทเรียนต้องทบทวนอีกสองบทด้วย'],
    ['nevertheless', 'adv', 'B1–B2', 'frame', 'อย่างไรก็ตาม / แม้กระนั้นก็ตาม (= nonetheless / however · เป็น Conjunctive Adverb มักวางหลังจุด . หรือ ; แล้วตามด้วยคอมมา ,)', 'ตัวเชื่อมแสดงความขัดแย้งระดับ B1–B2 ที่ออกสอบแทน however ในบทอ่านวิชาการ: The experiment was difficult; nevertheless, the team succeeded (แม้จะยาก แต่ถึงกระนั้นทีมก็ทำสำเร็จ)', ['nevertheless, they succeeded', 'nonetheless', 'decided to proceed nevertheless'], 'adv', 'ถึงกระนั้นก็ตาม หรืออย่างไรก็ตาม (ใช้เชื่อมประโยคที่ผลลัพธ์ตรงข้ามกับอุปสรรคก่อนหน้า)', 'The hiking trail was steep and muddy; nevertheless, every member of the group reached the viewpoint.', 'เส้นทางเดินป่ามีความลาดชันและเฉอะแฉะ ถึงกระนั้นก็ตาม สมาชิกทุกคนในกลุ่มก็เดินไปถึงจุดชมวิวได้สำเร็จ', 'adv', 'แม้จะมีข้อจำกัดดังกล่าวก็ตาม', 'The sample size was relatively small, yet the findings were nevertheless significant.', 'ขนาดกลุ่มตัวอย่างค่อนข้างเล็ก แต่ถึงกระนั้นผลการศึกษาก็ยังคงมีความสำคัญอย่างมีนัยสำคัญ'],
    ['otherwise', 'adv/conj', 'A2–B2', 'frame', 'มิฉะนั้นแล้ว / ถ้าไม่ทำอย่างนั้น (= or else); ในด้านอื่นๆ นอกเหนือจากเรื่องนี้; เป็นอย่างอื่น (unless otherwise stated)', 'ในข้อสอบ Speaking & Text Completion มักเจอโครงสร้าง “ประโยคคำสั่ง/คำแนะนำ + ; otherwise, + ผลเสียที่จะเกิดขึ้น” เช่น Book your ticket today; otherwise, the seats will sell out', ['otherwise, we will miss', 'unless otherwise noted', 'otherwise engaged'], 'adv', 'มิฉะนั้นแล้ว หรือถ้าไม่ทำตามที่กล่าวไว้ก่อนหน้า (= or else)', 'Please save your document every ten minutes; otherwise, you might lose your work if the power goes out.', 'กรุณาบันทึกไฟล์เอกสารของคุณทุกๆ สิบนาที มิฉะนั้นแล้วคุณอาจสูญเสียงานที่ทำไว้หากเกิดไฟดับ', 'adv', 'ในลักษณะอื่นที่แตกต่างไปจากเดิม', 'The trip was delayed by half an hour, but otherwise everything went smoothly.', 'การเดินทางล่าช้าไปครึ่งชั่วโมง แต่ในด้านอื่นๆ นอกเหนือจากนั้นทุกอย่างราบรื่นดีมาก'],
    ['on the contrary', 'phrase', 'B1–B2', 'frame', 'ตรงกันข้ามเลยต่างหาก! (ใช้พูดเพื่อ “ย้ำปฏิเสธหรือแก้ความเข้าใจผิดของประโยคปฏิเสธก่อนหน้า” · ห้ามสับสนกับ on the other hand!)', 'จุดที่คนได้ B1 พลาดบ่อยที่สุดใน Reading & Text Completion: on the other hand ใช้เทียบ 2 ด้านของเรื่องเดียวกัน (ในอีกแง่หนึ่ง...) แต่ on the contrary ใช้เมื่อประโยคแรกพูดว่า “ไม่ได้เป็น A” แล้วประโยคหลังย้ำว่า “ตรงกันข้ามเลย มันเป็นตรงข้ามกับ A ต่างหาก!” เช่น The lecture was not boring at all; on the contrary, it was fascinating!', ['quite on the contrary', 'On the contrary, it was', 'contrary to popular belief'], 'phrase', 'ตรงกันข้ามกับที่เพิ่งปฏิเสธไปเลยต่างหาก! (ใช้ต่อท้ายประโยคปฏิเสธเพื่อย้ำความจริงที่ตรงข้าม)', 'The new software does not slow down old computers; on the contrary, it makes them run faster.', 'ซอฟต์แวร์ตัวใหม่นี้ไม่ได้ทำให้คอมพิวเตอร์รุ่นเก่าช้าลงเลย ตรงกันข้ามเลยต่างหาก มันกลับช่วยให้เครื่องทำงานเร็วขึ้นด้วยซ้ำ', 'phrase', 'ตรงกันข้ามกับความเชื่อของคนทั่วไป (ในสำนวน contrary to popular belief)', 'Contrary to popular belief, drinking coffee late in the afternoon can disrupt deep sleep hours later.', 'ตรงกันข้ามกับความเชื่อของคนทั่วไป การดื่มกาแฟช่วงบ่ายแก่อาจไปรบกวนการนอนหลับลึกในอีกหลายชั่วโมงต่อมาได้'],

    // Group 4: High-Yield A2–B2 Phrasal Verbs & Speaking Idioms
    ['put off', 'phr v', 'A2–B2', 'phrasal', 'เลื่อนเวลาออกไปก่อน (= postpone / delay); ทำให้หมดอารมณ์หรือเสียสมาธิ (put someone off)', 'กริยาวลีออกสอบอันดับ 1 ของ TGAT1! put off (+ คำนาม หรือ V-ing) = postpone (เลื่อนออกไปก่อน) แยกให้ขาดจาก call off ที่แปลว่า cancel (ยกเลิกทิ้งไปเลย)', ['put off the meeting', 'put off doing', 'Never put off until tomorrow'], 'phr v', 'เลื่อนกำหนดการหรือชะลอการทำสิ่งใดออกไปก่อน (= postpone ตามด้วยคำนามหรือ V-ing)', 'The organisers decided to put off the outdoor badminton match until the rain stopped.', 'คณะผู้จัดงานตัดสินใจเลื่อนการแข่งขันแบดมินตันกลางแจ้งออกไปก่อนจนกว่าฝนจะหยุดตก', 'phr v', 'ทำให้ผู้อื่นเสียสมาธิหรือหมดความสนใจที่จะทำต่อ (put someone off)', 'Do not let one low mock-test score put you off practising every day.', 'อย่าปล่อยให้คะแนนสอบจำลองที่ต่ำเพียงครั้งเดียวทำให้คุณท้อจนเลิกฝึกฝนทุกวัน'],
    ['call off', 'phr v', 'A2–B2', 'phrasal', 'สั่งยกเลิกงานหรือกิจกรรม (= cancel); สั่งให้หยุดไล่ตาม', 'จำคู่เปรียบเทียบเสมอ: put off = เลื่อนออกไป (postpone) · call off = ยกเลิกไม่จัดแล้ว (cancel)', ['call off the event', 'call off the search', 'called off due to storms'], 'phr v', 'ยกเลิกกิจกรรม การประชุม หรือแผนการที่นัดหมายไว้แล้ว (= cancel)', 'The school had to call off Friday’s field trip because of a severe weather warning.', 'ทางโรงเรียนต้องสั่งยกเลิกทัศนศึกษาในวันศุกร์เนื่องจากมีประกาศเตือนภัยสภาพอากาศรุนแรง', 'phr v', 'ยุติปฏิบัติการหรือการค้นหาเมื่อสถานการณ์คลี่คลาย', 'Rescue teams called off the search once the missing hikers were found safe at the cabin.', 'ทีมกู้ภัยยุติการค้นหาทันทีที่พบกลุ่มนักเดินป่าที่หลงทางปลอดภัยอยู่ที่กระท่อม'],
    ['look after', 'phr v', 'A1–B1', 'phrasal', 'ดูแลเอาใจใส่ หรือรับผิดชอบเฝ้าดูให้ (= take care of)', 'ออกสอบในบทสนทนา (Speaking) บ่อยมากเมื่อฝากเพื่อนเฝ้าของ ดูแลสัตว์เลี้ยง หรือดูแลโต๊ะกิจกรรม', ['look after the booth', 'look after a pet', 'look after yourself'], 'phr v', 'ดูแลรับผิดชอบคน สัตว์เลี้ยง หรือสิ่งของแทนชั่วคราว (= take care of)', 'Could you look after my laptop for two minutes while I go to the washroom?', 'ช่วยเฝ้าดูแล็ปท็อปให้ฉันสักสองนาทีระหว่างที่ฉันไปเข้าห้องน้ำหน่อยได้ไหม', 'phr v', 'ดูแลรักษาสุขภาพหรือความเป็นอยู่ของตนเองและคนในครอบครัว', 'Make sure you look after your health during the busy final exam week.', 'อย่าลืมดูแลสุขภาพของตัวเองให้ดีในช่วงสัปดาห์สอบปลายภาคที่ยุ่งมาก'],
    ['look into', 'phr v', 'B1–B2', 'phrasal', 'ตรวจสอบหาสาเหตุ / สืบสวนเรื่องร้องเรียน (= investigate / examine)', 'ในอีเมลตอบกลับของฝ่ายบริการลูกค้าหรือประกาศสำนักงาน “We are looking into the issue” แปลว่า “เรากำลังตรวจสอบหาสาเหตุของปัญหานี้อยู่ (= investigating)”', ['look into the complaint', 'look into the cause', 'look into alternatives'], 'phr v', 'ตรวจสอบข้อเท็จจริงหรือสืบสวนหาสาเหตุของปัญหา (= investigate)', 'The IT department promised to look into the Wi-Fi outage on the third floor immediately.', 'แผนกไอทีสัญญาว่าจะตรวจสอบปัญหาสัญญาณไวไฟล่มบนชั้นสามโดยทันที', 'phr v', 'ศึกษาความเป็นไปได้ของทางเลือกต่างๆ', 'The committee is looking into cheaper ways to print the student yearbook.', 'คณะกรรมการกำลังศึกษาหาวิธีที่ประหยัดกว่าเดิมในการพิมพ์หนังสือรุ่นของนักเรียน'],
    ['look forward to', 'phr v', 'A2–B1', 'phrasal', 'ตั้งตารอคอยอย่างมีความสุข (โครงสร้างบังคับที่ออกสอบทุกปี: look forward to + คำนาม หรือ V-ing เสมอ! ห้ามตามด้วย V1!)', 'คำว่า to ใน look forward to เป็น “บุพบท (Preposition)” ไม่ใช่ to-infinitive! ดังนั้นกริยาที่ตามหลังต้องเติม -ing เสมอ เช่น I look forward to hearing from you / meeting you (ห้ามใช้ to hear / to meet!)', ['look forward to hearing', 'look forward to meeting', 'look forward to the holidays'], 'phr v', 'ตั้งตารอคอยด้วยความตื่นเต้นยินดี (ตามด้วยคำนามหรือกริยาเติม -ing เสมอ)', 'We look forward to welcoming all new freshmen at Monday’s orientation ceremony.', 'พวกเราตั้งตารอคอยที่จะได้ต้อนรับนักศึกษาใหม่ทุกคนในพิธีปฐมนิเทศวันจันทร์นี้', 'phr v', 'ใช้ลงท้ายอีเมลหรือจดหมายอย่างสุภาพ (I look forward to hearing from you)', 'I have attached my portfolio and look forward to hearing from you soon.', 'ฉันได้แนบแฟ้มสะสมผลงานมาพร้อมกันนี้และตั้งตารอที่จะได้รับการติดต่อกลับจากคุณในเร็วๆ นี้'],
    ['run out of', 'phr v', 'A2–B1', 'phrasal', 'ใช้...จนหมดเกลี้ยง / ของหมดสต็อก (= exhaust the supply of); (ถ้าไม่มี of เช่น Time is running out = เวลากำลังจะหมดลงแล้ว)', 'สังเกตการใช้มี of vs ไม่มี of: People/Shops run out of + สิ่งของ (เช่น We ran out of paper = กระดาษของเราหมด) · แต่ถ้าเอาสิ่งของขึ้นเป็นประธาน จะไม่มี of (เช่น Our paper ran out / Time is running out)', ['run out of battery', 'run out of patience', 'time is running out'], 'phr v', 'ใช้สิ่งของ เวลา หรือพลังงานจนหมดไม่เหลือ (ตามด้วยคำนามเมื่อมี of)', 'The printer ran out of black ink halfway through printing the mock exam papers.', 'เครื่องพิมพ์หมึกสีดำหมดไปกลางคันระหว่างกำลังพิมพ์ชุดข้อสอบจำลอง', 'phr v', 'เวลาหรืออายุการใช้งานกำลังจะหมดลง (เมื่อใช้รูป run out ไม่มีกรรมตามหลัง)', 'Hurry up and submit your answers online before the sixty-minute timer runs out.', 'รีบกดส่งคำตอบออนไลน์ของคุณให้ทันก่อนที่เวลาจับเวลาหกสิบนาทีจะหมดลง'],
    ['run into', 'phr v', 'A2–B2', 'phrasal', 'บังเอิญเจอคนรู้จักโดยไม่ได้นัดหมาย (= bump into / come across); ประสบกับปัญหาหรืออุปสรรค (run into trouble/problems)', '2 ความหมายที่ออกสอบครบทั้ง Speaking และ Reading: (1) บังเอิญเจอเพื่อนกลางทาง (I ran into an old classmate) (2) เจอปัญหาติดขัดระหว่างทำงาน (The project ran into financial difficulties)', ['run into an old friend', 'run into difficulties', 'run into traffic'], 'phr v', 'บังเอิญพบคนรู้จักโดยไม่ได้นัดหมายล่วงหน้า (= bump into)', 'I ran into my former primary school teacher at the book fair yesterday afternoon.', 'เมื่อบ่ายวานนี้ฉันบังเอิญเจออดีตคุณครูสมัยประถมในงานสัปดาห์หนังสือ', 'phr v', 'เผชิญกับปัญหาหรืออุปสรรคระหว่างดำเนินการ (run into problems/difficulties)', 'The construction team ran into unexpected delays when heavy rain flooded the site.', 'ทีมก่อสร้างต้องเผชิญกับความล่าช้าที่ไม่คาดคิดเมื่อฝนที่ตกหนักทำให้น้ำท่วมพื้นที่หน้างาน'],
    ['come across', 'phr v', 'B1–B2', 'phrasal', 'บังเอิญไปพบเจอสิ่งของหรือข้อมูลเข้าโดยไม่ได้ตั้งใจหา (= find by chance); ให้ความรู้สึกหรือดูเป็นคนแบบ...ในสายตาคนอื่น (come across as + adj.)', 'ห้ามใช้ในรูป Passive (ห้ามใช้ was come across!) และจำความหมายที่ 2: He comes across as very confident = เขาดูเป็นคนที่มั่นใจในตัวเองมากในสายตาผู้ฟัง', ['come across an old photo', 'come across an unfamiliar word', 'come across as friendly'], 'phr v', 'บังเอิญพบเห็นสิ่งของ คำศัพท์ หรือข้อมูลเข้าโดยไม่ได้ตั้งใจค้นหาล่วงหน้า', 'When you come across an unfamiliar word in a reading passage, look at the sentences around it first.', 'เมื่อคุณบังเอิญเจอคำศัพท์ที่ไม่คุ้นเคยในบทอ่าน ให้ดูประโยครอบๆ คำนั้นก่อนเป็นอันดับแรก', 'phr v', 'แสดงบุคลิกหรือสร้างความประทับใจแรกในสายตาผู้อื่นว่าดูเป็นอย่างไร (come across as + adj.)', 'During the interview, she came across as calm, polite and well-prepared.', 'ในระหว่างการสอบสัมภาษณ์ เธอให้ความรู้สึกว่าเป็นคนที่สุขุม สุภาพ และเตรียมตัวมาเป็นอย่างดี'],
    ['turn down', 'phr v', 'A2–B1', 'phrasal', 'ปฏิเสธคำเชิญ ข้อเสนอ หรือใบสมัคร (= reject / refuse); ลดระดับเสียงหรือความแรงของแอร์/ไฟลง', 'ในโจทย์ Speaking & Reading ถ้ากรรมเป็น “ข้อเสนอ งาน หรือคำเชิญ” (turn down an offer / turn down an invitation) แปลว่า “ปฏิเสธอย่างสุภาพ” ไม่ได้แปลว่าหรี่เสียง!', ['turn down an offer', 'turn down the volume', 'turn down a request'], 'phr v', 'ปฏิเสธข้อเสนอ คำเชิญ หรือคำขอ (= reject / decline)', 'He decided to turn down the part-time job offer so he could focus on his final exams.', 'เขาตัดสินใจปฏิเสธข้อเสนองานพาร์ตไทม์เพื่อจะได้ทุ่มเทสมาธิให้กับการสอบปลายภาค', 'phr v', 'หรี่เสียงเพลงหรือลดระดับความร้อน/ความเย็นของเครื่องใช้ไฟฟ้าลง', 'Could you turn down the music a little? My sister is trying to revise in the next room.', 'ช่วยหรี่เสียงเพลงลงสักนิดได้ไหม น้องสาวของฉันกำลังพยายามทบทวนบทเรียนอยู่ในห้องถัดไป'],
    ['take over', 'phr v', 'B1–B2', 'phrasal', 'เข้ามารับช่วงต่อหน้าที่หรือเข้าควบคุมกิจการแทน (= assume control / replace)', 'เจอได้ทั้งในบทสนทนาที่เพื่อนสลับเวรกันดูแลบูท (“I can take over the counter after lunch”) และในข่าวธุรกิจที่บริษัทเข้าซื้อกิจการ', ['take over the shift', 'take over a company', 'take over responsibility'], 'phr v', 'เข้ามารับช่วงต่อหน้าที่การงานหรือรับผิดชอบแทนคนก่อนหน้า', 'Once my morning class finishes at eleven, I will come and take over the registration desk.', 'พอคาบเรียนช่วงเช้าของฉันเลิกตอนสิบเอ็ดโมง ฉันจะมาเปลี่ยนเวรดูแลโต๊ะลงทะเบียนต่อให้เอง', 'phr v', 'เข้าซื้อกิจการหรือเข้าบริหารงานแทนในองค์กร', 'Ms. Ploy will take over as head of the foreign languages department next semester.', 'คุณพลอยจะเข้ารับตำแหน่งเป็นหัวหน้าภาควิชาภาษาต่างประเทศคนใหม่ในภาคเรียนหน้า'],
    ['take off', 'phr v', 'A2–B1', 'phrasal', 'ถอดเสื้อผ้า/รองเท้า/แว่นตาออก (ตรงข้ามกับ put on); เครื่องบินทะยานขึ้นสู่ท้องฟ้า; ประสบความสำเร็จหรือได้รับความนิยมอย่างรวดเร็ว; ลาหยุดงาน (take a day off)', 'ความหมายที่ 3 ออกสอบ Reading บ่อยมาก: ถ้าธุรกิจ เพลง หรือแอปพลิเคชัน “took off” แปลว่า “ประสบความสำเร็จหรือฮิตติดตลาดอย่างรวดเร็ว!”', ['the plane took off', 'take your shoes off', 'her career took off', 'take a day off'], 'phr v', 'เครื่องบินขึ้นจากรันเวย์ หรือถอดเครื่องแต่งกายออก', 'Please take off your shoes before stepping onto the wooden practice floor.', 'กรุณาถอดรองเท้าของคุณออกก่อนก้าวขึ้นไปบนพื้นไม้ของห้องฝึกซ้อม', 'phr v', 'ประสบความสำเร็จหรือได้รับความนิยมพุ่งสูงขึ้นอย่างรวดเร็ว (ใช้กับธุรกิจหรืออาชีพ)', 'Her homemade granola business really took off after a popular food vlogger reviewed it.', 'ธุรกิจกราโนลาโฮมเมดของเธอได้รับความนิยมพุ่งขึ้นอย่างรวดเร็วหลังจากบล็อกเกอร์อาหารชื่อดังมารีวิวให้'],
    ['take up', 'phr v', 'B1–B2', 'phrasal', 'เริ่มหันมาทำกิจกรรมหรืองานอดิเรกใหม่ (take up a hobby/sport); กินพื้นที่หรือใช้เวลาไปมาก (take up space/time); ตอบรับคำท้าหรือข้อเสนอ', '2 ความหมายหลักใน TGAT1: (1) take up + กีฬา/งานอดิเรก = เริ่มหัดทำเป็นงานอดิเรก (เช่น take up cycling) (2) take up + พื้นที่/เวลา = กินพื้นที่หรือกินเวลา (เช่น Large tables take up too much room)', ['take up a new hobby', 'take up too much space', 'take up your time'], 'phr v', 'เริ่มต้นฝึกฝนงานอดิเรก กีฬา หรือทักษะใหม่ๆ', 'My father took up jogging in the park every morning after his doctor’s advice.', 'คุณพ่อของฉันเริ่มหันมาวิ่งจ็อกกิงในสวนสาธารณะทุกเช้าตามคำแนะนำของแพทย์', 'phr v', 'ใช้หรือกินพื้นที่และเวลาไปเป็นจำนวนมาก', 'I will not take up much of your time—I just need your signature on this form.', 'ฉันจะไม่รบกวนเวลาของคุณนาน แค่อยากขอให้คุณช่วยเซ็นชื่อในแบบฟอร์มใบนี้เท่านั้น'],
    ['make up', 'phr v', 'A2–B2', 'phrasal', 'แต่งเรื่องโกหกหรือคิดเรื่องขึ้นมาเอง; คิดเป็นสัดส่วนหรือประกอบขึ้นเป็น (= account for / compose); คืนดีกันหลังทะเลาะ; ชดเชยสิ่งที่ขาดไป (make up for)', 'ในโจทย์กราฟและสถิติ Reading: “Renewable sources make up 30% of the energy supply” แปลว่า “คิดเป็นสัดส่วน 30%...” (= account for) และถ้ามี for ต่อท้าย (make up for lost time) แปลว่า “ชดเชย...”', ['make up for lost time', 'make up thirty percent', 'make up one’s mind'], 'phr v', 'ประกอบขึ้นเป็นสัดส่วน หรือคิดเรื่องราวขึ้นมา (และสำนวน make up one’s mind = ตัดสินใจ)', 'First-year students make up nearly forty percent of the drama club’s current members.', 'นักศึกษาชั้นปีที่หนึ่งคิดเป็นสัดส่วนเกือบสี่สิบเปอร์เซ็นต์ของสมาชิกชมรมละครเวทีในปัจจุบัน', 'phr v', 'ชดเชยเวลาหรือความผิดพลาดที่เสียไป (เมื่อใช้ในรูป make up for + N)', 'The team worked extra hours on Thursday to make up for the time lost during the power cut.', 'ทีมงานทำงานล่วงเวลาเพิ่มในวันพฤหัสบดีเพื่อชดเชยเวลาที่เสียไประหว่างเกิดเหตุไฟดับ'],
    ['bring up', 'phr v', 'B1–B2', 'phrasal', 'หยิบยกประเด็นหรือหัวข้อขึ้นมาพูดในวงสนทนา (= raise a topic); เลี้ยงดูเด็กจนเติบโต (= raise a child)', 'มักเจอในรูป Passive “She was brought up in a small town” (= เติบโตได้รับการเลี้ยงดูมาในเมืองเล็กๆ) หรือ “Don’t bring up that topic at dinner” (= อย่าหยิบยกเรื่องนั้นขึ้นมาพูด)', ['bring up an important point', 'brought up by grandparents', 'bring up a question'], 'phr v', 'หยิบยกหัวข้อหรือประเด็นสำคัญขึ้นมาพูดคุยในที่ประชุม', 'Feel free to bring up any suggestions about the canteen menu at tomorrow’s council meeting.', 'เชิญหยิบยกข้อเสนอแนะใดๆ เกี่ยวกับเมนูโรงอาหารขึ้นมาพูดคุยได้เลยในการประชุมสภาวันพรุ่งนี้', 'phr v', 'เลี้ยงดูและอบรมสั่งสอนเด็กตั้งแต่เล็กจนเติบโต (= raise)', 'He was brought up by his aunt in Chiang Rai before moving to Bangkok for university.', 'เขาได้รับการเลี้ยงดูมาโดยคุณป้าที่จังหวัดเชียงรายก่อนจะย้ายมาเรียนมหาวิทยาลัยที่กรุงเทพฯ'],
    ['carry out', 'phr v', 'B1–B2', 'phrasal', 'ดำเนินการทำ (การทดลอง การสำรวจ การซ่อมแซม หรือตามคำสั่ง) ให้สำเร็จ (= conduct / perform)', 'เป็นคู่พ้องความหมายกับ conduct ที่ออกสอบ Reading Comprehension บ่อยที่สุด: carry out a survey = conduct a survey, carry out repairs, carry out an experiment', ['carry out an experiment', 'carry out repairs', 'carry out a survey'], 'phr v', 'ลงมือดำเนินการวิจัย ทดลอง หรือซ่อมบำรุงตามแผนที่วางไว้ (= conduct)', 'Engineers will carry out routine safety checks on the skytrain tracks after midnight.', 'ทีมวิศวกรจะดำเนินการตรวจสอบความปลอดภัยตามรอบปกติบนรางรถไฟฟ้าหลังเวลาเที่ยงคืน', 'phr v', 'ปฏิบัติตามคำมั่นสัญญาหรือแผนงานให้ลุล่วง', 'The hospital carried out a nationwide study on teenage sleep habits.', 'โรงพยาบาลได้ดำเนินการศึกษาวิจัยระดับประเทศเกี่ยวกับพฤติกรรมการนอนของวัยรุ่น'],
    ['point out', 'phr v', 'A2–B1', 'phrasal', 'ชี้ให้เห็น / ชี้แจงข้อเท็จจริงที่สำคัญให้คนอื่นสังเกตเห็น (point out that... / point out an error)', 'ในโจทย์ Reading มักถามว่า “The author points out that...” ซึ่งแปลว่า “ผู้เขียนชี้ให้เห็นว่า...”', ['point out a mistake', 'point out that', 'as the report points out'], 'phr v', 'ชี้ให้เห็นข้อผิดพลาดหรือชี้แจงข้อเท็จจริงที่สำคัญให้ผู้อื่นทราบ', 'Our tutor pointed out that the word “despite” must never be followed by “of”.', 'ติวเตอร์ของเราชี้ให้เห็นว่าคำว่า “despite” จะต้องไม่ตามหลังด้วยคำว่า “of” เด็ดขาด', 'phr v', 'ชี้บอกตำแหน่งของสถานที่หรือสิ่งของให้ผู้อื่นมองเห็น', 'The tour guide pointed out the oldest clock tower in the city as the boat passed the pier.', 'มัคคุเทศก์ชี้ให้ชมหอนาฬิกาที่เก่าแก่ที่สุดในเมืองขณะที่เรือแล่นผ่านท่าเทียบเรือ'],
    ['find out', 'phr v', 'A1–B1', 'phrasal', 'สืบรู้ / มารู้ความจริงหรือค้นหาข้อมูลจนรู้คำตอบ (= discover information)', 'แยก find vs find out: find = ค้นพบสิ่งของที่หายไป (I found my key) · find out = สืบหาจนรู้ข้อมูลหรือความจริง (I need to find out what time the last bus leaves)', ['find out the truth', 'find out what time', 'find out more information'], 'phr v', 'ค้นหาข้อมูลหรือสืบถามจนได้รู้คำตอบที่ต้องการทราบ', 'Visit the scholarship desk on the ground floor to find out how to apply for travel grants.', 'แวะไปติดต่อที่โต๊ะทุนการศึกษาบนชั้นล่างเพื่อสอบถามข้อมูลวิธีการสมัครขอทุนสนับสนุนค่าเดินทาง', 'phr v', 'มารู้ความจริงในภายหลังเกี่ยวกับเรื่องที่เกิดขึ้น', 'We only found out this morning that the guest speaker’s flight had been rescheduled.', 'พวกเราเพิ่งจะมารู้เมื่อเช้านี้เองว่าเที่ยวบินของวิทยากรรับเชิญถูกเลื่อนตารางเวลาใหม่'],
    ['work out', 'phr v', 'A2–B2', 'phrasal', 'ออกกำลังกาย; คิดคำนวณหรือหาทางแก้ปัญหาได้สำเร็จ (= calculate / solve); ออกมาได้ผลดีราบรื่น (Things worked out well)', 'มี 3 ความหมายที่ออกสอบครบ: (1) ออกกำลังกายในยิม (2) คิดหาคำตอบ/คำนวณตัวเลขออก (work out the total cost) (3) จบลงด้วยดีหรือได้ผลตามแผน (If the plan doesn’t work out...)', ['work out at the gym', 'work out a solution', 'work out the total cost'], 'phr v', 'คิดหาทางออกของปัญหาหรือคำนวณตัวเลขจนได้คำตอบ', 'Have you worked out how much each person needs to pay for the shared camp tent?', 'คุณคำนวณออกหรือยังว่าแต่ละคนต้องจ่ายเงินค่าเช่าเต็นท์ค่ายคนละเท่าไหร่', 'phr v', 'ดำเนินไปจนได้ผลลัพธ์ที่ดี หรือออกกำลังกายเพื่อสุขภาพ', 'Even though we changed our venue at the last minute, the exhibition worked out wonderfully.', 'แม้ว่าพวกเราจะเปลี่ยนสถานที่จัดงานในนาทีสุดท้าย แต่งานนิทรรศการก็ออกมาสำเร็จด้วยดีอย่างน่าประทับใจ'],
    ['get over', 'phr v', 'B1–B2', 'phrasal', 'หายป่วยหรือฟื้นตัวจากอาการเจ็บไข้/ความผิดหวัง (= recover from); ก้าวข้ามอุปสรรคหรือความกลัว', 'ในข้อสอบคู่พ้องความหมาย get over an illness / get over a shock แปลตรงกับคำว่า recover from หรือ overcome!', ['get over a cold', 'get over the disappointment', 'get over stage fright'], 'phr v', 'ฟื้นตัวหายจากอาการเจ็บป่วยหรือทำใจจากความผิดหวังได้ (= recover from)', 'It took him nearly a week to get over the bad flu he caught before the holidays.', 'เขาต้องใช้เวลาเกือบหนึ่งสัปดาห์กว่าจะฟื้นตัวหายจากไข้หวัดใหญ่ที่ติดมาก่อนช่วงวันหยุด', 'phr v', 'เอาชนะความกลัวหรือความประหม่าเมื่อต้องทำสิ่งท้าทาย (= overcome)', 'Practising in front of two close friends helped her get over her fear of public speaking.', 'การฝึกซ้อมพูดต่อหน้าเพื่อนสนิทสองคนช่วยให้เธอก้าวข้ามความกลัวในการพูดในที่สาธารณะได้'],
    ['get rid of', 'phr v', 'A2–B2', 'phrasal', 'กำจัดทิ้ง / โละของที่ไม่ใช้แล้วออกไป (= eliminate / throw away / remove)', 'ใช้ได้กับทั้งการทิ้งสิ่งของเก่าๆ (get rid of old magazines) และการขจัดปัญหากลิ่น/คราบ/นิสัยเสีย (get rid of bad habits)', ['get rid of old clutter', 'get rid of a stain', 'get rid of waste'], 'phr v', 'กำจัดทิ้งหรือโละสิ่งของที่ไม่ต้องการใช้ออกไป (= remove / eliminate)', 'Cleaning the club storage room allowed us to get rid of broken chairs and old posters.', 'การทำความสะอาดห้องเก็บของชมรมช่วยให้พวกเราโละเก้าอี้ที่พังและโปสเตอร์เก่าๆ ทิ้งไปได้', 'phr v', 'ขจัดปัญหา คราบสกปรก หรือกลิ่นไม่พึงประสงค์ให้หมดไป', 'Baking soda and lemon juice can help get rid of unpleasant odours inside a refrigerator.', 'เบกกิ้งโซดาและน้ำมะนาวสามารถช่วยขจัดกลิ่นไม่พึงประสงค์ภายในตู้เย็นให้หมดไปได้'],
    ['cut down on', 'phr v', 'B1–B2', 'phrasal', 'ลดปริมาณการบริโภคหรือการใช้จ่ายลง (= reduce consumption of / cut back on)', 'ออกสอบบ่อยมากในบทอ่านเรื่องสุขภาพและสิ่งแวดล้อม: cut down on sugar / cut down on screen time / cut down on plastic bags (= reduce)', ['cut down on sugar', 'cut down on screen time', 'cut back on expenses'], 'phr v', 'ปรับลดปริมาณการใช้หรือการบริโภคสิ่งใดลงให้น้อยกว่าเดิม (= reduce)', 'My doctor advised me to cut down on sweet drinks and walk at least thirty minutes daily.', 'คุณหมอแนะนำให้ฉันลดปริมาณการดื่มเครื่องดื่มรสหวานลงและเดินอย่างน้อยวันละสามสิบนาที', 'phr v', 'ลดค่าใช้จ่ายหรือเวลาที่ใช้ไปกับสิ่งที่ไม่จำเป็น', 'Installing LED bulbs helped the dormitory cut down on its monthly electricity bill.', 'การติดตั้งหลอดไฟแอลอีดีช่วยให้หอพักลดค่าไฟฟ้าประจำเดือนลงได้'],
    ['keep up with', 'phr v', 'B1–B2', 'phrasal', 'ก้าวตามให้ทันความเร็วหรือการเปลี่ยนแปลง / ติดตามข่าวสารให้ทันเหตุการณ์ (ตรงข้ามกับ fall behind)', 'จำคู่ตรงข้ามในข้อสอบ: keep up with (= catch up with ตามให้ทัน) ↔ fall behind (ตามไม่ทัน/ล้าหลัง)', ['keep up with the news', 'keep up with classmates', 'keep pace with'], 'phr v', 'ก้าวตามความก้าวหน้าให้ทัน หรือติดตามข้อมูลข่าวสารอย่างต่อเนื่อง', 'Reviewing ten vocabulary words every evening makes it easy to keep up with the course.', 'การทบทวนคำศัพท์วันละสิบคำทุกเย็นช่วยให้เรียนตามเนื้อหาของหลักสูตรได้ทันอย่างง่ายดาย', 'phr v', 'ปรับตัวให้ทันกับการเปลี่ยนแปลงทางเทคโนโลยีที่รวดเร็ว', 'Small bookstores must offer online ordering to keep up with changing customer habits.', 'ร้านหนังสือขนาดเล็กต้องมีบริการสั่งซื้อออนไลน์เพื่อให้ก้าวทันพฤติกรรมของลูกค้าที่เปลี่ยนไป'],
    ['live up to', 'phr v', 'B1–B2', 'phrasal', 'ทำได้ดีสมกับความคาดหวังหรือชื่อเสียงที่ตั้งไว้ (มักใช้ในสำนวน live up to one’s expectations / reputation)', 'Collocation บังคับที่ออกสอบ Text Completion บ่อยมาก: live up to expectations = ดีสมกับที่คาดหวังไว้!', ['live up to expectations', 'live up to its reputation', 'live up to a promise'], 'phr v', 'มีคุณภาพหรือผลงานดีสมกับความคาดหวังหรือชื่อเสียงที่เลื่องลือ', 'The newly renovated science museum truly lived up to all our expectations.', 'พิพิธภัณฑ์วิทยาศาสตร์ที่เพิ่งปรับปรุงใหม่มีคุณภาพยอดเยี่ยมสมกับความคาดหวังของพวกเราทุกประการ', 'phr v', 'รักษาคำมั่นสัญญาหรือมาตรฐานที่เคยประกาศไว้', 'The scholarship winners worked hard to live up to the trust placed in them.', 'ผู้ได้รับทุนการศึกษาตั้งใจทำงานอย่างหนักเพื่อให้สมกับความไว้วางใจที่ได้รับ'],
    ['do away with', 'phr v', 'B2', 'phrasal', 'ยกเลิกหรือขจัดสิ่งล้าสมัยให้หมดไป (= abolish / get rid of)', 'เป็น Phrasal Verb คู่พ้องของ abolish (ยกเลิกกฎ/ธรรมเนียมเก่า) ที่ชอบออกข้อสอบพาร์ต Synonym & Cloze', ['do away with paper tickets', 'do away with outdated rules', 'do away with fees'], 'phr v', 'ยกเลิกระบบหรือกฎเกณฑ์เก่าที่ล้าสมัยแล้วเปลี่ยนไปใช้วิธีใหม่แทน (= abolish)', 'Many city bus lines have done away with paper tickets in favour of contactless cards.', 'สายรถประจำทางในเมืองหลายสายได้ยกเลิกการใช้ตั๋วกระดาษแล้วหันมาใช้บัตรแตะจ่ายแทน', 'phr v', 'ขจัดขั้นตอนที่ซ้ำซ้อนไม่จำเป็นออกไป', 'The updated registration portal does away with the need to queue at the counter.', 'ระบบลงทะเบียนออนไลน์โฉมใหม่ช่วยขจัดความจำเป็นในการต้องมายืนต่อคิวที่เคาน์เตอร์'],
    ['stand for', 'phr v', 'A2–B2', 'phrasal', 'ย่อมาจากคำว่า... (ใช้กับอักษรย่อ เช่น TGAT stands for...); ยืนหยัดเป็นตัวแทนของแนวคิด; ยอมทนกับพฤติกรรมแย่ๆ (มักใช้ในรูปปฏิเสธ will not stand for)', 'ความหมายแรกทุกคนคุ้นดี (ย่อมาจาก...) แต่ในบทสนทนาหรือบทอ่านถ้าเป็นประโยคปฏิเสธ “The coach won’t stand for lateness” แปลว่า “โค้ชจะไม่ยอมทนกับเรื่องการมาสายเด็ดขาด (= won’t tolerate)”', ['What does it stand for?', 'stand for fairness', 'will not stand for'], 'phr v', 'เป็นตัวย่อที่มีความหมายเต็มมาจากคำว่า... หรือเป็นสัญลักษณ์แทนคุณค่าใด', 'Do you know what the letters “QR” in a QR code actually stand for?', 'คุณทราบไหมว่าตัวอักษร “QR” ในคิวอาร์โค้ดจริงๆ แล้วย่อมาจากคำว่าอะไร', 'phr v', 'ยอมอดทนต่อการกระทำที่ไม่เหมาะสม (มักใช้ในรูปปฏิเสธ = tolerate)', 'The library supervisor will not stand for loud phone calls inside the quiet reading zone.', 'หัวหน้าดูแลห้องสมุดจะไม่ยอมปล่อยให้มีการคุยโทรศัพท์เสียงดังภายในโซนอ่านหนังสือเงียบโดยเด็ดขาด'],
    ['break down', 'phr v', 'A2–B2', 'phrasal', 'เครื่องยนต์หรือรถเสียกลางทาง; การเจรจาหรือระบบล่มล้มเหลว; แยกย่อยข้อมูลหรือย่อยสลายสาร (break down data / plastic)', '3 บริบทใน TGAT1: (1) รถบัส/เครื่องจักรพังเสีย (The bus broke down) (2) แยกแยะข้อมูลเป็นหมวดย่อยให้เข้าใจง่าย (break down the figures by age group) (3) ย่อยสลายตามธรรมชาติ (= decompose)', ['the bus broke down', 'break down into smaller tasks', 'break down plastic waste'], 'phr v', 'เครื่องจักรหรือยานพาหนะเกิดขัดข้องหยุดทำงานกะทันหัน', 'Our shuttle bus broke down on the highway, so the driver called a replacement van.', 'รถบัสรับส่งของพวกเราเกิดเสียกลางทางหลวง คนขับจึงโทรเรียกรถตู้สำรองมารับแทน', 'phr v', 'แบ่งแยกงานใหญ่หรือข้อมูลสถิติออกเป็นส่วนย่อยๆ หรือย่อยสลายสารเคมี', 'It is much easier to revise for TGAT1 when you break down the syllabus into weekly goals.', 'การทบทวนเพื่อสอบ TGAT1 จะง่ายขึ้นมากเมื่อคุณแบ่งเนื้อหาหลักสูตรออกเป็นเป้าหมายรายสัปดาห์']
  ];

  A1_B2_WAVE2_COMPACT.forEach(function (row) {
    A1_B2_BRIDGE_PACK.push({
      w: row[0], pos: row[1], cefr: row[2], group: row[3],
      th: row[4], clarity: row[5], col: row[6],
      senses: [
        { pos: row[7], meaning: row[8], example: row[9], translation: row[10] },
        { pos: row[11], meaning: row[12], example: row[13], translation: row[14] }
      ]
    });
  });

  var A2_B1_CONFUSED_PAIRS = [
    { a: 'sensible', b: 'sensitive', note: 'sensible = มีเหตุผล/รอบคอบในทางปฏิบัติ (a sensible decision) · sensitive = อ่อนไหวง่าย/ไวต่อสิ่งกระตุ้นหรือข้อมูลลับ (sensitive to criticism / sensitive data)' },
    { a: 'economic', b: 'economical', note: 'economic = เกี่ยวกับระบบเศรษฐกิจของประเทศ (economic growth) · economical = ประหยัดเงินหรือพลังงาน คุ้มค่าไม่สิ้นเปลือง (an economical car)' },
    { a: 'priceless', b: 'worthless', note: 'priceless = ล้ำค่ามหาศาลจนประเมินราคาไม่ได้ (priceless artwork) · worthless = ไร้ค่า/ไม่มีมูลค่าหรือใช้ประโยชน์ไม่ได้เลย' },
    { a: 'industrial', b: 'industrious', note: 'industrial = เกี่ยวกับโรงงานและภาคอุตสาหกรรม (industrial estate) · industrious = ขยันหมั่นเพียร (= hard-working / diligent)' },
    { a: 'respective', b: 'respectful / respectable', note: 'respective = ของแต่ละคนตามลำดับ (their respective rooms) · respectful = แสดงความเคารพสุภาพต่อผู้อื่น · respectable = น่านับถือ/ดีงามน่าพอใจ' },
    { a: 'hard', b: 'hardly', note: 'hard (adj./adv.) = ยาก หรือ อย่างหนัก/ขยัน (work hard) · hardly (adv.) = แทบจะไม่...เลย (= almost not — มีความหมายเป็นปฏิเสธ ห้ามใส่ not ซ้ำ)' },
    { a: 'shortly', b: 'briefly', note: 'shortly = ในอีกไม่ช้า / เร็วๆ นี้ (= soon เช่น The meeting will start shortly) · briefly = อย่างสั้นกระชับ (explain briefly)' },
    { a: 'lately', b: 'late', note: 'lately = ในช่วงไม่นานมานี้ (= recently มักใช้กับ Present Perfect) · late = มาสาย หรือ ดึก (arrive late / work late)' },
    { a: 'used to + V1', b: 'be used to + V-ing', note: 'used to + V1 = เคยทำในอดีตแต่ตอนนี้เลิกแล้ว · be/get used to + คำนามหรือ V-ing = คุ้นชินกับ... (= be accustomed to + V-ing)' },
    { a: 'fit', b: 'suit / match', note: 'fit = ขนาดหรือไซส์พอดีตัว · suit = เข้ากับบุคลิกหรือสะดวกกับตารางเวลาของคนนั้น · match = สีหรือลวดลายเข้าคู่กัน' },
    { a: 'expect', b: 'hope / wait', note: 'expect (+ to V) = คาดว่าจะเกิดตามเหตุผลหรือกำหนดการ · hope = หวังอยากให้เกิด · wait (for) = รอคอยเวลา' },
    { a: 'remind', b: 'remember', note: 'remind (+ คน + to V / of N) = เตือนให้คนอื่นนึกออก · remember = ตัวเราเองจำได้หรือนึกออกเอง' },
    { a: 'raise', b: 'rise / arise', note: 'raise (raised-raised) = ยกขึ้น/เพิ่ม/ระดมทุน (ต้องมีกรรมตามหลังเสมอ) · rise (rose-risen) = เพิ่มสูงขึ้นเอง (ไม่มีกรรม) · arise (arose-arisen) = ปัญหาหรือโอกาสเกิดขึ้น (ไม่มีกรรม มักคู่กับ arise from)' },
    { a: 'lay', b: 'lie', note: 'lay (laid-laid) = วางสิ่งของลง (ต้องมีกรรมตามหลังเสมอ เช่น lay the book on the table) · lie (lay-lain) = นอนลงหรือตั้งอยู่ (ไม่มีกรรม เช่น lie down to rest)' },
    { a: 'beside', b: 'besides', note: 'beside (ไม่มี s) = อยู่ข้างๆ (sit beside me) · besides (มี s) = นอกจากนี้ / นอกเหนือจาก (= in addition to)' },
    { a: 'look over', b: 'overlook', note: 'look over = ตรวจดูหรืออ่านทวนเอกสาร · overlook = มองข้ามไป / เผลอลืมสังเกตเห็น (หรือมองลงไปเห็นวิวจากมุมสูง)' },
    { a: 'come up with', b: 'come up against', note: 'come up with = คิดไอเดียหรือทางออกขึ้นมาได้ · come up against = ต้องเผชิญหน้ากับอุปสรรคหรือปัญหา' },
    { a: 'fee', b: 'fare / fine', note: 'fee = ค่าธรรมเนียม/ค่าสมัคร/ค่าเล่าเรียน · fare = ค่าโดยสารรถ/เรือ/เครื่องบิน · fine = ค่าปรับเมื่อทำผิดกฎ' },
    { a: 'shade', b: 'shadow', note: 'shade = ร่มเงาเย็นๆ สำหรับหลบแดด (sit in the shade) · shadow = เงาดำที่เป็นรูปร่างของคนหรือวัตถุทาบลงบนพื้น' },
    { a: 'council', b: 'counsel', note: 'council = สภาหรือคณะกรรมการ (student council, city council) · counsel = คำแนะนำปรึกษา หรือทนายความ' },
    { a: 'tired from', b: 'tired of', note: 'tired from = เหนื่อยล้าทางร่างกายเพราะทำสิ่งนั้นมา · tired of = เบื่อหน่ายทางใจกับเรื่องเดิมซ้ำๆ (= sick of / fed up with)' },
    { a: 'in case of', b: 'in case', note: 'in case of + คำนาม = ในกรณีที่เกิด... (in case of rain) · in case + ประโยค S+V = เผื่อว่า... (Take an umbrella in case it rains)' },
    { a: 'despite / in spite of', b: 'although / even though', note: 'despite (ห้ามมี of!) และ in spite of ต้องตามด้วย “คำนาม หรือ V-ing” เสมอ · ส่วน although / even though ต้องตามด้วยประโยค “ประธาน + กริยาแท้ (S + V)”' },
    { a: 'because of / due to / owing to', b: 'because / since / as', note: 'because of, due to, owing to เป็นบุพบท ต้องตามด้วย “คำนาม หรือ V-ing” · ส่วน because, since, as เป็นคำเชื่อม ต้องตามด้วยประโยค “ประธาน + กริยาแท้ (S + V)”' },
    { a: 'instead of', b: 'instead', note: 'instead of ต้องมี “คำนาม หรือ V-ing” ตามหลังทันที (instead of driving) · ส่วน instead ล้วนๆ เป็น Adverb วางท้ายประโยคหรือต้นประโยคโดยไม่มีคำนามตามหลัง' },
    { a: 'on the other hand', b: 'on the contrary', note: 'on the other hand = ในอีกแง่มุมหนึ่ง (เทียบสองด้านของเรื่องเดียวกัน) · on the contrary = ตรงกันข้ามกับที่เพิ่งปฏิเสธไปเลยต่างหาก! (ใช้ต่อท้ายประโยคปฏิเสธ)' },
    { a: 'put off', b: 'call off', note: 'put off = เลื่อนเวลาออกไปก่อน (= postpone) · call off = สั่งยกเลิกงานทิ้งไปเลย (= cancel)' },
    { a: 'borrow', b: 'lend', note: 'borrow = ขอยืมเข้าหาตัวเรา (คู่กับ borrow from) · lend = ให้คนอื่นยืมออกไป (คู่กับ lend to หรือ lend + คน + ของ)' },
    { a: 'win', b: 'beat / earn / gain', note: 'win + รางวัล/การแข่งขัน (ห้ามตามด้วยชื่อคู่แข่ง!) · beat + ชื่อคู่แข่ง (เอาชนะคู่ต่อสู้) · earn + เงินเดือน/ความเคารพ · gain + ประสบการณ์/น้ำหนัก/ความเร็ว' },
    { a: 'near', b: 'nearly', note: 'near = อยู่ใกล้ในแง่ระยะทางหรือเวลา (near the station / in the near future) · nearly = เกือบจะครบจำนวนหรือเกือบเสร็จ (= almost)' },
    { a: 'high', b: 'highly', note: 'high (adj./adv.) = สูงทางกายภาพ (fly high) · highly (adv.) = อย่างยิ่ง / ในระดับคุณภาพสูงมาก (highly recommended, highly likely)' },
    { a: 'found (find)', b: 'found (founded)', note: 'found เป็นช่อง 2/3 ของ find = ค้นพบ · แต่ถ้าเป็นกริยาช่อง 1 found – founded – founded แปลว่า “ก่อตั้งองค์กรหรือสถาบัน”' },
    { a: 'desert', b: 'dessert', note: 'desert (s ตัวเดียว) = ทะเลทราย (n.) หรือ ทอดทิ้งให้ร้าง (v.) · dessert (s สองตัว) = ขนมหวานหลังมื้ออาหาร' },
    { a: 'remember to do', b: 'remember doing', note: 'remember/forget + to V1 = ไม่ลืม/ลืมที่จะทำสิ่งนั้น (ยังไม่ได้ทำ) · remember/forget + V-ing = จำได้/ลืมภาพความทรงจำว่าเคยทำไปแล้วในอดีต' }
  ];

  /* ---- Register 1: Real-Length Passages into TGAT1_READING ---- */
  function registerReading() {
    W.TGAT1_READING = W.TGAT1_READING || { version: '1.1.0', passages: [] };
    if (!Array.isArray(W.TGAT1_READING.passages)) W.TGAT1_READING.passages = [];
    var existing = {};
    W.TGAT1_READING.passages.forEach(function (p) { if (p && p.id) existing[p.id] = 1; });
    REAL_PASSAGES.forEach(function (p) {
      if (!existing[p.id]) W.TGAT1_READING.passages.push(p);
    });
  }

  /* ---- Register 2: Expanded Grammar/Reading/QR items into TGAT1_STRUCTURE_EXTRA ---- */
  function registerGrammar() {
    var se = W.TGAT1_STRUCTURE_EXTRA;
    if (!se || !Array.isArray(se.items)) return;
    EXTRA_GRAMMAR.forEach(function (raw) {
      if (se.byId && se.byId[raw.i]) return;
      var cat = raw.cat || (raw.f.indexOf('qr.') === 0 ? 'qr' : (raw.f.indexOf('rc.') === 0 ? 'rc' : 'tc'));
      var x = {
        i: raw.i, f: raw.f, s: raw.s || '', p: raw.p || '', o: raw.o, a: raw.a, h: raw.h, w: raw.w, d: raw.d,
        prompt: raw.p || 'เลือกคำตอบที่ถูกต้องที่สุดเพื่อเติมช่องว่าง',
        ctx: raw.s || '', options: raw.o, answer: raw.a, explanation: raw.w, hint: raw.h,
        difficulty: raw.d, category: cat
      };
      se.items.push(x);
      if (se.byId) se.byId[x.i] = x;
      if (se.byFamily) {
        if (!se.byFamily[x.f]) {
          se.byFamily[x.f] = [];
          if (Array.isArray(se.families)) se.families.push(x.f);
        }
        se.byFamily[x.f].push(x.i);
      }
    });
  }

  /* ---- Helper: Safely inspect word senses without prematurely triggering lazy getters ---- */
  function readOwnSenses(w) {
    if (!w) return [];
    var desc = Object.getOwnPropertyDescriptor(w, 'senses');
    if (desc && typeof desc.get === 'function') {
      // Only materialize lazy getter if __TGAT1_SENSES is already loaded in memory
      if (!Array.isArray(W.__TGAT1_SENSES)) return [];
    }
    return Array.isArray(w.senses) ? w.senses : [];
  }

  /* ---- Helper: Attach __TGAT1_SENSES strictly via lazySenses index & add Thai clarity notes (zero fake sentences!) ---- */
  function upgradeAllPolysemyAndBridgeWords(words, phrases, phraseMap) {
    var rawSenses = W.__TGAT1_SENSES;
    var lazyIdx = W.__TGAT1_DATA && Array.isArray(W.__TGAT1_DATA.lazySenses) ? W.__TGAT1_DATA.lazySenses : null;
    if (Array.isArray(rawSenses) && lazyIdx) {
      for (var k = 0; k < lazyIdx.length && k < rawSenses.length; k++) {
        var wi = lazyIdx[k];
        var targetW = words[wi];
        if (!targetW || !Array.isArray(rawSenses[k]) || !rawSenses[k].length) continue;
        var curDesc = Object.getOwnPropertyDescriptor(targetW, 'senses');
        var hasRealOwn = curDesc && !curDesc.get && Array.isArray(curDesc.value) && curDesc.value.length > 0;
        if (!hasRealOwn) {
          Object.defineProperty(targetW, 'senses', {
            value: rawSenses[k],
            writable: true,
            configurable: true,
            enumerable: true
          });
        }
      }
    }

    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      if (!w || !w.w) continue;
      w._studioIndex = i;
      var rawTh = String(w.th || '').trim();
      var rawPos = String(w.pos || 'n').trim();
      var thParts = rawTh.split(/\s*;\s*/).map(function (s) { return s.trim(); }).filter(Boolean);
      var posParts = rawPos.split(/\s*\/\s*/).map(function (s) { return s.trim(); }).filter(Boolean);
      var isMultiMeaning = thParts.length >= 2;
      var isMultiPos = posParts.length >= 2;
      var curSenses = readOwnSenses(w);

      if (!w.clarityNote && (isMultiMeaning || isMultiPos || curSenses.length >= 2)) {
        if (isMultiPos && isMultiMeaning) {
          w.clarityNote = 'คำนี้เป็นได้หลายชนิดคำ (' + posParts.join(' / ') + ') และเปลี่ยนความหมายตามตำแหน่งในประโยค: (1) ' + thParts[0] + ' · (2) ' + thParts.slice(1).join(' / ') + ' — ให้ดูว่าวางหลัง a/the (คำนาม) หรือตามหลังประธาน/to (กริยา) ก่อนแปล';
        } else if (isMultiPos) {
          w.clarityNote = 'ระวังการสลับชนิดคำในข้อสอบ (' + posParts.join(' / ') + '): คำว่า “' + w.w + '” ทำหน้าที่ได้มากกว่า 1 ชนิดคำในรูปสะกดเดียวกัน ให้สังเกตคำนำหน้าและโครงสร้างประโยคข้างเคียงเพื่อระบุว่าเป็น ' + posParts.join(' หรือ ');
        } else if (thParts.length >= 2) {
          w.clarityNote = 'แยกความหมายตามบริบทให้ครบ 100%: ความหมายที่ 1 คือ “' + thParts[0] + '” แต่ในบทอ่านหรือบทสนทนา TGAT1 อาจออกในความหมายที่ 2 คือ “' + thParts.slice(1).join(' / ') + '”';
        } else if (curSenses.length >= 2) {
          w.clarityNote = 'คำหลายบริบทในข้อสอบ TGAT1: (1) ' + (curSenses[0].meaning || '') + ' · (2) ' + (curSenses[1].meaning || '');
        }
      }

      // Promote Level A multi-meaning/multi-POS words & Level B multi-POS words into bridgeCore so the A1-B1 Clarity tab covers 700+ core items
      if (!w.bridgeCore && (isMultiMeaning || isMultiPos || curSenses.length >= 2)) {
        var promote = (w.level === 'A') || (w.level === 'B' && isMultiPos);
        if (promote) {
          w.bridgeCore = true;
          w.cefr = w.level === 'A' ? 'A1–A2' : 'A2–B1';
          if (/\s/.test(w.w) || /phr/.test(rawPos)) {
            w.bridgeGroup = /prep|conj|phrase/.test(rawPos) ? 'frame' : 'phrasal';
          } else if (/adv|adj|det|prep|conj/.test(rawPos) && !isMultiPos) {
            w.bridgeGroup = 'nuance';
          } else {
            w.bridgeGroup = 'polysemy';
          }
        }
      }

      if (w.clarityNote) {
        w._studioSearch = [
          w.w, w.th, w.pos, w.cat, w.level,
          w.cefr || '', w.clarityNote || '',
          (w.collocations || []).join(' ')
        ].join(' ').toLowerCase();
      }
    }
  }

  /* ---- Register 3: Enrich STUDIO_DATA.words, phrases & confused with VOCAB_BOOST + A1_B2_BRIDGE_PACK ---- */
  function mergeVocabBoost() {
    try {
      var studio = (W.__TGAT1_DATA && W.__TGAT1_DATA.studio) || W.STUDIO_DATA;
      var words = studio && Array.isArray(studio.words) ? studio.words : null;
      if (!words || !words.length) return 0;
      var map = {};
      for (var i = 0; i < words.length; i++) {
        var it = words[i];
        if (it && it.w) {
          it._studioIndex = i;
          map[String(it.w).toLowerCase()] = it;
        }
      }
      var merged = 0;
      VOCAB_BOOST.forEach(function (b) {
        var key = b.w.toLowerCase();
        var target = map[key];
        if (!target) {
          var inferredPos = 'adj';
          if (b.fam) {
            if (b.fam.v && b.fam.v.toLowerCase() === key) inferredPos = 'v';
            else if (b.fam.n && b.fam.n.toLowerCase() === key) inferredPos = 'n';
            else if (b.fam.adv && b.fam.adv.toLowerCase() === key) inferredPos = 'adv';
          }
          target = {
            w: b.w, pos: inferredPos, th: b.th,
            cat: 'คำศัพท์ออกสอบ TGAT1', level: 'B', source: 'TGAT1 Core Pack',
            _studioIndex: words.length
          };
          words.push(target);
          map[key] = target;
        }
        if (!target.ipa && b.ipa) target.ipa = b.ipa;
        if (!target.synonyms || !target.synonyms.length) target.synonyms = b.syn.slice();
        if (!target.antonyms || !target.antonyms.length) target.antonyms = b.ant.slice();
        if (!target.collocations || !target.collocations.length) target.collocations = b.col.slice();
        if (!target.wordFamily) target.wordFamily = b.fam;
        if (Array.isArray(b.senses) && b.senses.length) {
          var ownS = readOwnSenses(target);
          if (!ownS.length) {
            target.senses = b.senses.map(function (s) {
              return { pos: s.pos, meaning: s.meaning, example: s.example, translation: s.translation };
            });
          }
        }
        merged++;
      });

      var bridgeCat = 'ศัพท์พื้นฐานปราบเซียน (A1–B1 รู้ให้ครบ 100%)';
      var phrases = studio && Array.isArray(studio.phrases) ? studio.phrases : [];
      var phraseMap = {};
      for (var pi = 0; pi < phrases.length; pi++) {
        if (phrases[pi] && phrases[pi].w) phraseMap[String(phrases[pi].w).toLowerCase()] = phrases[pi];
      }

      A1_B2_BRIDGE_PACK.forEach(function (item) {
        var cleanW = String(item.w || '').trim();
        var key = cleanW.toLowerCase();
        var target = map[key];
        var lvl = item.cefr && item.cefr.indexOf('A1') === 0 ? 'A' : 'B';
        if (!target) {
          target = {
            w: cleanW === 'Wait' ? 'wait' : cleanW,
            pos: item.pos || 'v',
            th: item.th,
            cat: bridgeCat,
            level: lvl,
            source: 'A1–B2 Bridge Core · TGAT1',
            _studioIndex: words.length
          };
          words.push(target);
          map[key] = target;
        } else {
          if (item.th && String(target.th || '').length < item.th.length) {
            target.th = item.th;
          }
        }
        target.bridgeCore = true;
        target.bridgeGroup = item.group || 'polysemy';
        target.cefr = item.cefr || 'A2–B1';
        if (item.clarity) target.clarityNote = item.clarity;
        if (Array.isArray(item.col) && item.col.length) {
          var existingCol = Array.isArray(target.collocations) ? target.collocations.slice() : [];
          item.col.forEach(function (c) {
            if (existingCol.indexOf(c) < 0) existingCol.push(c);
          });
          target.collocations = existingCol;
        }
        if (Array.isArray(item.senses) && item.senses.length) {
          target.senses = item.senses.map(function (s) {
            return { pos: s.pos, meaning: s.meaning, example: s.example, translation: s.translation };
          });
        }
        target._studioSearch = [
          target.w, target.th, target.pos, target.cat, target.level,
          target.cefr || '', target.clarityNote || '',
          (target.collocations || []).join(' ')
        ].join(' ').toLowerCase();

        // Also register phrasal verbs & conversational/connector frames in STUDIO_DATA.phrases
        if ((item.group === 'phrasal' || item.group === 'frame') && phrases && !phraseMap[key]) {
          var s0 = (item.senses && item.senses[0]) || {};
          var pEntry = {
            w: target.w,
            th: item.th,
            type: item.group === 'phrasal' ? 'Phrasal Verbs (A2–B2)' : 'Connectors & Speaking Frames',
            context: item.clarity || '',
            example: s0.example || '',
            translation: s0.translation || '',
            exTh: s0.translation || '',
            source: 'A1–B2 Bridge Core · TGAT1'
          };
          pEntry._studioSearch = [pEntry.w, pEntry.th, pEntry.type, pEntry.context, pEntry.example, pEntry.translation].join(' ').toLowerCase();
          phrases.push(pEntry);
          phraseMap[key] = pEntry;
        }
        merged++;
      });

      // Automatically upgrade all 1,044 multi-meaning/multi-POS words & promote Level A/B polysemy into bridgeCore
      upgradeAllPolysemyAndBridgeWords(words, phrases, phraseMap);

      if (studio && Array.isArray(studio.confused)) {
        var confMap = {};
        studio.confused.forEach(function (c) {
          if (c && c.a && c.b) confMap[(c.a + '::' + c.b).toLowerCase()] = 1;
        });
        A2_B1_CONFUSED_PAIRS.forEach(function (cp) {
          var ck = (cp.a + '::' + cp.b).toLowerCase();
          if (!confMap[ck]) {
            var row = { a: cp.a, b: cp.b, note: cp.note, _studioSearch: [cp.a, cp.b, cp.note].join(' ').toLowerCase() };
            studio.confused.unshift(row);
            confMap[ck] = 1;
          }
        });
      }
      linkAllSystems(studio);
      return merged;
    } catch (_) { return 0; }
  }

  /* ============================================================================
     Register 3B: Unified System Linker — Connects 4,217 Words, 727 A1–B2 Bridge
     Items & 697 Phrases/Connectors into Learning Hub (36 Chapters), Legacy Mini-Games
     (V, EX, SYN, ANT), Word Sprint, Grammar Clinic, Reading & Speaking Trainers
     ============================================================================ */
  function linkAllSystems(studio) {
    try {
      studio = studio || (W.__TGAT1_DATA && W.__TGAT1_DATA.studio) || W.STUDIO_DATA;
      if (!studio || !Array.isArray(studio.words)) return;
      var words = studio.words;
      var phrases = Array.isArray(studio.phrases) ? studio.phrases : [];
      var D = W.__TGAT1_DATA || {};

      // 1. Sync into Legacy Mini-Game arrays (W.V, D.EX, D.SYN, D.ANT)
      if (Array.isArray(W.V)) {
        var vMap = {};
        for (var vi = 0; vi < W.V.length; vi++) {
          if (W.V[vi] && W.V[vi][0]) vMap[String(W.V[vi][0]).toLowerCase()] = vi;
        }
        words.forEach(function (w) {
          if (!w || !w.w) return;
          var k = String(w.w).toLowerCase();
          var idx = vMap[k];
          var firstEx = (w.senses && w.senses[0] && w.senses[0].example) || '';
          if (idx === undefined) {
            idx = W.V.length;
            var lvl = w.bridgeCore ? 'S' : (w.level || 'B');
            W.V.push([w.w, cleanThaiGloss(w.th), w.pos || 'n', lvl]);
            vMap[k] = idx;
          }
          if (D.EX && firstEx && !D.EX[idx]) D.EX[idx] = firstEx;
          if (D.SYN && Array.isArray(w.synonyms) && w.synonyms.length && !D.SYN[idx]) D.SYN[idx] = w.synonyms.slice(0, 4);
          if (D.ANT && Array.isArray(w.antonyms) && w.antonyms.length && !D.ANT[idx]) D.ANT[idx] = w.antonyms.slice(0, 4);
        });
        phrases.forEach(function (p) {
          if (!p || !p.w) return;
          var k = String(p.w).toLowerCase();
          if (vMap[k] === undefined) {
            var idx = W.V.length;
            W.V.push([p.w, cleanThaiGloss(p.th), p.type || 'phrase', 'A']);
            vMap[k] = idx;
            if (D.EX && p.example) D.EX[idx] = p.example;
          }
        });
      }

      // 2. Sync into Learning Hub (W.TGAT1_PATH_DATA: words, phrases & 36 chapters)
      var PD = W.TGAT1_PATH_DATA;
      if (PD) {
        PD.words = PD.words || {};
        PD.phrases = PD.phrases || {};

        words.forEach(function (w, idx) {
          if (!w || !w.w) return;
          var ownSenses = readOwnSenses(w);
          var s0 = ownSenses[0] || {};
          var existing = PD.words[w.w] || {};
          PD.words[w.w] = Object.assign({}, existing, {
            w: existing.w || w.w,
            th: existing.th || w.th || '',
            pos: existing.pos || w.pos || 'n',
            lvl: w.level || existing.lvl || 'B1',
            cefr: w.cefr || existing.cefr || '',
            ex: existing.ex || s0.example || '',
            exTh: existing.exTh || s0.translation || '',
            clarityNote: w.clarityNote || existing.clarityNote || '',
            senses: ownSenses.length ? ownSenses : (existing.senses || []),
            bridgeCore: !!(w.bridgeCore || existing.bridgeCore),
            bridgeGroup: w.bridgeGroup || existing.bridgeGroup || '',
            _studioIndex: Number.isInteger(w._studioIndex) ? w._studioIndex : idx
          });
        });

        phrases.forEach(function (p, idx) {
          if (!p || !p.w) return;
          var existing = PD.phrases[p.w] || {};
          var realExTh = existing.exTh || p.translation || p.exTh || '';
          PD.phrases[p.w] = Object.assign({}, existing, {
            w: existing.w || p.w,
            th: existing.th || p.th || '',
            cat: p.type || existing.cat || 'phrase',
            ex: existing.ex || p.example || '',
            exTh: realExTh,
            context: p.context || existing.context || '',
            _phraseIndex: idx
          });
        });

        if (Array.isArray(PD.chapters) && PD.chapters.length) {
          if (W.TGAT1HubOpt && typeof W.TGAT1HubOpt.invalidateCorpusCache === 'function') {
            W.TGAT1HubOpt.invalidateCorpusCache();
          }
          var idxObj = (W.TGAT1HubOpt && typeof W.TGAT1HubOpt.getCorpusIndex === 'function')
            ? W.TGAT1HubOpt.getCorpusIndex(words, phrases)
            : null;
          var polyList = idxObj ? idxObj.polysemy : words.filter(function (w) { return w && w.bridgeCore && w.bridgeGroup === 'polysemy'; });
          var nuanceList = idxObj ? idxObj.nuance : words.filter(function (w) { return w && w.bridgeCore && w.bridgeGroup === 'nuance'; });
          var phrasalList = idxObj ? idxObj.phrasal : words.filter(function (w) { return w && w.bridgeCore && w.bridgeGroup === 'phrasal'; });
          var frameList = idxObj ? idxObj.frame : words.filter(function (w) { return w && w.bridgeCore && w.bridgeGroup === 'frame'; });

          PD.chapters.forEach(function (ch, cIdx) {
            if (!ch) return;
            var ph = (W.TGAT1HubOpt && typeof W.TGAT1HubOpt.getChapterPhase === 'function')
              ? W.TGAT1HubOpt.getChapterPhase(cIdx + 1)
              : { phase: cIdx < 12 ? 1 : (cIdx < 24 ? 2 : 3), cefr: cIdx < 12 ? 'A1–A2+' : (cIdx < 24 ? 'B1' : 'B1+–B2') };
            var phaseOffset = cIdx % 12;
            var pickSlice = function (arr, perCh, offsetIdx) {
              if (!arr || !arr.length) return [];
              var out = [];
              var base = (offsetIdx != null ? offsetIdx : cIdx) * perCh;
              for (var k = 0; k < perCh; k++) {
                var item = arr[(base + k) % arr.length];
                if (item && out.indexOf(item) < 0) out.push(item);
              }
              return out;
            };
            var pPoly = idxObj && idxObj.phasePoly ? idxObj.phasePoly[ph.phase] : polyList;
            var pNuance = idxObj && idxObj.phaseNuance ? idxObj.phaseNuance[ph.phase] : nuanceList;
            var pPhrasal = idxObj && idxObj.phasePhrasal ? idxObj.phasePhrasal[ph.phase] : phrasalList;
            var pFrame = idxObj && idxObj.phaseFrame ? idxObj.phaseFrame[ph.phase] : frameList;
            ch.phase = ph.phase;
            ch.cefr = ph.cefr;
            ch.bridgeByCat = {
              polysemy: pickSlice(pPoly, 6, phaseOffset),
              nuance: pickSlice(pNuance, 4, phaseOffset),
              phrasal: pickSlice(pPhrasal, 5, phaseOffset),
              frame: pickSlice(pFrame, 4, phaseOffset)
            };
            ch.linkedPhrases = pickSlice(phrases, 10, cIdx);
          });
        }
      }
    } catch (_) {}
  }

  /* ============================================================================
     Register 4: TGAT1 All-Corpus Question Bank & Generator Engine (TGAT1_CORPUS_DRILL)
     Generates & serves authentic 4-choice TGAT1 questions across EVERY word (4,300+),
     EVERY phrase/idiom/phrasal verb (680+), EVERY connector/frame, and EVERY confusable pair!
     Upgraded in v56.1 with 4-Stage Mastery Adaptive Selection, Fuzzy Clarity Drill,
     6 Milestone Spiral Boss Reviews, Memoized Index, and Two-Way Learning Hub Sync.
     ============================================================================ */
  var CORPUS_RUN = null;

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function primaryPos(posStr, wordStr) {
    var p = String(posStr || '').toLowerCase();
    if (/phr/.test(p)) return 'phrasal';
    if (/conj|prep|phrase/.test(p) || /\s/.test(String(wordStr || '').trim())) return 'connector';
    var first = p.split('/')[0].trim();
    if (first === 'v' || first === 'n' || first === 'adj' || first === 'adv') return first;
    if (/adj/.test(p)) return 'adj';
    if (/adv/.test(p)) return 'adv';
    if (/v/.test(p)) return 'v';
    return 'n';
  }

  function cleanThaiGloss(thStr) {
    var s = String(thStr || '').trim();
    if (!s) return 'ความหมายตามบริบท';
    var parts = s.split(/\s*;\s*/).filter(Boolean);
    if (parts.length >= 2) return parts.slice(0, 2).join(' · ');
    return parts[0];
  }

  var IRREGULAR_FORMS = {
    be: ['am', 'is', 'are', 'was', 'were', 'been', 'being'],
    become: ['became', 'becoming'],
    begin: ['began', 'begun', 'beginning'],
    break: ['broke', 'broken', 'breaking'],
    bring: ['brought', 'bringing'],
    build: ['built', 'building'],
    buy: ['bought', 'buying'],
    catch: ['caught', 'catching'],
    choose: ['chose', 'chosen', 'choosing'],
    come: ['came', 'coming'],
    cut: ['cutting'],
    do: ['does', 'did', 'done', 'doing'],
    draw: ['drew', 'drawn', 'drawing'],
    drive: ['drove', 'driven', 'driving'],
    fall: ['fell', 'fallen', 'falling'],
    feel: ['felt', 'feeling'],
    find: ['found', 'finding'],
    get: ['got', 'gotten', 'getting'],
    give: ['gave', 'given', 'giving'],
    go: ['goes', 'went', 'gone', 'going'],
    grow: ['grew', 'grown', 'growing'],
    have: ['has', 'had', 'having'],
    hear: ['heard', 'hearing'],
    hold: ['held', 'holding'],
    keep: ['kept', 'keeping'],
    know: ['knew', 'known', 'knowing'],
    lay: ['laid', 'laying'],
    lead: ['led', 'leading'],
    leave: ['left', 'leaving'],
    let: ['letting'],
    lie: ['lay', 'lain', 'lying'],
    lose: ['lost', 'losing'],
    make: ['made', 'making'],
    mean: ['meant', 'meaning'],
    meet: ['met', 'meeting'],
    pay: ['paid', 'paying'],
    put: ['putting'],
    read: ['reading'],
    rise: ['rose', 'risen', 'rising'],
    run: ['ran', 'running'],
    say: ['said', 'saying'],
    see: ['saw', 'seen', 'seeing'],
    seek: ['sought', 'seeking'],
    sell: ['sold', 'selling'],
    send: ['sent', 'sending'],
    set: ['setting'],
    show: ['showed', 'shown', 'showing'],
    sit: ['sat', 'sitting'],
    speak: ['spoke', 'spoken', 'speaking'],
    spend: ['spent', 'spending'],
    stand: ['stood', 'standing'],
    stick: ['stuck', 'sticking'],
    strike: ['struck', 'striking'],
    take: ['took', 'taken', 'taking'],
    teach: ['taught', 'teaching'],
    tear: ['tore', 'torn', 'tearing'],
    tell: ['told', 'telling'],
    think: ['thought', 'thinking'],
    throw: ['threw', 'thrown', 'throwing'],
    understand: ['understood', 'understanding'],
    wear: ['wore', 'worn', 'wearing'],
    win: ['won', 'winning'],
    write: ['wrote', 'written', 'writing']
  };

  function escapeRx(s) {
    return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function buildWordFormPattern(singleWord) {
    var w = String(singleWord || '').trim().toLowerCase();
    var variants = [escapeRx(w) + '(?:s|es|ed|ing|d|er|est|ly)?'];
    if (/[^aeiou]y$/.test(w) && w.length >= 3) {
      variants.push(escapeRx(w.slice(0, -1)) + '(?:ies|ied|ier|iest|ily)');
    }
    if (/[^e]e$/.test(w) && w.length >= 3) {
      variants.push(escapeRx(w.slice(0, -1)) + '(?:ing|ed|er|est)');
    }
    if (/[aeiou][bcdfgklmnprtvz]$/.test(w) && w.length >= 3) {
      var last = w.charAt(w.length - 1);
      variants.push(escapeRx(w + last) + '(?:ed|ing|er|est)');
    }
    if (IRREGULAR_FORMS[w]) {
      IRREGULAR_FORMS[w].forEach(function (f) { variants.push(escapeRx(f)); });
    }
    return '(?:' + variants.join('|') + ')';
  }

  function maskTargetInSentence(sentence, word) {
    var raw = String(sentence || '').trim();
    var w = String(word || '').trim();
    if (!raw || !w) return null;
    try {
      var tokens = w.split(/\s+/).filter(Boolean);
      if (tokens.length === 1) {
        var rx1 = new RegExp('(^|[^A-Za-z])(' + buildWordFormPattern(tokens[0]) + ')(?=$|[^A-Za-z])', 'i');
        if (rx1.test(raw)) {
          return raw.replace(rx1, function (_, pre) { return pre + '________'; });
        }
      } else if (tokens.length >= 2) {
        var exact = escapeRx(w).replace(/\s+/g, '\\s+');
        var rxExact = new RegExp('(^|[^A-Za-z])(' + exact + ')(?=$|[^A-Za-z])', 'i');
        if (rxExact.test(raw)) {
          return raw.replace(rxExact, function (_, pre) { return pre + '________'; });
        }
        var headPat = buildWordFormPattern(tokens[0]);
        var tailPat = tokens.slice(1).map(escapeRx).join('\\s+');
        var rxPhr = new RegExp('(^|[^A-Za-z])(' + headPat + '\\s+' + tailPat + ')(?=$|[^A-Za-z])', 'i');
        if (rxPhr.test(raw)) {
          return raw.replace(rxPhr, function (_, pre) { return pre + '________'; });
        }
        // Handle separable phrasal verbs with 1-2 short words in between (e.g. "turn it off", "point the error out")
        if (tokens.length === 2) {
          var rxSep = new RegExp('(^|[^A-Za-z])(' + headPat + ')(\\s+(?:it|them|him|her|me|us|this|that|the\\s+[A-Za-z]+)\\s+)(' + escapeRx(tokens[1]) + ')(?=$|[^A-Za-z])', 'i');
          if (rxSep.test(raw)) {
            return raw.replace(rxSep, function (_, pre, _h, mid) { return pre + '____' + mid + '____'; });
          }
        }
      }
    } catch (_) {}
    return null;
  }

  function pickSentenceAndTranslation(item, preferredSenseIdx) {
    var senses = Array.isArray(item.senses) ? item.senses : [];
    var idx = typeof preferredSenseIdx === 'number'
      ? Math.max(0, Math.min(senses.length - 1, preferredSenseIdx))
      : (senses.length >= 2 ? 1 : 0);
    var chosenSense = senses[idx] || senses[0] || null;
    if (chosenSense && chosenSense.example && chosenSense.example.length > 12) {
      return {
        en: chosenSense.example,
        th: chosenSense.translation || '',
        senseMeaning: chosenSense.meaning || cleanThaiGloss(item.th),
        sensePos: chosenSense.pos || item.pos || 'n',
        senseIdx: idx
      };
    }
    if (item.example && String(item.example).length > 12) {
      return {
        en: String(item.example),
        th: item.translation || item.exTh || '',
        senseMeaning: cleanThaiGloss(item.th),
        sensePos: item.pos || item.type || 'phrase',
        senseIdx: 0
      };
    }
    var studio = (W.__TGAT1_DATA && W.__TGAT1_DATA.studio) || W.STUDIO_DATA;
    var exList = (studio && studio.examples && studio.examples[item.w]) || [];
    if (exList.length && String(exList[0]).length > 12) {
      return {
        en: String(exList[0]),
        th: item.exTh || '',
        senseMeaning: cleanThaiGloss(item.th),
        sensePos: item.pos || 'n',
        senseIdx: 0
      };
    }
    var pdWord = (W.TGAT1_PATH_DATA && W.TGAT1_PATH_DATA.words && W.TGAT1_PATH_DATA.words[item.w]) ||
      (W.TGAT1_PATH_DATA && W.TGAT1_PATH_DATA.phrases && W.TGAT1_PATH_DATA.phrases[item.w]) || null;
    if (pdWord && pdWord.ex && String(pdWord.ex).length > 12) {
      return {
        en: String(pdWord.ex),
        th: pdWord.exTh || '',
        senseMeaning: cleanThaiGloss(item.th),
        sensePos: item.pos || item.type || 'n',
        senseIdx: 0
      };
    }
    return {
      en: '',
      th: '',
      senseMeaning: cleanThaiGloss(item.th),
      sensePos: item.pos || item.type || 'n',
      senseIdx: 0
    };
  }

  function buildQuestionForItem(item, allPool, qType, seed, extraOpts) {
    if (typeof allPool === 'string') {
      extraOpts = (seed && typeof seed === 'object') ? seed : extraOpts;
      seed = Number(qType) || 1;
      qType = allPool;
      allPool = null;
    }
    var opts = (extraOpts && typeof extraOpts === 'object') ? extraOpts : {};
    if (!Array.isArray(allPool) || !allPool.length) {
      var pObj = getCorpusPools();
      allPool = (item && item.type && !item.pos) ? pObj.phrases : pObj.words;
    }
    seed = Number(seed) || 1;
    var sentInfo = pickSentenceAndTranslation(item, typeof opts.senseIdx === 'number' ? opts.senseIdx : undefined);
    var pGroup = primaryPos(item.pos || item.type, item.w);
    var sameGroupAndPos = [];
    var samePos = [];
    var fallbackPool = [];
    var targetWLower = String(item.w || '').toLowerCase();
    var targetThKey = cleanThaiGloss(item.th).toLowerCase();
    var targetSenseKey = String(sentInfo.senseMeaning || '').trim().toLowerCase();

    for (var i = 0; i < allPool.length; i++) {
      var cand = allPool[i];
      if (!cand || !cand.w || String(cand.w).toLowerCase() === targetWLower) continue;
      var candTh = cleanThaiGloss(cand.th).toLowerCase();
      if (!candTh || candTh === targetThKey || (targetSenseKey && candTh === targetSenseKey)) continue;
      var matchPos = primaryPos(cand.pos || cand.type, cand.w) === pGroup;
      if (matchPos && item.bridgeGroup && cand.bridgeGroup === item.bridgeGroup) sameGroupAndPos.push(cand);
      else if (matchPos) samePos.push(cand);
      else fallbackPool.push(cand);
    }

    var distractorSource = (opts.hardTrap && sameGroupAndPos.length >= 4)
      ? sameGroupAndPos.concat(samePos)
      : (samePos.length >= 6 ? samePos : sameGroupAndPos.concat(samePos, fallbackPool));
    // Prefer distractors close in character length to the target answer so learners can't guess by length
    var wantClozeLen = (qType === 'cloze');
    var targetLen = wantClozeLen
      ? String(item.w || '').trim().length
      : String(sentInfo.senseMeaning || cleanThaiGloss(item.th) || '').trim().length;
    var rankedPool = distractorSource.slice().sort(function (a, b) {
      var la = wantClozeLen ? String(a.w || '').trim().length : cleanThaiGloss(a.th).length;
      var lb = wantClozeLen ? String(b.w || '').trim().length : cleanThaiGloss(b.th).length;
      return Math.abs(la - targetLen) - Math.abs(lb - targetLen);
    });
    var lengthBand = rankedPool.slice(0, Math.min(rankedPool.length, Math.max(18, Math.ceil(rankedPool.length * 0.4))));
    var pickedDistractors = [];
    var usedWords = {};
    var usedMeanings = {};
    usedWords[targetWLower] = 1;
    usedMeanings[targetThKey] = 1;
    if (targetSenseKey) usedMeanings[targetSenseKey] = 1;
    var step = 3 + (seed % 5);
    var startIdx = (seed * 7) % Math.max(1, lengthBand.length);
    for (var j = 0; j < lengthBand.length && pickedDistractors.length < 3; j++) {
      var d = lengthBand[(startIdx + j * step) % lengthBand.length];
      var dw = String(d.w || '').toLowerCase();
      var dth = cleanThaiGloss(d.th).toLowerCase();
      if (!usedWords[dw] && !usedMeanings[dth]) {
        usedWords[dw] = 1;
        usedMeanings[dth] = 1;
        pickedDistractors.push(d);
      }
    }
    if (pickedDistractors.length < 3) {
      var backstop = rankedPool.concat(fallbackPool);
      for (var jb = 0; jb < backstop.length && pickedDistractors.length < 3; jb++) {
        var db = backstop[(startIdx + jb) % backstop.length];
        var dbw = String(db.w || '').toLowerCase();
        var dbth = cleanThaiGloss(db.th).toLowerCase();
        if (!usedWords[dbw] && !usedMeanings[dbth]) {
          usedWords[dbw] = 1;
          usedMeanings[dbth] = 1;
          pickedDistractors.push(db);
        }
      }
    }

    var allChoices = [item].concat(pickedDistractors);
    for (var s = allChoices.length - 1; s > 0; s--) {
      var r = (seed + s * 5) % (s + 1);
      var tmp = allChoices[s];
      allChoices[s] = allChoices[r];
      allChoices[r] = tmp;
    }
    var answerIdx = allChoices.indexOf(item);

    // If cloze was requested, verify clean masking first; if sentence is missing or word cannot be masked cleanly, switch to meaning MCQ (0% broken cloze!)
    var masked = qType === 'cloze' ? maskTargetInSentence(sentInfo.en, item.w) : null;
    var finalKind = (qType === 'cloze' && masked) ? 'cloze' : 'meaning';

    if (finalKind === 'meaning') {
      return {
        kind: 'meaning',
        target: item,
        stageLabel: opts.stageLabel || '',
        senseIdx: sentInfo.senseIdx,
        categoryLabel: item.bridgeCore ? ('พื้นฐานปราบเซียน · CEFR ' + (item.cefr || 'A2–B1')) : (item.cat || item.type || 'TGAT1 Vocabulary'),
        context: sentInfo.en,
        contextTh: sentInfo.th,
        prompt: sentInfo.en
          ? 'จากบริบทประโยคข้างต้น คำหรือสำนวน “' + item.w + '” มีความหมายตรงกับข้อใดมากที่สุด?'
          : 'คำหรือสำนวน “' + item.w + '” (' + (item.pos || item.type || 'TGAT1') + ') มีความหมายตรงกับข้อใดมากที่สุด?',
        options: allChoices.map(function (c) {
          return (c === item && sentInfo.senseMeaning) ? sentInfo.senseMeaning : cleanThaiGloss(c.th);
        }),
        optionMeta: allChoices.map(function (c) {
          return { w: c.w, pos: c.pos || c.type || '', th: cleanThaiGloss(c.th) };
        }),
        answer: answerIdx,
        clarityNote: item.clarityNote || item.context || ('ในบริบทนี้ “' + item.w + '” (' + (item.pos || item.type || 'คำศัพท์') + ') หมายถึง ' + (sentInfo.senseMeaning || cleanThaiGloss(item.th)))
      };
    }

    return {
      kind: 'cloze',
      target: item,
      stageLabel: opts.stageLabel || '',
      senseIdx: sentInfo.senseIdx,
      categoryLabel: item.bridgeCore ? ('พื้นฐานปราบเซียน · CEFR ' + (item.cefr || 'A2–B1')) : (item.cat || item.type || 'TGAT1 Text Completion'),
      context: masked,
      fullSentence: sentInfo.en,
      contextTh: sentInfo.th,
      prompt: 'เลือกคำศัพท์ วลี หรือคำเชื่อมที่ถูกต้องตามโครงสร้างและความหมายเพื่อเติมลงในช่องว่าง (________)',
      options: allChoices.map(function (c) { return c.w; }),
      optionMeta: allChoices.map(function (c) {
        return { w: c.w, pos: c.pos || c.type || '', th: cleanThaiGloss(c.th) };
      }),
      answer: answerIdx,
      clarityNote: item.clarityNote || item.context || ('เช็กคำหน้า–หลังช่องว่างจะเห็นว่า “' + item.w + '” (' + (sentInfo.senseMeaning || cleanThaiGloss(item.th)) + ') ลงตัวที่สุดกับประโยคนี้')
    };
  }

  function getCorpusPools() {
    var studio = (W.__TGAT1_DATA && W.__TGAT1_DATA.studio) || W.STUDIO_DATA || {};
    var words = Array.isArray(studio.words) ? studio.words : [];
    var phrases = Array.isArray(studio.phrases) ? studio.phrases : [];
    if (W.TGAT1HubOpt && typeof W.TGAT1HubOpt.getCorpusIndex === 'function') {
      return W.TGAT1HubOpt.getCorpusIndex(words, phrases);
    }
    var bridge = words.filter(function (w) { return w && w.bridgeCore; });
    return {
      words: words,
      phrases: phrases,
      wordMap: null,
      phraseMap: null,
      bridge: bridge,
      polysemy: bridge.filter(function (w) { return w.bridgeGroup === 'polysemy'; }),
      nuance: bridge.filter(function (w) { return w.bridgeGroup === 'nuance'; }),
      phrasal: bridge.filter(function (w) { return w.bridgeGroup === 'phrasal'; }),
      frame: bridge.filter(function (w) { return w.bridgeGroup === 'frame'; }),
      totalQuestionsCapacity: (words.length + phrases.length) * 2
    };
  }

  function getChapterCorpus(unitNo) {
    mergeVocabBoost();
    var pools = getCorpusPools();
    var PD = W.TGAT1_PATH_DATA;
    var n = Math.max(1, Math.min(36, Number(unitNo) || 1));
    var ch = (PD && Array.isArray(PD.chapters) && PD.chapters[n - 1]) || null;
    var wordMap = pools.wordMap;
    var phraseMap = pools.phraseMap;
    if (!wordMap) {
      wordMap = {};
      pools.words.forEach(function (w) { if (w && w.w) wordMap[String(w.w).toLowerCase()] = w; });
    }
    if (!phraseMap) {
      phraseMap = {};
      pools.phrases.forEach(function (p) { if (p && p.w) phraseMap[String(p.w).toLowerCase()] = p; });
    }

    var chWords = [];
    if (ch && Array.isArray(ch.words)) {
      ch.words.forEach(function (wKey) {
        var found = wordMap[String(wKey).toLowerCase()];
        if (found && chWords.indexOf(found) < 0) chWords.push(found);
      });
    }
    var bc = (ch && ch.bridgeByCat) || { polysemy: [], nuance: [], phrasal: [], frame: [] };
    var chPhrases = [];
    if (ch && Array.isArray(ch.phrases)) {
      ch.phrases.forEach(function (pKey) {
        var fp = phraseMap[String(pKey).toLowerCase()] || wordMap[String(pKey).toLowerCase()];
        if (fp && chPhrases.indexOf(fp) < 0) chPhrases.push(fp);
      });
    }
    if (ch && Array.isArray(ch.linkedPhrases)) {
      ch.linkedPhrases.forEach(function (lp) {
        if (lp && chPhrases.indexOf(lp) < 0) chPhrases.push(lp);
      });
    }
    var phaseInfo = (W.TGAT1HubOpt && typeof W.TGAT1HubOpt.getChapterPhase === 'function')
      ? W.TGAT1HubOpt.getChapterPhase(n)
      : { phase: n <= 12 ? 1 : (n <= 24 ? 2 : 3), cefr: n <= 12 ? 'A1–A2+' : (n <= 24 ? 'B1' : 'B1+–B2'), badge: 'เฟส 1' };
    return {
      chapter: ch,
      unitNo: n,
      phase: phaseInfo,
      words: chWords,
      polysemy: bc.polysemy || [],
      nuance: bc.nuance || [],
      phrasal: bc.phrasal || [],
      frame: bc.frame || [],
      phrases: chPhrases,
      all: chWords.concat(bc.polysemy || [], bc.nuance || [], bc.phrasal || [], bc.frame || [], chPhrases)
    };
  }

  function startChapterDrill(unitNo, category, count) {
    var needVocab = !W.__vocabLoaded || !((W.STUDIO_DATA && W.STUDIO_DATA.words && W.STUDIO_DATA.words.length > 3000));
    if (needVocab && typeof W.studioEnsureVocab === 'function') {
      W.studioEnsureVocab().then(function () {
        startChapterDrill(unitNo, category, count);
      });
      return;
    }
    var cData = getChapterCorpus(unitNo);
    var pools = getCorpusPools();
    var cat = category || 'all';
    var limit = Number(count) || 15;
    var candidates = [];
    if (cat === 'bridge') candidates = cData.polysemy.concat(cData.nuance);
    else if (cat === 'phrasal') candidates = cData.phrasal.concat(cData.phrases);
    else if (cat === 'frame') candidates = cData.frame.concat(cData.phrases);
    else candidates = cData.all.slice();

    // Prioritize fuzzy / not-yet-known words first, deprioritize pre-checked known words
    if (W.TGAT1HubOpt) {
      var pre = W.TGAT1HubOpt.getChapterPreCheck(cData.unitNo);
      var knownSet = new Set((pre.known || []).map(function (x) { return String(x).toLowerCase(); }));
      var fuzzySet = new Set(W.TGAT1HubOpt.getFuzzyList().map(function (x) { return String(x.w).toLowerCase(); }));
      candidates.sort(function (a, b) {
        var ak = String((a && a.w) || '').toLowerCase();
        var bk = String((b && b.w) || '').toLowerCase();
        var af = fuzzySet.has(ak) ? -2 : (knownSet.has(ak) ? 2 : 0);
        var bf = fuzzySet.has(bk) ? -2 : (knownSet.has(bk) ? 2 : 0);
        return af - bf;
      });
    }

    if (candidates.length < limit) {
      var extra = pools.bridge.concat(pools.words);
      for (var i = 0; i < extra.length && candidates.length < limit; i++) {
        var cand = extra[(Number(unitNo) * 17 + i * 7) % extra.length];
        if (cand && candidates.indexOf(cand) < 0) candidates.push(cand);
      }
    }
    var questions = [];
    var distractorPool = pools.bridge.length >= 30 ? pools.bridge : pools.words;
    var phaseNo = cData.phase ? cData.phase.phase : 1;
    candidates.slice(0, limit).forEach(function (item, idx) {
      var spec = (W.TGAT1HubOpt && typeof W.TGAT1HubOpt.pickAdaptiveQuestionSpec === 'function')
        ? W.TGAT1HubOpt.pickAdaptiveQuestionSpec(item.w, phaseNo)
        : { kind: idx % 2 === 0 ? 'cloze' : 'meaning', senseIdx: phaseNo >= 2 ? 1 : 0, label: '', hardTrap: phaseNo === 3 };
      var qKind = cat === 'frame' ? 'cloze' : spec.kind;
      var q = buildQuestionForItem(item, distractorPool, qKind, Number(unitNo) * 19 + idx, {
        senseIdx: spec.senseIdx,
        hardTrap: spec.hardTrap || phaseNo === 3,
        stageLabel: spec.label
      });
      q.categoryLabel = 'บทที่ ' + cData.unitNo + ' (' + (cData.phase ? cData.phase.cefr : 'B1') + ')' + (cData.chapter ? ' · ' + cData.chapter.title : '');
      questions.push(q);
    });

    CORPUS_RUN = {
      scope: 'chapter-' + cData.unitNo,
      chapterNo: cData.unitNo,
      customTitle: 'ตะลุยโจทย์บทที่ ' + cData.unitNo + (cData.chapter ? ' · ' + cData.chapter.title : ''),
      format: 'mixed',
      count: questions.length,
      items: questions,
      index: 0,
      correct: 0,
      answered: false,
      selected: -1,
      conf: 'unsure',
      elimMode: false,
      eliminated: {},
      showXRay: false,
      autopsyPicked: '',
      qStartedAt: Date.now(),
      lastCbm: null,
      lastPace: null,
      returnTo: 'chapter'
    };
    if (typeof W.studioCloseModal === 'function') W.studioCloseModal();
    renderCorpusDrill();
  }

  function startFuzzyDrill(count) {
    var needVocab = !W.__vocabLoaded || !((W.STUDIO_DATA && W.STUDIO_DATA.words && W.STUDIO_DATA.words.length > 3000));
    if (needVocab && typeof W.studioEnsureVocab === 'function') {
      W.studioEnsureVocab().then(function () {
        startFuzzyDrill(count);
      });
      return;
    }
    mergeVocabBoost();
    var pools = getCorpusPools();
    var limit = Math.max(5, Math.min(25, Number(count) || 12));
    var fuzzyEntries = (W.TGAT1HubOpt && typeof W.TGAT1HubOpt.getFuzzyList === 'function') ? W.TGAT1HubOpt.getFuzzyList() : [];
    var candidates = [];
    var seen = {};
    fuzzyEntries.forEach(function (f) {
      var k = String(f.w || '').toLowerCase();
      var found = (pools.wordMap && pools.wordMap[k]) || (pools.phraseMap && pools.phraseMap[k]);
      if (found && !seen[k]) {
        seen[k] = 1;
        candidates.push(found);
      }
    });
    // Top up with multi-sense polysemy words so user can always train Clarity Drill even with 0-4 fuzzy words
    var polyFallback = pools.polysemy.concat(pools.nuance, pools.phrasal);
    for (var i = 0; i < polyFallback.length && candidates.length < limit; i++) {
      var item = polyFallback[(i * 11) % polyFallback.length];
      var k2 = String((item && item.w) || '').toLowerCase();
      if (item && !seen[k2]) {
        seen[k2] = 1;
        candidates.push(item);
      }
    }
    var distractorPool = pools.bridge.length >= 30 ? pools.bridge : pools.words;
    var questions = candidates.slice(0, limit).map(function (item, idx) {
      var senseIdx = (Array.isArray(item.senses) && item.senses.length >= 2) ? 1 : 0;
      var qKind = idx % 3 === 2 ? 'cloze' : 'meaning';
      var q = buildQuestionForItem(item, distractorPool, qKind, 71 + idx * 7, {
        senseIdx: senseIdx,
        hardTrap: false,
        stageLabel: 'Clarity Drill · เคลียร์ทุกความหมายให้ชัด 100%'
      });
      q.categoryLabel = 'Clarity Drill · เคลียร์คำที่คุ้นแต่ไม่ชัวร์';
      return q;
    });

    CORPUS_RUN = {
      scope: 'fuzzy',
      isFuzzyMode: true,
      customTitle: 'Clarity Drill · เคลียร์คำที่คุ้นแต่ไม่ชัวร์ให้ขาด 100%',
      format: 'mixed',
      count: questions.length,
      items: questions,
      index: 0,
      correct: 0,
      answered: false,
      selected: -1,
      conf: 'unsure',
      elimMode: false,
      eliminated: {},
      showXRay: false,
      autopsyPicked: '',
      qStartedAt: Date.now(),
      lastCbm: null,
      lastPace: null,
      returnTo: 'hub'
    };
    if (typeof W.studioCloseModal === 'function') W.studioCloseModal();
    renderCorpusDrill();
  }

  function startBossReview(blockNo) {
    var needVocab = !W.__vocabLoaded || !((W.STUDIO_DATA && W.STUDIO_DATA.words && W.STUDIO_DATA.words.length > 3000));
    if (needVocab && typeof W.studioEnsureVocab === 'function') {
      W.studioEnsureVocab().then(function () {
        startBossReview(blockNo);
      });
      return;
    }
    mergeVocabBoost();
    var b = Math.max(1, Math.min(6, Number(blockNo) || 1));
    var fromCh = (b - 1) * 6 + 1;
    var toCh = b * 6;
    var pools = getCorpusPools();
    var candidates = [];
    var seen = {};
    var addItem = function (it) {
      if (!it || !it.w) return;
      var k = String(it.w).toLowerCase();
      if (!seen[k]) {
        seen[k] = 1;
        candidates.push(it);
      }
    };

    // Priority 1: fuzzy words
    if (W.TGAT1HubOpt) {
      W.TGAT1HubOpt.getFuzzyList().slice(0, 5).forEach(function (f) {
        var k = String(f.w || '').toLowerCase();
        var found = (pools.wordMap && pools.wordMap[k]) || (pools.phraseMap && pools.phraseMap[k]);
        if (found) addItem(found);
      });
    }
    // Priority 2: polysemy, phrasal, frame, and core chapter words from the 6 chapters in this Boss block
    for (var u = fromCh; u <= toCh; u++) {
      var cd = getChapterCorpus(u);
      (cd.polysemy || []).slice(0, 2).forEach(addItem);
      (cd.phrasal || []).slice(0, 2).forEach(addItem);
      (cd.frame || []).slice(0, 1).forEach(addItem);
      (cd.nuance || []).slice(0, 1).forEach(addItem);
      (cd.words || []).slice(0, 2).forEach(addItem);
    }

    // Shuffle deterministically-ish with variety and take 20
    for (var i = candidates.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = candidates[i]; candidates[i] = candidates[j]; candidates[j] = tmp;
    }
    var phaseNo = b <= 2 ? 1 : (b <= 4 ? 2 : 3);
    var distractorPool = pools.bridge.length >= 30 ? pools.bridge : pools.words;
    var bossTitle = (W.TGAT1HubOpt && W.TGAT1HubOpt.BOSS_DEFS && W.TGAT1HubOpt.BOSS_DEFS[b - 1])
      ? W.TGAT1HubOpt.BOSS_DEFS[b - 1].title
      : ('Boss ' + b + ' · ทบทวนสะสม บทที่ ' + fromCh + '–' + toCh);

    var questions = candidates.slice(0, 20).map(function (item, idx) {
      var qKind = idx % 2 === 0 ? 'cloze' : 'meaning';
      var q = buildQuestionForItem(item, distractorPool, qKind, b * 31 + idx * 5, {
        senseIdx: phaseNo >= 2 ? 1 : (idx % 2),
        hardTrap: phaseNo === 3,
        stageLabel: 'Spiral Boss ' + b + ' · ผ่านเกณฑ์ 75% (15/20)'
      });
      q.categoryLabel = bossTitle;
      return q;
    });

    CORPUS_RUN = {
      scope: 'boss-' + b,
      bossBlock: b,
      customTitle: bossTitle,
      format: 'mixed',
      count: questions.length,
      items: questions,
      index: 0,
      correct: 0,
      answered: false,
      selected: -1,
      conf: 'unsure',
      elimMode: false,
      eliminated: {},
      showXRay: false,
      autopsyPicked: '',
      qStartedAt: Date.now(),
      lastCbm: null,
      lastPace: null,
      returnTo: 'hub'
    };
    if (typeof W.studioCloseModal === 'function') W.studioCloseModal();
    renderCorpusDrill();
  }

  function startTopicDrill(topicKey, count) {
    var needVocab = !W.__vocabLoaded || !((W.STUDIO_DATA && W.STUDIO_DATA.words && W.STUDIO_DATA.words.length > 3000));
    if (needVocab && typeof W.studioEnsureVocab === 'function') {
      W.studioEnsureVocab().then(function () {
        startTopicDrill(topicKey, count);
      });
      return;
    }
    mergeVocabBoost();
    var pools = getCorpusPools();
    var tk = String(topicKey || '').toLowerCase();
    var limit = Number(count) || 15;
    var candidates = [];
    var fmt = 'mixed';
    var returnTo = 'grammar';

    if (/connect|conj|contrast|cause|link|signal|transition|structure|clause|invers/.test(tk)) {
      candidates = pools.frame.concat(pools.phrases.filter(function (p) { return /conj|prep|connector|transition/i.test(p.type || p.cat || '') || /although|despite|however|therefore|moreover|unless|whereas|provided/i.test(p.w); }));
      fmt = 'cloze';
    } else if (/phrasal|preposition|idiom|speaking|conv/.test(tk)) {
      candidates = pools.phrasal.concat(pools.phrases);
    } else if (/word\s*form|part of speech|adj|adv|modifier|nuance/.test(tk)) {
      candidates = pools.nuance.concat(pools.words.filter(function (w) { return w && w.family && Object.keys(w.family).length >= 2; }));
      fmt = 'cloze';
    } else if (/read|polysemy|context|infer|main idea|tone/.test(tk)) {
      candidates = pools.polysemy.concat(pools.frame);
      returnTo = 'reading';
    } else {
      candidates = pools.bridge.concat(pools.phrases);
    }

    if (!candidates.length) candidates = pools.bridge.slice();
    var shuffled = candidates.slice();
    for (var i = shuffled.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = tmp;
    }
    var distractorPool = pools.bridge.length >= 30 ? pools.bridge : pools.words;
    var questions = shuffled.slice(0, limit).map(function (item, idx) {
      var qKind = fmt === 'mixed' ? (idx % 2 === 0 ? 'cloze' : 'meaning') : fmt;
      var q = buildQuestionForItem(item, distractorPool, qKind, idx + 11);
      q.categoryLabel = 'ฝึกเจาะลึกทักษะ · ' + String(topicKey || 'TGAT1 Skill');
      return q;
    });

    CORPUS_RUN = {
      scope: 'topic',
      topicKey: topicKey,
      customTitle: 'โจทย์คลังศัพท์ & โครงสร้างเชื่อมทักษะ · ' + String(topicKey || ''),
      format: fmt,
      count: questions.length,
      items: questions,
      index: 0,
      correct: 0,
      answered: false,
      selected: -1,
      conf: 'unsure',
      elimMode: false,
      eliminated: {},
      showXRay: false,
      autopsyPicked: '',
      qStartedAt: Date.now(),
      lastCbm: null,
      lastPace: null,
      returnTo: returnTo
    };
    if (typeof W.studioCloseModal === 'function') W.studioCloseModal();
    renderCorpusDrill();
  }

  function openWordByKey(wordStr) {
    mergeVocabBoost();
    var studio = (W.__TGAT1_DATA && W.__TGAT1_DATA.studio) || W.STUDIO_DATA || {};
    var target = String(wordStr || '').toLowerCase().trim();
    if (!target) return;
    if (Array.isArray(studio.words)) {
      var wIdx = studio.words.findIndex(function (x) { return x && String(x.w).toLowerCase() === target; });
      if (wIdx >= 0 && typeof W.studioWordDetail === 'function') {
        W.studioWordDetail(wIdx);
        return;
      }
    }
    if (Array.isArray(studio.phrases)) {
      var pIdx = studio.phrases.findIndex(function (x) { return x && String(x.w).toLowerCase() === target; });
      if (pIdx >= 0 && typeof W.studioPhraseDetail === 'function') {
        W.studioPhraseDetail(pIdx);
        return;
      }
    }
    startCorpusDrill('bridge', 10, 'mixed', wordStr);
  }

  function renderChapterHubBox(unitNo) {
    var cData = getChapterCorpus(unitNo);
    var n = cData.unitNo;
    var ph = cData.phase || { badge: 'เฟส 1 · A1–A2+', focus: '' };
    var renderChipGroup = function (list) {
      return (list || []).slice(0, 6).map(function (item) {
        if (!item || !item.w) return '';
        var m = (W.TGAT1HubOpt && typeof W.TGAT1HubOpt.getWordMasteryStage === 'function')
          ? W.TGAT1HubOpt.getWordMasteryStage(item.w)
          : null;
        var mark = m && m.fuzzy ? ' · ไม่ชัวร์' : (m && m.stage >= 3 ? ' · แม่นแล้ว' : '');
        return '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.openWordByKey" data-args="[&quot;' + escHtml(item.w) + '&quot;]">' +
          '<b>' + escHtml(item.w) + '</b> · ' + escHtml(cleanThaiGloss(item.th)) + (mark ? '<small>' + mark + '</small>' : '') +
        '</button>';
      }).join('');
    };

    var bossCta = (n % 6 === 0)
      ? '<button type="button" class="st-btn secondary small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.startBoss" data-args="[' + (n / 6) + ']">ด่านทบทวนรวม บทที่ ' + (n - 5) + '–' + n + ' (20 ข้อ)</button>'
      : '';

    return (
      '<section class="st-card st-bridge-banner u-mt-14" data-chapter-corpus-box="' + n + '">' +
        '<div class="st-inline u-between">' +
          '<div>' +
            '<div class="hc-kicker">คลังศัพท์ประจำบทที่ ' + n + ' · ' + escHtml(ph.badge) + '</div>' +
            '<h3 class="u-mt-4">คำศัพท์ กริยาวลี และคำเชื่อมของบทนี้</h3>' +
            '<p class="st-subtitle">' + escHtml(ph.focus || 'รวมคำหลายความหมาย คู่คำสับสน กริยาวลี และคำเชื่อมที่เจอในบทนี้ไว้ฝึกต่อได้เลย') + '</p>' +
          '</div>' +
          '<div class="st-inline">' +
            '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1_CORPUS_DRILL.startChapter" data-args="[' + n + ',&quot;all&quot;,15]">ฝึกโจทย์ศัพท์บทนี้ (15 ข้อ)</button>' +
            bossCta +
            '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.startChapter" data-args="[' + n + ',&quot;bridge&quot;,10]">คำหลายความหมาย</button>' +
            '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.startChapter" data-args="[' + n + ',&quot;phrasal&quot;,10]">กริยาวลี &amp; คำเชื่อม</button>' +
          '</div>' +
        '</div>' +
        '<div class="st-grid two u-mt-12">' +
          '<div class="st-card">' +
            '<b>คำหลายความหมาย &amp; คู่คำสับสน</b>' +
            '<div class="st-inline u-mt-8">' + renderChipGroup(cData.polysemy.concat(cData.nuance)) + '</div>' +
          '</div>' +
          '<div class="st-card">' +
            '<b>กริยาวลี คำเชื่อม &amp; สำนวนประจำบท</b>' +
            '<div class="st-inline u-mt-8">' + renderChipGroup(cData.phrasal.concat(cData.frame, cData.phrases)) + '</div>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function startCorpusDrill(scope, count, format, targetWord) {
    var needVocab = !W.__vocabLoaded || !((W.STUDIO_DATA && W.STUDIO_DATA.words && W.STUDIO_DATA.words.length > 3000));
    if (needVocab && typeof W.studioEnsureVocab === 'function') {
      W.studioEnsureVocab().then(function () {
        startCorpusDrill(scope, count, format, targetWord);
      });
      return;
    }
    mergeVocabBoost();
    var pools = getCorpusPools();
    var sc = scope || 'bridge';
    var fmt = format || 'mixed';
    var limit = Number(count) || 15;
    var candidates = [];

    if (targetWord) {
      var tw = String(targetWord).toLowerCase();
      var foundW = (pools.wordMap && pools.wordMap[tw]) || pools.words.find(function (x) { return x && String(x.w).toLowerCase() === tw; });
      var foundP = (pools.phraseMap && pools.phraseMap[tw]) || pools.phrases.find(function (x) { return x && String(x.w).toLowerCase() === tw; });
      if (foundW) candidates.push(foundW);
      if (foundP && (!foundW || foundP.w !== foundW.w)) candidates.push(foundP);
      var related = (foundW && foundW.bridgeCore ? pools.bridge : pools.words).filter(function (x) {
        return x && String(x.w).toLowerCase() !== tw;
      });
      for (var ri = 0; ri < related.length && candidates.length < Math.max(5, limit); ri++) {
        candidates.push(related[(ri * 7) % related.length]);
      }
    } else if (sc === 'phrases') {
      candidates = pools.phrases.slice();
    } else if (sc === 'polysemy' || sc === 'nuance' || sc === 'phrasal' || sc === 'frame') {
      candidates = (pools[sc] || pools.bridge).slice();
    } else if (sc === 'all') {
      candidates = pools.words.concat(pools.phrases);
    } else {
      candidates = pools.bridge.slice();
    }

    if (!candidates.length) candidates = pools.words.slice(0, 50);

    var firstFixed = targetWord && candidates.length ? candidates[0] : null;
    var rest = firstFixed ? candidates.slice(1) : candidates.slice();
    for (var i = rest.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = rest[i]; rest[i] = rest[j]; rest[j] = t;
    }
    var selected = firstFixed ? [firstFixed].concat(rest.slice(0, limit - 1)) : rest.slice(0, limit);
    var distractorPool = sc === 'phrases' ? pools.phrases : (sc === 'all' ? pools.words : (pools.bridge.length >= 20 ? pools.bridge : pools.words));

    var questions = [];
    if (firstFixed && limit >= 2) {
      questions.push(buildQuestionForItem(firstFixed, distractorPool, 'cloze', 1));
      questions.push(buildQuestionForItem(firstFixed, distractorPool, 'meaning', 2));
      selected = selected.slice(1, limit - 1);
    }

    selected.forEach(function (item, idx) {
      var qKind = fmt === 'mixed' ? (idx % 2 === 0 ? 'cloze' : 'meaning') : fmt;
      questions.push(buildQuestionForItem(item, distractorPool, qKind, idx + 3 + Math.floor(Math.random() * 50)));
    });

    CORPUS_RUN = {
      scope: sc,
      format: fmt,
      count: questions.length,
      items: questions,
      index: 0,
      correct: 0,
      answered: false,
      selected: -1,
      conf: 'unsure',
      elimMode: false,
      eliminated: {},
      showXRay: false,
      autopsyPicked: '',
      qStartedAt: Date.now(),
      lastCbm: null,
      lastPace: null,
      returnTo: (typeof W.STUDIO_PAGE === 'string' && W.STUDIO_PAGE === 'hub') ? 'hub' : 'vocab'
    };
    if (typeof W.studioCloseModal === 'function') W.studioCloseModal();
    renderCorpusDrill();
  }

  function toggleFuzzyCurrent() {
    if (!CORPUS_RUN || !CORPUS_RUN.items.length || !W.TGAT1HubOpt) return;
    var q = CORPUS_RUN.items[CORPUS_RUN.index];
    if (!q || !q.target || !q.target.w) return;
    var nowFuzzy = W.TGAT1HubOpt.toggleFuzzy(q.target.w, 'กดปักหมุดจากชุดโจทย์ TGAT1');
    if (typeof W.studioToast === 'function') {
      W.studioToast(nowFuzzy ? ('ปักหมุด “' + q.target.w + '” เข้า Clarity Drill แล้ว') : ('นำ “' + q.target.w + '” ออกจากคิว Clarity แล้ว'));
    }
    renderCorpusDrill();
  }

  function clearFuzzyCurrent() {
    if (!CORPUS_RUN || !CORPUS_RUN.items.length || !W.TGAT1HubOpt) return;
    var q = CORPUS_RUN.items[CORPUS_RUN.index];
    if (!q || !q.target || !q.target.w) return;
    W.TGAT1HubOpt.recordClarityPass(q.target.w, true);
    if (typeof W.studioToast === 'function') {
      W.studioToast('เยี่ยมมาก! ปลด “' + q.target.w + '” ออกจากคิวคำไม่ชัวร์แล้ว ✓');
    }
    renderCorpusDrill();
  }

  function inferHubCategory(q) {
    if (!q || !q.target) return 'tc.vocab';
    var bg = String(q.target.bridgeGroup || '').toLowerCase();
    var tp = String(q.target.type || q.target.pos || '').toLowerCase();
    if (bg === 'frame' || /conj|connector|transition|prep/.test(tp)) return 'tc.connector';
    if (bg === 'phrasal' || /phrasal|idiom/.test(tp)) return 'qr.idiom';
    if (bg === 'nuance') return 'tc.word-form';
    return q.kind === 'meaning' ? 'rc.vocab' : 'tc.vocab';
  }

  function setCorpusConf(level) {
    if (!CORPUS_RUN || CORPUS_RUN.answered) return;
    CORPUS_RUN.toolsOpen = true;
    CORPUS_RUN.conf = (level === 'sure' || level === 'guess') ? level : 'unsure';
    renderCorpusDrill();
  }

  function toggleCorpusElimMode() {
    if (!CORPUS_RUN || CORPUS_RUN.answered) return;
    CORPUS_RUN.toolsOpen = true;
    CORPUS_RUN.elimMode = !CORPUS_RUN.elimMode;
    renderCorpusDrill();
  }

  function toggleCorpusElim(idx) {
    if (!CORPUS_RUN || CORPUS_RUN.answered) return;
    CORPUS_RUN.toolsOpen = true;
    var k = String(idx);
    CORPUS_RUN.eliminated = CORPUS_RUN.eliminated || {};
    if (CORPUS_RUN.eliminated[k]) delete CORPUS_RUN.eliminated[k];
    else CORPUS_RUN.eliminated[k] = true;
    renderCorpusDrill();
  }

  function toggleCorpusXRay() {
    if (!CORPUS_RUN) return;
    CORPUS_RUN.toolsOpen = true;
    CORPUS_RUN.showXRay = !CORPUS_RUN.showXRay;
    renderCorpusDrill();
  }

  function pickCorpusAutopsy(reason) {
    if (!CORPUS_RUN || !CORPUS_RUN.answered) return;
    var q = CORPUS_RUN.items[CORPUS_RUN.index];
    if (W.TGAT1HubScience && typeof W.TGAT1HubScience.recordAutopsy === 'function') {
      W.TGAT1HubScience.recordAutopsy(reason, {
        cat: inferHubCategory(q),
        word: q && q.target ? q.target.w : ''
      });
    }
    CORPUS_RUN.autopsyPicked = reason;
    renderCorpusDrill();
  }

  function renderCorpusDrill() {
    if (!CORPUS_RUN || !CORPUS_RUN.items.length) return;
    var app = document.getElementById('app');
    if (!app) return;
    var q = CORPUS_RUN.items[CORPUS_RUN.index];
    var n = CORPUS_RUN.index + 1;
    var total = CORPUS_RUN.items.length;
    var answered = CORPUS_RUN.answered;
    var sel = CORPUS_RUN.selected;
    var isOk = sel === q.answer;
    var isFuzzyNow = Boolean(W.TGAT1HubOpt && q.target && q.target.w && W.TGAT1HubOpt.isFuzzy(q.target.w));
    var masteryNow = (W.TGAT1HubOpt && q.target && q.target.w) ? W.TGAT1HubOpt.getWordMasteryStage(q.target.w) : null;
    var sci = W.TGAT1HubScience || null;
    var conf = CORPUS_RUN.conf || 'unsure';
    var elimMap = CORPUS_RUN.eliminated || {};

    var scopeLabels = {
      bridge: 'ศัพท์ปราบเซียนครบทุกหมวด',
      polysemy: 'คำหลายความหมาย',
      nuance: 'คู่คำสับสนและระดับความหมาย',
      phrasal: 'กริยาวลีออกสอบ',
      frame: 'คำเชื่อมและโครงสร้างประโยค',
      phrases: 'คลังวลีและสำนวน',
      all: 'คลังศัพท์และวลีทั้งหมด'
    };

    var scopeBar = ['bridge', 'polysemy', 'nuance', 'phrasal', 'frame', 'phrases', 'all'].map(function (k) {
      return '<button type="button" class="st-tab ' + (CORPUS_RUN.scope === k ? 'active' : '') + '" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;' + k + '&quot;,' + CORPUS_RUN.count + ',&quot;' + CORPUS_RUN.format + '&quot;]">' + escHtml(scopeLabels[k] || k) + '</button>';
    }).join('');

    var countBar = [10, 25, 50, 100].map(function (c) {
      return '<button type="button" class="st-btn ' + (CORPUS_RUN.count === c ? '' : 'ghost') + ' small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;' + (CORPUS_RUN.bossBlock || CORPUS_RUN.isFuzzyMode || CORPUS_RUN.chapterNo ? 'bridge' : CORPUS_RUN.scope) + '&quot;,' + c + ',&quot;' + CORPUS_RUN.format + '&quot;]">' + c + ' ข้อ</button>';
    }).join('');

    var formatBar = [
      ['mixed', 'ผสม (เติมคำ + ความหมาย)'],
      ['cloze', 'เติมคำในช่องว่าง'],
      ['meaning', 'เลือกความหมายจากบริบท']
    ].map(function (f) {
      return '<button type="button" class="st-btn ' + (CORPUS_RUN.format === f[0] ? 'secondary' : 'ghost') + ' small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;' + (CORPUS_RUN.bossBlock || CORPUS_RUN.isFuzzyMode || CORPUS_RUN.chapterNo ? 'bridge' : CORPUS_RUN.scope) + '&quot;,' + CORPUS_RUN.count + ',&quot;' + f[0] + '&quot;]">' + escHtml(f[1]) + '</button>';
    }).join('');

    var choicesHtml = q.options.map(function (opt, idx) {
      var isElim = !!elimMap[String(idx)];
      var btnCls = 'st-btn secondary cd-choice' + (isElim && !answered ? ' lh-opt-elim' : '');
      var mark = '';
      if (answered) {
        if (idx === q.answer) {
          btnCls = 'st-btn cd-choice cd-opt-ok';
          mark = '<span aria-hidden="true">✓</span>';
        } else if (idx === sel) {
          btnCls = 'st-btn cd-choice cd-opt-bad';
          mark = '<span aria-hidden="true">✗</span>';
        } else {
          btnCls = 'st-btn ghost cd-choice';
        }
      } else if (isElim) {
        mark = '<span class="st-tag">ตัดออก</span>';
      }
      var fnName = CORPUS_RUN.elimMode && !answered ? 'TGAT1_CORPUS_DRILL.toggleElim' : 'TGAT1_CORPUS_DRILL.answer';
      return '<button type="button" class="' + btnCls + '" ' + (answered ? 'disabled' : '') + ' data-act="call" data-fn="' + fnName + '" data-args="[' + idx + ']">' +
        '<span class="cd-choice-l"><b>' + String.fromCharCode(65 + idx) + '.</b> ' + escHtml(opt) + '</span>' + mark +
      '</button>';
    }).join('');

    var toolsHtml = !answered ? (
      '<details class="hc-tools lh-tools-fold u-mt-10"' + (CORPUS_RUN.toolsOpen ? ' open' : '') + '>' +
        '<summary>ตัวช่วยทำข้อสอบ (ตัดช้อยส์ · โครงสร้างประโยค · ความมั่นใจ)</summary>' +
        '<div class="hc-tools-body">' +
          '<div class="st-inline">' +
            '<span class="hc-muted">มั่นใจแค่ไหน:</span>' +
            '<button type="button" class="st-btn ' + (conf === 'sure' ? '' : 'ghost') + ' small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.setConf" data-args="[&quot;sure&quot;]">ชัวร์</button>' +
            '<button type="button" class="st-btn ' + (conf === 'unsure' ? 'secondary' : 'ghost') + ' small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.setConf" data-args="[&quot;unsure&quot;]">ลังเล</button>' +
            '<button type="button" class="st-btn ' + (conf === 'guess' ? 'secondary' : 'ghost') + ' small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.setConf" data-args="[&quot;guess&quot;]">เดา</button>' +
          '</div>' +
          '<div class="st-inline u-mt-8">' +
            '<button type="button" class="st-btn ' + (CORPUS_RUN.elimMode ? 'secondary' : 'ghost') + ' small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.toggleElimMode">' + (CORPUS_RUN.elimMode ? '✓ ปิดโหมดตัดช้อยส์' : '✕ ตัดช้อยส์') + '</button>' +
            '<button type="button" class="st-btn ' + (CORPUS_RUN.showXRay ? 'secondary' : 'ghost') + ' small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.toggleXRay">' + (CORPUS_RUN.showXRay ? '✓ ปิด X-Ray' : '🔍 X-Ray โครงสร้าง') + '</button>' +
            '<button type="button" class="st-btn ' + (isFuzzyNow ? 'secondary' : 'ghost') + ' small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.toggleFuzzyCurrent">' + (isFuzzyNow ? '★ ปักหมุดแล้ว' : '☆ ยังไม่ชัวร์') + '</button>' +
          '</div>' +
        '</div>' +
      '</details>'
    ) : '';

    var ctxHtml = (CORPUS_RUN.showXRay && W.TGAT1HubLabs && typeof W.TGAT1HubLabs.renderXRayHtml === 'function')
      ? W.TGAT1HubLabs.renderXRayHtml(q.context)
      : escHtml(q.context);

    var explainHtml = '';
    var nextDockHtml = '';
    if (answered) {
      var breakdownRows = q.optionMeta.map(function (m, idx) {
        var mark = idx === q.answer ? 'ถูก' : (idx === sel ? 'ที่เลือก' : '');
        return '<div class="u-mt-4"><b>' + String.fromCharCode(65 + idx) + '. ' + escHtml(m.w) + '</b> (' + escHtml(m.pos || 'คำศัพท์') + ') = ' + escHtml(m.th) + (mark ? ' <span class="st-tag">' + mark + '</span>' : '') + '</div>';
      }).join('');

      var sensesCompareHtml = '';
      if (q.target && Array.isArray(q.target.senses) && q.target.senses.length >= 2) {
        sensesCompareHtml = '<div class="st-clarity-box u-mt-8"><div class="st-clarity-head">เทียบหลายความหมายของ “' + escHtml(q.target.w) + '”</div>' +
          q.target.senses.slice(0, 3).map(function (sn, sIdx) {
            return '<div class="u-mt-6"><b>ความหมายที่ ' + (sIdx + 1) + ' (' + escHtml(sn.pos || q.target.pos || '') + '):</b> ' + escHtml(sn.meaning || '') +
              (sn.example ? '<br><small lang="en">' + escHtml(sn.example) + '</small>' : '') +
              (sn.translation ? '<br><small>' + escHtml(sn.translation) + '</small>' : '') + '</div>';
          }).join('') + '</div>';
      }

      var cbmPaceBadges = '';
      if (CORPUS_RUN.lastCbm || CORPUS_RUN.lastPace) {
        var bParts = [];
        if (CORPUS_RUN.lastCbm && CORPUS_RUN.lastCbm.code === 'danger_misconception') {
          bParts.push('<span class="lh-pace-pill is-slow">มั่นใจแต่พลาด — เก็บไว้ทวนแล้ว</span>');
        }
        if (CORPUS_RUN.lastPace) {
          var pcCls = CORPUS_RUN.lastPace.zone === 'slow' ? 'is-slow' : (CORPUS_RUN.lastPace.zone === 'warn' ? 'is-warn' : 'is-ok');
          bParts.push('<span class="lh-pace-pill ' + pcCls + '">' + CORPUS_RUN.lastPace.sec + ' วิ</span>');
        }
        if (bParts.length) cbmPaceBadges = '<div class="st-inline u-mt-6">' + bParts.join('') + '</div>';
      }

      var fbMsg = (W.TGAT1HumanCraft && typeof W.TGAT1HumanCraft.pickHumanFeedback === 'function')
        ? W.TGAT1HumanCraft.pickHumanFeedback({ ok: isOk, streak: CORPUS_RUN.streak || 0, elapsedSec: (CORPUS_RUN.lastPace && CORPUS_RUN.lastPace.sec) || 0, seed: n + CORPUS_RUN.correct })
        : (isOk ? 'ถูกต้อง' : 'ยังไม่ถูก ลองดูจุดสังเกตด้านล่างนะ');
      var nextBtnLabel = n === total ? 'ดูสรุปคะแนน →' : 'ข้อถัดไป (' + (n + 1) + '/' + total + ') →';
      var dockVerdict = isOk ? '✓ ถูกต้อง!' : '✗ เฉลย: ' + String.fromCharCode(65 + q.answer);

      explainHtml =
        '<div class="st-alert ' + (isOk ? '' : 'bad') + ' u-mt-14">' +
          '<b>' + escHtml(fbMsg) + '</b>' +
          cbmPaceBadges +
          (q.fullSentence ? '<p class="u-mt-6" lang="en"><b>ประโยคเต็ม:</b> ' + escHtml(q.fullSentence) + '</p>' : '') +
          (q.contextTh ? '<p class="u-mt-4"><b>แปล:</b> ' + escHtml(q.contextTh) + '</p>' : '') +
          '<div class="st-clarity-box u-mt-8"><div class="st-clarity-head">จุดสังเกต · ทำไมตอบ “' + escHtml(q.target.w) + '”</div><p>' + escHtml(q.clarityNote) + '</p></div>' +
          sensesCompareHtml +
          '<div class="u-mt-8"><b>ความหมายแต่ละช้อยส์:</b>' + breakdownRows + '</div>' +
          '<div class="st-inline u-mt-14">' +
            (isFuzzyNow ? '<button type="button" class="st-btn secondary small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.clearFuzzyCurrent">จำได้แม่นแล้ว (เอาออกจากคิว)</button>' : '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.toggleFuzzyCurrent">ยังไม่ชัวร์ (เก็บไว้ทวน)</button>') +
            (Number.isInteger(q.target._studioIndex) ? '<button type="button" class="st-btn ghost small" data-act="call" data-fn="studioWordDetail" data-args="[' + q.target._studioIndex + ']">ดูรายละเอียดคำนี้</button>' : '') +
          '</div>' +
        '</div>';
      nextDockHtml =
        '<div class="lh-next-dock" role="region" aria-label="ไปข้อถัดไป">' +
          '<span class="lh-next-dock-msg ' + (isOk ? 'is-ok' : 'is-bad') + '">' + dockVerdict + '</span>' +
          '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1_CORPUS_DRILL.next">' + nextBtnLabel + '</button>' +
        '</div>';
    }

    var titleText = CORPUS_RUN.customTitle || 'ฝึกโจทย์คลังศัพท์และคำเชื่อม';
    var exitLabel = CORPUS_RUN.returnTo === 'chapter' ? ('← บทที่ ' + CORPUS_RUN.chapterNo) :
                    CORPUS_RUN.returnTo === 'hub' ? '← หน้าเรียน' :
                    CORPUS_RUN.returnTo === 'grammar' ? '← แกรมมาร์' :
                    CORPUS_RUN.returnTo === 'reading' ? '← ห้องอ่าน' : '← คลังศัพท์';

    app.innerHTML =
      '<div class="hc-drill-top">' +
        '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1_CORPUS_DRILL.exit">' + escHtml(exitLabel) + '</button>' +
        '<span class="hc-drill-title">' + escHtml(titleText) + '</span>' +
        '<span class="hc-drill-count">' + n + '/' + total + ' · ถูก ' + CORPUS_RUN.correct + '</span>' +
      '</div>' +
      '<div class="st-card u-w-820 u-mt-8">' +
        '<div class="st-progress"><i style="width:' + Math.round((n / total) * 100) + '%"></i></div>' +
        '<div class="hc-drill-meta u-mt-10">' +
          '<span>' + (q.kind === 'cloze' ? 'เติมคำในช่องว่าง' : 'ตีความหมายจากบริบท') + '</span>' +
          '<span>' + escHtml(q.target.pos || q.target.type || 'vocab') + (q.target.cefr ? ' · ' + escHtml(q.target.cefr) : '') + '</span>' +
        '</div>' +
        (q.context ? '<blockquote class="tgat-vocab-context hc-drill-quote" lang="en">' + ctxHtml + '</blockquote>' : '') +
        '<h3 class="hc-drill-q">' + escHtml(q.prompt) + '</h3>' +
        '<div class="st-grid two u-mt-10">' + choicesHtml + '</div>' +
        toolsHtml +
        explainHtml +
      '</div>' +
      nextDockHtml +
      (!CORPUS_RUN.bossBlock && !CORPUS_RUN.isFuzzyMode ? (
        '<details class="st-card u-w-820 u-mt-10">' +
          '<summary class="hc-muted">เปลี่ยนหมวดโจทย์ รูปแบบ หรือจำนวนข้อ</summary>' +
          '<div class="st-bridge-subtabs u-mt-10">' + scopeBar + '</div>' +
          '<div class="st-inline u-between u-mt-10">' +
            '<div class="st-inline">' + formatBar + '</div>' +
            '<div class="st-inline">' + countBar + '</div>' +
          '</div>' +
        '</details>'
      ) : '');
  }

  function answerCorpusDrill(choiceIdx) {
    if (!CORPUS_RUN || CORPUS_RUN.answered) return;
    CORPUS_RUN.selected = Number(choiceIdx);
    CORPUS_RUN.answered = true;
    var q = CORPUS_RUN.items[CORPUS_RUN.index];
    var isOk = CORPUS_RUN.selected === q.answer;
    if (isOk) {
      CORPUS_RUN.correct++;
      CORPUS_RUN.streak = (CORPUS_RUN.streak || 0) + 1;
    } else {
      CORPUS_RUN.streak = 0;
    }

    // 0. Record CBM, Pacing & Silent Auto-Autopsy in one zero-click pass
    var conf = CORPUS_RUN.conf || 'unsure';
    var elapsedSec = Math.max(1, Math.round((Date.now() - (CORPUS_RUN.qStartedAt || Date.now())) / 1000));
    var hubCat = inferHubCategory(q);
    var cbmRes = null;
    try {
      if (W.TGAT1HubScience) {
        var elimCnt = CORPUS_RUN.eliminated ? Object.values(CORPUS_RUN.eliminated).filter(Boolean).length : 0;
        if (typeof W.TGAT1HubScience.observeQuestionOutcome === 'function') {
          var obs = W.TGAT1HubScience.observeQuestionOutcome({
            ok: isOk,
            cat: hubCat,
            elapsedSec: elapsedSec,
            elimCount: elimCnt,
            conf: conf,
            word: q.target ? q.target.w : '',
            label: q.target ? q.target.w : '',
            stem: q.context || q.prompt || '',
            selectedText: q.options[CORPUS_RUN.selected] || '',
            answerText: q.options[q.answer] || '',
            why: q.clarityNote || ''
          }, W);
          cbmRes = obs.cbm;
          CORPUS_RUN.lastCbm = cbmRes;
          CORPUS_RUN.lastPace = obs.pace;
          if (obs.autoCause) {
            CORPUS_RUN.autopsyPicked = obs.autoCause.id;
            CORPUS_RUN.autoCause = obs.autoCause;
          }
        } else {
          cbmRes = W.TGAT1HubScience.recordCbm({
            ok: isOk,
            conf: conf,
            label: q.target ? q.target.w : '',
            cat: hubCat,
            why: q.clarityNote || ''
          });
          CORPUS_RUN.lastCbm = cbmRes;
          CORPUS_RUN.lastPace = W.TGAT1HubScience.recordPace(hubCat, elapsedSec);
        }
      }
      if ((!isOk || (cbmRes && cbmRes.code === 'danger_misconception')) && W.TGAT1Hub && typeof W.TGAT1Hub.recordStealthMiss === 'function') {
        W.TGAT1Hub.recordStealthMiss(hubCat, false, q.target ? q.target.w : '');
      }
    } catch (_) {}

    // 1. Update STUDIO_VSTATE (lucky guess does not advance SRS interval)
    try {
      if (W.STUDIO_VSTATE && W.STUDIO_VSTATE.items && q.target && q.target.w) {
        var old = W.STUDIO_VSTATE.items[q.target.w] || { reps: 0 };
        var advance = isOk && (!cbmRes || cbmRes.advanceSrs !== false);
        var reps = (Number(old.reps) || 0) + (advance ? 1 : 0);
        W.STUDIO_VSTATE.items[q.target.w] = {
          status: advance ? 'known' : 'again',
          reps: reps,
          interval: advance ? Math.min(14, (Number(old.interval) || 1) * 2) : (isOk ? (Number(old.interval) || 1) : 0),
          due: advance ? Date.now() + 3 * 86400000 : Date.now(),
          last: Date.now()
        };
        if (typeof W.studioSaveVState === 'function') W.studioSaveVState();
      }
    } catch (_) {}

    // 2. Fuzzy / Clarity Queue updates (Danger Misconception auto-flags fuzzy!)
    try {
      if (W.TGAT1HubOpt && q.target && q.target.w) {
        if (CORPUS_RUN.isFuzzyMode && isOk && conf !== 'guess') {
          W.TGAT1HubOpt.recordClarityPass(q.target.w, false);
        } else if (!isOk && conf === 'sure') {
          W.TGAT1HubOpt.markFuzzy(q.target.w, '⚠️ Danger Misconception: มั่นใจ 100% แต่ตอบผิด (ส่งเข้า Clarity Drill อัตโนมัติ)');
        } else if (!isOk && Array.isArray(q.target.senses) && q.target.senses.length >= 2) {
          W.TGAT1HubOpt.markFuzzy(q.target.w, 'ตอบผิดในโจทย์หลายความหมาย (ระบบส่งเข้า Clarity Drill อัตโนมัติ)');
        }
      }
    } catch (_) {}

    // 3. Two-Way Sync back into Learning Hub (s.words, s.stats, LEDGER, s.errors)
    try {
      if (W.TGAT1Hub && typeof W.TGAT1Hub.syncExternalResult === 'function' && q.target) {
        W.TGAT1Hub.syncExternalResult({
          word: q.target.w,
          ok: isOk,
          category: hubCat,
          topic: q.categoryLabel,
          prompt: q.context,
          selected: q.options[CORPUS_RUN.selected] || '',
          answer: q.options[q.answer] || '',
          why: q.clarityNote || '',
          source: CORPUS_RUN.bossBlock ? 'boss' : (CORPUS_RUN.isFuzzyMode ? 'clarity' : 'corpus-drill')
        });
      }
    } catch (_) {}

    renderCorpusDrill();
  }

  function nextCorpusDrill() {
    if (!CORPUS_RUN) return;
    if (CORPUS_RUN.index >= CORPUS_RUN.items.length - 1) {
      var score = CORPUS_RUN.correct;
      var total = CORPUS_RUN.items.length;
      var pct = Math.round((score / Math.max(1, total)) * 100);
      var sc = CORPUS_RUN.scope;
      var fmt = CORPUS_RUN.format;
      var bossHtml = '';
      if (CORPUS_RUN.bossBlock && W.TGAT1HubOpt && typeof W.TGAT1HubOpt.saveBossResult === 'function') {
        var bRes = W.TGAT1HubOpt.saveBossResult(CORPUS_RUN.bossBlock, score, total);
        bossHtml = '<div class="st-alert ' + (bRes.passed ? '' : 'bad') + ' u-mt-10"><b>' +
          (bRes.passed ? 'ผ่านด่านทบทวนที่ ' + CORPUS_RUN.bossBlock + ' แล้ว (สูงสุด ' + bRes.bestPct + '%)' : 'ได้ ' + pct + '% ยังไม่ถึงเกณฑ์ 75% — เก็บคำที่พลาดไว้ให้ทวนรอบหน้าแล้วนะ') +
        '</b></div>';
      }
      if (typeof W.studioModal === 'function') {
        W.studioModal(
          '<div class="st-title u-fs-28">จบชุดฝึกแล้ว</div>' +
          '<h2>ตอบถูก ' + score + ' / ' + total + ' ข้อ (' + pct + '%)</h2>' +
          bossHtml +
          '<p class="st-subtitle">บันทึกความคืบหน้าและเก็บข้อที่พลาดไว้ทวนให้เรียบร้อยแล้ว</p>' +
          '<div class="st-inline u-mt-14">' +
            (CORPUS_RUN.bossBlock
              ? '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1_CORPUS_DRILL.startBoss" data-args="[' + CORPUS_RUN.bossBlock + ']">ลองด่านนี้ใหม่อีกรอบ</button>'
              : CORPUS_RUN.isFuzzyMode
                ? '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1_CORPUS_DRILL.startFuzzy" data-args="[12]">ทวนคำไม่ชัวร์ต่อ</button>'
                : '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1_CORPUS_DRILL.start" data-args="[&quot;' + (CORPUS_RUN.chapterNo ? 'bridge' : sc) + '&quot;,' + total + ',&quot;' + fmt + '&quot;]">สุ่มชุดใหม่อีก ' + total + ' ข้อ</button>') +
            '<button type="button" class="st-btn secondary" data-act="call" data-fn="TGAT1_CORPUS_DRILL.exit">กลับหน้าหลัก</button>' +
          '</div>'
        );
      }
      return;
    }
    CORPUS_RUN.index++;
    CORPUS_RUN.answered = false;
    CORPUS_RUN.selected = -1;
    CORPUS_RUN.conf = 'unsure';
    CORPUS_RUN.elimMode = false;
    CORPUS_RUN.eliminated = {};
    CORPUS_RUN.autopsyPicked = '';
    CORPUS_RUN.lastCbm = null;
    CORPUS_RUN.lastPace = null;
    CORPUS_RUN.qStartedAt = Date.now();
    renderCorpusDrill();
  }

  function exitCorpusDrill() {
    var ret = CORPUS_RUN && CORPUS_RUN.returnTo;
    var chNo = CORPUS_RUN && CORPUS_RUN.chapterNo;
    CORPUS_RUN = null;
    if (typeof W.studioCloseModal === 'function') W.studioCloseModal();
    if (ret === 'chapter' && chNo && W.TGAT1Hub && typeof W.TGAT1Hub.openUnit === 'function') {
      W.TGAT1Hub.openUnit(chNo);
      return;
    }
    if (ret === 'hub' && W.TGAT1Hub && typeof W.TGAT1Hub.open === 'function') {
      W.TGAT1Hub.open();
      return;
    }
    if (ret === 'grammar' && typeof W.studioGrammar === 'function') {
      W.studioGrammar();
      return;
    }
    if (ret === 'reading' && typeof W.studioReading === 'function') {
      W.studioReading();
      return;
    }
    if (typeof W.studioVocabulary === 'function') W.studioVocabulary();
  }

  W.TGAT1_CORPUS_DRILL = Object.freeze({
    start: startCorpusDrill,
    startChapter: startChapterDrill,
    startFuzzy: startFuzzyDrill,
    startBoss: startBossReview,
    startTopic: startTopicDrill,
    toggleFuzzyCurrent: toggleFuzzyCurrent,
    clearFuzzyCurrent: clearFuzzyCurrent,
    setConf: setCorpusConf,
    toggleElimMode: toggleCorpusElimMode,
    toggleElim: toggleCorpusElim,
    toggleXRay: toggleCorpusXRay,
    pickAutopsy: pickCorpusAutopsy,
    openWordByKey: openWordByKey,
    getChapterCorpus: getChapterCorpus,
    renderChapterHubBox: renderChapterHubBox,
    linkAllSystems: linkAllSystems,
    answer: answerCorpusDrill,
    next: nextCorpusDrill,
    exit: exitCorpusDrill,
    stats: function () {
      var p = getCorpusPools();
      return {
        words: p.words.length,
        phrases: p.phrases.length,
        bridge: p.bridge.length,
        polysemy: p.polysemy.length,
        nuance: p.nuance.length,
        phrasal: p.phrasal.length,
        frame: p.frame.length,
        totalQuestionsCapacity: p.totalQuestionsCapacity
      };
    },
    buildQuestionForItem: buildQuestionForItem
  });

  registerReading();
  registerGrammar();
  mergeVocabBoost();
  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function () {
      mergeVocabBoost();
      setTimeout(mergeVocabBoost, 1200);
    });
  }
  W.addEventListener && W.addEventListener('tgat1-content-expanded', mergeVocabBoost);

  W.TGAT1_EXAM_PACK_V56 = Object.freeze({
    version: '56.0.0',
    realPassages: REAL_PASSAGES,
    extraGrammar: EXTRA_GRAMMAR,
    vocabBoost: VOCAB_BOOST,
    bridgePack: A1_B2_BRIDGE_PACK,
    confusedPairs: A2_B1_CONFUSED_PAIRS,
    mergeVocabBoost: mergeVocabBoost,
    linkAllSystems: linkAllSystems,
    corpusDrill: W.TGAT1_CORPUS_DRILL
  });
})(typeof window !== 'undefined' ? window : this);


