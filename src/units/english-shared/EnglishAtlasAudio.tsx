import React, { useEffect } from 'react';
import { SpeakButton } from '../../components/SpeakButton';
import { stopEnglishSpeech } from '../../utils/englishSpeech';
import { EnglishSpeechSpeedToggle } from './EnglishSpeechSpeedToggle';

export interface EnglishAtlasHeaderAudioProps {
  tone: 'indigo' | 'cyan';
}

/**
 * 英語圖像記憶圖鑑頂部語速控制轉接器：
 * - 隔離於 src/units/english-shared/ 內，維持 src/components/atlas/ 全模組零語音 API 匯入
 * - 僅於元件卸載時停止殘留朗讀，絕無任何自動播放
 */
export const EnglishAtlasHeaderAudio: React.FC<EnglishAtlasHeaderAudioProps> = ({ tone }) => {
  useEffect(() => {
    return () => {
      stopEnglishSpeech();
    };
  }, []);

  return <EnglishSpeechSpeedToggle variant="compact" tone={tone} />;
};

export function renderEnglishAtlasHeaderAudio(theme: string): React.ReactNode {
  return <EnglishAtlasHeaderAudio tone={theme === 'cyan' ? 'cyan' : 'indigo'} />;
}

export function renderEnglishAtlasSpeakSlot(options: {
  text: string;
  testId: string;
  variant?: 'icon' | 'pill';
  label?: string;
  tone?: 'indigo' | 'amber' | 'light' | 'emerald';
}): React.ReactNode {
  return (
    <SpeakButton
      text={options.text}
      testId={options.testId}
      variant={options.variant ?? 'icon'}
      label={options.label ?? '聽發音'}
      tone={options.tone ?? 'indigo'}
    />
  );
}
