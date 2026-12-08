import type { MisconceptionMeta } from '../../../types/unit';

export const UNIT10_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '球探看圖入門（報讀長條圖與省略符號）',
    misconception:
      '習慣把「一格」直接當成 1 來數，或是忽略縱軸底部的波浪省略符號，導致讀出錯誤數值。',
    parentPrompt: (
      <span>
        和孩子看生活統計圖（例如水電費單或天氣圖）時，先別急著看柱子有多高，先問他：「<strong>這一格代表多少？</strong>左下角有沒有波浪符號跳過一段數字？」
      </span>
    ),
    parentPromptPlain:
      '和孩子看生活統計圖時，先別急著看柱子有多高，先問他：這一格代表多少？左下角有沒有波浪符號跳過一段數字？',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '安打長條繪圖師（繪製長條圖與半格）',
    misconception:
      '遇到像「一格代表 10，數據是 25」的半格數值時，容易直接進位畫到 30 或退回畫成 20。',
    parentPrompt: (
      <span>
        畫圖遇到 25 或 35 時，可以問孩子：「<strong>20 到 30 中間剛好差 10，那 25 應該停在 20 和 30 的哪裡？</strong>」幫助建立半格對齊感。
      </span>
    ),
    parentPromptPlain:
      '畫圖遇到 25 或 35 時，可以問孩子：20 到 30 中間剛好差 10，那 25 應該停在 20 和 30 的哪裡？幫助建立半格對齊感。',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '王牌投手球速折線圖（報讀折線圖與趨勢）',
    misconception:
      '題目問「哪兩局之間變化最大」時，容易直接找「折線最高的那一點」，忽略變化大小要看相鄰兩點的斜度與落差。',
    parentPrompt: (
      <span>
        帶孩子用手指沿著折線走一遍：「<strong>哪一段爬坡最陡、最喘？</strong>最高的那一點如果只比前一點高一點點，它會是變化最大的一段嗎？」
      </span>
    ),
    parentPromptPlain:
      '帶孩子用手指沿著折線走一遍：哪一段爬坡最陡、最喘？最高的那一點如果只比前一點高一點點，它會是變化最大的一段嗎？',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '主客場雙強對決圖（報讀並列長條圖）',
    misconception:
      '沒先確認圖例顏色就把紅隊與藍隊看反，或找差距最大時誤挑成「柱子最高的那一場」。',
    parentPrompt: (
      <span>
        請孩子每次讀並列圖前先手指圖例唸出顏色，再問：「<strong>比兩隊差距最大，要看兩支柱子『頭頂相差幾格』，還是看誰最高？</strong>」
      </span>
    ),
    parentPromptPlain:
      '請孩子每次讀並列圖前先手指圖例唸出顏色，再問：比兩隊差距最大，要看兩支柱子頭頂相差幾格，還是看誰最高？',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '球團總經理邏輯挑戰室（破解視覺陷阱・倒推・規劃）',
    misconception:
      '容易被含省略符號的長條圖視覺高度騙倒，以為「柱子看起來高兩倍就是兩倍大」。',
    parentPrompt: (
      <span>
        一起看新聞常見的截斷縱軸圖表並問孩子：「<strong>這兩支柱子看起來差兩倍，但 90 和 100 真的差兩倍嗎？</strong>」玩「3 問猜真相」時，鼓勵他挑能一次淘汰最多球隊的<strong>大範圍問題</strong>來二分排除；玩「矛盾法庭」時，陪他<strong>交叉比對</strong>刻度與柱高線索，揪出互相矛盾的報導！
      </span>
    ),
    parentPromptPlain:
      '一起看新聞常見的截斷縱軸圖表並問孩子：90 和 100 真的差兩倍嗎？玩「3 問猜真相」時鼓勵用大範圍問題二分排除；玩「矛盾法庭」時交叉比對矛盾線索。',
  },
];
