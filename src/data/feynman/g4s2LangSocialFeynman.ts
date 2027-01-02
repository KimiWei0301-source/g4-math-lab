import type {
  G4s2FeynmanLessonSpec,
  G4s2LangSocialFeynmanLessonId,
} from './g4s2FeynmanTypes';

/**
 * 四下期中（g4s2）《星狐小老師：費曼特訓室》語文社會組 12 堂課資料模組
 *
 * - 社會（康軒四下 U1–U2｜3 堂，order 11–13）：嚴格零 audioPhrase、零 englishChips
 * - 英語（康軒四下 Wonder World 4 U1–U2＆Phonics｜3 堂，order 14–16）：純英文 audioPhrase 與 englishChips，嚴禁超綱語法
 * - 國語（翰林四下 L1–L6｜6 堂，order 17–22）：嚴格零 audioPhrase、零 englishChips
 * - 純資料模組：零 React、零瀏覽器語音介面相依、零紅叉、零斜線數字、零商業商標詞
 */
export const G4S2_LANG_SOCIAL_FEYNMAN_LESSONS: readonly G4s2FeynmanLessonSpec<G4s2LangSocialFeynmanLessonId>[] =
  [
    /* ===================== 社會（3 堂，康軒四下期中 U1–U2） ===================== */
    {
      id: 'feyn_g4s2_social_u1_industry',
      semesterId: 'g4s2',
      order: 11,
      subject: 'social',
      subjectLabel: '社會',
      unitTag: 'U1 家鄉產業',
      title: '食品加工廠也算第一級農業？',
      teaser: '地形影響特產，三級產業怎麼分工？',
      theme: 'amber',
      scenarioPrompt: '星狐參觀完家鄉的茶園、餅乾加工廠和特產物流車隊，寫下 3 句產業筆記：',
      foxIntroLine: '餅乾也是用農田種的小麥做的，那食品加工廠應該算農業吧？哪句想歪了呢？',
      statements: [
        {
          id: 's1-true-terrain',
          text: '家鄉農漁牧講究因地制宜：平坦有水的平原常種稻米蔬菜，排水佳的丘陵適合種茶或果樹。',
          isMisconception: false,
          wrongHint:
            '這句觀察得很正確喔！自然地形與氣候會決定家鄉特產，再看看另外兩句對產業分類的說法！',
        },
        {
          id: 's2-misconception',
          text: '只要原料來自農田，食品加工廠就算第一級農業，而且無論山地或平原都能種出一樣的作物。',
          isMisconception: true,
          wrongHint: '',
        },
        {
          id: 's3-true-service',
          text: '物流貨車把特產運到商店販售，以及休閒導覽接待遊客，都屬於提供服務的第三級產業。',
          isMisconception: false,
          wrongHint:
            '這句分類完全正確喔！運輸、買賣與觀光服務都屬於第三級產業，再檢查把加工和地形搞混的那一句！',
        },
      ],
      reasons: [
        {
          id: 'r1-correct',
          text: '地形與氣候會影響家鄉特產；第一級取自自然（農林漁牧），第二級負責加工製造，第三級提供運輸買賣與觀光服務。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r2-wrong-by-taste',
          text: '產業分級是看商品「能不能吃」：可以吃的通通算第一級，不能吃的才算第二或第三級。',
          isCorrect: false,
          wrongHint:
            '餅乾、罐頭和餐廳餐點都能吃，但它們分別經過工廠製造或餐飲服務喔！要看的是工作性質，再選一張！',
        },
        {
          id: 'r3-wrong-same-crop',
          text: '只要農夫天天多澆水，高冷高山、乾燥坡地與平坦平原其實都能長出完全一樣的水稻和茶樹。',
          isCorrect: false,
          wrongHint:
            '不同作物對溫度、坡度和水量需求不同，才會有平原稻米、丘陵茶園和沿海魚塭等特色喔！再挑一次！',
        },
      ],
      teacherSummary:
        '地形與氣候影響特產；第一級取自自然（農林漁牧）、第二級加工製造、第三級提供運輸買賣與觀光服務。',
      speakingMission:
        '不看螢幕，在 30 秒內拿家裡一瓶鮮奶或一盒茶葉舉例，告訴爸媽它經過哪三個產業接力，再反問爸媽：我們家鄉有什麼靠地形發展出的特產？',
      parentCheckPoint:
        '孩子能說出「地形影響特產」，並分清「第一級取自自然、第二級加工製造、第三級運輸買賣與觀光服務」即過關。',
      parentCheckKeywords: ['地形影響特產', '一級農林漁牧', '二級加工三級服務'],
    },
    {
      id: 'feyn_g4s2_social_u1_upgrade',
      semesterId: 'g4s2',
      order: 12,
      subject: 'social',
      subjectLabel: '社會',
      unitTag: 'U1 產業轉型',
      title: '傳統產業變難賣只能關門？',
      teaser: '面對競爭，怎麼轉型升級又兼顧永續？',
      theme: 'orange',
      scenarioPrompt: '家鄉老茶園和手工醬油廠遇到外來商品競爭，星狐在社區討論會記下 3 句筆記：',
      foxIntroLine: '傳統老店生意變差了，是不是只能一直降價，最後撐不下去就關門呢？幫我檢查！',
      statements: [
        {
          id: 's1-misconception',
          text: '傳統農產或老工廠遇到外來商品競爭時，只能不斷降價拼便宜，生意變差就只能關門。',
          isMisconception: true,
          wrongHint: '',
        },
        {
          id: 's2-true-tour',
          text: '把老茶廠或老餅廠轉型成觀光工廠，讓遊客動手體驗製作過程，能吸引更多人認識在地特色。',
          isMisconception: false,
          wrongHint:
            '這句是很棒的轉型好點子喔！結合手作體驗能幫老產業注入新活力，再找出想法太消極的那一句！',
        },
        {
          id: 's3-true-eco',
          text: '採用產銷履歷與友善環境耕作，雖然用心費力，卻能讓消費者更安心並守護家鄉土地。',
          isMisconception: false,
          wrongHint:
            '這句點出了永續經營的價值喔！兼顧安心品質與環境保護正是現代農業升級的方向，再看另一句！',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-cut-quality',
          text: '最穩當的做法就是把原料換成最便宜的、偷工減料降價賣，大家自然會一直買單。',
          isCorrect: false,
          wrongHint:
            '品質變差反而會讓顧客失去信任、不再回購喔！想長久經營，應該想辦法做出特色並提升價值！',
        },
        {
          id: 'r2-correct',
          text: '面對外來競爭與人口外移，可透過品牌包裝、觀光工廠體驗、網路行銷與友善環境耕作，提升附加價值。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r3-wrong-wait',
          text: '傳統產業不需要做任何改變，只要待在老店裡等客人自己上門，生意就會慢慢好起來。',
          isCorrect: false,
          wrongHint:
            '現代消費習慣一直在變，若不主動打造品牌或善用網路與體驗管道，很難突破外來競爭喔！再選一次！',
        },
      ],
      teacherSummary:
        '面對外來競爭與人口外移，可透過品牌包裝、觀光工廠體驗、網路行銷與友善環境耕作提升附加價值。',
      speakingMission:
        '不看螢幕，在 30 秒內挑一種台灣傳統特產（像茶葉、醬油或水果），幫它想 2 個轉型升級點子講給爸媽聽，並反問爸媽最想參加哪種體驗！',
      parentCheckPoint:
        '孩子能說出至少 2 種升級方式（品牌包裝、觀光體驗、網路行銷或友善耕作），並理解「提升附加價值」比單純降價更長久即過關。',
      parentCheckKeywords: ['品牌與網路行銷', '觀光工廠體驗', '友善耕作永續'],
    },
    {
      id: 'feyn_g4s2_social_u2_population',
      semesterId: 'g4s2',
      order: 13,
      subject: 'social',
      subjectLabel: '社會',
      unitTag: 'U2 家鄉人口',
      title: '偏鄉人少是因為土地太小？',
      teaser: '人口自然與社會增減、少子高齡怎麼看？',
      theme: 'rose',
      scenarioPrompt: '星狐打開家鄉人口統計圖，研究城鄉分布與人口變化公式後，寫下 3 句筆記：',
      foxIntroLine: '搬來搬去的移入移出算自然增加吧？而且偏鄉人少一定是因為土地太小對不對？',
      statements: [
        {
          id: 's1-true-natural',
          text: '家鄉的新生兒出生會讓人口變多、居民死亡會讓人口變少，兩者差距稱為人口自然增加。',
          isMisconception: false,
          wrongHint:
            '這句定義非常準確喔！出生與死亡屬於人口的自然變化，再去檢查把遷移和偏鄉原因搞混的那一句！',
        },
        {
          id: 's2-true-aging',
          text: '面對少子化與高齡化趨勢，家鄉可以增設平價托育與社區共餐長照，照顧不同世代需求。',
          isMisconception: false,
          wrongHint:
            '這句是很有遠見的友善家鄉對策喔！托育與長照能讓家庭與長輩更安心，再找想歪的那一句！',
        },
        {
          id: 's3-misconception',
          text: '外地人搬來搬去的移入與移出屬於人口自然增加，而且偏鄉人少是因為山區土地面積太小。',
          isMisconception: true,
          wrongHint: '',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-trip',
          text: '只要假日有很多遊客搭火車來老街玩一天，就會立刻算進當地人口的社會增加裡。',
          isCorrect: false,
          wrongHint:
            '週末旅遊很快就會回家喔！只有真正改變居住地、搬家定居的移入與移出，才算人口遷移與社會增加！',
        },
        {
          id: 'r2-wrong-area',
          text: '土地越大的地方人口一定越密集，所以面積遼闊的山區住的人本來就該比平坦都市多。',
          isCorrect: false,
          wrongHint:
            '台灣山區面積廣大，但地勢陡峭且交通與工作機會較少，反而人口稀疏喔！決定聚集的不是土地大小，再選一張！',
        },
        {
          id: 'r3-correct',
          text: '人口自然增加＝出生－死亡、社會增加＝移入－移出；工作與交通便利吸引人口集中都市，需搭配托育與高齡友善措施。',
          isCorrect: true,
          wrongHint: '',
        },
      ],
      teacherSummary:
        '人口自然增加＝出生－死亡、社會增加＝移入－移出；工作與交通便利吸引人口集中都市，需搭配托育與高齡友善措施。',
      speakingMission:
        '不看螢幕，在 30 秒內幫爸媽分清「自然增加」和「社會增加」兩個公式，再說說為什麼大家常往都市集中，以及社區怎麼照顧長輩與小朋友！',
      parentCheckPoint:
        '孩子能說出「自然增加＝出生－死亡、社會增加＝移入－移出」，並點出交通工作影響分布與托育／高齡友善對策即過關。',
      parentCheckKeywords: ['自然＝出生－死亡', '社會＝移入－移出', '托育與高齡友善'],
    },

    /* ===================== 英語（3 堂，康軒四下 Wonder World 4 U1–U2＆Phonics） ===================== */
    {
      id: 'feyn_g4s2_english_u1_where',
      semesterId: 'g4s2',
      order: 14,
      subject: 'english',
      subjectLabel: '英語',
      unitTag: 'U1 居家空間',
      title: "He's in kitchen. 錯在哪裡？",
      teaser: '主詞怎麼對應？房間前別漏 in the！',
      theme: 'indigo',
      scenarioPrompt:
        '星狐在偵探屋找家人（bedroom、bathroom、living room、dining room、kitchen、yard），寫下 3 句筆記：',
      foxIntroLine:
        "同學問我 Where's Mom?，我回答 He's in kitchen.，怎麼一下子就被抓出兩個錯呀？",
      statements: [
        {
          id: 's1-true-dad',
          text: "問爸爸在哪裡時（Where's Dad?），男生代名詞要用 He's，可以回答 He's in the living room.",
          isMisconception: false,
          wrongHint:
            "這句完全正確喔！問男生用 He's，而且房間前面也有加上 in the，再檢查看看回答媽媽的那一句！",
          audioPhrase: "Where's Dad? He's in the living room.",
        },
        {
          id: 's2-misconception',
          text: "別人問 Where's Mom? 時，直接說 He's in kitchen. 就好，不用分男女也不必加 the。",
          isMisconception: true,
          wrongHint: '',
          audioPhrase: "Where's Mom?",
        },
        {
          id: 's3-true-you',
          text: "問你自己在哪裡時（Where are you?），回答要用 I'm，例如 I'm in the bedroom.",
          isMisconception: false,
          wrongHint:
            "這句回應很標準喔！問 you 答 I'm，房間前也有加上 in the，再找出搞錯性別又漏字的那一句！",
          audioPhrase: "Where are you? I'm in the bedroom.",
        },
      ],
      reasons: [
        {
          id: 'r1-correct',
          text: "先看問句對象選對代名詞（男生 He's、女生 She's、問 you 答 I'm），房間前面別忘了加上 in the！",
          isCorrect: true,
          wrongHint: '',
          audioPhrase: "Where's Mom? She's in the kitchen.",
        },
        {
          id: 'r2-wrong-always-he',
          text: "英文裡全部家人都統一用 He's，而且 kitchen、dining room 和 bathroom 前面都不能加 the。",
          isCorrect: false,
          wrongHint:
            "英文會區分男生 He's 與女生 She's 喔！而且表示在某個居家空間裡，固定要說 in the 加房間名稱，再選一張！",
        },
        {
          id: 'r3-wrong-you-answer',
          text: "只要聽到 Where's Mom? 就要回答 You're in the yard.，才能表達對媽媽的禮貌。",
          isCorrect: false,
          wrongHint:
            "媽媽是女生，要回答 She's，不是 You're 喔！而且空間名稱也要對應廚房 kitchen，再挑一次！",
        },
      ],
      teacherSummary:
        "先看問句對象選對代名詞（男生 He's、女生 She's、問 you 答 I'm），房間前面別忘了加上 in the！",
      speakingMission:
        "不看螢幕，在 30 秒內跟爸媽玩「居家尋人快問快答」：用英文造出 Where's Mom? 與 Where's Dad? 兩組問答（搭配 kitchen、living room、bedroom、bathroom、dining room 或 yard），並提醒最容易漏哪兩個地方！",
      parentCheckPoint:
        "孩子能依問句對象選對 He's／She's／I'm，且回答房間時完整唸出 in the（如 She's in the kitchen.）即過關。",
      parentCheckKeywords: ["男女分 He's／She's", "問 you 答 I'm", '房間前加 in the'],
      englishChips: [
        {
          id: 'chip-u1-mom',
          label: "Where's Mom? She's in the kitchen.",
          audioPhrase: "Where's Mom? She's in the kitchen.",
        },
        {
          id: 'chip-u1-dad',
          label: "Where's Dad? He's in the living room.",
          audioPhrase: "Where's Dad? He's in the living room.",
        },
        {
          id: 'chip-u1-you',
          label: "Where are you? I'm in the bedroom.",
          audioPhrase: "Where are you? I'm in the bedroom.",
        },
      ],
    },
    {
      id: 'feyn_g4s2_english_u2_ving',
      semesterId: 'g4s2',
      order: 15,
      subject: 'english',
      subjectLabel: '英語',
      unitTag: 'U2 正在做什麼',
      title: 'He running. 少了哪個字？',
      teaser: 'be＋V-ing 三大拼字變身口訣別搞混！',
      theme: 'indigo',
      scenarioPrompt:
        '星狐視訊報告大家正在做的動作（cooking、eating、reading、sleeping、writing、running），寫下 3 句筆記：',
      foxIntroLine:
        '我說 He running.，還把 write 拼成 writeing、run 拼成 runing，快幫我抓出問題！',
      statements: [
        {
          id: 's1-misconception',
          text: '表達正在做的動作不用加 is，直接說 He running. 就行；而且 write 變 writeing、run 變 runing 都直接加 -ing。',
          isMisconception: true,
          wrongHint: '',
          audioPhrase: 'write, run, cook, sleep',
        },
        {
          id: 's2-true-direct',
          text: '像 cook、eat、read、sleep 屬於一般規則，變現在進行式可以直接加 -ing，例如 I am reading.',
          isMisconception: false,
          wrongHint:
            '這句拼字規則完全正確喔！這幾個動作都是直接加 -ing，再找漏掉 be 動詞又亂拼字尾的那一句！',
          audioPhrase: 'What are you doing? I am reading.',
        },
        {
          id: 's3-true-be-match',
          text: '問別人正在做什麼可以用 What are you doing?，回答時 I 配 am、he 與 she 配 is，例如 She is cooking.',
          isMisconception: false,
          wrongHint:
            '這句的主詞與 be 動詞搭配很準確喔！再檢查看看哪一句把 be 動詞弄丟又忘了字尾變化！',
          audioPhrase: 'She is cooking.',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-double-all',
          text: '只要動詞後面要加 -ing，一律把最後一個字母寫兩遍，像是 eatingg、readingg 才算正確。',
          isCorrect: false,
          wrongHint:
            '只有「短母音加單子音」結尾的字（像 run ➔ running）才要重複字尾喔！eat 和 read 直接加 -ing 就好，再選一次！',
        },
        {
          id: 'r2-correct',
          text: '正在做的動作一定要有 am、is、are 配 V-ing；去不發音 e 加 -ing（writing）、短母音單子音重複字尾（running）。',
          isCorrect: true,
          wrongHint: '',
          audioPhrase: 'He is running. She is writing.',
        },
        {
          id: 'r3-wrong-drop-be',
          text: '只要動詞後面已經加上 -ing，前面的 am、is、are 就會多餘重複，所以一定要全部拿掉。',
          isCorrect: false,
          wrongHint:
            '現在進行式少不了好搭檔「be 動詞＋V-ing」喔！少了 am、is、are 句子就不完整，再挑正確的變身口訣！',
        },
      ],
      teacherSummary:
        '正在做的動作一定要有 am、is、are 配 V-ing；去不發音 e 加 -ing（writing）、短母音單子音重複字尾（running）。',
      speakingMission:
        '不看螢幕，在 30 秒內邊做動作邊唸出 “He is running.” 和 “She is writing.” 給爸媽聽，再反問爸媽：為什麼 write 要先去 e、run 要多加一個 n？',
      parentCheckPoint:
        '孩子能強調「必加 am／is／are 配 V-ing」，並清楚說出「write 去 e 變 writing、run 重複 n 變 running」即過關。',
      parentCheckKeywords: ['必加 am／is／are', '去 e 變 writing', '重複字尾 running'],
      englishChips: [
        {
          id: 'chip-u2-running',
          label: 'He is running.',
          audioPhrase: 'He is running.',
        },
        {
          id: 'chip-u2-writing',
          label: 'She is writing.',
          audioPhrase: 'She is writing.',
        },
        {
          id: 'chip-u2-reading',
          label: 'What are you doing? I am reading.',
          audioPhrase: 'What are you doing? I am reading.',
        },
      ],
    },
    {
      id: 'feyn_g4s2_english_phonics',
      semesterId: 'g4s2',
      order: 16,
      subject: 'english',
      subjectLabel: '英語',
      unitTag: 'U1＆2 Phonics',
      title: 'th 清濁音與 ng／nk 怎分辨？',
      teaser: '輕吐氣還是喉嚨震？尾音有輕音 k 嗎？',
      theme: 'cyan',
      scenarioPrompt:
        '星狐戴上耳機練習 U1 的 th 發音和 U2 的 -ng、-nk 鼻音尾音，寫下 3 句 Phonics 筆記：',
      foxIntroLine:
        '我把 bath 跟 this 唸成一樣的音，而且聽不出 sing 和 dunk 的尾音差別耶！哪句想歪了？',
      statements: [
        {
          id: 's1-true-th-voiceless',
          text: '唸 bath、math、three 的 th 時，舌尖輕碰上下門牙只輕輕吐氣，摸喉嚨不會震動。',
          isMisconception: false,
          wrongHint:
            '這句觀察得很仔細喔！bath、math、three 正是無聲吐氣的 th，再看看另外兩句哪裡想歪了！',
          audioPhrase: 'bath, math, three',
        },
        {
          id: 's2-true-nk-k',
          text: '聽 pink 和 dunk 這組 -nk 單字時，鼻音尾巴會多出一聲清脆的輕音 k。',
          isMisconception: false,
          wrongHint:
            '這句耳朵超靈敏喔！-nk 結尾確實藏著清脆的輕音 k，再去找出把發音混為一談的那一句！',
          audioPhrase: 'pink, dunk',
        },
        {
          id: 's3-misconception',
          text: 'bath 跟 this 的 th 唸起來完全相同，而且 sing 和 dunk 的鼻音尾音也沒有差別。',
          isMisconception: true,
          wrongHint: '',
          audioPhrase: 'bath, this, sing, dunk',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-same-th',
          text: '英文裡 th 只有一種像注音「ㄙ」的唸法，而且字尾 k 只是裝飾、完全不會發音。',
          isCorrect: false,
          wrongHint:
            'th 要舌尖輕碰門牙，並分為無聲吐氣與有聲震動兩種喔；-nk 的 k 也會發出輕脆尾音，再選一張！',
        },
        {
          id: 'r2-wrong-swap',
          text: 'this、that、mother 才是不震動的無聲 th，而 sing、wing 尾音都會發出明顯的 k 音。',
          isCorrect: false,
          wrongHint:
            '兩組剛好講反囉！把手輕放喉嚨試試看 this 和 mother，會不會嗡嗡震動呢？再挑正確配對！',
        },
        {
          id: 'r3-correct',
          text: 'th 分無聲吐氣（bath、math、three）與有聲震動（this、that、mother）；-ng 尾音圓潤共鳴（sing、wing），-nk 尾音帶清脆輕音 k（pink、dunk）。',
          isCorrect: true,
          wrongHint: '',
          audioPhrase: 'bath, math, three. this, that, mother. sing, wing, pink, dunk.',
        },
      ],
      teacherSummary:
        'th 分無聲吐氣（bath、math、three）與有聲震動（this、that、mother）；-ng 尾音圓潤共鳴（sing、wing），-nk 尾音帶清脆輕音 k（pink、dunk）。',
      speakingMission:
        '不看螢幕，在 30 秒內請爸媽把手輕放喉嚨，一起唸出 bath、math、three（不震）和 this、that、mother（震動），再對比 sing、wing 與 pink、dunk 的尾音差別！',
      parentCheckPoint:
        '孩子能分出無聲 th（吐氣不震）與有聲 th（喉嚨震動），並清楚唸出 -ng 圓潤鼻音與 -nk 尾端輕音 k 即過關。',
      parentCheckKeywords: ['無聲吐氣 th', '有聲震動 th', '-ng 圓潤 vs -nk 輕音 k'],
      englishChips: [
        {
          id: 'chip-phonics-th-voiceless',
          label: 'bath · math · three',
          audioPhrase: 'bath, math, three',
          rate: 0.65,
        },
        {
          id: 'chip-phonics-th-voiced',
          label: 'this · that · mother',
          audioPhrase: 'this, that, mother',
          rate: 0.65,
        },
        {
          id: 'chip-phonics-ng-nk',
          label: 'sing · wing · pink · dunk',
          audioPhrase: 'sing, wing, pink, dunk',
          rate: 0.65,
        },
      ],
    },

    /* ===================== 國語（6 堂，翰林四下期中 L1–L6） ===================== */
    {
      id: 'feyn_g4s2_mandarin_l1',
      semesterId: 'g4s2',
      order: 17,
      subject: 'mandarin',
      subjectLabel: '國語',
      unitTag: 'L1 稻間鴨',
      title: '「不只……還……」是二選一？',
      teaser: '稻間鴨如何護稻？遞進句怎麼用才對？',
      theme: 'emerald',
      scenarioPrompt: '星狐讀完《稻間鴨》，想介紹自然農法和「不只……還……」句型，寫下 3 句筆記：',
      foxIntroLine: '稻田裡養小鴨應該只是好看熱鬧，而且「不只……還……」是二選一對吧？幫我檢查！',
      statements: [
        {
          id: 's1-true-paddy',
          text: '自然農法不噴化學農藥，讓小鴨在稻田裡巡田吃害蟲與福壽螺，幫助稻子健康成長。',
          isMisconception: false,
          wrongHint:
            '這句完全說中了稻間鴨的功勞喔！小鴨真的是田裡的護稻好幫手，再找另外兩句裡想歪的話！',
        },
        {
          id: 's2-misconception',
          text: '農夫在稻田裡養鴨只是為了好看熱鬧，而且「不只……還……」是用在兩件事只能二選一的時候。',
          isMisconception: true,
          wrongHint: '',
        },
        {
          id: 's3-true-progressive',
          text: '寫「小鴨不只會吃害蟲，還會踩除雜草」時，代表前後兩件好處通通都有，而且語意更進一步。',
          isMisconception: false,
          wrongHint:
            '這句對句型的理解超準確喔！「不只……還……」正是用來累加更進一層的好處，去檢查另一句吧！',
        },
      ],
      reasons: [
        {
          id: 'r1-correct',
          text: '鴨子吃害蟲、踩雜草、排泄物當天然肥料，一舉多得；「不只……還……」是前後兩件事同時成立且程度更進一步。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r2-wrong-choice',
          text: '因為「不只……還……」和「不是……就是……」意思相同，所以鴨子吃害蟲就不能再幫忙踩雜草。',
          isCorrect: false,
          wrongHint:
            '「不是……就是……」才是二選一的選擇句喔！試著把「不只吃害蟲，還踩雜草」唸一遍，兩件事是不是一起成立呢？',
        },
        {
          id: 'r3-wrong-pet',
          text: '因為小鴨喜歡在水田裡游泳玩耍，所以農夫其實還得另外灑滿農藥才種得出稻米。',
          isCorrect: false,
          wrongHint:
            '如果灑滿化學農藥，水田裡的小鴨和生態就會受害喔！稻間鴨自然農法正是靠生態共生取代農藥，再選一張！',
        },
      ],
      teacherSummary:
        '鴨子吃害蟲、踩雜草、排泄物當肥料，一舉多得；「不只……還……」是前後兩件事同時成立且程度更進一步。',
      speakingMission:
        '不看螢幕，在 30 秒內用「不只……還……」造一句誇獎稻間鴨或家人的句子給爸媽聽，再數出小鴨在稻田裡幫忙的 3 件大事！',
      parentCheckPoint:
        '孩子能說出小鴨「吃害蟲、踩雜草、排泄物當肥料」，並點明「不只……還……」是兩件事同時成立且更進一步即過關。',
      parentCheckKeywords: ['吃蟲踩草當肥料', '兩件事同時成立', '程度更進一步'],
    },
    {
      id: 'feyn_g4s2_mandarin_l2',
      semesterId: 'g4s2',
      order: 18,
      subject: 'mandarin',
      subjectLabel: '國語',
      unitTag: 'L2 綠色魔法',
      title: '綠建築裝置只靠死背名字？',
      teaser: '讀說明文怎麼扣住「原理 ➔ 效果」？',
      theme: 'teal',
      scenarioPrompt: '星狐讀完《綠色魔法學校》，抄了通風塔、百葉通風門和太陽能板等名詞後，寫下 3 句筆記：',
      foxIntroLine: '我把每個酷炫裝置的名字都背熟了，這樣就不用分清誰負責通風降溫、誰負責遮陽省電了吧？',
      statements: [
        {
          id: 's1-misconception',
          text: '讀《綠色魔法學校》只要背熟建築與裝置名稱就好，不用分清哪個設計對應通風降溫或遮陽省電。',
          isMisconception: true,
          wrongHint: '',
        },
        {
          id: 's2-true-airflow',
          text: '室內熱空氣上升從高處通風塔排出、冷空氣從百葉通風門流入，能帶動自然對流讓室內降溫。',
          isMisconception: false,
          wrongHint:
            '這句把「做法 ➔ 原理 ➔ 效果」串得非常清楚喔！再去找出只背名詞不求甚解的那一句！',
        },
        {
          id: 's3-true-solar',
          text: '屋頂架設太陽能板與空中花園，既能幫建築遮陽隔熱，又能發電達到節能省電的效果。',
          isMisconception: false,
          wrongHint:
            '這句精準說出了太陽能板與空中花園的遮陽省電功能喔！再找找哪一句閱讀方法想歪了！',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-longest',
          text: '讀說明文只要把名字最長、最特別的專有名詞畫線背起來，就會自動懂所有原理與效果。',
          isCorrect: false,
          wrongHint:
            '只背名稱容易把「通風降溫」和「遮陽省電」張冠李戴喔！要知道設計為什麼有用，得連同背後原理一起讀！',
        },
        {
          id: 'r2-correct',
          text: '讀說明文先找「裝置做法 ➔ 科學原理 ➔ 節能效果」三連扣，就能清楚分辨各設計並一眼看懂舉例背後的重點。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r3-wrong-skip-example',
          text: '說明文裡舉的建築例子都只是作者拿來湊字數的，閱讀時全部跳過不看也沒關係。',
          isCorrect: false,
          wrongHint:
            '舉例說明法能把抽象的節能概念變成看得見的具體設計喔！看懂例子背後的因果才抓得到重點，再選一張！',
        },
      ],
      teacherSummary:
        '讀說明文先找「裝置做法 ➔ 科學原理 ➔ 節能效果」三連扣，就能一眼看懂舉例背後的重點。',
      speakingMission:
        '不看螢幕，在 30 秒內挑一個《綠色魔法學校》的設計（通風塔或太陽能板），用「做法 ➔ 原理 ➔ 效果」講給爸媽聽，再聊聊家裡哪裡也能這樣省電降溫！',
      parentCheckPoint:
        '孩子能用「裝置做法 ➔ 科學原理 ➔ 節能效果」清楚說明通風降溫或遮陽省電其中一項設計即過關。',
      parentCheckKeywords: ['裝置做法', '科學原理', '通風降溫／遮陽省電'],
    },
    {
      id: 'feyn_g4s2_mandarin_l3',
      semesterId: 'g4s2',
      order: 19,
      subject: 'mandarin',
      subjectLabel: '國語',
      unitTag: 'L3 石虎兄妹',
      title: '身上有斑點的貓都是石虎？',
      teaser: '怎麼認出石虎？保育解方要對準哪裡？',
      theme: 'amber',
      scenarioPrompt: '星狐讀完《石虎兄妹》，想加入淺山石虎守護隊，寫下 3 句觀察與保育筆記：',
      foxIntroLine: '路上只要看到身上有斑點的貓咪就一定是石虎吧？石虎變少跟馬路應該沒關係對嗎？',
      statements: [
        {
          id: 's1-true-habitat',
          text: '石虎主要棲息在淺山丘陵地帶，道路開闢與車輛疾駛容易造成棲地破碎與路殺危機。',
          isMisconception: false,
          wrongHint:
            '這句準確點出了石虎面臨的生存危機喔！了解問題根源才想得出好解方，再看看另外兩句！',
        },
        {
          id: 's2-true-farming',
          text: '農夫改用不放毒鼠藥的友善農法，並設置讓動物安全過馬路的生態廊道，能真實幫助石虎。',
          isMisconception: false,
          wrongHint:
            '這句提出的是對準問題根源的好做法喔！再找出把辨識特徵和保育原因搞混的那一句！',
        },
        {
          id: 's3-misconception',
          text: '只要身上有斑點的貓咪就一定是石虎，而且石虎面臨危機跟路殺、棲地破碎沒有關係。',
          isMisconception: true,
          wrongHint: '',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-catch',
          text: '最有效的保育方法就是把淺山裡的野生石虎全都抓回家當寵物養，這樣就絕對安全。',
          isCorrect: false,
          wrongHint:
            '石虎是保育類野生動物，不能任意捕捉飼養喔！真正的保育是守護牠們原本的淺山棲地，讓牠們安全生活！',
        },
        {
          id: 'r2-wrong-fur',
          text: '辨識石虎只看毛色有沒有花紋就夠了，而且在山路開車越快越不容易遇到野生動物。',
          isCorrect: false,
          wrongHint:
            '很多家貓也有斑點花紋喔！而且山路開太快會來不及煞車、增加路殺風險，再選一張更正確的理由！',
        },
        {
          id: 'r3-correct',
          text: '辨識石虎看「耳後白斑＋額頭兩條白線」；保護野生動物要對準問題根源，提出友善農法與生態廊道。',
          isCorrect: true,
          wrongHint: '',
        },
      ],
      teacherSummary:
        '辨識石虎看「耳後白斑＋額頭兩條白線」；保護野生動物要對準「問題根源」提出友善農法與生態廊道。',
      speakingMission:
        '不看螢幕，在 30 秒內考考爸媽「辨認石虎的兩大關鍵記號」是什麼，再舉出 2 個對準棲地破碎與路殺問題的石虎保育做法！',
      parentCheckPoint:
        '孩子能說出「耳後白斑＋額頭兩條白線」，並針對路殺／棲地問題提出減速、友善農法或生態廊道即過關。',
      parentCheckKeywords: ['耳後白斑＋額頭兩白線', '對準問題根源', '友善農法與生態廊道'],
    },
    {
      id: 'feyn_g4s2_mandarin_l4',
      semesterId: 'g4s2',
      order: 20,
      subject: 'mandarin',
      subjectLabel: '國語',
      unitTag: 'L4 阿里棒棒',
      title: '感官摹寫與部落禁忌怎麼看？',
      teaser: '感官摹寫怎麼分？禁忌背後藏什麼心意？',
      theme: 'sky',
      scenarioPrompt: '星狐讀完達悟族飛魚季詩歌《阿里棒棒》，整理感官摹寫與飛魚祭文化時，寫下 3 句筆記：',
      foxIntroLine: '海浪聲和飛魚乾香味都算視覺摹寫吧？部落這麼多傳統禁忌是不是只是刻板麻煩的規矩？',
      statements: [
        {
          id: 's1-true-organ',
          text: '讀詩句分辨摹寫時，先找「看、聽、聞、嘗」等關鍵動詞與對應器官，就不容易搞混。',
          isMisconception: false,
          wrongHint:
            '這句是很實用的閱讀小工具喔！鎖定動作和感官器官就能秒分摹寫類型，再檢查看看另外兩句！',
        },
        {
          id: 's2-misconception',
          text: '海風裡的鹹味、海浪拍岸聲和閃亮魚群全算視覺摹寫，而且部落傳統禁忌只是落伍刻板規矩。',
          isMisconception: true,
          wrongHint: '',
        },
        {
          id: 's3-true-sustain',
          text: '達悟族飛魚季遵守「不貪求、不剩餘」的傳統規範，展現珍惜海洋資源的永續智慧。',
          isMisconception: false,
          wrongHint:
            '這句體會到了文化背後的珍貴精神喔！試著找出把感官混為一談又帶著刻板印象的那一句！',
        },
      ],
      reasons: [
        {
          id: 'r1-correct',
          text: '先抓關鍵動詞與感官器官（眼看、耳聽、鼻聞、口嘗）分辨摹寫，並理解部落禁忌背後蘊含的「永續與感恩」精神。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r2-wrong-eyes-only',
          text: '只要文字是我們用眼睛讀課本看到的，不管描寫聲音還是氣味，全部都歸類為視覺摹寫。',
          isCorrect: false,
          wrongHint:
            '摹寫看的是句子描繪哪一種感官感受，不是看我們用眼睛讀字喔！像浪聲是聽覺、氣味是嗅覺，再選一張！',
        },
        {
          id: 'r3-wrong-ignore-taboo',
          text: '去參觀傳統祭典或看到拼板舟時，既然不懂禁忌，直接靠過去觸碰拍照再說也沒關係。',
          isCorrect: false,
          wrongHint:
            '每個族群的傳統規範都有深厚的文化與生態意義，參觀前應先了解並尊重部落禁忌，不可貿然碰觸喔！',
        },
      ],
      teacherSummary:
        '先抓關鍵動詞與感官器官（眼看、耳聽、鼻聞、口嘗），並理解部落禁忌背後蘊含的「永續與感恩」精神。',
      speakingMission:
        '不看螢幕，在 30 秒內用「看、聽、聞」現場描寫家裡餐桌或海邊的畫面考考爸媽是哪種感官，再說說達悟族飛魚季禁忌藏著什麼永續與感恩精神！',
      parentCheckPoint:
        '孩子能用感官器官區分視覺／聽覺／嗅覺摹寫，並說出部落禁忌蘊含「永續與感恩」即過關。',
      parentCheckKeywords: ['關鍵動詞配感官', '區分視聽嗅味', '永續與感恩精神'],
    },
    {
      id: 'feyn_g4s2_mandarin_l5',
      semesterId: 'g4s2',
      order: 21,
      subject: 'mandarin',
      subjectLabel: '國語',
      unitTag: 'L5 快樂兒童日',
      title: '各國兒童節習俗全混一起？',
      teaser: '怎麼拆解多國文化，一眼比出異與同？',
      theme: 'rose',
      scenarioPrompt:
        '星狐讀完《快樂兒童日》，腦中裝滿台灣 4 月 4 日、日本 5 月 5 日和各國活動，寫下 3 句筆記：',
      foxIntroLine: '好多國家的兒童節日期和習俗並列在一起，讀完通通混成一團，只能硬背整篇課文嗎？',
      statements: [
        {
          id: 's1-true-japan',
          text: '日本在 5 月 5 日高掛鯉魚旗，期許孩子像魚躍龍門一樣健康勇敢、突破難關。',
          isMisconception: false,
          wrongHint:
            '這句對日本兒童日習俗與祝福意義記得好清楚喔！再找找哪一句對閱讀整理方法想歪了！',
        },
        {
          id: 's2-true-common',
          text: '雖然各國慶祝兒童節的日期與活動不同，但背後疼愛與祝福孩子平安長大的心意都相通。',
          isMisconception: false,
          wrongHint:
            '這句抓出了跨國文化最溫暖的相同點喔！再檢查看看認為各國習俗只能混在一起死背的那一句！',
        },
        {
          id: 's3-misconception',
          text: '課文並列介紹好幾個國家的兒童節習俗時，只能從頭死背，沒辦法分清哪國掛鯉魚旗、哪國慶祝什麼。',
          isMisconception: true,
          wrongHint: '',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-one-date',
          text: '其實全世界每個國家的兒童節都在同一天、玩一樣的活動，所以根本不需要分類比較。',
          isCorrect: false,
          wrongHint:
            '台灣在 4 月 4 日、日本兒童節在 5 月 5 日，各國日期和代表習俗都很有特色喔！用對策略才不會記混！',
        },
        {
          id: 'r2-wrong-only-one',
          text: '遇到並列介紹多國的文章，只要挑自己最喜歡的 1 個國家讀，其他國家全跳過就好。',
          isCorrect: false,
          wrongHint:
            '跳過其他國家就會錯過多元文化交流的樂趣喔！其實有個超好用的表格拆解法，再選一張！',
        },
        {
          id: 'r3-correct',
          text: '遇到並列介紹多國文化的課文，用「國家 × 日期 × 活動 × 祝福意義」表格拆解，就能清楚比較異同。',
          isCorrect: true,
          wrongHint: '',
        },
      ],
      teacherSummary:
        '遇到並列介紹多國文化的課文，用「國家 × 日期 × 活動 × 祝福意義」表格拆解，就能清楚比較異同。',
      speakingMission:
        '不看螢幕，在 30 秒內用「國家 × 日期 × 活動 × 祝福意義」幫爸媽比較台灣 4 月 4 日和日本 5 月 5 日兒童節，再說出它們有哪個溫暖的相同點！',
      parentCheckPoint:
        '孩子能說出用「國家、日期、活動、祝福意義」表格比較異同，並舉出台灣與日本兒童節對照即過關。',
      parentCheckKeywords: ['表格拆解比較', '日期活動與寓意', '異中求同的祝福'],
    },
    {
      id: 'feyn_g4s2_mandarin_l6',
      semesterId: 'g4s2',
      order: 22,
      subject: 'mandarin',
      subjectLabel: '國語',
      unitTag: 'L6 阿公的祕密',
      title: '沒說出口的心意怎麼讀出來？',
      teaser: '從小物件與細微動作，推論人物真感情！',
      theme: 'violet',
      scenarioPrompt:
        '星狐讀完《阿公的祕密》，看到阿公總說「時候未到」、後來帶大家賞油桐花並磨客家擂茶，寫下 3 句筆記：',
      foxIntroLine: '阿公從頭到尾都沒親口大喊「我很愛大家」，那物件和動作應該看不出阿公的心情吧？',
      statements: [
        {
          id: 's1-true-wait',
          text: '阿公一再說「時候未到」，其實是細心等待四、五月油桐花盛開，想給家人最美的山林驚喜。',
          isMisconception: false,
          wrongHint:
            '這句讀懂了阿公藏在「時候未到」背後的溫柔心思喔！再去找出只看表面對話的那一句！',
        },
        {
          id: 's2-misconception',
          text: '讀記敘文只能看角色表面說了什麼話，反覆出現的小物件和細微動作只是裝飾，藏不了阿公的體貼與珍惜。',
          isMisconception: true,
          wrongHint: '',
        },
        {
          id: 's3-true-tea',
          text: '阿公用心準備陶缽、茶葉、花生與芝麻，邀全家一起磨客家擂茶，展現他珍惜相聚的體貼。',
          isMisconception: false,
          wrongHint:
            '這句正是「由物見人」的好示範喔！從準備擂茶的具體舉動就能感受到親情，再找想歪的那一句！',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-dialogue-only',
          text: '只要故事角色沒有親口說出「我很愛你」，就代表他對家人沒有特別的心意或情感。',
          isCorrect: false,
          wrongHint:
            '生活裡許多長輩不太會把愛掛在嘴邊，而是用具體行動默默付出喔！讀記敘文也要學著從細節找線索！',
        },
        {
          id: 'r2-correct',
          text: '讀記敘文要抓「反覆出現的小物件＋細微動作」，由物見人，從具體行動反推人物沒說出口的情感與心意。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r3-wrong-guess',
          text: '推論人物情感不需要看課文裡的物件或動作線索，憑自己的直覺隨便猜測最準確。',
          isCorrect: false,
          wrongHint:
            '有課文證據支撐的推論才站得住腳喔！把反覆出現的小物件和細微動作當線索，就能讀進人物心裡，再選一張！',
        },
      ],
      teacherSummary:
        '讀記敘文要抓「反覆出現的小物件＋細微動作」，從具體行動反推人物沒說出口的情感與心意。',
      speakingMission:
        '不看螢幕，在 30 秒內告訴爸媽怎麼從《阿公的祕密》裡的油桐花和客家擂茶讀出阿公的心意，再說一個爸媽平常「沒說出口卻讓你覺得很溫暖」的小動作！',
      parentCheckPoint:
        '孩子能說出透過「反覆出現的小物件＋細微動作（由物見人）」反推人物沒說出口的情感與心意即過關。',
      parentCheckKeywords: ['小物件與細微動作', '由物見人', '反推人物心意'],
    },
  ];
