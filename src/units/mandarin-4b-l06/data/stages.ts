import type { StageMeta } from '../../../types/unit';

export const MANDARIN_4B_L06_ID = 'mandarin-4b-l06' as const;

export const MANDARIN_4B_L06_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '字音形近',
    title: '形近字＆多音字山林站',
    subtitle: '本課形近字、部首部件與多音字（落／磨／沖／盛）語境辨析',
    ruleSummary:
      '從部首與字義輕鬆分辨形近字：「木」部油桐、「扌」部擂茶、「門」中「活」水成開闊、「瓜」藏花瓣；再靠句子詞義掌握多音字「落（錯落 ㄌㄨㄛˋ vs. 丟三落四 ㄌㄠˋ）」「磨（研磨 ㄇㄛˊ vs. 石磨 ㄇㄛˋ）」「沖（沖泡 ㄔㄨㄥ）」「盛（盛開 ㄕㄥˋ vs. 盛茶 ㄔㄥˊ）」，靠理解不死背！',
    badge: {
      id: 'badge-md-4b-l06-s1',
      stageId: 'stage-1',
      name: '桐林辨字尋音章',
      subtitle: '形近多音山林嚮導',
      kind: 'mandarin',
      accentColor: '#7c3aed',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '賞花語詞',
    title: '賞花語詞＆疊詞品味台',
    subtitle: '一簇簇、一球球、漫山遍野、開闊、層層錯落與時候未到',
    ruleSummary:
      '疊詞「一簇簇」「一球球」能讓飽滿的花團立體浮現，「層層錯落」寫出山坡高低交錯的景深；「漫山遍野」形容寬廣山野數量極多，「開闊」指空間與視野寬廣，「時候未到」則用來營造等待最美時機的溫馨懸念！',
    badge: {
      id: 'badge-md-4b-l06-s2',
      stageId: 'stage-2',
      name: '雪花疊詞品味章',
      subtitle: '賞花語境鑑賞師',
      kind: 'mandarin',
      accentColor: '#6d28d9',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '修辭魔法',
    title: '油桐花譬喻＆擬人魔法屋',
    subtitle: '互動桐花山徑觀察，區分譬喻「長長的白紗」與擬人「踮起腳尖跳舞」',
    ruleSummary:
      '抓住兩種修辭的核心差別：「譬喻」是用「像、彷彿、宛如」把油桐花比喻成新娘長長的白紗或五月雪；「擬人」則是讓花朵擁有「聽了、點點頭、踮起腳尖開心跳舞」等人的動作與心情，讓滿山春景瞬間鮮活起來！',
    badge: {
      id: 'badge-md-4b-l06-s3',
      stageId: 'stage-3',
      name: '桐花修辭魔法章',
      subtitle: '譬喻擬人光影師',
      kind: 'mandarin',
      accentColor: '#9333ea',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '懸念擂茶',
    title: '阿公的祕密與客家擂茶解碼',
    subtitle: '互動客家擂茶陶缽探索、故事懸念解碼、三大原料與人物性格舉證',
    ruleSummary:
      '阿公口中的「時候未到」，其實是耐心等待四、五月油桐花盛開，想給全家最美的山林驚喜；再帶大家用刻紋陶缽與木棒將「茶葉、花生、芝麻」細磨沖泡客家擂茶——從這些具體行動都能證明阿公細心愛家又樂於分享！',
    badge: {
      id: 'badge-md-4b-l06-s4',
      stageId: 'stage-4',
      name: '客家擂茶解碼章',
      subtitle: '故事懸念文化偵探',
      kind: 'mandarin',
      accentColor: '#0f766e',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '親情思辨',
    title: '桐花親情邏輯挑戰室',
    subtitle: '動態 6 選 3：桐花因果骨牌・故事屋矛盾法庭・抓錯或推理・親情分享思辨',
    ruleSummary:
      '賞油桐花、磨客家擂茶不只是春日風景，更藏著長輩對家人的用心守候。細心觀察生活裡的小細節、尊重山林生態並樂於與家人分享心意，就是最溫暖的春日祕密！',
    badge: {
      id: 'badge-md-4b-l06-s5',
      stageId: 'stage-5',
      name: '桐花擂茶傳心金盃',
      subtitle: '桐花故事屋最高榮譽',
      kind: 'trophy',
      accentColor: '#5b21b6',
    },
  },
];
