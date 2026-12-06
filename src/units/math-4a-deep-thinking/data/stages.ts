import type { StageMeta } from '../../../types/unit';

export const MATH_DEEP_THINKING_ID = 'math-4a-deep-thinking';

export const DEEP_THINKING_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '結構推演',
    title: '變因推演雷達',
    subtitle: '動一個數，不硬算直接猜答案變大、變小還是不變，以及相差多少',
    ruleSummary:
      '真正厲害的數學家不急著硬算！先觀察「哪裡沒變、哪裡變了」，減數變大會讓差變小、乘數多 1 會多出整個另一數、兩邊同步增減可能互相抵銷！',
    badge: {
      id: 'badge-dt-s1',
      stageId: 'stage-1',
      name: '變因雷達章',
      subtitle: '結構推演洞察家',
      kind: 'shield',
      accentColor: '#b45309',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '邏輯舉證',
    title: '反例獵人法庭',
    subtitle: '判斷「永遠／有時／絕不成立」，並親手在釘板、鍵盤或算式上造出反例',
    ruleSummary:
      '要推翻一句「一定成立」的說法，不需要算一萬次，只要親手造出「1 個反例」就能成功破案！但也要會分辨真正永遠成立與絕不成立的數學事實。',
    badge: {
      id: 'badge-dt-s2',
      stageId: 'stage-2',
      name: '反例獵人章',
      subtitle: '邏輯舉證檢察官',
      kind: 'shield',
      accentColor: '#7c3aed',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: 'WODB 多視角',
    title: '四選一：誰最特別？',
    subtitle: '沒有唯一標準答案！換兩個不同角度，找出四宮格裡各自獨一無二的理由',
    ruleSummary:
      '數學不只一種看法！同一個四宮格裡，每個分數、小數、三角形或算式都能憑「只有自己符合、其餘三個都不符」的特徵成為最特別的主角！',
    badge: {
      id: 'badge-dt-s3',
      stageId: 'stage-3',
      name: '多視角星章',
      subtitle: 'WODB 創意思考家',
      kind: 'shield',
      accentColor: '#0f766e',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '逆向造題',
    title: '換你當出題總監',
    subtitle: '排數字牌湊目標或最大答案，並親手設計必借位的小數與帶分數減法題',
    ruleSummary:
      '會算題目很棒，會「自己出題」更厲害！想設計一定要借位的減法，只要讓被減數的百分位（或分子散格）比減數小，就能創造出無數道好題目！',
    badge: {
      id: 'badge-dt-s4',
      stageId: 'stage-4',
      name: '出題總監章',
      subtitle: '逆向建構設計師',
      kind: 'shield',
      accentColor: '#0369a1',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '跨單元決賽',
    title: 'F1 × 棒球 × 精靈：跨單元總決賽',
    subtitle: '拆掉單元標籤！連續整合統計圖、小數、分數、四則與三角形護盾挑戰',
    ruleSummary:
      '真實世界的問題不會貼上「第幾單元」標籤！能把看圖、小數秒差、同分母分數、兩步驟併式與幾何釘板靈活串起來，就是真正的深度思考大師！',
    badge: {
      id: 'badge-dt-s5',
      stageId: 'stage-5',
      name: '深度思考大滿貫金盃',
      subtitle: '思考館最高榮譽',
      kind: 'trophy',
      accentColor: '#d97706',
    },
  },
];
