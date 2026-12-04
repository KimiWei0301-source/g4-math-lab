/**
 * 康軒四上第 8 單元《整數四則計算》純運算與課綱紅線守衛工具：
 * - 嚴格限定兩步驟整數併式（3 個正整數、2 個運算符號）
 * - 所有除法必完全整除（無餘數、無小數）
 * - 全程無負數（中間結果與最終答案皆 >= 0）
 */

export type MathOperator = '+' | '-' | '*' | '/';
export type ParenPlacement = 'none' | 'left' | 'right';
export type StepSide = 'left' | 'right';

export interface TwoStepExpression {
  a: number;
  op1: MathOperator;
  b: number;
  op2: MathOperator;
  c: number;
  parens: ParenPlacement;
}

export interface TwoStepEvaluation {
  firstSide: StepSide;
  intermediate: number;
  finalResult: number;
  /** 第 2 行逐次減項之保留文字（不含尚未填入的中間值） */
  line2Prefix: string;
  line2Suffix: string;
}

const OP_DISPLAY: Record<MathOperator, string> = {
  '+': '＋',
  '-': '－',
  '*': '×',
  '/': '÷',
};

export function formatOperator(op: MathOperator): string {
  return OP_DISPLAY[op];
}

export function isMulDiv(op: MathOperator): boolean {
  return op === '*' || op === '/';
}

/**
 * 執行單步整數運算，嚴格守衛「無負數」與「除法完全整除」兩條四上課綱紅線。
 */
export function applyIntegerOp(left: number, op: MathOperator, right: number): number {
  if (!Number.isInteger(left) || !Number.isInteger(right)) {
    throw new Error(`運算元必須為整數，收到：${left}, ${right}`);
  }
  switch (op) {
    case '+':
      return left + right;
    case '-':
      if (left < right) {
        throw new Error(`違反四上無負數紅線：${left} － ${right} 結果為負數`);
      }
      return left - right;
    case '*':
      return left * right;
    case '/':
      if (right <= 0) {
        throw new Error(`除數必須為正整數，收到：${right}`);
      }
      if (left % right !== 0) {
        throw new Error(`違反四上除法整除紅線：${left} ÷ ${right} 無法整除`);
      }
      return left / right;
  }
}

/** 決定兩步驟算式依標準四則運算規則（括號優先 ➔ 先乘除後加減 ➔ 同級由左而右）應先算左或右 */
export function getPrioritySide(expr: TwoStepExpression): StepSide {
  if (expr.parens === 'left') return 'left';
  if (expr.parens === 'right') return 'right';
  if (!isMulDiv(expr.op1) && isMulDiv(expr.op2)) {
    return 'right';
  }
  return 'left';
}

/** 計算兩步驟併式的中間值、最終結果與逐次減項拆解資訊 */
export function evaluateTwoStep(expr: TwoStepExpression): TwoStepEvaluation {
  const firstSide = getPrioritySide(expr);

  if (firstSide === 'left') {
    const intermediate = applyIntegerOp(expr.a, expr.op1, expr.b);
    const finalResult = applyIntegerOp(intermediate, expr.op2, expr.c);
    return {
      firstSide: 'left',
      intermediate,
      finalResult,
      line2Prefix: '',
      line2Suffix: ` ${formatOperator(expr.op2)} ${expr.c}`,
    };
  }

  const intermediate = applyIntegerOp(expr.b, expr.op2, expr.c);
  const finalResult = applyIntegerOp(expr.a, expr.op1, intermediate);
  return {
    firstSide: 'right',
    intermediate,
    finalResult,
    line2Prefix: `${expr.a} ${formatOperator(expr.op1)} `,
    line2Suffix: '',
  };
}

/** 以標準小四中文算術符號格式化完整兩步驟算式（絕不含斜線或星號） */
export function formatTwoStepExpression(expr: TwoStepExpression): string {
  const s1 = formatOperator(expr.op1);
  const s2 = formatOperator(expr.op2);
  if (expr.parens === 'left') {
    return `(${expr.a} ${s1} ${expr.b}) ${s2} ${expr.c}`;
  }
  if (expr.parens === 'right') {
    return `${expr.a} ${s1} (${expr.b} ${s2} ${expr.c})`;
  }
  return `${expr.a} ${s1} ${expr.b} ${s2} ${expr.c}`;
}

/** 嘗試計算刻意「反方向誤算」的結果（若會產生負數或除不盡則回傳 null） */
export function tryEvaluateWrongOrder(expr: TwoStepExpression): {
  wrongIntermediate: number;
  wrongFinal: number;
} | null {
  const correctSide = getPrioritySide(expr);
  try {
    if (correctSide === 'left') {
      const wrongIntermediate = applyIntegerOp(expr.b, expr.op2, expr.c);
      const wrongFinal = applyIntegerOp(expr.a, expr.op1, wrongIntermediate);
      return { wrongIntermediate, wrongFinal };
    }
    const wrongIntermediate = applyIntegerOp(expr.a, expr.op1, expr.b);
    const wrongFinal = applyIntegerOp(wrongIntermediate, expr.op2, expr.c);
    return { wrongIntermediate, wrongFinal };
  } catch {
    return null;
  }
}
