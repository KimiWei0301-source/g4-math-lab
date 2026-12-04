import type { StageMeta } from '../../../types/unit';

export const UNIT08_ID = 'math-4a-unit08';

export const UNIT08_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '8-1・8-2',
    title: '球袋管理員',
    subtitle: '同級運算由左而右（加減・乘除・括號優先）',
    ruleSummary:
      '算式裡只有加減、或只有乘除，而且沒有括號時，要像排隊一樣「由左而右」依序算；有括號時就要先算括號裡面！',
    badge: {
      id: 'u8-badge-stage-1',
      stageId: 'stage-1',
      name: '球袋管理金手套',
      subtitle: '穩守同級運算由左而右的節奏',
      kind: 'baseball',
      accentColor: '#15803d',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '8-3・8-4',
    title: '球場販賣部收銀機',
    subtitle: '為什麼先乘除後加減（杜絕天價帳單）',
    ruleSummary:
      '沒有括號時，乘和除代表「有好幾份」或「要平分」，一定要先算乘除，再跟其他項目相加減，帳單才不會算錯！',
    badge: {
      id: 'u8-badge-stage-2',
      stageId: 'stage-2',
      name: '販賣部精算金盾',
      subtitle: '一眼看穿先乘除後加減的帳單原理',
      kind: 'baseball',
      accentColor: '#dc2626',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '括號併式',
    title: '套餐括號包裝機',
    subtitle: '何時要加括號、何時不用多加括號',
    ruleSummary:
      '括號就像「先打包成一組」！只有需要改變原本「先乘除、後加減」順序的時候，才要幫先算的動作加上括號。',
    badge: {
      id: 'u8-badge-stage-3',
      stageId: 'stage-3',
      name: '完美套餐銀棒徽章',
      subtitle: '精準判斷何時該加括號、絕不盲目亂加',
      kind: 'baseball',
      accentColor: '#2563eb',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '8-5',
    title: '逐次減項計分板',
    subtitle: '四則混合標準三行逐次減項拆解',
    ruleSummary:
      '寫逐次減項時，先把優先區塊算成數字，還沒算到的數字和符號要乖乖留在原本的位置照抄下來！',
    badge: {
      id: 'u8-badge-stage-4',
      stageId: 'stage-4',
      name: '逐次減項全壘打獎牌',
      subtitle: '熟練標準三行拆解與未算數字原位保留',
      kind: 'baseball',
      accentColor: '#0f766e',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯挑戰',
    title: '總教練邏輯挑戰室',
    subtitle: '抓錯偵探・遮字倒推・球隊預算採買總監',
    ruleSummary:
      '真正會四則運算，不只會照順序算，還能抓出算式哪裡排錯順序、從結果倒推神秘數字，更能自己精算預算排出最棒的採買策略！',
    badge: {
      id: 'u8-badge-stage-5',
      stageId: 'stage-5',
      name: '總教練冠軍金盃',
      subtitle: '制霸抓錯除錯、遮字倒推與預算決策',
      kind: 'trophy',
      accentColor: '#b45309',
    },
  },
];
