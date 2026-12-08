import { Fraction } from '../../../components/Fraction';
import type { MisconceptionMeta } from '../../../types/unit';

export const UNIT09_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '油箱裝填手',
    misconception: '搞混假分數與帶分數大小，或死背「分子小於分母叫真分數」口訣卻沒感覺。',
    parentPrompt: (
      <span>
        可以問問孩子：「把 7 片
        <Fraction numerator={1} denominator={4} size="sm" />
        披薩拼起來，跟 1 整個再加 3 片，哪個吃得比較飽？」
      </span>
    ),
    parentPromptPlain:
      '可以問問孩子，把 7 片四分之一披薩拼起來，跟 1 整個再加 3 片，哪個吃得比較飽？',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '排位賽油量對決',
    misconception: '死背「整數 × 分母 ＋ 分子」互換公式，緊張時乘錯數字或加錯邊。',
    parentPrompt: (
      <span>
        別急著考公式，請孩子說說看：「1 整桶有幾格，那 2 整桶合起來是幾格？」
      </span>
    ),
    parentPromptPlain:
      '別急著考公式，請孩子說說看「1 整桶有幾格，那 2 整桶是幾格？」',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '進站加油與衝刺耗油',
    misconception: '帶分數減法不夠減時，受到整數減法習慣影響「借 1 當 10」，或直接把分子倒過來大減小。',
    parentPrompt: (
      <span>
        這是最容易掉坑的地方！可以提醒孩子：「先看分母是幾格，打開 1 整桶就會倒出幾格喔。」
      </span>
    ),
    parentPromptPlain:
      '這是最容易掉坑的地方！可以提醒孩子「先看分母是幾格，開 1 桶就會倒出幾格」。',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '衝刺賽油量精算師',
    misconception: '計算分數乘以整數時，誤把分母也跟著乘（例如把桶子越切越小格）。',
    parentPrompt: (
      <span>
        讓孩子回想動畫裡「把桶子切得超細、結果賽車跑完第 1 圈就半路沒油停下」的畫面，確認他懂「桶子規格沒變，變多的是份數」。
      </span>
    ),
    parentPromptPlain:
      '讓孩子回想動畫裡把桶子切得超細結果賽車拋錨的畫面，確認他懂「桶子規格沒變，變多的是份數」。',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '總監邏輯挑戰室',
    misconception: '習慣順著算式照步驟算，遇到「幫別人抓錯、由結果逆向倒推、或多條件決策取捨」時，容易把加減方向搞反或漏看限制條件。',
    parentPrompt: (
      <span>
        請孩子當一次小老師，問他：「你怎麼看出菜鳥工程師是哪一步算錯？多跑 1 圈衝刺油還夠不夠？」遇到「3 問猜真相」時，鼓勵他先問「比 1 整桶多嗎？」這類<strong>大範圍問題</strong>來二分排除；玩「矛盾法庭」時，陪他把 4 張油箱線索兩兩<strong>交叉比對</strong>，說出為什麼不能同時成立！
      </span>
    ),
    parentPromptPlain:
      '請孩子當一次小老師，問他怎麼看出菜鳥工程師哪一步算錯、多跑一圈衝刺油還夠不夠；遇到「3 問猜真相」時鼓勵用大範圍問題二分排除；玩「矛盾法庭」時交叉比對矛盾線索。',
  },
];
