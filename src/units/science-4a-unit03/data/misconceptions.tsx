import type { MisconceptionMeta } from '../../../types/unit';

export const SCIENCE_UNIT03_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '影子方向實驗桌（光直線行進與影子規律）',
    misconception:
      '容易以為「太陽或手電筒在左邊，影子也會出現在左邊」，或誤以為物體離手電筒越近，影子反而越小。',
    parentPrompt: (
      <span>
        傍晚散步或晚上在房間玩手影時，可以問孩子：「<strong>燈從你左邊照過來時，你的影子躲在哪一邊？</strong>如果把手慢慢靠近手電筒，牆上的影子會變大還是變小？」
      </span>
    ),
    parentPromptPlain:
      '傍晚散步或晚上在房間玩手影時，可以問孩子：燈從你左邊照過來時，你的影子躲在哪一邊？如果把手慢慢靠近手電筒，牆上的影子會變大還是變小？',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '精靈神殿鏡面迷宮（平面鏡反射與轉向）',
    misconception:
      '常常搞混「／」鏡和「＼」鏡會把光線往上彈還是往下彈，還沒想光線從哪一側撞到鏡面就急著猜答案。',
    parentPrompt: (
      <span>
        拿一面小鏡子搭配手電筒一起玩，問孩子：「<strong>想像光像一顆小彈珠直直撞到斜斜的鏡子牆，它會被彈向哪個方向？</strong>」用彈珠反彈的畫面最容易建立直覺！
      </span>
    ),
    parentPromptPlain:
      '拿一面小鏡子搭配手電筒一起玩，問孩子：想像光像一顆小彈珠直直撞到斜斜的鏡子牆，它會被彈向哪個方向？用彈珠反彈的畫面最容易建立直覺！',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '太陽能賽車充電站（太陽的光熱與生活應用）',
    misconception:
      '容易把「插電或裝電池的電器」和太陽能產品混淆，或忽略部分陰影遮擋就會大幅降低太陽能板發電效率。',
    parentPrompt: (
      <span>
        出門看到屋頂或路燈上的太陽能板時，可以請孩子觀察：「<strong>你發現這塊板子都面向哪裡？上面有沒有被大樹擋住？</strong>為什麼屋頂不直接平平放著？」
      </span>
    ),
    parentPromptPlain:
      '出門看到屋頂或路燈上的太陽能板時，可以請孩子觀察：你發現這塊板子都面向哪裡？上面有沒有被大樹擋住？為什麼屋頂不直接平平放著？',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '低碳小鎮能源調度（再生／非再生能源與節能減碳）',
    misconception:
      '以為石油、煤炭和天然氣來自大自然地底，就和太陽、風一樣「用不完、屬於再生能源」。',
    parentPrompt: (
      <span>
        加油或看電費單時可以聊聊：「<strong>陽光每天都會升起、風每天都會吹，那地底下的石油和煤炭用光了，明天會自己冒出來嗎？</strong>我們在家還能怎麼幫忙省電減碳？」
      </span>
    ),
    parentPromptPlain:
      '加油或看電費單時可以聊聊：陽光每天都會升起、風每天都會吹，那地底下的石油和煤炭用光了，明天會自己冒出來嗎？我們在家還能怎麼幫忙省電減碳？',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '首席科學家邏輯挑戰室（動態 5 選 3 推理）',
    misconception:
      '誤以為全黑房間靠「眼睛適應」就能看見東西、混淆光影因果先後順序，或在規劃小鎮能源時忽略太陽能晚上無法發電的限制。',
    parentPrompt: (
      <span>
        玩「因果骨牌」時請孩子用「因為……所以……」說出「<strong>因果排序</strong>」；玩「矛盾法庭」時帶他「<strong>交叉比對</strong>」哪兩張紀錄互相打架！睡前關燈前也可聊聊：「<strong>如果房間完全沒有一點點微光，眼睛張再大能看見被子嗎？</strong>如果整個城市只蓋太陽能板，到了晚上會發生什麼事呢？」
      </span>
    ),
    parentPromptPlain:
      '玩「因果骨牌」時請孩子用「因為……所以……」說出「因果排序」；玩「矛盾法庭」時帶他「交叉比對」哪兩張紀錄互相打架！睡前關燈前也可聊聊：如果房間完全沒有一點點微光，眼睛張再大能看見被子嗎？如果整個城市只蓋太陽能板，到了晚上會發生什麼事呢？',
  },
];
