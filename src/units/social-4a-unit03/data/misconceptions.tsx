import type { MisconceptionMeta } from '../../../types/unit';

export const SOCIAL_UNIT03_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '時空生活偵探（傳統信仰與生活需求因果）',
    misconception:
      '把傳統信仰當成死背的神明清單，沒有連結到先民渡海、農耕、醫療或原住民族敬畏自然與祖靈的真實生活需求，或以為廟宇只是單純拜拜的地方。',
    parentPrompt: (
      <span>
        經過家鄉廟宇或看原住民族祭典報導時，可以問孩子：「<strong>以前沒有氣象預報和醫院時，靠海維生或種田的人最擔心什麼？</strong>為什麼大家總喜歡聚在廟口聊天、逛市集？」
      </span>
    ),
    parentPromptPlain:
      '經過家鄉廟宇或看原住民族祭典報導時，可以問孩子：以前沒有氣象預報和醫院時，靠海維生或種田的人最擔心什麼？為什麼大家總喜歡聚在廟口聊天、逛市集？',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '環保與多元信仰顧問（現代環保與尊重多元）',
    misconception:
      '以為「減香、少燒紙錢」代表對傳統不敬或不能去廟裡拜拜，或誤以為全班同學的宗教飲食習慣都應該跟自己一樣。',
    parentPrompt: (
      <span>
        帶孩子到廟宇參拜或遇見不同信仰朋友時可以聊聊：「<strong>如果減少燒金紙、改用『以米代金』捐給需要的人，你覺得誠心有變少嗎？</strong>遇到不吃豬肉或吃素的同學時，我們可以怎麼貼心照顧他？」
      </span>
    ),
    parentPromptPlain:
      '帶孩子到廟宇參拜或遇見不同信仰朋友時可以聊聊：如果減少燒金紙、改用「以米代金」捐給需要的人，你覺得誠心有變少嗎？遇到不吃豬肉或吃素的同學時，我們可以怎麼貼心照顧他？',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '老街選址與建築解剖室（老街形成與街屋智慧）',
    misconception:
      '誤以為騎樓只是為了好看，或看不懂街屋「前店後住、窄面寬長縱深」是為了讓更多店家臨街做生意並兼顧家人起居。',
    parentPrompt: (
      <span>
        假日逛老街時可以抬頭和孩子找找看：「<strong>下雨或大太陽時，我們為什麼能一直沿著騎樓走卻淋不到雨？</strong>再抬頭看看屋頂上的牌樓，上面刻了什麼名字或圖案？」
      </span>
    ),
    parentPromptPlain:
      '假日逛老街時可以抬頭和孩子找找看：下雨或大太陽時，我們為什麼能一直沿著騎樓走卻淋不到雨？再抬頭看看屋頂上的牌樓，上面刻了什麼名字或圖案？',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '老街時光變遷檔案（老街沒落與活化再生）',
    misconception:
      '以為老街沒落純粹是因為店家東西不好吃，忽略「港口淤積、公路鐵路改道、人口外移」等環境與交通變遷主因。',
    parentPrompt: (
      <span>
        一起翻看老街老照片時可以問孩子：「<strong>以前大家搭船來這裡買貨，後來公路改建到別的地方、河港也淤積了，人潮會往哪裡跑？</strong>你覺得老街要怎麼改才不會失去老味道？」
      </span>
    ),
    parentPromptPlain:
      '一起翻看老街老照片時可以問孩子：以前大家搭船來這裡買貨，後來公路改建到別的地方、河港也淤積了，人潮會往哪裡跑？你覺得老街要怎麼改才不會失去老味道？',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '家鄉文化總監邏輯挑戰室（抓錯・排除・老街復興）',
    misconception:
      '在規劃老街復興時，容易被「拆老屋蓋便宜停車場」的短期車位數字吸引，忽略一旦拆除歷史建築就再也找不回家鄉記憶。',
    parentPrompt: (
      <span>
        可以和孩子玩「小小鎮長」討論：「<strong>如果有人提議把百年老街拆光改成大型停車場，雖然好停車，但大家以後還想特地來這條老街玩嗎？</strong>為什麼？」
      </span>
    ),
    parentPromptPlain:
      '可以和孩子玩「小小鎮長」討論：如果有人提議把百年老街拆光改成大型停車場，雖然好停車，但大家以後還想特地來這條老街玩嗎？為什麼？',
  },
];
