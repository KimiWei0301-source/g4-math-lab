import React from 'react';
import { Lock, PackageOpen } from 'lucide-react';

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
 * 已封箱鎖定的金屬 1 整桶（清楚標示「1 整桶 ＝ 分母格」）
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
 * 單支透明刻度油槽（固定切為 denominator 等格，由下往上填滿 filledCells 格）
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
        {/* 頂部滿 1 桶基準線標示 */}
        <div className="absolute top-0 inset-x-0 h-1 bg-slate-900 z-20" />

        {/* 油液高度層 */}
        <div
          data-testid="tank-liquid-fill"
          className={`absolute bottom-0 inset-x-0 ${pal.fill} transition-all duration-300 ease-out`}
          style={{ height: `${fillPercent}%` }}
        >
          {clampedFill > 0 && (
            <div className={`w-full h-1.5 ${pal.surface} opacity-90`} />
          )}
        </div>

        {/* 等分刻度格線（由上而下共 denominator 格） */}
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

/**
 * 組合油箱展示台：左側擺放已封箱整桶，右側擺放散格透明刻度油槽（若散格超過 1 桶自動並排延伸透明槽）
 */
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
      {/* 整桶區 */}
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

      {/* 散格透明槽區 */}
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
