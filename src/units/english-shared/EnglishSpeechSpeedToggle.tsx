import React, { useSyncExternalStore } from 'react';
import {
  DEFAULT_ENGLISH_SPEED,
  getEnglishSpeechSpeed,
  setEnglishSpeechSpeed,
  subscribeEnglishSpeechSpeed,
  toggleEnglishSpeechSpeed,
} from '../../utils/englishSpeech';

export interface EnglishSpeechSpeedToggleProps {
  /** segmented：雙按鈕膠囊（適合單元大廳橫幅）；compact：單鍵精簡切換（適合關卡頂部列防 1024px 溢出） */
  variant?: 'segmented' | 'compact';
  /** 主題色調：配合 Unit 3（indigo）與 Unit 4（cyan） */
  tone?: 'indigo' | 'cyan';
  className?: string;
}

/**
 * 英語科專屬語速切換鍵（🔊 標準 0.90 ／ 🐢 慢速 0.65）：
 * - 僅供英語單元（src/units/english-*）使用，嚴格維持數／自／社零 TTS 隔離
 * - 切換時僅持久化至 localStorage，絕不觸發自動播放
 * - 觸控熱區嚴格 >= 48×48px，不設 title 屬性
 */
export const EnglishSpeechSpeedToggle: React.FC<EnglishSpeechSpeedToggleProps> = ({
  variant = 'compact',
  tone = 'indigo',
  className = '',
}) => {
  const speed = useSyncExternalStore(
    subscribeEnglishSpeechSpeed,
    getEnglishSpeechSpeed,
    () => DEFAULT_ENGLISH_SPEED
  );

  const isSlow = speed === 'slow';
  const activeBorder = tone === 'cyan' ? 'border-cyan-300' : 'border-indigo-300';
  const groupBorder = tone === 'cyan' ? 'border-cyan-400/70' : 'border-indigo-400/70';

  if (variant === 'segmented') {
    return (
      <div
        role="group"
        aria-label="英文語音速度切換"
        data-testid="english-speech-speed-toggle"
        data-speed={speed}
        className={`inline-flex items-center gap-1 p-1 rounded-2xl bg-slate-950/75 border-2 ${groupBorder} shrink-0 ${className}`}
      >
        <button
          id="btn-eng-speed-normal"
          data-testid="english-speech-speed-normal"
          type="button"
          aria-pressed={!isSlow}
          aria-label="英文語速：標準（0.90 倍）"
          onClick={() => setEnglishSpeechSpeed('normal')}
          className={`touch-target min-w-[48px] min-h-[48px] px-3 rounded-xl text-xs xl:text-sm font-black inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer transition-colors duration-75 border ${
            !isSlow
              ? `bg-white text-slate-950 ${activeBorder} shadow-xs`
              : 'bg-transparent text-slate-200 border-transparent hover:bg-white/10'
          }`}
        >
          <span aria-hidden="true">🔊</span>
          <span>標準</span>
        </button>

        <button
          id="btn-eng-speed-slow"
          data-testid="english-speech-speed-slow"
          type="button"
          aria-pressed={isSlow}
          aria-label="英文語速：慢速（0.65 倍）"
          onClick={() => setEnglishSpeechSpeed('slow')}
          className={`touch-target min-w-[48px] min-h-[48px] px-3 rounded-xl text-xs xl:text-sm font-black inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer transition-colors duration-75 border ${
            isSlow
              ? 'bg-amber-300 text-slate-950 border-amber-100 shadow-xs'
              : 'bg-transparent text-slate-200 border-transparent hover:bg-white/10'
          }`}
        >
          <span aria-hidden="true">🐢</span>
          <span>慢速</span>
        </button>
      </div>
    );
  }

  return (
    <button
      id="btn-eng-speed-toggle"
      data-testid="english-speech-speed-toggle"
      data-speed={speed}
      type="button"
      aria-pressed={isSlow}
      aria-label={
        isSlow
          ? '切換英文語音速度：目前慢速（0.65 倍），點一下改為標準（0.90 倍）'
          : '切換英文語音速度：目前標準（0.90 倍），點一下改為慢速（0.65 倍）'
      }
      onClick={() => toggleEnglishSpeechSpeed()}
      className={`touch-target min-w-[48px] min-h-[48px] px-3 py-2 rounded-xl border text-xs xl:text-sm font-black inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-75 ${
        isSlow
          ? 'bg-amber-300 hover:bg-amber-200 text-slate-950 border-amber-100'
          : tone === 'cyan'
            ? 'bg-cyan-900 hover:bg-cyan-800 text-cyan-50 border-cyan-500'
            : 'bg-indigo-900 hover:bg-indigo-800 text-indigo-50 border-indigo-400'
      } ${className}`}
    >
      <span aria-hidden="true">{isSlow ? '🐢' : '🔊'}</span>
      <span>{isSlow ? '慢速' : '標準'}</span>
    </button>
  );
};
