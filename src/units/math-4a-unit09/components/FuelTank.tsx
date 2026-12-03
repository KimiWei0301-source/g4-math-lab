import React from 'react';
import { Lock, Minus, Package, Plus } from 'lucide-react';

export type FuelColor = 'amber' | 'crimson' | 'blue' | 'emerald';

const FUEL_PALETTE: Record<
  FuelColor,
  {
    fill: string;
    surface: string;
    drumBg: string;
    drumBorder: string;
    hoverFilled: string;
    hoverEmpty: string;
    sealBtn: string;
  }
> = {
  amber: {
    fill: 'bg-amber-400',
    surface: 'bg-amber-300',
    drumBg: 'bg-gradient-to-b from-amber-500 to-amber-600',
    drumBorder: 'border-amber-800',
    hoverFilled: 'hover:bg-amber-600/20 active:bg-amber-700/30',
    hoverEmpty: 'hover:bg-amber-200/35 active:bg-amber-300/55',
    sealBtn: 'bg-blue-600 hover:bg-blue-500 shadow-[0_3px_0_#1e3a8a]',
  },
  crimson: {
    fill: 'bg-red-500',
    surface: 'bg-red-400',
    drumBg: 'bg-gradient-to-b from-red-500 to-red-700',
    drumBorder: 'border-red-900',
    hoverFilled: 'hover:bg-red-800/25 active:bg-red-900/35',
    hoverEmpty: 'hover:bg-red-200/35 active:bg-red-300/55',
    sealBtn: 'bg-slate-800 hover:bg-slate-700 shadow-[0_3px_0_#0f172a]',
  },
  blue: {
    fill: 'bg-blue-500',
    surface: 'bg-blue-400',
    drumBg: 'bg-gradient-to-b from-blue-500 to-blue-700',
    drumBorder: 'border-blue-900',
    hoverFilled: 'hover:bg-blue-800/25 active:bg-blue-900/35',
    hoverEmpty: 'hover:bg-blue-200/35 active:bg-blue-300/55',
    sealBtn: 'bg-slate-800 hover:bg-slate-700 shadow-[0_3px_0_#0f172a]',
  },
  emerald: {
    fill: 'bg-emerald-500',
    surface: 'bg-emerald-400',
    drumBg: 'bg-gradient-to-b from-emerald-500 to-emerald-700',
    drumBorder: 'border-emerald-900',
    hoverFilled: 'hover:bg-emerald-800/25 active:bg-emerald-900/35',
    hoverEmpty: 'hover:bg-emerald-200/35 active:bg-emerald-300/55',
    sealBtn: 'bg-blue-600 hover:bg-blue-500 shadow-[0_3px_0_#1e3a8a]',
  },
};

export interface InteractiveBarrelState {
  id: string;
  filledCells: number;
  sealed: boolean;
}

export interface InteractiveFuelWorkbenchProps {
  barrels: InteractiveBarrelState[];
  denominator: number;
  color?: FuelColor;
  disabled?: boolean;
  wiggle?: boolean;
  compact?: boolean;
  orientation?: 'auto' | 'vertical' | 'horizontal';
  idPrefix?: string;
  onCellAction: (barrelIdx: number, action: 'fill' | 'drain') => void;
  onOpenBarrel: (barrelIdx: number) => void;
  onSealBarrel: (barrelIdx: number) => void;
}

function getVerticalDimensions(denominator: number, compact: boolean) {
  if (compact) {
    if (denominator <= 3) {
      return {
        widthClass: 'w-[84px]',
        cellHeightClass: 'h-[56px]',
        sealedBodyHeightClass: 'h-[174px]',
        gapClass: 'gap-2',
      };
    }
    const cellHeight = denominator === 4 ? 'h-[50px]' : 'h-[48px]';
    const sealedHeight =
      denominator === 4 ? 'h-[206px]' : denominator === 5 ? 'h-[246px]' : 'h-[294px]';
    return {
      widthClass: 'w-[84px]',
      cellHeightClass: cellHeight,
      sealedBodyHeightClass: sealedHeight,
      gapClass: 'gap-2',
    };
  }
  if (denominator <= 3) {
    return {
      widthClass: 'w-[98px]',
      cellHeightClass: 'h-[60px]',
      sealedBodyHeightClass: 'h-[186px]',
      gapClass: 'gap-3',
    };
  }
  const cellHeight =
    denominator === 4 ? 'h-[56px]' : denominator === 5 ? 'h-[54px]' : 'h-[49px]';
  const sealedHeight =
    denominator === 4 ? 'h-[230px]' : denominator === 5 ? 'h-[276px]' : 'h-[300px]';
  return {
    widthClass: 'w-[98px]',
    cellHeightClass: cellHeight,
    sealedBodyHeightClass: sealedHeight,
    gapClass: 'gap-3',
  };
}

/**
 * 全關卡共用之逐格可點擊互動油桶工作台：
 * - 點「空格」加滿 1 格油（油面平滑上升）、點「已有油的格子」抽掉 1 格油（油面平滑下降）
 * - 點「1 整桶」可主動打開桶蓋露出內部格子；滿桶時可主動點「封箱整桶」打包
 * - 不預先幫孩子計算總格數、不提前劇透「點擊開蓋／滿桶打包」文字提示
 * - 分母 <= 6 預設並排直立槽；分母 >= 7（或傳入 horizontal）自動採橫向油槽，確保每格 >= 48x48px 且 1024x768 單屏零捲動
 */
export const InteractiveFuelWorkbench: React.FC<InteractiveFuelWorkbenchProps> = ({
  barrels,
  denominator,
  color = 'amber',
  disabled = false,
  wiggle = false,
  compact = false,
  orientation = 'auto',
  idPrefix = 'barrel',
  onCellAction,
  onOpenBarrel,
  onSealBarrel,
}) => {
  const pal = FUEL_PALETTE[color];
  const resolvedOrientation =
    orientation === 'auto' ? (denominator >= 7 ? 'horizontal' : 'vertical') : orientation;

  /* -------------------- 橫向模式（分母 6、7、8 適用，每格嚴格 >= 48x48px） -------------------- */
  if (resolvedOrientation === 'horizontal') {
    const tankWidthClass = compact
      ? denominator <= 6
        ? 'w-[316px]'
        : 'w-[392px]'
      : denominator <= 6
        ? 'w-[340px]'
        : 'w-[412px]';
    const tankHeightClass = compact ? 'h-[52px]' : 'h-[56px]';
    const sideBtnWidthClass = compact ? 'w-[60px]' : 'w-[96px]';
    const sideBtnHeightClass = compact ? 'h-[52px]' : 'h-[54px]';
    const rowGapClass = compact ? 'gap-1.5' : 'gap-2.5';
    const stackGapClass = barrels.length >= 4 ? 'gap-2' : 'gap-2.5';

    return (
      <div
        data-testid={`interactive-fuel-workbench-${idPrefix}`}
        className={`flex flex-col items-center justify-center ${stackGapClass} ${
          wiggle ? 'animate-gentle-wiggle' : ''
        }`}
      >
        {barrels.map((barrel, bIdx) => {
          const fillPercent = (barrel.filledCells / denominator) * 100;
          const canPack = !barrel.sealed && barrel.filledCells === denominator && !disabled;

          return (
            <div key={barrel.id} className={`flex items-center ${rowGapClass}`}>
              {/* 左側桶蓋狀態／封箱整桶鈕 */}
              {canPack ? (
                <button
                  id={`btn-seal-${idPrefix}-${bIdx}`}
                  data-testid={`btn-seal-${idPrefix}-${bIdx}`}
                  type="button"
                  onClick={() => onSealBarrel(bIdx)}
                  aria-label={`將油桶 ${bIdx + 1} 封箱成 1 整桶`}
                  className={`touch-target ${sideBtnWidthClass} ${sideBtnHeightClass} rounded-xl text-white text-xs font-black flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${pal.sealBtn}`}
                >
                  <Package className="w-3.5 h-3.5 shrink-0" />
                  <span>{compact ? '封箱' : '封箱整桶'}</span>
                </button>
              ) : (
                <div
                  className={`${sideBtnWidthClass} ${sideBtnHeightClass} rounded-xl bg-slate-200/80 text-slate-700 text-xs font-extrabold flex items-center justify-center whitespace-nowrap`}
                >
                  {compact ? `桶 ${bIdx + 1}` : `油桶 ${bIdx + 1}`}
                </div>
              )}

              {/* 右側橫向油桶本體（border-2 確保內部 8 等分每格 >= 48.5px） */}
              {barrel.sealed ? (
                <button
                  id={`btn-open-${idPrefix}-${bIdx}`}
                  data-testid={`interactive-sealed-${idPrefix}-${bIdx}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => onOpenBarrel(bIdx)}
                  aria-label={`油桶 ${bIdx + 1}（1 整桶，點擊可打開桶蓋調整油格）`}
                  className={`touch-target relative ${tankWidthClass} ${tankHeightClass} rounded-2xl border-2 ${pal.drumBorder} ${pal.drumBg} text-white shadow-md px-3 flex items-center justify-between overflow-hidden cursor-pointer hover:brightness-105 active:translate-y-0.5 disabled:cursor-default transition-all`}
                >
                  <span className="bg-slate-900/85 rounded-lg px-2 py-1 flex items-center gap-1 text-xs font-black z-10 whitespace-nowrap">
                    <Lock className="w-3.5 h-3.5 text-slate-300" />
                    <span>1 整桶</span>
                  </span>

                  <span className="bg-white/95 text-slate-900 rounded-xl px-3.5 py-1 text-sm font-black shadow-xs z-10 whitespace-nowrap">
                    1 整桶・已封蓋
                  </span>

                  <span className="text-xs font-bold bg-slate-900/60 rounded-lg px-2 py-1 z-10 whitespace-nowrap">
                    第 {bIdx + 1} 桶
                  </span>

                  {/* 半透明等分直紋 */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-1 inset-x-10 flex justify-between pointer-events-none opacity-25"
                  >
                    {Array.from({ length: Math.max(0, denominator - 1) }).map((_, i) => (
                      <div key={i} className="border-l border-dashed border-white h-full" />
                    ))}
                  </div>
                </button>
              ) : (
                <div
                  data-testid={`interactive-open-${idPrefix}-${bIdx}`}
                  className={`relative ${tankWidthClass} ${tankHeightClass} rounded-2xl border-2 border-slate-800 bg-white/95 shadow-inner overflow-hidden`}
                >
                  {/* 連續左至右油面層 */}
                  <div
                    data-testid={`interactive-liquid-fill-${idPrefix}-${bIdx}`}
                    className={`absolute inset-y-0 left-0 ${pal.fill} transition-all duration-200 ease-out pointer-events-none`}
                    style={{ width: `${fillPercent}%` }}
                  >
                    {barrel.filledCells > 0 && (
                      <div className={`h-full w-1.5 ml-auto ${pal.surface} opacity-95`} />
                    )}
                  </div>

                  {/* 左至右可點擊油格（每格 >= 48.5×48px） */}
                  <div className="relative z-10 flex h-full w-full">
                    {Array.from({ length: denominator }).map((_, idxFromLeft) => {
                      const cellLevel = idxFromLeft + 1;
                      const isFilled = cellLevel <= barrel.filledCells;

                      return (
                        <button
                          key={cellLevel}
                          id={`btn-${idPrefix}-${bIdx}-cell-${cellLevel}`}
                          data-testid={`${idPrefix}-${bIdx}-cell-${cellLevel}`}
                          data-filled={isFilled ? 'true' : 'false'}
                          type="button"
                          disabled={disabled}
                          onClick={() => onCellAction(bIdx, isFilled ? 'drain' : 'fill')}
                          aria-label={
                            isFilled
                              ? `油桶 ${bIdx + 1} 第 ${cellLevel} 格（已有油，點擊抽掉 1 格油）`
                              : `油桶 ${bIdx + 1} 第 ${cellLevel} 格（空格，點擊加滿 1 格油）`
                          }
                          className={`touch-target flex-1 h-full flex items-center justify-center cursor-pointer transition-colors group focus:outline-none ${
                            idxFromLeft > 0 ? 'border-l-2 border-dashed border-slate-700/40' : ''
                          } ${isFilled ? pal.hoverFilled : pal.hoverEmpty}`}
                        >
                          {!disabled && (
                            <span
                              aria-hidden="true"
                              className={`w-6 h-6 rounded-full flex items-center justify-center transition-opacity ${
                                isFilled
                                  ? 'bg-slate-900/15 text-slate-900 opacity-35 group-hover:opacity-85'
                                  : 'bg-slate-200/70 text-slate-600 opacity-40 group-hover:opacity-90'
                              }`}
                            >
                              {isFilled ? (
                                <Minus className="w-3.5 h-3.5 stroke-[2.75]" />
                              ) : (
                                <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
                              )}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  /* -------------------- 直立模式（分母 2–6，並排直立刻度油槽） -------------------- */
  const { widthClass, cellHeightClass, sealedBodyHeightClass, gapClass } = getVerticalDimensions(
    denominator,
    compact
  );

  return (
    <div
      data-testid={`interactive-fuel-workbench-${idPrefix}`}
      className={`flex items-end justify-center ${gapClass} flex-nowrap ${
        wiggle ? 'animate-gentle-wiggle' : ''
      }`}
    >
      {barrels.map((barrel, bIdx) => {
        const fillPercent = (barrel.filledCells / denominator) * 100;
        const canPack = !barrel.sealed && barrel.filledCells === denominator && !disabled;

        return (
          <div key={barrel.id} className="flex flex-col items-center gap-1">
            {/* 頂部桶蓋操作列（固定 48px 高度，避免版面跳動） */}
            {canPack ? (
              <button
                id={`btn-seal-${idPrefix}-${bIdx}`}
                data-testid={`btn-seal-${idPrefix}-${bIdx}`}
                type="button"
                onClick={() => onSealBarrel(bIdx)}
                aria-label={`將油桶 ${bIdx + 1} 封箱成 1 整桶`}
                className={`touch-target ${widthClass} h-12 rounded-xl text-white ${
                  compact ? 'text-[11px]' : 'text-xs'
                } font-black flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${pal.sealBtn}`}
              >
                <Package className="w-3.5 h-3.5 shrink-0" />
                <span>封箱整桶</span>
              </button>
            ) : (
              <div
                className={`${widthClass} h-12 rounded-xl bg-slate-200/75 text-slate-700 text-xs font-extrabold flex items-center justify-center whitespace-nowrap`}
              >
                油桶 {bIdx + 1}
              </div>
            )}

            {/* 油桶本體：封箱整桶 vs 逐格可點擊透明槽 */}
            {barrel.sealed ? (
              <button
                id={`btn-open-${idPrefix}-${bIdx}`}
                data-testid={`interactive-sealed-${idPrefix}-${bIdx}`}
                type="button"
                disabled={disabled}
                onClick={() => onOpenBarrel(bIdx)}
                aria-label={`油桶 ${bIdx + 1}（1 整桶，點擊可打開桶蓋調整油格）`}
                className={`touch-target relative ${widthClass} ${sealedBodyHeightClass} rounded-2xl border-3 ${pal.drumBorder} ${pal.drumBg} text-white shadow-md flex flex-col justify-between p-2 overflow-hidden cursor-pointer hover:brightness-105 active:translate-y-0.5 disabled:cursor-default transition-all`}
              >
                <div className="w-full bg-slate-900/85 rounded-lg px-1.5 py-1 flex items-center justify-between gap-1 text-[11px] font-black whitespace-nowrap">
                  <span>1 整桶</span>
                  <Lock className="w-3 h-3 text-slate-300 shrink-0" />
                </div>

                <div className="bg-white/95 text-slate-900 rounded-xl px-1 py-2 text-center shadow-xs z-10 w-full whitespace-nowrap">
                  <div className={`${compact ? 'text-sm' : 'text-base'} font-black leading-tight`}>
                    1 整桶
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 mt-0.5">已封蓋</div>
                </div>

                <div className="w-full text-center text-[11px] font-bold bg-slate-900/60 rounded-lg py-0.5 z-10 whitespace-nowrap">
                  第 {bIdx + 1} 桶
                </div>

                {/* 半透明內部等分橫紋 */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-1.5 inset-y-9 flex flex-col justify-between pointer-events-none opacity-25"
                >
                  {Array.from({ length: Math.max(0, denominator - 1) }).map((_, i) => (
                    <div key={i} className="border-t border-dashed border-white w-full" />
                  ))}
                </div>
              </button>
            ) : (
              <div
                data-testid={`interactive-open-${idPrefix}-${bIdx}`}
                className={`relative ${widthClass} rounded-2xl border-3 border-slate-800 bg-white/95 shadow-inner overflow-hidden`}
              >
                {/* 頂部滿桶基準線 */}
                <div className="absolute top-0 inset-x-0 h-1 bg-slate-900 z-20 pointer-events-none" />

                {/* 連續由下而上油面高度動畫層 */}
                <div
                  data-testid={`interactive-liquid-fill-${idPrefix}-${bIdx}`}
                  className={`absolute bottom-0 inset-x-0 ${pal.fill} transition-all duration-200 ease-out pointer-events-none`}
                  style={{ height: `${fillPercent}%` }}
                >
                  {barrel.filledCells > 0 && (
                    <div className={`w-full h-1.5 ${pal.surface} opacity-95`} />
                  )}
                </div>

                {/* 由上而下之逐格點擊按鈕（每格 >= 84×48px） */}
                <div className="relative z-10 flex flex-col">
                  {Array.from({ length: denominator }).map((_, idxFromTop) => {
                    const cellLevel = denominator - idxFromTop;
                    const isFilled = cellLevel <= barrel.filledCells;

                    return (
                      <button
                        key={cellLevel}
                        id={`btn-${idPrefix}-${bIdx}-cell-${cellLevel}`}
                        data-testid={`${idPrefix}-${bIdx}-cell-${cellLevel}`}
                        data-filled={isFilled ? 'true' : 'false'}
                        type="button"
                        disabled={disabled}
                        onClick={() => onCellAction(bIdx, isFilled ? 'drain' : 'fill')}
                        aria-label={
                          isFilled
                            ? `油桶 ${bIdx + 1} 第 ${cellLevel} 格（已有油，點擊抽掉 1 格油）`
                            : `油桶 ${bIdx + 1} 第 ${cellLevel} 格（空格，點擊加滿 1 格油）`
                        }
                        className={`touch-target w-full ${cellHeightClass} flex items-center justify-center cursor-pointer transition-colors group focus:outline-none ${
                          idxFromTop > 0 ? 'border-t-2 border-dashed border-slate-700/40' : ''
                        } ${isFilled ? pal.hoverFilled : pal.hoverEmpty}`}
                      >
                        {!disabled && (
                          <span
                            aria-hidden="true"
                            className={`w-6 h-6 rounded-full flex items-center justify-center transition-opacity ${
                              isFilled
                                ? 'bg-slate-900/15 text-slate-900 opacity-35 group-hover:opacity-85'
                                : 'bg-slate-200/70 text-slate-600 opacity-40 group-hover:opacity-90'
                            }`}
                          >
                            {isFilled ? (
                              <Minus className="w-3.5 h-3.5 stroke-[2.75]" />
                            ) : (
                              <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
                            )}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 關卡 4 答錯「分母也跟著乘」時專用：等長對照圖（演出切太細油量反而跟 1 圈一樣少）
 * ========================================================================== */

export interface FineSliceComparisonProps {
  baseNumerator: number;
  baseDenominator: number;
  wrongNumerator: number;
  wrongDenominator: number;
}

export const FineSliceComparison: React.FC<FineSliceComparisonProps> = ({
  baseNumerator,
  baseDenominator,
  wrongNumerator,
  wrongDenominator,
}) => {
  const basePct = Math.min(100, (baseNumerator / baseDenominator) * 100);
  const wrongPct = Math.min(100, (wrongNumerator / wrongDenominator) * 100);

  return (
    <div
      data-testid="fine-slice-comparison"
      className="bg-red-50 border-2 border-red-300 rounded-2xl px-5 py-3.5 flex flex-col gap-3 w-full max-w-[440px]"
    >
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs font-black text-slate-700">
          <span>原本 1 圈油量（1 桶切 {baseDenominator} 格）</span>
          <span className="text-emerald-700">裝 {baseNumerator} 格</span>
        </div>
        <div className="relative w-full h-11 rounded-xl border-2 border-slate-800 bg-white overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-emerald-500 transition-all duration-300"
            style={{ width: `${basePct}%` }}
          />
          <div className="relative z-10 flex h-full w-full">
            {Array.from({ length: baseDenominator }).map((_, i) => (
              <div
                key={i}
                className={`flex-1 h-full ${i > 0 ? 'border-l-2 border-dashed border-slate-700/45' : ''}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs font-black text-red-800">
          <span>分母也乘進去（1 桶切超細 {wrongDenominator} 格！）</span>
          <span className="text-red-700">只裝 {wrongNumerator} 細格</span>
        </div>
        <div className="relative w-full h-11 rounded-xl border-2 border-red-800 bg-white overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-red-500 transition-all duration-300"
            style={{ width: `${wrongPct}%` }}
          />
          <div className="relative z-10 flex h-full w-full">
            {Array.from({ length: wrongDenominator }).map((_, i) => (
              <div
                key={i}
                className={`flex-1 h-full ${i > 0 ? 'border-l border-red-900/50' : ''}`}
              />
            ))}
          </div>
        </div>
      </div>

      <p className="text-xs font-black text-red-800 text-center">
        油面長度完全一樣短！所以只夠跑完第 1 圈就沒油停在半路了！
      </p>
    </div>
  );
};
