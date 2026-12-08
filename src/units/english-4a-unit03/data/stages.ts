import type { StageMeta } from '../../../types/unit';

export const ENGLISH_UNIT03_ID = 'english-4a-unit03';

export const ENGLISH_UNIT03_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: 'Phonics',
    title: '魔法靜音 e 拼讀工坊',
    subtitle: '聽辨短母音 i 與長母音 i_e，動手加上「✨ 魔法 e」變身並分類字卡',
    ruleSummary:
      '短母音 i 唸起來短促（如 pin、kit）；字尾加上不發音的「靜音魔法 e」變成 i_e，就會讓 i 唸出自己的字母音（如 pine、kite）！',
    badge: {
      id: 'badge-eng3-s1',
      stageId: 'stage-1',
      name: '魔法 e 徽章',
      subtitle: 'Phonics 拼讀學徒',
      kind: 'english',
      accentColor: '#6366f1',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: 'Words',
    title: '失物招領分類台',
    subtitle: '聽發音拼出 6 種文具單字，並分辨 an eraser 與 a book／pen／ruler',
    ruleSummary:
      '六個文具單字裡，只有 eraser 是母音開頭的聲音，所以要說「an eraser」；其餘 book、marker、pen、pencil、ruler 都是「a」！',
    badge: {
      id: 'badge-eng3-s2',
      stageId: 'stage-2',
      name: '招領分類章',
      subtitle: '文具單字達人',
      kind: 'english',
      accentColor: '#0284c7',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: 'Pattern 1',
    title: '近 this 遠 that 距離雷達',
    subtitle: '觀察手上拿著（近）與手指遠方（遠），點擊詞塊組出正確單數問句',
    ruleSummary:
      '問「單數 1 樣東西」是不是對方的：離自己近（手上拿著）用「Is this your ...?」；離自己遠（指著遠方）用「Is that your ...?」！',
    badge: {
      id: 'badge-eng3-s3',
      stageId: 'stage-3',
      name: '距離雷達章',
      subtitle: 'this / that 觀察家',
      kind: 'english',
      accentColor: '#0f766e',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: 'Pattern 2',
    title: '誠實偵探對話台',
    subtitle: '比對失物線索誠實回應 Yes, it is. ／ No, it\'s not.，破解縮寫陷阱',
    ruleSummary:
      '誠實回答時，否定可以縮寫成「No, it\'s not.」，但肯定簡答「Yes, it is.」的 it is 在句尾，絕對不能縮寫成 Yes, it\'s. 喔！',
    badge: {
      id: 'badge-eng3-s4',
      stageId: 'stage-4',
      name: '誠實對話章',
      subtitle: '誠實回應偵探',
      kind: 'english',
      accentColor: '#d97706',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: 'Logic Lab',
    title: '英語偵探總監邏輯挑戰室',
    subtitle: '動態 5 選 3：3 問猜真相、矛盾法庭、抓錯／排除與多條件誠實歸還壓軸',
    ruleSummary:
      '真正的英語偵探會同時檢查「發音規則、a／an、近 this 遠 that、肯定不縮寫與顏色線索」，用英文把失物誠實交回主人手中！',
    badge: {
      id: 'badge-eng3-s5',
      stageId: 'stage-5',
      name: '英語偵探金盃',
      subtitle: '偵探社最高榮譽',
      kind: 'trophy',
      accentColor: '#4f46e5',
    },
  },
];
