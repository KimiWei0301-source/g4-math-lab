import type { StageMeta } from '../../../types/unit';

export const SCIENCE_UNIT03_ID = 'science-4a-unit03';

export const SCIENCE_UNIT03_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '3-1',
    title: '影子方向實驗桌',
    subtitle: '動手調整光源位置與物體遠近，發現光直線前進與影子規律',
    ruleSummary:
      '光會沿著直線前進，碰到不透光物體就被擋住形成影子！影子永遠躲在光源的反方向，光源越低影子越長，物體越靠近光源影子越大！',
    badge: {
      id: 'badge-sci3-s1',
      stageId: 'stage-1',
      name: '光影追光實驗章',
      subtitle: '影子方向與大小達人',
      kind: 'science',
      accentColor: '#d97706',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '3-2',
    title: '精靈神殿鏡面迷宮',
    subtitle: '旋轉平面鏡改變光束行進方向，引導光線繞過石牆照亮水晶',
    ruleSummary:
      '平面鏡能把直直前進的光反彈轉彎！調整鏡面擺放方向，就能讓光線像打撞球一樣繞過石牆，精準照亮遠方的能量水晶！',
    badge: {
      id: 'badge-sci3-s2',
      stageId: 'stage-2',
      name: '神殿鏡面引光章',
      subtitle: '平面鏡反射大師',
      kind: 'science',
      accentColor: '#0d9488',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '3-3',
    title: '太陽能賽車充電站',
    subtitle: '調整車頂太陽能板迎光除陰影，認識太陽能科技與遮光因果',
    ruleSummary:
      '太陽能板能把太陽光轉換成電能，必須正面朝向陽光而且不能被陰影遮住，發電效果才最好；一旦陽光被烏雲或隧道擋住，電力就會減弱或停止！',
    badge: {
      id: 'badge-sci3-s3',
      stageId: 'stage-3',
      name: '太陽能極速充能章',
      subtitle: '光熱應用工程師',
      kind: 'science',
      accentColor: '#ea580c',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '3-3',
    title: '低碳小鎮能源調度',
    subtitle: '分辨再生與非再生能源，做出讓小鎮天空清淨的節能減碳決策',
    ruleSummary:
      '太陽能、風力和水力能自然補充，屬於再生能源；煤炭、石油和天然氣用完很難再生，屬於非再生能源。日常隨手節電減碳，就能守護乾淨的天空！',
    badge: {
      id: 'badge-sci3-s4',
      stageId: 'stage-4',
      name: '低碳綠能守護章',
      subtitle: '節能減碳小鎮長',
      kind: 'science',
      accentColor: '#059669',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯挑戰',
    title: '首席科學家邏輯挑戰室',
    subtitle: '動態 5 選 3：因果骨牌・矛盾法庭・抓錯／暗房逆推・低碳小鎮供電總監',
    ruleSummary:
      '真正的小小科學家不只背結論，更能用光直線前進與反射原理識破生活迷思、從光影線索倒推暗箱機關，並在發電、低碳與夜間穩定之間規劃出最佳能源組合！',
    badge: {
      id: 'badge-sci3-s5',
      stageId: 'stage-5',
      name: '首席科學家金盃',
      subtitle: '光能基地最高榮譽',
      kind: 'trophy',
      accentColor: '#b45309',
    },
  },
];
