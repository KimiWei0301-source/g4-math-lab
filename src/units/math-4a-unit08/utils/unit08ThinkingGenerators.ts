import {
  buildShuffledContradictionQuestion,
  selectSolvableQuestionSet,
  thinkingPickDistinct,
  thinkingPickOne,
  thinkingRandInt,
  thinkingShuffle,
  verifyUniqueContradictionWitness,
  type ContradictionCourtQuestion,
  type QuestionAskerCandidate,
  type QuestionAskerPrompt,
  type QuestionAskerQuestion,
  type ThinkingRngFn,
} from '../../../components/thinking';
import {
  evaluateTwoStep,
  formatTwoStepExpression,
  isMulDiv,
  type StepSide,
  type TwoStepExpression,
} from '../../../utils/operationsMath';

export interface Unit08ExprCandidatePayload {
  expr: TwoStepExpression;
  exprText: string;
  /** 僅供出題引擎內部真值判定與壓力測試，UI 絕不可偷印給孩子！ */
  finalResult: number;
  firstSide: StepSide;
  firstIsMulDiv: boolean;
  parensChangeResult: boolean;
}

export type Unit08QuestionAskerQuestion = QuestionAskerQuestion<Unit08ExprCandidatePayload>;

const CARD_CODES = ['A 卡', 'B 卡', 'C 卡', 'D 卡', 'E 卡', 'F 卡'] as const;

function analyzeExpr(expr: TwoStepExpression): Unit08ExprCandidatePayload | null {
  try {
    const ev = evaluateTwoStep(expr);
    if (ev.finalResult < 4 || ev.finalResult > 200) return null;
    const firstOp = ev.firstSide === 'left' ? expr.op1 : expr.op2;
    let parensChangeResult = false;
    if (expr.parens !== 'none') {
      // 確保拿掉括號後也可於四上無負數／整除範圍內檢算，避免學生驗算時遇到負數或餘數
      const stripped = evaluateTwoStep({ ...expr, parens: 'none' });
      parensChangeResult = stripped.finalResult !== ev.finalResult;
    }
    return {
      expr,
      exprText: formatTwoStepExpression(expr),
      finalResult: ev.finalResult,
      firstSide: ev.firstSide,
      firstIsMulDiv: isMulDiv(firstOp),
      parensChangeResult,
    };
  } catch {
    return null;
  }
}

function sampleSixExpressions(rng: ThinkingRngFn): Unit08ExprCandidatePayload[] {
  const generators: Array<() => TwoStepExpression> = [
    // 同級加減（無括號，先算左）
    () => {
      const b = thinkingRandInt(10, 28, rng);
      const a = b + thinkingRandInt(18, 45, rng);
      const c = thinkingRandInt(8, 25, rng);
      return { a, op1: '-', b, op2: '+', c, parens: 'none' };
    },
    // 加減＋右括號（有括號，先算右，去括號會改變答案）
    () => {
      const b = thinkingRandInt(8, 20, rng);
      const c = thinkingRandInt(6, 18, rng);
      const a = b + c + thinkingRandInt(15, 48, rng);
      return { a, op1: '-', b, op2: '+', c, parens: 'right' };
    },
    // 先乘後減（無括號，先算右，先算乘除）
    () => {
      const b = thinkingRandInt(4, 12, rng);
      const c = thinkingRandInt(3, 7, rng);
      const a = b * c + thinkingRandInt(12, 48, rng);
      return { a, op1: '-', b, op2: '*', c, parens: 'none' };
    },
    // 先乘後加（無括號，先算右，先算乘除）
    () => {
      const a = thinkingRandInt(12, 55, rng);
      const b = thinkingRandInt(4, 12, rng);
      const c = thinkingRandInt(2, 6, rng);
      return { a, op1: '+', b, op2: '*', c, parens: 'none' };
    },
    // 左括號打包乘（有括號，先算左，去括號會改變答案）
    () => {
      const a = thinkingRandInt(6, 18, rng);
      const b = thinkingRandInt(5, 16, rng);
      const c = thinkingRandInt(2, 5, rng);
      return { a, op1: '+', b, op2: '*', c, parens: 'left' };
    },
    // 左括號先減後乘（有括號，含減法，去括號會改變答案且無負數）
    () => {
      const b = thinkingRandInt(4, 9, rng);
      const c = thinkingRandInt(2, 5, rng);
      const a = b * c + thinkingRandInt(4, 15, rng);
      return { a, op1: '-', b, op2: '*', c, parens: 'left' };
    },
    // 先除後加（無括號，先算右，必整除）
    () => {
      const c = thinkingPickOne([2, 3, 4, 5, 6], rng);
      const q = thinkingRandInt(4, 14, rng);
      const a = thinkingRandInt(15, 65, rng);
      return { a, op1: '+', b: c * q, op2: '/', c, parens: 'none' };
    },
    // 冗餘左括號乘加（有括號，但拿掉後答案不變！）
    () => {
      const a = thinkingRandInt(4, 14, rng);
      const b = thinkingRandInt(3, 6, rng);
      const c = thinkingRandInt(10, 40, rng);
      return { a, op1: '*', b, op2: '+', c, parens: 'left' };
    },
    // 先乘後減（左括號冗餘）
    () => {
      const a = thinkingRandInt(7, 15, rng);
      const b = thinkingRandInt(4, 7, rng);
      const c = thinkingRandInt(5, 22, rng);
      return { a, op1: '*', b, op2: '-', c, parens: 'left' };
    },
  ];

  const pickedGens = thinkingShuffle(generators, rng);
  const items: Unit08ExprCandidatePayload[] = [];
  const seenText = new Set<string>();

  for (const gen of pickedGens) {
    if (items.length >= 6) break;
    for (let t = 0; t < 20; t++) {
      const analyzed = analyzeExpr(gen());
      if (analyzed && !seenText.has(analyzed.exprText)) {
        seenText.add(analyzed.exprText);
        items.push(analyzed);
        break;
      }
    }
  }
  return thinkingShuffle(items, rng);
}

function buildExprPrompts(
  candidates: readonly QuestionAskerCandidate<Unit08ExprCandidatePayload>[]
): QuestionAskerPrompt[] {
  const defs: Array<{ id: string; text: string; test: (p: Unit08ExprCandidatePayload) => boolean }> = [
    {
      id: 'u8-q-parens',
      text: '算式裡面有括號 ( ) 嗎？',
      test: (p) => p.expr.parens !== 'none',
    },
    {
      id: 'u8-q-first-right',
      text: '第一步要先算「右邊」嗎？',
      test: (p) => p.firstSide === 'right',
    },
    {
      id: 'u8-q-first-md',
      text: '第一步要先算乘法 × 或除法 ÷ 嗎？',
      test: (p) => p.firstIsMulDiv,
    },
    {
      id: 'u8-q-has-sub',
      text: '算式裡面有減法 － 嗎？',
      test: (p) => p.expr.op1 === '-' || p.expr.op2 === '-',
    },
    {
      id: 'u8-q-has-md',
      text: '算式裡面有乘法 × 或除法 ÷ 嗎？',
      test: (p) => isMulDiv(p.expr.op1) || isMulDiv(p.expr.op2),
    },
    {
      id: 'u8-q-parens-matter',
      text: '有括號，且拿掉括號後答案會變嗎？',
      test: (p) => p.parensChangeResult,
    },
    {
      id: 'u8-q-gt-50',
      text: '最後算出的答案大於 50 嗎？',
      test: (p) => p.finalResult > 50,
    },
    {
      id: 'u8-q-gt-70',
      text: '最後算出的答案大於 70 嗎？',
      test: (p) => p.finalResult > 70,
    },
    {
      id: 'u8-q-even',
      text: '最後算出的答案是雙數（偶數）嗎？',
      test: (p) => p.finalResult % 2 === 0,
    },
  ];

  return defs.map((d) => ({
    id: d.id,
    text: d.text,
    truthByCandidateId: Object.fromEntries(candidates.map((c) => [c.id, d.test(c.payload)])),
  }));
}

/** 生成第 8 單元《整數四則計算》【3 問猜真相】題目（卡片絕不偷印結果） */
export function generateUnit08QuestionAsker(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): Unit08QuestionAskerQuestion {
  return thinkingPickDistinct(
    () => {
      for (let attempt = 0; attempt < 120; attempt++) {
        const exprs = sampleSixExpressions(rng);
        if (exprs.length !== 6) continue;
        const candidates: QuestionAskerCandidate<Unit08ExprCandidatePayload>[] = exprs.map(
          (payload, idx) => ({
            id: `u8-qa-c-${idx}`,
            code: CARD_CODES[idx],
            label: payload.exprText,
            payload,
          })
        );
        const candIds = candidates.map((c) => c.id);
        const target = thinkingPickOne(candidates, rng);
        const selected = selectSolvableQuestionSet(
          candIds,
          buildExprPrompts(candidates),
          target.id,
          rng,
          5
        );
        if (!selected) continue;

        const sig = `u8-qa-${exprs.map((e) => e.exprText).sort().join('|')}-t-${target.payload.exprText}`;
        return {
          kind: 'question_asker' as const,
          id: sig,
          signature: sig,
          themeBadge: '戰術併式卡池',
          themeTitle: '6 張兩步驟併式・點卡面手動排除',
          maxQuestions: 3,
          candidates,
          questions: selected.questions,
          targetId: target.id,
          witnessQuestionIds: selected.witnessQuestionIds,
          revealSummary: `秘密戰術算式是「${target.code}：${target.payload.exprText}（＝ ${target.payload.finalResult}）」！`,
        };
      }

      const fallbackRaw: TwoStepExpression[] = [
        { a: 60, op1: '-', b: 20, op2: '+', c: 15, parens: 'none' },
        { a: 60, op1: '-', b: 20, op2: '+', c: 15, parens: 'right' },
        { a: 80, op1: '-', b: 8, op2: '*', c: 5, parens: 'none' },
        { a: 25, op1: '+', b: 9, op2: '*', c: 4, parens: 'none' },
        { a: 12, op1: '+', b: 8, op2: '*', c: 4, parens: 'left' },
        { a: 12, op1: '*', b: 5, op2: '+', c: 11, parens: 'left' },
      ];
      const exprs = thinkingShuffle(
        fallbackRaw.map((e) => analyzeExpr(e)!),
        rng
      );
      const candidates = exprs.map((payload, idx) => ({
        id: `u8-qa-c-${idx}`,
        code: CARD_CODES[idx],
        label: payload.exprText,
        payload,
      }));
      const target = candidates[0];
      const selected = selectSolvableQuestionSet(
        candidates.map((c) => c.id),
        buildExprPrompts(candidates),
        target.id,
        rng,
        5
      )!;
      const sig = `u8-qa-fb-${target.payload.exprText}`;
      return {
        kind: 'question_asker' as const,
        id: sig,
        signature: sig,
        themeBadge: '戰術併式卡池',
        themeTitle: '6 張兩步驟併式・點卡面手動排除',
        maxQuestions: 3,
        candidates,
        questions: selected.questions,
        targetId: target.id,
        witnessQuestionIds: selected.witnessQuestionIds,
        revealSummary: `秘密戰術算式是「${target.code}：${target.payload.exprText}（＝ ${target.payload.finalResult}）」！`,
      };
    },
    (q) => q.signature,
    prevSignatures
  );
}

/** 4 種第 8 單元動態隨機矛盾模板（無負數、除法必整除、雙見證世界驗證） */
export function generateUnit08ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): ContradictionCourtQuestion {
  const builders: Array<() => ContradictionCourtQuestion> = [
    // 模板 1：A - B × C（無括號） vs 第一步先算 A - B
    () => {
      const b = thinkingRandInt(4, 12, rng);
      const c = thinkingRandInt(2, 6, rng);
      const a = b * c + thinkingRandInt(12, 48, rng);
      const exprText = `${a} － ${b} × ${c}`;
      const correctVal = a - b * c;
      const wrongVal = (a - b) * c;

      interface World {
        hasParensLeft: boolean;
        firstIsSub: boolean;
        isTwoStep: boolean;
        hasSubAndMul: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => !w.hasParensLeft && !w.firstIsSub },
          { id: 'c2', satisfies: (w) => w.firstIsSub },
          { id: 'n1', satisfies: (w) => w.isTwoStep },
          { id: 'n2', satisfies: (w) => w.hasSubAndMul },
        ],
        ['c1', 'c2'],
        { hasParensLeft: false, firstIsSub: false, isTwoStep: true, hasSubAndMul: true },
        { hasParensLeft: true, firstIsSub: true, isTwoStep: true, hasSubAndMul: true },
        [{ hasParensLeft: false, firstIsSub: true, isTwoStep: true, hasSubAndMul: true }]
      );
      const sig = `u8-cc-submul-${a}-${b}-${c}`;
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u8_sub_mul_order',
        caseBadge: '球場矛盾法庭',
        caseTitle: '紀錄員的加減乘混合算式打架了！',
        rawClues: [
          { id: 'c1', speaker: '官方計分單', text: `原本的算式是 ${exprText}（裡面沒有括號）。` },
          { id: 'c2', speaker: '菜鳥紀錄員', text: `照四則規則，第一步要先算 ${a} － ${b}，再乘 ${c}！` },
          { id: 'n1', speaker: '賽務組', text: '這是一道正整數的兩步驟併式。' },
          { id: 'n2', speaker: '符號核對', text: '算式裡同時出現了減號「－」和乘號「×」。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `沒有括號時要「先乘除後加減」！必須先算 ${b} × ${c}（正確答案 ${correctVal}），先減會錯算成 ${wrongVal}！`,
          },
          {
            id: 'r-d1',
            isCorrect: false,
            text: '只要算式同時有減法和乘法，就一定要由左而右先算減法。',
          },
          {
            id: 'r-d2',
            isCorrect: false,
            text: `先算 ${a} － ${b} 和先算 ${b} × ${c} 得到的答案其實會一樣。`,
          },
        ],
        resolutionSummary: `無括號的 ${exprText} 必須先乘後減，不能先算 ${a} － ${b}！`,
        witnessVerified: witness.valid,
        rng,
      });
    },

    // 模板 2：同級 A - B + C（無括號） vs 先算右邊 B + C
    () => {
      const b = thinkingRandInt(12, 28, rng);
      const c = thinkingRandInt(8, 22, rng);
      const a = b + c + thinkingRandInt(15, 40, rng);
      const correctVal = a - b + c;
      const wrongVal = a - (b + c);

      interface World {
        hasParensRight: boolean;
        firstRightAdd: boolean;
        onlyAddSub: boolean;
        positiveResult: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => !w.hasParensRight && !w.firstRightAdd },
          { id: 'c2', satisfies: (w) => w.firstRightAdd },
          { id: 'n1', satisfies: (w) => w.onlyAddSub },
          { id: 'n2', satisfies: (w) => w.positiveResult },
        ],
        ['c1', 'c2'],
        { hasParensRight: false, firstRightAdd: false, onlyAddSub: true, positiveResult: true },
        { hasParensRight: true, firstRightAdd: true, onlyAddSub: true, positiveResult: true },
        [{ hasParensRight: false, firstRightAdd: true, onlyAddSub: true, positiveResult: true }]
      );
      const sig = `u8-cc-same-${a}-${b}-${c}`;
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u8_same_level_right_first',
        caseBadge: '球場矛盾法庭',
        caseTitle: '球袋點數的加減順序打架了！',
        rawClues: [
          { id: 'c1', speaker: '球袋紀錄', text: `原本算式是 ${a} － ${b} ＋ ${c}（沒有任何括號）。` },
          { id: 'c2', speaker: '菜鳥球童', text: `為了好算，要先算 ${b} ＋ ${c}，再用 ${a} 去減掉它！` },
          { id: 'n1', speaker: '符號檢查', text: '這道算式裡只有加法和減法。' },
          { id: 'n2', speaker: '總教練', text: '算完的結果一定是一個正整數。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `只有加減且沒括號要「由左而右」算（${correctVal}）；先算 ${b} ＋ ${c} 再減會變成把 ${c} 也扣掉（${wrongVal}）！`,
          },
          {
            id: 'r-d1',
            isCorrect: false,
            text: '加法永遠比減法大，所以不管順序都要先算加法。',
          },
          {
            id: 'r-d2',
            isCorrect: false,
            text: '算式裡只有加減法時，永遠會算出負數。',
          },
        ],
        resolutionSummary: `同級加減無括號必須由左而右算，${a} － ${b} ＋ ${c} ≠ ${a} － (${b} ＋ ${c})！`,
        witnessVerified: witness.valid,
        rng,
      });
    },

    // 模板 3：套餐括號 (p1 + p2) × k vs 漏括號 p1 + p2 × k 宣稱同價
    () => {
      const p1 = thinkingPickOne([35, 45, 50, 60], rng);
      const p2 = thinkingPickOne([20, 25, 30], rng);
      const k = thinkingPickOne([3, 4, 5], rng);
      const rightTotal = (p1 + p2) * k;
      const wrongTotal = p1 + p2 * k;

      interface World {
        comboCountForRice: number;
        totalEqualsWrong: boolean;
        ricePrice: number;
        drinkCount: number;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.comboCountForRice === k && !w.totalEqualsWrong },
          { id: 'c2', satisfies: (w) => w.totalEqualsWrong },
          { id: 'n1', satisfies: (w) => w.ricePrice === p1 },
          { id: 'n2', satisfies: (w) => w.drinkCount === k },
        ],
        ['c1', 'c2'],
        { comboCountForRice: k, totalEqualsWrong: false, ricePrice: p1, drinkCount: k },
        { comboCountForRice: 1, totalEqualsWrong: true, ricePrice: p1, drinkCount: k },
        [{ comboCountForRice: k, totalEqualsWrong: true, ricePrice: p1, drinkCount: k }]
      );
      const sig = `u8-cc-paren-${p1}-${p2}-${k}`;
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u8_combo_missing_parens',
        caseBadge: '球場矛盾法庭',
        caseTitle: '販賣部套餐的結帳括號打架了！',
        rawClues: [
          {
            id: 'c1',
            speaker: '點餐單',
            text: `買 ${k} 組套餐（每組 1 個 ${p1} 元飯糰和 1 杯 ${p2} 元飲料），列式 (${p1} ＋ ${p2}) × ${k}。`,
          },
          {
            id: 'c2',
            speaker: '實習店員',
            text: `把括號拿掉改成 ${p1} ＋ ${p2} × ${k} 來結帳，總金額會一模一樣！`,
          },
          { id: 'n1', speaker: '價目表', text: `單買 1 個飯糰的定價是 ${p1} 元。` },
          { id: 'n2', speaker: '飲料吧台', text: `這筆訂單總共裝了 ${k} 杯飲料。` },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `拿掉括號後只會算到 1 個飯糰和 ${k} 杯飲料（${wrongTotal} 元），少了 ${k - 1} 個飯糰，跟 ${rightTotal} 元不同！`,
          },
          {
            id: 'r-d1',
            isCorrect: false,
            text: '括號只是用來讓算式看起來比較整齊，拿掉絕對不會影響答案。',
          },
          {
            id: 'r-d2',
            isCorrect: false,
            text: `(${p1} ＋ ${p2}) × ${k} 應該要先算 ${p2} × ${k} 再加 ${p1}。`,
          },
        ],
        resolutionSummary: `套餐打包必須保留括號，(${p1} ＋ ${p2}) × ${k} ＝ ${rightTotal} 元，與 ${wrongTotal} 元不同！`,
        witnessVerified: witness.valid,
        rng,
      });
    },

    // 模板 4：A + B ÷ C（無括號） vs 誤先加再除的結果
    () => {
      const c = thinkingPickOne([2, 3, 4, 5], rng);
      const qa = thinkingRandInt(4, 12, rng);
      const qb = thinkingRandInt(3, 10, rng);
      const a = c * qa;
      const b = c * qb;
      const correctVal = a + qb;
      const wrongVal = qa + qb;

      interface World {
        result: number;
        divExact: boolean;
        noParens: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.noParens && w.result === correctVal },
          { id: 'c2', satisfies: (w) => w.result === wrongVal },
          { id: 'n1', satisfies: (w) => w.divExact },
          { id: 'n2', satisfies: (w) => w.noParens || !w.noParens },
        ],
        ['c1', 'c2'],
        { result: correctVal, divExact: true, noParens: true },
        { result: wrongVal, divExact: true, noParens: false },
        [{ result: wrongVal, divExact: true, noParens: true }]
      );
      const sig = `u8-cc-adddiv-${a}-${b}-${c}`;
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u8_add_div_wrong_total',
        caseBadge: '球場矛盾法庭',
        caseTitle: '棒球平分計算單的答案打架了！',
        rawClues: [
          { id: 'c1', speaker: '官方題卡', text: `沒有括號的算式 ${a} ＋ ${b} ÷ ${c} 照規則計算。` },
          { id: 'c2', speaker: '小幫手答案', text: `我算完這張題卡，最後的正確答案是 ${wrongVal}！` },
          { id: 'n1', speaker: '驗算筆記', text: `${b} ÷ ${c} 可以剛好完全整除，沒有餘數。` },
          { id: 'n2', speaker: '出題老師', text: '題卡裡的每個數字都是正整數。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `沒有括號要先算除法 ${b} ÷ ${c} ＝ ${qb}，再加 ${a} 得 ${correctVal}；${wrongVal} 是誤先算 (${a} ＋ ${b}) 再除！`,
          },
          {
            id: 'r-d1',
            isCorrect: false,
            text: `因為 ${a} ＋ ${b} 剛好也能被 ${c} 整除，所以應該先算加法。`,
          },
          {
            id: 'r-d2',
            isCorrect: false,
            text: `${b} ÷ ${c} 不能先算，因為除號排在加號的右邊。`,
          },
        ],
        resolutionSummary: `無括號要先算除法 ${b} ÷ ${c} ＝ ${qb}，再加 ${a} 等於 ${correctVal}，不是 ${wrongVal}！`,
        witnessVerified: witness.valid,
        rng,
      });
    },
  ];

  return thinkingPickDistinct(
    () => thinkingPickOne(builders, rng)(),
    (q) => q.signature,
    prevSignatures
  );
}
