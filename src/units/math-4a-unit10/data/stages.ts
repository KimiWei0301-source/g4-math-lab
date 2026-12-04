import type { StageMeta } from '../../../types/unit';

export const UNIT10_ID = 'math-4a-unit10';

export const UNIT10_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '10-1・10-4',
    title: '球探看圖入門',
    subtitle: '報讀一格多單位、省略符號與橫式長條圖',
    ruleSummary:
      '讀長條圖前要先看橫軸、縱軸和「一格代表多少」！看到波浪省略符號時，代表下面跳過了一大段數字，一定要對齊軸線標示的實際刻度讀數！',
    badge: {
      id: 'badge-u10-s1',
      stageId: 'stage-1',
      name: '鷹眼讀圖球探章',
      subtitle: '刻度與省略符號專家',
      kind: 'charts',
      accentColor: '#ea580c',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '10-2',
    title: '安打長條繪圖師',
    subtitle: '對照球員統計表，親手畫出整格與半格長條圖',
    ruleSummary:
      '畫長條圖時，先看清楚縱軸一格代表多少：剛好整格就畫到實線上；如果是剛好一半的數字（像一格 10 的 25），就要精準畫在兩條刻度線正中間！',
    badge: {
      id: 'badge-u10-s2',
      stageId: 'stage-2',
      name: '精準長條繪圖章',
      subtitle: '整格半格作圖達人',
      kind: 'charts',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '10-3',
    title: '王牌投手球速折線圖',
    subtitle: '看懂折線圖的讀點、高低差、最陡變化與持平趨勢',
    ruleSummary:
      '折線圖最擅長看數字的變化趨勢：線越陡代表那一段變化越大、水平線代表持平沒變，找變化最大要看「相鄰兩點的落差」，不是只找最高點！',
    badge: {
      id: 'badge-u10-s3',
      stageId: 'stage-3',
      name: '王牌球速趨勢章',
      subtitle: '折線變化判讀大師',
      kind: 'charts',
      accentColor: '#7c3aed',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '10-4',
    title: '主客場雙強對決圖',
    subtitle: '對照圖例報讀紅藍雙隊並列長條圖、找最大差距與合計',
    ruleSummary:
      '看並列長條圖第一步一定要先看「圖例顏色」分清楚紅隊與藍隊！比差距看同一場兩支長條的高低落差，算合計就把兩支讀出來的數字加起來！',
    badge: {
      id: 'badge-u10-s4',
      stageId: 'stage-4',
      name: '雙強數據對決章',
      subtitle: '並列長條圖分析師',
      kind: 'charts',
      accentColor: '#dc2626',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯挑戰',
    title: '球團總經理邏輯挑戰室',
    subtitle: '播報員抓錯偵探・墨水汙損倒推・訓練目標長條圖規劃總監',
    ruleSummary:
      '真正的數據總經理不只會讀刻度，更能一眼識破省略符號與圖例的視覺陷阱、從總和反推出被蓋住的缺漏數據，並在多重條件下規劃出最佳長條藍圖！',
    badge: {
      id: 'badge-u10-s5',
      stageId: 'stage-5',
      name: '總經理冠軍盃',
      subtitle: '棒球情報室最高榮譽',
      kind: 'trophy',
      accentColor: '#d97706',
    },
  },
];
