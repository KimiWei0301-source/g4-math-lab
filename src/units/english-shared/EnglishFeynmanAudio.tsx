import React, { useEffect } from 'react';
import { SpeakButton } from '../../components/SpeakButton';
import { stopEnglishSpeech } from '../../utils/englishSpeech';
import { EnglishSpeechSpeedToggle } from './EnglishSpeechSpeedToggle';

export interface EnglishFeynmanHeaderAudioProps {
  tone: 'indigo' | 'cyan';
}

/**
 * 費曼特訓室英語 3 題頂部語速控制轉接器：
 * - 隔離於 src/units/english-shared/ 既有白名單內，維持 src/components/feynman/ 全模組零語音匯入
 * - 僅於元件卸載時停止殘留朗讀，絕無任何自動播放
 */
export const EnglishFeynmanHeaderAudio: React.FC<EnglishFeynmanHeaderAudioProps> = ({ tone }) => {
  useEffect(() => {
    return () => {
      stopEnglishSpeech();
    };
  }, []);

  return <EnglishSpeechSpeedToggle variant="compact" tone={tone} />;
};

export function renderEnglishFeynmanHeaderAudio(theme: string): React.ReactNode {
  return <EnglishFeynmanHeaderAudio tone={theme === 'cyan' ? 'cyan' : 'indigo'} />;
}

export function renderEnglishFeynmanSpeakSlot(options: {
  text: string;
  testId: string;
  variant?: 'icon' | 'pill';
  label?: string;
  tone?: 'indigo' | 'amber' | 'light' | 'emerald';
  rate?: number;
}): React.ReactNode {
  return (
    <SpeakButton
      text={options.text}
      testId={options.testId}
      variant={options.variant ?? 'icon'}
      label={options.label ?? '聽發音'}
      tone={options.tone ?? 'indigo'}
      rate={options.rate}
    />
  );
}
