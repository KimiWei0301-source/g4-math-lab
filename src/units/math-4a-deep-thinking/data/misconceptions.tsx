import { Fraction } from '../../../components/Fraction';
import type { MisconceptionMeta } from '../../../types/unit';

export const DEEP_THINKING_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '變因推演雷達（動一個數猜變化）',
    misconception:
      '看到算式裡某個數字「變大 1」，就直覺以為總答案一定跟著「變大 1」，忽略它位在減號後面（反而變小）或乘號旁邊（影響會被放大）。',
    parentPrompt: (
      <span>
        買東西找零時可以問孩子：「<strong>如果我帶一樣的錢，多買 1 瓶 25 元的果汁，找回來的錢會變多還是變少？差多少？</strong>不用算出總共剩幾元喔！」
      </span>
    ),
    parentPromptPlain:
      '買東西找零時可以問孩子：如果我帶一樣的錢，多買 1 瓶 25 元的果汁，找回來的錢會變多還是變少？差多少？不用算出總共剩幾元喔！',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '反例獵人法庭（永遠／有時／絕不成立）',
    misconception:
      '只憑腦中「最常見的樣子」（例如尖尖的等腰銳角三角形，或位數多剛好較大的 1.25 與 1.2）就認定永遠成立，還沒習慣主動找「1 個反例」來檢驗。',
    parentPrompt: (
      <span>
        聊天時可以和孩子玩「抓反例」：「<strong>有人說『小數點後面寫越多位就一定越大』，你能馬上想出 1 組數字打敗這句話嗎？</strong>」
      </span>
    ),
    parentPromptPlain:
      '聊天時可以和孩子玩「抓反例」：有人說「小數點後面寫越多位就一定越大」，你能馬上想出 1 組數字打敗這句話嗎？',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '四選一：誰最特別？（WODB 多視角思考）',
    misconception:
      '習慣每題只有「唯一標準答案」，找到 1 個特別的格子後容易停下來，或誤把「有兩個以上物件共同擁有」的性質當成專屬理由。',
    parentPrompt: (
      <span>
        完成一格後可以溫柔追問：「<strong>如果換另一個圖形或數字當主角，你找得到『只有它有、另外三個都沒有』的特色嗎？</strong>」
      </span>
    ),
    parentPromptPlain:
      '完成一格後可以溫柔追問：如果換另一個圖形或數字當主角，你找得到「只有它有、另外三個都沒有」的特色嗎？',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '換你當出題總監（逆向造題與借位設計）',
    misconception:
      '雖然會算現成的減法，但要自己設計「一定要借位」的題目時，常湊出差值對了卻沒有借位的算式（例如百分位夠減，或帶分數散格夠減）。',
    parentPrompt: (
      <span>
        可以請孩子出題考大人：「<strong>幫我出一題答案是</strong>{' '}
        <Fraction whole={1} numerator={2} denominator={5} size="sm" />{' '}
        <strong>，而且一定要『向整數借 1 桶』的減法題！</strong>你的分子要怎麼故意設計才不夠減？」
      </span>
    ),
    parentPromptPlain:
      '可以請孩子出題考大人：幫我出一題答案是 1 又 5 分之 2，而且一定要「向整數借 1 桶」的減法題！你的分子要怎麼故意設計才不夠減？',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: 'F1 × 棒球 × 精靈：跨單元總決賽',
    misconception:
      '一旦少了課本的「單元標題提示」，容易忘記先判斷要用哪種工具（例如競速秒數「越小越快」而非柱子越高越好，或預算題忘記先乘後減）。',
    parentPrompt: (
      <span>
        遇到生活綜合題時，先別急著教算式，問孩子：「<strong>這張圖表是在比『越大越好』還是『越小越快』？</strong>接下來我們要先算哪一步？」
      </span>
    ),
    parentPromptPlain:
      '遇到生活綜合題時，先別急著教算式，問孩子：這張圖表是在比「越大越好」還是「越小越快」？接下來我們要先算哪一步？',
  },
];
