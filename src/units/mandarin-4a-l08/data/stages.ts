import type { StageMeta } from '../../../types/unit';

export const MANDARIN_L08_ID = 'mandarin-4a-l08';

export const MANDARIN_L08_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '字音部件',
    title: '「屯」字偵探＆多音字館',
    subtitle: '「屯」部件筆畫、形近字與多音字語境辨析',
    ruleSummary:
      '「屯」放在左邊（頓）為避讓右側部件，第四筆寫成豎挑；放在右邊（純、鈍）空間開闊，第四筆維持豎曲鈎！辨認形近字（措／錯、柱／住、折／拆、帥／師、概／既）與多音字（倒、折、重），讀懂句子語境就能秒懂不死背！',
    badge: {
      id: 'badge-md-l08-s1',
      stageId: 'stage-1',
      name: '屯字筆畫放大鏡',
      subtitle: '部件多音偵探',
      kind: 'mandarin',
      accentColor: '#b91c1c',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '相似語詞',
    title: '相似詞＆語境替換站',
    subtitle: '相似詞升級替換、關鍵語詞與雨天擬聲詞',
    ruleSummary:
      '寫作文避免一直重複同一個詞！靈活運用「不知所措 ⇄ 慌張」、「頓時 ⇄ 立刻」、「中斷 ⇄ 停止」、「熱情助人 ⇄ 熱心」、「也許 ⇄ 大概」，搭配精準的擬聲詞（叭達叭達、嘩啦嘩啦、轟隆轟隆），文章馬上生動又有畫面！',
    badge: {
      id: 'badge-md-l08-s2',
      stageId: 'stage-2',
      name: '語境替換雨滴章',
      subtitle: '靈活詞彙達人',
      kind: 'mandarin',
      accentColor: '#0369a1',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '寫作擴寫',
    title: '慢動作「擴寫」導演室',
    subtitle: '拆解人物連續動作鏡頭，把短句擴寫成段落',
    ruleSummary:
      '「擴寫」不是亂加廢話，而是像電影慢動作一樣，把人物的眼神、腳步與手部動作一步步拍清楚（經過 ➔ 看了一眼 ➔ 倒退回來 ➔ 打開背包拿出紅傘），一句平淡短句就能變成動人的小段落！',
    badge: {
      id: 'badge-md-l08-s3',
      stageId: 'stage-3',
      name: '慢動作場記板章',
      subtitle: '連續動作小導演',
      kind: 'mandarin',
      accentColor: '#be123c',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '篇章結構',
    title: '倒敘法 vs. 順敘法時光機',
    subtitle: '雙軌時光軸破解倒敘懸念，分辨順敘與倒敘',
    ruleSummary:
      '「順敘法」從頭照時間先後一步步往下寫；「倒敘法」則是先拋出結果或現在畫面（如陽臺多了一把紅色雨傘）製造懸念、吸引好奇，再把時間倒轉回憶經過！兩種寫法各有妙用！',
    badge: {
      id: 'badge-md-l08-s4',
      stageId: 'stage-4',
      name: '倒敘時光羅盤章',
      subtitle: '篇章結構達人',
      kind: 'mandarin',
      accentColor: '#4338ca',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯思辨',
    title: '騎樓大俠邏輯挑戰室',
    subtitle: '動態 5 選 3：故事因果骨牌・騎樓矛盾法庭・抓錯／推理・大俠品德思辨',
    ruleSummary:
      '「江湖救急，義所當為！」成為平凡的大俠不需要飛簷走壁的超能力——只要細心觀察身邊需要幫助的人，在兼顧自身安全的前提下溫暖伸出援手，你就是最帥氣的日常大俠！',
    badge: {
      id: 'badge-md-l08-s5',
      stageId: 'stage-5',
      name: '平凡大俠紅傘金盃',
      subtitle: '俠義館最高榮譽',
      kind: 'trophy',
      accentColor: '#dc2626',
    },
  },
];
