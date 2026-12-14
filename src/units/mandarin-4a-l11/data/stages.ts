import type { StageMeta } from '../../../types/unit';

export const MANDARIN_L11_ID = 'mandarin-4a-l11';

export const MANDARIN_L11_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '字音部件',
    title: '「刀／刁」辨字探測站',
    subtitle: '部件「刀／刁」、多音字「間／鑽」與形近字',
    ruleSummary:
      '「叨、召、初」含第二筆撇出頭的「刀」，「叼」含第二筆提不出頭的「刁」表示用嘴銜住；多音字「間（紅白相間 ㄐㄧㄢˋ vs. 中間 ㄐㄧㄢ）」「鑽（鑽進去 ㄗㄨㄢ vs. 鑽石 ㄗㄨㄢˋ）」和形近字「沉／沈、潮／朝、纏／蟬、嘗／常」，看字義和部首就能精準秒判！',
    badge: {
      id: 'badge-md-l11-s1',
      stageId: 'stage-1',
      name: '刀刁聲納探測章',
      subtitle: '部件多音領航員',
      kind: 'mandarin',
      accentColor: '#1d4ed8',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '標點短語',
    title: '破折號＆短語拼裝台',
    subtitle: '破折號三大用法 vs. 刪節號、短語與課文詞彙',
    ruleSummary:
      '破折號「——」常表示聲音延長（嗚——）、補充說明或語意轉折，而刪節號「……」多用來表示列舉未完或語氣斷續；再善用「（疊字副詞）的＋（動詞）＋好多＋（名詞）」和「紅白相間、異口同聲、輕飄飄、不知情、嘗鮮」，句子立體又生動！',
    badge: {
      id: 'badge-md-l11-s2',
      stageId: 'stage-2',
      name: '破折號短語領航章',
      subtitle: '標點短語解碼師',
      kind: 'mandarin',
      accentColor: '#0369a1',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '反諷透視',
    title: '美食島真相透視鏡',
    subtitle: '動物視角 vs. 垃圾真相、反諷與留白解讀',
    ruleSummary:
      '透過海底透視鏡揭開真相：紅白水母是塑膠袋、白色蝦子是塑膠湯匙、浮游生物是塑膠微粒、特別海藻是廢棄漁網！作者用「美食島」反諷並讓星星只問不答，正是邀請人類反思並用行動守護大海！',
    badge: {
      id: 'badge-md-l11-s3',
      stageId: 'stage-3',
      name: '海底透視真相章',
      subtitle: '反諷視角破案員',
      kind: 'mandarin',
      accentColor: '#0f766e',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '文體波浪',
    title: '先喜後憂故事波浪線',
    subtitle: '順敘四階段、小燈籠魚轉折與 L10 跨課對照',
    ruleSummary:
      '《美食島》採順敘法鋪陳「開端驚喜 ➔ 發展嘗鮮 ➔ 小燈籠魚哭喊遇險轉折 ➔ 星星浪潮留白」，呈現先喜後憂的強烈情緒波浪；對照 L10 說明文與 L11 反諷童話，看見兩種文體守護海洋的不同力量！',
    badge: {
      id: 'badge-md-l11-s4',
      stageId: 'stage-4',
      name: '先喜後憂浪潮章',
      subtitle: '敘事結構航海家',
      kind: 'mandarin',
      accentColor: '#2563eb',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯思辨',
    title: '守護蔚藍邏輯挑戰室',
    subtitle: '動態 5 選 3：減塑骨牌・海域矛盾法庭・抓錯／推理・源頭減塑',
    ruleSummary:
      '海上的垃圾島源自陸地日常的一次性塑膠！看清海洋減塑因果鏈與巡查線索，從自備環保餐具、水壺與提袋的源頭減塑做起，就能用行動溫柔回答星星與浪潮的等待！',
    badge: {
      id: 'badge-md-l11-s5',
      stageId: 'stage-5',
      name: '蔚藍無塑守護金盃',
      subtitle: '美食島艦最高榮譽',
      kind: 'trophy',
      accentColor: '#1e40af',
    },
  },
];
