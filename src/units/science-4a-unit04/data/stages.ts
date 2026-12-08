import type { StageMeta } from '../../../types/unit';

export const SCIENCE_UNIT04_ID = 'science-4a-unit04';

export const SCIENCE_UNIT04_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '4-1',
    title: '燈泡點亮工程師',
    subtitle: '調整電池與燈泡接點修成通路，避開危險短路並控制開關',
    ruleSummary:
      '電池的正極和負極分別接上燈泡的側邊螺紋和底部錫點，形成沒有斷口的完整通路，燈泡才會發亮！如果正負極直接短接沒經過燈泡，就會短路讓電池發燙很危險！',
    badge: {
      id: 'badge-sci4-s1',
      stageId: 'stage-1',
      name: '通路點亮工程章',
      subtitle: '接點與通路專家',
      kind: 'science',
      accentColor: '#2563eb',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '4-2',
    title: '材質導電測試台',
    subtitle: '先預測生活物品導電性，再夾上電路通電驗證導體與不良導體',
    ruleSummary:
      '容易讓電流通過、使燈泡發亮的物品叫作導體，多數金屬和特別的鉛筆芯都是導體；像塑膠、橡皮擦、木頭和玻璃不容易導電，屬於不良導體！',
    badge: {
      id: 'badge-sci4-s2',
      stageId: 'stage-2',
      name: '導體探測認證章',
      subtitle: '導電材質鑑賞家',
      kind: 'science',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '4-3',
    title: '棒球場串並聯照明台',
    subtitle: '操作電池與燈泡串並聯亮度、親手拆燈驗證並翻轉 LED 極性',
    ruleSummary:
      '兩顆電池串聯能讓燈泡更亮，電池並聯亮度不變；兩顆燈泡並聯不只比較亮，拆掉一顆時另一顆還能照常發亮！而 LED 有方向性，長腳一定要接電池正極才會亮！',
    badge: {
      id: 'badge-sci4-s3',
      stageId: 'stage-3',
      name: '球場照明串並聯章',
      subtitle: '串並聯與 LED 大師',
      kind: 'science',
      accentColor: '#4f46e5',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '4-3',
    title: '用電安全與電池回收站',
    subtitle: '正確分類回收廢電池，巡檢球場休息室與居家用電安全守則',
    ruleSummary:
      '廢乾電池、充電電池和鈕扣電池含有重金屬，絕對不能丟進一般垃圾桶，要交給回收站！平常記得手濕不碰插頭、插座不超載、拔插頭握住插頭本體才安全！',
    badge: {
      id: 'badge-sci4-s4',
      stageId: 'stage-4',
      name: '用電安全回收章',
      subtitle: '綠能安全巡檢官',
      kind: 'science',
      accentColor: '#059669',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯挑戰',
    title: '首席電機工程師邏輯挑戰室',
    subtitle: '動態 5 選 3：因果骨牌・矛盾法庭・抓錯／除錯逆推・棒球場配電總監',
    ruleSummary:
      '真正的首席電機工程師能一眼識破串並聯與 LED 的迷思、從線路圖推理出唯一故障點，並結合導體開關與並聯電路，打造既明亮又不會全場熄燈的安全照明！',
    badge: {
      id: 'badge-sci4-s5',
      stageId: 'stage-5',
      name: '首席電機師金盃',
      subtitle: '配電室最高榮譽',
      kind: 'trophy',
      accentColor: '#d97706',
    },
  },
];
