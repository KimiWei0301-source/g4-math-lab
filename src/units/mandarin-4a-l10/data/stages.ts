import type { StageMeta } from '../../../types/unit';

export const MANDARIN_L10_ID = 'mandarin-4a-l10';

export const MANDARIN_L10_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '字音部件',
    title: '「艹／敬」辨字潛水站',
    subtitle: '部件「艹／敬」、形近字與多音字「縫／藏」',
    ruleSummary:
      '「藻」上方是草字頭「艹」代表水生植物，「敬、警、驚」上方則非草部；辨析形近字「株／珠、礁／焦、採／彩、購／構」與多音字「縫（縫隙 ㄈㄥˋ vs. 縫補 ㄈㄥˊ）」「藏（藏身 ㄘㄤˊ vs. 寶藏 ㄗㄤˋ）」時，用部首意義加語境秒判不死背！',
    badge: {
      id: 'badge-md-l10-s1',
      stageId: 'stage-1',
      name: '海藻辨字潛水章',
      subtitle: '部件多音潛水員',
      kind: 'mandarin',
      accentColor: '#0e7490',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '詞彙成語',
    title: '「息」字成語海洋庫',
    subtitle: '息息相關 vs. 生生不息與海洋詞彙抓誤用',
    ruleSummary:
      '同樣都有「息」字，「息息相關」強調兩件事像呼吸相連般關係密切，「生生不息」則是形容生命繁衍不斷、永續不絕；再配好「色彩繽紛、成千上萬、過度捕撈、全球暖化、海洋友善」，讀寫說明文精準不混淆！',
    badge: {
      id: 'badge-md-l10-s2',
      stageId: 'stage-2',
      name: '珍珠貝殼詞彙章',
      subtitle: '海洋成語達人',
      kind: 'mandarin',
      accentColor: '#0f766e',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '長句縮寫',
    title: '長句縮寫剪刀手',
    subtitle: '刪掉原因和舉例，縮寫長句精準抓重點',
    ruleSummary:
      '閱讀說明文遇到長句子時，先找出「因為…（原因）」和「例如…／像是…（舉例）」這兩類補充片段並剪掉，同時守住「主角＋核心結論」不曲解原意，就能一眼抓住句子重點！',
    badge: {
      id: 'badge-md-l10-s3',
      stageId: 'stage-3',
      name: '金剪縮句編輯章',
      subtitle: '長句縮寫剪刀手',
      kind: 'mandarin',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '科普護海',
    title: '珊瑚白化＆護海隊',
    subtitle: '互動水溫白化實驗與四條海洋活動規範',
    ruleSummary:
      '珊瑚是成千上萬隻珊瑚蟲組成的「動物」，色彩來自體內共生海藻；當海溫長期過高失去海藻就會「珊瑚白化」並漸漸死去。去海邊牢記四條海洋活動規範：不傷害採集、不買養食用、不丟垃圾、用海洋友善防晒！',
    badge: {
      id: 'badge-md-l10-s4',
      stageId: 'stage-4',
      name: '彩藻共生守護章',
      subtitle: '珊瑚實驗護海員',
      kind: 'mandarin',
      accentColor: '#059669',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯思辨',
    title: '海洋保育邏輯挑戰室',
    subtitle: '動態 5 選 3：珊瑚白化骨牌・海洋矛盾法庭・抓錯／推理・護海決策',
    ruleSummary:
      '從陸地減碳減塑到海邊遵守四條海洋活動規範，人類生活與珊瑚礁「息息相關」！懂得分辨海洋科學真相並付諸溫柔行動，就能讓海中的熱帶雨林永遠「生生不息」！',
    badge: {
      id: 'badge-md-l10-s5',
      stageId: 'stage-5',
      name: '海洋熱帶雨林金盃',
      subtitle: '珊瑚礁館最高榮譽',
      kind: 'trophy',
      accentColor: '#0369a1',
    },
  },
];
