import type { StageMeta } from '../../../types/unit';

export const ENGLISH_UNIT04_ID = 'english-4a-unit04';

export const ENGLISH_UNIT04_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: 'Phonics',
    title: '魔法靜音 o_e 拼讀工坊',
    subtitle: '聽辨短母音 o 與長母音 o_e，動手加上「✨ 魔法 e」變身並分類字卡',
    ruleSummary:
      '短母音 o 唸起來短促（如 not、hop）；字尾加上不發音的「靜音魔法 e」變成 o_e，就會讓 o 唸出自己的字母音（如 note、hope）！',
    badge: {
      id: 'badge-eng4-s1',
      stageId: 'stage-1',
      name: '魔法 o_e 徽章',
      subtitle: 'Phonics 拼讀指揮官',
      kind: 'english',
      accentColor: '#0e7490',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: 'Words',
    title: '教室方位與防災裝備箱',
    subtitle: '用 in / on / under 描述空間位置，並拼讀 box / chair / desk',
    ruleSummary:
      '看接觸與包圍分辨方位：被裝在裡面用「in」、貼在表面上方用「on」、躲在底下空間用「under」！搭配名詞 box、chair、desk 就能說清位置！',
    badge: {
      id: 'badge-eng4-s2',
      stageId: 'stage-2',
      name: '方位探索章',
      subtitle: '空間介系詞達人',
      kind: 'english',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: 'Patterns',
    title: "Where's 尋寶雷達站",
    subtitle: "組出 Where's the ...? 與 It's ... 問答句，再直接點擊教室熱區尋寶",
    ruleSummary:
      "問「單數 1 樣東西在哪裡」用「Where's the ...?」，回答用「It's in / on / under the ...」，先看介系詞再找物品就能秒速定位！",
    badge: {
      id: 'badge-eng4-s3',
      stageId: 'stage-3',
      name: '尋寶雷達章',
      subtitle: '教室定位專家',
      kind: 'english',
      accentColor: '#059669',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: 'Safety Drill',
    title: '地震防災演練指揮官',
    subtitle: '熟記 Drop ➔ Cover ➔ Hold on 順序、選對安全掩蔽點與巡檢防災準備',
    ruleSummary:
      '地震來了別慌張！牢記保命三步驟「Drop（趴下）➔ Cover（掩護）➔ Hold on（穩住）」，躲在堅固課桌下（under the desk）並遠離玻璃窗與高櫃！',
    badge: {
      id: 'badge-eng4-s4',
      stageId: 'stage-4',
      name: '防災演練章',
      subtitle: '校園安全守護者',
      kind: 'english',
      accentColor: '#d97706',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: 'Logic Lab',
    title: '英語防災總監邏輯挑戰室',
    subtitle: '動態 5 選 3：3 問猜真相、矛盾法庭、抓錯／排除與多解物資部署壓軸',
    ruleSummary:
      '優秀的防災總監能精準讀懂每句英文方位指令（含否定條件 Don\'t put...），在確保走道與座椅安全的前提下完成靈活部署！',
    badge: {
      id: 'badge-eng4-s5',
      stageId: 'stage-5',
      name: '防災指揮官金盃',
      subtitle: 'Unit 4 最高榮譽',
      kind: 'trophy',
      accentColor: '#0e7490',
    },
  },
];
