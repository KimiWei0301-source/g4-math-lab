import type { StageMeta } from '../../../types/unit';

export const MANDARIN_4B_L03_ID = 'mandarin-4b-l03' as const;

export const MANDARIN_4B_L03_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '字音形近',
    title: '形近字＆多音字山林偵探',
    subtitle: '形近字辨析、一字多音與嘆詞語境選用',
    ruleSummary:
      '從部首與句義分辨形近字「傍／旁」「縫／逢」「捷／接」「黯／暗」，掌握多音字「相（相間 ㄒㄧㄤ）」「間（相間 ㄐㄧㄢˋ）」「舍（農舍 ㄕㄜˋ）」「縫（縫隙 ㄈㄥˋ）」，再用語境抓準嘆詞用字！',
    badge: {
      id: 'badge-md-4b-l03-s1',
      stageId: 'stage-1',
      name: '淺山足印辨字章',
      subtitle: '形近多音山林偵探',
      kind: 'mandarin',
      accentColor: '#b45309',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '嘆詞語詞',
    title: '嘆詞語氣＆生態語詞活用站',
    subtitle: '嘆詞情緒語氣、課文核心語詞與誤用抓錯',
    ruleSummary:
      '嘆詞會替人物說出心聲：驚訝疑惑用「咦」、惋惜擔憂用「唉」、安心欣慰用「呼」、讚嘆驚喜用「哇」；搭配「敏捷、環顧四周、黯淡無光、又驚又喜、迴盪」讓故事畫面更鮮明！',
    badge: {
      id: 'badge-md-4b-l03-s2',
      stageId: 'stage-2',
      name: '林間回聲語詞章',
      subtitle: '嘆詞語氣調音師',
      kind: 'mandarin',
      accentColor: '#d97706',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '視角特徵',
    title: '第一人稱視角＆石虎特徵辨識台',
    subtitle: '台灣石虎特徵觀察與第一人稱同理心寫作',
    ruleSummary:
      '辨認台灣石虎要看關鍵特徵：眼間兩條明顯白色條紋、耳後黑底白斑、體側錢幣斑點與淺山丘陵棲地；作者以石虎妹妹第一人稱「我」敘事，把柏油路看成「灰色區塊」、汽車看成「巨大黑影」，讓讀者身歷其境產生深刻同理心！',
    badge: {
      id: 'badge-md-4b-l03-s3',
      stageId: 'stage-3',
      name: '淺山白紋觀察章',
      subtitle: '石虎特徵辨識專家',
      kind: 'mandarin',
      accentColor: '#c2410c',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '情節保育',
    title: '淺山危機與野放守護線',
    subtitle: '覓食 ➔ 危機 ➔ 救援 ➔ 野放情節排序與保育行動',
    ruleSummary:
      '石虎兄妹歷經「傍晚外出覓食 ➔ 遭遇馬路與車輛危機失散 ➔ 農舍主人與好心人檢查餵食照護 ➔ 溪邊野放穿過通道回家」，提醒我們在淺山減速慢行、採用友善農法、設生態廊道，給野生動物平安回家的路！',
    badge: {
      id: 'badge-md-4b-l03-s4',
      stageId: 'stage-4',
      name: '生態廊道守護章',
      subtitle: '野放保育領航員',
      kind: 'mandarin',
      accentColor: '#15803d',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯思辨',
    title: '山林保育邏輯挑戰室',
    subtitle: '動態 6 選 3：山林骨牌・保育矛盾法庭・抓錯／推理・友善共存',
    ruleSummary:
      '「石虎和我們一樣，都是大自然的孩子。」從行車減速、不放毒鼠藥、管好家犬到不任意帶回野生動物，用理性思考與溫柔行動守護淺山生態，讓人類與石虎共享安心的家園！',
    badge: {
      id: 'badge-md-4b-l03-s5',
      stageId: 'stage-5',
      name: '淺山石虎守護金盃',
      subtitle: '淺山守護站最高榮譽',
      kind: 'trophy',
      accentColor: '#92400e',
    },
  },
];
