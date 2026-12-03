import React from 'react';

export interface FractionProps {
  whole?: number;
  numerator: number;
  denominator: number;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'default' | 'light' | 'crimson' | 'blue' | 'amber' | 'emerald';
  highlightPart?: 'none' | 'whole' | 'numerator' | 'denominator';
  showZeroWhole?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<
  NonNullable<FractionProps['size']>,
  { whole: string; part: string; bar: string; padX: string; gap: string }
> = {
  sm: {
    whole: 'text-[1.05em] font-extrabold',
    part: 'text-[0.82em] font-extrabold leading-[1.08]',
    bar: 'h-[2px]',
    padX: 'px-1',
    gap: 'gap-1',
  },
  md: {
    whole: 'text-2xl font-black',
    part: 'text-base font-extrabold leading-[1.08]',
    bar: 'h-[2.5px]',
    padX: 'px-1.5',
    gap: 'gap-1.5',
  },
  lg: {
    whole: 'text-3xl font-black',
    part: 'text-xl font-black leading-[1.08]',
    bar: 'h-[3px]',
    padX: 'px-2',
    gap: 'gap-2',
  },
  xl: {
    whole: 'text-4xl font-black',
    part: 'text-2xl font-black leading-[1.08]',
    bar: 'h-[3.5px]',
    padX: 'px-2.5',
    gap: 'gap-2',
  },
};

const TONE_CLASSES: Record<
  NonNullable<FractionProps['tone']>,
  { text: string; bar: string }
> = {
  default: { text: 'text-slate-900', bar: 'bg-slate-900' },
  light: { text: 'text-white', bar: 'bg-white' },
  crimson: { text: 'text-red-700', bar: 'bg-red-700' },
  blue: { text: 'text-blue-700', bar: 'bg-blue-700' },
  amber: { text: 'text-amber-800', bar: 'bg-amber-700' },
  emerald: { text: 'text-emerald-800', bar: 'bg-emerald-700' },
};

/**
 * 標準直式分數元件（嚴格遵守 DESIGN_PRINCIPLES.md：分子在上、橫線在中、分母在下，絕不使用斜線）
 */
export const Fraction: React.FC<FractionProps> = ({
  whole = 0,
  numerator,
  denominator,
  size = 'sm',
  tone = 'default',
  highlightPart = 'none',
  showZeroWhole = false,
  className = '',
}) => {
  const sz = SIZE_CLASSES[size];
  const tn = TONE_CLASSES[tone];
  const hasWhole = whole > 0 || showZeroWhole;
  const hasFraction = numerator > 0 || !hasWhole;

  const ariaDescription =
    hasWhole && hasFraction
      ? `${whole} 又 ${denominator} 分之 ${numerator}`
      : hasWhole && !hasFraction
        ? `整數 ${whole}`
        : `${denominator} 分之 ${numerator}`;

  return (
    <span
      role="math"
      aria-label={ariaDescription}
      data-testid="vertical-fraction"
      className={`inline-flex items-center align-middle tabular-nums-mono mx-1 select-none ${sz.gap} ${tn.text} ${className}`}
    >
      {hasWhole && (
        <span
          data-part="whole"
          className={`${sz.whole} leading-none rounded ${
            highlightPart === 'whole' ? 'bg-amber-200 text-slate-950 px-1 py-0.5 ring-2 ring-amber-400' : ''
          }`}
        >
          {whole}
        </span>
      )}
      {hasFraction && (
        <span className="inline-flex flex-col items-center justify-center leading-none">
          <span
            data-part="numerator"
            className={`${sz.part} ${sz.padX} rounded ${
              highlightPart === 'numerator'
                ? 'bg-amber-200 text-slate-950 ring-2 ring-amber-400'
                : ''
            }`}
          >
            {numerator}
          </span>
          <span
            data-part="fraction-bar"
            aria-hidden="true"
            className={`w-full min-w-[1.25em] my-[2px] rounded-full ${sz.bar} ${tn.bar}`}
          />
          <span
            data-part="denominator"
            className={`${sz.part} ${sz.padX} rounded ${
              highlightPart === 'denominator'
                ? 'bg-sky-200 text-slate-950 ring-2 ring-sky-400'
                : ''
            }`}
          >
            {denominator}
          </span>
        </span>
      )}
    </span>
  );
};
