import React from 'react';
import { Lock, Minus, Package, PackageOpen, Plus } from 'lucide-react';

export type FuelColor = 'amber' | 'crimson' | 'blue' | 'emerald';

const FUEL_PALETTE: Record<
  FuelColor,
  { fill: string; surface: string; badgeBg: string; badgeText: string; drumBg: string; drumBorder: string }
> = {
  amber: {
    fill: 'bg-amber-400',
    surface: 'bg-amber-300',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-900',
    drumBg: 'bg-gradient-to-b from-amber-500 to-amber-600',
    drumBorder: 'border-amber-800',
  },
  crimson: {
    fill: 'bg-red-500',
    surface: 'bg-red-400',
    badgeBg: 'bg-red-100',
    badgeText: 'text-red-900',
    drumBg: 'bg-gradient-to-b from-red-500 to-red-700',
    drumBorder: 'border-red-900',
  },
  blue: {
    fill: 'bg-blue-500',
    surface: 'bg-blue-400',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-900',
    drumBg: 'bg-gradient-to-b from-blue-500 to-blue-700',
    drumBorder: 'border-blue-900',
  },
  emerald: {
    fill: 'bg-emerald-500',
    surface: 'bg-emerald-400',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-900',
    drumBg: 'bg-gradient-to-b from-emerald-500 to-emerald-700',
    drumBorder: 'border-emerald-900',
  },
};

export interface SealedBarrelProps {
  denominator: number;
  color?: FuelColor;
  indexLabel?: string;
  canOpen?: boolean;
  onOpen?: () => void;
  compact?: boolean;
}

/**
 * 已封箱鎖定的金屬 1 整桶（用於關卡 1、2、4 視覺展示）
 */
export const SealedBarrel: React.FC<SealedBarrelProps> = ({
  denominator,
  color = 'amber',
  indexLabel,
  canOpen = false,
  onOpen,
  compact = false,
}) => {
  const pal = FUEL_PALETTE[color];
  const heightClass = compact ? 'h-[164px] w-[88px]' : 'h-[192px] w-[96px]';

  const content = (
    <div
      className={`relative ${heightClass} rounded-2xl border-3 ${pal.drumBorder} ${pal.drumBg} text-white shadow-md flex flex-col justify-between p-2 overflow-hidden animate-pack-pop`}
    >
      {/* 金屬桶頂端封蓋 */}
      <div className="bg-slate-900/85 rounded-lg px-1.5 py-1 flex items-center justify-between gap-1 text-[11px] font-black whitespace-nowrap">
        <span>1 整桶</span>
        {canOpen ? (
          <PackageOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        ) : (
          <Lock className="w-3 h-3 text-slate-300 shrink-0" />
        )}
      </div>

      {/* 中央規格銘牌 */}
      <div className="bg-white/95 text-slate-900 rounded-xl px-1.5 py-2 text-center shadow-xs z-10 whitespace-nowrap">
        <div className="text-[11px] font-bold text-slate-500 leading-tight">滿桶規格</div>
        <div className="text-base font-black tabular-nums-mono leading-tight">
          {denominator} 格
        </div>
      </div>

      {/* 底部提示或編號 */}
      <div className="text-center text-[11px] font-extrabold tracking-wide bg-slate-900/65 rounded-lg py-0.5 z-10 whitespace-nowrap">
        {canOpen ? '點我開蓋' : indexLabel ?? '已封箱'}
      </div>

      {/* 半透明內部等分橫紋輔助直覺 */}
      <div
        aria-hidden="true"
        className="absolute inset-x-1 inset-y-8 flex flex-col justify-between pointer-events-none opacity-25"
      >
        {Array.from({ length: Math.max(0, denominator - 1) }).map((_, i) => (
          <div key={i} className="border-t border-dashed border-white w-full" />
        ))}
      </div>
    </div>
  );

  if (canOpen && onOpen) {
    return (
      <button
        type="button"
        onClick={onOpen}
        data-testid="sealed-barrel-open-btn"
        aria-label={`點擊打開 1 整桶倒出 ${denominator} 格散油`}
        className="touch-target group flex flex-col items-center gap-1 cursor-pointer focus:outline-none"
      >
        <div className="ring-4 ring-amber-400 rounded-2xl group-hover:scale-105 transition-transform">
          {content}
        </div>
      </button>
    );
  }

  return (
    <div data-testid="sealed-barrel" className="flex flex-col items-center gap-1">
      {content}
    </div>
  );
};

export interface GraduatedTankProps {
  denominator: number;
  filledCells: number;
  color?: FuelColor;
  label?: string;
  compact?: boolean;
  wiggle?: boolean;
  fineSliceHighlight?: boolean;
}

/**
 * 單支透明刻度油槽（用於關卡 1、2、4 展示）
 */
export const GraduatedTank: React.FC<GraduatedTankProps> = ({
  denominator,
  filledCells,
  color = 'amber',
  label,
  compact = false,
  wiggle = false,
  fineSliceHighlight = false,
}) => {
  const pal = FUEL_PALETTE[color];
  const clampedFill = Math.max(0, Math.min(denominator, filledCells));
  const fillPercent = (clampedFill / denominator) * 100;
  const heightClass = compact ? 'h-[164px] w-[82px]' : 'h-[192px] w-[96px]';

  return (
    <div
      data-testid="graduated-tank"
      className={`flex flex-col items-center gap-1.5 ${wiggle ? 'animate-gentle-wiggle' : ''}`}
    >
      <div
        className={`relative ${heightClass} rounded-2xl border-3 border-slate-800 bg-white/95 shadow-inner overflow-hidden`}
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-slate-900 z-20" />

        <div
          data-testid="tank-liquid-fill"
          className={`absolute bottom-0 inset-x-0 ${pal.fill} transition-all duration-300 ease-out`}
          style={{ height: `${fillPercent}%` }}
        >
          {clampedFill > 0 && (
            <div className={`w-full h-1.5 ${pal.surface} opacity-90`} />
          )}
        </div>

        <div className="absolute inset-0 flex flex-col z-10 pointer-events-none">
          {Array.from({ length: denominator }).map((_, idx) => {
            const cellNumberFromBottom = denominator - idx;
            const showCellNumber = denominator <= 10;
            return (
              <div
                key={idx}
                className={`flex-1 flex items-center justify-end pr-1.5 ${
                  idx > 0
                    ? fineSliceHighlight
                      ? 'border-t border-red-700/55'
                      : 'border-t-2 border-slate-700/45 border-dashed'
                    : ''
                }`}
              >
                {showCellNumber && (
                  <span className="text-[11px] font-black tabular-nums-mono text-slate-700 bg-white/75 px-1 rounded">
                    {cellNumberFromBottom}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {label && (
        <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${pal.badgeBg} ${pal.badgeText}`}>
          {label}
        </span>
      )}
    </div>
  );
};

export interface FuelBankDisplayProps {
  wholeBarrels: number;
  scatterCells: number;
  denominator: number;
  color?: FuelColor;
  canOpenBarrel?: boolean;
  onOpenBarrel?: () => void;
  wiggleScatter?: boolean;
  compact?: boolean;
  alwaysShowOneScatterTank?: boolean;
}

export const FuelBankDisplay: React.FC<FuelBankDisplayProps> = ({
  wholeBarrels,
  scatterCells,
  denominator,
  color = 'amber',
  canOpenBarrel = false,
  onOpenBarrel,
  wiggleScatter = false,
  compact = false,
  alwaysShowOneScatterTank = true,
}) => {
  const tankCount =
    scatterCells === 0
      ? alwaysShowOneScatterTank
        ? 1
        : 0
      : Math.max(1, Math.ceil(scatterCells / denominator));

  const tankFills = Array.from({ length: tankCount }).map((_, idx) => {
    const remaining = scatterCells - idx * denominator;
    return Math.max(0, Math.min(denominator, remaining));
  });

  return (
    <div className="flex items-end justify-center gap-3 flex-wrap">
      {Array.from({ length: wholeBarrels }).map((_, idx) => {
        const isLastAndOpenable = canOpenBarrel && idx === wholeBarrels - 1;
        return (
          <SealedBarrel
            key={`barrel-${idx}`}
            denominator={denominator}
            color={color}
            indexLabel={`第 ${idx + 1} 桶`}
            canOpen={isLastAndOpenable}
            onOpen={isLastAndOpenable ? onOpenBarrel : undefined}
            compact={compact}
          />
        );
      })}

      {tankFills.map((filled, idx) => (
        <GraduatedTank
          key={`scatter-${idx}`}
          denominator={denominator}
          filledCells={filled}
          color={color}
          compact={compact}
          wiggle={wiggleScatter && idx === tankFills.length - 1}
          label={`${filled} 格`}
        />
      ))}
    </div>
  );
};

/* ============================================================================
 * 關卡 3 專用：無預設提示、支援每一小格直接點擊增減油量的互動油桶工作台
 * ========================================================================== */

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
  onCellAction: (barrelIdx: number, action: 'fill' | 'drain') => void;
  onOpenBarrel: (barrelIdx: number) => void;
  onSealBarrel: (barrelIdx: number) => void;
}

/**
 * 支援每一小格直接觸控／點擊增減油量的油桶群：
 * - 點擊「空格」加滿 1 格油（油面上升）
 * - 點擊「已有油的格子」抽掉 1 格油（油面下降）
 * - 點擊「1 整桶」可打開桶蓋露出內部格子；滿桶時可點擊上方「封箱」蓋回整桶
 * - 不預先顯示總格數或閃爍解題提示，讓孩子自主觀察與計數
 */
export const InteractiveFuelWorkbench: React.FC<InteractiveFuelWorkbenchProps> = ({
  barrels,
  denominator,
  color = 'amber',
  disabled = false,
  wiggle = false,
  onCellAction,
  onOpenBarrel,
  onSealBarrel,
}) => {
  const pal = FUEL_PALETTE[color];
  // 確保每一小格點擊區皆 >= 48x48px，且總高度完美收進 1024x768 單屏
  const cellHeightClass = denominator <= 5 ? 'h-[54px]' : 'h-[49px]';
  const sealedBodyHeightClass = denominator <= 5 ? 'h-[276px]' : 'h-[300px]';

  return (
    <div
      data-testid="interactive-fuel-workbench"
      className={`flex items-end justify-center gap-3 flex-nowrap ${
        wiggle ? 'animate-gentle-wiggle' : ''
      }`}
    >
      {barrels.map((barrel, bIdx) => {
        const fillPercent = (barrel.filledCells / denominator) * 100;
        const canPack = !barrel.sealed && barrel.filledCells === denominator && !disabled;

        return (
          <div key={barrel.id} className="flex flex-col items-center gap-1.5">
            {/* 頂部桶蓋操作列（固定 48px 高度，避免版面跳動） */}
            {canPack ? (
              <button
                id={`btn-seal-barrel-${bIdx}`}
                data-testid={`btn-seal-barrel-${bIdx}`}
                type="button"
                onClick={() => onSealBarrel(bIdx)}
                aria-label={`將油桶 ${bIdx + 1} 封箱成 1 整桶`}
                className="touch-target w-[98px] h-12 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-[0_3px_0_#1e3a8a] flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Package className="w-3.5 h-3.5 shrink-0" />
                <span>封箱整桶</span>
              </button>
            ) : (
              <div className="w-[98px] h-12 rounded-xl bg-slate-200/75 text-slate-700 text-xs font-extrabold flex items-center justify-center whitespace-nowrap">
                油桶 {bIdx + 1}
              </div>
            )}

            {/* 油桶本體：封箱整桶 vs 開放逐格點擊透明槽 */}
            {barrel.sealed ? (
              <button
                id={`btn-open-barrel-${bIdx}`}
                data-testid={`interactive-sealed-barrel-${bIdx}`}
                type="button"
                disabled={disabled}
                onClick={() => onOpenBarrel(bIdx)}
                aria-label={`油桶 ${bIdx + 1}（1 整桶，點擊可打開桶蓋調整油格）`}
                className={`touch-target relative w-[98px] ${sealedBodyHeightClass} rounded-2xl border-3 ${pal.drumBorder} ${pal.drumBg} text-white shadow-md flex flex-col justify-between p-2.5 overflow-hidden cursor-pointer hover:brightness-105 active:translate-y-0.5 disabled:cursor-default transition-all`}
              >
                <div className="w-full bg-slate-900/85 rounded-lg px-2 py-1.5 flex items-center justify-between text-xs font-black whitespace-nowrap">
                  <span>1 整桶</span>
                  <Lock className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                </div>

                <div className="bg-white/95 text-slate-900 rounded-xl px-1.5 py-2.5 text-center shadow-xs z-10 w-full whitespace-nowrap">
                  <div className="text-base font-black leading-tight">1 整桶</div>
                  <div className="text-[11px] font-bold text-slate-500 mt-0.5">已封蓋</div>
                </div>

                <div className="w-full text-center text-[11px] font-bold bg-slate-900/60 rounded-lg py-1 z-10">
                  第 {bIdx + 1} 桶
                </div>

                {/* 半透明內部等分肋條 */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-1.5 inset-y-10 flex flex-col justify-between pointer-events-none opacity-25"
                >
                  {Array.from({ length: Math.max(0, denominator - 1) }).map((_, i) => (
                    <div key={i} className="border-t border-dashed border-white w-full" />
                  ))}
                </div>
              </button>
            ) : (
              <div
                data-testid={`interactive-open-tank-${bIdx}`}
                className="relative w-[98px] rounded-2xl border-3 border-slate-800 bg-white/95 shadow-inner overflow-hidden"
              >
                {/* 頂部滿桶刻度基準線 */}
                <div className="absolute top-0 inset-x-0 h-1 bg-slate-900 z-20 pointer-events-none" />

                {/* 連續油面高度動畫層 */}
                <div
                  data-testid={`interactive-liquid-fill-${bIdx}`}
                  className={`absolute bottom-0 inset-x-0 ${pal.fill} transition-all duration-200 ease-out pointer-events-none`}
                  style={{ height: `${fillPercent}%` }}
                >
                  {barrel.filledCells > 0 && (
                    <div className={`w-full h-1.5 ${pal.surface} opacity-95`} />
                  )}
                </div>

                {/* 由上而下排列之個別可點擊油格按鈕（每格 >= 92x49px） */}
                <div className="relative z-10 flex flex-col">
                  {Array.from({ length: denominator }).map((_, idxFromTop) => {
                    const cellLevel = denominator - idxFromTop;
                    const isFilled = cellLevel <= barrel.filledCells;

                    return (
                      <button
                        key={cellLevel}
                        id={`btn-barrel-${bIdx}-cell-${cellLevel}`}
                        data-testid={`barrel-${bIdx}-cell-${cellLevel}`}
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
                        } ${
                          isFilled
                            ? 'hover:bg-amber-600/20 active:bg-amber-700/30'
                            : 'hover:bg-amber-200/35 active:bg-amber-300/55'
                        }`}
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
