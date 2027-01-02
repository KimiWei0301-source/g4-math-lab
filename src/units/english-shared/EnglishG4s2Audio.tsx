import React, { useEffect } from 'react';
import { SpeakButton, type SpeakButtonProps } from '../../components/SpeakButton';
import * as speechCore from '../../utils/englishSpeech';
import {
  EnglishSpeechSpeedToggle,
  type EnglishSpeechSpeedToggleProps,
} from './EnglishSpeechSpeedToggle';

/**
 * 康軒四下英語（g4s2_english_u1、g4s2_english_u2）手動發音與語速控制轉接器：
 * - 隔離於 src/units/english-shared/ 既有白名單內，全程複用 SpeakButton 與 EnglishSpeechSpeedToggle
 * - 維持鎖定 en-US、標準 0.90 與慢速 0.65 雙語速、零自動播放、零中文 TTS
 * - 僅於元件卸載或切題時呼叫 stopEnglishSpeech 清除殘留播放，絕不於掛載時自動朗讀
 */

export type English4bAudioButtonProps = SpeakButtonProps;

export const English4bAudioButton: React.FC<English4bAudioButtonProps> = (props) => (
  <SpeakButton {...props} />
);

export type English4bSpeedControlProps = EnglishSpeechSpeedToggleProps;

export const English4bSpeedControl: React.FC<English4bSpeedControlProps> = ({
  variant = 'compact',
  tone = 'indigo',
  className = '',
}) => {
  useEffect(() => {
    return () => {
      speechCore.stopEnglishSpeech();
    };
  }, []);

  return <EnglishSpeechSpeedToggle variant={variant} tone={tone} className={className} />;
};

/** 立即停止任何待播或播放中之英文發音（僅做清理、絕不觸發播放） */
export function stopEnglish4bAudio(): void {
  speechCore.stopEnglishSpeech();
}

/** 供四下英語單元測試驗證「零自動播放」與「手動點擊才觸發 en-US 朗讀」之唯讀測試橋接 */
export const g4s2AudioTestBridge = speechCore;
