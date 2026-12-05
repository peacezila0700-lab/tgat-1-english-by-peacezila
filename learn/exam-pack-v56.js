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
    ], a: 3, h: 'ไม่ห้ามเด็ดขาด แค่เปลี่ยนค่าเริ่มต้น -> โซเดียมลด 22% โดยความพอใจเท่าเดิม', w: 'การปรับสภาพแวดล้อม/ค่าเริ่มต้น (default) ช่วยลดโซเดียมได้จริงโดยที่ผู้ป่วยยังพึงพอใจเท่าเดิม', d: 2 }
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
    { w: 'eager', th: 'กระตือรือร้น / อยากทำมาก', syn: ['keen', 'enthusiastic', 'anxious'], ant: ['reluctant', 'indifferent'], fam: { n: 'eagerness', v: '—', adj: 'eager', adv: 'eagerly' }, col: ['eager to learn', 'eagerly awaited'] },
    { w: 'reluctant', th: 'ลังเล / ไม่เต็มใจ', syn: ['hesitant', 'unwilling', 'averse'], ant: ['eager', 'willing'], fam: { n: 'reluctance', v: '—', adj: 'reluctant', adv: 'reluctantly' }, col: ['reluctant to admit', 'with reluctance'] },
    { w: 'persuade', th: 'โน้มน้าวใจ', syn: ['convince', 'urge', 'influence'], ant: ['dissuade', 'discourage'], fam: { n: 'persuasion', v: 'persuade', adj: 'persuasive', adv: 'persuasively' }, col: ['persuasive argument', 'persuade someone to'] },
    { w: 'postpone', th: 'เลื่อนออกไป', syn: ['delay', 'defer', 'put off'], ant: ['advance', 'expedite'], fam: { n: 'postponement', v: 'postpone', adj: 'postponed', adv: '—' }, col: ['postpone a meeting', 'postpone indefinitely'] },
    { w: 'achieve', th: 'บรรลุผลสำเร็จ', syn: ['accomplish', 'attain', 'fulfil'], ant: ['fail', 'abandon'], fam: { n: 'achievement', v: 'achieve', adj: 'achievable', adv: '—' }, col: ['achieve a goal', 'remarkable achievement'] },
    { w: 'determine', th: 'กำหนด / ตัดสินใจแน่วแน่', syn: ['decide', 'establish', 'ascertain'], ant: ['hesitate', 'waver'], fam: { n: 'determination', v: 'determine', adj: 'determined', adv: 'determinedly' }, col: ['determine the cause', 'strong determination'] },
    { w: 'distribute', th: 'แจกจ่าย / กระจาย', syn: ['allocate', 'circulate', 'dispense'], ant: ['collect', 'hoard'], fam: { n: 'distribution', v: 'distribute', adj: 'distributive', adv: '—' }, col: ['distribute evenly', 'food distribution'] },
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
    { w: 'restrict', th: 'จำกัด / ห้าม', syn: ['limit', 'confine', 'curb'], ant: ['expand', 'permit'], fam: { n: 'restriction', v: 'restrict', adj: 'restrictive', adv: 'restrictively' }, col: ['restrict access', 'travel restrictions'] },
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
    { w: 'subtle', th: 'ละเอียดอ่อน / ไม่โจ่งแจ้ง', syn: ['delicate', 'nuanced', 'slight'], ant: ['obvious', 'blatant'], fam: { n: 'subtlety', v: '—', adj: 'subtle', adv: 'subtly' }, col: ['subtle difference', 'subtle hint'] },
    { w: 'dramatic', th: 'รุนแรง / ฮวบฮาบ / น่าตื่นเต้น', syn: ['striking', 'sharp', 'drastic'], ant: ['gradual', 'modest'], fam: { n: 'drama', v: 'dramatise', adj: 'dramatic', adv: 'dramatically' }, col: ['dramatic drop', 'change dramatically'] },
    { w: 'modest', th: 'พอประมาณ / ถ่อมตัว', syn: ['moderate', 'humble', 'unassuming'], ant: ['extravagant', 'arrogant'], fam: { n: 'modesty', v: '—', adj: 'modest', adv: 'modestly' }, col: ['modest budget', 'modest improvement'] },
    { w: 'priority', th: 'ลำดับความสำคัญแรก', syn: ['precedence', 'prime concern', 'focus'], ant: ['afterthought', 'low urgency'], fam: { n: 'priority', v: 'prioritise', adj: 'prior', adv: '—' }, col: ['top priority', 'give priority to'] }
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

  /* ---- Register 2: 60 Grammar items into TGAT1_STRUCTURE_EXTRA ---- */
  function registerGrammar() {
    var se = W.TGAT1_STRUCTURE_EXTRA;
    if (!se || !Array.isArray(se.items)) return;
    EXTRA_GRAMMAR.forEach(function (raw) {
      if (se.byId && se.byId[raw.i]) return;
      var x = {
        i: raw.i, f: raw.f, s: raw.s, o: raw.o, a: raw.a, h: raw.h, w: raw.w, d: raw.d,
        prompt: 'เลือกคำตอบที่ถูกต้องที่สุดเพื่อเติมช่องว่าง',
        ctx: raw.s, options: raw.o, answer: raw.a, explanation: raw.w, hint: raw.h,
        difficulty: raw.d, category: 'tc'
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

  /* ---- Register 3: Enrich STUDIO_DATA.words with Synonyms / Antonyms / Word Families / Collocations ---- */
  function mergeVocabBoost() {
    try {
      var words = W.STUDIO_DATA && Array.isArray(W.STUDIO_DATA.words) ? W.STUDIO_DATA.words : null;
      if (!words || !words.length) return 0;
      var map = {};
      for (var i = 0; i < words.length; i++) {
        var it = words[i];
        if (it && it.w) map[String(it.w).toLowerCase()] = it;
      }
      var merged = 0;
      VOCAB_BOOST.forEach(function (b) {
        var target = map[b.w.toLowerCase()];
        if (!target) return;
        if (!target.synonyms || !target.synonyms.length) target.synonyms = b.syn.slice();
        if (!target.antonyms || !target.antonyms.length) target.antonyms = b.ant.slice();
        if (!target.collocations || !target.collocations.length) target.collocations = b.col.slice();
        if (!target.wordFamily) target.wordFamily = b.fam;
        merged++;
      });
      return merged;
    } catch (_) { return 0; }
  }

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
    mergeVocabBoost: mergeVocabBoost
  });
})(typeof window !== 'undefined' ? window : this);
