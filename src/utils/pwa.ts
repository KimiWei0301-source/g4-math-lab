/**
 * PWA 離線快取與安裝狀態管理工具（純瀏覽器環境安全，Vitest 與開發模式零副作用）
 *
 * - 僅於瀏覽器支援 `'serviceWorker' in navigator` 且 `import.meta.env.PROD` 註冊 `./sw.js`
 * - 監聽 `online` / `offline`、`beforeinstallprompt` 與 `appinstalled` 事件
 * - 偵測 iPad / iOS Safari 非 standalone 模式，提供白話「加入主畫面」引導依據
 */

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt: () => Promise<void>;
}

export type ServiceWorkerStatus = 'unsupported' | 'dev' | 'registering' | 'ready' | 'error';

export interface PwaStateSnapshot {
  isOnline: boolean;
  swStatus: ServiceWorkerStatus;
  canInstall: boolean;
  isStandalone: boolean;
  isIosSafari: boolean;
}

type PwaListener = () => void;

const listeners = new Set<PwaListener>();
let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
let listenersBound = false;
let swRegistrationStarted = false;

function detectOnline(): boolean {
  if (typeof navigator === 'undefined') return true;
  return navigator.onLine !== false;
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
      return true;
    }
    const nav = navigator as Navigator & { standalone?: boolean };
    return nav.standalone === true;
  } catch {
    return false;
  }
}

function detectIosSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  try {
    const ua = navigator.userAgent || '';
    const isIosUa = /iPad|iPhone|iPod/.test(ua);
    const isIpadOsDesktopUa =
      navigator.platform === 'MacIntel' && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1;
    if (!isIosUa && !isIpadOsDesktopUa) return false;
    // 排除 iOS 上 Chrome / Firefox / Edge 等非 Safari 殼層（Safari 才有分享鍵加入主畫面）
    const isOtherIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
    return !isOtherIosBrowser;
  } catch {
    return false;
  }
}

function detectInitialSwStatus(): ServiceWorkerStatus {
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return 'unsupported';
  }
  if (!import.meta.env.PROD) {
    return 'dev';
  }
  if (navigator.serviceWorker.controller) {
    return 'ready';
  }
  return 'registering';
}

let snapshot: PwaStateSnapshot = {
  isOnline: detectOnline(),
  swStatus: detectInitialSwStatus(),
  canInstall: false,
  isStandalone: detectStandalone(),
  isIosSafari: detectIosSafari(),
};

function updateSnapshot(patch: Partial<PwaStateSnapshot>): void {
  const next: PwaStateSnapshot = { ...snapshot, ...patch };
  if (
    next.isOnline === snapshot.isOnline &&
    next.swStatus === snapshot.swStatus &&
    next.canInstall === snapshot.canInstall &&
    next.isStandalone === snapshot.isStandalone &&
    next.isIosSafari === snapshot.isIosSafari
  ) {
    return;
  }
  snapshot = next;
  for (const listener of listeners) {
    listener();
  }
}

function ensureWindowListeners(): void {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  window.addEventListener('online', () => {
    updateSnapshot({ isOnline: true });
  });
  window.addEventListener('offline', () => {
    updateSnapshot({ isOnline: false });
  });
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event as BeforeInstallPromptEvent;
    updateSnapshot({ canInstall: true });
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateSnapshot({ canInstall: false, isStandalone: true });
  });
}

/** 訂閱 PWA 連線、離線快取與安裝狀態（相容 React useSyncExternalStore） */
export function subscribePwaState(listener: PwaListener): () => void {
  ensureWindowListeners();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 取得目前 PWA 狀態快照 */
export function getPwaSnapshot(): PwaStateSnapshot {
  return snapshot;
}

/** 觸發瀏覽器原生安裝 App 提示（僅當 beforeinstallprompt 可用時有效） */
export async function promptPwaInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredInstallPrompt) return 'unavailable';
  const promptEvent = deferredInstallPrompt;
  deferredInstallPrompt = null;
  updateSnapshot({ canInstall: false });
  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') {
      updateSnapshot({ isStandalone: true });
      return 'accepted';
    }
    return 'dismissed';
  } catch {
    return 'unavailable';
  }
}

/**
 * 註冊正式版 Service Worker（僅於瀏覽器且 import.meta.env.PROD 執行，確保 Vitest 與開發模式零干擾）
 */
export function registerAppServiceWorker(): void {
  ensureWindowListeners();

  if (!import.meta.env.PROD) {
    return;
  }
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    updateSnapshot({ swStatus: 'unsupported' });
    return;
  }
  if (swRegistrationStarted) return;
  swRegistrationStarted = true;

  const doRegister = () => {
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .then((registration) => {
        if (registration.active || navigator.serviceWorker.controller) {
          updateSnapshot({ swStatus: 'ready' });
        }
        return navigator.serviceWorker.ready;
      })
      .then(() => {
        updateSnapshot({ swStatus: 'ready' });
      })
      .catch(() => {
        updateSnapshot({ swStatus: 'error' });
      });
  };

  if (document.readyState === 'complete') {
    doRegister();
  } else {
    window.addEventListener('load', doRegister, { once: true });
  }
}
