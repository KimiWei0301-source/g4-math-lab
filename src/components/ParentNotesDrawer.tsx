import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Flame,
  RotateCcw,
  X,
} from 'lucide-react';
import { PROGRESS_SYNC_UPDATED_EVENT } from '../core/progressSync';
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
import { G4S2_SCIENCE_U1_MISCONCEPTION_TAGS } from '../units/g4s2-science-u1';
import { G4S2_SCIENCE_U2_MISCONCEPTION_TAGS } from '../units/g4s2-science-u2';
import { G4S2_SOCIAL_U1_MISCONCEPTION_TAGS } from '../units/g4s2-social-u1';
import { G4S2_SOCIAL_U2_MISCONCEPTION_TAGS } from '../units/g4s2-social-u2';
import { G4S2_ENGLISH_U1_MISCONCEPTION_TAGS } from '../units/g4s2-english-u1';
import { G4S2_ENGLISH_U2_MISCONCEPTION_TAGS } from '../units/g4s2-english-u2';
import { MANDARIN_4B_L01_MISCONCEPTION_TAGS } from '../units/mandarin-4b-l01';
import { MANDARIN_4B_L02_MISCONCEPTION_TAGS } from '../units/mandarin-4b-l02';
import { MANDARIN_4B_L03_MISCONCEPTION_TAGS } from '../units/mandarin-4b-l03';
import { MANDARIN_4B_L04_MISCONCEPTION_TAGS } from '../units/mandarin-4b-l04';
import { MANDARIN_4B_L05_MISCONCEPTION_TAGS } from '../units/mandarin-4b-l05';
import { MANDARIN_4B_L06_MISCONCEPTION_TAGS } from '../units/mandarin-4b-l06';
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
import { ParentSyncPanel } from './ParentSyncPanel';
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

/** 四下（g4s2）期中範圍（康軒數學 U1–U5 ＋ 翰林國語 L1–L6）迷思標籤對照與親子提醒建議 */
const G4S2_MISCONCEPTION_TAG_CATALOG: Readonly<Record<string, { label: string; tip: string }>> = {
  // U1 多位數的乘與除
  hundreds_not_shifted: {
    label: '直式乘法百位未左移兩格',
    tip: '寫直式時請孩子先口唸「百位是幾個百」，確認百位部分積對齊百位再相加。',
  },
  place_value_carry_error: {
    label: '多位數乘法進位或十位為 0 錯位',
    tip: '遇乘數十位為 0（如 408 × 205）時，請孩子用小字標記進位並檢查百位對齊。',
  },
  trailing_zero_missed_new_zero: {
    label: '尾零乘法漏算前段新生的 0',
    tip: '提醒孩子像 25 × 4 本身會多生出 0，先算前段再把新舊 0 一起數清楚。',
  },
  trailing_zero_extra_zero: {
    label: '尾零乘法多補了 0',
    tip: '先把前段乘積算出來，再逐一劃記題目尾數原本有幾個 0。',
  },
  remainder_gte_divisor: {
    label: '除法餘數大於或等於除數',
    tip: '每算完商都養成回頭檢查「餘數有沒有比除數小」的習慣。',
  },
  quotient_off_by_one: {
    label: '三位數除法估商偏多或偏少',
    tip: '引導孩子先用整百估商，再用商 × 除數檢核是否最接近被除數。',
  },
  zero_div_remainder_unrestored: {
    label: '尾零除法餘數忘記補回 0',
    tip: '用「整疊百元鈔」比喻：同消兩個 0 後剩下的 3 代表 3 個百，餘數是 300 不是 3。',
  },
  inverse_relation_error: {
    label: '乘除互逆驗算漏加餘數或算錯方向',
    tip: '口訣練習：被除數＝商 × 除數 ＋ 餘數，先乘回滿箱再加上剩下的零散數量。',
  },
  two_step_operation_error: {
    label: '兩步驟乘除應用題步驟順序混淆',
    tip: '請孩子先用自己的話分兩句說出「先算總量還是先分裝」，再動筆列式。',
  },
  // U2 四邊形
  rotated_square_as_rhombus: {
    label: '誤認斜放 45° 的正方形為菱形',
    tip: '陪孩子把紙轉一轉看四個角落：四邊等長又有四個直角，歪著放依然是正方形。',
  },
  slanted_parallel_distance: {
    label: '把斜線段當成平行線間的距離',
    tip: '拿直尺比劃：量兩條平行線距離必須「垂直」擺尺，最短那條才是真實距離。',
  },
  parallelogram_vs_trapezoid: {
    label: '混淆平行四邊形與梯形',
    tip: '請孩子用兩支筆沿對邊滑動數「有幾雙平行」：只有一雙是梯形，兩雙是平行四邊形家族。',
  },
  square_missing_in_rectangle: {
    label: '包含關係漏選正方形（以為正方形不是長方形）',
    tip: '討論條件清單：正方形同時滿足長方形、菱形和平行四邊形的所有條件。',
  },
  perpendicular_angle_check: {
    label: '垂直 90° 判定混淆',
    tip: '用三角板直角比對交角，只有剛好 90° 才是互相垂直。',
  },
  parallel_common_perp_check: {
    label: '垂直於同一直線必平行概念待加強',
    tip: '想像鐵軌枕木：兩條線都垂直同一條基準線，間距不變就互相平行。',
  },
  quad_property_check: {
    label: '四邊形邊角性質判斷待鞏固',
    tip: '用「對邊平行幾雙、四邊是否等長、有無四個直角」三問法逐一檢核。',
  },
  diagonal_congruence_check: {
    label: '對角線分割與全等三角形判斷混淆',
    tip: '拿長方形與梯形便條紙實際沿對角線剪開疊疊看，感受全等與非全等差異。',
  },
  grid_collinear_or_concave: {
    label: '格點畫四邊形出現三點共線或凹陷',
    tip: '先默想四個頂點圍起來是否像完整操場邊界，四點不可排成一直線。',
  },
  grid_wrong_quad_type: {
    label: '格點第 4 頂點未符合指定四邊形條件',
    tip: '數一數格點橫向與縱向步數，檢查對邊是否平行且符合題目要求。',
  },
  // U3 概數
  exact_vs_approx_confused: {
    label: '精確編號與概數統計量混淆',
    tip: '問孩子：電話號碼或學號如果改用「大約」還打得通嗎？編號絕不可取概數。',
  },
  ceil_zero_tail_forced_up: {
    label: '無條件進入法遇全 0 尾數仍硬進位',
    tip: '拿鈔票舉例：買 3000 元剛好帶 3 張千元鈔就夠付，尾數全 0 不必多進 1。',
  },
  ceil_underpaid: {
    label: '無條件進入法忘記進位導致金額／座位不足',
    tip: '只要多出 1 元或 1 位乘客，就得多帶一張鈔票或多派一輛車才夠喔。',
  },
  floor_999_rounded_up: {
    label: '無條件捨去法遇 ...999 仍忍不住進位',
    tip: '用裝箱舉例：999 顆果子差 1 顆還是湊不滿一箱，無條件捨去法看的是「滿箱數」。',
  },
  wrong_target_place: {
    label: '取概數看錯指定位數或右鄰位數',
    tip: '請孩子在指定位數下方畫線、在右邊緊鄰數字畫圈，避免位移錯看。',
  },
  chain_carry_dropped: {
    label: '四捨五入遇 9 連續進位忘記往前推',
    tip: '像骨牌一樣帶孩子練習 19960 取百位：9 進 1 變 10，要一路推到千位與萬位變 20000。',
  },
  boundary_4_5_reversed: {
    label: '四捨五入臨界值 4 捨 5 入記反',
    tip: '記住口訣：0 到 4 直接捨去，5 到 9 向前進 1。',
  },
  compute_before_round: {
    label: '估算題先精算再取概數（未先取概數再算）',
    tip: '讀題時圈出「先取概數，再加減」，先各自變身概數再快速心算。',
  },
  wrong_rounding_method: {
    label: '套錯取概數方法（進入／捨去／四捨五入混用）',
    tip: '動筆前先大聲唸出題目指定的取概數方法名稱再開始判斷。',
  },
  // U4 數量規律
  remainder_zero_as_first: {
    label: '週期整除（餘數為 0）誤選第 1 個圖案',
    tip: '帶孩子畫分組框：餘 0 代表剛剛好收在最後一組的「最後一個」，不是下一組第 1 個。',
  },
  flag_remainder_offset: {
    label: '週期餘數數錯位置',
    tip: '先確認一組有幾個圖案，再用餘數從該組第 1 個往後點數。',
  },
  growth_shared_edge_or_diff: {
    label: '遞增圖形共用邊或差值看錯',
    tip: '請孩子先把前 4 組數字寫成一排，觀察相鄰兩組每次「多加幾個」再往後推。',
  },
  grid_divisible_row_off_by_one: {
    label: '二維表格整除邊界排數多算 1 排',
    tip: '舉例 4 欄座位表：第 12 號除以 4 剛好等於 3 沒剩餘，所以坐在第 3 排最後一格。',
  },
  calendar_step_offset: {
    label: '月曆直行加 7 或對角線差值算錯',
    tip: '攤開家裡月曆一起指指看：往下跳一週是加 7，往右下斜跳是加 8、左下是加 6。',
  },
  odd_plus_odd_as_odd: {
    label: '誤以為「奇數＋奇數」還是奇數',
    tip: '拿 3 顆與 5 顆積木兩兩配對：各自落單的那 1 顆湊成一對，所以奇＋奇＝偶！',
  },
  parity_ones_digit_check: {
    label: '判斷大數奇偶時未直接看個位數',
    tip: '提醒孩子判斷奇數偶數不必算整串大數，只要盯緊最右邊的「個位數」即可。',
  },
  parity_add_sub_rule: {
    label: '奇偶加減規律混淆',
    tip: '口訣記憶：同性（奇奇、偶偶）加減得偶數，異性（奇偶）加減得奇數。',
  },
  odd_times_even_as_odd: {
    label: '誤以為「奇數 × 偶數」是奇數',
    tip: '用成雙鞋盒比喻：乘法只要有一個是偶數，總數一定都能兩兩配成對變成偶數。',
  },
  parity_mul_rule: {
    label: '奇偶乘法規律待熟練',
    tip: '乘法只有「奇 × 奇」結果才是奇數，只要出現偶數，積必為偶數。',
  },
  dual_clue_elimination: {
    label: '雙條件奇偶推理解題漏看其中一條線索',
    tip: '教孩子先依奇偶條件刪去一半選項，再用第二條數字條件鎖定唯一答案。',
  },
  // U5 小數乘法
  forgot_decimal_point: {
    label: '小數乘法忘記點小數點（放大 10 或 100 倍）',
    tip: '先當整數算完後，務必回頭數被乘數有幾位小數，再從積的右邊數過來點小數點。',
  },
  trim_zero_before_dot: {
    label: '先畫掉尾零才數小數位（順序顛倒縮小 10 倍）',
    tip: '強調鐵律：「先點好小數點，最後才把小數點後末尾的 0 畫掉」。',
  },
  numberline_scale_confusion: {
    label: '小數數線混淆 0.1 與 0.01 刻度',
    tip: '先數清楚相鄰兩個主數字之間平分成幾小格，確認一小格代表 0.1 還是 0.01 再點選。',
  },
  leading_zero_omitted: {
    label: '純小數乘法個位或十分位忘記補 0',
    tip: '以位值口唸：0.08 是 8 個 0.01，乘以 6 是 48 個 0.01，個位要補 0 寫成 0.48。',
  },
  wrong_second_op: {
    label: '兩步驟小數應用題第二步加減方向搞錯',
    tip: '請孩子圈出「分掉／用掉（減）」或「又倒入／再補進（加）」等情境關鍵字。',
  },
  stopped_at_step1: {
    label: '兩步驟小數應用題只算完第一步乘法就停住',
    tip: '答題前先重讀最後一句問句，確認是否還需要加減第二步。',
  },
  calc_slip: {
    label: '整數乘法進位或小數加減微幅筆誤',
    tip: '鼓勵孩子寫完後估算個位數大約多少，快速檢查答案合理性。',
  },
  // 翰林四下國語期中 L1–L6
  ...MANDARIN_4B_L01_MISCONCEPTION_TAGS,
  ...MANDARIN_4B_L02_MISCONCEPTION_TAGS,
  ...MANDARIN_4B_L03_MISCONCEPTION_TAGS,
  ...MANDARIN_4B_L04_MISCONCEPTION_TAGS,
  ...MANDARIN_4B_L05_MISCONCEPTION_TAGS,
  ...MANDARIN_4B_L06_MISCONCEPTION_TAGS,
  // 南一四下自然期中 U1–U2
  ...G4S2_SCIENCE_U1_MISCONCEPTION_TAGS,
  ...G4S2_SCIENCE_U2_MISCONCEPTION_TAGS,
  // 康軒四下社會期中 U1–U2
  ...G4S2_SOCIAL_U1_MISCONCEPTION_TAGS,
  ...G4S2_SOCIAL_U2_MISCONCEPTION_TAGS,
  // 康軒四下英語期中 U1–U2（Wonder World 4）
  ...G4S2_ENGLISH_U1_MISCONCEPTION_TAGS,
  ...G4S2_ENGLISH_U2_MISCONCEPTION_TAGS,
};

/**
 * 右上角「家長小筆記」防誤觸按鈕＋跨科雙層分頁側邊觀察抽屜：
 * - 長按約 1 秒開啟，輕點僅提示大人長按，避免孩子作答時誤觸分心
 * - 頂部顯示目前檢視學期標籤，並依啟用學期動態篩選單元進度、費曼口說與期末模擬考統計
 * - 純本機 localStorage 統計各關狀態、遊玩次數、試錯次數、最近 10 筆迷思標籤與專屬陪聊句
 */
export const ParentNotesDrawer: React.FC<ParentNotesProps> = ({
  unit,
  availableUnits,
  semesterId,
}) => {
  const {
    semesterId: contextSemesterId,
    store,
    getStage,
    getHotspots,
    resetAll,
    reloadProgress,
  } = useProgress();
  const activeSemesterId: SemesterId =
    semesterId ?? contextSemesterId ?? (unit ? getManifestSemesterId(unit) : DEFAULT_SEMESTER_ID);
  const activeSemesterPack = getSemesterPack(activeSemesterId);

  const [isOpen, setIsOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'notes' | 'sync'>('notes');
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

  const refreshDrawerReviewStores = useCallback(() => {
    setFeynmanStore(loadFeynmanStore(undefined, activeSemesterId));
    setMockExamStore(loadMockExamStore(undefined, activeSemesterId));
  }, [activeSemesterId]);

  const handleProgressSynced = useCallback(() => {
    reloadProgress();
    refreshDrawerReviewStores();
  }, [reloadProgress, refreshDrawerReviewStores]);

  useEffect(() => {
    if (!isOpen) return;
    refreshDrawerReviewStores();
    const onSyncUpdated = () => {
      refreshDrawerReviewStores();
    };
    window.addEventListener(PROGRESS_SYNC_UPDATED_EVENT, onSyncUpdated);
    return () => {
      window.removeEventListener(PROGRESS_SYNC_UPDATED_EVENT, onSyncUpdated);
    };
  }, [isOpen, refreshDrawerReviewStores]);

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
        setDrawerTab('notes');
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
  const recentMisconceptionTags = activeUnit
    ? (store.units[activeUnit.id]?.recentMisconceptionTags ?? []).slice(-10).reverse()
    : [];
  const aggregatedMisconceptionTags = useMemo(() => {
    if (!activeUnit) return [] as { tag: string; count: number }[];
    const counts = new Map<string, number>();
    for (const stage of activeUnit.stages) {
      const reasons = getStage(activeUnit.id, stage.id).mistakeReasons;
      for (const [tag, count] of Object.entries(reasons)) {
        if (count > 0 && tag !== 'correct') {
          counts.set(tag, (counts.get(tag) ?? 0) + count);
        }
      }
    }
    return [...counts.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  }, [activeUnit, getStage]);
  const isG4s2Semester = activeSemesterId === 'g4s2';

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

            {/* 抽屜主功能分頁切換（學習觀察｜離線與跨裝置同步） */}
            <div
              data-testid="parent-drawer-mode-tabs"
              className="px-4 py-2 bg-slate-950 border-b border-slate-800 grid grid-cols-2 gap-2 shrink-0"
            >
              <button
                id="btn-parent-mode-notes"
                data-testid="parent-drawer-mode-notes"
                type="button"
                aria-pressed={drawerTab === 'notes'}
                onClick={() => setDrawerTab('notes')}
                className={`touch-target px-3 py-2 rounded-xl border-2 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  drawerTab === 'notes'
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-xs'
                    : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>學習觀察紀錄</span>
              </button>
              <button
                id="btn-parent-mode-sync"
                data-testid="parent-drawer-mode-sync"
                type="button"
                aria-pressed={drawerTab === 'sync'}
                onClick={() => setDrawerTab('sync')}
                className={`touch-target px-3 py-2 rounded-xl border-2 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  drawerTab === 'sync'
                    ? 'bg-sky-400 text-slate-950 border-sky-300 shadow-xs'
                    : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <span>🔄 離線與跨裝置同步</span>
              </button>
            </div>

            {drawerTab === 'sync' ? (
              <div className="flex-1 overflow-y-auto p-5">
                <ParentSyncPanel onProgressSynced={handleProgressSynced} />
              </div>
            ) : (
              <>
            {/* 第一層：五科科目切換列（數學｜自然｜社會｜英語｜國語，奇數末欄滿寬不留缺角） */}
            {availableSubjects.length > 1 ? (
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
                  const subjectTabLabel = isG4s2Semester
                    ? `${activeSemesterPack.editions[subj.id]}`
                    : subj.label;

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
                      <span className="truncate">{subjectTabLabel}</span>
                      {subjectHasHotspot && (
                        <Flame
                          aria-label={`${subjectTabLabel}有卡關熱點`}
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isActive ? 'text-red-700' : 'text-amber-400'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            ) : isG4s2Semester && availableSubjects.length === 1 ? (
              <div
                data-testid="parent-g4s2-subject-header"
                className="px-5 py-2 bg-slate-800 border-b border-slate-700 flex items-center justify-between gap-2 shrink-0"
              >
                <span className="text-xs font-black text-amber-300">
                  📚 四下數學（康軒）・期中範圍 U1–U5（5 單元・25 徽章）
                </span>
                <span className="text-[11px] font-bold text-slate-300">
                  獨立儲存 g4s2_*
                </span>
              </div>
            ) : null}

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

                  {/* 1b. 四下期中（數學／自然／社會／英語／國語）最近 10 筆錯題迷思弱點統計與親子提醒 */}
                  {isG4s2Semester && (
                    <section
                      aria-label={`${activeUnit.gradeLabel}${activeUnit.subjectLabel}錯題迷思標籤統計`}
                      data-testid="parent-g4s2-misconception-stats"
                      className="space-y-3 rounded-2xl border-2 border-amber-300 bg-amber-50/65 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-black text-slate-900">
                          {activeUnit.subject === 'mandarin'
                            ? '🎯 四下國語（翰林）・錯題迷思弱點追蹤'
                            : activeUnit.subject === 'english'
                              ? '🎯 四下英語（康軒）・錯題迷思弱點追蹤'
                              : activeUnit.subject === 'social'
                                ? '🎯 四下社會（康軒）・錯題迷思弱點追蹤'
                                : activeUnit.subject === 'science'
                                  ? '🎯 四下自然（南一）・錯題迷思弱點追蹤'
                                  : '🎯 四下數學（康軒）・錯題迷思弱點追蹤'}
                        </h3>
                        <span className="text-xs font-extrabold text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded-full tabular-nums-mono">
                          最近 {recentMisconceptionTags.length} ∕ 10 筆
                        </span>
                      </div>

                      {aggregatedMisconceptionTags.length === 0 ? (
                        <p className="text-sm font-bold text-slate-700 leading-relaxed">
                          本單元目前尚無錯題迷思標籤！孩子若在關卡中觸發迷思陷阱，系統會自動紀錄最近 10 筆迷思類型並整理親子提醒。
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          <ul className="space-y-2">
                            {aggregatedMisconceptionTags.slice(0, 5).map(({ tag, count }) => {
                              const info = G4S2_MISCONCEPTION_TAG_CATALOG[tag];
                              return (
                                <li
                                  key={tag}
                                  data-testid={`parent-g4s2-tag-${tag}`}
                                  className="rounded-xl bg-white border border-amber-200 px-3.5 py-2.5 space-y-1"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm font-black text-slate-900">
                                      {info?.label ?? tag}
                                    </span>
                                    <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300 shrink-0 tabular-nums-mono">
                                      觸發 {count} 次
                                    </span>
                                  </div>
                                  {info?.tip && (
                                    <p className="text-xs text-slate-700 leading-relaxed">
                                      <strong className="text-emerald-800">親子提醒：</strong>
                                      {info.tip}
                                    </p>
                                  )}
                                </li>
                              );
                            })}
                          </ul>

                          {recentMisconceptionTags.length > 0 && (
                            <div className="pt-1">
                              <div className="text-xs font-extrabold text-slate-600 mb-1.5">
                                最近錯題軌跡（由新到舊，最多 10 筆）：
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {recentMisconceptionTags.map((entry, idx) => {
                                  const info = G4S2_MISCONCEPTION_TAG_CATALOG[entry.tag];
                                  return (
                                    <span
                                      key={`${entry.recordedAt}-${idx}`}
                                      className="text-[11px] font-bold bg-white text-amber-950 border border-amber-300 px-2 py-0.5 rounded-full"
                                    >
                                      {info?.label ?? entry.tag}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </section>
                  )}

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
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
