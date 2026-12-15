import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Lightbulb,
  Moon,
  Puzzle,
  RotateCcw,
  Shuffle,
  Sparkles,
  Sun,
} from 'lucide-react';
import { ThinkingRichText } from '../thinking/ThinkingRichText';
import type { ThinkingTextSegment } from '../thinking/thinkingGamesEngine';
import { AtlasMapSvg } from './AtlasMapSvg';
import {
  createEmptyAtlasSlots,
  evaluateAtlasPlacement,
  findPlacedOrderForCard,
  placeAtlasCard,
  removeAtlasSlot,
  shuffleAtlasCards,
  type AtlasNodeSpec,
  type AtlasRngFn,
  type AtlasSlotMap,
  type VisualAtlasId,
  type VisualAtlasSpec,
  type VisualAtlasTheme,
} from './visualAtlasEngine';

export interface AtlasAudioSlotOptions {
  text: string;
  testId: string;
  variant?: 'icon' | 'pill';
  label?: string;
  tone?: 'indigo' | 'amber' | 'light' | 'emerald';
}

export interface VisualAtlasStageProps {
  atlas: VisualAtlasSpec;
  isMastered: boolean;
  onBackToHub: () => void;
  onNextAtlas: () => void;
  onMastered: (atlasId: VisualAtlasId, attempts: number) => void;
  /** 僅於 atlas.subject === 'english' 時呼叫，避免本模組直接相依任何語音工具 */
  renderHeaderAudio?: (theme: VisualAtlasTheme) => React.ReactNode;
  /** 僅於 atlas.subject === 'english' 時以 sibling 並排渲染，絕不巢狀於 <button> 內 */
  renderNodeAudio?: (options: AtlasAudioSlotOptions) => React.ReactNode;
  rng?: AtlasRngFn;
}

const BADGE_BG: Record<VisualAtlasTheme, string> = {
  amber: 'bg-amber-500 text-slate-950',
  rose: 'bg-rose-500 text-white',
  teal: 'bg-teal-400 text-slate-950',
  sky: 'bg-sky-400 text-slate-950',
  indigo: 'bg-indigo-400 text-slate-950',
  cyan: 'bg-cyan-400 text-slate-950',
  violet: 'bg-violet-400 text-slate-950',
  orange: 'bg-orange-400 text-slate-950',
  emerald: 'bg-emerald-400 text-slate-950',
  blue: 'bg-blue-400 text-slate-950',
};

const ACTIVE_CARD_RING: Record<VisualAtlasTheme, string> = {
  amber: 'bg-amber-700 text-white border-amber-950',
  rose: 'bg-rose-800 text-white border-rose-950',
  teal: 'bg-teal-700 text-white border-teal-950',
  sky: 'bg-sky-700 text-white border-sky-950',
  indigo: 'bg-indigo-700 text-white border-indigo-950',
  cyan: 'bg-cyan-700 text-white border-cyan-950',
  violet: 'bg-violet-700 text-white border-violet-950',
  orange: 'bg-orange-700 text-white border-orange-950',
  emerald: 'bg-emerald-700 text-white border-emerald-950',
  blue: 'bg-blue-700 text-white border-blue-950',
};

/**
 * 單張互動圖像記憶圖鑑雙模式舞台（#/atlas/<atlasId>）：
 * - 👀 看圖記結構：點左圖熱點或右欄重點卡，閱讀白話生活關聯與考前提醒（分數嚴格使用直式 <Fraction />）
 * - 🧩 考前拼圖：免拖曳純點選放入／退回，已用卡片原地灰化防跳動，按「檢查拼圖！」前不提前顯示對錯
 */
export const VisualAtlasStage: React.FC<VisualAtlasStageProps> = ({
  atlas,
  isMastered,
  onBackToHub,
  onNextAtlas,
  onMastered,
  renderHeaderAudio,
  renderNodeAudio,
  rng = Math.random,
}) => {
  const isEnglishAtlas = atlas.subject === 'english';
  const [mode, setMode] = useState<'study' | 'quiz'>('study');
  const [selectedNodeId, setSelectedNodeId] = useState<string>(atlas.nodes[0].id);
  const [inspectedIds, setInspectedIds] = useState<Set<string>>(() => new Set([atlas.nodes[0].id]));

  const [shuffledCards, setShuffledCards] = useState<AtlasNodeSpec[]>(() =>
    shuffleAtlasCards(atlas.nodes, rng)
  );
  const [slots, setSlots] = useState<AtlasSlotMap>(() => createEmptyAtlasSlots(atlas));
  const [activeSlotId, setActiveSlotId] = useState<string | null>(atlas.nodes[0].id);
  const [flaggedSlotId, setFlaggedSlotId] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'info' | 'hint' | 'success';
    text: string;
    segments?: readonly ThinkingTextSegment[];
  } | null>(null);

  const selectedNode = useMemo(
    () => atlas.nodes.find((n) => n.id === selectedNodeId) ?? atlas.nodes[0],
    [atlas.nodes, selectedNodeId]
  );

  const totalSlots = atlas.nodes.length;
  const filledCount = atlas.nodes.filter((n) => Boolean(slots[n.id])).length;

  const startFreshQuiz = () => {
    setShuffledCards(shuffleAtlasCards(atlas.nodes, rng));
    setSlots(createEmptyAtlasSlots(atlas));
    setActiveSlotId(atlas.nodes[0].id);
    setFlaggedSlotId(null);
    setAttempts(0);
    setSolved(false);
    setFeedback(null);
  };

  const handleSwitchMode = (nextMode: 'study' | 'quiz') => {
    if (nextMode === mode) return;
    if (nextMode === 'quiz' && solved) {
      startFreshQuiz();
    } else {
      setFlaggedSlotId(null);
      setFeedback(null);
    }
    setMode(nextMode);
  };

  const handleSelectStudyNode = (nodeId: string) => {
    setSelectedNodeId(nodeId);
    setInspectedIds((prev) => {
      if (prev.has(nodeId)) return prev;
      const next = new Set(prev);
      next.add(nodeId);
      return next;
    });
  };

  const handleClickQuizSlot = (slotId: string) => {
    if (solved) return;
    setFlaggedSlotId(null);
    setFeedback(null);
    if (slots[slotId]) {
      const nextSlots = removeAtlasSlot(slots, slotId);
      setSlots(nextSlots);
      const firstEmpty = atlas.nodes.find((n) => !nextSlots[n.id])?.id ?? null;
      setActiveSlotId(firstEmpty);
    } else {
      setActiveSlotId(slotId);
    }
  };

  const handlePickQuizCard = (cardId: string) => {
    if (solved) return;
    setFlaggedSlotId(null);
    setFeedback(null);
    const { slots: nextSlots, placedSlotId } = placeAtlasCard(atlas, slots, cardId, activeSlotId);
    if (placedSlotId) {
      setSlots(nextSlots);
      const nextEmpty = atlas.nodes.find((n) => !nextSlots[n.id])?.id ?? null;
      setActiveSlotId(nextEmpty);
    }
  };

  const handleClearSlots = () => {
    if (solved) return;
    setSlots(createEmptyAtlasSlots(atlas));
    setActiveSlotId(atlas.nodes[0].id);
    setFlaggedSlotId(null);
    setFeedback(null);
  };

  const handleCheckQuiz = () => {
    if (solved) return;
    const result = evaluateAtlasPlacement(atlas, slots);
    if (result.reasonKey === 'incomplete') {
      setFeedback({
        tone: 'hint',
        text: `還有 ${result.missingCount} 格還沒放進卡片喔！請把全部 ${result.totalSlots} 格放滿再按「檢查拼圖！」`,
      });
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (result.passed) {
      setFlaggedSlotId(null);
      setSolved(true);
      setFeedback({
        tone: 'success',
        text: `太棒了！全部放對！${atlas.summaryText}`,
        segments: atlas.summarySegments
          ? [{ kind: 'text', text: '太棒了！全部放對！' }, ...atlas.summarySegments]
          : undefined,
      });
      onMastered(atlas.id, nextAttempts);
      return;
    }

    setFlaggedSlotId(result.firstWrongSlotId);
    setActiveSlotId(result.firstWrongSlotId);
    setFeedback({
      tone: 'hint',
      text: `先檢查「第 ${result.firstWrongOrder} 格」（已亮起琥珀框）：${result.hintText ?? ''} 點該槽位即可退回重排！`,
      segments: result.hintSegments
        ? [
            { kind: 'text', text: `先檢查「第 ${result.firstWrongOrder} 格」（已亮起琥珀框）：` },
            ...result.hintSegments,
            { kind: 'text', text: ' 點該槽位即可退回重排！' },
          ]
        : undefined,
    });
  };

  const bannerToneClass =
    feedback?.tone === 'success'
      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
      : feedback?.tone === 'hint'
        ? 'bg-amber-50 border-amber-500 text-amber-950'
        : 'bg-white border-slate-300 text-slate-800';

  const bannerText =
    feedback?.text ??
    (mode === 'study'
      ? `👀 看圖記結構：點選左圖 1～${totalSlots} 號熱點（或右側清單），搭配位置與生活故事快速記住！`
      : `🧩 考前拼圖：點右側卡片依序放入左圖空槽，或先點空槽再挑卡片；按「檢查拼圖！」前不提前顯示對錯。`);

  return (
    <div
      data-testid="visual-atlas-stage"
      data-atlas-id={atlas.id}
      data-atlas-subject={atlas.subject}
      data-atlas-mode={mode}
      data-atlas-solved={solved ? 'true' : 'false'}
      className="min-h-dvh lg:h-dvh lg:max-h-dvh lg:overflow-hidden flex flex-col bg-slate-100 select-none"
    >
      {/* 頂部導覽與雙模式切換列 */}
      <header className="h-[64px] shrink-0 bg-slate-900 text-white px-3 lg:px-5 flex items-center justify-between gap-2 border-b-2 border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <button
            id="btn-atlas-back-hub"
            data-testid="btn-atlas-back-hub"
            type="button"
            onClick={onBackToHub}
            className="touch-target min-w-[48px] min-h-[48px] px-3 xl:px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs lg:text-sm xl:text-base font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>圖鑑大廳</span>
          </button>

          <span
            className={`hidden sm:inline-block text-[11px] xl:text-xs font-black px-2 xl:px-2.5 py-0.5 rounded-lg shrink-0 whitespace-nowrap ${BADGE_BG[atlas.theme]}`}
          >
            {atlas.subjectLabel}・{atlas.unitTag}
          </span>
          <h1 className="text-sm lg:text-base xl:text-xl font-black leading-tight truncate">
            {atlas.title}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isEnglishAtlas && renderHeaderAudio ? renderHeaderAudio(atlas.theme) : null}

          <div
            role="group"
            aria-label="圖鑑學習模式切換"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-800 border border-slate-700"
          >
            <button
              id="btn-atlas-mode-study"
              data-testid="atlas-mode-study"
              type="button"
              aria-pressed={mode === 'study'}
              onClick={() => handleSwitchMode('study')}
              className={`touch-target min-w-[48px] min-h-[48px] px-2.5 xl:px-4 rounded-lg text-xs lg:text-sm xl:text-base font-black inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
                mode === 'study'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-200 hover:bg-slate-700'
              }`}
            >
              <span aria-hidden="true">👀</span>
              <span>看圖記結構</span>
            </button>
            <button
              id="btn-atlas-mode-quiz"
              data-testid="atlas-mode-quiz"
              type="button"
              aria-pressed={mode === 'quiz'}
              onClick={() => handleSwitchMode('quiz')}
              className={`touch-target min-w-[48px] min-h-[48px] px-2.5 xl:px-4 rounded-lg text-xs lg:text-sm xl:text-base font-black inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors ${
                mode === 'quiz'
                  ? 'bg-emerald-400 text-slate-950'
                  : 'text-slate-200 hover:bg-slate-700'
              }`}
            >
              <span aria-hidden="true">🧩</span>
              <span>考前拼圖</span>
            </button>
          </div>

          {isMastered && (
            <span
              data-testid="atlas-mastered-pill"
              className="hidden xl:inline-flex items-center gap-1 text-xs font-black bg-emerald-500/20 text-emerald-300 border border-emerald-400/60 px-2.5 py-1 rounded-full whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>已掌握</span>
            </span>
          )}
        </div>
      </header>

      {/* 上方固定高度提示／批改回饋橫幅 */}
      <div className="px-3 lg:px-4 pt-2 shrink-0 max-w-[1440px] w-full mx-auto">
        <div
          data-testid="atlas-feedback-bar"
          className={`rounded-2xl border-2 px-4 py-1.5 xl:py-2 text-xs lg:text-sm xl:text-base font-black flex items-center gap-2 min-h-[44px] leading-snug ${bannerToneClass}`}
        >
          {feedback?.tone === 'success' ? (
            <Sparkles className="w-4 h-4 xl:w-5 xl:h-5 text-emerald-600 shrink-0" aria-hidden="true" />
          ) : feedback?.tone === 'hint' ? (
            <Lightbulb className="w-4 h-4 xl:w-5 xl:h-5 text-amber-600 shrink-0" aria-hidden="true" />
          ) : mode === 'study' ? (
            <Eye className="w-4 h-4 xl:w-5 xl:h-5 text-slate-600 shrink-0" aria-hidden="true" />
          ) : (
            <Puzzle className="w-4 h-4 xl:w-5 xl:h-5 text-slate-600 shrink-0" aria-hidden="true" />
          )}
          <ThinkingRichText
            text={bannerText}
            segments={feedback?.segments}
            fractionSize="sm"
            fractionTone={feedback?.tone === 'success' ? 'emerald' : 'default'}
          />
        </div>
      </div>

      {/* 中央雙欄主舞台：左空間記憶圖 ＋ 右記憶卡／待選拼圖卡 */}
      <main className="flex-1 min-h-0 px-3 lg:px-4 py-2 max-w-[1440px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1.76fr)_minmax(316px,1fr)] xl:grid-cols-[minmax(0,1.88fr)_minmax(440px,1fr)] gap-2.5 xl:gap-3">
        {/* 左欄：響應式 SVG 空間記憶圖 */}
        <section className="bg-white rounded-3xl border-2 border-slate-300 p-2 xl:p-2.5 flex flex-col gap-1.5 xl:gap-2 min-h-0 shadow-xs">
          <div className="flex-1 min-h-0">
            <AtlasMapSvg
              atlas={atlas}
              mode={mode}
              selectedNodeId={selectedNode.id}
              inspectedNodeIds={inspectedIds}
              slots={slots}
              activeSlotId={activeSlotId}
              flaggedSlotId={flaggedSlotId}
              solved={solved}
              onSelectStudyNode={handleSelectStudyNode}
              onClickQuizSlot={handleClickQuizSlot}
            />
          </div>
          <p
            data-testid="atlas-footnote"
            className="text-xs xl:text-[15px] font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 leading-snug shrink-0"
          >
            <ThinkingRichText
              text={atlas.footnote}
              segments={atlas.footnoteSegments}
              fractionSize="sm"
            />
          </p>
        </section>

        {/* 右欄：看圖生活關聯卡 OR 打亂待選拼圖卡（自然緊接排版，消滅中段白洞） */}
        <aside
          className={`bg-white rounded-3xl border-2 border-slate-300 flex flex-col justify-start min-h-0 overflow-hidden shadow-xs ${
            isEnglishAtlas ? 'p-2 xl:p-3 gap-1.5 xl:gap-2' : 'p-2.5 xl:p-3.5 gap-2 xl:gap-3.5'
          }`}
        >
          {mode === 'study' ? (
            <>
              <div
                data-testid="atlas-study-detail"
                className={`rounded-2xl border-2 border-slate-200 bg-slate-50 shrink-0 ${
                  isEnglishAtlas
                    ? 'p-2 xl:p-3 space-y-0.5 xl:space-y-1.5'
                    : 'p-2.5 xl:p-4 space-y-1.5 xl:space-y-2.5'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5 xl:space-y-1">
                    <div
                      className={`font-black text-slate-500 leading-tight ${
                        isEnglishAtlas ? 'text-[11px] xl:text-xs' : 'text-xs xl:text-sm'
                      }`}
                    >
                      {selectedNode.locationLabel}
                    </div>
                    <h2
                      className={`font-black text-slate-950 leading-tight ${
                        isEnglishAtlas ? 'text-base xl:text-2xl' : 'text-xl xl:text-3xl'
                      }`}
                    >
                      {selectedNode.label}
                    </h2>
                    {selectedNode.calendarKind ? (
                      <span
                        className={`inline-flex items-center gap-1 text-xs xl:text-sm font-black px-2.5 py-0.5 rounded-full border ${
                          selectedNode.calendarKind === 'solar_term'
                            ? 'bg-amber-100 text-amber-950 border-amber-400'
                            : 'bg-indigo-100 text-indigo-950 border-indigo-300'
                        }`}
                      >
                        {selectedNode.calendarKind === 'solar_term' ? (
                          <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{selectedNode.sublabel}</span>
                      </span>
                    ) : selectedNode.sublabel ? (
                      <div
                        className={`font-extrabold text-slate-600 leading-tight ${
                          isEnglishAtlas ? 'text-[11px] xl:text-sm' : 'text-xs xl:text-sm'
                        }`}
                      >
                        <ThinkingRichText
                          text={selectedNode.sublabel}
                          segments={selectedNode.sublabelSegments}
                          fractionSize="sm"
                        />
                      </div>
                    ) : null}
                  </div>

                  {isEnglishAtlas && selectedNode.speechText && renderNodeAudio
                    ? renderNodeAudio({
                        text: selectedNode.speechText,
                        testId: 'atlas-study-detail-speak',
                        variant: 'pill',
                        label: '唸一遍',
                        tone: 'indigo',
                      })
                    : null}
                </div>

                <p
                  className={`font-bold text-slate-800 ${
                    isEnglishAtlas
                      ? 'text-[11.5px] xl:text-[16px] leading-snug xl:leading-relaxed'
                      : selectedNode.memoryStorySegments
                        ? 'text-sm xl:text-lg leading-relaxed'
                        : 'text-[15px] xl:text-lg leading-relaxed'
                  }`}
                >
                  <ThinkingRichText
                    text={selectedNode.memoryStory}
                    segments={selectedNode.memoryStorySegments}
                    fractionSize="sm"
                  />
                </p>

                <div
                  className={`rounded-xl bg-amber-50 border border-amber-300 font-black text-amber-950 leading-snug ${
                    isEnglishAtlas
                      ? 'px-2 py-1 xl:px-3 xl:py-1.5 text-[11px] xl:text-sm'
                      : 'px-2.5 py-1.5 xl:px-3.5 xl:py-2 text-[13px] xl:text-base'
                  }`}
                >
                  <span>💡 考前提醒：</span>
                  <ThinkingRichText
                    text={selectedNode.examTip}
                    segments={selectedNode.examTipSegments}
                    fractionSize="sm"
                    fractionTone="amber"
                  />
                </div>
              </div>

              <div className={`flex flex-col shrink-0 ${isEnglishAtlas ? 'gap-1 xl:gap-1.5' : 'gap-1.5 xl:gap-2'}`}>
                <div className="flex items-center justify-between text-xs xl:text-sm font-black text-slate-700 shrink-0">
                  <span>快速切換重點熱點</span>
                  <span className="text-slate-500 tabular-nums-mono">
                    已看 {inspectedIds.size} ∕ {totalSlots}
                  </span>
                </div>

                <div
                  className={`grid ${isEnglishAtlas ? 'grid-cols-1 gap-1' : 'grid-cols-2 gap-1.5 xl:gap-2'}`}
                >
                  {atlas.nodes.map((node) => {
                    const active = node.id === selectedNode.id;
                    if (isEnglishAtlas && node.speechText && renderNodeAudio) {
                      return (
                        <div key={node.id} className="flex items-center gap-1.5">
                          <button
                            data-testid={`atlas-study-item-${node.id}`}
                            type="button"
                            onClick={() => handleSelectStudyNode(node.id)}
                            className={`touch-target flex-1 min-w-0 min-h-[48px] px-2.5 xl:px-3 py-0.5 rounded-xl border-2 text-left flex items-center gap-2 cursor-pointer transition-colors ${
                              active
                                ? ACTIVE_CARD_RING[atlas.theme]
                                : 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-slate-100'
                            }`}
                          >
                            <span className="text-xs xl:text-sm font-black tabular-nums-mono shrink-0">
                              {node.order}.
                            </span>
                            <span className="text-xs xl:text-base font-black truncate">
                              {node.label}
                            </span>
                          </button>
                          {renderNodeAudio({
                            text: node.speechText,
                            testId: `atlas-study-speak-${node.id}`,
                            variant: 'icon',
                            tone: 'light',
                          })}
                        </div>
                      );
                    }

                    return (
                      <button
                        key={node.id}
                        data-testid={`atlas-study-item-${node.id}`}
                        type="button"
                        onClick={() => handleSelectStudyNode(node.id)}
                        className={`touch-target min-w-[48px] min-h-[48px] xl:min-h-[54px] px-2 xl:px-3 py-1.5 rounded-xl border-2 text-left flex items-center gap-1 xl:gap-1.5 cursor-pointer transition-colors ${
                          active
                            ? ACTIVE_CARD_RING[atlas.theme]
                            : 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        <span className="text-xs xl:text-sm font-black tabular-nums-mono shrink-0">
                          {node.order}.
                        </span>
                        <span className="text-[12.5px] xl:text-base font-black tracking-tight truncate">
                          {node.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div
              data-testid="atlas-quiz-tray"
              data-shuffled-order={JSON.stringify(shuffledCards.map((c) => c.id))}
              className="flex-1 min-h-0 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2 shrink-0">
                <h2 className="text-sm xl:text-base font-black text-slate-900">
                  待選概念卡（順序已打亂）
                </h2>
                <span
                  data-testid="atlas-placed-count"
                  className="text-xs xl:text-sm font-black bg-slate-100 text-slate-700 border border-slate-300 px-2.5 py-0.5 rounded-full tabular-nums-mono whitespace-nowrap"
                >
                  已放 {filledCount} ∕ {totalSlots}
                </span>
              </div>

              <div className="flex-1 min-h-0 flex flex-col justify-center gap-1.5 xl:gap-2">
                {shuffledCards.map((card) => {
                  const placedOrder = findPlacedOrderForCard(atlas, slots, card.id);
                  const isPlaced = placedOrder !== null;

                  const cardButton = (
                    <button
                      key={card.id}
                      id={`btn-atlas-card-${card.id}`}
                      data-testid={`atlas-card-choice-${card.id}`}
                      data-placed={isPlaced ? 'true' : 'false'}
                      data-placed-order={isPlaced ? String(placedOrder) : ''}
                      type="button"
                      disabled={solved || isPlaced}
                      aria-label={
                        isPlaced
                          ? `「${card.label}」已放入第 ${placedOrder} 格`
                          : `放入「${card.label}」`
                      }
                      onClick={() => handlePickQuizCard(card.id)}
                      className={`touch-target flex-1 w-full min-w-0 min-h-[52px] xl:min-h-[60px] px-3.5 py-1 rounded-2xl border-2 text-left flex items-center justify-between gap-2 transition-colors duration-75 ${
                        isPlaced
                          ? 'bg-slate-100 border-dashed border-slate-300 text-slate-400 cursor-default'
                          : 'bg-slate-50 border-slate-300 text-slate-950 hover:bg-amber-50 hover:border-amber-500 cursor-pointer shadow-[0_2px_0_#cbd5e1]'
                      }`}
                    >
                      <div className="min-w-0 leading-tight">
                        <div className="text-sm xl:text-base font-black truncate">{card.label}</div>
                        {card.sublabel && (
                          <div
                            className={`text-xs xl:text-sm font-bold ${
                              card.sublabelSegments ? 'flex items-center flex-wrap' : 'truncate'
                            } ${isPlaced ? 'text-slate-400 opacity-55' : 'text-slate-600'}`}
                          >
                            <ThinkingRichText
                              text={card.sublabel}
                              segments={card.sublabelSegments}
                              fractionSize="sm"
                            />
                          </div>
                        )}
                      </div>
                      {isPlaced && (
                        <span className="text-[11px] xl:text-xs font-black bg-slate-600 text-white px-2.5 py-0.5 rounded-full shrink-0 whitespace-nowrap tabular-nums-mono">
                          已放 #{placedOrder}
                        </span>
                      )}
                    </button>
                  );

                  if (isEnglishAtlas && card.speechText && renderNodeAudio) {
                    return (
                      <div key={card.id} className="flex items-center gap-1.5">
                        {cardButton}
                        {renderNodeAudio({
                          text: card.speechText,
                          testId: `atlas-quiz-speak-${card.id}`,
                          variant: 'icon',
                          tone: 'light',
                        })}
                      </div>
                    );
                  }

                  return cardButton;
                })}
              </div>
            </div>
          )}
        </aside>
      </main>

      {/* 底部操作列 */}
      <footer className="h-[64px] shrink-0 bg-white border-t-2 border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-3">
        <div className="text-xs lg:text-sm xl:text-base font-black text-slate-600 tabular-nums-mono">
          {mode === 'study'
            ? `已檢視 ${inspectedIds.size} ∕ ${totalSlots} 個空間重點`
            : solved
              ? `完成全部 ${totalSlots} 格（作答 ${attempts} 次）`
              : `已放入 ${filledCount} ∕ ${totalSlots} 格・點擊已放槽位可退回`}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {mode === 'study' ? (
            <button
              id="btn-atlas-start-quiz"
              data-testid="btn-atlas-start-quiz"
              type="button"
              onClick={() => handleSwitchMode('quiz')}
              className="pit-btn min-h-[48px] px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm xl:text-base shadow-[0_3px_0_#065f46] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Puzzle className="w-4 h-4" aria-hidden="true" />
              <span>開始考前拼圖</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : !solved ? (
            <>
              <button
                id="btn-atlas-shuffle"
                data-testid="btn-atlas-shuffle"
                type="button"
                onClick={startFreshQuiz}
                className="pit-btn min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-black text-sm xl:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Shuffle className="w-4 h-4" aria-hidden="true" />
                <span>重新洗牌</span>
              </button>
              <button
                id="btn-atlas-clear"
                data-testid="btn-atlas-clear"
                type="button"
                disabled={filledCount === 0}
                onClick={handleClearSlots}
                className="pit-btn min-h-[48px] px-3.5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border-2 border-slate-300 text-slate-800 font-black text-sm xl:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>全部重排</span>
              </button>
              <button
                id="btn-atlas-check"
                data-testid="btn-atlas-check"
                type="button"
                onClick={handleCheckQuiz}
                className="pit-btn min-h-[48px] px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm xl:text-base shadow-[0_3px_0_#b45309] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>檢查拼圖！</span>
              </button>
            </>
          ) : (
            <>
              <button
                id="btn-atlas-replay"
                data-testid="btn-atlas-replay"
                type="button"
                onClick={startFreshQuiz}
                className="pit-btn min-h-[48px] px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 border-2 border-slate-300 text-slate-800 font-black text-sm xl:text-base flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Shuffle className="w-4 h-4" aria-hidden="true" />
                <span>再洗牌拼一次</span>
              </button>
              <button
                id="btn-atlas-next"
                data-testid="btn-atlas-next"
                type="button"
                onClick={onNextAtlas}
                className="pit-btn min-h-[48px] px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm xl:text-base shadow-[0_3px_0_#065f46] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>挑戰下一張圖鑑</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </footer>
    </div>
  );
};
