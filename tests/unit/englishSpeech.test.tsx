import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SpeakButton } from '../../src/components/SpeakButton';
import {
  containsChineseChars,
  DEFAULT_ENGLISH_RATE,
  isEnglishSpeechSupported,
  speakEnglish,
  stopEnglishSpeech,
} from '../../src/utils/englishSpeech';

class MockUtterance {
  text: string;
  lang = '';
  rate = 1;
  pitch = 1;
  voice: SpeechSynthesisVoice | null = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

describe('englishSpeech 與 SpeakButton（英語科手動小喇叭政策驗證）', () => {
  const originalSynth = window.speechSynthesis;
  const originalUtterance = globalThis.SpeechSynthesisUtterance;

  afterEach(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: originalSynth,
    });
    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      configurable: true,
      writable: true,
      value: originalUtterance,
    });
    vi.restoreAllMocks();
  });

  function installMockSpeech() {
    const speak = vi.fn();
    const cancel = vi.fn();
    const getVoices = vi.fn(() => [
      { lang: 'zh-TW', name: 'Chinese Voice' } as SpeechSynthesisVoice,
      { lang: 'en-US', name: 'English US Voice' } as SpeechSynthesisVoice,
    ]);

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: { speak, cancel, getVoices },
    });
    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      configurable: true,
      writable: true,
      value: MockUtterance,
    });

    return { speak, cancel, getVoices };
  }

  it('不支援語音引擎時優雅降級回傳 false，絕不拋出錯誤', () => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    expect(isEnglishSpeechSupported()).toBe(false);
    expect(() => speakEnglish('kite')).not.toThrow();
    expect(speakEnglish('kite')).toBe(false);
    expect(() => stopEnglishSpeech()).not.toThrow();
  });

  it('強制鎖定 lang = en-US、預設語速 0.88，並先 cancel 避免疊音', () => {
    const { speak, cancel } = installMockSpeech();
    expect(isEnglishSpeechSupported()).toBe(true);

    const ok = speakEnglish('Is this your eraser?');
    expect(ok).toBe(true);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledTimes(1);

    const utter = speak.mock.calls[0][0] as MockUtterance;
    expect(utter.text).toBe('Is this your eraser?');
    expect(utter.lang).toBe('en-US');
    expect(utter.rate).toBe(DEFAULT_ENGLISH_RATE);
    expect(utter.voice?.lang).toBe('en-US');
  });

  it('嚴格拒絕空字串與任何包含中文字元（CJK）的內容', () => {
    const { speak } = installMockSpeech();
    expect(containsChineseChars('請聽發音')).toBe(true);
    expect(containsChineseChars('an eraser')).toBe(false);

    expect(speakEnglish('')).toBe(false);
    expect(speakEnglish('   ')).toBe(false);
    expect(speakEnglish('這是橡皮擦')).toBe(false);
    expect(speakEnglish('an eraser 橡皮擦')).toBe(false);
    expect(speak).not.toHaveBeenCalled();
  });

  it('SpeakButton 掛載時絕不自動播放，唯有使用者手動點擊才發音，且不含 title Tooltip', () => {
    const { speak } = installMockSpeech();

    render(
      <SpeakButton
        text="Yes, it is."
        variant="pill"
        label="聽發音"
        testId="test-speak-btn"
      />
    );

    const btn = screen.getByTestId('test-speak-btn');
    expect(btn).not.toHaveAttribute('title');
    // 掛載完成時呼叫次數必須嚴格為 0（零自動播放！）
    expect(speak).toHaveBeenCalledTimes(0);

    // 手動點擊後才觸發 1 次 en-US 發音
    fireEvent.click(btn);
    expect(speak).toHaveBeenCalledTimes(1);
    const utter = speak.mock.calls[0][0] as MockUtterance;
    expect(utter.lang).toBe('en-US');
    expect(utter.text).toBe('Yes, it is.');
  });

  it('SpeakButton 在無語音引擎環境點擊不報錯，並切換為無害提示狀態', () => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: undefined,
    });

    render(<SpeakButton text="book" variant="pill" testId="unsupported-speak-btn" />);
    const btn = screen.getByTestId('unsupported-speak-btn');
    expect(() => fireEvent.click(btn)).not.toThrow();
    expect(btn).toHaveAttribute('data-speech-status', 'unsupported');
    expect(btn).toHaveTextContent('無語音・看字拼讀');
  });
});
