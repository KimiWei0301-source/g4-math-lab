import type { StageMeta } from '../../../types/unit';

export const UNIT06_ID = 'math-4a-unit06';

export const UNIT06_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '6-1・6-3',
    title: '護盾邊長鍛造爐',
    subtitle: '以邊分類（正、等腰、不等邊）＆能量棒拼裝',
    ruleSummary:
      '不管三角形怎麼旋轉，三邊一樣長就是正三角形、兩邊一樣長就是等腰三角形，而且任意兩邊加起來一定要比第三邊長才能圍起來！',
    badge: {
      id: 'u6-badge-stage-1',
      stageId: 'stage-1',
      name: '三邊平衡水晶盾',
      subtitle: '用能量尺精準辨識正、等腰與不等邊',
      kind: 'shield',
      accentColor: '#7c3aed',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '6-2',
    title: '角度雷達道館',
    subtitle: '用 90° 直角能量角尺分辨銳角、直角、鈍角',
    ruleSummary:
      '每個三角形都至少有兩個銳角，分類要看最大的那個角：最大角大於 90° 是鈍角、等於 90° 是直角，三個角都小於 90° 才是銳角三角形！',
    badge: {
      id: 'u6-badge-stage-2',
      stageId: 'stage-2',
      name: '直角雷達星辰盾',
      subtitle: '一眼抓出最大角分辨銳角、直角與鈍角',
      kind: 'shield',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '6-1～6-3',
    title: '雙重屬性進化釘板',
    subtitle: '在互動釘板自由畫出符合邊＋角雙重條件的護盾',
    ruleSummary:
      '三角形可以同時擁有「邊的特色」和「角的特色」，不管畫得大或小、正放或斜放，只要邊長和角度條件都符合就完全正確！',
    badge: {
      id: 'u6-badge-stage-3',
      stageId: 'stage-3',
      name: '雙重進化菱光盾',
      subtitle: '自由在釘板鍛造等腰直角與各類進化護盾',
      kind: 'shield',
      accentColor: '#0d9488',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '6-4・6-5',
    title: '全等護盾疊合祭壇',
    subtitle: '旋轉翻轉疊合找出對應頂點、對應邊與對應角',
    ruleSummary:
      '兩個全等三角形旋轉或翻轉後大小形狀都不會變，找對應點和對應邊時，先認出「最長邊」和「最短邊」就能一眼對準！',
    badge: {
      id: 'u6-badge-stage-4',
      stageId: 'stage-4',
      name: '鏡像疊合聖光盾',
      subtitle: '破解旋轉與鏡像翻轉找出唯一對應關係',
      kind: 'shield',
      accentColor: '#db2777',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯挑戰',
    title: '道館館主邏輯挑戰室',
    subtitle: '幾何抓錯偵探・線索排除法・多條件釘板鍛造',
    ruleSummary:
      '真正懂三角形，不只是認得形狀，還能看穿錯誤的幾何說法、用線索刪去不可能的選項，更能在多重條件下創造出屬於自己的完美護盾！',
    badge: {
      id: 'u6-badge-stage-5',
      stageId: 'stage-5',
      name: '道館館主榮譽金盃',
      subtitle: '制霸幾何抓錯、線索排除與開放多條件鍛造',
      kind: 'trophy',
      accentColor: '#b45309',
    },
  },
];
