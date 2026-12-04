import type { StageMeta } from '../../../types/unit';

export const UNIT07_ID = 'math-4a-unit07';

export const UNIT07_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '7-1',
    title: '計時晶片組裝台',
    subtitle: '用 1 整塊、0.1 能量條與 0.01 微晶格拼出二位小數',
    ruleSummary:
      '小數點右邊第一位是十分位（0.1）、第二位是百分位（0.01）；滿 10 個 0.01 會進位成 1 個 0.1，滿 10 個 0.1 會進位成 1，沒有值的位子一定要用 0 佔位！',
    badge: {
      id: 'badge-u7-s1',
      stageId: 'stage-1',
      name: '微晶計時晶片章',
      subtitle: '二位小數位值大師',
      kind: 'timing',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '7-2',
    title: '賽車整備捲尺站',
    subtitle: '用「1 公尺＝100 公分」精準換算車身與尾翼尺寸',
    ruleSummary:
      '1 公尺等於 100 公分，所以 1 公分就是 0.01 公尺；遇到不到 10 公分的零頭（像 8 公分），記得寫成 0.08 公尺，十分位一定要補 0！',
    badge: {
      id: 'badge-u7-s2',
      stageId: 'stage-2',
      name: '精準空力捲尺章',
      subtitle: '公尺公分換算達人',
      kind: 'timing',
      accentColor: '#0d9488',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '7-3',
    title: '排位賽計時塔對決',
    subtitle: '破除「位數多就大」迷思，從高位逐位比大小',
    ruleSummary:
      '比小數大小不是看字數多寡！要先從最左邊的個位比起，一樣再比十分位、最後比百分位；小數最尾巴補 0（像 2.5 和 2.50）大小完全一樣！',
    badge: {
      id: 'badge-u7-s3',
      stageId: 'stage-3',
      name: '頭排桿位測速章',
      subtitle: '小數大小判讀專家',
      kind: 'timing',
      accentColor: '#2563eb',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '7-4',
    title: '進站秒差直式計時板',
    subtitle: '親手移動對齊小數點直線，再精算二位小數加減',
    ruleSummary:
      '算小數加減直式時，一定要把「小數點上下對齊」，個位對個位、十分位對十分位、百分位對百分位；整數減小數時，要把整數看成補了 .00 再借位！',
    badge: {
      id: 'badge-u7-s4',
      stageId: 'stage-4',
      name: '毫秒直式對齊章',
      subtitle: '小數加減精算技師',
      kind: 'timing',
      accentColor: '#4f46e5',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯挑戰',
    title: '賽事總監邏輯挑戰室',
    subtitle: '計時員抓錯偵探・秒差逆向倒推・空力零件配重總監',
    ruleSummary:
      '真正懂小數，不只會算加減，還能看穿沒對齊小數點或漏寫 0 的漏洞、讀懂「快就是秒數少」的因果關係，更能精準搭配多組小數配重達成任務！',
    badge: {
      id: 'badge-u7-s5',
      stageId: 'stage-5',
      name: '賽事總監金盃',
      subtitle: 'F1 計時塔最高榮譽',
      kind: 'trophy',
      accentColor: '#d97706',
    },
  },
];
