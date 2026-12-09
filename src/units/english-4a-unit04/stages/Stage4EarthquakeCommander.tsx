import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, RotateCcw, ShieldAlert } from 'lucide-react';
import { MissionCard } from '../../../components/MissionCard';
import { RuleBanner } from '../../../components/RuleBanner';
import { SpeakButton } from '../../../components/SpeakButton';
import { StageLayout } from '../../../components/StageLayout';
import { EnglishSpeechSpeedToggle } from '../../english-shared/EnglishSpeechSpeedToggle';
import { EnglishStorybookFrame } from '../../english-shared/EnglishStorybookFrame';
import { useProgress } from '../../../storage/ProgressContext';
import { stopEnglishSpeech } from '../../../utils/englishSpeech';
import { evaluateDrillSequence, type DrillStepId } from '../../../utils/englishUnit04Engine';
import type { StageProps } from '../../math-4a-unit09/stages/Stage1TankFiller';
import { DrillPoseSvg } from '../components/EnglishUnit04Visuals';
import { ENGLISH_UNIT04_STAGES } from '../data/stages';
import {
  generateEng4Stage4Round,
  type Eng4Stage4Round,
  type ShelterZoneId,
} from '../utils/englishUnit04Generator';

const SHELTER_ZONES: readonly {
  id: ShelterZoneId;
  labelZh: string;
  dangerNoteZh: string;
}[] = [
  {
    id: 'window',
    labelZh: '玻璃窗邊',
    dangerNoteZh: '地震時玻璃容易破裂飛散割傷人，快離開窗邊！',
  },
  {
    id: 'light_fixture',
    labelZh: '吊燈正下方',
    dangerNoteZh: '天花板吊燈與電扇搖晃時可能掉落砸傷頭！',
  },
  {
    id: 'tall_shelf',
    labelZh: '高書櫃旁邊',
    dangerNoteZh: '高櫃與櫃頂重物容易傾倒滑落，不要躲在旁邊！',
  },
  {
    id: 'under_desk',
    labelZh: '堅固課桌下',
    dangerNoteZh: '正確！堅固課桌下可阻擋掉落物，並記得抓緊桌腳！',
  },
];

/**
 * 康軒四上英語 Unit 4・關卡 4【地震防災演練指揮官】
 * 每輪 3 題：
 * - 題 1 (drill_order)：依序排好地震保命三步驟 Drop ➔ Cover ➔ Hold on
 * - 題 2 (shelter_hotspot)：教室搖晃圖點選最安全掩蔽點（4 個 >= 48×48px 熱區，送出前無安全/危險破梗字！）＋選對應英文指令
 * - 題 3 (kit_aisle_check)：4 張安全準備卡複選 2 張「正確安全做法」（送出前絕不代檢！）
 */
export const Stage4EarthquakeCommander: React.FC<StageProps> = ({
  unit,
  onBackToHub,
  onNextStage,
  rng = Math.random,
}) => {
  const stageMeta = ENGLISH_UNIT04_STAGES[3];
  const { markStageEnter, markMistake, markComplete } = useProgress();

  const [round, setRound] = useState<Eng4Stage4Round>(() => generateEng4Stage4Round(rng));
  const [stepIdx, setStepIdx] = useState(0);
  const [showMission, setShowMission] = useState(true);
  const [showRule, setShowRule] = useState(false);

  // drill_order
  const [pickedOrder, setPickedOrder] = useState<DrillStepId[]>([]);

  // shelter_hotspot
  const [pickedZone, setPickedZone] = useState<ShelterZoneId | null>(null);
  const [pickedCmdId, setPickedCmdId] = useState<string | null>(null);

  // kit_aisle_check
  const [selectedKitIds, setSelectedKitIds] = useState<string[]>([]);

  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    message: React.ReactNode;
    tone: 'info' | 'hint' | 'success';
  } | null>(null);

  const task = round.tasks[stepIdx];

  useEffect(() => {
    markStageEnter(unit.id, stageMeta.id);
    return () => stopEnglishSpeech();
  }, [markStageEnter, stageMeta.id, unit.id]);

  const resetTaskState = () => {
    stopEnglishSpeech();
    setPickedOrder([]);
    setPickedZone(null);
    setPickedCmdId(null);
    setSelectedKitIds([]);
    setSolved(false);
    setFeedback(null);
  };

  const handleToggleDrillCard = (stepId: DrillStepId) => {
    if (solved) return;
    setPickedOrder((prev) =>
      prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
    );
  };

  const handleToggleKitCard = (cardId: string) => {
    if (solved) return;
    setSelectedKitIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  };

  const handleSubmit = () => {
    if (solved) return;

    if (task.mode === 'drill_order') {
      const res = evaluateDrillSequence(pickedOrder);
      if (res.reason === 'incomplete') {
        setFeedback({
          message: '請依序點選全部 3 張防災動作卡（1. ➔ 2. ➔ 3.）再送出喔！',
          tone: 'hint',
        });
        return;
      }
      if (res.valid) {
        setSolved(true);
        setFeedback({
          message:
            '順序完全正確！地震保命口訣：1. Drop!（趴下）➔ 2. Cover!（掩護）➔ 3. Hold on!（穩住）！',
          tone: 'success',
        });
      } else {
        markMistake(unit.id, stageMeta.id, 'eng4_s4_drill_order_wrong');
        setFeedback({
          message:
            '順序差一點點喔！想想看：地震剛搖晃時要先「壓低趴下（Drop）」避免跌倒，再躲桌下「掩護頭頸（Cover）」，最後「抓牢桌腳穩住（Hold on）」！',
          tone: 'hint',
        });
      }
      return;
    }

    if (task.mode === 'shelter_hotspot') {
      if (!pickedZone || !pickedCmdId) {
        setFeedback({
          message: '請先在左側教室圖點選「安全掩蔽點」，並在右側選出「正確英文口令」喔！',
          tone: 'hint',
        });
        return;
      }
      const zoneOk = pickedZone === task.expectedZone;
      const cmdOk = task.commands.find((c) => c.id === pickedCmdId)?.isCorrect === true;

      if (zoneOk && cmdOk) {
        setSolved(true);
        setFeedback({
          message:
            '指揮官判斷超棒！馬上躲進「堅固課桌下」並大喊「Go under the desk!」，護住頭頸抓牢桌腳！',
          tone: 'success',
        });
        return;
      }

      markMistake(unit.id, stageMeta.id, !zoneOk ? 'eng4_s4_zone_wrong' : 'eng4_s4_cmd_wrong');
      if (!zoneOk) {
        const z = SHELTER_ZONES.find((it) => it.id === pickedZone)!;
        setFeedback({
          message: `小心「${z.labelZh}」！${z.dangerNoteZh}`,
          tone: 'hint',
        });
      } else {
        setFeedback({
          message:
            '安全位置選對了（堅固課桌下）！但右側英文口令要注意方位詞：躲在課桌「下面」要用 under 喔！',
          tone: 'hint',
        });
      }
      return;
    }

    // kit_aisle_check
    if (selectedKitIds.length !== 2) {
      setFeedback({
        message: `目前勾選了 ${selectedKitIds.length} 張，請正好選出「2 張」安全的防災準備做法喔！`,
        tone: 'hint',
      });
      return;
    }

    const sortedPicked = [...selectedKitIds].sort();
    const ok =
      sortedPicked.length === task.safeIds.length &&
      sortedPicked.every((id, idx) => id === task.safeIds[idx]);

    if (ok) {
      setSolved(true);
      setFeedback({
        message: '安全巡檢全過關！避難物資收進箱內或桌下好拿取，並且保持門口與走道淨空！',
        tone: 'success',
      });
    } else {
      markMistake(unit.id, stageMeta.id, 'eng4_s4_kit_wrong');
      const unsafePicked = task.cards.find((c) => selectedKitIds.includes(c.id) && !c.isSafe);
      setFeedback({
        message: unsafePicked
          ? `再檢查一下「${unsafePicked.zh}」喔！${unsafePicked.reasonZh}`
          : '有選錯的卡片喔！想想哪 2 個做法能讓避難物資好拿、逃生走道又不被堵住！',
        tone: 'hint',
      });
    }
  };

  const handleNext = () => {
    if (stepIdx + 1 < round.tasks.length) {
      setStepIdx((prev) => prev + 1);
      resetTaskState();
    } else {
      stopEnglishSpeech();
      markComplete(unit.id, stageMeta.id);
      setShowRule(true);
    }
  };

  const handleReplayNewRound = () => {
    const nextRound = generateEng4Stage4Round(rng, round.signature);
    setRound(nextRound);
    setStepIdx(0);
    resetTaskState();
    setShowRule(false);
    setShowMission(false);
    markStageEnter(unit.id, stageMeta.id);
  };

  const overlay = showMission ? (
    <MissionCard
      stageLabel={`關卡 4｜${stageMeta.title}`}
      stepCurrent={stepIdx + 1}
      stepTotal={round.tasks.length}
      title="警報響起！啟動英語地震防災演練！"
      onStart={() => setShowMission(false)}
    >
      <p>
        本關共 <strong>3 題</strong>：第 1 題排好地震保命三步驟（<strong>Drop ➔ Cover ➔ Hold on</strong>）；第 2 題點出教室裡最安全的掩蔽點並下達英文指令。
      </p>
      <p>
        第 3 題請擔任防災巡檢員，從 4 張卡片中勾選 <strong>2 張</strong>最安全的防災準備做法！
      </p>
    </MissionCard>
  ) : showRule ? (
    <RuleBanner
      stageTitle={stageMeta.title}
      ruleSummary={stageMeta.ruleSummary}
      badge={stageMeta.badge}
      hubLabel={unit.hubLabel ?? '防災基地'}
      ruleHeading="防災基地的一句話祕訣"
      successTag="過關成功・通過地震演練認證！"
      onBackToHub={onBackToHub}
      onReplayNewRound={handleReplayNewRound}
      onNextStage={onNextStage}
    />
  ) : undefined;

  return (
    <StageLayout
      unit={unit}
      headerActions={<EnglishSpeechSpeedToggle variant="compact" tone="cyan" />}
      stageNumber={4}
      stageTitle={stageMeta.title}
      stepIndex={stepIdx}
      totalSteps={round.tasks.length}
      compactPrompt={
        task.mode === 'drill_order'
          ? '依序點擊下方 3 張動作卡，排好地震保命三步驟（1. ➔ 2. ➔ 3.）！'
          : task.mode === 'shelter_hotspot'
            ? task.scenarioZh
            : '請從 4 張校園巡檢卡中，勾選「2 張」正確又安全的防災準備！'
      }
      feedbackMessage={feedback?.message ?? null}
      feedbackTone={feedback?.tone ?? 'info'}
      onBackToHub={onBackToHub}
      onReopenMission={() => setShowMission(true)}
      overlay={overlay}
      bottomControls={
        <>
          <div className="flex items-center gap-2.5">
            <button
              id="btn-reset-eng4-stage4"
              type="button"
              disabled={solved}
              onClick={resetTaskState}
              className="pit-btn px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-extrabold text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重設本題</span>
            </button>
            <span className="text-sm font-bold text-slate-600 hidden sm:inline">
              {task.mode === 'drill_order'
                ? `已排序 ${pickedOrder.length} ∕ 3 步驟`
                : task.mode === 'kit_aisle_check'
                  ? `已勾選 ${selectedKitIds.length} ∕ 2 張安全卡`
                  : '選出 1 個掩蔽點 ＋ 1 句英文口令'}
            </span>
          </div>

          <div>
            {!solved ? (
              <button
                id="btn-submit-eng4-stage4"
                data-testid="btn-submit-eng4-stage4"
                type="button"
                onClick={handleSubmit}
                className="pit-btn px-7 py-3 rounded-2xl bg-cyan-700 hover:bg-cyan-600 text-white font-black text-lg shadow-[0_4px_0_#164e63] flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>確認演練指令</span>
              </button>
            ) : (
              <button
                id="btn-next-eng4-stage4"
                data-testid="btn-next-eng4-stage4"
                type="button"
                onClick={handleNext}
                className="pit-btn px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-[0_4px_0_#065f46] flex items-center gap-2 cursor-pointer"
              >
                <span>{stepIdx + 1 < round.tasks.length ? '挑戰下一題' : '領取防災演練章'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </>
      }
    >
      <div
        data-testid="eng4-stage4-board"
        data-mode={task.mode}
        data-safe-ids={task.mode === 'kit_aisle_check' ? JSON.stringify(task.safeIds) : undefined}
        className="w-full max-w-5xl flex flex-col items-center gap-3"
      >
        {task.mode === 'drill_order' && (
          <div className="w-full space-y-2.5">
            <EnglishStorybookFrame
              testId="eng4-s4-drill-banner"
              assetKey="u4EarthquakeDrill"
              alt="教室地震防災演練與老師冷靜引導的無字水彩繪本插畫"
              caption="冷靜演練・保護頭頸最重要"
              objectPositionClass="object-[50%_76%]"
              className="w-full h-[74px] xl:h-[100px] rounded-2xl border-2 border-cyan-300 shadow-xs"
            />
            {/* 順序條 1 ➔ 2 ➔ 3 */}
            <div className="bg-white rounded-3xl border-2 border-cyan-300 px-4 py-2.5 grid grid-cols-3 gap-3">
              {[0, 1, 2].map((slotIdx) => {
                const sid = pickedOrder[slotIdx];
                const card = task.cards.find((c) => c.id === sid);
                return (
                  <div
                    key={slotIdx}
                    className={`rounded-2xl border-2 px-3 py-1.5 flex items-center justify-center gap-2 min-h-[50px] ${
                      card
                        ? 'bg-cyan-700 text-white border-cyan-950'
                        : 'bg-slate-50 border-dashed border-slate-300 text-slate-400'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-full bg-amber-400 text-slate-950 font-black text-sm flex items-center justify-center shrink-0">
                      {slotIdx + 1}
                    </span>
                    <span className="font-mono text-base lg:text-lg font-black truncate">
                      {card ? `${card.en} ${card.zh}` : `第 ${slotIdx + 1} 步驟`}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 3 張打亂的姿勢卡（SpeakButton 為 sibling，絕不巢狀！） */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {task.cards.map((card) => {
                const orderIdx = pickedOrder.indexOf(card.id);
                const isPicked = orderIdx !== -1;
                return (
                  <div
                    key={card.id}
                    className={`bg-white rounded-3xl border-2 p-3 xl:p-4 flex flex-col items-center gap-1.5 xl:gap-2.5 transition-all ${
                      isPicked
                        ? 'border-cyan-600 ring-2 ring-cyan-200 bg-cyan-50/40'
                        : 'border-slate-300'
                    }`}
                  >
                    <div className="w-full flex items-center justify-between">
                      <span
                        className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                          isPicked
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {isPicked ? `已排第 ${orderIdx + 1} 步` : '尚未排序'}
                      </span>
                      <SpeakButton
                        text={card.en}
                        tone="light"
                        testId={`eng4-s4-speak-${card.id}`}
                      />
                    </div>

                    <DrillPoseSvg step={card.id} className="w-20 h-20 xl:w-24 xl:h-24" />

                    <div className="text-center">
                      <div className="font-mono text-2xl font-black text-slate-950">{card.en}</div>
                      <div className="text-sm font-black text-cyan-800">{card.zh}</div>
                      <p className="text-xs font-bold text-slate-600 mt-0.5">{card.desc}</p>
                    </div>

                    <button
                      id={`eng4-s4-drill-${card.id}`}
                      data-testid={`eng4-s4-drill-${card.id}`}
                      type="button"
                      disabled={solved}
                      onClick={() => handleToggleDrillCard(card.id)}
                      className={`pit-btn touch-target w-full min-h-[48px] rounded-2xl border-2 text-sm font-black cursor-pointer ${
                        isPicked
                          ? 'bg-cyan-700 text-white border-cyan-950 shadow-[0_2px_0_#164e63]'
                          : 'bg-slate-100 hover:bg-cyan-100 text-slate-900 border-slate-300'
                      }`}
                    >
                      {isPicked ? `取消第 ${orderIdx + 1} 步` : '點此排入順序'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {task.mode === 'shelter_hotspot' && (
          <div className="w-full grid grid-cols-1 md:grid-cols-[1.2fr_0.95fr] gap-4 items-stretch">
            {/* 左：地震搖晃教室 4 熱區圖（送出前絕不標示安全／危險！） */}
            <section className="bg-white rounded-3xl border-2 border-amber-400 p-4 flex flex-col gap-2.5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black bg-amber-100 text-amber-950 px-3 py-1 rounded-full flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>步驟 1・點選教室掩蔽位置</span>
                </span>
                <span className="text-xs font-bold text-slate-500">4 選 1</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 flex-1">
                {SHELTER_ZONES.map((z) => {
                  const isSel = pickedZone === z.id;
                  const isCorrectAfterSolve = solved && z.id === 'under_desk';
                  return (
                    <button
                      key={z.id}
                      id={`eng4-s4-zone-${z.id}`}
                      data-testid={`eng4-s4-zone-${z.id}`}
                      type="button"
                      disabled={solved}
                      onClick={() => setPickedZone(z.id)}
                      className={`pit-btn touch-target min-h-[126px] rounded-2xl border-2 p-2.5 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
                        isCorrectAfterSolve
                          ? 'bg-emerald-100 border-emerald-600 ring-2 ring-emerald-300'
                          : isSel
                            ? 'bg-cyan-700 text-white border-cyan-950 ring-2 ring-cyan-300 shadow-[0_3px_0_#164e63]'
                            : 'bg-sky-50/70 hover:bg-cyan-50 text-slate-900 border-slate-300'
                      }`}
                    >
                      <svg viewBox="0 0 110 66" className="w-28 h-16 block" aria-hidden="true">
                        <rect
                          x="2"
                          y="2"
                          width="106"
                          height="62"
                          rx="10"
                          fill="#FFFFFF"
                          stroke="#CBD5E1"
                          strokeWidth="2"
                        />
                        {z.id === 'window' && (
                          <g>
                            <rect x="20" y="10" width="70" height="44" rx="4" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" />
                            <line x1="55" y1="10" x2="55" y2="54" stroke="#0284C7" strokeWidth="2.5" />
                            <line x1="20" y1="32" x2="90" y2="32" stroke="#0284C7" strokeWidth="2" />
                            <path d="M29 18 L40 27 M66 37 L79 48" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
                          </g>
                        )}
                        {z.id === 'light_fixture' && (
                          <g>
                            <line x1="55" y1="4" x2="55" y2="20" stroke="#475569" strokeWidth="3" />
                            <polygon points="33,34 45,20 65,20 77,34" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
                            <circle cx="55" cy="36" r="6" fill="#FEF08A" />
                            <path d="M26 24 Q20 29 25 35 M84 24 Q90 29 85 35" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
                            <line x1="16" y1="56" x2="94" y2="56" stroke="#94A3B8" strokeWidth="2.5" />
                          </g>
                        )}
                        {z.id === 'tall_shelf' && (
                          <g>
                            <rect x="33" y="8" width="44" height="50" rx="3" fill="#B45309" stroke="#451A03" strokeWidth="2.2" />
                            <line x1="33" y1="24" x2="77" y2="24" stroke="#451A03" strokeWidth="2" />
                            <line x1="33" y1="40" x2="77" y2="40" stroke="#451A03" strokeWidth="2" />
                            <rect x="39" y="13" width="9" height="10" fill="#EF4444" />
                            <rect x="50" y="12" width="8" height="11" fill="#3B82F6" />
                            <rect x="42" y="29" width="12" height="10" fill="#10B981" />
                            <rect x="57" y="28" width="14" height="11" fill="#F59E0B" />
                          </g>
                        )}
                        {z.id === 'under_desk' && (
                          <g>
                            <line x1="12" y1="56" x2="98" y2="56" stroke="#64748B" strokeWidth="2.5" />
                            <rect x="20" y="24" width="70" height="9" rx="3" fill="#D97706" stroke="#78350F" strokeWidth="2" />
                            <rect x="25" y="33" width="7" height="23" fill="#475569" />
                            <rect x="78" y="33" width="7" height="23" fill="#475569" />
                            <rect x="36" y="36" width="38" height="18" rx="6" fill="#CCFBF1" stroke="#0D9488" strokeWidth="1.8" strokeDasharray="4 2" />
                          </g>
                        )}
                      </svg>
                      <span
                        className={`text-sm font-black ${
                          isCorrectAfterSolve
                            ? 'text-emerald-950'
                            : isSel
                              ? 'text-white'
                              : 'text-slate-900'
                        }`}
                      >
                        {z.labelZh}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 右：選出對應英文防災口令 */}
            <section className="bg-white rounded-3xl border-2 border-cyan-300 p-4 flex flex-col justify-between gap-3 shadow-xs">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <span className="inline-block text-xs font-black bg-cyan-100 text-cyan-900 px-3 py-1 rounded-full">
                    步驟 2・下達正確英文防災口令
                  </span>
                  <p className="text-xs font-bold text-slate-600">
                    可點右側小喇叭聽發音，選出最安全的英文指令！
                  </p>
                </div>
                <EnglishStorybookFrame
                  testId="eng4-s4-shelter-art"
                  assetKey="u4EarthquakeDrill"
                  alt="教室地震防災演練水彩縮圖"
                  className="hidden sm:block w-[88px] xl:w-[104px] aspect-video rounded-xl border border-cyan-200 shrink-0"
                />
              </div>

              <div className="flex flex-col gap-2.5 flex-1 justify-center">
                {task.commands.map((cmd, idx) => {
                  const isPicked = pickedCmdId === cmd.id;
                  return (
                    <div
                      key={cmd.id}
                      className={`rounded-2xl border-2 p-2 flex items-center gap-2 ${
                        solved && cmd.isCorrect
                          ? 'bg-emerald-50 border-emerald-500'
                          : isPicked
                            ? 'bg-cyan-50 border-cyan-600'
                            : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <button
                        id={`eng4-s4-cmd-${idx}`}
                        data-testid={`eng4-s4-cmd-${idx}`}
                        data-correct={String(cmd.isCorrect)}
                        type="button"
                        disabled={solved}
                        onClick={() => setPickedCmdId(cmd.id)}
                        className={`pit-btn touch-target flex-1 min-h-[54px] rounded-xl px-3.5 py-2 text-left font-mono text-base font-black cursor-pointer transition-all ${
                          isPicked
                            ? 'bg-cyan-700 text-white shadow-[0_2px_0_#164e63]'
                            : 'bg-white hover:bg-cyan-100 text-slate-900 border border-slate-300'
                        }`}
                      >
                        {cmd.textEn}
                      </button>
                      <SpeakButton
                        text={cmd.textEn}
                        tone="light"
                        testId={`eng4-s4-speak-cmd-${idx}`}
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {task.mode === 'kit_aisle_check' && (
          <div className="w-full space-y-2.5">
            <EnglishStorybookFrame
              testId="eng4-s4-kit-banner"
              assetKey="u4EarthquakeDrill"
              alt="教室地震防災演練與暢通走廊安全情境無字水彩插畫"
              caption="平時做好準備・保持通道暢通"
              objectPositionClass="object-[50%_76%]"
              className="w-full h-[66px] xl:h-[90px] rounded-2xl border-2 border-cyan-300 shadow-2xs"
            />
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {task.cards.map((card) => {
                const isSelected = selectedKitIds.includes(card.id);
                return (
                  <div
                    key={card.id}
                    className={`bg-white rounded-3xl border-2 p-3 xl:p-4 flex flex-col justify-between gap-2 xl:gap-3 transition-all ${
                      solved && card.isSafe
                        ? 'border-emerald-500 bg-emerald-50/50'
                        : isSelected
                          ? 'border-cyan-600 ring-2 ring-cyan-200 bg-cyan-50/40'
                          : 'border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="font-mono text-base lg:text-lg font-black text-slate-950 leading-snug">
                          {card.en}
                        </div>
                        <p className="text-sm font-bold text-slate-700">{card.zh}</p>
                      </div>
                      <SpeakButton
                        text={card.en}
                        tone="light"
                        testId={`eng4-s4-speak-kit-${card.id}`}
                      />
                    </div>

                    {solved && (
                      <div
                        className={`text-xs font-extrabold px-3 py-1.5 rounded-xl border ${
                          card.isSafe
                            ? 'bg-emerald-100 border-emerald-300 text-emerald-950'
                            : 'bg-amber-50 border-amber-300 text-amber-950'
                        }`}
                      >
                        {card.reasonZh}
                      </div>
                    )}

                    <button
                      id={`eng4-s4-kit-${card.id}`}
                      data-testid={`eng4-s4-kit-${card.id}`}
                      data-safe={String(card.isSafe)}
                      type="button"
                      disabled={solved}
                      onClick={() => handleToggleKitCard(card.id)}
                      className={`pit-btn touch-target w-full min-h-[48px] rounded-2xl border-2 text-sm font-black cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-700 text-white border-cyan-950 shadow-[0_2px_0_#164e63]'
                          : 'bg-slate-100 hover:bg-cyan-100 text-slate-900 border-slate-300'
                      }`}
                    >
                      {isSelected ? '✓ 已勾選為安全做法' : '勾選此項做法'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </StageLayout>
  );
};
