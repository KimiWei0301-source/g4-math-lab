/**
 * 全站唯一授權之英語科手動發音工具（Opt-in Manual Pronunciation）
 *
 * 嚴格遵守 design_principles.md 第 2 節：
 * 1. 僅供英語科（src/units/english-* 與 src/components/SpeakButton.tsx）於使用者手動點擊時呼叫。
 * 2. 強制鎖定 lang = 'en-US'（預設語速 0.88），拒絕包含中文字元（CJK）之字串，嚴格維持中文零 TTS。
 * 3. 嚴禁於 useEffect 或元件掛載時自動播放。
 * 4. 不支援語音引擎之環境（如無頭瀏覽器、舊裝置、jsdom）優雅降級回傳 false，絕不拋出錯誤。
 */

export const ENGLISH_SPEECH_LANG = 'en-US' as const;
export const DEFAULT_ENGLISH_RATE = 0.88;

const CJK_PATTERN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;

export interface SpeakEnglishOptions {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

/** 檢查字串是否含中文字元（若含中文則強制拒讀） */
export function containsChineseChars(text: string): boolean {
  return CJK_PATTERN.test(text);
}

/** 偵測目前瀏覽器環境是否支援英文發音引擎 */
export function isEnglishSpeechSupported(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.speechSynthesis?.speak === 'function' &&
      typeof SpeechSynthesisUtterance !== 'undefined'
    );
  } catch {
    return false;
  }
}

/** 立即停止任何殘留之英文發音（用於切題或元件卸載清理，絕不觸發播放） */
export function stopEnglishSpeech(): void {
  try {
    if (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.speechSynthesis?.cancel === 'function'
    ) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // 靜默降級
  }
}

/**
 * 手動觸發英文單字、Phonics 例字或英文短句發音（en-US）。
 * @returns 是否成功送出播放要求；若含中文、為空或裝置不支援則安全回傳 false。
 */
export function speakEnglish(text: string, opts: SpeakEnglishOptions = {}): boolean {
  const cleaned = text.trim();
  if (!cleaned || containsChineseChars(cleaned)) {
    return false;
  }
  if (!isEnglishSpeechSupported()) {
    opts.onEnd?.();
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    if (typeof synth.cancel === 'function') {
      synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'en-US';
    const rawRate = opts.rate ?? DEFAULT_ENGLISH_RATE;
    utterance.rate = Math.max(0.6, Math.min(1.2, rawRate));
    utterance.pitch = 1;

    if (typeof synth.getVoices === 'function') {
      const voices = synth.getVoices();
      const preferred =
        voices.find((v) => v.lang.toLowerCase() === 'en-us') ??
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (preferred) {
        utterance.voice = preferred;
      }
    }

    utterance.onstart = () => opts.onStart?.();
    utterance.onend = () => opts.onEnd?.();
    utterance.onerror = () => opts.onEnd?.();

    synth.speak(utterance);
    return true;
  } catch {
    opts.onEnd?.();
    return false;
  }
}
