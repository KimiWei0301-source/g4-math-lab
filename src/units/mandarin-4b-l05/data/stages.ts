import type { StageMeta } from '../../../types/unit';

export const MANDARIN_4B_L05_ID = 'mandarin-4b-l05' as const;

export const MANDARIN_4B_L05_STAGES: StageMeta[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    sectionCode: '字音部件',
    title: '形近字＆多音字世界站',
    subtitle: '本課形近字、部首線索與多音字「長／樂／為」語境辨析',
    ruleSummary:
      '辨認形近字先看部首表意：示部「祝」與祈福有關、足部「躍」代表跳躍、風部「飄」隨風飛舞、目部「盼」是用眼遠望期待；遇多音字「長（成長 ㄓㄤˇ vs. 長長 ㄔㄤˊ）」「樂（快樂 ㄌㄜˋ vs. 音樂 ㄩㄝˋ）」「為（專為 ㄨㄟˋ vs. 成為 ㄨㄟˊ）」依詞義唸準就不混淆！',
    badge: {
      id: 'badge-md-4b-l05-s1',
      stageId: 'stage-1',
      name: '世界字音羅盤章',
      subtitle: '形近多音辨字家',
      kind: 'mandarin',
      accentColor: '#e11d48',
    },
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    sectionCode: '節慶詞彙',
    title: '節慶祝賀語詞＆成語站',
    subtitle: '「慶祝、魚躍龍門、期許」情境選詞與誤用抓錯',
    ruleSummary:
      '「魚躍龍門」比喻勇敢突破難關、朝向美好前程；「期許」是長輩或自己對未來的期望與勉勵；「慶祝」用於值得歡喜的節日與成就。善用這些祝福語詞，就能精準傳遞節慶暖意！',
    badge: {
      id: 'badge-md-4b-l05-s2',
      stageId: 'stage-2',
      name: '鯉魚祝福成語章',
      subtitle: '節慶詞彙鑑賞師',
      kind: 'mandarin',
      accentColor: '#f43f5e',
    },
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    sectionCode: '分類比較',
    title: '世界兒童節文化對照盤',
    subtitle: '互動探索各國兒童節習俗寓意，練就分類比較閱讀法',
    ruleSummary:
      '閱讀介紹多元文化的說明文時，可用「日期、代表物品、祝福寓意」三面向分類比較：像臺灣四月四日重視童玩與親子陪伴、日本五月五日高掛鯉魚旗期許魚躍龍門、三月三日擺設雛人形祝福平安，形式各異但疼愛孩子的心意相通！',
    badge: {
      id: 'badge-md-4b-l05-s3',
      stageId: 'stage-3',
      name: '多元文化對照章',
      subtitle: '分類比較閱讀家',
      kind: 'mandarin',
      accentColor: '#be123c',
    },
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    sectionCode: '統整活動二',
    title: '轉折句＆說明方式判別台',
    subtitle: '辨識前後語意相反相對的轉折句與說明文「總分總」結構',
    ruleSummary:
      '轉折句的前後分句意思相反或相對，常用「雖然……但是……」或「卻……」串連；說明文常採「總說點題 ➔ 分說舉例比較 ➔ 總結收束」的總分總架構，抓住關鍵轉折詞與段落功能，閱讀文章立刻脈絡分明！',
    badge: {
      id: 'badge-md-4b-l05-s4',
      stageId: 'stage-4',
      name: '轉折總分架構章',
      subtitle: '說明結構解析師',
      kind: 'mandarin',
      accentColor: '#db2777',
    },
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    sectionCode: '邏輯思辨',
    title: '跨文化邏輯挑戰室',
    subtitle: '動態 6 選 3：節慶骨牌・文化矛盾法庭・抓錯／推理・多元尊重',
    ruleSummary:
      '當我們學會用分類比較看懂各國節慶背後的祝福，就能用好奇、欣賞與尊重取代刻板印象——每一份來自世界角落的兒童節心意，都值得我們溫柔相待！',
    badge: {
      id: 'badge-md-4b-l05-s5',
      stageId: 'stage-5',
      name: '世界兒童日和平金盃',
      subtitle: '兒童日博覽館最高榮譽',
      kind: 'trophy',
      accentColor: '#9f1239',
    },
  },
];
