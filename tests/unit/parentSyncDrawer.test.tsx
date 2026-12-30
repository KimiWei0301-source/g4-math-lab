import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ParentNotesDrawer } from '../../src/components/ParentNotesDrawer';
import {
  exportSyncCode,
  UNDO_BACKUP_SESSION_KEY,
} from '../../src/core/progressSync';
import { ProgressProvider, useProgress } from '../../src/storage/ProgressContext';
import {
  createEmptyStore,
  recordStageComplete,
  saveProgressStore,
} from '../../src/storage/progressStorage';
import { unit09Manifest } from '../../src/units/math-4a-unit09';

const LiveBadgeCounter: React.FC = () => {
  const { store } = useProgress();
  let count = 0;
  for (const unit of Object.values(store.units)) {
    for (const stage of Object.values(unit.stages)) {
      if (stage.badgeUnlocked || stage.status === 'completed') count += 1;
    }
  }
  return <div data-testid="live-badge-counter">已獲徽章：{count}</div>;
};

function openDrawerWithLongPress() {
  const triggerBtn = screen.getByRole('button', { name: /家長小筆記/ });
  fireEvent.pointerDown(triggerBtn);
  act(() => {
    vi.advanceTimersByTime(1000);
  });
  fireEvent.pointerUp(triggerBtn);
}

describe('ParentNotesDrawer「🔄 離線與跨裝置同步」UI 整合與即時刷新測試', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    window.sessionStorage.clear();
  });

  it('可切換至離線與跨裝置同步分頁、產生同步碼、驗證預覽、智慧合併即時刷新 ProgressContext 並一鍵還原，且零巢狀按鈕', () => {
    vi.useFakeTimers();

    // 準備另一台裝置（裝置 B）的同步碼：含 unit06 stage-1 與 stage-2 兩枚徽章
    const otherMap = new Map<string, string>();
    const otherStorage = {
      getItem: (k: string) => otherMap.get(k) ?? null,
      setItem: (k: string, v: string) => {
        otherMap.set(k, v);
      },
      removeItem: (k: string) => {
        otherMap.delete(k);
      },
    };
    let otherStore = createEmptyStore();
    otherStore = recordStageComplete(otherStore, 'math-4a-unit06', 'stage-1', '2026-03-08T10:00:00.000Z');
    otherStore = recordStageComplete(otherStore, 'math-4a-unit06', 'stage-2', '2026-03-08T10:05:00.000Z');
    saveProgressStore(otherStore, otherStorage, 'g4s1');
    const codeFromDeviceB = exportSyncCode(otherStorage, '2026-03-08T10:10:00.000Z');

    // 本機裝置 A 原有 unit09 stage-1 共 1 枚徽章
    let localStore = createEmptyStore();
    localStore = recordStageComplete(localStore, 'math-4a-unit09', 'stage-1', '2026-03-07T10:00:00.000Z');
    saveProgressStore(localStore, window.localStorage, 'g4s1');

    const { container } = render(
      <ProgressProvider semesterId="g4s1">
        <LiveBadgeCounter />
        <ParentNotesDrawer unit={unit09Manifest} />
      </ProgressProvider>
    );

    expect(screen.getByTestId('live-badge-counter')).toHaveTextContent('已獲徽章：1');

    openDrawerWithLongPress();
    expect(screen.getByTestId('parent-notes-drawer')).toBeInTheDocument();

    // 切換到「🔄 離線與跨裝置同步」分頁
    fireEvent.click(screen.getByTestId('parent-drawer-mode-sync'));
    expect(screen.getByTestId('parent-sync-panel')).toBeInTheDocument();
    expect(screen.getByTestId('parent-pwa-status-card')).toBeInTheDocument();
    expect(screen.getByTestId('sync-local-badges-g4s1')).toHaveTextContent('四上期末：1 枚徽章');

    // 確認零巢狀 <button>
    expect(
      container.querySelectorAll('button button, button [role="button"], [role="button"] button')
        .length
    ).toBe(0);

    // 點擊產生並複製同步碼
    fireEvent.click(screen.getByTestId('btn-export-copy-sync-code'));
    const exportedTextarea = screen.getByTestId('exported-sync-code-output') as HTMLTextAreaElement;
    expect(exportedTextarea.value).toMatch(/^G4SYNC1\.[0-9a-f]{8}\./);

    // 先測損毀同步碼 ➔ 顯示琥珀錯誤提示且不影響本機徽章
    const inputEl = screen.getByTestId('sync-code-input');
    fireEvent.change(inputEl, { target: { value: 'G4SYNC1.deadbeef.broken' } });
    fireEvent.click(screen.getByTestId('btn-inspect-sync-input'));
    expect(screen.getByTestId('sync-import-error')).toBeInTheDocument();
    expect(screen.getByTestId('live-badge-counter')).toHaveTextContent('已獲徽章：1');

    // 貼上裝置 B 同步碼 ➔ 預覽卡片正確顯示 2 枚徽章
    fireEvent.change(inputEl, { target: { value: `  ${codeFromDeviceB}\n` } });
    fireEvent.click(screen.getByTestId('btn-inspect-sync-input'));
    expect(screen.getByTestId('sync-preview-card')).toBeInTheDocument();
    expect(screen.getByTestId('sync-preview-badges-g4s1')).toHaveTextContent('四上期末：2 枚徽章');

    // 點擊智慧合併 ➔ ProgressContext 與本機摘要即時刷新為 3 枚徽章（聯集零掉章）
    fireEvent.click(screen.getByTestId('btn-apply-sync-merge'));
    expect(screen.getByTestId('sync-result-banner')).toBeInTheDocument();
    expect(screen.getByTestId('btn-undo-sync-import')).toBeInTheDocument();
    expect(screen.getByTestId('sync-local-badges-g4s1')).toHaveTextContent('四上期末：3 枚徽章');
    expect(screen.getByTestId('live-badge-counter')).toHaveTextContent('已獲徽章：3');
    expect(window.sessionStorage.getItem(UNDO_BACKUP_SESSION_KEY)).not.toBeNull();

    // 點擊單次還原 ➔ 立即復原回原本 1 枚徽章並移除還原按鈕
    fireEvent.click(screen.getByTestId('btn-undo-sync-import'));
    expect(screen.getByTestId('sync-undo-done-banner')).toBeInTheDocument();
    expect(screen.queryByTestId('btn-undo-sync-import')).not.toBeInTheDocument();
    expect(screen.getByTestId('sync-local-badges-g4s1')).toHaveTextContent('四上期末：1 枚徽章');
    expect(screen.getByTestId('live-badge-counter')).toHaveTextContent('已獲徽章：1');
  });
});
