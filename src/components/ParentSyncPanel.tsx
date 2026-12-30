import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import {
  applySyncPayload,
  exportSyncCode,
  exportSyncJson,
  getCurrentDeviceSyncPreview,
  getSyncUndoBackupMeta,
  inspectSyncInput,
  inspectSyncJson,
  undoLastSyncImport,
  type SyncInspectionResult,
  type SyncMode,
  type SyncPreviewSummary,
  type UndoBackupMeta,
} from '../core/progressSync';
import { getPwaSnapshot, promptPwaInstall, subscribePwaState } from '../utils/pwa';

export interface ParentSyncPanelProps {
  /** 匯入或還原完成後通知外部立即刷新 ProgressContext 與各學期統計 */
  onProgressSynced: () => void;
}

function formatTaiwanTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${y}年${m}月${d}日 ${hh}:${mm}`;
}

function formatBackupFilename(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `g4-math-lab-backup-${y}${m}${d}.json`;
}

/**
 * 家長小筆記「🔄 離線與跨裝置同步」專屬面板：
 * - PWA 離線就緒狀態、離線模式偵測、Chrome／Edge 一鍵安裝與 iPad Safari 加入主畫面引導
 * - 一鍵產生並複製 G4SYNC1 同步碼與下載 .json 備份檔
 * - 貼上同步碼或上傳 .json ➔ 驗證預覽徽章摘要 ➔ 智慧合併（聯集不掉徽章）或完整覆蓋 ➔ 單次還原保險
 */
export const ParentSyncPanel: React.FC<ParentSyncPanelProps> = ({ onProgressSynced }) => {
  const pwa = useSyncExternalStore(subscribePwaState, getPwaSnapshot, getPwaSnapshot);

  const [localPreview, setLocalPreview] = useState<SyncPreviewSummary>(() =>
    getCurrentDeviceSyncPreview()
  );
  const [exportedCode, setExportedCode] = useState<string>('');
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  const [rawInput, setRawInput] = useState<string>('');
  const [inspected, setInspected] = useState<Extract<SyncInspectionResult, { ok: true }> | null>(
    null
  );
  const [importError, setImportError] = useState<string | null>(null);
  const [resultBanner, setResultBanner] = useState<string | null>(null);
  const [undoDoneBanner, setUndoDoneBanner] = useState<string | null>(null);
  const [undoMeta, setUndoMeta] = useState<UndoBackupMeta | null>(() => getSyncUndoBackupMeta());
  const [installNotice, setInstallNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setLocalPreview(getCurrentDeviceSyncPreview());
    setUndoMeta(getSyncUndoBackupMeta());
  }, []);

  const refreshLocalState = () => {
    setLocalPreview(getCurrentDeviceSyncPreview());
    setUndoMeta(getSyncUndoBackupMeta());
  };

  const handleInstallApp = async () => {
    const outcome = await promptPwaInstall();
    if (outcome === 'accepted') {
      setInstallNotice('已加入桌面，之後可直接從桌面圖示全螢幕離線啟動！');
    } else if (outcome === 'dismissed') {
      setInstallNotice('已暫緩安裝，隨時可再回來點選安裝。');
    }
  };

  const handleCopySyncCode = async () => {
    const code = exportSyncCode();
    setExportedCode(code);
    let copied = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
        copied = true;
      }
    } catch {
      copied = false;
    }
    setExportFeedback(
      copied
        ? `已產生並複製同步碼（共 ${code.length} 字元），可直接貼到 LINE 或 AirDrop 傳給另一台裝置！`
        : `已產生同步碼（共 ${code.length} 字元），請直接全選下方文字複製傳給另一台裝置。`
    );
  };

  const handleDownloadJson = () => {
    const jsonText = exportSyncJson();
    try {
      const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = formatBackupFilename();
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setExportFeedback('已下載全學期 .json 備份檔，可透過 AirDrop、雲端硬碟或信箱備份保存。');
    } catch {
      setExportFeedback('目前環境無法直接觸發檔案下載，建議改用「複製同步碼」備份。');
    }
  };

  const handleInspectInput = () => {
    setResultBanner(null);
    setUndoDoneBanner(null);
    const result = inspectSyncInput(rawInput);
    if (!result.ok) {
      setInspected(null);
      setImportError(result.errorMessage);
      return;
    }
    setImportError(null);
    setInspected(result);
  };

  const handleJsonFileSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setResultBanner(null);
    setUndoDoneBanner(null);
    try {
      const text = await file.text();
      setRawInput(text);
      const result = inspectSyncJson(text);
      if (!result.ok) {
        setInspected(null);
        setImportError(result.errorMessage);
        return;
      }
      setImportError(null);
      setInspected(result);
    } catch {
      setInspected(null);
      setImportError('讀取備份檔失敗，請確認檔案完整後重試。');
    }
  };

  const handleApplyImport = (mode: SyncMode) => {
    if (!inspected) return;
    setUndoDoneBanner(null);
    const applied = applySyncPayload(inspected.payload, { mode });
    if (!applied.ok) {
      setImportError(applied.errorMessage);
      return;
    }
    setImportError(null);
    setInspected(null);
    setRawInput('');
    onProgressSynced();
    refreshLocalState();
    setResultBanner(
      mode === 'merge'
        ? `智慧合併完成！已保留雙邊所有已解鎖徽章並更新 ${applied.appliedKeysCount} 項學習紀錄。`
        : `完整覆蓋完成！已以匯入備份取代本機紀錄（更新 ${applied.appliedKeysCount} 項）。`
    );
  };

  const handleUndoImport = () => {
    const undone = undoLastSyncImport();
    if (!undone.ok) {
      setImportError(undone.errorMessage);
      return;
    }
    setImportError(null);
    setResultBanner(null);
    onProgressSynced();
    refreshLocalState();
    setUndoDoneBanner('已成功還原至匯入前的本機進度狀態，畫面徽章已即時復原！');
  };

  const renderPwaStatusPill = () => {
    if (!pwa.isOnline) {
      return (
        <span
          data-testid="pwa-offline-status-badge"
          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-950 border border-amber-300"
        >
          📶 目前為離線模式
        </span>
      );
    }
    if (pwa.swStatus === 'ready') {
      return (
        <span
          data-testid="pwa-offline-status-badge"
          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-950 border border-emerald-300"
        >
          🟢 離線學習已就緒
        </span>
      );
    }
    if (pwa.swStatus === 'registering') {
      return (
        <span
          data-testid="pwa-offline-status-badge"
          className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-sky-100 text-sky-950 border border-sky-300"
        >
          🟢 離線資源背景準備中
        </span>
      );
    }
    return (
      <span
        data-testid="pwa-offline-status-badge"
        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-black bg-slate-100 text-slate-800 border border-slate-300"
      >
        🌐 線上學習模式
      </span>
    );
  };

  return (
    <div data-testid="parent-sync-panel" className="space-y-4">
      {/* 1. PWA 離線 App 狀態與安裝引導 */}
      <section
        aria-label="離線學習與 App 安裝狀態"
        data-testid="parent-pwa-status-card"
        className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-4 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>離線學習 App 狀態</span>
          </h3>
          {renderPwaStatusPill()}
        </div>

        <p className="text-xs font-bold text-slate-700 leading-relaxed">
          已啟用全站資源離線快取，搭高鐵、飛機或無網路環境也能暢玩四上與四下全館互動關卡、繪本、圖鑑、費曼與模擬考。
        </p>

        {pwa.isStandalone ? (
          <div
            data-testid="pwa-standalone-badge"
            className="rounded-xl bg-white border border-emerald-200 px-3 py-2 text-xs font-black text-emerald-900 flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>目前已以全螢幕 App 模式啟動，離線體驗最佳！</span>
          </div>
        ) : pwa.canInstall ? (
          <button
            id="btn-pwa-install"
            data-testid="btn-pwa-install"
            type="button"
            onClick={handleInstallApp}
            className="touch-target w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>📲 安裝到桌面</span>
          </button>
        ) : pwa.isIosSafari ? (
          <div
            data-testid="pwa-ios-guide"
            className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-xs font-extrabold text-amber-950 leading-relaxed"
          >
            點選 Safari 分享鍵 ➔「加入主畫面」即可全螢幕離線使用
          </div>
        ) : (
          <div
            data-testid="pwa-install-guide"
            className="rounded-xl bg-white border border-emerald-200 px-3 py-2 text-xs font-bold text-slate-700 leading-relaxed"
          >
            iPad／iPhone 請用 Safari 點選分享鍵 ➔「加入主畫面」即可全螢幕離線使用；桌機 Chrome／Edge 可由網址列安裝成桌面 App。
          </div>
        )}

        {installNotice && (
          <div
            role="status"
            className="rounded-xl bg-white border border-emerald-300 px-3 py-2 text-xs font-bold text-emerald-900"
          >
            {installNotice}
          </div>
        )}
      </section>

      {/* 2. 匯出本機全學期進度（同步碼 ＋ .json） */}
      <section
        aria-label="匯出跨裝置進度同步碼"
        data-testid="parent-sync-export-card"
        className="rounded-2xl border-2 border-sky-300 bg-sky-50/70 p-4 space-y-3"
      >
        <div className="space-y-1">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-1.5">
            <RefreshCw className="w-4 h-4 text-sky-700 shrink-0" />
            <span>匯出本機進度（免帳號同步）</span>
          </h3>
          <p className="text-xs font-bold text-slate-600 leading-relaxed">
            一次打包四上與四下全部徽章、錯題迷思、圖鑑、費曼與模擬考紀錄（不含抽題暫存），免註冊、不上傳伺服器。
          </p>
        </div>

        {/* 本機全學期即時徽章摘要 */}
        <div
          data-testid="sync-local-summary"
          className="rounded-xl bg-white border border-sky-200 px-3 py-2.5 space-y-1.5"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {localPreview.semesters.map((sem) => (
              <span
                key={sem.semesterId}
                data-testid={`sync-local-badges-${sem.semesterId}`}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-100 text-amber-950 border border-amber-300 tabular-nums-mono"
              >
                {sem.label}：{sem.badgesCount} 枚徽章
              </span>
            ))}
          </div>
          <div className="text-xs font-bold text-slate-600 tabular-nums-mono">
            圖鑑精熟 {localPreview.totalAtlasMastered} 張・費曼教懂 {localPreview.totalFeynmanTaught}{' '}
            題（蓋章 {localPreview.totalFeynmanStamped}）・模擬考 {localPreview.totalMockExamAttempts} 卷
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            id="btn-export-copy-sync-code"
            data-testid="btn-export-copy-sync-code"
            type="button"
            onClick={handleCopySyncCode}
            className="touch-target px-3 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>📋 複製同步碼</span>
          </button>
          <button
            id="btn-export-download-json"
            data-testid="btn-export-download-json"
            type="button"
            onClick={handleDownloadJson}
            className="touch-target px-3 py-2.5 rounded-xl bg-white hover:bg-sky-100 text-sky-900 border-2 border-sky-300 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>💾 下載 .json</span>
          </button>
        </div>

        {exportFeedback && (
          <div
            role="status"
            data-testid="sync-export-feedback"
            className="rounded-xl bg-white border border-sky-300 px-3 py-2 text-xs font-bold text-sky-950 leading-relaxed"
          >
            {exportFeedback}
          </div>
        )}

        {exportedCode && (
          <div className="space-y-1">
            <label
              htmlFor="exported-sync-code-output"
              className="block text-[11px] font-extrabold text-slate-600"
            >
              已產生之同步碼（點選可全選複製）：
            </label>
            <textarea
              id="exported-sync-code-output"
              data-testid="exported-sync-code-output"
              readOnly
              rows={3}
              value={exportedCode}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-xl border border-sky-300 bg-white px-3 py-2 text-[11px] font-mono text-slate-800 break-all resize-none"
            />
          </div>
        )}
      </section>

      {/* 3. 匯入跨裝置進度（貼上同步碼或選擇 .json ➔ 預覽 ➔ 合併／覆蓋 ➔ 單次還原） */}
      <section
        aria-label="匯入跨裝置進度"
        data-testid="parent-sync-import-card"
        className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-4 space-y-3"
      >
        <div className="space-y-1">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
            <span>匯入另一台裝置進度</span>
          </h3>
          <p className="text-xs font-bold text-slate-600 leading-relaxed">
            貼上 G4SYNC1 同步碼或選擇 .json 備份檔，系統會先驗證校驗碼並顯示徽章預覽，確認後才寫入本機。
          </p>
        </div>

        <textarea
          id="sync-code-input"
          data-testid="sync-code-input"
          aria-label="貼上同步碼或 JSON 備份內容"
          rows={3}
          value={rawInput}
          onChange={(e) => {
            setRawInput(e.target.value);
            if (importError) setImportError(null);
            if (inspected) setInspected(null);
          }}
          placeholder="請貼上 G4SYNC1... 同步碼（自動忽略前後空白與換行）"
          className="w-full rounded-xl border-2 border-amber-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 resize-none"
        />

        {/* 隱藏檔案選擇器（獨立置於按鈕之外，確保零巢狀互動元素） */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          aria-label="選擇 .json 備份檔"
          data-testid="sync-json-file-input"
          onChange={handleJsonFileSelected}
          className="sr-only"
        />

        <div className="grid grid-cols-2 gap-2">
          <button
            id="btn-inspect-sync-input"
            data-testid="btn-inspect-sync-input"
            type="button"
            onClick={handleInspectInput}
            className="touch-target px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>🔍 驗證並預覽</span>
          </button>
          <button
            id="btn-pick-sync-json"
            data-testid="btn-pick-sync-json"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="touch-target px-3 py-2.5 rounded-xl bg-white hover:bg-amber-100 text-amber-950 border-2 border-amber-300 font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>📂 選擇 .json 檔</span>
          </button>
        </div>

        {/* 驗證失敗溫和琥珀提示（零紅叉） */}
        {importError && (
          <div
            role="alert"
            data-testid="sync-import-error"
            className="rounded-xl bg-amber-100 border-2 border-amber-400 px-3.5 py-2.5 text-xs font-extrabold text-amber-950 flex items-start gap-2 leading-relaxed"
          >
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>{importError}</span>
          </div>
        )}

        {/* 匯入前預覽卡 */}
        {inspected && (
          <div
            data-testid="sync-preview-card"
            className="rounded-2xl bg-white border-2 border-emerald-400 p-3.5 space-y-3 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-sm font-black text-emerald-950">
                🔎 匯入前預覽（校驗通過，尚未寫入）
              </span>
              <span className="text-[11px] font-bold text-slate-500">
                匯出時間：{formatTaiwanTimestamp(inspected.preview.exportedAt)}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {inspected.preview.semesters.map((sem) => (
                <span
                  key={sem.semesterId}
                  data-testid={`sync-preview-badges-${sem.semesterId}`}
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-950 border border-emerald-300 tabular-nums-mono"
                >
                  {sem.label}：{sem.badgesCount} 枚徽章
                </span>
              ))}
            </div>

            <div className="text-xs font-bold text-slate-700 tabular-nums-mono">
              圖鑑精熟 {inspected.preview.totalAtlasMastered} 張・費曼教懂{' '}
              {inspected.preview.totalFeynmanTaught} 題（蓋章 {inspected.preview.totalFeynmanStamped}
              ）・模擬考 {inspected.preview.totalMockExamAttempts} 卷
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                id="btn-apply-sync-merge"
                data-testid="btn-apply-sync-merge"
                type="button"
                onClick={() => handleApplyImport('merge')}
                className="touch-target w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>✨ 智慧合併（推薦・聯集不掉徽章）</span>
              </button>
              <button
                id="btn-apply-sync-replace"
                data-testid="btn-apply-sync-replace"
                type="button"
                onClick={() => handleApplyImport('replace')}
                className="touch-target w-full px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-amber-100 text-slate-900 border-2 border-slate-300 font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>🔁 完整覆蓋本機進度</span>
              </button>
            </div>

            <p className="text-[11px] font-bold text-slate-500 leading-relaxed">
              匯入前會自動於本次工作階段暫存還原快照，若想反悔隨時可按「還原匯入前狀態」。
            </p>
          </div>
        )}

        {/* 匯入成功回饋與單次還原保險按鈕 */}
        {(resultBanner || undoMeta) && (
          <div
            data-testid="sync-result-banner"
            className="rounded-2xl bg-emerald-50 border-2 border-emerald-400 p-3.5 space-y-2.5"
          >
            {resultBanner && (
              <div
                role="status"
                className="text-xs font-black text-emerald-950 flex items-start gap-2 leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{resultBanner}</span>
              </div>
            )}

            {undoMeta && (
              <button
                id="btn-undo-sync-import"
                data-testid="btn-undo-sync-import"
                type="button"
                onClick={handleUndoImport}
                className="touch-target w-full px-4 py-2.5 rounded-xl bg-white hover:bg-amber-50 text-amber-950 border-2 border-amber-400 font-black text-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>↩️ 還原匯入前狀態</span>
              </button>
            )}
          </div>
        )}

        {undoDoneBanner && (
          <div
            role="status"
            data-testid="sync-undo-done-banner"
            className="rounded-xl bg-sky-100 border-2 border-sky-300 px-3.5 py-2.5 text-xs font-black text-sky-950 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-sky-700 shrink-0" />
            <span>{undoDoneBanner}</span>
          </div>
        )}
      </section>
    </div>
  );
};
