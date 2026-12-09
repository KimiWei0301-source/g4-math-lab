import React from 'react';

export type StorybookTone = 'neutral' | 'vintage' | 'muted' | 'bright';

const TONE_FILTER_CLASS: Record<StorybookTone, string> = {
  neutral: 'brightness-100 saturate-100',
  vintage: 'sepia-[0.42] contrast-95 brightness-[0.98]',
  muted: 'grayscale-[0.65] brightness-[0.86] contrast-95',
  bright: 'brightness-[1.06] saturate-[1.12] contrast-[1.02]',
};

const TONE_OVERLAY_CLASS: Record<StorybookTone, string | null> = {
  neutral: null,
  vintage: 'bg-amber-900/12',
  muted: 'bg-slate-900/18',
  bright: 'bg-amber-200/10',
};

export interface BaseStorybookFrameProps {
  src: string;
  alt: string;
  tone?: StorybookTone;
  caption?: string;
  objectPositionClass?: string;
  className?: string;
  testId?: string;
  dataAssetKey?: string;
}

/**
 * 全站通用台灣精裝水彩繪本圓角相框：
 * - 零 title／tooltip 屬性、禁止拖曳避免平板誤操作
 * - 圖說膠囊置中並貼合字寬（不撐成整條橫幅）
 * - 支援溫和色調濾鏡過渡（motion-safe，嚴守 prefers-reduced-motion）
 */
export const BaseStorybookFrame: React.FC<BaseStorybookFrameProps> = ({
  src,
  alt,
  tone = 'neutral',
  caption,
  objectPositionClass = 'object-center',
  className = '',
  testId,
  dataAssetKey,
}) => {
  const overlayClass = TONE_OVERLAY_CLASS[tone];

  return (
    <div
      data-testid={testId}
      data-storybook-asset={dataAssetKey}
      data-storybook-tone={tone}
      className={`relative overflow-hidden select-none bg-amber-50 ${className}`}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        className={`block w-full h-full object-cover ${objectPositionClass} motion-safe:transition-[filter] motion-safe:duration-300 ${TONE_FILTER_CLASS[tone]}`}
      />
      {overlayClass && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 motion-safe:transition-colors motion-safe:duration-300 ${overlayClass}`}
        />
      )}
      {caption && (
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 right-1.5 w-fit max-w-[calc(100%-12px)] mx-auto text-center truncate rounded-full bg-slate-950/72 backdrop-blur-xs text-[11px] font-black text-amber-50 px-2.5 py-0.5 shadow-xs">
          {caption}
        </span>
      )}
    </div>
  );
};
