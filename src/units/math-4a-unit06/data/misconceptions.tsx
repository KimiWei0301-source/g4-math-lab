import type { MisconceptionMeta } from '../../../types/unit';

export const UNIT06_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '護盾邊長鍛造爐',
    misconception:
      '以為三角形一定要「尖尖朝上、底邊水平」才算正三角形或等腰三角形，或是沒發現兩根短棒加起來不夠長就圍不成三角形。',
    parentPrompt: (
      <span>
        拿三枝長短不同的吸管轉轉看，問問孩子：「把三角形倒過來或斜著放，它的三條邊有沒有變長或變短？」
      </span>
    ),
    parentPromptPlain:
      '拿三枝長短不同的吸管轉轉看，問問孩子把三角形倒過來或斜著放，它的三條邊有沒有變長或變短？',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '角度雷達道館',
    misconception:
      '看到三角形裡面有兩個銳角，就直接猜它是銳角三角形，忘記直角三角形和鈍角三角形也都有兩個銳角！',
    parentPrompt: (
      <span>
        可以提醒孩子拿書本的直角當小幫手，永遠先找「張得最開的那一個角」來比比看，是不是大於或剛好等於直角喔！
      </span>
    ),
    parentPromptPlain:
      '可以提醒孩子拿書本的直角當小幫手，永遠先找張得最開的那一個角來比比看是不是大於或剛好等於直角。',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '雙重屬性進化釘板',
    misconception:
      '以為直角三角形的兩條邊一定要一橫一豎才算直角，或只顧著湊等腰卻忘了檢查最大角是不是直角或鈍角。',
    parentPrompt: (
      <span>
        鼓勵孩子在釘板上試著「斜著畫」出直角或等腰三角形，一邊畫一邊說出哪兩條邊一樣長、哪一個角最像書本的直角！
      </span>
    ),
    parentPromptPlain:
      '鼓勵孩子在釘板上試著斜著畫出直角或等腰三角形，一邊畫一邊說出哪兩條邊一樣長、哪一個角最像書本的直角。',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '全等護盾疊合祭壇',
    misconception:
      '全等圖形經過旋轉或左右鏡像翻轉後，只憑畫面上左右位置硬猜「A 對 D、B 對 E」，沒有用邊長特徵去對齊。',
    parentPrompt: (
      <span>
        請孩子用手指先找出兩個三角形各自的「最長邊」和「最短邊」，再看兩邊夾住的頂點是誰，就不會被翻轉騙倒囉！
      </span>
    ),
    parentPromptPlain:
      '請孩子用手指先找出兩個三角形各自的最長邊和最短邊，再看兩邊夾住的頂點是誰，就不會被翻轉騙倒。',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '道館館主邏輯挑戰室',
    misconception:
      '容易被似是而非的幾何口訣混淆（例如以為「兩個等腰三角形就一定全等」），或面對多條線索時忘記逐步排除。',
    parentPrompt: (
      <span>
        請孩子當一次小館主舉反例：「大披薩切片和小披薩切片都是等腰三角形，它們疊在一起會一樣大嗎？」玩「3 問猜真相」時，鼓勵他先問能把 6 面護盾切半的<strong>大範圍問題</strong>來二分排除；玩「矛盾法庭」時，請他把線索兩兩<strong>交叉比對</strong>，說出哪兩句幾何條件不能同時成立！
      </span>
    ),
    parentPromptPlain:
      '請孩子當一次小館主舉反例：大披薩切片和小披薩切片都是等腰三角形，它們疊在一起會一樣大嗎？玩「3 問猜真相」時鼓勵先用大範圍問題二分排除；玩「矛盾法庭」時兩兩交叉比對矛盾線索。',
  },
];
