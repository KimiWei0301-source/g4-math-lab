import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { getEnglishSpeechSpeed, speakEnglish, stopEnglishSpeech } from '../utils/englishSpeech';

export interface SpeakButtonProps {
  /** 要朗讀的純英文單字、Phonics 例字或英文短句（嚴禁傳入中文） */
  text: string;
  /** 按鈕外觀：icon（方形 48x48）或 pill（含簡短文字標籤） */
  variant?: 'icon' | 'pill';
  /** pill 模式顯示的文字（例如「聽發音」） */
  label?: string;
  /** 無障礙標籤（若不想洩漏目標字拼字，例如關卡 1 聽音辨字，請傳自訂 ariaLabel） */
  ariaLabel?: string;
  /** 朗讀語速（未指定時自動套用英語語速切換鍵之標準 0.90 ／ 慢速 0.65） */
  rate?: number;
  tone?: 'indigo' | 'amber' | 'light' | 'emerald';
  id?: string;
  testId?: string;
  className?: string;
}

const TONE_CLASS: Record<NonNullable<SpeakButtonProps['tone']>, string> = {
  indigo:
    'bg-indigo-100 hover:bg-indigo-200 border-indigo-400 text-indigo-950 shadow-[0_2px_0_#6366f1]',
  amber:
    'bg-amber-100 hover:bg-amber-200 border-amber-400 text-amber-950 shadow-[0_2px_0_#d97706]',
  light:
    'bg-white hover:bg-indigo-50 border-slate-300 text-indigo-900 shadow-[0_2px_0_#cbd5e1]',
  emerald:
    'bg-emerald-100 hover:bg-emerald-200 border-emerald-400 text-emerald-950 shadow-[0_2px_0_#059669]',
};

/**
 * 英語科專屬手動小喇叭元件（Opt-in Manual Pronunciation）：
 * - 觸控熱區嚴格 >= 48×48px
 * - 必須由孩子手動點擊才觸發 en-US 發音，絕無任何自動播放
 * - 不設 title 屬性，杜絕任何 Tooltip 洩題
 * - 不支援語音之裝置優雅降級，點擊後短暫顯示無害狀態且不報錯、不改變版面高度
 */
export const SpeakButton: React.FC<SpeakButtonProps> = ({
  text,
  variant = 'icon',
  label = '聽發音',
  ariaLabel,
  rate,
  tone = 'indigo',
  id,
  testId,
  className = '',
}) => {
  const [status, setStatus] = useState<'idle' | 'speaking' | 'unsupported'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      stopEnglishSpeech();
    };
  }, []);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    clearTimer();

    const started = speakEnglish(text, {
      ...(rate !== undefined ? { rate } : {}),
      onStart: () => setStatus('speaking'),
      onEnd: () => {
        clearTimer();
        setStatus('idle');
      },
    });

    if (started) {
      setStatus('speaking');
      // 保護計時：若瀏覽器未觸發 onend 事件，仍能恢復待機外觀（慢速 0.65 模式預留較長秒數）
      const fallbackMs = getEnglishSpeechSpeed() === 'slow' ? 7000 : 4000;
      timerRef.current = window.setTimeout(() => {
        setStatus('idle');
      }, fallbackMs);
    } else {
      setStatus('unsupported');
      timerRef.current = window.setTimeout(() => {
        setStatus('idle');
      }, 1800);
    }
  };

  const isSpeaking = status === 'speaking';
  const isUnsupported = status === 'unsupported';

  return (
    <button
      id={id}
      data-testid={testId}
      data-speech-status={status}
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel ?? `聽英文發音：${text}`}
      className={`touch-target min-w-[48px] min-h-[48px] rounded-xl border-2 font-black text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-0.5 transition-all shrink-0 whitespace-nowrap ${
        variant === 'pill' ? 'px-3.5 py-2' : 'w-12 h-12 p-0'
      } ${
        isSpeaking
          ? 'bg-indigo-600 border-indigo-900 text-white ring-2 ring-indigo-300 shadow-[0_2px_0_#312e81]'
          : isUnsupported
            ? 'bg-slate-200 border-slate-400 text-slate-700'
            : TONE_CLASS[tone]
      } ${className}`}
    >
      {isUnsupported ? (
        <VolumeX className="w-5 h-5 shrink-0" aria-hidden="true" />
      ) : (
        <Volume2
          className={`w-5 h-5 shrink-0 ${isSpeaking ? 'animate-pulse' : ''}`}
          aria-hidden="true"
        />
      )}
      {variant === 'pill' && (
        <span>{isSpeaking ? '發音中…' : isUnsupported ? '無語音・看字拼讀' : label}</span>
      )}
    </button>
  );
};
