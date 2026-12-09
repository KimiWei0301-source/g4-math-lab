import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SpeakButton } from '../../src/components/SpeakButton';
import { EnglishSpeechSpeedToggle } from '../../src/units/english-shared/EnglishSpeechSpeedToggle';
import {
  containsChineseChars,
  DEFAULT_ENGLISH_RATE,
  ENGLISH_SPEECH_RATES,
  ENGLISH_SPEECH_SPEED_STORAGE_KEY,
  getActiveEnglishUtteranceForTests,
  getEnglishSpeechRate,
  getEnglishSpeechSpeed,
  getLockedEnglishVoice,
  isEnglishSpeechSupported,
  resetEnglishSpeechStateForTests,
  selectPreferredEnglishVoice,
  setEnglishSpeechSpeed,
  speakEnglish,
  SPEECH_CANCEL_BUFFER_MS,
  stopEnglishSpeech,
  toggleEnglishSpeechSpeed,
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

function makeVoice(
  name: string,
  lang: string,
  localService: boolean = true,
  isDefault: boolean = false
): SpeechSynthesisVoice {
  return {
    name,
    lang,
    localService,
    default: isDefault,
    voiceURI: `${name}-${lang}`,
  } as SpeechSynthesisVoice;
}

describe('englishSpeech、SpeakButton 與 EnglishSpeechSpeedToggle（穩速優化與手動發音守門）', () => {
  const originalSynth = window.speechSynthesis;
  const originalUtterance = globalThis.SpeechSynthesisUtterance;

  beforeEach(() => {
    window.localStorage.removeItem(ENGLISH_SPEECH_SPEED_STORAGE_KEY);
    resetEnglishSpeechStateForTests();
  });

  afterEach(() => {
    resetEnglishSpeechStateForTests();
    vi.useRealTimers();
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

  function installMockSpeech(initialVoices?: SpeechSynthesisVoice[]) {
    let currentVoices = initialVoices ?? [
      makeVoice('Chinese Voice', 'zh-TW', true),
      makeVoice('Albert', 'en-US', true),
      makeVoice('Samantha', 'en-US', true),
    ];
    const listeners = new Map<string, Set<() => void>>();

    const speak = vi.fn();
    const cancel = vi.fn();
    const resume = vi.fn();
    const getVoices = vi.fn(() => currentVoices);
    const addEventListener = vi.fn((event: string, cb: () => void) => {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(cb);
    });
    const removeEventListener = vi.fn((event: string, cb: () => void) => {
      listeners.get(event)?.delete(cb);
    });

    const mockSynth = {
      speak,
      cancel,
      resume,
      paused: false,
      getVoices,
      addEventListener,
      removeEventListener,
    };

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: mockSynth,
    });
    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      configurable: true,
      writable: true,
      value: MockUtterance,
    });

    return {
      speak,
      cancel,
      resume,
      getVoices,
      addEventListener,
      mockSynth,
      setVoicesAndFireChanged(nextVoices: SpeechSynthesisVoice[]) {
        currentVoices = nextVoices;
        listeners.get('voiceschanged')?.forEach((cb) => cb());
      },
    };
  }

  it('不支援語音引擎時優雅降級回傳 false，絕不拋出錯誤', () => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    expect(isEnglishSpeechSupported()).toBe(false);
    expect(getLockedEnglishVoice()).toBeNull();
    expect(() => speakEnglish('kite')).not.toThrow();
    expect(speakEnglish('kite')).toBe(false);
    expect(() => stopEnglishSpeech()).not.toThrow();
  });

  it('selectPreferredEnglishVoice 優先鎖定本地自然 en-US 語音、支援 en_US 正規化並排除音效語音', () => {
    const picked1 = selectPreferredEnglishVoice([
      makeVoice('Meijia', 'zh-TW', true),
      makeVoice('Albert', 'en-US', true),
      makeVoice('Bad News', 'en-US', true),
      makeVoice('Google US English', 'en-US', false),
      makeVoice('Samantha', 'en-US', true),
    ]);
    expect(picked1?.name).toBe('Samantha');

    const picked2 = selectPreferredEnglishVoice([
      makeVoice('Zarvox', 'en-US', true),
      makeVoice('Microsoft Aria Online (Natural)', 'en-US', false),
    ]);
    expect(picked2?.name).toContain('Microsoft Aria');

    const pickedAndroid = selectPreferredEnglishVoice([
      makeVoice('Ava', 'en_US', true),
      makeVoice('Daniel', 'en_GB', true),
    ]);
    expect(pickedAndroid?.name).toBe('Ava');
  });

  it('監聽 voiceschanged 並鎖定單一高品質語音，不於同級或較低級語音間中途跳換', () => {
    vi.useFakeTimers();
    const env = installMockSpeech([makeVoice('Generic EN', 'en-US', false)]);

    // 首次發音先鎖定 Generic EN
    speakEnglish('book');
    vi.advanceTimersByTime(SPEECH_CANCEL_BUFFER_MS);
    expect((env.speak.mock.calls[0][0] as MockUtterance).voice?.name).toBe('Generic EN');
    expect(env.addEventListener).toHaveBeenCalledWith('voiceschanged', expect.any(Function));

    // voiceschanged 載入高品質本地 Samantha -> 升級鎖定為 Samantha
    env.setVoicesAndFireChanged([
      makeVoice('Generic EN', 'en-US', false),
      makeVoice('Samantha', 'en-US', true),
      makeVoice('Google US English', 'en-US', false),
    ]);
    expect(getLockedEnglishVoice()?.name).toBe('Samantha');

    // 後續清單只出現次順位語音 -> 維持鎖定的 Samantha 不跳換
    env.setVoicesAndFireChanged([makeVoice('Google US English', 'en-US', false)]);
    expect(getLockedEnglishVoice()?.name).toBe('Samantha');

    speakEnglish('eraser');
    vi.advanceTimersByTime(SPEECH_CANCEL_BUFFER_MS);
    expect((env.speak.mock.calls[1][0] as MockUtterance).voice?.name).toBe('Samantha');
  });

  it('cancel() 後緩衝 50ms 再 speak()、保留 activeUtterance 防 GC，且連點或 stop 會取消舊排程', () => {
    vi.useFakeTimers();
    const { speak, cancel } = installMockSpeech();
    expect(DEFAULT_ENGLISH_RATE).toBe(0.9);
    expect(ENGLISH_SPEECH_RATES).toEqual({ normal: 0.9, slow: 0.65 });

    const ok = speakEnglish('Is this your eraser?');
    expect(ok).toBe(true);
    expect(cancel).toHaveBeenCalledTimes(1);
    // 尚未滿 50ms 緩衝，尚未呼叫 speak
    expect(speak).toHaveBeenCalledTimes(0);

    // 連點第二句 -> 取消第一句待播計時器
    speakEnglish("Where's the book?");
    expect(cancel).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(SPEECH_CANCEL_BUFFER_MS);
    expect(speak).toHaveBeenCalledTimes(1);

    const utter = speak.mock.calls[0][0] as MockUtterance;
    expect(utter.text).toBe("Where's the book?");
    expect(utter.lang).toBe('en-US');
    expect(utter.rate).toBe(0.9);
    expect(utter.voice?.name).toBe('Samantha');

    // 播放中保留 activeUtterance 參考；onend 後自動釋放
    expect(getActiveEnglishUtteranceForTests()).toBe(utter);
    utter.onend?.();
    expect(getActiveEnglishUtteranceForTests()).toBeNull();

    // 緩衝期間呼叫 stopEnglishSpeech -> 不再觸發 speak
    speakEnglish('ruler');
    stopEnglishSpeech();
    vi.advanceTimersByTime(SPEECH_CANCEL_BUFFER_MS + 20);
    expect(speak).toHaveBeenCalledTimes(1);
  });

  it('雙檔語速（normal 0.90 / slow 0.65）切換並持久化於 localStorage', () => {
    vi.useFakeTimers();
    const { speak } = installMockSpeech();

    expect(getEnglishSpeechSpeed()).toBe('normal');
    expect(getEnglishSpeechRate()).toBe(0.9);

    setEnglishSpeechSpeed('slow');
    expect(getEnglishSpeechSpeed()).toBe('slow');
    expect(getEnglishSpeechRate()).toBe(0.65);
    expect(window.localStorage.getItem(ENGLISH_SPEECH_SPEED_STORAGE_KEY)).toBe('slow');

    // 模擬重新載入（清除記憶體快取後仍可自 localStorage 還原 slow）
    resetEnglishSpeechStateForTests();
    expect(getEnglishSpeechSpeed()).toBe('slow');

    speakEnglish("It's under the desk.");
    vi.advanceTimersByTime(SPEECH_CANCEL_BUFFER_MS);
    expect((speak.mock.calls[0][0] as MockUtterance).rate).toBe(0.65);

    expect(toggleEnglishSpeechSpeed()).toBe('normal');
    expect(window.localStorage.getItem(ENGLISH_SPEECH_SPEED_STORAGE_KEY)).toBe('normal');
  });

  it('嚴格拒絕空字串與任何包含中文字元（CJK）的內容', () => {
    vi.useFakeTimers();
    const { speak } = installMockSpeech();
    expect(containsChineseChars('請聽發音')).toBe(true);
    expect(containsChineseChars('an eraser')).toBe(false);

    expect(speakEnglish('')).toBe(false);
    expect(speakEnglish('   ')).toBe(false);
    expect(speakEnglish('這是橡皮擦')).toBe(false);
    expect(speakEnglish('an eraser 橡皮擦')).toBe(false);
    vi.advanceTimersByTime(100);
    expect(speak).not.toHaveBeenCalled();
  });

  it('SpeakButton 掛載零自動播放、手動點擊依即時語速檔位發音、慢速保護計時為 7000ms，且不含 title Tooltip', () => {
    vi.useFakeTimers();
    const { speak } = installMockSpeech();

    render(
      <div>
        <EnglishSpeechSpeedToggle variant="compact" />
        <SpeakButton
          text="Yes, it is."
          variant="pill"
          label="聽發音"
          testId="test-speak-btn"
        />
      </div>
    );

    const toggleBtn = screen.getByTestId('english-speech-speed-toggle');
    const btn = screen.getByTestId('test-speak-btn');
    expect(toggleBtn).not.toHaveAttribute('title');
    expect(btn).not.toHaveAttribute('title');
    expect(toggleBtn).toHaveAttribute('data-speed', 'normal');
    expect(speak).toHaveBeenCalledTimes(0);

    // 切換為慢速時絕不自動播放
    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('data-speed', 'slow');
    expect(toggleBtn).toHaveTextContent('慢速');
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(speak).toHaveBeenCalledTimes(0);

    // 手動點擊小喇叭後才觸發 1 次 en-US 慢速（0.65）發音
    fireEvent.click(btn);
    act(() => {
      vi.advanceTimersByTime(SPEECH_CANCEL_BUFFER_MS);
    });
    expect(speak).toHaveBeenCalledTimes(1);
    const utter = speak.mock.calls[0][0] as MockUtterance;
    expect(utter.lang).toBe('en-US');
    expect(utter.text).toBe('Yes, it is.');
    expect(utter.rate).toBe(0.65);

    // 若瀏覽器未觸發 onend：5500ms 時仍維持 speaking，滿 7000ms 才恢復 idle
    act(() => {
      vi.advanceTimersByTime(5500);
    });
    expect(btn).toHaveAttribute('data-speech-status', 'speaking');
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(btn).toHaveAttribute('data-speech-status', 'idle');
  });

  it('EnglishSpeechSpeedToggle segmented 模式可雙鍵切換並同步持久化，且無自動播放', () => {
    const { speak } = installMockSpeech();
    render(<EnglishSpeechSpeedToggle variant="segmented" tone="cyan" />);

    const group = screen.getByTestId('english-speech-speed-toggle');
    const normalBtn = screen.getByTestId('english-speech-speed-normal');
    const slowBtn = screen.getByTestId('english-speech-speed-slow');
    expect(group).toHaveAttribute('data-speed', 'normal');
    expect(normalBtn).toHaveAttribute('aria-pressed', 'true');
    expect(slowBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(slowBtn);
    expect(group).toHaveAttribute('data-speed', 'slow');
    expect(slowBtn).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem(ENGLISH_SPEECH_SPEED_STORAGE_KEY)).toBe('slow');
    expect(speak).not.toHaveBeenCalled();

    fireEvent.click(normalBtn);
    expect(group).toHaveAttribute('data-speed', 'normal');
    expect(window.localStorage.getItem(ENGLISH_SPEECH_SPEED_STORAGE_KEY)).toBe('normal');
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
