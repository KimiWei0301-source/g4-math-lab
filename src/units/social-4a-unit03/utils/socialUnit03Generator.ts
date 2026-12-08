import {
  solveDistrictClues,
  STREET_HOUSE_PARTS,
  verifyMayorSpecInvariants,
  type DistrictClueRule,
  type MayorChallengeSpec,
  type StreetPartId,
  type TownDistrictCard,
} from '../../../utils/socialUnit03Engine';
import {
  composeCausalStage5DynamicRound,
  type CausalDominoQuestion,
  type CausalStage5PoolOptions,
  type CausalThinkingGameKind,
  type ClassicLogicSlot,
  type ContradictionCourtQuestion,
} from '../../../components/thinking';
import {
  generateSoc3CausalDomino,
  generateSoc3ContradictionCourt,
} from './socialUnit03ThinkingGenerators';

export type RngFn = () => number;

function pickOne<T>(items: readonly T[], rng: RngFn): T {
  return items[Math.floor(rng() * items.length)];
}

function shuffle<T>(items: readonly T[], rng: RngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ==================== 關卡 1：時空生活偵探（3-1 信仰與生活因果） ====================

export type Stage1Theme = 'indigenous' | 'han_livelihood' | 'temple_center';

export interface Stage1Option {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
}

export interface SocialStage1Task {
  id: string;
  theme: Stage1Theme;
  themeBadge: string;
  title: string;
  story: string;
  /** 答錯時才顯示的環境關鍵線索 */
  envClue: string;
  options: Stage1Option[];
  correctOptionId: string;
}

export interface SocialStage1Round {
  signature: string;
  tasks: SocialStage1Task[];
}

const INDIGENOUS_POOL: Omit<SocialStage1Task, 'theme' | 'themeBadge'>[] = [
  {
    id: 's1-ind-harvest',
    title: '時空檔案：山林與小米豐收之時',
    story: '早年台灣原住民族在山林與溪谷間耕作小米、採集與狩獵，每年收成前後部落族人會齊聚舉行歲時祭典，這背後最主要的生活意義是什麼？',
    envClue: '關鍵線索：生活高度依賴山林自然氣候與族人彼此合作，收成得來不易！',
    correctOptionId: 'ind-gratitude',
    options: [
      {
        id: 'ind-gratitude',
        text: '表達對大自然與祖靈庇佑的感謝，並凝聚部落族人的向心力',
        isCorrect: true,
        feedback: '推理完全正確！原住民族敬畏自然、感念祖靈守護，透過祭典感恩並傳承部落文化！',
      },
      {
        id: 'ind-showoff',
        text: '為了向其他部落炫耀誰家倉庫最大、賺最多錢',
        isCorrect: false,
        feedback: '不是為了炫耀財富喔！看看關鍵線索，早年農作收成與族人平安最需要感恩誰呢？',
      },
      {
        id: 'ind-bored',
        text: '只是大家剛好沒事做，隨便找一天聚在一起玩遊戲',
        isCorrect: false,
        feedback: '歲時祭典對部落來說非常莊嚴重要，承載了對自然、祖靈的敬意與生活規範喔！',
      },
    ],
  },
  {
    id: 's1-ind-hunting',
    title: '時空檔案：進入山林前的敬畏心情',
    story: '許多原住民族部落在進入深山狩獵或開墾新田地前，會先遵守部落禁忌並向祖靈與自然祈福，這反映了哪一種生活態度？',
    envClue: '關鍵線索：山林資源有限且地形險峻，族人希望平安歸來並讓山林生生不息！',
    correctOptionId: 'ind-respect-nature',
    options: [
      {
        id: 'ind-respect-nature',
        text: '敬畏大自然與祖靈，祈求平安並懂得珍惜山林、不隨意濫捕',
        isCorrect: true,
        feedback: '答對了！原住民族透過對自然與祖靈的敬畏，同時守住了平安與自然資源永續！',
      },
      {
        id: 'ind-fear-nothing',
        text: '認為人類可以隨便砍伐所有樹木，不用在意自然環境',
        isCorrect: false,
        feedback: '正好相反喔！族人敬畏自然與祖靈，反而更重視與山林和平共處、不浪費資源！',
      },
      {
        id: 'ind-build-mall',
        text: '打算把整個森林砍光改建成大型百貨公司',
        isCorrect: false,
        feedback: '早年部落仰賴山林生活，敬畏與保護山林才是他們最重要的生活智慧喔！',
      },
    ],
  },
];

const HAN_LIVELIHOOD_POOL: Omit<SocialStage1Task, 'theme' | 'themeBadge'>[] = [
  {
    id: 's1-han-sea',
    title: '時空檔案：風浪險惡的出海與渡海',
    story: '早年沒有衛星氣象預報，靠海捕魚或渡海來台的先民出海時常遇到狂風大浪，於是沿海聚落常見祭拜媽祖等海神，這說明了什麼因果關係？',
    envClue: '關鍵線索：先民面對「海上風浪危險、缺少氣象預報」的真實生活考驗！',
    correctOptionId: 'han-sea-safe',
    options: [
      {
        id: 'han-sea-safe',
        text: '面對險惡海象需要心靈寄託，祈求媽祖庇佑出海與航行平安',
        isCorrect: true,
        feedback: '沒錯！因為先民常面臨渡海與捕魚風險，沿海地區特別盛行祈求航行平安的信仰！',
      },
      {
        id: 'han-sea-swim',
        text: '先民純粹因為喜歡在海邊蓋大房子看夕陽',
        isCorrect: false,
        feedback: '想想看當時沒有氣象預報，漁民與渡海先民出海時最牽掛的是什麼事呢？',
      },
      {
        id: 'han-sea-exam',
        text: '海邊漁民主要是為了祈求考上狀元才拜媽祖',
        isCorrect: false,
        feedback: '仔細讀情境中的「狂風大浪、出海捕魚」線索，這對應的是航海平安的需求喔！',
      },
    ],
  },
  {
    id: 's1-han-farm',
    title: '時空檔案：田頭田尾的守護身影',
    story: '早期家鄉農村到處都看得到小小的土地公廟，農民在春耕、秋收時總會準備農產前往感謝，這和哪一種生活需求最有關聯？',
    envClue: '關鍵線索：農民看天吃飯，最希望風調雨順、稻穀豐收與守護田地家園！',
    correctOptionId: 'han-farm-harvest',
    options: [
      {
        id: 'han-farm-harvest',
        text: '農耕生活看天吃飯，祈求土地公保佑田地平安、五穀豐收',
        isCorrect: true,
        feedback: '太準確了！農民最盼望風調雨順與農作豐收，因此田邊常見守護鄉里的土地公廟！',
      },
      {
        id: 'han-farm-airplane',
        text: '早年農民想祈求飛機準時起飛不要延誤',
        isCorrect: false,
        feedback: '早年還沒有飛機喔！回到農村「春耕、秋收」的生活場景想想看！',
      },
      {
        id: 'han-farm-internet',
        text: '主要是為了讓農田裡的手機網路訊號變強',
        isCorrect: false,
        feedback: '早年沒有網路喔！想想農民種田最希望老天與土地賜予什麼呢？',
      },
    ],
  },
  {
    id: 's1-han-health',
    title: '時空檔案：醫療不便年代的求醫祈願',
    story: '過去家鄉缺乏現代醫院與西藥，遇到傳染病或身體不適時常讓人憂心，因此許多地方興建祭祀保生大帝等醫神的廟宇，原因為何？',
    envClue: '關鍵線索：早年「醫療資源不足、生病時難以治癒」的生活難題！',
    correctOptionId: 'han-health-cure',
    options: [
      {
        id: 'han-health-cure',
        text: '早年醫療資源匱乏，居民透過信仰祈求遠離瘟疫、家人身體健康',
        isCorrect: true,
        feedback: '答對了！因為早年看病不易，人們把對健康的盼望寄託在醫神信仰中！',
      },
      {
        id: 'han-health-sports',
        text: '為了舉辦百米賽跑比賽才蓋這座廟',
        isCorrect: false,
        feedback: '再讀一次「缺乏現代醫院、遇到傳染病」這句線索，居民當時最需要什麼？',
      },
      {
        id: 'han-health-trade',
        text: '因為當地人都改行去開海運船公司了',
        isCorrect: false,
        feedback: '題目提到的是「醫療不便、身體不適」，對應的是祈求健康平安喔！',
      },
    ],
  },
  {
    id: 's1-han-study',
    title: '時空檔案：書聲朗朗的求學期盼',
    story: '從前讀書考試並不容易，許多家鄉設有祭祀文昌帝君的祠廟或殿堂，學子考前常帶著蔥和芹菜來參拜，這反映了哪種生活期盼？',
    envClue: '關鍵線索：「讀書考試」加上諧音祝福（蔥＝聰明、芹＝勤勞）！',
    correctOptionId: 'han-study-wisdom',
    options: [
      {
        id: 'han-study-wisdom',
        text: '勉勵自己勤奮向學、保持靜心，祈求求學與考試順利',
        isCorrect: true,
        feedback: '推理成功！帶著蔥和芹菜不只是祈福，更提醒自己要聰明思考、勤勞讀書！',
      },
      {
        id: 'han-study-skip',
        text: '只要拜過就完全不用看書寫功課也能考滿分',
        isCorrect: false,
        feedback: '信仰是給心靈加油打氣，芹菜正是提醒自己要「勤勞用功」喔！',
      },
      {
        id: 'han-study-fish',
        text: '主要是漁民為了祈求撈到更多大魚才去拜文昌帝君',
        isCorrect: false,
        feedback: '看看「學子考前、書聲朗朗」的線索，這和求學讀書最相關喔！',
      },
    ],
  },
];

const TEMPLE_CENTER_POOL: Omit<SocialStage1Task, 'theme' | 'themeBadge'>[] = [
  {
    id: 's1-temple-hub',
    title: '時空檔案：熱鬧滾滾的早年廟口廣場',
    story: '穿越回到 100 年前的家鄉大廟前，除了點香祈福的人，廣場上竟然還擺滿菜攤、鄉親聚著討論修水圳，晚上還有歌仔戲台！這說明早年廟宇還扮演什麼角色？',
    envClue: '關鍵線索：菜攤交易、討論水圳公事、看戲娛樂全部都在廟口發生！',
    correctOptionId: 'temple-community-center',
    options: [
      {
        id: 'temple-community-center',
        text: '是聚落的公共活動中心，兼具市集買賣、鄉親議事與看戲交流功能',
        isCorrect: true,
        feedback: '完全正確！早年廟宇不只是信仰中心，更是連結整座聚落生活與情感的大客廳！',
      },
      {
        id: 'temple-silent-only',
        text: '早年廟口完全禁止講話、交易或看戲，只能安靜走過',
        isCorrect: false,
        feedback: '看看時空檔案裡的畫面：廟口有菜攤、討論公事和歌仔戲，非常熱鬧喔！',
      },
      {
        id: 'temple-private-house',
        text: '只屬於單一有錢人家的私人後花園，鄰居都不能靠近',
        isCorrect: false,
        feedback: '廟口是全村鄉親共同參與、彼此交流的開放公共空間喔！',
      },
    ],
  },
  {
    id: 's1-temple-news',
    title: '時空檔案：沒有手機的年代，消息怎麼傳？',
    story: '以前家鄉沒有電視和網路，每當村裡要宣布重要大事、籌辦慶典或迎神藝陣練習時，大家都會相約到廟前廣場集合，原因最有可能是？',
    envClue: '關鍵線索：廟前廣場空間寬敞，又是居民平常最常經過與聚集的地方！',
    correctOptionId: 'temple-gather-spot',
    options: [
      {
        id: 'temple-gather-spot',
        text: '廟口交通方便、廣場寬敞，是鄉親聯絡感情與傳遞公共消息的中心',
        isCorrect: true,
        feedback: '推理得真棒！早年廟宇凝聚了地方人潮，自然成為傳遞消息與共同議事的核心！',
      },
      {
        id: 'temple-wifi',
        text: '因為 100 年前只有廟裡裝了免費高速無線網路',
        isCorrect: false,
        feedback: '題目已經說以前沒有網路喔！想想實體空間中哪裡最方便大家見面集合？',
      },
      {
        id: 'temple-hidden',
        text: '因為廟蓋在完全沒人找得到的深山洞穴裡',
        isCorrect: false,
        feedback: '廟宇通常位在聚落中心或交通要衝，大家才方便一起聚集喔！',
      },
    ],
  },
];

export function generateSocialStage1Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialStage1Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const tInd = pickOne(INDIGENOUS_POOL, rng);
    const tHan = pickOne(HAN_LIVELIHOOD_POOL, rng);
    const tTemple = pickOne(TEMPLE_CENTER_POOL, rng);

    const sig = `${tInd.id}|${tHan.id}|${tTemple.id}`;
    if (sig === previousSignature && attempt < 20) continue;

    const tasks: SocialStage1Task[] = [
      { ...tInd, theme: 'indigenous', themeBadge: '原住民族文化', options: shuffle(tInd.options, rng) },
      { ...tHan, theme: 'han_livelihood', themeBadge: '先民生活因果', options: shuffle(tHan.options, rng) },
      { ...tTemple, theme: 'temple_center', themeBadge: '早年廟口功能', options: shuffle(tTemple.options, rng) },
    ];

    return { signature: sig, tasks };
  }

  return generateSocialStage1Round(rng);
}

// ==================== 關卡 2：環保與多元信仰顧問（3-1 現代轉變與尊重） ====================

export interface Stage2AdvisorOption {
  id: string;
  text: string;
  isBest: boolean;
  airScore: number; // 0..100 越高空氣越清淨
  harmonyScore: number; // 0..100 越高社區越和諧
  outcomeText: string;
}

export interface SocialStage2Task {
  id: string;
  category: 'eco_worship' | 'multi_respect' | 'sustainable_balance';
  title: string;
  story: string;
  options: Stage2AdvisorOption[];
  bestOptionId: string;
}

export interface SocialStage2Round {
  signature: string;
  tasks: SocialStage2Task[];
}

const ECO_WORSHIP_POOL: Omit<SocialStage2Task, 'category'>[] = [
  {
    id: 's2-eco-rice',
    title: '社區顧問案：中元與年節祭拜煙霧太濃',
    story: '廟會祭拜時焚燒大量紙錢和整把線香，讓附近阿公阿嬤和小朋友一直咳嗽。身為環保顧問，你建議廟方採取哪種新做法？',
    bestOptionId: 'eco-rice-incense',
    options: [
      {
        id: 'eco-rice-incense',
        text: '推廣「減香、雙手合十」並改用「以米代金」，把平安米分享給需要幫助的家庭',
        isBest: true,
        airScore: 94,
        harmonyScore: 96,
        outcomeText: '太棒了！心誠則靈又減少濃煙空汙，平安米還能助人，社區空氣與和諧度都衝上高分！',
      },
      {
        id: 'eco-more-paper',
        text: '紙錢要燒得比去年多三倍，煙越大代表越熱鬧',
        isBest: false,
        airScore: 18,
        harmonyScore: 45,
        outcomeText: '濃煙瀰漫整個社區，空氣品質大幅下降，長輩和孩子都覺得好嗆喔！',
      },
      {
        id: 'eco-ban-all',
        text: '直接把百年廟宇關門禁止大家再走進來祈福',
        isBest: false,
        airScore: 80,
        harmonyScore: 25,
        outcomeText: '雖然沒煙了，但完全忽略鄉親的情感與文化傳承，大家覺得很失落，社區和諧度下降了！',
      },
    ],
  },
  {
    id: 's2-eco-firecracker',
    title: '社區顧問案：深夜遶境鞭炮震耳欲聾',
    story: '廟會繞境沿路燃放大量傳統鞭炮，不只滿地紙屑煙霧，晚上還吵得鄰居和嬰兒睡不著。哪一種改良方案最能兼顧傳統熱鬧與社區安寧？',
    bestOptionId: 'eco-sound-daytime',
    options: [
      {
        id: 'eco-sound-daytime',
        text: '白天改用「環保電子鞭炮音效」與傳統鼓陣，晚上十點後降低音量並隨手清理街道',
        isBest: true,
        airScore: 92,
        harmonyScore: 95,
        outcomeText: '好聰明！保有熱鬧慶典氛圍，又顧到空氣清淨、減少噪音與環境整潔！',
      },
      {
        id: 'eco-midnight-boom',
        text: '半夜十二點繼續猛放超大串鞭炮，吵醒全鎮才夠氣派',
        isBest: false,
        airScore: 22,
        harmonyScore: 20,
        outcomeText: '深夜巨響加上刺鼻煙味，讓許多要上班上學的鄰居無法休息喔！',
      },
      {
        id: 'eco-leave-trash',
        text: '鞭炮照放兩倍，放完後的滿地砲屑全部留給風吹走',
        isBest: false,
        airScore: 25,
        harmonyScore: 28,
        outcomeText: '煙霧與滿地垃圾造成嚴重環境負擔，清潔人員和鄰居都很困擾！',
      },
    ],
  },
];

const MULTI_RESPECT_POOL: Omit<SocialStage2Task, 'category'>[] = [
  {
    id: 's2-multi-diet',
    title: '多元共融案：班級同樂會的餐點準備',
    story: '班上新轉來一位信仰伊斯蘭教的同學（不吃豬肉），也有兩位家庭吃素的佛教同學。規劃園遊會同樂餐點時，怎麼安排最體貼尊重？',
    bestOptionId: 'multi-inclusive-menu',
    options: [
      {
        id: 'multi-inclusive-menu',
        text: '事先了解大家的飲食禁忌，準備標示清楚的蔬食與清真友善餐點，讓每個人都能開心享用',
        isBest: true,
        airScore: 90,
        harmonyScore: 98,
        outcomeText: '好溫暖！用心了解並尊重不同宗教的飲食習慣，每個人都感受到被接納與重視！',
      },
      {
        id: 'multi-only-pork',
        text: '全部只訂豬肉便當，叫他們把肉挑掉勉強吃就好',
        isBest: false,
        airScore: 85,
        harmonyScore: 22,
        outcomeText: '這樣沒有尊重同學的宗教飲食禁忌，會讓同學覺得被排擠、很不舒服喔！',
      },
      {
        id: 'multi-tease',
        text: '在大家面前笑同學「為什麼這個不能吃，好麻煩喔」',
        isBest: false,
        airScore: 85,
        harmonyScore: 15,
        outcomeText: '嘲笑別人的信仰習慣非常傷人，不同文化都值得平等尊重喔！',
      },
    ],
  },
  {
    id: 's2-multi-church',
    title: '多元共融案：受邀參觀教堂與清真寺',
    story: '學校安排走訪家鄉裡的天主教堂、基督教會與清真寺，認識不同族群的信仰建築。參觀時哪一種表現最符合多元尊重精神？',
    bestOptionId: 'multi-polite-visit',
    options: [
      {
        id: 'multi-polite-visit',
        text: '保持安靜禮貌、遵守該場所的服裝或脫鞋規定，專心聆聽導覽了解文化故事',
        isBest: true,
        airScore: 92,
        harmonyScore: 97,
        outcomeText: '滿分表現！欣賞不同信仰建築之美並遵守禮儀，是最棒的小小公民！',
      },
      {
        id: 'multi-loud-run',
        text: '反正這不是我家的信仰，在裡面大聲喧嘩奔跑沒關係',
        isBest: false,
        airScore: 85,
        harmonyScore: 18,
        outcomeText: '不論是不是自己的信仰，進入任何宗教場所都要保持安靜與基本尊重喔！',
      },
      {
        id: 'multi-argue',
        text: '當場大聲爭辯說只有自己家的信仰才是對的',
        isBest: false,
        airScore: 85,
        harmonyScore: 20,
        outcomeText: '每個宗教都有勸人向善的價值，彼此尊重、和平共處才是最重要的！',
      },
    ],
  },
];

const SUSTAINABLE_BALANCE_POOL: Omit<SocialStage2Task, 'category'>[] = [
  {
    id: 's2-bal-charity',
    title: '永續信仰案：把祈福化為具體愛心',
    story: '廟宇管理委員會想讓傳統祈福活動更環保、又能幫助家鄉弱勢長輩，哪一個方案最能同時保存誠心與永續精神？',
    bestOptionId: 'bal-merit-donation',
    options: [
      {
        id: 'bal-merit-donation',
        text: '推動「以功代金」，把買金紙的部分費用捐作公益物資，並提供一柱清香或雙手合十參拜',
        isBest: true,
        airScore: 96,
        harmonyScore: 96,
        outcomeText: '完美平衡！減少焚燒汙染又能幫助鄉親，傳統善心以更現代永續的方式延續下來！',
      },
      {
        id: 'bal-plastic-flowers',
        text: '改燒大量塑膠袋和保麗龍當作供品',
        isBest: false,
        airScore: 10,
        harmonyScore: 25,
        outcomeText: '焚燒塑膠會產生劇毒黑煙，嚴重傷害居民健康與環境喔！',
      },
      {
        id: 'bal-ignore-air',
        text: '完全不顧空氣汙染，鼓勵大家買越高越大的金紙塔來比拚',
        isBest: false,
        airScore: 20,
        harmonyScore: 40,
        outcomeText: '誠心不是靠金紙堆多高來比拚的，減少空汙大家才能健康生活喔！',
      },
    ],
  },
  {
    id: 's2-bal-cleanup',
    title: '永續信仰案：原漢文化交流市集',
    story: '家鄉週末舉辦「多元信仰與部落文化交流日」，現場有美食攤位與手作體驗，怎麼規劃最能兼顧文化傳承與愛護環境？',
    bestOptionId: 'bal-reusable-respect',
    options: [
      {
        id: 'bal-reusable-respect',
        text: '邀請各族群長輩親自講解文化故事，現場提供環保餐具租借並做好垃圾分類',
        isBest: true,
        airScore: 95,
        harmonyScore: 98,
        outcomeText: '太棒了！由文化主人親自說故事展現尊重，搭配環保餐具更讓環境乾淨無負擔！',
      },
      {
        id: 'bal-single-use',
        text: '全部用完即丟免洗餐具，活動結束再把垃圾直接堆在河邊',
        isBest: false,
        airScore: 30,
        harmonyScore: 30,
        outcomeText: '大量垃圾堆在河邊會汙染家鄉河川，大家應該共同愛護土地！',
      },
      {
        id: 'bal-mock-costume',
        text: '不用先問過部落長輩，隨便亂改傳統服飾拿來搞笑表演',
        isBest: false,
        airScore: 80,
        harmonyScore: 18,
        outcomeText: '傳統服飾與祭儀都有莊嚴的文化意義，應該先了解並尊重原文化內涵喔！',
      },
    ],
  },
];

export function generateSocialStage2Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialStage2Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const tEco = pickOne(ECO_WORSHIP_POOL, rng);
    const tMulti = pickOne(MULTI_RESPECT_POOL, rng);
    const tBal = pickOne(SUSTAINABLE_BALANCE_POOL, rng);

    const sig = `${tEco.id}|${tMulti.id}|${tBal.id}`;
    if (sig === previousSignature && attempt < 20) continue;

    return {
      signature: sig,
      tasks: [
        { ...tEco, category: 'eco_worship', options: shuffle(tEco.options, rng) },
        { ...tMulti, category: 'multi_respect', options: shuffle(tMulti.options, rng) },
        { ...tBal, category: 'sustainable_balance', options: shuffle(tBal.options, rng) },
      ],
    };
  }

  return generateSocialStage2Round(rng);
}

// ==================== 關卡 3：老街選址與建築解剖室（3-2） ====================

export type MapSiteId = 'port' | 'temple' | 'crossroad';

export interface Stage3MapLocationTask {
  id: string;
  kind: 'map_location';
  focusSite: MapSiteId;
  title: string;
  story: string;
  options: { id: string; text: string; isCorrect: boolean; feedback: string }[];
  correctOptionId: string;
}

export interface Stage3AnatomyClickTask {
  id: string;
  kind: 'street_anatomy';
  title: string;
  story: string;
  targetPart: StreetPartId;
}

export type SocialStage3Task = Stage3MapLocationTask | Stage3AnatomyClickTask;

export interface SocialStage3Round {
  signature: string;
  tasks: SocialStage3Task[];
}

const MAP_LOCATION_POOL: Omit<Stage3MapLocationTask, 'kind'>[] = [
  {
    id: 's3-map-port',
    focusSite: 'port',
    title: '古早地圖偵探：為什麼老街緊靠河港渡口？',
    story: '觀察這張 100 年前的家鄉地形交通圖！當年的老街沒有蓋在偏遠深山裡，而是緊緊沿著「河港渡口」發展起來，最主要的原因是什麼？',
    correctOptionId: 'map-port-trade',
    options: [
      {
        id: 'map-port-trade',
        text: '早年水運便利，商船靠岸上下貨物與旅客匯集，自然形成熱鬧商業街',
        isCorrect: true,
        feedback: '推理精準！以前陸路還沒開通公路時，船隻往來的港口就是人潮與貨物最集中的地方！',
      },
      {
        id: 'map-port-swim',
        text: '因為商店老闆每天中午都要跳進河裡游泳比賽',
        isCorrect: false,
        feedback: '看看地圖上往來港口的帆船與貨箱喔！這和貨物搬運與交易人潮最有關聯！',
      },
      {
        id: 'map-port-quiet',
        text: '因為河港邊完全沒有人經過，最適合藏起來不做生意',
        isCorrect: false,
        feedback: '開商店最需要人潮與交通便利，河港反而是當年最熱鬧的進出門戶喔！',
      },
    ],
  },
  {
    id: 's3-map-temple',
    focusSite: 'temple',
    title: '古早地圖偵探：為什麼老街在廟口旁興起？',
    story: '看看古早地圖中央的「廟口廣場」，周圍開滿了米行、布莊、茶館和餅鋪！為什麼老街常常從大廟前面向外延伸？',
    correctOptionId: 'map-temple-crowd',
    options: [
      {
        id: 'map-temple-crowd',
        text: '廟口是香客參拜、鄉親聚會和看戲的人潮中心，攤商聚集久了就成了老街',
        isCorrect: true,
        feedback: '完全正確！有人潮就有商機，廟口人來人往自然帶動周圍店鋪林立成街！',
      },
      {
        id: 'map-temple-free-rent',
        text: '因為蓋在偏遠懸崖上比較容易迷路',
        isCorrect: false,
        feedback: '想想看廟口為什麼總是擠滿人，這對開商店有什麼幫助呢？',
      },
      {
        id: 'map-temple-no-road',
        text: '因為廟口附近完全沒有道路能通往其他村莊',
        isCorrect: false,
        feedback: '看地圖上的道路線喔！廟口剛好連結了各聚落的往來人潮！',
      },
    ],
  },
  {
    id: 's3-map-crossroad',
    focusSite: 'crossroad',
    title: '古早地圖偵探：交通要道交會處的老街',
    story: '地圖右側有兩條通往鄰近鄉鎮的重要陸路交會，許多客棧、打鐵鋪與雜貨店都選在這裡開店形成老街，背後原因是什麼？',
    correctOptionId: 'map-cross-travel',
    options: [
      {
        id: 'map-cross-travel',
        text: '往來商隊與旅人必經交通要道，需要歇腳、買賣物資與補充用品',
        isCorrect: true,
        feedback: '抓到關鍵了！交通要道交會處匯集各地旅人與貨物，最容易發展出繁榮街市！',
      },
      {
        id: 'map-cross-no-sun',
        text: '因為只有交通要道才看得到太陽升起',
        isCorrect: false,
        feedback: '再看看地圖上交會的兩條大路，想想路過的人們在這裡會需要什麼服務呢？',
      },
      {
        id: 'map-cross-hide',
        text: '因為大家不想讓外地旅客買到家鄉特產',
        isCorrect: false,
        feedback: '相反喔！開店在交通要道正是為了讓各地旅客都能方便地交易採買！',
      },
    ],
  },
];

const ANATOMY_SCENARIOS: { id: string; targetPart: StreetPartId; title: string; story: string }[] = [
  {
    id: 's3-ana-arcade',
    targetPart: 'arcade',
    title: '建築解剖任務：午後雷陣雨與烈日怎麼逛街？',
    story: '台灣夏天太陽好毒、午後又常下西北雨！請「直接在下方街屋剖面圖上點擊」能讓行人遮陽避雨、一路順暢逛街的構造！',
  },
  {
    id: 's3-ana-archway',
    targetPart: 'archway',
    title: '建築解剖任務：哪裡展現百年商號的氣派門面？',
    story: '老店老闆想把自家商號字樣和精細花草雕刻秀在屋頂最顯眼處，讓街上路人遠遠就認出來！請在街屋剖面圖上點擊該構造！',
  },
  {
    id: 's3-ana-front',
    targetPart: 'front_shop',
    title: '建築解剖任務：擺放貨架迎接街上客人的地方',
    story: '熱鬧老街的臨街地段寸土寸金，老闆利用較窄的面寬臨街開店、方便客人進門買貨！請在街屋剖面圖上點擊這個做生意的空間！',
  },
  {
    id: 's3-ana-back',
    targetPart: 'back_home',
    title: '建築解剖任務：鬧中取靜讓全家人休息起居',
    story: '馬路前面叫賣聲好熱鬧，老闆一家人晚上需要離街道遠一點、安靜休息與堆放存貨的空間！請在街屋剖面圖上點擊這個區域！',
  },
];

export function generateSocialStage3Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialStage3Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const mapRaw = pickOne(MAP_LOCATION_POOL, rng);
    const pickedAnatomy = shuffle(ANATOMY_SCENARIOS, rng).slice(0, 2);

    const sig = `${mapRaw.id}|${pickedAnatomy.map((a) => a.targetPart).join(',')}`;
    if (sig === previousSignature && attempt < 20) continue;

    // 確認目標構造皆存在於 STREET_HOUSE_PARTS
    for (const a of pickedAnatomy) {
      if (!STREET_HOUSE_PARTS[a.targetPart]) {
        throw new Error(`未知街屋構造：${a.targetPart}`);
      }
    }

    return {
      signature: sig,
      tasks: [
        { ...mapRaw, kind: 'map_location', options: shuffle(mapRaw.options, rng) },
        { ...pickedAnatomy[0], kind: 'street_anatomy' },
        { ...pickedAnatomy[1], kind: 'street_anatomy' },
      ],
    };
  }

  return generateSocialStage3Round(rng);
}

// ==================== 關卡 4：老街時光變遷檔案（3-2 沒落與活化） ====================

export interface EraShopRecord {
  eraLabel: string;
  shops: string[];
  crowdNote: string;
}

export interface SocialStage4Task {
  id: string;
  focus: 'era_compare' | 'decline_cause' | 'revival_action';
  title: string;
  story: string;
  archive: EraShopRecord[];
  options: { id: string; text: string; isCorrect: boolean; feedback: string }[];
  correctOptionId: string;
}

export interface SocialStage4Round {
  signature: string;
  tasks: SocialStage4Task[];
}

const ARCHIVE_PORT_TOWN: EraShopRecord[] = [
  {
    eraLabel: '100 年前（繁盛期）',
    shops: ['船運米行', '手工打鐵鋪', '南北雜貨店', '茶葉行'],
    crowdNote: '河港帆船密集靠岸，人聲鼎沸',
  },
  {
    eraLabel: '30 年前（沒落期）',
    shops: ['半數拉下鐵門', '只剩 1 間老雜貨店'],
    crowdNote: '河道泥沙淤積船進不來、新公路改建到鎮外',
  },
  {
    eraLabel: '現代（活化再生）',
    shops: ['老米倉故事館', '藍染手作工坊', '在地茶飲小鋪'],
    crowdNote: '保留紅磚街屋並舉辦文化走讀，週末湧入親子旅客',
  },
];

const ARCHIVE_RAIL_TOWN: EraShopRecord[] = [
  {
    eraLabel: '100 年前（繁盛期）',
    shops: ['布莊裁縫店', '傳統漢餅鋪', '農具竹編行', '中藥房'],
    crowdNote: '位居早年主要道路交會處，各村居民必來採買',
  },
  {
    eraLabel: '30 年前（沒落期）',
    shops: ['空屋閒置增加', '年輕人外出工作'],
    crowdNote: '高速公路繞開舊街、鎮外大型賣場興起',
  },
  {
    eraLabel: '現代（活化再生）',
    shops: ['百年餅藝體驗館', '老藥房文創咖啡', '街角歷史照片牆'],
    crowdNote: '修繕牌樓騎樓並結合在地美食體驗，重現溫暖人潮',
  },
];

const ERA_COMPARE_POOL: Omit<SocialStage4Task, 'focus' | 'archive'>[] = [
  {
    id: 's4-era-shift',
    title: '檔案對照：百年店鋪有什麼轉變？',
    story: '對比上方檔案表的「100 年前」與「現代」，老街上的店鋪從日常生活必需品轉變成什麼樣的特色空間？',
    correctOptionId: 'era-to-culture',
    options: [
      {
        id: 'era-to-culture',
        text: '從過去供應民生農具與日用品，轉型為結合歷史故事、手作體驗與在地特色的觀光文化街',
        isCorrect: true,
        feedback: '觀察超敏銳！老街保留建築靈魂，同時隨著現代生活需求轉型出新魅力！',
      },
      {
        id: 'era-to-factory',
        text: '現代老街已經全部改建成冒黑煙的重工業煉鋼廠',
        isCorrect: false,
        feedback: '再看看檔案表最右欄「現代（活化再生）」裡的店鋪名稱喔！',
      },
      {
        id: 'era-no-change',
        text: '100 年來到現在每一間店完全沒變過，也沒有沒落過',
        isCorrect: false,
        feedback: '對照三個欄位的紀錄，老街其實經歷了繁盛、沒落與轉型活化的過程喔！',
      },
    ],
  },
];

const DECLINE_CAUSE_POOL: Omit<SocialStage4Task, 'focus' | 'archive'>[] = [
  {
    id: 's4-dec-transport',
    title: '檔案追蹤：30 年前老街為何逐漸沒落？',
    story: '翻開「30 年前（沒落期）」的檔案紀錄，最主要讓原本繁榮的老街人潮散去的原因是什麼？',
    correctOptionId: 'dec-env-change',
    options: [
      {
        id: 'dec-env-change',
        text: '港口淤積、新公路改道或大型賣場興起等交通與環境變遷，加上人口外移',
        isCorrect: true,
        feedback: '推理滿分！交通路線改變與商業型態轉移，是許多台灣老街一度沒落的真正主因！',
      },
      {
        id: 'dec-bad-food',
        text: '全街老闆同時把招牌拆掉、故意把食物煮得很難吃',
        isCorrect: false,
        feedback: '回頭看檔案表「30 年前」那欄寫的環境與交通變化線索喔！',
      },
      {
        id: 'dec-no-rain',
        text: '因為 30 年前剛好一整年都沒有下西北雨',
        isCorrect: false,
        feedback: '天氣晴朗並不會讓老街沒落，重點是交通與人潮去向改變了喔！',
      },
    ],
  },
  {
    id: 's4-dec-youth',
    title: '檔案追蹤：店門半數拉下的背後原因',
    story: '檔案中記錄 30 年前許多老屋閒置、半數店家關門，除了消費習慣移往外圍賣場，還跟哪個社會變化有關？',
    correctOptionId: 'dec-outflow',
    options: [
      {
        id: 'dec-outflow',
        text: '交通不再經過舊街，加上青壯年人口外移到大都市找工作，老手藝缺少接班人',
        isCorrect: true,
        feedback: '完全切中核心！交通轉移與人口外移讓老街失去活力，也更凸顯文化保存與活化的重要！',
      },
      {
        id: 'dec-too-wide',
        text: '因為老街馬路蓋得比高速公路寬十倍',
        isCorrect: false,
        feedback: '老街反而是狹窄適合步行的街道，新公路改道才把車潮帶走了喔！',
      },
      {
        id: 'dec-no-bricks',
        text: '因為全國突然禁止任何人使用紅磚頭',
        isCorrect: false,
        feedback: '不是紅磚被禁止喔，重新檢視檔案裡交通與人口的紀錄！',
      },
    ],
  },
];

const REVIVAL_ACTION_POOL: Omit<SocialStage4Task, 'focus' | 'archive'>[] = [
  {
    id: 's4-rev-story',
    title: '活化提案：如何讓老街重新閃亮又不失靈魂？',
    story: '如果居民想合作讓沒落的老街重新熱鬧起來，哪一種活化做法最能「兼顧歷史保存與在地活力」？',
    correctOptionId: 'rev-preserve-and-innovate',
    options: [
      {
        id: 'rev-preserve-and-innovate',
        text: '修繕百年牌樓與騎樓步道，把老屋改造成在地故事館、特色工藝體驗與友善步行空間',
        isCorrect: true,
        feedback: '太棒的活化點子！留住老建築與家鄉故事，又讓新世代願意走進來體驗！',
      },
      {
        id: 'rev-bulldoze',
        text: '把整排百年紅磚老屋全部怪手推平，改成毫無特色的水泥大停車場',
        isCorrect: false,
        feedback: '老屋拆掉就永遠回不來了！沒有歷史特色的老街也留不住旅客的心喔！',
      },
      {
        id: 'rev-generic-chain',
        text: '把老建築全用巨大塑膠看板遮住，只賣跟各地夜市一模一樣的商品',
        isCorrect: false,
        feedback: '遮住老街建築特色又缺少在地故事，會讓老街失去獨一無二的魅力喔！',
      },
    ],
  },
  {
    id: 's4-rev-walk',
    title: '活化提案：改善老街逛街體驗',
    story: '許多遊客反映老街雖然有漂亮的紅磚立面，但騎樓停滿機車、汽機車和行人搶道很不安全。哪種做法最有助於老街永續再生？',
    correctOptionId: 'rev-pedestrian',
    options: [
      {
        id: 'rev-pedestrian',
        text: '在老街外圍規劃停車空間，淨空騎樓並於假日實施行人徒步區與深度導覽',
        isCorrect: true,
        feedback: '超棒規劃！兼顧停車便利與老街安心步行，讓大家抬頭就能好好欣賞老建築！',
      },
      {
        id: 'rev-demolish-arcade',
        text: '把全部騎樓拆掉拓寬成六線道快車道',
        isCorrect: false,
        feedback: '拆掉騎樓會破壞老街風貌，車速變快反而更沒人敢慢慢逛街喔！',
      },
      {
        id: 'rev-close-forever',
        text: '把整條街用鐵絲網圍起來，永久禁止任何人進入',
        isCorrect: false,
        feedback: '活化是要讓文化在安全保護下被更多人看見與珍惜，而不是完全封閉喔！',
      },
    ],
  },
];

export function generateSocialStage4Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialStage4Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const archive = rng() < 0.5 ? ARCHIVE_PORT_TOWN : ARCHIVE_RAIL_TOWN;
    const t1 = pickOne(ERA_COMPARE_POOL, rng);
    const t2 = pickOne(DECLINE_CAUSE_POOL, rng);
    const t3 = pickOne(REVIVAL_ACTION_POOL, rng);

    const archiveKey = archive === ARCHIVE_PORT_TOWN ? 'port' : 'rail';
    const sig = `${archiveKey}|${t1.id}|${t2.id}|${t3.id}`;
    if (sig === previousSignature && attempt < 20) continue;

    return {
      signature: sig,
      tasks: [
        { ...t1, focus: 'era_compare', archive, options: shuffle(t1.options, rng) },
        { ...t2, focus: 'decline_cause', archive, options: shuffle(t2.options, rng) },
        { ...t3, focus: 'revival_action', archive, options: shuffle(t3.options, rng) },
      ],
    };
  }

  return generateSocialStage4Round(rng);
}

// ==================== 關卡 5：家鄉文化總監邏輯挑戰室 ====================

export type GuideMythKind =
  | 'arcade_decoration'
  | 'reduce_incense_ban'
  | 'decline_bad_food'
  | 'force_same_religion';

export interface Stage5GuideMythTask {
  id: string;
  kind: 'guide_myth';
  mythKind: GuideMythKind;
  title: string;
  guideClaim: string;
  expectedVerdict: 'correct' | 'wrong';
  reasons: { id: string; text: string; isCorrect: boolean }[];
  correctReasonId: string;
}

export interface Stage5MapEliminationTask {
  id: string;
  kind: 'map_elimination';
  title: string;
  story: string;
  districts: TownDistrictCard[];
  clues: DistrictClueRule[];
  correctDistrictId: string;
}

export interface Stage5OldStreetMayorTask {
  id: string;
  kind: 'oldstreet_mayor';
  title: string;
  story: string;
  spec: MayorChallengeSpec;
  validPlanCount: number;
}

export interface SocialStage5Round {
  signature: string;
  mythTask: Stage5GuideMythTask;
  eliminationTask: Stage5MapEliminationTask;
  mayorTask: Stage5OldStreetMayorTask;
}

const GUIDE_MYTH_BANK: Omit<Stage5GuideMythTask, 'kind'>[] = [
  {
    id: 'myth-arcade-decor',
    mythKind: 'arcade_decoration',
    title: '菜鳥導覽員抓錯偵探：騎樓只是好看？',
    guideClaim:
      '菜鳥導覽員說：「老街一樓的騎樓只是以前的人為了好看隨便多蓋的裝飾，跟台灣的天氣一點關係也沒有！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-arcade-weather',
    reasons: [
      {
        id: 'r-arcade-weather',
        text: '騎樓是為了因應台灣多雨又炎熱的氣候，讓行人與顧客能遮陽避雨安心逛街的生活智慧',
        isCorrect: true,
      },
      {
        id: 'r-arcade-parking',
        text: '騎樓原本是 100 年前用來停放大型遊覽車的車庫',
        isCorrect: false,
      },
      {
        id: 'r-arcade-snow',
        text: '台灣老街冬天每天下大雪，騎樓是為了堆雪人蓋的',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-reduce-incense',
    mythKind: 'reduce_incense_ban',
    title: '菜鳥導覽員抓錯偵探：減香就不能拜拜？',
    guideClaim:
      '菜鳥導覽員說：「現在廟宇推廣減香、少燒金紙，就代表以後大家不能再去廟裡誠心祈福拜拜了！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-heart-and-eco',
    reasons: [
      {
        id: 'r-heart-and-eco',
        text: '減香與以米代金是為了減少空氣汙染守護健康，大家一樣可以雙手合十、誠心參拜祈福',
        isCorrect: true,
      },
      {
        id: 'r-must-burn-more',
        text: '如果不燒三疊以上金紙，廟宇大門就會自動鎖起來',
        isCorrect: false,
      },
      {
        id: 'r-no-tradition',
        text: '現代社會已經不需要任何傳統信仰與文化活動了',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-decline-food',
    mythKind: 'decline_bad_food',
    title: '菜鳥導覽員抓錯偵探：老街沒落只因東西難吃？',
    guideClaim:
      '菜鳥導覽員說：「全台灣的老街之所以會在 30 年前沒落，原因全部都是因為街上每一家店突然把東西做得太難吃！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-transport-change',
    reasons: [
      {
        id: 'r-transport-change',
        text: '老街沒落主要是因為港口淤積、公路鐵路改道、大型賣場興起與人口外移等環境與交通變遷',
        isCorrect: true,
      },
      {
        id: 'r-no-customers-ever',
        text: '老街從 100 年前剛蓋好那天開始就從來沒有熱鬧過',
        isCorrect: false,
      },
      {
        id: 'r-only-weather',
        text: '是因為 30 年前每天吹大風把屋頂全都吹走了',
        isCorrect: false,
      },
    ],
  },
  {
    id: 'myth-force-religion',
    mythKind: 'force_same_religion',
    title: '菜鳥導覽員抓錯偵探：信仰不同該叫同學改信？',
    guideClaim:
      '菜鳥導覽員說：「班上如果有同學的宗教信仰跟我們不一樣，為了大家統一，我們應該一直勸他放棄原本信仰、改信跟我們一樣！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-equal-respect',
    reasons: [
      {
        id: 'r-equal-respect',
        text: '每個人都享有信仰自由，不同宗教都有珍貴文化，我們應該彼此了解並平等尊重',
        isCorrect: true,
      },
      {
        id: 'r-avoid-talk',
        text: '不用叫他改信，只要全班都不要跟不同信仰的同學講話就好',
        isCorrect: false,
      },
      {
        id: 'r-only-one-allowed',
        text: '台灣法律規定每個家鄉只能存在一種宗教建築',
        isCorrect: false,
      },
    ],
  },
];

const ELIMINATION_PRESETS: {
  id: string;
  story: string;
  districts: TownDistrictCard[];
  clues: DistrictClueRule[];
}[] = [
  {
    id: 'elim-port-craft',
    story: '時空檔案遺失了地名！先點「標記排除」淘汰不合線索的區域，找出唯一正確的目標老街！',
    districts: [
      {
        id: 'd-east-port',
        name: '東津河港老街',
        locationType: 'port',
        locationLabel: '緊鄰河港渡口',
        hasArcade: true,
        hasArchway: true,
        revivalFeature: 'craft_museum',
        featureLabel: '老倉庫改建工藝故事館',
      },
      {
        id: 'd-west-temple',
        name: '西門廟口老街',
        locationType: 'temple',
        locationLabel: '位在大廟廣場前',
        hasArcade: true,
        hasArchway: false,
        revivalFeature: 'local_food',
        featureLabel: '傳統米食與減香市集',
      },
      {
        id: 'd-north-cross',
        name: '北關大道老街',
        locationType: 'crossroad',
        locationLabel: '兩條陸路要道交會',
        hasArcade: false,
        hasArchway: true,
        revivalFeature: 'craft_museum',
        featureLabel: '木雕體驗工坊',
      },
      {
        id: 'd-south-hill',
        name: '南坡山腳聚落',
        locationType: 'hillside',
        locationLabel: '偏遠山腰農田區',
        hasArcade: false,
        hasArchway: false,
        revivalFeature: 'quiet_farm',
        featureLabel: '安靜果園無商店騎樓',
      },
    ],
    clues: [
      { text: '線索 1：這條老街有遮陽避雨的連通「騎樓」。', predicateKey: 'has_arcade' },
      { text: '線索 2：屋頂保留了氣派的百年雕飾「牌樓」。', predicateKey: 'has_archway' },
      { text: '線索 3：早年是靠船隻往來的「河港渡口」興起。', predicateKey: 'is_port' },
    ],
  },
  {
    id: 'elim-temple-food',
    story: '文化局要頒發「環保廟口模範獎」，請用排除法從 4 個家鄉區域中鎖定唯一得獎的老街！',
    districts: [
      {
        id: 'd-fucheng-temple',
        name: '福安廟口老街',
        locationType: 'temple',
        locationLabel: '大廟廣場周邊',
        hasArcade: true,
        hasArchway: true,
        revivalFeature: 'eco_fair',
        featureLabel: '推廣以米代金與環保市集',
      },
      {
        id: 'd-river-wharf',
        name: '新溪碼頭老街',
        locationType: 'port',
        locationLabel: '河運渡口旁',
        hasArcade: true,
        hasArchway: true,
        revivalFeature: 'local_food',
        featureLabel: '百年茶行與糕餅店',
      },
      {
        id: 'd-road-junction',
        name: '三叉路古道街',
        locationType: 'crossroad',
        locationLabel: '交通要道交會口',
        hasArcade: false,
        hasArchway: true,
        revivalFeature: 'eco_fair',
        featureLabel: '假日農夫市集（無騎樓）',
      },
      {
        id: 'd-pine-slope',
        name: '青松半山聚落',
        locationType: 'hillside',
        locationLabel: '山林梯田間',
        hasArcade: false,
        hasArchway: false,
        revivalFeature: 'quiet_farm',
        featureLabel: '部落農作園區',
      },
    ],
    clues: [
      { text: '線索 1：這裡保留了讓行人遮雨的「騎樓」。', predicateKey: 'has_arcade' },
      { text: '線索 2：現代轉型主打「環保市集與以米代金」。', predicateKey: 'is_eco_fair' },
    ],
  },
  {
    id: 'elim-crossroad-arch',
    story: '攝影師想拍一張特別的老街照片！根據以下線索淘汰不符區域，選出唯一符合的地點！',
    districts: [
      {
        id: 'd-shandi-cross',
        name: '驛站古道老街',
        locationType: 'crossroad',
        locationLabel: '南北交通要道交會',
        hasArcade: false,
        hasArchway: true,
        revivalFeature: 'craft_museum',
        featureLabel: '老旅社轉型故事館',
      },
      {
        id: 'd-port-brick',
        name: '古港紅磚老街',
        locationType: 'port',
        locationLabel: '河港碼頭邊',
        hasArcade: true,
        hasArchway: true,
        revivalFeature: 'craft_museum',
        featureLabel: '港邊工藝展覽館',
      },
      {
        id: 'd-temple-alley',
        name: '媽祖廟前老街',
        locationType: 'temple',
        locationLabel: '廟口廣場前',
        hasArcade: true,
        hasArchway: false,
        revivalFeature: 'local_food',
        featureLabel: '在地古早味小吃街',
      },
      {
        id: 'd-green-valley',
        name: '翠谷山腰聚落',
        locationType: 'hillside',
        locationLabel: '山谷茶園區',
        hasArcade: false,
        hasArchway: false,
        revivalFeature: 'quiet_farm',
        featureLabel: '茶園步道（無牌樓）',
      },
    ],
    clues: [
      { text: '線索 1：這條街保留了百年雕飾「牌樓」。', predicateKey: 'has_archway' },
      { text: '線索 2：這裡沒有連通的「騎樓」。', predicateKey: 'no_arcade' },
      { text: '線索 3：早年形成於「交通要道交會處」。', predicateKey: 'is_crossroad' },
    ],
  },
];

const MAYOR_SPECS: MayorChallengeSpec[] = [
  {
    id: 'mayor-anping-a',
    townName: '紅磚古港老街',
    budgetLimit: 10,
    minCultureScore: 11,
    minVitalityScore: 10,
    proposals: [
      {
        id: 'restore_archway',
        name: '修復百年牌樓與紅磚立面',
        shortDesc: '請匠師細心修補老牌樓雕飾',
        cost: 4,
        cultureScore: 6,
        vitalityScore: 3,
        isHeritageTrap: false,
      },
      {
        id: 'clear_arcade',
        name: '騎樓淨空遮雨人行步道',
        shortDesc: '移出違停機車，讓親子安心逛街',
        cost: 3,
        cultureScore: 3,
        vitalityScore: 5,
        isHeritageTrap: false,
      },
      {
        id: 'story_tour',
        name: '在地故事導覽與老店體驗',
        shortDesc: '培訓小導覽員說家鄉百年故事',
        cost: 3,
        cultureScore: 5,
        vitalityScore: 4,
        isHeritageTrap: false,
      },
      {
        id: 'eco_temple_fair',
        name: '減香環保廟口文化市集',
        shortDesc: '以米代金結合手作與在地農產',
        cost: 3,
        cultureScore: 4,
        vitalityScore: 6,
        isHeritageTrap: false,
      },
      {
        id: 'demolish_parking',
        name: '拆除百年老屋蓋大型停車場',
        shortDesc: '推平歷史街屋換取大量車位',
        cost: 2,
        cultureScore: 0,
        vitalityScore: 9,
        isHeritageTrap: true,
      },
    ],
  },
  {
    id: 'mayor-temple-b',
    townName: '和平廟口老街',
    budgetLimit: 11,
    minCultureScore: 12,
    minVitalityScore: 11,
    proposals: [
      {
        id: 'restore_archway',
        name: '修復百年牌樓與老商號',
        shortDesc: '保留洗石子山牆與木門窗',
        cost: 4,
        cultureScore: 6,
        vitalityScore: 4,
        isHeritageTrap: false,
      },
      {
        id: 'clear_arcade',
        name: '騎樓淨空遮雨步道',
        shortDesc: '串聯整條街的無障礙遮雨廊道',
        cost: 4,
        cultureScore: 4,
        vitalityScore: 5,
        isHeritageTrap: false,
      },
      {
        id: 'story_tour',
        name: '在地故事導覽與老屋故事館',
        shortDesc: '展示百年前老照片與產業文物',
        cost: 3,
        cultureScore: 5,
        vitalityScore: 4,
        isHeritageTrap: false,
      },
      {
        id: 'eco_temple_fair',
        name: '環保廟會與多元美食市集',
        shortDesc: '電子音效搭清真蔬食友善攤位',
        cost: 3,
        cultureScore: 4,
        vitalityScore: 6,
        isHeritageTrap: false,
      },
      {
        id: 'demolish_parking',
        name: '拆除老屋改建大型平面停車場',
        shortDesc: '拆除整排百年街屋只留車格',
        cost: 2,
        cultureScore: 0,
        vitalityScore: 10,
        isHeritageTrap: true,
      },
    ],
  },
  {
    id: 'mayor-cross-c',
    townName: '驛站茶香老街',
    budgetLimit: 9,
    minCultureScore: 10,
    minVitalityScore: 9,
    proposals: [
      {
        id: 'restore_archway',
        name: '修復百年牌樓與老茶行立面',
        shortDesc: '重現茶商街區經典建築風華',
        cost: 3,
        cultureScore: 5,
        vitalityScore: 3,
        isHeritageTrap: false,
      },
      {
        id: 'clear_arcade',
        name: '騎樓淨空友善步行計畫',
        shortDesc: '讓遊客雨天也能悠閒漫步品茶',
        cost: 3,
        cultureScore: 3,
        vitalityScore: 5,
        isHeritageTrap: false,
      },
      {
        id: 'story_tour',
        name: '在地故事導覽與製茶體驗',
        shortDesc: '邀請老茶師分享早年商道記憶',
        cost: 3,
        cultureScore: 5,
        vitalityScore: 4,
        isHeritageTrap: false,
      },
      {
        id: 'eco_temple_fair',
        name: '環保廟口假日文創市集',
        shortDesc: '減香祈福搭配環保餐具市集',
        cost: 3,
        cultureScore: 4,
        vitalityScore: 5,
        isHeritageTrap: false,
      },
      {
        id: 'demolish_parking',
        name: '拆除百年老屋蓋大型停車場',
        shortDesc: '將老茶行夷為平地改做停車場',
        cost: 1,
        cultureScore: 0,
        vitalityScore: 9,
        isHeritageTrap: true,
      },
    ],
  },
];

export function generateSocialStage5Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialStage5Round {
  for (let attempt = 0; attempt < 25; attempt++) {
    const mythRaw = pickOne(GUIDE_MYTH_BANK, rng);
    const mythTask: Stage5GuideMythTask = {
      ...mythRaw,
      kind: 'guide_myth',
      reasons: shuffle(mythRaw.reasons, rng),
    };

    const elimRaw = pickOne(ELIMINATION_PRESETS, rng);
    const shuffledDistricts = shuffle(elimRaw.districts, rng);
    const matched = solveDistrictClues(shuffledDistricts, elimRaw.clues);
    if (matched.length !== 1) {
      throw new Error(`排除法題組 ${elimRaw.id} 未能保證唯一解 (matches=${matched.length})`);
    }
    const eliminationTask: Stage5MapEliminationTask = {
      id: elimRaw.id,
      kind: 'map_elimination',
      title: '老街地圖線索推理（排除法）',
      story: elimRaw.story,
      districts: shuffledDistricts,
      clues: elimRaw.clues,
      correctDistrictId: matched[0].id,
    };

    const baseMayorSpec = pickOne(MAYOR_SPECS, rng);
    const shuffledSpec: MayorChallengeSpec = {
      ...baseMayorSpec,
      proposals: shuffle(baseMayorSpec.proposals, rng),
    };
    const inv = verifyMayorSpecInvariants(shuffledSpec);
    if (inv.validPlans.length < 3 || !inv.trapAlwaysFails || !inv.allPositiveExceedsBudget) {
      throw new Error(`小鎮長題組 ${baseMayorSpec.id} 未滿足多解與陷阱不變量`);
    }

    const mayorTask: Stage5OldStreetMayorTask = {
      id: `s5-mayor-${baseMayorSpec.id}`,
      kind: 'oldstreet_mayor',
      title: `老街復興小鎮長：${baseMayorSpec.townName}`,
      story: `鎮民大會總預算上限 ${baseMayorSpec.budgetLimit} 萬元，須同時達成「文化保存至少 ${baseMayorSpec.minCultureScore} 分」與「觀光活力至少 ${baseMayorSpec.minVitalityScore} 分」，且絕不可拆除歷史老屋！請自己算好再提交表決。`,
      spec: shuffledSpec,
      validPlanCount: inv.validPlans.length,
    };

    const sig = `${mythTask.id}|${eliminationTask.id}|${baseMayorSpec.id}`;
    if (sig === previousSignature && attempt < 20) continue;

    return {
      signature: sig,
      mythTask,
      eliminationTask,
      mayorTask,
    };
  }

  return generateSocialStage5Round(rng);
}

export type Soc3Stage5NewTask = ContradictionCourtQuestion | CausalDominoQuestion;
export type Soc3Stage5ClassicTask =
  | { kind: 'myth'; task: Stage5GuideMythTask }
  | { kind: 'elimination'; task: Stage5MapEliminationTask };

export interface Soc3Stage5DynamicRound {
  signature: string;
  newKind: CausalThinkingGameKind;
  classicSlot: ClassicLogicSlot;
  newTask: Soc3Stage5NewTask;
  classicTask: Soc3Stage5ClassicTask;
  mayorTask: Stage5OldStreetMayorTask;
}

/**
 * 社會 U3《家鄉的傳統信仰與老街》第 5 關「動態 5 選 3」輪替池出題器：
 * 1. 新思維題（矛盾法庭 ↔ 因果骨牌排序，相鄰輪次優先切換）
 * 2. 既有經典邏輯題（菜鳥導覽員抓錯偵探 或 老街地圖線索推理 隨機抽）
 * 3. 既有開放式多解老街復興小鎮長壓軸（100% 保留）
 */
export function generateSocialUnit03Stage5DynamicRound(
  rng: RngFn = Math.random,
  options: CausalStage5PoolOptions = {}
): Soc3Stage5DynamicRound {
  const [newTask, classicTask, mayorTask] = composeCausalStage5DynamicRound<
    ContradictionCourtQuestion,
    CausalDominoQuestion,
    { kind: 'myth'; task: Stage5GuideMythTask },
    { kind: 'elimination'; task: Stage5MapEliminationTask },
    Stage5OldStreetMayorTask
  >(
    rng,
    {
      buildContradictionCourt: () => generateSoc3ContradictionCourt(rng, options.prevSignatures),
      buildCausalDomino: () => generateSoc3CausalDomino(rng, options.prevSignatures),
      buildClassicRound: () => {
        const classic = generateSocialStage5Round(rng);
        return [
          { kind: 'myth', task: classic.mythTask },
          { kind: 'elimination', task: classic.eliminationTask },
          classic.mayorTask,
        ] as const;
      },
    },
    options
  );

  const classicSlot: ClassicLogicSlot =
    classicTask.kind === 'myth' ? 'detective' : 'reverse_or_elim';

  return {
    signature: `${newTask.signature}||${classicTask.task.id}||${mayorTask.id}`,
    newKind: newTask.kind,
    classicSlot,
    newTask,
    classicTask,
    mayorTask,
  };
}
