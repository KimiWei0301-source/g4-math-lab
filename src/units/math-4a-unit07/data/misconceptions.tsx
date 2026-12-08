import type { MisconceptionMeta } from '../../../types/unit';

export const UNIT07_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '計時晶片組裝台（二位小數與位值）',
    misconception:
      '容易把 0.07 當成 0.7，或在帶個位的 1.06 中漏掉十分位的 0，誤以為小數點後的 0 可以省略。',
    parentPrompt: (
      <span>
        可以拿出 1 元與 10 元硬幣比喻（1 元是 100 元的 0.01）：「<strong>1.06</strong> 和{' '}
        <strong>1.6</strong> 差在哪裡？為什麼十分位沒有東西時，還要放一個 0 幫它佔位子？」
      </span>
    ),
    parentPromptPlain:
      '可以拿出 1 元與 10 元硬幣比喻：1.06 和 1.6 差在哪裡？為什麼十分位沒有東西時，還要放一個 0 幫它佔位子？',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '賽車整備捲尺站（公尺與公分換算）',
    misconception:
      '常把「108 公分」或「1 公尺 8 公分」寫成「1.8 公尺」，或把「1.5 公尺」誤算成「15 公分」。',
    parentPrompt: (
      <span>
        拿出家裡捲尺拉到 100 公分問孩子：「<strong>1 公尺 50 公分</strong>是 1.50 公尺，那只有{' '}
        <strong>8 公分</strong>連 10 公分都不到，寫成 1.8 公尺會不會變成 180 公分了？」
      </span>
    ),
    parentPromptPlain:
      '拿出家裡捲尺拉到 100 公分問孩子：1 公尺 50 公分是 1.50 公尺，那只有 8 公分連 10 公分都不到，寫成 1.8 公尺會不會變成 180 公分了？',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '排位賽計時塔對決（二位小數比大小）',
    misconception:
      '套用整數直覺認為「字數越多越大」，誤判 1.18 大於 1.2（以為 18 比 2 大），或以為 2.50 比 2.5 大。',
    parentPrompt: (
      <span>
        可以請孩子把 <strong>1.2</strong> 換成公分（120 公分）和 <strong>1.18</strong>（118
        公分）比較：「比大小要從最左邊一格一格比，十分位 2 條是不是已經比 1 條大了？」
      </span>
    ),
    parentPromptPlain:
      '可以請孩子把 1.2 換成公分（120 公分）和 1.18（118 公分）比較：比大小要從最左邊一格一格比，十分位 2 條是不是已經比 1 條大了？',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '進站秒差直式計時板（二位小數加減）',
    misconception:
      '直式加減習慣「最右邊靠齊」而沒對齊小數點，或算「5 － 1.64」時忘記幫整數 5 補上 .00 就把 64 直接抄下來。',
    parentPrompt: (
      <span>
        陪孩子寫直式時先問：「<strong>小數點有沒有排成一條直線？</strong>」遇到整數減小數，可以問：「5 元要付
        1.64 元，我們要把 5 元想成 <strong>5.00</strong> 才能找零對不對？」
      </span>
    ),
    parentPromptPlain:
      '陪孩子寫直式時先問：小數點有沒有排成一條直線？遇到整數減小數，可以把 5 元想成 5.00 才能借位找零對不對？',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '賽事總監邏輯挑戰室（綜合除錯・倒推・配重）',
    misconception:
      '閱讀秒差問題時容易把「跑比較快（秒數少）」誤當成加法，或在多重條件小數相加時容易把十分位與百分位搞混。',
    parentPrompt: (
      <span>
        一起看運動比賽成績時可以問孩子：「跑步比賽誰拿第一名？<strong>秒數比較少</strong>代表跑得比較快，所以『比別人快 0.35 秒』該用加的還是減的？」玩「3 問猜真相」時，鼓勵他先用<strong>大範圍問題</strong>（如「比 2.00 秒快嗎？」）二分排除一半晶片；玩「矛盾法庭」時，陪他<strong>交叉比對</strong>快慢敘述與位值線索！
      </span>
    ),
    parentPromptPlain:
      '一起看運動比賽成績時可以問孩子：跑步比賽秒數比較少代表跑得比較快，所以「比別人快 0.35 秒」應該用加的還是減的？玩「3 問猜真相」時鼓勵用大範圍問題二分排除；玩「矛盾法庭」時交叉比對矛盾線索。',
  },
];
