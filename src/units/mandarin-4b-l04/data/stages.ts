import type { StageMeta } from '../../../types/unit';

export const MANDARIN_4B_L04_ID = 'mandarin-4b-l04' as const;

export const MANDARIN_4B_L04_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '部件量詞',
    title: '部件＆量詞辨字港灣站',
    subtitle: '形近字「戴／帶・艘／搜・盔／虧・召／招」、部首與量詞',
    ruleSummary:
      '從部首與字義輕鬆分辨「戴（戈部・戴銀盔）vs. 帶」「艘（舟部・一艘拼板舟）vs. 搜」「盔（皿部）vs. 虧」「召（口部・召喚）vs. 招」，再熟練「一艘艘拼板舟、一串串飛魚」等精準量詞！',
    badge: {
      id: 'badge-md-4b-l04-s1',
      stageId: 'stage-1',
      name: '拼板舟紋辨字章',
      subtitle: '部件量詞港灣手',
      kind: 'mandarin',
      accentColor: '#0369a1',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '文化語詞',
    title: '達悟文化語詞＆成語站',
    subtitle: '阿里棒棒、拼板舟、銀盔、召喚、生生不息與抓誤用',
    ruleSummary:
      '「阿里棒棒」是達悟族語對飛魚的稱呼；配戴「銀盔」、划著「拼板舟」、向大海「召喚」飛魚，再守住「不貪求、不剩餘」的倫理，祈求海洋資源「生生不息」！',
    badge: {
      id: 'badge-md-4b-l04-s2',
      stageId: 'stage-2',
      name: '銀盔浪花語詞章',
      subtitle: '達悟文化詞彙通',
      kind: 'mandarin',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '詩歌修辭',
    title: '呼告＆頂真修辭節奏台',
    subtitle: '辨識呼告與頂真修辭，互動接龍拼出環環相扣的頂真句',
    ruleSummary:
      '「阿里棒棒！阿里棒棒！」直接向飛魚呼喊是「呼告」；「讓家人安心等待，等待我們捕魚回來」「期待天神再賜予，賜予下一個豐收的捕魚季」前後詞首尾相連是「頂真」，讓詩歌節奏悠揚動聽！',
    badge: {
      id: 'badge-md-4b-l04-s3',
      stageId: 'stage-3',
      name: '海潮頂真節奏章',
      subtitle: '詩歌修辭領唱員',
      kind: 'mandarin',
      accentColor: '#0e7490',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '時節永續',
    title: '三月招魚祭 ➔ 八月共享永續圖',
    subtitle: '蘭嶼開季召喚祈福 vs. 八月全家共享與海洋永續倫理',
    ruleSummary:
      '三月蘭嶼開季舉行招魚祭，勇士戴銀盔高舉雄雞召喚飛魚並祈求平安豐足；八月飛魚季結束，一串串飛魚張掛屋前全家共享，堅守「不貪求、不剩餘」的永續智慧，讓大海年年豐收！',
    badge: {
      id: 'badge-md-4b-l04-s4',
      stageId: 'stage-4',
      name: '飛魚星海永續章',
      subtitle: '海洋倫理守護者',
      kind: 'mandarin',
      accentColor: '#0f766e',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯思辨',
    title: '蘭嶼永續邏輯挑戰室',
    subtitle: '動態 6 選 3：永續骨牌・海灣矛盾法庭・抓錯／推理・文化永續',
    ruleSummary:
      '尊重達悟族拼板舟與飛魚祭傳統規範，學習「不貪求、不剩餘、生生不息」的海洋智慧，讓我們一起成為有禮貌、懂永續的海洋與文化守護者！',
    badge: {
      id: 'badge-md-4b-l04-s5',
      stageId: 'stage-5',
      name: '蘭嶼飛魚永續金盃',
      subtitle: '飛魚星海灣最高榮譽',
      kind: 'trophy',
      accentColor: '#075985',
    },
  },
];
