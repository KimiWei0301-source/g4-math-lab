import React, { useEffect } from 'react';
import { SpeakButton } from '../../components/SpeakButton';
import { stopEnglishSpeech } from '../../utils/englishSpeech';
import { EnglishSpeechSpeedToggle } from './EnglishSpeechSpeedToggle';

export interface EnglishMockExamHeaderAudioProps {
  tone?: 'indigo' | 'cyan';
}

/**
 * 期末模擬考「英語科專屬」頂部語速控制轉接器：
 * - 嚴格隔離於 src/units/english-shared/ 既有白名單內，維持 src/components/mock-exam/ 全模組零語音匯入
 * - 僅於元件卸載時停止殘留朗讀，嚴禁任何自動播放
 */
export const EnglishMockExamHeaderAudio: React.FC<EnglishMockExamHeaderAudioProps> = ({
  tone = 'indigo',
}) => {
  useEffect(() => {
    return () => {
      stopEnglishSpeech();
    };
  }, []);

  return <EnglishSpeechSpeedToggle variant="compact" tone={tone} />;
};

export function renderEnglishMockExamHeaderAudio(theme: string): React.ReactNode {
  return <EnglishMockExamHeaderAudio tone={theme === 'cyan' ? 'cyan' : 'indigo'} />;
}

export function renderEnglishMockExamSpeakSlot(options: {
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
