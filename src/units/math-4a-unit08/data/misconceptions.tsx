import type { MisconceptionMeta } from '../../../types/unit';

export const UNIT08_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '球袋管理員',
    misconception:
      '看到同級加減或乘除算式時，習慣先挑右邊比較好湊整的數字來算（例如把 60 － 25 ＋ 15 錯算成先加 25 ＋ 15 再去減）。',
    parentPrompt: (
      <span>
        可以拿零用錢當例子問孩子：「本來有 60 元，花掉 25 元後又拿到 15 元，能先把 25 和 15 加起來一起扣掉嗎？」
      </span>
    ),
    parentPromptPlain:
      '可以拿零用錢當例子問孩子：本來有 60 元，花掉 25 元後又拿到 15 元，能先把 25 和 15 加起來一起扣掉嗎？',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '球場販賣部收銀機',
    misconception:
      '遇到加減與乘除混合算式時，直覺從左到右先相加減再乘除，忘記乘法和除法綁著的是「好幾份」或「平分」。',
    parentPrompt: (
      <span>
        帶孩子回想天價帳單畫面，問問看：「買 1 份 60 元飯糰和 4 杯 35 元果汁，為什麼不能先把 60 和 35 加起來再乘 4？」
      </span>
    ),
    parentPromptPlain:
      '帶孩子回想天價帳單畫面，問問看買 1 份 60 元飯糰和 4 杯 35 元果汁，為什麼不能先把 60 和 35 加起來再乘 4？',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '套餐括號包裝機',
    misconception:
      '列兩步驟併式時忘記幫先加減的項目加括號，或是看到「括號」單元就不管題意盲目到處亂套括號。',
    parentPrompt: (
      <span>
        請孩子用「要不要先裝進同一個餐盒」來判斷：必須先合在一起算成 1 組才要加括號，本來就會先算乘除的就不用多加喔！
      </span>
    ),
    parentPromptPlain:
      '請孩子用要不要先裝進同一個餐盒來判斷：必須先合在一起算成 1 組才要加括號，本來就會先算乘除的就不用多加喔！',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '逐次減項計分板',
    misconception:
      '寫第二行逐次減項時忘記照抄還沒算到的數字，或是把減法的前後位置對調（例如把 120 － 72 誤寫成 72 － 120）。',
    parentPrompt: (
      <span>
        提醒孩子把還沒算到的數字想像成在板凳區等待上場的球員：位置一定要乖乖留在原地照抄，等前一步算完再接棒！
      </span>
    ),
    parentPromptPlain:
      '提醒孩子把還沒算到的數字想像成在板凳區等待上場的球員：位置一定要乖乖留在原地照抄，等前一步算完再接棒！',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '總教練邏輯挑戰室',
    misconception:
      '面對抓錯除錯、遮字倒推或預算分配時，容易心急用猜的，或把「倒推還原」的加減乘除方向搞反。',
    parentPrompt: (
      <span>
        請孩子當一次小教練，邊指算式邊說：「這一步如果倒回來想，原本是乘 4 變成 240，還沒乘 4 之前是多少？」遇見「3 問猜真相」時，鼓勵他先挑像「有括號嗎？」這類<strong>大範圍問題</strong>來二分排除；在「矛盾法庭」裡，陪他<strong>交叉比對</strong>算式與步驟線索，找出互相打架的說法！
      </span>
    ),
    parentPromptPlain:
      '請孩子當一次小教練，邊指算式邊說：這一步原本乘 4 變成 240，還沒乘 4 之前是多少？遇見「3 問猜真相」時鼓勵用大範圍問題二分排除；在「矛盾法庭」裡交叉比對矛盾線索。',
  },
];
