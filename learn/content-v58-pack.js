/* TGAT1 English Studio v58.0.0 — High-ROI Content Expansion, 100% CEFR Tagger & 5-Sec Cloze Sprint
 * Pure additions & runtime enrichments (preserves data-vault.js=1200, data-vocab.js=4017, chapters=36 contracts):
 *  1) 10 authentic TGAT1 passages balancing thin genres:
 *       +4 Environment & Sustainability, +4 Psychology & Education, +2 Opinion / Tone / Inference
 *  2) 64 high-ROI structure/grammar items boosting the 5 smallest families in TGAT1_STRUCTURE_EXTRA:
 *       tc.modal (+14 -> 28), tc.agreement (+14 -> 28), tc.participle (+12 -> 28),
 *       tc.relative (+12 -> 28), tc.used-to (+12 -> 28)
 *     + Backfills missing `.s` on any structure-extra item from `.prompt || .p`
 *  3) Deterministic 100% CEFR tagger across all 4,217+ words in STUDIO_DATA.words (A1 / A2 / B1 / B2)
 *  4) 5-Second Cloze Sprint (TGAT1ClozeSprint) — fast arcade game for Text Completion using 5-sec scan rules
 * Zero inline on*= handlers (strict CSP compliant via TGAT1Delegate data-act="call").
 */
(function (root) {
  'use strict';
  var W = root || (typeof window !== 'undefined' ? window : globalThis);
  var D = W.document;

  /* ==========================================================================
   * 1) 10 NEW BALANCED TGAT1 PASSAGES (Environment x4, Psychology x4, Opinion x2)
   * ========================================================================== */
  var NEW_PASSAGES_V58 = [
    /* ---------- ENVIRONMENT (4) ---------- */
    {
      id: 'V58-ENV-01',
      realLength: true,
      functional: false,
      format: 'Environmental Report',
      genre: 'สิ่งแวดล้อมและพลังงาน · Environment',
      title: 'Mangrove Forests: Coastal Shields Against Rising Seas',
      text: 'Along tropical coastlines from Thailand to Indonesia, mangrove forests once disappeared rapidly to make way for shrimp farms and coastal resorts. Today, coastal engineers and climate scientists are rushing to restore them. Unlike concrete seawalls that crack under relentless waves and cost millions to maintain, healthy mangrove belts absorb up to 70 percent of storm-surge energy through their tangled root systems.\n\nBeyond storm protection, mangroves act as extraordinary carbon vaults. Although they cover less than one percent of the world’s tropical forest area, their waterlogged soils trap up to four times more carbon per hectare than inland rainforests because low oxygen levels slow the decay of dead leaves and roots. When mangroves are cleared, however, that stored carbon escapes back into the atmosphere.\n\nSuccessful restoration is not as simple as planting seedlings in neat rows. Earlier campaigns failed because volunteers planted a single species in deep mud where tidal water stayed too high. Modern projects work with local fishing communities to restore natural water flow first, allowing native mangrove species to regenerate on their own. Within five years, restored zones not only shield villages from erosion but also revive crab and juvenile fish populations, giving coastal families a direct economic reason to guard the trees.',
      items: [
        {
          id: 'V58-ENV-01-Q1', type: 'rc.main',
          prompt: 'What is the main idea of this passage?',
          options: [
            'Mangrove forests provide vital storm protection and carbon storage, and succeed best when restored naturally with local communities.',
            'Concrete seawalls are cheaper and last longer than coastal forests in Southeast Asia.',
            'Shrimp farming should be completely banned in every tropical nation.',
            'Planting a single mangrove species in neat rows is the fastest way to stop coastal erosion.'
          ],
          answer: 0,
          why: 'บทความชี้ให้เห็นประโยชน์ของป่าชายเลนในการกันคลื่นและกักเก็บคาร์บอน รวมถึงการฟื้นฟูที่ได้ผลจริงต้องปรับการไหลของน้ำร่วมกับชุมชนท้องถิ่น',
          hint: 'อ่านใจความสำคัญของทั้ง 3 ย่อหน้ารวมกัน'
        },
        {
          id: 'V58-ENV-01-Q2', type: 'rc.detail',
          prompt: 'According to paragraph 2, why do mangrove soils store so much carbon?',
          options: [
            'Mangrove trees grow much taller than inland rainforest trees.',
            'Waterlogged soils have low oxygen, which slows down the decay of organic matter.',
            'Coastal resorts pump carbon directly into the mud around the roots.',
            'Tidal waves wash away all dead leaves before they can rot.'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 ระบุชัดว่า “their waterlogged soils trap up to four times more carbon... because low oxygen levels slow the decay of dead leaves and roots”',
          hint: 'สแกนคำว่า “because” ในย่อหน้า 2'
        },
        {
          id: 'V58-ENV-01-Q3', type: 'rc.detail',
          prompt: 'Why did earlier mangrove planting campaigns fail?',
          options: [
            'Local fishermen refused to let volunteers enter the coastline.',
            'Storm surges destroyed every seedling within twenty-four hours.',
            'Only one species was planted in areas where tidal water remained too deep.',
            'Climate scientists did not know that mangroves absorb carbon.'
          ],
          answer: 2,
          why: 'ย่อหน้า 3 ระบุว่า “Earlier campaigns failed because volunteers planted a single species in deep mud where tidal water stayed too high.”',
          hint: 'หาคำว่า “Earlier campaigns failed” ในย่อหน้า 3'
        },
        {
          id: 'V58-ENV-01-Q4', type: 'rc.inference',
          prompt: 'What can be inferred from the final sentence of the passage?',
          options: [
            'Conservation lasts longer when local residents also see economic benefits from protecting nature.',
            'Restored mangroves take at least fifty years before any fish return.',
            'Fishing communities prefer concrete walls over crab populations.',
            'Government fines are the only way to stop mangrove deforestation.'
          ],
          answer: 0,
          why: 'ประโยคสุดท้ายชี้ว่าเมื่อป่าชายเลนฟื้นตัว ปูและลูกปลากลับมา ทำให้ครอบครัวชาวประมงมีแรงจูงใจทางเศรษฐกิจโดยตรงในการช่วยดูแลป่า',
          hint: 'ตีความวลี “direct economic reason to guard the trees”'
        }
      ]
    },
    {
      id: 'V58-ENV-02',
      realLength: true,
      functional: false,
      format: 'Science & Sustainability Feature',
      genre: 'สิ่งแวดล้อมและพลังงาน · Environment',
      title: 'Why Cooling Roofs Are Turning Hot Cities White',
      text: 'During peak summer afternoons, dense urban neighborhoods can be five to seven degrees Celsius hotter than surrounding countryside—a phenomenon known as the urban heat island effect. Dark asphalt roads and black tar rooftops absorb up to 90 percent of incoming sunlight and radiate that heat well into the night, forcing air conditioners to run nonstop.\n\nOne surprisingly low-tech solution is gaining traction from Ahmedabad to Los Angeles: cool roofs. Coated with reflective white paint or light-colored mineral granules, these roofs bounce back more than 65 percent of solar radiation instead of trapping it. Field trials in low-income districts of India showed that painting tin roofs white lowered indoor temperatures by an average of three degrees Celsius, cutting heat-related hospital visits and trimming electricity bills by nearly 20 percent.\n\nCritics point out that reflective roofs are less helpful in cold northern cities, where dark roofs actually reduce winter heating demand. Urban planners agree that cool roofs are not a universal cure; instead, they work best in sun-drenched tropical cities when paired with street trees and shaded walkways. Even so, because white coating costs a fraction of major infrastructure upgrades, cities can deploy it across thousands of buildings in a single dry season.',
      items: [
        {
          id: 'V58-ENV-02-Q1', type: 'rc.detail',
          prompt: 'What causes the “urban heat island effect” described in paragraph 1?',
          options: [
            'White roofs reflecting too much sunlight onto city streets',
            'Dark surfaces like asphalt and black roofs absorbing and radiating solar heat',
            'Air conditioners pumping cold air into surrounding countryside',
            'Lack of rainfall during winter months in northern cities'
          ],
          answer: 1,
          why: 'ย่อหน้า 1 อธิบายว่าถนนยางมะตอยและหลังคาสีดำดูดซับแสงอาทิตย์ถึง 90% และคายความร้อนจนถึงกลางคืน',
          hint: 'ดูประโยคที่สองของย่อหน้า 1'
        },
        {
          id: 'V58-ENV-02-Q2', type: 'rc.vocab',
          prompt: 'The phrase “gaining traction” in paragraph 2 is closest in meaning to ___.',
          options: [
            'becoming more popular and widely adopted',
            'becoming heavier and harder to move',
            'causing dangerous traffic accidents',
            'losing financial support from governments'
          ],
          answer: 0,
          why: 'บริบทบอกว่าโซลูชันนี้กำลังถูกนำไปใช้ตั้งแต่เมือง Ahmedabad ถึง Los Angeles → gaining traction = ได้รับความนิยมและถูกนำไปใช้มากขึ้น',
          hint: 'ดูตัวอย่างเมืองที่เริ่มนำมาใช้ต่อท้ายประโยค'
        },
        {
          id: 'V58-ENV-02-Q3', type: 'rc.detail',
          prompt: 'Why are cool roofs less suitable for cold northern cities?',
          options: [
            'Reflective paint peels off immediately in snow.',
            'Dark roofs help lower winter heating needs in cold climates.',
            'Northern cities do not have electricity bills.',
            'Street trees cannot grow near white roofs.'
          ],
          answer: 1,
          why: 'ย่อหน้า 3 ระบุว่า “where dark roofs actually reduce winter heating demand” (หลังคาสีเข้มช่วยเก็บความอุ่นในฤดูหนาว)',
          hint: 'อ่านประโยคแรกของย่อหน้า 3'
        },
        {
          id: 'V58-ENV-02-Q4', type: 'rc.tone',
          prompt: 'What is the author’s attitude toward cool roofs?',
          options: [
            'Completely dismissive because they do not work in winter',
            'Balanced and practical, recognizing both benefits and climate limits',
            'Angry that cities spend too much money on street trees',
            'Doubtful that painting roofs changes indoor temperatures'
          ],
          answer: 1,
          why: 'ผู้เขียนชี้ทั้งข้อดี (ลดอุณหภูมิ/ค่าไฟ ราคาถูก ทำได้เร็ว) และข้อจำกัด (ไม่เหมาะกับเมืองหนาว ต้องใช้คู่กับต้นไม้) → น้ำเสียงสมดุลและเน้นการใช้งานจริง',
          hint: 'ดูการนำเสนอทั้งผลทดลองจริงและข้อจำกัดในย่อหน้า 3'
        }
      ]
    },
    {
      id: 'V58-ENV-03',
      realLength: true,
      functional: false,
      format: 'Climate & Energy Brief',
      genre: 'สิ่งแวดล้อมและพลังงาน · Environment',
      title: 'Floating Solar Farms on Thailand’s Reservoirs',
      text: 'Installing large solar farms on land often sparks tough trade-offs: clearing farmland reduces food production, while clearing forest harms wildlife. To bypass this dilemma, Thailand has turned to the wide surfaces of its hydroelectric dam reservoirs. At Sirindhorn Dam in Ubon Ratchathani, more than 144,000 solar panels float across the water, forming one of the world’s largest hydro-floating solar hybrid systems.\n\nPairing floating panels with an existing hydroelectric dam offers two engineering advantages. First, the water beneath the panels keeps them cooler than ground-mounted arrays, boosting electricity conversion efficiency by up to 10 percent. Second, the two power sources cover each other’s weaknesses: solar panels generate power under bright midday sun, while hydro turbines take over at night or during heavy monsoon clouds—using the same transmission lines already built for the dam.\n\nEnvironmental researchers are monitoring how the shade affects aquatic life below. So far, covering less than one percent of the reservoir surface has reduced water evaporation without starving fish or algae of sunlight. As battery costs continue to fall, energy planners view hybrid reservoirs as a practical blueprint for tropical nations seeking clean power without sacrificing fertile land.',
      items: [
        {
          id: 'V58-ENV-03-Q1', type: 'rc.detail',
          prompt: 'What problem do floating solar farms help Thailand avoid?',
          options: [
            'The high cost of building new rivers',
            'Competing with farmland or forests for ground space',
            'Monsoon clouds blocking hydroelectric turbines',
            'Shortages of plastic for making solar panels'
          ],
          answer: 1,
          why: 'ย่อหน้า 1 ระบุว่าโซลาร์บนดินต้องแลกกับพื้นที่เกษตรหรือป่าไม้ การวางบนอ่างเก็บน้ำจึงเลี่ยงปัญหานี้ได้ (bypass this dilemma)',
          hint: 'ดูสองประโยคแรกของย่อหน้า 1'
        },
        {
          id: 'V58-ENV-03-Q2', type: 'rc.detail',
          prompt: 'Why do floating solar panels generate electricity more efficiently than ground-mounted ones?',
          options: [
            'They receive sunlight even during heavy monsoon nights.',
            'The water underneath cools the panels down.',
            'They use twice as many transmission lines.',
            'Fish swim beneath them and spin small turbines.'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 ระบุว่า “the water beneath the panels keeps them cooler than ground-mounted arrays, boosting electricity conversion efficiency by up to 10 percent”',
          hint: 'หาคำว่า “First,” ในย่อหน้า 2'
        },
        {
          id: 'V58-ENV-03-Q3', type: 'rc.reference',
          prompt: 'In paragraph 1, what does “this dilemma” refer to?',
          options: [
            'Choosing between building dams and buying batteries',
            'Having to clear farmland or forests to install ground solar farms',
            'Deciding how many panels to place at Sirindhorn Dam',
            'Reducing water evaporation during the dry season'
          ],
          answer: 1,
          why: 'ประโยคก่อนหน้า “this dilemma” คือการต้องเลือกระหว่างถางพื้นที่เกษตร (ลดอาหาร) หรือถางป่า (กระทบสัตว์ป่า)',
          hint: 'ย้อนอ่านประโยคแรกของย่อหน้า 1'
        },
        {
          id: 'V58-ENV-03-Q4', type: 'rc.inference',
          prompt: 'What does paragraph 3 suggest about the environmental impact of the project?',
          options: [
            'Covering the entire reservoir would benefit fish and algae.',
            'Keeping coverage to a small fraction of the water avoids harming aquatic ecosystems.',
            'Algae have completely disappeared underneath Sirindhorn Dam.',
            'Floating panels increase reservoir evaporation in tropical heat.'
          ],
          answer: 1,
          why: 'ย่อหน้า 3 ระบุว่าการคลุมพื้นที่ผิวน้ำน้อยกว่า 1% ช่วยลดการระเหยโดยไม่ทำให้ปลาหรือสาหร่ายขาดแสง',
          hint: 'ดูเงื่อนไข “covering less than one percent” ในย่อหน้า 3'
        }
      ]
    },
    {
      id: 'V58-ENV-04',
      realLength: true,
      functional: false,
      format: 'Circular Economy Article',
      genre: 'สิ่งแวดล้อมและพลังงาน · Environment',
      title: 'The Hidden Cost of Fast Fashion—and the Rise of Repair Cafes',
      text: 'Global clothing production has more than doubled since 2000, yet the average shopper keeps a new garment for half as long. Driven by rapid micro-trends and ultra-low online prices, fast fashion accounts for roughly 10 percent of global carbon emissions and consumes vast amounts of fresh water to dye synthetic fabrics. Every year, millions of tons of barely worn clothes end up in landfills or open dumps in developing countries.\n\nAlthough many brands now place recycling bins inside their stores, less than one percent of discarded textiles are actually turned into new clothes. Most modern garments blend cotton with polyester or elastane, fibers that are difficult and costly to separate mechanically. As a result, sustainability experts argue that recycling alone cannot solve textile waste.\n\nA quieter counter-movement is emerging on university campuses and neighborhood centers: repair cafes and clothing swaps. Volunteers teach students how to replace broken zippers, patch denim, and tailor secondhand jackets free of charge. Extending the life of a garment by just nine extra months cuts its carbon, water, and waste footprint by roughly 20 to 30 percent—proving that the greenest piece of clothing is often the one already hanging in your closet.',
      items: [
        {
          id: 'V58-ENV-04-Q1', type: 'rc.detail',
          prompt: 'Why are very few discarded clothes recycled into new garments?',
          options: [
            'Consumers refuse to drop old clothes into store recycling bins.',
            'Blended fibers like cotton and polyester are hard and expensive to separate.',
            'Landfills pay fashion brands high prices for used jackets.',
            'Synthetic fabrics dissolve completely when washed.'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 ระบุว่าเสื้อผ้าสมัยใหม่ผสมคอตตอนกับโพลีเอสเตอร์หรืออีลาสเทน ซึ่งแยกเส้นใยได้ยากและมีต้นทุนสูง',
          hint: 'อ่านประโยคที่สองของย่อหน้า 2'
        },
        {
          id: 'V58-ENV-04-Q2', type: 'rc.detail',
          prompt: 'According to paragraph 3, what happens if a garment is worn for nine additional months?',
          options: [
            'Its resale value doubles at university clothing swaps.',
            'Its environmental footprint drops by about 20 to 30 percent.',
            'Clothing brands immediately stop producing micro-trends.',
            'It can be mechanically recycled into pure cotton.'
          ],
          answer: 1,
          why: 'ย่อหน้า 3 ระบุว่า “Extending the life of a garment by just nine extra months cuts its carbon, water, and waste footprint by roughly 20 to 30 percent”',
          hint: 'สแกนตัวเลข “nine extra months” ในย่อหน้า 3'
        },
        {
          id: 'V58-ENV-04-Q3', type: 'rc.purpose',
          prompt: 'What is the author’s main purpose in writing paragraph 2?',
          options: [
            'To praise fashion brands for solving textile waste through store bins',
            'To explain why textile recycling has serious technical limits',
            'To advertise a new machine that separates cotton from elastane',
            'To compare water consumption across different countries'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 ชี้ให้เห็นข้อจำกัดจริงของการรีไซเคิลผ้า (น้อยกว่า 1% เพราะเส้นใยผสมแยกยาก) เพื่อนำไปสู่ทางออกเรื่องการซ่อมแซมในย่อหน้า 3',
          hint: 'ดูคำว่า “Although...” และ “As a result...” ในย่อหน้า 2'
        },
        {
          id: 'V58-ENV-04-Q4', type: 'rc.inference',
          prompt: 'Which statement best matches the message of the final sentence?',
          options: [
            'Buying brand-new eco-labeled shirts is always better than repairing old ones.',
            'Wearing and repairing clothes you already own reduces waste more than constant shopping.',
            'Students should only wear green-colored clothing on campus.',
            'Repair cafes charge high fees for replacing zippers.'
          ],
          answer: 1,
          why: '“the greenest piece of clothing is often the one already hanging in your closet” สื่อว่าการใช้และซ่อมเสื้อผ้าที่มีอยู่แล้วช่วยลดขยะได้ดีที่สุด',
          hint: 'ตีความคำเปรียบเปรย “greenest piece of clothing”'
        }
      ]
    },

    /* ---------- PSYCHOLOGY & EDUCATION (4) ---------- */
    {
      id: 'V58-PSY-01',
      realLength: true,
      functional: false,
      format: 'Cognitive Psychology Article',
      genre: 'จิตวิทยาการศึกษา · Psychology & Education',
      title: 'The Illusion of Competence: Why Highlighting Fails Before Exams',
      text: 'Walk into any university library a week before finals and you will see rows of students painting textbooks in neon yellow while re-reading chapters over and over. Because the sentences look familiar on the second or third pass, learners feel confident that they have mastered the material. Cognitive psychologists call this trap the “illusion of competence.”\n\nIn controlled experiments, students who passively re-read a passage perform slightly better on a quiz taken five minutes later than students who close the book and try to recall key ideas from memory. One week later, however, the results reverse dramatically: the self-testing group remembers up to 50 percent more. Struggling to pull an answer out of memory—known as retrieval practice—actually strengthens the neural pathway far more than smoothly recognizing words on a page.\n\nThis does not mean students should abandon reading altogether. Instead, learning scientists recommend turning passive review into active recall: close the notebook after every section, summarize the main rule in your own words, or answer three short practice questions without peeking. It feels harder in the moment, yet that productive difficulty is precisely what makes knowledge stick on exam day.',
      items: [
        {
          id: 'V58-PSY-01-Q1', type: 'rc.detail',
          prompt: 'What creates the “illusion of competence” mentioned in paragraph 1?',
          options: [
            'Mistaking familiarity from re-reading for genuine mastery of the content',
            'Forgetting to bring highlighters into the university library',
            'Answering practice questions without looking at the textbook',
            'Studying in noisy places instead of quiet libraries'
          ],
          answer: 0,
          why: 'ย่อหน้า 1 อธิบายว่าการอ่านซ้ำทำให้ประโยคดู “คุ้นตา” (familiar) จนผู้เรียนเข้าใจผิดว่าจำได้แม่นแล้ว',
          hint: 'ดูประโยคที่สองและสามของย่อหน้า 1'
        },
        {
          id: 'V58-PSY-01-Q2', type: 'rc.detail',
          prompt: 'What happened one week later in the controlled experiments?',
          options: [
            'Both groups scored identically on the delayed quiz.',
            'Students who re-read passages outperformed the self-testing group.',
            'Students who practiced recalling from memory retained up to 50 percent more.',
            'Students who used neon highlighters remembered every detail.'
          ],
          answer: 2,
          why: 'ย่อหน้า 2 ระบุว่า “One week later, however, the results reverse dramatically: the self-testing group remembers up to 50 percent more.”',
          hint: 'สแกนคำว่า “One week later” ในย่อหน้า 2'
        },
        {
          id: 'V58-PSY-01-Q3', type: 'rc.vocab',
          prompt: 'The word “peeking” in paragraph 3 is closest in meaning to ___.',
          options: [
            'quickly glancing at the answers or notes',
            'writing very slowly with a pencil',
            'asking a professor to cancel an exam',
            'memorizing a list in alphabetical order'
          ],
          answer: 0,
          why: '“answer three short practice questions without peeking” = ตอบคำถามโดยไม่แอบเปิดดูโน้ต/เฉลย',
          hint: 'ดูบริบท “close the notebook... without peeking”'
        },
        {
          id: 'V58-PSY-01-Q4', type: 'rc.inference',
          prompt: 'What can be inferred about why many students still prefer re-reading over self-testing?',
          options: [
            'Self-testing feels more difficult and uncomfortable during study sessions.',
            'Self-testing takes ten times more hours than highlighting.',
            'Universities prohibit students from closing their textbooks.',
            'Re-reading always leads to higher scores one week later.'
          ],
          answer: 0,
          why: 'ย่อหน้า 3 ชี้ว่า active recall “feels harder in the moment” ส่วนการอ่านซ้ำให้ความรู้สึกคล่องและสบายใจกว่าในตอนอ่าน',
          hint: 'อ่านประโยคสุดท้ายของบทความ'
        }
      ]
    },
    {
      id: 'V58-PSY-02',
      realLength: true,
      functional: false,
      format: 'Behavioral Science Study',
      genre: 'จิตวิทยาการศึกษา · Psychology & Education',
      title: 'Why Having Your Phone Face-Down on the Desk Still Costs Focus',
      text: 'Many students believe that switching their smartphone to silent mode and placing it face-down on the desk removes distraction during exam prep. A widely cited study from the University of Texas tested that assumption by asking 800 participants to complete working-memory and reasoning puzzles under three conditions: phone on the desk, phone inside a bag, or phone left in another room.\n\nEven though no notifications buzzed and nobody touched their screen, participants whose phones rested on the desk scored significantly lower than those whose phones were in another room. The group with phones in their bags fell right in the middle. Researchers dubbed this phenomenon “brain drain”: because a smartphone is a high-priority portal to social life, part of the brain’s limited attention automatically stays on guard to resist checking it.\n\nCrucially, participants who relied most heavily on their phones in daily life suffered the sharpest drop in test performance when the device was visible. Simply putting the phone out of sight—ideally in another room or inside a zipped backpack during a 45-minute study block—freed up cognitive capacity without requiring extra willpower.',
      items: [
        {
          id: 'V58-PSY-02-Q1', type: 'rc.detail',
          prompt: 'Which group achieved the highest scores on the working-memory puzzles?',
          options: [
            'Participants who placed their phones face-down on the desk',
            'Participants who kept their phones on silent inside their pockets',
            'Participants who left their phones in another room',
            'Participants who checked notifications once every ten minutes'
          ],
          answer: 2,
          why: 'ย่อหน้า 2 ระบุว่ากลุ่มที่วางมือถือบนโต๊ะได้คะแนนต่ำกว่ากลุ่มที่เอามือถือไว้อีกห้องอย่างมีนัยสำคัญ และกลุ่มที่ใส่กระเป๋าอยู่ตรงกลาง',
          hint: 'เปรียบเทียบผลของทั้ง 3 กลุ่มในย่อหน้า 2'
        },
        {
          id: 'V58-PSY-02-Q2', type: 'rc.detail',
          prompt: 'Why did silent, untouched phones still lower cognitive performance?',
          options: [
            'The phone screen emitted bright light through the desk.',
            'The brain used up attention simply trying to resist checking the visible device.',
            'The puzzles required participants to use calculators on their phones.',
            'Participants spent half the time replying to urgent messages.'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 อธิบายกลไก “brain drain” ว่าสมองต้องแบ่งสมาธิส่วนหนึ่งคอยห้ามตัวเองไม่ให้หยิบมือถือมาดู',
          hint: 'อ่านคำอธิบายหลังคำว่า “brain drain” ในย่อหน้า 2'
        },
        {
          id: 'V58-PSY-02-Q3', type: 'rc.detail',
          prompt: 'Who experienced the biggest drop in test scores when a phone was visible?',
          options: [
            'People who rarely used smartphones in everyday life',
            'People who depended most heavily on their phones daily',
            'People who completed the test in less than 45 minutes',
            'People who placed their devices inside zipped backpacks'
          ],
          answer: 1,
          why: 'ย่อหน้า 3 ระบุว่า “participants who relied most heavily on their phones in daily life suffered the sharpest drop”',
          hint: 'ดูประโยคแรกของย่อหน้า 3'
        },
        {
          id: 'V58-PSY-02-Q4', type: 'rc.purpose',
          prompt: 'What practical advice does the passage ultimately offer students?',
          options: [
            'Sell your smartphone before university entrance exams.',
            'Train stronger willpower while keeping your phone next to your notebook.',
            'Keep your phone completely out of sight during focused study blocks.',
            'Turn on airplane mode and leave the phone face-up on the table.'
          ],
          answer: 2,
          why: 'ประโยคสุดท้ายแนะนำให้เก็บมือถือให้พ้นสายตา (ไว้อีกห้องหรือในกระเป๋ารูดซิป) ระหว่างอ่านหนังสือ 45 นาที',
          hint: 'อ่านประโยคสุดท้ายของย่อหน้า 3'
        }
      ]
    },
    {
      id: 'V58-PSY-03',
      realLength: true,
      functional: false,
      format: 'Educational Psychology Review',
      genre: 'จิตวิทยาการศึกษา · Psychology & Education',
      title: 'Why Mixing Problem Types Beats Repeating One Topic All Night',
      text: 'When preparing for an English exam, most learners follow a tidy schedule: spend Monday doing thirty verb-tense items, Tuesday doing thirty connector items, and Wednesday doing thirty reading questions. This method, known as blocked practice, feels wonderfully organized because you quickly spot the single pattern required and get a string of right answers.\n\nYet real exams like TGAT1 never label each question with its grammar rule. One blank tests a transition word, the next tests a passive verb, and the third tests vocabulary tone. Educational researchers comparing blocked practice with interleaved practice—mixing different question types in the same session—found that interleaved learners made more mistakes during practice but outperformed blocked learners by roughly 25 percent on final exams.\n\nThe secret lies in discrimination: when topics are mixed, your brain must first diagnose what kind of problem it is looking at before choosing a strategy. Blocked practice skips that diagnosis step entirely. Mixing just three or four familiar topics in a 15-minute drill trains the exact decision-making reflex needed inside the exam hall.',
      items: [
        {
          id: 'V58-PSY-03-Q1', type: 'rc.detail',
          prompt: 'Why does “blocked practice” feel satisfying while studying?',
          options: [
            'It guarantees a 25 percent higher score on final exams.',
            'Learners quickly recognize the repeated pattern and answer many items correctly.',
            'It requires no reading comprehension at all.',
            'It takes less than five minutes per topic.'
          ],
          answer: 1,
          why: 'ย่อหน้า 1 ระบุว่า blocked practice รู้สึกเป็นระเบียบและทำถูกติดๆ กันเพราะจับแพตเทิร์นเดียวของบทนั้นได้เร็ว',
          hint: 'อ่านประโยคสุดท้ายของย่อหน้า 1'
        },
        {
          id: 'V58-PSY-03-Q2', type: 'rc.detail',
          prompt: 'According to paragraph 2, how did interleaved learners compare with blocked learners?',
          options: [
            'They made fewer mistakes during practice and scored lower on the final test.',
            'They made more mistakes during practice but scored higher on the final test.',
            'They refused to complete mixed grammar and vocabulary sessions.',
            'They only improved on verb-tense questions.'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 ระบุว่า “interleaved learners made more mistakes during practice but outperformed blocked learners by roughly 25 percent on final exams.”',
          hint: 'ดูคำว่า “but outperformed” ในย่อหน้า 2'
        },
        {
          id: 'V58-PSY-03-Q3', type: 'rc.vocab',
          prompt: 'In paragraph 3, what does “diagnose” most nearly mean?',
          options: [
            'identify the exact type or nature of a problem',
            'memorize a dictionary definition word for word',
            'skip difficult items to save exam time',
            'erase wrong answers on an answer sheet'
          ],
          answer: 0,
          why: '“diagnose what kind of problem it is looking at” = วินิจฉัย/ระบุให้ได้ว่าโจทย์ตรงหน้าคือข้อสอบแนวไหนก่อนเลือกสูตร',
          hint: 'ดูบริบท “what kind of problem it is looking at”'
        },
        {
          id: 'V58-PSY-03-Q4', type: 'rc.main',
          prompt: 'What is the main takeaway of the passage?',
          options: [
            'Students should never study one grammar topic at a time, even on day one.',
            'Mixing different question types builds the problem-recognition skill required on real exams.',
            'TGAT1 exams always group questions by grammar chapter.',
            'Making mistakes during practice means a study method is ineffective.'
          ],
          answer: 1,
          why: 'บทความเน้นว่าการฝึกแบบคละแนว (interleaving) ฝึกสมองให้แยกแยะชนิดโจทย์เหมือนในห้องสอบจริง แม้ตอนซ้อมจะดูพลาดมากกว่าตอนทำแยกบท',
          hint: 'สรุปแนวคิดหลักของย่อหน้า 2 และ 3'
        }
      ]
    },
    {
      id: 'V58-PSY-04',
      realLength: true,
      functional: false,
      format: 'Learning & Motivation Feature',
      genre: 'จิตวิทยาการศึกษา · Psychology & Education',
      title: 'How Naming Mistakes Changes Academic Resilience',
      text: 'After receiving a disappointing mock-exam score, two students often react in completely opposite ways. One thinks, “I am simply bad at English,” closes the booklet, and avoids studying for days. The other opens the answer key, circles three recurring errors—misreading “except,” confusing “despite” with “although,” and running out of time on the last passage—and writes a short fix list for tomorrow.\n\nPsychologists studying self-regulated learning note that the difference is not raw talent but how students attribute failure. When learners blame a fixed personal trait (“I have no language gene”), stress spikes and motivation collapses. When they attribute errors to specific, controllable strategies (“I skimmed too fast without checking the question stem”), mistakes turn into usable data rather than verdicts on personal worth.\n\nTeachers who ask students to label the cause of each wrong answer—vocabulary gap, grammar trap, or time rush—report faster score gains than those who merely hand back a percentage grade. A score tells you where you stood yesterday; a clear error pattern tells you exactly what to change before next week.',
      items: [
        {
          id: 'V58-PSY-04-Q1', type: 'rc.detail',
          prompt: 'According to paragraph 2, what causes motivation to collapse after a low score?',
          options: [
            'Writing down a short fix list for tomorrow',
            'Blaming failure on an unchangeable personal trait',
            'Circling grammar mistakes in the answer key',
            'Checking the question stem before skimming'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 ระบุว่า “When learners blame a fixed personal trait (‘I have no language gene’), stress spikes and motivation collapses.”',
          hint: 'ดูเงื่อนไขหลังคำว่า “When learners blame...” ในย่อหน้า 2'
        },
        {
          id: 'V58-PSY-04-Q2', type: 'rc.detail',
          prompt: 'How do high-resilience learners view their exam mistakes?',
          options: [
            'As permanent proof of weak intelligence',
            'As specific, actionable information about which strategy to adjust',
            'As reasons to avoid taking future mock tests',
            'As errors caused entirely by unfair teachers'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 ระบุว่า “mistakes turn into usable data rather than verdicts on personal worth.”',
          hint: 'ดูประโยคสุดท้ายของย่อหน้า 2'
        },
        {
          id: 'V58-PSY-04-Q3', type: 'rc.vocab',
          prompt: 'The word “verdicts” in paragraph 2 is closest in meaning to ___.',
          options: [
            'final judgments',
            'helpful hints',
            'study schedules',
            'bonus points'
          ],
          answer: 0,
          why: '“usable data rather than verdicts on personal worth” = ข้อมูลที่เอาไปใช้ต่อได้ ไม่ใช่คำพิพากษาตัดสินคุณค่าตัวเอง',
          hint: 'ดูคำตรงข้าม “usable data rather than...”'
        },
        {
          id: 'V58-PSY-04-Q4', type: 'rc.inference',
          prompt: 'What does the author imply in the closing sentence?',
          options: [
            'Percentage grades should be banned from schools.',
            'Knowing why you missed questions is more useful for improvement than seeing a score alone.',
            'Students should only take mock exams once a year.',
            'Vocabulary gaps are impossible to fix within a week.'
          ],
          answer: 1,
          why: 'ประโยคปิดเทียบว่าคะแนนบอกแค่ผลเมื่อวาน แต่แพตเทิร์นของข้อผิดบอกชัดว่าสัปดาห์หน้าต้องแก้อะไร',
          hint: 'อ่านการเปรียบเทียบในประโยคสุดท้าย'
        }
      ]
    },

    /* ---------- OPINION / TONE / INFERENCE (2) ---------- */
    {
      id: 'V58-OPN-01',
      realLength: true,
      functional: false,
      format: 'Editorial Commentary',
      genre: 'ความคิดเห็นและทัศนคติ · Opinion & Editorial',
      title: 'Should Cities Ban Cars from Historic Centers?',
      text: 'Whenever a city council proposes turning an old downtown avenue into a pedestrian-only zone, the loudest protests almost always come from local shopkeepers. Their fear sounds logical at first glance: if drivers cannot park right outside the front door, surely sales will plunge. Yet decades of retail studies from Copenhagen to Madrid tell a strikingly different story.\n\nOnce noisy traffic lanes are replaced with wide sidewalks, trees, and outdoor seating, foot traffic typically rises by 20 to 40 percent. Drivers pass a storefront at forty kilometers per hour without noticing a window display; pedestrians stroll, browse, and linger for coffee. Even so, enthusiasts who treat car-free zones as an effortless miracle overlook an essential detail: pedestrian streets thrive only when backed by reliable public transit and clear morning delivery hours for small businesses.\n\nIf Bangkok and other fast-growing Asian capitals want livable historic quarters, they should neither surrender every lane to private cars nor copy European bans overnight. Piloting weekend pedestrian streets—paired with frequent feeder buses and shaded crossings—offers a realistic middle path that lets residents and merchants test the benefits with their own eyes.',
      items: [
        {
          id: 'V58-OPN-01-Q1', type: 'rc.detail',
          prompt: 'Why do local shopkeepers usually oppose pedestrian-only streets at first?',
          options: [
            'They believe fewer parking spaces near shops will cause sales to drop.',
            'They dislike outdoor seating and shade trees.',
            'They prefer morning deliveries to happen late at night.',
            'They want European tourists to drive through downtown.'
          ],
          answer: 0,
          why: 'ย่อหน้า 1 ระบุชัดว่า “if drivers cannot park right outside the front door, surely sales will plunge.”',
          hint: 'อ่านประโยคที่สองของย่อหน้า 1'
        },
        {
          id: 'V58-OPN-01-Q2', type: 'rc.detail',
          prompt: 'According to paragraph 2, what condition is required for car-free streets to succeed?',
          options: [
            'Lowering shop rent by 40 percent',
            'Reliable public transport and organized delivery hours',
            'Banning coffee shops from historic avenues',
            'Allowing cars to drive at 40 kilometers per hour'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 ระบุว่า “pedestrian streets thrive only when backed by reliable public transit and clear morning delivery hours for small businesses.”',
          hint: 'ดูข้อความหลังคำว่า “overlook an essential detail:”'
        },
        {
          id: 'V58-OPN-01-Q3', type: 'rc.tone',
          prompt: 'How would you best describe the author’s tone in this editorial?',
          options: [
            'Hostile toward small shop owners',
            'Sarcastic about European urban planners',
            'Measured and pragmatic, advocating a step-by-step trial',
            'Indifferent to whether cities reduce traffic or not'
          ],
          answer: 2,
          why: 'ผู้เขียนชี้ทั้งหลักฐานฝั่งสนับสนุนและข้อควรระวัง แล้วเสนอทางสายกลางแบบค่อยเป็นค่อยไป (weekend pilot) → measured and pragmatic',
          hint: 'สังเกตคำว่า “neither... nor...” และ “realistic middle path” ในย่อหน้า 3'
        },
        {
          id: 'V58-OPN-01-Q4', type: 'rc.inference',
          prompt: 'What can be inferred about the author’s view on copying European car bans directly in Asian cities?',
          options: [
            'It could fail if local transit and delivery realities are not prepared first.',
            'It is the quickest and easiest way to double retail sales.',
            'Asian shoppers never enjoy walking in shaded streets.',
            'Weekend pilots have already failed in Madrid and Copenhagen.'
          ],
          answer: 0,
          why: 'ผู้เขียนเตือนว่าไม่ควรลอกการแบนรถแบบยุโรปในชั่วข้ามคืน แต่ควรทดลองช่วงสุดสัปดาห์พร้อมรถเชื่อมต่อก่อน',
          hint: 'เชื่อมโยงย่อหน้า 2 กับประโยคแรกของย่อหน้า 3'
        }
      ]
    },
    {
      id: 'V58-OPN-02',
      realLength: true,
      functional: false,
      format: 'Opinion Column',
      genre: 'ความคิดเห็นและทัศนคติ · Opinion & Editorial',
      title: 'Why AI Writing Tools Make Human Critical Reading More Valuable, Not Less',
      text: 'Every time a new AI tool drafts a crisp essay in three seconds, someone declares that learning to read and write carefully has become obsolete. That prediction gets the future completely backwards. When fluent text becomes virtually free to produce, the real bottleneck shifts from generating sentences to judging whether those sentences are accurate, logical, and worth trusting.\n\nConsider how convincing a machine-written summary can sound even when it invents a statistic or quietly flips a study’s conclusion. A reader who only skims headlines cannot spot the flaw. By contrast, a reader trained to trace evidence, verify tone, and question sweeping generalizations catches the error within moments. Far from replacing human judgment, AI raises the penalty for sloppy reading.\n\nSchools therefore miss the point when they react to AI either by banning technology altogether or by letting students outsource their thinking. The smarter response is to treat AI drafts as raw material for critique: ask students to fact-check claims, tighten weak arguments, and spot hidden assumptions. In an age overflowing with automated words, sharp critical literacy is not a relic of the past—it is the ultimate career shield.',
      items: [
        {
          id: 'V58-OPN-02-Q1', type: 'rc.main',
          prompt: 'What is the central argument of this opinion column?',
          options: [
            'AI tools will soon eliminate the need for human reading and writing skills.',
            'Because AI produces convincing but sometimes flawed text, critical reading skills are more essential than ever.',
            'Schools should permanently ban all digital tools from classrooms.',
            'Machine-written summaries are always more accurate than human essays.'
          ],
          answer: 1,
          why: 'ผู้เขียนโต้แย้งความเชื่อที่ว่า AI ทำให้การอ่านการเขียนล้าสมัย โดยชี้ว่ายิ่ง AI เขียนได้ลื่นไหล ทักษะการอ่านคิดวิเคราะห์เพื่อจับผิดยิ่งสำคัญขึ้น',
          hint: 'อ่านประโยคที่สอง-สามของย่อหน้า 1 และประโยคปิดท้าย'
        },
        {
          id: 'V58-OPN-02-Q2', type: 'rc.vocab',
          prompt: 'The word “obsolete” in paragraph 1 is closest in meaning to ___.',
          options: [
            'outdated and no longer useful',
            'extremely expensive to buy',
            'difficult for machines to copy',
            'essential for future jobs'
          ],
          answer: 0,
          why: 'บริบทบอกว่าคนประกาศว่าการเรียนอ่าน-เขียนอย่างรอบคอบกลายเป็นสิ่งล้าสมัย/หมดประโยชน์แล้ว (obsolete) ซึ่งผู้เขียนเห็นแย้ง',
          hint: 'ดูประโยคสุดท้าย “not a relic of the past” ที่ล้อกัน'
        },
        {
          id: 'V58-OPN-02-Q3', type: 'rc.detail',
          prompt: 'What danger of AI-generated summaries does the author highlight in paragraph 2?',
          options: [
            'They take several hours to generate.',
            'They can sound smooth and persuasive while inventing facts or reversing conclusions.',
            'They never include headlines or statistics.',
            'They always use overly difficult academic vocabulary.'
          ],
          answer: 1,
          why: 'ย่อหน้า 2 ระบุว่า “how convincing a machine-written summary can sound even when it invents a statistic or quietly flips a study’s conclusion.”',
          hint: 'อ่านประโยคแรกของย่อหน้า 2'
        },
        {
          id: 'V58-OPN-02-Q4', type: 'rc.tone',
          prompt: 'Which adjective best describes the author’s tone toward critical reading in the AI era?',
          options: [
            'Convinced and persuasive',
            'Pessimistic and hopeless',
            'Humorous and lighthearted',
            'Uncertain and hesitant'
          ],
          answer: 0,
          why: 'ผู้เขียนนำเสนอจุดยืนชัดเจน มีเหตุผลรองรับหนักแน่น และสรุปอย่างมั่นใจว่า critical literacy คือ “the ultimate career shield” → convinced and persuasive',
          hint: 'สังเกตถ้อยคำที่ชัดเจน เช่น “gets the future completely backwards”, “ultimate career shield”'
        }
      ]
    }
  ];

  /* ==========================================================================
   * 2) 64 NEW HIGH-ROI STRUCTURE ITEMS BOOSTING THE 5 SMALLEST FAMILIES
   *    (tc.modal +14, tc.agreement +14, tc.participle +12, tc.relative +12, tc.used-to +12)
   * ========================================================================== */
  function mkSx(id, fam, stem, opts, ans, hint, why, diff) {
    return {
      i: id,
      f: fam,
      s: stem,
      o: opts,
      a: ans,
      h: hint,
      w: why,
      d: diff || 2,
      prompt: stem,
      ctx: stem,
      options: opts,
      answer: ans,
      explanation: why,
      hint: hint,
      difficulty: diff || 2,
      category: 'tc'
    };
  }

  var NEW_STRUCTURE_V58 = [
    /* ---------- tc.modal (+14 -> 28 total) ---------- */
    mkSx('SX58-MOD-01', 'tc.modal', 'The streetlights are completely wet this morning; it ___ heavily overnight.', ['must rain', 'must have rained', 'should rain', 'can have rained'], 1, 'คาดเดาอย่างมั่นใจถึงเหตุการณ์ในอดีต → must have + V.3', 'ถนนเปียกตอนเช้าแสดงว่า “ต้องฝนตกหนักเมื่อคืนแน่ๆ” การสันนิษฐานเรื่องอดีตอย่างมั่นใจใช้ must have + V.3', 2),
    mkSx('SX58-MOD-02', 'tc.modal', 'You ___ bring a printed ticket; showing the QR code on your phone is completely fine.', ['must not', 'do not have to', 'cannot', 'should not have'], 1, 'ไม่จำเป็นต้องทำ = do not have to (must not = ห้ามทำ!)', 'บริบทบอกว่าโชว์ QR code ได้เลย แปลว่า “ไม่จำเป็นต้อง” พิมพ์ตั๋ว → do not have to (ส่วน must not แปลว่าห้าม)', 1),
    mkSx('SX58-MOD-03', 'tc.modal', 'Nadia missed her flight by five minutes. She ___ for the airport much earlier.', ['should leave', 'should have left', 'must leave', 'might leave'], 1, 'เสียดาย/ตำหนิเรื่องที่ควรทำในอดีตแต่ไม่ได้ทำ → should have + V.3', 'ตกเครื่องไปแล้ว แปลว่า “น่าจะออกเดินทางเร็วกว่านี้” ใช้ should have + V.3', 2),
    mkSx('SX58-MOD-04', 'tc.modal', 'That ___ be Professor Lin at the gate—he is attending a conference in Tokyo all week.', ['must', 'cannot', 'might', 'should'], 1, 'เป็นไปไม่ได้แน่ๆ ในปัจจุบัน → cannot (can’t)', 'อาจารย์อยู่โตเกียวทั้งสัปดาห์ ดังนั้นคนที่ประตู “ไม่มีทางใช่” อาจารย์ → cannot be', 2),
    mkSx('SX58-MOD-05', 'tc.modal', 'All laboratory coats ___ before entering the sterile testing room.', ['must wear', 'must be worn', 'must wearing', 'must to be worn'], 1, 'Modal Passive: modal + be + V.3', 'เสื้อกาวน์ “ต้องถูกสวมใส่” (ถูกกระทำ) จึงใช้ Passive หลัง Modal: must be worn', 2),
    mkSx('SX58-MOD-06', 'tc.modal', '___ you mind lowering the volume slightly? I am taking an online speaking test.', ['Could', 'Would', 'May', 'Must'], 1, 'โครงสร้างขอร้องสุภาพ: Would you mind + V-ing?', 'สำนวนขอร้องอย่างสุภาพมาตรฐานใน TGAT1 คือ Would you mind + V-ing', 1),
    mkSx('SX58-MOD-07', 'tc.modal', 'We still have plenty of flour, so you ___ bought two more bags at the supermarket.', ['need not have', 'must not have', 'cannot have', 'could not have'], 0, 'ทำไปแล้วโดยไม่จำเป็น → needn’t have + V.3', 'มีแป้งเยอะอยู่แล้ว “ไม่จำเป็นต้องซื้อมาเลย (แต่ซื้อมาแล้ว)” ใช้ need not have + V.3', 3),
    mkSx('SX58-MOD-08', 'tc.modal', 'Students ___ not use translation apps during the official TGAT1 examination.', ['may', 'need', 'must', 'might'], 2, 'กฎข้อห้ามเด็ดขาด → must not', 'ข้อห้ามในห้องสอบจริงใช้ must not (ห้ามเด็ดขาด)', 1),
    mkSx('SX58-MOD-09', 'tc.modal', 'I am not sure where Tom is; he ___ be reviewing notes in the quiet study lounge.', ['must', 'might', 'should have', 'had better'], 1, 'ไม่แน่ใจ (not sure) → คาดเดาแบบเป็นไปได้ใช้ might/may/could', 'ประโยคหน้ามีคำใบ้ “I am not sure” แสดงความไม่มั่นใจ → ใช้ might', 1),
    mkSx('SX58-MOD-10', 'tc.modal', 'You ___ back up your thesis file tonight; your laptop battery has been acting strangely.', ['had better', 'would rather', 'ought', 'might have'], 0, 'คำเตือนเร่งด่วน (ควรทำไม่งั้นจะเกิดผลเสีย) → had better + V.1', 'เตือนให้รีบสำรองไฟล์เพราะแบตเริ่มรวน ใช้ had better + V.1 (ส่วน ought ต้องมี to)', 2),
    mkSx('SX58-MOD-11', 'tc.modal', 'The package ___ arrived yesterday, yet the tracking page still shows it at the warehouse.', ['should have', 'must', 'will have', 'had better'], 0, 'คาดว่าน่าจะถึงแล้วในอดีตแต่ยังไม่ถึง → should have + V.3', 'ควรจะมาถึงตั้งแต่วานนี้แล้วแต่ยังไม่ถึง ใช้ should have + V.3', 2),
    mkSx('SX58-MOD-12', 'tc.modal', 'I ___ take the early train than get stuck in Friday evening traffic.', ['had better', 'would rather', 'ought to', 'must'], 1, 'มีคำว่า than → โครงสร้าง would rather + V.1 + than + V.1', 'เมื่อมี than เพื่อบอกว่า “อยากทำสิ่งนี้มากกว่าสิ่งนั้น” ใช้ would rather ... than', 2),
    mkSx('SX58-MOD-13', 'tc.modal', 'Even with a full scholarship, applicants ___ submit proof of English proficiency before March.', ['ought', 'have to', 'might to', 'must to'], 1, 'หลัง must/might ห้ามมี to; ความจำเป็นตามระเบียบใช้ have to', 'ought ขาด to, must/might ห้ามตามด้วย to จึงเหลือ have to + V.1', 1),
    mkSx('SX58-MOD-14', 'tc.modal', 'He ___ have forgotten the meeting; I literally reminded him ten minutes ago.', ['must', 'cannot', 'should', 'ought to'], 1, 'เพิ่งเตือนไป 10 นาทีก่อน → ไม่มีทางลืมแน่ๆ = cannot have + V.3', 'การปฏิเสธความเป็นไปได้ในอดีต (“ไม่มีทางที่จะ...”) ใช้ cannot/couldn’t have + V.3', 3),

    /* ---------- tc.agreement (+14 -> 28 total) ---------- */
    mkSx('SX58-AGR-01', 'tc.agreement', 'The collection of rare botanical manuscripts ___ kept in a climate-controlled vault.', ['are', 'were', 'is', 'have been'], 2, 'ตัด of rare botanical manuscripts ออก → ประธานคือ The collection (เอกพจน์)', 'ประธานหลักคือ collection (เอกพจน์) ไม่ใช่ manuscripts → ใช้ is', 1),
    mkSx('SX58-AGR-02', 'tc.agreement', 'Neither the project manager nor the two interns ___ aware of the updated deadline.', ['was', 'were', 'is', 'has been'], 1, 'Neither A nor B → ผันกริยาตามประธานตัวใกล้กริยาที่สุด (the two interns = พหูพจน์)', 'neither...nor ยึดประธานตัวหลังคือ the two interns (พหูพจน์) → ใช้ were', 2),
    mkSx('SX58-AGR-03', 'tc.agreement', 'The number of high schoolers applying for medical programs ___ steadily every year.', ['rise', 'rises', 'are rising', 'have risen'], 1, 'The number of + N พหูพจน์ → กริยาเอกพจน์เสมอ', 'The number of แปลว่า “จำนวนของ...” นับเป็นเอกพจน์ → rises', 2),
    mkSx('SX58-AGR-04', 'tc.agreement', 'A large number of scholarship recipients ___ now working in rural hospitals.', ['is', 'was', 'are', 'has been'], 2, 'A number of + N พหูพจน์ (= หลายคน) → กริยาพหูพจน์', 'A large number of แปลว่า “ผู้รับทุนจำนวนมาก” เป็นพหูพจน์ → ใช้ are', 2),
    mkSx('SX58-AGR-05', 'tc.agreement', 'Professor Suda, along with her research assistants, ___ presenting the paper in Seoul today.', ['are', 'were', 'is', 'have been'], 2, 'A, along with B → ยึดประธานตัวหน้า (Professor Suda = เอกพจน์)', 'วลีคั่น along with / as well as / together with ไม่เปลี่ยนจำนวนประธาน → ยึด Professor Suda ใช้ is', 2),
    mkSx('SX58-AGR-06', 'tc.agreement', 'Every student and faculty member ___ required to tap an ID card at the library gate.', ['are', 'were', 'is', 'have'], 2, 'Every + A and B → ถือเป็นเอกพจน์เสมอ', 'ขึ้นต้นด้วย Every / Each แม้เชื่อมด้วย and ก็ใช้กริยาเอกพจน์ → is', 2),
    mkSx('SX58-AGR-07', 'tc.agreement', 'Ten kilometers ___ too far to walk in this April heat without a bottle of water.', ['are', 'were', 'is', 'have been'], 2, 'ระยะทาง เงิน เวลา ที่มองเป็นก้อนเดียว → กริยาเอกพจน์', 'Ten kilometers มองเป็น “ระยะทางหนึ่งหน่วย” → ใช้กริยาเอกพจน์ is', 2),
    mkSx('SX58-AGR-08', 'tc.agreement', 'Learning three new collocations every morning ___ reading speed more than cramming lists.', ['improve', 'improves', 'are improving', 'have improved'], 1, 'ประธานเป็น Gerund (Learning...) → เอกพจน์เสมอ', 'ประธานคือวลี Gerund “Learning...” (การเรียน...) ถือเป็นเอกพจน์ → improves', 1),
    mkSx('SX58-AGR-09', 'tc.agreement', 'Economics ___ become one of the most competitive majors at the university.', ['have', 'are', 'has', 'were'], 2, 'ชื่อวิชาที่ลงท้ายด้วย -s (Economics, Physics, Mathematics) → เอกพจน์', 'Economics เป็นชื่อวิชา เอกพจน์ → ใช้ has', 1),
    mkSx('SX58-AGR-10', 'tc.agreement', 'Not only the coach but also the players ___ surprised by the sudden rule change.', ['was', 'were', 'is', 'has been'], 1, 'Not only A but also B → ผันกริยาตามประธานตัวใกล้ (the players)', 'Not only...but also ยึดประธานหลัง but also คือ the players (พหูพจน์) → were', 2),
    mkSx('SX58-AGR-11', 'tc.agreement', 'Most of the funding for the solar project ___ already been approved by the board.', ['have', 'has', 'are', 'were'], 1, 'Most of + นามนับไม่ได้ (funding) → กริยาเอกพจน์', 'คำบอกสัดส่วน (most/some/half of) ดูคำนามหลัง of: funding นับไม่ได้ → has', 2),
    mkSx('SX58-AGR-12', 'tc.agreement', 'One of the biggest challenges facing young graduates ___ finding affordable housing.', ['are', 'were', 'is', 'have been'], 2, 'One of the + N พหูพจน์ → ประธานคือ One (เอกพจน์)', 'ประธานหลักคือ One (“หนึ่งในความท้าทาย”) ไม่ใช่ challenges → ใช้ is', 2),
    mkSx('SX58-AGR-13', 'tc.agreement', 'There ___ several practical reasons why commuters avoid the expressway on Mondays.', ['is', 'was', 'are', 'has been'], 2, 'There is/are → ดูคำนามที่ตามหลัง (several practical reasons = พหูพจน์)', 'คำนามหลัง There คือ several practical reasons (พหูพจน์) → ใช้ are', 1),
    mkSx('SX58-AGR-14', 'tc.agreement', 'What the applicants need most right now ___ clear feedback on their practice essays.', ['are', 'were', 'is', 'have'], 2, 'Noun Clause เป็นประธาน (What + S + V) → กริยาเอกพจน์', 'อนุประโยคนาม “What the applicants need most right now” ทำหน้าที่ประธานเอกพจน์ → ใช้ is', 3),

    /* ---------- tc.participle (+12 -> 28 total) ---------- */
    mkSx('SX58-PTC-01', 'tc.participle', '___ by the sudden power outage, the audience waited calmly until the backup lights came on.', ['Surprising', 'Surprised', 'To surprise', 'Having surprising'], 1, 'ประธาน the audience “รู้สึกตกใจ” (ถูกทำให้ตกใจ) → V.3 (Surprised)', 'ผู้ชมเป็นผู้ถูกทำให้ประหลาดใจ (Passive/ความรู้สึก) → ใช้ Past Participle: Surprised', 2),
    mkSx('SX58-PTC-02', 'tc.participle', 'The study ___ in last month’s medical journal linked poor sleep to slower reaction times.', ['publishing', 'published', 'was published', 'publishes'], 1, 'ประโยคมีกริยาแท้ “linked” แล้ว → ขยาย The study ที่ “ถูกตีพิมพ์” ใช้ V.3 (published)', 'ประโยคหลักมีกริยาแท้ linked แล้ว จึงต้องลดรูป Relative Clause (which was published) เป็น published', 2),
    mkSx('SX58-PTC-03', 'tc.participle', '___ her final draft twice, Pim submitted the scholarship essay an hour before the deadline.', ['Checking', 'Having checked', 'Checked', 'To be checked'], 1, 'ตรวจเสร็จก่อนแล้วค่อยส่ง (เกิดก่อนอีกเหตุการณ์) → Having + V.3', 'การตรวจต้นฉบับเสร็จสมบูรณ์ก่อนส่ง ใช้ Perfect Participle: Having checked', 3),
    mkSx('SX58-PTC-04', 'tc.participle', 'Students ___ to join the robotics exchange must submit a portfolio by Friday.', ['wish', 'wishing', 'wished', 'are wishing'], 1, 'ประโยคมีกริยาแท้ must submit แล้ว → นักเรียนที่ “ปรารถนาเอง” (Active) ใช้ V-ing', 'ลดรูป who wish → wishing (ประธานทำกริยาเอง)', 2),
    mkSx('SX58-PTC-05', 'tc.participle', '___ in 1924, the old railway station has been converted into a community art museum.', ['Building', 'Built', 'Having built', 'To build'], 1, 'สถานีรถไฟ “ถูกสร้าง” ในปี 1924 (Passive) → V.3 (Built)', 'ประธาน the old railway station ถูกสร้างขึ้น จึงใช้ Past Participle: Built', 2),
    mkSx('SX58-PTC-06', 'tc.participle', 'We sat on the balcony ___ the lanterns drift slowly across the night sky.', ['watch', 'watching', 'watched', 'to watched'], 1, 'เกิดพร้อมกับกริยาหลัก sat และประธานทำเอง → V-ing (watching)', 'กริยาขยายแสดงอาการที่เกิดพร้อมกัน (นั่งมองดู) ประธานทำเอง → watching', 2),
    mkSx('SX58-PTC-07', 'tc.participle', 'The data ___ by the coastal sensors revealed a two-degree rise in surface temperature.', ['collecting', 'collected', 'was collected', 'collects'], 1, 'กริยาแท้คือ revealed แล้ว → ข้อมูล “ถูกเก็บ” (Passive) ใช้ collected', 'ข้อมูลถูกเก็บโดยเซ็นเซอร์ (which was collected) → ลดรูปเป็น collected', 2),
    mkSx('SX58-PTC-08', 'tc.participle', 'Not ___ the local bus route, the tourist asked a vendor for directions to the pier.', ['know', 'knowing', 'known', 'knew'], 1, 'Participle ปฏิเสธวาง Not หน้า V-ing (ประธานไม่รู้เอง = Active)', 'นักท่องเที่ยว “ไม่รู้” เส้นทางเอง (Active) ใช้ Not knowing', 2),
    mkSx('SX58-PTC-09', 'tc.participle', 'The keynote speaker delivered an ___ lecture that kept the entire auditorium attentive.', ['inspired', 'inspiring', 'inspire', 'inspiration'], 1, 'คำบรรยายเป็นสิ่งที่ “สร้างแรงบันดาลใจ” (น่า...) → V-ing (inspiring)', 'V-ing บอกลักษณะ “น่า...” (inspiring lecture) ส่วน V.3 บอกความรู้สึกของคน (inspired audience)', 1),
    mkSx('SX58-PTC-10', 'tc.participle', '___ carefully along the canal, the shaded bike lane has cut commuting times in half.', ['Designing', 'Designed', 'Design', 'Having designing'], 1, 'เลนจักรยาน “ถูกออกแบบ” → V.3 (Designed)', 'the shaded bike lane ถูกออกแบบอย่างรอบคอบ (Passive) → Designed', 2),
    mkSx('SX58-PTC-11', 'tc.participle', 'Anyone ___ a bicycle inside the campus must park in the designated racks.', ['rides', 'riding', 'ridden', 'is riding'], 1, 'มีกริยาแท้ must park แล้ว → คนที่ขี่จักรยานเอง (Active) ใช้ riding', 'ลดรูป who rides → riding เพื่อไม่ให้กริยาแท้ซ้อนกัน', 2),
    mkSx('SX58-PTC-12', 'tc.participle', '___ for over six hours without a break, the engineers finally spotted the wiring fault.', ['Worked', 'Having worked', 'Working to', 'Being worked'], 1, 'ทำงานติดต่อกันมากว่า 6 ชม. ก่อนจะเจอจุดเสีย → Having worked', 'เหตุการณ์เกิดต่อเนื่องมาก่อนหน้ากริยาหลัก (spotted) และประธานทำเอง → Having worked', 3),

    /* ---------- tc.relative (+12 -> 28 total) ---------- */
    mkSx('SX58-REL-01', 'tc.relative', 'The architect ___ design won the national sustainability prize graduated from Chiang Mai.', ['who', 'whom', 'whose', 'which'], 2, 'หลังช่องเป็นคำนามเจ้าของ (___ design = แบบของสถาปนิก) → whose', 'whose + คำนาม แสดงความเป็นเจ้าของ (“สถาปนิกผู้ซึ่งแบบของเขาชนะรางวัล”)', 1),
    mkSx('SX58-REL-02', 'tc.relative', 'The café ___ we met to revise our presentation has recently doubled its seating area.', ['which', 'where', 'whose', 'who'], 1, 'สถานที่ + ประโยคครบ (we met) → where (= in which)', 'หลังช่องมีประโยคสมบูรณ์ we met (ไม่ต้องเติมกรรม) จึงใช้ where แทนสถานที่', 1),
    mkSx('SX58-REL-03', 'tc.relative', 'Our new library app, ___ works completely offline, has helped thousands of rural students.', ['that', 'which', 'what', 'where'], 1, 'หลังเครื่องหมายจุลภาค (,) ห้ามใช้ that เด็ดขาด! → ใช้ which', 'Non-defining relative clause มี comma คั่น ห้ามใช้ that และใช้แทนสิ่งของจึงเลือก which', 2),
    mkSx('SX58-REL-04', 'tc.relative', 'The reason ___ the train was delayed has not been announced yet.', ['which', 'why', 'what', 'where'], 1, 'The reason + ___ → ใช้ why', 'ขยายคำนาม the reason เพื่อบอกสาเหตุ ใช้ why', 1),
    mkSx('SX58-REL-05', 'tc.relative', 'She thanked the mentors without ___ support she could never have finished the project.', ['who', 'whom', 'whose', 'which'], 2, 'บุพบท + ___ + คำนาม (support) → whose (ความช่วยเหลือของพวกเขา)', 'หลัง without มีคำนาม support แสดงความเป็นเจ้าของของ mentors → whose support', 3),
    mkSx('SX58-REL-06', 'tc.relative', 'The neighborhood ___ I grew up in has transformed into a lively tech hub.', ['where', 'which', 'whose', 'when'], 1, 'มีบุพบท “in” ท้ายประโยคแล้ว! ห้ามใช้ where ซ้ำ → ใช้ which', 'มีบุพบท in อยู่หลัง grew up แล้ว จึงต้องใช้ which (ถ้าไม่มี in ถึงใช้ where)', 3),
    mkSx('SX58-REL-07', 'tc.relative', 'The committee interviewed twelve candidates, most of ___ spoke at least three languages.', ['who', 'whom', 'that', 'which'], 1, 'จำนวน + of + คน (หลังบุพบท of) → ใช้ whom เท่านั้น', 'โครงสร้าง quantifier + of + relative pronoun: คนใช้ whom, สิ่งของใช้ which (ห้ามใช้ who/that)', 3),
    mkSx('SX58-REL-08', 'tc.relative', 'Summer is the season ___ coastal ferries operate at maximum capacity.', ['which', 'when', 'where', 'whose'], 1, 'ขยายคำบอกเวลา (the season) + ประโยคครบ → when', 'season เป็นคำบอกเวลา และ clause หลังช่องครบโครงสร้าง จึงใช้ when', 1),
    mkSx('SX58-REL-09', 'tc.relative', 'The policy passed with broad public backing, ___ surprised several political analysts.', ['that', 'which', 'what', 'who'], 1, 'ขยายทั้งประโยคหน้าหลัง comma → ใช้ , which เท่านั้น', 'การอ้างถึงเหตุการณ์ทั้งประโยคข้างหน้าหลังจุลภาคใช้ , which เสมอ', 2),
    mkSx('SX58-REL-10', 'tc.relative', 'The museum ___ the royal artifacts are displayed is closed every Monday.', ['which', 'in which', 'that', 'what'], 1, 'ประโยคหลังช่องครบ (are displayed) → ต้องใช้ where หรือ in which', '“พิพิธภัณฑ์ซึ่งข้างในนั้นวัตถุโบราณถูกจัดแสดง” ใช้ in which (= where)', 2),
    mkSx('SX58-REL-11', 'tc.relative', 'Anyone ___ submits the form after 5 p.m. will be placed on the waiting list.', ['which', 'whose', 'who', 'whom'], 2, 'แทนคนและทำหน้าที่ประธานของ submits → who', 'หลังช่องเป็นกริยา submits ทันที จึงต้องการประธานแทนคน → who', 1),
    mkSx('SX58-REL-12', 'tc.relative', 'The report lists four habits, none of ___ require expensive equipment.', ['that', 'which', 'what', 'where'], 1, 'none of + สิ่งของ (habits) → ใช้ which เท่านั้น', 'หลังบุพบท of แทนสิ่งของ (four habits) ต้องใช้ which ห้ามใช้ that', 3),

    /* ---------- tc.used-to (+12 -> 28 total) ---------- */
    mkSx('SX58-UST-01', 'tc.used-to', 'Before the skytrain opened, commuters ___ spend nearly two hours crossing the bridge.', ['are used to', 'used to', 'get used to', 'were used to'], 1, 'เคยทำเป็นประจำในอดีต (ตอนนี้เลิกแล้ว) + V.1 → used to', 'หลังช่องเป็นกริยาช่อง 1 (spend) และเล่าความเคยชินในอดีต → used to + V.1', 1),
    mkSx('SX58-UST-02', 'tc.used-to', 'After living in Chiang Mai for three years, Ken is finally used to ___ in cool mountain air.', ['jog', 'jogging', 'jogged', 'to jog'], 1, 'be used to (= ชินกับ) + V-ing / คำนาม เสมอ!', 'โครงสร้าง be used to มี to เป็นบุพบท จึงต้องตามด้วย V-ing → jogging', 2),
    mkSx('SX58-UST-03', 'tc.used-to', 'It took the interns two weeks to get used to ___ complex financial reports in English.', ['write', 'writing', 'wrote', 'written'], 1, 'get used to (= เริ่มชินกับ) + V-ing', 'get used to + V-ing แปลว่าค่อยๆ ปรับตัวจนชินกับ → writing', 2),
    mkSx('SX58-UST-04', 'tc.used-to', 'Did you ___ play badminton with your cousins every weekend when you were in primary school?', ['used to', 'use to', 'using to', 'were used to'], 1, 'ประโยคคำถาม/ปฏิเสธที่มี Did → ตัด d ออกเหลือ use to', 'หลัง Did / didn’t ต้องใช้รูป infinitive คือ use to (ไม่มี d)', 2),
    mkSx('SX58-UST-05', 'tc.used-to', 'This laser sensor is used to ___ tiny cracks in concrete bridges before they become dangerous.', ['detect', 'detecting', 'detected', 'detects'], 0, 'ระวังกับดัก! สิ่งของ + is used to + V.1 (= ถูกใช้เพื่อ...)', 'ประธานคือสิ่งของ (This laser sensor) แปลว่า “ถูกใช้เพื่อตรวจจับ” (Passive ของ use) → ตามด้วย to + V.1 (detect)!', 3),
    mkSx('SX58-UST-06', 'tc.used-to', 'My grandmother didn’t ___ own a smartphone, yet now she sends stickers every morning.', ['used to', 'use to', 'using to', 'be used to'], 1, 'หลัง didn’t ใช้ use to + V.1', 'รูปปฏิเสธของ used to คือ didn’t use to + V.1 (ไม่เติม d)', 2),
    mkSx('SX58-UST-07', 'tc.used-to', 'Nurses on night shifts quickly become used to ___ during bright daylight hours.', ['sleep', 'sleeping', 'slept', 'to sleep'], 1, 'become used to (= กลายเป็นชินกับ) + V-ing', 'become/be/get used to + V-ing → sleeping', 2),
    mkSx('SX58-UST-08', 'tc.used-to', 'There ___ be a quiet bookstore on this corner before the shopping mall was built.', ['was used to', 'used to', 'is used to', 'got used to'], 1, 'เคยมีในอดีต (There used to be...) → used to + V.1', 'There used to be แปลว่า “เคยมี...” ในอดีต', 1),
    mkSx('SX58-UST-09', 'tc.used-to', 'Recycled plastic pellets are used to ___ lightweight backpacks and athletic shoes.', ['manufacture', 'manufacturing', 'manufactured', 'manufactures'], 0, 'สิ่งของ + are used to + V.1 (= ถูกนำไปใช้เพื่อผลิต)', 'เม็ดพลาสติกรีไซเคิล “ถูกใช้เพื่อผลิต” (ไม่ใช่มันเคยชิน!) → to + V.1 (manufacture)', 3),
    mkSx('SX58-UST-10', 'tc.used-to', 'Are you used to ___ under timed exam conditions without checking a dictionary?', ['read', 'reading', 'reads', 'to read'], 1, 'Are you used to (= คุณชินกับการ...ไหม) + V-ing', 'คน + be used to + V-ing → reading', 2),
    mkSx('SX58-UST-11', 'tc.used-to', 'I never ___ enjoy long reading passages, but learning to scan topic sentences changed everything.', ['used to', 'am used to', 'get used to', 'was using to'], 0, 'never + used to + V.1 (ไม่มี did จึงคง d ไว้)', 'ไม่เคยชอบมาก่อนในอดีต และมีคำว่า never (ไม่มี didn’t) จึงใช้ never used to + V.1', 2),
    mkSx('SX58-UST-12', 'tc.used-to', 'At first the new software felt confusing, but our team is slowly getting used to ___ it.', ['use', 'using', 'used', 'to use'], 1, 'getting used to + V-ing → using', 'get used to + V-ing แปลว่ากำลังปรับตัวให้ชิน → using', 2)
  ];

  /* ==========================================================================
   * 3) DETERMINISTIC 100% CEFR TAGGER FOR ALL 4,217+ WORDS
   * ========================================================================== */
  var VALID_CEFR = { A1: 1, A2: 1, B1: 1, B2: 1, C1: 1 };
  var B2_MORPH_RE = /(?:tion|sion|ment|ity|ance|ence|ious|eous|ical|ative|itive|logy|graphy|ize|ise|ify|ate|uous|ible|able)$/;
  var A1_COMMON = new Set(('time person year way day thing man world life hand part child eye woman place work week case point government company number group problem fact be have do say get make go know take see come think look want give use find tell ask work seem feel try leave call good new first last long great little own other old right big high different small large next early young important few public bad same able water food house school book friend family mother father room door table chair money road city car bus train phone play read write eat drink sleep walk run sit stand open close buy sell help love like need live start stop').split(' '));

  function inferCefrLevel(wordObj, idx, total) {
    if (!wordObj) return 'B1';
    var existing = String(wordObj.cefr || wordObj.lv || wordObj.level || '').toUpperCase().trim();
    if (VALID_CEFR[existing]) return existing;
    var w = String(wordObj.w || '').toLowerCase().trim();
    var src = String(wordObj.source || '').toLowerCase();
    var cat = String(wordObj.cat || '').toLowerCase();
    if (A1_COMMON.has(w)) return 'A1';
    if (src.indexOf('academic') >= 0 || src.indexOf('nuance') >= 0 || cat.indexOf('academic') >= 0) return 'B2';
    if (src.indexOf('polysemy') >= 0 || src.indexOf('phrasal') >= 0 || src.indexOf('frame') >= 0) return 'B1';
    var ratio = total > 0 ? (idx / total) : 0.5;
    if (ratio < 0.14 && w.length <= 6 && !B2_MORPH_RE.test(w)) return 'A1';
    if (ratio < 0.36 && !B2_MORPH_RE.test(w)) return 'A2';
    if (ratio < 0.72) return (w.length >= 10 && B2_MORPH_RE.test(w)) ? 'B2' : 'B1';
    return 'B2';
  }

  function applyFullCefrTags(env) {
    var E = env || W;
    var lists = [];
    if (E.STUDIO_DATA && Array.isArray(E.STUDIO_DATA.words)) lists.push(E.STUDIO_DATA.words);
    if (E.__TGAT1_DATA && E.__TGAT1_DATA.studio && Array.isArray(E.__TGAT1_DATA.studio.words) && lists.indexOf(E.__TGAT1_DATA.studio.words) < 0) {
      lists.push(E.__TGAT1_DATA.studio.words);
    }
    var tagged = 0;
    lists.forEach(function (arr) {
      var n = arr.length;
      for (var i = 0; i < n; i++) {
        var item = arr[i];
        if (!item || typeof item !== 'object') continue;
        var lv = inferCefrLevel(item, i, n);
        if (!item.cefr) item.cefr = lv;
        if (!item.level) item.level = lv;
        if (!item.lv) item.lv = lv;
        tagged++;
      }
    });
    return tagged;
  }

  /* ==========================================================================
   * 4) MERGE CONTENT PACK INTO RUNTIME STORES (Idempotent)
   * ========================================================================== */
  function mergeContentV58(env) {
    var E = env || W;
    var addedPassages = 0;
    var addedStructure = 0;

    // 4a) Merge 10 new balanced passages into BOTH TGAT1_READING.passages (used by Reading Trainer)
    //     and TGAT1_EXAM_PACK_V56.realPassages (used by Learning Hub / Stamina Mock)
    E.TGAT1_READING = E.TGAT1_READING || { version: '1.1.0', passages: [] };
    if (!Array.isArray(E.TGAT1_READING.passages)) E.TGAT1_READING.passages = [];
    var rSeen = Object.create(null);
    E.TGAT1_READING.passages.forEach(function (p) { if (p && p.id) rSeen[p.id] = 1; });
    NEW_PASSAGES_V58.forEach(function (np) {
      if (!rSeen[np.id]) {
        E.TGAT1_READING.passages.push(np);
        rSeen[np.id] = 1;
        addedPassages++;
      }
    });
    if (E.TGAT1_EXAM_PACK_V56 && Array.isArray(E.TGAT1_EXAM_PACK_V56.realPassages)) {
      var pSeen = Object.create(null);
      E.TGAT1_EXAM_PACK_V56.realPassages.forEach(function (p) { if (p && p.id) pSeen[p.id] = 1; });
      NEW_PASSAGES_V58.forEach(function (np) {
        if (!pSeen[np.id]) {
          E.TGAT1_EXAM_PACK_V56.realPassages.push(np);
          pSeen[np.id] = 1;
        }
      });
    }

    // 4b) Merge 64 new structure items into TGAT1_STRUCTURE_EXTRA (items + byId + byFamily) & backfill missing .s
    var se = E.TGAT1_STRUCTURE_EXTRA;
    if (se && Array.isArray(se.items)) {
      var sSeen = Object.create(null);
      se.items.forEach(function (it) {
        if (!it) return;
        if (it.i) sSeen[it.i] = 1;
        // Safety fix: ensure .s is never empty when .prompt or .p exists
        if (!it.s && (it.prompt || it.p || it.ctx)) {
          it.s = it.prompt || it.p || it.ctx;
        }
      });
      NEW_STRUCTURE_V58.forEach(function (ns) {
        if (!sSeen[ns.i]) {
          se.items.push(ns);
          sSeen[ns.i] = 1;
          addedStructure++;
          if (se.byId) se.byId[ns.i] = ns;
          if (se.byFamily) {
            if (!se.byFamily[ns.f]) {
              se.byFamily[ns.f] = [];
              if (Array.isArray(se.families)) se.families.push(ns.f);
            }
            if (se.byFamily[ns.f].indexOf(ns.i) < 0) se.byFamily[ns.f].push(ns.i);
          }
        }
      });
    }

    // 4c) Ensure 100% CEFR tagging
    var taggedWords = applyFullCefrTags(E);
    return { addedPassages: addedPassages, addedStructure: addedStructure, taggedWords: taggedWords };
  }

  /* ==========================================================================
   * 5) 5-SECOND CLOZE SPRINT GAME (Pure Logic + Interactive UI + Game Center Card)
   * ========================================================================== */
  var SPRINT_KEY = 'tgat1_cloze_sprint_v58';
  var SPRINT_RUN = null;
  var SPRINT_TIMER = 0;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function loadSprintBest() {
    try {
      var raw = JSON.parse(W.localStorage.getItem(SPRINT_KEY) || '{}');
      return { bestScore: Number(raw.bestScore) || 0, bestStreak: Number(raw.bestStreak) || 0, plays: Number(raw.plays) || 0 };
    } catch (_) {
      return { bestScore: 0, bestStreak: 0, plays: 0 };
    }
  }
  function saveSprintBest(score, streak) {
    var cur = loadSprintBest();
    var next = {
      bestScore: Math.max(cur.bestScore, Number(score) || 0),
      bestStreak: Math.max(cur.bestStreak, Number(streak) || 0),
      plays: cur.plays + 1
    };
    try { W.localStorage.setItem(SPRINT_KEY, JSON.stringify(next)); } catch (_) {}
    return next;
  }

  /* Pure logic: builds a clean 4-option Cloze Sprint pool from structure-extra + extraGrammar */
  function buildSprintPool(env, count) {
    var E = env || W;
    var limit = Math.max(5, Math.min(30, Number(count) || 12));
    var sx = (E.TGAT1_STRUCTURE_EXTRA && Array.isArray(E.TGAT1_STRUCTURE_EXTRA.items)) ? E.TGAT1_STRUCTURE_EXTRA.items : [];
    var eg = (E.TGAT1_EXAM_PACK_V56 && Array.isArray(E.TGAT1_EXAM_PACK_V56.extraGrammar)) ? E.TGAT1_EXAM_PACK_V56.extraGrammar : [];
    var raw = sx.concat(eg).filter(function (x) {
      var stem = String((x && (x.s || x.prompt || x.p)) || '');
      var opts = (x && (x.options || x.o)) || [];
      return stem.indexOf('___') >= 0 && opts.length >= 4;
    });
    // Shuffle
    var arr = raw.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr.slice(0, limit).map(function (x, idx) {
      var opts = (x.options || x.o || []).slice(0, 4);
      var ans = Number(x.answer != null ? x.answer : x.a) || 0;
      var formula = (E.TGAT1HubV57 && E.TGAT1HubV57.getClozeFormulaForConcepts)
        ? E.TGAT1HubV57.getClozeFormulaForConcepts([x.f || 'tc.structure'])
        : { before: 'สแกน 3 คำหน้า-หลังช่องว่าง', elim: 'ตัดช้อยส์ผิดโครงสร้าง 2 ข้อแรกทันที' };
      return {
        id: x.i || ('cs-' + idx),
        fam: x.f || 'tc.structure',
        stem: x.s || x.prompt || x.p || '',
        opts: opts,
        ans: ans,
        hint: x.hint || x.h || formula.before,
        why: x.explanation || x.w || x.h || ''
      };
    });
  }

  /* Pure scoring helper: awards speed bonus when answered within 5 seconds */
  function scoreSprintAnswer(ok, elapsedSec, currentStreak) {
    if (!ok) return { points: 0, streak: 0, speedBonus: false };
    var streak = (Number(currentStreak) || 0) + 1;
    var fast = Number(elapsedSec) <= 5;
    var pts = 10 + (fast ? 5 : 0) + Math.min(10, (streak - 1) * 2);
    return { points: pts, streak: streak, speedBonus: fast };
  }

  function stopSprintTimer() {
    if (SPRINT_TIMER) { clearInterval(SPRINT_TIMER); SPRINT_TIMER = 0; }
  }

  function startSprint(count) {
    stopSprintTimer();
    var items = buildSprintPool(W, count || 12);
    if (!items.length) return;
    SPRINT_RUN = {
      items: items,
      i: 0,
      points: 0,
      correct: 0,
      streak: 0,
      bestStreak: 0,
      fastHits: 0,
      leftSec: 60,
      itemAt: Date.now(),
      picked: null
    };
    SPRINT_TIMER = setInterval(function () {
      if (!SPRINT_RUN) { stopSprintTimer(); return; }
      SPRINT_RUN.leftSec = Math.max(0, SPRINT_RUN.leftSec - 1);
      var tEl = D && D.getElementById('csTimer');
      if (tEl) tEl.textContent = SPRINT_RUN.leftSec + 's';
      if (SPRINT_RUN.leftSec <= 0) finishSprint();
    }, 1000);
    renderSprint();
  }

  function renderSprint() {
    var app = D && D.getElementById('app');
    if (!app || !SPRINT_RUN) return;
    var r = SPRINT_RUN;
    var it = r.items[r.i];
    if (!it) { finishSprint(); return; }
    var done = r.picked != null;
    app.innerHTML =
      '<div class="lh-top">' +
        '<button type="button" class="st-btn ghost small" data-act="call" data-fn="TGAT1ClozeSprint.exit">← กลับ</button>' +
        '<div class="st-inline">' +
          '<span class="lh-v57-timer" id="csTimer">' + r.leftSec + 's</span>' +
          '<span class="st-tag blue">' + r.points + ' pts · 🔥 ' + r.streak + '</span>' +
          '<span class="lh-count">' + (r.i + 1) + '/' + r.items.length + '</span>' +
        '</div>' +
      '</div>' +
      '<section class="st-card lh-q lh-flow">' +
        '<div class="lh-v57-meta-line"><span>⚡ 5-SECOND CLOZE SPRINT</span><span aria-hidden="true">·</span><span>ตอบถูกใน 5 วิ รับโบนัส +5 คะแนน</span></div>' +
        '<h2 class="lh-stem" lang="en">' + esc(it.stem) + '</h2>' +
        '<div class="lh-opts">' + it.opts.map(function (o, idx) {
          var cls = '';
          if (done) {
            if (idx === it.ans) cls = 'ok';
            else if (idx === r.picked.idx) cls = 'bad';
          }
          return '<button type="button" class="lh-opt ' + cls + '" ' + (done ? 'disabled' : '') + ' data-act="call" data-fn="TGAT1ClozeSprint.pick" data-args="[' + idx + ']">' +
            '<span class="lh-L">' + String.fromCharCode(65 + idx) + '</span>' +
            '<span class="lh-o" lang="en">' + esc(o) + '</span>' +
            '</button>';
        }).join('') + '</div>' +
        (done ? '<div class="lh-fb ' + (r.picked.ok ? 'good' : 'bad') + '" role="status"><b>' + (r.picked.ok ? (r.picked.fast ? '⚡ แม่นและไวใน 5 วิ! +' + r.picked.pts : '✓ ถูกต้อง +' + r.picked.pts) : '✗ ยังไม่ถูก') + '</b><p>' + esc(it.why || it.hint) + '</p></div><div class="lh-actions u-mt-10"><button type="button" class="st-btn" data-act="call" data-fn="TGAT1ClozeSprint.next">' + (r.i < r.items.length - 1 ? 'ข้อถัดไป →' : 'ดูสรุปคะแนน →') + '</button></div>' : '') +
      '</section>';
  }

  function pickSprint(idx) {
    if (!SPRINT_RUN || SPRINT_RUN.picked != null) return;
    var r = SPRINT_RUN;
    var it = r.items[r.i];
    if (!it) return;
    var elapsed = Math.max(1, Math.round((Date.now() - r.itemAt) / 1000));
    var ok = Number(idx) === Number(it.ans);
    var res = scoreSprintAnswer(ok, elapsed, r.streak);
    if (ok) r.correct++;
    if (res.speedBonus) r.fastHits++;
    r.points += res.points;
    r.streak = res.streak;
    if (r.streak > r.bestStreak) r.bestStreak = r.streak;
    r.picked = { idx: Number(idx), ok: ok, pts: res.points, fast: res.speedBonus };
    try {
      if (W.TGAT1Hub && typeof W.TGAT1Hub.syncExternalResult === 'function') {
        W.TGAT1Hub.syncExternalResult({ ok: ok, category: it.fam, source: 'cloze-sprint', selected: it.opts[idx], answer: it.opts[it.ans], why: it.why });
      }
    } catch (_) {}
    renderSprint();
  }

  function nextSprint() {
    if (!SPRINT_RUN) return;
    if (SPRINT_RUN.i < SPRINT_RUN.items.length - 1) {
      SPRINT_RUN.i++;
      SPRINT_RUN.picked = null;
      SPRINT_RUN.itemAt = Date.now();
      renderSprint();
      return;
    }
    finishSprint();
  }

  function finishSprint() {
    stopSprintTimer();
    var r = SPRINT_RUN;
    SPRINT_RUN = null;
    if (!r) return;
    var best = saveSprintBest(r.points, r.bestStreak);
    var app = D && D.getElementById('app');
    if (!app) return;
    var pct = Math.round((r.correct / Math.max(1, r.items.length)) * 100);
    app.innerHTML =
      '<section class="st-card lh-card" role="status">' +
        '<div class="lh-v57-meta-line"><span>⚡ 5-SECOND CLOZE SPRINT</span><span aria-hidden="true">·</span><span>จบเกม</span></div>' +
        '<h1 class="st-title u-mt-6">' + r.points + ' คะแนน · ถูก ' + r.correct + '/' + r.items.length + ' (' + pct + '%)</h1>' +
        '<div class="lh-kpis u-mt-10">' +
          '<div><b>' + r.fastHits + '</b><small>⚡ ตอบไวใน 5 วิ</small></div>' +
          '<div><b>' + r.bestStreak + '</b><small>🔥 คอมโบสูงสุดรอบนี้</small></div>' +
          '<div><b>' + best.bestScore + '</b><small>🏆 สถิติสูงสุด</small></div>' +
        '</div>' +
        '<div class="lh-actions u-mt-12">' +
          '<button type="button" class="st-btn" data-act="call" data-fn="TGAT1ClozeSprint.start" data-args="[12]">เล่นอีกรอบ (12 ข้อ) →</button>' +
          '<button type="button" class="st-btn secondary" data-act="call" data-fn="TGAT1ClozeSprint.exit">กลับหน้าเกม</button>' +
        '</div>' +
      '</section>';
  }

  function exitSprint() {
    stopSprintTimer();
    SPRINT_RUN = null;
    if (typeof W.studioGame === 'function' && W.STUDIO_PAGE === 'game') { W.studioGame(); return; }
    if (W.TGAT1Hub && typeof W.TGAT1Hub.open === 'function') { W.TGAT1Hub.open(); return; }
    if (typeof W.studioNav === 'function') W.studioNav('game');
  }

  var ClozeSprintAPI = Object.freeze({
    start: startSprint,
    pick: pickSprint,
    next: nextSprint,
    exit: exitSprint,
    stats: loadSprintBest,
    buildSprintPool: buildSprintPool,
    scoreSprintAnswer: scoreSprintAnswer
  });

  var ContentPackV58 = Object.freeze({
    VERSION: '58.0.0',
    passages: NEW_PASSAGES_V58,
    structureItems: NEW_STRUCTURE_V58,
    inferCefrLevel: inferCefrLevel,
    applyFullCefrTags: applyFullCefrTags,
    merge: mergeContentV58
  });

  /* Auto-merge on boot and after lazy vocab chunk finishes loading */
  function getWordsLen() {
    var a = (W.STUDIO_DATA && Array.isArray(W.STUDIO_DATA.words)) ? W.STUDIO_DATA.words.length : 0;
    var b = (W.__TGAT1_DATA && W.__TGAT1_DATA.studio && Array.isArray(W.__TGAT1_DATA.studio.words)) ? W.__TGAT1_DATA.studio.words.length : 0;
    return Math.max(a, b);
  }
  try {
    mergeContentV58(W);
    if (W.TGAT1_EXAM_PACK_V56 && typeof W.TGAT1_EXAM_PACK_V56.mergeVocabBoost === 'function') {
      var origMerge = W.TGAT1_EXAM_PACK_V56.mergeVocabBoost;
      W.TGAT1_EXAM_PACK_V56.mergeVocabBoost = function () {
        var out = origMerge.apply(this, arguments);
        try { applyFullCefrTags(W); } catch (_) {}
        return out;
      };
    }
    if (typeof W.studioEnsureVocab === 'function') {
      var origEnsureVocab = W.studioEnsureVocab;
      W.studioEnsureVocab = function () {
        var p = origEnsureVocab.apply(this, arguments);
        if (p && typeof p.then === 'function') {
          return p.then(function (res) {
            try { applyFullCefrTags(W); } catch (_) {}
            return res;
          });
        }
        try { applyFullCefrTags(W); } catch (_) {}
        return p;
      };
    }
    if (D && typeof D.addEventListener === 'function') {
      D.addEventListener('DOMContentLoaded', function () {
        try { mergeContentV58(W); } catch (_) {}
      });
    }
    if (W && typeof W.addEventListener === 'function') {
      W.addEventListener('load', function () {
        try { applyFullCefrTags(W); } catch (_) {}
      });
      W.addEventListener('tgat1-content-expanded', function () {
        try { applyFullCefrTags(W); } catch (_) {}
      });
    }
    if (W.TGAT1RenderBus && typeof W.TGAT1RenderBus.on === 'function') {
      var lastTaggedLen = 0;
      W.TGAT1RenderBus.on(function () {
        var curLen = getWordsLen();
        if (curLen > lastTaggedLen) {
          applyFullCefrTags(W);
          lastTaggedLen = curLen;
        }
      });
    }
  } catch (_) {}

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ContentPackV58: ContentPackV58, ClozeSprintAPI: ClozeSprintAPI };
  }
  if (W) {
    W.TGAT1ContentV58 = ContentPackV58;
    W.TGAT1ClozeSprint = ClozeSprintAPI;
  }
})(typeof window !== 'undefined' ? window : globalThis);
