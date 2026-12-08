import { useCallback, useState } from 'react';
import {
  evaluateQuestionAnswer,
  toggleContradictionClueSelection,
  type QuestionAskerLogEntry,
  type QuestionAskerQuestion,
} from './thinkingGamesEngine';

/**
 * 跨科共用第 5 關高階思維遊戲互動狀態 Hook：
 * - 管理「3 問猜真相」之已問紀錄、孩子手動排除集合（絕不自動排除）與鎖定候選 ID
 * - 管理「矛盾法庭」之 FIFO 雙卡選取與理由選項 ID
 */
export function useThinkingGameState(solved: boolean) {
  const [qaAskedLog, setQaAskedLog] = useState<QuestionAskerLogEntry[]>([]);
  const [qaEliminatedIds, setQaEliminatedIds] = useState<Set<string>>(() => new Set());
  const [qaPickedId, setQaPickedId] = useState<string | null>(null);

  const [ccSelectedClues, setCcSelectedClues] = useState<string[]>([]);
  const [ccSelectedReasonId, setCcSelectedReasonId] = useState<string | null>(null);

  const resetThinkingState = useCallback(() => {
    setQaAskedLog([]);
    setQaEliminatedIds(new Set());
    setQaPickedId(null);
    setCcSelectedClues([]);
    setCcSelectedReasonId(null);
  }, []);

  const askQuestion = useCallback(
    <TPayload,>(question: QuestionAskerQuestion<TPayload>, promptId: string) => {
      if (solved) return;
      setQaAskedLog((prev) => {
        if (prev.length >= question.maxQuestions) return prev;
        if (prev.some((e) => e.promptId === promptId)) return prev;
        const answer = evaluateQuestionAnswer(question, promptId);
        // 重要：僅記錄電腦回答，絕不更動 qaEliminatedIds（絕不自動幫排除！）
        return [...prev, { promptId, answer }];
      });
    },
    [solved]
  );

  const toggleQaEliminate = useCallback(
    (candidateId: string) => {
      if (solved) return;
      setQaEliminatedIds((prev) => {
        const next = new Set(prev);
        if (next.has(candidateId)) {
          next.delete(candidateId);
        } else {
          next.add(candidateId);
          setQaPickedId((cur) => (cur === candidateId ? null : cur));
        }
        return next;
      });
    },
    [solved]
  );

  const pickQaCandidate = useCallback(
    (candidateId: string) => {
      if (solved) return;
      setQaEliminatedIds((prev) => {
        if (!prev.has(candidateId)) return prev;
        const next = new Set(prev);
        next.delete(candidateId);
        return next;
      });
      setQaPickedId(candidateId);
    },
    [solved]
  );

  /** 僅清除孩子手動標記排除與鎖定，不重設已發問紀錄與額度（防洗題作弊） */
  const clearQaMarks = useCallback(() => {
    if (solved) return;
    setQaEliminatedIds(new Set());
    setQaPickedId(null);
  }, [solved]);

  const toggleCcClue = useCallback(
    (clueId: string) => {
      if (solved) return;
      setCcSelectedClues((prev) => toggleContradictionClueSelection(prev, clueId));
    },
    [solved]
  );

  const selectCcReason = useCallback(
    (reasonId: string) => {
      if (solved) return;
      setCcSelectedReasonId(reasonId);
    },
    [solved]
  );

  const resetCcSelection = useCallback(() => {
    if (solved) return;
    setCcSelectedClues([]);
    setCcSelectedReasonId(null);
  }, [solved]);

  return {
    qaAskedLog,
    qaEliminatedIds,
    qaPickedId,
    ccSelectedClues,
    ccSelectedReasonId,
    resetThinkingState,
    askQuestion,
    toggleQaEliminate,
    pickQaCandidate,
    clearQaMarks,
    toggleCcClue,
    selectCcReason,
    resetCcSelection,
  };
}
