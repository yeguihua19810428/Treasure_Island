import type { UnitExtraContent } from './curriculum7aExtras';

/**
 * Grade 9A (PEP 2024) Section B Reading passages + comprehension checks
 * and Phonics/Listening stress & sound quizzes (book p.6, 16, 26, 36, 46, 56, 66, 76).
 */
export const GRADE_9A_EXTRAS: Record<string, UnitExtraContent> = {
  'g9a-u1': {
    reading: {
      title: 'On the Fast Track',
      kindLabel: '时代纪实',
      sourceNote: '同步 Unit 1 · Section B（p.6）',
      summaryZh: '2017 年开通的 480 公里蒙内铁路将蒙巴萨到内罗毕的通行时间从 10 小时缩短至 5–6 小时，大幅便利了乘客出行与生鲜货运，见证了中肯合作。',
      paragraphs: [
        {
          label: 'From 10 Hours to 5–6 Hours',
          en: 'In 2017, the new 480-kilometre Mombasa–Nairobi railway was opened. Before then, the only transport links between Mombasa, Kenya\'s main port, and Nairobi, Kenya\'s capital, were rough roads and an old railway completed in 1901. The old trains took 10 hours. Built with China\'s help, the new railway has cut the travel time to about five to six hours, and more than two million people use it every year.',
          zh: '2017年，全长480公里的新蒙内铁路开通。此前，肯尼亚主要港口蒙巴萨与首都内罗毕之间只有崎岖公路和建于1901年的旧铁路，旧火车需耗时10小时。在中国帮助下建成的新铁路将时间缩短至5至6小时，每年服务超过200万人次。',
        },
        {
          label: 'Real Benefits for Local Life',
          en: 'Local Kenyans have benefited a lot from the new railway. A government worker said many positive changes have taken place in his town over the last few years. A businessman praised it for being convenient and affordable, helping him make business deals with ease. A supermarket manager noted that two or three trains now replace hundreds of lorries to carry fresh food.',
          zh: '当地肯尼亚人从新铁路受益良多。一名政府工作人员表示城镇近几年变化巨大；一位商人称赞火车方便又实惠，帮他轻松谈成生意；超市经理指出如今两三列火车就能替代数百辆卡车运送新鲜食品。',
        },
        {
          label: 'Working Together',
          en: 'Although China and Kenya are far away from each other, the railway shows how different countries can work together to build a better world.',
          zh: '尽管中国和肯尼亚相距遥远，这条铁路展现了不同国家如何携手合作，共建更美好的世界。',
        },
      ],
      questions: [
        {
          id: 'g9a-u1-r1',
          prompt: 'How long did the old trains take from Mombasa to Nairobi?',
          options: ['About 2 hours.', 'About 5 hours.', '10 hours.', '24 hours.'],
          answerIndex: 2,
          explanation: '第一段明确写着旧火车从蒙巴萨到内罗毕需要 10 小时。',
        },
        {
          id: 'g9a-u1-r2',
          prompt: 'How has the new railway helped food transport?',
          options: [
            'Two or three trains now replace hundreds of lorries.',
            'Food is no longer sold in supermarkets.',
            'Lorries travel twice as slowly now.',
            'People only eat food from ports.',
          ],
          answerIndex: 0,
          explanation: '第二段超市经理指出过去需要数百辆卡车，现在只需两三列火车。',
        },
        {
          id: 'g9a-u1-r3',
          prompt: 'What does the Mombasa–Nairobi railway show according to the ending?',
          options: [
            'Old roads are better than trains.',
            'Different countries can work together to build a better world.',
            'Only capital cities need railways.',
            'Long railways cannot carry passengers.',
          ],
          answerIndex: 1,
          explanation: '第三段点明主旨：不同国家可以携手共建更美好的世界。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g9a-u1-p1',
        promptZh: 'Which word has the /eɪ/ vowel sound in "ea"?',
        targetAudio: 'greatly',
        options: ['ease', 'greatly', 'near', 'capital'],
        answerIndex: 1,
        explanation: 'greatly /ˈɡreɪtli/ 中的 ea 发 /eɪ/，ease 中 ea 发 /iː/。',
      },
      {
        id: 'g9a-u1-p2',
        promptZh: 'Where is the main stress in "convenient"?',
        targetAudio: 'convenient',
        options: ['CON-ve-ni-ent', 'con-VE-ni-ent', 'con-ve-NI-ent', 'con-ve-ni-ENT'],
        answerIndex: 1,
        explanation: 'convenient /kənˈviːniənt/ 主重音在第二音节。',
      },
      {
        id: 'g9a-u1-p3',
        promptZh: 'How is the "s" in "conclusion" pronounced?',
        targetAudio: 'conclusion',
        options: ['/s/', '/z/', '/ʒ/', '/ʃ/'],
        answerIndex: 2,
        explanation: 'conclusion /kənˈkluːʒn/ 中的 -sion 发 /ʒn/。',
      },
      {
        id: 'g9a-u1-p4',
        promptZh: 'Which word has its main stress on the FIRST syllable?',
        targetAudio: 'aspect',
        options: ['complete', 'support', 'aspect', 'convenient'],
        answerIndex: 2,
        explanation: 'aspect /ˈæspekt/ 重音在第一音节，其余三项均在第二音节。',
      },
    ],
  },

  'g9a-u2': {
    reading: {
      title: 'The Inspiring Seed Scientist',
      kindLabel: '人物传记',
      sourceNote: '同步 Unit 2 · Section B（p.16）',
      summaryZh: '复旦大学生物学家钟扬教授十五岁考入大学，后扎根西藏高寒地区带领学生采集逾四千万颗、一千多种植物种子，为人类留下了宝贵的种子库与科学精神。',
      paragraphs: [
        {
          label: 'Protecting China’s Seed Banks',
          en: 'On 25 September 2017, the scientific world was shaken by the news that Chinese professor Zhong Yang had died in a car accident. The well-respected biologist spent his whole life researching plants and collecting seeds for China\'s seed banks so that important plants do not disappear forever.',
          zh: '2017年9月25日，中国教授钟扬不幸因车祸去世，科学界为之震动。这位受人尊敬的生物学家毕生致力于植物研究，为中国种子库采集重要种子以防珍稀植物永久消失。',
        },
        {
          label: 'Travelling Across Xizang',
          en: 'Born in 1964, Zhong Yang entered university at the early age of 15 and later became a professor at Fudan University. In 2001, noticing a lack of research on Xizang\'s plants, he began travelling across the high, cold region to collect seeds himself. Though he sometimes fell sick, he always continued.',
          zh: '钟扬生于1964年，15岁考入大学，后任教复旦大学。2001年，他发现西藏种子研究不足，便亲自奔赴高寒地区采种；即便有时病倒，也始终坚持工作。',
        },
        {
          label: 'His Spirit Lives On',
          en: 'Zhong Yang trained local students in field research. Together, they collected more than 40 million seeds from over 1,000 types of plants. As he once said, "My students will continue on the road of scientific exploration, and the seeds we have collected may grow hundreds of years from now."',
          zh: '钟扬培养了一批当地野外科研学生，团队共采集了来自1000多种植物的逾4000万颗种子。他留下的不仅是庞大的种质资源，还有生生不息的探索精神。',
        },
      ],
      questions: [
        {
          id: 'g9a-u2-r1',
          prompt: 'Why are China’s seed banks so important?',
          options: [
            'They sell flowers to airports.',
            'They protect plant seeds so important plants do not disappear forever.',
            'They replace all farms in cities.',
            'They train radio engineers.',
          ],
          answerIndex: 1,
          explanation: '第一段说明种子库保护各类植物种子，防止重要植物永久灭绝。',
        },
        {
          id: 'g9a-u2-r2',
          prompt: 'How many seeds did Zhong Yang and his team collect together?',
          options: [
            'Over 4,000 seeds.',
            'Over 400,000 seeds.',
            'More than 40 million seeds.',
            'Exactly 1,000 seeds.',
          ],
          answerIndex: 2,
          explanation: '第三段明确记录：more than 40 million seeds from over 1,000 types of plants。',
        },
        {
          id: 'g9a-u2-r3',
          prompt: 'Why did Zhong Yang train local students in Xizang?',
          options: [
            'To include more people and carry scientific exploration forward.',
            'To build new glass pyramids.',
            'To stop visiting Xizang in winter.',
            'To write history calendars.',
          ],
          answerIndex: 0,
          explanation: '第三段指出重要工作需要更多人参与，他的热爱与研究精神将在学生身上延续。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g9a-u2-p1',
        promptZh: 'Where is the main stress in "scientific"?',
        targetAudio: 'scientific',
        options: ['SCI-en-ti-fic', 'sci-EN-ti-fic', 'sci-en-TI-fic', 'sci-en-ti-FIC'],
        answerIndex: 2,
        explanation: '后缀 -ic 前的音节 ti 为主重音：/ˌsaɪənˈtɪfɪk/。',
      },
      {
        id: 'g9a-u2-p2',
        promptZh: 'How is "ch" pronounced in "chemist" and "chemistry"?',
        targetAudio: 'chemistry',
        options: ['/tʃ/', '/k/', '/ʃ/', '/s/'],
        answerIndex: 1,
        explanation: 'chemist / chemistry 中的 ch 均发 /k/。',
      },
      {
        id: 'g9a-u2-p3',
        promptZh: 'Which word has the /ʊ/ sound in "hood"?',
        targetAudio: 'childhood',
        options: ['childhood', 'century', 'seed', 'spread'],
        answerIndex: 0,
        explanation: 'childhood /ˈtʃaɪldhʊd/ 与 woodwork 均含短元音 /ʊ/。',
      },
      {
        id: 'g9a-u2-p4',
        promptZh: 'Where is the main stress in "exploration"?',
        targetAudio: 'exploration',
        options: ['EX-plo-ra-tion', 'ex-PLO-ra-tion', 'ex-plo-RA-tion', 'ex-plo-ra-TION'],
        answerIndex: 2,
        explanation: '-tion 前的音节 ra 为主重音：/ˌekspləˈreɪʃn/。',
      },
    ],
  },

  'g9a-u3': {
    reading: {
      title: 'How to Become a Successful Learner',
      kindLabel: '学习指南',
      sourceNote: '同步 Unit 3 · Section B（p.26）',
      summaryZh: '人人都有学习的能力：培养成长型思维、把错误当进步机会、坚持刻意练习并向老师求反馈、与认真学习的朋友同行，并善用多样化学习资源。',
      paragraphs: [
        {
          label: 'Everyone Can Learn & Growth Mindset',
          en: 'Everyone has the ability to learn. Experts on the science of learning say that anyone can become a successful learner. The first key is to have a growth mindset—believing in yourself, setting goals, and meeting challenges. People with a growth mindset see mistakes as chances for learning.',
          zh: '每个人都有学习的能力。成为成功学习者的第一把钥匙是拥有成长型思维——相信自己、设定目标、迎接挑战，并把错误视作学习的契机。',
        },
        {
          label: 'Practice & Teacher Feedback',
          en: 'Research also shows that practice makes perfect. We learn best by practising new and difficult things. Sometimes it is also important to get guidance from a teacher or coach, who can show us the right way to practise and give helpful feedback.',
          zh: '研究表明熟能生巧，我们在练习新难题时进步最快。有时向老师或教练请教也很关键，他们能指引正确方法并提供宝贵反馈。',
        },
        {
          label: 'Study Peers & Wise Materials',
          en: 'In addition, students learn more when they spend time with classmates who are serious about study—they learn from and challenge each other. Successful learners also use the best learning materials, combining textbooks with useful digital resources.',
          zh: '此外，与认真学习的同学同行能互相促进、共同成长；成功的学习者还会明智地结合课本与优质数字学习资源。',
        },
      ],
      questions: [
        {
          id: 'g9a-u3-r1',
          prompt: 'How do people with a growth mindset view mistakes?',
          options: [
            'As signs to stop trying.',
            'As chances for learning and improvement.',
            'As secrets to hide from teachers.',
            'As reasons to throw away textbooks.',
          ],
          answerIndex: 1,
          explanation: '第一段指出成长型思维的人把错误视作学习和进步的机会。',
        },
        {
          id: 'g9a-u3-r2',
          prompt: 'Why is guidance from a teacher or coach helpful?',
          options: [
            'They show the right way to practise and give important feedback.',
            'They do all homework for students.',
            'They prevent students from using dictionaries.',
            'They cancel every hard challenge.',
          ],
          answerIndex: 0,
          explanation: '第二段说明老师或教练能指明正确练习方式并给予重要反馈。',
        },
        {
          id: 'g9a-u3-r3',
          prompt: 'What happens when students study with serious classmates?',
          options: [
            'They forget grammar rules faster.',
            'They learn from and challenge each other to grow.',
            'They stop reading textbooks.',
            'They sleep through class.',
          ],
          answerIndex: 1,
          explanation: '第三段指出同学们可以互相学习并激励彼此做得更好。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g9a-u3-p1',
        promptZh: 'Which vowel sound is in the middle of "pronunciation"?',
        targetAudio: 'pronunciation',
        options: ['/naʊn/', '/nʌn/', '/niːn/', '/nɔːn/'],
        answerIndex: 1,
        explanation: '名词 pronunciation /prəˌnʌnsiˈeɪʃn/ 中间读短元音 /nʌn/，不同于动词 pronounce。',
      },
      {
        id: 'g9a-u3-p2',
        promptZh: 'What is the plural ending sound of "shelves"?',
        targetAudio: 'shelf',
        options: ['/fs/', '/vz/', '/ts/', '/ks/'],
        answerIndex: 1,
        explanation: 'shelf 变复数 shelves /ʃelvz/，末尾发浊音 /vz/。',
      },
      {
        id: 'g9a-u3-p3',
        promptZh: 'Where is the main stress in "enjoyable"?',
        targetAudio: 'enjoyable',
        options: ['EN-joy-a-ble', 'en-JOY-a-ble', 'en-joy-A-ble', 'en-joy-a-BLE'],
        answerIndex: 1,
        explanation: 'enjoyable /ɪnˈdʒɔɪəbl/ 主重音在 joy 音节。',
      },
      {
        id: 'g9a-u3-p4',
        promptZh: 'Which word has the silent "u" sound or /əʊ/ in "growth"?',
        targetAudio: 'growth',
        options: ['aloud', 'growth', 'grammar', 'method'],
        answerIndex: 1,
        explanation: 'growth /ɡrəʊθ/ 中的 ow 发 /əʊ/，aloud 中的 ou 发 /aʊ/。',
      },
    ],
  },

  'g9a-u4': {
    reading: {
      title: 'How to Boost Your Memory',
      kindLabel: '脑力科普',
      sourceNote: '同步 Unit 4 · Section B（p.36）',
      summaryZh: '记忆分为短期和长期记忆；想把知识稳稳存进长期记忆，要做到抓要点记笔记、定时复习别累垮大脑、调动图表故事和多感官，并保持充足睡眠与健康饮食。',
      paragraphs: [
        {
          label: 'Short-Term vs Long-Term Memory',
          en: 'There are two main kinds of memory: short-term memory and long-term memory. Short-term memory holds facts briefly, like a phone number, while long-term memory keeps information for days, years, or a lifetime. Good techniques and healthy habits move learning into long-term memory.',
          zh: '记忆主要有短期记忆和长期记忆两种。长期记忆能把知识保存数日、数年乃至一生，科学方法与健康生活能帮知识顺利进入长期记忆。',
        },
        {
          label: 'Notes, Review & Using Senses',
          en: 'First, pay attention and write down key points—it is easier to remember a summary than every word. Second, use it or lose it: study for 40 minutes, take a break, and review by discussing or teaching others. Third, use your senses: create tables, graphs, mind maps, or audio notes.',
          zh: '第一，专心抓重点记笔记；第二，“用进废退”，学40分钟就休息，并可通过讨论或讲给别人听来复习；第三，调动多种感官，用图表、思维导图或录音加深记忆。',
        },
        {
          label: 'Sleep Well & Eat Well',
          en: 'Last but not least, boost your memory by staying healthy. While you sleep, your brain organizes your memories. And just like an engine needs fuel, healthy food and drink help your brain work much better.',
          zh: '最后，保持健康同样关键：睡眠时大脑会自动整理记忆；健康饮食就像给发动机加注优质燃料，让大脑运转更高效。',
        },
      ],
      questions: [
        {
          id: 'g9a-u4-r1',
          prompt: 'Which study rhythm does the article recommend?',
          options: [
            'Studying for 5 hours without any break.',
            'Studying for 40 minutes, then taking a break.',
            'Reading only once before sleeping.',
            'Never writing down key points.',
          ],
          answerIndex: 1,
          explanation: '第二段建议学习 40 分钟后休息一下，避免大脑疲劳。',
        },
        {
          id: 'g9a-u4-r2',
          prompt: 'What does your brain do while you sleep well?',
          options: [
            'It forgets every summary.',
            'It organizes your memories into long-term storage.',
            'It stops needing energy.',
            'It plays loud music.',
          ],
          answerIndex: 1,
          explanation: '第三段明确指出睡觉时大脑会整理记忆。',
        },
        {
          id: 'g9a-u4-r3',
          prompt: 'Why does the writer compare healthy food to fuel?',
          options: [
            'Because food helps the brain work better, like fuel powers an engine.',
            'Because brains run on gas.',
            'Because snacks replace all studying.',
            'Because engines need good sleep.',
          ],
          answerIndex: 0,
          explanation: '第三段以发动机需要燃料作比喻，说明健康饮食能让大脑工作得更好。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g9a-u4-p1',
        promptZh: 'Which word has the /ʌ/ sound like "blood"?',
        targetAudio: 'blood',
        options: ['blood', 'boost', 'fuel', 'view'],
        answerIndex: 0,
        explanation: 'blood /blʌd/ 中的 oo 发短元音 /ʌ/（特例读音）。',
      },
      {
        id: 'g9a-u4-p2',
        promptZh: 'Which pronunciation matches "increase" as a NOUN (增长)?',
        targetAudio: 'increase',
        options: ['/ˈɪŋkriːs/', '/ɪnˈkriːs/', '/ˈɪnkres/', '/ɪnˈkres/'],
        answerIndex: 0,
        explanation: '名词 increase 重音在第一音节 /ˈɪŋkriːs/；动词重音在第二音节。',
      },
      {
        id: 'g9a-u4-p3',
        promptZh: 'How is "que" pronounced at the end of "technique"?',
        targetAudio: 'technique',
        options: ['/k/', '/kw/', '/tʃ/', '/s/'],
        answerIndex: 0,
        explanation: 'technique /tekˈniːk/ 词尾 que 发清辅音 /k/。',
      },
      {
        id: 'g9a-u4-p4',
        promptZh: 'Where is the main stress in "effective"?',
        targetAudio: 'effective',
        options: ['EF-fec-tive', 'ef-FEC-tive', 'ef-fec-TIVE', 'Equal stress'],
        answerIndex: 1,
        explanation: 'effective /ɪˈfektɪv/ 主重音在第二音节 fec。',
      },
    ],
  },

  'g9a-u5': {
    reading: {
      title: 'An Invention That Changed the World',
      kindLabel: '发明简史',
      sourceNote: '同步 Unit 5 · Section B（p.46）',
      summaryZh: '造纸术让人类告别了笨重昂贵的甲骨、青铜、竹简与丝绸；东汉蔡伦用树皮、植物纤维和旧布改进工艺，于公元 105 年呈献出轻便廉价的纸张，推动信息飞速传播。',
      paragraphs: [
        {
          label: 'Writing Before Modern Paper',
          en: 'All books, newspapers, and magazines depend on papermaking. In ancient China, animal bones, bronze ware, stones, wood, bamboo, and silk were used to write on. An early paper made from jute also existed in the Western Han Dynasty, but all earlier materials were either hard to store or very expensive.',
          zh: '书籍、报纸和杂志都离不开造纸术。古代中国曾用兽骨、青铜、石头、竹木和丝绸书写，西汉虽有早期麻纸，但这些材料要么难以保存，要么价格高昂。',
        },
        {
          label: 'Cai Lun’s Big Idea',
          en: 'As the head officer of the palace workshop in the Eastern Han Dynasty, Cai Lun decided to solve the problem. He got the idea that tree bark, certain plants, and old clothes could be turned into something suitable and affordable to write on.',
          zh: '东汉宫廷作坊官员蔡伦决心解决这一难题，想到可用树皮、某些植物和旧布料制成轻便好用的书写材料。',
        },
        {
          label: 'The Papermaking Steps',
          en: 'The ingredients were mixed and boiled in water, then beaten, cut up, and mixed again. Next, the liquid was poured over a bamboo screen, leaving just the fibre, which was dried and pressed flat. In 105 CE, Cai Lun showed this soft, light, cheap paper to the pleased emperor.',
          zh: '原料先混水煮沸，再捣碎剪细加水搅拌，然后把纸浆倒在竹帘上滤出纤维并晾干压平。公元105年，蔡伦将这种柔软、轻便、廉价的新纸献给皇帝，大获赞赏。',
        },
      ],
      questions: [
        {
          id: 'g9a-u5-r1',
          prompt: 'Why weren’t bamboo and silk ideal for everyday writing?',
          options: [
            'They were too colourful.',
            'They were either difficult to use and store, or very expensive.',
            'They could not hold ink at all.',
            'They disappeared in water instantly.',
          ],
          answerIndex: 1,
          explanation: '第一段明确说明此前的书写材料要么不便使用和存放，要么十分昂贵。',
        },
        {
          id: 'g9a-u5-r2',
          prompt: 'What materials did Cai Lun use in his experiment?',
          options: [
            'Stone and bronze ware.',
            'Bark, certain plants, and old clothes.',
            'Plastic and glass.',
            'Sand and cold oil.',
          ],
          answerIndex: 1,
          explanation: '第二段说明蔡伦使用了树皮、某些植物和旧布料。',
        },
        {
          id: 'g9a-u5-r3',
          prompt: 'When did Cai Lun show his new paper to the emperor?',
          options: ['In 105 BCE.', 'In 105 CE.', 'In 1901.', 'In 2017.'],
          answerIndex: 1,
          explanation: '第三段写明时间为公元 105 年（In 105 CE）。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g9a-u5-p1',
        promptZh: 'Where is the main stress in "production" and "invention"?',
        targetAudio: 'invention',
        options: ['First syllable', 'Second syllable (before -tion)', 'Last syllable', 'Equal stress'],
        answerIndex: 1,
        explanation: '后缀 -tion/-ion 把重音固定在它前面的音节上。',
      },
      {
        id: 'g9a-u5-p2',
        promptZh: 'How is "i" pronounced in "fibre" (fiber)?',
        targetAudio: 'fibre',
        options: ['/ɪ/', '/aɪ/', '/iː/', '/ə/'],
        answerIndex: 1,
        explanation: 'fibre /ˈfaɪbə(r)/ 中的 i 发双元音 /aɪ/。',
      },
      {
        id: 'g9a-u5-p3',
        promptZh: 'Where is the main stress in "responsible"?',
        targetAudio: 'responsible',
        options: ['RES-pon-si-ble', 're-SPON-si-ble', 're-spon-SI-ble', 're-spon-si-BLE'],
        answerIndex: 1,
        explanation: 'responsible /rɪˈspɒnsəbl/ 主重音在第二音节 spon。',
      },
      {
        id: 'g9a-u5-p4',
        promptZh: 'Which word has the /eɪ/ sound like "reality" does NOT?',
        targetAudio: 'creation',
        options: ['bronze', 'stone', 'creation', 'liquid'],
        answerIndex: 2,
        explanation: 'creation /kriˈeɪʃn/ 含双元音 /eɪ/。',
      },
    ],
  },

  'g9a-u6': {
    reading: {
      title: 'Reaching for the Stars',
      kindLabel: '航天科普',
      sourceNote: '同步 Unit 6 · Section B（p.56）',
      summaryZh: '人类自古仰望星空。旅行者 1 号携带着地球声音与图像的金唱片飞离地球逾 250 亿公里，但距比邻星仍达 40 万亿公里；科学家正探索冬眠与更高速飞船的可能。',
      paragraphs: [
        {
          label: 'From Myths to Science',
          en: 'Since the beginning of human history, people have wondered about the stars. Ancient cultures thought they were lights from gods or mysterious worlds, yet science taught us they are real places like our own sun—farther away than anyone imagined.',
          zh: '自古以来人们就对星辰充满好奇，古人曾以为那是神明之光，而科学揭示恒星就像太阳一样真实且极其遥远。',
        },
        {
          label: 'Voyager 1 and Proxima Centauri',
          en: 'Launched in 1977, Voyager 1 is the farthest man-made object from Earth. On board is a special record with Earth\'s sounds and pictures. By 2025, it was over 25 billion kilometres away—yet Proxima Centauri, Earth\'s second-closest star, is 4.2 light years (about 40 trillion km) away!',
          zh: '1977年发射的旅行者1号是飞得最远的人造物体，搭载着记录地球声画的唱片。至2025年它已飞离地球逾250亿公里，但距离4.2光年（约40万亿公里）外的比邻星依然非常遥远。',
        },
        {
          label: 'Challenges & Future Ideas',
          en: 'The farthest any human has travelled is about 400,000 km, to the far side of the moon. Even a trip to Mars takes six to nine months. To reach distant stars, scientists imagine letting astronauts sleep during the voyage or building much faster spacecraft.',
          zh: '人类载人飞行的最远纪录约为40万公里（月球背面），去火星也要6至9个月。科学家设想让宇航员在长途航行中“休眠”，并研发更高速的飞船。',
        },
      ],
      questions: [
        {
          id: 'g9a-u6-r1',
          prompt: 'What special item does Voyager 1 carry on board?',
          options: [
            'A wooden glider.',
            'A special record with sounds and pictures from Earth.',
            'A box of plant seeds from Xizang.',
            'A bronze drum.',
          ],
          answerIndex: 1,
          explanation: '第二段说明旅行者1号携带着刻录地球声音和图片的唱片。',
        },
        {
          id: 'g9a-u6-r2',
          prompt: 'How far is Proxima Centauri from Earth?',
          options: [
            '400,000 kilometres.',
            '25 billion kilometres.',
            '4.2 light years (about 40 trillion km).',
            '480 kilometres.',
          ],
          answerIndex: 2,
          explanation: '第二段明确记录比邻星距地球 4.2 光年，约 40 万亿千米。',
        },
        {
          id: 'g9a-u6-r3',
          prompt: 'Which idea do scientists suggest for visiting distant stars?',
          options: [
            'Walking slowly on the moon.',
            'Developing much faster spacecraft or letting astronauts sleep during the trip.',
            'Launching only paper balloons.',
            'Cancelling all space missions.',
          ],
          answerIndex: 1,
          explanation: '第三段提出两大设想：宇航员途中休眠，或研发更快的宇宙飞船。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g9a-u6-p1',
        promptZh: 'Compare "operate" and "cooperate": which syllable is stressed in "cooperate"?',
        targetAudio: 'cooperate',
        options: ['co- (1st)', '-op- (2nd)', '-er- (3rd)', '-ate (4th)'],
        answerIndex: 1,
        explanation: 'cooperate /kəʊˈɒpəreɪt/ 主重音在第二音节 op。',
      },
      {
        id: 'g9a-u6-p2',
        promptZh: 'Where is the main stress in "imagination"?',
        targetAudio: 'imagination',
        options: ['i-MA-gi-na-tion', 'i-ma-GI-na-tion', 'i-ma-gi-NA-tion', 'i-ma-gi-na-TION'],
        answerIndex: 2,
        explanation: '-tion 前的音节 NA 为主重音：/ɪˌmædʒɪˈneɪʃn/。',
      },
      {
        id: 'g9a-u6-p3',
        promptZh: 'Which word has the /ɪə/ sound like "idea"?',
        targetAudio: 'mysterious',
        options: ['mysterious', 'crowded', 'cancel', 'solar'],
        answerIndex: 0,
        explanation: 'mysterious /mɪˈstɪəriəs/ 含双元音 /ɪə/。',
      },
      {
        id: 'g9a-u6-p4',
        promptZh: 'What is the plural form of "spacecraft"?',
        targetAudio: 'spacecraft',
        options: ['spacecrafts', 'spacecraft', 'spacecraves', 'spacecraftes'],
        answerIndex: 1,
        explanation: 'spacecraft 与 craft 单复数同形。',
      },
    ],
  },

  'g9a-u7': {
    reading: {
      title: 'Chopin: A Great Inspiration',
      kindLabel: '音乐名家',
      sourceNote: '同步 Unit 7 · Section B（p.66）',
      summaryZh: '波兰钢琴家兼作曲家肖邦虽英年早逝、仅举办约 30 场音乐会，却留下 200 多部作品；他把常被轻视的波兰民间音乐化作高雅艺术，激励了整个民族。',
      paragraphs: [
        {
          label: 'A Genius Pianist & Composer',
          en: 'When Robert Schumann heard a young Chopin piece, he said, "Hats off, gentlemen! A genius!" Frédéric Chopin (1810–1849) gave only around 30 concerts in his short lifetime, yet left behind more than 200 musical works. He told students, "Put all your soul into it! Play the way you feel!"',
          zh: '舒曼听完年轻肖邦的作品后赞叹：“脱帽致敬吧，先生们！一位天才！”肖邦一生仅举办约30场音乐会，却留下200多部杰作，并教导学生“把全部真情投入演奏”。',
        },
        {
          label: 'From Poland to Vienna and Paris',
          en: 'Born in a village in Poland, Chopin did not attend music school until 16, yet soon outdid his teachers. He moved to Vienna in 1829 to widen his experience, and by 1832 he had made Paris his lifelong home.',
          zh: '肖邦生于波兰乡村，16岁才进音乐学校却很快青出于蓝；1829年赴维也纳开阔视野，1832年定居巴黎度过余生。',
        },
        {
          label: 'The Power of Polish Folk Music',
          en: 'Some people looked down on Polish folk music as too simple, but Chopin made it a key characteristic of his art. Through folk melodies, his music helped build pride and keep his divided nation hopeful. Today, Polish people proudly call Poland the country of Chopin.',
          zh: '当时有人轻视波兰民谣，肖邦却将其融入艺术核心，用旋律凝聚民族自豪感、陪伴人们走过艰难岁月。如今波兰人自豪地称祖国为“肖邦的故乡”。',
        },
      ],
      questions: [
        {
          id: 'g9a-u7-r1',
          prompt: 'How many musical works did Chopin leave behind?',
          options: ['About 30 works.', 'More than 100 works.', 'More than 200 works.', 'Less than 16 works.'],
          answerIndex: 2,
          explanation: '第一段说明他留下 200 多部音乐作品（举办过约 30 场音乐会）。',
        },
        {
          id: 'g9a-u7-r2',
          prompt: 'What advice did Chopin often give his piano students?',
          options: [
            'Play as loudly and fast as possible.',
            'Put all your soul into it and play the way you feel.',
            'Ignore folk melodies completely.',
            'Only practise in big stadiums.',
          ],
          answerIndex: 1,
          explanation: '第一段直接引用他的话：“Put all your soul into it! Play the way you feel!”',
        },
        {
          id: 'g9a-u7-r3',
          prompt: 'How did Chopin change people’s view of Polish folk music?',
          options: [
            'He made it a key characteristic of his art so people saw it as valuable.',
            'He banned it from Vienna.',
            'He replaced it with electronic beats.',
            'He sold it only to newspapers.',
          ],
          answerIndex: 0,
          explanation: '第三段说明他把波兰民间音乐化作作品特色，让人们看到其艺术价值。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g9a-u7-p1',
        promptZh: 'Which letter is silent in "folk"?',
        targetAudio: 'folk',
        options: ['f', 'o', 'l', 'k'],
        answerIndex: 2,
        explanation: 'folk /fəʊk/ 中的字母 l 不发音。',
      },
      {
        id: 'g9a-u7-p2',
        promptZh: 'How is "ea" pronounced in "deaf"?',
        targetAudio: 'deaf',
        options: ['/iː/', '/e/', '/eɪ/', '/ɪə/'],
        answerIndex: 1,
        explanation: 'deaf /def/ 中的 ea 发短元音 /e/。',
      },
      {
        id: 'g9a-u7-p3',
        promptZh: 'Which pronunciation matches "download" when used as a VERB?',
        targetAudio: 'download',
        options: ['/ˈdaʊnləʊd/', '/ˌdaʊnˈləʊd/', '/dɒnˈlɒd/', '/ˈdɒnləʊd/'],
        answerIndex: 1,
        explanation: '作动词“下载”时重音在后：/ˌdaʊnˈləʊd/。',
      },
      {
        id: 'g9a-u7-p4',
        promptZh: 'Where is the main stress in "contribution"?',
        targetAudio: 'contribution',
        options: ['CON-tri-bu-tion', 'con-TRI-bu-tion', 'con-tri-BU-tion', 'con-tri-bu-TION'],
        answerIndex: 2,
        explanation: '后缀 -tion 前的 bu 音节为主重音：/ˌkɒntrɪˈbjuːʃn/。',
      },
    ],
  },

  'g9a-u8': {
    reading: {
      title: 'Beijing: The First Dual Olympic City',
      kindLabel: '奥运演讲',
      sourceNote: '同步 Unit 8 · Section B（p.76）',
      summaryZh: '北京是全球首座同时举办夏季奥运会（2008）和冬季奥运会（2022）的城市；演讲重温了吉祥物冰墩墩、博尔特破百米世界纪录以及杜丽逆转夺冠的激动时刻。',
      paragraphs: [
        {
          label: 'The First Dual Olympic City',
          en: 'Good morning, everyone! Today I\'d like to talk about two unforgettable events: the 2008 Summer Olympics and the 2022 Winter Olympics. They were held in Beijing—the first city ever to host both the Summer and the Winter Olympics.',
          zh: '大家早上好！今天我想聊两场难忘的盛会：2008年夏季奥运会和2022年冬季奥运会。北京成为史上第一座同时举办过夏奥会和冬奥会的城市。',
        },
        {
          label: '2022 Winter Olympics Highlights',
          en: 'In 2022, nearly 2,900 athletes competed in 109 events across seven winter sports. Fans loved the fantastic figure skating, ski jumping, and brave freestyle skiing jumps. Many also became huge fans of the cute panda mascot, Bing Dwen Dwen.',
          zh: '2022年冬奥会上近2900名运动员在七大项109个小项中同场竞技，花样滑冰、跳台滑雪和自由式滑雪精彩纷呈，吉祥物冰墩墩也圈粉无数。',
        },
        {
          label: '2008 Summer Memories',
          en: 'We also remember the 2008 Summer Olympics. Fans watched in wonder as Usain Bolt smiled across the 100-metre finish line, setting a new world record. And Du Li won her second Olympic gold medal in shooting in a dramatic come-from-behind victory!',
          zh: '2008年夏奥会的精彩同样令人难忘：尤塞恩·博尔特笑着冲过百米终点刷新世界纪录，杜丽也在射击项目中上演激动人心的逆转，摘得个人第二枚奥运金牌！',
        },
      ],
      questions: [
        {
          id: 'g9a-u8-r1',
          prompt: 'Why is Beijing special in Olympic history?',
          options: [
            'It is the first city ever to host both the Summer and Winter Olympics.',
            'It hosted 109 summer events in 2004.',
            'It built the first ancient Greek stadium.',
            'It held only figure skating.',
          ],
          answerIndex: 0,
          explanation: '第一段明确说明北京是史上首座同时举办夏奥会和冬奥会的城市。',
        },
        {
          id: 'g9a-u8-r2',
          prompt: 'How many athletes competed in the 2022 Winter Olympics?',
          options: ['About 109.', 'Nearly 2,008.', 'Nearly 2,900.', 'Over 10,000.'],
          answerIndex: 2,
          explanation: '第二段写明共有近 2,900 名运动员参加 109 个小项。',
        },
        {
          id: 'g9a-u8-r3',
          prompt: 'What amazing moment did Usain Bolt create in 2008?',
          options: [
            'He won figure skating gold.',
            'He smiled across the 100m finish line and set a new world record.',
            'He designed Bing Dwen Dwen.',
            'He coached the shooting team.',
          ],
          answerIndex: 1,
          explanation: '第三段描写博尔特笑着冲过百米终点并刷新世界纪录。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g9a-u8-p1',
        promptZh: 'Where is the main stress in "dramatic"?',
        targetAudio: 'dramatic',
        options: ['DRA-ma-tic', 'dra-MA-tic', 'dra-ma-TIC', 'Equal stress'],
        answerIndex: 1,
        explanation: '后缀 -ic 前的音节 MA 为主重音：/drəˈmætɪk/。',
      },
      {
        id: 'g9a-u8-p2',
        promptZh: 'Which two pronunciations are both accepted for "neither"?',
        targetAudio: 'neither',
        options: [
          '/ˈnaɪðə(r)/ and /ˈniːðə(r)/',
          '/ˈneɪðə(r)/ and /ˈnɒðə(r)/',
          '/ˈnɪðə(r)/ and /ˈnuːðə(r)/',
          'Only /ˈnaɪθə(r)/',
        ],
        answerIndex: 0,
        explanation: '英音常读 /ˈnaɪðə(r)/，美音常读 /ˈniːðə(r)/。',
      },
      {
        id: 'g9a-u8-p3',
        promptZh: 'Where is the main stress in "competition"?',
        targetAudio: 'competition',
        options: ['COM-pe-ti-tion', 'com-PE-ti-tion', 'com-pe-TI-tion', 'com-pe-ti-TION'],
        answerIndex: 2,
        explanation: '-tion 前的音节 TI 为主重音：/ˌkɒmpəˈtɪʃn/。',
      },
      {
        id: 'g9a-u8-p4',
        promptZh: 'How is "th" pronounced in "smooth"?',
        targetAudio: 'smooth',
        options: ['/θ/ (voiceless)', '/ð/ (voiced)', '/t/', '/z/'],
        answerIndex: 1,
        explanation: 'smooth /smuːð/ 词尾 th 发浊音 /ð/。',
      },
    ],
  },
};
