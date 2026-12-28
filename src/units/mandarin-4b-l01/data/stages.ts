import type { StageMeta } from '../../../types/unit';

export const MANDARIN_4B_L01_ID = 'mandarin-4b-l01';

export const MANDARIN_4B_L01_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '字音部件',
    title: '「甲／申」辨字＆多音字稻田站',
    subtitle: '部件「甲／申」、本課形近字與多音字語境選音',
    ruleSummary:
      '觀察字形結構就能秒分「甲」（上平不出頭：鴨、押、匣）與「申」（上下皆出頭：伸、神、紳）；再結合部首與上下文語境辨析「穗／惠、禾／木、季／李、壓／押」與多音字「間、種、長、數」，閱讀寫字都精準！',
    badge: {
      id: 'badge-md-4b-l01-s1',
      stageId: 'stage-1',
      name: '甲申稻苗辨字章',
      subtitle: '部件多音巡田員',
      kind: 'mandarin',
      accentColor: '#15803d',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '雙關語詞',
    title: '語詞與「甲甲甲」雙關解碼',
    subtitle: '「甲甲甲」雙關、雄赳赳氣昂昂與語詞抓誤用',
    ruleSummary:
      '詩中的「甲甲甲」一語雙關，既像鴨子開心的叫聲，又讚美稻米是特優「甲等」好米；搭配「雄赳赳氣昂昂、繼續、季節、自然農法」靈活運用於生活語境，讓表達更有畫面感！',
    badge: {
      id: 'badge-md-4b-l01-s2',
      stageId: 'stage-2',
      name: '甲等金米語詞章',
      subtitle: '雙關語彙解碼師',
      kind: 'mandarin',
      accentColor: '#16a34a',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '圖像詩台',
    title: '互動 5×5 圖像詩動畫台',
    subtitle: '四階段「苗➔禾➔稻➔穗」演變與鴨字退場巧思',
    ruleSummary:
      '林世仁將文字排成四幅 5×5 水田方陣，讓讀者親眼看見稻子從嫩綠「苗」、青綠「禾」、綠黃交錯「稻」長成金黃「穗」；當稻穗成熟轉黃，「鴨」字隨之功成身退，藏著護稻與豐收的雙重巧思！',
    badge: {
      id: 'badge-md-4b-l01-s3',
      stageId: 'stage-3',
      name: '稻浪圖像詩人章',
      subtitle: '五乘五詩畫鑑賞家',
      kind: 'mandarin',
      accentColor: '#059669',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '自然農法',
    title: '稻間鴨自然農法分工板',
    subtitle: '小鴨四大護稻任務與自然農法 vs. 農藥辨析',
    ruleSummary:
      '稻間鴨是水田裡的全能小幫手：吃掉害蟲與福壽螺、啄除雜草、踩實鬆軟稻根、鴨糞化為天然有機肥料；不噴灑化學農藥的自然農法，既守住土地生機，也種出讓人安心的甲等好米！',
    badge: {
      id: 'badge-md-4b-l01-s4',
      stageId: 'stage-4',
      name: '稻鴨共生農法章',
      subtitle: '友善土地分工長',
      kind: 'mandarin',
      accentColor: '#65a30d',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯思辨',
    title: '稻田生態邏輯挑戰室',
    subtitle: '動態 6 選 3：因果骨牌・矛盾法庭・抓錯／推理・生態思辨',
    ruleSummary:
      '把因果推理、交叉比對與自然農法精神帶進生活：尊重生命、支持友善耕作、珍惜盤中每一粒飽滿米飯，你就是守護台灣稻田生生不息的金牌農法小達人！',
    badge: {
      id: 'badge-md-4b-l01-s5',
      stageId: 'stage-5',
      name: '金穗稻間鴨生態金盃',
      subtitle: '稻田圖像詩工坊最高榮譽',
      kind: 'trophy',
      accentColor: '#ca8a04',
    },
  },
];
