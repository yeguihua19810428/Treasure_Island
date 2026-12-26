import type { UnitExtraContent } from './curriculum7aExtras';

/**
 * Grade 8B (PEP 2024) Section B Reading passages + comprehension checks
 * and Phonics/Listening stress & sound quizzes (book p.6, 16, 26, 36, 46, 56, 66, 76).
 */
export const GRADE_8B_EXTRAS: Record<string, UnitExtraContent> = {
  'g8b-u1': {
    reading: {
      title: 'Hobbies That Are Good for You',
      kindLabel: '科普短文',
      sourceNote: '同步 Unit 1 · Section B（p.6）',
      summaryZh: '爱好能帮助人们放松减压、强身健体或发挥创造力，如意大利少年 Luca 编程做学习应用、印度女孩 Maya 收集明信片。',
      paragraphs: [
        {
          label: 'Relaxing, Physical & Creative Hobbies',
          en: 'When work or school is over, what do you do to pass the time? Reading or listening to music can help us to calm down after a busy day. Physical hobbies, such as playing tennis or doing yoga, can help us to keep fit. And some hobbies are creative. For example, people sometimes paint pictures to remember a beautiful landscape or object, or reduce stress.',
          zh: '下班或放学后你如何消磨时间？阅读或听音乐能帮助我们在忙碌一天后平静下来；打网球、练瑜伽等运动爱好有助于保持健康；还有一些爱好富有创造力，例如画画来铭记美景或减轻压力。',
        },
        {
          label: 'Luca Bruno: Programming Apps',
          en: 'Luca Bruno likes to be creative in his free time. Instead of making art, this Italian teenager finds it fun to make mobile phone apps. He started programming when he was ten. His latest app allows people around the world to find study partners for learning Italian. "It gives me such a sense of achievement to see people using the app," says Luca. "I believe I\'m helping people around the world to learn Italian!"',
          zh: '卢卡·布鲁诺喜欢在空闲时间发挥创意。这位意大利少年觉得开发手机应用很有趣，他十岁就开始编程。他最新的应用让世界各地的人可以找学习伙伴一起学意大利语，这给了他满满的成就感。',
        },
        {
          label: 'Maya Badal: Collecting Postcards',
          en: 'Some people prefer not to make things. They prefer to collect them! In India, Maya Badal doesn\'t collect coins or stamps. Instead, this teenage girl collects postcards!',
          zh: '有些人不喜欢制作东西，而是喜欢收集东西。在印度，少女玛雅·巴达尔不集硬币或邮票，而是收集明信片。',
        },
      ],
      questions: [
        {
          id: 'g8b-u1-r1',
          prompt: 'How does Luca Bruno spend his free time?',
          options: [
            'Collecting rare stamps and coins.',
            'Making mobile phone apps to help language learners.',
            'Playing tennis with Maya in India.',
            'Writing poems about old postcards.',
          ],
          answerIndex: 1,
          explanation: '第二段说明 Luca 喜欢编程制作手机应用，帮助全世界的人找伙伴学意大利语。',
        },
        {
          id: 'g8b-u1-r2',
          prompt: 'Which of the following is an opinion in the passage?',
          options: [
            'Luca started programming when he was ten.',
            'Maya Badal lives in India and collects postcards.',
            'Luca believes he is helping people around the world to learn Italian.',
            'People play tennis or do yoga as physical hobbies.',
          ],
          answerIndex: 2,
          explanation: '含 believe/think 的语句表达个人观点（opinion），其余三项均为客观事实。',
        },
        {
          id: 'g8b-u1-r3',
          prompt: 'What does Maya Badal prefer to collect?',
          options: ['Postcards.', 'Coins.', 'Stamps.', 'Paintings.'],
          answerIndex: 0,
          explanation: '第三段明确提到她不收集硬币或邮票，而是收集明信片。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g8b-u1-p1',
        promptZh: 'Which word has a different vowel sound in the underlined letters?',
        targetAudio: 'scared',
        options: ['fear /ɪə/', 'scared /eə/', 'near /ɪə/', 'clear /ɪə/'],
        answerIndex: 1,
        explanation: 'scared 中 are 发 /eə/，其余三项均发 /ɪə/。',
      },
      {
        id: 'g8b-u1-p2',
        promptZh: 'Where is the main stress in "achievement"?',
        targetAudio: 'achievement',
        options: ['A-chieve-ment', 'a-CHIEVE-ment', 'a-chieve-MENT', 'Equal stress'],
        answerIndex: 1,
        explanation: 'achievement /əˈtʃiːvmənt/ 主重音在第二音节。',
      },
      {
        id: 'g8b-u1-p3',
        promptZh: 'Which word shares the /uː/ sound with "reduce"?',
        targetAudio: 'reduce',
        options: ['kung fu', 'push', 'poem', 'stamp'],
        answerIndex: 0,
        explanation: 'reduce /rɪˈdjuːs/ 与 kung fu /ˌkʌŋ ˈfuː/ 均含长元音 /uː/。',
      },
      {
        id: 'g8b-u1-p4',
        promptZh: 'Where is the main stress in "suggestion"?',
        targetAudio: 'suggestion',
        options: ['SUG-ges-tion', 'sug-GES-tion', 'sug-ges-TION', 'First and third'],
        answerIndex: 1,
        explanation: '带 -tion 后缀的词重音通常落在后缀前一音节：/səˈdʒestʃən/。',
      },
    ],
  },

  'g8b-u2': {
    reading: {
      title: 'A Cooking Accident',
      kindLabel: '安全故事',
      sourceNote: '同步 Unit 2 · Section B（p.16）',
      summaryZh: 'James 炸鸡时离开厨房让油锅起火，衣服着火后卧倒翻滚自救，Allen 凭急救知识果断拿来灭火器而不是泼水，成功化解险情。',
      paragraphs: [
        {
          label: 'Leaving the Stove Unattended',
          en: 'James lived in the city with his friend Allen. One Saturday, James decided to make fried chicken. He poured oil into a pan, turned on the stove, and left the oil to heat while he prepared the chicken. When Allen came home singing about winning a football game, James followed him into the living room.',
          zh: '詹姆斯和朋友艾伦住在城里。一个周六詹姆斯打算炸鸡，他倒油开火后去准备鸡肉；艾伦唱歌回家分享赢球的喜悦，詹姆斯就跟着去了客厅。',
        },
        {
          label: 'The Pan Catches Fire',
          en: 'Suddenly, Allen smelled something burning! They rushed back to the kitchen. The pan was on fire! James turned off the stove at once, but a flame jumped onto his shirt. He threw himself to the floor and put out the fire by rolling on the ground, while the pan was still burning.',
          zh: '突然艾伦闻到焦味！他们冲回厨房发现锅着火了！詹姆斯立刻关火，但火苗窜上衬衫。他扑倒在地上翻滚灭掉了身上的火，但油锅还在燃烧。',
        },
        {
          label: 'Using the Fire Extinguisher',
          en: '"Get water, quick!" James shouted. Allen was about to do so when he stopped short. Thanks to the first aid and safety classes he took at school, he knew that water could make oil fires much worse! Instead, he rushed to get the fire extinguisher. In seconds, the fire was put out.',
          zh: '“快去拿水！”詹姆斯喊道。艾伦正要去拿水却突然停住。多亏了学校的急救安全课，他知道水会让油锅火势变得更糟！于是他冲去拿来灭火器，几秒内就把火扑灭了。',
        },
      ],
      questions: [
        {
          id: 'g8b-u2-r1',
          prompt: 'How did the kitchen fire start?',
          options: [
            'Allen played football inside the kitchen.',
            'James left hot oil on the stove while chatting in the living room.',
            'The fire extinguisher broke suddenly.',
            'They forgot to buy fresh chicken.',
          ],
          answerIndex: 1,
          explanation: '第一段说明 James 开火热油后跟着 Allen 去客厅聊天，导致油锅起火。',
        },
        {
          id: 'g8b-u2-r2',
          prompt: 'How did James put out the fire on his shirt?',
          options: [
            'He poured cold water on himself.',
            'He ran into the garden.',
            'He threw himself to the floor and rolled.',
            'He used a heavy book.',
          ],
          answerIndex: 2,
          explanation: '第二段写明他扑倒在地上通过翻滚扑灭了衬衫上的火。',
        },
        {
          id: 'g8b-u2-r3',
          prompt: 'Why did Allen stop short instead of getting water?',
          options: [
            'There was no water in the kitchen.',
            'He knew water could make oil fires much worse.',
            'He forgot where the tap was.',
            'James told him to call the police first.',
          ],
          answerIndex: 1,
          explanation: '第三段说明他上过学校的安全急救课，知道泼水会让油火更猛烈。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g8b-u2-p1',
        promptZh: 'Which letter is silent in the word "knife"?',
        targetAudio: 'knife',
        options: ['k', 'n', 'i', 'f'],
        answerIndex: 0,
        explanation: 'knife /naɪf/ 词首字母 k 不发音。',
      },
      {
        id: 'g8b-u2-p2',
        promptZh: 'How is "ch" pronounced in "stomach" and "ache"?',
        targetAudio: 'stomach',
        options: ['/tʃ/', '/ʃ/', '/k/', '/dʒ/'],
        answerIndex: 2,
        explanation: 'stomach /ˈstʌmək/ 与 ache /eɪk/ 中的 ch 均发 /k/。',
      },
      {
        id: 'g8b-u2-p3',
        promptZh: 'How is "gh" pronounced in "cough"?',
        targetAudio: 'cough',
        options: ['Silent', '/f/', '/g/', '/θ/'],
        answerIndex: 1,
        explanation: 'cough /kɒf/ 中的 gh 发清辅音 /f/。',
      },
      {
        id: 'g8b-u2-p4',
        promptZh: 'What is the plural pronunciation ending of "ourselves" and "knives"?',
        targetAudio: 'ourselves',
        options: ['/fs/', '/vz/', '/θs/', '/ts/'],
        answerIndex: 1,
        explanation: '-f/-fe 变为 -ves 后读浊音 /vz/。',
      },
    ],
  },

  'g8b-u3': {
    reading: {
      title: "You Can't Win Them All",
      kindLabel: '成长故事',
      sourceNote: '同步 Unit 3 · Section B（p.26）',
      summaryZh: '篮球赛中 Matt 意外犯规让对手罚球得分并陷入自责；好友 Tom 鼓励他往好的方面看，吸取教训、齐心协力迎接下一次胜利。',
      paragraphs: [
        {
          label: 'Feeling Blue After the Game',
          en: 'When the bell rang, Matt entered the classroom with a heavy heart. His best friend Tom greeted him and asked why he was still feeling blue about Saturday night\'s basketball game. Matt said quietly that he felt sorry about letting everybody down.',
          zh: '铃声响起，马特心情沉重地走进教室。好朋友汤姆问他是不是还在为周六晚的篮球赛闷闷不乐。马特小声说自己很愧疚让大家失望了。',
        },
        {
          label: 'Respecting the Referee',
          en: 'Tom reminded Matt that pushing the other player was just an accident. When the referee gave the other team two free throws, Matt was shocked, but it was too late to take it back. He knew they had to respect the referee\'s decision.',
          zh: '汤姆提醒马特推人只是个意外。裁判判给对手两次罚球时马特很震惊，但已无法撤回，他们必须尊重裁判的判罚。',
        },
        {
          label: 'Looking on the Bright Side',
          en: '"Try to look on the bright side," said Tom. "Our scores were really close against the best team in our area. I\'m proud of us, and our coach is as well. It\'s more important to learn from mistakes so that we don\'t repeat them. If we pull together, we should win next time!" Matt smiled.',
          zh: '“试着往好的方面想，”汤姆说，“面对本区最强队伍我们的比分很接近。我为我们自豪，教练也是。更重要的是从错误中学习以免重犯。只要我们齐心协力，下次就能赢！”马特露出了笑容。',
        },
      ],
      questions: [
        {
          id: 'g8b-u3-r1',
          prompt: 'Why did Matt enter the classroom with a heavy heart?',
          options: [
            'He lost his basketball shoes.',
            'He felt sorry about a mistake in Saturday’s game.',
            'He argued with his coach before class.',
            'He failed a physics exam.',
          ],
          answerIndex: 1,
          explanation: '第一段说明他因周六晚比赛中的失误而内疚沮丧。',
        },
        {
          id: 'g8b-u3-r2',
          prompt: 'What does "look on the bright side" mean in Tom’s advice?',
          options: [
            'Sit closer to the sunny window.',
            'Focus on the positive things in a difficult moment.',
            'Ignore the referee’s decision completely.',
            'Give up playing team sports.',
          ],
          answerIndex: 1,
          explanation: '第三段 Tom 强调面对强队比分接近、大家都为球队骄傲，说明该短语意为“往好的方面想/保持乐观”。',
        },
        {
          id: 'g8b-u3-r3',
          prompt: 'What did Tom say is most important after losing?',
          options: [
            'Blaming other players.',
            'Learning from mistakes and pulling together next time.',
            'Never playing against strong teams again.',
            'Practising alone without a coach.',
          ],
          answerIndex: 1,
          explanation: '第三段末尾指出最重要的是从错误中学习并齐心协力。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g8b-u3-p1',
        promptZh: 'Which pronunciation matches "present" when it means "礼物" (n.)?',
        targetAudio: 'present',
        options: ['/ˈpreznt/', '/prɪˈzent/', '/ˈprɪznt/', '/preˈzənt/'],
        answerIndex: 0,
        explanation: '作名词“礼物”时重音在前：/ˈpreznt/。',
      },
      {
        id: 'g8b-u3-p2',
        promptZh: 'Which word has a silent "l" or "t"?',
        targetAudio: 'calm',
        options: ['proud', 'mean', 'calm', 'score'],
        answerIndex: 2,
        explanation: 'calm /kɑːm/ 中的字母 l 不发音。',
      },
      {
        id: 'g8b-u3-p3',
        promptZh: 'How is the suffix "-ful" normally pronounced in "joyful" and "thankful"?',
        targetAudio: 'joyful',
        options: ['/fʊl/', '/fl/', '/faɪ/', '/fɪl/'],
        answerIndex: 1,
        explanation: '在自然语流中形容词后缀 -ful 常弱读为 /fl/。',
      },
      {
        id: 'g8b-u3-p4',
        promptZh: 'Where is the main stress in "apologize"?',
        targetAudio: 'apologize',
        options: ['A-po-lo-gize', 'a-PO-lo-gize', 'a-po-LO-gize', 'a-po-lo-GIZE'],
        answerIndex: 1,
        explanation: 'apologize /əˈpɒlədʒaɪz/ 主重音在第二音节。',
      },
    ],
  },

  'g8b-u4': {
    reading: {
      title: 'Reaching New Heights',
      kindLabel: '探索纪实',
      sourceNote: '同步 Unit 4 · Section B（p.36）',
      summaryZh: '1960 年 5 月，中国登山队刘连满、王富洲、屈银华、贡布克服“死亡之路”与第二台阶的极寒险境，首次从北坡成功登顶珠穆朗玛峰。',
      paragraphs: [
        {
          label: 'Extreme Conditions on Qomolangma',
          en: 'To most people, Mount Qomolangma is one of the greatest wonders of the world. Only the best climbers reach the top after surviving terrible conditions. Temperatures can fall to minus 30 degrees, and climbers must deal with thin air, high cliffs, and changeable weather.',
          zh: '珠穆朗玛峰是世界上最伟大的奇观之一。只有最出色的登山者在熬过零下30度的严寒、稀薄空气、陡崖和多变天气后才能登顶。',
        },
        {
          label: 'The Northern Side Challenge',
          en: 'Before 1960, no one was able to reach the top of Qomolangma from the northern side. Mountain climbers even called that way the "Death Road", but a Chinese climbing team was determined to make the climb.',
          zh: '1960年之前，从未有人从北坡登顶珠峰，登山者甚至称北坡为“死亡之路”，但中国登山队下定决心发起挑战。',
        },
        {
          label: 'Passing the Second Step',
          en: 'On 24 May 1960, Liu Lianman, Wang Fuzhou, Qu Yinhua, and Gongbu arrived at the Second Step, 8,600 metres above sea level. Liu allowed his teammates to step on his shoulders. Bit by bit, they pulled themselves up. At 4:20 a.m. on 25 May, the Chinese national flag flew above the world\'s highest mountain for the first time.',
          zh: '1960年5月24日，刘连满、王富洲、屈银华、贡布抵达海拔8600米的第二台阶。刘连满甘当“人梯”让队友踩在自己肩上。5月25日凌晨4点20分，五星红旗首次在世界之巅飘扬。',
        },
      ],
      questions: [
        {
          id: 'g8b-u4-r1',
          prompt: 'What did climbers call the northern side of Qomolangma?',
          options: ['The White Wall.', 'The Death Road.', 'The Ice Ladder.', 'The Sky Pool.'],
          answerIndex: 1,
          explanation: '第二段说明登山者把北坡称为“Death Road”。',
        },
        {
          id: 'g8b-u4-r2',
          prompt: 'How high above sea level was the Second Step?',
          options: ['6,800 metres.', '8,000 metres.', '8,600 metres.', '9,000 metres.'],
          answerIndex: 2,
          explanation: '第三段明确数字为 8,600 metres above sea level。',
        },
        {
          id: 'g8b-u4-r3',
          prompt: 'How did the team get past the Second Step?',
          options: [
            'They took a helicopter.',
            'Liu Lianman let his teammates step on his shoulders.',
            'They waited for summer snow to melt.',
            'They walked back down to base camp.',
          ],
          answerIndex: 1,
          explanation: '第三段写明刘连满让队友踩着自己的肩膀“人梯”攀登上去。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g8b-u4-p1',
        promptZh: 'How is "th" pronounced in "northern" and "southern"?',
        targetAudio: 'northern',
        options: ['/θ/ (voiceless)', '/ð/ (voiced)', '/t/', '/d/'],
        answerIndex: 1,
        explanation: 'northern /ˈnɔːðən/ 与 southern /ˈsʌðən/ 中的 th 发浊音 /ð/。',
      },
      {
        id: 'g8b-u4-p2',
        promptZh: 'How is the "s" in "measure" pronounced?',
        targetAudio: 'measure',
        options: ['/s/', '/z/', '/ʒ/', '/ʃ/'],
        answerIndex: 2,
        explanation: 'measure /ˈmeʒə(r)/ 中的 s 发 /ʒ/。',
      },
      {
        id: 'g8b-u4-p3',
        promptZh: 'Which word has a silent "b"?',
        targetAudio: 'climber',
        options: ['above', 'climber', 'below', 'bottom'],
        answerIndex: 1,
        explanation: 'climber /ˈklaɪmə(r)/ 中的 b 不发音。',
      },
      {
        id: 'g8b-u4-p4',
        promptZh: 'Where is the main stress in "civilization"?',
        targetAudio: 'civilization',
        options: ['CI-vi-li-za-tion', 'ci-VI-li-za-tion', 'ci-vi-li-ZA-tion', 'ci-vi-li-za-TION'],
        answerIndex: 2,
        explanation: '-tion 前一音节 za 为主重音：/ˌsɪvəlaɪˈzeɪʃn/。',
      },
    ],
  },

  'g8b-u5': {
    reading: {
      title: 'How One Girl Saved Many Lives',
      kindLabel: '真实事迹',
      sourceNote: '同步 Unit 5 · Section B（p.46）',
      summaryZh: '2004 年 12 月，10 岁的英国女孩 Tilly 在泰国普吉岛海滩发现海浪反常冒出白沫，凭地理课学到的海啸知识及时发出警示，帮助许多人逃生。',
      paragraphs: [
        {
          label: 'Strange Signs on the Beach',
          en: 'On 26 December 2004, Tilly Smith, a 10-year-old English schoolgirl, and her family were on holiday in Phuket, Thailand. While Tilly was walking along the beach, she noticed something strange. Thick white froth was forming on top of the waves, and the waves were coming in instead of going out.',
          zh: '2004年12月26日，10岁的英国女孩蒂莉和家人在泰国普吉岛度假。散步时她发现海浪顶上泛起厚厚的白沫，海水反常地不断涌上岸而不是退去。',
        },
        {
          label: 'Remembering Geography Class',
          en: 'Just then, she remembered something important. Two weeks before, her geography teacher had explained that earthquakes under the sea could create dangerous waves called tsunamis! Tilly cried out a warning, though her family did not believe her at first.',
          zh: '她立刻想起两周前地理老师讲过海底地震会引发危险的海啸！尽管家人起初不相信，蒂莉仍大声发出警告并拒绝继续往前走。',
        },
        {
          label: 'Getting People to Safety',
          en: 'Back at the hotel, Tilly\'s father told a security guard about the tsunami. Knowing about the huge earthquake in nearby Indonesia, the guard rushed to get people off the beach right away. People were screaming and running when a huge wall of water came from the sea.',
          zh: '回到酒店后，蒂莉的父亲告诉了保安。保安得知附近印尼发生强震，意识到海啸极可能来临，立刻疏散海滩上的人群，随后巨大的水墙席卷而来。',
        },
      ],
      questions: [
        {
          id: 'g8b-u5-r1',
          prompt: 'What strange thing did Tilly notice on the beach?',
          options: [
            'Heavy snow started falling.',
            'Thick white froth formed on the waves and water kept coming in.',
            'All the boats turned red.',
            'The hotel lights began flashing.',
          ],
          answerIndex: 1,
          explanation: '第一段描写她看到海浪顶上出现厚厚白沫且海浪不断往岸上涌。',
        },
        {
          id: 'g8b-u5-r2',
          prompt: 'How did Tilly know a tsunami was coming?',
          options: [
            'She read it on a beach sign.',
            'Her geography teacher taught her about tsunamis two weeks earlier.',
            'A security guard called her phone.',
            'She saw a movie that morning.',
          ],
          answerIndex: 1,
          explanation: '第二段说明两周前她的地理老师讲过海底地震会引发海啸。',
        },
        {
          id: 'g8b-u5-r3',
          prompt: 'Why did the security guard act right away?',
          options: [
            'He knew about the huge earthquake in nearby Indonesia.',
            'He wanted to close the beach early.',
            'He saw Tilly’s mother swimming far away.',
            'It was his lunchtime.',
          ],
          answerIndex: 0,
          explanation: '第三段说明他知道附近印尼发生了大地震，明白海啸很有可能发生。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g8b-u5-p1',
        promptZh: 'Which letter is silent in "tsunami" in normal English pronunciation?',
        targetAudio: 'tsunami',
        options: ['t (often)', 's', 'n', 'm'],
        answerIndex: 0,
        explanation: 'tsunami /tsuːˈnɑːmi/ 或 /suːˈnɑːmi/ 词首的 t 常被弱化或省略，注意标准音标为 /tsuːˈnɑːmi/。',
      },
      {
        id: 'g8b-u5-p2',
        promptZh: 'Which word has the silent letter "k"?',
        targetAudio: 'knowledge',
        options: ['truck', 'knowledge', 'thick', 'earthquake'],
        answerIndex: 1,
        explanation: 'knowledge /ˈnɒlɪdʒ/ 词首的 k 不发音。',
      },
      {
        id: 'g8b-u5-p3',
        promptZh: 'Where is the main stress in compound nouns like "earthquake" and "snowstorm"?',
        targetAudio: 'earthquake',
        options: ['First word', 'Second word', 'Middle syllable', 'Both equally'],
        answerIndex: 0,
        explanation: '大多数复合名词（earthquake, snowstorm, wildfire）主重音落在第一个词上。',
      },
      {
        id: 'g8b-u5-p4',
        promptZh: 'How is "th" pronounced in "thunder", "thick", and "froth"?',
        targetAudio: 'thunder',
        options: ['/ð/', '/θ/', '/t/', '/s/'],
        answerIndex: 1,
        explanation: '这三个词中的 th 均发清辅音 /θ/。',
      },
    ],
  },

  'g8b-u6': {
    reading: {
      title: "Nancy's Email: Party Manners in France",
      kindLabel: '文化邮件',
      sourceNote: '同步 Unit 6 · Section B（p.56）',
      summaryZh: 'Nancy 在写给 Diana 的邮件中总结了在法国参加聚会的四条礼仪建议：不要早到、带份小礼物、按场合着装、避免询问私密问题。',
      paragraphs: [
        {
          label: 'Tip 1 & Tip 2: Timing and Gifts',
          en: 'First, you shouldn\'t arrive early to a party. It\'s normal to be on time or a few minutes late. Once I arrived 10 minutes early and my friend was still getting ready! Second, it\'s important to bring a gift like chocolates or flowers to thank the host.',
          zh: '第一，参加聚会不要早到，准时或晚几分钟是正常的。第二，拜访时带巧克力或鲜花等小礼物感谢主人很重要。',
        },
        {
          label: 'Tip 3: Dressing for the Occasion',
          en: 'Third, you should always try to dress for the occasion. At that party it was surprising to see how nicely everyone was dressed. I was just wearing a simple blouse and shorts and felt silly.',
          zh: '第三，要根据场合得体着装。那次聚会上大家穿得非常精致，我只穿了简单的衬衫和短裤，觉得很尴尬。',
        },
        {
          label: 'Tip 4: Safe Conversation Topics',
          en: 'Fourth, it\'s best not to ask personal questions unless you know the person well. Many French people are quite private and don\'t like questions about age, family, or money. Food and culture, however, are safe conversation topics.',
          zh: '第四，除非很熟否则最好别问私人问题。许多法国人重视隐私，不喜欢谈年龄、家庭或收入；而美食与文化则是安全的聊天话题。',
        },
      ],
      questions: [
        {
          id: 'g8b-u6-r1',
          prompt: 'When is it normal to arrive at a party in France?',
          options: [
            'Thirty minutes early.',
            'On time or a few minutes late.',
            'One hour after dinner.',
            'Ten minutes before the host wakes up.',
          ],
          answerIndex: 1,
          explanation: '第一段说明在法国准时或晚几分钟到比较正常。',
        },
        {
          id: 'g8b-u6-r2',
          prompt: 'What gifts did guests bring to thank the host?',
          options: ['Jeans and blouses.', 'Books about physics.', 'Chocolates or flowers.', 'Coins and stamps.'],
          answerIndex: 2,
          explanation: '第一段提及大家带了巧克力或鲜花来感谢主人。',
        },
        {
          id: 'g8b-u6-r3',
          prompt: 'Which topic is safe to talk about with new French friends?',
          options: ['How much money they make.', 'Whether they are married.', 'Food and culture.', 'Their exact age.'],
          answerIndex: 2,
          explanation: '第三段明确说明美食和文化（Food and culture）是安全的话题。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g8b-u6-p1',
        promptZh: 'Which negative prefix is used with "proper" to mean "不合适的"?',
        targetAudio: 'improper',
        options: ['un-', 'in-', 'im-', 'dis-'],
        answerIndex: 2,
        explanation: 'p 开头的形容词前通常加否定前缀 im-：improper。',
      },
      {
        id: 'g8b-u6-p2',
        promptZh: 'How is "s" pronounced in "occasion"?',
        targetAudio: 'occasion',
        options: ['/s/', '/z/', '/ʒ/', '/ʃ/'],
        answerIndex: 2,
        explanation: 'occasion /əˈkeɪʒn/ 中的 s 发 /ʒ/。',
      },
      {
        id: 'g8b-u6-p3',
        promptZh: 'Which word describes how a person FEELS rather than a thing?',
        targetAudio: 'embarrassed',
        options: ['embarrassing', 'confusing', 'surprising', 'embarrassed'],
        answerIndex: 3,
        explanation: '-ed 形容词表示人的感受（感到尴尬的）。',
      },
      {
        id: 'g8b-u6-p4',
        promptZh: 'Where is the main stress in "congratulate"?',
        targetAudio: 'congratulate',
        options: ['CON-gra-tu-late', 'con-GRA-tu-late', 'con-gra-TU-late', 'con-gra-tu-LATE'],
        answerIndex: 1,
        explanation: 'congratulate /kənˈɡrætʃuleɪt/ 主重音在第二音节。',
      },
    ],
  },

  'g8b-u7': {
    reading: {
      title: 'The Secret Garden (Summary)',
      kindLabel: '名著导读',
      sourceNote: '同步 Unit 7 · Section B（p.66）',
      summaryZh: '孤僻的玛丽搬到叔叔家后发现了一座锁了十年的秘密花园；她与新朋友迪康一起照料花园，并秘密带病弱的表弟科林走入阳光，最终让每个人都焕发生机。',
      paragraphs: [
        {
          label: 'Unlocking the Hidden Door',
          en: 'Mary Lennox, a spoiled and selfish 10-year-old girl, goes to live with her uncle, Mr Craven. One morning, she finds an old key that unlocks a half-hidden door and discovers a secret garden locked for ten years. Much of it is in a bad state.',
          zh: '十岁的玛丽被宠坏又自私，搬到克雷文叔叔家住。一天早晨她找到一把旧钥匙，打开半掩的小门，发现了锁了十年、荒凉破败的秘密花园。',
        },
        {
          label: 'Making New Friends',
          en: 'Mary tells her secret to a kind boy named Dickon, and they work together to make the garden beautiful again. Later, she discovers her cousin Colin, who feels weak and unhappy because he has stayed alone indoors since his mother died.',
          zh: '玛丽把秘密告诉善良的迪康，两人一起让花园重焕生机。后来她发现表弟科林，因母亲去世后一直独自待在室内而虚弱抑郁。',
        },
        {
          label: 'Growing Stronger Together',
          en: 'Mary and Dickon take Colin secretly to the garden. Fresh air and beauty have a wonderful effect on him, and he proves he is not ill when he gets to his feet for the first time in years! When Mary\'s uncle returns, he sees Colin walking and running in the lively garden.',
          zh: '玛丽和迪康秘密带科林去看花园。新鲜空气和美景治愈了科林，他几年来第一次站起身来！叔叔回家后惊喜地看到科林在充满生机的花园里奔跑。',
        },
      ],
      questions: [
        {
          id: 'g8b-u7-r1',
          prompt: 'How long had the secret garden been locked?',
          options: ['For two years.', 'For five years.', 'For ten years.', 'For twenty years.'],
          answerIndex: 2,
          explanation: '第一段明确写着“locked for ten years”。',
        },
        {
          id: 'g8b-u7-r2',
          prompt: 'Who helped Mary make the garden beautiful again?',
          options: ['Her cousin Colin.', 'Her uncle Mr Craven.', 'Her friend Dickon.', 'A local librarian.'],
          answerIndex: 2,
          explanation: '第二段说明 Mary 和新朋友 Dickon 一起照料花园。',
        },
        {
          id: 'g8b-u7-r3',
          prompt: 'What happened to Colin after visiting the garden?',
          options: [
            'He became weaker indoors.',
            'He proved he was not ill and walked and ran again.',
            'He locked the door forever.',
            'He moved away to America.',
          ],
          answerIndex: 1,
          explanation: '第三段说明他站起身证明自己没病，并在叔叔归来时能走能跑。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g8b-u7-p1',
        promptZh: 'Which letter is silent in "doubt"?',
        targetAudio: 'doubt',
        options: ['d', 'o', 'u', 'b'],
        answerIndex: 3,
        explanation: 'doubt /daʊt/ 中的字母 b 不发音。',
      },
      {
        id: 'g8b-u7-p2',
        promptZh: 'Where is the main stress in "recommendation"?',
        targetAudio: 'recommendation',
        options: ['RE-com-men-da-tion', 're-COM-men-da-tion', 're-com-men-DA-tion', 're-com-men-da-TION'],
        answerIndex: 2,
        explanation: '后缀 -tion 前的 da 为主重音：/ˌrekəmenˈdeɪʃn/。',
      },
      {
        id: 'g8b-u7-p3',
        promptZh: 'Which word has the /eɪ/ sound like "state"?',
        targetAudio: 'state',
        options: ['alien', 'weak', 'lock', 'bone'],
        answerIndex: 0,
        explanation: 'alien /ˈeɪliən/ 与 state /steɪt/ 均含双元音 /eɪ/。',
      },
      {
        id: 'g8b-u7-p4',
        promptZh: 'Which letters are silent in "naughty"?',
        targetAudio: 'naughty',
        options: ['na', 'gh', 'ty', 'au'],
        answerIndex: 1,
        explanation: 'naughty /ˈnɔːti/ 中的 gh 不发音。',
      },
    ],
  },

  'g8b-u8': {
    reading: {
      title: 'A Speech by a Blue Sky Rescue Volunteer',
      kindLabel: '公益演讲',
      sourceNote: '同步 Unit 8 · Section B（p.76）',
      summaryZh: '一位蓝天救援队志愿者分享自己 2008 年登山遇险被救的亲身经历；获救后他于 2009 年加入救援队，长期进校园普及安全知识并参与国内外灾害救援。',
      paragraphs: [
        {
          label: 'Hook: A Personal Story',
          en: 'Ladies and gentlemen, thank you for inviting me to speak about Blue Sky Rescue today. Let me begin with my own story. Back in 2008, I was hiking in the mountains when a friend fell and got a bad head injury. It was already dark, and we could not see where we were.',
          zh: '女士们先生们，感谢邀请我谈谈蓝天救援队。从我自己的故事讲起吧：2008年我在山里徒步，朋友摔倒受了重伤，天已经黑了，我们看不清身在何处。',
        },
        {
          label: 'Rescued in the Dark',
          en: 'We called an emergency number. After some time, we heard dogs barking and the voices of the Blue Sky Rescue team. I nearly started crying. We were so thankful that they found us!',
          zh: '我们拨打了紧急电话。过了一会儿，黑暗中传来犬吠声和蓝天救援队的呼喊。我激动得差点哭出来，无比感谢他们找到了我们！',
        },
        {
          label: 'Giving Back Ever Since',
          en: 'I signed up with Blue Sky Rescue in 2009, and I have been a volunteer ever since. We visit schools to teach safety tips and prepare for the worst. We have also provided medical aid and searched for missing people after disasters in Ya\'an, the Philippines, and Türkiye.',
          zh: '我在2009年加入蓝天救援队，从此一直担任志愿者。我们走进校园教授安全知识，也在雅安地震、菲律宾台风以及土耳其灾情中提供医疗救助和搜寻失踪人员。',
        },
      ],
      questions: [
        {
          id: 'g8b-u8-r1',
          prompt: 'What kind of hook does the speaker use to start the speech?',
          options: [
            'A funny joke.',
            'His own personal story.',
            'A long quiz.',
            'A weather report.',
          ],
          answerIndex: 1,
          explanation: '第一段以“Let me begin with my own story.”用亲身经历吸引听众。',
        },
        {
          id: 'g8b-u8-r2',
          prompt: 'When did the speaker sign up as a Blue Sky Rescue volunteer?',
          options: ['In 2008.', 'In 2009.', 'In 2013.', 'In 2023.'],
          answerIndex: 1,
          explanation: '第三段明确说明他在 2009 年报名成为志愿者。',
        },
        {
          id: 'g8b-u8-r3',
          prompt: 'Which of these is NOT mentioned as work done by the team?',
          options: [
            'Teaching safety tips in schools.',
            'Providing medical aid after disasters.',
            'Searching for missing people.',
            'Building new stadiums.',
          ],
          answerIndex: 3,
          explanation: '演讲未提及建造体育场（stadiums）。',
        },
      ],
    },
    phonicsQuiz: [
      {
        id: 'g8b-u8-p1',
        promptZh: 'Where is the main stress in "organization"?',
        targetAudio: 'organization',
        options: ['OR-ga-ni-za-tion', 'or-GA-ni-za-tion', 'or-ga-ni-ZA-tion', 'or-ga-ni-za-TION'],
        answerIndex: 2,
        explanation: 'organization /ˌɔːɡənaɪˈzeɪʃn/ 主重音在后缀 -tion 前的 za 音节。',
      },
      {
        id: 'g8b-u8-p2',
        promptZh: 'How is "d" pronounced in "soldier"?',
        targetAudio: 'soldier',
        options: ['/d/', '/t/', '/dʒ/', 'Silent'],
        answerIndex: 2,
        explanation: 'soldier /ˈsəʊldʒə(r)/ 中的 d 发破擦音 /dʒ/。',
      },
      {
        id: 'g8b-u8-p3',
        promptZh: 'Which word has the /ɔː/ sound like "worth" or "warmly"?',
        targetAudio: 'audience',
        options: ['audience', 'bark', 'talent', 'elder'],
        answerIndex: 0,
        explanation: 'audience /ˈɔːdiəns/ 中的 au 发长元音 /ɔː/（与 warmly 一致）。',
      },
      {
        id: 'g8b-u8-p4',
        promptZh: 'What is the full form of the abbreviation "etc."?',
        targetAudio: 'etc.',
        options: ['et cetera', 'each time', 'extra care', 'entry card'],
        answerIndex: 0,
        explanation: 'etc. 是拉丁语 et cetera 的缩写，意为“等等”。',
      },
    ],
  },
};
