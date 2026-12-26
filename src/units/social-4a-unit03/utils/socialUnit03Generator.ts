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
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';

export type RngFn = () => number;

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
  {
    id: 's1-ind-sea-fish',
    title: '時空檔案：蘭嶼海濱的飛魚季節',
    story: '蘭嶼的達悟族人依循大海與洋流節奏生活，每年飛魚季來臨前會舉行莊嚴的招魚祭並遵守捕魚禁忌，這展現了什麼生活智慧？',
    envClue: '關鍵線索：只抓當季夠吃的魚、保護未成熟幼魚，讓海洋年年豐饒！',
    correctOptionId: 'ind-ocean-sustain',
    options: [
      {
        id: 'ind-ocean-sustain',
        text: '順應海洋季節並透過祭儀規範保護漁業資源，展現永續共存智慧',
        isCorrect: true,
        feedback: '滿分理解！達悟族透過祭典與禁忌保護飛魚生態，讓大自然生生不息！',
      },
      {
        id: 'ind-catch-all',
        text: '想趁飛魚季把海裡所有大小魚一次全部撈光',
        isCorrect: false,
        feedback: '相反喔！達悟族嚴格遵守季節與魚種禁忌，絕不過度濫捕！',
      },
      {
        id: 'ind-stop-ocean',
        text: '為了從此不再靠近大海、全部搬到內陸住',
        isCorrect: false,
        feedback: '飛魚祭正是達悟族與海洋深厚情感與生活連結的展現喔！',
      },
    ],
  },
  {
    id: 's1-ind-elders',
    title: '時空檔案：部落歌謠與口傳記憶',
    story: '在沒有文字紀錄的早年部落裡，長輩常在祭典與聚會中帶著年輕世代吟唱古調、講述祖先遷徙故事，這有什麼重要功能？',
    envClue: '關鍵線索：透過歌謠與祭儀把部落歷史、生活規範與祖靈教誨一代代傳下去！',
    correctOptionId: 'ind-pass-heritage',
    options: [
      {
        id: 'ind-pass-heritage',
        text: '傳承部落歷史記憶、祖先智慧與生活規範，讓文化延續不斷',
        isCorrect: true,
        feedback: '太棒了！祭典與歌謠不只是儀式，更是原住民族代代相傳的文化寶庫！',
      },
      {
        id: 'ind-forget-past',
        text: '為了讓年輕人忘記祖先過去住在哪些山谷',
        isCorrect: false,
        feedback: '剛好相反，長輩吟唱古調正是為了讓後代牢記家園與祖先故事！',
      },
      {
        id: 'ind-sell-tickets',
        text: '早年純粹為了跟外國電影公司談版權費',
        isCorrect: false,
        feedback: '想想早年沒有現代媒體時，歌謠和口傳故事對部落文化傳承有多重要！',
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
  {
    id: 's1-han-pioneer',
    title: '時空檔案：開墾山林與鄉土守護',
    story: '早年來自客庄或不同原鄉的先民移居丘陵開墾，開荒生活充滿未知與艱辛，因此興建三山國王廟或義民廟，這背後反映什麼心情？',
    envClue: '關鍵線索：異鄉拓墾艱難，先民需要凝聚同鄉情感與保衛家園的精神支柱！',
    correctOptionId: 'han-pioneer-guard',
    options: [
      {
        id: 'han-pioneer-guard',
        text: '祈求守護拓墾平安與家園安寧，同時凝聚同鄉鄉親互助的情感',
        isCorrect: true,
        feedback: '好深刻的理解！原鄉與鄉土守護神陪伴先民克服拓墾困難，也串起互助情誼！',
      },
      {
        id: 'han-pioneer-vacation',
        text: '純粹是為了興建豪華遊樂園收門票',
        isCorrect: false,
        feedback: '回頭看「開荒生活充滿艱辛」的線索，先民最需要的是平安與同鄉互相扶持喔！',
      },
      {
        id: 'han-pioneer-rocket',
        text: '為了幫當年剛發明的火箭祈求升空順利',
        isCorrect: false,
        feedback: '早年先民拓墾年代還沒有火箭喔，想想開墾丘陵家園最需要什麼庇佑！',
      },
    ],
  },
  {
    id: 's1-han-trade',
    title: '時空檔案：商號林立的誠信祈願',
    story: '早期城鎮商業往來熱絡，許多商家店鋪會祭祀代表忠義與誠信的關聖帝君或土地公，希望生意長久興隆，這反映了什麼價值觀？',
    envClue: '關鍵線索：做生意講求「講信用、童叟無欺」才能贏得顧客長久信任！',
    correctOptionId: 'han-trade-honesty',
    options: [
      {
        id: 'han-trade-honesty',
        text: '提醒商號秉持誠信經營、童叟無欺，祈求生意興隆平安順利',
        isCorrect: true,
        feedback: '完全答對！傳統商業信仰除了祈求財源順利，更重視「誠信」的做人處事精神！',
      },
      {
        id: 'han-trade-cheat',
        text: '希望神明幫忙讓客人看不出東西偷工減料',
        isCorrect: false,
        feedback: '正好相反！信仰關聖帝君正是勉勵大家講求信用、誠實做生意喔！',
      },
      {
        id: 'han-trade-close',
        text: '祈求整條街從此不要有任何客人走進來',
        isCorrect: false,
        feedback: '商家希望生意興隆、客源長久，並以誠信贏得鄉親信賴喔！',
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
  {
    id: 's1-temple-opera',
    title: '時空檔案：秋收後的廟口酬神戲台',
    story: '過去家鄉沒有電影院和電視，每逢神明誕辰或秋收謝神，廟口廣場總會搭起布袋戲或歌仔戲台，大家搬著板凳來看戲，這有什麼社區意義？',
    envClue: '關鍵線索：大人小孩一起看戲聊天，兼顧休閒娛樂、文化傳承與聯絡感情！',
    correctOptionId: 'temple-culture-joy',
    options: [
      {
        id: 'temple-culture-joy',
        text: '提供鄉親珍貴的休閒娛樂，同時保存傳統戲曲藝術並增進鄰里情誼',
        isCorrect: true,
        feedback: '太準了！早年廟口戲台是大家最期待的文化盛會，讓整個聚落更緊密！',
      },
      {
        id: 'temple-no-audience',
        text: '戲台規定只能演給空椅子看，不准任何居民來觀賞',
        isCorrect: false,
        feedback: '正好相反！搬板凳相約到廟口看戲是早年最熱鬧的鄉親聚會喔！',
      },
      {
        id: 'temple-cancel-farm',
        text: '演戲的目的是要求農民從此不要再下田種稻',
        isCorrect: false,
        feedback: '酬神戲是在農忙收成後感謝庇佑並讓大家放鬆聯絡感情的活動喔！',
      },
    ],
  },
  {
    id: 's1-temple-charity',
    title: '時空檔案：災荒年代的廟口施粥與互助',
    story: '老檔案記載早年若遇到颱風或欠收，地方大廟常號召熱心鄉親在廟埕煮平安粥、發放米糧幫助困難家庭，這展現廟宇的哪項功能？',
    envClue: '關鍵線索：集結鄉親力量互相幫忙，照顧地方弱勢與急難救助！',
    correctOptionId: 'temple-mutual-aid',
    options: [
      {
        id: 'temple-mutual-aid',
        text: '發揮慈善互助與社會關懷功能，成為聚落共度難關的溫暖支柱',
        isCorrect: true,
        feedback: '答對了！台灣許多傳統廟宇至今仍持續投入公益救濟，延續鄉親互助精神！',
      },
      {
        id: 'temple-refuse-help',
        text: '遇到困難時立刻關上大門，請鄰居自己想辦法',
        isCorrect: false,
        feedback: '看看檔案裡「煮平安粥、發放米糧」的紀錄，這正是溫暖互助的表現喔！',
      },
      {
        id: 'temple-compete-rich',
        text: '只發放免費食物給鎮上最有錢的大商人',
        isCorrect: false,
        feedback: '廟口施粥與物資發放主要是為了幫助遇到困難的家庭渡過難關喔！',
      },
    ],
  },
];

export function generateSocialStage1Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialStage1Round {
  const [picked] = generateFreshProcedural<SocialStage1Round>({
    deckKey: 'social-4a-unit03:s1',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const [tInd] = drawFreshItems({
        deckKey: 'social-4a-unit03:s1:indigenous',
        pool: INDIGENOUS_POOL,
        count: 1,
        getId: (t) => t.id,
        rng,
      });
      const [tHan] = drawFreshItems({
        deckKey: 'social-4a-unit03:s1:han',
        pool: HAN_LIVELIHOOD_POOL,
        count: 1,
        getId: (t) => t.id,
        rng,
      });
      const [tTemple] = drawFreshItems({
        deckKey: 'social-4a-unit03:s1:temple',
        pool: TEMPLE_CENTER_POOL,
        count: 1,
        getId: (t) => t.id,
        rng,
      });

      const sig = `${tInd.id}|${tHan.id}|${tTemple.id}`;
      const tasks: SocialStage1Task[] = [
        { ...tInd, theme: 'indigenous', themeBadge: '原住民族文化', options: shuffle(tInd.options, rng) },
        { ...tHan, theme: 'han_livelihood', themeBadge: '先民生活因果', options: shuffle(tHan.options, rng) },
        { ...tTemple, theme: 'temple_center', themeBadge: '早年廟口功能', options: shuffle(tTemple.options, rng) },
      ];

      return { signature: sig, tasks };
    },
    getSignature: (r) => r.signature,
  });

  return picked;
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
  {
    id: 's2-eco-central-burn',
    title: '社區顧問案：大樓中庭焚燒紙錢濃煙四散',
    story: '社區大樓每逢初二、十六都有住戶在一樓中庭設小型金爐燒金紙，煙霧飄進低樓層窗戶引起爭執。顧問建議怎麼做最兩全？',
    bestOptionId: 'eco-central-collect',
    options: [
      {
        id: 'eco-central-collect',
        text: '配合環保局「紙錢集中清運」或改以鮮花素果祈福，減少住宅區煙霧',
        isBest: true,
        airScore: 93,
        harmonyScore: 95,
        outcomeText: '好貼心的方案！既尊重住戶祭拜心意，又讓整棟大樓保持清新好空氣！',
      },
      {
        id: 'eco-burn-stairwell',
        text: '改到沒有窗戶的地下室樓梯間點火焚燒紙錢',
        isBest: false,
        airScore: 12,
        harmonyScore: 15,
        outcomeText: '密閉室內生火非常危險，還可能引發濃煙窒息與火災喔！',
      },
      {
        id: 'eco-more-stoves',
        text: '在中庭多擺五座鐵桶同時燒，讓整條巷子煙霧迷漫',
        isBest: false,
        airScore: 16,
        harmonyScore: 22,
        outcomeText: '這樣只會讓空氣更差、鄰居摩擦更大，改集中清運或鮮花祈福更好！',
      },
    ],
  },
  {
    id: 's2-eco-one-incense',
    title: '社區顧問案：廟內多爐並燃燻到流淚',
    story: '香火鼎盛的老廟原本有七座香爐，每人一次拿七柱香拜下來整座大殿煙霧迷漫。哪種做法最能守住莊嚴傳統又改善空氣？',
    bestOptionId: 'eco-one-hearth',
    options: [
      {
        id: 'eco-one-hearth',
        text: '推動「一爐一香」或以手代香雙手合十，並加強通風守護長輩健康',
        isBest: true,
        airScore: 95,
        harmonyScore: 94,
        outcomeText: '滿分平衡！少香一樣虔誠，還能保護前來參拜的長輩與志工呼吸健康！',
      },
      {
        id: 'eco-giant-incense',
        text: '規定每個人一定要一次點三十支特粗線香才算有誠意',
        isBest: false,
        airScore: 14,
        harmonyScore: 30,
        outcomeText: '過多線香會產生大量懸浮微粒，對健康與古蹟彩繪都會造成傷害喔！',
      },
      {
        id: 'eco-seal-windows',
        text: '把廟宇所有門窗全釘死，讓香煙全部鎖在室內不要出來',
        isBest: false,
        airScore: 10,
        harmonyScore: 20,
        outcomeText: '空氣不流通會讓裡面的信眾與工作人員非常不舒服喔！',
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
  {
    id: 's2-multi-festival',
    title: '多元共融案：社區裡同時有不同宗教節慶',
    story: '家鄉巷口一邊是百年媽祖廟，另一邊是百年基督教堂，年底同時有平安遶境與聖誕報佳音活動。鄰居之間怎麼互動最和諧？',
    bestOptionId: 'multi-mutual-wish',
    options: [
      {
        id: 'multi-mutual-wish',
        text: '彼此祝福並協調活動動線與音量，欣賞各自的文化特色共同守護社區',
        isBest: true,
        airScore: 92,
        harmonyScore: 98,
        outcomeText: '最美的家鄉風景！不同信仰互相祝福合作，讓社區充滿溫暖人情味！',
      },
      {
        id: 'multi-block-road',
        text: '故意把對方活動門口的道路堆滿雜物不讓人經過',
        isBest: false,
        airScore: 80,
        harmonyScore: 15,
        outcomeText: '干擾他人的合法信仰活動既不禮貌也破壞鄰里感情喔！',
      },
      {
        id: 'multi-force-convert',
        text: '要求整條巷子只能保留其中一種宗教建築，另一座馬上拆掉',
        isBest: false,
        airScore: 80,
        harmonyScore: 14,
        outcomeText: '台灣保障宗教信仰自由，多元文化共存正是家鄉珍貴的特色！',
      },
    ],
  },
  {
    id: 's2-multi-tribal-taboo',
    title: '多元共融案：觀賞原住民族豐年祭儀',
    story: '暑假跟家人到東部部落旅行，正好遇上族人舉行莊嚴的歲時祭典，門口標示「祭儀進行區請勿闖入拍照」。我們應該怎麼做？',
    bestOptionId: 'multi-follow-taboo',
    options: [
      {
        id: 'multi-follow-taboo',
        text: '遵守部落告示在觀眾區安靜欣賞，拍照前先徵求同意、尊重祭儀禁忌',
        isBest: true,
        airScore: 94,
        harmonyScore: 98,
        outcomeText: '滿分旅人禮儀！尊重原住民族祭典規範與禁忌，是深度認識文化的第一步！',
      },
      {
        id: 'multi-rush-circle',
        text: '不管告示直接衝進祭典圓圈正中間拉著長老自拍',
        isBest: false,
        airScore: 90,
        harmonyScore: 14,
        outcomeText: '隨意闖入莊嚴祭儀會打斷文化儀式，非常不禮貌喔！',
      },
      {
        id: 'multi-laugh-song',
        text: '在旁邊大聲模仿族語古調開玩笑嬉鬧',
        isBest: false,
        airScore: 90,
        harmonyScore: 16,
        outcomeText: '部落古調承載祖先記憶與敬意，應該專心傾聽並給予尊重喔！',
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
  {
    id: 's2-bal-pilgrimage-green',
    title: '永續信仰案：萬人徒步進香的環保行動',
    story: '春季家鄉迎來盛大的徒步進香活動，沿途熱心點心站常產生大量免洗碗筷與垃圾。哪種永續做法最值得推廣？',
    bestOptionId: 'bal-bring-own-bowl',
    options: [
      {
        id: 'bal-bring-own-bowl',
        text: '號召香客自備環保餐具與水壺，並組成環保志工隊沿途分類回收',
        isBest: true,
        airScore: 94,
        harmonyScore: 97,
        outcomeText: '超讚的綠色進香！讓虔誠腳步留住祝福、不留垃圾，社區居民都鼓掌稱讚！',
      },
      {
        id: 'bal-toss-roadside',
        text: '吃飽的紙碗隨手丟在農田和水溝裡，反正之後會有人清',
        isBest: false,
        airScore: 35,
        harmonyScore: 18,
        outcomeText: '亂丟垃圾會堵塞水溝又傷害農田，愛護土地也是虔誠的表現喔！',
      },
      {
        id: 'bal-burn-garbage',
        text: '把免洗餐具跟寶特瓶全堆在路邊點火燒掉省事',
        isBest: false,
        airScore: 10,
        harmonyScore: 20,
        outcomeText: '露天焚燒塑膠垃圾會釋放有毒黑煙，對健康與空氣傷害非常大！',
      },
    ],
  },
  {
    id: 's2-bal-digital-lamp',
    title: '永續信仰案：節能祈福光明燈',
    story: '百年大廟大殿上點著數千盞傳統鎢絲光明燈，長年點亮不只耗電量大、散發熱氣也容易燻黑屋頂彩繪。怎麼改善最聰明？',
    bestOptionId: 'bal-led-heritage',
    options: [
      {
        id: 'bal-led-heritage',
        text: '全面汰換成省電低熱的 LED 光明燈，兼顧祈福寓意、節能減碳與保護古蹟彩繪',
        isBest: true,
        airScore: 95,
        harmonyScore: 96,
        outcomeText: '科技守護傳統！省電又能保護珍貴古蹟彩繪，一舉多得！',
      },
      {
        id: 'bal-burn-candles',
        text: '改成點三千根巨大蠟燭把整座木造古蹟燻得黑漆漆',
        isBest: false,
        airScore: 22,
        harmonyScore: 25,
        outcomeText: '木造古蹟靠近大量明火不但有火災風險，黑煙也會破壞歷史文物喔！',
      },
      {
        id: 'bal-repaint-plastic',
        text: '把百年木雕彩繪全部刷上白色水泥蓋掉比較省事',
        isBest: false,
        airScore: 70,
        harmonyScore: 15,
        outcomeText: '百年彩繪是珍貴文化資產，應該細心維護而非隨意覆蓋破壞喔！',
      },
    ],
  },
];

export function generateSocialStage2Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialStage2Round {
  const [picked] = generateFreshProcedural<SocialStage2Round>({
    deckKey: 'social-4a-unit03:s2',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const [tEco] = drawFreshItems({
        deckKey: 'social-4a-unit03:s2:eco',
        pool: ECO_WORSHIP_POOL,
        count: 1,
        getId: (t) => t.id,
        rng,
      });
      const [tMulti] = drawFreshItems({
        deckKey: 'social-4a-unit03:s2:multi',
        pool: MULTI_RESPECT_POOL,
        count: 1,
        getId: (t) => t.id,
        rng,
      });
      const [tBal] = drawFreshItems({
        deckKey: 'social-4a-unit03:s2:balance',
        pool: SUSTAINABLE_BALANCE_POOL,
        count: 1,
        getId: (t) => t.id,
        rng,
      });

      const sig = `${tEco.id}|${tMulti.id}|${tBal.id}`;

      return {
        signature: sig,
        tasks: [
          { ...tEco, category: 'eco_worship', options: shuffle(tEco.options, rng) },
          { ...tMulti, category: 'multi_respect', options: shuffle(tMulti.options, rng) },
          { ...tBal, category: 'sustainable_balance', options: shuffle(tBal.options, rng) },
        ],
      };
    },
    getSignature: (r) => r.signature,
  });

  return picked;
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
    id: 's3-map-port-warehouse',
    focusSite: 'port',
    title: '古早地圖偵探：渡口旁為何林立米行與茶行？',
    story: '古早地圖顯示河港碼頭邊一字排開著米行、茶葉行與南北貨倉庫，商店緊挨著碼頭興建最關鍵的優勢是什麼？',
    correctOptionId: 'map-port-load',
    options: [
      {
        id: 'map-port-load',
        text: '就近從船上裝卸大批稻米、茶葉與商品，大幅省下人力搬運時間與成本',
        isCorrect: true,
        feedback: '太內行了！碼頭就近裝卸與交易貨物最省力，因此河港旁常形成繁榮商街！',
      },
      {
        id: 'map-port-wet',
        text: '因為把茶葉和稻米泡到河水裡會賣得更貴',
        isCorrect: false,
        feedback: '稻米和茶葉最怕受潮喔！店家靠港是為了方便船隻裝卸與批發交易！',
      },
      {
        id: 'map-port-no-boats',
        text: '因為早年這條河完全乾涸，一艘船都進不來',
        isCorrect: false,
        feedback: '當年水運正興盛、帆船密集停靠，才帶動碼頭老街熱鬧起來喔！',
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
    id: 's3-map-temple-pastry',
    focusSite: 'temple',
    title: '古早地圖偵探：大廟前為何總有老餅鋪與香燭店？',
    story: '打開百年街區圖，發現大廟大門正對面開滿了漢餅鋪、鮮花水果攤與點心店，這背後反映老街與廟宇的什麼關係？',
    correctOptionId: 'map-temple-supply',
    options: [
      {
        id: 'map-temple-supply',
        text: '前來參拜的信徒需要購買供品、糕餅與歇腳用餐，帶動周邊商業興盛',
        isCorrect: true,
        feedback: '觀察超敏銳！參拜人潮的飲食與供品需求，正是廟口老街繁榮的重要推手！',
      },
      {
        id: 'map-temple-forbid',
        text: '因為廟口禁止任何信徒經過，店家只好把餅全送給小鳥吃',
        isCorrect: false,
        feedback: '廟口可是人潮最旺的地方，商店正是為了服務絡繹不絕的參拜人潮喔！',
      },
      {
        id: 'map-temple-random',
        text: '純粹是大家閉著眼睛丟飛鏢決定開店地點',
        isCorrect: false,
        feedback: '先民開店很講究地點與人潮，廟口需求集中才會聚集這麼多老店喔！',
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
  {
    id: 's3-map-crossroad-station',
    focusSite: 'crossroad',
    title: '古早地圖偵探：山區與平原交界古道街',
    story: '早年山區茶農挑著茶葉下山、平原農民載著稻米上山交換，兩方人馬總在山腳古道交會口交易，久了便形成熱鬧老街，原因是？',
    correctOptionId: 'map-cross-exchange',
    options: [
      {
        id: 'map-cross-exchange',
        text: '交會點方便山區與平原居民互換物產，交易頻繁便逐漸蓋起固定店鋪',
        isCorrect: true,
        feedback: '完美推理！不同地區物產在交通交會處交流買賣，讓許多山腳聚落發展成老街！',
      },
      {
        id: 'map-cross-no-exchange',
        text: '因為山區和平原居民完全不需要交換任何生活用品',
        isCorrect: false,
        feedback: '茶葉、木材與稻米正是兩地居民互相交換的重要物產喔！',
      },
      {
        id: 'map-cross-too-far',
        text: '因為挑夫刻意挑最難走、沒有路的懸崖去賣茶',
        isCorrect: false,
        feedback: '商旅最看重交通順暢，道路交會的平緩處才是最適合交易的市集地點！',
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
    id: 's3-ana-arcade-2',
    targetPart: 'arcade',
    title: '建築解剖任務：沿街相連的「亭仔腳」在哪裡？',
    story: '阿公說早年逛老街就算忘了帶傘也不怕淋濕，因為家家戶戶一樓前面都有相連的遮蔽走廊！請點擊街屋剖面圖中對應的構造！',
  },
  {
    id: 's3-ana-archway',
    targetPart: 'archway',
    title: '建築解剖任務：哪裡展現百年商號的氣派門面？',
    story: '老店老闆想把自家商號字樣和精細花草雕刻秀在屋頂最顯眼處，讓街上路人遠遠就認出來！請在街屋剖面圖上點擊該構造！',
  },
  {
    id: 's3-ana-archway-2',
    targetPart: 'archway',
    title: '建築解剖任務：尋找抬頭仰望的雕花山牆',
    story: '導覽員請大家抬頭往街屋正面最上方看，那裡刻著巴洛克風格花草與家族姓氏匾額！請在街屋剖面圖上點擊這個構造！',
  },
  {
    id: 's3-ana-front',
    targetPart: 'front_shop',
    title: '建築解剖任務：擺放貨架迎接街上客人的地方',
    story: '熱鬧老街的臨街地段寸土寸金，老闆利用較窄的面寬臨街開店、方便客人進門買貨！請在街屋剖面圖上點擊這個做生意的空間！',
  },
  {
    id: 's3-ana-front-2',
    targetPart: 'front_shop',
    title: '建築解剖任務：「前店後住」的營業櫃台在哪？',
    story: '客人穿過騎樓走進街屋大門後，立刻就會看到展示布匹、糕餅與收銀櫃台的營業空間！請在剖面圖上點擊這一區！',
  },
  {
    id: 's3-ana-back',
    targetPart: 'back_home',
    title: '建築解剖任務：鬧中取靜讓全家人休息起居',
    story: '馬路前面叫賣聲好熱鬧，老闆一家人晚上需要離街道遠一點、安靜休息與堆放存貨的空間！請在街屋剖面圖上點擊這個區域！',
  },
  {
    id: 's3-ana-back-2',
    targetPart: 'back_home',
    title: '建築解剖任務：狹長街屋深處的廚房與臥室',
    story: '為了同時顧店又照顧家人，狹長街屋往內延伸出遠離車馬喧囂的起居室與倉庫！請在剖面圖上點擊家人居住的區域！',
  },
];

export function generateSocialStage3Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialStage3Round {
  const [picked] = generateFreshProcedural<SocialStage3Round>({
    deckKey: 'social-4a-unit03:s3',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const [mapRaw] = drawFreshItems({
        deckKey: 'social-4a-unit03:s3:map-loc',
        pool: MAP_LOCATION_POOL,
        count: 1,
        getId: (m) => m.id,
        rng,
      });

      const [firstAna] = drawFreshItems({
        deckKey: 'social-4a-unit03:s3:anatomy-a',
        pool: ANATOMY_SCENARIOS,
        count: 1,
        getId: (a) => a.id,
        rng,
      });
      const differentPartPool = ANATOMY_SCENARIOS.filter((a) => a.targetPart !== firstAna.targetPart);
      const [secondAna] = drawFreshItems({
        deckKey: 'social-4a-unit03:s3:anatomy-b',
        pool: differentPartPool,
        count: 1,
        getId: (a) => a.id,
        rng,
      });
      const pickedAnatomy = [firstAna, secondAna];

      const sig = `${mapRaw.id}|${pickedAnatomy.map((a) => a.id).join(',')}`;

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
    },
    getSignature: (r) => r.signature,
  });

  return picked;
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
  {
    id: 's4-era-crowd',
    title: '檔案對照：誰是老街的主要訪客？',
    story: '對照檔案中「100 年前」與「現代」的人潮備註，逛老街的主要人潮有什麼改變？',
    correctOptionId: 'era-crowd-tourism',
    options: [
      {
        id: 'era-crowd-tourism',
        text: '從過去鄰近鄉親採買日常物資與商旅批貨，轉變為週末喜愛文化走讀與體驗的親子旅客',
        isCorrect: true,
        feedback: '分析好清楚！時代改變了消費習慣，老街也用在地故事迎接新世代的訪客！',
      },
      {
        id: 'era-crowd-none',
        text: '現代老街完全沒有任何遊客，只剩馬車每天經過',
        isCorrect: false,
        feedback: '再看看檔案表最右欄「現代（活化再生）」下方的人潮紀錄喔！',
      },
      {
        id: 'era-crowd-ships',
        text: '現代仍有數百艘大型古帆船天天停在老街門口卸米',
        isCorrect: false,
        feedback: '河道淤積與交通改變後，現代老街已轉型為文化觀光與歷史體驗場域囉！',
      },
    ],
  },
  {
    id: 's4-era-building-use',
    title: '檔案對照：老倉庫與老藥房的新生命',
    story: '觀察「現代（活化再生）」欄位的老米倉故事館與老藥房文創空間，這展現哪一種對待老建築的態度？',
    correctOptionId: 'era-reuse-old',
    options: [
      {
        id: 'era-reuse-old',
        text: '保留老建築原本外觀與歷史記憶，同時賦予展覽、手作或餐飲等全新用途',
        isCorrect: true,
        feedback: '完全正確！「舊建築、新靈魂」讓老屋繼續被使用，也能把家鄉故事傳下去！',
      },
      {
        id: 'era-tear-old',
        text: '把老建築全部推倒改蓋玻璃摩天大樓，抹去所有歷史痕跡',
        isCorrect: false,
        feedback: '檔案裡的老米倉與紅磚街屋都被好好保留下來並活化利用喔！',
      },
      {
        id: 'era-lock-empty',
        text: '把每一間老房子永遠上鎖空著，不讓人認識裡面的故事',
        isCorrect: false,
        feedback: '活化再生就是讓老屋在安全修繕後重新開放與生活連結喔！',
      },
    ],
  },
  {
    id: 's4-era-three-stages',
    title: '檔案對照：老街百年演變三部曲',
    story: '把檔案表的三個時期從左到右連起來看，台灣許多老街經歷了哪一段典型的發展歷程？',
    correctOptionId: 'era-rise-fall-revive',
    options: [
      {
        id: 'era-rise-fall-revive',
        text: '因交通便利而繁盛 ➔ 因路線變遷而一度沒落 ➔ 透過保存與創意活化再生',
        isCorrect: true,
        feedback: '抓到歷史脈絡了！了解老街的興衰與再生，就能更懂得珍惜家鄉文化資產！',
      },
      {
        id: 'era-always-empty',
        text: '100 年前空無一人 ➔ 30 年前變成巨蛋球場 ➔ 現代全部消失',
        isCorrect: false,
        feedback: '再核對檔案表上方三個時期的標題（繁盛期、沒落期、活化再生）喔！',
      },
      {
        id: 'era-fall-first',
        text: '還沒蓋起來就先沒落 ➔ 現代才剛開始蓋出第一間打鐵鋪',
        isCorrect: false,
        feedback: '打鐵鋪和米行屬於 100 年前的繁盛期，現代則是轉型文創與故事館喔！',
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
  {
    id: 's4-dec-shopping',
    title: '檔案追蹤：為什麼雜貨店與打鐵鋪漸漸減少？',
    story: '隨著時代進步，老街裡的傳統打鐵鋪與小型南北雜貨店逐漸減少，除了交通改道之外，還有哪一項生活型態改變？',
    correctOptionId: 'dec-modern-mall',
    options: [
      {
        id: 'dec-modern-mall',
        text: '現代超市、大賣場與機器量產商品興起，改變了居民購買日用品的習慣',
        isCorrect: true,
        feedback: '好細心的觀察！商業型態與生活習慣改變，讓傳統手工店鋪必須尋找新出路！',
      },
      {
        id: 'dec-no-need-tools',
        text: '大家突然完全不需要吃飯也不用買任何生活用品',
        isCorrect: false,
        feedback: '人們還是要買生活用品，只是購物地點轉往超市與外圍大賣場囉！',
      },
      {
        id: 'dec-forgot-street',
        text: '大家一覺醒來全都忘記老街在什麼方向',
        isCorrect: false,
        feedback: '是交通路線與購物環境改變讓消費轉移，不是大家忘記路喔！',
      },
    ],
  },
  {
    id: 's4-dec-silt',
    title: '檔案追蹤：河港老街為何看不到商船了？',
    story: '百年前帆船雲集的河港老街，在 30 年前檔案卻寫著「船進不來」，這通常是哪一種自然與交通變遷造成的？',
    correctOptionId: 'dec-river-silt',
    options: [
      {
        id: 'dec-river-silt',
        text: '河道長期泥沙淤積變淺導致大船無法靠岸，同時陸路公路與鐵路取代了水運',
        isCorrect: true,
        feedback: '推理精準！泥沙淤積加上陸運興起，讓許多早年河港老街失去原本的航運地位！',
      },
      {
        id: 'dec-fish-blocked',
        text: '因為河裡的小魚手拉手排成一排不讓船過去',
        isCorrect: false,
        feedback: '再看看檔案裡「河道泥沙淤積」與「新公路改建」的線索喔！',
      },
      {
        id: 'dec-river-froze',
        text: '因為台灣平地河川一年四季都結成厚冰層',
        isCorrect: false,
        feedback: '台灣平地氣候溫暖不會結冰，主因是河道泥沙淤積與陸運興起喔！',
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
  {
    id: 's4-rev-youth-craft',
    title: '活化提案：讓百年老手藝找到新世代傳人',
    story: '老街上的竹編師傅和糕餅老店年紀漸大、快找不到接班人。哪一個社區合作方案最能幫助傳統技藝延續？',
    correctOptionId: 'rev-craft-workshop',
    options: [
      {
        id: 'rev-craft-workshop',
        text: '邀請青年返鄉向老師傅拜師學藝，並結合手作體驗課與文創包裝吸引年輕客群',
        isCorrect: true,
        feedback: '超有遠見！老手藝結合年輕創意與體驗課程，就能讓家鄉技藝代代發光！',
      },
      {
        id: 'rev-discard-tools',
        text: '把老師傅的傳統工具全丟掉，改放夾娃娃機就好',
        isCorrect: false,
        feedback: '失傳的老手藝是最珍貴的文化寶藏，應該協助傳承而不是輕易捨棄喔！',
      },
      {
        id: 'rev-forbid-teach',
        text: '禁止老師傅把技術教給任何年輕人，讓手藝自然消失',
        isCorrect: false,
        feedback: '唯有積極培育接班人並開辦體驗分享，傳統工藝才能繼續活在家鄉裡！',
      },
    ],
  },
  {
    id: 's4-rev-kids-guide',
    title: '活化提案：小學生也能參與老街守護嗎？',
    story: '學校就在百年老街旁邊，老師想帶四年級同學一起為家鄉老街盡一份心力，哪一種行動最合適又有意義？',
    correctOptionId: 'rev-school-tour',
    options: [
      {
        id: 'rev-school-tour',
        text: '訪問老街長輩畫出「家鄉故事地圖」，培訓小小文化導覽員向遊客介紹老建築',
        isCorrect: true,
        feedback: '太讚了！小學生用行動認識並分享家鄉歷史，就是最棒的老街守護天使！',
      },
      {
        id: 'rev-spray-wall',
        text: '拿噴漆在百年紅磚牆與牌樓雕花上隨意塗鴉簽名',
        isCorrect: false,
        feedback: '在古蹟牆面上塗鴉會永久傷害歷史建築，我們要一起愛護它喔！',
      },
      {
        id: 'rev-ignore-town',
        text: '覺得老街很舊不值得了解，經過時都低頭滑手機',
        isCorrect: false,
        feedback: '老街藏著許多先民的生活智慧，抬起頭仔細看會發現滿滿的精彩故事喔！',
      },
    ],
  },
];

export function generateSocialStage4Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialStage4Round {
  const [picked] = generateFreshProcedural<SocialStage4Round>({
    deckKey: 'social-4a-unit03:s4',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const [archiveKey] = drawFreshItems<'port' | 'rail'>({
        deckKey: 'social-4a-unit03:s4:archive',
        pool: ['port', 'rail'],
        count: 1,
        getId: (k) => k,
        rng,
      });
      const archive = archiveKey === 'port' ? ARCHIVE_PORT_TOWN : ARCHIVE_RAIL_TOWN;
      const [t1] = drawFreshItems({
        deckKey: 'social-4a-unit03:s4:era',
        pool: ERA_COMPARE_POOL,
        count: 1,
        getId: (t) => t.id,
        rng,
      });
      const [t2] = drawFreshItems({
        deckKey: 'social-4a-unit03:s4:decline',
        pool: DECLINE_CAUSE_POOL,
        count: 1,
        getId: (t) => t.id,
        rng,
      });
      const [t3] = drawFreshItems({
        deckKey: 'social-4a-unit03:s4:revival',
        pool: REVIVAL_ACTION_POOL,
        count: 1,
        getId: (t) => t.id,
        rng,
      });

      const sig = `${archiveKey}|${t1.id}|${t2.id}|${t3.id}`;

      return {
        signature: sig,
        tasks: [
          { ...t1, focus: 'era_compare', archive, options: shuffle(t1.options, rng) },
          { ...t2, focus: 'decline_cause', archive, options: shuffle(t2.options, rng) },
          { ...t3, focus: 'revival_action', archive, options: shuffle(t3.options, rng) },
        ],
      };
    },
    getSignature: (r) => r.signature,
  });

  return picked;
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
    id: 'myth-front-home-back-shop',
    mythKind: 'arcade_decoration',
    title: '菜鳥導覽員抓錯偵探：街屋前面睡覺後面開店？',
    guideClaim:
      '菜鳥導覽員說：「早年老街的長條街屋都是『前住後店』，臨馬路最吵的地方用來睡覺，客人要穿過廚房走到最後面買東西！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-front-shop-back-home',
    reasons: [
      {
        id: 'r-front-shop-back-home',
        text: '說反囉！傳統街屋是「前店後住」，前面臨街做生意招攬客人，後面遠離馬路才讓家人安靜起居',
        isCorrect: true,
      },
      {
        id: 'r-only-rooftop-shop',
        text: '早年商店全都開在屋頂牌樓上面，客人都要爬梯子買東西',
        isCorrect: false,
      },
      {
        id: 'r-no-family-inside',
        text: '老街街屋規定裡面絕對不能住人，只能放稻草',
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
    id: 'myth-rice-must-burn',
    mythKind: 'reduce_incense_ban',
    title: '菜鳥導覽員抓錯偵探：平安米要丟進金爐燒？',
    guideClaim:
      '菜鳥導覽員說：「廟方推動『以米代金』後，信眾買完平安米一定要整包丟進金爐點火燒光才算有誠意！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-rice-share-not-burn',
    reasons: [
      {
        id: 'r-rice-share-not-burn',
        text: '「以米代金」是用米取代紙錢來減少焚燒空汙，祭拜後的平安米可帶回家吃或捐贈助人，絕不能拿去燒',
        isCorrect: true,
      },
      {
        id: 'r-rice-makes-smoke',
        text: '燒白米產生的黑煙比紙錢更香，所以一定要全部燒掉',
        isCorrect: false,
      },
      {
        id: 'r-rice-only-plastic',
        text: '平安米是用塑膠粒做的假米，本來就不能吃',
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
    id: 'myth-demolish-revives',
    mythKind: 'decline_bad_food',
    title: '菜鳥導覽員抓錯偵探：拆光老屋才能活化？',
    guideClaim:
      '菜鳥導覽員說：「想讓百年老街重新繁榮，最好的方法就是把整排紅磚老街屋全部拆除，改建成大型水泥停車場！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-preserve-soul',
    reasons: [
      {
        id: 'r-preserve-soul',
        text: '歷史建築與故事才是老街最珍貴的靈魂！拆除老屋就永遠回不來，應修繕保存並結合外圍停車與文化體驗',
        isCorrect: true,
      },
      {
        id: 'r-parking-is-heritage',
        text: '水泥停車場過了三天就會自動變成百年古蹟',
        isCorrect: false,
      },
      {
        id: 'r-tourists-hate-history',
        text: '遊客逛老街完全不想看老建築，只想看空蕩蕩的柏油路',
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
  {
    id: 'myth-mock-diet',
    mythKind: 'force_same_religion',
    title: '菜鳥導覽員抓錯偵探：宗教飲食禁忌只是挑食？',
    guideClaim:
      '菜鳥導覽員說：「有些同學因為宗教信仰吃素或不吃豬肉，那只是故意挑食而已，團體訂餐根本不需要替他們著想！」',
    expectedVerdict: 'wrong',
    correctReasonId: 'r-respect-diet-faith',
    reasons: [
      {
        id: 'r-respect-diet-faith',
        text: '不同宗教的飲食規範承載了莊嚴的信仰意義，並非挑食！事先貼心準備合適餐點才是真正的多元尊重',
        isCorrect: true,
      },
      {
        id: 'r-force-eat-meat',
        text: '應該偷偷把肉藏進飯裡叫同學吃下去測試看看',
        isCorrect: false,
      },
      {
        id: 'r-skip-lunch',
        text: '有飲食禁忌的同學以後同樂會都不用吃午餐就好',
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
  {
    id: 'elim-temple-local-food',
    story: '美食小記者正在尋找一條古早味老街！請先排除不合條件的區域，鎖定唯一正確的老街！',
    districts: [
      {
        id: 'd-old-mazu',
        name: '保寧廟口老街',
        locationType: 'temple',
        locationLabel: '大廟廣場正前方',
        hasArcade: true,
        hasArchway: false,
        revivalFeature: 'local_food',
        featureLabel: '百年米苔目與傳統漢餅鋪',
      },
      {
        id: 'd-grand-temple',
        name: '金龍大廟老街',
        locationType: 'temple',
        locationLabel: '大廟旁商圈',
        hasArcade: true,
        hasArchway: true,
        revivalFeature: 'local_food',
        featureLabel: '雕花牌樓與傳統點心街',
      },
      {
        id: 'd-pier-snack',
        name: '渡船頭小吃街',
        locationType: 'port',
        locationLabel: '河岸碼頭邊',
        hasArcade: true,
        hasArchway: false,
        revivalFeature: 'local_food',
        featureLabel: '河港魚丸與茶行',
      },
      {
        id: 'd-hill-orchard',
        name: '柑橘山坡聚落',
        locationType: 'hillside',
        locationLabel: '山腰果園旁',
        hasArcade: false,
        hasArchway: false,
        revivalFeature: 'quiet_farm',
        featureLabel: '果園農莊',
      },
    ],
    clues: [
      { text: '線索 1：早年是從「廟口廣場」周邊發展起來的。', predicateKey: 'is_temple' },
      { text: '線索 2：這條街主打「在地美食與傳統點心」。', predicateKey: 'is_local_food' },
      { text: '線索 3：屋頂上方並沒有華麗雕花的「牌樓」。', predicateKey: 'no_archway' },
    ],
  },
  {
    id: 'elim-port-eco-fair',
    story: '綠色旅遊手冊要收錄一條河港永續老街！利用線索逐一排除，找出唯一符合的地點！',
    districts: [
      {
        id: 'd-green-pier',
        name: '清溪渡口老街',
        locationType: 'port',
        locationLabel: '舊河港碼頭旁',
        hasArcade: true,
        hasArchway: false,
        revivalFeature: 'eco_fair',
        featureLabel: '環保餐具市集與走讀導覽',
      },
      {
        id: 'd-old-wharf-craft',
        name: '紅帆碼頭老街',
        locationType: 'port',
        locationLabel: '舊河港渡口旁',
        hasArcade: true,
        hasArchway: true,
        revivalFeature: 'craft_museum',
        featureLabel: '老船塢工藝館',
      },
      {
        id: 'd-temple-eco-no-arcade',
        name: '平安廟邊巷弄',
        locationType: 'temple',
        locationLabel: '廟宇旁小巷',
        hasArcade: false,
        hasArchway: false,
        revivalFeature: 'eco_fair',
        featureLabel: '減香環保小市集',
      },
      {
        id: 'd-ridge-village',
        name: '茶嶺山腰村',
        locationType: 'hillside',
        locationLabel: '山坡茶園聚落',
        hasArcade: false,
        hasArchway: false,
        revivalFeature: 'quiet_farm',
        featureLabel: '靜謐茶園',
      },
    ],
    clues: [
      { text: '線索 1：早年靠「河港渡口」水運興起。', predicateKey: 'is_port' },
      { text: '線索 2：現代轉型主打「環保市集」活動。', predicateKey: 'is_eco_fair' },
    ],
  },
  {
    id: 'elim-cross-craft-arcade',
    story: '戶外教學要挑一條雨天也能安心參觀手作工坊的老街！根據線索排除，選出唯一地點！',
    districts: [
      {
        id: 'd-tea-gate',
        name: '茶驛古道老街',
        locationType: 'crossroad',
        locationLabel: '山海陸路交會口',
        hasArcade: true,
        hasArchway: true,
        revivalFeature: 'craft_museum',
        featureLabel: '竹編與製茶工藝故事館',
      },
      {
        id: 'd-open-cross',
        name: '石板古道街',
        locationType: 'crossroad',
        locationLabel: '兩條古道交會處',
        hasArcade: false,
        hasArchway: true,
        revivalFeature: 'craft_museum',
        featureLabel: '露天陶藝工坊（無騎樓）',
      },
      {
        id: 'd-port-museum',
        name: '白鷺河港老街',
        locationType: 'port',
        locationLabel: '河港渡口旁',
        hasArcade: true,
        hasArchway: true,
        revivalFeature: 'craft_museum',
        featureLabel: '港邊漁具故事館',
      },
      {
        id: 'd-temple-rice',
        name: '豐年廟口街',
        locationType: 'temple',
        locationLabel: '大廟廣場前',
        hasArcade: true,
        hasArchway: false,
        revivalFeature: 'local_food',
        featureLabel: '古早味米食老店',
      },
    ],
    clues: [
      { text: '線索 1：早年形成於「交通要道交會處」。', predicateKey: 'is_crossroad' },
      { text: '線索 2：整條街有可遮陽避雨的「騎樓」。', predicateKey: 'has_arcade' },
      { text: '線索 3：現代主打「工藝故事館」體驗。', predicateKey: 'is_craft_museum' },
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
  {
    id: 'mayor-harbor-d',
    townName: '古渡藍染老街',
    budgetLimit: 10,
    minCultureScore: 10,
    minVitalityScore: 10,
    proposals: [
      {
        id: 'restore_archway',
        name: '修復百年牌樓與老染坊門面',
        shortDesc: '保存傳統雕花牌樓與染布架',
        cost: 4,
        cultureScore: 6,
        vitalityScore: 3,
        isHeritageTrap: false,
      },
      {
        id: 'clear_arcade',
        name: '騎樓淨空與外圍接駁車',
        shortDesc: '把車輛引導到外圍，還給行人安心步道',
        cost: 3,
        cultureScore: 3,
        vitalityScore: 5,
        isHeritageTrap: false,
      },
      {
        id: 'story_tour',
        name: '老屋藍染工坊與走讀導覽',
        shortDesc: '結合手作染布與河港歷史解說',
        cost: 3,
        cultureScore: 5,
        vitalityScore: 4,
        isHeritageTrap: false,
      },
      {
        id: 'eco_temple_fair',
        name: '綠色廟口農產與手作市集',
        shortDesc: '推動以米代金並租借環保餐具',
        cost: 3,
        cultureScore: 4,
        vitalityScore: 6,
        isHeritageTrap: false,
      },
      {
        id: 'demolish_parking',
        name: '拆除老染坊改蓋水泥停車場',
        shortDesc: '夷平百年老屋換取大量車位',
        cost: 2,
        cultureScore: 0,
        vitalityScore: 9,
        isHeritageTrap: true,
      },
    ],
  },
  {
    id: 'mayor-mountain-e',
    townName: '山城餅藝老街',
    budgetLimit: 10,
    minCultureScore: 11,
    minVitalityScore: 10,
    proposals: [
      {
        id: 'restore_archway',
        name: '修繕百年牌樓與老餅鋪立面',
        shortDesc: '守護經典磚雕招牌與木造門窗',
        cost: 4,
        cultureScore: 6,
        vitalityScore: 3,
        isHeritageTrap: false,
      },
      {
        id: 'clear_arcade',
        name: '騎樓連通無障礙遮雨步道',
        shortDesc: '讓推嬰兒車與長輩都能平順逛老街',
        cost: 3,
        cultureScore: 3,
        vitalityScore: 5,
        isHeritageTrap: false,
      },
      {
        id: 'story_tour',
        name: '百年漢餅體驗館與故事導覽',
        shortDesc: '由老餅師帶領親子手作並說歷史',
        cost: 3,
        cultureScore: 5,
        vitalityScore: 4,
        isHeritageTrap: false,
      },
      {
        id: 'eco_temple_fair',
        name: '減香祈福與多元文化市集',
        shortDesc: '邀請各族群分享點心與減塑市集',
        cost: 3,
        cultureScore: 4,
        vitalityScore: 6,
        isHeritageTrap: false,
      },
      {
        id: 'demolish_parking',
        name: '拆除整排老餅鋪蓋露天停車場',
        shortDesc: '直接推平歷史街屋騰出停車格',
        cost: 2,
        cultureScore: 0,
        vitalityScore: 9,
        isHeritageTrap: true,
      },
    ],
  },
  {
    id: 'mayor-canal-f',
    townName: '水圳米倉老街',
    budgetLimit: 11,
    minCultureScore: 12,
    minVitalityScore: 11,
    proposals: [
      {
        id: 'restore_archway',
        name: '修復百年牌樓與紅磚米倉',
        shortDesc: '保留古早穀倉木構與雕花牌樓',
        cost: 4,
        cultureScore: 6,
        vitalityScore: 4,
        isHeritageTrap: false,
      },
      {
        id: 'clear_arcade',
        name: '水圳騎樓漫步徒步區',
        shortDesc: '假日淨空騎樓打造友善步行街區',
        cost: 4,
        cultureScore: 4,
        vitalityScore: 5,
        isHeritageTrap: false,
      },
      {
        id: 'story_tour',
        name: '水圳歷史故事館與小小導覽員',
        shortDesc: '號召在地學童為遊客介紹百年水圳',
        cost: 3,
        cultureScore: 5,
        vitalityScore: 4,
        isHeritageTrap: false,
      },
      {
        id: 'eco_temple_fair',
        name: '環保謝神米食節與低碳市集',
        shortDesc: '減香祈福並展示在地良米料理',
        cost: 3,
        cultureScore: 4,
        vitalityScore: 6,
        isHeritageTrap: false,
      },
      {
        id: 'demolish_parking',
        name: '拆除百年米倉改建大型停車場',
        shortDesc: '推倒古早米倉改鋪柏油停車格',
        cost: 2,
        cultureScore: 0,
        vitalityScore: 10,
        isHeritageTrap: true,
      },
    ],
  },
];

export function generateSocialStage5Round(
  rng: RngFn = Math.random,
  previousSignature?: string
): SocialStage5Round {
  const [picked] = generateFreshProcedural<SocialStage5Round>({
    deckKey: 'social-4a-unit03:s5',
    count: 1,
    rng,
    prevSignatures: previousSignature ? new Set([previousSignature]) : undefined,
    maxAttemptsPerItem: 25,
    maxHistorySize: 10,
    generator: () => {
      const [mythRaw] = drawFreshItems({
        deckKey: 'social-4a-unit03:s5:myth',
        pool: GUIDE_MYTH_BANK,
        count: 1,
        getId: (m) => m.id,
        rng,
      });
      const mythTask: Stage5GuideMythTask = {
        ...mythRaw,
        kind: 'guide_myth',
        reasons: shuffle(mythRaw.reasons, rng),
      };

      const [elimRaw] = drawFreshItems({
        deckKey: 'social-4a-unit03:s5:elim',
        pool: ELIMINATION_PRESETS,
        count: 1,
        getId: (e) => e.id,
        rng,
      });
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

      const [baseMayorSpec] = drawFreshItems({
        deckKey: 'social-4a-unit03:s5:mayor',
        pool: MAYOR_SPECS,
        count: 1,
        getId: (s) => s.id,
        rng,
      });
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

      return {
        signature: sig,
        mythTask,
        eliminationTask,
        mayorTask,
      };
    },
    getSignature: (r) => r.signature,
  });

  return picked;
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
