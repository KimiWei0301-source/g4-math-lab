import type { StageMeta } from '../../../types/unit';

export const UNIT09_ID = 'math-4a-unit09';

export const UNIT09_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '9-1',
    title: '油箱裝填手',
    subtitle: '認識真分數、假分數和帶分數',
    ruleSummary:
      '假分數和帶分數的油量其實一樣多，只是一個「全部算散格」，一個「先算整桶再算散格」！',
    badge: {
      id: 'badge-stage-1',
      stageId: 'stage-1',
      name: '烈焰紅新秀賽車塗裝',
      subtitle: '精準掌握真分數、假分數與帶分數',
      kind: 'livery',
      accentColor: '#dc2626',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '9-2',
    title: '排位賽油量對決',
    subtitle: '假分數與帶分數互換＆比大小',
    ruleSummary:
      '比大小前先變成同一種記法！記住 1 整桶有幾格，就能秒算出總共有幾格。',
    badge: {
      id: 'badge-stage-2',
      stageId: 'stage-2',
      name: '排位賽竿位策略金盃',
      subtitle: '一眼看穿整桶與散格互換比大小',
      kind: 'trophy',
      accentColor: '#d97706',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '9-3',
    title: '進站加油與衝刺耗油',
    subtitle: '同分母加減與「開桶借位減法」',
    ruleSummary:
      '散格不夠減時，向整數借 1 桶，這台車 1 桶是幾格（分母），倒出來就是幾格！',
    badge: {
      id: 'badge-stage-3',
      stageId: 'stage-3',
      name: '極速維修站金扳手獎盃',
      subtitle: '熟練同分母進位打包與開桶借位',
      kind: 'trophy',
      accentColor: '#2563eb',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '9-4',
    title: '衝刺賽油量精算師',
    subtitle: '分數的整數倍（同分母連加）',
    ruleSummary:
      '跑很多圈時，油桶 1 桶分幾格（分母）從頭到尾都沒變，變多的是倒進去的格數（分子）！',
    badge: {
      id: 'badge-stage-4',
      stageId: 'stage-4',
      name: '世界冠軍黑金閃電塗裝',
      subtitle: '徹底搞懂分數整數倍分母不變原理',
      kind: 'livery',
      accentColor: '#059669',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯挑戰',
    title: '總監邏輯挑戰室',
    subtitle: '抓錯偵探・逆向倒推・多條件進站策略',
    ruleSummary:
      '真正懂分數，不只是照著算，還能幫別人抓出哪裡算錯、倒推原本的油量，更能配合條件排出最聰明的比賽策略！',
    badge: {
      id: 'badge-stage-5',
      stageId: 'stage-5',
      name: '車隊總監最高榮譽金盃',
      subtitle: '制霸抓錯除錯、逆向倒推與進站策略',
      kind: 'trophy',
      accentColor: '#b45309',
    },
  },
];
