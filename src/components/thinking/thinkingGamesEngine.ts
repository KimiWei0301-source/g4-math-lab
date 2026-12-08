import type { FractionValue } from '../../types/fraction';

/**
 * 跨科共用高階思維遊戲純邏輯引擎（零 React 依賴、零 TTS）：
 * 1. 元件 A【換你當發問者：3 問猜真相】（QuestionAsker）：二分法提問思維與決策樹唯一性驗證
 * 2. 元件 B【誰跟誰打架了？矛盾法庭】（ContradictionCourt）：多線索交叉比對與雙見證世界唯一衝突對驗證
 * 3. 動態「5 選 3」第 5 關題型輪替池（composeStage5DynamicRound）：相鄰輪次優先切換新思維機制
 */

export type ThinkingRngFn = () => number;
export type ThinkingGameKind = 'question_asker' | 'contradiction_court';
export type ClassicLogicSlot = 'detective' | 'reverse_or_elim';

export type ThinkingAccentTheme =
  | 'violet'
  | 'sky'
  | 'cyan'
  | 'emerald'
  | 'crimson'
  | 'orange'
  | 'teal'
  | 'amber'
  | 'indigo'
  | 'rose';

export type ThinkingTextSegment =
  | { kind: 'text'; text: string }
  | { kind: 'strong'; text: string }
  | { kind: 'fraction'; value: FractionValue };

/* ============================================================================
 * 元件 A：3 問猜真相（QuestionAsker）型別與純邏輯
 * ========================================================================== */

export interface QuestionAskerCandidate<TPayload = unknown> {
  id: string;
  code: string;
  label: string;
  payload: TPayload;
}

export interface QuestionAskerPrompt {
  id: string;
  text: string;
  richSegments?: ThinkingTextSegment[];
  /** 每張候選卡 ID 對此問題的真實「是／不是」答案表（純資料可序列化） */
  truthByCandidateId: Record<string, boolean>;
}

export interface QuestionAskerLogEntry {
  promptId: string;
  answer: boolean;
}

export interface QuestionAskerQuestion<TPayload = unknown> {
  kind: 'question_asker';
  id: string;
  signature: string;
  themeBadge: string;
  themeTitle: string;
  maxQuestions: number;
  candidates: QuestionAskerCandidate<TPayload>[];
  questions: QuestionAskerPrompt[];
  targetId: string;
  /** 經引擎驗證之 <= maxQuestions 問唯一鎖定 targetId 的證人問題 ID 清單 */
  witnessQuestionIds: string[];
  revealSummary: string;
  revealSegments?: ThinkingTextSegment[];
}

export type QuestionAskerGuessReason =
  | 'solved'
  | 'none_picked'
  | 'contradicts_asked'
  | 'ambiguous_more_questions'
  | 'ambiguous_out_of_questions';

export interface QuestionAskerGuessEvaluation {
  passed: boolean;
  reasonKey: QuestionAskerGuessReason;
  askedCount: number;
  remainingQuestions: number;
  contradictedPromptOrder?: number;
  contradictedPromptText?: string;
  contradictedPromptSegments?: ThinkingTextSegment[];
  contradictedExpectedAnswer?: boolean;
}

/** 查詢電腦對指定問題的真實回答（true = 是、false = 不是） */
export function evaluateQuestionAnswer<TPayload>(
  question: QuestionAskerQuestion<TPayload>,
  promptId: string
): boolean {
  const prompt = question.questions.find((q) => q.id === promptId);
  if (!prompt) {
    throw new Error(`找不到問題卡 ID：${promptId}`);
  }
  const ans = prompt.truthByCandidateId[question.targetId];
  if (typeof ans !== 'boolean') {
    throw new Error(`問題卡 ${promptId} 缺少目標 ${question.targetId} 的真值`);
  }
  return ans;
}

/**
 * 計算目前所有已問紀錄同時吻合的候選卡 ID 清單。
 * 重要：僅供答錯診斷與單元測試驗證使用，UI 絕不可用此函式自動幫孩子排除卡片！
 */
export function getMatchingCandidateIds<TPayload>(
  question: QuestionAskerQuestion<TPayload>,
  askedLog: readonly QuestionAskerLogEntry[]
): string[] {
  return question.candidates
    .filter((cand) =>
      askedLog.every((entry) => {
        const prompt = question.questions.find((q) => q.id === entry.promptId);
        return prompt ? prompt.truthByCandidateId[cand.id] === entry.answer : true;
      })
    )
    .map((cand) => cand.id);
}

/** 檢驗孩子提交的「鎖定真相」猜測，並回傳溫和診斷類型（絕不透露秘密目標） */
export function evaluateQuestionAskerGuess<TPayload>(
  question: QuestionAskerQuestion<TPayload>,
  pickedCandidateId: string | null,
  askedLog: readonly QuestionAskerLogEntry[]
): QuestionAskerGuessEvaluation {
  const askedCount = askedLog.length;
  const remainingQuestions = Math.max(0, question.maxQuestions - askedCount);

  if (!pickedCandidateId) {
    return {
      passed: false,
      reasonKey: 'none_picked',
      askedCount,
      remainingQuestions,
    };
  }

  if (pickedCandidateId === question.targetId) {
    return {
      passed: true,
      reasonKey: 'solved',
      askedCount,
      remainingQuestions,
    };
  }

  // 檢查所選卡片是否與孩子已問過的某個答案互相矛盾
  for (let i = 0; i < askedLog.length; i++) {
    const entry = askedLog[i];
    const prompt = question.questions.find((q) => q.id === entry.promptId);
    if (!prompt) continue;
    const cardTruth = prompt.truthByCandidateId[pickedCandidateId];
    if (cardTruth !== entry.answer) {
      return {
        passed: false,
        reasonKey: 'contradicts_asked',
        askedCount,
        remainingQuestions,
        contradictedPromptOrder: i + 1,
        contradictedPromptText: prompt.text,
        contradictedPromptSegments: prompt.richSegments,
        contradictedExpectedAnswer: entry.answer,
      };
    }
  }

  if (remainingQuestions > 0) {
    return {
      passed: false,
      reasonKey: 'ambiguous_more_questions',
      askedCount,
      remainingQuestions,
    };
  }

  return {
    passed: false,
    reasonKey: 'ambiguous_out_of_questions',
    askedCount,
    remainingQuestions: 0,
  };
}

/**
 * 搜尋大小 <= maxQuestions 的最小問題子集，使該子集對 targetId 的答案組合在候選池中嚴格唯一。
 */
export function findTargetQuestionWitness(
  candidateIds: readonly string[],
  questions: readonly QuestionAskerPrompt[],
  targetId: string,
  maxQuestions: number = 3
): string[] | null {
  if (!candidateIds.includes(targetId)) return null;
  if (candidateIds.length <= 1) return [];

  const n = questions.length;
  const checkSubset = (indices: number[]): boolean => {
    const survivors = candidateIds.filter((cid) =>
      indices.every(
        (qi) => questions[qi].truthByCandidateId[cid] === questions[qi].truthByCandidateId[targetId]
      )
    );
    return survivors.length === 1 && survivors[0] === targetId;
  };

  for (let size = 1; size <= Math.min(maxQuestions, n); size++) {
    const chosen: number[] = [];
    const dfs = (start: number): string[] | null => {
      if (chosen.length === size) {
        return checkSubset(chosen) ? chosen.map((qi) => questions[qi].id) : null;
      }
      for (let i = start; i <= n - (size - chosen.length); i++) {
        chosen.push(i);
        const found = dfs(i + 1);
        if (found) return found;
        chosen.pop();
      }
      return null;
    };
    const res = dfs(0);
    if (res) return res;
  }

  return null;
}

export function canDistinguishTargetInKQuestions(
  candidateIds: readonly string[],
  questions: readonly QuestionAskerPrompt[],
  targetId: string,
  maxQuestions: number = 3
): boolean {
  return findTargetQuestionWitness(candidateIds, questions, targetId, maxQuestions) !== null;
}

/** 計算唯一鎖定 targetId 所需的最少問題數（若全部問題都無法唯一鎖定則回傳 Infinity） */
export function getMinQuestionsForTarget(
  candidateIds: readonly string[],
  questions: readonly QuestionAskerPrompt[],
  targetId: string
): number {
  const witness = findTargetQuestionWitness(candidateIds, questions, targetId, questions.length);
  return witness ? witness.length : Number.POSITIVE_INFINITY;
}

/**
 * 精確 Minimax 動態二分決策樹檢查：
 * 確認「無論秘密目標是候選集合中的哪一張」，皆存在深度 <= maxQuestions 的提問策略可唯一區分全部候選！
 */
export function canSolveAllInKQuestions(
  candidateIds: readonly string[],
  questions: readonly QuestionAskerPrompt[],
  maxQuestions: number = 3
): boolean {
  if (candidateIds.length <= 1) return true;
  if (maxQuestions <= 0 || questions.length === 0) return false;
  if (candidateIds.length > 1 << maxQuestions) return false;

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const yesGroup: string[] = [];
    const noGroup: string[] = [];
    for (const cid of candidateIds) {
      if (q.truthByCandidateId[cid]) yesGroup.push(cid);
      else noGroup.push(cid);
    }
    if (yesGroup.length === 0 || noGroup.length === 0) continue;
    const rest = questions.filter((_, idx) => idx !== i);
    if (
      canSolveAllInKQuestions(yesGroup, rest, maxQuestions - 1) &&
      canSolveAllInKQuestions(noGroup, rest, maxQuestions - 1)
    ) {
      return true;
    }
  }
  return false;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/** 完整檢驗「3 問猜真相」題目是否符合 6 張候選、4–5 題卡、3 問決策樹必解、無重複向量與防 1 問破梗 */
export function validateQuestionAskerQuestion<TPayload>(
  question: QuestionAskerQuestion<TPayload>,
  options: { requireMinTwoQuestions?: boolean; minBalancedSplits?: number } = {}
): ValidationResult {
  const { requireMinTwoQuestions = true, minBalancedSplits = 2 } = options;
  const errors: string[] = [];

  if (question.candidates.length !== 6) {
    errors.push(`候選卡必須為 6 張，目前為 ${question.candidates.length} 張`);
  }
  if (question.questions.length < 4 || question.questions.length > 5) {
    errors.push(`問題卡必須為 4–5 張，目前為 ${question.questions.length} 張`);
  }
  if (question.maxQuestions !== 3) {
    errors.push(`發問額度必須為 3 問，目前為 ${question.maxQuestions} 問`);
  }

  const candIds = question.candidates.map((c) => c.id);
  if (new Set(candIds).size !== candIds.length) {
    errors.push('候選卡 ID 出現重複');
  }
  if (!candIds.includes(question.targetId)) {
    errors.push(`目標 ID ${question.targetId} 不在候選卡中`);
  }

  const promptIds = question.questions.map((q) => q.id);
  if (new Set(promptIds).size !== promptIds.length) {
    errors.push('問題卡 ID 出現重複');
  }

  let balancedCount = 0;
  for (const q of question.questions) {
    let yesCount = 0;
    for (const cid of candIds) {
      const v = q.truthByCandidateId[cid];
      if (typeof v !== 'boolean') {
        errors.push(`問題 ${q.id} 缺少候選卡 ${cid} 的布林答案`);
      } else if (v) {
        yesCount += 1;
      }
    }
    if (yesCount === 0 || yesCount === candIds.length) {
      errors.push(`問題 ${q.id} 無法區分任何候選卡（yesCount=${yesCount}）`);
    }
    if (yesCount >= 2 && yesCount <= candIds.length - 2) {
      balancedCount += 1;
    }
  }

  if (balancedCount < minBalancedSplits) {
    errors.push(`大範圍二分題（2～4 張為是）不足：需要 >= ${minBalancedSplits}，實際 ${balancedCount}`);
  }

  // 檢查 6 張候選卡特徵向量皆唯一
  const vectors = new Set(
    candIds.map((cid) => question.questions.map((q) => (q.truthByCandidateId[cid] ? '1' : '0')).join(''))
  );
  if (vectors.size !== candIds.length) {
    errors.push(`候選卡特徵向量出現重複（唯一數 ${vectors.size}）`);
  }

  if (!canSolveAllInKQuestions(candIds, question.questions, question.maxQuestions)) {
    errors.push('無法保證所有 6 張候選卡皆能在 3 問內以決策樹唯一鎖定');
  }

  const witness = findTargetQuestionWitness(
    candIds,
    question.questions,
    question.targetId,
    question.maxQuestions
  );
  if (!witness) {
    errors.push(`目標 ${question.targetId} 無法在 3 問內唯一區分`);
  } else if (requireMinTwoQuestions && witness.length < 2) {
    errors.push(`目標 ${question.targetId} 僅需 1 問即可鎖定（違反防一問破梗原則）`);
  }

  // 檢查內附 witnessQuestionIds 確實能唯一鎖定目標
  if (question.witnessQuestionIds.length === 0 || question.witnessQuestionIds.length > question.maxQuestions) {
    errors.push('witnessQuestionIds 長度不合法');
  } else {
    const witnessPrompts = question.witnessQuestionIds
      .map((wid) => question.questions.find((q) => q.id === wid))
      .filter((q): q is QuestionAskerPrompt => Boolean(q));
    if (witnessPrompts.length !== question.witnessQuestionIds.length) {
      errors.push('witnessQuestionIds 包含不存在的問題 ID');
    } else {
      const survivors = candIds.filter((cid) =>
        witnessPrompts.every((p) => p.truthByCandidateId[cid] === p.truthByCandidateId[question.targetId])
      );
      if (survivors.length !== 1 || survivors[0] !== question.targetId) {
        errors.push('witnessQuestionIds 無法唯一鎖定目標');
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * 共用輔助：從候選問題池中自動挑出 4 或 5 張問題卡，保證：
 * - 所有 6 張候選卡都能在 3 問內以二分決策樹唯一鎖定
 * - 秘密目標至少需 2 問（不 1 問破梗）
 * - 至少包含 2 張大範圍切半題（2～4 張為是）
 */
export function selectSolvableQuestionSet(
  candidateIds: readonly string[],
  allPrompts: readonly QuestionAskerPrompt[],
  targetId: string,
  rng: ThinkingRngFn,
  desiredCount: 4 | 5 = 5
): { questions: QuestionAskerPrompt[]; witnessQuestionIds: string[] } | null {
  const usable = allPrompts.filter((p) => {
    const yesCount = candidateIds.filter((cid) => p.truthByCandidateId[cid]).length;
    return yesCount >= 1 && yesCount <= candidateIds.length - 1;
  });

  if (usable.length < desiredCount) return null;

  // 優先挑選不會 1 問秒殺 target 的問題（目標所屬桶 >= 2 張）
  const nonInstant = usable.filter((p) => {
    const tVal = p.truthByCandidateId[targetId];
    const sameCount = candidateIds.filter((cid) => p.truthByCandidateId[cid] === tVal).length;
    return sameCount >= 2;
  });

  // 優先嘗試全部都為大範圍切分且不 1 問破梗的組合
  const orderedPools = [nonInstant, usable];
  for (const pool of orderedPools) {
    if (pool.length < desiredCount) continue;
    // 過濾重複真值向量（或互補向量）避免兩張問題卡問完全一樣的切法
    const deduped: QuestionAskerPrompt[] = [];
    const seenSplit = new Set<string>();
    for (const p of thinkingShuffle(pool, rng)) {
      const bits = candidateIds.map((cid) => (p.truthByCandidateId[cid] ? '1' : '0')).join('');
      const inv = candidateIds.map((cid) => (p.truthByCandidateId[cid] ? '0' : '1')).join('');
      const key = bits < inv ? bits : inv;
      if (!seenSplit.has(key)) {
        seenSplit.add(key);
        deduped.push(p);
      }
    }

    if (deduped.length < desiredCount) continue;

    // 窮舉最多 120 組候選子集（C(8,5)=56 很快就能全搜）
    const idxs: number[] = [];
    let best: { questions: QuestionAskerPrompt[]; witnessQuestionIds: string[]; score: number } | null =
      null;
    let visited = 0;

    const search = (start: number) => {
      if (visited >= 160) return;
      if (idxs.length === desiredCount) {
        visited += 1;
        const picked = idxs.map((i) => deduped[i]);
        let balanced = 0;
        let threeThree = 0;
        for (const p of picked) {
          const yc = candidateIds.filter((cid) => p.truthByCandidateId[cid]).length;
          if (yc >= 2 && yc <= 4) balanced += 1;
          if (yc === 3) threeThree += 1;
        }
        if (balanced < 2) return;
        const witness = findTargetQuestionWitness(candidateIds, picked, targetId, 3);
        if (!witness || witness.length < 2) return;
        if (!canSolveAllInKQuestions(candidateIds, picked, 3)) return;
        const score = balanced * 10 + threeThree * 5 + (witness.length === 3 ? 3 : 1);
        if (!best || score > best.score) {
          best = { questions: picked, witnessQuestionIds: witness, score };
        }
        return;
      }
      for (let i = start; i <= deduped.length - (desiredCount - idxs.length); i++) {
        idxs.push(i);
        search(i + 1);
        idxs.pop();
        if (best && best.score >= desiredCount * 10) return;
      }
    };

    search(0);
    if (best) {
      const pickedSet = best as {
        questions: QuestionAskerPrompt[];
        witnessQuestionIds: string[];
        score: number;
      };
      return {
        questions: thinkingShuffle(pickedSet.questions, rng),
        witnessQuestionIds: pickedSet.witnessQuestionIds,
      };
    }
  }

  return null;
}

/* ============================================================================
 * 元件 B：矛盾法庭（ContradictionCourt）型別與純邏輯
 * ========================================================================== */

export type ClueLetterCode = 'A' | 'B' | 'C' | 'D';

export interface ContradictionClue {
  id: string;
  code: ClueLetterCode;
  speaker?: string;
  text: string;
  richSegments?: ThinkingTextSegment[];
  badgeText?: string;
}

export interface ContradictionReason {
  id: string;
  text: string;
  richSegments?: ThinkingTextSegment[];
  isCorrect: boolean;
}

export interface ContradictionCourtQuestion {
  kind: 'contradiction_court';
  id: string;
  signature: string;
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  clues: [ContradictionClue, ContradictionClue, ContradictionClue, ContradictionClue];
  /** 唯一互相矛盾的兩張線索卡 ID（順序無關） */
  conflictPair: [string, string];
  reasons: [ContradictionReason, ContradictionReason, ContradictionReason];
  resolutionSummary: string;
  resolutionSegments?: ThinkingTextSegment[];
  /** 是否已通過雙見證世界唯一衝突對驗證 */
  witnessVerified: boolean;
}

export interface WitnessCluePredicate<TWorld> {
  id: string;
  satisfies: (world: TWorld) => boolean;
}

/**
 * 雙見證世界唯一衝突對驗證：
 * - worldWithFirst 滿足 conflictA ∧ neutral1 ∧ neutral2 ∧ ¬conflictB
 * - worldWithSecond 滿足 conflictB ∧ neutral1 ∧ neutral2 ∧ ¬conflictA
 * - exhaustiveWorlds（若提供）中絕不存在同時滿足 conflictA ∧ conflictB 的世界
 * 由前兩條可嚴格推得其餘 5 對線索皆可同時成立，故 {conflictA, conflictB} 為唯一衝突對！
 */
export function verifyUniqueContradictionWitness<TWorld>(
  clues: readonly WitnessCluePredicate<TWorld>[],
  conflictPair: readonly [string, string],
  worldWithFirst: TWorld,
  worldWithSecond: TWorld,
  sampleWorlds: readonly TWorld[] = []
): ValidationResult {
  const errors: string[] = [];
  if (clues.length !== 4) {
    errors.push(`矛盾法庭必須恰好 4 張線索卡，目前為 ${clues.length} 張`);
    return { valid: false, errors };
  }

  const [idA, idB] = conflictPair;
  if (idA === idB) {
    errors.push('衝突對不能指向同一張線索卡');
    return { valid: false, errors };
  }

  const clueA = clues.find((c) => c.id === idA);
  const clueB = clues.find((c) => c.id === idB);
  const neutrals = clues.filter((c) => c.id !== idA && c.id !== idB);
  if (!clueA || !clueB || neutrals.length !== 2) {
    errors.push('衝突對 ID 與 4 張線索卡不吻合');
    return { valid: false, errors };
  }

  if (!clueA.satisfies(worldWithFirst)) errors.push('worldWithFirst 未滿足衝突卡 A');
  if (clueB.satisfies(worldWithFirst)) errors.push('worldWithFirst 錯誤地同時滿足衝突卡 B');
  for (const n of neutrals) {
    if (!n.satisfies(worldWithFirst)) errors.push(`worldWithFirst 未滿足中性卡 ${n.id}`);
  }

  if (!clueB.satisfies(worldWithSecond)) errors.push('worldWithSecond 未滿足衝突卡 B');
  if (clueA.satisfies(worldWithSecond)) errors.push('worldWithSecond 錯誤地同時滿足衝突卡 A');
  for (const n of neutrals) {
    if (!n.satisfies(worldWithSecond)) errors.push(`worldWithSecond 未滿足中性卡 ${n.id}`);
  }

  for (let i = 0; i < sampleWorlds.length; i++) {
    const w = sampleWorlds[i];
    if (clueA.satisfies(w) && clueB.satisfies(w)) {
      errors.push(`樣本世界 #${i} 同時滿足衝突卡 A 與 B，兩者並非真正矛盾！`);
      break;
    }
  }

  return { valid: errors.length === 0, errors };
}

/** 結構性檢驗矛盾法庭題目 */
export function validateContradictionCourtQuestion(
  question: ContradictionCourtQuestion
): ValidationResult {
  const errors: string[] = [];
  if (question.clues.length !== 4) {
    errors.push(`線索卡必須為 4 張，目前 ${question.clues.length} 張`);
  }
  const codes = question.clues.map((c) => c.code);
  if (codes.join('') !== 'ABCD') {
    errors.push(`線索卡編號必須依序為 A,B,C,D，目前為 ${codes.join(',')}`);
  }
  const ids = question.clues.map((c) => c.id);
  if (new Set(ids).size !== 4) {
    errors.push('線索卡 ID 出現重複');
  }
  const [cA, cB] = question.conflictPair;
  if (cA === cB || !ids.includes(cA) || !ids.includes(cB)) {
    errors.push('conflictPair 必須指向兩張不同的現有線索卡');
  }
  if (question.reasons.length !== 3) {
    errors.push(`理由選項必須為 3 句，目前 ${question.reasons.length} 句`);
  }
  const correctReasons = question.reasons.filter((r) => r.isCorrect);
  if (correctReasons.length !== 1) {
    errors.push(`理由選項必須恰好 1 句正解，目前 ${correctReasons.length} 句`);
  }
  if (!question.witnessVerified) {
    errors.push('題目尚未通過雙見證世界唯一衝突對驗證');
  }
  return { valid: errors.length === 0, errors };
}

export type ContradictionCourtReasonKey =
  | 'solved'
  | 'incomplete_clues'
  | 'missing_reason'
  | 'wrong_pair_zero_match'
  | 'wrong_pair_one_match'
  | 'wrong_reason';

export interface ContradictionCourtEvaluation {
  passed: boolean;
  reasonKey: ContradictionCourtReasonKey;
  matchedConflictCount: 0 | 1 | 2;
  conflictCodes: [ClueLetterCode, ClueLetterCode];
}

/** FIFO 滑動選取 2 張線索卡（已選則取消；已滿 2 張再點第 3 張則放掉最早選的那張） */
export function toggleContradictionClueSelection(
  current: readonly string[],
  clickedId: string
): string[] {
  if (current.includes(clickedId)) {
    return current.filter((id) => id !== clickedId);
  }
  if (current.length < 2) {
    return [...current, clickedId];
  }
  return [current[1], clickedId];
}

/** 檢驗矛盾法庭作答（需同時抓對 2 張互相打架的線索＋選對白話理由） */
export function evaluateContradictionCourt(
  question: ContradictionCourtQuestion,
  selectedClueIds: readonly string[],
  selectedReasonId: string | null
): ContradictionCourtEvaluation {
  const [cA, cB] = question.conflictPair;
  const codeA = question.clues.find((c) => c.id === cA)?.code ?? 'A';
  const codeB = question.clues.find((c) => c.id === cB)?.code ?? 'B';
  const conflictCodes: [ClueLetterCode, ClueLetterCode] =
    codeA < codeB ? [codeA, codeB] : [codeB, codeA];

  const uniqueSelected = Array.from(new Set(selectedClueIds));
  const matchedConflictCount = uniqueSelected.filter((id) => id === cA || id === cB).length as
    | 0
    | 1
    | 2;

  if (uniqueSelected.length < 2) {
    return {
      passed: false,
      reasonKey: 'incomplete_clues',
      matchedConflictCount,
      conflictCodes,
    };
  }

  if (!selectedReasonId) {
    return {
      passed: false,
      reasonKey: 'missing_reason',
      matchedConflictCount,
      conflictCodes,
    };
  }

  if (matchedConflictCount === 0) {
    return {
      passed: false,
      reasonKey: 'wrong_pair_zero_match',
      matchedConflictCount: 0,
      conflictCodes,
    };
  }

  if (matchedConflictCount === 1) {
    return {
      passed: false,
      reasonKey: 'wrong_pair_one_match',
      matchedConflictCount: 1,
      conflictCodes,
    };
  }

  const chosenReason = question.reasons.find((r) => r.id === selectedReasonId);
  if (!chosenReason?.isCorrect) {
    return {
      passed: false,
      reasonKey: 'wrong_reason',
      matchedConflictCount: 2,
      conflictCodes,
    };
  }

  return {
    passed: true,
    reasonKey: 'solved',
    matchedConflictCount: 2,
    conflictCodes,
  };
}

/** 建構洗牌後的 4 張線索（重新賦予 A–D）與 3 句洗牌理由 */
export function buildShuffledContradictionQuestion(params: {
  id: string;
  signature: string;
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  rawClues: readonly Omit<ContradictionClue, 'code'>[];
  conflictPair: [string, string];
  rawReasons: readonly ContradictionReason[];
  resolutionSummary: string;
  resolutionSegments?: ThinkingTextSegment[];
  witnessVerified: boolean;
  rng: ThinkingRngFn;
}): ContradictionCourtQuestion {
  const letters: readonly ClueLetterCode[] = ['A', 'B', 'C', 'D'];
  const shuffledClues = thinkingShuffle(params.rawClues, params.rng).map((c, idx) => ({
    ...c,
    code: letters[idx],
  })) as [ContradictionClue, ContradictionClue, ContradictionClue, ContradictionClue];

  const shuffledReasons = thinkingShuffle(params.rawReasons, params.rng) as [
    ContradictionReason,
    ContradictionReason,
    ContradictionReason,
  ];

  return {
    kind: 'contradiction_court',
    id: params.id,
    signature: params.signature,
    templateId: params.templateId,
    caseBadge: params.caseBadge,
    caseTitle: params.caseTitle,
    clues: shuffledClues,
    conflictPair: params.conflictPair,
    reasons: shuffledReasons,
    resolutionSummary: params.resolutionSummary,
    resolutionSegments: params.resolutionSegments,
    witnessVerified: params.witnessVerified,
  };
}

/* ============================================================================
 * 動態「5 選 3」第 5 關題型輪替池（純函式 ＋ 輕量 sessionStorage 記憶）
 * ========================================================================== */

export interface Stage5PoolOptions {
  prevSignatures?: ReadonlySet<string>;
  lastNewKind?: ThinkingGameKind;
  lastClassicKind?: ClassicLogicSlot;
  forceNewKind?: ThinkingGameKind;
  forceClassicKind?: ClassicLogicSlot;
}

/** 決定下一輪的新思維題型（相鄰輪次優先切換不同款）與既有邏輯題型（隨機抽取） */
export function pickNextPoolKinds(
  rng: ThinkingRngFn,
  options: Stage5PoolOptions = {}
): { newKind: ThinkingGameKind; classicSlot: ClassicLogicSlot } {
  const newKind: ThinkingGameKind = options.forceNewKind
    ? options.forceNewKind
    : options.lastNewKind
      ? options.lastNewKind === 'question_asker'
        ? 'contradiction_court'
        : 'question_asker'
      : rng() < 0.5
        ? 'question_asker'
        : 'contradiction_court';

  const classicSlot: ClassicLogicSlot = options.forceClassicKind
    ? options.forceClassicKind
    : rng() < 0.5
      ? 'detective'
      : 'reverse_or_elim';

  return { newKind, classicSlot };
}

/**
 * 組成「動態 5 選 3」第 5 關題組：
 * 1. 第 1 題：新思維機制（3 問猜真相 ↔ 矛盾法庭，相鄰輪次優先切換）
 * 2. 第 2 題：既有邏輯題（抓錯偵探 或 逆向倒推／線索排除 隨機抽）
 * 3. 第 3 題（壓軸）：既有開放式多條件策略總監（100% 保留）
 */
export function composeStage5DynamicRound<TQA, TCC, TDet, TRev, TStrat>(
  rng: ThinkingRngFn,
  builders: {
    buildQuestionAsker: () => TQA;
    buildContradictionCourt: () => TCC;
    buildClassicRound: () => readonly [TDet, TRev, TStrat];
  },
  options: Stage5PoolOptions = {}
): [TQA | TCC, TDet | TRev, TStrat] {
  const { newKind, classicSlot } = pickNextPoolKinds(rng, options);
  const newTask =
    newKind === 'question_asker'
      ? builders.buildQuestionAsker()
      : builders.buildContradictionCourt();
  const [detectiveTask, reverseTask, strategyTask] = builders.buildClassicRound();
  const classicTask = classicSlot === 'detective' ? detectiveTask : reverseTask;
  return [newTask, classicTask, strategyTask];
}

const STAGE5_SESSION_KEY = 'g4_math_lab_stage5_last_new_v1';

/** 讀取該單元於本瀏覽階段上一輪玩過的新思維題型（不觸碰 localStorage 進度檔） */
export function readLastNewThinkingKind(unitId: string): ThinkingGameKind | undefined {
  try {
    const raw = window.sessionStorage.getItem(STAGE5_SESSION_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const val = parsed[unitId];
    return val === 'question_asker' || val === 'contradiction_court' ? val : undefined;
  } catch {
    return undefined;
  }
}

/** 寫入該單元本輪新思維題型至 sessionStorage，讓離關重進也能優先切換不同款 */
export function writeLastNewThinkingKind(unitId: string, kind: ThinkingGameKind): void {
  try {
    const raw = window.sessionStorage.getItem(STAGE5_SESSION_KEY);
    const parsed: Record<string, ThinkingGameKind> = raw ? JSON.parse(raw) : {};
    parsed[unitId] = kind;
    window.sessionStorage.setItem(STAGE5_SESSION_KEY, JSON.stringify(parsed));
  } catch {
    // 無痕或禁用儲存環境下靜默忽略
  }
}

/* ============================================================================
 * 通用純隨機輔助工具
 * ========================================================================== */

export function thinkingRandInt(min: number, max: number, rng: ThinkingRngFn): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function thinkingPickOne<T>(items: readonly T[], rng: ThinkingRngFn): T {
  return items[Math.floor(rng() * items.length)];
}

export function thinkingShuffle<T>(items: readonly T[], rng: ThinkingRngFn): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function thinkingPickDistinct<T>(
  build: () => T,
  getSignature: (item: T) => string,
  prevSignatures?: ReadonlySet<string>,
  maxAttempts: number = 32
): T {
  let candidate = build();
  if (!prevSignatures || prevSignatures.size === 0) return candidate;
  for (let i = 0; i < maxAttempts; i++) {
    if (!prevSignatures.has(getSignature(candidate))) {
      return candidate;
    }
    candidate = build();
  }
  return candidate;
}

/* ============================================================================
 * 元件 C：因果骨牌排序（CausalDomino）型別與純邏輯
 * ========================================================================== */

export type CausalThinkingGameKind = 'contradiction_court' | 'causal_domino';
export type Stage5AnyThinkingKind = ThinkingGameKind | 'causal_domino';

export type CausalDominoSlots = [string | null, string | null, string | null, string | null];

export interface CausalDominoStep {
  id: string;
  /** 洗牌後才指派的中性編號（A / B / C / D），絕不洩漏正確順序 */
  code: ClueLetterCode;
  /** 選填：中性主題標籤（嚴禁出現「起點／結果」破梗字眼） */
  tag?: string;
  text: string;
  richSegments?: ThinkingTextSegment[];
}

export interface CausalDominoQuestion {
  kind: 'causal_domino';
  id: string;
  signature: string;
  templateId: string;
  chainBadge: string;
  chainTitle: string;
  /** 防原序洗牌後的 4 張步驟卡（保證順序嚴格不等於 correctOrder） */
  shuffledSteps: [CausalDominoStep, CausalDominoStep, CausalDominoStep, CausalDominoStep];
  /** 唯一正確的 4 步因果順序 ID */
  correctOrder: [string, string, string, string];
  /** 對應第 1～4 步（索引 0..3）答錯時的溫和白話引導（答錯才顯示） */
  slotHints: [string, string, string, string];
  /** 全對推倒骨牌後顯示的 1 句白話總結 */
  summaryText: string;
  summarySegments?: ThinkingTextSegment[];
}

export type CausalDominoReasonKey = 'solved' | 'incomplete' | 'wrong_order';

export interface CausalDominoEvaluation {
  passed: boolean;
  reasonKey: CausalDominoReasonKey;
  filledCount: number;
  missingCount: number;
  correctCount: number;
  firstWrongIndex: number | null;
  wrongIndices: number[];
  hintText: string | null;
}

/** 建立空白 4 格因果骨牌軌道 */
export function createEmptyDominoSlots(): CausalDominoSlots {
  return [null, null, null, null];
}

/**
 * 防原序洗牌：優先保證至少 3 張卡片換位（最多 1 個固定點）且嚴格不等於原序；
 * 若極端 RNG 連續 32 次未命中，則採確定性 0 固定點錯排 [1, 3, 0, 2]。
 */
export function shuffleNotMatchingOrder<T>(
  orderedItems: readonly [T, T, T, T],
  getId: (item: T) => string,
  rng: ThinkingRngFn
): [T, T, T, T] {
  const correctIds = orderedItems.map(getId);

  for (let attempt = 0; attempt < 32; attempt++) {
    const candidate = thinkingShuffle(orderedItems, rng) as [T, T, T, T];
    let fixedPoints = 0;
    for (let i = 0; i < 4; i++) {
      if (getId(candidate[i]) === correctIds[i]) {
        fixedPoints += 1;
      }
    }
    if (fixedPoints <= 1) {
      return candidate;
    }
  }

  // 保底 0 固定點錯排（保證每張卡片都離開原本位置）
  return [orderedItems[1], orderedItems[3], orderedItems[0], orderedItems[2]];
}

/** 由正確順序的 4 步原料建構防原序洗牌後的 CausalDominoQuestion（洗牌後才掛上 A–D） */
export function buildShuffledCausalDominoQuestion(params: {
  id: string;
  signature: string;
  templateId: string;
  chainBadge: string;
  chainTitle: string;
  orderedSteps: readonly [
    Omit<CausalDominoStep, 'code'>,
    Omit<CausalDominoStep, 'code'>,
    Omit<CausalDominoStep, 'code'>,
    Omit<CausalDominoStep, 'code'>,
  ];
  slotHints: [string, string, string, string];
  summaryText: string;
  summarySegments?: ThinkingTextSegment[];
  rng: ThinkingRngFn;
}): CausalDominoQuestion {
  const correctOrder = params.orderedSteps.map((s) => s.id) as [string, string, string, string];
  const letters: readonly ClueLetterCode[] = ['A', 'B', 'C', 'D'];
  const shuffledRaw = shuffleNotMatchingOrder(params.orderedSteps, (s) => s.id, params.rng);
  const shuffledSteps = shuffledRaw.map((step, idx) => ({
    ...step,
    code: letters[idx],
  })) as [CausalDominoStep, CausalDominoStep, CausalDominoStep, CausalDominoStep];

  return {
    kind: 'causal_domino',
    id: params.id,
    signature: params.signature,
    templateId: params.templateId,
    chainBadge: params.chainBadge,
    chainTitle: params.chainTitle,
    shuffledSteps,
    correctOrder,
    slotHints: params.slotHints,
    summaryText: params.summaryText,
    summarySegments: params.summarySegments,
  };
}

/** 結構性與防原序檢驗因果骨牌題目 */
export function validateCausalDominoQuestion(question: CausalDominoQuestion): ValidationResult {
  const errors: string[] = [];
  if (question.shuffledSteps.length !== 4) {
    errors.push(`因果骨牌步驟卡必須為 4 張，目前 ${question.shuffledSteps.length} 張`);
  }
  if (question.correctOrder.length !== 4) {
    errors.push(`correctOrder 長度必須為 4，目前 ${question.correctOrder.length}`);
  }
  const codes = question.shuffledSteps.map((s) => s.code).join('');
  if (codes !== 'ABCD') {
    errors.push(`洗牌後編號必須依序為 ABCD，目前為 ${codes}`);
  }
  const shIds = question.shuffledSteps.map((s) => s.id);
  const uniqSh = new Set(shIds);
  const uniqCor = new Set(question.correctOrder);
  if (uniqSh.size !== 4 || uniqCor.size !== 4) {
    errors.push('步驟卡 ID 或 correctOrder 出現重複');
  }
  for (const cid of question.correctOrder) {
    if (!uniqSh.has(cid)) {
      errors.push(`correctOrder 包含不存在的步驟 ID：${cid}`);
    }
  }
  if (shIds.every((id, idx) => id === question.correctOrder[idx])) {
    errors.push('初始洗牌順序不可等於正確答案');
  }
  if (question.slotHints.length !== 4 || question.slotHints.some((h) => h.trim().length === 0)) {
    errors.push('slotHints 必須包含 4 句非空白話提示');
  }
  if (question.summaryText.trim().length === 0) {
    errors.push('summaryText 不可為空');
  }
  return { valid: errors.length === 0, errors };
}

/** 將待選步驟卡放入最前面的第 1 個空槽位（若已放入或已滿則不變） */
export function placeCausalDominoStep(
  slots: CausalDominoSlots,
  stepId: string
): CausalDominoSlots {
  if (slots.includes(stepId)) return slots;
  const emptyIdx = slots.indexOf(null);
  if (emptyIdx < 0) return slots;
  const next: CausalDominoSlots = [...slots] as CausalDominoSlots;
  next[emptyIdx] = stepId;
  return next;
}

/** 將指定槽位的卡片退回待選區，保留其餘槽位原位不左移（方便只對調兩張卡） */
export function removeCausalDominoSlot(
  slots: CausalDominoSlots,
  slotIndex: number
): CausalDominoSlots {
  if (slotIndex < 0 || slotIndex >= 4 || slots[slotIndex] === null) return slots;
  const next: CausalDominoSlots = [...slots] as CausalDominoSlots;
  next[slotIndex] = null;
  return next;
}

/** 檢驗因果骨牌 4 步排列（僅於按下「推倒骨牌驗證！」時呼叫） */
export function evaluateCausalDominoOrder(
  question: CausalDominoQuestion,
  slots: readonly (string | null)[]
): CausalDominoEvaluation {
  const normalized: (string | null)[] = [0, 1, 2, 3].map((i) => slots[i] ?? null);
  const filledCount = normalized.filter((id) => id !== null).length;
  const missingCount = 4 - filledCount;

  if (missingCount > 0) {
    return {
      passed: false,
      reasonKey: 'incomplete',
      filledCount,
      missingCount,
      correctCount: 0,
      firstWrongIndex: null,
      wrongIndices: [],
      hintText: null,
    };
  }

  const wrongIndices: number[] = [];
  for (let i = 0; i < 4; i++) {
    if (normalized[i] !== question.correctOrder[i]) {
      wrongIndices.push(i);
    }
  }

  if (wrongIndices.length === 0) {
    return {
      passed: true,
      reasonKey: 'solved',
      filledCount: 4,
      missingCount: 0,
      correctCount: 4,
      firstWrongIndex: null,
      wrongIndices: [],
      hintText: null,
    };
  }

  const firstWrongIndex = wrongIndices[0];
  return {
    passed: false,
    reasonKey: 'wrong_order',
    filledCount: 4,
    missingCount: 0,
    correctCount: 4 - wrongIndices.length,
    firstWrongIndex,
    wrongIndices,
    hintText: question.slotHints[firstWrongIndex],
  };
}

/* ============================================================================
 * 動態「5 選 3」輪替池：自然／社會版（矛盾法庭 ↔ 因果骨牌）
 * ========================================================================== */

export interface CausalStage5PoolOptions {
  prevSignatures?: ReadonlySet<string>;
  lastNewKind?: CausalThinkingGameKind;
  lastClassicKind?: ClassicLogicSlot;
  forceNewKind?: CausalThinkingGameKind;
  forceClassicKind?: ClassicLogicSlot;
}

/** 決定自然／社會下一輪的新思維題型（矛盾法庭 ↔ 因果骨牌，相鄰輪次優先切換） */
export function pickNextCausalPoolKinds(
  rng: ThinkingRngFn,
  options: CausalStage5PoolOptions = {}
): { newKind: CausalThinkingGameKind; classicSlot: ClassicLogicSlot } {
  const newKind: CausalThinkingGameKind = options.forceNewKind
    ? options.forceNewKind
    : options.lastNewKind
      ? options.lastNewKind === 'contradiction_court'
        ? 'causal_domino'
        : 'contradiction_court'
      : rng() < 0.5
        ? 'contradiction_court'
        : 'causal_domino';

  const classicSlot: ClassicLogicSlot = options.forceClassicKind
    ? options.forceClassicKind
    : rng() < 0.5
      ? 'detective'
      : 'reverse_or_elim';

  return { newKind, classicSlot };
}

/**
 * 組成自然／社會第 5 關「動態 5 選 3」題組：
 * 1. 第 1 題：新思維機制（矛盾法庭 ↔ 因果骨牌，相鄰輪次優先切換）
 * 2. 第 2 題：既有經典邏輯題（抓錯偵探 或 逆推／排除 隨機抽）
 * 3. 第 3 題（壓軸）：既有開放式多條件策略總監（100% 保留）
 */
export function composeCausalStage5DynamicRound<TCC, TCD, TDet, TRev, TStrat>(
  rng: ThinkingRngFn,
  builders: {
    buildContradictionCourt: () => TCC;
    buildCausalDomino: () => TCD;
    buildClassicRound: () => readonly [TDet, TRev, TStrat];
  },
  options: CausalStage5PoolOptions = {}
): [TCC | TCD, TDet | TRev, TStrat] {
  const { newKind, classicSlot } = pickNextCausalPoolKinds(rng, options);
  const newTask =
    newKind === 'contradiction_court'
      ? builders.buildContradictionCourt()
      : builders.buildCausalDomino();
  const [detectiveTask, reverseTask, strategyTask] = builders.buildClassicRound();
  const classicTask = classicSlot === 'detective' ? detectiveTask : reverseTask;
  return [newTask, classicTask, strategyTask];
}

/** 讀取自然／社會該單元上一輪新思維題型（共用 sessionStorage，不觸碰 localStorage 進度檔） */
export function readLastCausalThinkingKind(unitId: string): CausalThinkingGameKind | undefined {
  try {
    const raw = window.sessionStorage.getItem(STAGE5_SESSION_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const val = parsed[unitId];
    return val === 'contradiction_court' || val === 'causal_domino' ? val : undefined;
  } catch {
    return undefined;
  }
}

/** 寫入自然／社會該單元本輪新思維題型至 sessionStorage */
export function writeLastCausalThinkingKind(unitId: string, kind: CausalThinkingGameKind): void {
  try {
    const raw = window.sessionStorage.getItem(STAGE5_SESSION_KEY);
    const parsed: Record<string, string> = raw ? JSON.parse(raw) : {};
    parsed[unitId] = kind;
    window.sessionStorage.setItem(STAGE5_SESSION_KEY, JSON.stringify(parsed));
  } catch {
    // 無痕或禁用儲存環境下靜默忽略
  }
}
