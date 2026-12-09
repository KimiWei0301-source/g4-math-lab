/**
 * 全站唯一授權之英語科手動發音工具（Opt-in Manual Pronunciation）
 *
 * 嚴格遵守 design_principles.md 第 2 節：
 * 1. 僅供英語科（src/units/english-* 與 src/components/SpeakButton.tsx）於使用者手動點擊時呼叫。
 * 2. 強制鎖定 lang = 'en-US'，拒絕包含中文字元（CJK）之字串，嚴格維持中文零 TTS。
 * 3. 嚴禁於 useEffect 或元件掛載時自動播放。
 * 4. 不支援語音引擎之環境（如無頭瀏覽器、舊裝置、jsdom）優雅降級回傳 false，絕不拋出錯誤。
 * 5. 穩速優化：監聽 voiceschanged 並鎖定單一高品質本地 en-US 語音、cancel() 後緩衝 50ms 再 speak()、
 *    保留 activeUtterance 參考避免瀏覽器提早 GC 截斷，並提供標準（0.90）／慢速（0.65）雙檔持久化語速。
 */

export const ENGLISH_SPEECH_LANG = 'en-US' as const;

export type EnglishSpeechSpeed = 'normal' | 'slow';

export const ENGLISH_SPEECH_SPEED_STORAGE_KEY = 'g4_math_lab_english_speech_speed_v1' as const;

export const ENGLISH_SPEECH_RATES: Record<EnglishSpeechSpeed, number> = {
  normal: 0.9,
  slow: 0.65,
};

export const DEFAULT_ENGLISH_SPEED: EnglishSpeechSpeed = 'normal';
export const DEFAULT_ENGLISH_RATE = ENGLISH_SPEECH_RATES.normal;
export const SPEECH_CANCEL_BUFFER_MS = 50;

const CJK_PATTERN = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;

/** 高品質自然 en-US 語音名稱優先表（越前面優先度越高） */
const PREFERRED_EN_US_VOICE_NAMES: readonly string[] = [
  'samantha',
  'ava',
  'allison',
  'zoe',
  'nicky',
  'alex',
  'aaron',
  'susan',
  'microsoft aria',
  'microsoft jenny',
  'microsoft guy',
  'microsoft zira',
  'microsoft david',
  'google us english',
];

/** macOS / 系統戲劇與特殊音效語音黑名單（易導致語速忽快忽慢或怪腔調） */
const NOVELTY_VOICE_NAMES: readonly string[] = [
  'albert',
  'bad news',
  'bahh',
  'bells',
  'boing',
  'bubbles',
  'cellos',
  'eddy',
  'flo',
  'fred',
  'good news',
  'grandma',
  'grandpa',
  'jester',
  'junior',
  'kathy',
  'organ',
  'ralph',
  'reed',
  'rocko',
  'sandy',
  'shelley',
  'superstar',
  'trinoids',
  'whisper',
  'wobble',
  'zarvox',
];

export interface SpeakEnglishOptions {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

type SpeedListener = () => void;

let cachedSpeed: EnglishSpeechSpeed | null = null;
const speedListeners = new Set<SpeedListener>();

let boundSynth: SpeechSynthesis | null = null;
let voicesChangedHandler: (() => void) | null = null;
let lockedVoice: SpeechSynthesisVoice | null = null;
let lockedVoiceScore = -1;

let pendingSpeakTimer: number | null = null;
let pendingToken = 0;
let activeUtterance: SpeechSynthesisUtterance | null = null;

function normalizeLang(lang: string | undefined): string {
  return (lang ?? '').trim().replace(/_/g, '-').toLowerCase();
}

function isNoveltyVoice(nameLower: string): boolean {
  return NOVELTY_VOICE_NAMES.some((bad) => nameLower.includes(bad));
}

function scoreEnglishVoice(voice: SpeechSynthesisVoice): number {
  const lang = normalizeLang(voice.lang);
  if (!lang.startsWith('en')) return -1;

  const isEnUs = lang === 'en-us';
  const isLocal = voice.localService === true;
  const nameLower = (voice.name ?? '').trim().toLowerCase();
  const novelty = isNoveltyVoice(nameLower);

  let score = isEnUs ? 1000 : 200;
  if (isLocal) {
    score += 300;
  }
  if (novelty) {
    score -= 900;
  }

  if (isEnUs && !novelty) {
    const prefIdx = PREFERRED_EN_US_VOICE_NAMES.findIndex((p) => nameLower.includes(p));
    if (prefIdx >= 0) {
      // 保留明顯階差，且讓同名增強版（Enhanced / Premium / Natural）略勝基礎版
      score += 2000 + (PREFERRED_EN_US_VOICE_NAMES.length - prefIdx) * 20;
      if (
        nameLower.includes('premium') ||
        nameLower.includes('enhanced') ||
        nameLower.includes('natural')
      ) {
        score += 5;
      }
    }
  }

  if (voice.default && isEnUs && !novelty) {
    score += 2;
  }

  return score;
}

/** 從瀏覽器語音清單選出最穩定、最自然的 en-US 語音（純函式，便於單元測試） */
export function selectPreferredEnglishVoice(
  voices: readonly SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const voice of voices) {
    const sc = scoreEnglishVoice(voice);
    if (sc > bestScore) {
      bestScore = sc;
      bestVoice = voice;
    }
  }
  return bestVoice;
}

function detachVoicesChangedListener(): void {
  if (boundSynth && voicesChangedHandler) {
    try {
      if (typeof boundSynth.removeEventListener === 'function') {
        boundSynth.removeEventListener('voiceschanged', voicesChangedHandler);
      } else if (boundSynth.onvoiceschanged === voicesChangedHandler) {
        boundSynth.onvoiceschanged = null;
      }
    } catch {
      // 靜默降級
    }
  }
  boundSynth = null;
  voicesChangedHandler = null;
}

function refreshLockedVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
  if (typeof synth.getVoices !== 'function') return lockedVoice;
  const voices = synth.getVoices();
  if (!voices || voices.length === 0) return lockedVoice;

  const candidate = selectPreferredEnglishVoice(voices);
  if (!candidate) return lockedVoice;

  const candidateScore = scoreEnglishVoice(candidate);
  // 若尚未鎖定，或非同步載入後出現嚴格更高優先級的語音才更新，絕不於同級間反覆跳換
  if (!lockedVoice || candidateScore > lockedVoiceScore) {
    lockedVoice = candidate;
    lockedVoiceScore = candidateScore;
  }
  return lockedVoice;
}

function ensureVoiceLockInitialized(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
  if (boundSynth !== synth) {
    detachVoicesChangedListener();
    lockedVoice = null;
    lockedVoiceScore = -1;
    boundSynth = synth;
    voicesChangedHandler = () => {
      if (boundSynth === synth) {
        refreshLockedVoice(synth);
      }
    };
    try {
      if (typeof synth.addEventListener === 'function') {
        synth.addEventListener('voiceschanged', voicesChangedHandler);
      } else if ('onvoiceschanged' in synth) {
        synth.onvoiceschanged = voicesChangedHandler;
      }
    } catch {
      // 靜默降級
    }
  }
  return refreshLockedVoice(synth);
}

/** 取得目前已鎖定之 en-US 語音（若環境不支援或尚未載入則回傳 null） */
export function getLockedEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isEnglishSpeechSupported()) return null;
  try {
    return ensureVoiceLockInitialized(window.speechSynthesis);
  } catch {
    return null;
  }
}

/** 讀取已儲存的英語朗讀語速檔位（預設 normal = 0.90） */
export function getEnglishSpeechSpeed(): EnglishSpeechSpeed {
  if (cachedSpeed !== null) return cachedSpeed;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(ENGLISH_SPEECH_SPEED_STORAGE_KEY);
      if (saved === 'normal' || saved === 'slow') {
        cachedSpeed = saved;
        return saved;
      }
    }
  } catch {
    // 無痕或禁用 localStorage 時靜默降級
  }
  cachedSpeed = DEFAULT_ENGLISH_SPEED;
  return cachedSpeed;
}

/** 設定並持久化英語朗讀語速檔位（normal = 0.90 / slow = 0.65，不觸發自動播放） */
export function setEnglishSpeechSpeed(speed: EnglishSpeechSpeed): void {
  if (speed !== 'normal' && speed !== 'slow') return;
  const prev = getEnglishSpeechSpeed();
  cachedSpeed = speed;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(ENGLISH_SPEECH_SPEED_STORAGE_KEY, speed);
    }
  } catch {
    // 靜默降級
  }
  if (prev !== speed) {
    for (const listener of speedListeners) {
      listener();
    }
  }
}

/** 在標準（0.90）與慢速（0.65）之間切換並回傳新檔位 */
export function toggleEnglishSpeechSpeed(): EnglishSpeechSpeed {
  const next: EnglishSpeechSpeed = getEnglishSpeechSpeed() === 'normal' ? 'slow' : 'normal';
  setEnglishSpeechSpeed(next);
  return next;
}

/** 取得目前或指定檔位對應之數值語速 */
export function getEnglishSpeechRate(speed?: EnglishSpeechSpeed): number {
  return ENGLISH_SPEECH_RATES[speed ?? getEnglishSpeechSpeed()];
}

/** 訂閱語速檔位變更（供 React useSyncExternalStore 使用） */
export function subscribeEnglishSpeechSpeed(listener: SpeedListener): () => void {
  speedListeners.add(listener);
  return () => {
    speedListeners.delete(listener);
  };
}

/** 僅供單元測試檢查與重置模組內部快取、計時器與語音鎖定狀態 */
export function getActiveEnglishUtteranceForTests(): SpeechSynthesisUtterance | null {
  return activeUtterance;
}

/** 僅供單元測試重置模組狀態 */
export function resetEnglishSpeechStateForTests(): void {
  if (pendingSpeakTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingSpeakTimer);
  }
  pendingSpeakTimer = null;
  pendingToken += 1;
  activeUtterance = null;
  detachVoicesChangedListener();
  lockedVoice = null;
  lockedVoiceScore = -1;
  cachedSpeed = null;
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

/** 立即停止任何待播與播放中之英文發音（用於切題或元件卸載清理，絕不觸發播放） */
export function stopEnglishSpeech(): void {
  if (pendingSpeakTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
  }
  pendingToken += 1;
  activeUtterance = null;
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
 * - 呼叫前先 cancel() 並緩衝 50ms 再 speak()，避免瀏覽器佇列殘留造成忽快忽慢或吞音。
 * - 保留 activeUtterance 參考直到 onend / onerror / stopEnglishSpeech，避免 GC 提早回收截斷。
 * @returns 是否成功排程播放要求；若含中文、為空或裝置不支援則安全回傳 false。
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
    ensureVoiceLockInitialized(synth);

    if (pendingSpeakTimer !== null) {
      window.clearTimeout(pendingSpeakTimer);
      pendingSpeakTimer = null;
    }
    const token = ++pendingToken;
    activeUtterance = null;

    if (typeof synth.cancel === 'function') {
      synth.cancel();
    }

    const rawRate = opts.rate ?? getEnglishSpeechRate();
    const clampedRate = Math.max(0.6, Math.min(1.2, rawRate));

    pendingSpeakTimer = window.setTimeout(() => {
      pendingSpeakTimer = null;
      if (token !== pendingToken) return;
      if (!isEnglishSpeechSupported()) {
        opts.onEnd?.();
        return;
      }

      try {
        const liveSynth = window.speechSynthesis;
        const utterance = new SpeechSynthesisUtterance(cleaned);
        utterance.lang = 'en-US';
        utterance.rate = clampedRate;
        utterance.pitch = 1;

        const chosenVoice = ensureVoiceLockInitialized(liveSynth);
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }

        utterance.onstart = () => {
          if (token === pendingToken) {
            opts.onStart?.();
          }
        };
        const handleFinish = () => {
          if (activeUtterance === utterance) {
            activeUtterance = null;
          }
          if (token === pendingToken) {
            opts.onEnd?.();
          }
        };
        utterance.onend = handleFinish;
        utterance.onerror = handleFinish;

        // 保留強參考直到播完或取消，防止 Chromium / Safari 提早 GC 回收造成句尾截斷
        activeUtterance = utterance;

        if (liveSynth.paused && typeof liveSynth.resume === 'function') {
          liveSynth.resume();
        }
        liveSynth.speak(utterance);
      } catch {
        activeUtterance = null;
        if (token === pendingToken) {
          opts.onEnd?.();
        }
      }
    }, SPEECH_CANCEL_BUFFER_MS);

    return true;
  } catch {
    activeUtterance = null;
    opts.onEnd?.();
    return false;
  }
}
