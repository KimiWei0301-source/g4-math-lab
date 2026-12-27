import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, BookOpen, CheckCircle2, Flame, RotateCcw, X } from 'lucide-react';
import {
  DEFAULT_SEMESTER_ID,
  getSemesterPack,
  type SemesterId,
} from '../core/semesterPacks';
import { useProgress } from '../storage/ProgressContext';
import type { StageStatus } from '../types/progress';
import type { SubjectId, UnitManifest } from '../types/unit';
import {
  getManifestSemesterId,
  getUnitsBySemester,
  SUBJECT_CATALOG,
} from '../units/manifests';
import {
  createEmptyFeynmanStore,
  getFeynmanLessonsBySemester,
  getFeynmanParentSummaryItems,
  getParentStampedFeynmanCount,
  getTaughtFeynmanCount,
  loadFeynmanStore,
  type FeynmanStore,
} from './feynman/feynmanEngine';
import {
  createEmptyMockExamStore,
  getCompletedMockExamSubjectCount,
  getMockExamParentOverview,
  getMockExamSubjectSpecsBySemester,
  getTotalMockExamAttempts,
  loadMockExamStore,
  type MockExamStore,
} from './mock-exam/mockExamEngine';
import { ThinkingRichText } from './thinking/ThinkingRichText';

export interface ParentNotesProps {
  /** 目前所在單元（開啟抽屜時預設聚焦於此科目與單元；若該學期尚未掛載單元可為 undefined） */
  unit?: UnitManifest;
  /** 可供家長切換檢視的所有單元清單（預設依目前學期自動篩選） */
  availableUnits?: UnitManifest[];
  /** 目前檢視之學期包 ID（未傳時自動對齊 ProgressContext 或 unit 所屬學期，預設 'g4s1'） */
  semesterId?: SemesterId;
}

const HOLD_DURATION_MS = 900;

const STATUS_BADGE: Record<StageStatus, { label: string; className: string }> = {
  not_started: {
    label: '未開始',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  in_progress: {
    label: '練習中',
    className: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  completed: {
    label: '已過關',
    className: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
};

/**
 * 右上角「家長小筆記」防誤觸按鈕＋跨科雙層分頁側邊觀察抽屜：
 * - 長按約 1 秒開啟，輕點僅提示大人長按，避免孩子作答時誤觸分心
 * - 頂部顯示目前檢視學期標籤，並依啟用學期動態篩選單元進度、費曼口說與期末模擬考統計
 * - 純本機 localStorage 統計各關狀態、遊玩次數、試錯次數與專屬陪聊句
 */
export const ParentNotesDrawer: React.FC<ParentNotesProps> = ({
  unit,
  availableUnits,
  semesterId,
}) => {
  const { semesterId: contextSemesterId, getStage, getHotspots, resetAll } = useProgress();
  const activeSemesterId: SemesterId =
    semesterId ?? contextSemesterId ?? (unit ? getManifestSemesterId(unit) : DEFAULT_SEMESTER_ID);
  const activeSemesterPack = getSemesterPack(activeSemesterId);

  const [isOpen, setIsOpen] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [showTapHint, setShowTapHint] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feynmanStore, setFeynmanStore] = useState<FeynmanStore>(() => createEmptyFeynmanStore());
  const [mockExamStore, setMockExamStore] = useState<MockExamStore>(() =>
    createEmptyMockExamStore()
  );

  const unitList = useMemo(() => {
    const base = availableUnits ?? getUnitsBySemester(activeSemesterId);
    if (
      unit &&
      getManifestSemesterId(unit) === activeSemesterId &&
      !base.some((u) => u.id === unit.id)
    ) {
      return [unit, ...base];
    }
    return base;
  }, [availableUnits, activeSemesterId, unit]);

  const availableSubjects = useMemo(() => {
    const presentIds = new Set(unitList.map((u) => u.subject));
    return SUBJECT_CATALOG.filter((subj) => presentIds.has(subj.id));
  }, [unitList]);

  const initialFocusUnit =
    unit && unitList.some((u) => u.id === unit.id) ? unit : unitList[0];

  const [selectedSubject, setSelectedSubject] = useState<SubjectId>(
    initialFocusUnit?.subject ?? 'math'
  );
  const [selectedUnitId, setSelectedUnitId] = useState<string>(initialFocusUnit?.id ?? '');

  useEffect(() => {
    const target = unit && unitList.some((u) => u.id === unit.id) ? unit : unitList[0];
    setSelectedSubject(target?.subject ?? 'math');
    setSelectedUnitId(target?.id ?? '');
  }, [unit, unitList, activeSemesterId]);

  useEffect(() => {
    if (isOpen) {
      setFeynmanStore(loadFeynmanStore(undefined, activeSemesterId));
      setMockExamStore(loadMockExamStore(undefined, activeSemesterId));
    }
  }, [isOpen, activeSemesterId]);

  const unitsInSelectedSubject = useMemo(
    () => unitList.filter((u) => u.subject === selectedSubject),
    [selectedSubject, unitList]
  );

  const activeUnit: UnitManifest | undefined =
    unitsInSelectedSubject.find((u) => u.id === selectedUnitId) ??
    unitsInSelectedSubject[0] ??
    unitList[0];

  const semesterFeynmanLessons = useMemo(
    () => getFeynmanLessonsBySemester(activeSemesterId),
    [activeSemesterId]
  );
  const semesterFeynmanSummary = useMemo(
    () => getFeynmanParentSummaryItems(feynmanStore, 6, activeSemesterId),
    [feynmanStore, activeSemesterId]
  );
  const semesterMockSpecs = useMemo(
    () => getMockExamSubjectSpecsBySemester(activeSemesterId),
    [activeSemesterId]
  );
  const semesterMockOverview = useMemo(
    () => getMockExamParentOverview(mockExamStore, activeSemesterId),
    [mockExamStore, activeSemesterId]
  );

  const holdTimerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const hintTimeoutRef = useRef<number | null>(null);

  const clearHoldTimer = () => {
    if (holdTimerRef.current !== null) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    startTimeRef.current = null;
    setHoldProgress(0);
  };

  useEffect(() => {
    return () => {
      clearHoldTimer();
      if (hintTimeoutRef.current !== null) {
        window.clearTimeout(hintTimeoutRef.current);
      }
    };
  }, []);

  const startHold = () => {
    if (isOpen) return;
    clearHoldTimer();
    setShowTapHint(false);
    startTimeRef.current = Date.now();
    holdTimerRef.current = window.setInterval(() => {
      if (startTimeRef.current === null) return;
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min(100, Math.round((elapsed / HOLD_DURATION_MS) * 100));
      setHoldProgress(pct);
      if (elapsed >= HOLD_DURATION_MS) {
        clearHoldTimer();
        const target = unit && unitList.some((u) => u.id === unit.id) ? unit : unitList[0];
        if (target) {
          setSelectedSubject(target.subject);
          setSelectedUnitId(target.id);
        }
        setIsOpen(true);
        setConfirmReset(false);
      }
    }, 40);
  };

  const endHold = () => {
    if (startTimeRef.current !== null) {
      const elapsed = Date.now() - startTimeRef.current;
      clearHoldTimer();
      if (elapsed < HOLD_DURATION_MS && !isOpen) {
        setShowTapHint(true);
        if (hintTimeoutRef.current !== null) {
          window.clearTimeout(hintTimeoutRef.current);
        }
        hintTimeoutRef.current = window.setTimeout(() => {
          setShowTapHint(false);
        }, 2400);
      }
    }
  };

  const handleSelectSubject = (subjId: SubjectId) => {
    setSelectedSubject(subjId);
    const firstInSubject = unitList.find((u) => u.subject === subjId);
    if (firstInSubject) {
      setSelectedUnitId(firstInSubject.id);
    }
  };

  const orderedStageIds = activeUnit ? activeUnit.stages.map((s) => s.id) : [];
  const hotspotIds = activeUnit ? getHotspots(activeUnit.id, orderedStageIds) : [];

  return (
    <div className="relative inline-block shrink-0">
      <button
        id="btn-parent-notes"
        type="button"
        onPointerDown={startHold}
        onPointerUp={endHold}
        onPointerLeave={clearHoldTimer}
        onPointerCancel={clearHoldTimer}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
            startHold();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            endHold();
          }
        }}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="家長小筆記（長按 1 秒開啟）"
        className="touch-target relative overflow-hidden px-3 xl:px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-xs xl:text-sm font-bold flex items-center gap-1.5 xl:gap-2 cursor-pointer whitespace-nowrap"
      >
        {/* 長按進度底條 */}
        {holdProgress > 0 && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 bg-amber-500/35 transition-none"
            style={{ width: `${holdProgress}%` }}
          />
        )}
        <BookOpen className="w-4 h-4 text-amber-300 shrink-0 relative z-10" />
        <span className="relative z-10">家長小筆記</span>
      </button>

      {/* 輕點防誤觸溫和提示 */}
      {showTapHint && !isOpen && (
        <div
          role="status"
          data-testid="parent-notes-tap-hint"
          className="absolute right-0 mt-2 w-56 bg-slate-900 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-lg border border-slate-700 z-40"
        >
          大人觀察專區：請「按住按鈕約 1 秒」開啟喔！
        </div>
      )}

      {/* 右側抽屜 */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="parent-drawer-title"
          data-testid="parent-notes-drawer"
          data-semester-id={activeSemesterId}
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-lg h-full bg-white shadow-2xl border-l-2 border-slate-300 flex flex-col">
            {/* 抽屜標題列（含目前檢視學期標籤） */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 id="parent-drawer-title" className="text-xl font-black flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
                    <span>家長小筆記・學習觀察室</span>
                  </h2>
                </div>
                <div className="mt-1 flex items-center gap-2 flex-wrap">
                  <span
                    data-testid="parent-drawer-semester-badge"
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black ${
                      activeSemesterPack.status === 'coming_soon'
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-amber-400 text-slate-950'
                    }`}
                  >
                    目前學期：{activeSemesterPack.label}
                  </span>
                  <span className="text-xs text-slate-300 font-bold">
                    {activeSemesterPack.gradeLabel}・純本機儲存不上傳
                  </span>
                </div>
              </div>
              <button
                id="btn-close-parent-notes"
                type="button"
                aria-label="關閉家長小筆記"
                onClick={() => setIsOpen(false)}
                className="touch-target w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-white cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 第一層：五科科目切換列（數學｜自然｜社會｜英語｜國語，奇數末欄滿寬不留缺角） */}
            {availableSubjects.length > 1 && (
              <div
                data-testid="parent-subject-tabs"
                className="px-4 py-2.5 bg-slate-800 border-b border-slate-700 grid grid-cols-2 gap-1.5 shrink-0"
              >
                {availableSubjects.map((subj, idx) => {
                  const isActive = subj.id === selectedSubject;
                  const isOddLast =
                    availableSubjects.length % 2 === 1 && idx === availableSubjects.length - 1;
                  const subjectHasHotspot = unitList
                    .filter((u) => u.subject === subj.id)
                    .some(
                      (u) =>
                        getHotspots(
                          u.id,
                          u.stages.map((s) => s.id)
                        ).length > 0
                    );

                  return (
                    <button
                      key={subj.id}
                      id={`btn-parent-subject-${subj.id}`}
                      data-testid={`parent-subject-tab-${subj.id}`}
                      type="button"
                      onClick={() => handleSelectSubject(subj.id)}
                      className={`touch-target px-2 py-2 rounded-xl border-2 text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                        isOddLast ? 'col-span-2' : ''
                      } ${
                        isActive
                          ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-xs'
                          : 'bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      <span className="truncate">{subj.label}</span>
                      {subjectHasHotspot && (
                        <Flame
                          aria-label={`${subj.label}有卡關熱點`}
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isActive ? 'text-red-700' : 'text-amber-400'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* 第二層：該科目下的分單元切換列 */}
            {activeUnit && unitsInSelectedSubject.length >= 1 && (
              <div
                data-testid="parent-unit-tabs"
                className="px-5 py-2.5 bg-slate-100 border-b-2 border-slate-200 grid grid-cols-2 gap-2 shrink-0"
              >
                {unitsInSelectedSubject.map((u, idx) => {
                  const isActive = u.id === activeUnit.id;
                  const isOddLast =
                    unitsInSelectedSubject.length % 2 === 1 &&
                    idx === unitsInSelectedSubject.length - 1;
                  const unitHotspots = getHotspots(
                    u.id,
                    u.stages.map((s) => s.id)
                  );
                  return (
                    <button
                      key={u.id}
                      id={`btn-parent-tab-${u.id}`}
                      data-testid={`parent-tab-${u.id}`}
                      type="button"
                      onClick={() => setSelectedUnitId(u.id)}
                      className={`touch-target px-3 py-2 rounded-xl border-2 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                        isOddLast ? 'col-span-2' : ''
                      } ${
                        isActive
                          ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate">
                        {u.unitCode}《{u.title}》
                      </span>
                      {unitHotspots.length > 0 && (
                        <Flame
                          aria-label="此單元有卡關熱點"
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isActive ? 'text-amber-400' : 'text-amber-600'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* 抽屜內容捲動區（獨立於關卡畫面，不影響孩子單屏操作） */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {activeUnit ? (
                <>
                  {/* 1. 各關卡狀態統計 */}
                  <section aria-label="各關卡練習統計" className="space-y-3">
                    <h3 className="text-base font-black text-slate-900">
                      {activeUnit.gradeLabel} {activeUnit.unitCode}《{activeUnit.title}》練習紀錄
                    </h3>
                    <div className="space-y-2.5">
                      {activeUnit.stages.map((stage) => {
                        const rec = getStage(activeUnit.id, stage.id);
                        const badgeStyle = STATUS_BADGE[rec.status];
                        const isHotspot = hotspotIds.includes(stage.id);
                        return (
                          <div
                            key={stage.id}
                            data-testid={`parent-stage-row-${stage.id}`}
                            className={`rounded-2xl border-2 p-3.5 flex items-center justify-between gap-3 ${
                              isHotspot
                                ? 'bg-amber-50/70 border-amber-400'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-black text-slate-900">
                                  關卡 {stage.stageNumber}：{stage.title}
                                </span>
                                {isHotspot && (
                                  <span className="inline-flex items-center gap-1 text-xs font-extrabold bg-amber-200 text-amber-950 px-2 py-0.5 rounded-full">
                                    <Flame className="w-3.5 h-3.5" />
                                    卡關熱點
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-600 mt-1 flex items-center gap-3">
                                <span>遊玩次數：{rec.playCount} 次</span>
                                <span className="font-bold text-slate-800">
                                  累計試錯：{rec.totalMistakes} 次
                                </span>
                              </div>
                            </div>

                            <span
                              className={`text-xs font-extrabold px-3 py-1 rounded-full border shrink-0 flex items-center gap-1 ${badgeStyle.className}`}
                            >
                              {rec.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                              {badgeStyle.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* 2. 卡關熱點置頂提示與各關迷思陪聊指南 */}
                  <section aria-label="常見迷思與家長陪聊建議" className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-black text-slate-900">
                        小四常見迷思 ＆ 家長陪聊建議
                      </h3>
                      {hotspotIds.length === 0 && (
                        <span className="text-xs font-bold text-slate-500">目前尚無卡關熱點</span>
                      )}
                    </div>

                    <div className="space-y-3">
                      {[...activeUnit.misconceptions]
                        .sort((a, b) => {
                          const aHot = hotspotIds.includes(a.stageId) ? 1 : 0;
                          const bHot = hotspotIds.includes(b.stageId) ? 1 : 0;
                          return bHot - aHot || a.stageNumber - b.stageNumber;
                        })
                        .map((item) => {
                          const isHot = hotspotIds.includes(item.stageId);
                          const mistakes = getStage(activeUnit.id, item.stageId).totalMistakes;
                          return (
                            <div
                              key={item.stageId}
                              data-testid={`misconception-card-${item.stageId}`}
                              data-hotspot={isHot ? 'true' : 'false'}
                              className={`rounded-2xl border-2 p-4 space-y-2 ${
                                isHot
                                  ? 'bg-amber-50 border-amber-400 shadow-sm'
                                  : 'bg-white border-slate-200'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-black text-slate-900">
                                  關卡 {item.stageNumber}｜{item.stageTitle}
                                </span>
                                {isHot && (
                                  <span className="text-xs font-extrabold text-amber-900 bg-amber-200 px-2.5 py-0.5 rounded-full">
                                    試錯最高（{mistakes} 次）
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-slate-700">
                                <strong className="text-slate-900">常見迷思：</strong>
                                {item.misconception}
                              </p>
                              <div className="text-sm text-slate-900 bg-white/90 border border-slate-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
                                <strong className="text-emerald-800">陪聊這樣問：</strong>
                                {item.parentPrompt}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </section>
                </>
              ) : (
                <section
                  aria-label="本學期單元籌備狀態"
                  data-testid="parent-semester-empty-units"
                  className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-4 space-y-2"
                >
                  <h3 className="text-base font-black text-emerald-950">
                    🌱 {activeSemesterPack.label}・單元紀錄獨立區
                  </h3>
                  <p className="text-sm font-bold text-slate-700 leading-relaxed">
                    本學期尚未掛載互動單元，所有統計皆與「四上期末」完全隔離。想檢視四上 18 大館的進度與陪聊建議，可先將首頁學期切換回「4上期末」。
                  </p>
                </section>
              )}

              {/* 3. 星狐小老師・親子口說檢核（依啟用學期動態篩選） */}
              <section
                aria-label="星狐小老師親子口說檢核"
                data-testid="parent-feynman-section"
                className="space-y-3 rounded-2xl border-2 border-sky-300 bg-sky-50/70 p-4"
              >
                <h3 className="text-base font-black text-slate-900">🦊 星狐小老師・親子口說檢核</h3>
                <div className="grid grid-cols-2 gap-2">
                  <div
                    data-testid="parent-feynman-taught"
                    className="rounded-xl bg-white border border-sky-200 px-3 py-2 text-sm font-black text-sky-900 tabular-nums-mono"
                  >
                    已教懂 {getTaughtFeynmanCount(feynmanStore, activeSemesterId)} ∕{' '}
                    {semesterFeynmanLessons.length}
                  </div>
                  <div
                    data-testid="parent-feynman-stamped"
                    className="rounded-xl bg-white border border-amber-200 px-3 py-2 text-sm font-black text-amber-900 tabular-nums-mono"
                  >
                    口說已蓋章 {getParentStampedFeynmanCount(feynmanStore, activeSemesterId)} ∕{' '}
                    {semesterFeynmanLessons.length}
                  </div>
                </div>

                {semesterFeynmanLessons.length === 0 ? (
                  <p className="text-sm font-bold text-slate-600">
                    本學期尚未掛載費曼特訓題目，紀錄已獨立隔離，不會混入其他學期。
                  </p>
                ) : semesterFeynmanSummary.length === 0 ? (
                  <p className="text-sm font-bold text-slate-600">
                    孩子還沒在費曼特訓室教懂任何主題，可以邀請他從首頁「🦊 星狐小老師」開始挑戰！
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {semesterFeynmanSummary.map((item) => (
                      <li
                        key={item.lesson.id}
                        data-testid={`parent-feynman-item-${item.lesson.id}`}
                        data-status={item.status}
                        className="rounded-xl bg-white border border-slate-200 px-3 py-2 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-500">
                            {item.lesson.subjectLabel}・{item.lesson.unitTag}
                          </span>
                          <span
                            className={`text-xs font-extrabold px-2 py-0.5 rounded-full border shrink-0 ${
                              item.status === 'stamped'
                                ? 'bg-amber-100 text-amber-900 border-amber-300'
                                : 'bg-sky-100 text-sky-900 border-sky-300'
                            }`}
                          >
                            {item.status === 'stamped' ? '🏅 已蓋章' : '待口說蓋章'}
                          </span>
                        </div>
                        <div className="text-sm font-black text-slate-900 leading-snug">
                          <ThinkingRichText
                            text={item.lesson.title}
                            segments={item.lesson.titleSegments}
                            fractionSize="sm"
                          />
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          <strong className="text-emerald-800">爸媽聽講檢核：</strong>
                          <ThinkingRichText
                            text={item.lesson.parentCheckPoint}
                            segments={item.lesson.parentCheckSegments}
                            fractionSize="sm"
                          />
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* 4. 期末模擬考・各科弱點總覽（依啟用學期動態篩選） */}
              <section
                aria-label="期末模擬考各科弱點總覽"
                data-testid="parent-mock-exam-section"
                className="space-y-3 rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-4"
              >
                <h3 className="text-base font-black text-slate-900">
                  🏆 期末模擬考・各科弱點總覽
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <div
                    data-testid="parent-mock-exam-subjects"
                    className="rounded-xl bg-white border border-amber-200 px-3 py-2 text-sm font-black text-amber-900 tabular-nums-mono"
                  >
                    已練科目 {getCompletedMockExamSubjectCount(mockExamStore, activeSemesterId)} ∕{' '}
                    {semesterMockSpecs.length}
                  </div>
                  <div
                    data-testid="parent-mock-exam-attempts"
                    className="rounded-xl bg-white border border-sky-200 px-3 py-2 text-sm font-black text-sky-900 tabular-nums-mono"
                  >
                    累計完考 {getTotalMockExamAttempts(mockExamStore, activeSemesterId)} 卷
                  </div>
                </div>

                {semesterMockOverview.length === 0 ? (
                  <p className="text-sm font-bold text-slate-600">
                    本學期尚未開放期末模擬考卷，紀錄已與其他學期完全隔離。
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {semesterMockOverview.map((row) => (
                      <li
                        key={row.spec.id}
                        data-testid={`parent-mock-exam-row-${row.spec.id}`}
                        className="rounded-xl bg-white border border-slate-200 px-3 py-2 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-black text-slate-900">
                            {row.spec.label}（{row.spec.publisherLabel}）
                          </span>
                          {row.history ? (
                            <span className="text-xs font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 tabular-nums-mono shrink-0">
                              最近 {row.history.lastCorrectCount} ∕ {row.history.lastTotalQuestions}（
                              {row.accuracyPercent}%）
                            </span>
                          ) : (
                            <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200 shrink-0">
                              尚未作答
                            </span>
                          )}
                        </div>

                        {row.history ? (
                          <div className="text-xs font-bold text-slate-700">
                            {row.weakUnitLabels.length > 0 ? (
                              <span className="text-amber-900">
                                🎯 優先補強單元：{row.weakUnitLabels.join('、')}（累計完考{' '}
                                {row.history.attemptsCount} 卷）
                              </span>
                            ) : (
                              <span className="text-emerald-800">
                                🌟 最近一次全對超穩！（累計完考 {row.history.attemptsCount} 卷）
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="text-xs font-bold text-slate-500">
                            可從首頁「🏆 期末模擬考」體驗跨單元實戰並產出弱點診斷卡
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* 底部重設本學期紀錄（二次確認） */}
            <div className="px-6 py-4 bg-slate-50 border-t-2 border-slate-200 shrink-0">
              {!confirmReset ? (
                <button
                  id="btn-reset-progress-init"
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="touch-target w-full px-4 py-2.5 rounded-xl bg-white hover:bg-red-50 text-red-700 border-2 border-red-200 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>重設全部紀錄</span>
                </button>
              ) : (
                <div
                  data-testid="reset-confirm-box"
                  className="bg-red-50 border-2 border-red-300 rounded-2xl p-3.5 space-y-3"
                >
                  <div className="flex items-center gap-2 text-red-900 text-sm font-extrabold">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      確定要清除「{activeSemesterPack.label}」所有單元的進度、徽章與試錯紀錄嗎？
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      id="btn-reset-cancel"
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="touch-target flex-1 py-2.5 rounded-xl bg-white border-2 border-slate-300 text-slate-800 font-bold text-sm cursor-pointer"
                    >
                      取消保留
                    </button>
                    <button
                      id="btn-reset-confirm"
                      type="button"
                      onClick={() => {
                        resetAll();
                        setConfirmReset(false);
                      }}
                      className="touch-target flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-sm cursor-pointer"
                    >
                      確定清除重設
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
